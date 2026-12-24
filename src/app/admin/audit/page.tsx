import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import type { AuditLogRow } from "@/types/database";
import { adminPage, firstParam, pageFrom, personLabel, profilesById, rangeFor, zId } from "@/features/admin/server";
import { formatDateTime } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Audit log" };

const ENTITY_TYPES = [
  "announcement", "blog_post", "category", "coupon", "creator_application", "order", "payout_request", "payout_settings",
  "profile", "refund_request", "report", "resource", "review", "site_setting", "support_ticket", "tag",
];

const clean = (s: string | undefined, max: number) => (s ?? "").replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, max);

export default async function AuditPage({ searchParams }: PageProps<"/admin/audit">) {
  const { db } = await adminPage("/admin/audit");
  const sp = await searchParams;
  const action = clean(firstParam(sp.action), 100);
  const entity = clean(firstParam(sp.entity), 60);
  const entityId = clean(firstParam(sp.entity_id), 200);
  const actorParam = firstParam(sp.actor);
  const actor = actorParam && zId.safeParse(actorParam).success ? actorParam : undefined;
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page, 50);

  let query = db.from("audit_logs").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(from, to);
  if (action) query = query.ilike("action", `${action}%`);
  if (entity) query = query.eq("entity_type", entity);
  if (entityId) query = query.eq("entity_id", entityId);
  if (actor) query = query.eq("actor_id", actor);
  const { data, count, error } = await query;
  const rows = (data ?? []) as AuditLogRow[];
  const people = await profilesById(db, rows.map((r) => r.actor_id));

  return (
    <>
      <DashHeader title="Audit log" intro="Append-only record of admin actions, payments and refunds. Entries can't be edited or deleted." />
      <FilterBar
        action="/admin/audit"
        hidden={{ actor }}
        fields={[
          { kind: "search", name: "action", label: "Action starts with", value: action, placeholder: "e.g. refund or profile.role" },
          { kind: "select", name: "entity", label: "Entity", value: entity, options: ENTITY_TYPES.map((e) => ({ value: e, label: e.replace(/_/g, " ") })) },
          { kind: "search", name: "entity_id", label: "Entity id", value: entityId },
        ]}
      />
      {error ? (
        <QueryError what="the audit log" />
      ) : rows.length === 0 ? (
        <EmptyState title="No entries" body="Nothing matches these filters." />
      ) : (
        <DataTable caption="Audit log entries">
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col">Actor</th>
              <th scope="col">Action</th>
              <th scope="col">Entity</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                <td>{r.actor_id ? personLabel(people.get(r.actor_id), "Deleted user") : "System"}</td>
                <td className="font-medium">{r.action}</td>
                <td>
                  {r.entity_type ?? "—"}
                  {r.entity_id && <span className="block break-all text-xs text-graphite">{r.entity_id}</span>}
                </td>
                <td>
                  {r.metadata && Object.keys(r.metadata as object).length ? (
                    <details>
                      <summary className="cursor-pointer text-sm text-cobalt">Show</summary>
                      <pre className="mt-2 max-w-md overflow-x-auto whitespace-pre-wrap break-all rounded-control bg-sheet-2 p-2 font-mono text-xs">{JSON.stringify(r.metadata, null, 2)}</pre>
                    </details>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/audit" params={{ action, entity, entity_id: entityId, actor }} page={page} total={count ?? 0} size={50} />}
    </>
  );
}
