import { describe, expect, it, vi } from "vitest";
import {
  ACTIVE_GRACE_DAYS,
  deriveSubscriptionWrite,
  isSubscriptionEntitling,
  mapPayPalStatus,
  planForPayPalPlanId,
  needsAccountForFree,
  resolveAccess,
  statusAnnouncedBy,
  subscriptionIdFromEvent,
  type AccessFacts,
  type PayPalSubscriptionSnapshot,
  type StoredSubscription,
  type SubscriptionWrite,
} from "@/features/subscriptions/logic";
import { syncSubscription, type SyncDeps } from "@/features/subscriptions/sync";
import { plans, yearlySaving, isPlanId } from "@/config/plans";

const NOW = new Date("2027-01-15T12:00:00Z");
const DAY = 86_400_000;
const iso = (offsetDays: number) => new Date(NOW.getTime() + offsetDays * DAY).toISOString();
const USER = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const PLAN_IDS = { monthly: "P-MONTHLY123", yearly: "P-YEARLY456" };

describe("isSubscriptionEntitling", () => {
  it("active grants access through the period and a short grace", () => {
    expect(isSubscriptionEntitling({ status: "active", current_period_end: iso(20) }, NOW)).toBe(true);
    expect(isSubscriptionEntitling({ status: "active", current_period_end: null }, NOW)).toBe(true);
    expect(isSubscriptionEntitling({ status: "active", current_period_end: iso(-(ACTIVE_GRACE_DAYS - 1)) }, NOW)).toBe(true);
    expect(isSubscriptionEntitling({ status: "active", current_period_end: iso(-(ACTIVE_GRACE_DAYS + 1)) }, NOW)).toBe(false);
  });

  it("cancelled keeps access only until the paid period ends", () => {
    expect(isSubscriptionEntitling({ status: "cancelled", current_period_end: iso(3) }, NOW)).toBe(true);
    expect(isSubscriptionEntitling({ status: "cancelled", current_period_end: iso(-1) }, NOW)).toBe(false);
    expect(isSubscriptionEntitling({ status: "cancelled", current_period_end: null }, NOW)).toBe(false);
  });

  it("suspended, expired, pending and unknown statuses never grant access", () => {
    for (const status of ["suspended", "expired", "approval_pending", "ACTIVE", ""]) {
      expect(isSubscriptionEntitling({ status, current_period_end: iso(30) }, NOW)).toBe(false);
    }
    expect(isSubscriptionEntitling({ status: "active", current_period_end: "not a date" }, NOW)).toBe(false);
  });
});

describe("resolveAccess (premium = purchased OR active subscription)", () => {
  const customer = { id: USER, role: "customer" as const, status: "active" as const, emailVerified: true };
  const facts = (over: Partial<AccessFacts>): AccessFacts => ({
    tier: "premium",
    user: customer,
    freeNeedsSignIn: false,
    resourceFound: true,
    creatorId: null,
    hasActivePurchase: false,
    subscriptions: [],
    now: NOW,
    ...over,
  });

  it("free is open to everyone while the sign-in gate is off (Supabase not configured)", () => {
    expect(resolveAccess(facts({ tier: "free", user: null }))).toEqual({ entitled: true, reason: "free" });
    expect(resolveAccess(facts({ tier: "free", user: { ...customer, emailVerified: false } }))).toEqual({ entitled: true, reason: "free" });
  });

  describe("free with the sign-in gate on", () => {
    const free = (over: Partial<AccessFacts>) => facts({ tier: "free", freeNeedsSignIn: true, ...over });

    it("signed-out visitors must sign in", () => {
      expect(resolveAccess(free({ user: null }))).toEqual({ entitled: false, reason: "sign_in_required" });
    });

    it("signed-in but unverified users must confirm their email", () => {
      expect(resolveAccess(free({ user: { ...customer, emailVerified: false } }))).toEqual({ entitled: false, reason: "verify_email" });
    });

    it("suspended users stay locked, verified or not", () => {
      expect(resolveAccess(free({ user: { ...customer, status: "suspended" } }))).toEqual({ entitled: false, reason: "locked" });
    });

    it("a verified, active user gets free pieces without a purchase or subscription", () => {
      expect(resolveAccess(free({ resourceFound: false }))).toEqual({ entitled: true, reason: "free" });
      expect(resolveAccess(free({ user: { ...customer, role: "creator" } }))).toEqual({ entitled: true, reason: "free" });
    });

    it("the gate never changes premium rules", () => {
      expect(resolveAccess(facts({ freeNeedsSignIn: true, user: null }))).toEqual({ entitled: false, reason: "signed-out" });
      expect(resolveAccess(facts({ freeNeedsSignIn: true, hasActivePurchase: true }))).toEqual({ entitled: true, reason: "purchased" });
      expect(resolveAccess(facts({ freeNeedsSignIn: false, hasActivePurchase: false }))).toEqual({ entitled: false, reason: "locked" });
    });

    it("only the account reasons route to the sign-in panel", () => {
      expect(needsAccountForFree("sign_in_required")).toBe(true);
      expect(needsAccountForFree("verify_email")).toBe(true);
      for (const r of ["free", "locked", "signed-out", "purchased", "subscription", "admin", "owner"] as const) expect(needsAccountForFree(r)).toBe(false);
    });
  });

  it("signed-out and suspended users are locked out of premium", () => {
    expect(resolveAccess(facts({ user: null }))).toEqual({ entitled: false, reason: "signed-out" });
    expect(resolveAccess(facts({ user: { ...customer, status: "suspended" }, hasActivePurchase: true }))).toEqual({ entitled: false, reason: "locked" });
  });

  it("purchase unlocks", () => {
    expect(resolveAccess(facts({ hasActivePurchase: true }))).toEqual({ entitled: true, reason: "purchased" });
  });

  it("an active subscription unlocks without a purchase", () => {
    expect(resolveAccess(facts({ subscriptions: [{ status: "active", current_period_end: iso(10) }] }))).toEqual({ entitled: true, reason: "subscription" });
  });

  it("a purchase wins over a subscription as the reason (it outlives the subscription)", () => {
    const r = resolveAccess(facts({ hasActivePurchase: true, subscriptions: [{ status: "active", current_period_end: iso(10) }] }));
    expect(r.reason).toBe("purchased");
  });

  it("lapsed subscriptions do not unlock", () => {
    const subs = [
      { status: "cancelled", current_period_end: iso(-2) },
      { status: "expired", current_period_end: iso(30) },
      { status: "suspended", current_period_end: iso(30) },
    ];
    expect(resolveAccess(facts({ subscriptions: subs }))).toEqual({ entitled: false, reason: "locked" });
  });

  it("admins and owning creators are entitled; a missing resource row is locked", () => {
    expect(resolveAccess(facts({ user: { ...customer, role: "admin" } })).reason).toBe("admin");
    expect(resolveAccess(facts({ creatorId: USER })).reason).toBe("owner");
    expect(resolveAccess(facts({ resourceFound: false, subscriptions: [{ status: "active", current_period_end: null }] }))).toEqual({
      entitled: false,
      reason: "locked",
    });
  });
});

describe("PayPal status and webhook event mapping", () => {
  it("maps PayPal subscription statuses", () => {
    expect(mapPayPalStatus("APPROVAL_PENDING")).toBe("approval_pending");
    expect(mapPayPalStatus("APPROVED")).toBe("approval_pending");
    expect(mapPayPalStatus("ACTIVE")).toBe("active");
    expect(mapPayPalStatus("SUSPENDED")).toBe("suspended");
    expect(mapPayPalStatus("CANCELLED")).toBe("cancelled");
    expect(mapPayPalStatus("EXPIRED")).toBe("expired");
    expect(mapPayPalStatus("SOMETHING_NEW")).toBeNull();
    expect(mapPayPalStatus(undefined)).toBeNull();
  });

  it("maps event types to the status they announce", () => {
    expect(statusAnnouncedBy("BILLING.SUBSCRIPTION.ACTIVATED")).toBe("active");
    expect(statusAnnouncedBy("PAYMENT.SALE.COMPLETED")).toBe("active");
    expect(statusAnnouncedBy("BILLING.SUBSCRIPTION.CANCELLED")).toBe("cancelled");
    expect(statusAnnouncedBy("BILLING.SUBSCRIPTION.SUSPENDED")).toBe("suspended");
    expect(statusAnnouncedBy("BILLING.SUBSCRIPTION.EXPIRED")).toBe("expired");
    expect(statusAnnouncedBy("BILLING.SUBSCRIPTION.UPDATED")).toBeNull();
  });

  it("finds the subscription id in subscription and recurring-payment events only", () => {
    expect(subscriptionIdFromEvent({ event_type: "BILLING.SUBSCRIPTION.CANCELLED", resource: { id: "I-ABC123DEF456" } })).toBe("I-ABC123DEF456");
    expect(subscriptionIdFromEvent({ event_type: "PAYMENT.SALE.COMPLETED", resource: { id: "8XY12345", billing_agreement_id: "I-ABC123DEF456" } })).toBe("I-ABC123DEF456");
    expect(subscriptionIdFromEvent({ event_type: "PAYMENT.SALE.COMPLETED", resource: { id: "8XY12345" } })).toBeNull();
    expect(subscriptionIdFromEvent({ event_type: "PAYMENT.CAPTURE.COMPLETED", resource: { id: "I-ABC123DEF456" } })).toBeNull();
    expect(subscriptionIdFromEvent({ event_type: "BILLING.SUBSCRIPTION.ACTIVATED", resource: { id: "../../etc" } })).toBeNull();
  });

  it("matches PayPal plan ids to our plans", () => {
    expect(planForPayPalPlanId("P-YEARLY456", PLAN_IDS)).toBe("yearly");
    expect(planForPayPalPlanId("P-OTHER", PLAN_IDS)).toBeNull();
    expect(planForPayPalPlanId(undefined, PLAN_IDS)).toBeNull();
    expect(planForPayPalPlanId("", { monthly: "" })).toBeNull();
  });
});

const snap = (over: Partial<PayPalSubscriptionSnapshot> = {}): PayPalSubscriptionSnapshot => ({
  id: "I-SUB0000001",
  status: "ACTIVE",
  plan_id: PLAN_IDS.monthly,
  custom_id: USER,
  billing_info: { next_billing_time: iso(30), last_payment: { time: iso(0) } },
  ...over,
});

describe("deriveSubscriptionWrite", () => {
  it("records an active subscription with its next billing time as period end", () => {
    const r = deriveSubscriptionWrite(snap(), null, PLAN_IDS, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.write).toMatchObject({ user_id: USER, plan: "monthly", status: "active", current_period_end: iso(30), cancel_at_period_end: false, cancelled_at: null });
  });

  it("keeps the recorded period end when PayPal reports CANCELLED without a next billing time", () => {
    const existing: StoredSubscription = { user_id: USER, provider_subscription_id: "I-SUB0000001", plan: "monthly", status: "active", current_period_end: iso(12), cancelled_at: null };
    const r = deriveSubscriptionWrite(snap({ status: "CANCELLED", status_update_time: iso(0), billing_info: {} }), existing, PLAN_IDS, NOW);
    expect(r.ok && r.write).toMatchObject({ status: "cancelled", current_period_end: iso(12), cancel_at_period_end: true, cancelled_at: iso(0) });
    if (r.ok) expect(isSubscriptionEntitling(r.write, NOW)).toBe(true);
  });

  it("rejects subscriptions we didn't create for this user", () => {
    expect(deriveSubscriptionWrite(snap({ plan_id: "P-SOMEONE-ELSE" }), null, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "plan is not a configured DesignLike plan" });
    expect(deriveSubscriptionWrite(snap({ custom_id: undefined }), null, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "missing custom_id" });
    expect(deriveSubscriptionWrite(snap({ custom_id: "not-a-uuid" }), null, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "missing custom_id" });
    expect(deriveSubscriptionWrite(snap(), null, PLAN_IDS, NOW, OTHER)).toEqual({ ok: false, reason: "subscription belongs to another user" });
    const owned: StoredSubscription = { user_id: OTHER, provider_subscription_id: "I-SUB0000001", plan: "monthly", status: "active", current_period_end: null, cancelled_at: null };
    expect(deriveSubscriptionWrite(snap(), owned, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "custom_id does not match stored user" });
    expect(deriveSubscriptionWrite(snap({ status: "WEIRD" }), null, PLAN_IDS, NOW).ok).toBe(false);
  });
});

describe("syncSubscription (PayPal mocked)", () => {
  function harness(fresh: PayPalSubscriptionSnapshot, stored: StoredSubscription | null = null) {
    const rows = new Map<string, SubscriptionWrite>();
    const deps: SyncDeps = {
      fetchSubscription: vi.fn(async () => fresh),
      findStored: vi.fn(async () => stored),
      userExists: vi.fn(async (id: string) => id === USER),
      upsert: vi.fn(async (row: SubscriptionWrite) => {
        rows.set(row.provider_subscription_id, row);
      }),
      onActivated: vi.fn(async () => undefined),
      configuredPlanIds: PLAN_IDS,
      now: () => NOW,
    };
    return { deps, rows };
  }

  it("verifies with PayPal, stores the row and fires activation once", async () => {
    const { deps, rows } = harness(snap());
    const r = await syncSubscription(deps, "I-SUB0000001", USER);
    expect(r).toMatchObject({ ok: true, status: "active" });
    expect(deps.fetchSubscription).toHaveBeenCalledWith("I-SUB0000001");
    expect(rows.get("I-SUB0000001")?.status).toBe("active");
    expect(deps.onActivated).toHaveBeenCalledTimes(1);
  });

  it("is idempotent: a repeated ACTIVE sync does not re-notify", async () => {
    const stored: StoredSubscription = { user_id: USER, provider_subscription_id: "I-SUB0000001", plan: "monthly", status: "active", current_period_end: iso(30), cancelled_at: null };
    const { deps } = harness(snap(), stored);
    await syncSubscription(deps, "I-SUB0000001");
    expect(deps.upsert).toHaveBeenCalledTimes(1);
    expect(deps.onActivated).not.toHaveBeenCalled();
  });

  it("trusts the fresh PayPal state over the event (an out-of-order ACTIVATED after a cancel stays cancelled)", async () => {
    const stored: StoredSubscription = { user_id: USER, provider_subscription_id: "I-SUB0000001", plan: "monthly", status: "cancelled", current_period_end: iso(5), cancelled_at: iso(-1) };
    const { deps, rows } = harness(snap({ status: "CANCELLED", billing_info: {} }), stored);
    const r = await syncSubscription(deps, "I-SUB0000001");
    expect(r).toMatchObject({ ok: true, status: "cancelled" });
    expect(rows.get("I-SUB0000001")).toMatchObject({ current_period_end: iso(5), cancelled_at: iso(-1) });
  });

  it("refuses unknown users, mismatched ids and redirects for someone else's subscription", async () => {
    expect(await syncSubscription(harness(snap({ custom_id: OTHER })).deps, "I-SUB0000001")).toEqual({ ok: false, reason: "unknown user" });
    expect(await syncSubscription(harness(snap({ id: "I-DIFFERENT01" })).deps, "I-SUB0000001")).toEqual({ ok: false, reason: "PayPal returned a different subscription" });
    const { deps } = harness(snap());
    expect(await syncSubscription(deps, "I-SUB0000001", OTHER)).toEqual({ ok: false, reason: "subscription belongs to another user" });
    expect(deps.upsert).not.toHaveBeenCalled();
  });

  it("propagates PayPal failures so the webhook returns 500 and PayPal retries", async () => {
    const { deps } = harness(snap());
    deps.fetchSubscription = vi.fn(async () => {
      throw new Error("PayPal down");
    });
    await expect(syncSubscription(deps, "I-SUB0000001")).rejects.toThrow("PayPal down");
  });
});

describe("plans config", () => {
  it("has a monthly and a yearly plan in USD with a computed yearly saving", () => {
    expect(plans.monthly.interval).toBe("MONTH");
    expect(plans.yearly.interval).toBe("YEAR");
    const s = yearlySaving();
    expect(s.savedMinor).toBe(plans.monthly.priceMinor * 12 - plans.yearly.priceMinor);
    expect(s.percent).toBeGreaterThanOrEqual(0);
    expect(isPlanId("yearly")).toBe(true);
    expect(isPlanId("lifetime")).toBe(false);
  });
});
