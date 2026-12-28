import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/mascot-builder-studio";
import { FACES, markup, SHAPES } from "../engines/mascot-builder-studio";
import { makeEntry, PLAYFUL_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "product", label: "Product name", type: "text", default: "Moodling", maxLength: 20 },
  { name: "name", label: "Mascot name", type: "text", default: "Pip", maxLength: 16 },
  { name: "shape", label: "Starting shape", type: "select", default: "pebble", options: SHAPES.map((s) => ({ value: s.id, label: s.label })) },
  { name: "face", label: "Starting expression", type: "select", default: "content", options: FACES.map((f) => ({ value: f.id, label: f.label })) },
  { name: "color", label: "Starting colour", type: "color", default: "#1d1a22" },
  { name: "backdrop", label: "Studio backdrop", type: "color", default: "#e8dfd2" },
  { name: "wobble", label: "Idle jiggle", type: "range", min: 0, max: 1.5, step: 0.05, default: 0.8 },
  { name: "follow", label: "Eyes follow the cursor", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "mascot-builder-studio",
  name: "Mascot builder studio",
  component: "MascotBuilderStudio",
  group: "interactive",
  summary: "A working mascot maker in a browser-window mockup: a glossy blob that morphs between six shapes, wears eight expressions, follows your cursor and exports real SVG and PNG files.",
  description:
    "Mascot builder studio is a complete little product, not a picture of one. A glossy blob stands on a warm studio sweep with a soft contact shadow, a rim light along its lower edge and a wet specular highlight. The panel on the right picks its body (pebble, toast, bean, drop, star, cloud), one of eight hand-drawn expressions and a colour, including any colour from the system picker.\n\nEvery change is physical. Shapes morph point by point on a spring, so the body overshoots and settles; the blob hops, squashes and lands on its shadow; a new face pops in. At rest it breathes and jiggles a little, blinks on its own and turns its face towards your cursor. Click the stage and it bounces.\n\nThe Export pill writes exactly what is selected: a clean, standalone SVG (gradients and highlights included) or a 1024 px PNG with a transparent background, named after your mascot. Use it as an avatar maker, an onboarding moment or a playful landing page for a brand kit tool.",
  controls,
  source,
  markup,
  fonts: "family=Fredoka:wght@500;600&family=Inter+Tight:wght@400;500;600",
  height: "100svh",
  minHeight: 680,
  label: "Mascot builder",
  pageBackground: "#ddd2c3",
  accessibility: `Shape, expression and colour are native radio groups (arrow keys move within a group) with visible focus rings and text names; the custom colour is a labelled colour input. The character is an SVG image whose accessible name updates with the chosen shape and expression. Export and Shuffle are real buttons, and every result (saved file name or error) is announced in a polite live region. The window scrolls inside its section on short screens. ${PLAYFUL_ACCESSIBILITY_BASE}`,
  tags: ["interactive", "mascot", "avatar", "builder", "svg", "export", "character", "morph", "playful"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "light",
  featured: true,
  notes: "PNG export draws the SVG into a canvas; it needs a browser that allows blob: image URLs (all current browsers do, and the DesignLike CSP allows it).",
});
