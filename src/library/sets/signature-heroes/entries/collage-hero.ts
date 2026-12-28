import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/collage-hero";
import { markup } from "../engines/collage-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline (cut letter by letter)", type: "text", default: "Loud music, quiet fields", maxLength: 32 },
  { name: "brand", label: "Brand name", type: "text", default: "Paper Mill Weekender", maxLength: 24 },
  { name: "cta", label: "Button label", type: "text", default: "Get weekend tickets", maxLength: 24 },
  {
    name: "palette",
    label: "Paper stock",
    type: "select",
    options: [
      { value: "kraft", label: "Kraft board" },
      { value: "newsprint", label: "Newsprint" },
      { value: "night", label: "Night zine" },
    ],
    default: "kraft",
  },
  { name: "fps", label: "Frames per second", type: "range", min: 8, max: 12, step: 1, default: 10 },
  { name: "jitter", label: "Boil (jitter)", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
];

export const entry = makeEntry({
  key: "collage-hero",
  name: "Stop-motion collage hero",
  component: "CollageHero",
  group: "hero",
  summary: "A festival hero made of cut paper that boils like stop motion: a ransom-note headline, a torn sun, a halftone clipping and a record you can pick up and move.",
  description:
    "Stop-motion collage is a cut-and-paste poster that never quite sits still. Every letter of the headline is scissored from a different paper in a different typeface, and the page around it is taped together from hand-made pieces: a torn paper sun with a little face, a halftone mountain clipping, a record sliding out of its sleeve, two foil stars, a ticket stub and a marker arrow, all drawn in SVG (no stock, no images).\n\nThe whole scene runs at 8 to 12 frames per second like a hand-animated film. On every frame the cut edges are re-cut (three boil variants per piece), letters and pieces nudge and twist by a hair, and the tape strips stay stuck. Pick up any piece and it lifts, wobbles in your fingers and follows your hand in the same choppy steps; the Shuffle button lets the animator rearrange the whole board.\n\nThe copy sits on a torn notebook page so it stays readable, with a ticket-cut button and stepped (not smooth) hover states that match the film. Choose the paper stock (kraft, newsprint or night zine), the frame rate and how much it boils.",
  controls,
  source,
  markup,
  fonts: "family=Abril+Fatface&family=Bowlby+One&family=Special+Elite&family=Archivo+Black&family=DM+Serif+Display&family=Darker+Grotesque:wght@600;700;800",
  height: "100svh",
  minHeight: 660,
  label: "Introduction",
  pageBackground: "#d6bf99",
  accessibility: `The headline is a real h1 whose plain text is read by screen readers; the cut-paper letters are a hidden visual layer. Collage pieces are decorative; the Shuffle button gives keyboard users the same rearranging moment and announces it. The boil stays small (a pixel or two, a degree at most) and never flashes. With reduced motion everything is still: no boil, no jitter, and shuffling or dragging places pieces instantly. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "collage", "stop motion", "paper", "festival", "music", "svg", "drag"],
  tier: "premium",
  price: { amountMinor: 4500, currency: "USD" },
  tone: "light",
});
