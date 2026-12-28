import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as liquidGlassHero } from "./entries/liquid-glass-hero";
import { entry as aiCoreHero } from "./entries/ai-core-hero";
import { entry as holoGlobeHero } from "./entries/holo-globe-hero";
import { entry as glassCityHero } from "./entries/glass-city-hero";
import { entry as frostRibbonsHero } from "./entries/frost-ribbons-hero";
import { entry as flowWatchHero } from "./entries/flow-watch-hero";

/** Entries in this set (Blender-rendered glass heroes), featured first. Append imports here. */
export const entries: LibraryEntry[] = [flowWatchHero, liquidGlassHero, holoGlobeHero, aiCoreHero, glassCityHero, frostRibbonsHero];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "liquid-glass-hero": () => import("./previews/liquid-glass-hero"),
  "ai-core-hero": () => import("./previews/ai-core-hero"),
  "holo-globe-hero": () => import("./previews/holo-globe-hero"),
  "glass-city-hero": () => import("./previews/glass-city-hero"),
  "frost-ribbons-hero": () => import("./previews/frost-ribbons-hero"),
  "flow-watch-hero": () => import("./previews/flow-watch-hero"),
};
