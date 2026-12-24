import "server-only";
import { call } from "@/lib/paypal/client";
import { PaymentError } from "@/lib/payments/provider";
import type { PayPalSubscriptionSnapshot } from "@/features/subscriptions/logic";

/**
 * PayPal Subscriptions v1 (fetch only, no SDK).
 * Docs: developer.paypal.com/docs/api/subscriptions/v1/
 */

interface PayPalLink {
  href: string;
  rel: string;
}

interface CreateSubscriptionInput {
  planId: string;
  /** Our user id. Set here on the server; PayPal echoes it back on every read and webhook. */
  userId: string;
  returnUrl: string;
  cancelUrl: string;
  requestId: string;
}

/** Only ever send the buyer to PayPal itself. */
function isPayPalApproveUrl(href: string): boolean {
  try {
    const u = new URL(href);
    return u.protocol === "https:" && (u.hostname === "www.paypal.com" || u.hostname === "www.sandbox.paypal.com" || u.hostname.endsWith(".paypal.com"));
  } catch {
    return false;
  }
}

export async function createPayPalSubscription(input: CreateSubscriptionInput): Promise<{ id: string; approveUrl: string }> {
  const { status, json } = await call<{ id?: string; status?: string; links?: PayPalLink[] }>("/v1/billing/subscriptions", {
    method: "POST",
    requestId: input.requestId,
    body: {
      plan_id: input.planId,
      custom_id: input.userId,
      application_context: {
        brand_name: "DesignLike",
        shipping_preference: "NO_SHIPPING",
        user_action: "SUBSCRIBE_NOW",
        return_url: input.returnUrl,
        cancel_url: input.cancelUrl,
      },
    },
  });
  const approveUrl = json.links?.find((l) => l.rel === "approve")?.href;
  if (status >= 300 || !json.id || !approveUrl || !isPayPalApproveUrl(approveUrl)) {
    throw new PaymentError("PayPal could not start the subscription. Try again in a minute.", "paypal_subscription_create", 502);
  }
  return { id: json.id, approveUrl };
}

export async function getPayPalSubscription(id: string): Promise<PayPalSubscriptionSnapshot> {
  const { status, json } = await call<PayPalSubscriptionSnapshot>(`/v1/billing/subscriptions/${encodeURIComponent(id)}`, { method: "GET" });
  if (status >= 300 || !json.id) throw new PaymentError("PayPal subscription lookup failed", "paypal_subscription_get", 502);
  return json;
}

/**
 * Cancels at PayPal (no further charges). PayPal ends the subscription
 * immediately; we keep access until the recorded period end. Already-cancelled
 * subscriptions return 422 SUBSCRIPTION_STATUS_INVALID, which counts as done.
 */
export async function cancelPayPalSubscription(id: string, reason: string): Promise<void> {
  const { status, json } = await call<{ details?: { issue: string }[] }>(`/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
    body: { reason: reason.slice(0, 127) },
  });
  if (status === 204 || status === 200) return;
  if (status === 422 && json.details?.some((d) => d.issue === "SUBSCRIPTION_STATUS_INVALID")) return;
  throw new PaymentError("PayPal could not cancel the subscription. Try again, or cancel it from your PayPal account.", "paypal_subscription_cancel", 502);
}
