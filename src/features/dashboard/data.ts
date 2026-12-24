import "server-only";
import type { Resource } from "@/types/catalog";
import { getCatalog } from "@/features/catalog/queries";
import { createSupabaseServerClient, type ServerSupabase } from "@/lib/supabase/server";

/**
 * Request-scoped Supabase client acting as the signed-in user (RLS applies).
 * Dashboard pages only render when Supabase is configured (DashboardShell), so a
 * missing client here is a deployment error, not a normal state.
 */
export async function userDb(): Promise<ServerSupabase> {
  const db = await createSupabaseServerClient();
  if (!db) throw new Error("Supabase is not configured.");
  return db;
}

/** Published catalogue records keyed by slug. DB rows are joined to these for metadata and files. */
export async function catalogBySlug(): Promise<Map<string, Resource>> {
  const { resources } = await getCatalog();
  return new Map(resources.map((r) => [r.slug, r]));
}

/** Throws so the dashboard error boundary can offer a retry. Never shows partial data as complete. */
export function fail(what: string, error: { message: string } | null): never {
  console.error(`[dashboard] ${what} failed`, error?.message);
  throw new Error(`We couldn't load ${what}.`);
}

export function money(amountMinor: number, currency = "USD"): string {
  // Checkout is USD-only today; other codes still format correctly if they ever appear.
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD", minimumFractionDigits: 2 }).format(amountMinor / 100);
}

export function downloadHref(slug: string, fileName: string): string {
  return `/api/resources/${encodeURIComponent(slug)}/download?file=${encodeURIComponent(fileName)}`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
