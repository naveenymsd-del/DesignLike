import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/letterbloom-ascii-hero";
import { markup } from "../engines/letterbloom-ascii-hero";
import { makeEntry, PLAYFUL_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Grown, not rendered.", maxLength: 48 },
  { name: "subject", label: "Subject note", type: "text", default: "Anemone, field study", maxLength: 32 },
  { name: "petals", label: "Petals", type: "range", min: 5, max: 12, step: 1, default: 7 },
  { name: "petalColor", label: "Petal colour", type: "color", default: "#ffb49a" },
  { name: "sky", label: "Sky colour", type: "color", default: "#4769bd" },
  { name: "charset", label: "Glyphs, light to dense", type: "text", default: ".:-=+*#%@", maxLength: 24 },
  { name: "cell", label: "Glyph size", type: "range", min: 9, max: 18, step: 1, default: 12 },
];

export const entry = makeEntry({
  key: "letterbloom-ascii-hero",
  name: "Letterbloom ASCII hero",
  component: "LetterbloomAsciiHero",
  group: "hero",
  summary: "An anemone grown from letters on a calm blue field: stem first, then leaves, bud and petals opening on springs, with shimmering glyphs that scatter around your cursor.",
  description:
    "Letterbloom draws a flower entirely in type. Each frame the anemone is painted, with real gradients and shading, into a tiny offscreen canvas with one pixel per character cell; every lit pixel becomes a glyph from your charset, chosen by how dense the paint is and coloured by it. Petal roots set in heavy marks, the tips in light ones, the dark centre in solid weight with a ring of pale stamens around it.\n\nIt grows like a time-lapse. The stem draws upward, two leaves unfurl on springs, the bud swells and the petals open one after another, overshooting a little before they settle, while newly arrived letters scramble before they land. Once in bloom it sways in a slow breeze, a few glyphs re-roll at a time so the surface shimmers, the stem leans towards your cursor and letters near it scatter like pollen. Small HUD notes sit in the corners: scene number, subject, petal and glyph count, render progress.\n\nSet the petal count (5 to 12), the petal and sky colours, the glyph set and size, the headline and the subject note. Regrow replays the growth; Pause holds the frame.",
  controls,
  source,
  markup,
  fonts: "family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600&family=Geist+Mono:wght@500",
  height: "100svh",
  minHeight: 560,
  label: "Introduction",
  pageBackground: "#2d4486",
  accessibility: `The flower canvas is described by a labelled figure; the headline is a real h1 and the HUD subject note is readable text. Regrow and Pause are buttons with visible focus rings, Pause changes its label to Play while held, and regrowing is announced politely. Under reduced motion the fully grown flower is drawn once with no shimmer, sway or scatter, and the two buttons and the scatter hint are hidden because there is nothing to control. ${PLAYFUL_ACCESSIBILITY_BASE}`,
  tags: ["hero", "ascii", "canvas", "flower", "generative", "typography", "botanical", "interactive"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "dark",
});
