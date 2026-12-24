"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { DENIED, adminAction, dbMessage, done, fail, formObject, invalid, logAudit, zCheckbox, zId, zMoney, zOptionalText, zUtcDateTime } from "../server";
import type { ActionState } from "../types";

const optionalInt = (label: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((s, ctx) => {
      if (!s) return null;
      const n = Number(s);
      if (!Number.isInteger(n) || n <= 0 || n > 1_000_000) {
        ctx.addIssue({ code: "custom", message: `${label} must be a whole number above 0.` });
        return z.NEVER;
      }
      return n;
    });

const couponInput = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,40}$/, "Use 3–40 letters, numbers, hyphens or underscores."),
    description: zOptionalText(300),
    discount_type: z.enum(["percent", "fixed"], "Choose a discount type."),
    discount_value: z.string().trim().min(1, "Enter a discount."),
    usage_limit: optionalInt("Usage limit"),
    min_subtotal: z.string().trim().optional(),
    start_at: zUtcDateTime,
    end_at: zUtcDateTime,
    active: zCheckbox,
  })
  .transform((v, ctx) => {
    let value: number;
    if (v.discount_type === "percent") {
      value = Number(v.discount_value);
      if (!Number.isInteger(value) || value < 1 || value > 100) {
        ctx.addIssue({ code: "custom", path: ["discount_value"], message: "Percent discounts are whole numbers from 1 to 100." });
        return z.NEVER;
      }
    } else {
      const m = zMoney.safeParse(v.discount_value);
      if (!m.success || m.data <= 0) {
        ctx.addIssue({ code: "custom", path: ["discount_value"], message: "Enter a fixed amount in USD, like 5 or 5.50." });
        return z.NEVER;
      }
      value = m.data;
    }
    let min = 0;
    if (v.min_subtotal) {
      const m = zMoney.safeParse(v.min_subtotal);
      if (!m.success) {
        ctx.addIssue({ code: "custom", path: ["min_subtotal"], message: "Enter a minimum like 20 or 20.00, or leave it empty." });
        return z.NEVER;
      }
      min = m.data;
    }
    if (v.start_at && v.end_at && v.end_at <= v.start_at) {
      ctx.addIssue({ code: "custom", path: ["end_at"], message: "The end must be after the start." });
      return z.NEVER;
    }
    return {
      code: v.code,
      description: v.description,
      discount_type: v.discount_type,
      discount_value: value,
      currency: v.discount_type === "fixed" ? "USD" : null,
      usage_limit: v.usage_limit,
      min_subtotal_minor: min,
      start_at: v.start_at,
      end_at: v.end_at,
      active: v.active,
    };
  });

export async function createCouponAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const parsed = couponInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { data, error } = await ctx.db
    .from("coupons")
    .insert({ ...parsed.data, created_by: ctx.admin.id })
    .select("id")
    .single();
  if (error || !data) {
    if (error?.code === "23505") return fail("That code already exists.", { code: "Pick a different code." });
    return fail(dbMessage(error, "The coupon couldn't be created."));
  }
  await logAudit(ctx.db, ctx.admin.id, "coupon.created", "coupon", data.id, { code: parsed.data.code });
  refresh();
  return done(`Coupon ${parsed.data.code} created.`);
}

export async function updateCouponAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = zId.safeParse(fd.get("id"));
  if (!id.success) return fail("This coupon could not be identified.");
  const parsed = couponInput.safeParse(formObject(fd));
  if (!parsed.success) return invalid(parsed.error);
  const { data: before } = await ctx.db.from("coupons").select("used_count").eq("id", id.data).maybeSingle();
  if (!before) return fail("This coupon no longer exists.");
  if (parsed.data.usage_limit !== null && parsed.data.usage_limit < before.used_count) {
    return fail(`It has already been used ${before.used_count} times.`, { usage_limit: `Set at least ${before.used_count}, or leave empty for no limit.` });
  }
  const { error } = await ctx.db.from("coupons").update(parsed.data).eq("id", id.data);
  if (error) {
    if (error.code === "23505") return fail("That code already exists.", { code: "Pick a different code." });
    return fail(dbMessage(error, "The coupon couldn't be saved."));
  }
  await logAudit(ctx.db, ctx.admin.id, "coupon.updated", "coupon", id.data, { code: parsed.data.code, active: parsed.data.active });
  refresh();
  return done("Coupon saved.");
}

export async function deleteCouponAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const ctx = await adminAction();
  if (!ctx) return DENIED;
  const id = zId.safeParse(fd.get("id"));
  if (!id.success) return fail("This coupon could not be identified.");
  const { data: c } = await ctx.db.from("coupons").select("code, used_count").eq("id", id.data).maybeSingle();
  if (!c) return fail("This coupon no longer exists.");
  if (c.used_count > 0) return fail("This coupon has been used, so it's kept for order history. Turn it off instead.");
  const { count } = await ctx.db.from("orders").select("id", { count: "exact", head: true }).eq("coupon_id", id.data);
  if (count) return fail("Orders reference this coupon, so it's kept for order history. Turn it off instead.");
  const { error } = await ctx.db.from("coupons").delete().eq("id", id.data);
  if (error) return fail(dbMessage(error, "The coupon couldn't be deleted."));
  await logAudit(ctx.db, ctx.admin.id, "coupon.deleted", "coupon", id.data, { code: c.code });
  redirect("/admin/coupons?deleted=1");
}
