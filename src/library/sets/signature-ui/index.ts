import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as letterpress } from "./entries/letterpress";
import { entry as fuse } from "./entries/fuse";
import { entry as mercury } from "./entries/mercury";
import { entry as aperture } from "./entries/aperture";
import { entry as neonTube } from "./entries/neon-tube";
import { entry as tapeMeasure } from "./entries/tape-measure";
import { entry as thermal } from "./entries/thermal";
import { entry as origami } from "./entries/origami";
import { entry as loupe } from "./entries/loupe";
import { entry as frostedWipe } from "./entries/frosted-wipe";
import { entry as inkBleedLinks } from "./entries/ink-bleed-links";
import { entry as xray } from "./entries/xray";
import { entry as dominoGrid } from "./entries/domino-grid";
import { entry as paperPeel } from "./entries/paper-peel";
import { entry as focusReticle } from "./entries/focus-reticle";
import { entry as rope } from "./entries/rope";
import { entry as torch } from "./entries/torch";
import { entry as cometInk } from "./entries/comet-ink";
import { entry as chalk } from "./entries/chalk";
import { entry as lensCursor } from "./entries/lens-cursor";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [letterpress, fuse, mercury, aperture, neonTube, tapeMeasure, thermal, origami, loupe, frostedWipe, inkBleedLinks, xray, dominoGrid, paperPeel, focusReticle, rope, torch, cometInk, chalk, lensCursor];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "letterpress": () => import("./previews/letterpress"),
  "fuse": () => import("./previews/fuse"),
  "mercury": () => import("./previews/mercury"),
  "aperture": () => import("./previews/aperture"),
  "neon-tube": () => import("./previews/neon-tube"),
  "tape-measure": () => import("./previews/tape-measure"),
  "thermal": () => import("./previews/thermal"),
  "origami": () => import("./previews/origami"),
  "loupe": () => import("./previews/loupe"),
  "frosted-wipe": () => import("./previews/frosted-wipe"),
  "ink-bleed-links": () => import("./previews/ink-bleed-links"),
  "xray": () => import("./previews/xray"),
  "domino-grid": () => import("./previews/domino-grid"),
  "paper-peel": () => import("./previews/paper-peel"),
  "focus-reticle": () => import("./previews/focus-reticle"),
  "rope": () => import("./previews/rope"),
  "torch": () => import("./previews/torch"),
  "comet-ink": () => import("./previews/comet-ink"),
  "chalk": () => import("./previews/chalk"),
  "lens-cursor": () => import("./previews/lens-cursor"),
};
