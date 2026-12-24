"use client";

import { useActionState } from "react";
import { forgotPasswordAction, resetPasswordAction, type AuthState } from "./actions";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

const initial: AuthState = { ok: false };

function FormMessage({ state }: { state: AuthState }) {
  if (!state.message) return null;
  return <Notice tone={state.ok ? "success" : "danger"} title={state.message} />;
}

function err(state: AuthState, name: string) {
  return state.fieldErrors?.[name];
}

function inputProps(state: AuthState, name: string) {
  const e = err(state, name);
  return { name, id: name, "aria-invalid": e ? true : undefined, "aria-describedby": e ? `${name}-error` : undefined };
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, initial);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="email" label="Email" error={err(state, "email")}>
        <Input {...inputProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Button type="submit" variant="ink" size="lg" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="password" label="New password" hint="At least 10 characters." error={err(state, "password")}>
        <Input {...inputProps(state, "password")} type="password" autoComplete="new-password" required minLength={10} />
      </Field>
      <Field id="confirm" label="Confirm new password" error={err(state, "confirm")}>
        <Input {...inputProps(state, "confirm")} type="password" autoComplete="new-password" required />
      </Field>
      <Button type="submit" variant="ink" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}

