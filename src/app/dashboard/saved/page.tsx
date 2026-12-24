import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import { ResourceGrid } from "@/components/resource/resource-card";
import { catalogBySlug, fail, userDb } from "@/features/dashboard/data";

export const metadata: Metadata = { title: "Saved" };

export default async function SavedPage() {
  const user = await requireUser("/dashboard/saved");
  const db = await userDb();
  const [saved, catalog] = await Promise.all([
    db
      .from("saved_resources")
      .select("created_at, resources(slug)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<{ created_at: string; resources: { slug: string } | null }[]>(),
    catalogBySlug(),
  ]);
  if (saved.error) fail("your saved resources", saved.error);

  const rows = saved.data ?? [];
  const resources = rows.map((r) => (r.resources ? catalog.get(r.resources.slug) : undefined)).filter((r) => r !== undefined);
  const hidden = rows.length - resources.length;

  return (
    <div>
      <DashHeader
        title="Saved"
        intro="Resources you've bookmarked. Use the bookmark on any card to remove one."
        actions={
          <LinkButton href="/explore" variant="outline">
            Find more
          </LinkButton>
        }
      />
      {resources.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          body="Tap the bookmark on any resource to keep it here for later."
          action={
            <LinkButton href="/explore" variant="outline" size="sm">
              Explore resources
            </LinkButton>
          }
        />
      ) : (
        <ResourceGrid resources={resources} />
      )}
      {hidden > 0 && (
        <p className="mt-8 text-sm text-graphite">
          {hidden === 1 ? "1 saved resource is" : `${hidden} saved resources are`} no longer published and can&apos;t be shown.
        </p>
      )}
    </div>
  );
}
