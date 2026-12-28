import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/tuck-errand-hero";
import { markup } from "../engines/tuck-errand-hero";
import { assetBaseControl, CHARACTER_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Wordmark", type: "text", default: "tuck", maxLength: 12 },
  { name: "accent", label: "Result colour", type: "color", default: "#e8541c" },
  { name: "headline", label: "Headline", type: "text", default: "Hand off the errands that eat your afternoon.", maxLength: 70 },
  { name: "introHop", label: "Hop-in entrance", type: "toggle", default: true },
  { name: "followCursor", label: "Eyes follow the pointer", type: "toggle", default: true },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "tuck-errand-hero",
  name: "Tuck errand hero",
  component: "TuckErrandHero",
  group: "hero",
  summary: "A product hero with a Blender-made helper robot in front of a giant wordmark: pick an errand, watch it work, and the wordmark flips to the result.",
  description:
    "Tuck is an original pebble-shaped helper robot, modelled, lit and animated in Blender for this piece: ivory ceramic body, smoked-glass face screen, tangerine ear-fins, a springy antenna and floating mitten hands. It hops in from the side, waves, and hovers in front of a giant black wordmark on a warm off-white page.\n\nThe face is drawn live on the glass from a per-frame screen track exported from Blender, so the robot blinks, looks at your pointer and changes expression: neutral, blink, thinking, wink and a big smile. Hovering a suggested errand previews a face; choosing one (or typing your own) starts the story. Tuck thinks while a dark status card logs each step with a running timer, then hops with joy as the wordmark swaps to the result word in your accent colour.\n\nFive clips (idle, think, wave, celebrate, hop-in) are rendered as stacked-alpha video and chained on clip boundaries, so the robot never pops between moves. It works in every current browser, Safari included, and falls back to a painted robot if the media is missing.",
  controls,
  source,
  markup,
  media: [
    "tuck-idle.mp4/.webm",
    "tuck-think.mp4/.webm",
    "tuck-wave.mp4/.webm",
    "tuck-celebrate.mp4/.webm",
    "tuck-hopin.mp4/.webm",
    "tuck-poster.webp",
    "tuck-tracks.json (face screen track)",
  ],
  fonts: "family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Inter+Tight:wght@400;500;600",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#f2eee8",
  accessibility: `The headline is a real h1 and the giant wordmark is decorative (aria-hidden); task progress is announced through an aria-live list, with a check icon and text for each finished step, so status never relies on colour. Suggested errands are buttons with aria-pressed, the prompt has a label, and hover previews also fire on keyboard focus. With reduced motion the robot shows a still pose, steps appear at once and the result word swaps without movement. ${CHARACTER_ACCESSIBILITY_BASE}`,
  tags: ["hero", "3d", "character", "robot", "mascot", "blender", "video", "ai", "product", "interactive"],
  tier: "premium",
  price: { amountMinor: 5900, currency: "USD" },
  tone: "light",
  featured: true,
  notes: "The robot videos are stacked alpha (colour above, matte below) composited in a small WebGL canvas, so the page shows through around the robot in every browser.",
});
