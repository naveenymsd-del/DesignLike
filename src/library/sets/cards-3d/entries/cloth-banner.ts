import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/cloth-banner";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "text", label: "Printed text", type: "text", default: "Open late", maxLength: 16 },
  { name: "cloth", label: "Cloth colour", type: "color", default: "#2f5d50" },
  { name: "ink", label: "Ink colour", type: "color", default: "#f2e6cf" },
  { name: "wind", label: "Wind", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "gusts", label: "Gusts", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "pole", label: "Pole", type: "select", options: [{ value: "brass", label: "Brass" }, { value: "wood", label: "Oiled wood" }], default: "brass" },
  { name: "fabric", label: "Fabric", type: "select", options: [{ value: "canvas", label: "Cotton canvas" }, { value: "silk", label: "Silk" }], default: "canvas" },
];

export const entry = makeEntry({
  key: "cloth-banner",
  name: "Cloth banner",
  component: "ClothBanner",
  group: "three-d",
  summary: "A screen-printed cloth banner hanging from a brass pole, simulated in the wind; brush it with the pointer.",
  description:
    "Cloth banner is a real cloth simulation: a grid of particles joined by structural and shear constraints (Verlet integration), pinned along a brass or wooden pole and pushed by gusty wind. Brush the pointer across it and the cloth gives way under your hand.\n\nYour text is screen-printed onto woven fabric with an ink-starved edge, a stitched hem and a small sub-line, then rendered with a physical sheen so cotton canvas looks matte and silk catches the light along each fold.\n\nUse it for shop fronts, festivals, launches or a 'we're open' moment.",
  controls,
  source,
  height: 500,
  pageBackground: "#dce8ee",
  usage: "Render <ClothBanner /> in a sized container. Text (up to 16 characters), colours, wind and materials are in OPTIONS.",
  accessibility: THREE_ACCESSIBILITY,
  tags: ["3d", "three.js", "cloth", "simulation", "physics", "banner", "typography"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "light",
});
