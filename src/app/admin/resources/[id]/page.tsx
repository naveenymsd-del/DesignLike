import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { ResourceRow } from "@/types/database";
import { adminPage, firstParam, zId } from "@/features/admin/server";
import { formatDateTime } from "@/features/admin/types";
import { DefinitionList, Section, StatusBadge, TextLink } from "@/features/admin/ui/parts";
import { ResourceForm } from "@/features/admin/ui/resource-form";

export const metadata: Metadata = { title: "Edit resource" };

export default async function EditResourcePage({ params, searchParams }: PageProps<"/admin/resources/[id]">) {
  const { id } = await params;
  const { db } = await adminPage(`/admin/resources/${id}`);
  if (!zId.safeParse(id).success) notFound();
  const sp = await searchParams;

  const [{ data: resource }, { data: categories }, { data: tags }, { data: links }] = await Promise.all([
    db.from("resources").select("*").eq("id", id).maybeSingle(),
    db.from("categories").select("id, name").order("sort_order").order("name"),
    db.from("tags").select("id, name").order("name"),
    db.from("resource_tags").select("tag_id").eq("resource_id", id),
  ]);
  if (!resource) notFound();
  const r = resource as ResourceRow;

  return (
    <>
      <DashHeader
        title={r.title}
        intro="Changes to price, status, featuring, category and tags refresh the public catalogue."
        actions={
          <>
            {r.status === "published" && (
              <LinkButton href={`/resources/${r.slug}`} variant="outline" size="sm">
                View public page
              </LinkButton>
            )}
            <LinkButton href="/admin/resources" variant="outline" size="sm">
              Back to resources
            </LinkButton>
          </>
        }
      />
      {firstParam(sp.created) === "1" && <Notice tone="success" title="Resource created" className="mb-6">Add previews and files before publishing.</Notice>}
      <div className="flex flex-col gap-6">
        <Section title="Record">
          <DefinitionList
            items={[
              { label: "Status", value: <StatusBadge value={r.status} /> },
              { label: "Owner", value: r.creator_id ? <TextLink href={`/admin/users/${r.creator_id}`}>{r.creator_name ?? "Creator account"}</TextLink> : (r.creator_name ?? r.creator_slug ?? "—") },
              { label: "Published", value: formatDateTime(r.published_at) },
              { label: "Last updated", value: formatDateTime(r.updated_at) },
              { label: "Downloads", value: r.download_count.toLocaleString("en-US") },
              { label: "Views", value: r.view_count.toLocaleString("en-US") },
            ]}
          />
          {!r.creator_id && (
            <p className="text-sm text-graphite">
              This is a studio resource from the repository. Your edits override what the site shows until the seed is run again.
            </p>
          )}
        </Section>
        <Section title="Edit details">
          <ResourceForm resource={r} categories={categories ?? []} tags={tags ?? []} selectedTagIds={(links ?? []).map((l: { tag_id: string }) => l.tag_id)} />
        </Section>
      </div>
    </>
  );
}
