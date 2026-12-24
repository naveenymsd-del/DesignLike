"use server";

import { z } from "zod";
import { refresh } from "next/cache";
import { isPayPalConfigured } from "@/lib/env.server";
import { paypal } from "@/lib/paypal/client";
import { PaymentError } from "@/lib/payments/provider";
import { applyRefund, audit } from "@/features/checkout/service";
import { sendEmail } from "@/lib/email/send";
import { formatMoney } from "../types";
import {
  DENIED,
  adminAction,
  dbMessage,
  done,
  fail,
  formObject,
  invalid,
  logAudit,
  notifyUser,
  serviceDb,
  zCheckbox,
  zId,
  zMoney,
  zOptionalText,
} from "../server";
import type { ActionState } from "../types";

/* ----------------------------------------------------------------- refunds */

const refundInput = z.object({
  orderId: zId,
  requestId: z.union([zId, z.literal("")]).optional().transform((v) => v || null),
  amount: zMoney.refine((n) => n > 0, "Enter an amount above 0."),
  note: z.string().trim().min(3, "Add a short note for the customer and the audit log.").max(255, "Keep the note under 255 characters."),
  email: zCheckbox,
});

/**
 * Executes a real PayPal refund, then records it with applyRefund(). Nothing is
 * marked refunded unless PayPal accepted the refund. applyRefund is idempotent
 * on provider_refund_id, so the PAYMENT.CAPTURE.REFUNDED webhook for the same
 * refund is a no-op.
 */
export async function refundOrderAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  if (!isPayPalConfigured()) return fail("PayPal isn't configured on this deployment, so refunds can't be sent. Add the PayPal credentials and try again.");
  const svc = serviceDb();
  if (!svc) return fail("The service role key isn't configured, so refunds can't be recorded. Add SUPABASE_SERVICE_ROLE_KEY and try again.");

  const parsed = refundInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;

  const { data: order } = await svc
    .from("orders")
    .select("id, user_id, status, total_minor, currency, provider_capture_id, payment_provider")
    .eq("id", v.orderId)
    .maybeSingle();
  if (!order) return fail("Order not found.");
  if (!["paid", "partially_refunded"].includes(order.status)) return fail(`Only paid orders can be refunded. This order is ${String(order.status).replace(/_/g, " ")}.`);
  if (order.payment_provider !== "paypal" || !order.provider_capture_id) return fail("This order has no PayPal capture to refund.");
  if (!order.user_id) return fail("This order's account was deleted, so the refund can't be attributed. Refund it from the PayPal dashboard.");

  if (v.requestId) {
    const { data: req } = await svc.from("refund_requests").select("id, status, order_id").eq("id", v.requestId).maybeSingle();
    if (!req || req.order_id !== order.id) return fail("This refund request doesn't belong to the order.");
    if (req.status !== "pending") return fail(`This request is already ${req.status}. Reload the page.`);
  }

  const { data: prior } = await svc.from("refunds").select("amount_minor").eq("order_id", order.id).eq("status", "completed");
  const refundedSoFar = ((prior ?? []) as { amount_minor: number }[]).reduce((s, r) => s + r.amount_minor, 0);
  const remaining = order.total_minor - refundedSoFar;
  if (remaining <= 0) return fail("This order has already been refunded in full.");
  if (v.amount > remaining) return fail(`You can refund at most ${formatMoney(remaining, order.currency)}.`, { amount: `At most ${formatMoney(remaining, order.currency)}.` });

  // Deterministic key: a double submit replays the same PayPal request instead of refunding twice.
  const idempotencyKey = `admin-refund-${order.id}-${refundedSoFar}-${v.amount}`;
  let result: { refundId: string; status: string };
  try {
    result = await paypal.refundCapture(order.provider_capture_id, v.amount === order.total_minor ? null : v.amount, order.currency, idempotencyKey, v.note);
  } catch (e) {
    await logAudit(ctx.db, ctx.admin.id, "refund.provider_failed", "order", order.id, {
      amountMinor: v.amount,
      code: e instanceof PaymentError ? e.code : "unknown",
    });
    return fail("PayPal didn't accept the refund, so nothing was changed. Check the order in PayPal and try again.");
  }

  if (result.status !== "COMPLETED") {
    // Accepted but not final (e.g. PENDING): the webhook records it when PayPal completes it.
    if (v.requestId) {
      await ctx.db
        .from("refund_requests")
        .update({ status: "approved", reviewed_by: ctx.admin.id, reviewed_at: new Date().toISOString(), admin_notes: v.note })
        .eq("id", v.requestId);
    }
    await logAudit(ctx.db, ctx.admin.id, "refund.provider_pending", "order", order.id, { amountMinor: v.amount, providerRefundId: result.refundId, providerStatus: result.status });
    refresh();
    return done(`PayPal accepted the refund but reports it as ${result.status.toLowerCase()}. It will be recorded automatically when PayPal completes it.`);
  }

  // A refund that covers everything still outstanding is a full refund (revokes access).
  await applyRefund(svc, { id: order.id, user_id: order.user_id, total_minor: remaining, currency: order.currency }, {
    providerRefundId: result.refundId,
    amountMinor: v.amount,
    reason: v.note,
    processedBy: ctx.admin.id,
  });
  if (v.requestId) {
    await svc.from("refunds").update({ refund_request_id: v.requestId, requested_by: order.user_id }).eq("provider_refund_id", result.refundId);
    await ctx.db
      .from("refund_requests")
      .update({ status: "refunded", reviewed_by: ctx.admin.id, reviewed_at: new Date().toISOString(), admin_notes: v.note })
      .eq("id", v.requestId);
    await audit(svc, ctx.admin.id, "refund_request.refunded", "refund_request", v.requestId, { orderId: order.id, amountMinor: v.amount });
  }

  let emailNote = "";
  if (v.email) {
    const { data: profile } = await svc.from("profiles").select("email").eq("id", order.user_id).maybeSingle();
    if (profile?.email) {
      const r = await sendEmail({ to: profile.email, template: "refund-status", data: { orderId: order.id, status: "refunded", notes: `${formatMoney(v.amount, order.currency)} refunded. ${v.note}` } });
      if (!r.sent) emailNote = r.reason === "not_configured" ? " Email not sent: email isn't configured." : " Email failed to send.";
    }
  }
  refresh();
  return done(`Refunded ${formatMoney(v.amount, order.currency)} through PayPal.${emailNote}`);
}

const denyInput = z.object({
  requestId: zId,
  note: z.string().trim().min(10, "Explain the decision (at least 10 characters).").max(2000),
  email: zCheckbox,
});

export async function denyRefundRequestAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = denyInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;

  const { data: updated, error } = await ctx.db
    .from("refund_requests")
    .update({ status: "rejected", admin_notes: v.note, reviewed_by: ctx.admin.id, reviewed_at: new Date().toISOString() })
    .eq("id", v.requestId)
    .eq("status", "pending")
    .select("id, user_id, order_id");
  if (error) return fail(dbMessage(error, "The request couldn't be updated."));
  const req = updated?.[0] as { id: string; user_id: string; order_id: string } | undefined;
  if (!req) return fail("This request is no longer pending. Reload the page.");

  await logAudit(ctx.db, ctx.admin.id, "refund_request.rejected", "refund_request", req.id, { orderId: req.order_id });
  await notifyUser(req.user_id, { title: "Refund request declined", message: v.note, type: "refund", link: "/dashboard/billing" });
  let emailNote = "";
  if (v.email) {
    const { data: profile } = await ctx.db.from("profiles").select("email").eq("id", req.user_id).maybeSingle();
    if (profile?.email) {
      const r = await sendEmail({ to: profile.email, template: "refund-status", data: { orderId: req.order_id, status: "declined", notes: v.note } });
      if (!r.sent) emailNote = r.reason === "not_configured" ? " Email not sent: email isn't configured." : " Email failed to send.";
    }
  }
  refresh();
  return done(`Request declined and the customer was notified.${emailNote}`);
}

/* ----------------------------------------------------------------- payouts */

const payoutInput = z.object({
  id: zId,
  to: z.enum(["approved", "paid", "rejected"]),
  reference: zOptionalText(200),
  notes: zOptionalText(2000),
});

const allowedFrom: Record<"approved" | "paid" | "rejected", string[]> = {
  approved: ["requested"],
  paid: ["requested", "approved"],
  rejected: ["requested", "approved"],
};

export async function updatePayoutAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = payoutInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  if (v.to === "paid" && (!v.reference || v.reference.length < 3)) return fail("Add the PayPal or bank transfer reference.", { reference: "Required when marking as paid." });
  if (v.to === "rejected" && (!v.notes || v.notes.length < 5)) return fail("Explain why the payout is rejected.", { notes: "Required when rejecting." });

  const { data: updated, error } = await ctx.db
    .from("payout_requests")
    .update({
      status: v.to,
      ...(v.reference ? { reference: v.reference } : {}),
      ...(v.notes ? { admin_notes: v.notes } : {}),
      processed_at: new Date().toISOString(),
      processed_by: ctx.admin.id,
    })
    .eq("id", v.id)
    .in("status", allowedFrom[v.to])
    .select("id, creator_id, amount_minor, currency");
  if (error) return fail(dbMessage(error, "The payout couldn't be updated."));
  const row = updated?.[0] as { id: string; creator_id: string; amount_minor: number; currency: string } | undefined;
  if (!row) return fail("This payout can't move to that status from its current one. Reload the page.");

  await logAudit(ctx.db, ctx.admin.id, `payout.${v.to}`, "payout_request", row.id, { reference: v.reference, amountMinor: row.amount_minor });
  const amount = formatMoney(row.amount_minor, row.currency);
  await notifyUser(row.creator_id, {
    title: v.to === "paid" ? `Payout of ${amount} sent` : v.to === "approved" ? `Payout of ${amount} approved` : `Payout of ${amount} rejected`,
    message: v.to === "paid" ? `Reference: ${v.reference}` : (v.notes ?? ""),
    type: "payout",
    link: "/creator/payouts",
  });
  refresh();
  return done(v.to === "paid" ? `Marked ${amount} as paid.` : v.to === "approved" ? "Payout approved. Send the money, then mark it paid." : "Payout rejected. The amount is back in the creator's balance.");
}

const verifyInput = z.object({ creatorId: zId, verified: z.enum(["true", "false"]) });

export async function setPayoutVerifiedAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = verifyInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const verified = parsed.data.verified === "true";
  const { data: updated, error } = await ctx.db
    .from("payout_settings")
    .update({ verified, verified_at: verified ? new Date().toISOString() : null, verified_by: verified ? ctx.admin.id : null })
    .eq("creator_id", parsed.data.creatorId)
    .select("creator_id");
  if (error) return fail(dbMessage(error, "Verification couldn't be saved."));
  if (!updated?.length) return fail("These payout details no longer exist.");
  await logAudit(ctx.db, ctx.admin.id, verified ? "payout_settings.verified" : "payout_settings.unverified", "payout_settings", parsed.data.creatorId);
  if (verified) await notifyUser(parsed.data.creatorId, { title: "Payout details verified", message: "You can now request payouts.", type: "payout", link: "/creator/payouts" });
  refresh();
  return done(verified ? "Payout details verified. The creator can request payouts." : "Verification removed.");
}
