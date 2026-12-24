import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/daydream-editorial-hero";
import { markup } from "../engines/daydream-editorial-hero";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "word", label: "Hero word", type: "text", default: "reverie", maxLength: 9 },
  { name: "brand", label: "Brand name", type: "text", default: "Nuvole Atelier", maxLength: 22 },
  { name: "sky", label: "Sky blue", type: "color", default: "#a9c8ec" },
  { name: "coral", label: "Coral button", type: "color", default: "#ff6f5e" },
  { name: "ink", label: "Ink", type: "color", default: "#172036" },
  { name: "imageUrl", label: "Subject cut-out photo (URL, transparent PNG works best)", type: "text", default: "", maxLength: 300 },
  { name: "imageAlt", label: "Subject alt text", type: "text", default: "Model in a cream linen coat, standing in profile", maxLength: 90 },
  { name: "motion", label: "Depth parallax", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "daydream-editorial-hero",
  name: "Daydream editorial hero",
  component: "DaydreamEditorialHero",
  group: "hero",
  summary: "A fashion-editorial hero: soft sky, drifting clouds and a giant didone word with the subject standing between its letters.",
  description:
    "Daydream is a lookbook cover for fashion, beauty and lifestyle labels. A soft sky-blue backdrop carries two layers of painted cumulus, one behind everything and one drifting in front. Across the full width runs an enormous high-contrast didone word, and the subject stands inside it: most of the word sits behind, but one letter passes in front, so the subject reads as physically placed between the letters.\n\nBy default the subject is an original still life drawn in SVG (a matte ceramic vase with dried pampas plumes and seed heads, with grain and a soft contact shadow). Add a cut-out photo URL to stand your own model or product in the same slot; it keeps its proportions with object-fit and uses your alt text.\n\nThin grid rules and corner micro-type frame the page like a magazine cover, a circular text badge turns slowly and links to the lookbook, and one coral pill carries the call to action. On load the letters rise one by one out of masks while the subject fades up; the pointer moves word, subject, front letter and clouds at different depths.",
  controls,
  source,
  markup,
  three: false,
  fonts: "family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&family=Inter+Tight:wght@400;500&family=Geist+Mono:wght@500",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#a9c8ec",
  accessibility: `The word is a real h1 (the front copy that overlaps the subject is aria-hidden). The still life is a described image; a buyer photo uses its alt text. The badge is a labelled link; its rotation stops for reduced motion. Ink on sky passes WCAG AA at the defaults. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["hero", "editorial", "fashion", "didone", "typography", "parallax", "clouds", "still life"],
  tier: "premium",
  price: { amountMinor: 2400, currency: "USD" },
  tone: "light",
  featured: true,
});
