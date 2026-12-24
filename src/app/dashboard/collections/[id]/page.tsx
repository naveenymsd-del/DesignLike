import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/notice";
import { LinkButton } from "@/components/ui/button";
import { ResourceCard } from "@/components/resource/resource-card";
import { catalogBySlug, fail, userDb } from "@/features/dashboard/data";
import { AddToCollectionForm, EditCollectionForm } from "@/features/dashboard/components/collection-forms";
import { SubmitButton } from "@/features/dashboard/components/form-bits";
import { deleteCollectionAction, removeCollectionItemAction, setCollectionVisibilityAction } from "@/features/dashboard/actions";
import type { CollectionVisibility } from "@/types/database";

export const metadata: Metadata = { title: "Collection" };

interface CollectionDetail {
  id: string;
  name: string;
  description: string | null;
  visibility: CollectionVisibility;
  collection_items: { id: string; sort_order: number; created_at: string; resources: { slug: string; title: string } | null }[];
}

export default async function CollectionPage({ params }: PageProps<"/dashboard/collections/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/collections/${encodeURIComponent(id)}`);
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await userDb();
  type SlugRow = { resources: { slug: string } | null };
  const [{ data, error }, catalog, saved, viewed] = await Promise.all([
    db
      .from("collections")
      .select("id, name, description, visibility, collection_items(id, sort_order, created_at, resources(slug, title))")
      .eq("id", id)
      // Public collections of other users are readable under RLS; this page is for the owner only.
      .eq("user_id", user.id)
      .maybeSingle<CollectionDetail>(),
    catalogBySlug(),
    db.from("saved_resources").select("resources(slug)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100).returns<SlugRow[]>(),
    db.from("recently_viewed").select("resources(slug)").eq("user_id", user.id).order("viewed_at", { ascending: false }).limit(30).returns<SlugRow[]>(),
  ]);
  if (error) fail("this collection", error);
  if (!data) notFound();

  const items = [...data.collection_items].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
  const isPublic = data.visibility === "public";
  const inCollection = new Set(items.map((i) => i.resources?.slug));
  const seen = new Set<string>();
  const options = [
    ...(saved.data ?? []).map((r) => ({ slug: r.resources?.slug, group: "Saved" })),
    ...(viewed.data ?? []).map((r) => ({ slug: r.resources?.slug, group: "Recently viewed" })),
  ].flatMap(({ slug, group }) => {
    const resource = slug ? catalog.get(slug) : undefined;
    if (!resource || inCollection.has(resource.slug) || seen.has(resource.slug)) return [];
    seen.add(resource.slug);
    return [{ slug: resource.slug, title: resource.title, group }];
  });

  return (
    <div className="flex flex-col gap-10">
      <div>
        <Link href="/dashboard/collections" className="text-sm text-graphite underline-offset-4 hover:text-ink hover:underline">
          All collections
        </Link>
        <div className="mt-2">
          <DashHeader
            title={data.name}
            intro={data.description ?? undefined}
            actions={
              <form action={setCollectionVisibilityAction} className="flex items-center gap-3">
                <Badge tone={isPublic ? "cobalt" : "neutral"}>{isPublic ? "Public" : "Private"}</Badge>
                <input type="hidden" name="id" value={data.id} />
                <input type="hidden" name="visibility" value={isPublic ? "private" : "public"} />
                <SubmitButton variant="outline" size="sm" pendingLabel="Updating…">
                  {isPublic ? "Make private" : "Make public"}
                </SubmitButton>
              </form>
            }
          />
        </div>
      </div>

      <section aria-labelledby="items-heading">
        <h2 id="items-heading" className="mb-4 font-display text-xl font-semibold">
          {items.length === 1 ? "1 resource" : `${items.length} resources`}
        </h2>
        {items.length === 0 ? (
          <EmptyState
            title="This collection is empty"
            body="Add resources you've saved or viewed recently with the form below. Save resources from any resource page with the bookmark."
            action={
              <LinkButton href="/explore" variant="outline" size="sm">
                Explore resources
              </LinkButton>
            }
          />
        ) : (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const resource = item.resources ? catalog.get(item.resources.slug) : undefined;
              const title = resource?.title ?? item.resources?.title ?? "Unpublished resource";
              return (
                <li key={item.id} className="relative flex flex-col gap-3">
                  {resource ? (
                    <ResourceCard resource={resource} />
                  ) : (
                    <div className="rounded-panel border border-dashed border-rule p-5 text-sm text-graphite">
                      <p className="font-medium text-ink">{title}</p>
                      <p className="mt-1">This resource is no longer published.</p>
                    </div>
                  )}
                  <form action={removeCollectionItemAction} className="relative z-10">
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="collectionId" value={data.id} />
                    <SubmitButton variant="ghost" size="sm" pendingLabel="Removing…" className="-ml-3">
                      <span>
                        Remove<span className="sr-only"> {title}</span> from collection
                      </span>
                    </SubmitButton>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="add-heading" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="add-heading" className="mb-4 font-display text-xl font-semibold">
          Add a resource
        </h2>
        {options.length > 0 ? (
          <AddToCollectionForm key={options.length} collectionId={data.id} options={options} />
        ) : (
          <p className="text-sm text-ink-2">
            {(saved.data?.length ?? 0) + (viewed.data?.length ?? 0) > 0
              ? "Everything you've saved or viewed recently is already in this collection."
              : "Resources you save or view while signed in can be added here."}{" "}
            <Link href="/explore" className="text-cobalt underline-offset-4 hover:underline">
              Explore resources
            </Link>
          </p>
        )}
      </section>

      <section aria-labelledby="edit-heading" className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-panel border border-rule bg-sheet p-6">
          <h2 id="edit-heading" className="mb-4 font-display text-xl font-semibold">
            Edit details
          </h2>
          <EditCollectionForm collection={{ id: data.id, name: data.name, description: data.description ?? "", visibility: data.visibility }} />
        </div>
        <div className="flex flex-col items-start gap-3 rounded-panel border border-danger/25 bg-sheet p-6">
          <h2 className="font-display text-xl font-semibold">Delete collection</h2>
          <p className="text-sm text-ink-2">Deletes the collection only. The resources, your saved list and your purchases aren&apos;t affected. This can&apos;t be undone.</p>
          <form action={deleteCollectionAction}>
            <input type="hidden" name="id" value={data.id} />
            <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…">
              Delete “{data.name}”
            </SubmitButton>
          </form>
        </div>
      </section>
    </div>
  );
}
