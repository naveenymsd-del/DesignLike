import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { adminPage } from "@/features/admin/server";
import { ResourceForm } from "@/features/admin/ui/resource-form";

export const metadata: Metadata = { title: "Create resource" };

export default async function NewResourcePage() {
  const { db } = await adminPage("/admin/resources/new");
  const [{ data: categories }, { data: tags }] = await Promise.all([
    db.from("categories").select("id, name").order("sort_order").order("name"),
    db.from("tags").select("id, name").order("name"),
  ]);
  return (
    <>
      <DashHeader
        title="Create resource"
        intro="Creates a DesignLike Studio resource row. Previews, files and component source are attached separately, so start it as a draft."
        actions={<LinkButton href="/admin/resources" variant="outline" size="sm">Back to resources</LinkButton>}
      />
      <ResourceForm categories={categories ?? []} tags={tags ?? []} selectedTagIds={[]} />
    </>
  );
}
