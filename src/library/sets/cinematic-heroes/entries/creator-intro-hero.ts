import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/creator-intro-hero";
import { markup } from "../engines/creator-intro-hero";
import { assetBaseControl, CINEMATIC_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "greeting", label: "Greeting", type: "text", default: "Hi, I'm", maxLength: 14 },
  { name: "name", label: "Name", type: "text", default: "Zuri", maxLength: 10 },
  { name: "pitch", label: "One-line pitch", type: "text", default: "A UGC creator making scroll-stopping videos that sell for brands.", maxLength: 110 },
  { name: "formats", label: "Tape words (comma separated)", type: "text", default: "Hooks, TikTok, Testimonials, Reels, Shorts, Unboxings", maxLength: 140 },
  { name: "cta", label: "Button label", type: "text", default: "Contact me", maxLength: 20 },
  { name: "accent", label: "Accent colour", type: "color", default: "#f2782a" },
  { name: "cursor", label: "Custom cursor", type: "toggle", default: true },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "creator-intro-hero",
  name: "Creator intro hero",
  component: "CreatorIntroHero",
  group: "hero",
  summary: "A UGC creator first screen: a giant orange gradient greeting, a 3D character head that turns to follow the cursor and blinks, and two crossing tapes scrolling the creator's formats.",
  description:
    "Creator intro is a first screen for a content creator, streamer or personal brand. A giant greeting (\"HI, I'M ZURI\") runs edge to edge in a tall condensed face filled with a peach-to-ember gradient, its letters rising in one by one.\n\nIn front of it floats Zuri, a stylised 3D character we modelled and rendered in Blender for this piece: a curly puff, dark glasses, white earbuds and a sideways smile. The head is a 25-frame turn sprite, so it really turns to follow the cursor (and looks around on its own when nobody is pointing), bobs gently and blinks now and then.\n\nTwo tilted tapes cross the bottom of the screen, cream and orange, scrolling the creator's formats in opposite directions; hover pauses them. A one-line pitch sits bottom left, a glowing Contact me pill bottom right, and a small orange cursor grows into a ring over anything clickable.\n\nChange the name, greeting, pitch, tape words and accent colour in the settings. Zuri and the copy are sample content for a fictional creator; replace the creator-head frames with your own renders to use your own character.",
  controls,
  source,
  markup,
  media: ["creator-head-00.webp … creator-head-24.webp (head-turn frames, transparent)", "creator-head-blink.webp"],
  fonts: "family=Anton&family=Inter+Tight:wght@400;500;600",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#0a0706",
  accessibility: `The greeting is the h1 with a plain-text accessible name (the per-letter spans are hidden). The tapes are announced once as a list of formats; the duplicate tape is hidden. The custom cursor only appears with a fine pointer and never replaces focus outlines; touch devices keep the system behaviour. The character image has descriptive alt text. ${CINEMATIC_ACCESSIBILITY_BASE}`,
  tags: ["hero", "creator", "ugc", "personal", "3d", "character", "blender", "marquee", "cursor", "orange", "dark", "landing"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "dark",
  featured: true,
});
