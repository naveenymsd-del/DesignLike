import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { CategoryRow } from "@/types/database";
import { deleteCategoryAction } from "@/features/admin/actions/content";
import { adminPage, firstParam, zId } from "@/features/admin/server";
import { CategoryForm } from "@/features/admin/ui/content-forms";
import { ConfirmAction } from "@/features/admin/ui/form";
import { Section } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Edit category" };

export default async function EditCategoryPage({ params, searchParams }: PageProps<"/admin/content/categories/[id]">) {
  const { id } = await params;
  const { db } = await adminPage(`/admin/content/categories/${id}`);
  if (!zId.safeParse(id).success) notFound();
  const sp = await searchParams;
  const [{ data }, { data: parents }, { count }] = await Promise.all([
    db.from("categories").select("*").eq("id", id).maybeSingle(),
    db.from("categories").select("id, name").order("name"),
    db.from("resources").select("id", { count: "exact", head: true }).eq("category_id", id),
  ]);
  if (!data) notFound();
  const c = data as CategoryRow;
  return (
    <>
      <DashHeader title={c.name} actions={<LinkButton href="/admin/content/categories" variant="outline" size="sm">Back to categories</LinkButton>} />
      {firstParam(sp.created) === "1" && <Notice tone="success" title="Category created" className="mb-6" />}
      <div className="flex flex-col gap-6">
        <Section title="Edit">
          <CategoryForm category={c} parents={parents ?? []} />
        </Section>
        <Section title="Delete" intro={`${count ?? 0} resources use this category. Deleting it leaves them without a category; child categories become top level.`}>
          <div className="self-start">
            <ConfirmAction
              action={deleteCategoryAction}
              hidden={{ id: c.id }}
              triggerLabel="Delete category"
              title={`Delete “${c.name}”?`}
              description={`${count ?? 0} resources will lose their category. This can't be undone.`}
              confirmLabel="Delete category"
            />
          </div>
        </Section>
      </div>
    </>
  );
}
