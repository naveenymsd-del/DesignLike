import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { licenses } from "@/content/licenses";
import { getCatalog } from "@/features/catalog/queries";
import { buttonClass } from "@/components/ui/button";
import { TierChip } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { RESOURCE_TYPE_LABELS, type ResourceType } from "@/types/catalog";

export const metadata: Metadata = { title: "Pricing", description: "Most of DesignLike is free. Premium resources are one-time purchases in USD through PayPal.", alternates: { canonical: "/pricing" } };

export default async function PricingPage() {
  const { resources } = await getCatalog();
  const premium = resources.filter((r) => r.tier === "premium" && r.price);
  const byType = new Map<ResourceType, number[]>();
  for (const r of premium) byType.set(r.type, [...(byType.get(r.type) ?? []), r.price!.amountMinor]);
  const free = resources.filter((r) => r.tier === "free").length;
  return (
    <>
      <PageHeader title="Pay per piece. Nothing recurring." intro={`${free} of ${resources.length} resources are free. Premium pieces are one-time purchases, charged in US dollars through PayPal.`} />
      <section className="grid gap-3 px-[var(--gutter)] pb-6 pt-6 lg:grid-cols-3">
        <div className="flex flex-col rounded-[20px] border border-rule bg-mat p-8 md:p-10">
          <TierChip premium={false} className="self-start" />
          <h2 className="mt-6 text-[1.5rem] font-semibold tracking-[-0.035em]">Free</h2>
          <p className="tabular mt-1 text-[4rem] font-semibold leading-none tracking-[-0.06em]">$0</p>
          <ul className="mt-8 flex flex-col gap-3 border-t border-rule pt-6 text-[0.9375rem] text-ink-2">
            {licenses["dl-free"].points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-ink" />{p}</li>)}
          </ul>
          <Link href="/free" className={buttonClass("outline", "lg", "mt-auto self-start")}>browse free resources</Link>
        </div>
        <div className="relative flex flex-col overflow-hidden rounded-[20px] bg-ink p-8 text-white md:p-10 lg:col-span-2">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(circle,rgb(241_221_176/0.22),transparent_65%)]" />
          <TierChip premium className="relative self-start shadow-[inset_0_0_0_1px_rgb(241_221_176/0.3)]" />
          <h2 className="relative mt-6 text-[1.5rem] font-semibold tracking-[-0.035em]">Premium, one-time</h2>
          <p className="relative mt-1 text-white/65">Current price ranges, straight from the catalogue.</p>
          <table className="relative mt-6 w-full text-left text-[0.9375rem]">
            <caption className="sr-only">Premium price ranges by resource type</caption>
            <thead>
              <tr className="border-b border-white/15 text-white/55">
                <th scope="col" className="py-2 font-medium">Type</th>
                <th scope="col" className="py-2 font-medium">Items</th>
                <th scope="col" className="py-2 text-right font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {[...byType.entries()].map(([t, prices]) => (
                <tr key={t} className="border-b border-white/10">
                  <th scope="row" className="py-2.5 font-medium">{RESOURCE_TYPE_LABELS[t]}</th>
                  <td className="py-2.5">{prices.length}</td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatPrice({ amountMinor: Math.min(...prices), currency: "USD" })}
                    {Math.min(...prices) !== Math.max(...prices) && ` to ${formatPrice({ amountMinor: Math.max(...prices), currency: "USD" })}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="relative mt-8 flex flex-col gap-3 text-[0.9375rem] text-white/80">
            {licenses["dl-standard"].points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-[#c9a86a]" />{p}</li>)}
          </ul>
          <Link href="/premium" className="relative mt-8 inline-flex h-[3.25rem] items-center self-start rounded-full bg-white px-7 font-medium text-ink transition-colors hover:bg-[#f1ece2]">browse premium</Link>
        </div>
      </section>
      <section className="grid gap-3 px-[var(--gutter)] pb-28 pt-3 md:grid-cols-3">
        {[
          ["How payment works", "Checkout runs on PayPal in USD. Your bank may add conversion or international fees. Access unlocks once PayPal confirms the payment."],
          ["Paying from India", "Indian PayPal accounts can pay international merchants, but domestic INR checkout isn't offered yet. We'll add an India-friendly option when it's properly tested."],
          ["Memberships", "No subscriptions today. If we introduce one, it will come with clear renewal, cancellation and refund terms first."],
        ].map(([t, b]) => (
          <div key={t} className="rounded-[20px] bg-mat-deep p-7">
            <h2 className="text-[1.125rem] font-semibold tracking-[-0.025em]">{t}</h2>
            <p className="mt-2 text-[0.9375rem] leading-[1.55] text-ink-2">{b}</p>
          </div>
        ))}
      </section>
    </>
  );
}
