import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { adminPage } from "@/features/admin/server";
import { BlogPostForm } from "@/features/admin/ui/content-forms";

export const metadata: Metadata = { title: "Write a post" };

export default async function NewBlogPostPage() {
  await adminPage("/admin/content/blog/new");
  return (
    <>
      <DashHeader title="Write a post" actions={<LinkButton href="/admin/content/blog" variant="outline" size="sm">Back to posts</LinkButton>} />
      <BlogPostForm />
    </>
  );
}
