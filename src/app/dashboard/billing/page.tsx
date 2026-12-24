import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import { fail, money, shortId, userDb } from "@/features/dashboard/data";
import { OrderStatusBadge, RefundBadge, RefundRequestBadge } from "@/features/dashboard/status";
import { RefundRequestForm, type RefundableOrder } from "@/features/dashboard/components/refund-form";
import { formatDate } from "@/lib/utils";
import type { OrderStatus, PaymentProvider, RefundRequestStatus, RefundStatus } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Notice } from "@/components/ui/notice";
import { listMySubscriptions, type UserSubscription } from "@/features/subscriptions/service";
import { isSubscriptionEntitling } from "@/features/subscriptions/logic";
import { CancelSubscriptionForm } from "@/features/subscriptions/cancel-form";
import { formatPlanPrice, planPrice, PRO_NAME, providerCurrency, providerLabel } from "@/config/plans";
import { isSubscriptionConfigured } from "@/lib/env.server";

export const metadata: Metadata = { title: "Billing" };

interface BillingOrder {
  id: string;
  status: OrderStatus;
  subtotal_minor: number;
  discount_minor: number;
  total_minor: number;
  currency: string;
  payment_provider: PaymentProvider;
  created_at: string;
  paid_at: string | null;
  order_items: { id: string; title_snapshot: string | null; resources: { title: string } | null }[];
}

const provider: Record<PaymentProvider, string> = { paypal: "PayPal", free: "No payment (free)", manual: "Manual" };

const returnNotices: Record<string, { tone: "success" | "info" | "warning" | "danger"; title: string; body: string }> = {
  active: { tone: "success", title: `${PRO_NAME} is active`, body: "Your payment provider confirmed your subscription. Every premium resource is unlocked." },
  pending: {
    tone: "info",
    title: "Waiting for the payment to be confirmed",
    body: "Your subscription is approved but PayPal or Razorpay hasn't confirmed the first payment to us yet. Access unlocks automatically when it does, usually within a few minutes. Don't subscribe again.",
  },
  "checkout-cancelled": { tone: "warning", title: "Subscription not started", body: "You left PayPal before approving. Nothing was charged." },
  error: {
    tone: "danger",
    title: "We couldn't confirm that subscription",
    body: "Nothing was unlocked. If you were charged, contact support with the PayPal or Razorpay subscription ID and we'll sort it out.",
  },
};

const subStatus: Record<UserSubscription["status"], [string, "success" | "warning" | "danger" | "neutral"]> = {
  approval_pending: ["Waiting for approval", "neutral"],
  active: ["Active", "success"],
  suspended: ["Suspended: payment failed", "danger"],
  cancelled: ["Cancelled", "warning"],
  expired: ["Ended", "neutral"],
};

function longDate(iso: string | null): string | null {
  return iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
}

export default async function BillingPage({ searchParams }: PageProps<"/dashboard/billing">) {
  const user = await requireUser("/dashboard/billing");
  const db = await userDb();
  const returned = (await searchParams).subscription;
  const notice = typeof returned === "string" ? returnNotices[returned] : undefined;
  const subscriptions = await listMySubscriptions(user.id);
  const now = new Date();
  const current = subscriptions.find((s) => isSubscriptionEntitling(s, now)) ?? subscriptions.find((s) => s.status === "suspended") ?? null;
  // Razorpay keeps a subscription active until the cycle ends after "cancel renewal"; show it as cancelled.
  const renewalCancelled = current ? current.status === "cancelled" || (current.status === "active" && current.cancel_at_period_end) : false;

  const [orders, refunds, requests] = await Promise.all([
    db
      .from("orders")
      .select("id, status, subtotal_minor, discount_minor, total_minor, currency, payment_provider, created_at, paid_at, order_items(id, title_snapshot, resources(title))")
      .eq("user_id", user.id)
      .neq("status", "created")
      .order("created_at", { ascending: false })
      .limit(100)
      .returns<BillingOrder[]>(),
    // Scoped through the order join: admins can read every refund under RLS, this page shows only the user's own.
    db
      .from("refunds")
      .select("id, order_id, amount_minor, currency, status, created_at, orders!inner(user_id)")
      .eq("orders.user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<{ id: string; order_id: string; amount_minor: number; currency: string; status: RefundStatus; created_at: string }[]>(),
    db
      .from("refund_requests")
      .select("id, order_id, order_item_id, reason, status, created_at, reviewed_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<
        { id: string; order_id: string; order_item_id: string | null; reason: string; status: RefundRequestStatus; created_at: string; reviewed_at: string | null }[]
      >(),
  ]);
  if (orders.error) fail("your billing history", orders.error);
  if (refunds.error) fail("your refunds", refunds.error);
  if (requests.error) fail("your refund requests", requests.error);

  const orderList = orders.data ?? [];
  const refundList = refunds.data ?? [];
  const requestList = requests.data ?? [];
  const itemTitle = (i: BillingOrder["order_items"][number]) => i.resources?.title ?? i.title_snapshot ?? "Resource";
  const itemsById = new Map(orderList.flatMap((o) => o.order_items.map((i) => [i.id, itemTitle(i)] as const)));
  const pendingOrders = new Set(requestList.filter((r) => r.status === "pending").map((r) => r.order_id));

  const refundable: RefundableOrder[] = orderList
    .filter((o) => (o.status === "paid" || o.status === "partially_refunded") && o.total_minor > 0 && !pendingOrders.has(o.id))
    .map((o) => ({
      id: o.id,
      label: `Order ${shortId(o.id)}, ${money(o.total_minor, o.currency)}, ${formatDate(o.paid_at ?? o.created_at)}`,
      items: o.order_items.map((i) => ({ id: i.id, label: itemTitle(i) })),
    }));

  return (
    <div className="flex flex-col gap-10">
      <DashHeader title="Billing" intro="Your subscription, payments, refunds and refund requests. Single purchases are charged in US dollars through PayPal; Pro is billed in USD through PayPal or in INR through Razorpay, whichever you chose." />

      {notice && (
        <div aria-live="polite">
          <Notice tone={notice.tone} title={notice.title}>
            {notice.body}
          </Notice>
        </div>
      )}

      <section aria-labelledby="subscription-heading">
        <h2 id="subscription-heading" className="mb-4 font-display text-xl font-semibold">
          Subscription
        </h2>
        {current ? (
          <div className="flex flex-col gap-5 rounded-panel border border-rule bg-sheet p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold">
                  {PRO_NAME}, {current.plan === "monthly" ? "monthly" : "yearly"}
                </p>
                <p className="text-sm text-graphite">
                  {formatPlanPrice(planPrice(current.plan, current.provider))} per {current.plan === "monthly" ? "month" : "year"}, {providerCurrency[current.provider]} through{" "}
                  {providerLabel[current.provider]} (listed price)
                </p>
              </div>
              {renewalCancelled ? <Badge tone="warning">Cancelled</Badge> : <Badge tone={subStatus[current.status][1]}>{subStatus[current.status][0]}</Badge>}
            </div>
            <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-graphite">Paid with</dt>
              <dd>{current.provider === "razorpay" ? "Razorpay (UPI AutoPay, card or netbanking), INR" : "PayPal, USD"}</dd>
              {current.status === "active" && !renewalCancelled && (
                <>
                  <dt className="text-graphite">Next renewal</dt>
                  <dd>{longDate(current.current_period_end) ?? `${providerLabel[current.provider]} hasn't reported it yet`}</dd>
                </>
              )}
              {renewalCancelled && (
                <>
                  <dt className="text-graphite">Access until</dt>
                  <dd>{longDate(current.current_period_end)}, then it ends. No further charges.</dd>
                </>
              )}
              {current.last_payment_at && (
                <>
                  <dt className="text-graphite">Last payment</dt>
                  <dd>{longDate(current.last_payment_at)}</dd>
                </>
              )}
              <dt className="text-graphite">Subscription ID</dt>
              <dd className="break-all">{current.provider_subscription_id}</dd>
            </dl>
            {current.status === "active" && !renewalCancelled && <CancelSubscriptionForm provider={current.provider} accessUntil={longDate(current.current_period_end)} />}
            {current.status === "suspended" &&
              (current.provider === "razorpay" ? (
                <p className="text-sm text-ink-2">
                  Razorpay couldn&apos;t take the last payment after retrying (or the AutoPay mandate was paused), so premium access is paused. Check the mandate in your UPI app or bank, or start a new subscription from{" "}
                  <Link href="/pricing" className="text-cobalt underline-offset-4 hover:underline">
                    pricing
                  </Link>
                  .
                </p>
              ) : (
                <p className="text-sm text-ink-2">
                  PayPal couldn&apos;t take the last payment, so premium access is paused. Update your payment method in your PayPal account; access returns when PayPal reactivates the subscription.
                </p>
              ))}
            {renewalCancelled && (
              <p className="text-sm text-ink-2">
                Want it back after it ends? You can start a new subscription from{" "}
                <Link href="/pricing" className="text-cobalt underline-offset-4 hover:underline">
                  pricing
                </Link>
                .
              </p>
            )}
          </div>
        ) : (
          <EmptyState
            title="No active subscription"
            body={
              isSubscriptionConfigured()
                ? `${PRO_NAME} unlocks every premium resource for one monthly or yearly price.`
                : "Subscriptions aren't available yet. Premium resources can be bought one at a time."
            }
            action={
              <LinkButton href="/pricing" variant="outline" size="sm">
                See pricing
              </LinkButton>
            }
          />
        )}
      </section>

      <section aria-labelledby="payments-heading">
        <h2 id="payments-heading" className="mb-4 font-display text-xl font-semibold">
          Payment history
        </h2>
        {orderList.length === 0 ? (
          <EmptyState
            title="No payments yet"
            body="Orders you place appear here with their amount and status."
            action={
              <LinkButton href="/premium" variant="outline" size="sm">
                Browse premium resources
              </LinkButton>
            }
          />
        ) : (
          <DataTable caption="Payment history">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Items</th>
                <th scope="col">Date</th>
                <th scope="col">Method</th>
                <th scope="col" className="text-right">
                  Amount
                </th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {orderList.map((o) => (
                <tr key={o.id}>
                  <td className="whitespace-nowrap font-medium">{shortId(o.id)}</td>
                  <td className="max-w-64 truncate text-ink-2">{o.order_items.map(itemTitle).join(", ") || "None"}</td>
                  <td className="whitespace-nowrap text-graphite">{formatDate(o.paid_at ?? o.created_at)}</td>
                  <td className="whitespace-nowrap text-graphite">{provider[o.payment_provider] ?? o.payment_provider}</td>
                  <td className="whitespace-nowrap text-right tabular-nums">
                    {money(o.total_minor, o.currency)}
                    {o.discount_minor > 0 && <span className="block text-xs text-graphite">{money(o.discount_minor, o.currency)} discount</span>}
                  </td>
                  <td>
                    <OrderStatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </section>

      {refundList.length > 0 && (
        <section aria-labelledby="refunds-heading">
          <h2 id="refunds-heading" className="mb-4 font-display text-xl font-semibold">
            Refunds
          </h2>
          <DataTable caption="Refunds">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Date</th>
                <th scope="col" className="text-right">
                  Amount
                </th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {refundList.map((r) => (
                <tr key={r.id}>
                  <td className="font-medium">{shortId(r.order_id)}</td>
                  <td className="text-graphite">{formatDate(r.created_at)}</td>
                  <td className="text-right tabular-nums">{money(r.amount_minor, r.currency)}</td>
                  <td>
                    <RefundBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
          <p className="mt-3 text-sm text-graphite">PayPal returns refunded money to your original payment method, usually within a few working days.</p>
        </section>
      )}

      <section aria-labelledby="requests-heading">
        <h2 id="requests-heading" className="mb-4 font-display text-xl font-semibold">
          Refund requests
        </h2>
        {requestList.length > 0 && (
          <ul className="mb-6 flex flex-col gap-3">
            {requestList.map((r) => (
              <li key={r.id} className="rounded-panel border border-rule bg-sheet p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">
                    Order {shortId(r.order_id)}
                    {r.order_item_id && itemsById.get(r.order_item_id) ? `: ${itemsById.get(r.order_item_id)}` : ", whole order"}
                  </p>
                  <RefundRequestBadge status={r.status} />
                </div>
                <p className="mt-2 line-clamp-3 text-sm text-ink-2">{r.reason}</p>
                <p className="mt-2 text-xs text-graphite">
                  Sent {formatDate(r.created_at)}
                  {r.reviewed_at ? `, reviewed ${formatDate(r.reviewed_at)}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-panel border border-rule bg-sheet p-6">
          <h3 className="font-display text-lg font-semibold">Request a refund</h3>
          <p className="mb-5 mt-1 max-w-prose text-sm text-ink-2">
            Tell us what went wrong and we&apos;ll review it, usually within two working days. Read the{" "}
            <Link href="/legal/refunds" className="text-cobalt underline-offset-4 hover:underline">
              refund policy
            </Link>{" "}
            first. If the refund is approved, access to the refunded files ends.
          </p>
          {refundable.length > 0 ? (
            <RefundRequestForm key={refundable.map((o) => o.id).join()} orders={refundable} />
          ) : (
            <p className="text-sm text-graphite">
              {pendingOrders.size > 0
                ? "Your paid orders already have a request under review. We'll notify you when it's decided."
                : "You don't have any paid orders that can be refunded."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
