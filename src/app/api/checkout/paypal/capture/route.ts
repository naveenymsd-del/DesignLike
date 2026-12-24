import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorize } from "@/lib/auth/session";
import { captureCheckout } from "@/features/checkout/service";
import { PaymentError } from "@/lib/payments/provider";
import { rateLimit } from "@/lib/security/rate-limit";
import { isSameOrigin } from "@/lib/security/origin";

const body = z.object({ orderID: z.string().regex(/^[A-Z0-9]{5,40}$/) });

/** Captures on the server and grants access only after verifying amount, currency and reference. */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const user = await authorize();
  if (!user) return NextResponse.json({ error: "Sign in to complete checkout." }, { status: 401 });
  if (!rateLimit(`capture:${user.id}`, 20, 60_000)) return NextResponse.json({ error: "Too many attempts." }, { status: 429 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  try {
    const result = await captureCheckout(user, parsed.data.orderID);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof PaymentError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
    console.error("[checkout] capture failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "We couldn't confirm the payment. If you were charged, access will appear once PayPal confirms it." }, { status: 500 });
  }
}
