import "server-only";
import { isEmailConfigured, serverEnv } from "@/lib/env.server";
import { site } from "@/config/site";
import { renderEmail, type EmailTemplate } from "./templates";

/**
 * Transactional email through a Resend-compatible HTTP API (POST /emails).
 * When EMAIL_PROVIDER_API_KEY / EMAIL_FROM_ADDRESS are missing, nothing is sent
 * and the result says so — callers never report an email as sent unless it was.
 * Auth emails (verify, reset) are sent by Supabase Auth; brand them in the
 * Supabase dashboard using docs/email-templates.md.
 */
export async function sendEmail(input: {
  to: string;
  template: EmailTemplate;
  data: Record<string, string | number | boolean | null | undefined>;
}): Promise<{ sent: boolean; reason?: string }> {
  if (!isEmailConfigured()) return { sent: false, reason: "not_configured" };
  const { subject, html } = renderEmail(input.template, input.data, site.url);
  try {
    const res = await fetch(process.env.EMAIL_PROVIDER_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${serverEnv.emailApiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: serverEnv.emailFrom, to: [input.to], subject, html }),
      cache: "no-store",
    });
    if (!res.ok) return { sent: false, reason: `provider_${res.status}` };
    return { sent: true };
  } catch {
    return { sent: false, reason: "network" };
  }
}
