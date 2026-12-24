"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";
import { publicEnv } from "@/lib/env";
import { rateLimit } from "@/lib/security/rate-limit";
import { OTP_PATTERN } from "./config";

export interface AuthState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Email code sign-in: the address the code was sent to (or, after a failed send, the address typed). */
  sentTo?: string;
  /** Set on every successful send (step two shows only then) and restarts the resend countdown. */
  sendId?: string;
}

const email = z.email("Enter a valid email address.").max(254);
const password = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(128, "Use at most 128 characters.");

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

async function clientKey(scope: string): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  return `${scope}:${ip}`;
}

async function origin(): Promise<string> {
  const h = await headers();
  return h.get("origin") || publicEnv.siteUrl;
}

const notConfigured: AuthState = {
  ok: false,
  message: "Accounts are not available yet: Supabase is not configured on this deployment.",
};

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

export async function forgotPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!rateLimit(await clientKey("forgot"), 5, 60_000)) return { ok: false, message: "Too many requests. Wait a minute and try again." };
  const parsed = z.object({ email }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await origin()}/auth/confirm?next=/reset-password`,
  });
  // Same response whether or not the account exists, to avoid account enumeration.
  return { ok: true, message: "If an account exists for that email, a reset link is on its way." };
}

export async function resetPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z
    .object({ password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "Passwords don't match.", path: ["confirm"] })
    .safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, message: "Your reset link has expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: "We couldn't update your password. Request a new reset link." };
  redirect("/dashboard?password=updated");
}


/* ---------------------------------------------------- email code sign-in */

/** Supabase's own errors, reported honestly rather than as a generic failure. */
function sendErrorMessage(error: { code?: string; status?: number }): string {
  if (error.code === "over_email_send_rate_limit" || error.status === 429) {
    return "Too many sign-in emails were sent recently. Wait a minute, then ask for a new code.";
  }
  if (error.code === "otp_disabled" || error.code === "email_provider_disabled") {
    return "Email sign-in is turned off for this site right now. Use one of the other options above.";
  }
  if (error.code === "signup_disabled") {
    return "New accounts are paused right now. If you already have an account, use the email you signed up with.";
  }
  if (error.code === "email_address_invalid") return "That email address can't receive mail. Check it and try again.";
  return "We couldn't send the email. Check the address and try again.";
}

/**
 * Step one: email a sign-in code. Creates the account on first use, so sign-in
 * and sign-up are the same step. The same email carries a link to
 * /auth/confirm, which signs in too (Supabase's default template sends only the
 * link until the template includes {{ .Token }}). No password involved.
 */
export async function sendCodeAction(prev: AuthState, formData: FormData): Promise<AuthState> {
  const resend = formData.get("resend") === "1";
  const typed = String(formData.get("email") ?? "").trim().slice(0, 254);
  // A failed resend stays on step two; a failed first send keeps the typed address in the field.
  const keep = resend ? { sentTo: prev.sentTo, sendId: prev.sendId } : { sentTo: typed };
  if (!rateLimit(await clientKey("email-code-send"), 5, 60_000)) {
    return { ok: false, ...keep, message: "Too many requests. Wait a minute and try again." };
  }
  const parsed = z.object({ email }).safeParse({ email: typed });
  if (!parsed.success) return { ok: false, ...keep, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  const next = safeRedirectPath(String(formData.get("next") ?? ""), "/dashboard");
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${await origin()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { ok: false, ...keep, message: sendErrorMessage(error) };
  return {
    ok: true,
    sentTo: parsed.data.email,
    sendId: crypto.randomUUID(),
    message: resend ? `We sent a new code to ${parsed.data.email}.` : undefined,
  };
}

/** Step two: the code from that email. Verifying it confirms the address and signs in. */
export async function verifyCodeAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!rateLimit(await clientKey("email-code-verify"), 10, 60_000)) return { ok: false, message: "Too many attempts. Wait a minute and try again." };
  const parsed = z
    .object({ email, token: z.string().regex(OTP_PATTERN, "Enter the 6-digit code from the email.") })
    .safeParse({ email: formData.get("email"), token: String(formData.get("token") ?? "").replace(/\s+/g, "") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  const { error } = await supabase.auth.verifyOtp({ email: parsed.data.email, token: parsed.data.token, type: "email" });
  if (error) {
    if (error.status === 429) return { ok: false, message: "Too many attempts. Wait a minute and try again." };
    if (error.code === "otp_expired") {
      return { ok: false, fieldErrors: { token: "That code is wrong or has expired. Check the newest email, or send a new code." } };
    }
    return { ok: false, fieldErrors: { token: "That code didn't work. Check the newest email, or send a new code." } };
  }
  redirect(safeRedirectPath(String(formData.get("next") ?? ""), "/dashboard"));
}
