import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";
import { defaultCommission } from "@/config/site";
import type { CommissionSetting } from "@/types/database";
import { createSupabaseServerClient, type ServerSupabase } from "@/lib/supabase/server";
import { SUBMISSIONS_BUCKET, uploadFolder, type UploadKind } from "./constants";

export const SITE_SETTINGS_TAG = "site-settings";

export interface Commission {
  creatorPercent: number;
  platformPercent: number;
  source: "database" | "default";
}

/**
 * The commission split. site_settings.commission is publicly readable (RLS allow-list),
 * so this uses a cookie-less client and can be cached for everyone.
 */
export async function getCommission(): Promise<Commission> {
  "use cache";
  cacheLife("hours");
  cacheTag(SITE_SETTINGS_TAG);

  const fallback: Commission = {
    creatorPercent: defaultCommission.creatorShareBps / 100,
    platformPercent: defaultCommission.platformShareBps / 100,
    source: "default",
  };
  if (!isSupabaseConfigured()) return fallback;
  const client = createClient(publicEnv.supabaseUrl, publicEnv.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.from("site_settings").select("value").eq("key", "commission").maybeSingle();
  const value = data?.value as Partial<CommissionSetting> | undefined;
  if (error || !value || typeof value.creator_share_bps !== "number" || typeof value.platform_share_bps !== "number") return fallback;
  return { creatorPercent: value.creator_share_bps / 100, platformPercent: value.platform_share_bps / 100, source: "database" };
}

export interface StoredUpload {
  name: string;
  path: string;
  size: number;
  mimeType: string;
  uploadedAt: string | null;
}

/** Lists the caller's uploads for one resource folder (storage RLS limits this to their own folder). */
export async function listUploads(
  supabase: ServerSupabase,
  userId: string,
  resourceId: string,
  kind: UploadKind,
): Promise<{ files: StoredUpload[]; error: string | null }> {
  const folder = uploadFolder(userId, resourceId, kind);
  const { data, error } = await supabase.storage.from(SUBMISSIONS_BUCKET).list(folder, { limit: 100, sortBy: { column: "created_at", order: "asc" } });
  if (error) return { files: [], error: error.message };
  const files = (data ?? [])
    // Folders come back with a null id; placeholder objects start with a dot.
    .filter((o) => o.id && !o.name.startsWith("."))
    .map((o) => {
      const meta = (o.metadata ?? {}) as { size?: number; mimetype?: string };
      return {
        name: o.name,
        path: `${folder}/${o.name}`,
        size: typeof meta.size === "number" ? meta.size : 0,
        mimeType: meta.mimetype ?? "application/octet-stream",
        uploadedAt: o.created_at ?? null,
      };
    });
  return { files, error: null };
}

/** Creator's available balance via the creator_available_balance RPC (self-callable). */
export async function getAvailableBalance(supabase: ServerSupabase, userId: string): Promise<number | null> {
  const { data, error } = await supabase.rpc("creator_available_balance", { p_creator_id: userId, p_currency: "USD" });
  if (error || typeof data !== "number") return null;
  return data;
}

/** The signed-in user's client (RLS applies). DashboardShell only renders pages when Supabase is configured. */
export async function creatorDb(): Promise<ServerSupabase> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

/** Throws to the creator error boundary instead of rendering empty data as if it were real. */
export function fail(what: string, error: { message: string }): never {
  console.error(`[creator] failed to load ${what}:`, error.message);
  throw new Error(`Couldn't load ${what}`);
}

/** Categories and tags for the resource form (both publicly readable). */
export async function getResourceFormOptions(supabase: ServerSupabase) {
  const [cats, tags] = await Promise.all([
    supabase.from("categories").select("id, name, resource_types").order("sort_order").order("name"),
    supabase.from("tags").select("id, name").order("name").limit(300),
  ]);
  if (cats.error) fail("categories", cats.error);
  if (tags.error) fail("tags", tags.error);
  return {
    categories: (cats.data ?? []).map((c) => ({ id: c.id as string, name: c.name as string, resourceTypes: (c.resource_types ?? []) as string[] })),
    tags: (tags.data ?? []).map((t) => ({ id: t.id as string, name: t.name as string })),
  };
}

export interface EarningRow {
  id: string;
  gross_minor: number;
  payment_fee_minor: number;
  platform_fee_minor: number;
  net_minor: number;
  currency: string;
  status: "pending" | "available" | "paid" | "reversed";
  available_at: string | null;
  created_at: string;
  order_items: {
    id: string;
    title_snapshot: string | null;
    unit_price_minor: number;
    resources: { title: string; slug: string } | null;
  } | null;
}

export const EARNINGS_LIMIT = 500;

/** The creator's earnings with the sold line and resource (RLS: own rows only). */
export async function getEarnings(supabase: ServerSupabase, userId: string): Promise<EarningRow[]> {
  const { data, error } = await supabase
    .from("creator_earnings")
    .select(
      "id, gross_minor, payment_fee_minor, platform_fee_minor, net_minor, currency, status, available_at, created_at, order_items(id, title_snapshot, unit_price_minor, resources(title, slug))",
    )
    .eq("creator_id", userId)
    .order("created_at", { ascending: false })
    .limit(EARNINGS_LIMIT)
    .returns<EarningRow[]>();
  if (error) fail("your earnings", error);
  return data ?? [];
}
