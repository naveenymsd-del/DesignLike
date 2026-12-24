import "server-only";
import { isPayPalConfigured, serverEnv } from "@/lib/env.server";
import { decimalStringToMinor, minorToDecimalString } from "@/lib/payments/money";
import { PaymentError, type PaymentProvider, type ProviderCapture, type ProviderOrderInput, type WebhookVerification } from "@/lib/payments/provider";

/**
 * PayPal Orders v2 + Webhooks implementation. Uses fetch only (no SDK dependency).
 * Sandbox by default: PAYPAL_API_BASE_URL=https://api-m.sandbox.paypal.com
 * Live: https://api-m.paypal.com — switch only after sandbox testing.
 */

let token: { value: string; expiresAt: number } | null = null;

async function accessToken(): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const basic = Buffer.from(`${serverEnv.paypalClientId}:${serverEnv.paypalClientSecret}`).toString("base64");
  const res = await fetch(`${serverEnv.paypalApiBaseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new PaymentError("PayPal authentication failed", "paypal_auth", 502);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
  return token.value;
}

/** Authenticated PayPal REST call. Shared by orders (here) and subscriptions (./subscriptions.ts). */
export async function call<T>(path: string, init: { method: "GET" | "POST"; body?: unknown; requestId?: string }): Promise<{ status: number; json: T }> {
  const res = await fetch(`${serverEnv.paypalApiBaseUrl}${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.requestId ? { "PayPal-Request-Id": init.requestId } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const text = await res.text();
  const json = (text ? JSON.parse(text) : {}) as T;
  return { status: res.status, json };
}

interface PayPalMoney {
  currency_code: string;
  value: string;
}
interface PayPalCaptureObj {
  id: string;
  status: string;
  amount: PayPalMoney;
  custom_id?: string;
  seller_receivable_breakdown?: { paypal_fee?: PayPalMoney };
}
interface PayPalOrder {
  id: string;
  status: string;
  purchase_units?: { custom_id?: string; payments?: { captures?: PayPalCaptureObj[] } }[];
  details?: { issue: string; description?: string }[];
  name?: string;
}

function toCapture(order: PayPalOrder): ProviderCapture | null {
  const unit = order.purchase_units?.[0];
  const c = unit?.payments?.captures?.[0];
  if (!c) return null;
  return {
    providerOrderId: order.id,
    captureId: c.id,
    status: c.status,
    amountMinor: decimalStringToMinor(c.amount.value) ?? -1,
    currency: c.amount.currency_code,
    referenceOrderId: c.custom_id ?? unit?.custom_id ?? null,
    feeMinor: c.seller_receivable_breakdown?.paypal_fee ? (decimalStringToMinor(c.seller_receivable_breakdown.paypal_fee.value) ?? 0) : 0,
  };
}

export const paypal: PaymentProvider = {
  id: "paypal",
  isConfigured: isPayPalConfigured,

  async createOrder(input: ProviderOrderInput) {
    const money = (minor: number) => ({ currency_code: input.currency, value: minorToDecimalString(minor) });
    const itemTotal = input.items.reduce((s, i) => s + i.unitAmountMinor, 0);
    const { status, json } = await call<PayPalOrder>("/v2/checkout/orders", {
      method: "POST",
      requestId: `create-${input.orderId}`,
      body: {
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: input.orderId,
            custom_id: input.orderId,
            invoice_id: input.orderId,
            description: input.description.slice(0, 127),
            amount: {
              ...money(input.totalMinor),
              breakdown: { item_total: money(itemTotal), ...(input.discountMinor ? { discount: money(input.discountMinor) } : {}) },
            },
            items: input.items.map((i) => ({
              name: i.name.slice(0, 127),
              sku: i.sku.slice(0, 127),
              quantity: "1",
              category: "DIGITAL_GOODS",
              unit_amount: money(i.unitAmountMinor),
            })),
          },
        ],
        payment_source: {
          paypal: { experience_context: { shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW", brand_name: "DesignLike" } },
        },
      },
    });
    if (status >= 300 || !json.id) throw new PaymentError("PayPal could not create the order", "paypal_create", 502);
    return { providerOrderId: json.id };
  },

  async captureOrder(providerOrderId: string, idempotencyKey: string) {
    const { status, json } = await call<PayPalOrder>(`/v2/checkout/orders/${encodeURIComponent(providerOrderId)}/capture`, {
      method: "POST",
      requestId: idempotencyKey,
      body: {},
    });
    if (status === 422 && json.details?.some((d) => d.issue === "ORDER_ALREADY_CAPTURED")) {
      const existing = await this.getOrder(providerOrderId);
      if (existing.capture) return existing.capture;
    }
    if (status === 422 && json.details?.some((d) => d.issue === "INSTRUMENT_DECLINED")) {
      throw new PaymentError("Your payment method was declined. Choose another way to pay in PayPal.", "instrument_declined", 402);
    }
    if (status >= 300) throw new PaymentError("PayPal could not capture the payment", "paypal_capture", 502);
    const cap = toCapture(json);
    if (!cap) throw new PaymentError("PayPal returned no capture", "paypal_no_capture", 502);
    return cap;
  },

  async getOrder(providerOrderId: string) {
    const { status, json } = await call<PayPalOrder>(`/v2/checkout/orders/${encodeURIComponent(providerOrderId)}`, { method: "GET" });
    if (status >= 300) throw new PaymentError("PayPal order lookup failed", "paypal_get", 502);
    return { status: json.status, capture: toCapture(json) };
  },

  async refundCapture(captureId, amountMinor, currency, idempotencyKey, note) {
    const { status, json } = await call<{ id: string; status: string }>(`/v2/payments/captures/${encodeURIComponent(captureId)}/refund`, {
      method: "POST",
      requestId: idempotencyKey,
      body: {
        ...(amountMinor !== null ? { amount: { currency_code: currency, value: minorToDecimalString(amountMinor) } } : {}),
        note_to_payer: note.slice(0, 255),
      },
    });
    if (status >= 300 || !json.id) throw new PaymentError("PayPal could not process the refund", "paypal_refund", 502);
    return { refundId: json.id, status: json.status };
  },

  async verifyWebhook({ headers, rawBody }: WebhookVerification) {
    if (!serverEnv.paypalWebhookId) return false;
    const h = (k: string) => headers.get(k) ?? "";
    let event: unknown;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return false;
    }
    const { status, json } = await call<{ verification_status?: string }>("/v1/notifications/verify-webhook-signature", {
      method: "POST",
      body: {
        auth_algo: h("paypal-auth-algo"),
        cert_url: h("paypal-cert-url"),
        transmission_id: h("paypal-transmission-id"),
        transmission_sig: h("paypal-transmission-sig"),
        transmission_time: h("paypal-transmission-time"),
        webhook_id: serverEnv.paypalWebhookId,
        webhook_event: event,
      },
    });
    return status === 200 && json.verification_status === "SUCCESS";
  },
};
