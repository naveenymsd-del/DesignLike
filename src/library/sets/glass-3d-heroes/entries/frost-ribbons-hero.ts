import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/frost-ribbons-hero";
import { markup } from "../engines/frost-ribbons-hero";
import { assetBaseControl, GLASS_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Softform", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "Money that feels lighter", maxLength: 60 },
  { name: "body", label: "Supporting line", type: "text", default: "Budgets that adjust themselves, savings that round up quietly and a card that never surprises you.", maxLength: 140 },
  { name: "cta", label: "Button label", type: "text", default: "Open a free account", maxLength: 26 },
  { name: "accent", label: "Button colour", type: "color", default: "#17161a" },
  { name: "showCard", label: "Floating glass card", type: "toggle", default: true },
  { name: "parallax", label: "Pointer parallax", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "frost-ribbons-hero",
  name: "Frost ribbons hero",
  component: "FrostRibbonsHero",
  group: "hero",
  summary: "A light-theme fintech hero over a Blender-rendered loop of frosted glass ribbons drifting through soft pastel light, with a tilting glass card.",
  description:
    "Frost ribbons is the light option of the set, built around a 5-second seamless loop rendered in Blender (Cycles): two glass ribbons, one frosted and one clear with a faint iridescent film, drift and twist over a near-white studio sweep. Soft peach, mint, sky and butter light sits behind them, so the glass refracts and blurs pastel colour while black flags give every edge a crisp line.\n\nOver the ribbons floats a frosted payment card that blurs the film behind it, tilts towards the pointer on a spring and carries a pastel sheen that follows the cursor. The page is a calm hero for a fictional money app: ink headline, a supporting line, an ink pill button that is magnetic and catches a light sweep, a secondary action and a rating line.\n\nNarrow screens move the ribbons into the top half and set the copy beneath them on a white fade; the card steps aside below 960 px. A Pause motion button stops the loop and the card's motion.",
  controls,
  source,
  markup,
  media: ["frost-ribbons.mp4", "frost-ribbons.webm", "frost-ribbons.jpg (poster)"],
  fonts: "family=Inter+Tight:wght@400;450;500;600;650",
  height: "100svh",
  minHeight: 600,
  label: "Introduction",
  pageBackground: "#f3f2f0",
  accessibility: `The headline is a real h1 in ink on a near-white scrim. The floating card is decorative and hidden from assistive tech; its balance and the rating are sample figures. ${GLASS_ACCESSIBILITY_BASE}`,
  tags: ["hero", "video", "glass", "3d", "blender", "light", "pastel", "fintech", "landing"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
});
