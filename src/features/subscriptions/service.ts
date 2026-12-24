import "server-only";
import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { configuredPlanIds, configuredRazorpayPlanIds, isPayPalSubscriptionConfigured, isRazorpaySubscriptionConfigured, serverEnv } from "@/lib/env.server";
import { PaymentError } from "@/lib/payments/provider";
import { cancelPayPalSubscription, createPayPalSubscription, getPayPalSubscription } from "@/lib/paypal/subscriptions";
import { razorpay } from "@/lib/razorpay/client";
import { site } from "@/config/site";
import { planPrice, plans, PRO_NAME, type BillingProvider, type PlanId } from "@/config/plans";
import type { SessionUser } from "@/lib/auth/session";
import { isSubscriptionEntitling, type StoredSubscription, type SubscriptionStatus, type SubscriptionWrite } from "./logic";
import { RAZORPAY_TOTAL_COUNT } from "./razorpay-logic";
import { syncRazorpaySubscription, syncSubscription, type SyncDeps, type SyncResult } from "./sync";

type Admin = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

export interface UserSubscription {
  id: string;
  provider: BillingProvider;
  provider_subscription_id: string;
  plan: PlanId;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  cancelled_at: string | null;
  last_payment_at: string | null;
  created_at: string;
}

const USER_COLS = "id, provider, provider_subscription_id, plan, status, current_period_end, cancel_at_period_end, cancelled_at, last_payment_at, created_at";

function admin(): Admin {
  const db = createSupabaseAdminClient();
  if (!db) throw new PaymentError("Subscriptions are not configured on this deployment.", "not_configured", 503);
  return db;
}

async function audit(db: Admin, actorId: string | null, action: string, entityId: string, metadata: Record<string, unknown>) {
  await db.from("audit_logs").insert({ actor_id: actorId, action, entity_type: "subscription", entity_id: entityId, metadata });
}

/** Service-role storage shared by both providers' syncs. */
function storeDeps(db: Admin, provider: BillingProvider): Omit<SyncDeps, "fetchSubscription"> {
  return {
    configuredPlanIds: provider === "razorpay" ? configuredRazorpayPlanIds() : configuredPlanIds(),
    now: () => new Date(),
    async findStored(id: string) {
      const { data } = await db
        .from("subscriptions")
        .select("user_id, provider_subscription_id, plan, status, current_period_end, cancelled_at, cancel_at_period_end")
        .eq("provider", provider)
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
      await audit(db, null, "subscription.activated", row.provider_subscription_id, { plan: row.plan, provider: row.provider });
    },
  };
}

/** Re-reads the subscription from PayPal and stores the result. Used by the return route, cancel and the webhook. */
export async function syncFromPayPal(providerSubscriptionId: string, expectedUserId?: string, db: Admin = admin()): Promise<SyncResult> {
  const result = await syncSubscription({ ...storeDeps(db, "paypal"), fetchSubscription: getPayPalSubscription }, providerSubscriptionId, expectedUserId);
  if (!result.ok) await audit(db, expectedUserId ?? null, "subscription.sync_rejected", providerSubscriptionId, { reason: result.reason, provider: "paypal" });
  return result;
}

/** Re-reads the subscription from Razorpay and stores the result. Used by the checkout verify route, cancel and the webhook. */
export async function syncFromRazorpay(providerSubscriptionId: string, expectedUserId?: string, db: Admin = admin()): Promise<SyncResult> {
  const api = razorpay();
  const result = await syncRazorpaySubscription({ ...storeDeps(db, "razorpay"), fetchSubscription: (id) => api.getSubscription(id) }, providerSubscriptionId, expectedUserId);
  if (!result.ok) await audit(db, expectedUserId ?? null, "subscription.sync_rejected", providerSubscriptionId, { reason: result.reason, provider: "razorpay" });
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
  if (!isPayPalSubscriptionConfigured()) throw new PaymentError("PayPal subscriptions aren't available yet.", "not_configured", 503);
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
  await audit(db, user.id, "subscription.checkout_started", id, { plan: planId, provider: "paypal", price_minor: plans[planId].priceMinor, currency: "USD" });
  return { approveUrl };
}

/**
 * Starts Razorpay checkout (INR: UPI AutoPay, cards, netbanking) for a plan.
 * The plan id and notes.user_id are chosen here on the server; the client only
 * names "monthly" or "yearly". Returns what Checkout.js needs to open. Nothing
 * is granted until the signed checkout response is verified and the
 * subscription is read back from Razorpay (or the webhook arrives).
 */
export async function startRazorpaySubscription(user: SessionUser, planId: PlanId): Promise<{ subscriptionId: string; keyId: string }> {
  if (!isRazorpaySubscriptionConfigured()) throw new PaymentError("UPI payments aren't open yet.", "not_configured", 503);
  const razorpayPlanId = configuredRazorpayPlanIds()[planId];
  if (!razorpayPlanId) throw new PaymentError("That plan isn't available yet.", "not_configured", 503);
  const db = admin();

  const current = await entitlingSubscription(db, user.id);
  if (current?.status === "active") throw new PaymentError(`You already have ${PRO_NAME}. Manage it in Billing.`, "already_subscribed", 409);

  const created = await razorpay().createSubscription({ planId: razorpayPlanId, totalCount: RAZORPAY_TOTAL_COUNT[planId], userId: user.id, plan: planId });

  const { error } = await db.from("subscriptions").insert({
    user_id: user.id,
    provider: "razorpay",
    provider_subscription_id: created.id,
    provider_plan_id: razorpayPlanId,
    plan: planId,
    status: "approval_pending",
  });
  if (error) throw new PaymentError("We couldn't start the subscription. Try again.", "store_failed", 500);
  const price = planPrice(planId, "razorpay");
  await audit(db, user.id, "subscription.checkout_started", created.id, { plan: planId, provider: "razorpay", price_minor: price.amountMinor, currency: price.currency });
  return { subscriptionId: created.id, keyId: serverEnv.razorpayKeyId };
}

/**
 * Cancels renewal of the user's active subscription at its provider and
 * re-syncs. PayPal ends it now; Razorpay at the end of the cycle
 * (cancel_at_cycle_end). Either way access continues until current_period_end.
 */
export async function cancelSubscription(user: SessionUser, reason: string): Promise<UserSubscription> {
  const db = admin();
  const current = await entitlingSubscription(db, user.id);
  if (!current || current.status !== "active") throw new PaymentError("You don't have an active subscription to cancel.", "not_found", 404);
  let synced = false;
  if (current.provider === "razorpay") {
    // Razorpay stops renewal at the end of this cycle and keeps the subscription active until then.
    await razorpay().cancelSubscriptionAtCycleEnd(current.provider_subscription_id);
    const { error } = await db.from("subscriptions").update({ cancel_at_period_end: true }).eq("id", current.id);
    if (error) throw new PaymentError("Razorpay cancelled the renewal, but we couldn't record it. Refresh Billing in a minute.", "store_failed", 500);
    try {
      synced = (await syncFromRazorpay(current.provider_subscription_id, user.id, db)).ok;
    } catch {
      // The cancel itself succeeded at Razorpay; the webhook will bring the row up to date.
    }
  } else {
    await cancelPayPalSubscription(current.provider_subscription_id, reason || "Cancelled by the subscriber on designlike.app");
    synced = (await syncFromPayPal(current.provider_subscription_id, user.id, db)).ok;
  }
  await audit(db, user.id, "subscription.cancelled_by_user", current.provider_subscription_id, { synced, provider: current.provider });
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
