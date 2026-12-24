import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { EmailCodeSignIn, ConsentLine } from "@/features/auth/email-code-sign-in";
import { SocialButtons } from "@/features/auth/social-buttons";
import { enabledSocialProviders } from "@/features/auth/enabled-providers";
import { resolveNextPath } from "@/features/auth/config";
import { Notice, SetupRequired } from "@/components/ui/notice";
import { getSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

/** One page for signing in and signing up: social accounts, or an emailed code. No passwords. */
export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2.5">
        <h1 className="font-display text-[clamp(2rem,3.2vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ink">
          Sign in or create your account
        </h1>
        <p className="text-[0.95rem] leading-relaxed text-ink-2">Free code, prompts and files for every free piece. No password, no card.</p>
      </div>
      {isSupabaseConfigured() ? (
        <Suspense fallback={<FormSkeleton />}>
          <SignInBody searchParams={searchParams} />
        </Suspense>
      ) : (
        <SetupRequired feature="Sign in" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]} />
      )}
      <ConsentLine />
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading sign-in options">
      <div className="skeleton h-12 rounded-full" />
      <div className="skeleton h-12 rounded-full" />
      <div className="skeleton mt-4 h-12 rounded-control" />
      <div className="skeleton h-[3.25rem] rounded-full" />
    </div>
  );
}

const ERRORS: Record<string, { title: string; body: string }> = {
  link: { title: "That link has expired or was already used", body: "Send yourself a new code below." },
  oauth: { title: "We couldn't finish signing you in", body: "Try again, or use your email instead." },
  cancelled: { title: "Sign-in was cancelled", body: "Pick an option again, or use your email." },
  provider: { title: "That sign-in option isn't available", body: "Use your email instead. It takes a few seconds." },
  busy: { title: "Too many attempts", body: "Wait a minute and try again." },
};

async function SignInBody({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const [sp, h, user, providers] = await Promise.all([searchParams, headers(), getSessionUser(), enabledSocialProviders()]);
  const next = resolveNextPath(typeof sp.next === "string" ? sp.next : null, h.get("referer"), h.get("host"));

  // Already signed in (and verified): nothing to do here.
  if (user?.emailVerified) redirect(next);

  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  return (
    <div className="flex flex-col gap-6">
      {error && (
        <Notice tone="warning" title={error.title}>
          <p>{error.body}</p>
        </Notice>
      )}
      {user && !user.emailVerified && (
        <Notice tone="info" title="Confirm your email to continue">
          <p>Send a code to {user.email || "your address"} and enter it here. That confirms the address and unlocks free pieces.</p>
        </Notice>
      )}
      <EmailCodeSignIn next={next} defaultEmail={user?.email || undefined} above={<SocialButtons providers={providers} next={next} />} />
    </div>
  );
}
