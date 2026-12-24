import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/lamp-diorama-hero";
import { markup } from "../engines/lamp-diorama-hero";
import { assetBaseControl, CINEMATIC_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "kicker", label: "Kicker line", type: "text", default: "The Lampside night series, season three", maxLength: 60 },
  { name: "line1", label: "Headline, line one", type: "text", default: "Play after", maxLength: 22 },
  { name: "line2", label: "Headline, line two (accent)", type: "text", default: "the lights.", maxLength: 22 },
  { name: "details", label: "Two short lines (split with |)", type: "text", default: "Six courts, one lamp, every Friday from nine. | Bring a racket; we bring the dark.", maxLength: 140 },
  { name: "accent", label: "Accent colour", type: "color", default: "#e2ef4c" },
  { name: "cta", label: "Button label", type: "text", default: "Reserve a court", maxLength: 24 },
  { name: "dust", label: "Dust in the beam", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "lamp-diorama-hero",
  name: "Lamp diorama hero",
  component: "LampDioramaHero",
  group: "hero",
  summary: "A poster-style event hero over a film of a miniature night court under one lamp, with dust motes drifting through the beam.",
  description:
    "Lamp diorama is an event hero that reads like a printed poster. The backdrop is a looping film of a miniature tennis court at night, lit by a single lamp. Upper left, a kicker line and a huge two-line headline: the first line in warm white, the second in your accent yellow with a faint glow, rising word by word out of a soft blur. Two short lines, one bright pill button and a row of event facts complete the poster.\n\nOver the film, a canvas of dust motes drifts slowly through the lamp's cone of light. Each mote is lit only where the beam actually falls (the cone follows the video's cover crop at any size), twinkles a little as it turns, and swirls aside when the pointer passes through the light.\n\nThe event, venue and dates are sample content for a fictional series; change the copy, the accent and the amount of dust, and host the film yourself.",
  controls,
  source,
  markup,
  media: ["lamp-diorama.mp4", "lamp-diorama.webm", "lamp-diorama.jpg (poster)"],
  fonts: "family=Inter+Tight:wght@400;500;600;700;800",
  height: "100svh",
  minHeight: 600,
  label: "Event introduction",
  pageBackground: "#07080b",
  accessibility: `The headline is one h1 across both lines; the facts are a description list. The dust canvas and film are decorative and hidden from assistive tech. A scrim keeps every line of copy above 4.5:1 over the film. ${CINEMATIC_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "event", "poster", "particles", "sport", "cinematic", "night"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "dark",
});
