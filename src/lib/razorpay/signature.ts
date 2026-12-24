/**
 * Razorpay signature checks (HMAC-SHA256, hex). Pure: the secret is passed in,
 * so this module holds nothing sensitive and is unit-tested directly
 * (tests/unit/razorpay.test.ts). Only call it from server code.
 *
 * - Checkout success (subscriptions): hmac(key_secret, `${payment_id}|${subscription_id}`)
 *   must equal razorpay_signature.
 * - Webhooks: hmac(webhook_secret, raw request body) must equal the
 *   X-Razorpay-Signature header. Use the raw body exactly as received.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

const HEX_SHA256 = /^[0-9a-f]{64}$/i;

export function hmacSha256Hex(secret: string, message: string): string {
  return createHmac("sha256", secret).update(message, "utf8").digest("hex");
}

/** Constant-time comparison of two hex digests. False for anything malformed. */
export function safeEqualHex(expectedHex: string, receivedHex: string | null | undefined): boolean {
  if (typeof receivedHex !== "string" || !HEX_SHA256.test(receivedHex) || !HEX_SHA256.test(expectedHex)) return false;
  const a = Buffer.from(expectedHex.toLowerCase(), "hex");
  const b = Buffer.from(receivedHex.toLowerCase(), "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifySubscriptionPaymentSignature(input: { paymentId: string; subscriptionId: string; signature: string | null | undefined; keySecret: string }): boolean {
  if (!input.keySecret || !input.paymentId || !input.subscriptionId) return false;
  return safeEqualHex(hmacSha256Hex(input.keySecret, `${input.paymentId}|${input.subscriptionId}`), input.signature);
}

export function verifyWebhookSignature(input: { rawBody: string; signature: string | null | undefined; webhookSecret: string }): boolean {
  if (!input.webhookSecret) return false;
  return safeEqualHex(hmacSha256Hex(input.webhookSecret, input.rawBody), input.signature);
}
