import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import type { CreatorApplicationRow } from "@/types/database";
import { reviewApplicationAction } from "@/features/admin/actions/people";
import { adminPage, oneOf, pageFrom, personLabel, profilesById, rangeFor } from "@/features/admin/server";
import { APPLICATION_STATUSES, formatDateTime, statusLabel } from "@/features/admin/types";
import { CheckboxField, ConfirmAction, TextAreaField } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Creator applications" };

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  const { db } = await adminPage("/admin/applications");
  const sp = await searchParams;
  const status = oneOf(APPLICATION_STATUSES, sp.status) ?? (sp.status === undefined ? "pending" : undefined);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db
    .from("creator_applications")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: status === "pending" })
    .range(from, to);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as CreatorApplicationRow[];
  const people = await profilesById(db, rows.flatMap((r) => [r.user_id, r.reviewed_by]));

  return (
    <>
      <DashHeader title="Creator applications" intro="Approving an application turns a customer account into a creator account and notifies the applicant." />
      <FilterBar
        action="/admin/applications"
        fields={[{ kind: "select", name: "status", label: "Status", value: status, options: APPLICATION_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) }]}
      />
      {error ? (
        <QueryError what="applications" />
      ) : rows.length === 0 ? (
        <EmptyState title="No applications" body={status === "pending" ? "There are no applications waiting for review." : "No applications match this filter."} />
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((a) => {
            const person = people.get(a.user_id);
            return (
              <li key={a.id} className="flex flex-col gap-4 rounded-panel border border-rule bg-sheet p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold">
                      <TextLink href={`/admin/users/${a.user_id}`}>{personLabel(person)}</TextLink>
                    </h2>
                    <p className="text-sm text-graphite">Applied {formatDateTime(a.created_at)}{person ? `, currently ${person.role}` : ""}</p>
                  </div>
                  <StatusBadge value={a.status} />
                </div>
                <dl className="grid gap-3 text-sm md:grid-cols-2">
                  <div>
                    <dt className="text-graphite">Portfolio</dt>
                    <dd>
                      {a.portfolio_url ? (
                        <a href={a.portfolio_url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-cobalt underline-offset-4 hover:underline">
                          {a.portfolio_url}
                        </a>
                      ) : (
                        "Not provided"
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-graphite">Specialties</dt>
                    <dd className="mt-1 flex flex-wrap gap-1">{a.specialties.length ? a.specialties.map((s) => <Badge key={s}>{s}</Badge>) : "None listed"}</dd>
                  </div>
                  <div className="md:col-span-2">
                    <dt className="text-graphite">Experience</dt>
                    <dd className="whitespace-pre-line">{a.experience || "Not provided"}</dd>
                  </div>
                  <div className="md:col-span-2">
                    <dt className="text-graphite">Message</dt>
                    <dd className="whitespace-pre-line">{a.message || "Not provided"}</dd>
                  </div>
                  {a.status !== "pending" && (
                    <div className="md:col-span-2">
                      <dt className="text-graphite">Review</dt>
                      <dd>
                        {statusLabel(a.status)} by {personLabel(people.get(a.reviewed_by ?? ""), "an admin")} on {formatDateTime(a.reviewed_at)}
                        {a.review_notes ? `: ${a.review_notes}` : ""}
                      </dd>
                    </div>
                  )}
                </dl>
                {a.status === "pending" && (
                  <div className="flex flex-wrap gap-2">
                    <ConfirmAction
                      action={reviewApplicationAction}
                      hidden={{ id: a.id, decision: "approved" }}
                      triggerLabel="Approve"
                      triggerVariant="ink"
                      title="Approve this creator?"
                      description="Their account becomes a creator account and they can submit resources for review."
                      confirmLabel="Approve application"
                      confirmVariant="primary"
                    >
                      <TextAreaField name="notes" label="Internal note (optional)" maxLength={2000} className="min-h-20" />
                      <CheckboxField name="email" label="Email the applicant" defaultChecked />
                    </ConfirmAction>
                    <ConfirmAction
                      action={reviewApplicationAction}
                      hidden={{ id: a.id, decision: "rejected" }}
                      triggerLabel="Reject"
                      title="Reject this application?"
                      description="The applicant sees your notes and can apply again later."
                      confirmLabel="Reject application"
                    >
                      <TextAreaField name="notes" label="Reason (shared with the applicant)" required minLength={10} maxLength={2000} />
                      <CheckboxField name="email" label="Email the applicant" defaultChecked />
                    </ConfirmAction>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!error && <Pagination basePath="/admin/applications" params={{ status }} page={page} total={count ?? 0} />}
    </>
  );
}
