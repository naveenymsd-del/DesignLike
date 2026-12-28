import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/iso-town-hero";
import { markup } from "../engines/iso-town-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Your whole street, delivered by teatime.", maxLength: 60 },
  { name: "brand", label: "Brand name", type: "text", default: "Corner", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Find shops near you", maxLength: 24 },
  { name: "accent", label: "Brand colour", type: "color", default: "#c8432c" },
  { name: "night", label: "Start at night", type: "toggle", default: false },
  { name: "traffic", label: "Vehicles on the road", type: "range", min: 2, max: 8, step: 1, default: 6 },
];

export const entry = makeEntry({
  key: "iso-town-hero",
  name: "Iso town hero",
  component: "IsoTownHero",
  group: "hero",
  summary: "A local-delivery hero with a living isometric neighbourhood: vans and people move through the streets, and one switch relights the town for the night shift.",
  description:
    "Iso town puts a whole neighbourhood on a floating slab of ground: shops with striped awnings on the corners, apartment blocks with rooftop tanks, a fountain square, two little parks and a crossroads with a zebra crossing. Delivery vans in your brand colour, cars and pedestrians move along the streets, depth-sorted against the buildings as they go so they really pass behind and in front.\n\nThe signature is the night shift switch. Press it and the town relights over a second and a half: the sky deepens and fills with stars, building faces cool, roughly half the windows come on warm, street lamps throw pools of light and every vehicle sweeps headlights ahead of it. Press it again and the afternoon comes back.\n\nEverything is a single inline SVG drawn from a seeded town plan, so it is crisp at any size and recolours from one brand colour. The page around it is tidy: a confident grotesk headline, a line of copy, a brand-colour button and the switch itself.",
  controls,
  source,
  markup,
  fonts: "family=Familjen+Grotesk:wght@600;700&family=Figtree:wght@400;500;600",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#f3ead9",
  accessibility: `The headline is a real h1 and the town is decorative SVG hidden from assistive tech. The day/night control is a real toggle button with aria-pressed and a text label (not colour alone), and the change is announced politely. Text colours swap with the sky so both states meet AA. With reduced motion the vehicles stand still and the relight is instant instead of a cross-fade. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "isometric", "svg", "day night", "city", "delivery", "illustration", "toggle"],
  tier: "premium",
  price: { amountMinor: 5900, currency: "USD" },
  featured: true,
  tone: "both",
});
