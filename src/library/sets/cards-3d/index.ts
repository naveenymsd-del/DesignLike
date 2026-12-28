import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as lenticular } from "./entries/lenticular";
import { entry as polaroidDevelop } from "./entries/polaroid-develop";
import { entry as boardingPass } from "./entries/boarding-pass";
import { entry as vinylSleeve } from "./entries/vinyl-sleeve";
import { entry as brushedMetal } from "./entries/brushed-metal";
import { entry as specimenJar } from "./entries/specimen-jar";
import { entry as blueprintDraw } from "./entries/blueprint-draw";
import { entry as rolodex } from "./entries/rolodex";
import { entry as glassPerfume } from "./entries/glass-perfume";
import { entry as chromeType } from "./entries/chrome-type";
import { entry as keycaps } from "./entries/keycaps";
import { entry as oceanPlanet } from "./entries/ocean-planet";
import { entry as crystalGeode } from "./entries/crystal-geode";
import { entry as paperCrane } from "./entries/paper-crane";
import { entry as clothBanner } from "./entries/cloth-banner";
import { entry as ripplePool } from "./entries/ripple-pool";
import { entry as hitecCityLiveHero } from "./entries/hitec-city-live-hero";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [lenticular, polaroidDevelop, boardingPass, vinylSleeve, brushedMetal, specimenJar, blueprintDraw, rolodex, glassPerfume, chromeType, keycaps, oceanPlanet, crystalGeode, paperCrane, clothBanner, ripplePool, hitecCityLiveHero];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  lenticular: () => import("./previews/lenticular"),
  "polaroid-develop": () => import("./previews/polaroid-develop"),
  "boarding-pass": () => import("./previews/boarding-pass"),
  "vinyl-sleeve": () => import("./previews/vinyl-sleeve"),
  "brushed-metal": () => import("./previews/brushed-metal"),
  "specimen-jar": () => import("./previews/specimen-jar"),
  "blueprint-draw": () => import("./previews/blueprint-draw"),
  rolodex: () => import("./previews/rolodex"),
  "glass-perfume": () => import("./previews/glass-perfume"),
  "chrome-type": () => import("./previews/chrome-type"),
  keycaps: () => import("./previews/keycaps"),
  "ocean-planet": () => import("./previews/ocean-planet"),
  "crystal-geode": () => import("./previews/crystal-geode"),
  "paper-crane": () => import("./previews/paper-crane"),
  "cloth-banner": () => import("./previews/cloth-banner"),
  "ripple-pool": () => import("./previews/ripple-pool"),
  "hitec-city-live-hero": () => import("./previews/hitec-city-live-hero"),
};
