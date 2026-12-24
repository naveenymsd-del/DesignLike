import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { ContactForm } from "@/features/support/contact-form";
import { fail, formatDateTime, userDb } from "@/features/dashboard/data";
import { TicketStatusBadge, ticketCategoryLabel as categoryLabel } from "@/features/dashboard/status";
import type { SupportTicketCategory, SupportTicketStatus } from "@/types/database";

export const metadata: Metadata = { title: "Support" };

export default async function SupportPage() {
  const user = await requireUser("/dashboard/support");
  const db = await userDb();
  const { data, error } = await db
    .from("support_tickets")
    .select("id, subject, category, status, last_message_at, created_at")
    .eq("user_id", user.id)
    .order("last_message_at", { ascending: false })
    .returns<{ id: string; subject: string; category: SupportTicketCategory; status: SupportTicketStatus; last_message_at: string; created_at: string }[]>();
  if (error) fail("your support requests", error);
  const tickets = data ?? [];

  return (
    <div className="flex flex-col gap-10">
      <DashHeader title="Support" intro="Your conversations with the DesignLike team. We reply within two working days." />

      <section aria-labelledby="tickets-heading">
        <h2 id="tickets-heading" className="mb-4 font-display text-xl font-semibold">
          Your requests
        </h2>
        {tickets.length === 0 ? (
          <EmptyState title="No requests yet" body="If something isn't working, open a request below and we'll reply here." />
        ) : (
          <ul className="divide-y divide-rule-soft rounded-panel border border-rule bg-sheet">
            {tickets.map((t) => (
              <li key={t.id} className="relative flex flex-col gap-2 p-4 transition-colors hover:bg-sheet-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="truncate font-medium">
                    <Link href={`/dashboard/support/${t.id}`} className="after:absolute after:inset-0 after:content-['']">
                      {t.subject}
                    </Link>
                  </h3>
                  <p className="text-sm text-graphite">
                    {categoryLabel[t.category] ?? t.category}, last update {formatDateTime(t.last_message_at)}
                  </p>
                </div>
                <TicketStatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="new-ticket" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="new-ticket" className="mb-1 font-display text-xl font-semibold">
          Open a request
        </h2>
        <p className="mb-5 text-sm text-ink-2">
          For an order, include the order reference from{" "}
          <Link href="/dashboard/purchases" className="text-cobalt underline-offset-4 hover:underline">
            Purchases
          </Link>
          . To ask for your money back, use the refund request in{" "}
          <Link href="/dashboard/billing" className="text-cobalt underline-offset-4 hover:underline">
            Billing
          </Link>
          .
        </p>
        <ContactForm />
      </section>
    </div>
  );
}
