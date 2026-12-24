/**
 * Signature UI kit (server-safe, no React).
 *
 * Every piece in this set is driven by one framework-free "engine": a JS
 * function `mountX(root, options) => cleanup` written once as a string. The
 * same source is
 *   - inlined into the generated React component (typed: see markers below),
 *   - inlined into the generated HTML snippet (plain JS),
 *   - executed by the live preview (see ./preview.tsx),
 * so what people buy is exactly what they played with.
 *
 * Type markers: engine and helper sources are plain JS with TypeScript written
 * inside `/*@ ... *\/` comments. `ts()` unwraps them, `js()` drops them.
 * Example: `const el = q(".x")/*@ as HTMLElement*\/;`
 */
import type { ControlValues } from "@/types/catalog";
import { html as esc, lit, n } from "@/library/entries/_shared";

/* ------------------------------------------------------------------ markers */

const MARKER = /\/\*@([\s\S]*?)\*\//g;
export function ts(src: string): string {
  return src.replace(MARKER, "$1");
}
export function js(src: string): string {
  return src.replace(MARKER, "");
}

/* ------------------------------------------------------------------ helpers */

/** Small helpers engines can ask for by name. Only requested ones are emitted. */
export const HELPERS = {
  reduced: String.raw`function sigReduced()/*@: boolean*/ {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}`,
  loop: String.raw`/*@type SigLoop = { kick: () => void; stop: () => void };
*//** Runs frame(t, dt) on requestAnimationFrame while el is on screen and the tab is visible. Return false to sleep until kick(). */
function sigLoop(el/*@: Element*/, frame/*@: (t: number, dt: number) => boolean | void*/)/*@: SigLoop*/ {
  let raf = 0;
  let last = 0;
  let t = 0;
  let onScreen = true;
  let awake = true;
  let dead = false;
  const tick = (now/*@: number*/) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    t += dt;
    if (frame(t, dt) === false) {
      awake = false;
      last = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    if (dead || raf || !onScreen || !awake || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };
  const io = new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    if (onScreen) run();
    else pause();
  });
  io.observe(el);
  const onVisibility = () => (document.hidden ? pause() : run());
  document.addEventListener("visibilitychange", onVisibility);
  run();
  return {
    kick: () => {
      awake = true;
      run();
    },
    stop: () => {
      dead = true;
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}`,
  canvas: String.raw`/*@type SigCanvas = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; w: number; h: number; dpr: number; destroy: () => void };
*//** A decorative canvas whose backing store follows its CSS size (DPR capped). */
function sigCanvas(parent/*@: HTMLElement*/, className/*@: string*/, maxDpr/*@: number*/, onResize/*@: () => void*/)/*@: SigCanvas*/ {
  const canvas = document.createElement("canvas");
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  parent.appendChild(canvas);
  const ctx = canvas.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const layer/*@: SigCanvas*/ = { canvas, ctx, w: 1, h: 1, dpr: 1, destroy: () => {} };
  const measure = (silent/*@?: boolean*/) => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (w === layer.w && h === layer.h && dpr === layer.dpr && canvas.width > 1) return;
    layer.w = w;
    layer.h = h;
    layer.dpr = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (!silent) onResize();
  };
  const ro = new ResizeObserver(() => measure());
  ro.observe(canvas);
  measure(true);
  layer.destroy = () => {
    ro.disconnect();
    canvas.remove();
  };
  return layer;
}`,
  rgb: String.raw`function sigRgb(hex/*@: string*/)/*@: [number, number, number]*/ {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const v = parseInt(h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}`,
  rand: String.raw`/** Small seeded PRNG so textures look the same on every load. */
function sigRand(seed/*@: number*/)/*@: () => number*/ {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}`,
  cursor: String.raw`/*@type SigCursor = { layer: HTMLElement; size: () => [number, number]; showing: () => boolean; show: (on: boolean) => void; destroy: () => void };
*//**
 * Cursor plumbing shared by every Signature cursor. Scoped to root by default, page-wide on request.
 * The native cursor is hidden only for a fine mouse pointer with motion allowed; touch and any key press restore it.
 */
function sigCursor(root/*@: HTMLElement*/, pageWide/*@: boolean*/, onMove/*@: (x: number, y: number) => void*/, onOut/*@: () => void*/)/*@: SigCursor*/ {
  const fine = window.matchMedia("(pointer: fine)").matches;
  const reduced = sigReduced();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "sig-cursor-layer";
  layer.style.cssText = pageWide ? "position:fixed;inset:0;pointer-events:none;z-index:2147483000;" : "position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden;border-radius:inherit;";
  (pageWide ? document.body : root).appendChild(layer);
  const hideOn = pageWide ? document.documentElement : root;
  const target/*@: HTMLElement | Document*/ = pageWide ? document : root;
  let on = false;
  const show = (v/*@: boolean*/) => {
    on = v;
    hideOn.classList.toggle("sig-cursor-none", v && fine && !reduced);
  };
  const box = () => (pageWide ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight } : root.getBoundingClientRect());
  const move = (ev/*@: Event*/) => {
    const e = ev/*@ as PointerEvent*/;
    if (e.pointerType === "touch") {
      show(false);
      onOut();
      return;
    }
    if (!on) show(true);
    const r = box();
    onMove(e.clientX - r.left, e.clientY - r.top);
  };
  const out = () => {
    show(false);
    onOut();
  };
  const key = () => {
    if (on) out();
  };
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerdown", move);
  hideOn.addEventListener("pointerleave", out);
  window.addEventListener("keydown", key);
  return {
    layer,
    size: () => {
      const r = box();
      return [r.width, r.height];
    },
    showing: () => on,
    show,
    destroy: () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerdown", move);
      hideOn.removeEventListener("pointerleave", out);
      window.removeEventListener("keydown", key);
      hideOn.classList.remove("sig-cursor-none");
      layer.remove();
    },
  };
}`,
} as const;
export type HelperName = keyof typeof HELPERS;

/* ------------------------------------------------------------------ spec */

export type OptionValue = string | number | boolean;

export interface SigSpec {
  key: string;
  /** Engine function name, e.g. "mountFuse". */
  fn: string;
  /** React component name, e.g. "FuseButton". */
  component: string;
  /** Human title used in the HTML document. */
  title: string;
  /** button: root is a <button> with a label. surface: root is a <div> wrapping content. */
  kind: "button" | "surface";
  /** Cursors get a `pageWide` option and prop. */
  cursor?: boolean;
  helpers: HelperName[];
  /** Engine source: JS with TS markers. Must define `function <fn>(root, o) { ...; return cleanup }`. */
  engine: string;
  /** Body of the options type, without autoplay/maxDpr/pageWide. */
  optionsType: string;
  /** Static CSS. Colours arrive as custom properties from `vars`. */
  css: string;
  rootClass: string;
  stageClass: string;
  /** One-line instruction shown at the bottom-left of the playground stage. */
  hint: string;
  /** CSS custom properties for the current values. */
  vars: (v: ControlValues) => Record<string, string>;
  /** Engine options for the current values (JSON-safe). */
  options: (v: ControlValues) => Record<string, OptionValue>;
  /** Button label for the current values (buttons only). */
  label?: (v: ControlValues) => string;
  /**
   * Inner HTML of the root. `label` is either escaped HTML text or the JSX
   * placeholder. Write markup that is valid HTML: explicit close tags for HTML
   * elements, self-closing SVG elements, no inline style attributes, no braces.
   */
  inner: (v: ControlValues, label: string) => string;
  /** Extra attributes on the root element, HTML syntax (e.g. aria-label="..."). */
  rootAttrs?: (v: ControlValues) => string;
}

/* ------------------------------------------------------------------ HTML -> JSX */

const KEEP_ATTR = /^(aria-|data-)/;
const RENAME: Record<string, string> = { class: "className", for: "htmlFor", tabindex: "tabIndex", "xlink:href": "href", viewbox: "viewBox" };

function camel(name: string): string {
  if (RENAME[name]) return RENAME[name];
  if (KEEP_ATTR.test(name)) return name;
  return name.replace(/[-:]([a-z])/g, (_, c: string) => c.toUpperCase());
}

/** Converts the restricted HTML we author into JSX. */
export function toJsx(markup: string): string {
  let out = "";
  let i = 0;
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g;
  let m: RegExpExecArray | null;
  while ((m = tag.exec(markup))) {
    out += markup.slice(i, m.index).replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");
    const attrs = m[3].replace(/([^\s=]+)(="[^"]*")?/g, (_all, name: string, val?: string) => {
      const jsxName = camel(name);
      // Numeric props such as tabIndex must be numbers in JSX.
      if (jsxName === "tabIndex" && val && /^="-?\d+"$/.test(val)) return `${jsxName}={${val.slice(2, -1)}}`;
      return jsxName + (val ?? "");
    });
    out += `<${m[1]}${m[2]}${attrs}${m[4] ? " /" : ""}>`;
    i = m.index + m[0].length;
  }
  return out + markup.slice(i).replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");
}

/* ------------------------------------------------------------------ generate */

const LABEL_SLOT = "\u0001LABEL\u0001";

function optionsLiteral(o: Record<string, OptionValue>, indent: string): string {
  return Object.entries(o)
    .map(([k, v]) => `${indent}${k}: ${typeof v === "string" ? lit(v) : typeof v === "number" ? n(v, 4) : String(v)},`)
    .join("\n");
}

function varsLiteral(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
    .join("\n");
}

/** CSS as a readable template literal when that is safe, else a JSON string. */
function cssLiteral(css: string): string {
  return /[`\\]|\$\{/.test(css) ? lit(css) : "`\n" + css + "\n`";
}

function cssVarsInline(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

function helperSource(spec: SigSpec, mode: "ts" | "js"): string {
  const conv = mode === "ts" ? ts : js;
  return spec.helpers.map((h) => conv(HELPERS[h])).join("\n\n");
}

/** Native-cursor hiding used by cursor pieces. */
export const CURSOR_CSS = `.sig-cursor-none, .sig-cursor-none * { cursor: none !important; }`;

/** Film grain (about 3 %) and a soft lens vignette laid over every stage. */
export const GRAIN_CSS = String.raw`.sig-grain { position: absolute; inset: 0; z-index: 6; pointer-events: none; mix-blend-mode: overlay; box-shadow: inset 0 0 140px rgba(0,0,0,.2); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23g)'/%3E%3C/svg%3E"); }`;
const GRAIN_HTML = '<span class="sig-grain" aria-hidden="true"></span>';

/** Everything inside the stage: grain layer + root. */
export function stageHtml(spec: SigSpec, v: ControlValues): string {
  return GRAIN_HTML + rootHtml(spec, v);
}

/** Markup of the root element as HTML (used by the preview and the HTML output). */
export function rootHtml(spec: SigSpec, v: ControlValues): string {
  const tag = spec.kind === "button" ? "button" : "div";
  const attrs = (spec.kind === "button" ? ' type="button"' : "") + (spec.rootAttrs ? " " + spec.rootAttrs(v) : "");
  const label = spec.label ? esc(spec.label(v)) : "";
  return `<${tag} class="${spec.rootClass}"${attrs}>${spec.inner(v, label)}</${tag}>`;
}

/** The engine as plain JS for the preview. */
export function engineJs(spec: SigSpec): string {
  return `${helperSource(spec, "js")}\n\n${js(spec.engine)}`;
}

export function generateSig(spec: SigSpec, v: ControlValues): { react: string; html: string } {
  const C = spec.component;
  const optsName = `${C}Options`;
  const vars = spec.vars(v);
  const opts = spec.options(v);
  const isButton = spec.kind === "button";
  const label = spec.label ? spec.label(v) : "";
  const extraType = "autoplay: boolean; maxDpr: number;" + (spec.cursor ? " pageWide: boolean;" : "");
  const inner = toJsx(spec.inner(v, LABEL_SLOT)).split(LABEL_SLOT).join("{label}");
  const rootAttrs = spec.rootAttrs ? " " + toJsx(`<x ${spec.rootAttrs(v)}>`).slice(3, -1) : "";

  const props = isButton
    ? `export interface ${C}Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  /** Plays the interaction on a calm loop until someone touches it. For showcases. */
  autoplay?: boolean;
}`
    : `export interface ${C}Props extends HTMLAttributes<HTMLDivElement> {
  /** Your own content. Leave empty to show the demo artwork. */
  children?: ReactNode;
  /** Plays the interaction on a calm loop until someone touches it. For showcases. */
  autoplay?: boolean;${spec.cursor ? "\n  /** Apply the cursor to the whole page instead of this container. */\n  pageWide?: boolean;" : ""}
}`;

  const signature = isButton
    ? `{ label = ${lit(label)}, autoplay = false, className, style, ...rest }: ${C}Props`
    : `{ children, autoplay = false,${spec.cursor ? " pageWide = false," : ""} className, style, ...rest }: ${C}Props`;
  const deps = spec.cursor ? "[autoplay, pageWide]" : "[autoplay]";
  const mountCall = `${spec.fn}(el, { ...OPTIONS, autoplay, maxDpr: 2${spec.cursor ? ", pageWide" : ""} })`;
  const tag = isButton ? "button" : "div";
  const element = isButton ? "HTMLButtonElement" : "HTMLDivElement";
  const body = isButton ? inner : `{children ?? (\n          <>${inner}</>\n        )}`;
  const imports = isButton
    ? "useEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode"
    : "useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode";

  const react = `"use client";

/**
 * ${spec.title}. A DesignLike Signature UI piece.
 * One self-contained file: styles, engine and component. No dependencies.
 */
import { ${imports} } from "react";

type ${optsName} = { ${spec.optionsType} ${extraType} };

/** Tuned values. Edit freely. */
const OPTIONS = {
${optionsLiteral(opts, "  ")}
};

/** Colours and sizes as CSS custom properties. */
const VARS = {
${varsLiteral(vars)}
} as CSSProperties;

const CSS = ${cssLiteral(spec.css + "\n" + GRAIN_CSS)};

${helperSource(spec, "ts")}

${ts(spec.engine)}

${props}

export function ${C}(${signature}) {
  const ref = useRef<${element}>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return ${mountCall};
  }, ${deps});
  return (
    <>
      <style>{CSS}</style>
      <${tag}
        ref={ref}${isButton ? '\n        type="button"' : ""}${rootAttrs}
        {...rest}
        className={${lit(spec.rootClass)} + (className ? " " + className : "")}
        style={{ ...VARS, ...style }}
      >
        ${body}
      </${tag}>
    </>
  );
}

/** Optional backdrop used in the DesignLike preview. */
export function ${C}Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={${lit(spec.stageClass)} + (className ? " " + className : "")} style={{ ...VARS, position: "relative", minHeight: 360 }}>
      <span className="sig-grain" aria-hidden="true" />
      {children}
    </div>
  );
}
`;

  const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(spec.title)}</title>
<style>
  html, body { margin: 0; height: 100%; }
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  :root { ${cssVarsInline(vars)} }
  .${spec.stageClass} { position: relative; min-height: 100%; }
${spec.css}
${GRAIN_CSS}
</style>
</head>
<body>
<div class="${spec.stageClass}">
  ${GRAIN_HTML}
  ${rootHtml(spec, v)}
</div>
<script>
(() => {
${helperSource(spec, "js")}

${js(spec.engine)}

  const OPTIONS = {
${optionsLiteral(opts, "    ")}
    autoplay: false,
    maxDpr: 2,${spec.cursor ? "\n    // Set to true to apply the cursor to the whole page.\n    pageWide: false," : ""}
  };
  document.querySelectorAll(".${spec.rootClass}").forEach((el) => ${spec.fn}(el, OPTIONS));
})();
</script>
</body>
</html>
`;
  return { react, html: htmlOut };
}
