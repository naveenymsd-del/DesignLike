import "server-only";

export const serverEnv = {
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "",
  paypalClientId: process.env.PAYPAL_CLIENT_ID ?? "",
  paypalClientSecret: process.env.PAYPAL_CLIENT_SECRET ?? "",
  paypalApiBaseUrl: process.env.PAYPAL_API_BASE_URL ?? "https://api-m.sandbox.paypal.com",
  paypalWebhookId: process.env.PAYPAL_WEBHOOK_ID ?? "",
  /** PayPal billing plan ids for DesignLike Pro (create them with `npm run paypal:create-plans`). */
  paypalPlanIdMonthly: process.env.PAYPAL_PLAN_ID_MONTHLY ?? "",
  paypalPlanIdYearly: process.env.PAYPAL_PLAN_ID_YEARLY ?? "",
  emailApiKey: process.env.EMAIL_PROVIDER_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM_ADDRESS ?? "",
};

export function isServiceRoleConfigured(): boolean {
  return Boolean(serverEnv.supabaseServiceRoleKey && (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL));
}

export function isPayPalConfigured(): boolean {
  return Boolean(serverEnv.paypalClientId && serverEnv.paypalClientSecret && serverEnv.paypalApiBaseUrl);
}

/** Configured PayPal plan id per DesignLike plan; missing ids are left out. */
export function configuredPlanIds(): Partial<Record<"monthly" | "yearly", string>> {
  const out: Partial<Record<"monthly" | "yearly", string>> = {};
  if (serverEnv.paypalPlanIdMonthly) out.monthly = serverEnv.paypalPlanIdMonthly;
  if (serverEnv.paypalPlanIdYearly) out.yearly = serverEnv.paypalPlanIdYearly;
  return out;
}

/**
 * Subscriptions need PayPal credentials, a webhook id (renewals and
 * cancellations arrive by webhook), the service role (to record them) and
 * both plan ids. Anything missing: the UI says subscriptions aren't available.
 */
export function isSubscriptionConfigured(): boolean {
  return Boolean(
    isPayPalConfigured() && serverEnv.paypalWebhookId && isServiceRoleConfigured() && serverEnv.paypalPlanIdMonthly && serverEnv.paypalPlanIdYearly,
  );
}

export function isEmailConfigured(): boolean {
  return Boolean(serverEnv.emailApiKey && serverEnv.emailFrom);
}
