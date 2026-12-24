"use client";

import { useActionState, useState } from "react";
import { TierChip } from "@/components/ui/badge";
import { plans, PRO_NAME, yearlySaving, type PlanId } from "@/config/plans";
import { formatPrice } from "@/lib/utils";
import { startSubscriptionAction, type SubscriptionActionState } from "./actions";

const initial: SubscriptionActionState = { ok: false };

/**
 * Pro plan on the pricing page: monthly / yearly toggle, what's included and
 * the subscribe button. `available` comes from the server (PayPal credentials,
 * webhook and both plan ids configured). When it's false there is no button.
 */
export function ProPlanCard({ available, includes }: { available: boolean; includes: string[] }) {
  const [period, setPeriod] = useState<PlanId>("yearly");
  const [state, formAction, pending] = useActionState(startSubscriptionAction, initial);
  const plan = plans[period];
  const saving = yearlySaving();
  const perMonthOnYearly = Math.round(plans.yearly.priceMinor / 12);

  return (
    <div className="relative flex flex-col overflow-hidden rounded-[20px] bg-ink p-8 text-white md:p-10 lg:col-span-2">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(circle,rgb(241_221_176/0.22),transparent_65%)]" />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <TierChip premium className="shadow-[inset_0_0_0_1px_rgb(241_221_176/0.3)]" />
        <div role="group" aria-label="Billing period" className="inline-flex rounded-full bg-white/10 p-1 text-sm">
          {(["monthly", "yearly"] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={period === id}
              onClick={() => setPeriod(id)}
              className={
                period === id
                  ? "rounded-full bg-white px-4 py-1.5 font-medium text-ink"
                  : "rounded-full px-4 py-1.5 text-white/75 transition-colors hover:text-white"
              }
            >
              {id === "monthly" ? "Monthly" : "Yearly"}
              {id === "yearly" && saving.percent > 0 && <span className={period === id ? "ml-1.5 text-graphite" : "ml-1.5 text-[#f1ddb0]"}>save {saving.percent}%</span>}
            </button>
          ))}
        </div>
      </div>

      <h2 className="relative mt-6 text-[1.5rem] font-semibold tracking-[-0.035em]">{PRO_NAME}</h2>
      <p className="relative mt-1 text-white/65">Every premium piece in the library, unlocked while you&apos;re subscribed.</p>

      <div aria-live="polite" className="relative mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="tabular text-[4rem] font-semibold leading-none tracking-[-0.06em]">{formatPrice({ amountMinor: plan.priceMinor, currency: plan.currency })}</p>
        <p className="text-white/65">{period === "monthly" ? "per month" : "per year"}, USD</p>
        {period === "yearly" && saving.savedMinor > 0 && (
          <p className="w-full text-[0.9375rem] text-[#f1ddb0]">
            {formatPrice({ amountMinor: perMonthOnYearly, currency: "USD" })} a month, billed yearly. You save {formatPrice({ amountMinor: saving.savedMinor, currency: "USD" })} against
            monthly billing.
          </p>
        )}
      </div>

      <ul className="relative mt-8 grid gap-3 text-[0.9375rem] text-white/80 sm:grid-cols-2">
        {includes.map((p) => (
          <li key={p} className="flex gap-3">
            <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-[#c9a86a]" />
            {p}
          </li>
        ))}
      </ul>

      <div className="relative mt-8 flex flex-col gap-3">
        {available ? (
          <form action={formAction} className="flex flex-col gap-3">
            <input type="hidden" name="plan" value={period} />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-[3.25rem] items-center self-start rounded-full bg-white px-7 font-medium text-ink transition-colors hover:bg-[#f1ece2] disabled:opacity-60"
            >
              {pending ? "Opening PayPal…" : period === "monthly" ? "subscribe monthly with PayPal" : "subscribe yearly with PayPal"}
            </button>
            <p className="max-w-prose text-xs leading-relaxed text-white/55">
              Renews automatically every {period === "monthly" ? "month" : "year"} at this price until you cancel. Cancel any time from Billing; you keep access until the end of the period you&apos;ve paid for.
            </p>
          </form>
        ) : (
          <p className="max-w-prose rounded-control border border-dashed border-white/25 p-4 text-[0.9375rem] text-white/75">
            Subscriptions aren&apos;t open yet. You can still buy any premium piece on its own today.
          </p>
        )}
        <div aria-live="polite">{state.message && <p className={state.ok ? "text-sm text-[#f1ddb0]" : "text-sm text-[#ffb4a8]"}>{state.message}</p>}</div>
      </div>
    </div>
  );
}
