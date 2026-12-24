/**
 * Environment access. Public values may be read anywhere; secrets only through
 * src/lib/env.server.ts, which is guarded by `server-only`.
 */

export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "",
  // The Supabase–Vercel integration syncs the key as NEXT_PUBLIC_SUPABASE_ANON_KEY.
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  paypalClientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

/** True when the Supabase project URL and publishable key are configured. */
export function isSupabaseConfigured(): boolean {
  return Boolean(publicEnv.supabaseUrl && publicEnv.supabaseKey);
}

/**
 * The free-resource sign-in gate. THE single switch for "free pieces need an account".
 *
 * - Supabase configured (URL + publishable key set): free code, prompts and
 *   files are released only to a signed-in, email-verified, active user.
 * - Supabase not configured: free pieces stay open to everyone, because there
 *   is no way to sign in and locking everyone out would be a dead end. Sign-in
 *   pages show their "needs configuration" state instead of a fake login.
 *
 * Setting the two env vars turns the gate on automatically; nothing else to flip.
 * Used by getAccess() (server) and by UI that needs to know whether to show the
 * sign-in prompt. See SECURITY.md, "Free resources and accounts".
 */
export function freeAccessRequiresSignIn(): boolean {
  return isSupabaseConfigured();
}
