/**
 * Shared generator for the signature dashboards (server-safe, no React).
 *
 * Every dashboard is one framework-free "mount" engine: `mountX(root, options)`
 * builds the whole app screen inside `root`, wires its interactions and returns
 * a cleanup function. The engine is written once, as JavaScript with TypeScript
 * hidden in comments, and emitted twice:
 *
 * - `x/*: number*\/` becomes `x: number` in .tsx and disappears in .js;
 * - `y/*as HTMLElement*\/` becomes `y as HTMLElement` in .tsx;
 * - a block between `/*ts:` and `:ts*\/` is kept verbatim in .tsx only.
 *
 * The preview of each dashboard carries a synced, typed copy of its engine
 * between `// <engine>` markers, so the playground runs exactly the code a buyer gets.
 */
import type { ControlDef, ControlValues, LibraryEntry, Price } from "@/types/catalog";
import { bool, color, lit, str } from "../../../entries/_shared";

const TS_BLOCK = /\/\*ts:\n?([\s\S]*?):ts\*\/\n?/g;
const AS = /\/\*as\s+([\s\S]*?)\s*\*\//g;
const ANNOTATION = /\/\*:\s*([\s\S]*?)\s*\*\//g;

export function ts(src: string): string {
  return src.replace(TS_BLOCK, "$1").replace(AS, " as $1").replace(ANNOTATION, ": $1");
}

export function js(src: string): string {
  return src.replace(TS_BLOCK, "").replace(AS, "").replace(ANNOTATION, "");
}

/**
 * Runtime helpers every dashboard engine shares: seeded random numbers, escaping,
 * number formatting, a visibility-aware animation ticker, tooltips that work under
 * CSS transforms, keyboard-scrubbable charts and a polite live region.
 */
export const KIT = `/*ts:
export interface DashOptions {
  /** Accent colour (#rgb or #rrggbb). */
  accent: string;
  density: "comfortable" | "compact";
  theme: "dark" | "light";
  /** Shown in the header. Everything else on screen is generated sample data. */
  company: string;
  /** Turn off to render a calm, still dashboard (prefers-reduced-motion does this too). */
  animate: boolean;
  /** Thumbnail mode: runs a slow self-demo of the hover states. */
  demo?: boolean;
}
type Frame = (time: number, dt: number) => void;
:ts*/
/* ---------------------------------------------------------------- sample data helpers */

/** Seeded PRNG (mulberry32): the same seed always gives the same sample data. */
function rng(seed/*: number*/)/*: () => number*/ {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a string hash, used to seed data from a name. */
function hash(s/*: string*/)/*: number*/ {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Smooth random walk of \`n\` values around \`base\`. */
function walk(rand/*: () => number*/, n/*: number*/, base/*: number*/, wobble/*: number*/, trend/*: number*/)/*: number[]*/ {
  const out/*: number[]*/ = [];
  let v = base;
  let vel = 0;
  for (let i = 0; i < n; i++) {
    vel = vel * 0.7 + (rand() - 0.5) * wobble;
    v = Math.max(base * 0.15, v + vel + trend);
    out.push(v);
  }
  return out;
}

/* ---------------------------------------------------------------- text */

function esc(s/*: string*/)/*: string*/ {
  return String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
}

/** 1234 -> "1,234", 12400 -> "12.4k", 3100000 -> "3.1M". */
function fmt(v/*: number*/, digits/*: number*/ = 1)/*: string*/ {
  const a = Math.abs(v);
  if (a >= 1e6) return (v / 1e6).toFixed(digits) + "M";
  if (a >= 1e4) return (v / 1e3).toFixed(digits) + "k";
  return Math.round(v).toLocaleString("en-US");
}

function pct(v/*: number*/, digits/*: number*/ = 1)/*: string*/ {
  return (v * 100).toFixed(digits) + "%";
}

function signed(v/*: number*/, digits/*: number*/ = 1)/*: string*/ {
  return (v >= 0 ? "+" : "\\u2212") + Math.abs(v * 100).toFixed(digits) + "%";
}

/** "#4dff9a", 0.3 -> "rgba(77,255,154,0.3)". */
function rgbaHex(hex/*: string*/, a/*: number*/)/*: string*/ {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return "rgba(" + ((v >> 16) & 255) + "," + ((v >> 8) & 255) + "," + (v & 255) + "," + a + ")";
}

/** A per-mount id prefix, so SVG gradient and pattern ids never clash between two dashboards on one page. */
function uid(prefix/*: string*/)/*: string*/ {
  return prefix + Math.random().toString(36).slice(2, 8);
}

/** "00:05:07" from seconds. */
function hms(sec/*: number*/)/*: string*/ {
  const s = Math.max(0, Math.floor(sec));
  const p = (n/*: number*/) => String(n).padStart(2, "0");
  return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
}

/* ---------------------------------------------------------------- dom */

function q(root/*: ParentNode*/, sel/*: string*/)/*: HTMLElement*/ {
  return root.querySelector(sel)/*as HTMLElement*/;
}

function qa(root/*: ParentNode*/, sel/*: string*/)/*: HTMLElement[]*/ {
  return Array.from(root.querySelectorAll(sel))/*as HTMLElement[]*/;
}

/** Adds the stylesheet once per page. */
function injectStyles(id/*: string*/, css/*: string*/) {
  if (document.getElementById(id)) return;
  const el = document.createElement("style");
  el.id = id;
  el.textContent = css;
  document.head.appendChild(el);
}

/** Layout size of an element in CSS pixels, ignoring any CSS transform on an ancestor. */
function size(el/*: HTMLElement*/)/*: [number, number]*/ {
  return [Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)];
}

/** Ratio between on-screen pixels and layout pixels (below 1 inside a scaled thumbnail). */
function scaleOf(el/*: HTMLElement*/)/*: number*/ {
  return el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1;
}

/* ---------------------------------------------------------------- animation */

/**
 * Calls frame(time, dt) on requestAnimationFrame while \`root\` is on screen and the
 * tab is visible. Draws a single still frame when \`run\` is false.
 */
function startTicker(root/*: HTMLElement*/, run/*: boolean*/, frame/*: Frame*/)/*: () => void*/ {
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  let stopped = false;
  const tick = (now/*: number*/) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (stopped || !run || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(root);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  frame(0, 0);
  play();
  return () => {
    stopped = true;
    pause();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/** Sizes a canvas backing store to its CSS box and returns its 2D context. */
function fitCanvas(canvas/*: HTMLCanvasElement*/, maxDpr/*: number*/)/*: CanvasRenderingContext2D | null*/ {
  const [w, h] = size(canvas);
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/* ---------------------------------------------------------------- tooltips & keyboard */

/**
 * Shows the shared tooltip \`tip\` (absolutely positioned in \`host\`) next to a point
 * given in layout pixels relative to \`anchor\`. Works inside scaled thumbnails.
 */
function showTip(host/*: HTMLElement*/, tip/*: HTMLElement*/, anchor/*: HTMLElement*/, x/*: number*/, y/*: number*/, html/*: string*/) {
  const s = scaleOf(host);
  const hr = host.getBoundingClientRect();
  const ar = anchor.getBoundingClientRect();
  const px = (ar.left - hr.left) / s + x;
  const py = (ar.top - hr.top) / s + y;
  tip.innerHTML = html;
  tip.hidden = false;
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  const left = Math.max(8, Math.min(host.clientWidth - tw - 8, px + 14));
  const top = py - th - 14 < 8 ? py + 18 : py - th - 14;
  tip.style.transform = "translate(" + Math.round(left) + "px," + Math.round(top) + "px)";
}

function hideTip(tip/*: HTMLElement*/) {
  tip.hidden = true;
}

/**
 * Makes a chart scrubbable: pointer position or arrow keys pick index 0..count()-1.
 * \`pick\` maps a 0..1 horizontal fraction of the element to an index.
 * \`at(i, fromKeyboard)\` shows the readout; \`off()\` hides it.
 */
function scrub(
  el/*: HTMLElement*/,
  count/*: () => number*/,
  pick/*: (fx: number, fy: number) => number*/,
  at/*: (i: number, fromKeyboard: boolean) => void*/,
  off/*: () => void*/,
) {
  let cur = -1;
  el.tabIndex = 0;
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const i = Math.max(0, Math.min(count() - 1, pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)));
    if (i !== cur) {
      cur = i;
      at(i, false);
    }
  });
  el.addEventListener("pointerleave", () => {
    if (document.activeElement !== el) {
      cur = -1;
      off();
    }
  });
  el.addEventListener("focus", () => {
    if (cur < 0 || cur > count() - 1) cur = count() - 1;
    at(cur, true);
  });
  el.addEventListener("blur", () => {
    cur = -1;
    off();
  });
  el.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : 0;
    if (step || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const n = count();
      cur = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : Math.max(0, Math.min(n - 1, cur + step));
      at(cur, true);
    } else if (e.key === "Escape") {
      off();
    }
  });
}

/** Polite screen-reader announcement through the dashboard's live region. */
function announce(root/*: HTMLElement*/, text/*: string*/) {
  const live = root.querySelector("[data-live]");
  if (live) live.textContent = text;
}

/** Smooth SVG path through points (monotone-ish Catmull-Rom). */
function smooth(pts/*: number[][]*/)/*: string*/ {
  if (!pts.length) return "";
  let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += "C" + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
  }
  return d;
}

/** Calls \`fn\` (at most once per frame) whenever \`el\` changes size. */
function onResize(el/*: HTMLElement*/, fn/*: () => void*/)/*: () => void*/ {
  let raf = 0;
  let first = true;
  const ro = new ResizeObserver(() => {
    if (first) {
      first = false;
      return;
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fn);
  });
  ro.observe(el);
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
`;

/* ------------------------------------------------------------------ controls */

export interface DashDefaults {
  accent: string;
  theme: "dark" | "light";
  company: string;
  /** Labels for the dark and light variants, e.g. ["Night console", "Day console"]. */
  themeLabels: [string, string];
}

export function dashControls(d: DashDefaults): ControlDef[] {
  return [
    { name: "accent", label: "Accent colour", type: "color", default: d.accent },
    {
      name: "theme",
      label: "Theme",
      type: "select",
      options: [
        { value: "dark", label: d.themeLabels[0] },
        { value: "light", label: d.themeLabels[1] },
      ],
      default: d.theme,
    },
    {
      name: "density",
      label: "Density",
      type: "select",
      options: [
        { value: "comfortable", label: "Comfortable" },
        { value: "compact", label: "Compact" },
      ],
      default: "comfortable",
    },
    { name: "company", label: "Sample company name", type: "text", default: d.company, maxLength: 32 },
    { name: "animate", label: "Animation", type: "toggle", default: true },
  ];
}

export interface DashValues {
  accent: string;
  theme: "dark" | "light";
  density: "comfortable" | "compact";
  company: string;
  animate: boolean;
}

export function readDash(values: ControlValues, d: DashDefaults): DashValues {
  return {
    accent: color(values, "accent", d.accent),
    theme: str(values, "theme", d.theme) === "light" ? "light" : "dark",
    density: str(values, "density", "comfortable") === "compact" ? "compact" : "comfortable",
    company: str(values, "company", d.company).slice(0, 32),
    animate: bool(values, "animate", true),
  };
}

/* ------------------------------------------------------------------ output */

export interface DashSpec {
  key: string;
  name: string;
  /** PascalCase component name, e.g. "MissionControl". The engine must define `mount<Component>`. */
  component: string;
  /** Engine body (dashboard specific). Must reference its styles as `STYLES`. */
  engine: string;
  styles: string;
  defaults: DashDefaults;
  /** Page background for the standalone HTML. */
  pageBg: string;
  /** One-line hint shown at the bottom-left of the playground stage. */
  hint: string;
  /** Thumbnail art direction: the studio backdrop and the region of the 1280x800 screen the card frames. */
  card: { backdrop: string; focus: { x: number; y: number; w: number; h: number } };
}

/**
 * Full engine source, still annotated: the kit's type block, only the kit helpers
 * the dashboard actually uses (and their dependencies), then the dashboard engine.
 */
export function engineSource(spec: Pick<DashSpec, "engine">): string {
  const body = spec.engine.trim();
  const headEnd = KIT.indexOf(":ts*/") + 5;
  const head = KIT.slice(0, headEnd).trim();
  const chunks = KIT.slice(headEnd)
    .split(/\n\s*\n/)
    .map((c) => c.trim())
    .filter((c) => /^(\/\*\*[\s\S]*?\*\/\n)?function \w+/.test(c))
    .map((c) => ({ code: c, name: (/function (\w+)/.exec(c) as RegExpExecArray)[1] }));
  const used = new Set<string>();
  let text = body;
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of chunks) {
      if (!used.has(c.name) && new RegExp("\\b" + c.name + "\\(").test(text)) {
        used.add(c.name);
        text += "\n" + c.code;
        grew = true;
      }
    }
  }
  const helpers = chunks.filter((c) => used.has(c.name)).map((c) => c.code);
  return [head, "/* ---------------------------------------------------------------- shared helpers */", ...helpers, "/* ---------------------------------------------------------------- dashboard */", body].join("\n\n") + "\n";
}

function stylesConst(styles: string): string {
  if (/[`\\]|\$\{/.test(styles)) throw new Error("Dashboard styles must not contain backticks, backslashes or ${");
  return "const STYLES = `" + styles.trim() + "\n`;";
}

export function dashReact(spec: DashSpec, v: DashValues): string {
  const C = spec.component;
  return `"use client";

/**
 * ${spec.name}: a complete dashboard screen in one file.
 * All numbers are SAMPLE data from a seeded generator (see "sample data" below).
 * Swap the generator for your own API and keep the rendering as it is.
 */
import { useEffect, useRef } from "react";

${stylesConst(spec.styles)}

${ts(engineSource(spec))}
export interface ${C}Props {
  accent?: string;
  density?: "comfortable" | "compact";
  theme?: "dark" | "light";
  /** Name shown in the header. */
  company?: string;
  animate?: boolean;
  className?: string;
}

export function ${C}({
  accent = "${v.accent}",
  density = "${v.density}",
  theme = "${v.theme}",
  company = ${lit(v.company)},
  animate = ${v.animate},
  className,
}: ${C}Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return mount${C}(el, { accent, density, theme, company, animate });
  }, [accent, density, theme, company, animate]);

  return <div ref={ref} className={className} style={{ position: "relative", width: "100%", height: "100%", minHeight: 720 }} />;
}
`;
}

export function dashHtml(spec: DashSpec, v: DashValues): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${spec.name} (sample data)</title>
<style>
  html, body { margin: 0; height: 100%; background: ${spec.pageBg}; }
  #app { position: relative; height: 100%; min-height: 720px; }
</style>
</head>
<body>
<div id="app"></div>
<script>
${stylesConst(spec.styles)}

${js(engineSource(spec))}
mount${spec.component}(document.getElementById("app"), {
  accent: "${v.accent}",
  density: "${v.density}",
  theme: "${v.theme}",
  company: ${lit(v.company)},
  animate: ${v.animate},
});
</script>
</body>
</html>
`;
}

export interface DashMeta {
  summary: string;
  description: string;
  tags: string[];
  tier: "free" | "premium";
  price?: Price;
  featured?: boolean;
  accessibility: string;
  tone: "dark" | "light" | "both";
}

export function dashEntry(spec: DashSpec, meta: DashMeta): LibraryEntry {
  const controls = dashControls(spec.defaults);
  return {
    key: spec.key,
    name: spec.name,
    group: "dashboard",
    summary: meta.summary,
    description: meta.description,
    controls,
    generate(values) {
      const v = readDash(values, spec.defaults);
      return { react: dashReact(spec, v), html: dashHtml(spec, v) };
    },
    dependencies: [],
    install: [
      `Copy ${spec.key}.tsx into your components folder (React 18+, no chart library needed).`,
      `Render <${spec.component} /> inside a box with a height, e.g. a full-height app route.`,
      "Replace the seeded sample-data generator with your own data source.",
    ],
    usage: `<div style={{ height: "100vh" }}>\n  <${spec.component} company="Your company" theme="${spec.defaults.theme}" density="comfortable" />\n</div>`,
    accessibility: meta.accessibility,
    browserNotes:
      "Uses SVG, Canvas 2D, CSS container queries and color-mix() (Chrome 111+, Safari 16.4+, Firefox 113+). Animation pauses when the dashboard is off screen or the tab is hidden.",
    tags: meta.tags,
    tier: meta.tier,
    price: meta.price,
    tone: meta.tone,
    featured: meta.featured,
  };
}
