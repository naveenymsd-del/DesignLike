import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmailLinkForm, SignInForm } from "@/features/auth/forms";
import { Notice, SetupRequired } from "@/components/ui/notice";
import { isSupabaseConfigured } from "@/lib/env";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="flex flex-col gap-8">
      {isSupabaseConfigured() ? (
        <Suspense fallback={<div className="skeleton h-96" />}>
          <SignInBody searchParams={searchParams} />
        </Suspense>
      ) : (
        <>
          <Heading signUpHref="/sign-up" />
          <SetupRequired feature="Sign in" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]} />
        </>
      )}
    </div>
  );
}

function Heading({ signUpHref }: { signUpHref: string }) {
  return (
    <div>
      <h1 className="text-[length:var(--text-h2)] font-bold">Sign in</h1>
      <p className="mt-2 text-ink-2">
        Use your email to get free code, prompts and files. New here?{" "}
        <Link href={signUpHref} className="font-medium text-cobalt underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

async function SignInBody({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const sp = await searchParams;
  const next = safeRedirectPath(typeof sp.next === "string" ? sp.next : null);
  const linkFirst = sp.method === "link";
  const signUpHref = next === "/dashboard" ? "/sign-up" : `/sign-up?next=${encodeURIComponent(next)}`;
  return (
    <>
      <Heading signUpHref={signUpHref} />
      {sp.error === "link" && (
        <Notice tone="warning" title="That link has expired or was already used">
          <p>Ask for a new sign-in link below.</p>
        </Notice>
      )}
      <section aria-labelledby="link-h" className="flex flex-col gap-4">
        <h2 id="link-h" className="text-base font-semibold">
          {linkFirst ? "Get a sign-in link" : "Sign in without a password"}
        </h2>
        <EmailLinkForm next={next} />
      </section>
      <div className="flex items-center gap-3 text-sm text-graphite" role="separator" aria-label="or">
        <span className="h-px flex-1 bg-rule" />
        or use your password
        <span className="h-px flex-1 bg-rule" />
      </div>
      <section aria-label="Sign in with password">
        <SignInForm next={next} />
      </section>
    </>
  );
}
