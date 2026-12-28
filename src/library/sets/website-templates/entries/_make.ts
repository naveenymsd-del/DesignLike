/**
 * Builds LibraryEntry objects for the website templates set. Every template is
 * an engine (../engines/<key>.ts) exporting `markup(o)` (pure, server-safe HTML
 * string) and `mount(root, o)` (behaviour). The generated React and HTML embed
 * that exact source (../sources/<key>.ts): the markup is rendered up front, so
 * the whole page is in the server HTML, and mount() adds the motion.
 *
 * Photos are Pexels hotlinks (pexels.com/license: free for commercial use, no
 * attribution required). Each download lists them in a CREDITS note. The live
 * preview reads a local mirror instead (public/media/websites, filled by
 * ../fetch-media.mjs) because the DesignLike site's CSP only allows its own
 * images and fonts.
 */
import type { ControlDef, ControlValues, LibraryEntry, Price, ThemeTone } from "@/types/catalog";
import { html, lit, n } from "@/library/entries/_shared";

export type EngineOptions = Record<string, string | number | boolean>;

/** Local mirror of the photos and fonts, used only by the live preview. */
export const PREVIEW_MEDIA = "/media/websites";

/** The shared custom-cursor switch. */
export const cursorControl: ControlDef = { name: "cursor", label: "Custom cursor (mouse only)", type: "toggle", default: true };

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

export interface TemplateSpec {
  key: string;
  name: string;
  component: string;
  summary: string;
  description: string;
  controls: ControlDef[];
  source: { ts: string; js: string };
  /** The engine's pure markup function, called at generation time for the HTML file. */
  markup: (o: never) => string;
  /** Pexels photo ids the page uses, listed in the CREDITS note. */
  photos: string[];
  /** Google Fonts css2 family query. */
  fonts: string;
  /** Accessible name of the page landmark. */
  label: string;
  pageBackground: string;
  accessibility: string;
  tags: string[];
  price: Price;
  tone: ThemeTone;
  featured?: boolean;
  notes?: string;
}

function credits(spec: TemplateSpec): string[] {
  return [
    `CREDITS: photos from Pexels (https://www.pexels.com/license/ : free for commercial use, no attribution required). They are hotlinked from images.pexels.com; download them or swap in your own photos before launch.`,
    ...spec.photos.map((id) => `https://www.pexels.com/photo/${id}/`),
    `Fonts: Google Fonts (SIL Open Font License).`,
    `All business names, people, prices, addresses and reviews are sample content for a fictional business.`,
  ];
}

export function makeEntry(spec: TemplateSpec): LibraryEntry {
  const fontHref = `https://fonts.googleapis.com/css2?${spec.fonts}&display=swap`;
  const credit = credits(spec);
  const generate = (values: ControlValues) => {
    const o = { ...readOptions(spec.controls, values), card: false, embedded: false, media: "" };
    const markup = (spec.markup as (o: EngineOptions) => string)(o);
    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/*
 * ${spec.component}: a complete landing page template from DesignLike.
 * Every option lives in OPTIONS below. Fonts load from Google Fonts at runtime; with
 * next/font, load the same families and delete FONT_HREF.
 *
${credit.map((l) => ` * ${l.replace(/\*\//g, "* /")}`).join("\n")}
 */
const FONT_HREF = ${lit(fontHref)};

${spec.source.ts}
const OPTIONS: Opts = ${literal(o, "")};

const MARKUP = markup(OPTIONS);

export default function ${spec.component}({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (!document.querySelector(\`link[href="\${FONT_HREF}"]\`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = FONT_HREF;
      document.head.appendChild(link);
    }
    return mount(root, OPTIONS);
  }, []);

  return (
    <main
      ref={ref}
      aria-label=${JSON.stringify(spec.label.replace(/"/g, "'"))}
      className={className}
      style={{ position: "relative", width: "100%", ...style }}
      dangerouslySetInnerHTML={{ __html: MARKUP }}
    />
  );
}
`;
    const call = `mount(document.getElementById(${lit(spec.key)}), ${literal(o, "")});`;
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${html(spec.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${html(fontHref)}" />
<style>
  html, body { margin: 0; background: ${spec.pageBackground}; }
  #${spec.key} { position: relative; width: 100%; }
</style>
</head>
<body>
<!-- ${html(spec.name)}: a complete landing page template from DesignLike. -->
<!--
${credit.map((l) => html(l)).join("\n")}
-->
<main id="${spec.key}" aria-label="${html(spec.label)}">${markup}</main>
<script>
(() => {
${spec.source.js}
${call}
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  };

  return {
    key: spec.key,
    name: spec.name,
    group: "website",
    summary: spec.summary,
    description: spec.description,
    controls: spec.controls,
    generate,
    dependencies: [],
    install: [
      "No packages needed: copy the component file into your project (or open the HTML file as it is).",
      "Swap the Pexels photos for your own before launch; the CREDITS note at the top of the file lists every one.",
    ],
    usage: `import ${spec.component} from "./${spec.key}";\n\nexport default function Page() {\n  return <${spec.component} />;\n}\n\nThe component is the whole page: navigation, hero, every section and the footer. Every option lives in OPTIONS at the top of the file; copy, prices and photo ids are plain strings inside markup().`,
    accessibility: spec.accessibility,
    browserNotes: [
      "Works in all current browsers with no dependencies. Layout responds to the width of its own box (container queries), so it adapts from phones to wide desktops.",
      "Display fonts come from Google Fonts (loaded at runtime); local look-alikes are in each font stack.",
      "The custom cursor runs only with a mouse or trackpad and never with reduced motion; touch devices keep their native behaviour.",
      "Forms are sample forms: they never submit and say so. Connect them to your own service.",
      spec.notes ?? "",
    ]
      .filter(Boolean)
      .join(" "),
    tags: spec.tags,
    tier: "premium",
    price: spec.price,
    tone: spec.tone,
    featured: spec.featured,
  };
}

export const TEMPLATE_ACCESSIBILITY_BASE =
  "Landmarks (header, nav, main sections, footer) and one h1. Every control is a real link or button with a visible focus ring, and hover states have matching keyboard focus states. Photos have alt text; decorative art is hidden from screen readers. prefers-reduced-motion shows a still, complete page: no entrance, no custom cursor, no counters (final figures shown). Body text meets WCAG 2.2 AA contrast at the default palette, and accent colours you pick are darkened automatically where they are used as text.";
