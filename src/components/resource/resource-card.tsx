import Link from "next/link";
import { RESOURCE_TYPE_LABELS, type Resource } from "@/types/catalog";
import { formatPrice, cn } from "@/lib/utils";
import { TierChip } from "@/components/ui/badge";
import { ResourcePreview } from "./resource-preview";
import { SaveButton } from "@/features/collections/save-button";
import { getPrompt } from "@/content/prompts";

/**
 * Gallery card: just the work. The preview fills a 16:10 frame (live component or poster,
 * edge to edge) and one caption row sits under it: title and kind on the left, the tier
 * chip on the right, all on one baseline. On hover only the picture moves.
 */
export function ResourceCard({ resource, priority = false }: { resource: Resource; priority?: boolean }) {
  const href = `/resources/${resource.slug}`;
  const premium = resource.tier === "premium";

  return (
    <article className="group relative flex flex-col gap-3" data-priority={priority || undefined}>
      <div className="tile-frame aspect-[16/10]">
        <div className="tile-media">
          {resource.type === "prompt" ? <PromptFace resource={resource} /> : <ResourcePreview resource={resource} />}
        </div>
        <div className="absolute right-2.5 top-2.5 z-30 transition-opacity duration-300 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
          <SaveButton slug={resource.slug} title={resource.title} />
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-3 px-0.5">
        <h3 className="flex min-w-0 items-baseline gap-2 font-sans text-[0.9375rem] font-medium leading-6 tracking-[-0.011em] text-ink">
          <Link href={href} className="truncate rounded-sm after:absolute after:inset-0 after:z-20 after:rounded-card after:content-['']">
            {resource.title}
          </Link>
          <span className="shrink-0 text-[0.8125rem] font-normal text-graphite">{RESOURCE_TYPE_LABELS[resource.type].toLowerCase()}</span>
        </h3>
        <TierChip premium={premium} price={premium ? formatPrice(resource.price) : undefined} className="shrink-0" />
      </div>
    </article>
  );
}

function PromptFace({ resource }: { resource: Resource }) {
  const prompt = resource.promptSlug ? getPrompt(resource.promptSlug) : undefined;
  const lines = prompt?.sections.slice(0, 3) ?? [];
  return (
    <div className="grain relative flex h-full flex-col overflow-hidden bg-[linear-gradient(160deg,#f7f5ef,#ece8de)] p-6">
      <p className="truncate text-[0.8125rem] font-medium text-[#6b6455]">{prompt?.targetTools.join(", ") ?? "Any AI coding tool"}</p>
      <div className="mt-4 flex-1 space-y-2.5 overflow-hidden font-mono text-[0.72rem] leading-relaxed text-[#3b382f] [mask-image:linear-gradient(to_bottom,#000_50%,transparent)]">
        {lines.map((s) => (
          <p key={s.heading}>
            <span className="font-medium text-[#8a5a1c]">## {s.heading}</span>
            <br />
            {s.body.slice(0, 150)}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Full-bleed gallery grid: 4 columns from 1280px, 3 / 2 / 1 below, 10px gaps. */
export function ResourceGrid({ resources, className }: { resources: Resource[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-1 gap-x-3 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", className)}>
      {resources.map((r, i) => (
        <li key={r.slug} className="relative min-w-0">
          <ResourceCard resource={r} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
