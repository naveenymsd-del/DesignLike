import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isValidWebhookSignature } from "@/lib/razorpay/client";
import { syncFromRazorpay } from "@/features/subscriptions/service";
import { razorpaySubscriptionIdFromEvent, statusAnnouncedByRazorpay, type RazorpayWebhookEventLike } from "@/features/subscriptions/razorpay-logic";

/**
 * Razorpay webhook. 1) verify X-Razorpay-Signature (HMAC-SHA256 of the raw
 * body with RAZORPAY_WEBHOOK_SECRET, constant-time), 2) store the event id
 * (unique per provider) so redeliveries are ignored, 3) re-read the
 * subscription from Razorpay and store what Razorpay says now. The event body
 * is never trusted for state, which also makes out-of-order delivery harmless.
 * 200 for processed, ignored or duplicate events; 5xx only when we want a retry.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (rawBody.length > 512_000) return NextResponse.json({ error: "Payload too large" }, { status: 413 });

  if (!isValidWebhookSignature(rawBody, request.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: RazorpayWebhookEventLike;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookEventLike;
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  if (typeof event.event !== "string") return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const db = createSupabaseAdminClient();
  if (!db) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  // Razorpay sends a unique id per event in X-Razorpay-Event-Id (the same on redelivery).
  // Fall back to a hash of the signed body so a missing header can't defeat deduplication.
  const headerId = request.headers.get("x-razorpay-event-id")?.trim();
  const eventId = headerId && headerId.length <= 128 ? headerId : `sha256:${createHash("sha256").update(rawBody).digest("hex")}`;
  const sub = event.payload?.subscription?.entity;
  const payment = event.payload?.payment?.entity;

  const { data: insertedRow, error: insertErr } = await db
    .from("payment_events")
    .insert({
      provider: "razorpay",
      provider_event_id: eventId,
      event_type: event.event.slice(0, 100),
      resource_type: sub ? "subscription" : payment ? "payment" : null,
      resource_id: sub?.id ?? payment?.id ?? null,
      // Keep only what reconciliation needs; never store payer details (email, phone, VPA, card).
      payload: {
        subscription_status: sub?.status,
        plan_id: sub?.plan_id,
        payment_id: payment?.id,
        payment_status: payment?.status,
        amount: payment?.amount,
        currency: payment?.currency,
      },
      status: "received",
    })
    .select("id")
    .maybeSingle();
  let inserted = insertedRow;
  if (insertErr?.code === "23505") {
    const { data: existing } = await db
      .from("payment_events")
      .select("id, status")
      .eq("provider", "razorpay")
      .eq("provider_event_id", eventId)
      .maybeSingle();
    if (!existing || existing.status === "processed" || existing.status === "ignored") return NextResponse.json({ ok: true, duplicate: true });
    inserted = { id: existing.id };
  } else if (insertErr || !inserted) {
    return NextResponse.json({ error: "Store failed" }, { status: 500 });
  }
  if (!inserted) return NextResponse.json({ error: "Store failed" }, { status: 500 });
  const rowId = inserted.id;

  const mark = (status: "processed" | "ignored" | "failed", error?: string) =>
    db.from("payment_events").update({ status, error: error ?? null, processed_at: new Date().toISOString() }).eq("id", rowId);

  try {
    const subscriptionId = razorpaySubscriptionIdFromEvent(event);
    if (!subscriptionId) {
      await mark("ignored", "not a handled subscription event");
      return NextResponse.json({ ok: true });
    }
    const result = await syncFromRazorpay(subscriptionId, undefined, db);
    if (!result.ok) {
      await mark("ignored", result.reason);
      return NextResponse.json({ ok: true });
    }
    const announced = statusAnnouncedByRazorpay(event.event);
    await mark("processed", announced && announced !== result.status ? `event said ${announced}; Razorpay now reports ${result.status}` : undefined);
  } catch (e) {
    await mark("failed", e instanceof Error ? e.message.slice(0, 300) : "error");
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
