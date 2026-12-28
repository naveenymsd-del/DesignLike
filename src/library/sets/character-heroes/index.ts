import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as tuckErrandHero } from "./entries/tuck-errand-hero";
import { entry as wickLanternwakeHero } from "./entries/wick-lanternwake-hero";
import { entry as pellCharacterSheet } from "./entries/pell-character-sheet";

/** Entries in this set: original characters modelled and animated in Blender. */
export const entries: LibraryEntry[] = [tuckErrandHero, wickLanternwakeHero, pellCharacterSheet];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "tuck-errand-hero": () => import("./previews/tuck-errand-hero"),
  "wick-lanternwake-hero": () => import("./previews/wick-lanternwake-hero"),
  "pell-character-sheet": () => import("./previews/pell-character-sheet"),
};
