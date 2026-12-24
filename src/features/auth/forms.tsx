"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
  type AuthState,
} from "./actions";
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

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signInAction, initial);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field id="email" label="Email" error={err(state, "email")}>
        <Input {...inputProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Field id="password" label="Password" error={err(state, "password")}>
        <Input {...inputProps(state, "password")} type="password" autoComplete="current-password" required />
      </Field>
      <Link href="/forgot-password" className="self-end text-sm text-cobalt underline-offset-4 hover:underline">
        Forgot your password?
      </Link>
      <Button type="submit" variant="ink" size="lg" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signUpAction, initial);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <FormMessage state={state} />
      <Field id="displayName" label="Name" error={err(state, "displayName")}>
        <Input {...inputProps(state, "displayName")} autoComplete="name" required maxLength={60} />
      </Field>
      <Field id="email" label="Email" error={err(state, "email")}>
        <Input {...inputProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Field id="password" label="Password" hint="At least 10 characters." error={err(state, "password")}>
        <Input {...inputProps(state, "password")} type="password" autoComplete="new-password" required minLength={10} />
      </Field>
      <div className="flex flex-col gap-1">
        <label className="flex items-start gap-2.5 text-sm text-ink-2">
          <input type="checkbox" name="terms" className="mt-1 size-4 accent-[var(--cobalt)]" aria-invalid={err(state, "terms") ? true : undefined} />
          <span>
            I agree to the{" "}
            <Link href="/legal/terms" className="text-cobalt underline">
              terms of service
            </Link>{" "}
            and{" "}
            <Link href="/legal/privacy" className="text-cobalt underline">
              privacy policy
            </Link>
            .
          </span>
        </label>
        {err(state, "terms") && (
          <p role="alert" className="text-xs font-medium text-danger">
            {err(state, "terms")}
          </p>
        )}
      </div>
      <Button type="submit" variant="ink" size="lg" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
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
