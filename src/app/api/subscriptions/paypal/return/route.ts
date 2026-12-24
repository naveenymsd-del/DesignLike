import { NextResponse, type NextRequest } from "next/server";
import { authorize } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";
import { syncFromPayPal } from "@/features/subscriptions/service";
import { validSubscriptionId } from "@/features/subscriptions/logic";

const noStore = { "Cache-Control": "private, no-store" };

/**
 * PayPal sends the buyer here after they approve a subscription
 * (?subscription_id=I-…&ba_token=…&token=…). The redirect itself proves
 * nothing: we GET the subscription from PayPal, check it belongs to this user
 * and one of our plans, and only then record its status. The webhook does the
 * same independently, so access arrives even if this tab is closed.
 */
export async function GET(request: NextRequest) {
  const billing = (state: string) => NextResponse.redirect(new URL(`/dashboard/billing?subscription=${state}`, request.url), { headers: noStore });

  const user = await authorize();
  if (!user) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(signIn, { headers: noStore });
  }
  if (!rateLimit(`subscription-return:${user.id}`, 20, 60_000)) return billing("error");

  const id = request.nextUrl.searchParams.get("subscription_id");
  if (!validSubscriptionId(id)) return billing("error");

  try {
    const result = await syncFromPayPal(id, user.id);
    if (!result.ok) return billing("error");
    return billing(result.status === "active" ? "active" : "pending");
  } catch (e) {
    console.error("[subscriptions] return sync failed", e instanceof Error ? e.message : e);
    // PayPal may still activate it; the webhook will record it.
    return billing("pending");
  }
}
