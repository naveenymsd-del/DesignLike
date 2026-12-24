import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[length:var(--text-h2)] font-bold">Forgot your password?</h1>
        <p className="mt-2 text-ink-2">
          Enter your email and we&apos;ll send a link to choose a new one. You don&apos;t need a password to sign in any more: an emailed code works for
          every account.
        </p>
      </div>
      <ForgotPasswordForm />
      <Link href="/sign-in" className="text-sm text-cobalt underline-offset-4 hover:underline">
        Sign in with an email code instead
      </Link>
    </div>
  );
}
