/**
 * DesignLike Pro subscription plans: the single place prices and intervals live.
 *
 * OWNER-EDITABLE. The prices below are PLACEHOLDERS ($12/month, $96/year) and
 * have not been confirmed. If you change a price here you must also create a
 * new PayPal billing plan at that price (`npm run paypal:create-plans`) and put
 * its id in the matching env var: PayPal charges what the plan says, not what
 * this file says. This file only controls what the site displays.
 *
 * Safe to import from client components: it holds no secrets. The PayPal plan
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
}

export const PRO_NAME = "DesignLike Pro";

export const plans: Record<PlanId, Plan> = {
  monthly: { id: "monthly", name: "Pro Monthly", interval: "MONTH", priceMinor: 1200, currency: "USD", envVar: "PAYPAL_PLAN_ID_MONTHLY" },
  yearly: { id: "yearly", name: "Pro Yearly", interval: "YEAR", priceMinor: 9600, currency: "USD", envVar: "PAYPAL_PLAN_ID_YEARLY" },
};

export const PLAN_IDS = Object.keys(plans) as PlanId[];

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === "string" && (PLAN_IDS as string[]).includes(value);
}

/** What a year costs on monthly billing versus the yearly plan. */
export function yearlySaving(p: Record<PlanId, Plan> = plans): { savedMinor: number; percent: number } {
  const monthlyYear = p.monthly.priceMinor * 12;
  const savedMinor = Math.max(0, monthlyYear - p.yearly.priceMinor);
  return { savedMinor, percent: monthlyYear > 0 ? Math.round((savedMinor / monthlyYear) * 100) : 0 };
}
