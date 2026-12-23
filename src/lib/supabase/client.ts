"use client";

import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";

/** Browser client with the publishable key only. RLS is the security boundary. */
export function createSupabaseBrowserClient() {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseKey);
}
