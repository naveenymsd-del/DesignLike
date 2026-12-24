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
  /** Razorpay (India, INR): API key pair from Dashboard → Account & Settings → API Keys. */
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
  /** The secret you typed when creating the Razorpay webhook (not the API secret). */
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
  /** Razorpay plan ids for DesignLike Pro (create them with `npm run razorpay:create-plans`). */
  razorpayPlanIdMonthly: process.env.RAZORPAY_PLAN_ID_MONTHLY ?? "",
  razorpayPlanIdYearly: process.env.RAZORPAY_PLAN_ID_YEARLY ?? "",
  /** Public key id for Checkout.js. Must be the same key as RAZORPAY_KEY_ID. */
  razorpayPublicKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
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
 * PayPal subscriptions need PayPal credentials, a webhook id (renewals and
 * cancellations arrive by webhook), the service role (to record them) and
 * both plan ids. Anything missing: no PayPal subscribe button.
 */
export function isPayPalSubscriptionConfigured(): boolean {
  return Boolean(
    isPayPalConfigured() && serverEnv.paypalWebhookId && isServiceRoleConfigured() && serverEnv.paypalPlanIdMonthly && serverEnv.paypalPlanIdYearly,
  );
}

/** Configured Razorpay plan id per DesignLike plan; missing ids are left out. */
export function configuredRazorpayPlanIds(): Partial<Record<"monthly" | "yearly", string>> {
  const out: Partial<Record<"monthly" | "yearly", string>> = {};
  if (serverEnv.razorpayPlanIdMonthly) out.monthly = serverEnv.razorpayPlanIdMonthly;
  if (serverEnv.razorpayPlanIdYearly) out.yearly = serverEnv.razorpayPlanIdYearly;
  return out;
}

/**
 * Razorpay (INR / UPI) subscriptions need the API key pair, the webhook
 * secret, both plan ids, the public key id for Checkout.js (the same key as
 * RAZORPAY_KEY_ID) and the service role. Anything missing: the pricing card
 * says UPI payments aren't open yet.
 */
export function isRazorpaySubscriptionConfigured(): boolean {
  return Boolean(
    serverEnv.razorpayKeyId &&
      serverEnv.razorpayKeySecret &&
      serverEnv.razorpayWebhookSecret &&
      serverEnv.razorpayPlanIdMonthly &&
      serverEnv.razorpayPlanIdYearly &&
      serverEnv.razorpayPublicKeyId === serverEnv.razorpayKeyId &&
      isServiceRoleConfigured(),
  );
}

/** True when at least one provider can take a DesignLike Pro subscription. */
export function isSubscriptionConfigured(): boolean {
  return isPayPalSubscriptionConfigured() || isRazorpaySubscriptionConfigured();
}

export function isEmailConfigured(): boolean {
  return Boolean(serverEnv.emailApiKey && serverEnv.emailFrom);
}
