/**
 * Builds LibraryEntry objects for the editorial heroes set. Every piece is an
 * engine (../engines/<key>.ts) exporting `markup(o)` (pure, server-safe HTML
 * string) and `mount(root, o[, THREE])` (behaviour). The generated React and
 * HTML embed that exact source (../sources/<key>.ts): the markup is rendered
 * up front (so the headline is in the server HTML) and mount() brings it to life.
 */
import type { ControlDef, ControlValues, LibraryEntry, Price, ThemeTone } from "@/types/catalog";
import { html, lit, n } from "@/library/entries/_shared";

export const THREE_VERSION = "0.188.0";
const THREE_CDN = `https://unpkg.com/three@${THREE_VERSION}/build/three.module.js`;

export type EngineOptions = Record<string, string | number | boolean>;

/** Reads every control (falling back to its default) into a plain options object. */
export function readOptions(controls: ControlDef[], values: ControlValues): EngineOptions {
  const out: EngineOptions = {};
  for (const c of controls) {
    const v = values[c.name];
    switch (c.type) {
      case "range":
        out[c.name] = typeof v === "number" && Number.isFinite(v) ? Math.min(c.max, Math.max(c.min, v)) : c.default;
        break;
      case "color":
        out[c.name] = typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : c.default;
        break;
      case "select":
        out[c.name] = typeof v === "string" && c.options.some((o) => o.value === v) ? v : c.default;
        break;
      case "text":
        out[c.name] = typeof v === "string" ? v.slice(0, c.maxLength ?? 200) : c.default;
        break;
      case "toggle":
        out[c.name] = typeof v === "boolean" ? v : c.default;
        break;
    }
  }
  return out;
}

function literal(o: EngineOptions, pad: string): string {
  const lines = Object.entries(o).map(([k, v]) => `${pad}  ${k}: ${typeof v === "string" ? lit(v) : typeof v === "number" ? n(v) : String(v)},`);
  return `{\n${lines.join("\n")}\n${pad}}`;
}

export interface HeroSpec {
  key: string;
  name: string;
  component: string;
  group: "hero" | "section" | "dashboard";
  summary: string;
  description: string;
  controls: ControlDef[];
  source: { ts: string; js: string };
  /** The engine's pure markup function, called at generation time for the HTML file. */
  markup: (o: never) => string;
  three: boolean;
  /** Google Fonts css2 family query, e.g. "family=Bodoni+Moda:ital,wght@0,400;1,400". */
  fonts?: string;
  /** CSS height of the section box, e.g. "100svh". */
  height: string;
  minHeight: number;
  /** Accessible name of the section landmark. */
  label: string;
  pageBackground: string;
  usage?: string;
  accessibility: string;
  tags: string[];
  tier: "free" | "premium";
  price?: Price;
  tone: ThemeTone;
  featured?: boolean;
  notes?: string;
}

export function makeEntry(spec: HeroSpec): LibraryEntry {
  const three = spec.three;
  const fontHref = spec.fonts ? `https://fonts.googleapis.com/css2?${spec.fonts}&display=swap` : "";
  const label = html(spec.label);
  const generate = (values: ControlValues) => {
    const o = { ...readOptions(spec.controls, values), card: false };
    const markup = (spec.markup as (o: EngineOptions) => string)(o);
    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";
${three ? `import * as THREE from "three";\nimport type * as T from "three";\n` : ""}
/*
 * ${spec.component}: an original DesignLike piece. All copy, names and figures are sample content for a fictional brand.
${fontHref ? ` * Fonts: loads its Google Fonts stylesheet once at runtime. With next/font, load the same families and delete FONT_HREF.\n` : ""} */
${fontHref ? `const FONT_HREF = ${lit(fontHref)};\n\n` : ""}${spec.source.ts}
const OPTIONS: Opts = ${literal(o, "")};

const MARKUP = markup(OPTIONS);

export default function ${spec.component}({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
${
  fontHref
    ? `    if (!document.querySelector(\`link[href="\${FONT_HREF}"]\`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = FONT_HREF;
      document.head.appendChild(link);
    }
`
    : ""
}    return mount(root, OPTIONS${three ? ", THREE" : ""});
  }, []);

  return (
    <section
      ref={ref}
      aria-label=${JSON.stringify(spec.label.replace(/"/g, "'"))}
      className={className}
      style={{ position: "relative", width: "100%", height: ${lit(spec.height)}, minHeight: ${spec.minHeight}, overflow: "hidden", ...style }}
      dangerouslySetInnerHTML={{ __html: MARKUP }}
    />
  );
}
`;
    const call = `mount(document.getElementById(${lit(spec.key)}), ${literal(o, "")}${three ? ", THREE" : ""});`;
    const script = three
      ? `<script type="module">
import * as THREE from "${THREE_CDN}";

${spec.source.js}
${call}
</script>`
      : `<script>
(() => {
${spec.source.js}
${call}
})();
</script>`;
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${html(spec.name)}</title>
${fontHref ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="${html(fontHref)}" />\n` : ""}<style>
  html, body { margin: 0; background: ${spec.pageBackground}; }
  #${spec.key} { position: relative; width: 100%; height: ${spec.height}; min-height: ${spec.minHeight}px; overflow: hidden; }
</style>
</head>
<body>
<!-- ${html(spec.name)}: an original DesignLike piece. All copy, names and figures are sample content for a fictional brand. -->
<section id="${spec.key}" aria-label="${label}">${markup}</section>
${script}
</body>
</html>
`;
    return { react, html: htmlOut };
  };

  return {
    key: spec.key,
    name: spec.name,
    group: spec.group,
    summary: spec.summary,
    description: spec.description,
    controls: spec.controls,
    generate,
    dependencies: three ? [{ name: "three", version: `^${THREE_VERSION}`, why: "WebGL renderer, physically based glass and the lighting for the 3D subject." }] : [],
    install: three ? ["npm install three", "npm install -D @types/three"] : ["No packages needed: copy the component file into your project."],
    usage:
      spec.usage ??
      `import ${spec.component} from "./${spec.key}";\n\nexport default function Page() {\n  return <${spec.component} />;\n}\n\nEvery control value lives in OPTIONS at the top of the file.`,
    accessibility: spec.accessibility,
    browserNotes: [
      three
        ? `Needs WebGL (all current browsers); without it the scene keeps its painted CSS still frame and all text and buttons still work. The HTML version imports three ${THREE_VERSION} as an ES module from ${THREE_CDN}; self-host that file if your CSP blocks unpkg.`
        : "Works in all current browsers with no dependencies.",
      fontHref ? "Display fonts come from Google Fonts (loaded at runtime); local look-alikes are in each font stack, so it still reads well if the import is blocked." : "",
      "Layout responds to the width of its own box (container queries), not just the window.",
      spec.notes ?? "",
    ]
      .filter(Boolean)
      .join(" "),
    tags: spec.tags,
    tier: spec.tier,
    price: spec.price,
    tone: spec.tone,
    featured: spec.featured,
  };
}

export const HERO_ACCESSIBILITY_BASE =
  "prefers-reduced-motion shows a finished still frame with no entrance or drift. Animation pauses off-screen and in background tabs. Text meets WCAG AA contrast on its backdrop at the default palette.";
