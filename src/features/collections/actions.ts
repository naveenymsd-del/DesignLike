"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authorize } from "@/lib/auth/session";
import { slugify } from "@/lib/utils";

export type SaveResult = { status: "saved" | "removed" | "auth" | "unavailable" | "error" };

const slugSchema = z.string().regex(/^[a-z0-9-]{1,120}$/);

async function resourceId(supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>, slug: string) {
  const { data } = await supabase.from("resources").select("id").eq("slug", slug).eq("status", "published").maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

export async function toggleSaveAction(slug: string): Promise<SaveResult> {
  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) return { status: "error" };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unavailable" };
  const user = await authorize();
  if (!user) return { status: "auth" };

  const id = await resourceId(supabase, parsed.data);
  if (!id) return { status: "error" };

  const { data: existing } = await supabase
    .from("saved_resources")
    .select("id")
    .eq("user_id", user.id)
    .eq("resource_id", id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("saved_resources").delete().eq("id", existing.id);
    if (error) return { status: "error" };
    revalidatePath("/dashboard/saved");
    return { status: "removed" };
  }
  const { error } = await supabase.from("saved_resources").insert({ user_id: user.id, resource_id: id });
  if (error && error.code !== "23505") return { status: "error" };
  revalidatePath("/dashboard/saved");
  return { status: "saved" };
}

export interface CollectionFormState {
  ok: boolean;
  message?: string;
}

const collectionSchema = z.object({
  name: z.string().trim().min(2, "Name the collection.").max(60),
  description: z.string().trim().max(280).optional().default(""),
  visibility: z.enum(["private", "public"]).default("private"),
});

export async function createCollectionAction(_prev: CollectionFormState, formData: FormData): Promise<CollectionFormState> {
  const parsed = collectionSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility") ?? "private",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };
  const supabase = await createSupabaseServerClient();
  const user = await authorize();
  if (!supabase || !user) return { ok: false, message: "Sign in to create collections." };

  const base = slugify(parsed.data.name) || "collection";
  const { error } = await supabase.from("collections").insert({
    user_id: user.id,
    name: parsed.data.name,
    slug: `${base}-${crypto.randomUUID().slice(0, 6)}`,
    description: parsed.data.description,
    visibility: parsed.data.visibility,
  });
  if (error) return { ok: false, message: "We couldn't create the collection. Try again." };
  revalidatePath("/dashboard/collections");
  return { ok: true, message: `Created "${parsed.data.name}".` };
}

export async function addToCollectionAction(collectionId: string, slug: string): Promise<{ ok: boolean; message: string }> {
  const ids = z.object({ c: z.uuid(), s: slugSchema }).safeParse({ c: collectionId, s: slug });
  if (!ids.success) return { ok: false, message: "Invalid request." };
  const supabase = await createSupabaseServerClient();
  const user = await authorize();
  if (!supabase || !user) return { ok: false, message: "Sign in to use collections." };
  const id = await resourceId(supabase, ids.data.s);
  if (!id) return { ok: false, message: "That resource isn't available." };
  // RLS restricts inserts to collections the user owns.
  const { error } = await supabase.from("collection_items").insert({ collection_id: ids.data.c, resource_id: id });
  if (error && error.code !== "23505") return { ok: false, message: "We couldn't add it. Try again." };
  revalidatePath("/dashboard/collections");
  return { ok: true, message: "Added to collection." };
}
