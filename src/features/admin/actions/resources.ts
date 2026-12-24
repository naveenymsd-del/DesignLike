"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { refresh, revalidateTag } from "next/cache";
import { RESOURCE_TYPES } from "@/types/catalog";
import { CATALOG_TAG } from "../catalog-tag";
import { sendEmail } from "@/lib/email/send";
import {
  DENIED,
  adminAction,
  dbMessage,
  done,
  fail,
  formObject,
  invalid,
  logAudit,
  notifyUser,
  serviceDb,
  zCheckbox,
  zId,
  zMoney,
  zSlug,
} from "../server";
import { promoteSubmission } from "../submissions";
import { LICENSE_TYPES, RESOURCE_STATUSES, type ActionState } from "../types";

const resourceFields = z
  .object({
    title: z.string().trim().min(1, "Add a title.").max(160, "Keep the title under 160 characters."),
    summary: z.string().trim().max(500, "Keep the summary under 500 characters.").default(""),
    description: z.string().trim().max(20000, "Keep the description under 20,000 characters.").default(""),
    resource_type: z.enum(RESOURCE_TYPES, "Choose a resource type."),
    tier: z.enum(["free", "premium"], "Choose a tier."),
    price: z.string().trim().default(""),
    status: z.enum(RESOURCE_STATUSES, "Choose a status."),
    license_type: z.enum(LICENSE_TYPES, "Choose a license."),
    category_id: z.union([zId, z.literal("")]).transform((v) => v || null),
    is_featured: zCheckbox,
    review_notes: z.string().trim().max(4000).default(""),
  })
  .superRefine((v, ctx) => {
    if (v.tier === "premium") {
      const parsed = zMoney.safeParse(v.price);
      if (!parsed.success || parsed.data <= 0) ctx.addIssue({ code: "custom", path: ["price"], message: "Premium resources need a price above 0, like 24 or 24.50." });
      else if (parsed.data > 100_000_00) ctx.addIssue({ code: "custom", path: ["price"], message: "That price looks too high. Enter it in US dollars." });
    }
  });

function priceMinor(v: { tier: "free" | "premium"; price: string }): number {
  if (v.tier === "free") return 0;
  return zMoney.parse(v.price);
}

async function setTags(db: NonNullable<Awaited<ReturnType<typeof adminAction>>>["db"], resourceId: string, tagIds: string[]) {
  const { error: delError } = await db.from("resource_tags").delete().eq("resource_id", resourceId);
  if (delError) return delError;
  if (!tagIds.length) return null;
  const { error } = await db.from("resource_tags").insert(tagIds.map((tag_id) => ({ resource_id: resourceId, tag_id })));
  return error;
}

function tagIdsFrom(fd: FormData): string[] | null {
  const ids = fd.getAll("tag_ids").filter((v): v is string => typeof v === "string");
  const parsed = z.array(zId).max(40).safeParse(ids);
  return parsed.success ? [...new Set(parsed.data)] : null;
}

export async function updateResourceAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = zId.safeParse(fd.get("id"));
  if (!id.success) return fail("This resource could not be identified. Reload the page.");
  const parsed = resourceFields.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const tagIds = tagIdsFrom(fd);
  if (!tagIds) return fail("One of the selected tags is invalid. Reload the page.");
  const v = parsed.data;

  const { data: before } = await ctx.db.from("resources").select("status, tier, price_minor, is_featured, creator_id").eq("id", id.data).maybeSingle();
  if (!before) return fail("This resource no longer exists.");

  // Publishing a creator's submission from here copies its uploads too (same as Moderation).
  let previewPath: string | null = null;
  if (v.status === "published" && before.status !== "published" && before.creator_id) {
    const svc = serviceDb();
    if (!svc) return fail("The service role key isn't configured, so the creator's files can't be copied. Add SUPABASE_SERVICE_ROLE_KEY and try again.");
    const result = await promoteSubmission(svc, before.creator_id, id.data);
    if (!result.ok) return fail(result.message);
    previewPath = result.previewPath;
  }

  const { error } = await ctx.db
    .from("resources")
    .update({
      title: v.title,
      summary: v.summary,
      description: v.description,
      resource_type: v.resource_type,
      tier: v.tier,
      price_minor: priceMinor(v),
      currency: "USD",
      status: v.status,
      license_type: v.license_type,
      category_id: v.category_id,
      is_featured: v.is_featured,
      review_notes: v.review_notes || null,
      ...(previewPath ? { preview_image: previewPath, preview_kind: "image" } : {}),
    })
    .eq("id", id.data);
  if (error) return fail(dbMessage(error, "The resource couldn't be saved."));

  const tagError = await setTags(ctx.db, id.data, tagIds);
  await logAudit(ctx.db, ctx.admin.id, "resource.updated", "resource", id.data, {
    from: { status: before.status, tier: before.tier, price_minor: before.price_minor, is_featured: before.is_featured },
    to: { status: v.status, tier: v.tier, price_minor: priceMinor(v), is_featured: v.is_featured },
    tags: tagIds.length,
  });
  revalidateTag(CATALOG_TAG, "max");
  refresh();
  if (tagError) return fail("Details saved, but the tags couldn't be updated. Try saving again.");
  return done("Resource saved. The public catalogue refreshes on the next visit.");
}

export async function createResourceAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const raw = formObject(fd);
  const slug = zSlug.max(120, "Keep the slug under 120 characters.").safeParse(raw.slug ?? "");
  const parsed = resourceFields.safeParse(raw);
  if (!parsed.success || !slug.success) {
    const base = parsed.success ? { ok: false, fieldErrors: {} as Record<string, string> } : invalid(parsed.error);
    if (!slug.success) base.fieldErrors = { ...base.fieldErrors, slug: slug.error.issues[0]?.message ?? "Invalid slug." };
    return { ...base, ok: false, message: "Check the highlighted fields and try again." };
  }
  const tagIds = tagIdsFrom(fd);
  if (!tagIds) return fail("One of the selected tags is invalid. Reload the page.");
  const v = parsed.data;

  const { data, error } = await ctx.db
    .from("resources")
    .insert({
      slug: slug.data,
      title: v.title,
      summary: v.summary,
      description: v.description,
      resource_type: v.resource_type,
      tier: v.tier,
      price_minor: priceMinor(v),
      currency: "USD",
      status: v.status,
      license_type: v.license_type,
      category_id: v.category_id,
      is_featured: v.is_featured,
      creator_slug: "designlike-studio",
      creator_name: "DesignLike Studio",
      preview_kind: "image",
    })
    .select("id")
    .single();
  if (error || !data) {
    if (error?.code === "23505") return fail("A resource with that slug already exists.", { slug: "This slug is taken." });
    return fail(dbMessage(error, "The resource couldn't be created."));
  }
  await setTags(ctx.db, data.id, tagIds);
  await logAudit(ctx.db, ctx.admin.id, "resource.created", "resource", data.id, { slug: slug.data, status: v.status });
  revalidateTag(CATALOG_TAG, "max");
  redirect(`/admin/resources/${data.id}?created=1`);
}

/* ------------------------------------------------------------- moderation */

const decision = z.object({
  id: zId,
  decision: z.enum(["published", "changes_requested", "rejected"]),
  notes: z.string().trim().max(4000, "Keep notes under 4,000 characters.").default(""),
  email: zCheckbox,
});

const decisionLabel = { published: "approved and published", changes_requested: "returned for changes", rejected: "rejected" } as const;

export async function moderateResourceAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = decision.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  if (v.decision !== "published" && v.notes.length < 10) {
    return fail("Tell the creator what to change (at least 10 characters).", { notes: "Add a note of at least 10 characters." });
  }

  const { data: res } = await ctx.db.from("resources").select("id, title, status, creator_id").eq("id", v.id).maybeSingle();
  if (!res) return fail("This submission no longer exists.");
  if (res.status !== "pending_review") return fail(`This submission is already ${String(res.status).replace(/_/g, " ")}. Reload the queue.`);

  // Approving a creator submission: copy its uploads into the protected buckets first.
  // If any copy fails, nothing is published.
  let promoted: { previewPath: string | null; fileCount: number } | null = null;
  if (v.decision === "published" && res.creator_id) {
    const svc = serviceDb();
    if (!svc) return fail("The service role key isn't configured, so the submission's files can't be copied. Add SUPABASE_SERVICE_ROLE_KEY and try again.");
    const result = await promoteSubmission(svc, res.creator_id, res.id);
    if (!result.ok) return fail(result.message);
    promoted = result;
  }

  const { data: updated, error } = await ctx.db
    .from("resources")
    .update({
      status: v.decision,
      review_notes: v.notes || null,
      ...(promoted?.previewPath ? { preview_image: promoted.previewPath, preview_kind: "image" } : {}),
    })
    .eq("id", v.id)
    .eq("status", "pending_review")
    .select("id");
  if (error) return fail(dbMessage(error, "The decision couldn't be saved."));
  if (!updated?.length) return fail("Someone else reviewed this submission first. Reload the queue.");

  await logAudit(ctx.db, ctx.admin.id, `resource.moderation.${v.decision}`, "resource", v.id, {
    notes: v.notes || null,
    ...(promoted ? { filesCopied: promoted.fileCount, previewCopied: Boolean(promoted.previewPath) } : {}),
  });
  if (v.decision === "published") revalidateTag(CATALOG_TAG, "max");

  const notes: string[] = [];
  if (res.creator_id) {
    const notified = await notifyUser(res.creator_id, {
      title: `“${res.title}” was ${decisionLabel[v.decision]}`,
      message: v.notes || (v.decision === "published" ? "It's now live in the library." : ""),
      type: "creator",
      link: "/creator/resources",
    });
    if (!notified) notes.push("in-app notification not sent (service role key missing)");
    if (v.email) {
      const { data: creator } = await ctx.db.from("profiles").select("email").eq("id", res.creator_id).maybeSingle();
      if (creator?.email) {
        const r = await sendEmail({
          to: creator.email,
          template: "submission-decision",
          data: { title: res.title, decision: decisionLabel[v.decision], notes: v.notes || null },
        });
        if (!r.sent) notes.push(r.reason === "not_configured" ? "email not sent (email isn't configured)" : "email failed to send");
      } else notes.push("email not sent (creator has no email)");
    }
  }
  refresh();
  return done(`Submission ${decisionLabel[v.decision]}.${notes.length ? ` Note: ${notes.join("; ")}.` : ""}`);
}
