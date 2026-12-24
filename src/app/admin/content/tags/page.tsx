import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import type { TagRow } from "@/types/database";
import { deleteTagAction, saveTagAction } from "@/features/admin/actions/content";
import { adminPage, firstParam, pageFrom, rangeFor, sanitizeSearch } from "@/features/admin/server";
import { AdminForm, ConfirmAction, TextField } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, Section } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Tags" };

export default async function TagsPage({ searchParams }: PageProps<"/admin/content/tags">) {
  const { db } = await adminPage("/admin/content/tags");
  const sp = await searchParams;
  const q = sanitizeSearch(firstParam(sp.q));
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page, 50);
  let query = db.from("tags").select("*", { count: "exact" }).order("name").range(from, to);
  if (q) query = query.or(`name.ilike.%${q}%,slug.ilike.%${q}%`);
  const { data, count, error } = await query;
  const rows = (data ?? []) as TagRow[];
  return (
    <>
      <DashHeader title="Tags" intro="Renaming or deleting a tag updates every resource that uses it." actions={<LinkButton href="/admin/content" variant="outline" size="sm">Back to content</LinkButton>} />
      <div className="flex flex-col gap-6">
        <Section title="Add a tag">
          <AdminForm action={saveTagAction} submitLabel="Add tag" pendingLabel="Adding…" resetOnSuccess inline>
            <TextField name="name" label="Name" required maxLength={60} />
            <TextField name="slug" label="Slug" required maxLength={60} hint="e.g. glassmorphism" />
          </AdminForm>
        </Section>
        <div>
          <FilterBar action="/admin/content/tags" fields={[{ kind: "search", name: "q", label: "Search", value: q }]} />
          {error ? (
            <QueryError what="tags" />
          ) : rows.length === 0 ? (
            <EmptyState title="No tags" body="Add one above." />
          ) : (
            <ul className="flex flex-col divide-y divide-rule-soft rounded-panel border border-rule bg-sheet">
              {rows.map((t) => (
                <li key={t.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-start lg:justify-between">
                  <AdminForm action={saveTagAction} hidden={{ id: t.id }} submitLabel="Save" submitVariant="outline" inline>
                    <TextField name="name" label="Name" defaultValue={t.name} required maxLength={60} />
                    <TextField name="slug" label="Slug" defaultValue={t.slug} required maxLength={60} />
                  </AdminForm>
                  <ConfirmAction
                    action={deleteTagAction}
                    hidden={{ id: t.id }}
                    triggerLabel="Delete"
                    triggerVariant="ghost"
                    title={`Delete the tag “${t.name}”?`}
                    description="It is removed from every resource. This can't be undone."
                    confirmLabel="Delete tag"
                  />
                </li>
              ))}
            </ul>
          )}
          {!error && <Pagination basePath="/admin/content/tags" params={{ q }} page={page} total={count ?? 0} size={50} />}
        </div>
      </div>
    </>
  );
}
