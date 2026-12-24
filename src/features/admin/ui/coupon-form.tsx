import type { CouponRow } from "@/types/database";
import { createCouponAction, updateCouponAction } from "../actions/coupons";
import { minorToInput, toDateTimeLocal } from "../types";
import { AdminForm, CheckboxField, SelectField, TextField } from "./form";

export function CouponForm({ coupon }: { coupon?: CouponRow }) {
  return (
    <AdminForm
      action={coupon ? updateCouponAction : createCouponAction}
      hidden={coupon ? { id: coupon.id } : undefined}
      submitLabel={coupon ? "Save coupon" : "Create coupon"}
      pendingLabel={coupon ? "Saving…" : "Creating…"}
      resetOnSuccess={!coupon}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <TextField name="code" label="Code" defaultValue={coupon?.code} required minLength={3} maxLength={40} hint="Saved in upper case, e.g. LAUNCH20." className="uppercase" />
        <TextField name="description" label="Internal description" defaultValue={coupon?.description ?? ""} maxLength={300} />
        <SelectField
          name="discount_type"
          label="Discount type"
          defaultValue={coupon?.discount_type ?? "percent"}
          options={[
            { value: "percent", label: "Percent off" },
            { value: "fixed", label: "Fixed amount off (USD)" },
          ]}
        />
        <TextField
          name="discount_value"
          label="Discount"
          inputMode="decimal"
          required
          defaultValue={coupon ? (coupon.discount_type === "percent" ? String(coupon.discount_value) : minorToInput(coupon.discount_value)) : ""}
          hint="Percent: 1–100. Fixed: dollars, like 5.00. Checkout never discounts an order below $1."
        />
        <TextField name="usage_limit" label="Usage limit" inputMode="numeric" defaultValue={coupon?.usage_limit ? String(coupon.usage_limit) : ""} hint="Leave empty for unlimited." />
        <TextField name="min_subtotal" label="Minimum subtotal (USD)" inputMode="decimal" defaultValue={coupon && coupon.min_subtotal_minor ? minorToInput(coupon.min_subtotal_minor) : ""} hint="Leave empty for no minimum." />
        <TextField name="start_at" label="Starts (UTC)" type="datetime-local" defaultValue={toDateTimeLocal(coupon?.start_at)} hint="Leave empty to start now." />
        <TextField name="end_at" label="Ends (UTC)" type="datetime-local" defaultValue={toDateTimeLocal(coupon?.end_at)} hint="Leave empty for no end date." />
        <CheckboxField name="active" label="Active" defaultChecked={coupon ? coupon.active : true} hint="Inactive coupons are rejected at checkout." />
      </div>
    </AdminForm>
  );
}
