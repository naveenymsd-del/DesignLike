import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as cobaltMonolithHero } from "./entries/cobalt-monolith-hero";
import { entry as daydreamEditorialHero } from "./entries/daydream-editorial-hero";
import { entry as tinyPlanetHero } from "./entries/tiny-planet-hero";
import { entry as mistMeadowHero } from "./entries/mist-meadow-hero";
import { entry as duotoneBrandDeck } from "./entries/duotone-brand-deck";
import { entry as glassTrailDashboard } from "./entries/glass-trail-dashboard";
import { entry as editorialIndexSection } from "./entries/editorial-index-section";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [
  cobaltMonolithHero,
  daydreamEditorialHero,
  tinyPlanetHero,
  mistMeadowHero,
  duotoneBrandDeck,
  glassTrailDashboard,
  editorialIndexSection,
];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "cobalt-monolith-hero": () => import("./previews/cobalt-monolith-hero"),
  "daydream-editorial-hero": () => import("./previews/daydream-editorial-hero"),
  "tiny-planet-hero": () => import("./previews/tiny-planet-hero"),
  "mist-meadow-hero": () => import("./previews/mist-meadow-hero"),
  "duotone-brand-deck": () => import("./previews/duotone-brand-deck"),
  "glass-trail-dashboard": () => import("./previews/glass-trail-dashboard"),
  "editorial-index-section": () => import("./previews/editorial-index-section"),
};
