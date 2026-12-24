import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/cobalt-monolith-hero";
import { markup } from "../engines/cobalt-monolith-hero";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "word", label: "Hero word", type: "text", default: "lumen", maxLength: 9 },
  { name: "subline", label: "Italic sub-line", type: "text", default: "a desert pavilion for the blue hour", maxLength: 48 },
  { name: "brand", label: "Brand name", type: "text", default: "ostra", maxLength: 16 },
  { name: "cobalt", label: "Cobalt", type: "color", default: "#1c3fd6" },
  { name: "accent", label: "Accent (the period)", type: "color", default: "#ff9466" },
  { name: "imageUrl", label: "Image inside the monolith (URL)", type: "text", default: "", maxLength: 300 },
  { name: "imageAlt", label: "Image alt text", type: "text", default: "Portrait of the artist at the pavilion", maxLength: 90 },
  { name: "motion", label: "Animation intensity", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "cobalt-monolith-hero",
  name: "Cobalt monolith hero",
  component: "CobaltMonolithHero",
  group: "hero",
  summary: "A monochrome cobalt hero: one ultra-thin word in a dune horizon, refracted by a glass ring and a glass monolith with a sky inside.",
  description:
    "Cobalt monolith is an editorial landing hero for a place, an exhibition or a studio with one big idea. A single lowercase word in an ultra-thin sans sits on the horizon of a painted dune field, finished with a period in your accent colour. In front of it float two pieces of cast glass rendered in three.js: a thick ring and a tall rounded monolith with a dawn sky sealed inside. Both are real refractive glass, so the word bends, splits and tints as it passes behind them.\n\nThe page around it is sparse micro-type: a wordmark, coordinates, a three-chapter index with a sliding progress rail (each chapter reframes the camera and swaps the caption), a working sound toggle that synthesises a soft wind-and-drone pad, and a scroll cue. Four-point sparkles twinkle in the sky and everything leans gently towards the pointer.\n\nOne orchestrated entrance: the light comes up, the word writes itself letter by letter, the monolith rises out of the dunes with a spring and the ring drops into place. Put your own photo inside the monolith with the image URL control; without one, the painted dawn is the subject.",
  controls,
  source,
  markup,
  three: true,
  fonts: "family=Inter+Tight:wght@100;300;400;500&family=Instrument+Serif:ital@0;1&family=Geist+Mono:wght@500",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#0a1230",
  accessibility: `The word is a real h1 (painted into the scene for the glass but still in the DOM for screen readers and search). Chapters are buttons with aria-current; the caption is a polite live region. The sound toggle is a button with aria-pressed and never plays until pressed. With an image URL, the scene is exposed as an image with your alt text. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["hero", "editorial", "glass", "three.js", "refraction", "cobalt", "monochrome", "typography", "sound"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "dark",
  featured: true,
});
