"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authorize } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";
import { getResource } from "@/features/catalog/queries";
import { getAccess } from "@/features/entitlements/check";

export interface ReviewState {
  ok: boolean;
  message?: string;
}

export async function submitReviewAction(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const parsed = z
    .object({
      slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
      rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
      text: z.string().trim().max(1200, "Keep reviews under 1,200 characters.").optional().default(""),
    })
    .safeParse({ slug: formData.get("slug"), rating: formData.get("rating"), text: formData.get("text") ?? "" });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };

  const user = await authorize();
  const supabase = await createSupabaseServerClient();
  if (!user || !supabase) return { ok: false, message: "Sign in to review." };
  if (!rateLimit(`review:${user.id}`, 10, 60 * 60_000)) return { ok: false, message: "You've posted several reviews recently. Try again later." };

  const resource = await getResource(parsed.data.slug);
  if (!resource) return { ok: false, message: "That resource isn't available." };
  const access = await getAccess(resource);
  // Subscription access doesn't count: reviews for premium pieces come from buyers (the reviews RLS policy agrees).
  if (!access.entitled || access.reason === "subscription") return { ok: false, message: "Only people who bought this resource can review it." };

  const { data: row } = await supabase.from("resources").select("id").eq("slug", parsed.data.slug).maybeSingle();
  if (!row) return { ok: false, message: "That resource isn't available." };

  // Reviews are moderated: they start as pending and appear once approved.
  const { error } = await supabase.from("reviews").insert({
    user_id: user.id,
    resource_id: row.id,
    rating: parsed.data.rating,
    review_text: parsed.data.text || null,
    status: "pending",
  });
  if (error) return { ok: false, message: error.code === "23505" ? "You've already reviewed this resource." : "We couldn't save your review." };
  revalidatePath(`/resources/${parsed.data.slug}`);
  return { ok: true, message: "Thanks. Your review will appear after a quick moderation check." };
}
