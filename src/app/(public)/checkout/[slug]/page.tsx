import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getResource } from "@/features/catalog/queries";
import { getAccess } from "@/features/entitlements/check";
import { quote } from "@/features/checkout/service";
import { PayPalCheckout } from "@/features/checkout/paypal-buttons";
import { ResourcePreview } from "@/components/resource/resource-preview";
import { Notice, SetupRequired } from "@/components/ui/notice";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { isSupabaseConfigured } from "@/lib/env";
import { isPayPalConfigured, isServiceRoleConfigured, serverEnv } from "@/lib/env.server";
import { PaymentError } from "@/lib/payments/provider";
import { formatPrice } from "@/lib/utils";
import { licenses } from "@/content/licenses";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default function CheckoutPage(props: PageProps<"/checkout/[slug]">) {
  return (
    <div className="container-dl py-12">
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Checkout {...props} />
      </Suspense>
    </div>
  );
}

async function Checkout({ params, searchParams }: PageProps<"/checkout/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const couponParam = typeof sp.coupon === "string" ? sp.coupon.slice(0, 40) : undefined;
  const resource = await getResource(slug);
  if (!resource) notFound();

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return <SetupRequired feature="Checkout" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"]} />;
  }
  await requireUser(`/checkout/${slug}`);
  if (resource.tier === "free") {
    return (
      <Notice tone="info" title={`${resource.title} is free`}>
        <Link href={`/resources/${slug}`} className="underline">
          Download it from its page.
        </Link>
      </Notice>
    );
  }
  const access = await getAccess(resource);
  if (access.entitled) {
    return (
      <Notice tone="success" title={access.reason === "subscription" ? "Included with your Pro subscription" : "You already own this"}>
        <Link href={`/resources/${slug}`} className="underline">
          Go to the resource to download it.
        </Link>
      </Notice>
    );
  }

  let q: Awaited<ReturnType<typeof quote>>;
  try {
    q = await quote(slug, couponParam);
  } catch (e) {
    return <Notice tone="danger" title="Checkout unavailable">{e instanceof PaymentError ? e.message : "Try again later."}</Notice>;
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
      <div className="flex flex-col gap-6">
        <h1 className="text-[length:var(--text-h2)] font-bold">Checkout</h1>
        <div className="flex gap-5 rounded-panel border border-rule bg-sheet p-5">
          <div className="w-40 shrink-0 overflow-hidden rounded-slide border border-rule">
            <ResourcePreview resource={resource} className="aspect-[4/3]" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-display text-xl font-semibold">{resource.title}</p>
            <p className="text-sm text-ink-2">{resource.summary}</p>
            <p className="mt-2 text-sm text-graphite">{licenses[resource.license].name}: {licenses[resource.license].short}</p>
          </div>
        </div>
        <form className="flex max-w-md items-end gap-2" action={`/checkout/${slug}`}>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="coupon" className="text-sm font-medium">
              Discount code
            </label>
            <Input id="coupon" name="coupon" defaultValue={couponParam} autoComplete="off" />
          </div>
          <button type="submit" className={buttonClass("outline")}>
            Apply
          </button>
        </form>
        {q.couponRejected && <p role="alert" className="text-sm text-danger">That code isn&apos;t valid or has expired.</p>}
        {q.coupon && <p className="text-sm text-success">Code {q.coupon.code} applied.</p>}
      </div>

      <aside className="flex flex-col gap-5 rounded-panel border border-rule bg-sheet p-6 shadow-lift-1 lg:sticky lg:top-20 lg:self-start">
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-sm">
          <dt className="text-graphite">Subtotal</dt>
          <dd>{formatPrice({ amountMinor: q.subtotal, currency: "USD" })}</dd>
          {q.discount > 0 && (
            <>
              <dt className="text-graphite">Discount</dt>
              <dd>−{formatPrice({ amountMinor: q.discount, currency: "USD" })}</dd>
            </>
          )}
          <dt className="border-t border-rule-soft pt-2 font-semibold">Total (USD)</dt>
          <dd className="border-t border-rule-soft pt-2 font-display text-xl font-bold">{formatPrice({ amountMinor: q.total, currency: "USD" })}</dd>
        </dl>
        <p className="text-xs leading-relaxed text-graphite">
          Charged in US dollars by PayPal. Your bank may add currency conversion or international fees. Any taxes PayPal applies for your region are shown before you confirm. Domestic payments in INR aren&apos;t available yet.
        </p>
        {isPayPalConfigured() ? (
          <PayPalCheckout clientId={serverEnv.paypalClientId} slug={slug} coupon={q.coupon?.code} />
        ) : (
          <SetupRequired feature="PayPal checkout" vars={["PAYPAL_CLIENT_ID", "PAYPAL_CLIENT_SECRET", "PAYPAL_API_BASE_URL"]} />
        )}
        <p className="text-xs text-graphite">
          By paying you agree to the <Link href="/legal/terms" className="underline">terms</Link> and the{" "}
          <Link href="/legal/refunds" className="underline">refund policy</Link>.
        </p>
      </aside>
    </div>
  );
}
