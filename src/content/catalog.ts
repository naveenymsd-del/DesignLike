/**
 * The in-repo catalogue: every DesignLike-authored resource, assembled from the
 * library, prompts and content files. Used directly when Supabase is not
 * configured, and as the input to scripts/generate-seed.ts.
 */
import type { LibraryGroup, Resource, ResourceFile, ResourceType } from "@/types/catalog";
import { library } from "@/library";
import { contentResources } from "./resources";
import { prompts } from "./prompts";
import { studio } from "./creators";

const LAUNCH = "2026-12-01T00:00:00.000Z";

const groupType: Record<LibraryGroup, ResourceType> = {
  typography: "typography",
  background: "background",
  interactive: "component",
  effect: "animated-component",
  transition: "animated-component",
  button: "component",
  card: "component",
  hover: "animated-component",
  cursor: "animated-component",
  "three-d": "3d",
  hero: "section",
  section: "section",
  dashboard: "section",
  website: "website",
};
const groupCategory: Record<LibraryGroup, string> = {
  typography: "animated-components",
  background: "backgrounds",
  interactive: "ui-components",
  effect: "animated-components",
  transition: "animated-components",
  button: "ui-components",
  card: "ui-components",
  hover: "animated-components",
  cursor: "animated-components",
  "three-d": "3d",
  hero: "sections",
  section: "sections",
  dashboard: "sections",
  website: "websites",
};

/** Extra downloads for library pieces that ship a full source pack (files in private/packs/). */
const sourcePacks: Record<string, ResourceFile[]> = {
  "hitec-city-live-hero": [
    { name: "hitec-city-source.zip", description: "Full source: live hero, film project, Blender scripts, map data and licences (ZIP, 0.6 MB)", source: "pack" },
    { name: "hitec-city-build-prompt.md", description: "Complete step-by-step build prompt for a coding agent", source: "pack" },
  ],
};

const libraryResources: Resource[] = library.map((e) => ({
  slug: e.key,
  title: e.name,
  summary: e.summary,
  description: e.description,
  type: groupType[e.group],
  category: groupCategory[e.group],
  tags: e.tags,
  tech: ["React", "TypeScript", ...(e.dependencies.length ? e.dependencies.map((d) => d.name) : []), "CSS"],
  styles: [],
  industries: [],
  tone: e.tone,
  animation: [e.group],
  tier: e.tier,
  price: e.tier === "premium" ? e.price : undefined,
  license: e.tier === "premium" ? "dl-standard" : "dl-free",
  creator: studio,
  preview: { kind: "live", key: e.key },
  libraryKey: e.key,
  files: [
    { name: `${e.key}.tsx`, description: "React component (TypeScript)", source: "library" },
    ...(e.generate(Object.fromEntries(e.controls.map((c) => [c.name, c.default]))).html
      ? [{ name: `${e.key}.html`, description: "Framework-free HTML/CSS/JS", source: "library" as const }]
      : []),
    ...(sourcePacks[e.key] ?? []),
  ],
  featured: e.featured,
  sample: true,
  publishedAt: LAUNCH,
  updatedAt: LAUNCH,
  compatibility: [e.browserNotes],
}));

const promptResources: Resource[] = prompts.map((p) => ({
  slug: `prompt-${p.slug}`,
  title: p.title,
  summary: p.summary,
  description: `${p.summary}\n\n${p.instructions}`,
  type: "prompt",
  category: "prompts",
  tags: [...p.style, ...p.industry].map((t) => t.toLowerCase()),
  tech: p.stack,
  styles: p.style,
  industries: p.industry,
  tone: "both",
  animation: [],
  tier: p.tier,
  price: p.tier === "premium" ? p.price : undefined,
  license: p.tier === "premium" ? "dl-standard" : "dl-free",
  creator: studio,
  preview: { kind: "poster", key: p.poster },
  promptSlug: p.slug,
  files: [{ name: `${p.slug}.txt`, description: "Full prompt as plain text", source: "prompt" }],
  sample: true,
  publishedAt: LAUNCH,
  updatedAt: p.updatedAt,
}));

export const catalog: Resource[] = [...contentResources, ...libraryResources, ...promptResources];

export function getCatalogResource(slug: string): Resource | undefined {
  return catalog.find((r) => r.slug === slug);
}
