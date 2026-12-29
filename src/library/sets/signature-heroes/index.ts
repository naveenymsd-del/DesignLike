import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as heftTypeHero } from "./entries/heft-type-hero";
import { entry as paperDioramaHero } from "./entries/paper-diorama-hero";
import { entry as sandGardenHero } from "./entries/sand-garden-hero";
import { entry as isoTownHero } from "./entries/iso-town-hero";
import { entry as pinscreenHero } from "./entries/pinscreen-hero";
import { entry as swissGridHero } from "./entries/swiss-grid-hero";
import { entry as thermalHouseHero } from "./entries/thermal-house-hero";
import { entry as collageHero } from "./entries/collage-hero";
import { entry as blindsLightHero } from "./entries/blinds-light-hero";
import { entry as clayToysHero } from "./entries/clay-toys-hero";
import { entry as livingBustHero } from "./entries/living-bust-hero";

/** Entries in this set, featured pieces first. Append imports here. */
export const entries: LibraryEntry[] = [livingBustHero, pinscreenHero, isoTownHero, heftTypeHero, thermalHouseHero, sandGardenHero, swissGridHero, collageHero, paperDioramaHero, blindsLightHero, clayToysHero];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "heft-type-hero": () => import("./previews/heft-type-hero"),
  "paper-diorama-hero": () => import("./previews/paper-diorama-hero"),
  "sand-garden-hero": () => import("./previews/sand-garden-hero"),
  "iso-town-hero": () => import("./previews/iso-town-hero"),
  "pinscreen-hero": () => import("./previews/pinscreen-hero"),
  "swiss-grid-hero": () => import("./previews/swiss-grid-hero"),
  "thermal-house-hero": () => import("./previews/thermal-house-hero"),
  "collage-hero": () => import("./previews/collage-hero"),
  "blinds-light-hero": () => import("./previews/blinds-light-hero"),
  "clay-toys-hero": () => import("./previews/clay-toys-hero"),
  "living-bust-hero": () => import("./previews/living-bust-hero"),
};
