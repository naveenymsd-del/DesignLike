import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { fail, userDb } from "@/features/dashboard/data";
import { ProfileForm } from "@/features/dashboard/components/profile-form";
import { PasswordForm } from "@/features/dashboard/components/password-form";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser("/dashboard/settings");
  const db = await userDb();
  const { data: profile, error } = await db
    .from("profiles")
    .select("display_name, username, bio, website, avatar_url, created_at")
    .eq("id", user.id)
    .maybeSingle<{ display_name: string | null; username: string | null; bio: string | null; website: string | null; avatar_url: string | null; created_at: string }>();
  if (error) fail("your profile", error);

  return (
    <div className="flex flex-col gap-10">
      <DashHeader title="Settings" intro="Your public profile, sign-in details and account." />

      <section aria-labelledby="profile-heading" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="profile-heading" className="font-display text-xl font-semibold">
          Profile
        </h2>
        <p className="mb-5 mt-1 text-sm text-ink-2">Your name and username appear on reviews and public collections.</p>
        <ProfileForm
          initial={{
            displayName: profile?.display_name ?? "",
            username: profile?.username ?? "",
            bio: profile?.bio ?? "",
            website: profile?.website ?? "",
            avatarUrl: profile?.avatar_url ?? "",
          }}
        />
      </section>

      <section aria-labelledby="signin-heading" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="signin-heading" className="font-display text-xl font-semibold">
          Sign-in
        </h2>
        <dl className="mb-6 mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-graphite">Email</dt>
            <dd className="mt-0.5 font-medium">{user.email}</dd>
          </div>
          {profile?.created_at && (
            <div>
              <dt className="text-graphite">Member since</dt>
              <dd className="mt-0.5 font-medium">{formatDate(profile.created_at)}</dd>
            </div>
          )}
        </dl>
        <p className="mb-5 text-sm text-ink-2">
          To change your email address,{" "}
          <Link href="/dashboard/support" className="text-cobalt underline-offset-4 hover:underline">
            contact support
          </Link>
          . Forgot your current password?{" "}
          <Link href="/forgot-password" className="text-cobalt underline-offset-4 hover:underline">
            Get a reset link
          </Link>
          .
        </p>
        <h3 className="mb-4 font-medium">Change password</h3>
        <PasswordForm />
      </section>

      <section aria-labelledby="delete-heading" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="delete-heading" className="font-display text-xl font-semibold">
          Delete your account
        </h2>
        <p className="mt-1 max-w-prose text-sm text-ink-2">
          Our support team handles account deletion, so it can&apos;t be done from this page. Send a request from the contact page while signed in to this account and
          we&apos;ll reply with what happens to your purchases and data before anything is removed.
        </p>
        <Link href="/contact" className="mt-4 inline-block text-sm font-medium text-cobalt underline-offset-4 hover:underline">
          Request account deletion
        </Link>
      </section>
    </div>
  );
}
