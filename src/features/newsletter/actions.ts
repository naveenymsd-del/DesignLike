"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security/rate-limit";

export interface NewsletterState {
  ok: boolean;
  message: string;
}

export async function subscribeAction(_prev: NewsletterState | null, formData: FormData): Promise<NewsletterState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`newsletter:${ip}`, 5, 60_000)) return { ok: false, message: "Too many attempts. Try again in a minute." };

  const parsed = z.email().max(254).safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Subscriptions open once the database is connected." };

  // Insert-only RLS policy; duplicates are treated as success so we don't reveal who is subscribed.
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data.toLowerCase() });
  if (error && error.code !== "23505") return { ok: false, message: "We couldn't subscribe you. Try again later." };
  return { ok: true, message: "Subscribed. The next issue will reach your inbox." };
}
