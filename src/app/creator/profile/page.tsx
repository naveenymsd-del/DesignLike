import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { creatorDb, fail } from "@/features/creator/queries";
import { ProfileForm } from "@/features/creator/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default async function CreatorProfile() {
  const user = await requireRole("creator", "/creator/profile");
  const db = await creatorDb();
  const { data, error } = await db
    .from("profiles")
    .select("display_name, username, bio, website, avatar_url")
    .eq("id", user.id)
    .maybeSingle<{ display_name: string | null; username: string | null; bio: string | null; website: string | null; avatar_url: string | null }>();
  if (error) fail("your profile", error);

  const username = data?.username?.toLowerCase() ?? null;
  return (
    <div className="flex flex-col gap-8">
      <DashHeader
        title="Profile"
        intro="What buyers see on your creator page and next to your resources."
        actions={
          username ? (
            <Link href={`/creators/${username}`} className="text-sm text-cobalt underline-offset-4 hover:underline">
              View your public page
            </Link>
          ) : undefined
        }
      />
      <p className="max-w-2xl text-sm text-ink-2">
        Your public page lists your published resources. Bylines on resources that are already published are updated by our team; tell us through support if you change
        your name.
      </p>
      <div className="max-w-2xl rounded-panel border border-rule bg-sheet p-6">
        <ProfileForm
          userId={user.id}
          initial={{
            displayName: data?.display_name ?? "",
            username: username ?? "",
            bio: data?.bio ?? "",
            website: data?.website ?? "",
            avatarUrl: data?.avatar_url ?? "",
          }}
        />
      </div>
    </div>
  );
}
