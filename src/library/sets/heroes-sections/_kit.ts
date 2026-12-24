/**
 * Shared authoring kit for the heroes & sections set (server-safe, no React).
 *
 * Every piece is described once:
 *   - `css`     a stylesheet scoped under the piece's root class;
 *   - `markup`  a small element tree (rendered to HTML for the preview and the
 *               HTML download, and to JSX for the React download);
 *   - `script`  the behaviour, written once as plain JS with «type» markers that
 *               survive only in the TypeScript output.
 * The preview runs the exact same behaviour source the customer downloads, so
 * the live stage and the generated code cannot drift apart.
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
const SVG_LEAF = new Set(["path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "stop", "use", "feTurbulence", "feColorMatrix", "feComposite", "feGaussianBlur", "feBlend", "feDisplacementMap", "feOffset"]);

export function toHtml(k: Kid): string {
  return flat([k])
    .map((n) => {
      if (typeof n === "string") return esc(n);
      const attrs = Object.entries(n.attrs)
        .filter(([, v]) => v !== false && v !== null && v !== undefined)
        .map(([name, v]) => (v === true ? ` ${name}` : ` ${name}="${esc(String(v))}"`))
        .join("");
      if (VOID_HTML.has(n.tag)) return `<${n.tag}${attrs}>`;
      const kids = flat(n.kids);
      if (!kids.length && SVG_LEAF.has(n.tag)) return `<${n.tag}${attrs}/>`;
      return `<${n.tag}${attrs}>${kids.map((c) => toHtml(c)).join("")}</${n.tag}>`;
    })
    .join("");
}

const JSX_NAMES: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  autocomplete: "autoComplete",
  spellcheck: "spellCheck",
  inputmode: "inputMode",
  enterkeyhint: "enterKeyHint",
  srcset: "srcSet",
  datetime: "dateTime",
};

function camel(s: string): string {
  return s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

function jsxName(tag: string, name: string): string {
  if ((tag === "input" || tag === "textarea" || tag === "select") && name === "value") return "defaultValue";
  if (tag === "input" && name === "checked") return "defaultChecked";
  if (JSX_NAMES[name]) return JSX_NAMES[name];
  if (name.startsWith("aria-") || name.startsWith("data-")) return name;
  return camel(name);
}

export function styleObject(style: string | Record<string, string>): string {
  const pairs =
    typeof style === "string"
      ? style
          .split(";")
          .map((d) => d.trim())
          .filter(Boolean)
          .map((d) => {
            const i = d.indexOf(":");
            return [d.slice(0, i).trim(), d.slice(i + 1).trim()] as const;
          })
      : Object.entries(style);
  const body = pairs.map(([k, v]) => `${k.startsWith("--") ? lit(k) : /^[a-z]+$/.test(k) ? k : camel(k)}: ${lit(v)}`).join(", ");
  return `{ ${body} } as CSSProperties`;
}

const SAFE_ATTR = /^[\w\s.,:;%#()/+\-!?=]*$/;
const SAFE_TEXT = /^[A-Za-z0-9][\w .,:;%()/+!?'’\-—–$°×]*$/;

function jsxAttr(tag: string, name: string, v: AttrVal): string | null {
  if (v === false || v === null || v === undefined) return null;
  const n = jsxName(tag, name);
  if (v === true) return n;
  if (name === "style") return `${n}={${styleObject(String(v))}}`;
  if (typeof v === "number") return `${n}={${v}}`;
  return SAFE_ATTR.test(v) ? `${n}="${v}"` : `${n}={${lit(v)}}`;
}

function jsxText(s: string): string {
  return SAFE_TEXT.test(s) && !/\s$/.test(s) ? s : `{${lit(s)}}`;
}

export function toJsx(k: Kid, indent = 0, extraRootAttrs: string[] = []): string {
  const pad = " ".repeat(indent);
  return flat([k])
    .map((n, idx) => {
      if (typeof n === "string") return pad + jsxText(n);
      const attrs = [...(idx === 0 ? extraRootAttrs : []), ...Object.entries(n.attrs).map(([name, v]) => jsxAttr(n.tag, name, v))].filter(Boolean) as string[];
      const open = `<${n.tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
      const kids = flat(n.kids);
      if (!kids.length) return `${pad}${open} />`;
      if (kids.length === 1 && typeof kids[0] === "string" && open.length + kids[0].length + indent < 110)
        return `${pad}${open}>${jsxText(kids[0])}</${n.tag}>`;
      return `${pad}${open}>\n${kids.map((c) => toJsx(c, indent + 2)).join("\n")}\n${pad}</${n.tag}>`;
    })
    .join("\n");
}

/* ------------------------------------------------------------ behaviour source */

/** Keeps «type» markers for TypeScript output. */
export function tsSource(src: string): string {
  return src.replace(/«([^»]*)»/g, "$1");
}
/** Drops «type» markers for plain JS output. */
export function jsSource(src: string): string {
  return src.replace(/«[^»]*»/g, "");
}

/** Helper snippets a piece can opt into; each is a few lines inside `run`. */
export const HELPERS = {
  base: `const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s«: string») => root.querySelector(s) «as HTMLElement»;
  const $$ = (s«: string») => Array.from(root.querySelectorAll«<HTMLElement>»(s));
  const cleanups«: (() => void)[]» = [];
  const on = (el«: EventTarget», type«: string», fn«: (e: any) => void», opt«?: AddEventListenerOptions») => {
    el.addEventListener(type, fn, opt);
    cleanups.push(() => el.removeEventListener(type, fn, opt));
  };`,
  loop: `/* Runs frame(time, dt) while the section is on screen and the tab is visible. */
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
} as const;
export type HelperName = keyof typeof HELPERS;

/* ------------------------------------------------------------ pieces */

export type OptValue = string | number | boolean;

export interface Piece {
  key: string;
  /** PascalCase component name for the React download. */
  component: string;
  /** Root class; every selector in `css` is scoped under it. */
  root: string;
  tag: "section" | "footer" | "header";
  rootAttrs?: (v: ControlValues) => Attrs;
  css: string;
  vars: (v: ControlValues) => Record<string, string>;
  markup: (v: ControlValues) => Kid[];
  /** Values the behaviour reads; read live, so they can change without a re-run. */
  opts: (v: ControlValues) => Record<string, OptValue>;
  /** TypeScript shape of opts (without the preview-only `demo` flag). */
  optsType: string;
  helpers: HelperName[];
  /** Body of run(root, o). Must end by returning a cleanup function. */
  script: string;
  /** Card mode renders the section at this layout width, scaled into the thumbnail. */
  card: { width: number; offsetY?: number };
}

function runSource(p: Piece): string {
  const helpers = ["base" as HelperName, ...p.helpers.filter((x) => x !== "base")].map((k) => "  " + HELPERS[k]).join("\n");
  return `function run(root«: HTMLElement», o«: Opts»)«: () => void» {
${helpers}
${p.script.replace(/^\n+|\s+$/g, "")}
}`;
}

/** Plain JS source of the behaviour, as an expression. Used by the preview and the HTML download. */
export function runJs(p: Piece): string {
  return jsSource(runSource(p));
}

function tplLiteral(s: string): string {
  return "`" + s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${") + "`";
}

function cssText(p: Piece): string {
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
  // Insert the stylesheet as the first child of the root element.
  const lines = jsx.split("\n");
  lines.splice(1, 0, "      <style>{CSS}</style>");
  return `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/* ${p.component}: an original DesignLike section. Copy inside is sample copy for a fictional brand. */

const CSS = ${tplLiteral(cssText(p))};

type Opts = ${p.optsType};

const OPTIONS: Opts = ${optsLiteral(p.opts(v), "")};

${tsSource(runSource(p))}

export default function ${p.component}() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return run(el, OPTIONS);
  }, []);

  return (
${lines.join("\n")}
  );
}
`;
}

export function generateHtml(p: Piece, v: ControlValues): string {
  return `<!-- ${p.component}: an original DesignLike section. Paste where the section belongs. -->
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
    run(el, OPTIONS);
  });
})();
</script>
`;
}

/* ------------------------------------------------------------ entries */

export type EntryMeta = Omit<LibraryEntry, "key" | "generate" | "dependencies" | "install" | "usage" | "browserNotes"> &
  Partial<Pick<LibraryEntry, "usage" | "browserNotes" | "install">>;

export function sectionEntry(p: Piece, meta: EntryMeta): LibraryEntry {
  return {
    key: p.key,
    generate: (v) => {
      const values = { ...defaultsOf(meta.controls), ...v };
      const out: GeneratedCode = { react: generateReact(p, values), html: generateHtml(p, values) };
      return out;
    },
    dependencies: [],
    install: meta.install ?? ["No packages needed: React 18+ for the component, or drop the HTML file into any page."],
    usage:
      meta.usage ??
      `import ${p.component} from "./${p.key}";\n\nexport default function Page() {\n  return <${p.component} />;\n}`,
    browserNotes:
      meta.browserNotes ??
      "Evergreen browsers (Chrome, Edge, Safari 16+, Firefox 110+). Uses container queries, so the layout responds to the width of its parent, not just the window.",
    ...meta,
  };
}

/* ------------------------------------------------------------ value readers */

export { defaultsOf };
export type { ControlDef, ControlValues };

/** Shared font stacks for generated CSS. */
export const FONT = {
  display: `var(--font-display, "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif)`,
  sans: `var(--font-sans, "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif)`,
  mono: `var(--font-mono, "JetBrains Mono", ui-monospace, monospace)`,
  serif: `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`,
};
