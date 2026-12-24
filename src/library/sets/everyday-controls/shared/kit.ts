/**
 * Everyday controls kit (server-safe, no React).
 *
 * Every piece in this set is driven by one framework-free "engine": a JS
 * function `mountX(root, options) => cleanup` written once as a string. The
 * same source is
 *   - inlined into the generated React component (typed: see markers below),
 *   - inlined into the generated HTML snippet (plain JS),
 *   - executed by the live preview (see ./preview.tsx),
 * so what people buy is exactly what they played with.
 *
 * Engines talk to the outside world with DOM CustomEvents named `ec-<event>`
 * dispatched on the root. The React component maps each declared event to a
 * callback prop (e.g. `confirm` -> `onConfirm`).
 *
 * Type markers: engine and helper sources are plain JS with TypeScript written
 * inside `/*@ ... *\/` comments. `ts()` unwraps them, `js()` drops them.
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

export const HELPERS = {
  reduced: String.raw`function ecReduced()/*@: boolean*/ {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}`,
  emit: String.raw`/** Tells the host page something happened: listen for "ec-<name>" on the root. */
function ecEmit(root/*@: HTMLElement*/, name/*@: string*/, detail/*@?: unknown*/)/*@: void*/ {
  root.dispatchEvent(new CustomEvent("ec-" + name, { detail, bubbles: true }));
}`,
  loop: String.raw`/*@type EcLoop = { kick: () => void; stop: () => void };
*//** Runs frame(t, dt) on requestAnimationFrame while el is on screen and the tab is visible. Return false to sleep until kick(). */
function ecLoop(el/*@: Element*/, frame/*@: (t: number, dt: number) => boolean | void*/)/*@: EcLoop*/ {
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
  canvas: String.raw`/*@type EcCanvas = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; w: number; h: number; dpr: number; destroy: () => void };
*//** A decorative canvas whose backing store follows its CSS size (DPR capped). */
function ecCanvas(parent/*@: HTMLElement*/, className/*@: string*/, maxDpr/*@: number*/, onResize/*@: () => void*/)/*@: EcCanvas*/ {
  const canvas = document.createElement("canvas");
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  parent.appendChild(canvas);
  const ctx = canvas.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const layer/*@: EcCanvas*/ = { canvas, ctx, w: 1, h: 1, dpr: 1, destroy: () => {} };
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
  rgb: String.raw`function ecRgb(hex/*@: string*/)/*@: [number, number, number]*/ {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const v = parseInt(h, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}`,
  rand: String.raw`/** Small seeded PRNG so textures look the same on every load. */
function ecRand(seed/*@: number*/)/*@: () => number*/ {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}`,
  spring: String.raw`/*@type EcSpring = { x: number; v: number; to: number };
*//** Critically-damped-ish spring step. k = stiffness, d = damping. */
function ecSpring(s/*@: EcSpring*/, dt/*@: number*/, k/*@: number*/, d/*@: number*/)/*@: number*/ {
  const steps = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += ((s.to - s.x) * k - s.v * d) * h;
    s.x += s.v * h;
  }
  return s.x;
}`,
} as const;
export type HelperName = keyof typeof HELPERS;

/* ------------------------------------------------------------------ spec */

export type OptionValue = string | number | boolean;

export interface EcEvent {
  /** DOM event suffix: dispatched as `ec-<name>`. */
  name: string;
  /** React prop, e.g. "onConfirm". */
  prop: string;
  /** TypeScript type of `detail`, e.g. "{ value: number }" or "void". */
  detail: string;
  doc: string;
}

export interface EcSpec {
  key: string;
  /** Engine function name, e.g. "mountConveyor". */
  fn: string;
  /** React component name. */
  component: string;
  /** Human title used in the HTML document. */
  title: string;
  /** One-line hint shown bottom-left on the stage, e.g. "Press it and watch the line". */
  hint: string;
  /** button: root is a <button>. widget: root is a <div> whose inner markup the engine wires up. */
  kind: "button" | "widget";
  helpers: HelperName[];
  /** Engine source: JS with TS markers. Must define `function <fn>(root, o) { ...; return cleanup }`. */
  engine: string;
  /** Body of the options type, without autoplay/maxDpr. */
  optionsType: string;
  /** Static CSS. Colours arrive as custom properties from `vars`. */
  css: string;
  /**
   * How much of the preview frame the root should fill (fraction of width and
   * height). The preview scales the root to fit; nothing is shipped.
   * Defaults: card 0.8, stage 0.55.
   */
  fit?: { card?: number; stage?: number };
  /** Extra CSS only used by the DesignLike preview (e.g. card-mode scaling). Not shipped. */
  previewCss?: string;
  rootClass: string;
  stageClass: string;
  vars: (v: ControlValues) => Record<string, string>;
  options: (v: ControlValues) => Record<string, OptionValue>;
  /** Visible label for the current values. Becomes the `label` prop. */
  label?: (v: ControlValues) => string;
  /**
   * Inner HTML of the root. `label` is either escaped HTML text or a slot that
   * becomes `{label}` in JSX (also allowed as a whole attribute value).
   * Write valid HTML: explicit close tags, self-closing SVG elements, no inline
   * style attributes, no braces.
   */
  inner: (v: ControlValues, label: string) => string;
  /** Extra attributes on the root element, HTML syntax. */
  rootAttrs?: (v: ControlValues) => string;
  events?: EcEvent[];
}

/* ------------------------------------------------------------------ HTML -> JSX */

const KEEP_ATTR = /^(aria-|data-)/;
const RENAME: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  "xlink:href": "href",
  viewbox: "viewBox",
  readonly: "readOnly",
  maxlength: "maxLength",
  autocomplete: "autoComplete",
};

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
      if (val === undefined) return jsxName;
      // Numeric tabIndex must be an expression in JSX to type-check.
      if (jsxName === "tabIndex") return `${jsxName}={${Number(val.slice(2, -1)) || 0}}`;
      // ARIA range values are numbers in React's types.
      if (/^aria-value(min|max|now)$/.test(name)) {
        const n = Number(val.slice(2, -1));
        if (Number.isFinite(n)) return `${name}={${n}}`;
      }
      return jsxName + val;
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

function cssLiteral(css: string): string {
  return /[`\\]|\$\{/.test(css) ? lit(css) : "`\n" + css + "\n`";
}

function cssVarsInline(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

function helperSource(spec: EcSpec, mode: "ts" | "js"): string {
  const conv = mode === "ts" ? ts : js;
  return spec.helpers.map((h) => conv(HELPERS[h])).join("\n\n");
}

/** Markup of the root element as HTML (used by the preview and the HTML output). */
export function rootHtml(spec: EcSpec, v: ControlValues): string {
  const tag = spec.kind === "button" ? "button" : "div";
  const attrs = (spec.kind === "button" ? ' type="button"' : "") + (spec.rootAttrs ? " " + spec.rootAttrs(v) : "");
  const label = spec.label ? esc(spec.label(v)) : "";
  return `<${tag} class="${spec.rootClass}"${attrs}>${spec.inner(v, label)}</${tag}>`;
}

/** The engine as plain JS for the preview. */
export function engineJs(spec: EcSpec): string {
  return `${helperSource(spec, "js")}\n\n${js(spec.engine)}`;
}

export function generateEc(spec: EcSpec, v: ControlValues): { react: string; html: string } {
  const C = spec.component;
  const optsName = `${C}Options`;
  const vars = spec.vars(v);
  const opts = spec.options(v);
  const isButton = spec.kind === "button";
  const hasLabel = Boolean(spec.label);
  const label = spec.label ? spec.label(v) : "";
  const events = spec.events ?? [];
  const inner = toJsx(spec.inner(v, LABEL_SLOT))
    .split(`="${LABEL_SLOT}"`)
    .join("={label}")
    .split(LABEL_SLOT)
    .join("{label}");
  const rootAttrs = spec.rootAttrs ? " " + toJsx(`<x ${spec.rootAttrs(v)}>`).slice(3, -1) : "";
  const element = isButton ? "HTMLButtonElement" : "HTMLDivElement";
  const base = isButton ? "ButtonHTMLAttributes<HTMLButtonElement>" : "HTMLAttributes<HTMLDivElement>";
  const omit = events.length ? `Omit<${base}, ${events.map((e) => lit(e.prop)).join(" | ")}>` : base;

  const eventProps = events.map((e) => `  /** ${e.doc} */\n  ${e.prop}?: (${e.detail === "void" ? "" : `detail: ${e.detail}`}) => void;`).join("\n");
  const props = `export interface ${C}Props extends ${omit} {
${hasLabel ? "  label?: string;\n" : ""}  /** Plays the interaction on a calm loop until someone touches it. For showcases. */
  autoplay?: boolean;
${eventProps}
}`;
  const destructure = [hasLabel ? `label = ${lit(label)}` : "", "autoplay = false", ...events.map((e) => e.prop), "className", "style", "...rest"].filter(Boolean).join(", ");

  const eventEffects = events
    .map(
      (e) => `  useEffect(() => {
    const el = ref.current;
    if (!el || !${e.prop}) return;
    const handler = (${e.detail === "void" ? "" : "event: Event"}) => ${e.prop}(${e.detail === "void" ? "" : `(event as CustomEvent<${e.detail}>).detail`});
    el.addEventListener(${lit("ec-" + e.name)}, handler);
    return () => el.removeEventListener(${lit("ec-" + e.name)}, handler);
  }, [${e.prop}]);`,
    )
    .join("\n");

  const tag = isButton ? "button" : "div";
  const imports = `useEffect, useRef, type ${isButton ? "ButtonHTMLAttributes" : "HTMLAttributes"}, type CSSProperties, type ReactNode`;
  const remountKey = hasLabel ? "[autoplay, label]" : "[autoplay]";

  const react = `"use client";

/**
 * ${spec.title}. A DesignLike Everyday Controls piece.
 * One self-contained file: styles, engine and component. No dependencies.
 */
import { ${imports} } from "react";

type ${optsName} = { ${spec.optionsType} autoplay: boolean; maxDpr: number };

/** Tuned values. Edit freely. */
const OPTIONS = {
${optionsLiteral(opts, "  ")}
};

/** Colours and sizes as CSS custom properties. */
const VARS = {
${varsLiteral(vars)}
} as CSSProperties;

const CSS = ${cssLiteral(spec.css)};

${helperSource(spec, "ts")}

${ts(spec.engine)}

${props}

export function ${C}({ ${destructure} }: ${C}Props) {
  const ref = useRef<${element}>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return ${spec.fn}(el, { ...OPTIONS, autoplay, maxDpr: 2 });
  }, ${remountKey});
${eventEffects}
  return (
    <>
      <style>{CSS}</style>
      <${tag}
        ref={ref}${isButton ? '\n        type="button"' : ""}${rootAttrs}
        {...rest}
        className={${lit(spec.rootClass)} + (className ? " " + className : "")}
        style={{ ...VARS, ...style }}
      >
        ${inner}
      </${tag}>
    </>
  );
}

/** Optional backdrop used in the DesignLike preview. */
export function ${C}Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={${lit(spec.stageClass)} + (className ? " " + className : "")} style={{ ...VARS, position: "relative", minHeight: 420 }}>
      {children}
    </div>
  );
}
`;

  const listeners = events.length
    ? "\n" + events.map((e) => `    el.addEventListener(${lit("ec-" + e.name)}, (event) => {\n      // ${e.doc} event.detail: ${e.detail}\n    });`).join("\n")
    : "";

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
</style>
</head>
<body>
<div class="${spec.stageClass}">
  ${rootHtml(spec, v)}
</div>
<script>
(() => {
${helperSource(spec, "js")}

${js(spec.engine)}

  const OPTIONS = {
${optionsLiteral(opts, "    ")}
    autoplay: false,
    maxDpr: 2,
  };
  document.querySelectorAll(".${spec.rootClass}").forEach((el) => {
    ${spec.fn}(el, OPTIONS);${listeners}
  });
})();
</script>
</body>
</html>
`;
  return { react, html: htmlOut };
}
