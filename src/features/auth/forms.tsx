"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  emailLinkAction,
  forgotPasswordAction,
  verifyEmailCodeAction,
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

/**
 * Passwordless sign-in: email a magic link, then (optionally) enter the
 * 6-digit code from the same email. Signs up new addresses too.
 */
export function EmailLinkForm({ next }: { next: string }) {
  const [sent, sendAction, sending] = useActionState(emailLinkAction, initial);
  const [checked, verifyAction, verifying] = useActionState(verifyEmailCodeAction, initial);
  const sentTo = checked.sentTo ?? sent.sentTo;

  if (sentTo) {
    return (
      <div className="flex flex-col gap-4">
        <Notice tone="success" title={`Check ${sentTo}`}>
          <p>Open the link in that email to sign in. It confirms your address too. If the email shows a 6-digit code, you can enter it here instead.</p>
        </Notice>
        <form action={verifyAction} className="flex flex-col gap-4" noValidate>
          <input type="hidden" name="next" value={next} />
          <input type="hidden" name="email" value={sentTo} />
          <FormMessage state={checked} />
          <Field id="token" label="6-digit code" error={err(checked, "token")}>
            <Input {...inputProps(checked, "token")} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
          </Field>
          <Button type="submit" variant="outline" size="lg" disabled={verifying}>
            {verifying ? "Checking…" : "Sign in with code"}
          </Button>
        </form>
        <p aria-live="polite" className="sr-only">
          Sign-in email sent to {sentTo}.
        </p>
      </div>
    );
  }

  return (
    <form action={sendAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={sent} />
      <Field id="link-email" label="Email" error={err(sent, "email")}>
        <Input
          name="email"
          id="link-email"
          aria-invalid={err(sent, "email") ? true : undefined}
          aria-describedby={err(sent, "email") ? "link-email-error" : undefined}
          type="email"
          autoComplete="email"
          required
        />
      </Field>
      <Button type="submit" variant="ink" size="lg" disabled={sending}>
        {sending ? "Sending…" : "Email me a sign-in link"}
      </Button>
      <p className="text-xs leading-relaxed text-graphite">
        No password needed. New here? The link creates your free account. By continuing you agree to the{" "}
        <Link href="/legal/terms" className="text-cobalt underline">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/legal/privacy" className="text-cobalt underline">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
