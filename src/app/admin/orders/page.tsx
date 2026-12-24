import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import type { OrderRow } from "@/types/database";
import { adminPage, firstParam, oneOf, pageFrom, personLabel, profilesById, rangeFor, zId } from "@/features/admin/server";
import { ORDER_STATUSES, formatDateTime, formatMoney, shortId, statusLabel } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const { db } = await adminPage("/admin/orders");
  const sp = await searchParams;
  const status = oneOf(ORDER_STATUSES, sp.status);
  const rawQ = (firstParam(sp.q) ?? "").trim();
  const q = rawQ.slice(0, 80);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);

  let query = db
    .from("orders")
    .select("id, user_id, status, total_minor, discount_minor, currency, payment_provider, provider_order_id, created_at, paid_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (status) query = query.eq("status", status);
  let unmatched = false;
  if (q) {
    if (zId.safeParse(q).success) query = query.eq("id", q);
    else if (/^[A-Za-z0-9-]{6,64}$/.test(q)) query = query.or(`provider_order_id.eq.${q},provider_capture_id.eq.${q}`);
    else if (q.includes("@")) {
      const { data: users } = await db.from("profiles").select("id").ilike("email", q.replace(/[%*,()\\]/g, "")).limit(5);
      const ids = (users ?? []).map((u: { id: string }) => u.id);
      if (ids.length) query = query.in("user_id", ids);
      else unmatched = true;
    } else unmatched = true;
  }
  const { data, count, error } = unmatched ? { data: [], count: 0, error: null } : await query;
  const rows = (data ?? []) as OrderRow[];
  const people = await profilesById(db, rows.map((r) => r.user_id));

  return (
    <>
      <DashHeader title="Orders" intro="Every order, newest first. Open an order to see items, PayPal events and refunds." />
      <FilterBar
        action="/admin/orders"
        fields={[
          { kind: "search", name: "q", label: "Find", value: q, placeholder: "Order id, PayPal id or exact email" },
          { kind: "select", name: "status", label: "Status", value: status, options: ORDER_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) },
        ]}
      />
      {error ? (
        <QueryError what="orders" />
      ) : rows.length === 0 ? (
        <EmptyState title="No orders match" body="Orders appear here as soon as a customer starts checkout." />
      ) : (
        <DataTable caption="Orders">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Customer</th>
              <th scope="col">Status</th>
              <th scope="col">Total</th>
              <th scope="col">Created</th>
              <th scope="col">Paid</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><TextLink href={`/admin/orders/${o.id}`}>{shortId(o.id)}</TextLink></td>
                <td>{o.user_id ? <TextLink href={`/admin/users/${o.user_id}`}>{personLabel(people.get(o.user_id))}</TextLink> : "Deleted account"}</td>
                <td><StatusBadge value={o.status} /></td>
                <td className="tabular-nums">
                  {formatMoney(o.total_minor, o.currency)}
                  {o.discount_minor > 0 && <span className="block text-xs text-graphite">{formatMoney(o.discount_minor, o.currency)} off</span>}
                </td>
                <td className="whitespace-nowrap">{formatDateTime(o.created_at)}</td>
                <td className="whitespace-nowrap">{formatDateTime(o.paid_at)}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/orders" params={{ q, status }} page={page} total={count ?? 0} />}
    </>
  );
}
