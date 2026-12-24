import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader, DataTable, Stat } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { creatorDb, getAvailableBalance, getEarnings, getCommission, EARNINGS_LIMIT } from "@/features/creator/queries";
import { EARNING_STATUS, formatMinor } from "@/features/creator/constants";
import { formatDate } from "@/lib/utils";
import type { EarningStatus } from "@/types/database";

export const metadata: Metadata = { title: "Earnings" };

export default async function CreatorEarnings() {
  const user = await requireRole("creator", "/creator/earnings");
  const db = await creatorDb();
  const [earnings, balance, commission] = await Promise.all([getEarnings(db, user.id), getAvailableBalance(db, user.id), getCommission()]);

  const sum = (status: EarningStatus) => earnings.filter((e) => e.status === status).reduce((s, e) => s + e.net_minor, 0);
  const counted = earnings.filter((e) => e.status !== "reversed");
  const totals = counted.reduce(
    (t, e) => ({ gross: t.gross + e.gross_minor, payment: t.payment + e.payment_fee_minor, platform: t.platform + e.platform_fee_minor, net: t.net + e.net_minor }),
    { gross: 0, payment: 0, platform: 0, net: 0 },
  );

  return (
    <div className="flex flex-col gap-8">
      <DashHeader
        title="Earnings"
        intro={`Your share of each sale after the payment processor's fee and DesignLike's ${commission.platformPercent}% platform fee. New earnings clear after a holding period before they can be paid out.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Clearing" value={formatMinor(sum("pending"))} hint="In the holding period" />
        <Stat label="Available to pay out" value={balance === null ? "Unavailable" : formatMinor(balance)} hint="Cleared earnings minus payout requests" />
        <Stat label="Paid out" value={formatMinor(sum("paid"))} />
        <Stat label="Reversed" value={formatMinor(sum("reversed"))} hint="Refunded or charged-back sales" />
      </div>

      {earnings.length === 0 ? (
        <EmptyState title="No earnings yet" body="Earnings are recorded when a sale of one of your premium resources is paid." />
      ) : (
        <>
          <DataTable caption="Earnings by sale">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Resource</th>
                <th scope="col">Gross</th>
                <th scope="col">Payment fee</th>
                <th scope="col">Platform fee</th>
                <th scope="col">Net</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {earnings.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap text-graphite">{formatDate(e.created_at)}</td>
                  <td>{e.order_items?.resources?.title ?? e.order_items?.title_snapshot ?? "Removed resource"}</td>
                  <td className="tabular-nums">{formatMinor(e.gross_minor, e.currency)}</td>
                  <td className="tabular-nums">{formatMinor(e.payment_fee_minor, e.currency)}</td>
                  <td className="tabular-nums">{formatMinor(e.platform_fee_minor, e.currency)}</td>
                  <td className="tabular-nums font-medium">{formatMinor(e.net_minor, e.currency)}</td>
                  <td>
                    <Badge tone={EARNING_STATUS[e.status].tone}>{EARNING_STATUS[e.status].label}</Badge>
                    {e.status === "pending" && e.available_at && <p className="mt-1 text-xs text-graphite">Clears {formatDate(e.available_at)}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-rule font-medium [&_td]:px-4 [&_td]:py-3">
              <tr>
                <td colSpan={2}>Total, excluding reversals</td>
                <td className="tabular-nums">{formatMinor(totals.gross)}</td>
                <td className="tabular-nums">{formatMinor(totals.payment)}</td>
                <td className="tabular-nums">{formatMinor(totals.platform)}</td>
                <td className="tabular-nums">{formatMinor(totals.net)}</td>
                <td />
              </tr>
            </tfoot>
          </DataTable>
          {earnings.length >= EARNINGS_LIMIT && (
            <p className="text-sm text-graphite">Showing your latest {EARNINGS_LIMIT} earnings; totals cover these rows only. Contact support for a full statement.</p>
          )}
        </>
      )}
      <p className="text-sm text-graphite">
        Ready to withdraw?{" "}
        <Link href="/creator/payouts" className="text-cobalt underline-offset-4 hover:underline">
          Go to payouts
        </Link>
        .
      </p>
    </div>
  );
}
