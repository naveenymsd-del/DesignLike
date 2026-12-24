/**
 * Builds the DesignLike display typefaces from code.
 *
 *   npm run fonts:build
 *
 * Output: public/fonts/designlike/<family>/<Family>-<Style>.otf + .woff2, a ZIP
 * bundle per family (fonts, LICENSE.txt, README.txt) and
 * src/content/fonts-manifest.json with real byte sizes for the catalogue.
 * No existing font file is read: every outline comes from geometry.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import opentype from "opentype.js";
import { compress } from "wawoff2";
import { Glyph, paper, type Metrics } from "./geometry";
import { outlineGlyphs, type Side } from "./glyphs-outline";
import { dotGlyphs } from "./glyphs-dots";
import { addTables, makeGpos, makeZip } from "./sfnt";
import { licenses } from "../../src/content/licenses";

const ROOT = path.resolve(__dirname, "../..");
const OUT = path.join(ROOT, "public/fonts/designlike");
const MANIFEST = path.join(ROOT, "src/content/fonts-manifest.json");
const VERSION = "1.000";
const CREATED = Date.UTC(2026, 11, 1) / 1000;
const ASC = 920;
const DESC = -260;

interface Weight {
  style: "Regular" | "Bold";
  weight: 400 | 700;
  metrics: Metrics;
}
interface OutlineFamily {
  kind: "outline";
  slug: string;
  name: string;
  description: string;
  weights: Weight[];
}
interface DotFamily {
  kind: "dots";
  slug: string;
  name: string;
  description: string;
  weights: { style: "Regular" | "Bold"; weight: 400 | 700; dot: number; square: number }[];
}
type Family = OutlineFamily | DotFamily;

const base = { cap: 700, asc: 740, desc: -215 };

const families: Family[] = [
  {
    kind: "outline",
    slug: "ovra",
    name: "Ovra",
    description: "Precise geometric display sans: circles and straights, contrast between vertical and horizontal strokes, thinned joins and overshoot on every round.",
    weights: [
      { style: "Regular", weight: 400, metrics: { mode: "sans", stem: 76, hair: 62, ...base, xh: 492, over: 12, wide: 1, gap: 0, sb: 60 } },
      { style: "Bold", weight: 700, metrics: { mode: "sans", stem: 150, hair: 122, ...base, xh: 500, over: 14, wide: 1.1, gap: 0, sb: 48 } },
    ],
  },
  {
    kind: "outline",
    slug: "kestril",
    name: "Kestril",
    description: "Modular stencil display: squared rounds, heavy stems and a bridge cut through every counter.",
    weights: [
      { style: "Regular", weight: 400, metrics: { mode: "stencil", stem: 112, hair: 98, ...base, xh: 520, desc: -200, over: 6, wide: 1.04, gap: 22, sb: 52 } },
      { style: "Bold", weight: 700, metrics: { mode: "stencil", stem: 172, hair: 150, ...base, xh: 525, desc: -200, over: 7, wide: 1.14, gap: 26, sb: 44 } },
    ],
  },
  {
    kind: "outline",
    slug: "tumla",
    name: "Tumla",
    description: "Soft rounded display: one monoline weight per style, round terminals and rounded corners everywhere.",
    weights: [
      { style: "Regular", weight: 400, metrics: { mode: "round", stem: 96, hair: 96, ...base, xh: 520, over: 10, wide: 1.04, gap: 0, sb: 64 } },
      { style: "Bold", weight: 700, metrics: { mode: "round", stem: 150, hair: 150, ...base, xh: 525, over: 12, wide: 1.13, gap: 0, sb: 52 } },
    ],
  },
  {
    kind: "dots",
    slug: "ledra",
    name: "Ledra",
    description: "Monospaced LED dot-matrix display on a 5 by 7 grid with true descenders.",
    weights: [
      { style: "Regular", weight: 400, dot: 76, square: 0 },
      { style: "Bold", weight: 700, dot: 96, square: 0 },
    ],
  },
];

/* ------------------------------------------------------------ paper -> opentype */

type Contour = paper.Path;

function contours(item: paper.PathItem): Contour[] {
  if (item instanceof paper.CompoundPath) {
    item.reorient(false, true);
    return (item.children as paper.Path[]).filter((c) => Math.abs(c.area) > 4);
  }
  const p = item as paper.Path;
  p.clockwise = true;
  return Math.abs(p.area) > 4 ? [p] : [];
}

const r1 = (v: number) => Math.round(v);

function toOtPath(cs: Contour[], dx: number): opentype.Path {
  const out = new opentype.Path();
  for (const c of cs) {
    const segs = c.segments;
    if (segs.length < 2) continue;
    out.moveTo(r1(segs[0].point.x + dx), r1(segs[0].point.y));
    for (let i = 1; i <= segs.length; i++) {
      const a = segs[i - 1];
      const b = segs[i % segs.length];
      const isLine = a.handleOut.isZero() && b.handleIn.isZero();
      if (isLine) {
        if (i === segs.length) break;
        out.lineTo(r1(b.point.x + dx), r1(b.point.y));
      } else {
        out.curveTo(
          r1(a.point.x + a.handleOut.x + dx),
          r1(a.point.y + a.handleOut.y),
          r1(b.point.x + b.handleIn.x + dx),
          r1(b.point.y + b.handleIn.y),
          r1(b.point.x + dx),
          r1(b.point.y),
        );
      }
    }
    out.close();
  }
  return out;
}

/* ------------------------------------------------------------ ink profiles */

const BAND = 10;
const Y0 = -300;
const Y1 = 1000;
const NB = (Y1 - Y0) / BAND;

/** Leftmost and rightmost ink per horizontal band (NaN where empty), positioned coordinates. */
function profile(cs: Contour[], dx: number) {
  const left = new Float64Array(NB).fill(NaN);
  const right = new Float64Array(NB).fill(NaN);
  for (const c of cs) {
    const f = c.clone({ insert: false }) as paper.Path;
    f.flatten(3);
    const pts = f.segments.map((s) => [s.point.x + dx, s.point.y]);
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      const lo = Math.min(y1, y2);
      const hi = Math.max(y1, y2);
      for (let b = Math.max(0, Math.floor((lo - Y0) / BAND)); b <= Math.min(NB - 1, Math.floor((hi - Y0) / BAND)); b++) {
        const y = Y0 + b * BAND + BAND / 2;
        if (y < lo || y > hi || hi === lo) continue;
        const x = x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
        if (Number.isNaN(left[b]) || x < left[b]) left[b] = x;
        if (Number.isNaN(right[b]) || x > right[b]) right[b] = x;
      }
    }
  }
  return { left, right };
}

interface Built {
  char: string;
  advance: number;
  cs: Contour[];
  dx: number;
  prof: ReturnType<typeof profile>;
  yMax: number;
  yMin: number;
}

function sideValue(side: Side, m: Metrics) {
  const f: Record<Side, number> = { S: 1, O: 0.6, D: 0.1, T: 0.4, P: 0.95, Z: 0 };
  return m.sb * f[side] + (side === "D" ? 4 : 0);
}

function buildOutlineGlyphs(m: Metrics): Built[] {
  const out: Built[] = [];
  let digitAdvance = 0;
  const pending: { char: string; cs: Contour[]; bounds: paper.Rectangle | null; sides: [Side, Side]; tab: boolean; adv?: number; leftEdge?: number }[] = [];
  for (const [char, def] of Object.entries(outlineGlyphs)) {
    const g = new Glyph(m);
    def.draw(g);
    const item = g.build();
    const cs = item ? contours(item) : [];
    const bounds = cs.length ? cs.map((c) => c.bounds).reduce((a, b) => a.unite(b)) : null;
    const adv = def.advance?.(g);
    pending.push({ char, cs, bounds, sides: def.sides, tab: Boolean(def.tabular), adv, leftEdge: def.leftEdge?.(g) });
    if (def.tabular && bounds) digitAdvance = Math.max(digitAdvance, bounds.width + m.sb * 1.3);
  }
  for (const p of pending) {
    if (!p.bounds) {
      out.push({ char: p.char, advance: Math.round(p.adv ?? 250), cs: [], dx: 0, prof: profile([], 0), yMax: 0, yMin: 0 });
      continue;
    }
    let lsb = sideValue(p.sides[0], m);
    let rsb = sideValue(p.sides[1], m);
    let advance = p.bounds.width + lsb + rsb;
    if (p.tab) {
      advance = digitAdvance;
      lsb = rsb = (advance - p.bounds.width) / 2;
    }
    let edge = p.bounds.left;
    if (p.leftEdge !== undefined) {
      // Space from the stem; the hook may hang into the previous glyph.
      edge = p.leftEdge;
      advance = p.bounds.right - edge + lsb + rsb;
    }
    advance = Math.round(advance);
    const dx = Math.round(lsb - edge);
    out.push({ char: p.char, advance, cs: p.cs, dx, prof: profile(p.cs, dx), yMax: p.bounds.bottom, yMin: p.bounds.top });
  }
  return out;
}

function buildDotGlyphs(dot: number): Built[] {
  const out: Built[] = [];
  const cell = 100;
  for (const [char, rows] of Object.entries(dotGlyphs)) {
    const items: paper.Path[] = [];
    rows.forEach((row, r) => {
      [...row].forEach((ch, c) => {
        if (ch !== "#") return;
        const cx = 100 + c * cell;
        const cy = 650 - r * cell;
        const circle = new paper.Path.Circle({ center: new paper.Point(cx, cy), radius: dot / 2, insert: false });
        circle.clockwise = true;
        items.push(circle);
      });
    });
    let yMax = 0;
    let yMin = 0;
    for (const it of items) {
      yMax = Math.max(yMax, it.bounds.bottom);
      yMin = Math.min(yMin, it.bounds.top);
    }
    out.push({ char, advance: 600, cs: items, dx: 0, prof: profile(items, 0), yMax, yMin });
  }
  return out;
}

/* ------------------------------------------------------------ kerning */

const KERN_LEFT = "AFKLPRTVWXYZkrvwxyfz17'\"‘’“”.,";
const KERN_RIGHT = "ACGJOQSTUVWXYacdegoqsuvwxyz.,-'\"‘’“”4";

function kerning(glyphs: Built[], m: Metrics): { left: string; right: string; value: number }[] {
  const by = new Map(glyphs.map((g) => [g.char, g]));
  const LIM = 500;
  const gapStats = (a: Built, b: Built) => {
    const gaps: number[] = [];
    let minGap = Infinity;
    const lo = Math.floor((m.desc - Y0) / BAND);
    const hi = Math.ceil((m.cap + 20 - Y0) / BAND);
    for (let i = lo; i < hi; i++) {
      const ra = a.prof.right[i];
      const lb = b.prof.left[i];
      if (Number.isNaN(ra) && Number.isNaN(lb)) continue;
      const ga = Number.isNaN(ra) ? LIM : a.advance - ra;
      const gb = Number.isNaN(lb) ? LIM : lb;
      gaps.push(Math.min(ga + gb, LIM));
      if (!Number.isNaN(ra) && !Number.isNaN(lb)) minGap = Math.min(minGap, ga + gb);
    }
    // The eye reads the narrowest stretch of white: average the nearest 40 % of bands.
    gaps.sort((x, y) => x - y);
    const near = gaps.slice(0, Math.max(1, Math.round(gaps.length * 0.4)));
    return { mean: near.reduce((s, v) => s + v, 0) / near.length, minGap };
  };
  const ref = gapStats(by.get("H")!, by.get("H")!).mean;
  const refLower = gapStats(by.get("n")!, by.get("n")!).mean;
  const pairs: { left: string; right: string; value: number }[] = [];
  for (const l of KERN_LEFT) {
    for (const r of KERN_RIGHT) {
      const a = by.get(l);
      const b = by.get(r);
      if (!a || !b || !a.cs.length || !b.cs.length) continue;
      const { mean, minGap } = gapStats(a, b);
      const lowerish = a.yMax < m.xh + 60 && b.yMax < m.xh + 60;
      const target = lowerish ? refLower : ref;
      let k = (target - mean) * 0.45;
      // Never let ink get closer than ~half a sidebearing.
      if (Number.isFinite(minGap)) k = Math.max(k, m.sb * 0.5 - minGap);
      k = Math.max(-125, Math.min(0, k));
      k = Math.round(k / 5) * 5;
      if (k <= -20) pairs.push({ left: l, right: r, value: k });
    }
  }
  return pairs;
}

/* ------------------------------------------------------------ font assembly */

function glyphName(ch: string) {
  if (ch === " ") return "space";
  if (/^[A-Za-z]$/.test(ch)) return ch;
  return "uni" + ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
}

interface FontOptions {
  familyName: string;
  styleName: string;
  unitsPerEm: number;
  ascender: number;
  descender: number;
  designer: string;
  designerURL: string;
  manufacturer: string;
  manufacturerURL: string;
  license: string;
  licenseURL: string;
  version: string;
  description: string;
  copyright: string;
  weightClass: number;
  createdTimestamp: number;
  glyphs: opentype.Glyph[];
}

function makeFont(fam: Family, style: string, weight: number, glyphs: Built[], kerns: { left: string; right: string; value: number }[]) {
  const notdefPath = new opentype.Path();
  notdefPath.moveTo(60, 0);
  notdefPath.lineTo(440, 0);
  notdefPath.lineTo(440, 700);
  notdefPath.lineTo(60, 700);
  notdefPath.close();
  notdefPath.moveTo(110, 50);
  notdefPath.lineTo(110, 650);
  notdefPath.lineTo(390, 650);
  notdefPath.lineTo(390, 50);
  notdefPath.close();
  const otGlyphs = [new opentype.Glyph({ name: ".notdef", unicode: 0, advanceWidth: 500, path: notdefPath })];
  const index = new Map<string, number>();
  for (const g of glyphs) {
    index.set(g.char, otGlyphs.length);
    otGlyphs.push(
      new opentype.Glyph({ name: glyphName(g.char), unicode: g.char.codePointAt(0)!, advanceWidth: g.advance, path: toOtPath(g.cs, g.dx) }),
    );
  }
  const options: FontOptions = {
    familyName: fam.name,
    styleName: style,
    unitsPerEm: 1000,
    ascender: ASC,
    descender: DESC,
    designer: "DesignLike Studio",
    designerURL: "https://designlike.app",
    manufacturer: "DesignLike",
    manufacturerURL: "https://designlike.app",
    license: "DesignLike free licence: free for personal and commercial use. Do not resell or redistribute the font files themselves.",
    licenseURL: "https://designlike.app/legal/licenses",
    version: VERSION,
    description: `${fam.name} is an original DesignLike display typeface. ${fam.description}`,
    copyright: `Copyright 2026 DesignLike. ${fam.name} is generated from parametric geometry.`,
    weightClass: weight,
    createdTimestamp: CREATED,
    glyphs: otGlyphs,
  };
  const font = new opentype.Font(options as unknown as opentype.FontConstructorOptions);
  const raw = new Uint8Array(font.toArrayBuffer());
  const pairMap = new Map<number, Map<number, number>>();
  for (const k of kerns) {
    const l = index.get(k.left)!;
    const r = index.get(k.right)!;
    if (!pairMap.has(l)) pairMap.set(l, new Map());
    pairMap.get(l)!.set(r, k.value);
  }
  return pairMap.size ? addTables(raw, { GPOS: makeGpos(pairMap) }) : raw;
}

/* ------------------------------------------------------------ texts */

function licenseText(fam: Family) {
  const l = licenses["dl-free"];
  return [
    `${fam.name} typeface (Regular and Bold), version ${VERSION}`,
    `Copyright 2026 DesignLike. An original DesignLike Studio typeface.`,
    "",
    l.name,
    l.short,
    "",
    ...l.points.map((p) => `- ${p}`),
    "- You may embed the fonts in websites (@font-face), apps, PDFs, video and print.",
    "- You may not sell or share the font files on their own, or include them in a font collection or bundle.",
    "",
    "Full terms: https://designlike.app/legal/licenses",
    "",
  ].join("\r\n");
}

function readme(fam: Family, files: string[], kernCounts: Record<string, number>, glyphCount: number) {
  const fileList = files.map((f) => `  ${f}`).join("\r\n");
  const lower = fam.slug;
  return [
    `${fam.name} by DesignLike`,
    "=".repeat(fam.name.length + 13),
    "",
    `${fam.description}`,
    "",
    "A display typeface: drawn for headlines, posters, signage and interface",
    "accents at 24 px and above. It is not designed for long running text.",
    "",
    "Specimen",
    "--------",
    "  ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "  abcdefghijklmnopqrstuvwxyz",
    "  0123456789 & @ # ? ! $ € £ %",
    "",
    `Character set: ${glyphCount} glyphs covering Basic Latin plus € £ ¥ ° • · … – — − × ÷ and curly quotes.`,
    `Kerning (GPOS kern feature): ${Object.entries(kernCounts).map(([s, n]) => `${s} ${n} pairs`).join(", ")}.`,
    "",
    "Files",
    "-----",
    fileList,
    "",
    "Use .otf on your computer (double-click to install) and .woff2 on the web.",
    "",
    "Web usage",
    "---------",
    "@font-face {",
    `  font-family: "${fam.name}";`,
    `  src: url("/fonts/${fam.name}-Regular.woff2") format("woff2");`,
    "  font-weight: 400;",
    "  font-display: swap;",
    "}",
    "@font-face {",
    `  font-family: "${fam.name}";`,
    `  src: url("/fonts/${fam.name}-Bold.woff2") format("woff2");`,
    "  font-weight: 700;",
    "  font-display: swap;",
    "}",
    `.headline { font-family: "${fam.name}", system-ui, sans-serif; }`,
    "",
    `More: https://designlike.app/resources/font-${lower}`,
    "",
  ].join("\r\n");
}

/* ------------------------------------------------------------ main */

interface ManifestFamily {
  slug: string;
  name: string;
  version: string;
  glyphCount: number;
  chars: string;
  kerningPairs: Record<string, number>;
  files: { name: string; bytes: number; style: string; format: "otf" | "woff2" }[];
  zip: { name: string; bytes: number };
  basePath: string;
}

async function main() {
  const manifest: Record<string, ManifestFamily> = {};
  for (const fam of families) {
    const dir = path.join(OUT, fam.slug);
    mkdirSync(dir, { recursive: true });
    const files: ManifestFamily["files"] = [];
    const zipEntries: { name: string; data: Uint8Array }[] = [];
    const kernCounts: Record<string, number> = {};
    let glyphCount = 0;
    let chars = "";
    for (const w of fam.weights) {
      let glyphs: Built[];
      let kerns: { left: string; right: string; value: number }[];
      if (fam.kind === "outline") {
        const ww = w as Weight;
        glyphs = buildOutlineGlyphs(ww.metrics);
        kerns = kerning(glyphs, ww.metrics);
      } else {
        const ww = w as DotFamily["weights"][number];
        glyphs = buildDotGlyphs(ww.dot);
        kerns = [];
      }
      glyphCount = glyphs.length + 1;
      chars = glyphs.map((g) => g.char).join("");
      kernCounts[w.style] = kerns.length;
      const otf = makeFont(fam, w.style, w.weight, glyphs, kerns);
      const woff2 = await compress(otf);
      const stem = `${fam.name}-${w.style}`;
      writeFileSync(path.join(dir, `${stem}.otf`), otf);
      writeFileSync(path.join(dir, `${stem}.woff2`), woff2);
      files.push({ name: `${stem}.otf`, bytes: otf.length, style: w.style, format: "otf" });
      files.push({ name: `${stem}.woff2`, bytes: woff2.length, style: w.style, format: "woff2" });
      zipEntries.push({ name: `${fam.name}/${stem}.otf`, data: otf }, { name: `${fam.name}/web/${stem}.woff2`, data: woff2 });
      const watch = ["AV", "AO", "AC", "To", "Ta", "LT", "LV", "Te", "Yo", "VA", "P.", "T.", "rn", "ky", "AT", "Fo", "\"A"];
      const sample = watch.map((p) => `${p} ${kerns.find((k) => k.left + k.right === p)?.value ?? 0}`).join(", ");
      void kerns.slice(0, 6).map((k) => `${k.left}${k.right} ${k.value}`).join(", ");
      console.log(`${stem}: ${glyphs.length} glyphs, ${kerns.length} kern pairs (${sample}), otf ${otf.length} B, woff2 ${woff2.length} B`);
    }
    const enc = new TextEncoder();
    zipEntries.push({ name: `${fam.name}/LICENSE.txt`, data: enc.encode(licenseText(fam)) });
    zipEntries.push({
      name: `${fam.name}/README.txt`,
      data: enc.encode(readme(fam, zipEntries.map((e) => e.name.replace(`${fam.name}/`, "")), kernCounts, glyphCount)),
    });
    const zipName = `${fam.name}-DesignLike.zip`;
    const zip = makeZip(zipEntries);
    writeFileSync(path.join(dir, zipName), zip);
    manifest[fam.slug] = {
      slug: fam.slug,
      name: fam.name,
      version: VERSION,
      glyphCount,
      chars,
      kerningPairs: kernCounts,
      files,
      zip: { name: zipName, bytes: zip.length },
      basePath: `/fonts/designlike/${fam.slug}/`,
    };
  }
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Wrote ${MANIFEST}`);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
