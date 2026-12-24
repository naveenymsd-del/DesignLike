import type { Resource } from "@/types/catalog";
import { studio } from "./creators";
import manifest from "./fonts-manifest.json";

/**
 * DesignLike's own display typefaces. Every outline is generated from parametric
 * geometry by scripts/fonts (npm run fonts:build), which also writes the files in
 * public/fonts/designlike and the byte sizes in fonts-manifest.json used below.
 */

const LAUNCH = "2026-12-23T00:00:00.000Z";

export interface FontPalette {
  /** Surface the specimen sits on. */
  bg: string;
  ink: string;
  accent: string;
  muted: string;
}

export interface FontFamilyInfo {
  slug: string;
  name: string;
  resourceSlug: string;
  /** Short genre line, e.g. "Geometric display sans". */
  genre: string;
  summary: string;
  description: string;
  palette: FontPalette;
  /** Large specimen line shown in the tester by default. */
  sample: string;
  tags: string[];
  /** Letter-spacing that suits the face at display sizes, in em. */
  tracking: number;
}

type ManifestEntry = (typeof manifest)[keyof typeof manifest];

export const fontFamilies: FontFamilyInfo[] = [
  {
    slug: "ovra",
    name: "Ovra",
    resourceSlug: "font-ovra",
    genre: "Geometric display sans",
    summary: "A precise geometric display sans drawn from circles and straights, with contrast and overshoot set by eye.",
    description: `Ovra is DesignLike's flagship display face: a geometric sans built from true circles, straight stems and pointed apexes, then corrected the way a type designer would correct it. Horizontal strokes are lighter than vertical ones so rounds and bars look the same weight, every round shape overshoots the baseline and x-height, and where an arch or bowl meets a stem the curve thins so the join never clots.

It comes in Regular and Bold with tabular figures, a full Basic Latin set, euro, pound and yen signs, curly quotes and dashes, and a GPOS kerning table for the pairs that need it (AV, To, LT, P. and friends).

Ovra is a display typeface. Use it for headlines, posters, wordmarks and interface accents from about 24 px up; set body copy in a text face.`,
    palette: { bg: "#EFE8DC", ink: "#1C1A17", accent: "#D5482A", muted: "#8C8172" },
    sample: "Orbit & order, measured twice",
    tags: ["font", "typeface", "geometric", "sans", "display", "headline"],
    tracking: -0.02,
  },
  {
    slug: "kestril",
    name: "Kestril",
    resourceSlug: "font-kestril",
    genre: "Modular stencil display",
    summary: "A modular stencil face with squared rounds and a bridge cut through every counter, like paint sprayed through a plate.",
    description: `Kestril is a stencil display face built on squared rounds: bowls are rounded rectangles, stems are heavy and the stencil bridges are placed where a real cut plate needs them, so every counter stays connected to the outside. Joins break cleanly between stem and bowl, bars float a gap away from their stems, and the result reads as crated, painted and engineered.

Regular and Bold share the same modules; Bold widens the letters as the strokes grow so counters stay open. The set covers Basic Latin, tabular figures, euro, pound and yen signs and curly quotes, with a GPOS kerning table.

Kestril is a display typeface for signage, packaging, posters, game interfaces and wayfinding at 24 px and above. It is not designed for running text.`,
    palette: { bg: "#3F4630", ink: "#E7DEC6", accent: "#E0A12A", muted: "#A39E83" },
    sample: "Crate 07 ships at dawn",
    tags: ["font", "typeface", "stencil", "modular", "display", "signage"],
    tracking: 0.01,
  },
  {
    slug: "tumla",
    name: "Tumla",
    resourceSlug: "font-tumla",
    genre: "Soft rounded display",
    summary: "A friendly rounded display face: one even line weight, round terminals and soft corners on every join.",
    description: `Tumla is a rounded display face drawn with a single monoline pen. Every stroke ends in a full round terminal and every corner is softened, but the skeleton underneath is disciplined geometry, so it stays calm rather than bubbly. Curves are true parallel offsets of their centrelines, which keeps the line weight genuinely even around elliptical bowls.

Regular and Bold cover Basic Latin, tabular figures, euro, pound and yen signs and curly quotes, with a GPOS kerning table. Bold widens as it gains weight so letters like e and s keep their counters.

Tumla is a display typeface for friendly products, children's brands, food packaging, stickers and app onboarding at 24 px and above.`,
    palette: { bg: "#CFE5D6", ink: "#1E3A2B", accent: "#EE6A45", muted: "#5E7D69" },
    sample: "Soft serve, two scoops",
    tags: ["font", "typeface", "rounded", "friendly", "display", "monoline"],
    tracking: 0,
  },
  {
    slug: "ledra",
    name: "Ledra",
    resourceSlug: "font-ledra",
    genre: "LED dot-matrix display",
    summary: "A monospaced LED dot-matrix face on a 5 by 7 grid with real descenders, made for departure boards and countdowns.",
    description: `Ledra is a dot-matrix display face drawn dot by dot on a 5 by 7 grid, with two extra rows so g, j, p, q and y descend properly instead of being squashed. Every character sits on the same 600-unit advance, so clocks, prices and scoreboards never jump as digits change.

Regular uses a lit dot of 76 units on a 100-unit pitch; Bold swells the dots to 96 so letters glow almost solid on dark backgrounds. The set covers Basic Latin plus euro, pound and yen signs, degree, bullet, ellipsis, dashes, multiplication and division signs and curly quotes.

Ledra is a display typeface for transit and event signage, countdowns, music and hardware interfaces. Set it on a dark ground with a warm or green lit colour for the LED effect.`,
    palette: { bg: "#0E1311", ink: "#FFB23E", accent: "#FF7A3D", muted: "#3A3424" },
    sample: "Platform 4   23:58   Harbour",
    tags: ["font", "typeface", "dot matrix", "led", "monospace", "display"],
    tracking: 0,
  },
];

export function getFontFamily(slug: string): FontFamilyInfo | undefined {
  return fontFamilies.find((f) => f.slug === slug || f.resourceSlug === slug);
}

export function fontManifest(slug: string): ManifestEntry {
  return manifest[slug as keyof typeof manifest];
}

/** CSS font-family name used on this site, namespaced so it never collides with a local font. */
export function cssFamily(f: Pick<FontFamilyInfo, "name">) {
  return `${f.name} DL`;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
}

/** @font-face rules for this site, pointing at the generated WOFF2 files. */
export function siteFontFaceCss(f: FontFamilyInfo) {
  const m = fontManifest(f.slug);
  return m.files
    .filter((file) => file.format === "woff2")
    .map(
      (file) =>
        `@font-face{font-family:"${cssFamily(f)}";src:url("${m.basePath}${file.name}") format("woff2");font-weight:${file.style === "Bold" ? 700 : 400};font-style:normal;font-display:swap}`,
    )
    .join("");
}

/** The snippet buyers paste into their own project (files copied to /fonts). */
export function usageCss(f: FontFamilyInfo) {
  return `/* Copy the .woff2 files from the ZIP's web folder into /public/fonts */
@font-face {
  font-family: "${f.name}";
  src: url("/fonts/${f.name}-Regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "${f.name}";
  src: url("/fonts/${f.name}-Bold.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}

.headline {
  font-family: "${f.name}", ${f.slug === "ledra" ? "ui-monospace, monospace" : "system-ui, sans-serif"};
  font-weight: 700;
  letter-spacing: ${f.tracking}em;
}`;
}

export const fontResources: Resource[] = fontFamilies.map((f) => {
  const m = fontManifest(f.slug);
  return {
    slug: f.resourceSlug,
    title: f.name,
    summary: f.summary,
    description: f.description,
    type: "font",
    category: "fonts",
    tags: f.tags,
    tech: ["OTF", "WOFF2", "CSS @font-face"],
    styles: [f.genre],
    industries: [],
    tone: "both",
    animation: [],
    tier: "free",
    license: "dl-free",
    creator: studio,
    preview: { kind: "poster", key: f.resourceSlug },
    files: [
      {
        name: m.zip.name,
        description: `OTF + WOFF2, Regular and Bold (ZIP, ${formatBytes(m.zip.bytes)})`,
        source: "library",
      },
    ],
    featured: f.slug === "ovra",
    sample: true,
    publishedAt: LAUNCH,
    updatedAt: LAUNCH,
    compatibility: [
      `${m.glyphCount} glyphs: Basic Latin plus € £ ¥ ° • … – — × ÷ and curly quotes. WOFF2 for the web, OTF for desktop apps. Display use, 24 px and above.`,
    ],
  };
});
