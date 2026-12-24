/**
 * Creates (or finds) the DesignLike Pro billing plans at PayPal and Razorpay.
 * Shared by the owner scripts (scripts/paypal-create-plans.ts,
 * scripts/razorpay-create-plans.ts) and the admin "Payment plans" panel
 * (src/features/admin/actions/payment-plans.ts).
 *
 * Idempotent: before creating anything it lists what already exists and
 * reuses an active plan with the same product name, interval, amount and
 * currency. A price change in src/config/plans.ts therefore creates a new plan
 * (the old one keeps billing its existing subscribers) instead of a duplicate.
 *
 * Credentials and fetch are passed in, so this module holds no secrets and is
 * unit-tested with a mocked fetch (tests/unit/plan-setup.test.ts). Relative
 * imports keep it runnable from tsx scripts.
 */
import { plans, PRO_NAME, type Plan, type PlanId } from "../../config/plans";

export type PlanSetupProvider = "paypal" | "razorpay";

export interface PlanSetupEntry {
  plan: PlanId;
  envVar: string;
  id: string;
  /** True when this run created it; false when an existing matching plan was reused. */
  created: boolean;
  /** Human-readable price, e.g. "12.00 USD per month". */
  price: string;
}

export interface PlanSetupResult {
  provider: PlanSetupProvider;
  mode: "sandbox" | "test" | "live";
  productId: string | null;
  plans: PlanSetupEntry[];
}

export class PlanSetupError extends Error {
  constructor(
    message: string,
    readonly code: "missing_credentials" | "rejected_credentials" | "provider_error",
  ) {
    super(message);
    this.name = "PlanSetupError";
  }
}

const PLAN_ORDER: PlanId[] = ["monthly", "yearly"];
const MAX_PAGES = 10;

function decimal(minor: number): string {
  return `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

function planLabel(plan: Plan): string {
  return plan.id === "monthly" ? "monthly" : "yearly";
}

/** The name both providers' plans carry, e.g. "DesignLike Pro (monthly)". */
export function proPlanName(plan: Plan): string {
  return `${PRO_NAME} (${planLabel(plan)})`;
}

async function readJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return (text ? JSON.parse(text) : {}) as T;
  } catch {
    return {} as T;
  }
}

/* ===================================================================== PayPal */

export interface PayPalSetupInput {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  fetchImpl?: typeof fetch;
  /** Request id factory for POSTs (PayPal-Request-Id). */
  requestId?: () => string;
}

interface PayPalPlanSummary {
  id: string;
  name?: string;
  status?: string;
  product_id?: string;
}

interface PayPalPlanDetail extends PayPalPlanSummary {
  billing_cycles?: {
    tenure_type?: string;
    frequency?: { interval_unit?: string; interval_count?: number };
    pricing_scheme?: { fixed_price?: { value?: string; currency_code?: string } };
  }[];
}

export function payPalPlanBody(productId: string, plan: Plan) {
  return {
    product_id: productId,
    name: proPlanName(plan),
    description: `${PRO_NAME}: every premium resource while subscribed. Billed ${planLabel(plan)}.`,
    status: "ACTIVE",
    billing_cycles: [
      {
        frequency: { interval_unit: plan.interval, interval_count: 1 },
        tenure_type: "REGULAR",
        sequence: 1,
        total_cycles: 0, // renews until cancelled
        pricing_scheme: { fixed_price: { value: decimal(plan.priceMinor), currency_code: plan.currency } },
      },
    ],
    payment_preferences: {
      auto_bill_outstanding: true,
      setup_fee_failure_action: "CANCEL",
      // After 3 failed renewal attempts PayPal suspends the subscription (BILLING.SUBSCRIPTION.SUSPENDED).
      payment_failure_threshold: 3,
    },
  };
}

export const payPalProductBody = { name: PRO_NAME, description: "Subscription to every premium DesignLike resource.", type: "DIGITAL", category: "SOFTWARE" };

/** Does an existing PayPal plan bill exactly what this plan says? */
export function payPalPlanMatches(detail: PayPalPlanDetail, plan: Plan): boolean {
  if (detail.status !== "ACTIVE") return false;
  const regular = detail.billing_cycles?.find((c) => c.tenure_type === "REGULAR");
  const price = regular?.pricing_scheme?.fixed_price;
  return (
    regular?.frequency?.interval_unit === plan.interval &&
    (regular.frequency.interval_count ?? 1) === 1 &&
    price?.currency_code === plan.currency &&
    price.value !== undefined &&
    Math.round(Number(price.value) * 100) === plan.priceMinor
  );
}

export async function ensurePayPalPlans(input: PayPalSetupInput): Promise<PlanSetupResult> {
  if (!input.clientId || !input.clientSecret) throw new PlanSetupError("PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET aren't set.", "missing_credentials");
  const doFetch = input.fetchImpl ?? fetch;
  const base = (input.baseUrl || "https://api-m.sandbox.paypal.com").replace(/\/$/, "");
  const mode = base.includes("sandbox") ? "sandbox" : "live";
  const requestId = input.requestId ?? (() => crypto.randomUUID());

  const tokenRes = await doFetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${input.clientId}:${input.clientSecret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (tokenRes.status === 401 || tokenRes.status === 403) {
    throw new PlanSetupError(`PayPal rejected the credentials (${tokenRes.status}). Check PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET and that PAYPAL_API_BASE_URL matches them (${mode}).`, "rejected_credentials");
  }
  if (!tokenRes.ok) throw new PlanSetupError(`PayPal authentication failed (${tokenRes.status}).`, "provider_error");
  const token = (await readJson<{ access_token?: string }>(tokenRes)).access_token;
  if (!token) throw new PlanSetupError("PayPal returned no access token.", "provider_error");

  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" };
  async function get<T>(path: string): Promise<T> {
    const res = await doFetch(`${base}${path}`, { method: "GET", headers, cache: "no-store" });
    if (!res.ok) throw new PlanSetupError(`PayPal GET ${path.split("?")[0]} failed (${res.status}).`, "provider_error");
    return readJson<T>(res);
  }
  async function post<T>(path: string, body: unknown): Promise<T> {
    const res = await doFetch(`${base}${path}`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=representation", "PayPal-Request-Id": requestId() },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) throw new PlanSetupError(`PayPal POST ${path} failed (${res.status}).`, "provider_error");
    return readJson<T>(res);
  }

  // 1. Existing products called "DesignLike Pro".
  const productIds: string[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const list = await get<{ products?: { id: string; name?: string }[]; total_pages?: number }>(`/v1/catalogs/products?page_size=20&page=${page}&total_required=true`);
    for (const p of list.products ?? []) if (p.name === PRO_NAME) productIds.push(p.id);
    if (!list.total_pages || page >= list.total_pages) break;
  }

  // 2. Their active plans, matched on interval, amount and currency.
  const found: Partial<Record<PlanId, { id: string; productId: string }>> = {};
  for (const productId of productIds) {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const list = await get<{ plans?: PayPalPlanSummary[]; total_pages?: number }>(
        `/v1/billing/plans?product_id=${encodeURIComponent(productId)}&page_size=20&page=${page}&total_required=true`,
      );
      for (const summary of list.plans ?? []) {
        if (summary.status && summary.status !== "ACTIVE") continue;
        const missing = PLAN_ORDER.filter((id) => !found[id]);
        if (!missing.length) break;
        const detail = await get<PayPalPlanDetail>(`/v1/billing/plans/${encodeURIComponent(summary.id)}`);
        for (const id of missing) if (payPalPlanMatches(detail, plans[id])) found[id] = { id: detail.id, productId };
      }
      if (!list.total_pages || page >= list.total_pages) break;
    }
  }

  // 3. Create only what's missing, under an existing product when there is one.
  let productId = PLAN_ORDER.map((id) => found[id]?.productId).find(Boolean) ?? productIds[0] ?? null;
  const entries: PlanSetupEntry[] = [];
  for (const id of PLAN_ORDER) {
    const plan = plans[id];
    const price = `${decimal(plan.priceMinor)} ${plan.currency} per ${plan.interval === "MONTH" ? "month" : "year"}`;
    const existing = found[id];
    if (existing) {
      entries.push({ plan: id, envVar: plan.envVar, id: existing.id, created: false, price });
      continue;
    }
    if (!productId) productId = (await post<{ id: string }>("/v1/catalogs/products", payPalProductBody)).id;
    const created = await post<{ id?: string }>("/v1/billing/plans", payPalPlanBody(productId, plan));
    if (!created.id) throw new PlanSetupError("PayPal created the plan but returned no id. Check the PayPal dashboard before retrying.", "provider_error");
    entries.push({ plan: id, envVar: plan.envVar, id: created.id, created: true, price });
  }
  return { provider: "paypal", mode, productId, plans: entries };
}

/* =================================================================== Razorpay */

export const RAZORPAY_API = "https://api.razorpay.com/v1";

export interface RazorpaySetupInput {
  keyId: string;
  keySecret: string;
  fetchImpl?: typeof fetch;
}

interface RazorpayPlanEntity {
  id: string;
  period?: string;
  interval?: number;
  item?: { name?: string; amount?: number; currency?: string; active?: boolean };
}

export function razorpayPeriod(plan: Plan): "monthly" | "yearly" {
  return plan.interval === "MONTH" ? "monthly" : "yearly";
}

export function razorpayPlanBody(plan: Plan) {
  return {
    period: razorpayPeriod(plan),
    interval: 1,
    item: {
      name: proPlanName(plan),
      amount: plan.inrPriceMinor,
      currency: "INR",
      description: `${PRO_NAME}: every premium resource while subscribed. Billed ${planLabel(plan)}.`,
    },
    notes: { app: "designlike", plan: plan.id },
  };
}

/** Does an existing Razorpay plan bill exactly what this plan says? */
export function razorpayPlanMatches(entity: RazorpayPlanEntity, plan: Plan): boolean {
  return (
    entity.item?.name === proPlanName(plan) &&
    entity.item.active !== false &&
    entity.period === razorpayPeriod(plan) &&
    (entity.interval ?? 1) === 1 &&
    entity.item.currency === "INR" &&
    entity.item.amount === plan.inrPriceMinor
  );
}

export function razorpayMode(keyId: string): "test" | "live" {
  return keyId.startsWith("rzp_live_") ? "live" : "test";
}

export async function ensureRazorpayPlans(input: RazorpaySetupInput): Promise<PlanSetupResult> {
  if (!input.keyId || !input.keySecret) throw new PlanSetupError("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET aren't set.", "missing_credentials");
  const doFetch = input.fetchImpl ?? fetch;
  const mode = razorpayMode(input.keyId);
  const headers = { Authorization: `Basic ${Buffer.from(`${input.keyId}:${input.keySecret}`).toString("base64")}`, "Content-Type": "application/json" };

  async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
    const res = await doFetch(`${RAZORPAY_API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    if (res.status === 401) throw new PlanSetupError(`Razorpay rejected the API keys (401). Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (${mode} mode).`, "rejected_credentials");
    if (!res.ok) {
      const err = await readJson<{ error?: { description?: string } }>(res);
      const hint = /subscription/i.test(err.error?.description ?? "") ? " Subscriptions may not be enabled on this Razorpay account yet." : "";
      throw new PlanSetupError(`Razorpay ${method} ${path.split("?")[0]} failed (${res.status}).${hint}`, "provider_error");
    }
    return readJson<T>(res);
  }

  const found: Partial<Record<PlanId, string>> = {};
  for (let page = 0; page < MAX_PAGES; page++) {
    const list = await call<{ items?: RazorpayPlanEntity[]; count?: number }>("GET", `/plans?count=100&skip=${page * 100}`);
    const items = list.items ?? [];
    for (const entity of items) for (const id of PLAN_ORDER) if (!found[id] && razorpayPlanMatches(entity, plans[id])) found[id] = entity.id;
    if (items.length < 100 || PLAN_ORDER.every((id) => found[id])) break;
  }

  const entries: PlanSetupEntry[] = [];
  for (const id of PLAN_ORDER) {
    const plan = plans[id];
    const price = `${decimal(plan.inrPriceMinor)} INR per ${plan.interval === "MONTH" ? "month" : "year"}`;
    const existing = found[id];
    if (existing) {
      entries.push({ plan: id, envVar: plan.razorpayEnvVar, id: existing, created: false, price });
      continue;
    }
    const created = await call<{ id?: string }>("POST", "/plans", razorpayPlanBody(plan));
    if (!created.id) throw new PlanSetupError("Razorpay created the plan but returned no id. Check the Razorpay dashboard before retrying.", "provider_error");
    entries.push({ plan: id, envVar: plan.razorpayEnvVar, id: created.id, created: true, price });
  }
  return { provider: "razorpay", mode, productId: null, plans: entries };
}
