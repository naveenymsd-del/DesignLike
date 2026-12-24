import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, n, num } from "./_shared";
import { canvasPage, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "colorA", label: "Warm colour", type: "color", default: "#ff8a5b" },
  { name: "colorB", label: "Middle colour", type: "color", default: "#e5307e" },
  { name: "colorC", label: "Cool colour", type: "color", default: "#2f4bff" },
  { name: "base", label: "Shadow colour", type: "color", default: "#0b0620" },
  { name: "speed", label: "Flow speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.7 },
  { name: "softness", label: "Softness", type: "range", min: 20, max: 140, step: 5, default: 70, unit: "px" },
  { name: "grain", label: "Film grain", type: "toggle", default: true },
];

/**
 * A domain-warped height field rendered into a small buffer. The field picks a
 * colour from a five-stop palette, and its slope lights the surface with a
 * diffuse term and a tight specular sheen, which is what makes it read as silk.
 */
export const ENGINE = `${RGB_HELPER}

function mountLiquidGradient(canvas/*: HTMLCanvasElement*/, o/*: LiquidOptions*/)/*: () => void*/ {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  // Palette: shadow, cool, middle, warm, and a peach highlight lifted from the warm colour.
  const S0 = hexRgb(o.base);
  const S1 = hexRgb(o.colorC);
  const S2 = hexRgb(o.colorB);
  const S3 = hexRgb(o.colorA);
  const S4 = S3.map((c) => Math.round(c + (255 - c) * 0.55));
  const stops = [S0, S1, S2, S3, S4];
  const pos = [0, 0.3, 0.55, 0.8, 1];
  const PAL = 256;
  const pal = new Float32Array(PAL * 3);
  for (let i = 0; i < PAL; i++) {
    const s = i / (PAL - 1);
    let k = 0;
    while (k < pos.length - 2 && s > pos[k + 1]) k++;
    const f = Math.min(1, Math.max(0, (s - pos[k]) / (pos[k + 1] - pos[k])));
    const e = f * f * (3 - 2 * f);
    for (let c = 0; c < 3; c++) pal[i * 3 + c] = stops[k][c] + (stops[k + 1][c] - stops[k][c]) * e;
  }
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d");
  let bw = 1;
  let bh = 1;
  let field = new Float32Array(1);
  let img/*: ImageData | null*/ = null;

  const tile = document.createElement("canvas");
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext("2d");
  if (tctx) {
    const g = tctx.createImageData(128, 128);
    for (let i = 0; i < g.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      g.data[i] = v;
      g.data[i + 1] = v;
      g.data[i + 2] = v;
      g.data[i + 3] = Math.random() * 16;
    }
    tctx.putImageData(g, 0, 0);
  }
  const grain = o.grain ? ctx.createPattern(tile, "repeat") : null;

  function setup() {
    // Softness sets the buffer resolution: a coarser field scales up smoother.
    const div = 3 + o.softness / 20;
    bw = Math.max(16, Math.round(w / div));
    bh = Math.max(16, Math.round(h / div));
    buf.width = bw;
    buf.height = bh;
    field = new Float32Array(bw * bh);
    img = bctx ? bctx.createImageData(bw, bh) : null;
  }

  let flow = 4 * o.speed;
  function step(t/*: number*/, dt/*: number*/) {
    flow += dt * o.speed;
  }

  function render() {
    if (!img || !bctx) return;
    const t = flow;
    const aspect = bw / bh;
    for (let y = 0; y < bh; y++) {
      const v = (y / bh) * 2.8;
      for (let x = 0; x < bw; x++) {
        const u = (x / bw) * 2.8 * aspect;
        // Two rounds of domain warping fold the field into silky ribbons.
        const qx = u + 0.55 * Math.sin(v * 1.7 + t * 0.45) + 0.3 * Math.sin(u * 0.9 - t * 0.3);
        const qy = v + 0.55 * Math.sin(u * 1.3 - t * 0.35 + 1.7) + 0.3 * Math.sin(v * 1.1 + t * 0.25);
        const rx = qx + 0.45 * Math.sin(qy * 2.1 + t * 0.2);
        const ry = qy + 0.45 * Math.sin(qx * 1.9 - t * 0.27 + 0.8);
        field[y * bw + x] = 0.5 + 0.32 * Math.sin(rx * 1.35 + ry * 0.7 + t * 0.3) + 0.18 * Math.sin(ry * 1.6 - rx * 0.4 - t * 0.2);
      }
    }
    const data = img.data;
    // Light from the upper left; Blinn half-vector for the sheen.
    const lx = -0.45, ly = -0.55, lz = 0.7;
    let hx = lx, hy = ly, hz = lz + 1;
    const hl = Math.hypot(hx, hy, hz);
    hx /= hl;
    hy /= hl;
    hz /= hl;
    const slope = bw * 0.55;
    for (let y = 0; y < bh; y++) {
      const y0 = y > 0 ? y - 1 : y;
      const y1 = y < bh - 1 ? y + 1 : y;
      for (let x = 0; x < bw; x++) {
        const x0 = x > 0 ? x - 1 : x;
        const x1 = x < bw - 1 ? x + 1 : x;
        const s = field[y * bw + x];
        const nx = -(field[y * bw + x1] - field[y * bw + x0]) * slope;
        const ny = -(field[y1 * bw + x] - field[y0 * bw + x]) * slope;
        const nl = Math.hypot(nx, ny, 1);
        const diff = (nx * lx + ny * ly + lz) / nl;
        const nh = Math.max(0, (nx * hx + ny * hy + hz) / nl);
        const spec = Math.pow(nh, 28) * 0.85 + Math.pow(nh, 6) * 0.12;
        const pi = Math.min(PAL - 1, Math.max(0, Math.round(s * (PAL - 1)))) * 3;
        const shade = 0.62 + 0.5 * diff;
        const j = (y * bw + x) * 4;
        data[j] = pal[pi] * shade + spec * 255;
        data[j + 1] = pal[pi + 1] * shade + spec * 235;
        data[j + 2] = pal[pi + 2] * shade + spec * 225;
        data[j + 3] = 255;
      }
    }
    bctx.putImageData(img, 0, 0);
  }

  function draw(t/*: number*/) {
    render();
    ctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(buf, 0, 0, w, h);
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(" + S0[0] + "," + S0[1] + "," + S0[2] + ",0.55)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
    if (grain) {
      const ox = Math.floor((Math.sin(t * 91.7) * 0.5 + 0.5) * 128);
      const oy = Math.floor((Math.cos(t * 57.3) * 0.5 + 0.5) * 128);
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.fillStyle = grain;
      ctx.fillRect(ox, oy, w, h);
      ctx.restore();
    }
  }

${engineTail(2, 4).replace("devicePixelRatio || 1, 2)", "devicePixelRatio || 1, o.maxDpr)")}
}`;

export const OPTIONS_TYPE = `interface LiquidOptions {
  colorA: string;
  colorB: string;
  colorC: string;
  base: string;
  speed: number;
  softness: number;
  grain: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "liquid-gradient",
  name: "Liquid gradient",
  group: "background",
  summary: "Glossy silk ribbons of colour that fold, flow and catch the light like satin.",
  description:
    "Liquid gradient renders a slowly flowing, domain-warped field: two rounds of warping fold it into soft ribbons that never repeat. The field picks colours from a five-stop palette running from a deep shadow tone through cool, middle and warm colours to a peach highlight.\n\nThe surface is then lit like fabric. Its slope gives every fold a diffuse light side and a shadow side, and a tight specular term lays a satin sheen along the ridges, so it reads as liquid metal or silk rather than a flat gradient. A vignette and moving film grain finish the frame and keep large displays free of banding.\n\nIt is one Canvas 2D component with no dependencies and no images. The field renders into a small buffer that scales up smoothly, so it stays light on the CPU at any size; Softness trades fold detail for a dreamier blur.",
  controls,
  generate(values) {
    const a = color(values, "colorA", "#ff8a5b");
    const b = color(values, "colorB", "#e5307e");
    const c = color(values, "colorC", "#2f4bff");
    const base = color(values, "base", "#0b0620");
    const speed = num(values, "speed", 0.7);
    const softness = num(values, "softness", 70);
    const grain = bool(values, "grain", true);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface LiquidGradientProps {
  /** Warm colour; its lifted tint becomes the highlight. */
  colorA?: string;
  colorB?: string;
  /** Cool colour. */
  colorC?: string;
  /** Deepest shadow tone. */
  base?: string;
  /** Flow speed multiplier. 0 freezes the surface. */
  speed?: number;
  /** 20 – 140: higher is softer. */
  softness?: number;
  grain?: boolean;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function LiquidGradient({
  colorA = "${a}",
  colorB = "${b}",
  colorC = "${c}",
  base = "${base}",
  speed = ${n(speed)},
  softness = ${n(softness)},
  grain = ${grain},
  className,
}: LiquidGradientProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountLiquidGradient(canvas, { colorA, colorB, colorC, base, speed, softness, grain, maxDpr: 2 });
  }, [colorA, colorB, colorC, base, speed, softness, grain]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: base }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Liquid gradient",
      base,
      `  .liquid { position: relative; height: 100%; overflow: hidden; background: ${base}; }
  .liquid canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }`,
      `<div class="liquid"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountLiquidGradient(document.querySelector(".liquid canvas"), {
  colorA: "${a}", colorB: "${b}", colorC: "${c}", base: "${base}", speed: ${n(speed)}, softness: ${n(softness)}, grain: ${grain}, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy liquid-gradient.tsx into your components folder.", "Render <LiquidGradient /> inside a container with a height."],
  usage: `<LiquidGradient className="h-[560px] w-full" colorA="#ff8a5b" colorB="#e5307e" colorC="#2f4bff" />`,
  accessibility:
    "The canvas is decorative (aria-hidden). With prefers-reduced-motion the surface renders one composed still frame and never moves. The animation pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D with ImageData and smoothed upscaling. Works in all evergreen browsers; DPR is capped at 2.",
  tags: ["gradient", "silk", "liquid", "grain", "hero"],
  tier: "free",
  tone: "dark",
};
