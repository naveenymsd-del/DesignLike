"use server";

import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { serverEnv } from "@/lib/env.server";
import { ensurePayPalPlans, ensureRazorpayPlans, PlanSetupError, type PlanSetupResult } from "@/lib/payments/plan-setup";
import { logAudit } from "../server";

export interface PaymentPlansState {
  ok: boolean;
  message?: string;
  result?: PlanSetupResult;
}

const schema = z.object({ provider: z.enum(["paypal", "razorpay"]) });

/**
 * Admin → Settings → Payment plans. Creates the DesignLike Pro plans at
 * PayPal or Razorpay with this deployment's server credentials (sandbox/test
 * or live, whichever keys are set), reusing matching plans that already exist.
 * Returns the plan ids for the admin to put in the env vars. Never returns or
 * logs a credential.
 */
export async function createPaymentPlansAction(_prev: PaymentPlansState, formData: FormData): Promise<PaymentPlansState> {
  const admin = await requireRole("admin", "/admin/settings");
  const parsed = schema.safeParse({ provider: formData.get("provider") });
  if (!parsed.success) return { ok: false, message: "Choose PayPal or Razorpay." };
  if (!rateLimit(`admin-plans:${admin.id}`, 6, 60_000)) return { ok: false, message: "Too many attempts. Wait a minute and try again." };
  const provider = parsed.data.provider;

  let result: PlanSetupResult;
  try {
    result =
      provider === "paypal"
        ? await ensurePayPalPlans({ baseUrl: serverEnv.paypalApiBaseUrl, clientId: serverEnv.paypalClientId, clientSecret: serverEnv.paypalClientSecret })
        : await ensureRazorpayPlans({ keyId: serverEnv.razorpayKeyId, keySecret: serverEnv.razorpayKeySecret });
  } catch (e) {
    const message = e instanceof PlanSetupError ? e.message : `Couldn't reach ${provider === "paypal" ? "PayPal" : "Razorpay"}. Try again in a minute.`;
    if (!(e instanceof PlanSetupError)) console.error("[admin] plan setup failed", provider, e instanceof Error ? e.message : e);
    const db = await createSupabaseServerClient();
    if (db) await logAudit(db, admin.id, "payment_plans.setup_failed", "payment_plans", provider, { code: e instanceof PlanSetupError ? e.code : "unknown" });
    return { ok: false, message };
  }

  const db = await createSupabaseServerClient();
  if (db) {
    await logAudit(db, admin.id, "payment_plans.setup", "payment_plans", provider, {
      mode: result.mode,
      plans: result.plans.map((p) => ({ plan: p.plan, id: p.id, created: p.created })),
    });
  }
  const created = result.plans.filter((p) => p.created).length;
  const name = provider === "paypal" ? "PayPal" : "Razorpay";
  return {
    ok: true,
    result,
    message:
      created === 0
        ? `${name} (${result.mode}): both plans already existed, nothing new was created.`
        : `${name} (${result.mode}): created ${created} plan${created === 1 ? "" : "s"}${created < result.plans.length ? ", reused the rest" : ""}.`,
  };
}
