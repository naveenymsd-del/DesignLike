import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { SetupRequired } from "@/components/ui/notice";
import { requireUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { userDb } from "@/features/dashboard/data";
import { OnboardingForm } from "@/features/dashboard/components/onboarding-form";

export const metadata: Metadata = { title: "Set up your profile", robots: { index: false, follow: false } };

export default function OnboardingPage() {
  return (
    <div className="mat-grid flex min-h-dvh flex-col px-6 py-8 sm:px-12">
      <Logo />
      <main id="main" className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-12">
        <div className="rounded-panel border border-rule bg-sheet p-8 shadow-lift-1">
          <h1 className="text-[length:var(--text-h3)] font-bold">Set up your profile</h1>
          <p className="mb-6 mt-2 text-ink-2">Two quick details. They&apos;re shown on reviews and any collections you make public.</p>
          {isSupabaseConfigured() ? (
            <Suspense fallback={<div className="skeleton h-56" aria-busy="true" aria-label="Loading" />}>
              <Onboarding />
            </Suspense>
          ) : (
            <SetupRequired feature="Accounts" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]} />
          )}
        </div>
        <p className="mt-6 text-center text-sm text-graphite">
          <Link href="/dashboard" className="underline-offset-4 hover:text-ink hover:underline">
            Skip for now
          </Link>
        </p>
      </main>
    </div>
  );
}

async function Onboarding() {
  const user = await requireUser("/onboarding");
  const db = await userDb();
  const { data: profile } = await db
    .from("profiles")
    .select("display_name, username, onboarded_at")
    .eq("id", user.id)
    .maybeSingle<{ display_name: string | null; username: string | null; onboarded_at: string | null }>();
  if (profile?.onboarded_at && profile.display_name && profile.username) redirect("/dashboard");

  return <OnboardingForm initial={{ displayName: profile?.display_name ?? "", username: profile?.username ?? "" }} />;
}
