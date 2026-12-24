import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLegalDoc, legalDocs } from "@/content/legal";
import { PageHeader } from "@/components/layout/page-header";
import { ArticleBody } from "@/components/layout/article-body";
import { formatDate } from "@/lib/utils";

export function generateStaticParams() {
  return legalDocs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const d = getLegalDoc((await params).slug);
  return d ? { title: d.title, description: d.summary, alternates: { canonical: `/legal/${d.slug}` } } : { title: "Not found" };
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const doc = getLegalDoc((await params).slug);
  if (!doc) notFound();
  return (
    <>
      <PageHeader title={doc.title} intro={doc.summary} />
      <div className="container-dl grid gap-12 py-12 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Policies" className="lg:sticky lg:top-20 lg:self-start">
          <ul className="flex flex-col gap-1 text-sm">
            {legalDocs.map((d) => (
              <li key={d.slug}>
                <Link href={`/legal/${d.slug}`} aria-current={d.slug === doc.slug ? "page" : undefined} className="block rounded-md px-3 py-2 hover:bg-sheet aria-[current=page]:bg-sheet aria-[current=page]:font-semibold">
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article>
          <p className="mb-6 text-sm text-graphite">Last updated {formatDate(doc.updated)}</p>
          <ArticleBody blocks={doc.body} />
        </article>
      </div>
    </>
  );
}
