import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/ripple-pool";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "water", label: "Water", type: "color", default: "#3fb5c4" },
  { name: "tile", label: "Tiles", type: "color", default: "#eef6f3" },
  { name: "lane", label: "Lane line", type: "color", default: "#1f4f74" },
  { name: "caustics", label: "Caustics", type: "range", min: 0, max: 1.5, step: 0.05, default: 0.9 },
  { name: "ripples", label: "Ripple strength", type: "range", min: 0.2, max: 2, step: 0.1, default: 1 },
  { name: "breeze", label: "Breeze", type: "range", min: 0, max: 1, step: 0.05, default: 0.2 },
  { name: "tileSize", label: "Tile size", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
];

export const entry = makeEntry({
  key: "ripple-pool",
  name: "Ripple pool",
  component: "RipplePool",
  group: "three-d",
  summary: "A tiled pool seen from above in midday sun: dancing caustics on the floor, and ripples wherever you touch the water.",
  description:
    "Ripple pool simulates the water surface as a live height field (a 2D wave equation) and renders the pool floor through it. Mosaic tiles, grout and the lane line bend with the surface, caustics dance across the floor and brighten where ripples focus the light, and the surface itself reflects the sky with Fresnel falloff and a hard sun glint.\n\nMove the pointer over the water to trail ripples, press to drop a stone. Stone coping and chrome ladder rails cast soft shadows, and in thumbnails a few drops fall on their own.\n\nUse it for hotels, summer campaigns, wellness and swimwear, or any calm, sunny hero.",
  controls,
  source,
  height: 520,
  pageBackground: "#e2d8c6",
  usage: "Render <RipplePool /> in a sized container. Water, tile and lane colours, caustics and ripple strength are in OPTIONS.",
  accessibility: THREE_ACCESSIBILITY,
  tags: ["3d", "three.js", "water", "caustics", "ripples", "shader", "simulation"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "light",
});
