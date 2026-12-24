import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import { ResourceGrid } from "@/components/resource/resource-card";
import { catalogBySlug, fail, userDb } from "@/features/dashboard/data";

export const metadata: Metadata = { title: "Recently viewed" };

const LIMIT = 30;

export default async function RecentlyViewedPage() {
  const user = await requireUser("/dashboard/recently-viewed");
  const db = await userDb();
  const [viewed, catalog] = await Promise.all([
    db
      .from("recently_viewed")
      .select("viewed_at, resources(slug)")
      .eq("user_id", user.id)
      .order("viewed_at", { ascending: false })
      .limit(LIMIT)
      .returns<{ viewed_at: string; resources: { slug: string } | null }[]>(),
    catalogBySlug(),
  ]);
  if (viewed.error) fail("your recently viewed resources", viewed.error);
  const resources = (viewed.data ?? []).map((v) => (v.resources ? catalog.get(v.resources.slug) : undefined)).filter((r) => r !== undefined);

  return (
    <div>
      <DashHeader title="Recently viewed" intro={`The last ${LIMIT} resources you opened while signed in, most recent first.`} />
      {resources.length === 0 ? (
        <EmptyState
          title="No history yet"
          body="Open any resource while signed in and it will appear here."
          action={
            <LinkButton href="/explore" variant="outline" size="sm">
              Explore resources
            </LinkButton>
          }
        />
      ) : (
        <ResourceGrid resources={resources} />
      )}
    </div>
  );
}
