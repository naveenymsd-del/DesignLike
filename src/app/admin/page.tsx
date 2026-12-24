import type { Metadata } from "next";
import Link from "next/link";
import { DashHeader, Stat } from "@/components/dashboard/shell";
import { adminPage, readAll } from "@/features/admin/server";
import { formatMoney } from "@/features/admin/types";
import { QueryError } from "@/features/admin/ui/parts";
import type { ServerSupabase } from "@/lib/supabase/server";
import { getUserStats, type UserStatsResult } from "@/features/admin/user-stats";
import { Notice } from "@/components/ui/notice";

export const metadata: Metadata = { title: "Overview" };

type Filter = { col: string; eq?: string; in?: string[] };

/** Head-only exact count. Filters are plain data to keep the query builder types shallow. */
async function count(db: ServerSupabase, table: string, filter?: Filter): Promise<number | null> {
  const base = db.from(table).select("id", { count: "exact", head: true });
  const q = !filter ? base : filter.in ? base.in(filter.col, filter.in) : base.eq(filter.col, filter.eq ?? "");
  const { count: n, error } = await q;
  return error ? null : (n ?? 0);
}

export default async function AdminOverviewPage() {
  const { user, db } = await adminPage("/admin");
  const userStats = await getUserStats(user);

  const [users, creators, published, pendingModeration, pendingApplications, paidOrders, openTickets, openReports, pendingRefunds, requestedPayouts] =
    await Promise.all([
      count(db, "profiles"),
      count(db, "profiles", { col: "role", eq: "creator" }),
      count(db, "resources", { col: "status", eq: "published" }),
      count(db, "resources", { col: "status", eq: "pending_review" }),
      count(db, "creator_applications", { col: "status", eq: "pending" }),
      count(db, "orders", { col: "status", eq: "paid" }),
      count(db, "support_tickets", { col: "status", in: ["open", "waiting_on_customer"] }),
      count(db, "reports", { col: "status", in: ["open", "reviewing"] }),
      count(db, "refund_requests", { col: "status", eq: "pending" }),
      count(db, "payout_requests", { col: "status", in: ["requested", "approved"] }),
    ]);

  let revenue: number | null = null;
  try {
    const rows = await readAll<{ total_minor: number }>((from, to) =>
      db.from("orders").select("total_minor").eq("status", "paid").eq("currency", "USD").order("id").range(from, to),
    );
    revenue = rows.reduce((s, r) => s + r.total_minor, 0);
  } catch {
    revenue = null;
  }

  const anyFailed = [users, creators, published, pendingModeration, pendingApplications, paidOrders, openTickets, openReports].some((v) => v === null);
  const show = (v: number | null) => (v === null ? "—" : v.toLocaleString("en-US"));

  return (
    <>
      <DashHeader title="Overview" intro="Live counts from the database. Every number links to the queue where you can act on it." />
      <UserCounts result={userStats} />
      {anyFailed && <div className="mb-6"><QueryError what="some of these counts" /></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatLink href="/admin/users" label="Users" value={show(users)} />
        <StatLink href="/admin/creators" label="Creators" value={show(creators)} />
        <StatLink href="/admin/resources?status=published" label="Published resources" value={show(published)} />
        <StatLink href="/admin/moderation" label="Awaiting moderation" value={show(pendingModeration)} />
        <StatLink href="/admin/applications?status=pending" label="Pending creator applications" value={show(pendingApplications)} />
        <StatLink href="/admin/orders?status=paid" label="Paid orders" value={show(paidOrders)} />
        <StatLink
          href="/admin/orders?status=paid"
          label="Revenue (USD)"
          value={revenue === null ? "—" : formatMoney(revenue)}
          hint="Sum of orders currently in paid status. Refunded and partially refunded orders are excluded."
        />
        <StatLink href="/admin/support" label="Open support tickets" value={show(openTickets)} hint="Open or waiting on the customer." />
        <StatLink href="/admin/reports" label="Open reports" value={show(openReports)} hint="Open or under review." />
        <StatLink href="/admin/refunds" label="Pending refund requests" value={show(pendingRefunds)} />
        <StatLink href="/admin/payouts" label="Payouts to process" value={show(requestedPayouts)} hint="Requested or approved, not yet paid." />
      </div>
    </>
  );
}

function StatLink({ href, label, value, hint }: { href: string; label: string; value: string; hint?: string }) {
  return (
    <Link href={href} className="rounded-panel transition-shadow hover:shadow-lift-1">
      <Stat label={label} value={value} hint={hint} />
    </Link>
  );
}

/** Who is using DesignLike: accounts, confirmed emails, sign-ups and people actually taking code. */
function UserCounts({ result }: { result: UserStatsResult }) {
  return (
    <section aria-labelledby="user-counts" className="mb-10">
      <h2 id="user-counts" className="mb-4 text-lg font-semibold tracking-[-0.02em]">
        People using DesignLike
      </h2>
      {result.status === "ok" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Stat label="Registered users" value={result.stats.total.toLocaleString("en-US")} hint="Every account, confirmed or not." />
          <Stat label="Verified emails" value={result.stats.verified.toLocaleString("en-US")} hint="Can copy and download free pieces." />
          <Stat label="New in 7 days" value={result.stats.new7d.toLocaleString("en-US")} />
          <Stat label="New in 30 days" value={result.stats.new30d.toLocaleString("en-US")} />
          <Stat label="Active in 30 days" value={result.stats.active30d.toLocaleString("en-US")} hint="Distinct people who copied code or a prompt, or downloaded a file." />
        </div>
      ) : result.status === "no-service-role" ? (
        <Notice tone="setup" title="User counts need the service-role key">
          <p>
            Add <code className="font-mono text-[0.85em]">SUPABASE_SERVICE_ROLE_KEY</code> to the server environment. The counts read sign-up data that only the server can see.
          </p>
        </Notice>
      ) : (
        <Notice tone="warning" title="User counts couldn't be loaded">
          <p>
            Check that migration <code className="font-mono text-[0.85em]">20261224000013_free_access_and_user_stats.sql</code> has been applied, then reload.
          </p>
        </Notice>
      )}
    </section>
  );
}
