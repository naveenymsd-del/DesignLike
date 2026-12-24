/**
 * Pure sign-in configuration helpers (no server or browser APIs), shared by the
 * sign-in page, the OAuth route and the unit tests.
 */
import { safeRedirectPath } from "@/lib/utils";

/** Social providers DesignLike knows how to render, in display order. */
export const SOCIAL_PROVIDERS = ["google", "apple", "facebook", "github"] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const PROVIDER_LABELS: Record<SocialProvider, string> = {
  google: "Google",
  apple: "Apple",
  facebook: "Facebook",
  github: "GitHub",
};

export function isSocialProvider(value: unknown): value is SocialProvider {
  return typeof value === "string" && (SOCIAL_PROVIDERS as readonly string[]).includes(value);
}

/**
 * Parses NEXT_PUBLIC_AUTH_PROVIDERS ("google,apple,facebook"). Case and spaces
 * are ignored, unknown names and duplicates are dropped, and the result keeps
 * DesignLike's display order. Empty or missing means no social buttons.
 */
export function parseAuthProviders(raw: string | null | undefined): SocialProvider[] {
  if (!raw) return [];
  const wanted = new Set(
    raw
      .split(/[\s,]+/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean),
  );
  return SOCIAL_PROVIDERS.filter((p) => wanted.has(p));
}

/** The providers listed in the environment (build-time public value). */
export function configuredAuthProviders(): SocialProvider[] {
  return parseAuthProviders(process.env.NEXT_PUBLIC_AUTH_PROVIDERS);
}

/** Auth pages are never a destination after signing in (that would loop). */
const AUTH_PATHS = ["/sign-in", "/sign-up", "/auth", "/forgot-password", "/reset-password", "/verify-email", "/account-suspended"];

function isAuthPath(path: string): boolean {
  const pathname = path.split(/[?#]/)[0];
  return AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Where to send someone after they sign in:
 * 1. an explicit, safe `next` (same-origin relative path, not an auth page);
 * 2. otherwise the same-site page they came from (Referer), so "Sign in" in the
 *    header brings them back to what they were looking at;
 * 3. otherwise the dashboard.
 */
export function resolveNextPath(next: string | null | undefined, referer?: string | null, host?: string | null): string {
  const explicit = safeRedirectPath(next, "");
  if (explicit && !isAuthPath(explicit)) return explicit;
  if (referer && host) {
    try {
      const url = new URL(referer);
      if (url.host === host) {
        const back = safeRedirectPath(url.pathname + url.search, "");
        if (back && !isAuthPath(back)) return back;
      }
    } catch {
      // Malformed Referer: ignore it.
    }
  }
  return "/dashboard";
}

/** `/sign-in?next=...`, omitting `next` when it is the default. */
export function signInHref(next: string): string {
  const safe = safeRedirectPath(next, "/dashboard");
  return safe === "/dashboard" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(safe)}`;
}

/** Seconds before "Resend code" is available again (Supabase's default per-address limit is 60 s). */
export const RESEND_COOLDOWN_SECONDS = 60;

/** Supabase email codes are 6 digits by default (configurable up to 10). */
export const OTP_PATTERN = /^\d{6,10}$/;
