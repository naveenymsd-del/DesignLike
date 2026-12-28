import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/sand-garden-hero";
import { markup } from "../engines/sand-garden-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Rake the day smooth.", maxLength: 48 },
  { name: "brand", label: "Brand name", type: "text", default: "Stillhour", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Sit for ten minutes", maxLength: 24 },
  {
    name: "palette",
    label: "Sand",
    type: "select",
    options: [
      { value: "morning", label: "Morning sand" },
      { value: "charcoal", label: "Volcanic charcoal" },
      { value: "rose", label: "Rose dawn" },
    ],
    default: "morning",
  },
  { name: "spacing", label: "Groove spacing", type: "range", min: 8, max: 20, step: 1, default: 12, unit: "px" },
  { name: "tines", label: "Rake tines", type: "range", min: 3, max: 7, step: 1, default: 5 },
];

export const entry = makeEntry({
  key: "sand-garden-hero",
  name: "Sand garden hero",
  component: "SandGardenHero",
  group: "hero",
  summary: "A meditation-app hero set in a dry garden: your pointer becomes a wooden rake that draws real lit grooves in the sand around three mossy stones.",
  description:
    "Sand garden is a calm page you can touch. The sand is a live heightfield, lit from the upper left like a low morning sun, so every groove has a bright lip and a soft shadow. Concentric rings circle three stones (each with a contact shadow, a rim light and a patch of moss), and straight lines run across the rest of the garden.\n\nMove the pointer over the sand and it becomes a little wooden rake. It turns to follow your path and leaves fresh grooves behind it that flow around the stones without touching them; only the part of the garden you disturb is re-lit, so it stays light on the processor. The \"Rake a new pattern\" button sweeps the whole garden smooth, alternating between straight lines and slow waves.\n\nThe page stays still and spacious around it: a quiet serif headline, a line of copy, a dark pill button with a raked-texture hover and a single nav row. Choose the sand (morning, volcanic charcoal or rose dawn), the groove spacing and the number of tines.",
  controls,
  source,
  markup,
  fonts: "family=Gloock&family=Manrope:wght@400;500;600",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#e6dccb",
  accessibility: `The headline is a real h1; the garden canvas is decorative and hidden from assistive tech. Raking follows a mouse on hover, or a finger or pen while pressed (vertical swipes still scroll the page). The "Rake a new pattern" button gives keyboard and switch users the same moment and announces the new pattern. With reduced motion the garden starts finished and the new pattern appears instantly instead of sweeping; raking only happens where you move. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "canvas", "sand", "meditation", "wellness", "interactive", "cursor", "calm"],
  tier: "premium",
  price: { amountMinor: 4500, currency: "USD" },
  tone: "light",
});
