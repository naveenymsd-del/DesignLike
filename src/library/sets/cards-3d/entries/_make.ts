/**
 * Builds LibraryEntry objects for this set. Every piece is an "engine"
 * (../engines/<key>.ts) with a `mount(root, options[, THREE])` function; the
 * generated React and HTML embed that exact source (../sources/<key>.ts) and
 * call it with the current control values.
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

export interface SetEntrySpec {
  key: string;
  name: string;
  component: string;
  group: "card" | "three-d";
  summary: string;
  description: string;
  controls: ControlDef[];
  source: { ts: string; js: string };
  /** CSS height of the component box in the generated code. */
  height: number;
  /** Background behind the component box in the HTML file. */
  pageBackground: string;
  usage: string;
  accessibility: string;
  tags: string[];
  tier: "free" | "premium";
  price?: Price;
  tone: ThemeTone;
  featured?: boolean;
  /** Extra browser notes. */
  notes?: string;
}

export function makeEntry(spec: SetEntrySpec): LibraryEntry {
  const three = spec.group === "three-d";
  const title = html(spec.name);
  const generate = (values: ControlValues) => {
    const o = { ...readOptions(spec.controls, values), card: false };
    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";
${three ? `import * as THREE from "three";\nimport type * as T from "three";\n` : ""}
${spec.source.ts}
const OPTIONS: Opts = ${literal(o, "")};

export function ${spec.component}({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return mount(root, OPTIONS${three ? ", THREE" : ""});
  }, []);

  return <div ref={ref} className={className} style={{ position: "relative", width: "100%", height: ${spec.height}, overflow: "hidden", ...style }} />;
}
`;
    const script = three
      ? `<script type="module">
import * as THREE from "${THREE_CDN}";

${spec.source.js}
mount(document.getElementById("${spec.key}"), ${literal(o, "")}, THREE);
</script>`
      : `<script>
(() => {
${spec.source.js}
mount(document.getElementById("${spec.key}"), ${literal(o, "")});
})();
</script>`;
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  html, body { margin: 0; min-height: 100%; background: ${spec.pageBackground}; }
  #${spec.key} { position: relative; width: 100%; height: max(${spec.height}px, 100vh); overflow: hidden; }
</style>
</head>
<body>
<div id="${spec.key}"></div>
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
    dependencies: three ? [{ name: "three", version: `^${THREE_VERSION}`, why: "WebGL renderer, physically based materials and the prefiltered studio environment for reflections." }] : [],
    install: three ? ["npm install three", "npm install -D @types/three"] : ["No packages needed: copy the component file into your project."],
    usage: spec.usage,
    accessibility: spec.accessibility,
    browserNotes: three
      ? `Needs WebGL 2 (all current browsers). Without WebGL it shows a still gradient with a note. The HTML version imports three ${THREE_VERSION} as an ES module from ${THREE_CDN}; self-host that file if your CSP blocks unpkg.${spec.notes ? ` ${spec.notes}` : ""}`
      : `Works in all current browsers with no dependencies.${spec.notes ? ` ${spec.notes}` : ""}`,
    tags: spec.tags,
    tier: spec.tier,
    price: spec.price,
    tone: spec.tone,
    featured: spec.featured,
  };
}

export const CARD_ACCESSIBILITY_BASE =
  "Respects prefers-reduced-motion with a finished still state. Animation pauses off-screen and in background tabs.";
