import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, lit, n, num, str } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

export const ASCII_RAMPS: Record<string, string> = {
  classic: " .,:;-=+*#%@",
  blocks: " ░▒▓█",
  binary: " .01",
  dots: " ·•●",
};

const controls: ControlDef[] = [
  {
    name: "ramp",
    label: "Character ramp",
    type: "select",
    options: [
      { value: "classic", label: "Classic ASCII" },
      { value: "blocks", label: "Shade blocks" },
      { value: "binary", label: "Binary" },
      { value: "dots", label: "Dots" },
    ],
    default: "classic",
  },
  { name: "color", label: "Glyph colour", type: "color", default: "#b8f2a0" },
  { name: "accent", label: "Accent colour", type: "color", default: "#f2b04f" },
  { name: "cellSize", label: "Cell size", type: "range", min: 8, max: 22, step: 1, default: 12, unit: "px" },
  { name: "speed", label: "Flow speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.7 },
  { name: "zoom", label: "Field scale", type: "range", min: 0.5, max: 2.5, step: 0.1, default: 1.2 },
  { name: "ripple", label: "Cursor ripple", type: "toggle", default: true },
];

const BG = "#06110b";

/**
 * Two layers of characters. Behind: a flowing plasma field with a cursor ripple,
 * drawn dim. In front: a lit, rotating sphere shaded with the same ramp, drawn
 * bright, then drawn again from a quarter-size buffer for bloom. Each row is one
 * fillText call per layer; colour comes from a single diagonal gradient.
 */
export const ENGINE = `${RGB_HELPER}

${engineOpen("mountAsciiEnvironment", "AsciiOptions")}
  const chars = Array.from(o.ramp);
  const top = chars.length - 1;
  const C1 = hexRgb(o.color);
  const C2 = hexRgb(o.accent);
  const tint = (c/*: number[]*/, a/*: number*/) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  const font = o.cellSize + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  const glow = document.createElement("canvas");
  const gctx = glow.getContext("2d");
  let cw = o.cellSize * 0.6;
  let cols = 0;
  let rows = 0;
  let rx = 0;
  let ry = 0;
  let flow = 2.4 * o.speed;
  const bgRows/*: string[]*/ = [];
  const fgRows/*: string[]*/ = [];

  function setup() {
    ctx.font = font;
    cw = ctx.measureText("M").width || o.cellSize * 0.6;
    cols = Math.ceil(w / cw) + 1;
    rows = Math.ceil(h / o.cellSize) + 1;
    glow.width = Math.max(1, Math.round(w / 4));
    glow.height = Math.max(1, Math.round(h / 4));
  }

  function step(t/*: number*/, dt/*: number*/) {
    flow += dt * o.speed;
    // The ripple follows the pointer, or drifts on its own when nobody is pointing.
    let px = cols * (0.5 + 0.34 * Math.sin(t * 0.4));
    let py = rows * (0.5 + 0.3 * Math.cos(t * 0.31));
    if (pointer.active && !reduced) {
      px = pointer.x / cw;
      py = pointer.y / o.cellSize;
    }
    const k = dt === 0 ? 1 : Math.min(1, dt * 4);
    rx += (px - rx) * k;
    ry += (py - ry) * k;
  }

  function build(t/*: number*/) {
    const ts = flow;
    const z = 60 * o.zoom;
    // Sphere in cell units; cells are taller than wide, so x is scaled by cw.
    const R = Math.min(w, h) * 0.36;
    const scx = w / 2;
    const scy = h / 2;
    const spin = flow * 0.6;
    const lx = Math.cos(t * 0.25) * 0.6;
    const ly = -0.55;
    const lz = 0.6;
    for (let y = 0; y < rows; y++) {
      let bg = "";
      let fg = "";
      const py = y * o.cellSize + o.cellSize / 2;
      const v = (y * o.cellSize) / z;
      for (let x = 0; x < cols; x++) {
        const px = x * cw + cw / 2;
        const nx = (px - scx) / R;
        const ny = (py - scy) / R;
        const r2 = nx * nx + ny * ny;
        if (r2 < 1) {
          // Lit sphere with latitude bands and a turning plasma surface.
          const nz = Math.sqrt(1 - r2);
          const lon = Math.atan2(nx, nz) + spin;
          const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
          const tex = 0.5 + 0.25 * Math.sin(lon * 3 + Math.sin(lat * 5 + ts) * 1.5) + 0.25 * Math.sin(lat * 9 - ts * 0.7);
          const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
          const rim = Math.pow(1 - nz, 3) * 0.6;
          const val = Math.min(1, diff * (0.5 + 0.7 * tex) + rim + 0.14);
          fg += chars[Math.max(0, Math.min(top, Math.round(val * top)))];
          bg += " ";
          continue;
        }
        fg += " ";
        const u = (x * cw) / z;
        let val =
          Math.sin(u + ts) +
          Math.sin(v * 1.3 - ts * 0.8) +
          Math.sin((u + v) * 0.7 + ts * 0.6) +
          Math.sin(Math.sqrt(u * u * 0.3 + v * v * 0.5) * 1.4 - ts * 1.2);
        val = val / 8 + 0.5;
        if (o.ripple) {
          const dx = (x - rx) * cw;
          const dy = (y - ry) * o.cellSize;
          const d = Math.sqrt(dx * dx + dy * dy);
          val += Math.exp(-d / 150) * 0.5 * Math.sin(d * 0.06 - t * 4);
        }
        // Keep a dark halo around the sphere so its silhouette reads.
        const halo = Math.sqrt(r2) - 1;
        if (halo < 0.25) val *= halo / 0.25;
        bg += chars[Math.max(0, Math.min(top, Math.round(val * top * 0.78)))];
      }
      bgRows[y] = bg;
      fgRows[y] = fg;
    }
  }

  function draw(t/*: number*/) {
    build(t);
    ctx.globalCompositeOperation = "source-over";
    const base = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
    base.addColorStop(0, tint(C2.map((c) => Math.round(c * 0.1)), 1));
    base.addColorStop(1, "${BG}");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const ink = ctx.createLinearGradient(0, 0, w, h);
    ink.addColorStop(0, tint(C1, 1));
    ink.addColorStop(1, tint(C2, 1));
    ctx.font = font;
    ctx.textBaseline = "top";
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.32;
    for (let y = 0; y < rows; y++) ctx.fillText(bgRows[y], 0, y * o.cellSize);
    ctx.globalAlpha = 1;
    for (let y = 0; y < rows; y++) ctx.fillText(fgRows[y], 0, y * o.cellSize);
    // Bloom: the bright layer again from a quarter-size buffer, scaled up and added.
    if (gctx) {
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.clearRect(0, 0, glow.width, glow.height);
      gctx.setTransform(glow.width / w, 0, 0, glow.height / h, 0, 0);
      gctx.font = font;
      gctx.textBaseline = "top";
      const gi = gctx.createLinearGradient(0, 0, w, h);
      gi.addColorStop(0, tint(C1, 1));
      gi.addColorStop(1, tint(C2, 1));
      gctx.fillStyle = gi;
      for (let y = 0; y < rows; y++) gctx.fillText(fgRows[y], 0, y * o.cellSize);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.85;
      ctx.drawImage(glow, -w * 0.01, -h * 0.01, w * 1.02, h * 1.02);
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = "source-over";
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }

${engineTail(2, 2.4).replace("devicePixelRatio || 1, 2)", "devicePixelRatio || 1, o.maxDpr)")}
}`;

export const OPTIONS_TYPE = `interface AsciiOptions {
  /** Characters from lightest to densest. */
  ramp: string;
  color: string;
  accent: string;
  cellSize: number;
  speed: number;
  zoom: number;
  ripple: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "ascii-environment",
  name: "ASCII environment",
  group: "background",
  summary: "A glowing ASCII planet turns over a living plasma field of characters, tinted cyan to magenta, with cursor ripples.",
  description:
    "ASCII environment renders a whole scene in characters. In front, a lit sphere turns slowly, shaded with the character ramp from its lit side to its rim, with banded, flowing surface detail and a bloom pass that makes the glyphs glow. Behind it, the background samples a flowing plasma function (four interfering sine fields) once per character cell and maps the result onto a character ramp, from empty space to the densest glyph. Each row is assembled into one string and drawn with a single fillText call, which keeps thousands of cells cheap. A single diagonal gradient tints every glyph from the glyph colour to the accent.\n\nWhen the ripple is on, a damped circular wave radiates from the pointer or touch point; with no pointer it drifts across the field on its own. Swap the ramp for shade blocks, binary or dots to change the mood without touching the motion.\n\nIt works well behind developer-tool landing pages, terminal-themed portfolios and 404 pages.",
  controls,
  generate(values) {
    const rampKey = str(values, "ramp", "classic");
    const ramp = ASCII_RAMPS[rampKey] ?? ASCII_RAMPS.classic;
    const c1 = color(values, "color", "#b8f2a0");
    const c2 = color(values, "accent", "#f2b04f");
    const cellSize = num(values, "cellSize", 12);
    const speed = num(values, "speed", 0.7);
    const zoom = num(values, "zoom", 1.2);
    const ripple = bool(values, "ripple", true);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface AsciiEnvironmentProps {
  /** Characters from lightest to densest. */
  ramp?: string;
  /** Glyph colour at the top left. */
  glyphColor?: string;
  /** Glyph colour at the bottom right. */
  accentColor?: string;
  /** Font size and row height in px. */
  cellSize?: number;
  /** Flow speed. 0 freezes the field. */
  speed?: number;
  /** Scale of the plasma pattern. */
  zoom?: number;
  /** Radiate a wave from the pointer. */
  ripple?: boolean;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function AsciiEnvironment({
  ramp = ${lit(ramp)},
  glyphColor = "${c1}",
  accentColor = "${c2}",
  cellSize = ${n(cellSize)},
  speed = ${n(speed)},
  zoom = ${n(zoom)},
  ripple = ${ripple},
  className,
}: AsciiEnvironmentProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountAsciiEnvironment(canvas, { ramp, color: glyphColor, accent: accentColor, cellSize, speed, zoom, ripple, maxDpr: 2 });
  }, [ramp, glyphColor, accentColor, cellSize, speed, zoom, ripple]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${BG}" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "pan-y" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "ASCII environment",
      BG,
      `  .ascii-environment { position: relative; height: 100%; overflow: hidden; background: ${BG}; }
  .ascii-environment canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }`,
      `<div class="ascii-environment"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountAsciiEnvironment(document.querySelector(".ascii-environment canvas"), {
  ramp: ${lit(ramp)}, color: "${c1}", accent: "${c2}", cellSize: ${n(cellSize)}, speed: ${n(speed)}, zoom: ${n(zoom)}, ripple: ${ripple}, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy ascii-environment.tsx into your components folder.", "Render <AsciiEnvironment /> inside a container with a height."],
  usage: `<AsciiEnvironment className="h-[520px] w-full" glyphColor="#b8f2a0" accentColor="#f2b04f" />`,
  accessibility:
    "The canvas is decorative (aria-hidden) and is never read out character by character. With prefers-reduced-motion it renders one still frame and ignores the pointer. The loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D text with the system monospace font, no web fonts. Works in all evergreen browsers; DPR is capped at 2.",
  tags: ["ascii", "text", "plasma", "terminal", "canvas", "cursor"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "dark",
};
