import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { shareImage } from "@/config/site";
import type { ResourceType, Tier } from "@/types/catalog";
import { PageHeader } from "@/components/layout/page-header";
import { LibraryView, LibrarySkeleton } from "./library-view";

export interface ListingConfig {
  path: string;
  title: string;
  metaTitle?: string;
  intro: string;
  types?: ResourceType[];
  tier?: Tier;
  actions?: ReactNode;
  autoFocus?: boolean;
}

export function listingMetadata(c: ListingConfig): Metadata {
  return {
    title: c.metaTitle ?? c.title,
    description: c.intro,
    alternates: { canonical: c.path },
    openGraph: { title: c.metaTitle ?? c.title, description: c.intro, url: c.path, images: [shareImage] },
  };
}

export function ListingPage({ config, searchParams }: { config: ListingConfig; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <PageHeader title={config.title} intro={config.intro} actions={config.actions} />
      <section className="pb-20 md:pb-28">
        <Suspense fallback={<LibrarySkeleton />}>
          <LibraryView searchParams={searchParams} types={config.types} tier={config.tier} basePath={config.path} autoFocus={config.autoFocus} />
        </Suspense>
      </section>
    </>
  );
}
