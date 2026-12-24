"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { sendCodeAction, verifyCodeAction, type AuthState } from "./actions";
import { RESEND_COOLDOWN_SECONDS } from "./config";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

const initial: AuthState = { ok: false };

/**
 * One form for signing in and signing up: enter an email, get a code, type it.
 * The account is created on the first code. `above` (the social buttons) is
 * shown on step one only.
 */
export function EmailCodeSignIn({ next, defaultEmail, above }: { next: string; defaultEmail?: string; above?: ReactNode }) {
  const [sent, sendAction, sending] = useActionState(sendCodeAction, initial);
  // "Use a different email" hides step two for the send that produced it; a new send shows it again.
  const [dismissed, setDismissed] = useState<string | null>(null);
  const onStepTwo = Boolean(sent.sentTo && sent.sendId && sent.sendId !== dismissed);

  if (onStepTwo && sent.sentTo && sent.sendId) {
    return (
      <CodeStep
        // Remount per send: fresh code field and a fresh resend countdown.
        key={sent.sendId}
        email={sent.sentTo}
        next={next}
        sendState={sent}
        resendAction={sendAction}
        resending={sending}
        onChangeEmail={() => setDismissed(sent.sendId ?? null)}
      />
    );
  }

  const emailError = sent.fieldErrors?.email;
  return (
    <div className="flex flex-col gap-6">
      {above}
      <form action={sendAction} className="flex flex-col gap-3" noValidate>
        <input type="hidden" name="next" value={next} />
        {sent.message && !sent.ok && <Notice tone="danger" title={sent.message} />}
        <Field id="email" label="Email" error={emailError}>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="you@example.com"
            defaultValue={sent.sentTo ?? defaultEmail}
            required
            className="h-12"
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "email-error" : undefined}
          />
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={sending} className="w-full">
          {sending ? "Sending code…" : "Send code"}
        </Button>
      </form>
    </div>
  );
}

function CodeStep({
  email,
  next,
  sendState,
  resendAction,
  resending,
  onChangeEmail,
}: {
  email: string;
  next: string;
  sendState: AuthState;
  resendAction: (formData: FormData) => void;
  resending: boolean;
  onChangeEmail: () => void;
}) {
  const [checked, verifyAction, verifying] = useActionState(verifyCodeAction, initial);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) window.clearInterval(id);
        return Math.max(0, s - 1);
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const tokenError = checked.fieldErrors?.token ?? checked.fieldErrors?.email;
  const resendNotice = sendState.message ? <Notice tone={sendState.ok ? "success" : "danger"} title={sendState.message} /> : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-ink">Check your email</h2>
        <p className="text-[0.95rem] leading-relaxed text-ink-2">
          We sent a code to <strong className="font-semibold text-ink [overflow-wrap:anywhere]">{email}</strong>.{" "}
          <button type="button" onClick={onChangeEmail} className="font-medium text-cobalt underline-offset-4 hover:underline">
            Use a different email
          </button>
        </p>
      </div>

      <p aria-live="polite" className="sr-only">
        Sign-in code sent to {email}.
      </p>

      {resendNotice}
      {checked.message && <Notice tone="danger" title={checked.message} />}

      <form action={verifyAction} className="flex flex-col gap-3" noValidate>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="email" value={email} />
        <Field id="token" label="Sign-in code" error={tokenError}>
          <Input
            id="token"
            name="token"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={10}
            placeholder="000000"
            autoFocus
            required
            aria-invalid={tokenError ? true : undefined}
            aria-describedby={tokenError ? "token-error" : "token-help"}
            className="h-14 text-center text-2xl font-semibold tabular-nums tracking-[0.45em] placeholder:text-rule"
            onChange={(e) => {
              const digits = e.currentTarget.value.replace(/\D/g, "").slice(0, 10);
              if (digits !== e.currentTarget.value) e.currentTarget.value = digits;
              // Six digits is Supabase's default code length: submit as soon as it's complete.
              if (digits.length === 6 && !verifying) e.currentTarget.form?.requestSubmit();
            }}
          />
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={verifying} className="w-full">
          {verifying ? "Checking…" : "Verify and continue"}
        </Button>
      </form>

      <p id="token-help" className="text-sm leading-relaxed text-graphite">
        No code in the email? It may hold a sign-in link instead. Opening it signs you in too.
      </p>

      <form action={resendAction} className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-graphite">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="resend" value="1" />
        <span>Didn&apos;t get it? Check spam, or</span>
        <button
          type="submit"
          disabled={secondsLeft > 0 || resending}
          className="font-medium text-cobalt underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-graphite disabled:no-underline"
        >
          {resending ? "Sending…" : secondsLeft > 0 ? `resend in ${secondsLeft}s` : "resend code"}
        </button>
      </form>
    </div>
  );
}

/** "By continuing you agree to…" shown under both steps' entry points. */
export function ConsentLine() {
  return (
    <p className="text-xs leading-relaxed text-graphite">
      By continuing you agree to the{" "}
      <Link href="/legal/terms" className="text-ink-2 underline underline-offset-2 hover:text-ink">
        terms
      </Link>{" "}
      and{" "}
      <Link href="/legal/privacy" className="text-ink-2 underline underline-offset-2 hover:text-ink">
        privacy policy
      </Link>
      .
    </p>
  );
}
