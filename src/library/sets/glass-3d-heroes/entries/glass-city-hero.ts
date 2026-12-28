import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/glass-city-hero";
import { markup } from "../engines/glass-city-hero";
import { assetBaseControl, GLASS_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Gridline", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "Run the city like one building", maxLength: 60 },
  { name: "body", label: "Supporting line", type: "text", default: "Energy, transit and air sensors on one live map, so city teams fix problems before residents notice them.", maxLength: 140 },
  { name: "cta", label: "Button label", type: "text", default: "Book a city demo", maxLength: 26 },
  { name: "accent", label: "Button colour", type: "color", default: "#ffc27a" },
  { name: "parallax", label: "Pointer parallax", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "glass-city-hero",
  name: "Glass city hero",
  component: "GlassCityHero",
  group: "hero",
  summary: "A smart-city hero over a Blender-rendered aerial glide across a stylised night city of glass towers, with light trails and live telemetry tiles.",
  description:
    "Glass city is built around a 6-second seamless loop rendered in Blender (EEVEE): a slow aerial glide over a procedural night city of dark glass towers with lit office bays, fine glowing edges and a few warm lantern-glass landmarks. White and red light trails run along the avenues and the far blocks dissolve into haze. The city repeats exactly as far as the camera travels, so the glide never jumps.\n\nThe page is a complete hero for a fictional city-operations platform: a headline set large over a deep scrim, a supporting line, a magnetic primary button and a secondary action. Along the bottom, a frosted rail of three telemetry tiles draws live sparklines that take a new reading every second.\n\nNarrow screens recompose the page into a stacked layout with the rail above the fold line. A Pause motion button stops the loop and the telemetry.",
  controls,
  source,
  markup,
  media: ["glass-city.mp4", "glass-city.webm", "glass-city.jpg (poster)"],
  fonts: "family=Inter+Tight:wght@400;450;500;600;650",
  height: "100svh",
  minHeight: 600,
  label: "Introduction",
  pageBackground: "#05070d",
  accessibility: `The headline is a real h1. The telemetry tiles are a description list (label and value); updates are silent, and the figures are marked as sample telemetry. ${GLASS_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "glass", "3d", "blender", "city", "proptech", "dashboard", "landing", "dark"],
  tier: "premium",
  price: { amountMinor: 4400, currency: "USD" },
  tone: "dark",
});
