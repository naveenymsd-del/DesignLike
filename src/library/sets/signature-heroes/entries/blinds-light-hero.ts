import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/blinds-light-hero";
import { markup } from "../engines/blinds-light-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Long afternoons, slow light.", maxLength: 48 },
  { name: "brand", label: "Brand name", type: "text", default: "Casa Persiana", maxLength: 22 },
  { name: "cta", label: "Button label", type: "text", default: "Reserve a room", maxLength: 22 },
  {
    name: "palette",
    label: "Wall",
    type: "select",
    options: [
      { value: "terracotta", label: "Terracotta afternoon" },
      { value: "whitewash", label: "Whitewash morning" },
      { value: "ochre", label: "Ochre dusk" },
    ],
    default: "terracotta",
  },
  { name: "open", label: "Starting tilt", type: "range", min: 0, max: 1, step: 0.05, default: 0.7 },
  { name: "breeze", label: "Branch sways in the breeze", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "blinds-light-hero",
  name: "Blinds light hero",
  component: "BlindsLightHero",
  group: "hero",
  summary: "A boutique-hotel hero on a sunlit plaster wall: light falls through venetian blinds in soft bars, and you tilt the slats to brighten or dim the whole room.",
  description:
    "Blinds light is a hotel homepage that feels like the room itself at four in the afternoon. A hand-trowelled plaster wall (lit with a real diffuse-lighting texture), a hanging ceramic plate and the soft shadow of an olive sprig moving in the breeze. Through venetian blinds at the window's edge, the sun lays diagonal bars of warm light across everything, the headline included.\n\nTilt the blinds by dragging up or down anywhere on the wall, or with the wand on the right. The bars of light widen, narrow and slide as the slats turn, their edges soften as they close, the room dims around them, and the little slats at the window edge turn too, all on a spring with a gentle settle. On load the blinds open from nearly shut, the one entrance this page has.\n\nTypography is quiet and expensive: a Bodoni display headline, spaced small caps for navigation, a solid button whose hover sweeps a bar of light across it. Choose the wall (terracotta afternoon, whitewash morning or ochre dusk), the starting tilt and whether the branch sways.",
  controls,
  source,
  markup,
  fonts: "family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,500&family=Jost:wght@400;500",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#e6cdb0",
  accessibility: `The headline is a real h1 and stays dark ink on plaster at every tilt (the light is an overlay that lifts the wall, not the text, and the dimming is capped so contrast stays above AA). The wand is a native range input with a label, so the blinds can be tilted from the keyboard or with a single finger on touch screens; drags on the wall work with a mouse or pen. With reduced motion the blinds start at the chosen tilt, the branch is still and tilting is immediate with no spring. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "light", "shadow", "hotel", "hospitality", "editorial", "interactive", "calm"],
  tier: "premium",
  price: { amountMinor: 3500, currency: "USD" },
  tone: "light",
});
