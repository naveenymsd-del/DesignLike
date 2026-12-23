import "server-only";

export const serverEnv = {
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  paypalClientId: process.env.PAYPAL_CLIENT_ID ?? "",
  paypalClientSecret: process.env.PAYPAL_CLIENT_SECRET ?? "",
  paypalApiBaseUrl: process.env.PAYPAL_API_BASE_URL ?? "https://api-m.sandbox.paypal.com",
  paypalWebhookId: process.env.PAYPAL_WEBHOOK_ID ?? "",
  emailApiKey: process.env.EMAIL_PROVIDER_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM_ADDRESS ?? "",
};

export function isServiceRoleConfigured(): boolean {
  return Boolean(serverEnv.supabaseServiceRoleKey && process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function isPayPalConfigured(): boolean {
  return Boolean(serverEnv.paypalClientId && serverEnv.paypalClientSecret && serverEnv.paypalApiBaseUrl);
}

export function isEmailConfigured(): boolean {
  return Boolean(serverEnv.emailApiKey && serverEnv.emailFrom);
}
