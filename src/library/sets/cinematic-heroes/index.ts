import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as gladeSignHero } from "./entries/glade-sign-hero";
import { entry as lampDioramaHero } from "./entries/lamp-diorama-hero";
import { entry as conceptCarLanding } from "./entries/concept-car-landing";
import { entry as amberPortfolioHero } from "./entries/amber-portfolio-hero";
import { entry as crimsonStudioHero } from "./entries/crimson-studio-hero";
import { entry as creatorIntroHero } from "./entries/creator-intro-hero";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [creatorIntroHero, gladeSignHero, conceptCarLanding, crimsonStudioHero, lampDioramaHero, amberPortfolioHero];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "glade-sign-hero": () => import("./previews/glade-sign-hero"),
  "lamp-diorama-hero": () => import("./previews/lamp-diorama-hero"),
  "concept-car-landing": () => import("./previews/concept-car-landing"),
  "amber-portfolio-hero": () => import("./previews/amber-portfolio-hero"),
  "crimson-studio-hero": () => import("./previews/crimson-studio-hero"),
  "creator-intro-hero": () => import("./previews/creator-intro-hero"),
};
