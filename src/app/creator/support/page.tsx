import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { creatorDb, fail } from "@/features/creator/queries";
import { CreatorTicketForm } from "@/features/creator/ticket-form";
import { Section } from "@/features/creator/form-bits";
import { formatDate } from "@/lib/utils";
import type { SupportTicketCategory, SupportTicketStatus } from "@/types/database";

export const metadata: Metadata = { title: "Support" };

interface Ticket {
  id: string;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  last_message_at: string;
}

const STATUS: Record<SupportTicketStatus, { label: string; tone: "cobalt" | "warning" | "success" | "neutral" }> = {
  open: { label: "Open", tone: "cobalt" },
  waiting_on_customer: { label: "Waiting for you", tone: "warning" },
  resolved: { label: "Resolved", tone: "success" },
  closed: { label: "Closed", tone: "neutral" },
};

export default async function CreatorSupport() {
  const user = await requireRole("creator", "/creator/support");
  const db = await creatorDb();
  const { data, error } = await db
    .from("support_tickets")
    .select("id, subject, category, status, last_message_at")
    .eq("user_id", user.id)
    .order("last_message_at", { ascending: false })
    .limit(50)
    .returns<Ticket[]>();
  if (error) fail("your support requests", error);
  const tickets = data ?? [];

  return (
    <div className="flex flex-col gap-10">
      <DashHeader title="Support" intro="Questions about a submission, a review decision, earnings or payouts. We reply within two working days." />

      <Section title="Your requests">
        {tickets.length === 0 ? (
          <EmptyState title="No support requests" body="Requests you open appear here. Replies also show up in your notifications." />
        ) : (
          <DataTable caption="Your support requests">
            <thead>
              <tr>
                <th scope="col">Subject</th>
                <th scope="col">Status</th>
                <th scope="col">Last update</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td>
                    <Link href={`/dashboard/support/${t.id}`} className="font-medium hover:underline">
                      {t.subject}
                    </Link>
                  </td>
                  <td>
                    <Badge tone={STATUS[t.status].tone}>{STATUS[t.status].label}</Badge>
                  </td>
                  <td className="whitespace-nowrap text-graphite">{formatDate(t.last_message_at)}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>

      <Section title="Open a new request">
        <div className="max-w-2xl rounded-panel border border-rule bg-sheet p-6">
          <CreatorTicketForm />
        </div>
      </Section>
    </div>
  );
}
