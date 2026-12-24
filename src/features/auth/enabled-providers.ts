import "server-only";
import { cacheLife } from "next/cache";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";
import { configuredAuthProviders, type SocialProvider } from "./config";

/**
 * Social providers to show on /sign-in: the ones listed in
 * NEXT_PUBLIC_AUTH_PROVIDERS that Supabase also reports as switched on
 * (GET /auth/v1/settings, a public endpoint). A provider listed in the env but
 * still off in Supabase would send people to a JSON error page, so it is hidden.
 * If the settings can't be read, the env list is trusted as is.
 */
export async function enabledSocialProviders(): Promise<SocialProvider[]> {
  const listed = configuredAuthProviders();
  if (listed.length === 0 || !isSupabaseConfigured()) return [];
  const external = await supabaseExternalProviders();
  if (!external) return listed;
  return listed.filter((p) => external[p] === true);
}

async function supabaseExternalProviders(): Promise<Record<string, boolean> | null> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(`${publicEnv.supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: publicEnv.supabaseKey },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { external?: Record<string, unknown> };
    if (!body.external || typeof body.external !== "object") return null;
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(body.external)) out[k] = v === true;
    return out;
  } catch {
    return null;
  }
}
