import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/features/auth/forms";
import { SetupRequired } from "@/components/ui/notice";
import { isSupabaseConfigured } from "@/lib/env";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[length:var(--text-h2)] font-bold">Sign in</h1>
        <p className="mt-2 text-ink-2">
          New here?{" "}
          <Link href="/sign-up" className="font-medium text-cobalt underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
      {isSupabaseConfigured() ? (
        <Suspense fallback={<div className="skeleton h-72" />}>
          <WithNext searchParams={searchParams} />
        </Suspense>
      ) : (
        <SetupRequired feature="Sign in" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]} />
      )}
    </div>
  );
}

async function WithNext({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const sp = await searchParams;
  return <SignInForm next={safeRedirectPath(typeof sp.next === "string" ? sp.next : null)} />;
}
