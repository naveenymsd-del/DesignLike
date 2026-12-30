import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as conveyorCheckout } from "./entries/conveyor-checkout";
import { entry as shredderDelete } from "./entries/shredder-delete";
import { entry as ferrofluidButton } from "./entries/ferrofluid-button";
import { entry as knitButton } from "./entries/knit-button";
import { entry as poolFloatButton } from "./entries/pool-float-button";
import { entry as sunflowerButton } from "./entries/sunflower-button";
import { entry as swipeSet } from "./entries/swipe-set";
import { entry as analogControls } from "./entries/analog-controls";
import { entry as aquariumGlassButton } from "./entries/aquarium-glass-button";
import { entry as loaderKit } from "./entries/loader-kit";
import { entry as perpetualCalendarPicker } from "./entries/perpetual-calendar-picker";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [
  conveyorCheckout,
  shredderDelete,
  ferrofluidButton,
  knitButton,
  poolFloatButton,
  sunflowerButton,
  swipeSet,
  analogControls,
  aquariumGlassButton,
  loaderKit,
  perpetualCalendarPicker,
];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "conveyor-checkout": () => import("./previews/conveyor-checkout"),
  "shredder-delete": () => import("./previews/shredder-delete"),
  "ferrofluid-button": () => import("./previews/ferrofluid-button"),
  "knit-button": () => import("./previews/knit-button"),
  "pool-float-button": () => import("./previews/pool-float-button"),
  "sunflower-button": () => import("./previews/sunflower-button"),
  "swipe-set": () => import("./previews/swipe-set"),
  "analog-controls": () => import("./previews/analog-controls"),
  "aquarium-glass-button": () => import("./previews/aquarium-glass-button"),
  "loader-kit": () => import("./previews/loader-kit"),
  "perpetual-calendar-picker": () => import("./previews/perpetual-calendar-picker"),
};
