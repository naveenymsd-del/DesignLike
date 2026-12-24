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

export default async function BillingPage() {
  const user = await requireUser("/dashboard/billing");
  const db = await userDb();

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
      <DashHeader title="Billing" intro="Payments, refunds and refund requests. All amounts are in US dollars, charged through PayPal." />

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
