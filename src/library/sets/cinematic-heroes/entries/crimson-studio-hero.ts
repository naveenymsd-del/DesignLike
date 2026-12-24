import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/crimson-studio-hero";
import { markup } from "../engines/crimson-studio-hero";
import { assetBaseControl, CINEMATIC_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "word", label: "Giant word", type: "text", default: "Creative", maxLength: 12 },
  {
    name: "theme",
    label: "Starting palette",
    type: "select",
    default: "crimson",
    options: [
      { value: "crimson", label: "Crimson" },
      { value: "amber", label: "Amber" },
      { value: "moss", label: "Moss" },
    ],
  },
  { name: "brand", label: "Studio name", type: "text", default: "Ardent", maxLength: 16 },
  { name: "headline", label: "Headline", type: "text", default: "We build brands that refuse to whisper.", maxLength: 64 },
  { name: "cta", label: "Button label", type: "text", default: "Book a studio call", maxLength: 24 },
  { name: "parallax", label: "Pointer depth", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "crimson-studio-hero",
  name: "Crimson studio hero",
  component: "CrimsonStudioHero",
  group: "hero",
  summary: "A creative-studio hero: a giant word whose middle letters pass behind the director's head, glass stat chips and a palette switch that cross-fades crimson, amber and moss.",
  description:
    "Crimson studio is the first screen for a creative agency that wants to feel loud and expensive. A cut-out portrait (a white marble bust under gel light, rendered for this piece) stands in the middle of a deep crimson backdrop with a glow behind the shoulders. A giant word runs across the whole width at head height: the outer letters sit in front of the portrait, the middle ones slip behind the head. The word is drawn twice, once under and once over the cut-out, and the letters that cross the head are worked out from the real layout at every size.\n\nOn load the letters rise one by one out of their own baselines with a slight tilt. Around the portrait: a glass nav pill and a button, a headline block top left, a studio title block on the right, three frosted stat chips bottom left and a partner card bottom right.\n\nThe signature is the palette switch: three swatches under the studio title animate every colour in the scene at once (registered CSS custom properties), from crimson to amber to moss. The studio, figures and clients are sample content.",
  controls,
  source,
  markup,
  media: ["portrait-crimson.png (transparent cut-out)"],
  fonts: "family=Inter+Tight:wght@300;400;500;600;700;800",
  height: "100svh",
  minHeight: 620,
  label: "Studio introduction",
  pageBackground: "#3d040b",
  accessibility: `The headline is the h1; the giant word is decorative (hidden from screen readers, which read the headline instead). The palette switch is a labelled group of toggle buttons with aria-pressed. All small text sits on the darkest part of each palette or on frosted chips at 4.5:1 or better. ${CINEMATIC_ACCESSIBILITY_BASE}`,
  tags: ["hero", "agency", "studio", "portrait", "typography", "theme switch", "glass"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
  featured: true,
});
