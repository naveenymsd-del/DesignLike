import "server-only";
import type { Resource } from "@/types/catalog";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";

export interface Access {
  user: SessionUser | null;
  /** Free resources are always accessible; premium requires an active purchase (or admin / owning creator). */
  entitled: boolean;
  reason: "free" | "purchased" | "admin" | "owner" | "locked" | "signed-out";
}

/**
 * Server-side entitlement check. Reads the user's purchases through RLS, so a
 * user can only ever see their own rows. Never trust a client flag for this.
 */
export async function getAccess(resource: Pick<Resource, "slug" | "tier">): Promise<Access> {
  const user = await getSessionUser();
  if (resource.tier === "free") return { user, entitled: true, reason: "free" };
  if (!user) return { user, entitled: false, reason: "signed-out" };
  if (user.status !== "active") return { user, entitled: false, reason: "locked" };
  if (user.role === "admin") return { user, entitled: true, reason: "admin" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { user, entitled: false, reason: "locked" };
  // Ownership comes from resources.creator_id only. Usernames are user-editable and must
  // never decide access. RLS lets a creator read their own rows in any status.
  const { data: row } = await supabase.from("resources").select("id, creator_id").eq("slug", resource.slug).maybeSingle();
  if (!row) return { user, entitled: false, reason: "locked" };
  if (row.creator_id && row.creator_id === user.id) return { user, entitled: true, reason: "owner" };

  const { data } = await supabase
    .from("purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("resource_id", row.id)
    .eq("status", "active")
    .limit(1);
  return data && data.length > 0 ? { user, entitled: true, reason: "purchased" } : { user, entitled: false, reason: "locked" };
}
