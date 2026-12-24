import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import type { RefundRequestRow } from "@/types/database";
import { denyRefundRequestAction } from "@/features/admin/actions/commerce";
import { adminPage, oneOf, pageFrom, personLabel, profilesById, rangeFor } from "@/features/admin/server";
import { REFUND_REQUEST_STATUSES, formatDateTime, formatMoney, shortId, statusLabel } from "@/features/admin/types";
import { CheckboxField, ConfirmAction, TextAreaField } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";
import { RefundControl } from "@/features/admin/ui/refund";

export const metadata: Metadata = { title: "Refunds" };

interface OrderLite {
  id: string;
  status: string;
  total_minor: number;
  currency: string;
  payment_provider: string;
  provider_capture_id: string | null;
}

export default async function RefundsPage({ searchParams }: PageProps<"/admin/refunds">) {
  const { db } = await adminPage("/admin/refunds");
  const sp = await searchParams;
  const status = oneOf(REFUND_REQUEST_STATUSES, sp.status) ?? (sp.status === undefined ? "pending" : undefined);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db.from("refund_requests").select("*", { count: "exact" }).order("created_at", { ascending: status === "pending" }).range(from, to);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as RefundRequestRow[];

  const orderIds = [...new Set(rows.map((r) => r.order_id))];
  const [{ data: orders }, { data: refunds }] = orderIds.length
    ? await Promise.all([
        db.from("orders").select("id, status, total_minor, currency, payment_provider, provider_capture_id").in("id", orderIds),
        db.from("refunds").select("order_id, amount_minor").in("order_id", orderIds).eq("status", "completed"),
      ])
    : [{ data: [] }, { data: [] }];
  const orderMap = new Map(((orders ?? []) as OrderLite[]).map((o) => [o.id, o]));
  const refundedBy = new Map<string, number>();
  for (const r of (refunds ?? []) as { order_id: string; amount_minor: number }[]) refundedBy.set(r.order_id, (refundedBy.get(r.order_id) ?? 0) + r.amount_minor);
  const people = await profilesById(db, rows.flatMap((r) => [r.user_id, r.reviewed_by]));

  return (
    <>
      <DashHeader
        title="Refund requests"
        intro="Approving sends a real refund through PayPal for the amount you choose, then records it. Declining notifies the customer with your note."
      />
      <FilterBar
        action="/admin/refunds"
        fields={[{ kind: "select", name: "status", label: "Status", value: status, options: REFUND_REQUEST_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) }]}
      />
      {error ? (
        <QueryError what="refund requests" />
      ) : rows.length === 0 ? (
        <EmptyState title="No refund requests" body={status === "pending" ? "There are no refund requests waiting." : "No requests match this filter."} />
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const order = orderMap.get(r.order_id);
            const remaining = order ? order.total_minor - (refundedBy.get(order.id) ?? 0) : 0;
            const refundable = order && ["paid", "partially_refunded"].includes(order.status) && order.payment_provider === "paypal" && order.provider_capture_id;
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      <TextLink href={`/admin/users/${r.user_id}`}>{personLabel(people.get(r.user_id))}</TextLink> asked for a refund on order{" "}
                      <TextLink href={`/admin/orders/${r.order_id}`}>{shortId(r.order_id)}</TextLink>
                    </p>
                    <p className="text-sm text-graphite">
                      Requested {formatDateTime(r.created_at)}
                      {order ? `. Order total ${formatMoney(order.total_minor, order.currency)}, ${formatMoney(remaining, order.currency)} refundable.` : "."}
                    </p>
                  </div>
                  <StatusBadge value={r.status} />
                </div>
                <p className="whitespace-pre-line rounded-control bg-sheet-2 p-3 text-sm">{r.reason}</p>
                {r.status !== "pending" && (
                  <p className="text-sm text-graphite">
                    {statusLabel(r.status)} by {personLabel(people.get(r.reviewed_by ?? ""), "an admin")} on {formatDateTime(r.reviewed_at)}
                    {r.admin_notes ? `: ${r.admin_notes}` : ""}
                  </p>
                )}
                {r.status === "pending" && (
                  <div className="flex flex-wrap items-start gap-2">
                    {refundable && order ? (
                      <RefundControl orderId={order.id} requestId={r.id} remainingMinor={remaining} currency={order.currency} triggerLabel="Approve and refund" />
                    ) : (
                      <p className="text-sm text-graphite">The order is {order ? statusLabel(order.status).toLowerCase() : "missing"}, so it can&apos;t be refunded from here. Decline the request or check the order.</p>
                    )}
                    <ConfirmAction
                      action={denyRefundRequestAction}
                      hidden={{ requestId: r.id }}
                      triggerLabel="Decline"
                      title="Decline this refund request?"
                      description="The customer is notified with your note. No money moves."
                      confirmLabel="Decline request"
                    >
                      <TextAreaField name="note" label="Reason (shared with the customer)" required minLength={10} maxLength={2000} />
                      <CheckboxField name="email" label="Email the customer" defaultChecked />
                    </ConfirmAction>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!error && <Pagination basePath="/admin/refunds" params={{ status }} page={page} total={count ?? 0} />}
    </>
  );
}
