import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/flow-watch-hero";
import { markup } from "../engines/flow-watch-hero";
import { assetBaseControl, GLASS_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand (left wordmark)", type: "text", default: "Maren", maxLength: 10 },
  { name: "model", label: "Product (right wordmark)", type: "text", default: "Dive", maxLength: 10 },
  { name: "tagline", label: "Tagline", type: "text", default: "Maren Dive 300: made for the deep", maxLength: 48 },
  { name: "figure", label: "Glass pill figure", type: "text", default: "300m", maxLength: 8 },
  { name: "cta", label: "Button label", type: "text", default: "Explore the Dive 300", maxLength: 26 },
  { name: "accent", label: "Accent colour", type: "color", default: "#0f7a55" },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "flow-watch-hero",
  name: "Flow watch hero",
  component: "FlowWatchHero",
  group: "hero",
  summary: "A product hero built on a Blender fluid simulation: emerald liquid fired at a steel dive watch splashes around it in slow motion, under a giant split wordmark and a row of spec cards.",
  description:
    "Flow watch is built around a slow-motion film rendered in Blender (Cycles) from a real fluid simulation. A block of liquid is fired at a procedural steel dive watch, splashes against it and wraps around the case; the domain runs at a tenth of real time, so every sheet and droplet is readable. The liquid is shaded as a gel: clear emerald glass at facing angles and a warm translucent glow at its edges, refracting a gradient that runs from pale mint at the top to deep green at the bottom. The film plays forward and back, so it loops without a cut.\n\nThe page is a complete hero for a fictional watch brand. A pale band carries a giant two-part wordmark whose letters scramble into place, then a slim navigation row. A row of spec cards sits across the top of the film: materials, a case-size picker that really switches, a clear glass pill the liquid shows through with a depth figure that counts up, and the power reserve. A primary button and a secondary link sit over the film.\n\nOn phones the wordmark shrinks to fit, the glass pill spans the full width above two cards, and the links move into a menu. A Pause motion button stops the film.",
  controls,
  source,
  markup,
  media: ["flow-watch.mp4", "flow-watch.webm", "flow-watch.jpg (poster)"],
  fonts: "family=Unbounded:wght@700&family=Inter+Tight:wght@400;500;600;700",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#edf1ef",
  accessibility: `The h1 carries the full brand and product name as its accessible label; the scrambling letters are hidden from screen readers. The case-size buttons expose their state with aria-pressed and the phone menu with aria-expanded. ${GLASS_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "3d", "blender", "fluid", "liquid", "product", "watch", "ecommerce", "landing"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
  featured: true,
});
