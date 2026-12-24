import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/crystal-geode";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "crystal", label: "Crystal", type: "color", default: "#7a3f8f" },
  { name: "agate", label: "Agate band", type: "color", default: "#8da2b8" },
  { name: "rock", label: "Rind", type: "color", default: "#8a7560" },
  { name: "density", label: "Crystal density", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "lightSpeed", label: "Light speed", type: "range", min: 0, max: 1, step: 0.05, default: 0.4 },
  { name: "sparkle", label: "Sparkle", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  { name: "tilt", label: "Turn", type: "range", min: -0.6, max: 0.6, step: 0.05, default: 0.15 },
];

export const entry = makeEntry({
  key: "crystal-geode",
  name: "Crystal geode",
  component: "CrystalGeode",
  group: "three-d",
  summary: "A split geode on a slate cradle: amethyst points glint one by one as a small lamp circles the cavity.",
  description:
    "Crystal geode is a mineral specimen in three.js. The rind is a lumpy, bump-mapped rock shell; the cut face is a polished slice of banded agate; and the cavity is packed with hundreds of hexagonal amethyst points, each instanced with its own size, angle and shade, all pointing to the centre.\n\nA small lamp circles in front of it. As it moves, individual crystal facets line up with the light and flash, using a glint computed per crystal tip, so the sparkle travels across the geode the way it does in a museum case.\n\nChange the crystal, agate and rind colours, the density and the lamp speed. Use it for jewellery, wellness, gemstone or luxury brands.",
  controls,
  source,
  height: 520,
  pageBackground: "#d2cac0",
  usage: "Render <CrystalGeode /> in a sized container. Colours, density, sparkle and the lamp speed are in OPTIONS.",
  accessibility: THREE_ACCESSIBILITY,
  tags: ["3d", "three.js", "crystal", "geode", "gem", "sparkle", "pbr"],
  tier: "free",
  tone: "light",
});
