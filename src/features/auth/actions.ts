"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";
import { publicEnv } from "@/lib/env";
import { rateLimit } from "@/lib/security/rate-limit";

export interface AuthState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Passwordless sign-in: the address the link/code was sent to (step two of the form). */
  sentTo?: string;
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

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!rateLimit(await clientKey("sign-in"), 10, 60_000)) return { ok: false, message: "Too many attempts. Wait a minute and try again." };
  const parsed = z.object({ email, password: z.string().min(1, "Enter your password.") }).safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") return { ok: false, message: "Confirm your email first. Check your inbox for the verification link." };
    return { ok: false, message: "Email or password is incorrect." };
  }
  redirect(safeRedirectPath(String(formData.get("next") ?? ""), "/dashboard"));
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!rateLimit(await clientKey("sign-up"), 5, 60_000)) return { ok: false, message: "Too many attempts. Wait a minute and try again." };
  const parsed = z
    .object({
      displayName: z.string().trim().min(2, "Enter your name.").max(60),
      email,
      password,
      terms: z.literal("on", { error: "Accept the terms to create an account." }),
    })
    .safeParse({
      displayName: formData.get("displayName"),
      email: formData.get("email"),
      password: formData.get("password"),
      terms: formData.get("terms"),
    });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  // New accounts land on onboarding unless they came from somewhere specific (e.g. the creator application).
  const next = safeRedirectPath(String(formData.get("next") ?? ""), "/onboarding");
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // display_name is a convenience copy only. Roles are never read from user metadata.
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${await origin()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    if (error.code === "weak_password") return { ok: false, fieldErrors: { password: "Choose a stronger password." } };
    return { ok: false, message: "We couldn't create the account. Try again, or sign in if you already have one." };
  }
  if (data.session) redirect(next);
  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
}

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

/* ---------------------------------------------------------- passwordless */

/** Supabase's own email throttle (per project) is reported honestly, not as a generic failure. */
function otpErrorMessage(error: { code?: string; status?: number }): string {
  if (error.code === "over_email_send_rate_limit" || error.status === 429) {
    return "Too many sign-in emails were sent recently. Wait a minute, then ask for a new link.";
  }
  if (error.code === "otp_disabled" || error.code === "email_provider_disabled") {
    return "Email sign-in links are turned off for this site. Sign in with your password instead.";
  }
  return "We couldn't send the email. Check the address and try again.";
}

/**
 * Step one: email a magic link (and a 6-digit code, when the Supabase email
 * template includes {{ .Token }}). Creates the account on first use; following
 * the link or entering the code confirms the address. No password involved.
 */
export async function emailLinkAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!rateLimit(await clientKey("email-link"), 5, 60_000)) return { ok: false, message: "Too many requests. Wait a minute and try again." };
  const parsed = z.object({ email }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };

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
  if (error) return { ok: false, message: otpErrorMessage(error) };
  return { ok: true, sentTo: parsed.data.email, message: `We sent a sign-in link to ${parsed.data.email}.` };
}

/** Step two (optional): the 6-digit code from the same email, for when the link opens on another device. */
export async function verifyEmailCodeAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const sentTo = String(formData.get("email") ?? "");
  if (!rateLimit(await clientKey("email-code"), 10, 60_000)) return { ok: false, sentTo, message: "Too many attempts. Wait a minute and try again." };
  const parsed = z
    .object({ email, token: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from the email.") })
    .safeParse({ email: sentTo, token: formData.get("token") });
  if (!parsed.success) return { ok: false, sentTo, fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return notConfigured;

  const { error } = await supabase.auth.verifyOtp({ email: parsed.data.email, token: parsed.data.token, type: "email" });
  if (error) {
    if (error.status === 429) return { ok: false, sentTo, message: "Too many attempts. Wait a minute and try again." };
    return { ok: false, sentTo, fieldErrors: { token: "That code is wrong or has expired. Ask for a new link." } };
  }
  redirect(safeRedirectPath(String(formData.get("next") ?? ""), "/dashboard"));
}
