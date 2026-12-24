import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SupportMessageRow, SupportTicketRow } from "@/types/database";
import { staffReplyAction, updateTicketAction } from "@/features/admin/actions/engagement";
import { adminPage, personLabel, profilesById, zId } from "@/features/admin/server";
import { TICKET_PRIORITIES, TICKET_STATUSES, formatDateTime, shortId, statusLabel } from "@/features/admin/types";
import { AdminForm, CheckboxField, SelectField, TextAreaField } from "@/features/admin/ui/form";
import { DefinitionList, Section, StatusBadge, TextLink } from "@/features/admin/ui/parts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Support ticket" };

export default async function TicketPage({ params }: PageProps<"/admin/support/[id]">) {
  const { id } = await params;
  const { db, user: me } = await adminPage(`/admin/support/${id}`);
  if (!zId.safeParse(id).success) notFound();
  const [{ data: t }, { data: msgs }] = await Promise.all([
    db.from("support_tickets").select("*").eq("id", id).maybeSingle(),
    db.from("support_messages").select("*").eq("ticket_id", id).order("created_at"),
  ]);
  if (!t) notFound();
  const ticket = t as SupportTicketRow;
  const messages = (msgs ?? []) as SupportMessageRow[];
  const people = await profilesById(db, [ticket.user_id, ticket.assigned_to, ...messages.map((m) => m.author_id)]);

  return (
    <>
      <DashHeader title={ticket.subject} actions={<LinkButton href="/admin/support" variant="outline" size="sm">Back to support</LinkButton>} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <Section title="Conversation">
            {messages.length === 0 ? (
              <p className="text-sm text-graphite">No messages yet.</p>
            ) : (
              <ol className="flex flex-col gap-3">
                {messages.map((m) => (
                  <li key={m.id} className={cn("rounded-control border p-4", m.is_staff ? "border-cobalt/20 bg-cobalt-wash" : "border-rule-soft bg-sheet-2")}>
                    <p className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium">{personLabel(people.get(m.author_id ?? ""), m.is_staff ? "DesignLike staff" : "Customer")}</span>
                      {m.is_staff && <Badge tone="cobalt">Staff</Badge>}
                      <span className="text-graphite">{formatDateTime(m.created_at)}</span>
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm">{m.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </Section>
          <Section title="Reply" intro="The customer sees this in their dashboard and gets an in-app notification.">
            <AdminForm action={staffReplyAction} hidden={{ ticketId: ticket.id }} submitLabel="Send reply" pendingLabel="Sending…" resetOnSuccess>
              <TextAreaField name="body" label="Message" required minLength={2} maxLength={10000} className="min-h-40" />
              <div className="grid gap-4 md:grid-cols-2">
                <SelectField
                  name="status"
                  label="Status after replying"
                  defaultValue="waiting_on_customer"
                  options={TICKET_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
                />
                <div className="flex items-end pb-2">
                  <CheckboxField name="email" label="Email the customer" defaultChecked />
                </div>
              </div>
            </AdminForm>
          </Section>
        </div>
        <div className="flex flex-col gap-6">
          <Section title="Details">
            <DefinitionList
              items={[
                { label: "Customer", value: <TextLink href={`/admin/users/${ticket.user_id}`}>{personLabel(people.get(ticket.user_id))}</TextLink> },
                { label: "Status", value: <StatusBadge value={ticket.status} /> },
                { label: "Category", value: statusLabel(ticket.category) },
                { label: "Order", value: ticket.order_id ? <TextLink href={`/admin/orders/${ticket.order_id}`}>{shortId(ticket.order_id)}</TextLink> : "None" },
                { label: "Assigned", value: ticket.assigned_to ? personLabel(people.get(ticket.assigned_to)) : "Unassigned" },
                { label: "Opened", value: formatDateTime(ticket.created_at) },
              ]}
            />
          </Section>
          <Section title="Manage">
            <AdminForm action={updateTicketAction} hidden={{ ticketId: ticket.id }} submitLabel="Update ticket">
              <SelectField name="status" label="Status" defaultValue={ticket.status} options={TICKET_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))} />
              <SelectField name="priority" label="Priority" defaultValue={ticket.priority} options={TICKET_PRIORITIES.map((s) => ({ value: s, label: statusLabel(s) }))} />
              <CheckboxField name="assignToMe" label="Assign to me" defaultChecked={ticket.assigned_to === me.id} hint="Unticking leaves the current assignee." />
            </AdminForm>
          </Section>
        </div>
      </div>
    </>
  );
}
