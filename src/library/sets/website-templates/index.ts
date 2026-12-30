import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as jewelleryHouseWebsite } from "./entries/jewellery-house-website";
import { entry as photographerPortfolioWebsite } from "./entries/photographer-portfolio-website";
import { entry as selvedgeAtelierWebsite } from "./entries/selvedge-atelier-website";
import { entry as afterhoursCityWebsite } from "./entries/afterhours-city-website";
import { entry as spanHouseWebsite } from "./entries/span-house-website";
import { entry as strengthClubWebsite } from "./entries/strength-club-website";
import { entry as neighbourhoodCafeWebsite } from "./entries/neighbourhood-cafe-website";
import { entry as fineDiningWebsite } from "./entries/fine-dining-website";
import { entry as fashionLabelWebsite } from "./entries/fashion-label-website";
import { entry as furnitureWorkshopWebsite } from "./entries/furniture-workshop-website";
import { entry as interiorsStudioWebsite } from "./entries/interiors-studio-website";
import { entry as familyClinicWebsite } from "./entries/family-clinic-website";
import { entry as playSchoolWebsite } from "./entries/play-school-website";
import { entry as potteryStudioWebsite } from "./entries/pottery-studio-website";

/** Entries in this set, featured first. Append imports here. */
export const entries: LibraryEntry[] = [afterhoursCityWebsite, spanHouseWebsite, potteryStudioWebsite, jewelleryHouseWebsite, photographerPortfolioWebsite, selvedgeAtelierWebsite, strengthClubWebsite, neighbourhoodCafeWebsite, fineDiningWebsite, fashionLabelWebsite, furnitureWorkshopWebsite, interiorsStudioWebsite, familyClinicWebsite, playSchoolWebsite];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "jewellery-house-website": () => import("./previews/jewellery-house-website"),
  "photographer-portfolio-website": () => import("./previews/photographer-portfolio-website"),
  "selvedge-atelier-website": () => import("./previews/selvedge-atelier-website"),
  "afterhours-city-website": () => import("./previews/afterhours-city-website"),
  "span-house-website": () => import("./previews/span-house-website"),
  "strength-club-website": () => import("./previews/strength-club-website"),
  "neighbourhood-cafe-website": () => import("./previews/neighbourhood-cafe-website"),
  "fine-dining-website": () => import("./previews/fine-dining-website"),
  "fashion-label-website": () => import("./previews/fashion-label-website"),
  "furniture-workshop-website": () => import("./previews/furniture-workshop-website"),
  "interiors-studio-website": () => import("./previews/interiors-studio-website"),
  "family-clinic-website": () => import("./previews/family-clinic-website"),
  "play-school-website": () => import("./previews/play-school-website"),
  "pottery-studio-website": () => import("./previews/pottery-studio-website"),
};
