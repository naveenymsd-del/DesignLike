import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { moderateReviewAction } from "@/features/admin/actions/engagement";
import { adminPage, oneOf, pageFrom, personLabel, profilesById, rangeFor } from "@/features/admin/server";
import { REVIEW_STATUSES, formatDateTime, statusLabel } from "@/features/admin/types";
import { AdminForm } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Reviews" };

interface Row {
  id: string;
  user_id: string;
  resource_id: string;
  rating: number;
  review_text: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  resources: { title: string } | null;
}

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  const { db } = await adminPage("/admin/reviews");
  const sp = await searchParams;
  const status = oneOf(REVIEW_STATUSES, sp.status) ?? (sp.status === undefined ? "pending" : undefined);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db
    .from("reviews")
    .select("id, user_id, resource_id, rating, review_text, status, created_at, updated_at, resources(title)", { count: "exact" })
    .order("updated_at", { ascending: status === "pending" })
    .range(from, to);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Row[];
  const people = await profilesById(db, rows.map((r) => r.user_id));

  return (
    <>
      <DashHeader title="Reviews" intro="New and edited reviews wait here until you publish them. Hidden reviews stay on record but aren't shown." />
      <FilterBar action="/admin/reviews" fields={[{ kind: "select", name: "status", label: "Status", value: status, options: REVIEW_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) }]} />
      {error ? (
        <QueryError what="reviews" />
      ) : rows.length === 0 ? (
        <EmptyState title="No reviews here" body={status === "pending" ? "No reviews are waiting for moderation." : "No reviews match this filter."} />
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    <span aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}<span className="text-rule">{"★".repeat(5 - r.rating)}</span></span>{" "}
                    on <TextLink href={`/admin/resources/${r.resource_id}`}>{r.resources?.title ?? "a resource"}</TextLink>
                  </p>
                  <p className="text-sm text-graphite">
                    By <TextLink href={`/admin/users/${r.user_id}`}>{personLabel(people.get(r.user_id))}</TextLink>, {formatDateTime(r.updated_at)}
                  </p>
                </div>
                <StatusBadge value={r.status} />
              </div>
              <p className="whitespace-pre-line text-sm">{r.review_text || <span className="text-graphite">Rating only, no text.</span>}</p>
              <div className="flex flex-wrap gap-2">
                {r.status !== "published" && <AdminForm action={moderateReviewAction} hidden={{ id: r.id, status: "published" }} submitLabel="Publish" pendingLabel="Publishing…" inline />}
                {r.status !== "hidden" && <AdminForm action={moderateReviewAction} hidden={{ id: r.id, status: "hidden" }} submitLabel="Reject and hide" pendingLabel="Hiding…" submitVariant="outline" inline />}
                {r.status === "hidden" && <AdminForm action={moderateReviewAction} hidden={{ id: r.id, status: "pending" }} submitLabel="Move back to pending" pendingLabel="Moving…" submitVariant="ghost" inline />}
              </div>
            </li>
          ))}
        </ul>
      )}
      {!error && <Pagination basePath="/admin/reviews" params={{ status }} page={page} total={count ?? 0} />}
    </>
  );
}
