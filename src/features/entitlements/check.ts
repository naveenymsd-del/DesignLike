import "server-only";
import type { Resource } from "@/types/catalog";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import { resolveAccess, type AccessReason, type SubscriptionFacts } from "@/features/subscriptions/logic";

export interface Access {
  user: SessionUser | null;
  /** Free resources are always accessible; premium requires an active purchase, an active Pro subscription, or admin / owning creator. */
  entitled: boolean;
  reason: AccessReason;
}

/**
 * Server-side entitlement check. Reads the user's purchases and subscriptions
 * through RLS, so a user can only ever see their own rows. The decision itself
 * is resolveAccess() (pure, unit-tested). Never trust a client flag for this.
 * The database enforces the same rule in public.has_entitlement().
 */
export async function getAccess(resource: Pick<Resource, "slug" | "tier">): Promise<Access> {
  const user = await getSessionUser();
  const base = { tier: resource.tier, user, now: new Date(), resourceFound: false, creatorId: null, hasActivePurchase: false, subscriptions: [] };
  const early = resolveAccess(base);
  // Free, signed out, suspended and admin are decided without touching the database.
  if (resource.tier === "free" || !user || user.status !== "active" || user.role === "admin") return { user, ...early };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { user, entitled: false, reason: "locked" };
  // Ownership comes from resources.creator_id only. Usernames are user-editable and must
  // never decide access. RLS lets a creator read their own rows in any status.
  const { data: row } = await supabase.from("resources").select("id, creator_id").eq("slug", resource.slug).maybeSingle();
  if (!row) return { user, entitled: false, reason: "locked" };

  const [purchases, subscriptions] = await Promise.all([
    supabase.from("purchases").select("id").eq("user_id", user.id).eq("resource_id", row.id).eq("status", "active").limit(1),
    supabase.from("subscriptions").select("status, current_period_end").eq("user_id", user.id).in("status", ["active", "cancelled"]).returns<SubscriptionFacts[]>(),
  ]);

  const decision = resolveAccess({
    ...base,
    resourceFound: true,
    creatorId: (row.creator_id as string | null) ?? null,
    hasActivePurchase: Boolean(purchases.data && purchases.data.length > 0),
    subscriptions: subscriptions.data ?? [],
  });
  return { user, ...decision };
}
