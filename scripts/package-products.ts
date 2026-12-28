/**
 * Packages DesignLike's original library pieces into sellable products for
 * external marketplaces (Gumroad, Lemon Squeezy, Creative Market, UI8,
 * Envato CodeCanyon). Nothing is uploaded: everything is written to /products.
 *
 *   npm run products:build          (tsx scripts/package-products.ts)
 *   npm run products:build -- --only glass-orb,tactile-buttons
 *
 * Grouping and pricing live in scripts/products.config.ts.
 * Previews are made separately with `npm run products:previews`.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";
import { licenses } from "@/content/licenses";
import type { ControlDef, ControlValues, GeneratedCode, LibraryEntry, LibraryGroup } from "@/types/catalog";
import { bundles as bundleConfigs, productsConfig as cfg, type BundleConfig } from "./products.config";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "products");
const LIB = path.join(ROOT, "src", "library");

/* ------------------------------------------------------------------ types */

interface Piece {
  entry: LibraryEntry;
  set: string;
  code: GeneratedCode;
  /** Full HTML document (fragments are wrapped). */
  htmlDoc: string;
  componentName: string;
  reducedMotion: boolean;
  usesGoogleFonts: boolean;
  usesCdn: string[];
}

interface Product {
  slug: string;
  kind: "single" | "bundle";
  title: string;
  tagline: string;
  pieces: Piece[];
  priceUsd: number;
  catalogueSumUsd: number;
  tags: string[];
}

export interface ManifestProduct {
  slug: string;
  kind: "single" | "bundle";
  title: string;
  priceUsd: number;
  dir: string;
  members: { key: string; name: string; html: string; group: LibraryGroup; tone: string }[];
}

interface Skip {
  what: string;
  reason: string;
}

const skipped: Skip[] = [];
const args = process.argv.slice(2);
const onlyArg = args.find((a) => a.startsWith("--only"));
const only = onlyArg ? (onlyArg.includes("=") ? onlyArg.split("=")[1] : args[args.indexOf(onlyArg) + 1] ?? "").split(",").filter(Boolean) : [];

/* ------------------------------------------------------------------ loading */

function isEntry(v: unknown): v is LibraryEntry {
  if (!v || typeof v !== "object") return false;
  const e = v as Partial<LibraryEntry>;
  return typeof e.key === "string" && typeof e.generate === "function" && Array.isArray(e.controls);
}

async function loadEntries(): Promise<{ entry: LibraryEntry; set: string }[]> {
  const found = new Map<string, { entry: LibraryEntry; set: string }>();
  const add = (entry: LibraryEntry, set: string) => {
    if (found.has(entry.key)) {
      skipped.push({ what: `${set}/${entry.key}`, reason: `duplicate key (already loaded from ${found.get(entry.key)!.set})` });
      return;
    }
    found.set(entry.key, { entry, set });
  };

  // Core entries: one file per entry in src/library/entries.
  const coreDir = path.join(LIB, "entries");
  for (const f of readdirSync(coreDir).sort()) {
    if (!f.endsWith(".ts") || f.startsWith("_") || f === "index.ts") continue;
    try {
      const mod = (await import(pathToFileURL(path.join(coreDir, f)).href)) as { entry?: unknown };
      if (isEntry(mod.entry)) add(mod.entry, "core");
      else skipped.push({ what: `core/${f}`, reason: "no `entry` export" });
    } catch (err) {
      skipped.push({ what: `core/${f}`, reason: `import failed: ${errMsg(err)}` });
    }
  }

  // Sets: src/library/sets/<set>/index.ts exporting `entries`. Each set is
  // loaded on its own so a half-built set cannot break the others.
  const setsDir = path.join(LIB, "sets");
  for (const set of existsSync(setsDir) ? readdirSync(setsDir).sort() : []) {
    const index = path.join(setsDir, set, "index.ts");
    if (!statSync(path.join(setsDir, set)).isDirectory()) continue;
    if (!existsSync(index)) {
      skipped.push({ what: `set ${set}`, reason: "no index.ts yet" });
      continue;
    }
    try {
      const mod = (await import(pathToFileURL(index).href)) as { entries?: unknown };
      const list = Array.isArray(mod.entries) ? mod.entries : [];
      if (!list.length) skipped.push({ what: `set ${set}`, reason: "exports no entries yet" });
      for (const e of list) {
        if (isEntry(e)) add(e, set);
        else skipped.push({ what: `set ${set}`, reason: "an item in `entries` is not a LibraryEntry" });
      }
    } catch (err) {
      skipped.push({ what: `set ${set}`, reason: `import failed: ${errMsg(err)}` });
    }
  }
  return [...found.values()];
}

function errMsg(err: unknown): string {
  const m = err instanceof Error ? err.message : String(err);
  return m.split("\n")[0].slice(0, 200);
}

function defaults(controls: ControlDef[]): ControlValues {
  return Object.fromEntries(controls.map((c) => [c.name, c.default]));
}

function pascal(key: string): string {
  return key
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("")
    .replace(/^(\d)/, "C$1");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildPiece(entry: LibraryEntry, set: string): Piece | null {
  let code: GeneratedCode;
  try {
    code = entry.generate(defaults(entry.controls));
  } catch (err) {
    skipped.push({ what: entry.key, reason: `generate() threw: ${errMsg(err)}` });
    return null;
  }
  if (!code || typeof code.react !== "string" || code.react.trim().length < 40) {
    skipped.push({ what: entry.key, reason: "generate() returned no React source" });
    return null;
  }
  if (!code.html || !code.html.trim()) {
    skipped.push({ what: entry.key, reason: "generate() returned no HTML version" });
    return null;
  }
  const name =
    code.react.match(/export\s+default\s+function\s+([A-Z]\w*)/)?.[1] ??
    code.react.match(/export\s+(?:function|const)\s+([A-Z]\w*)/)?.[1] ??
    pascal(entry.key);
  const isDoc = /<html[\s>]/i.test(code.html);
  const htmlDoc = isDoc
    ? code.html
    : `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(entry.name)}</title>
<style>html, body { margin: 0; } body { min-height: 100vh; }</style>
${code.css ? `<style>\n${code.css}\n</style>\n` : ""}</head>
<body>
${code.html.trim()}
</body>
</html>
`;
  const all = `${code.react}\n${code.html}\n${code.css ?? ""}`;
  const cdn = [...new Set([...all.matchAll(/https:\/\/(unpkg\.com|cdn\.jsdelivr\.net|esm\.sh|cdnjs\.cloudflare\.com)\//g)].map((m) => m[1]))];
  return {
    entry,
    set,
    code,
    htmlDoc,
    componentName: name,
    reducedMotion: /prefers-reduced-motion/.test(all),
    usesGoogleFonts: /fonts\.(googleapis|gstatic)\.com/.test(all),
    usesCdn: cdn,
  };
}

/* ------------------------------------------------------------------ products */

const usd = (minor?: number) => (minor ?? 0) / 100;
const fmt = (n: number) => `$${n.toFixed(2)}`;

function roundPrice(raw: number): number {
  const p = Math.max(cfg.minBundlePriceUsd, raw);
  if (p >= 100) return Math.round(p / 5) * 5;
  return Math.max(0.99, Math.round(p) - 0.01);
}

function matches(p: Piece, b: BundleConfig): boolean {
  const m = b.match;
  if (m.excludeKeys?.includes(p.entry.key)) return false;
  if (m.keys?.includes(p.entry.key)) return true;
  if (!m.sets && !m.groups) return false;
  return (!m.sets || m.sets.includes(p.set)) && (!m.groups || m.groups.includes(p.entry.group));
}

function titleCase(s: string): string {
  return s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function dedupeTags(tags: string[], max: number): string[] {
  const out: string[] = [];
  for (const t of tags.map((x) => x.trim().toLowerCase()).filter(Boolean)) {
    if (!out.includes(t) && t.length <= 30) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}

function buildProducts(pieces: Piece[]): Product[] {
  const products: Product[] = [];
  const bundleList: BundleConfig[] = [...bundleConfigs];

  if (cfg.autoBundleUnmatchedSets) {
    const sets = [...new Set(pieces.map((p) => p.set))].filter((s) => s !== "core");
    for (const set of sets) {
      const inSet = pieces.filter((p) => p.set === set);
      const covered = inSet.some((p) => bundleList.some((b) => matches(p, b)));
      if (!covered) {
        bundleList.push({
          slug: set,
          title: cfg.autoSetTitles[set] ?? titleCase(set),
          tagline: `${cfg.autoSetTitles[set] ?? titleCase(set)} from the ${cfg.siteName} library.`,
          match: { sets: [set] },
          tags: ["react", "html css js", "animation"],
        });
        console.log(`  auto bundle for set "${set}" (${inSet.length} pieces)`);
      }
    }
  }

  for (const b of bundleList) {
    const members = pieces.filter((p) => matches(p, b));
    if (members.length < cfg.minBundleMembers) {
      skipped.push({ what: `bundle ${b.slug}`, reason: members.length ? `only ${members.length} member (min ${cfg.minBundleMembers})` : "no members available yet" });
      continue;
    }
    const sum = members.reduce((s, p) => s + (p.entry.tier === "premium" ? usd(p.entry.price?.amountMinor) : 0), 0);
    products.push({
      slug: `${b.slug}-bundle`,
      kind: "bundle",
      title: b.title,
      tagline: b.tagline,
      pieces: members,
      catalogueSumUsd: sum,
      priceUsd: b.priceUsd ?? roundPrice(sum * cfg.bundleFactor),
      tags: dedupeTags([...b.tags, ...members.flatMap((m) => m.entry.tags)], 15),
    });
  }

  if (cfg.singlesForPremium) {
    for (const p of pieces) {
      if (p.entry.tier !== "premium") continue;
      if (!p.entry.price?.amountMinor) {
        skipped.push({ what: `single ${p.entry.key}`, reason: "premium but has no price" });
        continue;
      }
      products.push({
        slug: p.entry.key,
        kind: "single",
        title: p.entry.name,
        tagline: p.entry.summary,
        pieces: [p],
        catalogueSumUsd: usd(p.entry.price.amountMinor),
        priceUsd: usd(p.entry.price.amountMinor),
        tags: dedupeTags([...p.entry.tags, GROUP_NOUN[p.entry.group].toLowerCase(), "react", "html css js"], 15),
      });
    }
  }
  return products;
}

const GROUP_NOUN: Record<LibraryGroup, string> = {
  typography: "Text Animation",
  background: "Animated Background",
  interactive: "Interactive Effect",
  effect: "Visual Effect",
  transition: "Transition Effect",
  button: "Animated Button",
  card: "Animated Card",
  hover: "Hover Effect",
  cursor: "Custom Cursor",
  "three-d": "3D Object",
  hero: "Hero Section",
  section: "Website Section",
  dashboard: "Dashboard UI",
  website: "Website Template",
};

/* ------------------------------------------------------------------ zip */

function dosDateTime(iso: string): { time: number; date: number } {
  const d = new Date(`${iso}T12:00:00Z`);
  return {
    time: (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | (d.getUTCSeconds() >> 1),
    date: ((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate(),
  };
}

/** Minimal deterministic ZIP writer (deflate, no external tools). */
function writeZip(file: string, items: { name: string; data: Buffer }[]): void {
  const { time, date } = dosDateTime(cfg.releaseDate);
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const it of items) {
    const name = Buffer.from(it.name, "utf8");
    const comp = deflateRawSync(it.data, { level: 9 });
    const crc = crc32(it.data) >>> 0;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6); // UTF-8 names
    lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(time, 10);
    lh.writeUInt16LE(date, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(it.data.length, 22);
    lh.writeUInt16LE(name.length, 26);
    lh.writeUInt16LE(0, 28);
    locals.push(lh, name, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt16LE(time, 12);
    ch.writeUInt16LE(date, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(it.data.length, 24);
    ch.writeUInt16LE(name.length, 28);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, name);
    offset += lh.length + name.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(items.length, 8);
  end.writeUInt16LE(items.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  writeFileSync(file, Buffer.concat([...locals, cd, end]));
}

/* ------------------------------------------------------------------ text helpers */

function depsOf(pieces: Piece[]) {
  const map = new Map<string, { name: string; version: string; why: string }>();
  for (const p of pieces) for (const d of p.entry.dependencies) if (!map.has(d.name)) map.set(d.name, d);
  return [...map.values()];
}

const DEP_LICENCES: Record<string, string> = {
  three: "MIT licence (three.js authors)",
  motion: "MIT licence",
  "lucide-react": "ISC licence",
  react: "MIT licence (Meta Platforms, Inc.)",
};

function controlRange(c: ControlDef): string {
  switch (c.type) {
    case "range":
      return `${c.min}–${c.max}${c.unit ? ` ${c.unit}` : ""} (step ${c.step})`;
    case "select":
      return c.options.map((o) => o.label).join(", ");
    case "text":
      return c.maxLength ? `up to ${c.maxLength} characters` : "text";
    case "toggle":
      return "on / off";
    case "color":
      return "any colour";
  }
}

function cell(s: string | number | boolean): string {
  return String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function controlDefault(c: ControlDef): string {
  if (c.type === "select") return c.options.find((o) => o.value === c.default)?.label ?? String(c.default);
  if (c.type === "toggle") return c.default ? "on" : "off";
  if (c.type === "text") return `"${c.default}"`;
  return `${c.default}${c.type === "range" && c.unit ? ` ${c.unit}` : ""}`;
}

function fileList(p: Product): string[] {
  const files: string[] = [];
  for (const pc of p.pieces) {
    files.push(`react/${pc.componentName}.tsx`);
    files.push(`html/${pc.entry.key}.html`);
    if (pc.code.css) files.push(`css/${pc.entry.key}.css`);
  }
  files.push("README.md", "LICENSE.txt");
  return files;
}

function reactFileName(pc: Piece, all: Piece[]): string {
  const clash = all.filter((x) => x.componentName === pc.componentName).length > 1;
  return clash ? `${pc.componentName}-${pc.entry.key}.tsx` : `${pc.componentName}.tsx`;
}

function hasSampleCopy(pieces: Piece[]): boolean {
  return pieces.some((p) => ["hero", "section", "dashboard"].includes(p.entry.group));
}

/* ------------------------------------------------------------------ README */

function readme(p: Product): string {
  const deps = depsOf(p.pieces);
  const L: string[] = [];
  L.push(`# ${p.title}${p.kind === "bundle" ? " (bundle)" : ""} v${cfg.version}`, "");
  L.push(p.tagline, "");
  L.push(
    `An original ${cfg.siteName} ${p.kind === "bundle" ? `bundle of ${p.pieces.length} pieces` : GROUP_NOUN[p.pieces[0].entry.group].toLowerCase().replace("3d", "3D")}. ` +
      "Every piece ships twice: as a self-contained React + TypeScript component and as a framework-free HTML/CSS/JS file.",
    "",
  );
  L.push("## What's included", "");
  L.push("```");
  for (const f of fileList(p)) L.push(f);
  L.push("```", "");
  if (p.kind === "bundle") {
    L.push("| Piece | Type | React file | HTML file |", "| --- | --- | --- | --- |");
    for (const pc of p.pieces)
      L.push(`| ${cell(pc.entry.name)} | ${GROUP_NOUN[pc.entry.group]} | \`react/${reactFileName(pc, p.pieces)}\` | \`html/${pc.entry.key}.html\` |`);
    L.push("");
  }
  L.push("## Requirements", "");
  L.push("- React version: React 18 or 19 with TypeScript (the files are `.tsx` and start with `\"use client\"`, so they drop into Next.js App Router as client components).");
  L.push("- HTML version: no build step; open the file in a browser or paste its markup, styles and script into your page.");
  if (deps.length) {
    L.push("", "Install these packages for the React version:", "", "```bash", `npm install ${deps.map((d) => `${d.name}@${d.version}`).join(" ")}`, "```", "");
    for (const d of deps) L.push(`- \`${d.name}\` ${d.version}: ${d.why}`);
  } else {
    L.push("- No npm packages needed beyond React.");
  }
  const cdn = [...new Set(p.pieces.flatMap((x) => x.usesCdn))];
  if (cdn.length)
    L.push("", `Note: the HTML files load their libraries from a public CDN (${cdn.join(", ")}). For production, consider self-hosting those files.`);
  if (p.pieces.some((x) => x.usesGoogleFonts))
    L.push("", "Note: some files load web fonts from Google Fonts. Those fonts are licensed separately by their authors (typically SIL Open Font License).");
  L.push("");

  for (const pc of p.pieces) {
    const e = pc.entry;
    L.push(p.kind === "bundle" ? `## ${e.name}` : "## Usage", "");
    if (p.kind === "bundle") L.push(e.summary, "");
    L.push(e.description, "");
    if (p.kind === "bundle") L.push("### Usage", "");
    L.push(`React: copy \`react/${reactFileName(pc, p.pieces)}\` into your components folder.`, "");
    for (const step of e.install) L.push(`- ${step}`);
    const usage = e.usage.trim();
    if (/^(<|import |export |const |function )/.test(usage)) L.push("", "```tsx", usage, "```", "");
    else L.push("", usage, "");
    L.push(`HTML: open \`html/${e.key}.html\` in a browser to see it running, then copy the markup, \`<style>\` and \`<script>\` into your page.`, "");
    L.push(p.kind === "bundle" ? "### Customisation" : "## Customisation", "");
    L.push(
      "The files ship with the values below. They sit together near the top of each file (constants, an options object or CSS custom properties), so you can change them without digging through the engine.",
      "",
    );
    if (e.controls.length) {
      L.push("| Setting | Type | Default | Range / options |", "| --- | --- | --- | --- |");
      for (const c of e.controls) L.push(`| ${cell(c.label)} (\`${c.name}\`) | ${c.type} | ${cell(controlDefault(c))} | ${cell(controlRange(c))} |`);
    } else L.push("No tunable settings.");
    L.push("");
    L.push(p.kind === "bundle" ? "### Accessibility and motion" : "## Accessibility and motion", "");
    L.push(e.accessibility, "");
    L.push(
      pc.reducedMotion
        ? "- Reduced motion: the code checks `prefers-reduced-motion` and calms or stops the animation when it is set."
        : "- Reduced motion: no `prefers-reduced-motion` handling was found in this file. Test it, and add a still state if your audience needs one.",
    );
    L.push("");
    L.push(p.kind === "bundle" ? "### Browser support" : "## Browser support", "");
    L.push(e.browserNotes, "");
  }
  if (hasSampleCopy(p.pieces))
    L.push("## Sample content", "", "Headlines, names and figures inside the designs are sample copy for fictional brands. Replace them with your own.", "");
  L.push("## Licence", "");
  L.push(`See LICENSE.txt. In short: ${licenses["dl-standard"].short} Third-party packages keep their own licences.`, "");
  L.push("## Support", "");
  L.push(`${cfg.supportLine} Include the product name and version (${p.title} v${cfg.version}).`, "");
  L.push("## Changelog", "", `- v${cfg.version} (${cfg.releaseDate}): first release.`, "");
  return L.join("\n");
}

/* ------------------------------------------------------------------ LICENSE */

function licenceText(p: Product): string {
  const l = licenses["dl-standard"];
  const deps = depsOf(p.pieces);
  const year = cfg.releaseDate.slice(0, 4);
  const L: string[] = [];
  L.push(`${l.name.toUpperCase()}`);
  L.push(`${p.title} v${cfg.version}`);
  L.push(`Copyright (c) ${year} ${cfg.siteName}. All rights reserved except as set out below.`, "");
  L.push("This licence applies when you buy this product from DesignLike directly, including through DesignLike's own store pages on services such as Payhip, Gumroad or Lemon Squeezy.");
  L.push("If you bought it on a marketplace that issues its own licence (for example Envato Market / CodeCanyon, Creative Market or UI8), that marketplace's licence governs your purchase instead.", "");
  L.push("WHAT YOU MAY DO");
  for (const pt of l.points.slice(0, 3)) L.push(`- ${pt}`);
  L.push("");
  L.push("WHAT YOU MAY NOT DO");
  for (const pt of l.points.slice(3)) L.push(`- ${pt}`);
  L.push("- Don't share the files publicly (for example in a public repository) in a form that lets others reuse them as a resource.", "");
  L.push("THIRD-PARTY SOFTWARE");
  L.push("This product contains only DesignLike's own code. Some pieces depend on open-source packages that you install separately; those keep their own licences:");
  if (deps.length) for (const d of deps) L.push(`- ${d.name}: ${DEP_LICENCES[d.name] ?? "see the package's own licence file"}`);
  else L.push("- None for this product beyond React (MIT licence).");
  L.push("Fonts named in the code (system fonts or web fonts you load) are not included and keep their own licences.", "");
  L.push("NO WARRANTY");
  L.push('The files are provided "as is", without warranty of any kind. Test them in your own project before you ship.', "");
  L.push(`Questions about this licence: ${cfg.supportLine.replace(/^Questions\? /, "")}`);
  return L.join("\n") + "\n";
}

/* ------------------------------------------------------------------ listings */

type Platform = "payhip" | "gumroad" | "lemonsqueezy" | "creativemarket" | "ui8" | "codecanyon";

const PLATFORM: Record<Platform, { name: string; titleMax: number; tagMax: number; dash: string; note: string }> = {
  payhip: { name: "Payhip", titleMax: 80, tagMax: 10, dash: "—", note: "You set the price. Payhip's fee depends on your plan, and it handles EU/UK VAT on digital goods; check current fees and tax settings." },
  gumroad: { name: "Gumroad", titleMax: 80, tagMax: 10, dash: "—", note: "You set the price. Gumroad takes a fee per sale; check the current fee on Gumroad." },
  lemonsqueezy: { name: "Lemon Squeezy", titleMax: 80, tagMax: 10, dash: "—", note: "You set the price. Lemon Squeezy acts as merchant of record and handles sales tax; check current fees." },
  creativemarket: { name: "Creative Market", titleMax: 60, tagMax: 13, dash: "—", note: "Creative Market uses its own licences (e.g. Personal / Commercial / Extended Commercial). Check current shop requirements and pricing tiers." },
  ui8: { name: "UI8", titleMax: 60, tagMax: 12, dash: "—", note: "UI8 reviews every product and applies its own licences. Pricing may be discussed during review; check current requirements." },
  codecanyon: { name: "Envato CodeCanyon", titleMax: 100, tagMax: 15, dash: "-", note: "Envato reviewers set or approve the final price, and Envato's Regular/Extended licences apply. The price here is only a suggestion. Check current requirements." },
};

function listingTitle(p: Product, pl: Platform): string {
  const P = PLATFORM[pl];
  const noun = p.kind === "bundle" ? `${p.pieces.length} Animated Components` : GROUP_NOUN[p.pieces[0].entry.group];
  const candidates =
    pl === "codecanyon"
      ? [`${p.title} ${P.dash} ${noun} for React and HTML/JS`, `${p.title} ${P.dash} ${noun}`]
      : [`${p.title} ${P.dash} ${noun} for React + HTML`, `${p.title} ${P.dash} ${noun}`, p.title];
  return candidates.find((c) => c.length <= Math.min(P.titleMax, 70)) ?? p.title.slice(0, P.titleMax);
}

function techLine(p: Product): string {
  const deps = depsOf(p.pieces);
  return `React 18/19 + TypeScript (.tsx) and plain HTML/CSS/JavaScript. ${deps.length ? `Dependencies: ${deps.map((d) => `${d.name} ${d.version}`).join(", ")}.` : "No dependencies beyond React; the HTML files need nothing."}`;
}

function listing(p: Product, pl: Platform): string {
  const P = PLATFORM[pl];
  const deps = depsOf(p.pieces);
  const free = p.pieces.filter((x) => x.entry.tier === "free").length;
  const L: string[] = [];
  L.push(`# ${P.name} listing: ${p.title}`, "");
  L.push(`> Draft copy for the owner to paste into ${P.name}. ${P.note}`, "");
  L.push("## Title", "", listingTitle(p, pl), "");
  L.push("## Short summary", "", p.tagline.length <= 160 ? p.tagline : `${p.tagline.slice(0, 157)}…`, "");
  L.push("## Suggested price", "");
  if (p.kind === "bundle") {
    L.push(
      `${fmt(p.priceUsd)} USD (catalogue value of the premium pieces: ${fmt(p.catalogueSumUsd)}; bundle priced at about ${Math.round(cfg.bundleFactor * 100)}% of that${p.priceUsd <= cfg.minBundlePriceUsd ? `, with a ${fmt(cfg.minBundlePriceUsd)} floor` : ""}).`,
      "",
    );
  } else L.push(`${fmt(p.priceUsd)} USD (same as the DesignLike catalogue price).`, "");

  L.push("## Description", "");
  if (p.kind === "single") {
    const e = p.pieces[0].entry;
    L.push(e.description, "");
    L.push("### Features", "");
    L.push(`- ${e.summary}`);
    if (e.controls.length) L.push(`- ${e.controls.length} settings you can change: ${e.controls.map((c) => c.label.toLowerCase()).join(", ")}.`);
    L.push("- Two versions of the same piece: a React + TypeScript component and a standalone HTML/CSS/JS file.");
    if (p.pieces[0].reducedMotion) L.push("- Respects the reduced-motion setting.");
    L.push("- One self-contained file per version, readable and commented, so it is easy to adapt.");
  } else {
    L.push(`${p.pieces.length} original pieces from the ${cfg.siteName} library, each built around one idea and shipped as both a React component and a plain HTML/CSS/JS file.`, "");
    L.push("### What's in the bundle", "");
    for (const pc of p.pieces) L.push(`- **${pc.entry.name}**: ${pc.entry.summary}`);
    L.push("");
    if (free)
      L.push(`Honest note: ${free} of these ${p.pieces.length} pieces ${free === 1 ? "is" : "are"} also published free on ${cfg.siteName}. The bundle collects them with the premium pieces in one download, with documentation.`, "");
  }
  L.push("### What's included", "");
  for (const f of fileList(p)) L.push(`- ${f}`);
  L.push("");
  L.push("### Tech", "", techLine(p), "");
  if (deps.length) for (const d of deps) L.push(`- ${d.name} ${d.version}: ${d.why}`);
  if (deps.length) L.push("");
  L.push(
    p.kind === "single"
      ? `Browser support: ${p.pieces[0].entry.browserNotes}`
      : "Browser support: current Chrome, Edge, Firefox and Safari. Per-piece notes (WebGL needs, fallbacks) are in the README.",
    "",
  );
  if (hasSampleCopy(p.pieces)) L.push("Text and numbers shown in the designs are sample content for fictional brands.", "");
  L.push("### Licence", "");
  if (pl === "payhip" || pl === "gumroad" || pl === "lemonsqueezy")
    L.push(`${licenses["dl-standard"].name}: ${licenses["dl-standard"].short} Full text in LICENSE.txt. Third-party packages keep their own licences${deps.some((d) => d.name === "three") ? " (three.js is MIT)" : ""}.`, "");
  else L.push(`Sold under ${P.name}'s own licence terms. Third-party packages keep their own licences${deps.some((d) => d.name === "three") ? " (three.js is MIT)" : ""}.`, "");
  L.push("### Support", "", `${cfg.supportLine} Include the product name and version.`, "");
  L.push("## Tags", "", dedupeTags(p.tags, P.tagMax).join(", "), "");
  L.push(`(${Math.min(p.tags.length, P.tagMax)} tags; check the current tag limit on ${P.name}.)`, "");
  if (pl === "codecanyon") {
    L.push("## Category (suggestion)", "", "JavaScript > Miscellaneous, or JavaScript > Sliders/Navigation depending on the piece. Check the current category list.", "");
    L.push("## Compatible with", "", "React 18+, Next.js (App Router), plain HTML. Browsers: latest Chrome, Edge, Firefox, Safari.", "");
  }
  L.push("## Files to upload", "");
  L.push(`- Main file: \`${p.slug}-v${cfg.version}.zip\``);
  L.push("- Cover: `previews/cover.png` (1600×1200)");
  L.push("- Gallery: `previews/gallery-1.png`, `previews/gallery-2.png`, `previews/gallery-3.png`");
  L.push("- Video: `previews/demo.mp4` (or `demo.webm`), animated `previews/demo.gif`");
  if (pl === "codecanyon") L.push("- CodeCanyon also needs a 590×300 inline preview and an 80×80 thumbnail: `previews/codecanyon-preview-590x300.png`, `previews/codecanyon-thumb-80.png`");
  if (pl === "creativemarket" || pl === "ui8") L.push("- Check the platform's required preview size; resize `previews/cover.png` if needed.");
  L.push("");
  return L.join("\n");
}

/* ------------------------------------------------------------------ writing */

function writeProduct(p: Product): { dir: string; zipBytes: number } {
  const dir = path.join(OUT, p.slug);
  mkdirSync(dir, { recursive: true });
  for (const sub of ["react", "html", "css", "listing"]) rmSync(path.join(dir, sub), { recursive: true, force: true });
  for (const f of readdirSync(dir)) if (f.endsWith(".zip")) rmSync(path.join(dir, f));

  const zipItems: { name: string; data: Buffer }[] = [];
  const put = (rel: string, content: string) => {
    const abs = path.join(dir, rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, content);
    zipItems.push({ name: `${p.slug}/${rel}`, data: Buffer.from(content, "utf8") });
  };
  for (const pc of p.pieces) {
    put(`react/${reactFileName(pc, p.pieces)}`, pc.code.react.endsWith("\n") ? pc.code.react : pc.code.react + "\n");
    put(`html/${pc.entry.key}.html`, pc.htmlDoc);
    if (pc.code.css) put(`css/${pc.entry.key}.css`, pc.code.css);
  }
  put("README.md", readme(p));
  put("LICENSE.txt", licenceText(p));

  const zipFile = path.join(dir, `${p.slug}-v${cfg.version}.zip`);
  writeZip(zipFile, zipItems);

  mkdirSync(path.join(dir, "listing"), { recursive: true });
  for (const pl of Object.keys(PLATFORM) as Platform[]) writeFileSync(path.join(dir, "listing", `${pl}.md`), listing(p, pl));
  mkdirSync(path.join(dir, "previews"), { recursive: true });
  return { dir, zipBytes: statSync(zipFile).size };
}

function kb(n: number): string {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

function indexMd(rows: { p: Product; zipBytes: number }[], blocked: { p: Product; keys: string[] }[], tc: Map<string, string[]>): string {
  const L: string[] = [];
  L.push(`# DesignLike marketplace products v${cfg.version}`, "");
  L.push(`Generated by \`npm run products:build\` on ${cfg.releaseDate}. Previews: \`npm run products:previews\`.`, "");
  L.push("Prices are suggestions in USD: singles use the DesignLike catalogue price; bundles use about " + Math.round(cfg.bundleFactor * 100) + "% of their premium pieces' catalogue total. Free pieces count as $0.", "");
  const bundlesRows = rows.filter((r) => r.p.kind === "bundle");
  const singles = rows.filter((r) => r.p.kind === "single");
  L.push(`## Bundles (${bundlesRows.length})`, "", "| Bundle | Pieces | Premium value | Price | Folder | Zip |", "| --- | --- | --- | --- | --- | --- |");
  for (const { p, zipBytes } of bundlesRows)
    L.push(`| ${p.title} | ${p.pieces.length} | ${fmt(p.catalogueSumUsd)} | **${fmt(p.priceUsd)}** | \`products/${p.slug}/\` | ${kb(zipBytes)} |`);
  L.push("", `## Single pieces (${singles.length})`, "", "| Piece | Type | Price | Folder | Zip |", "| --- | --- | --- | --- | --- |");
  for (const { p, zipBytes } of singles)
    L.push(`| ${p.title} | ${GROUP_NOUN[p.pieces[0].entry.group]} | **${fmt(p.priceUsd)}** | \`products/${p.slug}/\` | ${kb(zipBytes)} |`);
  L.push("", "## Bundle contents", "");
  for (const { p } of bundlesRows) L.push(`- **${p.title}**: ${p.pieces.map((x) => x.entry.key).join(", ")}`);
  if (blocked.length) {
    L.push("", `## Blocked (${blocked.length})`, "", "Not built: their generated React code fails a strict TypeScript check. Fix the source in src/library and rebuild.", "");
    for (const b of blocked) L.push(`- **blocked** ${b.p.title} (\`${b.p.slug}\`): ${b.keys.map((k) => `${k}: ${(tc.get(k) ?? [])[0] ?? ""}`).join("; ")}`);
  }
  if (skipped.length) {
    L.push("", "## Skipped", "");
    for (const s of skipped) L.push(`- ${s.what}: ${s.reason}`);
  }
  L.push("", "See UPLOAD_CHECKLIST.md before uploading anything.", "");
  return L.join("\n");
}

const CHECKLIST = `# Upload checklist

Everything in /products was generated locally. Nothing has been uploaded, and no accounts were created. The steps below are for the owner to do personally. Platform rules change: anything marked *check* should be confirmed on the platform before you rely on it.

## Before any platform

- [ ] Run \`npm run products:build\` then \`npm run products:previews\` (Playwright; ffmpeg on PATH for MP4/GIF).
- [ ] Open a few \`html/*.html\` files and the covers in \`previews/\` and check they look right.
- [ ] Unzip one archive and check the files open and the README reads well.
- [ ] Decide exclusivity. Envato pays more to *exclusive* authors, but exclusive items may not be sold elsewhere (including your own site). Selling the same item on several stores means choosing non-exclusive on Envato. *Check current Envato author terms.*
- [ ] Decide which licence each store uses. LICENSE.txt is DesignLike's own licence, for direct sales (Gumroad, Lemon Squeezy). Envato, Creative Market and UI8 apply their own licences. *Check each platform's licence terms and make sure they match what the site promises.*
- [ ] Tax and business details: you will need legal name, address, tax ID or tax forms (e.g. US W-8BEN for non-US sellers on US platforms), and a payout method (bank, PayPal, Payoneer, depending on the platform). *Check each platform's payout options for your country.*
- [ ] Support: README, LICENSE and listings say "${cfg.supportLine}" Make sure you can read and answer store messages on each platform.

## Payhip

- [ ] Create a Payhip account and connect a payout method (PayPal and/or Stripe). Add tax details. *Check current fees per plan.*
- [ ] Add product > Digital download. Paste title, description, price and tags from \`listing/payhip.md\`.
- [ ] Upload \`<slug>-v1.0.0.zip\` as the product file.
- [ ] Images: \`previews/cover.png\` first, then the gallery PNGs. Payhip product images are shown cropped; *check the current recommended size*.
- [ ] Optional: link or embed \`previews/demo.mp4\` (e.g. hosted on YouTube/Vimeo) in the description. *Check whether direct video upload is supported.*
- [ ] Turn on EU VAT handling in settings if you sell to the EU/UK.

## Gumroad

- [ ] Create an account and complete payout settings (bank or PayPal) and tax info.
- [ ] New product > Digital product. Paste title, description and price from \`listing/gumroad.md\`.
- [ ] Upload \`<slug>-v1.0.0.zip\` as the content file.
- [ ] Cover: \`previews/cover.png\`; add gallery PNGs and \`demo.mp4\` or \`demo.gif\` as extra media. *Check current recommended cover size.*
- [ ] Gumroad fees and sales-tax/VAT handling: *check current terms*.

## Lemon Squeezy

- [ ] Create a store, complete identity verification and payout setup (Lemon Squeezy is merchant of record and handles sales tax; *check current fees and supported countries*).
- [ ] New product > single payment. Paste copy from \`listing/lemonsqueezy.md\`; upload the zip as the file.
- [ ] Media: cover and gallery PNGs. *Check whether video is supported in the product page.*
- [ ] Optional: enable licence keys only if you want them; the files themselves have no key check.

## Creative Market

- [ ] Apply to open a shop (Creative Market reviews shop applications and may ask for a portfolio). *Check current application process.*
- [ ] After approval: complete payout and tax forms.
- [ ] Upload the zip; use \`listing/creativemarket.md\` for title, description and tags.
- [ ] Preview images: Creative Market has its own preview ratio and minimum size (*check current requirements*). Our covers are 1600×1200 (4:3); crop or resize if needed.
- [ ] Set prices per Creative Market licence tier (Personal / Commercial / Extended Commercial, *check current names*). Our price is a starting point for the base tier.

## UI8

- [ ] Apply as an author (UI8 is curated; they review samples of your work). *Check current application process.*
- [ ] Prepare previews in UI8's required format and sizes (*check current requirements*; UI8 previews are usually large, presentation-style images). Start from \`previews/cover.png\` and the gallery.
- [ ] Use \`listing/ui8.md\` for copy. UI8 has its own licence terms and may suggest pricing during review.
- [ ] UI8 focuses on design files (Figma etc.) as well as code. Code-only products may need a Figma or presentation file to be accepted. *Check.*

## Envato CodeCanyon

- [ ] Create an Envato account, apply as an author, and complete tax and payout setup (Envato collects US tax forms). *Check current author requirements.*
- [ ] Choose exclusive or non-exclusive (see above).
- [ ] Item requirements (*check current requirements*, these are commonly asked for):
  - Main file: the zip (\`<slug>-v1.0.0.zip\`), with documentation. The README.md is a start; Envato reviewers often expect an HTML documentation file. Consider converting README.md to \`documentation/index.html\` inside the zip.
  - Inline preview image **590×300** (\`previews/codecanyon-preview-590x300.png\`).
  - Thumbnail **80×80** (\`previews/codecanyon-thumb-80.png\`).
  - A live preview URL is strongly expected for JavaScript items. You would need to host the HTML demos somewhere (e.g. your own site).
  - Envato reviewers judge quality and market fit. Small single effects may be rejected as too simple; bundles have a better chance.
- [ ] Envato sets/approves the final price; our price is a suggestion only.
- [ ] Paste title, description, tags from \`listing/codecanyon.md\`.

## After publishing

- [ ] Keep version numbers in step: bump \`version\` in \`scripts/products.config.ts\`, rebuild, upload the new zip, add a changelog line.
- [ ] Do not add reviews, sales counts or "used by" claims you can't back up.
`;

/* ------------------------------------------------------------------ typecheck */

const TC_DIR = path.join(ROOT, ".products-typecheck");

/**
 * Strict-typechecks every piece's React file on its own. Files are written to a
 * temp folder inside the repo so `react` / `three` types resolve from
 * node_modules. Returns key -> first error lines for pieces that fail.
 */
function typecheckPieces(pieces: Piece[]): Map<string, string[]> {
  rmSync(TC_DIR, { recursive: true, force: true });
  mkdirSync(TC_DIR, { recursive: true });
  const fileToKey = new Map<string, string>();
  for (const pc of pieces) {
    const rel = `${pc.entry.key}/${pc.componentName}.tsx`;
    mkdirSync(path.join(TC_DIR, pc.entry.key), { recursive: true });
    writeFileSync(path.join(TC_DIR, rel), pc.code.react);
    fileToKey.set(rel, pc.entry.key);
  }
  writeFileSync(
    path.join(TC_DIR, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          jsx: "preserve",
          skipLibCheck: true,
          noEmit: true,
          target: "ES2022",
          module: "esnext",
          moduleResolution: "bundler",
          lib: ["es2022", "dom", "dom.iterable"],
          isolatedModules: true,
          types: [],
        },
        include: ["**/*.tsx"],
      },
      null,
      2,
    ),
  );
  const tscBin = path.join(ROOT, "node_modules", "typescript", "bin", "tsc");
  const r = spawnSync(process.execPath, [tscBin, "-p", path.join(TC_DIR, "tsconfig.json"), "--pretty", "false"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const failed = new Map<string, string[]>();
  for (const line of `${r.stdout}\n${r.stderr}`.split(/\r?\n/)) {
    const m = line.match(/^(.+?\.tsx)\(\d+,\d+\): error/);
    if (!m) continue;
    const rel = path.relative(TC_DIR, path.resolve(TC_DIR, m[1])).replace(/\\/g, "/");
    const key = fileToKey.get(rel);
    if (!key) continue;
    const list = failed.get(key) ?? [];
    if (list.length < 5) list.push(line.replace(/^.*?\.tsx/, rel));
    failed.set(key, list);
  }
  if (r.status !== 0 && !failed.size) failed.set("(tsc)", [(r.stdout || r.stderr || "tsc failed").slice(0, 400)]);
  rmSync(TC_DIR, { recursive: true, force: true });
  return failed;
}

/* ------------------------------------------------------------------ main */

async function main() {
  console.log("Loading library entries…");
  const loaded = await loadEntries();
  console.log(`  ${loaded.length} entries loaded`);
  const pieces: Piece[] = [];
  for (const { entry, set } of loaded) {
    const pc = buildPiece(entry, set);
    if (pc) pieces.push(pc);
  }
  console.log(`  ${pieces.length} pieces generated`);

  let products = buildProducts(pieces);
  if (only.length) products = products.filter((p) => only.includes(p.slug) || only.includes(p.slug.replace(/-bundle$/, "")));

  console.log("Strict-typechecking generated React files…");
  const failedTc = typecheckPieces([...new Map(products.flatMap((p) => p.pieces).map((pc) => [pc.entry.key, pc])).values()]);
  for (const [key, errs] of failedTc) console.log(`  FAIL ${key}\n    ${errs.join("\n    ")}`);
  if (!failedTc.size) console.log("  all React files pass");
  const blocked: { p: Product; keys: string[] }[] = [];
  products = products.filter((p) => {
    const bad = failedTc.has("(tsc)") ? ["(tsc)"] : p.pieces.map((pc) => pc.entry.key).filter((k) => failedTc.has(k));
    if (bad.length) blocked.push({ p, keys: bad });
    return !bad.length;
  });
  for (const b of blocked) rmSync(path.join(OUT, b.p.slug), { recursive: true, force: true });

  mkdirSync(OUT, { recursive: true });
  if (!only.length) {
    const keep = new Set([...products.map((p) => p.slug), "_capture"]);
    for (const f of readdirSync(OUT)) {
      const abs = path.join(OUT, f);
      if (statSync(abs).isDirectory() && !keep.has(f)) {
        rmSync(abs, { recursive: true, force: true });
        console.log(`  removed stale ${f}/`);
      }
    }
  }

  const rows: { p: Product; zipBytes: number }[] = [];
  for (const p of products) {
    const { zipBytes } = writeProduct(p);
    rows.push({ p, zipBytes });
    console.log(`  ${p.kind.padEnd(6)} ${p.slug.padEnd(32)} ${String(p.pieces.length).padStart(3)} pcs  ${fmt(p.priceUsd)}`);
  }

  const manifest: ManifestProduct[] = products.map((p) => ({
    slug: p.slug,
    kind: p.kind,
    title: p.title,
    priceUsd: p.priceUsd,
    dir: p.slug,
    members: p.pieces.map((pc) => ({ key: pc.entry.key, name: pc.entry.name, html: `html/${pc.entry.key}.html`, group: pc.entry.group, tone: pc.entry.tone })),
  }));
  if (only.length && existsSync(path.join(OUT, "manifest.json"))) {
    const prev = JSON.parse(readFileSync(path.join(OUT, "manifest.json"), "utf8")) as ManifestProduct[];
    const merged = new Map(prev.map((m) => [m.slug, m]));
    for (const m of manifest) merged.set(m.slug, m);
    writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify([...merged.values()], null, 2));
  } else {
    writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
    writeFileSync(path.join(OUT, "INDEX.md"), indexMd(rows, blocked, failedTc));
    writeFileSync(path.join(OUT, "UPLOAD_CHECKLIST.md"), CHECKLIST);
  }

  if (blocked.length) console.log(`\nBlocked (${blocked.length}): ${blocked.map((b) => b.p.slug).join(", ")}`);
  console.log(`\n${products.length} products written to ${path.relative(ROOT, OUT)}/`);
  if (skipped.length) {
    console.log(`\nSkipped (${skipped.length}):`);
    for (const s of skipped) console.log(`  - ${s.what}: ${s.reason}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
