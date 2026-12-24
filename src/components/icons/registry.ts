/**
 * The full Quire registry: every icon definition in one list, for the /icons
 * browser, the ZIP export and tests. App code should import named components from
 * "@/components/icons" instead, so unused icons are tree-shaken away.
 */
import * as defs from "./defs";
import type { IconDef } from "./core";

export const quireIcons: IconDef[] = (Object.values(defs) as IconDef[]).sort((a, b) => a.name.localeCompare(b.name));

const byName = new Map(quireIcons.map((d) => [d.name, d]));

export function getIconDef(name: string): IconDef | undefined {
  return byName.get(name);
}
