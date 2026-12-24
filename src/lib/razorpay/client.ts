import "server-only";
import { serverEnv } from "@/lib/env.server";
import { PaymentError } from "@/lib/payments/provider";
import { createRazorpayApi, type RazorpayApi } from "./api";
import { verifySubscriptionPaymentSignature, verifyWebhookSignature } from "./signature";

/** Razorpay API with the server's credentials. Throws when they aren't set. */
export function razorpay(): RazorpayApi {
  if (!serverEnv.razorpayKeyId || !serverEnv.razorpayKeySecret) throw new PaymentError("Razorpay isn't configured on this deployment.", "not_configured", 503);
  return createRazorpayApi({ keyId: serverEnv.razorpayKeyId, keySecret: serverEnv.razorpayKeySecret });
}

/** Checkout success: was this (payment, subscription) pair signed with our key secret? */
export function isValidCheckoutSignature(paymentId: string, subscriptionId: string, signature: string): boolean {
  return verifySubscriptionPaymentSignature({ paymentId, subscriptionId, signature, keySecret: serverEnv.razorpayKeySecret });
}

/** Webhook: was this raw body signed with our webhook secret? */
export function isValidWebhookSignature(rawBody: string, signature: string | null): boolean {
  return verifyWebhookSignature({ rawBody, signature, webhookSecret: serverEnv.razorpayWebhookSecret });
}
