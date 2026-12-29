import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/pinscreen-hero";
import { markup } from "../engines/pinscreen-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "word", label: "Word in the pins", type: "text", default: "TOUCH", maxLength: 10 },
  { name: "headline", label: "Headline", type: "text", default: "Packaging people reach out and touch", maxLength: 60 },
  { name: "brand", label: "Brand name", type: "text", default: "Impress", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Order a sample box", maxLength: 24 },
  {
    name: "palette",
    label: "Finish",
    type: "select",
    options: [
      { value: "studio", label: "Steel in a grey studio" },
      { value: "brass", label: "Brass on oxblood" },
      { value: "midnight", label: "Midnight steel" },
    ],
    default: "studio",
  },
  { name: "memory", label: "Pin memory (seconds)", type: "range", min: 1, max: 10, step: 0.5, default: 3.5, unit: "s" },
];

export const entry = makeEntry({
  key: "pinscreen-hero",
  name: "Pinscreen hero",
  component: "PinscreenHero",
  group: "hero",
  summary: "A pin-art toy as a hero: thousands of steel pins hold your word in relief, and your pointer presses a hand imprint through them that slowly relaxes.",
  description:
    "Pinscreen stages a pin-art toy like a product shot: an aluminium frame on a seamless studio sweep, a dark plate drilled with a few thousand steel pins and a soft contact shadow underneath. Your word is pressed up through the pins in relief, so it reads as raised metal rather than printed type.\n\nDrag across the screen (or just move a mouse over it) and a soft round imprint pushes the pins out from behind, as if a hand were pressing into the back of the toy. Each pin rides its own spring, so they rise with a small overshoot, lean toward the viewer, grow a touch nearer and cast a longer shadow down-right as they come up. The imprint relaxes back over a few seconds like memory foam, and the word always remains.\n\nEvery pin is shaded per pixel in WebGL: a polished head that reflects the studio with a sharp key highlight, a lit shaft when it rises and a soft shadow on the plate, while resting pins sit dim in their holes so the word stands out in metal. Without WebGL it falls back to a Canvas 2D drawing, and it sleeps whenever the pins are still. Choose the finish (steel in a grey studio, brass on oxblood, or midnight steel), the word and how long the pins remember a touch.",
  controls,
  source,
  markup,
  fonts: "family=Big+Shoulders+Display:wght@800&family=IBM+Plex+Sans:wght@400;500;600",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#dcd8d1",
  accessibility: `The headline is a real h1; the pinscreen is decorative and hidden from assistive tech. "Press a hand in" plays the same gesture for keyboard and switch users, and "Smooth the pins" clears it; both announce what happened. Touch drags inside the frame press the pins (the page scrolls everywhere else). With reduced motion the pins snap straight to their positions with no spring or entrance, and an imprint stays until you smooth it. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "webgl", "shader", "canvas", "pin art", "tactile", "packaging", "interactive", "relief", "product"],
  tier: "premium",
  price: { amountMinor: 5500, currency: "USD" },
  featured: true,
  tone: "light",
});
