import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { paypal } from "@/lib/paypal/client";
import { PaymentError, type ProviderCapture } from "@/lib/payments/provider";
import { allocate, applyCoupon, commissionSplit, type Coupon } from "@/lib/payments/money";
import { defaultCommission } from "@/config/site";
import type { SessionUser } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/send";

type Admin = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

function admin(): Admin {
  const a = createSupabaseAdminClient();
  if (!a) throw new PaymentError("Checkout is not configured on this deployment.", "not_configured", 503);
  return a;
}

export interface OrderRowLite {
  id: string;
  user_id: string;
  status: string;
  total_minor: number;
  currency: string;
  provider_order_id: string | null;
  provider_capture_id: string | null;
  coupon_id: string | null;
  discount_minor: number;
}

async function loadCoupon(db: Admin, code: string | undefined) {
  if (!code) return null;
  const now = new Date().toISOString();
  const { data } = await db
    .from("coupons")
    .select("id, code, discount_type, discount_value, min_subtotal_minor, usage_limit, used_count, start_at, end_at, active")
    .eq("code", code.trim().toUpperCase())
    .eq("active", true)
    .maybeSingle();
  if (!data) return null;
  if (data.start_at && data.start_at > now) return null;
  if (data.end_at && data.end_at < now) return null;
  if (data.usage_limit !== null && data.used_count >= data.usage_limit) return null;
  return data as Coupon & { id: string; code: string };
}

/** Prices are always read from the database on the server, never from the client. */
export async function quote(slug: string, couponCode?: string) {
  const db = admin();
  const { data: res } = await db
    .from("resources")
    .select("id, slug, title, tier, price_minor, currency, creator_id, status")
    .eq("slug", slug)
    .maybeSingle();
  if (!res || res.status !== "published") throw new PaymentError("This resource isn't available.", "not_found", 404);
  if (res.tier !== "premium" || res.price_minor <= 0) throw new PaymentError("This resource is free. Download it from its page.", "free", 400);
  if (res.currency !== "USD") throw new PaymentError("This resource isn't priced in a supported currency.", "currency", 400);
  const coupon = await loadCoupon(db, couponCode);
  const discount = applyCoupon(res.price_minor, coupon);
  return {
    resource: res as { id: string; slug: string; title: string; price_minor: number; currency: "USD"; creator_id: string | null },
    coupon,
    subtotal: res.price_minor as number,
    discount,
    total: (res.price_minor as number) - discount,
    couponRejected: Boolean(couponCode) && !coupon,
  };
}

/** Steps 3–7 of PAYMENT_FLOW.md: validate, create our order, create the PayPal order. */
export async function createCheckout(user: SessionUser, slug: string, couponCode?: string): Promise<{ providerOrderId: string; orderId: string }> {
  if (!paypal.isConfigured()) throw new PaymentError("PayPal is not configured on this deployment.", "not_configured", 503);
  const db = admin();
  const q = await quote(slug, couponCode);

  const { data: owned } = await db
    .from("purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("resource_id", q.resource.id)
    .eq("status", "active")
    .maybeSingle();
  if (owned) throw new PaymentError("You already own this resource.", "owned", 409);

  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: user.id,
      subtotal_minor: q.subtotal,
      discount_minor: q.discount,
      total_minor: q.total,
      currency: "USD",
      status: "created",
      payment_provider: "paypal",
      coupon_id: q.coupon?.id ?? null,
      idempotency_key: crypto.randomUUID(),
    })
    .select("id")
    .single();
  if (error || !order) throw new PaymentError("We couldn't start checkout. Try again.", "order_insert", 500);

  const { error: itemErr } = await db.from("order_items").insert({
    order_id: order.id,
    resource_id: q.resource.id,
    creator_id: q.resource.creator_id,
    unit_price_minor: q.subtotal,
    currency: "USD",
  });
  if (itemErr) throw new PaymentError("We couldn't start checkout. Try again.", "item_insert", 500);

  try {
    const { providerOrderId } = await paypal.createOrder({
      orderId: order.id,
      currency: "USD",
      items: [{ sku: q.resource.slug, name: q.resource.title, unitAmountMinor: q.subtotal }],
      discountMinor: q.discount,
      totalMinor: q.total,
      description: `DesignLike: ${q.resource.title}`,
    });
    await db.from("orders").update({ provider_order_id: providerOrderId }).eq("id", order.id);
    return { providerOrderId, orderId: order.id };
  } catch (e) {
    await db.from("orders").update({ status: "failed", failure_reason: "provider_create_failed" }).eq("id", order.id);
    throw e;
  }
}

/** Verifies that a capture matches our order exactly (steps 10–12). */
export function verifyCapture(order: Pick<OrderRowLite, "id" | "total_minor" | "currency">, cap: ProviderCapture): string | null {
  if (cap.status !== "COMPLETED") return `capture status ${cap.status}`;
  if (cap.referenceOrderId !== order.id) return "capture reference does not match order";
  if (cap.currency !== order.currency) return "currency mismatch";
  if (cap.amountMinor !== order.total_minor) return "amount mismatch";
  return null;
}

/** Client-initiated capture after PayPal approval. The client callback is never proof by itself. */
export async function captureCheckout(user: SessionUser, providerOrderId: string): Promise<{ orderId: string; status: "paid" | "pending" }> {
  const db = admin();
  const { data: order } = await db
    .from("orders")
    .select("id, user_id, status, total_minor, currency, provider_order_id, provider_capture_id, coupon_id, discount_minor")
    .eq("provider_order_id", providerOrderId)
    .eq("user_id", user.id)
    .maybeSingle<OrderRowLite>();
  if (!order) throw new PaymentError("Order not found.", "order_not_found", 404);
  if (order.status === "paid") return { orderId: order.id, status: "paid" };
  if (!["created", "approved"].includes(order.status)) throw new PaymentError("This order can no longer be paid.", "order_state", 409);

  let cap: ProviderCapture;
  try {
    cap = await paypal.captureOrder(providerOrderId, `capture-${order.id}`);
  } catch (e) {
    if (e instanceof PaymentError && e.code === "instrument_declined") throw e;
    await db.from("orders").update({ failure_reason: e instanceof Error ? e.message.slice(0, 200) : "capture_failed" }).eq("id", order.id);
    throw e;
  }

  if (cap.status === "PENDING") {
    await db.from("orders").update({ status: "approved", provider_capture_id: cap.captureId }).eq("id", order.id);
    return { orderId: order.id, status: "pending" };
  }
  const problem = verifyCapture(order, cap);
  if (problem) {
    await db.from("orders").update({ status: "failed", failure_reason: problem }).eq("id", order.id).neq("status", "paid");
    await audit(db, null, "payment.verification_failed", "order", order.id, { problem, providerOrderId });
    throw new PaymentError("We couldn't verify this payment. No access was granted; contact support with your PayPal receipt.", "verify_failed", 409);
  }
  await fulfil(db, order, cap);
  return { orderId: order.id, status: "paid" };
}

/**
 * Idempotent fulfilment. Safe to call from both the capture route and the webhook,
 * any number of times: the paid transition is guarded, entitlements and earnings
 * are upserted on unique keys.
 */
export async function fulfil(db: Admin, order: OrderRowLite, cap: ProviderCapture): Promise<void> {
  const { data: transitioned } = await db
    .from("orders")
    .update({ status: "paid", provider_capture_id: cap.captureId, paid_at: new Date().toISOString(), failure_reason: null })
    .eq("id", order.id)
    .in("status", ["created", "approved"])
    .select("id");
  const firstTime = Boolean(transitioned && transitioned.length);

  const { data: items } = await db.from("order_items").select("id, resource_id, creator_id, unit_price_minor, currency").eq("order_id", order.id);
  const list = items ?? [];

  await db.from("purchases").upsert(
    list.map((i) => ({ user_id: order.user_id, resource_id: i.resource_id, order_id: order.id, order_item_id: i.id, status: "active" })),
    { onConflict: "user_id,resource_id", ignoreDuplicates: true },
  );
  // Re-purchase after an earlier refund: reactivate the revoked entitlement against this order.
  for (const i of list) {
    await db
      .from("purchases")
      .update({ status: "active", order_id: order.id, order_item_id: i.id })
      .eq("user_id", order.user_id)
      .eq("resource_id", i.resource_id)
      .eq("status", "revoked");
  }

  const share = await commissionSetting(db);
  const fees = allocate(cap.feeMinor, list.map((i) => i.unit_price_minor));
  const discounts = allocate(cap.amountMinor, list.map((i) => i.unit_price_minor)); // net paid per item after discount
  const earnings = list
    .map((i, idx) => ({ i, gross: discounts[idx], fee: fees[idx] }))
    .filter((x) => x.i.creator_id)
    .map(({ i, gross, fee }) => {
      const s = commissionSplit(gross, fee, share);
      return {
        creator_id: i.creator_id,
        order_item_id: i.id,
        gross_minor: s.gross,
        payment_fee_minor: s.paymentFee,
        platform_fee_minor: s.platformFee,
        net_minor: s.creatorNet,
        currency: i.currency,
        status: "pending",
      };
    });
  if (earnings.length) {
    const { error } = await db.from("creator_earnings").upsert(earnings, { onConflict: "order_item_id", ignoreDuplicates: true });
    if (error) console.error("[fulfil] creator earnings not recorded", { orderId: order.id, code: error.code });
  }

  if (firstTime) {
    if (order.coupon_id) {
      const { error } = await db.from("coupon_redemptions").insert({
        coupon_id: order.coupon_id,
        order_id: order.id,
        user_id: order.user_id,
        discount_minor: order.discount_minor,
      });
      // order_id is unique: only the first successful redemption counts the use.
      if (!error) await db.rpc("increment_coupon_use", { p_coupon_id: order.coupon_id });
      else if (error.code !== "23505") console.error("[fulfil] coupon redemption not recorded", { orderId: order.id, code: error.code });
    }
    await db.from("notifications").insert({
      user_id: order.user_id,
      title: "Purchase complete",
      message: "Your download is ready in Purchases.",
      type: "order",
      link: "/dashboard/purchases",
    });
    await audit(db, order.user_id, "order.paid", "order", order.id, { captureId: cap.captureId, amountMinor: cap.amountMinor });
    const { data: profile } = await db.from("profiles").select("email").eq("id", order.user_id).maybeSingle();
    if (profile?.email) {
      await sendEmail({
        to: profile.email,
        template: "purchase-confirmation",
        data: { orderId: order.id, amount: cap.amountMinor, currency: cap.currency },
      });
    }
  }
}

async function commissionSetting(db: Admin): Promise<number> {
  const { data } = await db.from("site_settings").select("value").eq("key", "commission").maybeSingle();
  const bps = (data?.value as { creator_share_bps?: number } | null)?.creator_share_bps;
  return typeof bps === "number" && bps >= 0 && bps <= 10_000 ? bps : defaultCommission.creatorShareBps;
}

export async function audit(db: Admin, actorId: string | null, action: string, entityType: string, entityId: string, metadata: Record<string, unknown>) {
  await db.from("audit_logs").insert({ actor_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata });
}

/** Revokes access and reverses unpaid creator earnings after a full refund or reversal. */
export async function applyRefund(
  db: Admin,
  order: Pick<OrderRowLite, "id" | "user_id" | "total_minor" | "currency">,
  refund: { providerRefundId: string; amountMinor: number; reason: string; processedBy: string | null },
) {
  const { error } = await db.from("refunds").insert({
    order_id: order.id,
    provider_refund_id: refund.providerRefundId,
    amount_minor: refund.amountMinor,
    currency: order.currency,
    status: "completed",
    reason: refund.reason,
    processed_by: refund.processedBy,
  });
  if (error && error.code === "23505") return; // already recorded
  const full = refund.amountMinor >= order.total_minor;
  // Refunded states require paid_at; a reversal can arrive before our own capture bookkeeping.
  const { data: current } = await db.from("orders").select("paid_at").eq("id", order.id).maybeSingle();
  const { error: orderError } = await db
    .from("orders")
    .update({ status: full ? "refunded" : "partially_refunded", paid_at: current?.paid_at ?? new Date().toISOString() })
    .eq("id", order.id);
  if (orderError) console.error("[refund] order status not updated", { orderId: order.id, code: orderError.code });
  if (full) {
    await db.from("purchases").update({ status: "revoked" }).eq("order_id", order.id);
    const { data: items } = await db.from("order_items").select("id").eq("order_id", order.id);
    const ids = (items ?? []).map((i) => i.id);
    if (ids.length) await db.from("creator_earnings").update({ status: "reversed" }).in("order_item_id", ids).neq("status", "paid");
  }
  await db.from("notifications").insert({
    user_id: order.user_id,
    title: full ? "Refund processed" : "Partial refund processed",
    message: "PayPal will return the money to your original payment method.",
    type: "refund",
    link: "/dashboard/billing",
  });
  await audit(db, refund.processedBy, "order.refunded", "order", order.id, { amountMinor: refund.amountMinor, providerRefundId: refund.providerRefundId });
}
