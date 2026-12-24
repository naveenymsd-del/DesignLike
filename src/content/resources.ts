import type { Resource } from "@/types/catalog";
import { conceptResources } from "./resources-concepts";
import { sectionResources } from "./resources-sections";
import { motionResources } from "./resources-motion";
import { iconResources } from "./resources-icons";
import { fontResources } from "./fonts";

/** Non-library resources previewed by posters. Library-backed resources are derived in ./catalog.ts. */
export const contentResources: Resource[] = [...conceptResources, ...sectionResources, ...motionResources, ...iconResources, ...fontResources];
