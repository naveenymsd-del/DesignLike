import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import type { CategoryRow } from "@/types/database";
import { adminPage, firstParam } from "@/features/admin/server";
import { QueryError, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage({ searchParams }: PageProps<"/admin/content/categories">) {
  const { db } = await adminPage("/admin/content/categories");
  const sp = await searchParams;
  const { data, error } = await db.from("categories").select("*").order("sort_order").order("name").limit(500);
  const rows = (data ?? []) as CategoryRow[];
  const names = new Map(rows.map((r) => [r.id, r.name]));
  return (
    <>
      <DashHeader
        title="Categories"
        intro="Changes refresh the public catalogue. Seeded categories are reset by re-running the seed."
        actions={
          <>
            <LinkButton href="/admin/content" variant="outline" size="sm">Back to content</LinkButton>
            <LinkButton href="/admin/content/categories/new" variant="ink" size="sm">Create category</LinkButton>
          </>
        }
      />
      {firstParam(sp.deleted) === "1" && <Notice tone="success" title="Category deleted" className="mb-6">Resources that used it now have no category.</Notice>}
      {error ? (
        <QueryError what="categories" />
      ) : rows.length === 0 ? (
        <EmptyState title="No categories" body="Create the first category." />
      ) : (
        <DataTable caption="Categories">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Slug</th>
              <th scope="col">Parent</th>
              <th scope="col">Order</th>
              <th scope="col">Types</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td><TextLink href={`/admin/content/categories/${c.id}`}>{c.name}</TextLink></td>
                <td>{c.slug}</td>
                <td>{c.parent_id ? (names.get(c.parent_id) ?? "—") : "—"}</td>
                <td className="tabular-nums">{c.sort_order}</td>
                <td>{c.resource_types.length || "—"}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </>
  );
}
