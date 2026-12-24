/**
 * Authoring kit for the story widgets set (server-safe, no React).
 *
 * Every widget is described once:
 *   - `css`     a stylesheet scoped under the widget's root class;
 *   - `markup`  a small element tree, rendered to HTML (preview + HTML download)
 *               and to JSX (React download);
 *   - `script`  the behaviour, written once as plain JS with «type» markers that
 *               survive only in the TypeScript output. It runs as
 *               `run(root, o, emit)` and returns a cleanup function.
 * The preview executes the exact behaviour source the customer downloads, so the
 * live stage and the generated code cannot drift apart.
 *
 * `emit(name, detail)` is how a widget reports to its host page: the React
 * download maps it to typed callback props (onComplete, onFiles...), the HTML
 * download dispatches a bubbling CustomEvent named "<key>:<name>".
 */
import type { ControlDef, ControlValues, GeneratedCode, LibraryEntry } from "@/types/catalog";
import { defaultsOf, html as esc, lit } from "@/library/entries/_shared";

/* ------------------------------------------------------------ element tree */

export type AttrVal = string | number | boolean | null | undefined;
export type Attrs = Record<string, AttrVal>;
export interface El {
  tag: string;
  attrs: Attrs;
  kids: Kid[];
}
export type Kid = El | string | number | null | undefined | false | Kid[];

export function h(tag: string, attrs?: Attrs | null, ...kids: Kid[]): El {
  return { tag, attrs: attrs ?? {}, kids };
}

function flat(kids: Kid[], out: (El | string)[] = []): (El | string)[] {
  for (const k of kids) {
    if (k === null || k === undefined || k === false) continue;
    if (Array.isArray(k)) flat(k, out);
    else if (typeof k === "number") out.push(String(k));
    else out.push(k);
  }
  return out;
}

const VOID_HTML = new Set(["input", "img", "br", "hr", "meta", "source", "wbr"]);
const SVG_LEAF = new Set([
  "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "stop", "use",
  "feTurbulence", "feColorMatrix", "feComposite", "feGaussianBlur", "feBlend", "feDisplacementMap", "feOffset",
  "feDistantLight", "fePointLight", "feMergeNode", "feFlood", "feMorphology",
]);

export function toHtml(k: Kid): string {
  return flat([k])
    .map((node) => {
      if (typeof node === "string") return esc(node);
      const attrs = Object.entries(node.attrs)
        .filter(([, v]) => v !== false && v !== null && v !== undefined)
        .map(([name, v]) => (v === true ? ` ${name}` : ` ${name}="${esc(String(v))}"`))
        .join("");
      if (VOID_HTML.has(node.tag)) return `<${node.tag}${attrs}>`;
      const kids = flat(node.kids);
      if (!kids.length && SVG_LEAF.has(node.tag)) return `<${node.tag}${attrs}/>`;
      return `<${node.tag}${attrs}>${kids.map((c) => toHtml(c)).join("")}</${node.tag}>`;
    })
    .join("");
}

const JSX_NAMES: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  autocomplete: "autoComplete",
  spellcheck: "spellCheck",
  inputmode: "inputMode",
  enterkeyhint: "enterKeyHint",
  datetime: "dateTime",
};

function camel(s: string): string {
  return s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

function jsxName(tag: string, name: string): string {
  if ((tag === "input" || tag === "textarea") && name === "value") return "defaultValue";
  if (tag === "input" && name === "checked") return "defaultChecked";
  if (JSX_NAMES[name]) return JSX_NAMES[name];
  if (name.startsWith("aria-") || name.startsWith("data-")) return name;
  return camel(name);
}

export function styleObject(style: string): string {
  const pairs = style
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(":");
      return [d.slice(0, i).trim(), d.slice(i + 1).trim()] as const;
    });
  const body = pairs.map(([k, v]) => `${k.startsWith("--") ? lit(k) : camel(k)}: ${lit(v)}`).join(", ");
  return `{ ${body} } as CSSProperties`;
}

const SAFE_ATTR = /^[\w\s.,:;%#()/+\-!?=]*$/;
const SAFE_TEXT = /^[A-Za-z0-9][\w .,:;%()/+!?'’\-—–$°×]*$/;

function jsxAttr(tag: string, name: string, v: AttrVal): string | null {
  if (v === false || v === null || v === undefined) return null;
  const nm = jsxName(tag, name);
  if (v === true) return nm;
  if (name === "style") return `${nm}={${styleObject(String(v))}}`;
  if (typeof v === "number") return `${nm}={${v}}`;
  return SAFE_ATTR.test(v) ? `${nm}="${v}"` : `${nm}={${lit(v)}}`;
}

function jsxText(s: string): string {
  return SAFE_TEXT.test(s) && !/\s$/.test(s) ? s : `{${lit(s)}}`;
}

export function toJsx(k: Kid, indent = 0, extraRootAttrs: string[] = []): string {
  const pad = " ".repeat(indent);
  return flat([k])
    .map((node, idx) => {
      if (typeof node === "string") return pad + jsxText(node);
      const attrs = [...(idx === 0 ? extraRootAttrs : []), ...Object.entries(node.attrs).map(([name, v]) => jsxAttr(node.tag, name, v))].filter(Boolean) as string[];
      const open = `<${node.tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
      const kids = flat(node.kids);
      if (!kids.length) return `${pad}${open} />`;
      if (kids.length === 1 && typeof kids[0] === "string" && open.length + kids[0].length + indent < 110)
        return `${pad}${open}>${jsxText(kids[0])}</${node.tag}>`;
      return `${pad}${open}>\n${kids.map((c) => toJsx(c, indent + 2)).join("\n")}\n${pad}</${node.tag}>`;
    })
    .join("\n");
}

/* ------------------------------------------------------------ behaviour source */

export function tsSource(src: string): string {
  return src.replace(/«([^»]*)»/g, "$1");
}
export function jsSource(src: string): string {
  return src.replace(/«[^»]*»/g, "");
}

/** Helper snippets a widget can opt into; each becomes a few lines inside `run`. */
export const HELPERS = {
  base: `const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = «<T extends Element = HTMLElement>»(s«: string») => root.querySelector(s) «as T»;
  const $$ = «<T extends Element = HTMLElement>»(s«: string») => Array.from(root.querySelectorAll«<T>»(s));
  const cleanups«: (() => void)[]» = [];
  const on = «<E extends Event>»(el«: EventTarget», type«: string», fn«: (e: E) => void», opt«?: AddEventListenerOptions») => {
    el.addEventListener(type, fn «as EventListener», opt);
    cleanups.push(() => el.removeEventListener(type, fn «as EventListener», opt));
  };
  const later = (fn«: () => void», ms«: number») => {
    const id = window.setTimeout(fn, ms);
    cleanups.push(() => window.clearTimeout(id));
    return id;
  };`,
  loop: `/* Runs frame(time, dt) while the widget is on screen and the tab is visible. */
  const loop = (frame«: (t: number, dt: number) => void») => {
    let raf = 0, last = 0, time = 0, shown = true, dead = false;
    const tick = (now«: number») => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;
      frame(time, dt);
      raf = requestAnimationFrame(tick);
    };
    const go = () => {
      if (dead || raf || !shown || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const halt = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver((es) => {
      shown = es[0].isIntersecting;
      if (shown) go();
      else halt();
    });
    io.observe(root);
    const vis = () => (document.hidden ? halt() : go());
    document.addEventListener("visibilitychange", vis);
    go();
    cleanups.push(() => {
      dead = true;
      halt();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    });
    return { redraw: () => { if (!raf) frame(time, 0); } };
  };`,
  fit: `/* Sizes a canvas to its layout box (DPR capped); draw in layout pixels with the returned scale. */
  const fit = (cv«: HTMLCanvasElement», cb«: (w: number, h: number, k: number) => void») => {
    const apply = () => {
      const w = Math.max(1, cv.offsetWidth), h = Math.max(1, cv.offsetHeight);
      const screen = cv.getBoundingClientRect().width / w || 1;
      const k = screen * Math.min(window.devicePixelRatio || 1, o.demo ? 1.25 : 2);
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
      cb(w, h, k);
    };
    const ro = new ResizeObserver(apply);
    ro.observe(cv);
    apply();
    cleanups.push(() => ro.disconnect());
  };`,
  rng: `/* Deterministic PRNG (mulberry32): the same seed always draws the same picture. */
  const rng = (seed«: number») => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };`,
} as const;
export type HelperName = keyof typeof HELPERS;

/* ------------------------------------------------------------ widgets */

export type OptValue = string | number | boolean;

export interface WidgetEvent {
  /** Name passed to emit(), e.g. "complete". HTML dispatches "<key>:<name>". */
  name: string;
  /** React prop, e.g. "onComplete". */
  prop: string;
  /** TypeScript type of the detail, e.g. "string" or "TubeUploadJob". */
  detail: string;
  /** TypeScript return type of the callback (default "void"). */
  returns?: string;
  doc: string;
}

export interface Piece {
  key: string;
  /** PascalCase component name for the React download. */
  component: string;
  /** Root class; every selector in `css` is scoped under it. */
  root: string;
  tag: "div" | "section" | "footer";
  rootAttrs?: (v: ControlValues) => Attrs;
  css: string;
  vars: (v: ControlValues) => Record<string, string>;
  markup: (v: ControlValues) => Kid[];
  /** Values the behaviour reads; read live in the preview, so sliders apply without a re-run. */
  opts: (v: ControlValues) => Record<string, OptValue>;
  /** TypeScript shape of opts, including the preview-only `demo?: boolean`. */
  optsType: string;
  /** Extra TypeScript declarations for the React download (event detail types). */
  types?: string;
  events?: WidgetEvent[];
  helpers: HelperName[];
  /** Body of run(root, o, emit). Must end by returning a cleanup function. */
  script: string;
  /** Card mode lays the widget out at this size and scales it to cover the thumbnail. */
  card: { width: number; height: number };
  /** One-line stage hint shown bottom-left in the preview ("Type or paste a code"). */
  hint: string;
}

function runSource(p: Piece): string {
  const helpers = ["base" as HelperName, ...p.helpers.filter((x) => x !== "base")].map((k) => "  " + HELPERS[k]).join("\n");
  return `function run(root«: HTMLElement», o«: Opts», emit«: Emit»)«: () => void» {
${helpers}
${p.script.replace(/^\n+|\s+$/g, "")}
}`;
}

/** Plain JS source of the behaviour, as a function expression. */
export function runJs(p: Piece): string {
  return jsSource(runSource(p));
}

function tplLiteral(s: string): string {
  return "`" + s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${") + "`";
}

export function cssText(p: Piece): string {
  return p.css.replace(/^\n+|\s+$/g, "") + "\n";
}

function varString(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
}

function optsLiteral(opts: Record<string, OptValue>, indent: string): string {
  const lines = Object.entries(opts).map(([k, v]) => `${indent}  ${k}: ${typeof v === "string" ? lit(v) : String(v)},`);
  return `{\n${lines.join("\n")}\n${indent}}`;
}

export function rootEl(p: Piece, v: ControlValues, withVars: boolean): El {
  const attrs: Attrs = { class: p.root, ...(p.rootAttrs?.(v) ?? {}) };
  if (withVars) attrs.style = varString(p.vars(v));
  return h(p.tag, attrs, ...p.markup(v));
}

export function generateReact(p: Piece, v: ControlValues): string {
  const root = rootEl(p, v, true);
  const jsx = toJsx(root, 4, ["ref={ref}"]);
  const lines = jsx.split("\n");
  lines.splice(1, 0, "      <style>{CSS}</style>");
  const events = p.events ?? [];
  const refType = p.tag === "div" ? "HTMLDivElement" : "HTMLElement";
  const propsLines = events.map((e) => `  /** ${e.doc} */\n  ${e.prop}?: (detail: ${e.detail}) => ${e.returns ?? "void"};`).join("\n");
  const propNames = events.map((e) => e.prop);
  const dispatch = events.length
    ? events.map((e) => `      if (name === ${lit(e.name)}) return handlers.current.${e.prop}?.(detail as ${e.detail});`).join("\n") + "\n      return undefined;"
    : "      void name;\n      void detail;\n      return undefined;";
  return `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/* ${p.component}: an original DesignLike widget. Any copy inside is sample copy. */

const CSS = ${tplLiteral(cssText(p))};

type Opts = ${p.optsType};
type Emit = (name: string, detail: unknown) => unknown;
${p.types ? "\n" + p.types.trim() + "\n" : ""}
const OPTIONS: Opts = ${optsLiteral(p.opts(v), "")};

${tsSource(runSource(p))}

export interface ${p.component}Props {
${propsLines || "  /** Extra class names for the root element. */"}
${propsLines ? "  /** Extra class names for the root element. */\n" : ""}  className?: string;
}

export function ${p.component}({ ${[...propNames, "className"].join(", ")} }: ${p.component}Props) {
  const ref = useRef<${refType}>(null);
  const handlers = useRef<Omit<${p.component}Props, "className">>({});

  useEffect(() => {
    handlers.current = { ${propNames.join(", ")} };
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (className) el.classList.add(...className.split(/\\s+/).filter(Boolean));
    const emit: Emit = (name, detail) => {
${dispatch}
    };
    return run(el, OPTIONS, emit);
  }, [className]);

  return (
${lines.join("\n")}
  );
}

export default ${p.component};
`;
}

export function generateHtml(p: Piece, v: ControlValues): string {
  const events = p.events ?? [];
  const evDoc = events.length
    ? `\n     Events (bubble from the root element): ${events.map((e) => `"${p.key}:${e.name}" (${e.doc.replace(/-->/g, "")})`).join("; ")}`
    : "";
  return `<!-- ${p.component}: an original DesignLike widget. Paste where it belongs.${evDoc} -->
${toHtml(rootEl(p, v, true))}

<style>
${cssText(p)}</style>

<script>
(function () {
  var OPTIONS = ${optsLiteral(p.opts(v), "  ")};
  ${runJs(p).replace(/\n/g, "\n  ")}
  document.querySelectorAll(${lit("." + p.root)}).forEach(function (el) {
    if (el.dataset.ready) return;
    el.dataset.ready = "1";
    run(el, OPTIONS, function (name, detail) {
      // Listeners may call event.preventDefault() to reject (where the widget supports it).
      return el.dispatchEvent(new CustomEvent(${lit(p.key + ":")} + name, { detail: detail, bubbles: true, cancelable: true }));
    });
  });
})();
</script>
`;
}

/* ------------------------------------------------------------ entries */

export type EntryMeta = Omit<LibraryEntry, "key" | "generate" | "dependencies" | "install" | "usage" | "browserNotes"> &
  Partial<Pick<LibraryEntry, "usage" | "browserNotes" | "install">>;

export function widgetEntry(p: Piece, meta: EntryMeta): LibraryEntry {
  return {
    key: p.key,
    generate: (v) => {
      const values = { ...defaultsOf(meta.controls), ...v };
      const out: GeneratedCode = { react: generateReact(p, values), html: generateHtml(p, values) };
      return out;
    },
    dependencies: [],
    install: meta.install ?? [`Copy ${p.key}.tsx into your components folder (React 18+, no packages), or paste the HTML file's markup, style and script into any page.`],
    usage: meta.usage ?? `import { ${p.component} } from "./${p.key}";\n\nexport default function Page() {\n  return <${p.component} />;\n}`,
    browserNotes:
      meta.browserNotes ?? "Evergreen browsers (Chrome, Edge, Safari 16+, Firefox 110+). No external assets: every illustration is drawn with CSS, SVG or Canvas.",
    ...meta,
  };
}

export { defaultsOf };
export type { ControlDef, ControlValues };

/** Shared font stacks for generated CSS. */
export const FONT = {
  display: `var(--font-display, "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif)`,
  sans: `var(--font-sans, "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif)`,
  mono: `var(--font-mono, "JetBrains Mono", ui-monospace, monospace)`,
  serif: `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`,
};

/* ------------------------------------------------------------ colour (build time) */

function rgbOf(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function toHex(rgb: number[]): string {
  return "#" + rgb.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("");
}
/** Mixes toward white (k > 0) or black (k < 0). */
export function shade(hex: string, k: number): string {
  return toHex(rgbOf(hex).map((c) => (k >= 0 ? c + (255 - c) * k : c * (1 + k))));
}
export function alpha(hex: string, a: number): string {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function mix(a: string, b: string, t: number): string {
  const x = rgbOf(a);
  const y = rgbOf(b);
  return toHex(x.map((c, i) => c + (y[i] - c) * t));
}
/** Relative luminance (0..1). */
export function luminance(hex: string): number {
  const [r, g, b] = rgbOf(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Dark or light text that reads on `bg`. */
export function readableOn(bg: string, dark = "#16120e", light = "#fffaf2"): string {
  return luminance(bg) > 0.36 ? dark : light;
}

/**
 * Film grain as a CSS background layer (an inline SVG turbulence tile, no external asset).
 * Use as `background-image` on a ::after overlay with `opacity` around .05-.09 and mix-blend-mode overlay.
 */
export const GRAIN_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`;

/** A ::after grain + vignette overlay for a root class. */
export function grainCss(root: string, grain = 0.07, vignette = 0.35): string {
  return `.${root}::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 50; background: radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,${vignette}) 100%); }
.${root}::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 51; background-image: ${GRAIN_URL}; background-size: 180px 180px; opacity: ${grain}; mix-blend-mode: overlay; }`;
}
