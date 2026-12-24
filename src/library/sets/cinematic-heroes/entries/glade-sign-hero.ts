import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/glade-sign-hero";
import { markup } from "../engines/glade-sign-hero";
import { assetBaseControl, CINEMATIC_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "word", label: "Sign word", type: "text", default: "Hello.", maxLength: 12 },
  { name: "glow", label: "Neon colour", type: "color", default: "#ffb86b" },
  { name: "brand", label: "Brand name", type: "text", default: "Mosslight", maxLength: 18 },
  { name: "tagline", label: "Tagline", type: "text", default: "Light installations for forests, follies and very quiet gardens.", maxLength: 90 },
  { name: "cta", label: "Button label", type: "text", default: "Plan a night visit", maxLength: 24 },
  { name: "flicker", label: "Neon start-up flicker", type: "toggle", default: true },
  { name: "ripple", label: "Reflection ripple", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "glade-sign-hero",
  name: "Glade sign hero",
  component: "GladeSignHero",
  group: "hero",
  summary: "A cinematic video hero: an empty glowing frame in a dusk clearing, with your word lit inside it as a neon-glass sign and a rippling reflection.",
  description:
    "Glade sign opens on a looping film of an empty frame standing in a clearing at dusk, its edges already glowing. Your word is lit inside that frame as a neon-glass sign: a white-hot core, a halo in your colour and a thin glass highlight across the top of every stroke. Below it, a mirrored reflection ripples as if the ground were wet, driven by a moving SVG displacement field.\n\nThe sign is locked to the frame in the footage at every aspect ratio (it follows the cover crop), and narrow screens switch to a portrait cut of the film. On load the tubes stutter on letter by letter, and one letter keeps an occasional buzz. The scene leans a few pixels towards the pointer, the sign a touch more than the film, so it feels like it hangs in front of the frame.\n\nThe page around it stays out of the way: a brand mark, three links, one pill button and a short caption. Change the word, the neon colour and the copy; host the video files wherever you like.",
  controls,
  source,
  markup,
  media: ["glade-sign.mp4", "glade-sign.webm", "glade-sign.jpg (poster)", "glade-sign-portrait.mp4", "glade-sign-portrait.webm"],
  fonts: "family=Inter+Tight:wght@300;400;500;600",
  height: "100svh",
  minHeight: 560,
  label: "Introduction",
  pageBackground: "#050807",
  accessibility: `The word is a real h1 (visually drawn as neon, read as plain text); the reflection and video are decorative and hidden from assistive tech. Links and the button have visible focus rings in the neon colour. The start-up flicker is brief (about 3 s), dims rather than flashes, stays under three changes per second and can be switched off with a control. ${CINEMATIC_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "neon", "glass", "reflection", "cinematic", "landing", "night"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
  featured: true,
});
