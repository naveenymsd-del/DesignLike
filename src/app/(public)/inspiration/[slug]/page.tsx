import { IconExternalLink } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInspiration, inspiration } from "@/content/inspiration";
import { Poster } from "@/posters";
import { getCatalog } from "@/features/catalog/queries";
import { ResourceGrid } from "@/components/resource/resource-card";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { site } from "@/config/site";

export function generateStaticParams() {
  return inspiration.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/inspiration/[slug]">): Promise<Metadata> {
  const it = getInspiration((await params).slug);
  if (!it) return { title: "Not found", robots: { index: false } };
  return { title: it.title, description: it.summary, alternates: { canonical: `/inspiration/${it.slug}` } };
}

export default async function InspirationDetail({ params }: PageProps<"/inspiration/[slug]">) {
  const it = getInspiration((await params).slug);
  if (!it) notFound();
  const { resources } = await getCatalog();
  const related = resources.filter((r) => it.relatedResourceSlugs.includes(r.slug));
  return (
    <article className="container-dl py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-graphite">
        <Link href="/inspiration" className="hover:text-ink">
          Inspiration
        </Link>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="specimen">
          <div className="overflow-hidden rounded-slide border border-rule bg-sheet shadow-lift-1">
            <Poster posterKey={it.poster} label={it.summary} className="aspect-[4/3]" />
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            {it.origin === "external" ? <Badge tone="warning">External reference</Badge> : <Badge tone="cobalt">Studio study</Badge>}
            <Badge>{it.discipline}</Badge>
          </div>
          <h1 className="text-[length:var(--text-h2)] font-bold">{it.title}</h1>
          <p className="text-lg text-ink-2">{it.summary}</p>
          <div className="prose-dl">
            {it.notes.split(/\n\s*\n/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {it.origin === "external" && it.externalUrl && (
            <div className="rounded-control border border-warning/30 bg-warning-wash p-4 text-sm">
              <p>
                This is an external site, not DesignLike work. The image above is our own abstract card, not a screenshot of {it.externalCredit}.
              </p>
              <a href={it.externalUrl} target="_blank" rel="noopener noreferrer nofollow" className={buttonClass("outline", "sm", "mt-3")}>
                Visit {it.externalCredit} <IconExternalLink aria-hidden className="size-4" />
              </a>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <CopyButton text={`${site.url}/inspiration/${it.slug}`} label="Copy link" copiedMessage="Link copied" />
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="rel-h">
          <h2 id="rel-h" className="mb-8 text-[length:var(--text-h3)] font-semibold">
            Related resources
          </h2>
          <ResourceGrid resources={related} />
        </section>
      )}
    </article>
  );
}
