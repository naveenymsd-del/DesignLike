import { IconDownload } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import { catalogBySlug, downloadHref, fail, money, shortId, userDb } from "@/features/dashboard/data";
import { OrderStatusBadge } from "@/features/dashboard/status";
import { licenses } from "@/content/licenses";
import { formatDate } from "@/lib/utils";
import type { DbLicenseType, OrderStatus } from "@/types/database";

export const metadata: Metadata = { title: "Purchases" };

interface OrderWithItems {
  id: string;
  status: OrderStatus;
  total_minor: number;
  discount_minor: number;
  currency: string;
  created_at: string;
  paid_at: string | null;
  order_items: {
    id: string;
    resource_id: string;
    title_snapshot: string | null;
    unit_price_minor: number;
    currency: string;
    resources: { slug: string; title: string; license_type: DbLicenseType } | null;
  }[];
}

export default async function PurchasesPage() {
  const user = await requireUser("/dashboard/purchases");
  const db = await userDb();

  const [orders, purchases, catalog] = await Promise.all([
    db
      .from("orders")
      .select(
        "id, status, total_minor, discount_minor, currency, created_at, paid_at, order_items(id, resource_id, title_snapshot, unit_price_minor, currency, resources(slug, title, license_type))",
      )
      .eq("user_id", user.id)
      .neq("status", "created")
      .order("created_at", { ascending: false })
      .limit(100)
      .returns<OrderWithItems[]>(),
    db.from("purchases").select("resource_id").eq("user_id", user.id).eq("status", "active").returns<{ resource_id: string }[]>(),
    catalogBySlug(),
  ]);
  if (orders.error) fail("your orders", orders.error);
  if (purchases.error) fail("your purchases", purchases.error);

  const owned = new Set((purchases.data ?? []).map((p) => p.resource_id));
  const list = orders.data ?? [];

  return (
    <div>
      <DashHeader
        title="Purchases"
        intro="Your orders and the files that come with them. Downloads are checked against your licence each time, so these links always work while your purchase is active."
      />
      {list.length === 0 ? (
        <EmptyState
          title="No purchases yet"
          body="When you buy a premium resource, the order and its files appear here."
          action={
            <LinkButton href="/premium" variant="outline" size="sm">
              Browse premium resources
            </LinkButton>
          }
        />
      ) : (
        <ol className="flex flex-col gap-5">
          {list.map((order) => (
            <li key={order.id} className="rounded-panel border border-rule bg-sheet">
              <div className="flex flex-col gap-2 border-b border-rule-soft p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold">Order {shortId(order.id)}</h2>
                  <p className="text-sm text-graphite">
                    Placed {formatDate(order.created_at)}
                    {order.paid_at ? `, paid ${formatDate(order.paid_at)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium tabular-nums">{money(order.total_minor, order.currency)}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
              <ul className="divide-y divide-rule-soft">
                {order.order_items.map((item) => {
                  const slug = item.resources?.slug;
                  const resource = slug ? catalog.get(slug) : undefined;
                  const title = resource?.title ?? item.resources?.title ?? item.title_snapshot ?? "Resource";
                  const licenseType = item.resources?.license_type ?? resource?.license;
                  const entitled = owned.has(item.resource_id) || resource?.tier === "free";
                  return (
                    <li key={item.id} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <h3 className="font-medium">
                          {resource ? (
                            <Link href={`/resources/${resource.slug}`} className="underline-offset-4 hover:underline">
                              {title}
                            </Link>
                          ) : (
                            title
                          )}
                        </h3>
                        <p className="mt-0.5 text-sm text-graphite">
                          {money(item.unit_price_minor, item.currency)}
                          {licenseType ? `, ${licenses[licenseType].name}` : ""}
                        </p>
                        {licenseType && <p className="mt-1 max-w-prose text-sm text-ink-2">{licenses[licenseType].short}</p>}
                      </div>
                      <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
                        {!entitled ? (
                          <p className="text-sm text-graphite">
                            {order.status === "refunded" ? "Refunded: downloads are no longer available." : "Downloads unlock once payment completes."}
                          </p>
                        ) : !resource ? (
                          <p className="max-w-xs text-sm text-graphite">
                            This resource is no longer published, so its files can&apos;t be downloaded.{" "}
                            <Link href="/dashboard/support" className="text-cobalt underline-offset-4 hover:underline">
                              Ask support
                            </Link>
                          </p>
                        ) : resource.files.length === 0 ? (
                          <LinkButton href={`/resources/${resource.slug}`} variant="outline" size="sm">
                            Open resource
                          </LinkButton>
                        ) : (
                          <div className="flex flex-wrap gap-2 lg:justify-end">
                            {resource.files.map((file) => (
                              <a
                                key={file.name}
                                href={downloadHref(resource.slug, file.name)}
                                className={buttonClass("outline", "sm")}
                                aria-label={`Download ${file.name} from ${title}`}
                              >
                                <IconDownload aria-hidden className="size-4" />
                                {file.name}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-6 text-sm text-graphite">
        Payment history and refund requests are in{" "}
        <Link href="/dashboard/billing" className="text-cobalt underline-offset-4 hover:underline">
          Billing
        </Link>
        .
      </p>
    </div>
  );
}
