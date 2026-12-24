import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";

/**
 * Google, Apple, Facebook and GitHub sign-in return here with a one-time `code`
 * (PKCE). Exchanging it sets the session cookie. If the person cancelled at the
 * provider, or the code is stale, they go back to /sign-in with a clear message.
 * `next` is restricted to same-origin relative paths.
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const next = safeRedirectPath(sp.get("next"), "/dashboard");
  const failed = (reason: string) =>
    NextResponse.redirect(new URL(`/sign-in?error=${reason}&next=${encodeURIComponent(next)}`, request.url));

  if (sp.get("error")) return failed(sp.get("error") === "access_denied" ? "cancelled" : "oauth");
  const code = sp.get("code");
  if (!code) return failed("oauth");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(new URL("/sign-in", request.url));

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return failed("oauth");
  return NextResponse.redirect(new URL(next, request.url));
}
