import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/mist-meadow-hero";
import { markup } from "../engines/mist-meadow-hero";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Giant headline", type: "text", default: "undergrowth", maxLength: 14 },
  { name: "tagline", label: "Intro line", type: "text", default: "Living terrariums, grown for six months in our greenhouse before they travel to you.", maxLength: 120 },
  { name: "brand", label: "Brand name", type: "text", default: "Fernhollow", maxLength: 18 },
  { name: "fog", label: "Fog green", type: "color", default: "#7f9f7c" },
  { name: "glow", label: "Headline glow", type: "color", default: "#d9f2a8" },
  { name: "density", label: "Fog density", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "motion", label: "Animation intensity", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  { name: "featured", label: "Show the featured-by row", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "mist-meadow-hero",
  name: "Mist meadow hero",
  component: "MistMeadowHero",
  group: "hero",
  summary: "A misty macro hero: green shader fog over a fern floor, floating glass pebbles, and a giant gradient headline sinking into the haze.",
  description:
    "Mist meadow is a hero for botanical, wellness, slow-living and natural-materials brands. The floor is a macro photograph that was never taken: fern fronds and moss cushions painted with real depth of field, sharp in front and melting into blur behind. Over it drifts a soft green fog rendered as layered noise in a shader, and a handful of translucent glass pebbles hang in the haze, refracting the ferns behind them and bobbing gently.\n\nAt the bottom edge an enormous gradient headline rises out of the fog, half swallowed by drifting mist banks that pass in front of it, while a slow sheen moves across the letters. Small navigation in a frosted pill, one solid pill CTA, a short intro and a featured-by row of wordmarks complete the page.\n\nThe entrance starts thick with fog that slowly clears, drops the pebbles in one by one on soft springs and lifts the headline out of a blur. The pointer moves the fog and the pebbles with parallax. The publication names are fictional and marked as sample.",
  controls,
  source,
  markup,
  three: true,
  fonts: "family=Inter+Tight:wght@300;500;600&family=Instrument+Serif:ital@1&family=Bodoni+Moda:wght@500&family=Big+Shoulders+Display:wght@800&family=Geist+Mono:wght@500",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#3d5a3f",
  accessibility: `The giant word is a real h1; the scene is exposed as one described image. The featured-by row is a list labelled as fictional sample names. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["hero", "fog", "three.js", "glass", "botanical", "macro", "gradient", "green"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "dark",
});
