import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as darkroomHero } from "./entries/darkroom-hero";
import { entry as departureBoardHero } from "./entries/departure-board-hero";
import { entry as seismographHero } from "./entries/seismograph-hero";
import { entry as mixingDeskHero } from "./entries/mixing-desk-hero";
import { entry as planetariumHero } from "./entries/planetarium-hero";
import { entry as risoPrintHero } from "./entries/riso-print-hero";
import { entry as vendingPricing } from "./entries/vending-pricing";
import { entry as corkboardTestimonials } from "./entries/corkboard-testimonials";
import { entry as periodicFeatures } from "./entries/periodic-features";
import { entry as cardCatalogFaq } from "./entries/card-catalog-faq";
import { entry as skylineFooter } from "./entries/skyline-footer";
import { entry as gaugesStats } from "./entries/gauges-stats";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [
  darkroomHero, departureBoardHero, seismographHero, mixingDeskHero, planetariumHero, risoPrintHero, vendingPricing, corkboardTestimonials, periodicFeatures, cardCatalogFaq, skylineFooter, gaugesStats,
];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "darkroom-hero": () => import("./previews/darkroom-hero"),
  "departure-board-hero": () => import("./previews/departure-board-hero"),
  "seismograph-hero": () => import("./previews/seismograph-hero"),
  "mixing-desk-hero": () => import("./previews/mixing-desk-hero"),
  "planetarium-hero": () => import("./previews/planetarium-hero"),
  "riso-print-hero": () => import("./previews/riso-print-hero"),
  "vending-pricing": () => import("./previews/vending-pricing"),
  "corkboard-testimonials": () => import("./previews/corkboard-testimonials"),
  "periodic-features": () => import("./previews/periodic-features"),
  "card-catalog-faq": () => import("./previews/card-catalog-faq"),
  "skyline-footer": () => import("./previews/skyline-footer"),
  "gauges-stats": () => import("./previews/gauges-stats"),
};
