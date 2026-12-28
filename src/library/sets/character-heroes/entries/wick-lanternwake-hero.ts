import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/wick-lanternwake-hero";
import { markup } from "../engines/wick-lanternwake-hero";
import { assetBaseControl, CHARACTER_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "title", label: "Game title", type: "text", default: "Lantern*wake*", maxLength: 28 },
  { name: "tagline", label: "Tagline", type: "text", default: "Carry one small light across a winter that forgot the sun, and mend what the cold has cracked.", maxLength: 120 },
  { name: "studio", label: "Studio name", type: "text", default: "Quietfall", maxLength: 20 },
  { name: "glow", label: "Lantern colour", type: "color", default: "#7cf2c8" },
  { name: "cta", label: "Wishlist label", type: "text", default: "Add to wishlist", maxLength: 22 },
  { name: "snow", label: "Snowfall", type: "range", min: 0, max: 1.5, step: 0.1, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "wick-lanternwake-hero",
  name: "Lanternwake game hero",
  component: "LanternwakeHero",
  group: "hero",
  summary: "A launch hero for a cosy dark-fantasy game: a Blender-made chibi lantern spirit floats over a frozen field while its cloak breaks into drifting shards.",
  description:
    "Wick is an original chibi spirit, modelled and animated in Blender for this piece: a deep spruce hood with a rust lining, a porcelain mask mended along a gold kintsugi seam, jade eyes that pulse and blink, branching bone antlers tipped in gold, and a little brass lantern swinging on a chain. The hem of its cloak breaks into shards that drift away and re-form, and the whole film is one seamless five-second loop.\n\nThe page sits on the pale side of the frame: a serif title that resolves word by word, a short tagline, a wishlist button that really toggles, and \"Meet Wick\", which opens a character card with lore and stat bars. In front of the film, a canvas of near snow falls in three depth layers and shifts with the pointer, while a soft lantern light follows the cursor.\n\nOn phones the film re-frames onto the character and the copy moves to the bottom over a frosted scrim. Rename the game and studio, retint the lantern, set the snowfall and host the film wherever you like.",
  controls,
  source,
  markup,
  media: ["wick.mp4", "wick.webm", "wick.jpg (poster)"],
  fonts: "family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter+Tight:wght@400;500;600",
  height: "100svh",
  minHeight: 600,
  label: "Introduction",
  pageBackground: "#dfe6ec",
  accessibility: `The game title is a real h1; the film, snow and lantern light are decorative. The wishlist button reports its state with aria-pressed and a changed label; "Meet Wick" is a disclosure (aria-expanded) whose card closes with its own button or Escape and returns focus. ${CHARACTER_ACCESSIBILITY_BASE}`,
  tags: ["hero", "3d", "character", "game", "fantasy", "blender", "video", "snow", "launch"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "light",
  featured: true,
});
