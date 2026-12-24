"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { changePasswordAction, type FormState } from "../actions";
import { FormMessage, SubmitButton, fieldProps } from "./form-bits";

export function PasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(changePasswordAction, { ok: false });
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="password" label="New password" hint="At least 10 characters." error={err.password}>
          <Input {...fieldProps(state, "password", true)} type="password" autoComplete="new-password" minLength={10} maxLength={128} required />
        </Field>
        <Field id="confirm" label="Confirm new password" error={err.confirm}>
          <Input {...fieldProps(state, "confirm")} type="password" autoComplete="new-password" maxLength={128} required />
        </Field>
      </div>
      <SubmitButton pendingLabel="Changing…" variant="outline" className="self-start">
        Change password
      </SubmitButton>
    </form>
  );
}
