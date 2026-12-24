import { IconMailCheck } from "@/components/icons";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Check your email", robots: { index: false } };

export default function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  return (
    <div className="flex flex-col items-start gap-6">
      <IconMailCheck aria-hidden className="size-10 text-cobalt" />
      <h1 className="text-[length:var(--text-h2)] font-bold">Check your email</h1>
      <Suspense fallback={<p className="text-ink-2">We sent you a verification link.</p>}>
        <Message searchParams={searchParams} />
      </Suspense>
      <p className="text-sm text-graphite">
        Didn&apos;t get it? Check spam, or{" "}
        <Link href="/sign-in" className="text-cobalt underline">
          sign in with an email code
        </Link>{" "}
        instead. It confirms the address too.
      </p>
    </div>
  );
}

async function Message({ searchParams }: { searchParams: PageProps<"/verify-email">["searchParams"] }) {
  const sp = await searchParams;
  const email = typeof sp.email === "string" ? sp.email.slice(0, 254) : null;
  return (
    <p className="text-lg text-ink-2">
      We sent a verification link to {email ? <strong className="text-ink">{email}</strong> : "your inbox"}. Open it to activate your account.
    </p>
  );
}
