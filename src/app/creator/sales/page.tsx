import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader, DataTable, Stat } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { creatorDb, getEarnings, EARNINGS_LIMIT } from "@/features/creator/queries";
import { EARNING_STATUS, formatMinor } from "@/features/creator/constants";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Sales" };

export default async function CreatorSales() {
  const user = await requireRole("creator", "/creator/sales");
  const db = await creatorDb();
  const earnings = await getEarnings(db, user.id);
  const sales = earnings.filter((e) => e.status !== "reversed");

  // Per-resource totals (gross, before fees).
  const byResource = new Map<string, { title: string; slug: string | null; count: number; grossMinor: number }>();
  for (const e of sales) {
    const title = e.order_items?.resources?.title ?? e.order_items?.title_snapshot ?? "Removed resource";
    const key = e.order_items?.resources?.slug ?? title;
    const row = byResource.get(key) ?? { title, slug: e.order_items?.resources?.slug ?? null, count: 0, grossMinor: 0 };
    row.count += 1;
    row.grossMinor += e.gross_minor;
    byResource.set(key, row);
  }
  const top = [...byResource.values()].sort((a, b) => b.count - a.count);
  const grossMinor = sales.reduce((s, e) => s + e.gross_minor, 0);
  const reversed = earnings.length - sales.length;

  return (
    <div className="flex flex-col gap-8">
      <DashHeader title="Sales" intro="Paid sales of your resources. Buyer identities aren't shared with creators." />
      {earnings.length === 0 ? (
        <EmptyState
          title="No sales yet"
          body="When someone buys one of your published premium resources, the sale appears here once the payment is captured."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Sales" value={sales.length} hint={reversed ? `${reversed} refunded or reversed, not counted` : undefined} />
            <Stat label="Gross sales" value={formatMinor(grossMinor)} hint="Before payment and platform fees" />
            <Stat label="Resources sold" value={top.length} />
          </div>

          <section className="flex flex-col gap-4">
            <h2 className="font-display text-xl font-semibold">By resource</h2>
            <DataTable caption="Sales by resource">
              <thead>
                <tr>
                  <th scope="col">Resource</th>
                  <th scope="col">Sales</th>
                  <th scope="col">Gross</th>
                </tr>
              </thead>
              <tbody>
                {top.map((r) => (
                  <tr key={r.slug ?? r.title}>
                    <td>
                      {r.slug ? (
                        <Link href={`/resources/${r.slug}`} className="hover:underline">
                          {r.title}
                        </Link>
                      ) : (
                        r.title
                      )}
                    </td>
                    <td className="tabular-nums">{r.count}</td>
                    <td className="tabular-nums">{formatMinor(r.grossMinor)}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-display text-xl font-semibold">All sales</h2>
            <DataTable caption="All sales">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Resource</th>
                  <th scope="col">Price</th>
                  <th scope="col">Earning status</th>
                </tr>
              </thead>
              <tbody>
                {earnings.map((e) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap text-graphite">{formatDate(e.created_at)}</td>
                    <td>{e.order_items?.resources?.title ?? e.order_items?.title_snapshot ?? "Removed resource"}</td>
                    <td className="tabular-nums">{formatMinor(e.gross_minor, e.currency)}</td>
                    <td>
                      <Badge tone={EARNING_STATUS[e.status].tone}>{EARNING_STATUS[e.status].label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
            {earnings.length >= EARNINGS_LIMIT && (
              <p className="text-sm text-graphite">Showing your latest {EARNINGS_LIMIT} sales. Contact support for a full export.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
