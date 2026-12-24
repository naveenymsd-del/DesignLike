import { clamp, normalizeHex, rgba, round } from "../_kit/color";
import { linearGradientPoints } from "../gradient-studio/generate";

export type PatternKind = "dots" | "polka" | "grid" | "stripes" | "checker" | "zigzag" | "triangles" | "isometric";

export interface PatternState {
  kind: PatternKind;
  size: number; // tile size in px
  thickness: number; // dot radius / line width / stripe width in px
  angle: number; // deg, stripes only
  fg: string;
  fgAlpha: number;
  bg: string;
}

export const PATTERN_KINDS: ReadonlyArray<{ value: PatternKind; label: string }> = [
  { value: "dots", label: "Dots" },
  { value: "polka", label: "Polka" },
  { value: "grid", label: "Grid" },
  { value: "stripes", label: "Stripes" },
  { value: "checker", label: "Checker" },
  { value: "zigzag", label: "Zigzag" },
  { value: "triangles", label: "Triangles" },
  { value: "isometric", label: "Isometric" },
];

/** Which controls apply to which pattern (so no control is ever inert). */
export const USES_THICKNESS: ReadonlySet<PatternKind> = new Set(["dots", "polka", "grid", "stripes"]);
export const USES_ANGLE: ReadonlySet<PatternKind> = new Set(["stripes"]);

interface Stop {
  color: string; // css colour
  hex: string; // for SVG
  opacity: number;
  at: number; // %
}

interface Layer {
  image: string;
  position?: [number, number];
}

export interface PatternParts {
  layers: Layer[];
  /** Tile size; null = gradient fills the element (repeating gradients). */
  tile: [number, number] | null;
  /** SVG tile (w×h) used for export, drawn on top of the background colour. */
  svgTile: { w: number; h: number; defs: string; body: string; transform?: string };
}

const px = (n: number) => (n === 0 ? "0" : `${round(n, 2)}px`);
const fmt = (n: number) => String(round(n, 2));

function fill(hex: string, alpha: number) {
  return alpha >= 1 ? `fill="${hex}"` : `fill="${hex}" fill-opacity="${round(alpha, 3)}"`;
}

/**
 * A CSS linear-gradient layer and its exact SVG equivalent inside a w×h tile
 * (userSpaceOnUse gradient along the CSS gradient line).
 */
function linearLayer(id: string, angle: number, stops: Stop[], w: number, h: number, position: [number, number] = [0, 0]) {
  const image = `linear-gradient(${fmt(angle)}deg, ${stops.map((s) => `${s.color} ${fmt(s.at)}%`).join(", ")})`;
  const p = linearGradientPoints(angle, w, h);
  const defs =
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${fmt(p.x0)}" y1="${fmt(p.y0)}" x2="${fmt(p.x1)}" y2="${fmt(p.y1)}">` +
    stops.map((s) => `<stop offset="${round(s.at / 100, 4)}" stop-color="${s.hex}" stop-opacity="${round(s.opacity, 3)}"/>`).join("") +
    `</linearGradient>`;
  // Background-position shifts the layer; draw wrapped copies so the tile stays seamless.
  const ox = ((position[0] % w) + w) % w;
  const oy = ((position[1] % h) + h) % h;
  const copies: string[] = [];
  for (const dx of [ox - w, ox]) {
    for (const dy of [oy - h, oy]) {
      copies.push(`<rect x="0" y="0" width="${fmt(w)}" height="${fmt(h)}" fill="url(#${id})" transform="translate(${fmt(dx)} ${fmt(dy)})"/>`);
    }
  }
  return { layer: { image, position } as Layer, defs, body: copies.join("") };
}

export function buildPattern(s: PatternState): PatternParts {
  const size = Math.max(2, s.size);
  const t = clamp(s.thickness, 0.5, size);
  const hex = normalizeHex(s.fg) ?? "#000000";
  const fg = rgba(hex, s.fgAlpha);
  const on = (at: number): Stop => ({ color: fg, hex, opacity: s.fgAlpha, at });
  const off = (at: number): Stop => ({ color: "transparent", hex, opacity: 0, at });
  const f = fill(hex, s.fgAlpha);

  switch (s.kind) {
    case "dots": {
      const r = Math.min(t, size / 2);
      return {
        layers: [{ image: `radial-gradient(circle at center, ${fg} ${px(r)}, transparent ${px(r + 0.5)})` }],
        tile: [size, size],
        svgTile: { w: size, h: size, defs: "", body: `<circle cx="${fmt(size / 2)}" cy="${fmt(size / 2)}" r="${fmt(r)}" ${f}/>` },
      };
    }
    case "polka": {
      const r = Math.min(t, size / 4);
      const image = `radial-gradient(circle at center, ${fg} ${px(r)}, transparent ${px(r + 0.5)})`;
      const h = size / 2;
      return {
        layers: [{ image }, { image, position: [h, h] }],
        tile: [size, size],
        svgTile: {
          w: size,
          h: size,
          defs: "",
          body: [
            [h, h],
            [0, 0],
            [size, 0],
            [0, size],
            [size, size],
          ]
            .map(([cx, cy]) => `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" ${f}/>`)
            .join(""),
        },
      };
    }
    case "grid":
      return {
        layers: [
          { image: `linear-gradient(180deg, ${fg} ${px(t)}, transparent ${px(t)})` },
          { image: `linear-gradient(90deg, ${fg} ${px(t)}, transparent ${px(t)})` },
        ],
        tile: [size, size],
        svgTile: {
          w: size,
          h: size,
          defs: "",
          body: `<rect x="0" y="0" width="${fmt(size)}" height="${fmt(t)}" ${f}/><rect x="0" y="0" width="${fmt(t)}" height="${fmt(size)}" ${f}/>`,
        },
      };
    case "stripes": {
      const w = Math.min(t, size);
      return {
        layers: [
          {
            image: `repeating-linear-gradient(${fmt(s.angle)}deg, ${fg} 0, ${fg} ${px(w)}, transparent ${px(w)}, transparent ${px(size)})`,
          },
        ],
        tile: null,
        svgTile: {
          w: size,
          h: size,
          defs: "",
          body: `<rect x="0" y="0" width="${fmt(size)}" height="${fmt(w)}" ${f}/>`,
          transform: s.angle % 360 === 0 ? undefined : `rotate(${fmt(s.angle)})`,
        },
      };
    }
    case "checker": {
      const h = size / 2;
      return {
        layers: [{ image: `conic-gradient(${fg} 0 25%, transparent 0 50%, ${fg} 0 75%, transparent 0 100%)` }],
        tile: [size, size],
        svgTile: {
          w: size,
          h: size,
          defs: "",
          body: `<rect x="${fmt(h)}" y="0" width="${fmt(h)}" height="${fmt(h)}" ${f}/><rect x="0" y="${fmt(h)}" width="${fmt(h)}" height="${fmt(h)}" ${f}/>`,
        },
      };
    }
    case "zigzag": {
      const h = size / 2;
      const tri = (a: number) => `linear-gradient(${a}deg, ${fg} 25%, transparent 25%)`;
      return {
        layers: [
          { image: tri(135), position: [-h, 0] },
          { image: tri(225), position: [-h, 0] },
          { image: tri(315) },
          { image: tri(45) },
        ],
        tile: [size, size],
        svgTile: {
          w: size,
          h: size,
          defs: "",
          body:
            `<polygon points="0,0 ${fmt(size)},0 ${fmt(h)},${fmt(h)}" ${f}/>` +
            `<polygon points="0,${fmt(h)} ${fmt(h)},${fmt(size)} 0,${fmt(size)}" ${f}/>` +
            `<polygon points="${fmt(size)},${fmt(h)} ${fmt(size)},${fmt(size)} ${fmt(h)},${fmt(size)}" ${f}/>`,
        },
      };
    }
    case "triangles":
      return {
        layers: [{ image: `linear-gradient(45deg, ${fg} 50%, transparent 50%)` }],
        tile: [size, size],
        svgTile: { w: size, h: size, defs: "", body: `<polygon points="0,0 0,${fmt(size)} ${fmt(size)},${fmt(size)}" ${f}/>` },
      };
    case "isometric": {
      const w = size;
      const h = round(size * 1.75, 2);
      const half: [number, number] = [w / 2, h / 2];
      const edge = [on(0), on(12), off(12.5), off(87), on(87.5), on(100)];
      const shadeAlpha = s.fgAlpha * 0.5;
      const shade = (at: number): Stop => ({ color: rgba(hex, shadeAlpha), hex, opacity: shadeAlpha, at });
      const face = [shade(0), shade(25), off(25.5), off(75), shade(75), shade(100)];
      const parts = [
        linearLayer("iso0", 30, edge, w, h),
        linearLayer("iso1", 150, edge, w, h),
        linearLayer("iso2", 30, edge, w, h, half),
        linearLayer("iso3", 150, edge, w, h, half),
        linearLayer("iso4", 60, face, w, h),
        linearLayer("iso5", 60, face, w, h, half),
      ];
      return {
        layers: parts.map((p) => p.layer),
        tile: [w, h],
        // CSS paints the first layer on top; SVG paints later elements on top.
        svgTile: { w, h, defs: parts.map((p) => p.defs).join(""), body: [...parts].reverse().map((p) => p.body).join("") },
      };
    }
  }
}

export function patternCss(s: PatternState): string {
  const parts = buildPattern(s);
  const lines = [`  background-color: ${rgba(s.bg, 1)};`];
  lines.push(`  background-image:\n    ${parts.layers.map((l) => l.image).join(",\n    ")};`);
  if (parts.layers.some((l) => l.position && (l.position[0] !== 0 || l.position[1] !== 0))) {
    lines.push(`  background-position: ${parts.layers.map((l) => (l.position ? `${px(l.position[0])} ${px(l.position[1])}` : "0 0")).join(", ")};`);
  }
  if (parts.tile) lines.push(`  background-size: ${px(parts.tile[0])} ${px(parts.tile[1])};`);
  return `.pattern {\n${lines.join("\n")}\n}`;
}

/** Inline style object for the live preview (same values as the CSS output). */
export function patternStyle(s: PatternState): Record<string, string> {
  const parts = buildPattern(s);
  const style: Record<string, string> = {
    backgroundColor: rgba(s.bg, 1),
    backgroundImage: parts.layers.map((l) => l.image).join(", "),
    backgroundPosition: parts.layers.map((l) => (l.position ? `${px(l.position[0])} ${px(l.position[1])}` : "0 0")).join(", "),
  };
  if (parts.tile) style.backgroundSize = `${px(parts.tile[0])} ${px(parts.tile[1])}`;
  return style;
}

/** Standalone SVG of `width`×`height` filled with the pattern. */
export function patternSvg(s: PatternState, width: number, height: number): string {
  const { svgTile: t } = buildPattern(s);
  const bg = normalizeHex(s.bg) ?? "#ffffff";
  const transform = t.transform ? ` patternTransform="${t.transform}"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs>${t.defs}<pattern id="p" patternUnits="userSpaceOnUse" x="0" y="0" width="${fmt(t.w)}" height="${fmt(t.h)}"${transform}>${t.body}</pattern></defs>` +
    `<rect width="100%" height="100%" fill="${bg}"/><rect width="100%" height="100%" fill="url(#p)"/></svg>`
  );
}

export const PATTERN_PRESETS: ReadonlyArray<{ name: string; value: PatternState }> = [
  { name: "Blueprint grid", value: { kind: "grid", size: 24, thickness: 1, angle: 0, fg: "#ffffff", fgAlpha: 0.25, bg: "#2433ff" } },
  { name: "Polka", value: { kind: "polka", size: 32, thickness: 4, angle: 0, fg: "#c8166a", fgAlpha: 1, bg: "#fbe3ee" } },
  { name: "Candy stripes", value: { kind: "stripes", size: 28, thickness: 14, angle: 45, fg: "#ff5f6d", fgAlpha: 1, bg: "#fff2c2" } },
  { name: "Chessboard", value: { kind: "checker", size: 48, thickness: 1, angle: 0, fg: "#141620", fgAlpha: 1, bg: "#f4f6f9" } },
  { name: "Zigzag", value: { kind: "zigzag", size: 40, thickness: 1, angle: 0, fg: "#0b7a52", fgAlpha: 1, bg: "#dcf3ea" } },
  { name: "Cubes", value: { kind: "isometric", size: 40, thickness: 1, angle: 0, fg: "#2433ff", fgAlpha: 1, bg: "#e4e7ff" } },
];
