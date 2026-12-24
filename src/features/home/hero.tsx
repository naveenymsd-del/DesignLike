import type { CSSProperties } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { TierChip } from "@/components/ui/badge";
import { LivePreview } from "@/library/live-preview";
import { defaultValues, posterFor } from "@/components/resource/resource-preview";
import { formatPrice, cn } from "@/lib/utils";
import type { Resource } from "@/types/catalog";

type Counts = { total: number; live: number; free: number };

/** Shape of each wall tile: square and landscape frames alternate so the wall reads as hung, not tiled. */
const WALL = ["aspect-square", "aspect-[16/11]", "aspect-[16/11]", "aspect-square"] as const;

/**
 * The home opening: one large, tight headline, the two library CTAs, real counts, and a wall of
 * flagship pieces running live. One orchestrated entrance (CSS, so reduced motion simply shows
 * the final frame): the headline lines rise out of their masks, then the wall settles in.
 */
export function Hero({ counts, pieces }: { counts: Counts; pieces: Resource[] }) {
  const wall = pieces.slice(0, 4);
  return (
    <section aria-labelledby="hero-h" className="relative px-[var(--gutter)] pb-20 pt-10 md:pb-28 md:pt-16 lg:pt-14">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-5 xl:pr-6">
          <h1 id="hero-h" className="text-[clamp(3.25rem,6.4vw,6.75rem)] font-semibold leading-[0.93] tracking-[-0.05em]">
            {["Design", "beyond the", "expected."].map((line, i) => (
              <span key={line} className="enter-line" style={{ "--i": i } as CSSProperties}>
                <span>{line}</span>
              </span>
            ))}
          </h1>
          <p className="enter-fade mt-7 max-w-[30rem] text-[1.0625rem] leading-[1.6] text-graphite" style={{ "--d": "420ms" } as CSSProperties}>
            Original interfaces, live components, cinematic backgrounds and build-ready prompts. Try every piece in your browser before you take the code.
          </p>
          <div className="enter-fade mt-9 flex flex-wrap gap-3" style={{ "--d": "520ms" } as CSSProperties}>
            <Link href="/explore" className={buttonClass("primary", "lg")}>
              Explore the Library
            </Link>
            <Link href="/components" className={buttonClass("outline", "lg")}>
              Explore Interactive Components
            </Link>
          </div>
          <dl className="enter-fade mt-12 grid max-w-[28rem] grid-cols-3 gap-6 border-t border-rule pt-6" style={{ "--d": "640ms" } as CSSProperties}>
            {[
              [counts.total, "resources"],
              [counts.live, "run live"],
              [counts.free, "free to use"],
            ].map(([n, label]) => (
              <div key={label} className="flex flex-col-reverse gap-1">
                <dt className="text-[0.8125rem] text-graphite">{label}</dt>
                <dd className="tabular font-display text-[1.75rem] font-semibold leading-none tracking-[-0.04em]">{n}</dd>
              </div>
            ))}
          </dl>
        </div>

        {wall.length > 0 && (
          <div className="min-w-0 lg:col-span-7">
            {/* Wide screens: two staggered columns, hung like a small exhibition wall. */}
            <ul aria-label="Featured pieces, running live" className="hidden grid-cols-2 gap-3 lg:grid">
              {[0, 1].map((col) => (
                <li key={col} className={cn("flex flex-col gap-3", col === 1 && "pt-16")}>
                  <ul className="flex flex-col gap-6">
                    {wall
                      .map((r, i) => ({ r, i }))
                      .filter(({ i }) => i % 2 === col)
                      .map(({ r, i }) => (
                        <li key={r.slug}>
                          <WallTile resource={r} index={i} frame={WALL[i]} />
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
            {/* Small screens: a swipeable strip. */}
            <ul aria-label="Featured pieces, running live" className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] lg:hidden">
              {wall.map((r, i) => (
                <li key={r.slug} className="w-[78%] shrink-0 snap-start sm:w-[46%]">
                  <WallTile resource={r} index={i} frame="aspect-[4/5]" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function WallTile({ resource, index, frame }: { resource: Resource; index: number; frame: string }) {
  const premium = resource.tier === "premium";
  const key = resource.libraryKey!;
  return (
    <figure className="enter-tile group relative flex flex-col gap-3" style={{ "--i": index } as CSSProperties}>
      {/* The picture is a link too, but the pointer still reaches the live piece inside it, so it reacts on hover. */}
      <Link href={`/resources/${resource.slug}`} tabIndex={-1} aria-hidden className={cn("tile-frame block shadow-[0_30px_60px_-40px_rgb(22_22_26/0.45)]", frame)}>
        <span className="tile-media block">
          <LivePreview libraryKey={key} values={defaultValues(key)} poster={posterFor(key)} label={`${resource.title}, live: ${resource.summary}`} className="h-full w-full" />
        </span>
      </Link>
      <figcaption className="flex min-w-0 items-center justify-between gap-3 px-0.5">
        <Link href={`/resources/${resource.slug}`} className="truncate rounded-sm text-[0.9375rem] font-medium tracking-[-0.011em] text-ink">
          {resource.title}
        </Link>
        <TierChip premium={premium} price={premium ? formatPrice(resource.price) : undefined} className="shrink-0" />
      </figcaption>
    </figure>
  );
}
