/**
 * DesignLike Pro subscription plans: the single place prices and intervals live.
 *
 * OWNER-EDITABLE. The prices below are PLACEHOLDERS ($12/month, $96/year) and
 * have not been confirmed. If you change a price here you must also create a
 * new PayPal billing plan at that price (`npm run paypal:create-plans`) and put
 * its id in the matching env var: PayPal charges what the plan says, not what
 * this file says. This file only controls what the site displays.
 *
 * Two providers, two separately set prices (there is NO currency conversion
 * anywhere in the app):
 *   - PayPal, in US dollars, for buyers outside India (`priceMinor`, cents).
 *   - Razorpay, in Indian rupees, with UPI AutoPay (PhonePe, Google Pay, Paytm,
 *     any UPI app), cards and netbanking (`inrPriceMinor`, paise).
 *
 * Safe to import from client components: it holds no secrets. The provider plan
 * ids are read on the server from env vars (see src/lib/env.server.ts).
 */

export type PlanId = "monthly" | "yearly";

export interface Plan {
  id: PlanId;
  name: string;
  /** Billing interval as PayPal's interval_unit. */
  interval: "MONTH" | "YEAR";
  /** Price per interval in minor units (cents). PLACEHOLDER: owner to confirm. */
  priceMinor: number;
  currency: "USD";
  /** Server env var that holds this plan's PayPal billing plan id. */
  envVar: "PAYPAL_PLAN_ID_MONTHLY" | "PAYPAL_PLAN_ID_YEARLY";
  /**
   * Price per interval in Indian rupees, in paise (₹1 = 100 paise), charged by
   * Razorpay. OWNER-EDITABLE PLACEHOLDER, set on its own: it is NOT derived
   * from the USD price. If you change it, create a new Razorpay plan at that
   * price (`npm run razorpay:create-plans`) and update the env var below:
   * Razorpay charges what the plan says, not what this file says.
   */
  inrPriceMinor: number;
  /** Server env var that holds this plan's Razorpay plan id. */
  razorpayEnvVar: "RAZORPAY_PLAN_ID_MONTHLY" | "RAZORPAY_PLAN_ID_YEARLY";
}

export const PRO_NAME = "DesignLike Pro";

export const plans: Record<PlanId, Plan> = {
  // INR prices confirmed by the owner 2026-12-24: ₹299 a month, ₹2,499 a year. USD ($12 / $96) still placeholders.
  monthly: {
    id: "monthly",
    name: "Pro Monthly",
    interval: "MONTH",
    priceMinor: 1200,
    currency: "USD",
    envVar: "PAYPAL_PLAN_ID_MONTHLY",
    inrPriceMinor: 29_900,
    razorpayEnvVar: "RAZORPAY_PLAN_ID_MONTHLY",
  },
  yearly: {
    id: "yearly",
    name: "Pro Yearly",
    interval: "YEAR",
    priceMinor: 9600,
    currency: "USD",
    envVar: "PAYPAL_PLAN_ID_YEARLY",
    inrPriceMinor: 249_900,
    razorpayEnvVar: "RAZORPAY_PLAN_ID_YEARLY",
  },
};

/* ------------------------------------------------------- billing providers */

/** Who takes the money: PayPal (USD, international) or Razorpay (INR, India). */
export type BillingProvider = "paypal" | "razorpay";
export type BillingCurrency = "USD" | "INR";

export const BILLING_PROVIDERS: readonly BillingProvider[] = ["paypal", "razorpay"];

export function isBillingProvider(value: unknown): value is BillingProvider {
  return value === "paypal" || value === "razorpay";
}

export const providerCurrency: Record<BillingProvider, BillingCurrency> = { paypal: "USD", razorpay: "INR" };

export const providerLabel: Record<BillingProvider, string> = { paypal: "PayPal", razorpay: "Razorpay" };

/** The price a plan is charged at through a provider. Each currency's price is set by the owner; nothing is converted. */
export function planPrice(planId: PlanId, provider: BillingProvider): { amountMinor: number; currency: BillingCurrency } {
  const plan = plans[planId];
  return provider === "razorpay" ? { amountMinor: plan.inrPriceMinor, currency: "INR" } : { amountMinor: plan.priceMinor, currency: "USD" };
}

/**
 * The provider the pricing card starts on. India (by the hosting platform's
 * IP-country header) starts on INR, everyone else on USD. If that provider
 * isn't set up but the other one is, start on the other one; the choice stays
 * visible and labelled with its currency, so nothing switches silently.
 * Null when neither is available.
 */
export function defaultBillingProvider(country: string | null | undefined, available: Record<BillingProvider, boolean>): BillingProvider | null {
  const preferred: BillingProvider = country?.trim().toUpperCase() === "IN" ? "razorpay" : "paypal";
  const other: BillingProvider = preferred === "razorpay" ? "paypal" : "razorpay";
  if (available[preferred]) return preferred;
  if (available[other]) return other;
  return null;
}

export const PLAN_IDS = Object.keys(plans) as PlanId[];

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === "string" && (PLAN_IDS as string[]).includes(value);
}

/** What a year costs on monthly billing versus the yearly plan. */
export function yearlySaving(p: Record<PlanId, Plan> = plans, provider: BillingProvider = "paypal"): { savedMinor: number; percent: number } {
  const price = (plan: Plan) => (provider === "razorpay" ? plan.inrPriceMinor : plan.priceMinor);
  const monthlyYear = price(p.monthly) * 12;
  const savedMinor = Math.max(0, monthlyYear - price(p.yearly));
  return { savedMinor, percent: monthlyYear > 0 ? Math.round((savedMinor / monthlyYear) * 100) : 0 };
}

/** "$12", "₹3,999": whole amounts without decimals. INR uses Indian digit grouping. */
export function formatPlanPrice(price: { amountMinor: number; currency: BillingCurrency }): string {
  return new Intl.NumberFormat(price.currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: price.currency,
    minimumFractionDigits: price.amountMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price.amountMinor / 100);
}
