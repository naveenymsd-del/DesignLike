import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import type { OrderRow, PaymentEventRow, RefundRequestRow, RefundRow } from "@/types/database";
import { adminPage, personLabel, profilesById, zId } from "@/features/admin/server";
import { formatDateTime, formatMoney, shortId } from "@/features/admin/types";
import { DefinitionList, Section, StatusBadge, TextLink } from "@/features/admin/ui/parts";
import { RefundControl } from "@/features/admin/ui/refund";

export const metadata: Metadata = { title: "Order" };

interface Item {
  id: string;
  resource_id: string;
  creator_id: string | null;
  title_snapshot: string | null;
  unit_price_minor: number;
  currency: string;
  resources: { title: string } | null;
}

export default async function OrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const { db } = await adminPage(`/admin/orders/${id}`);
  if (!zId.safeParse(id).success) notFound();

  const { data: orderData } = await db.from("orders").select("*").eq("id", id).maybeSingle();
  if (!orderData) notFound();
  const order = orderData as OrderRow;

  const providerIds = [order.provider_order_id, order.provider_capture_id].filter((v): v is string => Boolean(v));
  const [{ data: items }, { data: refunds }, { data: requests }, { data: events }, { data: coupon }] = await Promise.all([
    db.from("order_items").select("id, resource_id, creator_id, title_snapshot, unit_price_minor, currency, resources(title)").eq("order_id", id),
    db.from("refunds").select("*").eq("order_id", id).order("created_at"),
    db.from("refund_requests").select("*").eq("order_id", id).order("created_at"),
    providerIds.length
      ? db.from("payment_events").select("*").in("resource_id", providerIds).order("created_at")
      : Promise.resolve({ data: [] as PaymentEventRow[] }),
    order.coupon_id ? db.from("coupons").select("code").eq("id", order.coupon_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const itemRows = (items ?? []) as unknown as Item[];
  const refundRows = (refunds ?? []) as RefundRow[];
  const requestRows = (requests ?? []) as RefundRequestRow[];
  const eventRows = (events ?? []) as PaymentEventRow[];
  const people = await profilesById(db, [order.user_id, ...itemRows.map((i) => i.creator_id), ...refundRows.map((r) => r.processed_by)]);

  const refunded = refundRows.filter((r) => r.status === "completed").reduce((s, r) => s + r.amount_minor, 0);
  const remaining = order.total_minor - refunded;
  const pendingRequest = requestRows.find((r) => r.status === "pending");
  const refundable = ["paid", "partially_refunded"].includes(order.status) && order.payment_provider === "paypal" && Boolean(order.provider_capture_id);

  return (
    <>
      <DashHeader
        title={`Order ${shortId(order.id)}`}
        intro={order.id}
        actions={<LinkButton href="/admin/orders" variant="outline" size="sm">Back to orders</LinkButton>}
      />
      <div className="flex flex-col gap-6">
        <Section title="Summary">
          <DefinitionList
            items={[
              { label: "Status", value: <StatusBadge value={order.status} /> },
              { label: "Customer", value: order.user_id ? <TextLink href={`/admin/users/${order.user_id}`}>{personLabel(people.get(order.user_id))}</TextLink> : "Deleted account" },
              { label: "Subtotal", value: formatMoney(order.subtotal_minor, order.currency) },
              { label: "Discount", value: order.discount_minor ? `${formatMoney(order.discount_minor, order.currency)}${coupon ? ` (${(coupon as { code: string }).code})` : ""}` : "None" },
              { label: "Total", value: formatMoney(order.total_minor, order.currency) },
              { label: "Refunded", value: formatMoney(refunded, order.currency) },
              { label: "Provider", value: order.payment_provider },
              { label: "PayPal order id", value: order.provider_order_id ?? "—" },
              { label: "PayPal capture id", value: order.provider_capture_id ?? "—" },
              { label: "Created", value: formatDateTime(order.created_at) },
              { label: "Paid", value: formatDateTime(order.paid_at) },
              { label: "Failure reason", value: order.failure_reason ?? "—" },
            ]}
          />
        </Section>

        <Section title="Items">
          {itemRows.length === 0 ? (
            <p className="text-sm text-graphite">No items recorded.</p>
          ) : (
            <DataTable caption="Order items">
              <thead>
                <tr>
                  <th scope="col">Resource</th>
                  <th scope="col">Creator</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {itemRows.map((i) => (
                  <tr key={i.id}>
                    <td><TextLink href={`/admin/resources/${i.resource_id}`}>{i.resources?.title ?? i.title_snapshot ?? "Resource"}</TextLink></td>
                    <td>{i.creator_id ? <TextLink href={`/admin/users/${i.creator_id}`}>{personLabel(people.get(i.creator_id))}</TextLink> : "DesignLike Studio"}</td>
                    <td className="tabular-nums">{formatMoney(i.unit_price_minor, i.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Section>

        <Section
          title="Refunds"
          intro="Refunds are sent through PayPal first and recorded only after PayPal accepts them. The PayPal webhook records the same refund idempotently."
        >
          {refundRows.length > 0 && (
            <DataTable caption="Refunds">
              <thead>
                <tr>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  <th scope="col">PayPal refund id</th>
                  <th scope="col">Reason</th>
                  <th scope="col">By</th>
                  <th scope="col">When</th>
                </tr>
              </thead>
              <tbody>
                {refundRows.map((r) => (
                  <tr key={r.id}>
                    <td className="tabular-nums">{formatMoney(r.amount_minor, r.currency)}</td>
                    <td><StatusBadge value={r.status} /></td>
                    <td className="break-all">{r.provider_refund_id ?? "—"}</td>
                    <td>{r.reason ?? "—"}</td>
                    <td>{r.processed_by ? personLabel(people.get(r.processed_by)) : "PayPal webhook"}</td>
                    <td className="whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
          {requestRows.length > 0 && (
            <ul className="flex flex-col gap-2 text-sm">
              {requestRows.map((r) => (
                <li key={r.id} className="rounded-control border border-rule-soft p-3">
                  <p className="flex flex-wrap items-center gap-2">
                    Customer request <StatusBadge value={r.status} /> <span className="text-graphite">{formatDateTime(r.created_at)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line text-ink-2">{r.reason}</p>
                  {r.admin_notes && <p className="mt-1 text-graphite">Admin note: {r.admin_notes}</p>}
                </li>
              ))}
            </ul>
          )}
          {refundable ? (
            <div className="self-start">
              <RefundControl orderId={order.id} requestId={pendingRequest?.id} remainingMinor={remaining} currency={order.currency} triggerLabel={pendingRequest ? "Refund and close the request" : "Refund this order"} />
            </div>
          ) : (
            refundRows.length === 0 && requestRows.length === 0 && <p className="text-sm text-graphite">This order isn&apos;t refundable in its current state.</p>
          )}
        </Section>

        <Section title="PayPal events" intro="Webhook events matched on this order's PayPal order or capture id.">
          {eventRows.length === 0 ? (
            <p className="text-sm text-graphite">No webhook events recorded for this order.</p>
          ) : (
            <DataTable caption="Payment events">
              <thead>
                <tr>
                  <th scope="col">Event</th>
                  <th scope="col">Status</th>
                  <th scope="col">Received</th>
                  <th scope="col">Error</th>
                </tr>
              </thead>
              <tbody>
                {eventRows.map((e) => (
                  <tr key={e.id}>
                    <td>{e.event_type}</td>
                    <td><StatusBadge value={e.status} /></td>
                    <td className="whitespace-nowrap">{formatDateTime(e.created_at)}</td>
                    <td>{e.error ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Section>
      </div>
    </>
  );
}
