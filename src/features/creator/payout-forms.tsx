"use client";

import { useState } from "react";
import { requestPayoutAction, savePayoutSettingsAction } from "./actions";
import { useFormAction } from "./use-form-action";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormMessage, fieldError, fieldProps } from "./form-bits";
import type { PayoutMethod } from "@/types/database";

export function PayoutSettingsForm({
  initial,
}: {
  initial: { method: PayoutMethod; paypalEmail: string; countryCode: string };
}) {
  const [state, onSubmit, pending] = useFormAction(savePayoutSettingsAction);
  const [method, setMethod] = useState<PayoutMethod>(initial.method);
  return (
    <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2" noValidate>
      <div className="md:col-span-2">
        <FormMessage state={state} />
      </div>
      <Field id="method" label="Payout method" error={fieldError(state, "method")}>
        <Select {...fieldProps(state, "method")} value={method} onChange={(e) => setMethod(e.target.value as PayoutMethod)}>
          <option value="paypal">PayPal</option>
          <option value="bank_manual">Bank transfer (arranged manually with our team)</option>
        </Select>
      </Field>
      <Field id="countryCode" label="Country" hint="Two-letter code, like GB, US or IN." error={fieldError(state, "countryCode")}>
        <Input {...fieldProps(state, "countryCode", true)} defaultValue={initial.countryCode} maxLength={2} autoComplete="country" className="uppercase" required />
      </Field>
      <Field
        id="paypalEmail"
        label={method === "paypal" ? "PayPal email" : "PayPal email (optional)"}
        hint={method === "paypal" ? "The email address of the PayPal account that receives payouts." : "We'll contact you by email to collect bank details securely. Never post bank details in a form or ticket."}
        error={fieldError(state, "paypalEmail")}
        className="md:col-span-2"
      >
        <Input {...fieldProps(state, "paypalEmail", true)} type="email" defaultValue={initial.paypalEmail} maxLength={254} autoComplete="email" required={method === "paypal"} />
      </Field>
      <Button type="submit" variant="ink" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save payout details"}
      </Button>
    </form>
  );
}

export function PayoutRequestForm({ availableMinor }: { availableMinor: number }) {
  const [state, onSubmit, pending] = useFormAction(requestPayoutAction);
  const max = (availableMinor / 100).toFixed(2);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="amount" label="Amount (USD)" hint={`Up to $${max}, your available balance.`} error={fieldError(state, "amount")}>
        <Input {...fieldProps(state, "amount", true)} inputMode="decimal" defaultValue={max} className="max-w-48" required />
      </Field>
      <Button type="submit" variant="ink" disabled={pending} className="self-start">
        {pending ? "Requesting…" : "Request payout"}
      </Button>
    </form>
  );
}
