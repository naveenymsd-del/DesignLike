import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/features/auth/forms";
import { SetupRequired } from "@/components/ui/notice";
import { isSupabaseConfigured } from "@/lib/env";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Create your account", robots: { index: false } };

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[length:var(--text-h2)] font-bold">Create your account</h1>
        <p className="mt-2 text-ink-2">
          Free code, prompts and files, plus saved resources, collections and your purchases in one place. Prefer no password?{" "}
          <Link href="/sign-in?method=link" className="font-medium text-cobalt underline-offset-4 hover:underline">
            Get a sign-in link
          </Link>{" "}
          instead. Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-cobalt underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
      {isSupabaseConfigured() ? (
        <Suspense fallback={<div className="skeleton h-96" />}>
          <WithNext searchParams={searchParams} />
        </Suspense>
      ) : (
        <SetupRequired feature="Sign up" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]} />
      )}
    </div>
  );
}

async function WithNext({ searchParams }: { searchParams: PageProps<"/sign-up">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeRedirectPath(sp.next, "") : "";
  return <SignUpForm next={next || undefined} />;
}
