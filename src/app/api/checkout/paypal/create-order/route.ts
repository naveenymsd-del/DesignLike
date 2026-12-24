import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorize } from "@/lib/auth/session";
import { createCheckout } from "@/features/checkout/service";
import { PaymentError } from "@/lib/payments/provider";
import { rateLimit } from "@/lib/security/rate-limit";
import { isSameOrigin } from "@/lib/security/origin";

const body = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/), coupon: z.string().trim().max(40).optional() });

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const user = await authorize();
  if (!user) return NextResponse.json({ error: "Sign in to buy." }, { status: 401 });
  if (!rateLimit(`create-order:${user.id}`, 10, 60_000)) return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  try {
    const { providerOrderId } = await createCheckout(user, parsed.data.slug, parsed.data.coupon || undefined);
    return NextResponse.json({ id: providerOrderId }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof PaymentError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
    console.error("[checkout] create-order failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Checkout failed to start. Try again." }, { status: 500 });
  }
}
