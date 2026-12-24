import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState, Notice } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import type { CouponRow } from "@/types/database";
import { adminPage, firstParam, pageFrom, rangeFor, sanitizeSearch } from "@/features/admin/server";
import { formatDay, formatMoney } from "@/features/admin/types";
import { CouponForm } from "@/features/admin/ui/coupon-form";
import { FilterBar, Pagination, QueryError, Section, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Coupons" };

export default async function CouponsPage({ searchParams }: PageProps<"/admin/coupons">) {
  const { db } = await adminPage("/admin/coupons");
  const sp = await searchParams;
  const q = sanitizeSearch(firstParam(sp.q)).toUpperCase();
  const active = firstParam(sp.active);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db.from("coupons").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(from, to);
  if (q) query = query.ilike("code", `%${q}%`);
  if (active === "yes") query = query.eq("active", true);
  if (active === "no") query = query.eq("active", false);
  const { data, count, error } = await query;
  const rows = (data ?? []) as CouponRow[];

  return (
    <>
      <DashHeader title="Coupons" intro="Discount codes customers enter at checkout. Used coupons can be turned off but not deleted." />
      {firstParam(sp.deleted) === "1" && <Notice tone="success" title="Coupon deleted" className="mb-6" />}
      <div className="flex flex-col gap-6">
        <Section title="Create a coupon">
          <CouponForm />
        </Section>
        <div>
          <FilterBar
            action="/admin/coupons"
            fields={[
              { kind: "search", name: "q", label: "Code", value: q },
              { kind: "select", name: "active", label: "Active", value: active, options: [{ value: "yes", label: "Active" }, { value: "no", label: "Inactive" }] },
            ]}
          />
          {error ? (
            <QueryError what="coupons" />
          ) : rows.length === 0 ? (
            <EmptyState title="No coupons" body="Create one above." />
          ) : (
            <DataTable caption="Coupons">
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Discount</th>
                  <th scope="col">Used</th>
                  <th scope="col">Window</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <TextLink href={`/admin/coupons/${c.id}`}>{c.code}</TextLink>
                      {c.description && <p className="text-xs text-graphite">{c.description}</p>}
                    </td>
                    <td>{c.discount_type === "percent" ? `${c.discount_value}% off` : `${formatMoney(c.discount_value, c.currency ?? "USD")} off`}</td>
                    <td className="tabular-nums">
                      {c.used_count}
                      {c.usage_limit ? ` of ${c.usage_limit}` : ""}
                    </td>
                    <td className="whitespace-nowrap">
                      {c.start_at || c.end_at ? `${formatDay(c.start_at)} to ${formatDay(c.end_at)}` : "Always"}
                    </td>
                    <td><Badge tone={c.active ? "success" : "neutral"}>{c.active ? "Active" : "Inactive"}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
          {!error && <Pagination basePath="/admin/coupons" params={{ q, active }} page={page} total={count ?? 0} />}
        </div>
      </div>
    </>
  );
}
