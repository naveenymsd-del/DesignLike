/**
 * Pure Razorpay subscription rules: status mapping, row derivation, webhook
 * routing. No I/O and no `server-only`, so they're unit-tested directly
 * (tests/unit/razorpay.test.ts). Entitlement itself is provider-neutral and
 * lives in logic.ts (isSubscriptionEntitling / has_active_subscription()).
 */
import type { PlanId } from "@/config/plans";
import { UUID, planForPayPalPlanId, type DeriveResult, type StoredSubscription, type SubscriptionStatus } from "./logic";

/** The subset of GET /v1/subscriptions/{id} we rely on. Timestamps are Unix seconds. */
export interface RazorpaySubscriptionSnapshot {
  id: string;
  entity?: string;
  plan_id?: string;
  status: string;
  current_start?: number | null;
  current_end?: number | null;
  ended_at?: number | null;
  paid_count?: number;
  total_count?: number;
  /** Razorpay returns an empty array when there are no notes. */
  notes?: Record<string, string> | unknown[] | null;
}

/**
 * Billing cycles to request. Razorpay needs a fixed count; these are long
 * enough to mean "renews until cancelled" (10 years) while staying inside the
 * card and UPI mandate validity Razorpay accepts.
 */
export const RAZORPAY_TOTAL_COUNT: Record<PlanId, number> = { monthly: 120, yearly: 10 };

/**
 * Razorpay subscription status → ours. Unknown values return null (ignored, never guessed).
 * - created / authenticated: checkout started or mandate approved, first charge not confirmed yet.
 * - pending: a renewal charge failed and Razorpay is retrying. Kept `active`, so access runs
 *   through the paid period plus the same grace PayPal retries get (ACTIVE_GRACE_DAYS).
 * - halted (retries exhausted) and paused: access stops.
 * - completed: every billing cycle has been charged; no renewal, access to the end of the
 *   last paid period, so it's stored as `cancelled`.
 */
export function mapRazorpayStatus(status: string | undefined): SubscriptionStatus | null {
  switch (status) {
    case "created":
    case "authenticated":
      return "approval_pending";
    case "active":
    case "pending":
      return "active";
    case "halted":
    case "paused":
      return "suspended";
    case "cancelled":
    case "completed":
      return "cancelled";
    case "expired":
      return "expired";
    default:
      return null;
  }
}

export function validRazorpaySubscriptionId(id: unknown): id is string {
  return typeof id === "string" && /^sub_[A-Za-z0-9]{8,40}$/.test(id);
}

export function validRazorpayPaymentId(id: unknown): id is string {
  return typeof id === "string" && /^pay_[A-Za-z0-9]{8,40}$/.test(id);
}

function unixToIso(seconds: number | null | undefined): string | null {
  return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000).toISOString() : null;
}

function noteUserId(notes: RazorpaySubscriptionSnapshot["notes"]): string {
  if (!notes || Array.isArray(notes)) return "";
  const v = notes.user_id;
  return typeof v === "string" ? v : "";
}

/**
 * Builds the row to store from a fresh Razorpay snapshot. Rejects anything we
 * didn't create for this user: unknown plan, missing or malformed
 * notes.user_id, or a user id that disagrees with the row already stored.
 *
 * Razorpay keeps a subscription `active` until the cycle ends after a
 * cancel-at-cycle-end request. When our row says the subscriber cancelled
 * renewal, it's stored as `cancelled` with access to current_period_end.
 */
export function deriveRazorpayWrite(
  fresh: RazorpaySubscriptionSnapshot,
  existing: StoredSubscription | null,
  configuredPlanIds: Partial<Record<PlanId, string>>,
  now: Date,
  expectedUserId?: string,
): DeriveResult {
  const mapped = mapRazorpayStatus(fresh.status);
  if (!mapped) return { ok: false, reason: `unknown status ${fresh.status}` };
  const plan = planForPayPalPlanId(fresh.plan_id, configuredPlanIds);
  if (!plan || !fresh.plan_id) return { ok: false, reason: "plan is not a configured DesignLike plan" };
  const userId = noteUserId(fresh.notes);
  if (!UUID.test(userId)) return { ok: false, reason: "missing notes.user_id" };
  if (expectedUserId && expectedUserId !== userId) return { ok: false, reason: "subscription belongs to another user" };
  if (existing && existing.user_id !== userId) return { ok: false, reason: "notes.user_id does not match stored user" };

  const status: SubscriptionStatus = mapped === "active" && existing?.cancel_at_period_end ? "cancelled" : mapped;
  const freshEnd = unixToIso(fresh.current_end);
  const currentPeriodEnd = freshEnd ?? existing?.current_period_end ?? null;
  const cancelled = status === "cancelled";
  const paid = (fresh.paid_count ?? 0) > 0;
  return {
    ok: true,
    write: {
      user_id: userId,
      provider: "razorpay",
      provider_subscription_id: fresh.id,
      provider_plan_id: fresh.plan_id,
      plan,
      status,
      current_period_end: currentPeriodEnd,
      cancel_at_period_end: cancelled,
      cancelled_at: cancelled ? (existing?.cancelled_at ?? unixToIso(fresh.ended_at) ?? now.toISOString()) : null,
      // Razorpay charges at the start of each cycle, so the current cycle's start is the last charge.
      last_payment_at: paid ? unixToIso(fresh.current_start) : null,
      last_synced_at: now.toISOString(),
    },
  };
}

/* --------------------------------------------------------- webhook routing */

/** Subscribe the Razorpay webhook to these. Each one is handled by re-reading the subscription. */
export const RAZORPAY_SUBSCRIPTION_EVENTS = [
  "subscription.authenticated",
  "subscription.activated",
  "subscription.charged",
  "subscription.pending",
  "subscription.halted",
  "subscription.cancelled",
  "subscription.completed",
  "subscription.paused",
  "subscription.resumed",
  "subscription.updated",
] as const;

export interface RazorpayWebhookEventLike {
  event: string;
  payload?: {
    subscription?: { entity?: { id?: string; status?: string; plan_id?: string } };
    payment?: { entity?: { id?: string; amount?: number; currency?: string; status?: string } };
  };
}

export function isRazorpaySubscriptionEvent(eventType: string): boolean {
  return (RAZORPAY_SUBSCRIPTION_EVENTS as readonly string[]).includes(eventType);
}

/** Which subscription a webhook event is about, or null when it isn't one we handle. */
export function razorpaySubscriptionIdFromEvent(event: RazorpayWebhookEventLike): string | null {
  if (!isRazorpaySubscriptionEvent(event.event)) return null;
  const id = event.payload?.subscription?.entity?.id;
  return validRazorpaySubscriptionId(id) ? id : null;
}

/** The status an event announces. Informational: the stored status always comes from a fresh GET. */
export function statusAnnouncedByRazorpay(eventType: string): SubscriptionStatus | null {
  switch (eventType) {
    case "subscription.authenticated":
      return "approval_pending";
    case "subscription.activated":
    case "subscription.charged":
    case "subscription.resumed":
    case "subscription.pending":
      return "active";
    case "subscription.halted":
    case "subscription.paused":
      return "suspended";
    case "subscription.cancelled":
    case "subscription.completed":
      return "cancelled";
    default:
      return null;
  }
}
