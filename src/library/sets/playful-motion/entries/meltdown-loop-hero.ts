import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/meltdown-loop-hero";
import { markup } from "../engines/meltdown-loop-hero";
import { makeEntry, PLAYFUL_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Stillroom", maxLength: 18 },
  { name: "appName", label: "App name in the window", type: "text", default: "focus.exe", maxLength: 14 },
  { name: "headline", label: "Headline", type: "text", default: "Keep the calm. Mute the 47 pings.", maxLength: 60 },
  { name: "errorLine", label: "Error message", type: "text", default: "47 people need you right now.", maxLength: 32 },
  { name: "cta", label: "Button label", type: "text", default: "Guard my mornings", maxLength: 24 },
  { name: "accent", label: "Sweater and accent colour", type: "color", default: "#ef6f4f" },
  { name: "sky", label: "Window sky", type: "color", default: "#cfe3ea" },
  { name: "speed", label: "Story speed", type: "range", min: 0.6, max: 1.4, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "meltdown-loop-hero",
  name: "Meltdown loop hero",
  component: "MeltdownLoopHero",
  group: "hero",
  summary: "A landing hero for a focus or wellbeing app whose illustration is a four-act cartoon in a retro OS window: calm, ping, error, collapse, reboot, on a seamless loop.",
  description:
    "Meltdown loop hero tells a whole joke in ten seconds. Inside a chunky retro window, a woman with a pencil stuck in her bun floats cross-legged in a ring of sparkles above five calm tiles: tea, a sprout, headphones, sunshine, a ticked box. Then the pings arrive. One eye opens. An \"app has stopped\" dialog springs open, the tiles flip red one by one with unread counts, the focus meter drains from 100 % to 3 %, and she topples face-down with her glasses flung across the floor and stars circling her bun. The window reboots and the calm returns, with no visible seam.\n\nIt is flat, crisp, outlined vector art drawn in SVG and driven by one timeline function, so every frame is sharp at any size and the story can be scrubbed. The chips under the window jump straight to any act, the window itself replays on click (with a little retro arrow cursor), and the story pauses with one button. Motion is physical: the dialog overshoots and shudders on impact, tiles flip on a spring, the landing squashes.\n\nAround it sits a complete hero for a fictional focus app: brand, links, a highlighted two-part headline, a short pitch, a primary button and a \"watch the meltdown again\" link that really replays it. Change the app name, the error message, the copy, the sweater colour and the sky.",
  controls,
  source,
  markup,
  fonts: "family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter+Tight:wght@400;500;600;700",
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#f3eee4",
  accessibility: `The cartoon is decorative SVG with a full text description of all four acts in its figure caption. The story can be paused, and the scene chips (buttons with aria-pressed) jump to any act; the current act is announced politely when chosen. Under reduced motion the loop does not start: each chip shows its act as a finished still, and Play starts the animation only when asked. Status never relies on colour alone: red tiles carry unread counts and the meter shows a percentage. ${PLAYFUL_ACCESSIBILITY_BASE}`,
  tags: ["hero", "story", "cartoon", "loop", "svg", "retro", "wellbeing", "productivity", "illustration"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
  featured: true,
});
