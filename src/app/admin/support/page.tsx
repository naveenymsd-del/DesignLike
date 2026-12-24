import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import type { SupportTicketRow } from "@/types/database";
import { adminPage, firstParam, oneOf, pageFrom, personLabel, profilesById, rangeFor, sanitizeSearch, zId } from "@/features/admin/server";
import { TICKET_PRIORITIES, TICKET_STATUSES, formatDateTime, statusLabel } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Support" };

export default async function SupportPage({ searchParams }: PageProps<"/admin/support">) {
  const { db } = await adminPage("/admin/support");
  const sp = await searchParams;
  const status = oneOf(TICKET_STATUSES, sp.status);
  const priority = oneOf(TICKET_PRIORITIES, sp.priority);
  const q = sanitizeSearch(firstParam(sp.q));
  const userParam = firstParam(sp.user);
  const user = userParam && zId.safeParse(userParam).success ? userParam : undefined;
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db.from("support_tickets").select("*", { count: "exact" }).order("last_message_at", { ascending: false }).range(from, to);
  if (status) query = query.eq("status", status);
  else if (!user) query = query.in("status", ["open", "waiting_on_customer"]);
  if (priority) query = query.eq("priority", priority);
  if (q) query = query.ilike("subject", `%${q}%`);
  if (user) query = query.eq("user_id", user);
  const { data, count, error } = await query;
  const rows = (data ?? []) as SupportTicketRow[];
  const people = await profilesById(db, rows.flatMap((r) => [r.user_id, r.assigned_to]));

  return (
    <>
      <DashHeader title="Support" intro="Customer tickets, most recent activity first. With no status filter, only open and waiting tickets are listed." />
      <FilterBar
        action="/admin/support"
        hidden={{ user }}
        fields={[
          { kind: "search", name: "q", label: "Subject", value: q },
          { kind: "select", name: "status", label: "Status", value: status, options: TICKET_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) },
          { kind: "select", name: "priority", label: "Priority", value: priority, options: TICKET_PRIORITIES.map((s) => ({ value: s, label: statusLabel(s) })) },
        ]}
      />
      {error ? (
        <QueryError what="support tickets" />
      ) : rows.length === 0 ? (
        <EmptyState title="No tickets" body="Nothing matches. Choose a status to see resolved and closed tickets." />
      ) : (
        <DataTable caption="Support tickets">
          <thead>
            <tr>
              <th scope="col">Subject</th>
              <th scope="col">Customer</th>
              <th scope="col">Status</th>
              <th scope="col">Priority</th>
              <th scope="col">Assigned</th>
              <th scope="col">Last message</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id}>
                <td>
                  <TextLink href={`/admin/support/${t.id}`}>{t.subject}</TextLink>
                  <p className="text-xs text-graphite">{statusLabel(t.category)}</p>
                </td>
                <td>{personLabel(people.get(t.user_id))}</td>
                <td><StatusBadge value={t.status} /></td>
                <td>{statusLabel(t.priority)}</td>
                <td>{t.assigned_to ? personLabel(people.get(t.assigned_to)) : "Unassigned"}</td>
                <td className="whitespace-nowrap">{formatDateTime(t.last_message_at)}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/support" params={{ q, status, priority, user }} page={page} total={count ?? 0} />}
    </>
  );
}
