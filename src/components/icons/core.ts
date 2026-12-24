/**
 * Quire icon engine. Every icon is described once as a list of hand-drawn parts on
 * a 24 × 24 grid; this module turns that description into a neutral SVG tree that
 * both the React components and the raw SVG / ZIP exporter render. One source, so
 * the component in the app and the file a designer downloads can never disagree.
 *
 * Server-safe: no hooks, no DOM.
 */

export const ICON_CATEGORIES = [
  "arrows",
  "interface",
  "actions",
  "status",
  "files",
  "media",
  "communication",
  "commerce",
  "people",
  "security",
  "design",
  "devices",
  "time",
] as const;
export type IconCategory = (typeof ICON_CATEGORIES)[number];

export const ICON_CATEGORY_LABELS: Record<IconCategory, string> = {
  arrows: "Arrows",
  interface: "Interface",
  actions: "Actions",
  status: "Status",
  files: "Files",
  media: "Media",
  communication: "Communication",
  commerce: "Commerce",
  people: "People",
  security: "Security",
  design: "Design tools",
  devices: "Devices",
  time: "Time & weather",
};

/**
 * How a part behaves in each style.
 * - `line` (default): stroked in outline and in solid.
 * - `body`: a closed silhouette. Stroked in outline, filled in solid.
 * - `cut`: a detail that sits inside a body. Stroked in outline, knocked out of the fill in solid.
 */
export type PartKind = "line" | "body" | "cut";

export interface PartSpec {
  d: string;
  k?: PartKind;
  /** A dot: drawn as a zero-length round-capped stroke, one third heavier than the line weight. */
  pip?: boolean;
  /** Animation group (animated icons only). Wraps the part in <g class="dla-g-{g}">. */
  g?: string;
  /** Normalise the path length to 1 so a draw-on animation can use stroke-dashoffset. */
  pl?: boolean;
}
export type Part = string | PartSpec;

export interface IconDef {
  /** kebab-case, unique */
  name: string;
  category: IconCategory;
  tags: string[];
  parts: Part[];
  /** Optional hand-tuned solid drawing when the derived one is not right (e.g. detached badges). */
  solid?: Part[];
}

export type IconVariant = "outline" | "solid";

/* ------------------------------------------------------------------ */
/* Geometry helpers. They only format numbers; the drawing is ours.     */
/* ------------------------------------------------------------------ */

/** Format a number for path data: at most two decimals, no trailing zeros, no leading zero. */
export function f(v: number): string {
  const r = Math.round(v * 100) / 100;
  const s = (Object.is(r, -0) ? 0 : r).toString();
  return s.replace(/^(-?)0\./, "$1.");
}

/** A full circle as two arcs. */
export function circle(cx: number, cy: number, r: number): string {
  return `M${f(cx + r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 1-${f(2 * r)} 0 ${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0Z`;
}

/** A rectangle with circular corners of radius r. */
export function rect(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  if (rr <= 0) return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  return (
    `M${f(x + rr)} ${f(y)}h${f(w - 2 * rr)}a${f(rr)} ${f(rr)} 0 0 1 ${f(rr)} ${f(rr)}v${f(h - 2 * rr)}` +
    `a${f(rr)} ${f(rr)} 0 0 1-${f(rr)} ${f(rr)}h${f(-(w - 2 * rr))}a${f(rr)} ${f(rr)} 0 0 1-${f(rr)}-${f(rr)}` +
    `v${f(-(h - 2 * rr))}a${f(rr)} ${f(rr)} 0 0 1 ${f(rr)}-${f(rr)}Z`
  );
}

type Pt = readonly [number, number] | readonly [number, number, number];

/**
 * A closed polygon whose corners are softened by a circular arc of radius r (the
 * Quire soft-corner rule). Each corner is replaced by an arc tangent to both edges.
 */
export function roundPoly(points: readonly Pt[], r: number): string {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const v1x = p0[0] - p1[0];
    const v1y = p0[1] - p1[1];
    const v2x = p2[0] - p1[0];
    const v2y = p2[1] - p1[1];
    const l1 = Math.hypot(v1x, v1y);
    const l2 = Math.hypot(v2x, v2y);
    const cos = (v1x * v2x + v1y * v2y) / (l1 * l2);
    const angle = Math.acos(Math.max(-1, Math.min(1, cos)));
    const cr = p1.length === 3 ? p1[2] : r;
    if (cr <= 0) {
      d += `${i === 0 ? "M" : "L"}${f(p1[0])} ${f(p1[1])}`;
      continue;
    }
    const t = Math.min(cr / Math.tan(angle / 2), l1 / 2, l2 / 2);
    const rr = t * Math.tan(angle / 2);
    const ax = p1[0] + (v1x / l1) * t;
    const ay = p1[1] + (v1y / l1) * t;
    const bx = p1[0] + (v2x / l2) * t;
    const by = p1[1] + (v2y / l2) * t;
    const cross = v1x * v2y - v1y * v2x;
    const sweep = cross < 0 ? 1 : 0;
    d += `${i === 0 ? "M" : "L"}${f(ax)} ${f(ay)}A${f(rr)} ${f(rr)} 0 0 ${sweep} ${f(bx)} ${f(by)}`;
  }
  return d + "Z";
}

/** A dot. Use with `{ d: pip(x, y), pip: true }`. */
export function pip(x: number, y: number): string {
  return `M${f(x)} ${f(y)}h.01`;
}

/** Points of an n-pointed star, first point straight up. */
export function starPoints(cx: number, cy: number, ro: number, ri: number, n = 5): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const r = i % 2 === 0 ? ro : ri;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

/** Quire's four-point spark: concave sides drawn as quadratic curves through the centre's pull. */
export function spark(cx: number, cy: number, r: number, pinch = 0.18): string {
  const k = r * pinch;
  return (
    `M${f(cx)} ${f(cy - r)}Q${f(cx + k)} ${f(cy - k)} ${f(cx + r)} ${f(cy)}` +
    `Q${f(cx + k)} ${f(cy + k)} ${f(cx)} ${f(cy + r)}` +
    `Q${f(cx - k)} ${f(cy + k)} ${f(cx - r)} ${f(cy)}` +
    `Q${f(cx - k)} ${f(cy - k)} ${f(cx)} ${f(cy - r)}Z`
  );
}

/** Points on a circle, angle in degrees (0 = right, clockwise in screen space). */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

/* ------------------------------------------------------------------ */
/* Neutral SVG tree                                                     */
/* ------------------------------------------------------------------ */

export type Attrs = Record<string, string | number | undefined>;
export interface SvgNode {
  tag: "path" | "g" | "mask" | "rect" | "defs";
  attrs: Attrs;
  children?: SvgNode[];
}

export const PIP_SCALE = 4 / 3;

function spec(p: Part): PartSpec {
  return typeof p === "string" ? { d: p } : p;
}

function pathNode(p: PartSpec, sw: number, extra?: Attrs): SvgNode {
  return {
    tag: "path",
    attrs: {
      d: p.d,
      ...(p.pip ? { "stroke-width": f(sw * PIP_SCALE) } : {}),
      ...(p.pl ? { pathLength: 1 } : {}),
      ...extra,
    },
  };
}

/** Group consecutive parts by animation group so CSS can target them. */
function grouped(parts: PartSpec[], render: (p: PartSpec) => SvgNode): SvgNode[] {
  const out: SvgNode[] = [];
  let current: { g: string; node: SvgNode } | null = null;
  for (const p of parts) {
    const node = render(p);
    if (!p.g) {
      current = null;
      out.push(node);
      continue;
    }
    if (current && current.g === p.g) {
      current.node.children!.push(node);
    } else {
      current = { g: p.g, node: { tag: "g", attrs: { class: `dla-g-${p.g}` }, children: [node] } };
      out.push(current.node);
    }
  }
  return out;
}

/**
 * Build the children of the <svg> element for an icon in a style.
 * Outline: every part is a stroke, nothing is filled.
 * Solid: bodies are filled; if any cut exists, a luminance mask knocks the cuts out
 * so the icon stays one colour (currentColor) and works on any background.
 */
export function buildChildren(def: Pick<IconDef, "parts" | "solid">, variant: IconVariant, sw: number, maskId: string): SvgNode[] {
  if (variant === "outline") {
    return grouped(def.parts.map(spec), (p) => pathNode(p, sw));
  }
  const parts = (def.solid ?? def.parts).map(spec);
  const hasBody = parts.some((p) => p.k === "body");
  const hasCut = parts.some((p) => p.k === "cut");
  // Line-only glyphs (arrows, chevrons) get a heavier stroke so they sit with filled neighbours.
  const lineW = hasBody ? sw : sw + 0.5;
  if (!hasCut) {
    return parts.map((p) =>
      p.k === "body"
        ? pathNode(p, sw, { fill: "currentColor" })
        : pathNode(p, lineW, p.pip ? undefined : lineW !== sw ? { "stroke-width": f(lineW) } : undefined),
    );
  }
  const maskChildren: SvgNode[] = [
    { tag: "rect", attrs: { width: 24, height: 24, fill: "#000", stroke: "none" } },
    ...parts.map((p) => {
      if (p.k === "body") return pathNode(p, sw, { fill: "#fff", stroke: "#fff" });
      if (p.k === "cut") return pathNode(p, sw, { stroke: "#000" });
      return pathNode(p, lineW, { stroke: "#fff" });
    }),
  ];
  return [
    { tag: "mask", attrs: { id: maskId, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 24, height: 24 }, children: maskChildren },
    { tag: "rect", attrs: { width: 24, height: 24, fill: "currentColor", stroke: "none", mask: `url(#${maskId})` } },
  ];
}

/** Root attributes shared by every Quire SVG. */
export function rootAttrs(size: number | string, sw: number): Attrs {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": f(sw),
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  };
}

function esc(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function attrString(a: Attrs): string {
  return Object.entries(a)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => ` ${k}="${esc(String(v))}"`)
    .join("");
}

export function serializeNodes(nodes: SvgNode[], indent = "  "): string {
  return nodes
    .map((n) =>
      n.children && n.children.length
        ? `${indent}<${n.tag}${attrString(n.attrs)}>\n${serializeNodes(n.children, indent + "  ")}\n${indent}</${n.tag}>`
        : `${indent}<${n.tag}${attrString(n.attrs)}/>`,
    )
    .join("\n");
}

export interface SvgStringOptions {
  variant?: IconVariant;
  size?: number;
  strokeWidth?: number;
  /** Replace currentColor with a fixed colour (for files opened outside a web page). */
  color?: string;
}

/** A standalone SVG document for one icon. */
export function iconToSvg(def: IconDef, opts: SvgStringOptions = {}): string {
  const variant = opts.variant ?? "outline";
  const sw = opts.strokeWidth ?? 1.5;
  const body = serializeNodes(buildChildren(def, variant, sw, `quire-${def.name}-${variant}`));
  const svg = `<svg${attrString(rootAttrs(opts.size ?? 24, sw))}>\n${body}\n</svg>\n`;
  return opts.color ? svg.replaceAll("currentColor", opts.color) : svg;
}

/** PascalCase component name for an icon, e.g. "arrow-up-right" -> "IconArrowUpRight". */
export function componentName(name: string, prefix = "Icon"): string {
  return prefix + name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
}

const JSX_ATTR: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  class: "className",
};

function jsxNodes(nodes: SvgNode[], indent: string): string {
  return nodes
    .map((n) => {
      const attrs = Object.entries(n.attrs)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => ` ${JSX_ATTR[k] ?? k}=${typeof v === "number" ? `{${v}}` : `"${esc(String(v))}"`}`)
        .join("");
      return n.children && n.children.length
        ? `${indent}<${n.tag}${attrs}>\n${jsxNodes(n.children, indent + "  ")}\n${indent}</${n.tag}>`
        : `${indent}<${n.tag}${attrs} />`;
    })
    .join("\n");
}

/** A self-contained React component (TSX) for one icon, for people who don't install the package. */
export function iconToJsx(def: IconDef, opts: { variant?: IconVariant; strokeWidth?: number } = {}): string {
  const variant = opts.variant ?? "outline";
  const sw = opts.strokeWidth ?? 1.5;
  const name = componentName(def.name) + (variant === "solid" ? "Solid" : "");
  const body = jsxNodes(buildChildren(def, variant, sw, `quire-${def.name}-${variant}`), "      ");
  return `import type { SVGProps } from "react";

export function ${name}({ size = 24, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={${f(sw)}}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
${body}
    </svg>
  );
}
`;
}
