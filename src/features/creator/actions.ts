"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authorize } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security/rate-limit";
import { publicEnv } from "@/lib/env";
import { RESOURCE_TYPES } from "@/types/catalog";
import type { ResourceStatus } from "@/types/database";
import {
  AVATARS_BUCKET,
  EDITABLE_STATUSES,
  RESERVED_USERNAMES,
  RESOURCE_STATUS,
  SUBMISSIONS_BUCKET,
  UPLOAD_RULES,
  checkUpload,
  uploadFolder,
  type UploadKind,
} from "./constants";
import { listUploads } from "./queries";

export interface FormState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Submitted values echoed back on failure so the form keeps what was typed. */
  values?: Record<string, string>;
}

/** String fields from the form; repeated names (checkbox groups) are comma-joined. */
function echo(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of new Set(formData.keys())) {
    if (key.startsWith("$")) continue;
    const all = formData.getAll(key).filter((v): v is string => typeof v === "string");
    out[key] = all.join(",");
  }
  return out;
}

function keepValues(action: (formData: FormData) => Promise<FormState>) {
  return async (formData: FormData): Promise<FormState> => {
    const result = await action(formData);
    return result.ok ? result : { ...result, values: echo(formData) };
  };
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const text = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");
const optionalUrl = z
  .string()
  .trim()
  .max(2048, "Keep the link under 2,048 characters.")
  .refine((v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+/i.test(v), "Enter a full link starting with https://");

/** Splits a comma- or newline-separated list, trimming and de-duplicating. */
function list(value: string): string[] {
  return Array.from(new Set(value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)));
}

const NOT_CONNECTED = "The database isn't connected, so this can't be saved yet.";

/* ------------------------------------------------------------ application */

const applicationSchema = z.object({
  displayName: z.string().trim().min(1, "Add the name buyers will see.").max(80, "Keep your name under 80 characters."),
  portfolioUrl: optionalUrl.refine((v) => v !== "", "Add a link to your portfolio."),
  specialties: z.array(z.string().max(40, "Keep each specialty under 40 characters.")).min(1, "Add at least one specialty.").max(8, "List up to 8 specialties."),
  sampleLinks: z
    .array(z.string().regex(/^https?:\/\/\S+$/i, "Each sample link must start with https://").max(2048))
    .max(5, "Add up to 5 sample links."),
  message: z.string().trim().min(40, "Tell us a little about what you'd sell (at least 40 characters).").max(4000),
  ownership: z.literal("on", { error: "Confirm that you own the work you'll submit." }),
  guidelines: z.literal("on", { error: "Agree to the creator guidelines to apply." }),
});

export async function applyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return keepValues(apply)(formData);
}

async function apply(formData: FormData): Promise<FormState> {
  const user = await authorize("customer");
  if (!user) return { ok: false, message: "Sign in to apply." };
  if (user.role !== "customer") return { ok: false, message: "Your account already has creator access." };
  if (!rateLimit(`creator-apply:${user.id}`, 5, 60 * 60_000)) return { ok: false, message: "Too many attempts. Try again in an hour." };

  const parsed = applicationSchema.safeParse({
    displayName: text(formData.get("displayName")),
    portfolioUrl: text(formData.get("portfolioUrl")),
    specialties: list(text(formData.get("specialties"))),
    sampleLinks: list(text(formData.get("sampleLinks"))),
    message: text(formData.get("message")),
    ownership: formData.get("ownership") ?? undefined,
    guidelines: formData.get("guidelines") ?? undefined,
  });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: NOT_CONNECTED };

  const { data: existing } = await supabase
    .from("creator_applications")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "pending")
    .maybeSingle();
  if (existing) return { ok: false, message: "You already have an application under review." };

  const d = parsed.data;
  // creator_applications has no sample-links column; they are stored, labelled, in `experience`.
  const experience = d.sampleLinks.length ? `Sample links:\n${d.sampleLinks.join("\n")}` : null;
  const { error } = await supabase.from("creator_applications").insert({
    user_id: user.id,
    status: "pending",
    portfolio_url: d.portfolioUrl,
    specialties: d.specialties,
    experience,
    message: d.message,
    ownership_declaration: true,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "You already have an application under review." };
    return { ok: false, message: "We couldn't send your application. Try again in a moment." };
  }

  // Display name lives on the profile; failure here shouldn't lose the application.
  if (d.displayName !== user.displayName) {
    await supabase.from("profiles").update({ display_name: d.displayName }).eq("id", user.id);
  }

  revalidatePath("/creators/apply");
  return { ok: true, message: "Application sent. We'll notify you in your dashboard when it has been reviewed." };
}

/* -------------------------------------------------------------- resources */

const PRICE_MIN_MINOR = 100;
const PRICE_MAX_MINOR = 100_000;

const resourceSchema = z
  .object({
    id: z.uuid().optional(),
    intent: z.enum(["save", "submit"]),
    title: z.string().trim().min(3, "Use at least 3 characters.").max(160, "Keep the title under 160 characters."),
    slug: z
      .string()
      .trim()
      .min(3, "Use at least 3 characters.")
      .max(120, "Keep the slug under 120 characters.")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, numbers and single hyphens."),
    type: z.enum(RESOURCE_TYPES, { error: "Choose a resource type." }),
    categoryId: z.union([z.uuid(), z.literal("")]),
    tags: z.array(z.uuid()).max(12, "Pick up to 12 tags."),
    summary: z.string().trim().max(500, "Keep the short description under 500 characters."),
    description: z.string().trim().max(20000, "Keep the description under 20,000 characters."),
    tier: z.enum(["free", "premium"]),
    price: z.string().trim(),
    license: z.enum(["dl-free", "dl-standard", "dl-extended"]),
    tech: z.array(z.string().max(40, "Keep each technology under 40 characters.")).max(10, "List up to 10 technologies."),
  })
  .superRefine((v, ctx) => {
    if (v.license === "dl-extended") ctx.addIssue({ code: "custom", path: ["license"], message: "The extended licence isn't on sale yet." });
    else if (v.tier === "free" && v.license !== "dl-free") ctx.addIssue({ code: "custom", path: ["license"], message: "Free resources use the free licence." });
    else if (v.tier === "premium" && v.license !== "dl-standard") ctx.addIssue({ code: "custom", path: ["license"], message: "Premium resources use the standard licence." });
    if (v.tier === "premium") {
      const minor = toMinor(v.price);
      if (minor === null) ctx.addIssue({ code: "custom", path: ["price"], message: "Enter a price in US dollars, like 24 or 24.50." });
      else if (minor < PRICE_MIN_MINOR) ctx.addIssue({ code: "custom", path: ["price"], message: "Premium resources cost at least $1." });
      else if (minor > PRICE_MAX_MINOR) ctx.addIssue({ code: "custom", path: ["price"], message: "Prices above $1,000 need a conversation with us first." });
    }
    if (v.intent === "submit") {
      if (v.summary.length < 20) ctx.addIssue({ code: "custom", path: ["summary"], message: "Write a short description of at least 20 characters before submitting." });
      if (v.description.length < 80) ctx.addIssue({ code: "custom", path: ["description"], message: "Write a full description of at least 80 characters before submitting." });
      if (!v.categoryId) ctx.addIssue({ code: "custom", path: ["categoryId"], message: "Choose a category before submitting." });
    }
  });

function toMinor(price: string): number | null {
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(price)) return null;
  const [whole, frac = ""] = price.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

export async function saveResourceAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return keepValues(saveResource)(formData);
}

async function saveResource(formData: FormData): Promise<FormState> {
  const user = await authorize("creator");
  if (!user) return { ok: false, message: "Only creators can save resources. Sign in again if your session expired." };
  if (!rateLimit(`creator-resource:${user.id}`, 60, 60 * 60_000)) return { ok: false, message: "You're saving very quickly. Wait a minute and try again." };

  const rawId = text(formData.get("id"));
  const parsed = resourceSchema.safeParse({
    id: rawId || undefined,
    intent: text(formData.get("intent")) || "save",
    title: text(formData.get("title")),
    slug: text(formData.get("slug")),
    type: text(formData.get("type")),
    categoryId: text(formData.get("categoryId")),
    tags: formData.getAll("tags").map(String),
    summary: text(formData.get("summary")),
    description: text(formData.get("description")),
    tier: text(formData.get("tier")) || "free",
    price: text(formData.get("price")),
    license: text(formData.get("license")) || "dl-free",
    tech: list(text(formData.get("tech"))),
  });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: NOT_CONNECTED };

  // Existing row (RLS: own rows only) and editability.
  let current: { id: string; status: ResourceStatus } | null = null;
  if (d.id) {
    const { data } = await supabase.from("resources").select("id, status").eq("id", d.id).eq("creator_id", user.id).maybeSingle();
    if (!data) return { ok: false, message: "That resource doesn't exist or isn't yours." };
    current = data as { id: string; status: ResourceStatus };
    if (!EDITABLE_STATUSES.includes(current.status)) {
      return { ok: false, message: `${RESOURCE_STATUS[current.status].label} resources can't be edited. Contact support if something needs to change.` };
    }
  }
  if (!current && d.intent === "submit") {
    return { ok: false, message: "Save the draft first, then add your preview and files before submitting." };
  }

  // Category must exist and suit the type.
  if (d.categoryId) {
    const { data: cat } = await supabase.from("categories").select("id, name, resource_types").eq("id", d.categoryId).maybeSingle();
    if (!cat) return { ok: false, message: "Check the highlighted fields.", fieldErrors: { categoryId: "Choose a category from the list." } };
    const types = (cat.resource_types ?? []) as string[];
    if (types.length > 0 && !types.includes(d.type)) {
      return { ok: false, message: "Check the highlighted fields.", fieldErrors: { categoryId: `${cat.name} doesn't take this resource type. Choose another category or type.` } };
    }
  }

  // Tags: creators can only attach existing tags (tags are admin-managed).
  if (d.tags.length) {
    const { data: found } = await supabase.from("tags").select("id").in("id", d.tags);
    if ((found ?? []).length !== d.tags.length) return { ok: false, message: "Check the highlighted fields.", fieldErrors: { tags: "One of the selected tags no longer exists. Reload and try again." } };
  }

  // Slug: pre-check what RLS lets us see, then rely on the unique index.
  const { data: clash } = await supabase.from("resources").select("id").eq("slug", d.slug).maybeSingle();
  if (clash && clash.id !== d.id) return { ok: false, message: "Check the highlighted fields.", fieldErrors: { slug: "That slug is already used. Try another." } };

  // Submissions need a public byline, a preview and at least one file.
  if (d.intent === "submit" && current) {
    if (!user.username) return { ok: false, message: "Set a username in your creator profile before submitting, so buyers can find your page." };
    const [preview, files] = await Promise.all([
      listUploads(supabase, user.id, current.id, "preview"),
      listUploads(supabase, user.id, current.id, "file"),
    ]);
    if (preview.error || files.error) return { ok: false, message: "We couldn't check your uploads. Try again." };
    if (preview.files.length === 0) return { ok: false, message: "Upload a preview image before submitting for review." };
    if (files.files.length === 0) return { ok: false, message: "Upload at least one resource file before submitting for review." };
  }

  const status: ResourceStatus = !current ? "draft" : d.intent === "submit" ? "pending_review" : current.status;
  const row = {
    slug: d.slug,
    title: d.title,
    summary: d.summary,
    description: d.description,
    resource_type: d.type,
    category_id: d.categoryId || null,
    tier: d.tier,
    price_minor: d.tier === "premium" ? (toMinor(d.price) ?? 0) : 0,
    currency: "USD",
    license_type: d.license,
    tech: d.tech,
    preview_kind: "image" as const,
    creator_slug: user.username ? user.username.toLowerCase() : null,
    creator_name: user.displayName ?? user.username ?? null,
    status,
  };

  let resourceId = current?.id ?? null;
  if (current) {
    const { error } = await supabase.from("resources").update(row).eq("id", current.id).eq("creator_id", user.id);
    if (error) return writeError(error);
  } else {
    const { data, error } = await supabase.from("resources").insert({ ...row, creator_id: user.id }).select("id").single();
    if (error || !data) return writeError(error);
    resourceId = data.id as string;
  }

  // Replace tags (RLS: can_edit_resource).
  const { error: delErr } = await supabase.from("resource_tags").delete().eq("resource_id", resourceId!);
  let tagsFailed = Boolean(delErr);
  if (!delErr && d.tags.length) {
    const { error: tagErr } = await supabase.from("resource_tags").insert(d.tags.map((tag_id) => ({ resource_id: resourceId!, tag_id })));
    tagsFailed = Boolean(tagErr);
  }

  // Drafts and review submissions never appear in the public catalogue, so the
  // "catalog" cache tag is left alone; only creator pages need fresh data.
  revalidatePath("/creator", "layout");

  if (!current) redirect(`/creator/resources/${resourceId}/edit?created=1`);
  if (d.intent === "submit") redirect("/creator/resources?submitted=1");
  return {
    ok: true,
    message: tagsFailed ? "Saved, but the tags couldn't be updated. Try saving again." : "Changes saved.",
  };
}

function writeError(error: { code?: string; message?: string } | null): FormState {
  if (error?.code === "23505") return { ok: false, message: "Check the highlighted fields.", fieldErrors: { slug: "That slug is already used. Try another." } };
  if (error?.code === "42501") return { ok: false, message: "You don't have permission to make that change." };
  if (error?.code === "23514") return { ok: false, message: "One of the values isn't allowed. Check the price, licence and slug." };
  return { ok: false, message: "We couldn't save the resource. Try again." };
}

/* ---------------------------------------------------------------- uploads */

const uploadRef = z.object({
  resourceId: z.uuid(),
  kind: z.enum(["preview", "file"]),
  path: z.string().min(1).max(512),
});

export interface UploadResult {
  ok: boolean;
  message: string;
}

/** Checks the creator owns an editable resource and the path is inside its upload folder. */
async function checkUploadTarget(resourceId: string, kind: UploadKind, path: string) {
  const user = await authorize("creator");
  if (!user) return { error: "Only creators can upload files. Sign in again if your session expired." } as const;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONNECTED } as const;
  const folder = uploadFolder(user.id, resourceId, kind);
  const name = path.slice(folder.length + 1);
  if (!path.startsWith(`${folder}/`) || !name || name.includes("/") || name.includes("..")) return { error: "That file path isn't allowed." } as const;
  const { data } = await supabase.from("resources").select("status").eq("id", resourceId).eq("creator_id", user.id).maybeSingle();
  if (!data) return { error: "That resource doesn't exist or isn't yours." } as const;
  if (!EDITABLE_STATUSES.includes(data.status as ResourceStatus)) return { error: "Files can't be changed on this resource any more." } as const;
  return { user, supabase, name } as const;
}

/**
 * Called after the browser uploaded a file straight to Storage. Re-validates
 * size and type from the stored object's metadata and removes it if it fails.
 */
export async function confirmUploadAction(input: { resourceId: string; kind: UploadKind; path: string }): Promise<UploadResult> {
  const parsed = uploadRef.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That upload couldn't be recorded." };
  const { resourceId, kind, path } = parsed.data;
  const target = await checkUploadTarget(resourceId, kind, path);
  if ("error" in target) return { ok: false, message: target.error! };
  const { user, supabase, name } = target;

  const rule = UPLOAD_RULES[kind];
  const { files, error } = await listUploads(supabase, user.id, resourceId, kind);
  if (error) return { ok: false, message: "We couldn't check the upload. Try again." };
  const stored = files.find((f) => f.name === name);
  if (!stored) return { ok: false, message: "The upload didn't reach storage. Try again." };

  const problem = checkUpload(rule, { name: stored.name, size: stored.size, type: stored.mimeType });
  if (problem) {
    await supabase.storage.from(SUBMISSIONS_BUCKET).remove([stored.path]);
    return { ok: false, message: problem };
  }

  const others = files.filter((f) => f.name !== name);
  if (kind === "preview" && others.length) {
    // One preview per resource: the new one replaces the old.
    await supabase.storage.from(SUBMISSIONS_BUCKET).remove(others.map((f) => f.path));
  } else if (others.length >= rule.maxCount) {
    await supabase.storage.from(SUBMISSIONS_BUCKET).remove([stored.path]);
    return { ok: false, message: `You can attach up to ${rule.maxCount} files. Remove one first.` };
  }

  revalidatePath(`/creator/resources/${resourceId}/edit`);
  return { ok: true, message: `${stored.name} uploaded.` };
}

export async function removeUploadAction(input: { resourceId: string; kind: UploadKind; path: string }): Promise<UploadResult> {
  const parsed = uploadRef.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That file couldn't be removed." };
  const { resourceId, kind, path } = parsed.data;
  const target = await checkUploadTarget(resourceId, kind, path);
  if ("error" in target) return { ok: false, message: target.error! };
  const { error } = await target.supabase.storage.from(SUBMISSIONS_BUCKET).remove([path]);
  if (error) return { ok: false, message: "We couldn't remove the file. Try again." };
  revalidatePath(`/creator/resources/${resourceId}/edit`);
  return { ok: true, message: `${target.name} removed.` };
}

/* ---------------------------------------------------------------- payouts */

const payoutSettingsSchema = z
  .object({
    method: z.enum(["paypal", "bank_manual"]),
    paypalEmail: z.string().trim().max(254),
    countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use the two-letter country code, like GB or US."),
  })
  .superRefine((v, ctx) => {
    if (v.method === "paypal" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.paypalEmail)) {
      ctx.addIssue({ code: "custom", path: ["paypalEmail"], message: "Enter the email address of your PayPal account." });
    }
  });

export async function savePayoutSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return keepValues(savePayoutSettings)(formData);
}

async function savePayoutSettings(formData: FormData): Promise<FormState> {
  const user = await authorize("creator");
  if (!user) return { ok: false, message: "Only creators can change payout details." };
  if (!rateLimit(`creator-payout-settings:${user.id}`, 10, 60 * 60_000)) return { ok: false, message: "Too many changes. Try again later." };
  const parsed = payoutSettingsSchema.safeParse({
    method: text(formData.get("method")),
    paypalEmail: text(formData.get("paypalEmail")),
    countryCode: text(formData.get("countryCode")),
  });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: NOT_CONNECTED };
  const d = parsed.data;
  // verified/verified_at/verified_by are forced by guard_payout_settings_write.
  const { error } = await supabase.from("payout_settings").upsert(
    {
      creator_id: user.id,
      payout_method: d.method,
      paypal_email: d.method === "paypal" ? d.paypalEmail : d.paypalEmail || null,
      country_code: d.countryCode,
    },
    { onConflict: "creator_id" },
  );
  if (error) return { ok: false, message: "We couldn't save your payout details. Check the email and country code." };
  revalidatePath("/creator/payouts");
  return { ok: true, message: "Payout details saved. Our team verifies new or changed details before any payout." };
}

export async function requestPayoutAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return keepValues(requestPayout)(formData);
}

async function requestPayout(formData: FormData): Promise<FormState> {
  const user = await authorize("creator");
  if (!user) return { ok: false, message: "Only creators can request payouts." };
  if (!rateLimit(`creator-payout:${user.id}`, 5, 60 * 60_000)) return { ok: false, message: "Too many requests. Try again later." };
  const amount = text(formData.get("amount")).trim();
  const minor = toMinor(amount);
  if (minor === null || minor <= 0) return { ok: false, message: "Check the highlighted fields.", fieldErrors: { amount: "Enter an amount in US dollars, like 50 or 50.25." } };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: NOT_CONNECTED };
  const { error } = await supabase.rpc("request_payout", { p_amount_minor: minor, p_currency: "USD" });
  if (error) {
    // request_payout raises user-facing messages for these codes.
    const known = ["42501", "22023"].includes(error.code ?? "");
    return { ok: false, message: known ? error.message : "We couldn't create the payout request. Try again." };
  }
  revalidatePath("/creator", "layout");
  return { ok: true, message: "Payout requested. Our team reviews requests manually; you'll get a notification when it's processed." };
}

/* ---------------------------------------------------------------- profile */

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Add the name buyers will see.").max(80, "Keep your name under 80 characters."),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{3,32}$/, "Use 3–32 lower-case letters, numbers, hyphens or underscores.")
    .refine((v) => !RESERVED_USERNAMES.includes(v), "That username is reserved. Choose another."),
  bio: z.string().trim().max(2000, "Keep your bio under 2,000 characters."),
  website: optionalUrl,
  avatarUrl: z.string().trim().max(2048),
});

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  return keepValues(updateProfile)(formData);
}

async function updateProfile(formData: FormData): Promise<FormState> {
  const user = await authorize("creator");
  if (!user) return { ok: false, message: "Only creators can edit a creator profile." };
  if (!rateLimit(`creator-profile:${user.id}`, 20, 60 * 60_000)) return { ok: false, message: "Too many changes. Try again later." };
  const parsed = profileSchema.safeParse({
    displayName: text(formData.get("displayName")),
    username: text(formData.get("username")),
    bio: text(formData.get("bio")),
    website: text(formData.get("website")),
    avatarUrl: text(formData.get("avatarUrl")),
  });
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  // Avatars must be the caller's own upload in the public avatars bucket.
  const avatarPrefix = `${publicEnv.supabaseUrl}/storage/v1/object/public/${AVATARS_BUCKET}/${user.id}/`;
  if (d.avatarUrl && !d.avatarUrl.startsWith(avatarPrefix)) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: { avatarUrl: "Upload your avatar here instead of linking to another site." } };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: NOT_CONNECTED };
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: d.displayName, username: d.username, bio: d.bio || null, website: d.website || null, avatar_url: d.avatarUrl || null })
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Check the highlighted fields.", fieldErrors: { username: "That username is taken. Try another." } };
    return { ok: false, message: "We couldn't save your profile. Try again." };
  }

  // Keep the byline on resources you can still edit in step. Published bylines
  // are staff-managed (creators can't update published rows).
  await supabase
    .from("resources")
    .update({ creator_slug: d.username, creator_name: d.displayName })
    .eq("creator_id", user.id)
    .in("status", [...EDITABLE_STATUSES]);

  revalidatePath("/creator", "layout");
  return { ok: true, message: "Profile saved." };
}
