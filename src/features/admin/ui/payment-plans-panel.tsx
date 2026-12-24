"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Notice } from "@/components/ui/notice";
import { createPaymentPlansAction, type PaymentPlansState } from "../actions/payment-plans";

const initial: PaymentPlansState = { ok: false };

function ProviderPlans({ provider, label, ready, mode }: { provider: "paypal" | "razorpay"; label: string; ready: boolean; mode: string }) {
  const [state, formAction, pending] = useActionState(createPaymentPlansAction, initial);
  const envBlock = state.result?.plans.map((p) => `${p.envVar}=${p.id}`).join("\n") ?? "";

  return (
    <div className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-base font-semibold">{label}</h3>
        <span className="text-sm text-graphite">Keys in use: {mode}</span>
      </div>
      <form action={formAction}>
        <input type="hidden" name="provider" value={provider} />
        <Button type="submit" size="sm" disabled={pending || !ready}>
          {pending ? "Working…" : `Create ${label} plans`}
        </Button>
      </form>
      {!ready && <p className="text-sm text-graphite">Set the {label} API credentials in the server environment first.</p>}
      <div aria-live="polite" className="flex flex-col gap-3">
        {state.message && (
          <Notice tone={state.ok ? "success" : "danger"} title={state.ok ? "Plans ready" : "Plans not created"}>
            {state.message}
          </Notice>
        )}
        {state.result && (
          <>
            <ul className="flex flex-col gap-2 text-sm">
              {state.result.plans.map((p) => (
                <li key={p.envVar} className="flex flex-wrap items-center gap-2">
                  <code className="break-all font-mono">
                    {p.envVar}={p.id}
                  </code>
                  <span className="text-graphite">
                    {p.price}, {p.created ? "created now" : "already existed"}
                  </span>
                  <CopyButton text={p.id} label="Copy id" size="sm" variant="ghost" />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={envBlock} label="Copy both env lines" copiedMessage="Env lines copied" />
              <p className="text-sm text-graphite">Paste them in Vercel → Project → Settings → Environment Variables, then redeploy.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Admin → Settings: create or find the DesignLike Pro plans with the deployment's own keys. */
export function PaymentPlansPanel({ paypal, razorpay }: { paypal: { ready: boolean; mode: string }; razorpay: { ready: boolean; mode: string } }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <ProviderPlans provider="paypal" label="PayPal" ready={paypal.ready} mode={paypal.mode} />
      <ProviderPlans provider="razorpay" label="Razorpay" ready={razorpay.ready} mode={razorpay.mode} />
    </div>
  );
}
