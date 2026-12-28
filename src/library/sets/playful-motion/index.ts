import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as mascotBuilderStudio } from "./entries/mascot-builder-studio";
import { entry as meltdownLoopHero } from "./entries/meltdown-loop-hero";
import { entry as letterbloomAsciiHero } from "./entries/letterbloom-ascii-hero";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [mascotBuilderStudio, meltdownLoopHero, letterbloomAsciiHero];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "mascot-builder-studio": () => import("./previews/mascot-builder-studio"),
  "meltdown-loop-hero": () => import("./previews/meltdown-loop-hero"),
  "letterbloom-ascii-hero": () => import("./previews/letterbloom-ascii-hero"),
};
