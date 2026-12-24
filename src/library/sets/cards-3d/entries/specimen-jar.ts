import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/specimen-jar";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "specimen", label: "Specimen", type: "select", options: [{ value: "jelly", label: "Moon jellyfish" }, { value: "fern", label: "Pressed fern" }], default: "jelly" },
  { name: "liquid", label: "Liquid colour", type: "color", default: "#8fb89a" },
  { name: "level", label: "Fill level", type: "range", min: 0.5, max: 0.92, step: 0.01, default: 0.8 },
  { name: "slosh", label: "Slosh", type: "range", min: 0, max: 1, step: 0.05, default: 0.7 },
  { name: "refraction", label: "Refraction", type: "range", min: 0, max: 1, step: 0.05, default: 0.75 },
  { name: "label", label: "Label", type: "text", default: "Aurelia aurita", maxLength: 26 },
  { name: "bubbles", label: "Bubbles", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "specimen-jar",
  name: "Specimen jar",
  component: "SpecimenJar",
  group: "card",
  summary: "A glass specimen jar on a stone shelf: the liquid refracts what's inside and sloshes when you move the jar.",
  description:
    "Specimen jar puts content behind curved, liquid-filled glass. Every column of the jar is refracted the way a cylinder of water bends light: magnified through the middle, squeezed at the edges, with a different strength above and below the waterline, so the specimen jumps as the surface passes it.\n\nDrag or nudge the jar and the liquid sloshes: a sloshing mode and a ripple field react to the jar's acceleration, the surface stays level as the jar tips, and bubbles rise and pop at the meniscus. Light focused through the liquid throws a coloured caustic on the shelf beside it. Inside floats a pulsing moon jellyfish or a pressed fern, with an aged paper label and a knurled brass lid.\n\nUse it for natural history, apothecary and wellness brands, museum pages or anything with a cabinet-of-curiosities mood.",
  controls,
  source,
  height: 520,
  pageBackground: "#b9a68b",
  usage: "Render <SpecimenJar /> in any sized container. Specimen, liquid colour, fill level and label are in OPTIONS.",
  accessibility: `The jar is a button labelled with its specimen; Enter nudges it and the arrow keys tip it. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "glass", "liquid", "refraction", "physics", "canvas", "museum"],
  tier: "premium",
  price: { amountMinor: 1600, currency: "USD" },
  tone: "light",
});
