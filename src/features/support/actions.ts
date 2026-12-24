"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authorize } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";

export interface SupportState {
  ok: boolean;
  message?: string;
}

const ticket = z.object({
  subject: z.string().trim().min(4, "Add a short subject.").max(120),
  message: z.string().trim().min(20, "Tell us a little more (at least 20 characters).").max(5000),
  category: z.enum(["order", "download", "refund", "creator", "account", "other"]).default("other"),
});

/** Creates a support ticket for the signed-in user (tickets are tied to accounts so we can reply in-app). */
export async function createTicketAction(_prev: SupportState, formData: FormData): Promise<SupportState> {
  const user = await authorize();
  if (!user) return { ok: false, message: "Sign in to open a support request, or email us directly." };
  if (!rateLimit(`ticket:${user.id}`, 5, 60 * 60_000)) return { ok: false, message: "You've opened several requests recently. Reply on an existing one instead." };
  const parsed = ticket.safeParse({ subject: formData.get("subject"), message: formData.get("message"), category: formData.get("category") ?? "other" });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Support requests need the database to be connected. Email us instead." };
  const { data, error } = await supabase
    .from("support_tickets")
    .insert({ user_id: user.id, subject: parsed.data.subject, category: parsed.data.category, status: "open", priority: "normal" })
    .select("id")
    .single();
  if (error || !data) return { ok: false, message: "We couldn't open the request. Try again." };
  await supabase.from("support_messages").insert({ ticket_id: data.id, author_id: user.id, body: parsed.data.message, is_staff: false });
  revalidatePath("/dashboard/support");
  return { ok: true, message: "Request opened. You'll find replies under Support in your dashboard." };
}

export async function replyTicketAction(_prev: SupportState, formData: FormData): Promise<SupportState> {
  const user = await authorize();
  if (!user) return { ok: false, message: "Sign in to reply." };
  const parsed = z.object({ ticketId: z.uuid(), body: z.string().trim().min(2).max(5000) }).safeParse({ ticketId: formData.get("ticketId"), body: formData.get("body") });
  if (!parsed.success) return { ok: false, message: "Write a reply first." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Not available." };
  // RLS: users can only add messages to their own tickets.
  const { error } = await supabase.from("support_messages").insert({ ticket_id: parsed.data.ticketId, author_id: user.id, body: parsed.data.body, is_staff: false });
  if (error) return { ok: false, message: "We couldn't send your reply." };
  // The touch_support_ticket trigger reopens the ticket when a customer replies.
  revalidatePath(`/dashboard/support/${parsed.data.ticketId}`);
  return { ok: true, message: "Reply sent." };
}
