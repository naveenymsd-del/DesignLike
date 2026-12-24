import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/concept-car-landing";
import { markup } from "../engines/concept-car-landing";
import { assetBaseControl, CINEMATIC_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Veyra", maxLength: 16 },
  { name: "model", label: "Model name", type: "text", default: "Halo", maxLength: 12 },
  { name: "headline", label: "Hero headline", type: "text", default: "The quiet side of fast.", maxLength: 48 },
  {
    name: "statement",
    label: "Statement (wrap accent words in *stars*)",
    type: "text",
    default: "We began with one question: can a fast car also be a calm one? Every surface of *Halo* answers it, drawn once for the wind tunnel and once more for the *driveway.*",
    maxLength: 260,
  },
  { name: "accent", label: "Accent colour", type: "color", default: "#ff5a1f" },
  {
    name: "units",
    label: "Units",
    type: "select",
    default: "km",
    options: [
      { value: "km", label: "Metric (km, kW)" },
      { value: "mi", label: "Imperial (mi, hp)" },
    ],
  },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "concept-car-landing",
  name: "Concept car landing page",
  component: "ConceptCarLanding",
  group: "section",
  summary: "A full premium EV landing page: film hero with a notched scroll button, model tabs, a colour carousel over a giant outlined name, counting specs and a bento.",
  description:
    "Concept car is a complete product landing page for a fictional electric grand tourer, built the way the best car launches are. The hero is a full-bleed film of the car head-on, with a four-link nav split around a centred logo mark and one big centred headline that rises word by word. The hero's bottom edge carries a soft curved notch holding a round scroll-down button.\n\nBelow, an intro row (title, blurb, pill button) leads into model tabs and a studio-grey carousel card. The model's name sits behind the car as giant outlined type; arrows, swipe, arrow keys or the paint chips slide the next colourway in with a slight turn and a settle. Four specs count up when they scroll into view and re-count when you switch version (metric or imperial). A centred statement lights up word by word as you scroll, then a bento pairs the head-up display and the cabin with a short text tile.\n\nEverything is sample content for an invented brand: change the brand, model, headline, statement and accent; host the film and photos yourself.",
  controls,
  source,
  markup,
  media: [
    "concept-car-front.mp4",
    "concept-car-front.webm",
    "concept-car-front.jpg (poster)",
    "concept-car-side-silver.png",
    "concept-car-side-graphite.png",
    "concept-car-side-sand.png",
    "concept-car-hud.jpg",
    "concept-car-cabin.jpg",
  ],
  fonts: "family=Inter+Tight:wght@400;500;600;700",
  height: "auto",
  minHeight: 600,
  label: "Product landing page",
  pageBackground: "#f3f3f1",
  accessibility: `Real landmarks and headings throughout. The model tabs are an ARIA tablist with arrow-key navigation; the carousel is a focusable region (arrow keys, swipe or buttons) that announces the colour in a polite live region, and the paint chips are toggle buttons with names. Every photo has alt text. Specs are a description list whose final numbers are in the markup before they count. ${CINEMATIC_ACCESSIBILITY_BASE}`,
  tags: ["landing page", "automotive", "video", "carousel", "product", "specs", "bento", "scroll"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "light",
  featured: true,
});
