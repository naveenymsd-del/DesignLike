import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/polaroid-develop";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "caption", label: "Handwritten caption", type: "text", default: "pool day, august", maxLength: 28 },
  { name: "scene", label: "Photo", type: "select", options: [{ value: "pool", label: "Pool corner" }, { value: "road", label: "Desert road" }], default: "pool" },
  { name: "develop", label: "Develop time", type: "range", min: 2, max: 10, step: 0.5, default: 5, unit: "s" },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.45 },
  { name: "warmth", label: "Warmth", type: "range", min: -1, max: 1, step: 0.1, default: 0.4 },
  { name: "frame", label: "Frame colour", type: "color", default: "#f6f2ea" },
  { name: "angle", label: "Resting angle", type: "range", min: -8, max: 8, step: 0.5, default: -3.5, unit: "°" },
];

export const entry = makeEntry({
  key: "polaroid-develop",
  name: "Polaroid develop",
  component: "PolaroidDevelop",
  group: "card",
  summary: "An instant photo on a sunlit linen table that develops out of blue-grey chemical fog when you hover it.",
  description:
    "Polaroid develop is a card that behaves like instant film. It starts as the murky blue-grey square you get straight out of the camera, then, as you hover, the picture rises through the fog: first a cool ghost, then low-contrast shapes, then full, warm colour. The developer spreads unevenly from the bottom edge, just like the real chemistry.\n\nThe photographs are painted procedurally (a pool corner with a palm shadow, or a desert road at golden hour), finished with lens vignette and live film grain. A handwritten caption sits on the thick bottom border and a strip of washi tape holds the print to the table.\n\nClick the photo to take another: the flash fires, the print shakes, and it develops again. Use it for portfolios, travel stories, event recaps and 'about us' pages.",
  controls,
  source,
  height: 520,
  pageBackground: "#e2d6c3",
  usage: "Render <PolaroidDevelop /> in any sized container. Set the caption, photo and develop time in OPTIONS.",
  accessibility: `The photo is a real button: focus or hover develops it, Enter takes another. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "polaroid", "photo", "film", "hover", "canvas", "retro"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
});
