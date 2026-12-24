import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { headers } from "next/headers";
import { PageHeader } from "@/components/layout/page-header";
import { licenses } from "@/content/licenses";
import { getCatalog } from "@/features/catalog/queries";
import { buttonClass } from "@/components/ui/button";
import { TierChip } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { RESOURCE_TYPE_LABELS, type ResourceType } from "@/types/catalog";
import { isPayPalSubscriptionConfigured, isRazorpaySubscriptionConfigured } from "@/lib/env.server";
import { ProPlanCard } from "@/features/subscriptions/pro-plan-card";
import { defaultBillingProvider, PRO_NAME } from "@/config/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Most of DesignLike is free. Unlock every premium piece with DesignLike Pro, monthly or yearly: USD through PayPal, or INR with UPI and cards through Razorpay. Or buy single pieces once.",
  alternates: { canonical: "/pricing" },
};

function plural(n: number, label: string): string {
  const lower = label.toLowerCase();
  if (n === 1) return `1 ${lower}`;
  return `${n} ${lower.endsWith("y") && !lower.endsWith("ey") ? `${lower.slice(0, -1)}ies` : lower.endsWith("s") ? lower : `${lower}s`}`;
}

/**
 * Reads the visitor's country (Vercel's x-vercel-ip-country) to pick the
 * starting currency. Request data, so it renders inside <Suspense>.
 */
async function ProPlanSection({ includes }: { includes: string[] }) {
  const country = (await headers()).get("x-vercel-ip-country");
  const available = { paypal: isPayPalSubscriptionConfigured(), razorpay: isRazorpaySubscriptionConfigured() };
  return <ProPlanCard available={available} defaultProvider={defaultBillingProvider(country, available)} includes={includes} />;
}

export default async function PricingPage() {
  const { resources } = await getCatalog();
  const premium = resources.filter((r) => r.tier === "premium");
  const priced = premium.filter((r) => r.price);
  const byType = new Map<ResourceType, number[]>();
  for (const r of priced) byType.set(r.type, [...(byType.get(r.type) ?? []), r.price!.amountMinor]);
  const typeCounts = new Map<ResourceType, number>();
  for (const r of premium) typeCounts.set(r.type, (typeCounts.get(r.type) ?? 0) + 1);
  const topTypes = [...typeCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const free = resources.filter((r) => r.tier === "free").length;
  const fullPrice = priced.reduce((s, r) => s + r.price!.amountMinor, 0);

  // Everything here is counted from the live catalogue; nothing is a marketing number.
  const includes = [
    `All ${premium.length} premium resources, unlocked while you're subscribed`,
    ...(topTypes.length ? [`Including ${topTypes.map(([t, n]) => plural(n, RESOURCE_TYPE_LABELS[t])).join(", ")}`] : []),
    "Full source code, downloads and complete prompts for every premium piece",
    "Premium pieces added while you're subscribed are included",
    ...(fullPrice > 0 ? [`Bought one by one, today's premium catalogue costs ${formatPrice({ amountMinor: fullPrice, currency: "USD" })}`] : []),
    "Cancel any time; access runs to the end of your paid period",
  ];

  return (
    <>
      <PageHeader
        title="Every premium piece, or just the one you need."
        intro={`${free} of ${resources.length} resources are free. ${PRO_NAME} unlocks all ${premium.length} premium pieces for one monthly or yearly price, or buy a single piece once. Pro is charged in US dollars through PayPal${isRazorpaySubscriptionConfigured() ? ", or in Indian rupees with UPI and cards through Razorpay" : ""}; single pieces in US dollars through PayPal.`}
      />
      <section className="grid gap-3 px-[var(--gutter)] pb-3 pt-6 lg:grid-cols-3">
        <div className="flex flex-col rounded-[20px] border border-rule bg-mat p-8 md:p-10">
          <TierChip premium={false} className="self-start" />
          <h2 className="mt-6 text-[1.5rem] font-semibold tracking-[-0.035em]">Free</h2>
          <p className="tabular mt-1 text-[4rem] font-semibold leading-none tracking-[-0.06em]">$0</p>
          <p className="mt-3 text-[0.9375rem] text-ink-2">{free} resources, free to use in commercial work.</p>
          <ul className="mt-6 flex flex-col gap-3 border-t border-rule pt-6 text-[0.9375rem] text-ink-2">
            {licenses["dl-free"].points.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-ink" />
                {p}
              </li>
            ))}
          </ul>
          <Link href="/free" className={buttonClass("outline", "lg", "mt-8 self-start")}>
            browse free resources
          </Link>
        </div>
        <Suspense fallback={<div aria-hidden className="skeleton min-h-[38rem] rounded-[20px] lg:col-span-2" />}>
          <ProPlanSection includes={includes} />
        </Suspense>
      </section>

      <section className="px-[var(--gutter)] pb-6 pt-0">
        <div className="grid gap-8 rounded-[20px] border border-rule bg-mat p-8 md:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="flex flex-col">
            <h2 className="text-[1.5rem] font-semibold tracking-[-0.035em]">One piece, once</h2>
            <p className="mt-2 max-w-prose text-[0.9375rem] leading-[1.55] text-ink-2">
              Need a single template or component? Buy it once and keep it. No subscription, nothing recurring. Current prices, straight from the catalogue.
            </p>
            <ul className="mt-6 flex flex-col gap-3 text-[0.9375rem] text-ink-2">
              {licenses["dl-standard"].points.map((p) => (
                <li key={p} className="flex gap-3">
                  <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-[#c9a86a]" />
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/premium" className={buttonClass("primary", "lg", "mt-8 self-start")}>
              browse premium
            </Link>
          </div>
          <table className="w-full self-start text-left text-[0.9375rem]">
            <caption className="sr-only">Single-purchase price ranges by resource type</caption>
            <thead>
              <tr className="border-b border-rule text-graphite">
                <th scope="col" className="py-2 font-medium">Type</th>
                <th scope="col" className="py-2 font-medium">Items</th>
                <th scope="col" className="py-2 text-right font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {[...byType.entries()].map(([t, prices]) => (
                <tr key={t} className="border-b border-rule-soft">
                  <th scope="row" className="py-2.5 font-medium">{RESOURCE_TYPE_LABELS[t]}</th>
                  <td className="py-2.5 tabular-nums">{prices.length}</td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatPrice({ amountMinor: Math.min(...prices), currency: "USD" })}
                    {Math.min(...prices) !== Math.max(...prices) && ` to ${formatPrice({ amountMinor: Math.max(...prices), currency: "USD" })}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-3 px-[var(--gutter)] pb-6 pt-3 md:grid-cols-3">
        {[
          [
            "How payment works",
            `Pro: pay in US dollars with PayPal${isRazorpaySubscriptionConfigured() ? ", or in Indian rupees with UPI AutoPay, cards or netbanking through Razorpay. Each currency has its own price; nothing is converted" : ""}. Single pieces are charged in USD through PayPal, and your bank may add conversion fees. Access unlocks once the payment provider confirms the payment to us, never from the browser alone.`,
          ],
          [
            "Renewal and cancelling",
            "Pro renews automatically at the end of each month or year. Cancel from Billing in your account (or in PayPal, or your UPI app's AutoPay settings) and you won't be charged again; you keep access until the paid period ends.",
          ],
          [
            "Paying from India",
            isRazorpaySubscriptionConfigured()
              ? "Choose INR on the Pro card to subscribe with UPI AutoPay (PhonePe, Google Pay, Paytm or any UPI app), a card or netbanking, through Razorpay. Single pieces are USD-only for now."
              : "INR subscriptions with UPI and cards through Razorpay aren't open yet. Indian PayPal accounts can already pay in USD.",
          ],
        ].map(([t, b]) => (
          <div key={t} className="rounded-[20px] bg-mat-deep p-7">
            <h2 className="text-[1.125rem] font-semibold tracking-[-0.025em]">{t}</h2>
            <p className="mt-2 text-[0.9375rem] leading-[1.55] text-ink-2">{b}</p>
          </div>
        ))}
      </section>
      <p className="px-[var(--gutter)] pb-28 text-sm text-graphite">
        Full terms: <Link href="/legal/terms" className="text-cobalt underline-offset-4 hover:underline">terms of service</Link>,{" "}
        <Link href="/legal/refunds" className="text-cobalt underline-offset-4 hover:underline">refund policy</Link> and{" "}
        <Link href="/legal/license" className="text-cobalt underline-offset-4 hover:underline">licence policy</Link>.
      </p>
    </>
  );
}
