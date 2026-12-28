import type { Metadata } from "next";
import { getCatalog } from "@/features/catalog/queries";
import { tools } from "@/tools";
import { Hero } from "@/features/home/hero";
import { GallerySection, PricingIntro, Spotlight, ToolsGrid } from "@/features/home/sections";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/utils";
import type { Resource } from "@/types/catalog";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — ${site.tagline}` },
  alternates: { canonical: "/" },
};

const isLive = (r: Resource) => Number(r.preview.kind === "live");
const featuredFirst = (a: Resource, b: Resource) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || isLive(b) - isLive(a) || a.title.localeCompare(b.title);

export default async function HomePage() {
  const { resources } = await getCatalog();
  const live = resources.filter((r) => r.preview.kind === "live");
  const free = resources.filter((r) => r.tier === "free").length;
  const featured = [...resources].sort(featuredFirst);
  const components = resources.filter((r) => ["animated-component", "typography", "component"].includes(r.type)).sort(featuredFirst);
  const backgrounds = resources.filter((r) => r.type === "background").sort(featuredFirst);
  const prompts = resources.filter((r) => r.type === "prompt").sort((a, b) => Number(a.tier === "premium") - Number(b.tier === "premium") || a.title.localeCompare(b.title));
  // Hero wall: flagship live pieces, one per kind where possible, so the wall shows range.
  const pieces: Resource[] = [];
  for (const r of featured.filter((x) => x.preview.kind === "live" && x.libraryKey)) {
    if (pieces.length >= 4) break;
    if (!pieces.some((p) => p.type === r.type)) pieces.push(r);
  }
  for (const r of featured) if (pieces.length < 4 && !pieces.includes(r) && r.preview.kind === "live" && r.libraryKey) pieces.push(r);
  const onWall = new Set(pieces.map((p) => p.slug));
  const spotlight = resources.find((r) => r.slug === "hitec-city-live-hero" && r.tier === "premium" && r.price);
  const premiumPrices = resources.filter((r) => r.tier === "premium" && r.price).map((r) => r.price!.amountMinor);
  const from = premiumPrices.length ? formatPrice({ amountMinor: Math.min(...premiumPrices), currency: "USD" }) : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    potentialAction: { "@type": "SearchAction", target: `${site.url}/search?q={query}`, "query-input": "required name=query" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero counts={{ total: resources.length, live: live.length, free }} pieces={pieces} />
      <Spotlight resource={spotlight} price={spotlight?.price ? formatPrice(spotlight.price) : undefined} />
      <GallerySection id="featured-h" title="new and notable" intro="Hand-picked from the library: interfaces, components and backgrounds worth starting from." href="/explore" items={featured.filter((r) => !onWall.has(r.slug))} count={12} first />
      <GallerySection id="components-h" title="components" intro="Live, configurable motion pieces with copyable React and CSS." href="/components" items={components} />
      <GallerySection id="backgrounds-h" title="backgrounds" intro="Generative canvases that move with intent and rest under reduced motion." href="/backgrounds" items={backgrounds} />
      <GallerySection id="prompts-h" title="prompts" intro="Structured build briefs for Claude Code, Cursor, ChatGPT and Codex." href="/prompts" items={prompts} count={4} />
      <ToolsGrid tools={tools} />
      <PricingIntro free={free} total={resources.length} from={from} />
    </>
  );
}
