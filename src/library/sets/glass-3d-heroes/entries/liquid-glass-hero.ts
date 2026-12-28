import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/liquid-glass-hero";
import { markup } from "../engines/liquid-glass-hero";
import { assetBaseControl, GLASS_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Veyra", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "Intelligence that bends to your work", maxLength: 60 },
  { name: "body", label: "Supporting line", type: "text", default: "A private model that runs on your laptop, learns your tools and never sends a byte you didn't approve.", maxLength: 140 },
  { name: "cta", label: "Button label", type: "text", default: "Join the private beta", maxLength: 26 },
  { name: "accent", label: "Button colour", type: "color", default: "#f2ebe0" },
  { name: "parallax", label: "Pointer parallax", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "liquid-glass-hero",
  name: "Liquid glass hero",
  component: "LiquidGlassHero",
  group: "hero",
  summary: "A product hero for an AI model over a Blender-rendered loop of an iridescent glass ring that melts and re-forms on a charcoal sweep.",
  description:
    "Liquid glass is built around a 5-second seamless film rendered in Blender (Cycles): a ring of clear glass with a thin-film iridescent coat slowly melts, twists and re-forms on a charcoal studio sweep. Coloured light cards hidden from the camera are visible only through the glass, so the refraction carries amber, teal and rose while the set stays neutral and leaves room for a headline.\n\nThe page around it is a complete hero for a fictional on-device AI model: a brand mark, four links, a glass chip with a live dot, a headline whose last two words carry a slow iridescent sheen, a supporting line, a magnetic primary button with a light sweep and three spec figures. The film leans away from the pointer while the copy leans towards it.\n\nNarrow screens recompose the layout: the ring moves into the top half and the copy sits beneath it on a solid fade. A Pause motion button stops the loop and every ambient animation.",
  controls,
  source,
  markup,
  media: ["liquid-glass.mp4", "liquid-glass.webm", "liquid-glass.jpg (poster)"],
  fonts: "family=Inter+Tight:wght@400;500;600;650",
  height: "100svh",
  minHeight: 600,
  label: "Introduction",
  pageBackground: "#0b0b0c",
  accessibility: `The headline is a real h1; the iridescent words are plain text with a gradient fill. ${GLASS_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "glass", "3d", "blender", "ai", "iridescent", "landing", "dark"],
  tier: "premium",
  price: { amountMinor: 5900, currency: "USD" },
  tone: "dark",
  featured: true,
});
