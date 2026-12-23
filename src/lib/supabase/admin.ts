import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import { isServiceRoleConfigured, serverEnv } from "@/lib/env.server";

/**
 * Service-role client. Bypasses RLS — use ONLY in server code paths that have
 * already verified the caller (payment capture, webhook processing, signed downloads,
 * admin actions after requireRole("admin")). Never import from client components.
 */
export function createSupabaseAdminClient() {
  if (!isServiceRoleConfigured()) return null;
  return createClient(publicEnv.supabaseUrl, serverEnv.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
