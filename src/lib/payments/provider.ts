/**
 * Provider-independent payment interface. PayPal implements it today; an
 * India-domestic gateway (e.g. for INR) can be added later behind the same
 * interface without touching checkout, fulfilment or entitlements.
 */
export interface ProviderOrderInput {
  orderId: string;
  currency: "USD";
  items: { sku: string; name: string; unitAmountMinor: number }[];
  discountMinor: number;
  totalMinor: number;
  description: string;
}

export interface ProviderCapture {
  providerOrderId: string;
  captureId: string;
  status: "COMPLETED" | "PENDING" | "DECLINED" | "FAILED" | string;
  amountMinor: number;
  currency: string;
  /** Our order id echoed back by the provider (custom_id). */
  referenceOrderId: string | null;
  feeMinor: number;
}

export interface WebhookVerification {
  headers: Headers;
  rawBody: string;
}

export interface PaymentProvider {
  readonly id: "paypal";
  isConfigured(): boolean;
  createOrder(input: ProviderOrderInput): Promise<{ providerOrderId: string }>;
  captureOrder(providerOrderId: string, idempotencyKey: string): Promise<ProviderCapture>;
  getOrder(providerOrderId: string): Promise<{ status: string; capture: ProviderCapture | null }>;
  refundCapture(captureId: string, amountMinor: number | null, currency: string, idempotencyKey: string, note: string): Promise<{ refundId: string; status: string }>;
  verifyWebhook(input: WebhookVerification): Promise<boolean>;
}

export class PaymentError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 400,
  ) {
    super(message);
  }
}
