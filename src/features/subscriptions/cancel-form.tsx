"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { cancelSubscriptionAction, type SubscriptionActionState } from "./actions";

const initial: SubscriptionActionState = { ok: false };

/** Two-step cancel: reveal the confirmation, then cancel renewal at PayPal or Razorpay on the server. */
export function CancelSubscriptionForm({ accessUntil, provider }: { accessUntil: string | null; provider: "paypal" | "razorpay" }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(cancelSubscriptionAction, initial);

  if (state.ok) {
    return (
      <div aria-live="polite">
        <Notice tone="success" title="Renewal cancelled">
          {state.message}
        </Notice>
      </div>
    );
  }

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Cancel renewal
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4 rounded-panel border border-rule bg-sheet p-5">
      <p className="text-sm text-ink-2">
        {provider === "razorpay" ? "Razorpay won't charge your UPI AutoPay mandate or card again." : "PayPal stops charging you straight away."} {accessUntil ? `You keep Pro access until ${accessUntil}.` : "You keep access until the end of the period you've paid for."} Payments already made
        aren&apos;t refunded for the unused part of a period.
      </p>
      <input type="hidden" name="confirm" value="yes" />
      <Field id="cancel-reason" label="Anything we could do better? (optional)">
        <Textarea id="cancel-reason" name="reason" rows={3} maxLength={500} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="danger" size="sm" disabled={pending}>
          {pending ? "Cancelling…" : "Cancel renewal"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={pending}>
          Keep my subscription
        </Button>
      </div>
      <div aria-live="polite">{state.message && !state.ok && <Notice tone="danger" title="Not cancelled">{state.message}</Notice>}</div>
    </form>
  );
}
