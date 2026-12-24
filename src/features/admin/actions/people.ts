"use server";

import { z } from "zod";
import { refresh } from "next/cache";
import { sendEmail } from "@/lib/email/send";
import { DENIED, adminAction, dbMessage, done, fail, formObject, invalid, logAudit, notifyUser, zCheckbox, zId } from "../server";
import { ROLES, type ActionState } from "../types";

/* ---------------------------------------------------------- applications */

const review = z.object({
  id: zId,
  decision: z.enum(["approved", "rejected"]),
  notes: z.string().trim().max(2000, "Keep notes under 2,000 characters.").default(""),
  email: zCheckbox,
});

/**
 * Uses review_creator_application(): SECURITY DEFINER, granted to
 * `authenticated`, checks is_admin() against auth.uid(). It must run with the
 * admin's own session (the service role has no auth.uid()). The function
 * updates the application, promotes the user, notifies them and writes the
 * audit entry in one transaction.
 */
export async function reviewApplicationAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = review.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  if (v.decision === "rejected" && v.notes.length < 10) return fail("Add a short reason so the applicant knows what to improve.", { notes: "At least 10 characters." });

  const { data: app } = await ctx.db.from("creator_applications").select("user_id").eq("id", v.id).maybeSingle();
  if (!app) return fail("This application no longer exists.");

  const { error } = await ctx.db.rpc("review_creator_application", { p_application_id: v.id, p_decision: v.decision, p_notes: v.notes || null });
  if (error) return fail(dbMessage(error, "The decision couldn't be saved."));

  let emailNote = "";
  if (v.email) {
    const { data: profile } = await ctx.db.from("profiles").select("email").eq("id", app.user_id).maybeSingle();
    if (profile?.email) {
      const r = await sendEmail({
        to: profile.email,
        template: "creator-application-decision",
        data: { approved: v.decision === "approved", notes: v.notes || null },
      });
      if (!r.sent) emailNote = r.reason === "not_configured" ? " Email not sent: email isn't configured." : " Email failed to send.";
    } else emailNote = " Email not sent: the applicant has no email address.";
  }
  refresh();
  return done(`Application ${v.decision}. The applicant was notified in-app.${emailNote}`);
}

/* ------------------------------------------------------------------ users */

const roleChange = z.object({ userId: zId, role: z.enum(ROLES, "Choose a role.") });

export async function changeRoleAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = roleChange.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { userId, role } = parsed.data;
  if (userId === ctx.admin.id) return fail("You can't change your own role. Ask another admin to do it.");

  const { data: before } = await ctx.db.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (!before) return fail("This user no longer exists.");
  if (before.role === role) return fail(`This user is already a ${role}.`);

  const { data: updated, error } = await ctx.db.from("profiles").update({ role }).eq("id", userId).select("id");
  if (error) return fail(dbMessage(error, "The role couldn't be changed."));
  if (!updated?.length) return fail("The role wasn't changed. Your account may no longer have admin rights.");
  await logAudit(ctx.db, ctx.admin.id, "profile.role_changed", "profile", userId, { from: before.role, to: role });
  await notifyUser(userId, {
    title: "Your account role changed",
    message: `Your DesignLike account is now a ${role} account.`,
    type: "system",
    link: role === "creator" ? "/creator" : "/dashboard",
  });
  refresh();
  return done(`Role changed from ${before.role} to ${role}.`);
}

const statusChange = z.object({
  userId: zId,
  status: z.enum(["active", "suspended"]),
  reason: z.string().trim().max(500, "Keep the reason under 500 characters.").default(""),
});

export async function changeAccountStatusAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = statusChange.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { userId, status, reason } = parsed.data;
  if (userId === ctx.admin.id) return fail("You can't suspend or reactivate your own account.");
  if (status === "suspended" && reason.length < 5) return fail("Record why the account is being suspended.", { reason: "Add a reason (at least 5 characters)." });

  const { data: before } = await ctx.db.from("profiles").select("status").eq("id", userId).maybeSingle();
  if (!before) return fail("This user no longer exists.");
  if (before.status === status) return fail(`This account is already ${status}.`);

  const { data: updated, error } = await ctx.db.from("profiles").update({ status }).eq("id", userId).select("id");
  if (error) return fail(dbMessage(error, "The account status couldn't be changed."));
  if (!updated?.length) return fail("The status wasn't changed. Your account may no longer have admin rights.");
  await logAudit(ctx.db, ctx.admin.id, status === "suspended" ? "profile.suspended" : "profile.reactivated", "profile", userId, { reason: reason || null });
  refresh();
  return done(status === "suspended" ? "Account suspended. The user loses access on their next request." : "Account reactivated.");
}
