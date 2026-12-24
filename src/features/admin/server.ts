import "server-only";
import { z } from "zod";
import { authorize, requireRole, type SessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient, type ServerSupabase } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { decimalStringToMinor } from "@/lib/payments/money";
import { PAGE_SIZE, type ActionState } from "./types";

export type ServiceDb = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

/**
 * For admin pages: authorization (redirects when not an admin) plus the
 * user's own cookie client, so every read goes through the RLS admin policies.
 */
export async function adminPage(path: string): Promise<{ user: SessionUser; db: ServerSupabase }> {
  const user = await requireRole("admin", path);
  const db = await createSupabaseServerClient();
  if (!db) throw new Error("Supabase is not configured");
  return { user, db };
}

/** For admin server actions: null when the caller is not an active admin. */
export async function adminAction(): Promise<{ admin: SessionUser; db: ServerSupabase } | null> {
  const admin = await authorize("admin");
  if (!admin) return null;
  const db = await createSupabaseServerClient();
  if (!db) return null;
  return { admin, db };
}

export const DENIED: ActionState = { ok: false, message: "Your admin session has expired or you no longer have admin access. Sign in again." };

export function fail(message: string, fieldErrors?: Record<string, string>): ActionState {
  return { ok: false, message, fieldErrors };
}

export function done(message: string): ActionState {
  return { ok: true, message };
}

/** Turns a zod error into per-field messages plus a summary. */
export function invalid(error: z.ZodError): ActionState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { ok: false, message: "Check the highlighted fields and try again.", fieldErrors };
}

/** Maps Postgres/PostgREST error codes to a message an admin can act on. */
export function dbMessage(error: { code?: string; message?: string } | null, fallback: string): string {
  if (!error) return fallback;
  switch (error.code) {
    case "42501":
      return error.message && /admin|own role|staff|cannot/i.test(error.message)
        ? `The database refused this change: ${error.message}.`
        : "The database refused this change (permission denied).";
    case "23505":
      return "That value is already in use. Pick a different one.";
    case "23503":
      return "This record is still referenced elsewhere, so it can't be changed that way.";
    case "23514":
      return "The database rejected a value that breaks one of its rules. Check amounts, dates and formats.";
    case "22023":
    case "P0002":
      return error.message ?? fallback;
    default:
      return fallback;
  }
}

/** Appends an audit entry attributed to the acting admin (RLS: admins may insert rows with actor_id = self). */
export async function logAudit(
  db: ServerSupabase,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
): Promise<boolean> {
  const { error } = await db.from("audit_logs").insert({ actor_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata });
  if (error) console.error("[admin] audit log insert failed", { action, code: error.code });
  return !error;
}

/** Service-role client. Call ONLY after adminAction() succeeded. */
export function serviceDb(): ServiceDb | null {
  return createSupabaseAdminClient();
}

/**
 * In-app notifications have no INSERT policy for signed-in users (they are
 * written by the server), so this uses the service role after authorization.
 */
export async function notifyUser(
  userId: string,
  n: { title: string; message?: string; type: "order" | "review" | "creator" | "payout" | "support" | "refund" | "system"; link?: string },
): Promise<boolean> {
  const svc = serviceDb();
  if (!svc) return false;
  const { error } = await svc.from("notifications").insert({
    user_id: userId,
    title: n.title.slice(0, 200),
    message: (n.message ?? "").slice(0, 2000),
    type: n.type,
    link: n.link ?? null,
  });
  if (error) console.error("[admin] notification insert failed", { code: error.code });
  return !error;
}

/** Strips characters that have meaning in PostgREST filter syntax. */
export function sanitizeSearch(q: string | undefined | null): string {
  return (q ?? "").replace(/[%*,()\\:"'.]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export function firstParam(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export function pageFrom(v: string | string[] | undefined): number {
  const n = Number(firstParam(v));
  return Number.isInteger(n) && n > 0 ? n : 1;
}

export function rangeFor(page: number, size = PAGE_SIZE): [number, number] {
  const from = (page - 1) * size;
  return [from, from + size - 1];
}

export function oneOf<T extends readonly string[]>(values: T, v: string | string[] | undefined): T[number] | undefined {
  const s = firstParam(v);
  return s && (values as readonly string[]).includes(s) ? (s as T[number]) : undefined;
}

export interface ProfileLite {
  id: string;
  email: string | null;
  display_name: string | null;
  role: string;
  status: string;
}

export async function profilesById(db: ServerSupabase, ids: (string | null | undefined)[]): Promise<Map<string, ProfileLite>> {
  const unique = [...new Set(ids.filter((i): i is string => Boolean(i)))];
  const map = new Map<string, ProfileLite>();
  if (!unique.length) return map;
  const { data } = await db.from("profiles").select("id, email, display_name, role, status").in("id", unique);
  for (const p of (data ?? []) as ProfileLite[]) map.set(p.id, p);
  return map;
}

export function personLabel(p: ProfileLite | undefined, fallback = "Unknown user"): string {
  if (!p) return fallback;
  return p.display_name ? `${p.display_name} (${p.email ?? "no email"})` : (p.email ?? fallback);
}

/** Reads all rows of a query in pages of 1000 (PostgREST's default max rows). */
export async function readAll<T>(fetchPage: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>, cap = 50_000): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < cap; from += 1000) {
    const { data, error } = await fetchPage(from, from + 999);
    if (error) throw new Error("query failed");
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

/* ------------------------------------------------------------ zod helpers */

export const zId = z.guid("Invalid id.");
export const zOptionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((s) => (s === "" ? null : s))
    .nullable()
    .optional()
    .transform((s) => s ?? null);

/** "12.50" → 1250. */
export const zMoney = z
  .string()
  .trim()
  .refine((s) => decimalStringToMinor(s) !== null, "Enter an amount like 12 or 12.50.")
  .transform((s) => decimalStringToMinor(s) as number);

/** <input type="datetime-local"> value, read as UTC; empty → null. */
export const zUtcDateTime = z
  .string()
  .trim()
  .optional()
  .transform((s, ctx) => {
    if (!s) return null;
    const d = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : `${s}Z`);
    if (Number.isNaN(d.getTime())) {
      ctx.addIssue({ code: "custom", message: "Enter a valid date and time." });
      return z.NEVER;
    }
    return d.toISOString();
  });

export const zCheckbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("1"), z.null(), z.undefined(), z.literal("")])
  .transform((v) => v === "on" || v === "true" || v === "1");

export const zSlug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

/** FormData → plain object, keeping only the first value per key (use getAll for multi-value fields). */
export function formObject(fd: FormData): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of fd.entries()) if (!(k in out) && typeof v === "string") out[k] = v;
  return out;
}
