"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authorize } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security/rate-limit";
import { getCatalog } from "@/features/catalog/queries";
import { creators } from "@/content/creators";
import { addToCollectionAction } from "@/features/collections/actions";

export interface FormState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Submitted text values, returned on failure so the form can keep what the user typed. */
  values?: Record<string, string>;
}

/** Attaches the submitted text fields to a failed result (React resets forms after an action). */
function keep(state: FormState, formData: FormData, keys: string[]): FormState {
  if (state.ok) return state;
  const values: Record<string, string> = {};
  for (const k of keys) {
    const v = formData.get(k);
    if (typeof v === "string") values[k] = v;
  }
  return { ...state, values };
}

const SIGNED_OUT: FormState = { ok: false, message: "Your session has ended. Sign in again and retry." };
const NO_DB: FormState = { ok: false, message: "This needs the database to be connected." };

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Empty form fields become null so optional columns are cleared rather than stored as "". */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((v) => (v === "" ? null : v));

const optionalUrl = (message: string) =>
  z
    .string()
    .trim()
    .max(2048, "Use a shorter link (2048 characters at most).")
    .refine((v) => v === "" || /^https?:\/\/[^\s/$.?#][^\s]*$/i.test(v), message)
    .transform((v) => (v === "" ? null : v));

const usernameSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{3,32}$/, "Use 3–32 letters, numbers, hyphens or underscores.");

const displayNameSchema = z.string().trim().min(1, "Add the name you'd like to be shown.").max(80, "Use 80 characters at most.");

const RESERVED = new Set(["admin", "administrator", "designlike", "support", "help", "staff", "moderator", "root", "system", "api", "dashboard", "creator", "creators"]);

/**
 * Usernames double as creator handles in parts of the app, so a customer must
 * never be able to take a creator's slug (or a reserved word). Case-insensitive.
 */
async function usernameBlocked(username: string, current: string | null): Promise<boolean> {
  const lower = username.toLowerCase();
  if (current && current.toLowerCase() === lower) return false;
  if (RESERVED.has(lower)) return true;
  if (creators.some((c) => c.slug.toLowerCase() === lower)) return true;
  const { resources } = await getCatalog();
  return resources.some((r) => r.creator.slug.toLowerCase() === lower);
}

/* ------------------------------------------------------------------ profile */

const profileSchema = z.object({
  display_name: displayNameSchema,
  username: z.union([z.literal(""), usernameSchema]).transform((v) => (v === "" ? null : v)),
  bio: optionalText(2000, "Keep your bio under 2000 characters."),
  website: optionalUrl("Enter a full link starting with https://"),
  avatar_url: optionalUrl("Enter a full image link starting with https://"),
});

export async function updateProfileAction(prev: FormState, formData: FormData): Promise<FormState> {
  return keep(await updateProfile(prev, formData), formData, ["display_name", "username", "bio", "website", "avatar_url"]);
}

async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await authorize();
  if (!user) return SIGNED_OUT;
  if (!rateLimit(`profile:${user.id}`, 20, 10 * 60_000)) return { ok: false, message: "Too many changes in a short time. Wait a few minutes and try again." };

  const parsed = profileSchema.safeParse({
    display_name: formData.get("display_name") ?? "",
    username: formData.get("username") ?? "",
    bio: formData.get("bio") ?? "",
    website: formData.get("website") ?? "",
    avatar_url: formData.get("avatar_url") ?? "",
  });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  if (parsed.data.username && (await usernameBlocked(parsed.data.username, user.username))) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: { username: "That username isn't available. Try another." } };
  }

  const db = await createSupabaseServerClient();
  if (!db) return NO_DB;
  // Only profile fields: role, status and email are never sent (the DB trigger rejects them anyway).
  const { error } = await db.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Check the highlighted fields.", fieldErrors: { username: "That username is taken. Try another." } };
    console.error("[dashboard] profile update failed", error.code);
    return { ok: false, message: "We couldn't save your profile. Try again." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Profile saved." };
}

const onboardingSchema = z.object({ display_name: displayNameSchema, username: usernameSchema });

export async function completeOnboardingAction(prev: FormState, formData: FormData): Promise<FormState> {
  return keep(await completeOnboarding(prev, formData), formData, ["display_name", "username"]);
}

async function completeOnboarding(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await authorize();
  if (!user) return SIGNED_OUT;
  const parsed = onboardingSchema.safeParse({ display_name: formData.get("display_name") ?? "", username: formData.get("username") ?? "" });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  if (await usernameBlocked(parsed.data.username, user.username)) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: { username: "That username isn't available. Try another." } };
  }
  const db = await createSupabaseServerClient();
  if (!db) return NO_DB;
  const { error } = await db
    .from("profiles")
    .update({ ...parsed.data, onboarded_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Check the highlighted fields.", fieldErrors: { username: "That username is taken. Try another." } };
    console.error("[onboarding] profile update failed", error.code);
    return { ok: false, message: "We couldn't save your details. Try again." };
  }
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard?welcome=1");
}

const passwordSchema = z
  .object({
    password: z.string().min(10, "Use at least 10 characters.").max(128, "Use at most 128 characters."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match.", path: ["confirm"] });

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await authorize();
  if (!user) return SIGNED_OUT;
  if (!rateLimit(`password:${user.id}`, 5, 15 * 60_000)) return { ok: false, message: "Too many attempts. Wait 15 minutes and try again." };
  const parsed = passwordSchema.safeParse({ password: formData.get("password") ?? "", confirm: formData.get("confirm") ?? "" });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const db = await createSupabaseServerClient();
  if (!db) return NO_DB;
  const { error } = await db.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { ok: false, fieldErrors: { password: "Choose a password different from your current one." } };
    if (error.code === "weak_password") return { ok: false, fieldErrors: { password: "That password is too easy to guess. Try a longer one." } };
    if (error.code === "reauthentication_needed")
      return { ok: false, message: "For security, sign out and sign in again, then change your password. Or use the reset link instead." };
    return { ok: false, message: "We couldn't change your password. Sign in again and retry, or use the reset link." };
  }
  return { ok: true, message: "Password changed. Use it next time you sign in." };
}

/* -------------------------------------------------------------- collections */

const collectionUpdateSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(2, "Name the collection (2 characters or more).").max(60, "Use 60 characters at most."),
  description: optionalText(280, "Keep the description under 280 characters."),
  visibility: z.enum(["private", "public"]),
});

export async function updateCollectionAction(prev: FormState, formData: FormData): Promise<FormState> {
  return keep(await updateCollection(prev, formData), formData, ["name", "description", "visibility"]);
}

async function updateCollection(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await authorize();
  if (!user) return SIGNED_OUT;
  const parsed = collectionUpdateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility") ?? "private",
  });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const db = await createSupabaseServerClient();
  if (!db) return NO_DB;
  const { id, ...values } = parsed.data;
  // RLS limits updates to the owner; the user_id filter makes that explicit.
  const { data, error } = await db.from("collections").update(values).eq("id", id).eq("user_id", user.id).select("id");
  if (error || !data?.length) return { ok: false, message: "We couldn't save the collection. Refresh and try again." };
  revalidatePath("/dashboard/collections", "layout");
  revalidatePath("/collections");
  return { ok: true, message: "Collection saved." };
}

export async function setCollectionVisibilityAction(formData: FormData): Promise<void> {
  const user = await authorize();
  const parsed = z.object({ id: z.uuid(), visibility: z.enum(["private", "public"]) }).safeParse({ id: formData.get("id"), visibility: formData.get("visibility") });
  if (!user || !parsed.success) return;
  const db = await createSupabaseServerClient();
  if (!db) return;
  await db.from("collections").update({ visibility: parsed.data.visibility }).eq("id", parsed.data.id).eq("user_id", user.id);
  revalidatePath("/dashboard/collections", "layout");
  revalidatePath("/collections");
}

export async function removeCollectionItemAction(formData: FormData): Promise<void> {
  const user = await authorize();
  const parsed = z.object({ itemId: z.uuid(), collectionId: z.uuid() }).safeParse({ itemId: formData.get("itemId"), collectionId: formData.get("collectionId") });
  if (!user || !parsed.success) return;
  const db = await createSupabaseServerClient();
  if (!db) return;
  // RLS (collection_items_write_own) only allows deleting items in the user's own collections.
  await db.from("collection_items").delete().eq("id", parsed.data.itemId).eq("collection_id", parsed.data.collectionId);
  revalidatePath(`/dashboard/collections/${parsed.data.collectionId}`);
  revalidatePath("/dashboard/collections");
}

export async function deleteCollectionAction(formData: FormData): Promise<void> {
  const user = await authorize();
  const parsed = z.object({ id: z.uuid() }).safeParse({ id: formData.get("id") });
  if (!user || !parsed.success) return;
  const db = await createSupabaseServerClient();
  if (!db) return;
  await db.from("collections").delete().eq("id", parsed.data.id).eq("user_id", user.id);
  revalidatePath("/dashboard/collections", "layout");
  revalidatePath("/collections");
  redirect("/dashboard/collections?deleted=1");
}

/* ------------------------------------------------------------ notifications */

// notifications: RLS allows the owner to UPDATE, and a column grant limits that to read_at.

export async function markNotificationReadAction(formData: FormData): Promise<void> {
  const user = await authorize();
  const parsed = z.object({ id: z.uuid() }).safeParse({ id: formData.get("id") });
  if (!user || !parsed.success) return;
  const db = await createSupabaseServerClient();
  if (!db) return;
  await db.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", parsed.data.id).eq("user_id", user.id).is("read_at", null);
  revalidatePath("/dashboard", "layout");
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const user = await authorize();
  if (!user) return;
  const db = await createSupabaseServerClient();
  if (!db) return;
  await db.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).is("read_at", null);
  revalidatePath("/dashboard", "layout");
}

export async function deleteNotificationAction(formData: FormData): Promise<void> {
  const user = await authorize();
  const parsed = z.object({ id: z.uuid() }).safeParse({ id: formData.get("id") });
  if (!user || !parsed.success) return;
  const db = await createSupabaseServerClient();
  if (!db) return;
  await db.from("notifications").delete().eq("id", parsed.data.id).eq("user_id", user.id);
  revalidatePath("/dashboard", "layout");
}

/* ------------------------------------------------------------------ refunds */

const refundSchema = z.object({
  orderId: z.uuid("Choose an order."),
  orderItemId: z.union([z.literal(""), z.uuid()]).transform((v) => (v === "" ? null : v)),
  reason: z.string().trim().min(10, "Tell us what went wrong (at least 10 characters).").max(2000, "Keep it under 2000 characters."),
});

/**
 * Files a refund request for the reviewer. Never talks to PayPal: an admin
 * reviews the request and issues any refund from the admin area.
 */
export async function requestRefundAction(prev: FormState, formData: FormData): Promise<FormState> {
  return keep(await requestRefund(prev, formData), formData, ["orderId", "orderItemId", "reason"]);
}

async function requestRefund(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await authorize();
  if (!user) return SIGNED_OUT;
  if (!rateLimit(`refund:${user.id}`, 5, 60 * 60_000)) return { ok: false, message: "You've sent several requests recently. We'll reply to those first." };
  const parsed = refundSchema.safeParse({ orderId: formData.get("orderId") ?? "", orderItemId: formData.get("orderItemId") ?? "", reason: formData.get("reason") ?? "" });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const db = await createSupabaseServerClient();
  if (!db) return NO_DB;

  // RLS: only the user's own orders are visible.
  const { data: order } = await db
    .from("orders")
    .select("id, status, order_items(id)")
    .eq("id", parsed.data.orderId)
    .eq("user_id", user.id)
    .maybeSingle<{ id: string; status: string; order_items: { id: string }[] }>();
  if (!order) return { ok: false, fieldErrors: { orderId: "We couldn't find that order on your account." } };
  if (order.status !== "paid" && order.status !== "partially_refunded") {
    return { ok: false, fieldErrors: { orderId: "Only paid orders can be refunded." } };
  }
  if (parsed.data.orderItemId && !order.order_items.some((i) => i.id === parsed.data.orderItemId)) {
    return { ok: false, fieldErrors: { orderItemId: "That item isn't part of this order." } };
  }

  const { error } = await db.from("refund_requests").insert({
    user_id: user.id,
    order_id: order.id,
    order_item_id: parsed.data.orderItemId,
    reason: parsed.data.reason,
    status: "pending",
  });
  if (error) {
    if (error.code === "23505") return { ok: false, fieldErrors: { orderId: "This order already has a request under review." } };
    console.error("[dashboard] refund request failed", error.code);
    return { ok: false, message: "We couldn't send the request. Try again, or contact support." };
  }
  revalidatePath("/dashboard/billing");
  return { ok: true, message: "Request sent. We'll review it and notify you here." };
}

/* ------------------------------------------------- add to collection (form) */

/** Form wrapper around the shared addToCollectionAction (validates, checks ownership via RLS). */
export async function addCollectionItemAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await authorize();
  if (!user) return SIGNED_OUT;
  const parsed = z
    .object({ collectionId: z.uuid(), slug: z.string().regex(/^[a-z0-9-]{1,120}$/, "Choose a resource to add.") })
    .safeParse({ collectionId: formData.get("collectionId"), slug: formData.get("slug") ?? "" });
  if (!parsed.success) return { ok: false, fieldErrors: { slug: "Choose a resource to add." } };
  const res = await addToCollectionAction(parsed.data.collectionId, parsed.data.slug);
  revalidatePath(`/dashboard/collections/${parsed.data.collectionId}`);
  return res.ok ? { ok: true, message: res.message } : { ok: false, message: res.message };
}
