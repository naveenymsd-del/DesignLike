import "server-only";
import type { SessionUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface UserStats {
  total: number;
  verified: number;
  new7d: number;
  new30d: number;
  /** Distinct users who copied or downloaded something in the last 30 days. */
  active30d: number;
}

export type UserStatsResult = { status: "ok"; stats: UserStats } | { status: "no-service-role" } | { status: "error" };

/**
 * Aggregate user counts from public.admin_user_stats() (counts only, no
 * personal data). That function reads auth.users, so it is executable by the
 * service role only. Takes the already-verified admin as a parameter so it
 * can't be called before requireRole("admin") / adminPage().
 */
export async function getUserStats(admin: SessionUser): Promise<UserStatsResult> {
  if (admin.role !== "admin" || admin.status !== "active") return { status: "error" };
  const service = createSupabaseAdminClient();
  if (!service) return { status: "no-service-role" };
  const { data, error } = await service.rpc("admin_user_stats").maybeSingle<{
    total_users: number | string;
    verified_users: number | string;
    new_users_7d: number | string;
    new_users_30d: number | string;
    active_users_30d: number | string;
  }>();
  if (error || !data) {
    if (error) console.warn("[admin_user_stats] failed", error.code);
    return { status: "error" };
  }
  // bigint arrives as a number or a numeric string depending on size.
  const n = (v: number | string) => Number(v) || 0;
  return {
    status: "ok",
    stats: {
      total: n(data.total_users),
      verified: n(data.verified_users),
      new7d: n(data.new_users_7d),
      new30d: n(data.new_users_30d),
      active30d: n(data.active_users_30d),
    },
  };
}
