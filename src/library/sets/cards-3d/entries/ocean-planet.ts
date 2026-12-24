import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/ocean-planet";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "ocean", label: "Ocean", type: "color", default: "#1c5d8c" },
  { name: "land", label: "Land", type: "color", default: "#55713f" },
  { name: "atmosphere", label: "Atmosphere", type: "color", default: "#7fb6ff" },
  { name: "clouds", label: "Cloud cover", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "cities", label: "City lights", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  { name: "sun", label: "Sun angle", type: "range", min: -60, max: 120, step: 5, default: 35, unit: "°" },
  { name: "speed", label: "Rotation", type: "range", min: 0, max: 1, step: 0.05, default: 0.3 },
];

export const entry = makeEntry({
  key: "ocean-planet",
  name: "Ocean planet",
  component: "OceanPlanet",
  group: "three-d",
  summary: "A procedural ocean world at dawn: continents, drifting clouds, sun glint, city lights on the night side and a glowing rim.",
  description:
    "Ocean planet is a small world built entirely in shaders, with no texture files. Continents, coastlines, deserts, snow caps and polar ice come from layered 3D noise; the ocean shows a sun glint that widens towards the limb, and the terminator glows with a warm sunrise band.\n\nOn the night side, city lights cluster along the coasts. A separate cloud layer drifts faster than the ground, lit and shadowed by the same sun, and the atmosphere scatters into a blue-to-amber rim. A small cratered moon in physically based materials circles it against a star field.\n\nSet the sun angle, cloud cover, city lights and palette. Drag to look around. Use it as the centrepiece of a climate, space, travel or data product.",
  controls,
  source,
  height: 540,
  pageBackground: "#04070e",
  usage: "Render <OceanPlanet /> in a sized container. Colours, cloud cover, city lights and sun angle are in OPTIONS.",
  accessibility: THREE_ACCESSIBILITY,
  tags: ["3d", "three.js", "planet", "shader", "space", "procedural", "atmosphere"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "dark",
});
