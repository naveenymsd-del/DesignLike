import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, n, num } from "./_shared";

const NAMES = ["Saffron", "Terracotta", "Olive", "Harbour", "Oat", "Rosehip", "Slate", "Linen", "Kelp", "Clay", "Damson", "Lichen"];
const KINDS = ["Matt emulsion", "Eggshell", "Limewash", "Chalk", "Satin", "Floor paint"];

const controls: ControlDef[] = [
  { name: "columns", label: "Columns", type: "range", min: 2, max: 4, step: 1, default: 3 },
  { name: "tiles", label: "Tiles", type: "range", min: 4, max: 12, step: 1, default: 6 },
  { name: "gap", label: "Gap", type: "range", min: 4, max: 24, step: 1, default: 10, unit: "px" },
  { name: "ratio", label: "Expand ratio", type: "range", min: 1.5, max: 4, step: 0.1, default: 2.6 },
  { name: "accent", label: "First paint", type: "color", default: "#e0a43a" },
  { name: "duration", label: "Duration", type: "range", min: 200, max: 1000, step: 50, default: 760, unit: "ms" },
];

/**
 * Tile art: a paint chip from a curated range with a raking sheen and one of four
 * texture overlays. Written once as plain JS and reused (with types added) in the React output.
 */
const ART_JS = `const TEXTURES = [
  "radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,.16), transparent 60%)",
  "repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 7px)",
  "radial-gradient(90% 70% at 100% 100%, rgba(0,0,0,.14), transparent 70%)",
  "repeating-linear-gradient(0deg, rgba(0,0,0,.03) 0 1px, transparent 1px 5px)",
];
// A curated paint range; the first card takes your colour.
const PAINTS = ["#e0a43a", "#c7683f", "#7f8f5a", "#2f5d73", "#d9c08a", "#a9493f", "#8e9aa0", "#e8dcc4", "#3e5040", "#c98b7a", "#5d4a5e", "#b8c3a2"];
function art(i, accent) {
  const paint = i === 0 ? accent : PAINTS[i % PAINTS.length];
  return TEXTURES[i % 4] + ", linear-gradient(105deg, rgba(255,255,255,.2), transparent 38%, rgba(0,0,0,.14)), " + paint;
}
function template(n, active, ratio) {
  return Array.from({ length: n }, (_, k) => (k === active ? ratio + "fr" : "1fr")).join(" ");
}`;

/** TypeScript twin of ART_JS for the preview. Keep the two in step. */
const TEXTURES = [
  "radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,.16), transparent 60%)",
  "repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 7px)",
  "radial-gradient(90% 70% at 100% 100%, rgba(0,0,0,.14), transparent 70%)",
  "repeating-linear-gradient(0deg, rgba(0,0,0,.03) 0 1px, transparent 1px 5px)",
];
const PAINTS = ["#e0a43a", "#c7683f", "#7f8f5a", "#2f5d73", "#d9c08a", "#a9493f", "#8e9aa0", "#e8dcc4", "#3e5040", "#c98b7a", "#5d4a5e", "#b8c3a2"];
export function xgArt(i: number, accent: string): string {
  const paint = i === 0 ? accent : PAINTS[i % PAINTS.length];
  return TEXTURES[i % 4] + `, linear-gradient(105deg, rgba(255,255,255,.2), transparent 38%, rgba(0,0,0,.14)), ${paint}`;
}
export function xgTemplate(count: number, active: number, ratio: number): string {
  return Array.from({ length: count }, (_, k) => (k === active ? `${ratio}fr` : "1fr")).join(" ");
}
export const XG_NAMES = NAMES;
export const XG_KINDS = KINDS;

/** Static tile styles shared by the preview and both outputs. */
export const XG_CSS = `.xg { box-sizing: border-box; padding: clamp(12px, 3.2%, 26px); background: radial-gradient(130% 100% at 50% 45%, transparent 50%, rgba(0,0,0,.38)), radial-gradient(70% 60% at 16% 6%, #2f5546, transparent 62%), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .05 0 0 0 0 .1 0 0 0 0 .08 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"), linear-gradient(170deg, #22433a, #142a24); }
.xg-tile { position: relative; container-type: size; min-width: 0; min-height: 0; overflow: hidden; padding: 0; text-align: left; cursor: pointer; color: #1f2330; font: inherit; border-radius: 6px; border: 0; box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 1px 1px rgba(0,0,0,.35), 0 10px 16px -8px rgba(0,0,0,.5), 0 26px 40px -26px rgba(0,0,0,.6); transition: box-shadow var(--xg-t, 450ms), filter var(--xg-t, 450ms), translate .7s linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1); }
.xg-tile:hover { translate: 0 -3px; }
.xg-tile::after { content: ""; position: absolute; inset: 0; background: linear-gradient(140deg, rgba(255,255,255,.18), transparent 30%); pointer-events: none; }
.xg.has-active .xg-tile:not([aria-expanded="true"]) { filter: saturate(.75) brightness(.8); }
.xg-tile[aria-expanded="true"] { box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 0 0 2px #f6f1e6, 0 30px 60px -24px rgba(0,0,0,.8); }
.xg-tile:focus-visible { outline: 2px solid #f6f1e6; outline-offset: 3px; }
.xg-num { position: absolute; z-index: 1; right: clamp(6px, 6cqmin, 14px); top: clamp(6px, 6cqmin, 12px); font-size: 11px; font-weight: 700; letter-spacing: .02em; color: rgba(255,255,255,.88); text-shadow: 0 1px 2px rgba(0,0,0,.25); }
.xg-text { position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; display: block; padding: clamp(6px, 6cqmin, 14px) clamp(8px, 7cqmin, 16px); background: #f6f1e6; box-shadow: 0 -1px 0 rgba(0,0,0,.08); }
.xg-kind { display: block; font-size: clamp(9px, 7cqmin, 12px); color: #6b6559; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.xg-title { display: block; font-weight: 700; letter-spacing: -0.03em; line-height: 1.05; font-size: clamp(13px, 13cqmin, 32px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.xg-cap { display: block; overflow: hidden; font-size: clamp(10px, 6cqmin, 13px); line-height: 1.45; color: #4f4a42; max-width: 40ch; max-height: 0; opacity: 0; transition: opacity var(--xg-t, 450ms) cubic-bezier(.2,.8,.2,1), max-height var(--xg-t, 450ms) cubic-bezier(.2,.8,.2,1); }
.xg-tile[aria-expanded="true"] .xg-cap { max-height: 60px; opacity: 1; margin-top: 4px; transition-delay: calc(var(--xg-t, 450ms) * .4), 0ms; }
.xg-num { transition: opacity var(--xg-t, 450ms); }
@container (max-height: 90px) { .xg-kind { display: none; } }
@media (prefers-reduced-motion: reduce) { .xg, .xg-tile, .xg-cap { transition: none !important; } }`;

export const entry: LibraryEntry = {
  key: "expandable-grid",
  name: "Expandable grid",
  group: "interactive",
  summary: "A paint maker's colour cards laid on green baize: pick a card and it grows its row and column on a spring while its neighbours give way.",
  description:
    "Expandable grid animates the grid itself rather than the tiles. Activating a tile raises its column and row to a larger share of the space, and CSS interpolates grid-template-columns and grid-template-rows, so neighbours shrink smoothly instead of jumping to a new position, then dim slightly so the chosen piece owns the moment.\n\nThe concept is a paint maker's sample cards laid out on a green baize table: each card is a flat chip from a curated paint range (the first one is your colour), lit by a raking sheen from the left, with a cream label strip for the name and finish. The grid tracks move on a spring with a little overshoot. Type sits on the label and scales with the card through container queries, so nothing stretches mid-animation and the layout stays a real CSS grid at every frame.\n\nEach tile is a <button> with aria-expanded. Click, Enter or Space toggles a tile, and Escape collapses whichever one is open.",
  controls,
  generate(values) {
    const columns = Math.max(2, Math.min(4, Math.round(num(values, "columns", 3))));
    const tiles = Math.max(2, Math.min(NAMES.length, Math.round(num(values, "tiles", 6))));
    const gap = num(values, "gap", 10);
    const ratio = num(values, "ratio", 2.6);
    const accent = color(values, "accent", "#e0a43a");
    const duration = num(values, "duration", 760);
    const names = NAMES.slice(0, tiles);
    const itemsLiteral = names
      .map((title, i) => `  { title: "${title}", kind: "${KINDS[i % KINDS.length]}", caption: "Card ${i + 1} of ${tiles}: two coats over a primed wall. Press again or Escape to close." },`)
      .join("\n");
    const tsArt = ART_JS.replace("function art(i, accent)", "function art(i: number, accent: string): string")
      .replace("function template(n, active, ratio)", "function template(n: number, active: number, ratio: number): string");

    const react = `"use client";

import { useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";

const RM = "(prefers-reduced-motion: reduce)";
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(RM);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

${tsArt}

const CSS = ${JSON.stringify(XG_CSS)};

export interface ExpandableGridItem {
  title: string;
  kind?: string;
  caption?: string;
}

const DEFAULT_ITEMS: ExpandableGridItem[] = [
${itemsLiteral}
];

export interface ExpandableGridProps {
  items?: ExpandableGridItem[];
  columns?: number;
  gap?: number;
  /** How many times larger the active row and column become. */
  ratio?: number;
  /** Starting hue; each tile walks 31 degrees further round the wheel. */
  accent?: string;
  /** Transition length in ms. */
  duration?: number;
  className?: string;
}

export function ExpandableGrid({
  items = DEFAULT_ITEMS,
  columns = ${columns},
  gap = ${gap},
  ratio = ${n(ratio)},
  accent = "${accent}",
  duration = ${duration},
  className,
}: ExpandableGridProps) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const rows = Math.ceil(items.length / columns);
  const ac = active === null ? -1 : active % columns;
  const ar = active === null ? -1 : Math.floor(active / columns);
  const ease = "linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1)";
  const t = reduced ? 0 : duration;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && active !== null) {
      e.preventDefault();
      setActive(null);
    }
  };

  return (
    <div
      role="group"
      aria-label="Gallery"
      className={"xg" + (active !== null ? " has-active" : "") + (className ? " " + className : "")}
      onKeyDown={onKeyDown}
      style={
        {
          display: "grid",
          gap,
          gridTemplateColumns: template(columns, ac, ratio),
          gridTemplateRows: template(rows, ar, ratio),
          transition: "grid-template-columns " + t + "ms " + ease + ", grid-template-rows " + t + "ms " + ease,
          "--xg-t": t + "ms",
        } as CSSProperties
      }
    >
      <style>{CSS}</style>
      {items.map((item, i) => {
        const open = i === active;
        return (
          <button key={item.title + i} type="button" className="xg-tile" aria-expanded={open} onClick={() => setActive(open ? null : i)} style={{ background: art(i, accent) }}>
            <span className="xg-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="xg-text">
              {item.kind ? <span className="xg-kind">{item.kind}</span> : null}
              <span className="xg-title">{item.title}</span>
              <span className="xg-cap">{item.caption}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Expandable grid</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, sans-serif; }
  .xg {
    --xg-t: ${duration}ms;
    height: 100%; display: grid; gap: ${gap}px;
    transition: grid-template-columns ${duration}ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1), grid-template-rows ${duration}ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1);
  }
${XG_CSS}
</style>
</head>
<body>
<div class="xg" role="group" aria-label="Gallery"></div>
<script>
(() => {
  const items = [
${itemsLiteral.replace(/^/gm, "  ")}
  ];
  const columns = ${columns}, ratio = ${n(ratio)}, accent = "${accent}";
  const grid = document.querySelector(".xg");
  const rows = Math.ceil(items.length / columns);
  let active = null;
  ${ART_JS.replace(/\n/g, "\n  ")}
  const tiles = items.map((item, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "xg-tile";
    b.style.background = art(i, accent);
    b.setAttribute("aria-expanded", "false");
    b.innerHTML = '<span class="xg-num"></span><span class="xg-text"><span class="xg-kind"></span><span class="xg-title"></span><span class="xg-cap"></span></span>';
    b.querySelector(".xg-num").textContent = String(i + 1).padStart(2, "0");
    b.querySelector(".xg-kind").textContent = item.kind;
    b.querySelector(".xg-title").textContent = item.title;
    b.querySelector(".xg-cap").textContent = item.caption;
    b.addEventListener("click", () => setActive(active === i ? null : i));
    grid.appendChild(b);
    return b;
  });
  function setActive(i) {
    active = i;
    const ac = i === null ? -1 : i % columns;
    const ar = i === null ? -1 : Math.floor(i / columns);
    grid.style.gridTemplateColumns = template(columns, ac, ratio);
    grid.style.gridTemplateRows = template(rows, ar, ratio);
    grid.classList.toggle("has-active", i !== null);
    tiles.forEach((t, k) => t.setAttribute("aria-expanded", String(k === i)));
  }
  grid.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && active !== null) { e.preventDefault(); setActive(null); }
  });
  setActive(null);
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy expandable-grid.tsx into your components folder.", "Give <ExpandableGrid /> a fixed height (the rows share it)."],
  usage: `<ExpandableGrid className="h-[480px]" columns={3} items={projects.map((p) => ({ title: p.name, kind: p.type, caption: p.summary }))} />`,
  accessibility:
    "Every tile is a <button> with aria-expanded, so screen readers announce the state and Enter or Space toggles it. Escape collapses the open tile without moving focus. Text never scales during the transition and sits on a cream label strip for contrast. With prefers-reduced-motion the layout changes instantly.",
  browserNotes:
    "Relies on interpolation of grid-template-columns and grid-template-rows (Chrome 107+, Firefox 66+, Safari 16+) and container query units for tile type. Older browsers still expand the tile, just without the tween.",
  tags: ["grid", "gallery", "expand", "layout", "accordion"],
  tier: "free",
  tone: "dark",
};
