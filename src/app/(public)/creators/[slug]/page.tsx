import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { creators, getCreator } from "@/content/creators";
import { getCatalog, getPublicCreatorProfile } from "@/features/catalog/queries";
import { PageHeader } from "@/components/layout/page-header";
import { ResourceGrid } from "@/components/resource/resource-card";
import { Badge } from "@/components/ui/badge";

export function generateStaticParams() {
  return creators.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/creators/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCreator(slug);
  const { resources } = await getCatalog();
  const dbProfile = c ? null : await getPublicCreatorProfile(slug);
  const name = c?.name ?? resources.find((r) => r.creator.slug === slug)?.creator.name ?? dbProfile?.displayName ?? dbProfile?.username;
  if (!name) return { title: "Creator not found", robots: { index: false } };
  return { title: name, description: c?.bio ?? dbProfile?.bio ?? `Resources by ${name} on DesignLike.`, alternates: { canonical: `/creators/${slug}` } };
}

export default async function CreatorPage({ params }: PageProps<"/creators/[slug]">) {
  const { slug } = await params;
  const { resources } = await getCatalog();
  const mine = resources.filter((r) => r.creator.slug === slug);
  const profile = getCreator(slug);
  // Creators who haven't published yet still have a page, from the public_profiles view.
  const dbProfile = profile ? null : await getPublicCreatorProfile(slug);
  if (!profile && !dbProfile && mine.length === 0) notFound();
  const name = profile?.name ?? mine[0]?.creator.name ?? dbProfile?.displayName ?? slug;
  return (
    <>
      <PageHeader
        title={name}
        intro={profile?.bio ?? dbProfile?.bio ?? `Resources published by ${name}.`}
        crumbs={[{ href: "/explore", label: "Library" }]}
        aside={
          <div className="flex flex-col items-start gap-2 lg:items-end">
            {profile?.isStudio && <Badge tone="cobalt">In-house studio</Badge>}
            <p className="font-display text-3xl font-bold">{mine.length}</p>
            <p className="text-sm text-graphite">published resources</p>
          </div>
        }
      />
      <section className="container-dl py-12">
        {mine.length > 0 ? (
          <ResourceGrid resources={mine} />
        ) : (
          <p className="text-graphite">{name} hasn&apos;t published anything yet.</p>
        )}
      </section>
    </>
  );
}
