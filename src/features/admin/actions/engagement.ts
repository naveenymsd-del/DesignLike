"use server";

import { z } from "zod";
import { refresh } from "next/cache";
import { sendEmail } from "@/lib/email/send";
import { DENIED, adminAction, dbMessage, done, fail, formObject, invalid, logAudit, notifyUser, zCheckbox, zId, zOptionalText } from "../server";
import { REPORT_STATUSES, REVIEW_STATUSES, TICKET_PRIORITIES, TICKET_STATUSES, type ActionState } from "../types";

/* ----------------------------------------------------------------- reviews */

const reviewInput = z.object({ id: zId, status: z.enum(REVIEW_STATUSES) });

export async function moderateReviewAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = reviewInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { data: updated, error } = await ctx.db
    .from("reviews")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .neq("status", parsed.data.status)
    .select("id, user_id");
  if (error) return fail(dbMessage(error, "The review couldn't be updated."));
  const row = updated?.[0] as { id: string; user_id: string } | undefined;
  if (!row) return fail("This review already has that status. Reload the page.");
  await logAudit(ctx.db, ctx.admin.id, `review.${parsed.data.status}`, "review", row.id);
  if (parsed.data.status === "published") {
    await notifyUser(row.user_id, { title: "Your review is live", message: "Thanks for helping other designers choose.", type: "review" });
  }
  refresh();
  return done(parsed.data.status === "published" ? "Review published." : parsed.data.status === "hidden" ? "Review hidden from the public." : "Review moved back to pending.");
}

/* ----------------------------------------------------------------- reports */

const reportInput = z.object({
  id: zId,
  status: z.enum(REPORT_STATUSES),
  notes: zOptionalText(4000),
});

export async function updateReportAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = reportInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  if ((v.status === "resolved" || v.status === "dismissed") && !v.notes) {
    return fail("Record what you did (or why it was dismissed).", { notes: "Required when resolving or dismissing." });
  }
  const { data: updated, error } = await ctx.db
    .from("reports")
    .update({ status: v.status, resolution_notes: v.notes, reviewed_by: ctx.admin.id, reviewed_at: new Date().toISOString() })
    .eq("id", v.id)
    .select("id, user_id");
  if (error) return fail(dbMessage(error, "The report couldn't be updated."));
  const row = updated?.[0] as { id: string; user_id: string | null } | undefined;
  if (!row) return fail("This report no longer exists.");
  await logAudit(ctx.db, ctx.admin.id, `report.${v.status}`, "report", row.id, { notes: v.notes });
  if (row.user_id && (v.status === "resolved" || v.status === "dismissed")) {
    await notifyUser(row.user_id, {
      title: v.status === "resolved" ? "We acted on your report" : "We reviewed your report",
      message: v.status === "resolved" ? "Thanks for flagging it." : "We looked into it and didn't find a problem that needed action.",
      type: "system",
    });
  }
  refresh();
  return done(`Report marked ${v.status}.`);
}

/* ----------------------------------------------------------------- support */

const replyInput = z.object({
  ticketId: zId,
  body: z.string().trim().min(2, "Write a reply first.").max(10000, "Keep replies under 10,000 characters."),
  status: z.enum(TICKET_STATUSES).optional(),
  email: zCheckbox,
});

export async function staffReplyAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = replyInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;

  const { data: ticket } = await ctx.db.from("support_tickets").select("id, user_id, subject, status").eq("id", v.ticketId).maybeSingle();
  if (!ticket) return fail("This ticket no longer exists.");

  const { error } = await ctx.db.from("support_messages").insert({ ticket_id: v.ticketId, author_id: ctx.admin.id, body: v.body, is_staff: true });
  if (error) return fail(dbMessage(error, "The reply couldn't be sent."));
  // The touch_support_ticket trigger sets waiting_on_customer; apply an explicit choice afterwards.
  if (v.status && v.status !== "waiting_on_customer") {
    await ctx.db.from("support_tickets").update({ status: v.status }).eq("id", v.ticketId);
  }
  await logAudit(ctx.db, ctx.admin.id, "support.staff_reply", "support_ticket", v.ticketId, { status: v.status ?? "waiting_on_customer" });
  await notifyUser(ticket.user_id, { title: `New reply: ${ticket.subject}`, type: "support", link: `/dashboard/support/${ticket.id}` });

  let emailNote = "";
  if (v.email) {
    const { data: profile } = await ctx.db.from("profiles").select("email").eq("id", ticket.user_id).maybeSingle();
    if (profile?.email) {
      const r = await sendEmail({ to: profile.email, template: "support-response", data: { subject: ticket.subject } });
      if (!r.sent) emailNote = r.reason === "not_configured" ? " Email not sent: email isn't configured." : " Email failed to send.";
    } else emailNote = " Email not sent: the customer has no email address.";
  }
  refresh();
  return { ok: true, message: `Reply sent.${emailNote}` };
}

const ticketInput = z.object({
  ticketId: zId,
  status: z.enum(TICKET_STATUSES),
  priority: z.enum(TICKET_PRIORITIES),
  assignToMe: zCheckbox,
});

export async function updateTicketAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = ticketInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  const { data: updated, error } = await ctx.db
    .from("support_tickets")
    .update({ status: v.status, priority: v.priority, ...(v.assignToMe ? { assigned_to: ctx.admin.id } : {}) })
    .eq("id", v.ticketId)
    .select("id");
  if (error) return fail(dbMessage(error, "The ticket couldn't be updated."));
  if (!updated?.length) return fail("This ticket no longer exists.");
  await logAudit(ctx.db, ctx.admin.id, "support.ticket_updated", "support_ticket", v.ticketId, { status: v.status, priority: v.priority, assigned: v.assignToMe });
  refresh();
  return done("Ticket updated.");
}
