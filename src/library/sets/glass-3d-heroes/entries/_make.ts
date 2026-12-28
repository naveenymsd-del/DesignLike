/**
 * Builds LibraryEntry objects for the glass 3D heroes set. Every piece is an
 * engine (../engines/<key>.ts) exporting `markup(o)` (pure, server-safe HTML
 * string) and `mount(root, o)` (behaviour). The generated React and HTML embed
 * that exact source (../sources/<key>.ts): the markup is rendered up front (so
 * the headline is in the server HTML) and mount() brings it to life.
 *
 * These pieces are built around rendered media (video loops, posters and photo
 * cut-outs). The downloads reference them through the `assetBase` option; the
 * buyer hosts the files (see MEDIA_NOTE).
 */
import type { ControlDef, ControlValues, LibraryEntry, Price, ThemeTone } from "@/types/catalog";
import { html, lit, n } from "@/library/entries/_shared";

export type EngineOptions = Record<string, string | number | boolean>;

/** The shared asset-base control. Every piece reads its media from this folder. */
export const assetBaseControl: ControlDef = {
  name: "assetBase",
  label: "Media folder (URL or path)",
  type: "text",
  default: "/media/abstract",
  maxLength: 200,
};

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

export interface GlassSpec {
  key: string;
  name: string;
  component: string;
  group: "hero" | "section";
  summary: string;
  description: string;
  controls: ControlDef[];
  source: { ts: string; js: string };
  /** The engine's pure markup function, called at generation time for the HTML file. */
  markup: (o: never) => string;
  /** Files the piece reads from assetBase, listed in the README note. */
  media: string[];
  /** Google Fonts css2 family query. */
  fonts?: string;
  /** CSS height of the section box, e.g. "100svh" or "auto" for a long page. */
  height: string;
  minHeight: number;
  /** Accessible name of the section landmark. */
  label: string;
  pageBackground: string;
  accessibility: string;
  tags: string[];
  tier: "free" | "premium";
  price?: Price;
  tone: ThemeTone;
  featured?: boolean;
  notes?: string;
}

function mediaNote(spec: GlassSpec): string {
  return `Media: this piece streams its video and images from OPTIONS.assetBase (default "/media/abstract"). Host these files yourself (for Next.js, put them in public/media/abstract) or point assetBase at your CDN folder: ${spec.media.join(", ")}. Missing files fall back to a painted gradient, so the layout never breaks.`;
}

export function makeEntry(spec: GlassSpec): LibraryEntry {
  const fontHref = spec.fonts ? `https://fonts.googleapis.com/css2?${spec.fonts}&display=swap` : "";
  const label = html(spec.label);
  const note = mediaNote(spec);
  const auto = spec.height === "auto";
  const generate = (values: ControlValues) => {
    const o = { ...readOptions(spec.controls, values), card: false, embedded: false };
    const markup = (spec.markup as (o: EngineOptions) => string)(o);
    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/*
 * ${spec.component}: an original DesignLike piece. All copy, names and figures are sample content for a fictional brand.
 * ${note}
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
}    return mount(root, OPTIONS);
  }, []);

  return (
    <section
      ref={ref}
      aria-label=${JSON.stringify(spec.label.replace(/"/g, "'"))}
      className={className}
      style={{ position: "relative", width: "100%", ${auto ? "" : `height: ${lit(spec.height)}, `}minHeight: ${spec.minHeight}, ${auto ? "" : `overflow: "hidden", `}...style }}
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
${fontHref ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="${html(fontHref)}" />\n` : ""}<style>
  html, body { margin: 0; background: ${spec.pageBackground}; }
  #${spec.key} { position: relative; width: 100%; ${auto ? "" : `height: ${spec.height}; overflow: hidden; `}min-height: ${spec.minHeight}px; }
</style>
</head>
<body>
<!-- ${html(spec.name)}: an original DesignLike piece. All copy, names and figures are sample content for a fictional brand. -->
<!-- ${html(note)} -->
<section id="${spec.key}" aria-label="${label}">${markup}</section>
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
    group: spec.group,
    summary: spec.summary,
    description: spec.description,
    controls: spec.controls,
    generate,
    dependencies: [],
    install: ["No packages needed: copy the component file into your project.", `Host the media files (${spec.media.length}) next to your site and set OPTIONS.assetBase to their folder.`],
    usage: `import ${spec.component} from "./${spec.key}";\n\nexport default function Page() {\n  return <${spec.component} />;\n}\n\nEvery control value lives in OPTIONS at the top of the file.\n\n${note}`,
    accessibility: spec.accessibility,
    browserNotes: [
      "Works in all current browsers with no dependencies. Videos are muted, inline and looped; they play only while on screen and in a visible tab.",
      fontHref ? "Display fonts come from Google Fonts (loaded at runtime); local look-alikes are in each font stack, so it still reads well if the import is blocked." : "",
      "Layout responds to the width of its own box (container queries), not just the window.",
      note,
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

export const GLASS_ACCESSIBILITY_BASE =
  "prefers-reduced-motion keeps the video on its rendered poster frame and shows the finished layout with no entrance, drift or parallax. A visible Pause motion button (aria-pressed) stops the loop and every ambient animation (WCAG 2.2.2). The video pauses off-screen and in background tabs and is hidden from assistive tech. Every link and button is a real anchor or button with a visible focus ring. Text meets WCAG AA contrast at the default palette: a scrim sits behind all copy over video, and narrow screens recompose the copy under the subject on a solid fade.";
