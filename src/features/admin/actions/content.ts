"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { refresh, revalidateTag } from "next/cache";
import { RESOURCE_TYPES } from "@/types/catalog";
import { CATALOG_TAG } from "../catalog-tag";
import { DENIED, adminAction, dbMessage, done, fail, formObject, invalid, logAudit, zCheckbox, zId, zOptionalText, zSlug, zUtcDateTime } from "../server";
import { ANNOUNCEMENT_TONES, CONTENT_STATUSES, type ActionState } from "../types";

function idFrom(fd: FormData): string | null {
  const r = zId.safeParse(fd.get("id"));
  return r.success ? r.data : null;
}

/* ------------------------------------------------------------- categories */

const categoryInput = z.object({
  slug: zSlug.max(80, "Keep the slug under 80 characters."),
  name: z.string().trim().min(1, "Add a name.").max(80, "Keep the name under 80 characters."),
  description: zOptionalText(500),
  icon: zOptionalText(60),
  href: z
    .string()
    .trim()
    .max(200)
    .default("")
    .refine((s) => s === "" || s === "/" || /^\/[^/\\]/.test(s), "Use a site path starting with /, e.g. /backgrounds.")
    .transform((s) => s || null),
  parent_id: z
    .union([zId, z.literal("")])
    .optional()
    .transform((v) => v || null),
  sort_order: z.coerce.number().int("Use a whole number.").min(-10000).max(10000).default(0),
});

function resourceTypesFrom(fd: FormData): string[] | null {
  const vals = fd.getAll("resource_types").filter((v): v is string => typeof v === "string");
  return vals.every((v) => (RESOURCE_TYPES as readonly string[]).includes(v)) ? [...new Set(vals)] : null;
}

export async function saveCategoryAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = fd.get("id") ? idFrom(fd) : null;
  if (fd.get("id") && !id) return fail("This category could not be identified.");
  const parsed = categoryInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const types = resourceTypesFrom(fd);
  if (!types) return fail("One of the resource types is invalid.");
  if (id && parsed.data.parent_id === id) return fail("A category can't be its own parent.", { parent_id: "Choose a different parent." });
  const row = { ...parsed.data, resource_types: types };

  const { data, error } = id
    ? await ctx.db.from("categories").update(row).eq("id", id).select("id").single()
    : await ctx.db.from("categories").insert(row).select("id").single();
  if (error || !data) {
    if (error?.code === "23505") return fail("That slug is already used by another category.", { slug: "Pick a different slug." });
    return fail(dbMessage(error, "The category couldn't be saved."));
  }
  await logAudit(ctx.db, ctx.admin.id, id ? "category.updated" : "category.created", "category", data.id, { slug: row.slug });
  revalidateTag(CATALOG_TAG, "max");
  if (!id) redirect(`/admin/content/categories/${data.id}?created=1`);
  refresh();
  return done("Category saved.");
}

export async function deleteCategoryAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = idFrom(fd);
  if (!id) return fail("This category could not be identified.");
  const { data: cat } = await ctx.db.from("categories").select("slug").eq("id", id).maybeSingle();
  if (!cat) return fail("This category no longer exists.");
  const { error } = await ctx.db.from("categories").delete().eq("id", id);
  if (error) return fail(dbMessage(error, "The category couldn't be deleted."));
  await logAudit(ctx.db, ctx.admin.id, "category.deleted", "category", id, { slug: cat.slug });
  revalidateTag(CATALOG_TAG, "max");
  redirect("/admin/content/categories?deleted=1");
}

/* ------------------------------------------------------------------- tags */

const tagInput = z.object({
  slug: zSlug.max(60, "Keep the slug under 60 characters."),
  name: z.string().trim().min(1, "Add a name.").max(60, "Keep the name under 60 characters."),
});

export async function saveTagAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = fd.get("id") ? idFrom(fd) : null;
  if (fd.get("id") && !id) return fail("This tag could not be identified.");
  const parsed = tagInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { data, error } = id
    ? await ctx.db.from("tags").update(parsed.data).eq("id", id).select("id").single()
    : await ctx.db.from("tags").insert(parsed.data).select("id").single();
  if (error || !data) {
    if (error?.code === "23505") return fail("That slug is already used by another tag.", { slug: "Pick a different slug." });
    return fail(dbMessage(error, "The tag couldn't be saved."));
  }
  await logAudit(ctx.db, ctx.admin.id, id ? "tag.updated" : "tag.created", "tag", data.id, parsed.data);
  revalidateTag(CATALOG_TAG, "max");
  refresh();
  return done(id ? "Tag saved." : `Tag “${parsed.data.name}” created.`);
}

export async function deleteTagAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = idFrom(fd);
  if (!id) return fail("This tag could not be identified.");
  const { data: deleted, error } = await ctx.db.from("tags").delete().eq("id", id).select("slug");
  if (error) return fail(dbMessage(error, "The tag couldn't be deleted."));
  if (!deleted?.length) return fail("This tag no longer exists.");
  await logAudit(ctx.db, ctx.admin.id, "tag.deleted", "tag", id, { slug: (deleted[0] as { slug: string }).slug });
  revalidateTag(CATALOG_TAG, "max");
  refresh();
  return done("Tag deleted and removed from every resource.");
}

/* ---------------------------------------------------------- announcements */

const announcementInput = z
  .object({
    message: z.string().trim().min(1, "Write the announcement.").max(280, "Keep it under 280 characters."),
    link: z
      .string()
      .trim()
      .max(500)
      .default("")
      .refine((s) => s === "" || s === "/" || /^\/[^/\\]/.test(s) || /^https:\/\//i.test(s), "Use a site path like /pricing or an https:// URL.")
      .transform((s) => s || null),
    tone: z.enum(ANNOUNCEMENT_TONES),
    active: zCheckbox,
    starts_at: zUtcDateTime,
    ends_at: zUtcDateTime,
  })
  .refine((v) => !v.starts_at || !v.ends_at || v.ends_at > v.starts_at, { path: ["ends_at"], message: "The end must be after the start." });

export async function saveAnnouncementAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = fd.get("id") ? idFrom(fd) : null;
  if (fd.get("id") && !id) return fail("This announcement could not be identified.");
  const parsed = announcementInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { data, error } = id
    ? await ctx.db.from("announcements").update(parsed.data).eq("id", id).select("id").single()
    : await ctx.db.from("announcements").insert({ ...parsed.data, created_by: ctx.admin.id }).select("id").single();
  if (error || !data) return fail(dbMessage(error, "The announcement couldn't be saved."));
  await logAudit(ctx.db, ctx.admin.id, id ? "announcement.updated" : "announcement.created", "announcement", data.id, { active: parsed.data.active });
  refresh();
  return done(id ? "Announcement saved." : "Announcement created.");
}

export async function deleteAnnouncementAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = idFrom(fd);
  if (!id) return fail("This announcement could not be identified.");
  const { data: deleted, error } = await ctx.db.from("announcements").delete().eq("id", id).select("id");
  if (error) return fail(dbMessage(error, "The announcement couldn't be deleted."));
  if (!deleted?.length) return fail("This announcement no longer exists.");
  await logAudit(ctx.db, ctx.admin.id, "announcement.deleted", "announcement", id);
  refresh();
  return done("Announcement deleted.");
}

/* -------------------------------------------------------------- blog posts */

const blogInput = z.object({
  slug: zSlug.max(120, "Keep the slug under 120 characters."),
  title: z.string().trim().min(1, "Add a title.").max(200, "Keep the title under 200 characters."),
  summary: z.string().trim().max(500, "Keep the summary under 500 characters.").default(""),
  body: z.string().max(100_000, "The post is too long.").default(""),
  cover_image: z
    .string()
    .trim()
    .max(2048)
    .default("")
    .refine((s) => s === "" || /^https:\/\//i.test(s) || /^\/[^/\\]/.test(s), "Use an https:// URL or a site path.")
    .transform((s) => s || null),
  tags: z
    .string()
    .default("")
    .transform((s) => [...new Set(s.split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 20)),
  status: z.enum(CONTENT_STATUSES),
});

export async function saveBlogPostAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = fd.get("id") ? idFrom(fd) : null;
  if (fd.get("id") && !id) return fail("This post could not be identified.");
  const parsed = blogInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { data, error } = id
    ? await ctx.db.from("blog_posts").update(parsed.data).eq("id", id).select("id").single()
    : await ctx.db.from("blog_posts").insert({ ...parsed.data, author_id: ctx.admin.id }).select("id").single();
  if (error || !data) {
    if (error?.code === "23505") return fail("Another post already uses that slug.", { slug: "Pick a different slug." });
    return fail(dbMessage(error, "The post couldn't be saved."));
  }
  await logAudit(ctx.db, ctx.admin.id, id ? "blog_post.updated" : "blog_post.created", "blog_post", data.id, { slug: parsed.data.slug, status: parsed.data.status });
  if (!id) redirect(`/admin/content/blog/${data.id}?created=1`);
  refresh();
  return done("Post saved.");
}

export async function deleteBlogPostAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = idFrom(fd);
  if (!id) return fail("This post could not be identified.");
  const { data: deleted, error } = await ctx.db.from("blog_posts").delete().eq("id", id).select("slug");
  if (error) return fail(dbMessage(error, "The post couldn't be deleted."));
  if (!deleted?.length) return fail("This post no longer exists.");
  await logAudit(ctx.db, ctx.admin.id, "blog_post.deleted", "blog_post", id, { slug: (deleted[0] as { slug: string }).slug });
  redirect("/admin/content/blog?deleted=1");
}
