import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/editorial-index-section";
import { markup } from "../engines/editorial-index-section";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "title", label: "Section title", type: "text", default: "Index", maxLength: 12 },
  { name: "issue", label: "Issue label", type: "text", default: "Issue 12 · Winter", maxLength: 28 },
  { name: "marquee", label: "Marquee text", type: "text", default: "Six stories from the edge of the map", maxLength: 60 },
  { name: "paper", label: "Paper", type: "color", default: "#f1ebe0" },
  { name: "ink", label: "Ink", type: "color", default: "#1b1a17" },
  { name: "accent", label: "Accent", type: "color", default: "#e0532f" },
  { name: "motion", label: "Animation intensity", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "editorial-index-section",
  name: "Editorial index section",
  component: "EditorialIndexSection",
  group: "section",
  summary: "A magazine feature index: numbered serif stories, a cover print that follows the pointer on hover, and a marquee band.",
  description:
    "Editorial index is the contents page of a printed magazine rebuilt for the web. A tall italic didone title and issue meta sit on the left; on the right, six numbered stories fill the height in a large serif, each with its section and reading time between hairline rules.\n\nHover or tab to a story and its row floods with ink while a cover print opens out of a pinhole and follows the pointer on a spring, leaning into its own speed. The prints are original procedural compositions (a lighthouse beam, a stone bowl, a path of dots, a ferry at dusk, loom threads, a tideline), drawn in SVG with grain in the piece's own palette. A marquee in the accent colour runs along the foot.\n\nPaper, ink and accent are controls, along with the title, issue label and marquee line. Story titles are sample content.",
  controls,
  source,
  markup,
  three: false,
  fonts: "family=Bodoni+Moda:ital,opsz,wght@1,6..96,400&family=Instrument+Serif&family=Inter+Tight:wght@400;600&family=Geist+Mono:wght@500",
  height: "max(680px, 100svh)",
  minHeight: 640,
  label: "Stories in this issue",
  pageBackground: "#f1ebe0",
  accessibility: `Stories are an ordered list of links; the hover print also appears on keyboard focus and is decorative (aria-hidden). The marquee repeats its text visually but exposes it once. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["section", "editorial", "magazine", "index", "hover reveal", "marquee", "serif"],
  tier: "free",
  tone: "light",
});
