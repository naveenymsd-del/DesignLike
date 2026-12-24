"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TierChip } from "@/components/ui/badge";
import { formatPlanPrice, planPrice, PRO_NAME, yearlySaving, plans, type BillingProvider, type PlanId } from "@/config/plans";
import { startRazorpaySubscriptionAction, startSubscriptionAction, type SubscriptionActionState } from "./actions";

const initial: SubscriptionActionState = { ok: false };

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

/* ------------------------------------------------- Razorpay Checkout.js types */

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}
interface RazorpayFailure {
  error?: { description?: string };
}
interface RazorpayOptions {
  key: string;
  subscription_id: string;
  name: string;
  description: string;
  prefill?: { email?: string; name?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
}
interface RazorpayInstance {
  open(): void;
  on(event: "payment.failed", cb: (response: RazorpayFailure) => void): void;
}
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

/** Loads Checkout.js once, from Razorpay's own origin (allowed by the CSP in next.config.ts). */
function loadRazorpayCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = CHECKOUT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
    script.addEventListener("error", () => resolve(false), { once: true });
  });
}

const providerChoice: Record<BillingProvider, { short: string; long: string }> = {
  paypal: { short: "USD, PayPal", long: "Pay in US dollars with PayPal (PayPal balance or card)." },
  razorpay: { short: "INR, UPI and cards", long: "Pay in Indian rupees through Razorpay: UPI AutoPay (PhonePe, Google Pay, Paytm or any UPI app), cards or netbanking." },
};

/**
 * Pro plan on the pricing page: currency/provider choice, monthly / yearly
 * toggle, what's included and the subscribe button. `available` comes from the
 * server (credentials, webhook and plan ids configured per provider). An
 * unavailable provider shows an honest "not open yet" note, never a button.
 * `defaultProvider` comes from the visitor's country; the choice is always
 * visible and labelled with its currency, and the visitor can switch.
 */
export function ProPlanCard({
  available,
  defaultProvider,
  includes,
}: {
  available: Record<BillingProvider, boolean>;
  defaultProvider: BillingProvider | null;
  includes: string[];
}) {
  const router = useRouter();
  const [period, setPeriod] = useState<PlanId>("yearly");
  const [provider, setProvider] = useState<BillingProvider>(defaultProvider ?? "paypal");
  const [state, formAction, pending] = useActionState(startSubscriptionAction, initial);
  const [upi, setUpi] = useState<{ busy: "" | "starting" | "paying" | "verifying"; message: string; ok: boolean }>({ busy: "", message: "", ok: false });

  const price = planPrice(period, provider);
  const yearly = planPrice("yearly", provider);
  const saving = yearlySaving(plans, provider);
  const perMonthOnYearly = Math.round(yearly.amountMinor / 12);
  const currencyName = provider === "razorpay" ? "INR" : "USD";
  const anyAvailable = available.paypal || available.razorpay;

  // Fetch Checkout.js ahead of the click once INR is chosen, so the modal opens straight away.
  useEffect(() => {
    if (provider === "razorpay" && available.razorpay) void loadRazorpayCheckout();
  }, [provider, available.razorpay]);

  async function payWithRazorpay() {
    setUpi({ busy: "starting", message: "", ok: false });
    const started = await startRazorpaySubscriptionAction(period);
    if (!started.ok) {
      if (started.signIn) {
        router.push("/sign-in?next=/pricing");
        return;
      }
      setUpi({ busy: "", message: started.message, ok: false });
      return;
    }
    if (!(await loadRazorpayCheckout()) || !window.Razorpay) {
      setUpi({ busy: "", message: "Razorpay checkout didn't load. Check your connection, allow checkout.razorpay.com in any blocker, and try again.", ok: false });
      return;
    }
    const checkout = new window.Razorpay({
      key: started.keyId,
      subscription_id: started.subscriptionId,
      name: "DesignLike",
      description: `${PRO_NAME}, ${period === "monthly" ? "monthly" : "yearly"}`,
      prefill: { email: started.prefill.email, name: started.prefill.name || undefined },
      handler: (response) => void verify(response),
      modal: {
        ondismiss: () =>
          setUpi({
            busy: "",
            message: "Checkout closed before the payment finished. If you did approve it in your UPI app, it shows up in Billing within a few minutes; don't pay twice.",
            ok: false,
          }),
      },
    });
    checkout.on("payment.failed", (response) =>
      setUpi({ busy: "", message: response.error?.description ? `Payment failed: ${response.error.description}` : "Payment failed. Try again or choose another method.", ok: false }),
    );
    setUpi({ busy: "paying", message: "", ok: false });
    checkout.open();
  }

  async function verify(response: RazorpaySuccess) {
    setUpi({ busy: "verifying", message: "", ok: false });
    try {
      const res = await fetch("/api/subscriptions/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_subscription_id: response.razorpay_subscription_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { status?: "active" | "pending"; error?: string };
      if (!res.ok || !json.status) {
        setUpi({ busy: "", message: json.error ?? "We couldn't confirm that payment yet. Check Billing in a few minutes before trying again.", ok: false });
        return;
      }
      setUpi({ busy: "", message: json.status === "active" ? `${PRO_NAME} is active. Opening Billing…` : "Payment received. Waiting for Razorpay to confirm…", ok: true });
      router.push(`/dashboard/billing?subscription=${json.status}`);
    } catch {
      setUpi({ busy: "", message: "We couldn't reach DesignLike to confirm the payment. Check Billing in a few minutes; don't pay twice.", ok: false });
    }
  }

  const upiLabel =
    upi.busy === "starting"
      ? "Starting checkout…"
      : upi.busy === "paying"
        ? "Finish in the Razorpay window…"
        : upi.busy === "verifying"
          ? "Confirming payment…"
          : period === "monthly"
            ? "Subscribe monthly with UPI or card"
            : "Subscribe yearly with UPI or card";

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

      <div className="relative mt-6">
        <div role="group" aria-label="Currency and payment method" className="inline-flex flex-wrap rounded-full bg-white/10 p-1 text-sm">
          {(["paypal", "razorpay"] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={provider === id}
              onClick={() => {
                setProvider(id);
                setUpi({ busy: "", message: "", ok: false });
              }}
              className={
                provider === id
                  ? "rounded-full bg-white px-4 py-1.5 font-medium text-ink"
                  : "rounded-full px-4 py-1.5 text-white/75 transition-colors hover:text-white"
              }
            >
              {providerChoice[id].short}
            </button>
          ))}
        </div>
        <p className="mt-2 max-w-prose text-sm text-white/65">{providerChoice[provider].long}</p>
      </div>

      <div aria-live="polite" className="relative mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="tabular text-[4rem] font-semibold leading-none tracking-[-0.06em]">{formatPlanPrice(price)}</p>
        <p className="text-white/65">
          {period === "monthly" ? "per month" : "per year"}, {currencyName}
        </p>
        {period === "yearly" && saving.savedMinor > 0 && (
          <p className="w-full text-[0.9375rem] text-[#f1ddb0]">
            {formatPlanPrice({ amountMinor: perMonthOnYearly, currency: yearly.currency })} a month, billed yearly. You save{" "}
            {formatPlanPrice({ amountMinor: saving.savedMinor, currency: yearly.currency })} against monthly billing.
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
        {provider === "paypal" && available.paypal && (
          <form action={formAction} className="flex flex-col gap-3">
            <input type="hidden" name="plan" value={period} />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-[3.25rem] items-center self-start rounded-full bg-white px-7 font-medium text-ink transition-colors hover:bg-[#f1ece2] disabled:opacity-60"
            >
              {pending ? "Opening PayPal…" : period === "monthly" ? "Subscribe monthly with PayPal" : "Subscribe yearly with PayPal"}
            </button>
            <p className="max-w-prose text-xs leading-relaxed text-white/55">
              Charged in US dollars. Renews automatically every {period === "monthly" ? "month" : "year"} at this price until you cancel. Cancel any time from Billing; you keep access until the end of the period you&apos;ve paid for.
            </p>
          </form>
        )}
        {provider === "razorpay" && available.razorpay && (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => void payWithRazorpay()}
              disabled={upi.busy !== ""}
              className="inline-flex h-[3.25rem] items-center self-start rounded-full bg-white px-7 font-medium text-ink transition-colors hover:bg-[#f1ece2] disabled:opacity-60"
            >
              {upiLabel}
            </button>
            <p className="max-w-prose text-xs leading-relaxed text-white/55">
              Charged in Indian rupees through Razorpay. You approve an AutoPay mandate once in your UPI app (or save a card), and it renews every {period === "monthly" ? "month" : "year"} at this price until you cancel. Cancel any time from Billing; you keep access until the end of the period you&apos;ve paid for.
            </p>
          </div>
        )}
        {!available[provider] && (
          <p className="max-w-prose rounded-control border border-dashed border-white/25 p-4 text-[0.9375rem] text-white/75">
            {provider === "razorpay"
              ? anyAvailable
                ? "UPI payments aren't open yet. You can subscribe in US dollars with PayPal, or buy any premium piece on its own."
                : "UPI payments aren't open yet. You can still buy any premium piece on its own today."
              : anyAvailable
                ? "PayPal subscriptions aren't open yet. You can subscribe in Indian rupees with UPI or a card, or buy any premium piece on its own."
                : "Subscriptions aren't open yet. You can still buy any premium piece on its own today."}
          </p>
        )}
        <div aria-live="polite">
          {provider === "paypal" && state.message && <p className={state.ok ? "text-sm text-[#f1ddb0]" : "text-sm text-[#ffb4a8]"}>{state.message}</p>}
          {provider === "razorpay" && upi.message && <p className={upi.ok ? "text-sm text-[#f1ddb0]" : "text-sm text-[#ffb4a8]"}>{upi.message}</p>}
        </div>
      </div>
    </div>
  );
}
