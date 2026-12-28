import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/ai-core-hero";
import { markup } from "../engines/ai-core-hero";
import { assetBaseControl, GLASS_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Kestrel", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "Reasoning you can watch think", maxLength: 60 },
  { name: "body", label: "Supporting line", type: "text", default: "Agents that plan, check their own work and show every step, so your team can trust what ships.", maxLength: 140 },
  { name: "cta", label: "Button label", type: "text", default: "Spin up an agent", maxLength: 26 },
  { name: "accent", label: "Button colour", type: "color", default: "#ffc98a" },
  { name: "trace", label: "Live trace card", type: "toggle", default: true },
  { name: "parallax", label: "Pointer parallax", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "ai-core-hero",
  name: "AI core hero",
  component: "AiCoreHero",
  group: "hero",
  summary: "An agent-platform hero over a Blender-rendered glass sphere holding a lattice of pulsing neural filaments, with a live trace card that types out each step.",
  description:
    "AI core is built around a 5-second seamless loop rendered in Blender (Cycles): a translucent glass sphere holds two shells of neural nodes joined by fine filaments. Pulses of ice-blue and gold light run along them, a warm spark breathes at the centre and throws soft rays, and three tilted rings of particles orbit the sphere against deep ink navy.\n\nBeside the headline, a frosted trace card plays a sample agent run: each step types itself in, spins while it works, then ticks off; when the run finishes it starts again. The film leans away from the pointer while the copy and the card lean towards it, and the primary button is magnetic with a light sweep.\n\nNarrow screens recompose the page with the sphere in the top half and the copy beneath it on a solid fade; the trace card steps aside below 960 px. A Pause motion button stops the loop, the typing and every ambient animation.",
  controls,
  source,
  markup,
  media: ["ai-core.mp4", "ai-core.webm", "ai-core.jpg (poster)"],
  fonts: "family=Inter+Tight:wght@400;450;500;600;620;650",
  height: "100svh",
  minHeight: 600,
  label: "Introduction",
  pageBackground: "#050913",
  accessibility: `The headline is a real h1. The trace card is a labelled region; it is not a live region, so the typing never interrupts a screen reader, and with reduced motion it shows every step finished. ${GLASS_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "glass", "3d", "blender", "ai", "neural", "agents", "landing", "dark"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "dark",
});
