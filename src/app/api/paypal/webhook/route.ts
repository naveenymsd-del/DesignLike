import { NextResponse, type NextRequest } from "next/server";
import { paypal } from "@/lib/paypal/client";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { applyRefund, audit, fulfil, verifyCapture, type OrderRowLite } from "@/features/checkout/service";
import { decimalStringToMinor } from "@/lib/payments/money";
import { syncFromPayPal } from "@/features/subscriptions/service";
import { statusAnnouncedBy, subscriptionIdFromEvent } from "@/features/subscriptions/logic";

interface WebhookEvent {
  id: string;
  event_type: string;
  resource_type?: string;
  resource?: {
    id?: string;
    status?: string;
    custom_id?: string;
    amount?: { value: string; currency_code: string };
    seller_receivable_breakdown?: { paypal_fee?: { value: string } };
    links?: { href: string; rel: string }[];
    supplementary_data?: { related_ids?: { order_id?: string } };
    /** Subscription events: the PayPal plan. */
    plan_id?: string;
    /** PAYMENT.SALE.*: the subscription a recurring payment belongs to. */
    billing_agreement_id?: string;
  };
}

const ORDER_COLS = "id, user_id, status, total_minor, currency, provider_order_id, provider_capture_id, coupon_id, discount_minor";

/**
 * PayPal webhook. 1) verify the signature with PayPal, 2) store the event id
 * (unique) so duplicates are ignored, 3) apply the state change idempotently.
 * Always 200 for processed or duplicate events so PayPal stops retrying;
 * non-2xx only when we want a retry.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (rawBody.length > 512_000) return NextResponse.json({ error: "Payload too large" }, { status: 413 });

  const verified = await paypal.verifyWebhook({ headers: request.headers, rawBody }).catch(() => false);
  if (!verified) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });

  const event = JSON.parse(rawBody) as WebhookEvent;
  const db = createSupabaseAdminClient();
  if (!db) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const { data: insertedRow, error: insertErr } = await db
    .from("payment_events")
    .insert({
      provider: "paypal",
      provider_event_id: event.id,
      event_type: event.event_type,
      resource_type: event.resource_type ?? null,
      resource_id: event.resource?.id ?? null,
      // Keep only what reconciliation needs; never store payer details.
      payload: {
        status: event.resource?.status,
        amount: event.resource?.amount,
        custom_id: event.resource?.custom_id,
        plan_id: event.resource?.plan_id,
        billing_agreement_id: event.resource?.billing_agreement_id,
      },
      status: "received",
    })
    .select("id")
    .maybeSingle();
  let inserted = insertedRow;
  if (insertErr?.code === "23505") {
    // Seen before: skip if it was handled; retry if an earlier attempt failed mid-way.
    const { data: existing } = await db
      .from("payment_events")
      .select("id, status")
      .eq("provider", "paypal")
      .eq("provider_event_id", event.id)
      .maybeSingle();
    if (!existing || existing.status === "processed" || existing.status === "ignored") return NextResponse.json({ ok: true, duplicate: true });
    inserted = { id: existing.id };
  } else if (insertErr || !inserted) {
    return NextResponse.json({ error: "Store failed" }, { status: 500 });
  }
  if (!inserted) return NextResponse.json({ error: "Store failed" }, { status: 500 });

  const mark = (status: "processed" | "ignored" | "failed", error?: string) =>
    db.from("payment_events").update({ status, error: error ?? null, processed_at: new Date().toISOString() }).eq("id", inserted.id);

  try {
    const r = event.resource ?? {};
    switch (event.event_type) {
      case "PAYMENT.CAPTURE.COMPLETED": {
        if (!r.custom_id || !r.id || !r.amount) {
          await mark("ignored", "missing fields");
          break;
        }
        const { data: order } = await db.from("orders").select(ORDER_COLS).eq("id", r.custom_id).maybeSingle<OrderRowLite>();
        if (!order) {
          await mark("ignored", "unknown order");
          break;
        }
        const cap = {
          providerOrderId: r.supplementary_data?.related_ids?.order_id ?? order.provider_order_id ?? "",
          captureId: r.id,
          status: r.status ?? "",
          amountMinor: decimalStringToMinor(r.amount.value) ?? -1,
          currency: r.amount.currency_code,
          referenceOrderId: r.custom_id,
          feeMinor: decimalStringToMinor(r.seller_receivable_breakdown?.paypal_fee?.value ?? "0") ?? 0,
        };
        const problem = verifyCapture(order, cap);
        if (problem) {
          await audit(db, null, "payment.webhook_verification_failed", "order", order.id, { problem, eventId: event.id });
          await mark("failed", problem);
          break;
        }
        await fulfil(db, order, cap);
        await mark("processed");
        break;
      }
      case "PAYMENT.CAPTURE.DENIED":
      case "PAYMENT.CAPTURE.DECLINED": {
        if (r.custom_id) await db.from("orders").update({ status: "failed", failure_reason: event.event_type }).eq("id", r.custom_id).neq("status", "paid");
        await mark("processed");
        break;
      }
      case "PAYMENT.CAPTURE.REFUNDED":
      case "PAYMENT.CAPTURE.REVERSED": {
        // Refund resource: its "up" link points to the original capture.
        const captureId =
          event.event_type === "PAYMENT.CAPTURE.REVERSED" ? r.id : r.links?.find((l) => l.rel === "up")?.href.split("/").pop();
        const { data: order } = captureId
          ? await db.from("orders").select(ORDER_COLS).eq("provider_capture_id", captureId).maybeSingle<OrderRowLite>()
          : { data: null };
        if (!order) {
          await mark("ignored", "unknown capture");
          break;
        }
        await applyRefund(db, order, {
          providerRefundId: r.id ?? event.id,
          amountMinor: r.amount ? (decimalStringToMinor(r.amount.value) ?? order.total_minor) : order.total_minor,
          reason: event.event_type === "PAYMENT.CAPTURE.REVERSED" ? "chargeback_or_reversal" : "refund",
          processedBy: null,
        });
        await mark("processed");
        break;
      }
      case "BILLING.SUBSCRIPTION.ACTIVATED":
      case "BILLING.SUBSCRIPTION.UPDATED":
      case "BILLING.SUBSCRIPTION.CANCELLED":
      case "BILLING.SUBSCRIPTION.SUSPENDED":
      case "BILLING.SUBSCRIPTION.EXPIRED":
      case "BILLING.SUBSCRIPTION.PAYMENT.FAILED":
      case "PAYMENT.SALE.COMPLETED": {
        // Never trust the event body for state: re-read the subscription from
        // PayPal (this also makes out-of-order deliveries harmless).
        const subscriptionId = subscriptionIdFromEvent(event);
        if (!subscriptionId) {
          await mark("ignored", "not a subscription event");
          break;
        }
        const result = await syncFromPayPal(subscriptionId, undefined, db);
        if (!result.ok) {
          await mark("ignored", result.reason);
          break;
        }
        const announced = statusAnnouncedBy(event.event_type);
        await mark("processed", announced && announced !== result.status ? `event said ${announced}; PayPal now reports ${result.status}` : undefined);
        break;
      }
      default:
        await mark("ignored", "unhandled event type");
    }
  } catch (e) {
    await mark("failed", e instanceof Error ? e.message.slice(0, 300) : "error");
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
