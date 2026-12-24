import type { LibraryEntry } from "@/types/catalog";
import type { PreviewLoader } from "@/library/preview-registry";
import { entry as missionControl } from "./entries/mission-control";
import { entry as synthRack } from "./entries/synth-rack";
import { entry as fieldNotebook } from "./entries/field-notebook";
import { entry as airTraffic } from "./entries/air-traffic";
import { entry as greenhouse } from "./entries/greenhouse";

/** Entries in this set. Append imports here. */
export const entries: LibraryEntry[] = [missionControl, synthRack, fieldNotebook, airTraffic, greenhouse];

/** key -> lazy preview loader for this set. Paths are relative to this folder. */
export const loaders: Record<string, PreviewLoader> = {
  "mission-control": () => import("./previews/mission-control"),
  "synth-rack": () => import("./previews/synth-rack"),
  "field-notebook": () => import("./previews/field-notebook"),
  "air-traffic": () => import("./previews/air-traffic"),
  greenhouse: () => import("./previews/greenhouse"),
};
