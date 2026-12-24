import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Notice } from "@/components/ui/notice";
import { fail, userDb } from "@/features/dashboard/data";
import { CreateCollectionForm } from "@/features/dashboard/components/collection-forms";
import { formatDate } from "@/lib/utils";
import type { CollectionVisibility } from "@/types/database";

export const metadata: Metadata = { title: "Collections" };

interface CollectionListRow {
  id: string;
  name: string;
  description: string | null;
  visibility: CollectionVisibility;
  updated_at: string;
  collection_items: { count: number }[];
}

export default async function CollectionsPage({ searchParams }: PageProps<"/dashboard/collections">) {
  const user = await requireUser("/dashboard/collections");
  const sp = await searchParams;
  const db = await userDb();
  const { data, error } = await db
    .from("collections")
    .select("id, name, description, visibility, updated_at, collection_items(count)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .returns<CollectionListRow[]>();
  if (error) fail("your collections", error);
  const collections = data ?? [];

  return (
    <div className="flex flex-col gap-10">
      <DashHeader
        title="Collections"
        intro="Group resources into shelves for a project or a client. Add resources from any resource page. Public collections are listed on the Collections page."
      />
      {sp.deleted === "1" && <Notice tone="success" title="Collection deleted." />}

      <section aria-labelledby="your-collections">
        <h2 id="your-collections" className="mb-4 font-display text-xl font-semibold">
          Your collections
        </h2>
        {collections.length === 0 ? (
          <EmptyState title="No collections yet" body="Create one below, then add resources to it from their pages." />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {collections.map((c) => {
              const count = c.collection_items[0]?.count ?? 0;
              return (
                <li key={c.id} className="relative flex flex-col gap-2 rounded-panel border border-rule bg-sheet p-5 transition-shadow hover:shadow-lift-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold leading-snug">
                      <Link href={`/dashboard/collections/${c.id}`} className="after:absolute after:inset-0 after:content-['']">
                        {c.name}
                      </Link>
                    </h3>
                    <Badge tone={c.visibility === "public" ? "cobalt" : "neutral"}>{c.visibility === "public" ? "Public" : "Private"}</Badge>
                  </div>
                  {c.description && <p className="line-clamp-2 text-sm text-ink-2">{c.description}</p>}
                  <p className="mt-auto text-sm text-graphite">
                    {count === 1 ? "1 resource" : `${count} resources`}, updated {formatDate(c.updated_at)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="new-collection" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="new-collection" className="mb-4 font-display text-xl font-semibold">
          New collection
        </h2>
        <CreateCollectionForm />
      </section>
    </div>
  );
}
