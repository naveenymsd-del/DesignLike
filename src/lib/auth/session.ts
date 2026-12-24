import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Role = "customer" | "creator" | "admin";
export type AccountStatus = "active" | "suspended";

export interface SessionUser {
  id: string;
  email: string;
  displayName: string | null;
  username: string | null;
  avatarUrl: string | null;
  role: Role;
  status: AccountStatus;
  /** True once Supabase has confirmed the email address (email_confirmed_at is set). */
  emailVerified: boolean;
}

/**
 * Returns the verified current user with their role read from the database.
 * The role is NEVER taken from the client, a cookie, or user-editable metadata:
 * it comes from public.profiles.role, which only admins (or the bootstrap
 * procedure in supabase/migrations) can change.
 */
export const getSessionUser = cache(async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, username, avatar_url, role, status")
    .eq("id", auth.user.id)
    .maybeSingle();

  return {
    id: auth.user.id,
    email: auth.user.email ?? "",
    displayName: profile?.display_name ?? null,
    username: profile?.username ?? null,
    avatarUrl: profile?.avatar_url ?? null,
    role: (profile?.role as Role | undefined) ?? "customer",
    status: (profile?.status as AccountStatus | undefined) ?? "active",
    emailVerified: Boolean(auth.user.email_confirmed_at),
  };
});

/** For pages: redirect to sign-in when signed out; suspended accounts are sent to a notice page. */
export async function requireUser(nextPath = "/dashboard"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  if (user.status === "suspended") redirect("/account-suspended");
  return user;
}

const rank: Record<Role, number> = { customer: 0, creator: 1, admin: 2 };

/** For pages: require at least the given role. Admins pass creator checks. */
export async function requireRole(role: Role, nextPath: string): Promise<SessionUser> {
  const user = await requireUser(nextPath);
  if (rank[user.role] < rank[role]) redirect(role === "creator" ? "/creators/apply" : "/dashboard?denied=1");
  return user;
}

/** For server actions and route handlers: returns null instead of redirecting. */
export async function authorize(role: Role = "customer"): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user || user.status === "suspended") return null;
  return rank[user.role] >= rank[role] ? user : null;
}
