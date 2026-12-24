/**
 * Razorpay REST (Subscriptions) with HTTP basic auth (key_id:key_secret).
 * fetch only, no SDK. Credentials are passed in so this module holds no
 * secrets and can be tested with a mocked fetch; the server-only wrapper in
 * ./client.ts supplies them from env. Never import this from client code.
 *
 * Docs: razorpay.com/docs/api/payments/subscriptions/
 */
import { PaymentError } from "@/lib/payments/provider";
import type { RazorpaySubscriptionSnapshot } from "@/features/subscriptions/razorpay-logic";

export const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
  /** Injected in tests. Defaults to the global fetch. */
  fetchImpl?: typeof fetch;
}

interface RazorpayErrorBody {
  error?: { code?: string; description?: string; reason?: string };
}

export interface CreateRazorpaySubscriptionInput {
  planId: string;
  totalCount: number;
  /** Our user id. Set on the server; Razorpay echoes it back in notes on every read and webhook. */
  userId: string;
  plan: string;
}

export function createRazorpayApi(creds: RazorpayCredentials) {
  const doFetch = creds.fetchImpl ?? fetch;
  const auth = `Basic ${Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64")}`;

  async function call<T>(path: string, init: { method: "GET" | "POST"; body?: unknown }): Promise<{ status: number; json: T & RazorpayErrorBody }> {
    const res = await doFetch(`${RAZORPAY_API_BASE}${path}`, {
      method: init.method,
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
    const text = await res.text();
    let json: T & RazorpayErrorBody;
    try {
      json = (text ? JSON.parse(text) : {}) as T & RazorpayErrorBody;
    } catch {
      json = {} as T & RazorpayErrorBody;
    }
    return { status: res.status, json };
  }

  return {
    /** POST /subscriptions. customer_notify: Razorpay emails/SMSes the subscriber about charges. */
    async createSubscription(input: CreateRazorpaySubscriptionInput): Promise<RazorpaySubscriptionSnapshot> {
      const { status, json } = await call<RazorpaySubscriptionSnapshot>("/subscriptions", {
        method: "POST",
        body: {
          plan_id: input.planId,
          total_count: input.totalCount,
          quantity: 1,
          customer_notify: 1,
          notes: { user_id: input.userId, plan: input.plan, app: "designlike" },
        },
      });
      if (status >= 300 || !json.id) throw new PaymentError("Razorpay could not start the subscription. Try again in a minute.", "razorpay_subscription_create", 502);
      return json;
    },

    async getSubscription(id: string): Promise<RazorpaySubscriptionSnapshot> {
      const { status, json } = await call<RazorpaySubscriptionSnapshot>(`/subscriptions/${encodeURIComponent(id)}`, { method: "GET" });
      if (status >= 300 || !json.id) throw new PaymentError("Razorpay subscription lookup failed", "razorpay_subscription_get", 502);
      return json;
    },

    /**
     * Cancels renewal at the end of the current billing cycle (cancel_at_cycle_end: 1).
     * Razorpay keeps the subscription active until then and charges nothing more.
     * A subscription that is already cancelled or completed counts as done.
     */
    async cancelSubscriptionAtCycleEnd(id: string): Promise<RazorpaySubscriptionSnapshot | null> {
      const { status, json } = await call<RazorpaySubscriptionSnapshot>(`/subscriptions/${encodeURIComponent(id)}/cancel`, {
        method: "POST",
        body: { cancel_at_cycle_end: 1 },
      });
      if (status < 300 && json.id) return json;
      const already = /already (been )?(cancelled|completed)|not cancellable in (cancelled|completed)/i.test(json.error?.description ?? "");
      if (status === 400 && already) return null;
      throw new PaymentError("Razorpay could not cancel the subscription. Try again in a minute.", "razorpay_subscription_cancel", 502);
    },
  };
}

export type RazorpayApi = ReturnType<typeof createRazorpayApi>;
