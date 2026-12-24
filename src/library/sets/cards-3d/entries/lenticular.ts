import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/lenticular";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "title", label: "Caption", type: "text", default: "Tidewater Light", maxLength: 32 },
  { name: "scenes", label: "Views", type: "select", options: [{ value: "3", label: "Three (morning, dusk, night)" }, { value: "2", label: "Two (morning, night)" }], default: "3" },
  { name: "pitch", label: "Lens pitch", type: "range", min: 3, max: 12, step: 1, default: 5, unit: "px" },
  { name: "sheen", label: "Ridge sheen", type: "range", min: 0, max: 1, step: 0.05, default: 0.7 },
  { name: "edge", label: "Card stock", type: "color", default: "#efe8dc" },
  { name: "tilt", label: "Tilt angle", type: "range", min: 6, max: 30, step: 1, default: 18, unit: "°" },
  { name: "sway", label: "Sway when idle", type: "toggle", default: false },
];

export const entry = makeEntry({
  key: "lenticular",
  name: "Lenticular print",
  component: "LenticularPrint",
  group: "card",
  summary: "A ridged lenticular postcard: tilt it and a lighthouse coast flips from morning to dusk to night, lens by lens.",
  description:
    "Lenticular print recreates the ridged plastic postcards that change picture as you tilt them. Three original illustrated views of the same headland (morning, dusk and night, with the lighthouse lamp coming on) are interleaved behind a sheet of tiny cylindrical lenses.\n\nAs the card tilts, every lens sees the print from a slightly different angle, so the switch sweeps across the card strip by strip, with the ridge highlight sliding over each lens and a faint rainbow ghost at the changeover, just like the real thing. The scenes are painted procedurally on canvas, so they stay crisp at any size.\n\nMove the pointer across the card (or use the arrow keys) to tilt it. When nobody is touching it, it sways gently on its own, which makes it a great attention piece for travel, hospitality and print-shop sites.",
  controls,
  source,
  height: 460,
  pageBackground: "#141110",
  usage: "Render <LenticularPrint /> inside any sized container (it fills it). Change the caption, lens pitch and card stock in the OPTIONS object.",
  accessibility: `The card is a keyboard-focusable slider: arrow keys tilt between views and the current view is announced. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "lenticular", "tilt", "print", "illustration", "canvas", "postcard"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "dark",
  featured: true,
});
