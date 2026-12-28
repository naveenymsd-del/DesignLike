import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/clay-toys-hero";
import { markup } from "../engines/clay-toys-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Squish a sound, make a song.", maxLength: 48 },
  { name: "brand", label: "Brand name", type: "text", default: "Bloop", maxLength: 16 },
  { name: "cta", label: "Button label", type: "text", default: "Make a free song", maxLength: 22 },
  {
    name: "palette",
    label: "Clay set",
    type: "select",
    options: [
      { value: "peach", label: "Peach studio" },
      { value: "mint", label: "Mint lab" },
      { value: "night", label: "Bedtime" },
    ],
    default: "peach",
  },
  { name: "sound", label: "Toys play notes", type: "toggle", default: true },
  { name: "squish", label: "Squishiness", type: "range", min: 0.4, max: 1.6, step: 0.1, default: 1 },
];

export const entry = makeEntry({
  key: "clay-toys-hero",
  name: "Clay toys hero",
  component: "ClayToysHero",
  group: "hero",
  summary: "A playful product hero with five chunky plasticine toys that lean toward you, squash flat when pressed and spring back with a wobble and a note.",
  description:
    "Clay toys is a kids' music-app homepage where the illustration is the product demo. A drum, a blob buddy who blinks, a star, a little xylophone and a heart sit on a soft studio sweep, each modelled in SVG with a clay recipe: a broad highlight from the key light, a soft core shadow, a thin rim of light and a squashy contact shadow on the floor. No images, no 3D library.\n\nEvery toy is a real button. Hover and it leans toward the pointer and sinks a touch; press and it squashes flat (keeping its volume, so it widens as it flattens), then springs back with a wobble while its shadow spreads and gathers. Each toy plays a soft marimba note from a pentatonic scale, synthesised on the fly, so random pressing always sounds nice. A sound toggle sits right next to them.\n\nThe page is friendly but tidy: a rounded display headline, a short line of copy, a squashy pill button and a quiet secondary link. Choose the clay set (peach studio, mint lab or bedtime), how squishy the toys are and whether they make sound.",
  controls,
  source,
  markup,
  fonts: "family=Baloo+2:wght@700;800&family=Nunito:wght@500;600;700;800",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#ffeadd",
  accessibility: `The headline is a real h1. Each toy is a native button with a descriptive label ("Squish the drum"), reachable by Tab and pressable with Enter or Space, with a dashed focus ring drawn around the toy itself. Sound only ever plays in response to a press and can be switched off with a labelled toggle (aria-pressed); each press is announced politely. With reduced motion toys give a brief pressed state instead of the spring and wobble, and nothing breathes or blinks. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "clay", "claymorphism", "playful", "kids", "music", "sound", "buttons"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
});
