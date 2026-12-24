import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as aerialCourtHero } from "./entries/aerial-court-hero";
import { entry as aerialLawnHero } from "./entries/aerial-lawn-hero";
import { entry as storybookJourneyHero } from "./entries/storybook-journey-hero";
import { entry as wilderness404 } from "./entries/wilderness-404";
import { entry as riverPosterSection } from "./entries/river-poster-section";
import { entry as inkHeritageFooter } from "./entries/ink-heritage-footer";
import { entry as grainHillsFooter } from "./entries/grain-hills-footer";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [aerialCourtHero, aerialLawnHero, storybookJourneyHero, wilderness404, riverPosterSection, inkHeritageFooter, grainHillsFooter];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "aerial-court-hero": () => import("./previews/aerial-court-hero"),
  "aerial-lawn-hero": () => import("./previews/aerial-lawn-hero"),
  "storybook-journey-hero": () => import("./previews/storybook-journey-hero"),
  "wilderness-404": () => import("./previews/wilderness-404"),
  "river-poster-section": () => import("./previews/river-poster-section"),
  "ink-heritage-footer": () => import("./previews/ink-heritage-footer"),
  "grain-hills-footer": () => import("./previews/grain-hills-footer"),
};
