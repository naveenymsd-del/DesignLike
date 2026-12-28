import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/thermal-house-hero";
import { markup } from "../engines/thermal-house-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "See exactly where your house loses heat.", maxLength: 60 },
  { name: "brand", label: "Brand name", type: "text", default: "Warmline", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Book a thermal survey", maxLength: 26 },
  {
    name: "camera",
    label: "Camera palette",
    type: "select",
    options: [
      { value: "ironbow", label: "Ironbow" },
      { value: "arctic", label: "Arctic" },
      { value: "white", label: "White hot" },
    ],
    default: "ironbow",
  },
  { name: "lens", label: "Lens size", type: "range", min: 70, max: 220, step: 5, default: 130, unit: "px" },
  {
    name: "unit",
    label: "Temperature unit",
    type: "select",
    options: [
      { value: "c", label: "Celsius" },
      { value: "f", label: "Fahrenheit" },
    ],
    default: "c",
  },
];

export const entry = makeEntry({
  key: "thermal-house-hero",
  name: "Thermal house hero",
  component: "ThermalHouseHero",
  group: "hero",
  summary: "A home-retrofit hero: a calm winter street at dusk, and a thermal-camera lens on your pointer that shows heat pouring out of one house while its neighbour stays cool.",
  description:
    "Thermal house opens on a quiet winter street at dusk: two brick houses with snow on the roofs, warm lit windows, a bare tree and a street lamp against a deepening sky. It looks like a calm illustration, until you move the pointer over it.\n\nThe pointer is a thermal camera. Inside its soft-edged lens the same street appears in false colour, with a crosshair and a live temperature readout. The left house glows: heat streams from the roof, the window frames, the gaps around the door, a thermal bridge at the floor line and the chimney. The retrofitted house next door stays cool and dark. The heat model is built from the same geometry as the drawing, so every hot spot sits exactly on its window or gap, and it is blurred the way heat really bleeds through a camera.\n\nA \"Show the whole street\" toggle opens the lens to the full scene on a spring, for keyboard users and for anyone who wants the full picture. Choose the camera palette (ironbow, arctic or white hot), the lens size and Celsius or Fahrenheit.",
  controls,
  source,
  markup,
  fonts: "family=Hanken+Grotesk:wght@400;500;600;700",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#0d1626",
  accessibility: `The headline is a real h1 on the darkest part of the sky. The street and the thermal layer are decorative and hidden from assistive tech; the "Show the whole street" toggle (aria-pressed) reveals the full thermal view and announces what it shows in words, so the story is not carried by colour alone. On touch screens, tap or drag over the houses to move the lens. With reduced motion the lens follows the pointer directly with no easing and the full view appears instantly. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "thermal", "reveal", "cursor", "climate", "energy", "illustration", "canvas"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "dark",
});
