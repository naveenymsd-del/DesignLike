import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { adminPage } from "@/features/admin/server";
import { CategoryForm } from "@/features/admin/ui/content-forms";

export const metadata: Metadata = { title: "Create category" };

export default async function NewCategoryPage() {
  const { db } = await adminPage("/admin/content/categories/new");
  const { data } = await db.from("categories").select("id, name").order("name");
  return (
    <>
      <DashHeader title="Create category" actions={<LinkButton href="/admin/content/categories" variant="outline" size="sm">Back to categories</LinkButton>} />
      <CategoryForm parents={data ?? []} />
    </>
  );
}
