import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/swiss-grid-hero";
import { markup } from "../engines/swiss-grid-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Order is a form of kindness.", maxLength: 48 },
  { name: "numerals", label: "Big numerals (1 to 3)", type: "text", default: "27", maxLength: 3 },
  { name: "brand", label: "Brand name", type: "text", default: "Raster 27", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Book a day pass", maxLength: 22 },
  {
    name: "palette",
    label: "Print",
    type: "select",
    options: [
      { value: "basel", label: "Basel red" },
      { value: "zurich", label: "Zurich cobalt" },
      { value: "night", label: "Night edition" },
    ],
    default: "basel",
  },
  { name: "magnify", label: "Grid magnify", type: "range", min: 0, max: 2.5, step: 0.1, default: 1.4 },
];

export const entry = makeEntry({
  key: "swiss-grid-hero",
  name: "Swiss grid hero",
  component: "SwissGridHero",
  group: "hero",
  summary: "A Swiss-style biennale hero on a strict 12-column grid: huge numerals, hairlines and marquees, and a grid that swells around your pointer and springs back square.",
  description:
    "Swiss grid is a poster that behaves like a system. A top bar, a red marquee band, a 12 by 6 field of hairline cells with crop crosses, and a solid footer bar hold everything in place: the headline set across seven columns, numbered programme labels, a date block, a single black dot and the edition numerals stretched to the full height of the field.\n\nThe grid is the interaction. Columns and rows near the pointer swell on a separable fisheye while the rest give way, so the hairlines slide, the crosses travel with their intersections and everything set on the grid (numerals and headline included) stretches with its cells like elastic type. Leave and the whole grid springs back square with a small overshoot, like a sprung steel rule.\n\nIt is plain DOM with transforms only (no canvas, no layout work per frame), recomposes to a 4-column grid on phones, and ships in three prints: Basel red, Zurich cobalt and a night edition. The marquee has a real pause button.",
  controls,
  source,
  markup,
  fonts: "family=Archivo:wdth,wght@62..125,400..900",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#f0eee8",
  accessibility: `The headline is a real h1 that rests undistorted until a pointer is over the grid; keyboard and screen-reader users always get it square. The moving banner has a pause button (aria-pressed) and its text is also available as static screen-reader text. Calls to action are large links in the footer bar with high-contrast focus rings. With reduced motion the marquee stays still and the grid follows the pointer at half strength with no springs. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "swiss", "grid", "brutalist", "typography", "fisheye", "event", "marquee"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
});
