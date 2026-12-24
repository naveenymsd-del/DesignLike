import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { DashHeader } from "@/components/dashboard/shell";
import { Notice } from "@/components/ui/notice";
import { fail, formatDateTime, shortId, userDb } from "@/features/dashboard/data";
import { TicketStatusBadge, ticketCategoryLabel } from "@/features/dashboard/status";
import { TicketReplyForm } from "@/features/dashboard/components/ticket-reply-form";
import { cn } from "@/lib/utils";
import type { SupportTicketCategory, SupportTicketStatus } from "@/types/database";

export const metadata: Metadata = { title: "Support request" };

interface Ticket {
  id: string;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  order_id: string | null;
  created_at: string;
}

export default async function TicketPage({ params }: PageProps<"/dashboard/support/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/support/${encodeURIComponent(id)}`);
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await userDb();

  const [ticket, messages] = await Promise.all([
    db.from("support_tickets").select("id, subject, category, status, order_id, created_at").eq("id", id).eq("user_id", user.id).maybeSingle<Ticket>(),
    db
      .from("support_messages")
      .select("id, body, is_staff, author_id, created_at")
      .eq("ticket_id", id)
      .order("created_at", { ascending: true })
      .returns<{ id: string; body: string; is_staff: boolean; author_id: string | null; created_at: string }[]>(),
  ]);
  if (ticket.error) fail("this support request", ticket.error);
  if (!ticket.data) notFound();
  if (messages.error) fail("the messages for this request", messages.error);
  const t = ticket.data;
  const thread = messages.data ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href="/dashboard/support" className="text-sm text-graphite underline-offset-4 hover:text-ink hover:underline">
          All requests
        </Link>
        <div className="mt-2">
          <DashHeader
            title={t.subject}
            intro={`${ticketCategoryLabel[t.category] ?? t.category}, opened ${formatDateTime(t.created_at)}${t.order_id ? `, about order ${shortId(t.order_id)}` : ""}`}
            actions={<TicketStatusBadge status={t.status} />}
          />
        </div>
      </div>

      <section aria-labelledby="thread-heading">
        <h2 id="thread-heading" className="sr-only">
          Conversation
        </h2>
        {thread.length === 0 ? (
          <p className="text-sm text-graphite">No messages on this request yet.</p>
        ) : (
          <ol className="flex flex-col gap-4">
            {thread.map((m) => {
              const mine = !m.is_staff && m.author_id === user.id;
              return (
                <li
                  key={m.id}
                  className={cn("max-w-2xl rounded-panel border p-5", m.is_staff ? "border-cobalt/20 bg-cobalt-wash" : "border-rule bg-sheet", mine && "sm:ml-auto")}
                >
                  <p className="text-sm font-medium">
                    {m.is_staff ? "DesignLike support" : mine ? "You" : "Customer"}
                    <span className="ml-2 font-normal text-graphite">{formatDateTime(m.created_at)}</span>
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-ink-2">{m.body}</p>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section aria-labelledby="reply-heading" className="rounded-panel border border-rule bg-sheet p-6">
        <h2 id="reply-heading" className="mb-4 font-display text-xl font-semibold">
          Reply
        </h2>
        {t.status === "closed" ? (
          <Notice tone="info" title="This request is closed">
            Replies are turned off for closed requests.{" "}
            <Link href="/dashboard/support#new-ticket" className="font-medium text-cobalt underline-offset-4 hover:underline">
              Open a new request
            </Link>{" "}
            if you still need help.
          </Notice>
        ) : (
          <>
            {t.status === "resolved" && <p className="mb-4 text-sm text-graphite">We marked this as resolved. Replying reopens it.</p>}
            <TicketReplyForm ticketId={t.id} />
          </>
        )}
      </section>
    </div>
  );
}
