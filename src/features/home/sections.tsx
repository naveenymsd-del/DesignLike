import Link from "next/link";
import type { Resource } from "@/types/catalog";
import { ResourceGrid } from "@/components/resource/resource-card";
import { buttonClass } from "@/components/ui/button";
import type { ToolMeta } from "@/tools";

/** Lowercase section heading with a "see all" link, set on the page gutter. */
export function SectionHead({ id, title, href, intro }: { id: string; title: string; href?: string; intro?: string }) {
  return (
    <div className="flex items-end justify-between gap-6 px-[var(--gutter)] pb-6 md:pb-8">
      <div className="min-w-0">
        <h2 id={id} className="text-[clamp(1.875rem,3.2vw,2.75rem)] font-semibold lowercase leading-[1] tracking-[-0.045em]">
          {title}
        </h2>
        {intro && <p className="mt-3 max-w-xl text-[0.9375rem] leading-[1.55] text-graphite">{intro}</p>}
      </div>
      {href && (
        <Link href={href} className="shrink-0 rounded-full border border-rule px-4 py-1.5 text-[0.875rem] text-ink transition-colors hover:border-ink">
          see all
        </Link>
      )}
    </div>
  );
}

/** A gallery section: heading row, then the full-bleed grid. */
export function GallerySection({
  id,
  title,
  intro,
  href,
  items,
  count = 8,
  first = false,
}: {
  id: string;
  title: string;
  intro?: string;
  href: string;
  items: Resource[];
  count?: number;
  first?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={id} className={first ? "border-t border-rule pt-14 md:pt-20" : "pt-24 md:pt-36"}>
      <SectionHead id={id} title={title} intro={intro} href={href} />
      <div className="px-3">
        <ResourceGrid resources={items.slice(0, count)} />
      </div>
    </section>
  );
}

/** Tools: each tile is its own output colour, captioned like a gallery card. */
export function ToolsGrid({ tools }: { tools: ToolMeta[] }) {
  if (!tools.length) return null;
  return (
    <section aria-labelledby="tools-h" className="pt-24 md:pt-36">
      <SectionHead id="tools-h" title="tools" intro="Browser tools that output CSS you can paste. Nothing you load leaves your device." href="/tools" />
      <ul className="grid grid-cols-1 gap-x-3 gap-y-8 px-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.slice(0, 8).map((t) => (
          <li key={t.slug}>
            <Link href={`/tools/${t.slug}`} className="group flex flex-col gap-3">
              <span className="tile-frame block aspect-[16/10]">
                <span aria-hidden className="tile-media grain block" style={{ background: t.swatch }} />
              </span>
              <span className="flex min-w-0 items-center justify-between gap-3 px-0.5">
                <span className="truncate text-[0.9375rem] font-medium tracking-[-0.011em] text-ink">{t.name}</span>
                <span className="chip-tier chip-free shrink-0 text-graphite">{t.outputs[0]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pricing: the plain facts in one row. */
export function PricingIntro({ free, total, from }: { free: number; total: number; from?: string }) {
  return (
    <section aria-labelledby="price-h" className="px-[var(--gutter)] pb-28 pt-24 md:pb-36 md:pt-36">
      <div className="grid gap-10 rounded-[20px] bg-mat-deep px-6 py-12 md:grid-cols-[1.3fr_1fr] md:items-end md:px-12 md:py-16">
        <div>
          <h2 id="price-h" className="text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            Pay once per piece.
            <br />
            <span className="text-graphite">Nothing recurring.</span>
          </h2>
          <p className="mt-5 max-w-xl text-[1rem] leading-[1.6] text-graphite">
            {free} of {total} resources are free, commercial work included. Premium pieces are a one-time purchase{from ? ` from ${from}` : ""}, in USD through
            PayPal. No subscription, no seat counting.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 md:justify-end">
          <Link href="/pricing" className={buttonClass("primary", "lg")}>
            see pricing and licences
          </Link>
          <Link href="/free" className={buttonClass("outline", "lg")}>
            browse free resources
          </Link>
        </div>
      </div>
    </section>
  );
}
