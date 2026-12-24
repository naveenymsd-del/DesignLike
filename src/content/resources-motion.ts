import type { Resource } from "@/types/catalog";
import { studio } from "./creators";
import { motionPacks } from "./motion/packs";
import { presetsInPack } from "./motion/presets";

const LAUNCH = "2026-12-20T00:00:00.000Z";

/**
 * Motion packs from the motion lab (/animations), one catalogue resource each.
 * Files are generated from the preset definitions by the download route
 * (src/features/motion-lab/export.ts), so the code and the lab never disagree.
 */
export const motionResources: Resource[] = motionPacks.map((pack) => {
  const presets = presetsInPack(pack.id);
  return {
    slug: pack.resourceSlug,
    title: `${pack.name} motion pack`,
    summary: pack.summary,
    description: `${pack.description}\n\nIncluded presets: ${presets.map((p) => p.name).join(", ")}. Every one of them can be tuned and previewed live in the motion lab at /animations?pack=${pack.id}.`,
    type: "animation",
    category: "animations",
    tags: pack.tags,
    tech: ["CSS", "Web Animations API", "React", "TypeScript"],
    styles: [],
    industries: [],
    tone: "both",
    animation: ["spring", pack.kind.toLowerCase()],
    tier: pack.tier,
    price: pack.tier === "premium" ? pack.price : undefined,
    license: pack.tier === "premium" ? "dl-standard" : "dl-free",
    creator: studio,
    preview: { kind: "poster", key: pack.resourceSlug },
    files: [
      { name: `${pack.id}.css`, description: `All ${presets.length} presets as CSS keyframes and classes`, source: "library" },
      { name: `${pack.id}.js`, description: "Web Animations API module with spring easings", source: "library" },
    ],
    sample: true,
    publishedAt: LAUNCH,
    updatedAt: LAUNCH,
    compatibility: [
      "CSS linear() easing: Chrome 113, Safari 17.2, Firefox 112 and later. Older browsers ignore the easing and fall back to the default curve.",
    ],
  };
});
