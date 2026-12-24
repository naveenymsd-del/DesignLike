import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorize } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";
import { isRazorpaySubscriptionConfigured } from "@/lib/env.server";
import { isValidCheckoutSignature } from "@/lib/razorpay/client";
import { syncFromRazorpay } from "@/features/subscriptions/service";
import { validRazorpayPaymentId, validRazorpaySubscriptionId } from "@/features/subscriptions/razorpay-logic";

const noStore = { "Cache-Control": "private, no-store" };

const bodySchema = z.object({
  razorpay_payment_id: z.string().refine(validRazorpayPaymentId),
  razorpay_subscription_id: z.string().refine(validRazorpaySubscriptionId),
  razorpay_signature: z.string().regex(/^[0-9a-f]{64}$/i),
});

/**
 * Razorpay Checkout's success handler posts here. The browser's word proves
 * nothing on its own: we check the HMAC-SHA256 signature
 * (payment_id|subscription_id, keyed with our key secret, constant-time), then
 * GET the subscription from Razorpay and record it only if it belongs to this
 * user and one of our plans. The webhook does the same independently, so
 * access arrives even if this tab closes.
 *
 * Responds { status: "active" | "pending" } or an error message.
 */
export async function POST(request: NextRequest) {
  if (!isRazorpaySubscriptionConfigured()) return NextResponse.json({ error: "UPI payments aren't open yet." }, { status: 503, headers: noStore });

  const user = await authorize();
  if (!user) return NextResponse.json({ error: "Your session has ended. Sign in again; your payment is safe and will be matched to your account." }, { status: 401, headers: noStore });
  if (!rateLimit(`razorpay-verify:${user.id}`, 20, 60_000)) return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429, headers: noStore });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers: noStore });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment response." }, { status: 400, headers: noStore });
  const { razorpay_payment_id: paymentId, razorpay_subscription_id: subscriptionId, razorpay_signature: signature } = parsed.data;

  if (!isValidCheckoutSignature(paymentId, subscriptionId, signature)) {
    return NextResponse.json({ error: "We couldn't verify that payment. Nothing was unlocked." }, { status: 400, headers: noStore });
  }

  try {
    const result = await syncFromRazorpay(subscriptionId, user.id);
    if (!result.ok) return NextResponse.json({ error: "We couldn't confirm that subscription. Nothing was unlocked." }, { status: 400, headers: noStore });
    return NextResponse.json({ status: result.status === "active" ? "active" : "pending" }, { headers: noStore });
  } catch (e) {
    console.error("[subscriptions] razorpay verify sync failed", e instanceof Error ? e.message : e);
    // The signature is valid; Razorpay may simply be slow. The webhook will record it.
    return NextResponse.json({ status: "pending" }, { headers: noStore });
  }
}
