import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogPosts } from "@/content/editorial";
import { PageHeader } from "@/components/layout/page-header";
import { ArticleBody } from "@/components/layout/article-body";
import { formatDate } from "@/lib/utils";
import { shareImage, site } from "@/config/site";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = blogPosts.find((x) => x.slug === slug);
  return p
    ? { title: p.title, description: p.summary, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: "article", title: p.title, description: p.summary, images: [shareImage] } }
    : { title: "Not found" };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = blogPosts.find((x) => x.slug === slug);
  if (!post) notFound();
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, datePublished: post.publishedAt, author: { "@type": "Organization", name: post.author }, publisher: { "@type": "Organization", name: site.name } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageHeader title={post.title} intro={post.summary} crumbs={[{ href: "/blog", label: "Journal" }]} />
      <article className="container-dl py-12">
        <p className="mb-8 text-sm text-graphite">
          {post.author}, {formatDate(post.publishedAt)}
        </p>
        <ArticleBody blocks={post.body} />
      </article>
    </>
  );
}
