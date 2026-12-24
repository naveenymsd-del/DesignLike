import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security/rate-limit";
import { safeRedirectPath } from "@/lib/utils";
import { configuredAuthProviders, isSocialProvider } from "@/features/auth/config";

/**
 * "Continue with Google / Apple / Facebook / GitHub" starts here. A plain link
 * (works without JavaScript and isn't a form post, so the CSP form-action rule
 * doesn't apply to the hop to the provider). Supabase builds the provider URL
 * and stores the PKCE verifier cookie; the provider returns to /auth/callback.
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const next = safeRedirectPath(sp.get("next"), "/dashboard");
  const back = (error: string) =>
    NextResponse.redirect(new URL(`/sign-in?error=${error}&next=${encodeURIComponent(next)}`, request.url));

  const provider = sp.get("provider");
  if (!isSocialProvider(provider) || !configuredAuthProviders().includes(provider)) return back("provider");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  if (!rateLimit(`oauth:${ip}`, 20, 60_000)) return back("busy");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(new URL("/sign-in", request.url));

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${request.nextUrl.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) return back("oauth");
  return NextResponse.redirect(data.url);
}
