import { IconCheckCircle, IconClock } from "@/components/icons";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Notice } from "@/components/ui/notice";
import { buttonClass } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order status", robots: { index: false, follow: false } };

export default function SuccessPage(props: PageProps<"/checkout/success">) {
  return (
    <div className="container-dl max-w-2xl py-16">
      <Suspense fallback={<div className="skeleton h-64" />}>
        <OrderStatus {...props} />
      </Suspense>
    </div>
  );
}

/** Reads the order from the database (RLS: own orders only). The redirect itself proves nothing. */
async function OrderStatus({ searchParams }: PageProps<"/checkout/success">) {
  const sp = await searchParams;
  const id = typeof sp.order === "string" && /^[0-9a-f-]{36}$/.test(sp.order) ? sp.order : null;
  await requireUser("/dashboard/purchases");
  const supabase = await createSupabaseServerClient();
  if (!id || !supabase) return <Notice tone="warning" title="Order not found">Check Purchases in your dashboard.</Notice>;

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, total_minor, currency, order_items(resources(slug, title))")
    .eq("id", id)
    .maybeSingle<{ id: string; status: string; total_minor: number; currency: string; order_items: { resources: { slug: string; title: string } | null }[] }>();
  if (!order) return <Notice tone="warning" title="Order not found">Check Purchases in your dashboard.</Notice>;

  const item = order.order_items[0]?.resources;
  if (order.status === "paid") {
    return (
      <div className="flex flex-col items-start gap-5">
        <IconCheckCircle aria-hidden className="size-10 text-success" />
        <h1 className="text-[length:var(--text-h2)] font-bold">Payment confirmed</h1>
        <p className="text-lg text-ink-2">
          {item?.title ?? "Your resource"} is yours. We charged {formatPrice({ amountMinor: order.total_minor, currency: "USD" })} through PayPal.
        </p>
        <div className="flex flex-wrap gap-3">
          {item && (
            <Link href={`/resources/${item.slug}`} className={buttonClass("primary")}>
              Download now
            </Link>
          )}
          <Link href="/dashboard/purchases" className={buttonClass("outline")}>
            View purchases
          </Link>
        </div>
        <p className="text-sm text-graphite">Order reference: {order.id}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-5">
      <IconClock aria-hidden className="size-10 text-warning" />
      <h1 className="text-[length:var(--text-h2)] font-bold">Waiting for PayPal</h1>
      <p className="text-lg text-ink-2">
        PayPal hasn&apos;t confirmed this payment yet (status: {order.status}). Access unlocks automatically when it does; this can take a few minutes for some payment methods.
      </p>
      <Link href="/dashboard/purchases" className={buttonClass("outline")}>
        Go to purchases
      </Link>
    </div>
  );
}
