import "server-only";
import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { configuredPlanIds, isSubscriptionConfigured } from "@/lib/env.server";
import { PaymentError } from "@/lib/payments/provider";
import { cancelPayPalSubscription, createPayPalSubscription, getPayPalSubscription } from "@/lib/paypal/subscriptions";
import { site } from "@/config/site";
import { plans, PRO_NAME, type PlanId } from "@/config/plans";
import type { SessionUser } from "@/lib/auth/session";
import { isSubscriptionEntitling, type StoredSubscription, type SubscriptionStatus, type SubscriptionWrite } from "./logic";
import { syncSubscription, type SyncDeps, type SyncResult } from "./sync";

type Admin = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

export interface UserSubscription {
  id: string;
  provider_subscription_id: string;
  plan: PlanId;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  cancelled_at: string | null;
  last_payment_at: string | null;
  created_at: string;
}

const USER_COLS = "id, provider_subscription_id, plan, status, current_period_end, cancel_at_period_end, cancelled_at, last_payment_at, created_at";

function admin(): Admin {
  const db = createSupabaseAdminClient();
  if (!db) throw new PaymentError("Subscriptions are not configured on this deployment.", "not_configured", 503);
  return db;
}

async function audit(db: Admin, actorId: string | null, action: string, entityId: string, metadata: Record<string, unknown>) {
  await db.from("audit_logs").insert({ actor_id: actorId, action, entity_type: "subscription", entity_id: entityId, metadata });
}

/** Real dependencies for syncSubscription(): PayPal GET + service-role writes. */
function deps(db: Admin): SyncDeps {
  return {
    fetchSubscription: getPayPalSubscription,
    configuredPlanIds: configuredPlanIds(),
    now: () => new Date(),
    async findStored(id: string) {
      const { data } = await db
        .from("subscriptions")
        .select("user_id, provider_subscription_id, plan, status, current_period_end, cancelled_at")
        .eq("provider", "paypal")
        .eq("provider_subscription_id", id)
        .maybeSingle<StoredSubscription>();
      return data ?? null;
    },
    async userExists(userId: string) {
      const { data } = await db.from("profiles").select("id").eq("id", userId).maybeSingle();
      return Boolean(data);
    },
    async upsert(row: SubscriptionWrite) {
      const { error } = await db.from("subscriptions").upsert(row, { onConflict: "provider_subscription_id" });
      if (error) throw new Error(`subscription upsert failed: ${error.message}`);
    },
    async onActivated(row: SubscriptionWrite) {
      await db.from("notifications").insert({
        user_id: row.user_id,
        title: `${PRO_NAME} is active`,
        message: "Every premium resource is unlocked while your subscription is active. Manage it in Billing.",
        type: "order",
        link: "/dashboard/billing",
      });
      await audit(db, null, "subscription.activated", row.provider_subscription_id, { plan: row.plan });
    },
  };
}

/** Re-reads the subscription from PayPal and stores the result. Used by the return route, cancel and the webhook. */
export async function syncFromPayPal(providerSubscriptionId: string, expectedUserId?: string, db: Admin = admin()): Promise<SyncResult> {
  const result = await syncSubscription(deps(db), providerSubscriptionId, expectedUserId);
  if (!result.ok) await audit(db, expectedUserId ?? null, "subscription.sync_rejected", providerSubscriptionId, { reason: result.reason });
  return result;
}

/** The newest subscription that still grants access, read with the service role for a verified user. */
async function entitlingSubscription(db: Admin, userId: string): Promise<UserSubscription | null> {
  const { data } = await db
    .from("subscriptions")
    .select(USER_COLS)
    .eq("user_id", userId)
    .in("status", ["active", "cancelled"])
    .order("created_at", { ascending: false })
    .returns<UserSubscription[]>();
  const now = new Date();
  return (data ?? []).find((s) => isSubscriptionEntitling(s, now)) ?? null;
}

/**
 * Starts PayPal checkout for a plan. custom_id (our user id) and the plan id are
 * chosen here on the server; the client only names "monthly" or "yearly".
 * Returns PayPal's approval URL. Nothing is granted until PayPal confirms.
 */
export async function startSubscription(user: SessionUser, planId: PlanId): Promise<{ approveUrl: string }> {
  if (!isSubscriptionConfigured()) throw new PaymentError("Subscriptions aren't available yet.", "not_configured", 503);
  const paypalPlanId = configuredPlanIds()[planId];
  if (!paypalPlanId) throw new PaymentError("That plan isn't available yet.", "not_configured", 503);
  const db = admin();

  const current = await entitlingSubscription(db, user.id);
  if (current?.status === "active") throw new PaymentError(`You already have ${PRO_NAME}. Manage it in Billing.`, "already_subscribed", 409);

  const base = site.url;
  const { id, approveUrl } = await createPayPalSubscription({
    planId: paypalPlanId,
    userId: user.id,
    returnUrl: `${base}/api/subscriptions/paypal/return`,
    cancelUrl: `${base}/dashboard/billing?subscription=checkout-cancelled`,
    requestId: `sub-${randomUUID()}`,
  });

  // Recorded as approval_pending so the attempt is traceable. Access needs a verified ACTIVE status.
  const { error } = await db.from("subscriptions").insert({
    user_id: user.id,
    provider: "paypal",
    provider_subscription_id: id,
    provider_plan_id: paypalPlanId,
    plan: planId,
    status: "approval_pending",
  });
  if (error) throw new PaymentError("We couldn't start the subscription. Try again.", "store_failed", 500);
  await audit(db, user.id, "subscription.checkout_started", id, { plan: planId, price_minor: plans[planId].priceMinor });
  return { approveUrl };
}

/**
 * Cancels the user's active subscription at PayPal (no more renewals) and
 * re-syncs. Access continues until current_period_end.
 */
export async function cancelSubscription(user: SessionUser, reason: string): Promise<UserSubscription> {
  const db = admin();
  const current = await entitlingSubscription(db, user.id);
  if (!current || current.status !== "active") throw new PaymentError("You don't have an active subscription to cancel.", "not_found", 404);
  await cancelPayPalSubscription(current.provider_subscription_id, reason || "Cancelled by the subscriber on designlike.app");
  const result = await syncFromPayPal(current.provider_subscription_id, user.id, db);
  await audit(db, user.id, "subscription.cancelled_by_user", current.provider_subscription_id, { synced: result.ok });
  const { data } = await db.from("subscriptions").select(USER_COLS).eq("id", current.id).maybeSingle<UserSubscription>();
  return data ?? current;
}

/** The signed-in user's subscriptions, read through RLS (own rows only). Newest first. */
export async function listMySubscriptions(userId: string): Promise<UserSubscription[]> {
  const db = await createSupabaseServerClient();
  if (!db) return [];
  const { data, error } = await db
    .from("subscriptions")
    .select(USER_COLS)
    .eq("user_id", userId)
    .neq("status", "approval_pending")
    .order("created_at", { ascending: false })
    .limit(20)
    .returns<UserSubscription[]>();
  if (error) throw new Error(`We couldn't load your subscription. ${error.message}`);
  return data ?? [];
}
