/**
 * Pure subscription and entitlement rules. No I/O, no `server-only`, so they
 * are unit-tested directly (tests/unit/subscriptions.test.ts). The SQL helper
 * public.has_active_subscription() mirrors isSubscriptionEntitling(): change
 * both together.
 */
import type { PlanId } from "@/config/plans";

export type SubscriptionStatus = "approval_pending" | "active" | "suspended" | "cancelled" | "expired";

/**
 * Days an `active` subscription keeps access after its recorded period end.
 * Covers PayPal's renewal retries and a late webhook. It's also a safety net:
 * if webhooks stop arriving, access lapses instead of lasting forever.
 */
export const ACTIVE_GRACE_DAYS = 7;
const DAY_MS = 86_400_000;

export interface SubscriptionFacts {
  status: SubscriptionStatus | string;
  current_period_end: string | null;
}

/** Does this subscription row unlock premium resources right now? */
export function isSubscriptionEntitling(sub: SubscriptionFacts, now: Date): boolean {
  const end = sub.current_period_end ? Date.parse(sub.current_period_end) : null;
  if (end !== null && Number.isNaN(end)) return false;
  if (sub.status === "active") return end === null || end + ACTIVE_GRACE_DAYS * DAY_MS > now.getTime();
  // Cancelled: no renewal, but access runs to the end of the period already paid for.
  if (sub.status === "cancelled") return end !== null && end > now.getTime();
  return false;
}

/* ----------------------------------------------------------- access decision */

/**
 * Why a resource is (or isn't) open to the caller.
 * - `sign_in_required`: a free piece, the sign-in gate is on, nobody is signed in.
 * - `verify_email`: a free piece, signed in, but the email address isn't confirmed yet.
 * - `signed-out`: a premium piece and nobody is signed in.
 */
export type AccessReason = "free" | "purchased" | "subscription" | "admin" | "owner" | "locked" | "signed-out" | "sign_in_required" | "verify_email";

export interface AccessFacts {
  tier: "free" | "premium";
  user: { id: string; role: "customer" | "creator" | "admin"; status: "active" | "suspended"; emailVerified: boolean } | null;
  /**
   * True when free pieces need a signed-in, email-verified, active account.
   * Comes from freeAccessRequiresSignIn() (src/lib/env.ts): on exactly when
   * Supabase Auth is configured, so a deployment without accounts never locks
   * everyone out.
   */
  freeNeedsSignIn: boolean;
  /** creator_id of the resource row the user can see, or null when no row is visible. */
  resourceFound: boolean;
  creatorId: string | null;
  hasActivePurchase: boolean;
  subscriptions: SubscriptionFacts[];
  now: Date;
}

/**
 * Free access = open (gate off), or a signed-in, active, email-verified user (gate on).
 * Premium access = admin, owning creator, active purchase, or an entitling subscription.
 */
export function resolveAccess(f: AccessFacts): { entitled: boolean; reason: AccessReason } {
  if (f.tier === "free") {
    if (!f.freeNeedsSignIn) return { entitled: true, reason: "free" };
    if (!f.user) return { entitled: false, reason: "sign_in_required" };
    if (f.user.status !== "active") return { entitled: false, reason: "locked" };
    if (!f.user.emailVerified) return { entitled: false, reason: "verify_email" };
    return { entitled: true, reason: "free" };
  }
  if (!f.user) return { entitled: false, reason: "signed-out" };
  if (f.user.status !== "active") return { entitled: false, reason: "locked" };
  if (f.user.role === "admin") return { entitled: true, reason: "admin" };
  if (!f.resourceFound) return { entitled: false, reason: "locked" };
  if (f.creatorId && f.creatorId === f.user.id) return { entitled: true, reason: "owner" };
  if (f.hasActivePurchase) return { entitled: true, reason: "purchased" };
  if (f.subscriptions.some((s) => isSubscriptionEntitling(s, f.now))) return { entitled: true, reason: "subscription" };
  return { entitled: false, reason: "locked" };
}

/** True when the locked state should invite the visitor to sign in or verify, not to pay. */
export function needsAccountForFree(reason: AccessReason): reason is "sign_in_required" | "verify_email" {
  return reason === "sign_in_required" || reason === "verify_email";
}

/* ------------------------------------------------------ PayPal → our status */

/** PayPal Subscriptions v1 status → our status. Unknown values return null (ignored, never guessed). */
export function mapPayPalStatus(status: string | undefined): SubscriptionStatus | null {
  switch (status) {
    case "APPROVAL_PENDING":
    case "APPROVED":
      return "approval_pending";
    case "ACTIVE":
      return "active";
    case "SUSPENDED":
      return "suspended";
    case "CANCELLED":
      return "cancelled";
    case "EXPIRED":
      return "expired";
    default:
      return null;
  }
}

/** The subset of GET /v1/billing/subscriptions/{id} we rely on. */
export interface PayPalSubscriptionSnapshot {
  id: string;
  status: string;
  plan_id?: string;
  custom_id?: string;
  status_update_time?: string;
  billing_info?: {
    next_billing_time?: string;
    last_payment?: { time?: string; amount?: { value: string; currency_code: string } };
    failed_payments_count?: number;
  };
}

export interface StoredSubscription {
  user_id: string;
  provider_subscription_id: string;
  plan: PlanId;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancelled_at: string | null;
  /** True once the subscriber cancelled renewal from Billing (Razorpay keeps "active" until the cycle ends). */
  cancel_at_period_end?: boolean;
}

export interface SubscriptionWrite {
  user_id: string;
  provider: "paypal" | "razorpay";
  provider_subscription_id: string;
  provider_plan_id: string;
  plan: PlanId;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  cancelled_at: string | null;
  last_payment_at: string | null;
  last_synced_at: string;
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function planForPayPalPlanId(planId: string | undefined, configured: Partial<Record<PlanId, string>>): PlanId | null {
  if (!planId) return null;
  for (const [id, value] of Object.entries(configured) as [PlanId, string | undefined][]) if (value && value === planId) return id;
  return null;
}

export type DeriveResult = { ok: true; write: SubscriptionWrite } | { ok: false; reason: string };

/**
 * Builds the row to store from a fresh PayPal snapshot. Rejects anything we
 * didn't create for this user: unknown plan, missing or malformed custom_id,
 * or a custom_id that disagrees with the user already bound to the row.
 */
export function deriveSubscriptionWrite(
  fresh: PayPalSubscriptionSnapshot,
  existing: StoredSubscription | null,
  configuredPlanIds: Partial<Record<PlanId, string>>,
  now: Date,
  expectedUserId?: string,
): DeriveResult {
  const status = mapPayPalStatus(fresh.status);
  if (!status) return { ok: false, reason: `unknown status ${fresh.status}` };
  const plan = planForPayPalPlanId(fresh.plan_id, configuredPlanIds);
  if (!plan || !fresh.plan_id) return { ok: false, reason: "plan is not a configured DesignLike plan" };
  const userId = fresh.custom_id ?? "";
  if (!UUID.test(userId)) return { ok: false, reason: "missing custom_id" };
  if (expectedUserId && expectedUserId !== userId) return { ok: false, reason: "subscription belongs to another user" };
  if (existing && existing.user_id !== userId) return { ok: false, reason: "custom_id does not match stored user" };

  // PayPal drops next_billing_time once a subscription is cancelled; keep the
  // period end we recorded so access runs until the paid period is over.
  const next = fresh.billing_info?.next_billing_time ?? null;
  const currentPeriodEnd = status === "active" ? (next ?? existing?.current_period_end ?? null) : (existing?.current_period_end ?? next);
  const cancelled = status === "cancelled";
  return {
    ok: true,
    write: {
      user_id: userId,
      provider: "paypal",
      provider_subscription_id: fresh.id,
      provider_plan_id: fresh.plan_id,
      plan,
      status,
      current_period_end: currentPeriodEnd,
      cancel_at_period_end: cancelled,
      cancelled_at: cancelled ? (existing?.cancelled_at ?? fresh.status_update_time ?? now.toISOString()) : null,
      last_payment_at: fresh.billing_info?.last_payment?.time ?? null,
      last_synced_at: now.toISOString(),
    },
  };
}

/* --------------------------------------------------------- webhook routing */

export interface WebhookEventLike {
  event_type: string;
  resource?: { id?: string; billing_agreement_id?: string };
}

export const SUBSCRIPTION_EVENTS = [
  "BILLING.SUBSCRIPTION.ACTIVATED",
  "BILLING.SUBSCRIPTION.UPDATED",
  "BILLING.SUBSCRIPTION.CANCELLED",
  "BILLING.SUBSCRIPTION.SUSPENDED",
  "BILLING.SUBSCRIPTION.EXPIRED",
  "BILLING.SUBSCRIPTION.PAYMENT.FAILED",
  "PAYMENT.SALE.COMPLETED",
] as const;

/** The status an event announces. Informational: the stored status always comes from a fresh GET. */
export function statusAnnouncedBy(eventType: string): SubscriptionStatus | null {
  switch (eventType) {
    case "BILLING.SUBSCRIPTION.ACTIVATED":
    case "PAYMENT.SALE.COMPLETED":
      return "active";
    case "BILLING.SUBSCRIPTION.CANCELLED":
      return "cancelled";
    case "BILLING.SUBSCRIPTION.SUSPENDED":
      return "suspended";
    case "BILLING.SUBSCRIPTION.EXPIRED":
      return "expired";
    default:
      return null;
  }
}

/**
 * Which PayPal subscription a webhook event is about, or null when it isn't a
 * subscription event. Subscription events carry the subscription as their
 * resource; a recurring payment (PAYMENT.SALE.COMPLETED) names it in
 * billing_agreement_id. One-time order captures have neither.
 */
export function subscriptionIdFromEvent(event: WebhookEventLike): string | null {
  const r = event.resource ?? {};
  if (event.event_type.startsWith("BILLING.SUBSCRIPTION.")) return validSubscriptionId(r.id) ? r.id : null;
  if (event.event_type === "PAYMENT.SALE.COMPLETED") return validSubscriptionId(r.billing_agreement_id) ? r.billing_agreement_id : null;
  return null;
}

export function validSubscriptionId(id: string | undefined | null): id is string {
  return typeof id === "string" && /^I-[A-Z0-9]{6,40}$/.test(id);
}
