import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/content/editorial";
import { PageHeader } from "@/components/layout/page-header";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Journal", description: "Craft notes on motion, type, prompts and live previews.", alternates: { canonical: "/blog" } };

export default function BlogPage() {
  const posts = [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return (
    <>
      <PageHeader title="Journal" intro="Craft notes from the studio: how we think about motion, type, prompts and previews." />
      <section className="container-dl py-12">
        <ul className="divide-y divide-rule border-y border-rule">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="group grid gap-2 py-8 md:grid-cols-[180px_1fr]">
                <span className="text-sm text-graphite">{formatDate(p.publishedAt)}</span>
                <span>
                  <span className="block font-display text-[clamp(1.5rem,3vw,2.3rem)] font-semibold leading-tight tracking-tight group-hover:text-cobalt">{p.title}</span>
                  <span className="mt-2 block max-w-2xl text-ink-2">{p.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
