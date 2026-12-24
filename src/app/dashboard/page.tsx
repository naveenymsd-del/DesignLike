import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader, Stat } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import { ResourceGrid } from "@/components/resource/resource-card";
import { catalogBySlug, fail, money, shortId, userDb } from "@/features/dashboard/data";
import { OrderStatusBadge } from "@/features/dashboard/status";
import { formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

export const metadata: Metadata = { title: "Overview" };

interface RecentOrder {
  id: string;
  status: OrderStatus;
  total_minor: number;
  currency: string;
  created_at: string;
  order_items: { id: string; title_snapshot: string | null; resources: { slug: string; title: string } | null }[];
}

export default async function DashboardOverview({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const sp = await searchParams;
  const db = await userDb();

  const [purchases, saved, collections, unread, orders, viewed, catalog] = await Promise.all([
    db.from("purchases").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "active"),
    db.from("saved_resources").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    db.from("collections").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    db.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).is("read_at", null),
    db
      .from("orders")
      .select("id, status, total_minor, currency, created_at, order_items(id, title_snapshot, resources(slug, title))")
      .eq("user_id", user.id)
      .neq("status", "created")
      .order("created_at", { ascending: false })
      .limit(3)
      .returns<RecentOrder[]>(),
    db
      .from("recently_viewed")
      .select("viewed_at, resources(slug)")
      .eq("user_id", user.id)
      .order("viewed_at", { ascending: false })
      .limit(6)
      .returns<{ viewed_at: string; resources: { slug: string } | null }[]>(),
    catalogBySlug(),
  ]);
  for (const [what, r] of [
    ["your purchases", purchases],
    ["your saved resources", saved],
    ["your collections", collections],
    ["your notifications", unread],
    ["your orders", orders],
    ["your recently viewed resources", viewed],
  ] as const) {
    if (r.error) fail(what, r.error);
  }

  const recent = (viewed.data ?? [])
    .map((v) => (v.resources ? catalog.get(v.resources.slug) : undefined))
    .filter((r) => r !== undefined)
    .slice(0, 3);
  const name = user.displayName ?? user.username ?? user.email.split("@")[0] ?? "there";
  const denied = sp.denied === "1";
  const welcome = sp.welcome === "1";
  const passwordUpdated = sp.password === "updated";

  return (
    <div className="flex flex-col gap-10">
      <DashHeader
        title={`Hi, ${name}`}
        intro="Everything you've bought, saved and organised on DesignLike."
        actions={
          <LinkButton href="/explore" variant="ink">
            Explore resources
          </LinkButton>
        }
      />

      {(denied || welcome || passwordUpdated || !user.displayName) && (
        <div className="flex flex-col gap-3">
          {denied && (
            <Notice tone="warning" title="The admin area needs an admin account">
              You&apos;re signed in as a {user.role}. If you think you should have admin access, ask an existing administrator.
            </Notice>
          )}
          {welcome && <Notice tone="success" title="You're all set. Welcome to DesignLike." />}
          {passwordUpdated && <Notice tone="success" title="Password updated. Use it next time you sign in." />}
          {!user.displayName && !welcome && (
            <Notice tone="info" title="Finish setting up your profile">
              Add a name and username so reviews and public collections show who made them.{" "}
              <Link href="/onboarding" className="font-medium text-cobalt underline-offset-4 hover:underline">
                Set up profile
              </Link>
            </Notice>
          )}
        </div>
      )}

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          At a glance
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatLink href="/dashboard/purchases" label="Purchases" value={purchases.count ?? 0} hint="Resources you own" />
          <StatLink href="/dashboard/saved" label="Saved" value={saved.count ?? 0} hint="Bookmarked for later" />
          <StatLink href="/dashboard/collections" label="Collections" value={collections.count ?? 0} hint="Your shelves" />
          <StatLink href="/dashboard/notifications" label="Unread notifications" value={unread.count ?? 0} hint="Updates on orders and support" />
        </div>
      </section>

      <section aria-labelledby="orders-heading" className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <h2 id="orders-heading" className="font-display text-xl font-semibold">
            Recent purchases
          </h2>
          {(orders.data?.length ?? 0) > 0 && (
            <Link href="/dashboard/purchases" className="text-sm font-medium text-cobalt underline-offset-4 hover:underline">
              All purchases
            </Link>
          )}
        </div>
        {orders.data && orders.data.length > 0 ? (
          <ul className="divide-y divide-rule-soft rounded-panel border border-rule bg-sheet">
            {orders.data.map((o) => (
              <li key={o.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {o.order_items.map((i) => i.resources?.title ?? i.title_snapshot ?? "Resource").join(", ") || "Order"}
                  </p>
                  <p className="text-sm text-graphite">
                    Order {shortId(o.id)}, {formatDate(o.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-medium tabular-nums">{money(o.total_minor, o.currency)}</span>
                  <OrderStatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No purchases yet"
            body="Free resources download straight from their page. Premium ones you buy show up here with their files."
            action={
              <LinkButton href="/premium" variant="outline" size="sm">
                Browse premium resources
              </LinkButton>
            }
          />
        )}
      </section>

      <section aria-labelledby="viewed-heading" className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <h2 id="viewed-heading" className="font-display text-xl font-semibold">
            Recently viewed
          </h2>
          {recent.length > 0 && (
            <Link href="/dashboard/recently-viewed" className="text-sm font-medium text-cobalt underline-offset-4 hover:underline">
              See history
            </Link>
          )}
        </div>
        {recent.length > 0 ? (
          <ResourceGrid resources={recent} />
        ) : (
          <EmptyState
            title="Nothing viewed yet"
            body="Resources you open while signed in appear here, so you can get back to them quickly."
            action={
              <LinkButton href="/explore" variant="outline" size="sm">
                Explore resources
              </LinkButton>
            }
          />
        )}
      </section>
    </div>
  );
}

function StatLink({ href, label, value, hint }: { href: string; label: string; value: number; hint: string }) {
  return (
    <Link href={href} className="block rounded-panel transition-shadow hover:shadow-lift-1">
      <Stat label={label} value={value} hint={hint} />
    </Link>
  );
}
