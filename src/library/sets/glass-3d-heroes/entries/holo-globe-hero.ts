import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/holo-globe-hero";
import { markup } from "../engines/holo-globe-hero";
import { assetBaseControl, GLASS_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Tradewind", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "Every shipment, every border, one calm view", maxLength: 60 },
  { name: "body", label: "Supporting line", type: "text", default: "Book ocean, air and road freight, clear customs and track every parcel from a single dashboard.", maxLength: 140 },
  { name: "cta", label: "Button label", type: "text", default: "Get a freight quote", maxLength: 26 },
  { name: "accent", label: "Button colour", type: "color", default: "#ffb46a" },
  { name: "parallax", label: "Pointer parallax", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "holo-globe-hero",
  name: "Holographic globe hero",
  component: "HoloGlobeHero",
  group: "hero",
  summary: "A global logistics hero over a Blender-rendered dark glass globe with points of light, warm data arcs carrying pulses and a soft atmosphere halo.",
  description:
    "Holographic globe is built around a 6-second seamless loop rendered in Blender (Cycles): a dark glass globe dusted with points of light (abstract landmasses, not real geography), a fine graticule, and warm data arcs that carry pulses between cities whose markers ripple outwards. A soft blue atmosphere halo wraps the glass and the globe turns slowly on a tilted axis.\n\nThe page is a complete hero for a fictional freight platform: brand mark, four links, headline, supporting line, a magnetic primary button with a light sweep and a secondary action. A counter of parcels in motion ticks upwards at the bottom left, and a frosted route card cycles through shipping lanes with a progress line that fills as each lane plays.\n\nNarrow screens recompose the layout with the globe in the top half and the copy beneath it on a solid fade; the route card steps aside below 960 px. A Pause motion button stops the loop, the counter and the lane cycle.",
  controls,
  source,
  markup,
  media: ["holo-globe.mp4", "holo-globe.webm", "holo-globe.jpg (poster)"],
  fonts: "family=Inter+Tight:wght@400;450;500;600;650",
  height: "100svh",
  minHeight: 600,
  label: "Introduction",
  pageBackground: "#03050b",
  accessibility: `The headline is a real h1. The counter and the route card update silently (no live region), and both are marked as sample figures. ${GLASS_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "glass", "3d", "blender", "globe", "logistics", "saas", "landing", "dark"],
  tier: "premium",
  price: { amountMinor: 5400, currency: "USD" },
  tone: "dark",
  featured: true,
});
