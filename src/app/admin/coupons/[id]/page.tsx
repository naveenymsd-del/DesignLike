import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import type { CouponRow } from "@/types/database";
import { deleteCouponAction } from "@/features/admin/actions/coupons";
import { adminPage, zId } from "@/features/admin/server";
import { formatDateTime } from "@/features/admin/types";
import { CouponForm } from "@/features/admin/ui/coupon-form";
import { ConfirmAction } from "@/features/admin/ui/form";
import { DefinitionList, Section } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Edit coupon" };

export default async function EditCouponPage({ params }: PageProps<"/admin/coupons/[id]">) {
  const { id } = await params;
  const { db } = await adminPage(`/admin/coupons/${id}`);
  if (!zId.safeParse(id).success) notFound();
  const [{ data }, { count: redemptions }] = await Promise.all([
    db.from("coupons").select("*").eq("id", id).maybeSingle(),
    db.from("coupon_redemptions").select("id", { count: "exact", head: true }).eq("coupon_id", id),
  ]);
  if (!data) notFound();
  const c = data as CouponRow;
  return (
    <>
      <DashHeader title={c.code} actions={<LinkButton href="/admin/coupons" variant="outline" size="sm">Back to coupons</LinkButton>} />
      <div className="flex flex-col gap-6">
        <Section title="Usage">
          <DefinitionList
            items={[
              { label: "Times used", value: String(c.used_count) },
              { label: "Paid orders with this coupon", value: String(redemptions ?? 0) },
              { label: "Created", value: formatDateTime(c.created_at) },
              { label: "Last updated", value: formatDateTime(c.updated_at) },
            ]}
          />
        </Section>
        <Section title="Edit">
          <CouponForm coupon={c} />
        </Section>
        <Section title="Delete" intro="Only coupons that were never used can be deleted. Turn used coupons off instead.">
          <div className="self-start">
            <ConfirmAction
              action={deleteCouponAction}
              hidden={{ id: c.id }}
              triggerLabel="Delete coupon"
              title={`Delete ${c.code}?`}
              description="Customers will no longer be able to use this code. This can't be undone."
              confirmLabel="Delete coupon"
            />
          </div>
        </Section>
      </div>
    </>
  );
}
