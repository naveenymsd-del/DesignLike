import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import type { BlogPostRow } from "@/types/database";
import { adminPage, firstParam, oneOf, pageFrom, rangeFor, sanitizeSearch } from "@/features/admin/server";
import { CONTENT_STATUSES, formatDay, statusLabel } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Blog posts" };

export default async function BlogPostsPage({ searchParams }: PageProps<"/admin/content/blog">) {
  const { db } = await adminPage("/admin/content/blog");
  const sp = await searchParams;
  const q = sanitizeSearch(firstParam(sp.q));
  const status = oneOf(CONTENT_STATUSES, sp.status);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db.from("blog_posts").select("id, slug, title, status, published_at, updated_at", { count: "exact" }).order("updated_at", { ascending: false }).range(from, to);
  if (q) query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%`);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as Pick<BlogPostRow, "id" | "slug" | "title" | "status" | "published_at" | "updated_at">[];
  return (
    <>
      <DashHeader
        title="Blog posts"
        actions={
          <>
            <LinkButton href="/admin/content" variant="outline" size="sm">Back to content</LinkButton>
            <LinkButton href="/admin/content/blog/new" variant="ink" size="sm">Write a post</LinkButton>
          </>
        }
      />
      {firstParam(sp.deleted) === "1" && <Notice tone="success" title="Post deleted" className="mb-6" />}
      <Notice tone="warning" title="The public blog doesn't read these yet" className="mb-6">
        The public /blog pages are built from posts in the repository. Posts published here are stored in the database and readable through the API, but
        they won&apos;t appear on the site until the blog is wired to the blog_posts table.
      </Notice>
      <FilterBar
        action="/admin/content/blog"
        fields={[
          { kind: "search", name: "q", label: "Search", value: q },
          { kind: "select", name: "status", label: "Status", value: status, options: CONTENT_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) },
        ]}
      />
      {error ? (
        <QueryError what="blog posts" />
      ) : rows.length === 0 ? (
        <EmptyState title="No posts" body="Write the first post." />
      ) : (
        <DataTable caption="Blog posts">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Status</th>
              <th scope="col">Published</th>
              <th scope="col">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <TextLink href={`/admin/content/blog/${p.id}`}>{p.title}</TextLink>
                  <p className="text-xs text-graphite">{p.slug}</p>
                </td>
                <td><StatusBadge value={p.status} /></td>
                <td>{formatDay(p.published_at)}</td>
                <td>{formatDay(p.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/content/blog" params={{ q, status }} page={page} total={count ?? 0} />}
    </>
  );
}
