import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { helpArticles } from "@/content/editorial";
import { PageHeader } from "@/components/layout/page-header";
import { ArticleBody } from "@/components/layout/article-body";

export function generateStaticParams() {
  return helpArticles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = helpArticles.find((x) => x.slug === slug);
  return a ? { title: a.title, description: a.summary, alternates: { canonical: `/help/${a.slug}` } } : { title: "Not found" };
}

export default async function HelpArticlePage({ params }: PageProps<"/help/[slug]">) {
  const { slug } = await params;
  const a = helpArticles.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <>
      <PageHeader title={a.title} intro={a.summary} crumbs={[{ href: "/help", label: "Help centre" }]} />
      <article className="container-dl py-12">
        <ArticleBody blocks={a.body} />
      </article>
    </>
  );
}
