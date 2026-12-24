import type { Metadata } from "next";
import { ResetPasswordForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[length:var(--text-h2)] font-bold">Choose a new password</h1>
        <p className="mt-2 text-ink-2">You opened this page from your reset email. Pick a password you don&apos;t use anywhere else.</p>
      </div>
      <ResetPasswordForm />
    </div>
  );
}
