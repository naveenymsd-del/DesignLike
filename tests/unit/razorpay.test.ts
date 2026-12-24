import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { hmacSha256Hex, safeEqualHex, verifySubscriptionPaymentSignature, verifyWebhookSignature } from "@/lib/razorpay/signature";
import {
  deriveRazorpayWrite,
  mapRazorpayStatus,
  razorpaySubscriptionIdFromEvent,
  statusAnnouncedByRazorpay,
  validRazorpayPaymentId,
  validRazorpaySubscriptionId,
  type RazorpaySubscriptionSnapshot,
} from "@/features/subscriptions/razorpay-logic";
import { isSubscriptionEntitling, type StoredSubscription, type SubscriptionWrite } from "@/features/subscriptions/logic";
import { syncRazorpaySubscription, type RazorpaySyncDeps } from "@/features/subscriptions/sync";
import { createRazorpayApi } from "@/lib/razorpay/api";
import { defaultBillingProvider, formatPlanPrice, planPrice, plans, yearlySaving } from "@/config/plans";

const KEY_SECRET = "test_key_secret_abc123";
const WEBHOOK_SECRET = "whsec_designlike_test";
const PAY = "pay_29QQoUBi66xm2f";
const SUB = "sub_00000000000001";
const NOW = new Date("2027-01-15T12:00:00Z");
const DAY = 86_400;
const unix = (offsetDays: number) => Math.floor(NOW.getTime() / 1000) + offsetDays * DAY;
const iso = (offsetDays: number) => new Date(unix(offsetDays) * 1000).toISOString();
const USER = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const PLAN_IDS = { monthly: "plan_MONTHLY0000001", yearly: "plan_YEARLY00000001" };

const sign = (secret: string, msg: string) => createHmac("sha256", secret).update(msg).digest("hex");

describe("Razorpay checkout signature (payment_id|subscription_id)", () => {
  const good = sign(KEY_SECRET, `${PAY}|${SUB}`);

  it("accepts the signature Razorpay computes", () => {
    expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: SUB, signature: good, keySecret: KEY_SECRET })).toBe(true);
    expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: SUB, signature: good.toUpperCase(), keySecret: KEY_SECRET })).toBe(true);
  });

  it("rejects a wrong secret, swapped or tampered ids and malformed signatures", () => {
    expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: SUB, signature: good, keySecret: "other" })).toBe(false);
    expect(verifySubscriptionPaymentSignature({ paymentId: "pay_FORGED00000000", subscriptionId: SUB, signature: good, keySecret: KEY_SECRET })).toBe(false);
    expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: "sub_00000000000002", signature: good, keySecret: KEY_SECRET })).toBe(false);
    expect(verifySubscriptionPaymentSignature({ paymentId: SUB, subscriptionId: PAY, signature: good, keySecret: KEY_SECRET })).toBe(false);
    const flipped = (good[0] === "a" ? "b" : "a") + good.slice(1);
    expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: SUB, signature: flipped, keySecret: KEY_SECRET })).toBe(false);
    for (const bad of ["", "zz", good.slice(0, 63), `${good}00`, null, undefined]) {
      expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: SUB, signature: bad, keySecret: KEY_SECRET })).toBe(false);
    }
  });

  it("never verifies without a secret", () => {
    expect(verifySubscriptionPaymentSignature({ paymentId: PAY, subscriptionId: SUB, signature: sign("", `${PAY}|${SUB}`), keySecret: "" })).toBe(false);
  });
});

describe("Razorpay webhook signature (raw body)", () => {
  const body = JSON.stringify({ entity: "event", event: "subscription.charged", payload: { subscription: { entity: { id: SUB } } } });
  const good = sign(WEBHOOK_SECRET, body);

  it("accepts the exact raw body", () => {
    expect(verifyWebhookSignature({ rawBody: body, signature: good, webhookSecret: WEBHOOK_SECRET })).toBe(true);
  });

  it("rejects a tampered body, re-serialised JSON, wrong secret or missing header", () => {
    expect(verifyWebhookSignature({ rawBody: body.replace("charged", "activated"), signature: good, webhookSecret: WEBHOOK_SECRET })).toBe(false);
    expect(verifyWebhookSignature({ rawBody: JSON.stringify(JSON.parse(body), null, 2), signature: good, webhookSecret: WEBHOOK_SECRET })).toBe(false);
    expect(verifyWebhookSignature({ rawBody: body, signature: good, webhookSecret: KEY_SECRET })).toBe(false);
    expect(verifyWebhookSignature({ rawBody: body, signature: null, webhookSecret: WEBHOOK_SECRET })).toBe(false);
    expect(verifyWebhookSignature({ rawBody: body, signature: good, webhookSecret: "" })).toBe(false);
  });

  it("compares in constant time only equal-length hex digests", () => {
    expect(safeEqualHex(hmacSha256Hex("k", "m"), hmacSha256Hex("k", "m"))).toBe(true);
    expect(safeEqualHex(hmacSha256Hex("k", "m"), "not-hex")).toBe(false);
  });
});

describe("Razorpay status mapping and ids", () => {
  it("maps every documented status, and nothing else", () => {
    expect(mapRazorpayStatus("created")).toBe("approval_pending");
    expect(mapRazorpayStatus("authenticated")).toBe("approval_pending");
    expect(mapRazorpayStatus("active")).toBe("active");
    expect(mapRazorpayStatus("pending")).toBe("active");
    expect(mapRazorpayStatus("halted")).toBe("suspended");
    expect(mapRazorpayStatus("paused")).toBe("suspended");
    expect(mapRazorpayStatus("cancelled")).toBe("cancelled");
    expect(mapRazorpayStatus("completed")).toBe("cancelled");
    expect(mapRazorpayStatus("expired")).toBe("expired");
    expect(mapRazorpayStatus("ACTIVE")).toBeNull();
    expect(mapRazorpayStatus(undefined)).toBeNull();
  });

  it("validates ids", () => {
    expect(validRazorpaySubscriptionId(SUB)).toBe(true);
    expect(validRazorpaySubscriptionId("I-ABC123DEF456")).toBe(false);
    expect(validRazorpaySubscriptionId("sub_../../x")).toBe(false);
    expect(validRazorpayPaymentId(PAY)).toBe(true);
    expect(validRazorpayPaymentId("pay_")).toBe(false);
  });

  it("routes subscription events by the subscription in the payload", () => {
    expect(razorpaySubscriptionIdFromEvent({ event: "subscription.charged", payload: { subscription: { entity: { id: SUB } } } })).toBe(SUB);
    expect(razorpaySubscriptionIdFromEvent({ event: "payment.captured", payload: { subscription: { entity: { id: SUB } } } })).toBeNull();
    expect(razorpaySubscriptionIdFromEvent({ event: "subscription.halted", payload: { subscription: { entity: { id: "nope" } } } })).toBeNull();
    expect(statusAnnouncedByRazorpay("subscription.halted")).toBe("suspended");
    expect(statusAnnouncedByRazorpay("subscription.completed")).toBe("cancelled");
    expect(statusAnnouncedByRazorpay("order.paid")).toBeNull();
  });
});

const snap = (over: Partial<RazorpaySubscriptionSnapshot> = {}): RazorpaySubscriptionSnapshot => ({
  id: SUB,
  entity: "subscription",
  plan_id: PLAN_IDS.monthly,
  status: "active",
  current_start: unix(-1),
  current_end: unix(29),
  paid_count: 1,
  notes: { user_id: USER, plan: "monthly" },
  ...over,
});

const stored = (over: Partial<StoredSubscription> = {}): StoredSubscription => ({
  user_id: USER,
  provider_subscription_id: SUB,
  plan: "monthly",
  status: "active",
  current_period_end: iso(29),
  cancelled_at: null,
  cancel_at_period_end: false,
  ...over,
});

describe("deriveRazorpayWrite", () => {
  it("records an active subscription with current_end as the period end", () => {
    const r = deriveRazorpayWrite(snap(), null, PLAN_IDS, NOW);
    expect(r.ok && r.write).toMatchObject({ provider: "razorpay", user_id: USER, plan: "monthly", status: "active", current_period_end: iso(29), last_payment_at: iso(-1) });
  });

  it("stores a renewal the subscriber cancelled as cancelled, with access to the cycle end", () => {
    const r = deriveRazorpayWrite(snap(), stored({ cancel_at_period_end: true }), PLAN_IDS, NOW);
    expect(r.ok && r.write).toMatchObject({ status: "cancelled", cancel_at_period_end: true, current_period_end: iso(29), cancelled_at: NOW.toISOString() });
    if (r.ok) {
      expect(isSubscriptionEntitling(r.write, NOW)).toBe(true);
      expect(isSubscriptionEntitling(r.write, new Date(unix(30) * 1000))).toBe(false);
    }
  });

  it("keeps the recorded period end when Razorpay omits current_end; halted removes access", () => {
    const r = deriveRazorpayWrite(snap({ status: "halted", current_end: null }), stored({ current_period_end: iso(-2) }), PLAN_IDS, NOW);
    expect(r.ok && r.write).toMatchObject({ status: "suspended", current_period_end: iso(-2) });
    if (r.ok) expect(isSubscriptionEntitling(r.write, NOW)).toBe(false);
  });

  it("rejects subscriptions we didn't create for this user", () => {
    expect(deriveRazorpayWrite(snap({ plan_id: "plan_SOMEONEELSE001" }), null, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "plan is not a configured DesignLike plan" });
    expect(deriveRazorpayWrite(snap({ notes: [] }), null, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "missing notes.user_id" });
    expect(deriveRazorpayWrite(snap({ notes: { user_id: "x" } }), null, PLAN_IDS, NOW)).toEqual({ ok: false, reason: "missing notes.user_id" });
    expect(deriveRazorpayWrite(snap(), null, PLAN_IDS, NOW, OTHER)).toEqual({ ok: false, reason: "subscription belongs to another user" });
    expect(deriveRazorpayWrite(snap(), stored({ user_id: OTHER }), PLAN_IDS, NOW)).toEqual({ ok: false, reason: "notes.user_id does not match stored user" });
    expect(deriveRazorpayWrite(snap({ status: "weird" }), null, PLAN_IDS, NOW).ok).toBe(false);
  });
});

describe("syncRazorpaySubscription (Razorpay mocked)", () => {
  function harness(fresh: RazorpaySubscriptionSnapshot, existing: StoredSubscription | null = null) {
    const rows = new Map<string, SubscriptionWrite>();
    const deps: RazorpaySyncDeps = {
      fetchSubscription: vi.fn(async () => fresh),
      findStored: vi.fn(async () => existing),
      userExists: vi.fn(async (id: string) => id === USER),
      upsert: vi.fn(async (row: SubscriptionWrite) => void rows.set(row.provider_subscription_id, row)),
      onActivated: vi.fn(async () => undefined),
      configuredPlanIds: PLAN_IDS,
      now: () => NOW,
    };
    return { deps, rows };
  }

  it("reads back from Razorpay, stores and fires activation once", async () => {
    const { deps, rows } = harness(snap());
    expect(await syncRazorpaySubscription(deps, SUB, USER)).toMatchObject({ ok: true, status: "active" });
    expect(rows.get(SUB)?.provider).toBe("razorpay");
    expect(deps.onActivated).toHaveBeenCalledTimes(1);
  });

  it("refuses a different subscription id and someone else's subscription", async () => {
    expect(await syncRazorpaySubscription(harness(snap({ id: "sub_00000000000009" })).deps, SUB)).toEqual({ ok: false, reason: "Razorpay returned a different subscription" });
    const { deps } = harness(snap());
    expect(await syncRazorpaySubscription(deps, SUB, OTHER)).toEqual({ ok: false, reason: "subscription belongs to another user" });
    expect(deps.upsert).not.toHaveBeenCalled();
  });
});

describe("Razorpay REST client (HTTP mocked)", () => {
  function api(response: { status: number; body: unknown }) {
    const fetchImpl = vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(async () => new Response(JSON.stringify(response.body), { status: response.status }));
    return { client: createRazorpayApi({ keyId: "rzp_test_abc", keySecret: "secret", fetchImpl: fetchImpl as unknown as typeof fetch }), fetchImpl };
  }

  it("creates a subscription with basic auth, the user id in notes and customer_notify", async () => {
    const { client, fetchImpl } = api({ status: 200, body: snap({ status: "created" }) });
    const created = await client.createSubscription({ planId: PLAN_IDS.monthly, totalCount: 120, userId: USER, plan: "monthly" });
    expect(created.id).toBe(SUB);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(String(url)).toBe("https://api.razorpay.com/v1/subscriptions");
    expect((init?.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from("rzp_test_abc:secret").toString("base64")}`);
    expect(JSON.parse(String(init?.body))).toMatchObject({ plan_id: PLAN_IDS.monthly, total_count: 120, customer_notify: 1, notes: { user_id: USER } });
  });

  it("cancels at cycle end, treats already-cancelled as done and throws on other errors", async () => {
    const ok = api({ status: 200, body: snap() });
    await ok.client.cancelSubscriptionAtCycleEnd(SUB);
    expect(JSON.parse(String(ok.fetchImpl.mock.calls[0][1]?.body))).toEqual({ cancel_at_cycle_end: 1 });
    const done = api({ status: 400, body: { error: { description: "Subscription is not cancellable in cancelled status." } } });
    await expect(done.client.cancelSubscriptionAtCycleEnd(SUB)).resolves.toBeNull();
    const broken = api({ status: 500, body: {} });
    await expect(broken.client.cancelSubscriptionAtCycleEnd(SUB)).rejects.toThrow();
    await expect(api({ status: 404, body: {} }).client.getSubscription(SUB)).rejects.toThrow();
  });
});

describe("provider selection and INR prices", () => {
  const both = { paypal: true, razorpay: true };
  it("starts India on INR (Razorpay) and everyone else on USD (PayPal)", () => {
    expect(defaultBillingProvider("IN", both)).toBe("razorpay");
    expect(defaultBillingProvider("in", both)).toBe("razorpay");
    expect(defaultBillingProvider("US", both)).toBe("paypal");
    expect(defaultBillingProvider(null, both)).toBe("paypal");
  });

  it("falls back to whichever provider is set up, or none", () => {
    expect(defaultBillingProvider("IN", { paypal: true, razorpay: false })).toBe("paypal");
    expect(defaultBillingProvider("DE", { paypal: false, razorpay: true })).toBe("razorpay");
    expect(defaultBillingProvider("IN", { paypal: false, razorpay: false })).toBeNull();
  });

  it("uses the owner-set INR price, never a conversion", () => {
    expect(planPrice("monthly", "razorpay")).toEqual({ amountMinor: plans.monthly.inrPriceMinor, currency: "INR" });
    expect(planPrice("yearly", "paypal")).toEqual({ amountMinor: plans.yearly.priceMinor, currency: "USD" });
    expect(formatPlanPrice({ amountMinor: 399_900, currency: "INR" })).toBe("₹3,999");
    expect(formatPlanPrice({ amountMinor: 1200, currency: "USD" })).toBe("$12");
    expect(yearlySaving(plans, "razorpay").savedMinor).toBe(plans.monthly.inrPriceMinor * 12 - plans.yearly.inrPriceMinor);
  });
});
