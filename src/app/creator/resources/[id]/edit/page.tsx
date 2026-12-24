import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { Notice } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { creatorDb, fail, getResourceFormOptions, listUploads } from "@/features/creator/queries";
import { EDITABLE_STATUSES, RESOURCE_STATUS } from "@/features/creator/constants";
import { ResourceForm, type ResourceFormValues } from "@/features/creator/resource-form";
import { Uploader } from "@/features/creator/uploader";
import type { ResourceType } from "@/types/catalog";
import type { DbLicenseType, DbTier, ResourceStatus } from "@/types/database";

export const metadata: Metadata = { title: "Edit resource" };

interface Row {
  id: string;
  title: string;
  slug: string;
  resource_type: ResourceType;
  category_id: string | null;
  summary: string;
  description: string;
  tier: DbTier;
  price_minor: number;
  license_type: DbLicenseType;
  tech: string[];
  status: ResourceStatus;
  review_notes: string | null;
  resource_tags: { tag_id: string }[] | null;
}

export default async function EditResource({ params, searchParams }: PageProps<"/creator/resources/[id]/edit">) {
  const { id } = await params;
  const user = await requireRole("creator", `/creator/resources/${id}/edit`);
  const sp = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();

  const db = await creatorDb();
  const { data: r, error } = await db
    .from("resources")
    .select("id, title, slug, resource_type, category_id, summary, description, tier, price_minor, license_type, tech, status, review_notes, resource_tags(tag_id)")
    .eq("id", id)
    .eq("creator_id", user.id)
    .maybeSingle<Row>();
  if (error) fail("this resource", error);
  if (!r) notFound();

  const editable = EDITABLE_STATUSES.includes(r.status);
  const status = RESOURCE_STATUS[r.status];

  if (!editable) {
    return (
      <div className="flex flex-col gap-8">
        <DashHeader title={r.title} actions={<Badge tone={status.tone}>{status.label}</Badge>} />
        <Notice tone="info" title={`${status.label} resources can't be edited`}>
          <p>
            {r.review_notes ? <span className="block whitespace-pre-line">Reviewer notes: {r.review_notes}</span> : null}
            If something needs to change,{" "}
            <Link href="/creator/support" className="underline">
              open a support request
            </Link>
            .
          </p>
        </Notice>
        <LinkButton href="/creator/resources" variant="outline" className="self-start">
          Back to resources
        </LinkButton>
      </div>
    );
  }

  const [{ categories, tags }, preview, files] = await Promise.all([
    getResourceFormOptions(db),
    listUploads(db, user.id, r.id, "preview"),
    listUploads(db, user.id, r.id, "file"),
  ]);

  const initial: ResourceFormValues = {
    title: r.title,
    slug: r.slug,
    type: r.resource_type,
    categoryId: r.category_id ?? "",
    tagIds: (r.resource_tags ?? []).map((t) => t.tag_id),
    summary: r.summary,
    description: r.description,
    tier: r.tier,
    price: r.tier === "premium" ? (r.price_minor / 100).toFixed(2) : "",
    license: r.license_type === "dl-standard" ? "dl-standard" : "dl-free",
    tech: r.tech.join(", "),
  };

  return (
    <div className="flex flex-col gap-8">
      <DashHeader title={r.title} intro="Details, preview and files. Submit for review when everything is ready." actions={<Badge tone={status.tone}>{status.label}</Badge>} />

      {sp.created === "1" && (
        <div aria-live="polite">
          <Notice tone="success" title="Draft saved">
            Now upload a preview image and at least one file, then submit for review.
          </Notice>
        </div>
      )}
      {r.status === "changes_requested" && (
        <Notice tone="warning" title="Our reviewers asked for changes">
          {r.review_notes ? <p className="whitespace-pre-line">{r.review_notes}</p> : <p>Check your notifications for details, then resubmit.</p>}
        </Notice>
      )}

      <section aria-labelledby="uploads-heading" className="flex flex-col gap-4">
        <h2 id="uploads-heading" className="font-display text-xl font-semibold">
          Preview and files
        </h2>
        {(preview.error || files.error) && (
          <Notice tone="danger" title="We couldn't list your uploads">
            Reload the page. If it keeps happening, contact support.
          </Notice>
        )}
        <p className="max-w-2xl text-sm text-ink-2">
          Uploads are private: only you and DesignLike reviewers can see them. When a resource is approved our team publishes the preview and moves the files to protected
          storage for buyers.
        </p>
        <div className="grid gap-4 xl:grid-cols-2">
          <Uploader userId={user.id} resourceId={r.id} kind="preview" files={preview.files} editable />
          <Uploader userId={user.id} resourceId={r.id} kind="file" files={files.files} editable />
        </div>
      </section>

      <section aria-labelledby="details-heading" className="flex flex-col gap-4 border-t border-rule-soft pt-8">
        <h2 id="details-heading" className="sr-only">
          Details
        </h2>
        <ResourceForm resourceId={r.id} status={r.status} initial={initial} categories={categories} tags={tags} />
      </section>
    </div>
  );
}
