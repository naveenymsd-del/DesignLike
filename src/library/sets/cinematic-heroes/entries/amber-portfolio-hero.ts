import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/amber-portfolio-hero";
import { markup } from "../engines/amber-portfolio-hero";
import { assetBaseControl, CINEMATIC_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Your name", type: "text", default: "Rowan Ilves", maxLength: 28 },
  { name: "headline", label: "Headline (wrap bold words in *stars*)", type: "text", default: "I design products people *keep* using.", maxLength: 60 },
  { name: "tag", label: "Pill tag", type: "text", default: "Product designer in Lisbon", maxLength: 34 },
  {
    name: "intro",
    label: "Intro (wrap accent words in *stars*)",
    type: "text",
    default: "Eleven years turning *complicated services* into calm, obvious products, for clinics, banks and one very patient bakery. I work best with *small teams* who ship.",
    maxLength: 220,
  },
  { name: "accent", label: "Accent colour", type: "color", default: "#f26a1b" },
  { name: "cta", label: "Button label", type: "text", default: "See selected work", maxLength: 24 },
  { name: "available", label: "Available for work", type: "toggle", default: true },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "amber-portfolio-hero",
  name: "Amber portfolio hero",
  component: "AmberPortfolioHero",
  group: "hero",
  summary: "A warm personal portfolio hero: an orange gradient with a big light headline, a photo cut-out in a sun glow and a white panel with nav, availability and a client quote.",
  description:
    "Amber portfolio is a first screen for a designer, developer or consultant who wants to look established and approachable at once. A warm orange gradient runs from deep ember on the left to peach on the right. On it: a pill tag, a big light headline with one heavier word, a white pill button and two small frosted stat cards.\n\nA cut-out portrait (a sculpted bronze bust, rendered for this piece) stands in the middle in front of faint concentric arcs, with a soft sun glow behind it that drifts towards the pointer. Top right, a white rounded panel holds the nav, an availability pill (switch it to fully booked with one toggle), a short intro with accent words and a mini profile card with a client quote. A row of round social links sits beneath.\n\nAll names, figures and the quote are sample content for a fictional person. Swap in your own cut-out (a transparent PNG) by replacing portrait-amber.png in your media folder.",
  controls,
  source,
  markup,
  media: ["portrait-amber.png (transparent cut-out)"],
  fonts: "family=Inter+Tight:wght@300;400;500;600;700",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#f9b37a",
  accessibility: `The headline is the h1; the panel is an aside with its own nav landmark and aria-current on the active link. Social links are icon buttons with accessible names. Small text always sits on cream panels (above 7:1); the light headline is large text on the deepest part of the gradient. Availability is stated in words, not only by the dot colour. ${CINEMATIC_ACCESSIBILITY_BASE}`,
  tags: ["hero", "portfolio", "personal", "portrait", "gradient", "orange", "landing"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "light",
});
