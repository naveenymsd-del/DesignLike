import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { updateReportAction } from "@/features/admin/actions/engagement";
import { adminPage, oneOf, pageFrom, personLabel, profilesById, rangeFor } from "@/features/admin/server";
import { REPORT_STATUSES, formatDateTime, statusLabel } from "@/features/admin/types";
import { AdminForm, SelectField, TextAreaField } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Reports" };

const reasons: Record<string, string> = {
  copyright: "Copyright",
  malware: "Malware",
  inappropriate: "Inappropriate",
  broken: "Broken",
  misleading: "Misleading",
  other: "Other",
};

interface Row {
  id: string;
  user_id: string | null;
  resource_id: string;
  reason: string;
  details: string | null;
  status: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  resolution_notes: string | null;
  created_at: string;
  resources: { title: string; status: string } | null;
}

export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const { db } = await adminPage("/admin/reports");
  const sp = await searchParams;
  const status = oneOf(REPORT_STATUSES, sp.status);
  const reason = oneOf(Object.keys(reasons) as [string, ...string[]], sp.reason);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db
    .from("reports")
    .select("id, user_id, resource_id, reason, details, status, reviewed_by, reviewed_at, resolution_notes, created_at, resources(title, status)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (status) query = query.eq("status", status);
  if (reason) query = query.eq("reason", reason);
  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Row[];
  const people = await profilesById(db, rows.flatMap((r) => [r.user_id, r.reviewed_by]));

  return (
    <>
      <DashHeader
        title="Reports"
        intro="Problems flagged by visitors. To take a resource down, open it and set its status to archived, then resolve the report here."
      />
      <FilterBar
        action="/admin/reports"
        fields={[
          { kind: "select", name: "status", label: "Status", value: status, options: REPORT_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) },
          { kind: "select", name: "reason", label: "Reason", value: reason, options: Object.entries(reasons).map(([value, label]) => ({ value, label })) },
        ]}
      />
      {error ? (
        <QueryError what="reports" />
      ) : rows.length === 0 ? (
        <EmptyState title="No reports" body="Nothing has been reported that matches this filter." />
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {reasons[r.reason] ?? r.reason}: <TextLink href={`/admin/resources/${r.resource_id}`}>{r.resources?.title ?? "Deleted resource"}</TextLink>
                    {r.resources && <span className="ml-2 align-middle"><StatusBadge value={r.resources.status} /></span>}
                  </p>
                  <p className="text-sm text-graphite">
                    Reported {formatDateTime(r.created_at)} by {r.user_id ? <TextLink href={`/admin/users/${r.user_id}`}>{personLabel(people.get(r.user_id))}</TextLink> : "a deleted account"}
                  </p>
                </div>
                <StatusBadge value={r.status} />
              </div>
              {r.details && <p className="whitespace-pre-line rounded-control bg-sheet-2 p-3 text-sm">{r.details}</p>}
              {r.reviewed_at && (
                <p className="text-sm text-graphite">
                  Last updated by {personLabel(people.get(r.reviewed_by ?? ""), "an admin")} on {formatDateTime(r.reviewed_at)}
                </p>
              )}
              <details className="rounded-control border border-rule-soft p-3" open={r.status === "open"}>
                <summary className="cursor-pointer text-sm font-medium">Update report</summary>
                <div className="mt-3">
                  <AdminForm action={updateReportAction} hidden={{ id: r.id }} submitLabel="Update report">
                    <div className="grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)]">
                      <SelectField name="status" label="Status" defaultValue={r.status} options={REPORT_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))} />
                      <TextAreaField name="notes" label="Resolution notes" defaultValue={r.resolution_notes ?? ""} maxLength={4000} className="min-h-20" hint="Required when resolving or dismissing. Internal only." />
                    </div>
                  </AdminForm>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {!error && <Pagination basePath="/admin/reports" params={{ status, reason }} page={page} total={count ?? 0} />}
    </>
  );
}
