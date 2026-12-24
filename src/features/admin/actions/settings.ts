"use server";

import { z } from "zod";
import { refresh, revalidateTag } from "next/cache";
import { CATALOG_TAG, SITE_SETTINGS_TAG } from "../catalog-tag";
import { DENIED, adminAction, dbMessage, done, fail, formObject, invalid, logAudit } from "../server";
import type { ActionState } from "../types";

const commission = z.object({
  creator_share_bps: z.coerce
    .number("Enter a number.")
    .int("Use a whole number of basis points.")
    .min(0, "The creator share can't be negative.")
    .max(10000, "The creator share can't exceed 10000 (100%)."),
});

const homepage = z.object({
  hero_headline: z.string().trim().max(120, "Keep the headline under 120 characters.").default(""),
  hero_subhead: z.string().trim().max(300, "Keep the subheading under 300 characters.").default(""),
  featured_slugs: z
    .string()
    .default("")
    .transform((s) => [...new Set(s.split(/[\s,]+/).map((t) => t.trim().toLowerCase()).filter(Boolean))])
    .refine((list) => list.length <= 24, "Feature at most 24 resources.")
    .refine((list) => list.every((x) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x)), "Slugs use lowercase letters, numbers and hyphens."),
});

const seo = z.object({
  default_title: z.string().trim().max(70, "Keep the title under 70 characters.").default(""),
  default_description: z.string().trim().max(160, "Keep the description under 160 characters.").default(""),
  og_image: z
    .string()
    .trim()
    .max(2048)
    .default("")
    .refine((s) => s === "" || /^https:\/\//i.test(s) || /^\/[^/\\]/.test(s), "Use an https:// URL or a site path."),
});

async function save(key: string, value: Record<string, unknown>, extraTags: string[] = []): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const { data: before } = await ctx.db.from("site_settings").select("value").eq("key", key).maybeSingle();
  const { error } = await ctx.db.from("site_settings").upsert({ key, value, updated_by: ctx.admin.id }, { onConflict: "key" });
  if (error) return fail(dbMessage(error, "The setting couldn't be saved."));
  await logAudit(ctx.db, ctx.admin.id, "site_setting.updated", "site_setting", key, { from: before?.value ?? null, to: value });
  revalidateTag(SITE_SETTINGS_TAG, "max");
  for (const t of extraTags) revalidateTag(t, "max");
  refresh();
  return done("Setting saved.");
}

export async function saveCommissionAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await adminAction())) return DENIED;
  const parsed = commission.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data.creator_share_bps;
  return save("commission", { creator_share_bps: c, platform_share_bps: 10000 - c });
}

export async function saveHomepageAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = homepage.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  if (parsed.data.featured_slugs.length) {
    const { data } = await ctx.db.from("resources").select("slug").in("slug", parsed.data.featured_slugs).eq("status", "published");
    const found = new Set((data ?? []).map((r: { slug: string }) => r.slug));
    const missing = parsed.data.featured_slugs.filter((s) => !found.has(s));
    if (missing.length) return fail("Some slugs don't match a published resource.", { featured_slugs: `Not found or not published: ${missing.join(", ")}` });
  }
  return save("homepage", parsed.data, [CATALOG_TAG]);
}

export async function saveSeoAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await adminAction())) return DENIED;
  const parsed = seo.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  return save("seo", parsed.data);
}
