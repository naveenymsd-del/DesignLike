"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorize } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";
import { PaymentError } from "@/lib/payments/provider";
import { PLAN_IDS, type PlanId } from "@/config/plans";
import { cancelSubscription, startSubscription } from "./service";

export interface SubscriptionActionState {
  ok: boolean;
  message?: string;
}

const planSchema = z.object({ plan: z.enum(PLAN_IDS as [PlanId, ...PlanId[]]) });

/** Pricing page: start PayPal checkout for a plan, then send the browser to PayPal to approve it. */
export async function startSubscriptionAction(_prev: SubscriptionActionState, formData: FormData): Promise<SubscriptionActionState> {
  const parsed = planSchema.safeParse({ plan: formData.get("plan") });
  if (!parsed.success) return { ok: false, message: "Choose monthly or yearly billing." };

  const user = await authorize();
  if (!user) redirect("/sign-in?next=/pricing");
  if (!rateLimit(`subscribe:${user.id}`, 5, 60_000)) return { ok: false, message: "Too many attempts. Wait a minute and try again." };

  let approveUrl: string;
  try {
    ({ approveUrl } = await startSubscription(user, parsed.data.plan));
  } catch (e) {
    if (e instanceof PaymentError) return { ok: false, message: e.message };
    console.error("[subscriptions] start failed", e instanceof Error ? e.message : e);
    return { ok: false, message: "We couldn't reach PayPal. Try again in a minute." };
  }
  // Outside try: redirect() works by throwing.
  redirect(approveUrl);
}

const cancelSchema = z.object({
  confirm: z.literal("yes", { message: "Confirm that you want to cancel." }),
  reason: z.string().trim().max(500).optional().default(""),
});

/** Billing page: cancel renewal at PayPal. Access continues until the end of the paid period. */
export async function cancelSubscriptionAction(_prev: SubscriptionActionState, formData: FormData): Promise<SubscriptionActionState> {
  const parsed = cancelSchema.safeParse({ confirm: formData.get("confirm"), reason: formData.get("reason") ?? "" });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };

  const user = await authorize();
  if (!user) return { ok: false, message: "Your session has ended. Sign in again and retry." };
  if (!rateLimit(`cancel-subscription:${user.id}`, 5, 60_000)) return { ok: false, message: "Too many attempts. Wait a minute and try again." };

  try {
    const sub = await cancelSubscription(user, parsed.data.reason);
    revalidatePath("/dashboard/billing");
    const until = sub.current_period_end
      ? new Date(sub.current_period_end).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
      : null;
    return { ok: true, message: until ? `Renewal cancelled. You keep Pro access until ${until}.` : "Renewal cancelled. You won't be charged again." };
  } catch (e) {
    if (e instanceof PaymentError) return { ok: false, message: e.message };
    console.error("[subscriptions] cancel failed", e instanceof Error ? e.message : e);
    return { ok: false, message: "We couldn't cancel right now. Try again, or cancel from your PayPal account." };
  }
}
