import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { BlogPostRow } from "@/types/database";
import { deleteBlogPostAction } from "@/features/admin/actions/content";
import { adminPage, firstParam, zId } from "@/features/admin/server";
import { formatDateTime } from "@/features/admin/types";
import { BlogPostForm } from "@/features/admin/ui/content-forms";
import { ConfirmAction } from "@/features/admin/ui/form";
import { Section } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditBlogPostPage({ params, searchParams }: PageProps<"/admin/content/blog/[id]">) {
  const { id } = await params;
  const { db } = await adminPage(`/admin/content/blog/${id}`);
  if (!zId.safeParse(id).success) notFound();
  const sp = await searchParams;
  const { data } = await db.from("blog_posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const post = data as BlogPostRow;
  return (
    <>
      <DashHeader
        title={post.title}
        intro={post.published_at ? `First published ${formatDateTime(post.published_at)}` : "Not published yet"}
        actions={<LinkButton href="/admin/content/blog" variant="outline" size="sm">Back to posts</LinkButton>}
      />
      {firstParam(sp.created) === "1" && <Notice tone="success" title="Post created" className="mb-6" />}
      <div className="flex flex-col gap-6">
        <Section title="Edit">
          <BlogPostForm post={post} />
        </Section>
        <Section title="Delete">
          <div className="self-start">
            <ConfirmAction
              action={deleteBlogPostAction}
              hidden={{ id: post.id }}
              triggerLabel="Delete post"
              title={`Delete “${post.title}”?`}
              description="This can't be undone. Archive it instead to keep a copy."
              confirmLabel="Delete post"
            />
          </div>
        </Section>
      </div>
    </>
  );
}
