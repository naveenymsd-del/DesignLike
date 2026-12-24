import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/tiny-planet-hero";
import { markup } from "../engines/tiny-planet-hero";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Every place looks smaller from far away.", maxLength: 64 },
  { name: "body", label: "Paragraph", type: "text", default: "Little Atlas is a field journal for slow travellers. Pin the coves, ridges and night markets you walked to, and watch your own small world fill in.", maxLength: 180 },
  { name: "brand", label: "Brand name", type: "text", default: "Little Atlas", maxLength: 20 },
  { name: "sky", label: "Space teal", type: "color", default: "#0f4b4f" },
  { name: "ocean", label: "Ocean", type: "color", default: "#1f6f8b" },
  { name: "land", label: "Land", type: "color", default: "#7aa364" },
  { name: "clouds", label: "Cloud cover", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "motion", label: "Animation intensity", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "tiny-planet-hero",
  name: "Tiny planet hero",
  component: "TinyPlanetHero",
  group: "hero",
  summary: "A miniature three.js planet in soft layered clouds, with a glowing atmosphere, an orbiting craft and drag-to-spin inertia.",
  description:
    "Tiny planet is a landing hero for travel, mapping, climate or any product about a whole world in your pocket. A small planet with generated continents, shallow seas, snow caps and soft sprite clouds turns slowly in a deep teal sky. A fresnel atmosphere glows around the rim and a tiny craft blinks its way along a dashed, inclined orbit.\n\nDrag the planet to spin it: it keeps your momentum and coasts to a stop. Four outlined round buttons on the right fill on hover and actually do things: spin to somewhere new, drop saved-place pins, swing the sun round to the night side so city lights come on, and move in closer. A polite status line says what changed.\n\nThe entrance swells the planet in on a spring while its spin settles, the headline rises line by line behind masks and the buttons slide in one after another. Ocean, land, sky and cloud cover are all controls.",
  controls,
  source,
  markup,
  three: true,
  fonts: "family=Inter+Tight:wght@400;500;600&family=Geist+Mono:wght@500",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#06282b",
  accessibility: `The planet is exposed as an image with a description; the four tools are real buttons with accessible names (three are toggles with aria-pressed) and visible focus rings; their effect is announced in a polite live region. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["hero", "three.js", "planet", "clouds", "drag", "inertia", "travel", "teal"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "dark",
});
