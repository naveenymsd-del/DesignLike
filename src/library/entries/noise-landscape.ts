import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, n, num } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "lineColor", label: "Line colour", type: "color", default: "#ffe1e6" },
  { name: "glowColor", label: "Horizon glow", type: "color", default: "#ff2e55" },
  { name: "lines", label: "Ridge lines", type: "range", min: 16, max: 64, step: 1, default: 44 },
  { name: "amplitude", label: "Peak height", type: "range", min: 0.2, max: 1.6, step: 0.05, default: 0.9 },
  { name: "speed", label: "Travel speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "roughness", label: "Roughness", type: "range", min: 1, max: 6, step: 1, default: 4 },
  { name: "occlude", label: "Hide lines behind peaks", type: "toggle", default: true },
];

const NOISE = `function hash2(x/*: number*/, y/*: number*/)/*: number*/ {
  let k = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  k = Math.imul(k ^ (k >>> 13), 1274126177);
  k ^= k >>> 16;
  return (k >>> 0) / 4294967296;
}

function valueNoise(x/*: number*/, y/*: number*/)/*: number*/ {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x/*: number*/, y/*: number*/, octaves/*: number*/)/*: number*/ {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x, y) * amp;
    norm += amp;
    amp *= 0.5;
    x *= 2.03;
    y *= 2.03;
  }
  return sum / norm;
}`;

export const ENGINE = `${RGB_HELPER}

${NOISE}

${engineOpen("mountNoiseLandscape", "LandscapeOptions")}
  const line = hexRgb(o.lineColor);
  const glow = hexRgb(o.glowColor);
  const BG = [7, 4, 10];
  const SAMPLE = o.sample || 5;
  const tint = (c/*: number[]*/, a/*: number*/) => "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + Math.max(0, a) + ")";
  const sky = document.createElement("canvas");

  // Film grain: one noise tile, offset every frame.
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
  const grain = ctx.createPattern(tile, "repeat");

  function setup() {
    // Sky, stars and the hazy sun, rendered once per size.
    const horizon = h * 0.38;
    sky.width = Math.max(1, Math.round(w));
    sky.height = Math.max(1, Math.round(h));
    const s = sky.getContext("2d");
    if (!s) return;
    const g = s.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, tint(BG, 1));
    g.addColorStop(0.6, tint(glow.map((c) => c * 0.12 + 6), 1));
    g.addColorStop(1, tint(glow.map((c) => c * 0.42 + 10), 1));
    s.fillStyle = g;
    s.fillRect(0, 0, w, h);
    const count = Math.round((w * horizon) / 1500);
    for (let i = 0; i < count; i++) {
      const y = Math.pow(Math.random(), 1.5) * horizon * 0.85;
      const r = Math.random();
      s.fillStyle = "rgba(255,235,240," + (0.15 + r * 0.55) * (1 - y / horizon) + ")";
      s.fillRect(Math.random() * w, y, r > 0.93 ? 1.6 : 1, r > 0.93 ? 1.6 : 1);
    }
    const R = Math.max(1, Math.min(w, h) * 0.17);
    const sy = horizon - R * 0.55;
    s.globalCompositeOperation = "lighter";
    const halo = s.createRadialGradient(w / 2, sy, 0, w / 2, sy, R * 5);
    halo.addColorStop(0, tint(glow, 0.55));
    halo.addColorStop(0.3, tint(glow, 0.16));
    halo.addColorStop(1, tint(glow, 0));
    s.fillStyle = halo;
    s.fillRect(0, 0, w, h);
    // Eclipse: a dark disc ringed by a white-hot corona.
    const corona = s.createRadialGradient(w / 2, sy, R * 0.96, w / 2, sy, R * 1.9);
    corona.addColorStop(0, "rgba(255,246,240,0.95)");
    corona.addColorStop(0.08, tint(glow.map((c) => c + (255 - c) * 0.5), 0.8));
    corona.addColorStop(0.35, tint(glow, 0.35));
    corona.addColorStop(1, tint(glow, 0));
    s.fillStyle = corona;
    s.beginPath();
    s.arc(w / 2, sy, R * 1.9, 0, Math.PI * 2);
    s.fill();
    s.globalCompositeOperation = "source-over";
    const disc = s.createRadialGradient(w / 2 - R * 0.3, sy - R * 0.35, 0, w / 2, sy, R);
    disc.addColorStop(0, tint(glow.map((c) => c * 0.16 + 8), 1));
    disc.addColorStop(1, tint(BG, 1));
    s.fillStyle = disc;
    s.beginPath();
    s.arc(w / 2, sy, R, 0, Math.PI * 2);
    s.fill();
  }

  let travel = 4 * o.speed * 1.2;
  function step(t/*: number*/, dt/*: number*/) {
    travel += dt * o.speed * 1.2;
  }

  function draw(t/*: number*/) {
    const horizon = h * 0.38;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(sky, 0, 0, w, h);

    const count = o.lines;
    const offset = travel;
    const base = Math.floor(offset);
    const frac = offset - base;
    const pMin = 1 / ((count + 1) * 0.25 + 0.75);
    for (let k = 0; k <= count; k++) {
      const dist = count - k + 1 - frac;
      const worldZ = base + count - k + 1;
      const p = 1 / (dist * 0.25 + 0.75);
      const q = Math.min(1, (p - pMin) / (1 - pMin));
      const yBase = horizon + (h - horizon) * q;
      const fade = Math.min(1, (count + 1 - dist) / 1.5);
      // Atmospheric depth: far ridges sink into the horizon haze, near ones into shadow.
      const fog = Math.pow(1 - q, 2.2);
      ctx.beginPath();
      for (let x = 0; x <= w + SAMPLE; x += SAMPLE) {
        const xn = (x - w / 2) / w;
        const ax = Math.abs(xn);
        const edge = Math.min(1, Math.max(0, (ax - 0.04) / 0.4));
        const mask = 0.18 + 0.82 * edge * edge * (3 - 2 * edge);
        const e = Math.max(0, fbm((xn * 5) / p + 100, worldZ * 0.35, o.roughness) - 0.32) / 0.68;
        const y = yBase - e * mask * o.amplitude * h * 0.5 * p;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      if (o.occlude) {
        ctx.lineTo(w + SAMPLE, h + 2);
        ctx.lineTo(0, h + 2);
        ctx.closePath();
        ctx.fillStyle = tint(BG.map((c, i) => c + (glow[i] * 0.3 - c) * fog), 1);
        ctx.fill();
      }
      const r = glow[0] + (line[0] - glow[0]) * q;
      const g = glow[1] + (line[1] - glow[1]) * q;
      const b = glow[2] + (line[2] - glow[2]) * q;
      ctx.lineWidth = 0.6 + q * 1.4;
      ctx.strokeStyle = tint([r, g, b], fade * (0.4 + 0.6 * q));
      ctx.stroke();
      if (q > 0.55) {
        // Near ridges get a soft additive halo.
        ctx.globalCompositeOperation = "lighter";
        ctx.lineWidth = 2 + q * 5;
        ctx.strokeStyle = tint(glow, 0.06 * fade * q);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
      }
    }
    // Horizon fog band.
    ctx.globalCompositeOperation = "lighter";
    const band = ctx.createLinearGradient(0, horizon - h * 0.06, 0, horizon + h * 0.12);
    band.addColorStop(0, tint(glow, 0));
    band.addColorStop(0.4, tint(glow, 0.16));
    band.addColorStop(1, tint(glow, 0));
    ctx.fillStyle = band;
    ctx.fillRect(0, horizon - h * 0.06, w, h * 0.18);
    ctx.globalCompositeOperation = "source-over";
    const v = ctx.createRadialGradient(w / 2, h * 0.42, Math.min(w, h) * 0.3, w / 2, h * 0.42, Math.max(w, h) * 0.78);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.6)");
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

export const OPTIONS_TYPE = `interface LandscapeOptions {
  lineColor: string;
  glowColor: string;
  lines: number;
  amplitude: number;
  speed: number;
  roughness: number;
  occlude: boolean;
  /** Horizontal sample step in px (defaults to 5). */
  sample?: number;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "noise-landscape",
  name: "Noise landscape",
  group: "background",
  summary: "Glowing ridge lines of an endless terrain roll toward you through crimson haze under an eclipsed sun.",
  description:
    "Noise landscape draws a terrain as stacked horizontal ridge lines. Each line samples fractal value noise, written from scratch with an integer hash, and is projected with true perspective so distant ridges compress toward the horizon while near ones loom large.\n\nThe terrain travels forward continuously. Rows keep their world position as they approach, so nothing jumps, and new ridges fade in at the horizon. A soft valley runs down the centre toward an eclipsed sun, which leaves room for a headline above it. Each ridge can fill below itself so peaks hide the lines behind them.\n\nThe atmosphere is cinematic: an eclipsed sun with a white-hot corona hangs over the horizon in a star-filled sky, distant ridges sink into a coloured fog while near ones fall into shadow, the closest lines pick up a soft additive halo, and a vignette and film grain finish the frame. It is one Canvas 2D layer with no dependencies.",
  controls,
  generate(values) {
    const lineColor = color(values, "lineColor", "#ffe1e6");
    const glowColor = color(values, "glowColor", "#ff2e55");
    const lines = Math.round(num(values, "lines", 44));
    const amplitude = num(values, "amplitude", 0.9);
    const speed = num(values, "speed", 0.6);
    const roughness = Math.round(num(values, "roughness", 4));
    const occlude = bool(values, "occlude", true);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface NoiseLandscapeProps {
  lineColor?: string;
  glowColor?: string;
  /** Number of ridge lines between the horizon and the viewer. */
  lines?: number;
  /** Peak height multiplier. */
  amplitude?: number;
  /** Forward travel speed. 0 holds the view still. */
  speed?: number;
  /** Noise octaves, 1 – 6. */
  roughness?: number;
  /** Fill below each ridge so near peaks hide far lines. */
  occlude?: boolean;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function NoiseLandscape({
  lineColor = "${lineColor}",
  glowColor = "${glowColor}",
  lines = ${lines},
  amplitude = ${n(amplitude)},
  speed = ${n(speed)},
  roughness = ${roughness},
  occlude = ${occlude},
  className,
}: NoiseLandscapeProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountNoiseLandscape(canvas, { lineColor, glowColor, lines, amplitude, speed, roughness, occlude, maxDpr: 2 });
  }, [lineColor, glowColor, lines, amplitude, speed, roughness, occlude]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "#07040a" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Noise landscape",
      "#07040a",
      "  .landscape { position: relative; height: 100%; overflow: hidden; background: #07040a; }\n  .landscape canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }",
      `<div class="landscape"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountNoiseLandscape(document.querySelector(".landscape canvas"), {
  lineColor: "${lineColor}", glowColor: "${glowColor}", lines: ${lines}, amplitude: ${n(amplitude)},
  speed: ${n(speed)}, roughness: ${roughness}, occlude: ${occlude}, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy noise-landscape.tsx into your components folder.", "Render <NoiseLandscape /> inside a container with a height."],
  usage: `<NoiseLandscape className="h-[560px] w-full" lines={40} speed={0.6} />`,
  accessibility:
    "Decorative canvas, aria-hidden. With prefers-reduced-motion the terrain renders as a single still view. The loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D only. Cost scales with width × lines; around 40 lines at 5px sampling is comfortable on laptops. DPR capped at 2.",
  tags: ["terrain", "noise", "lines", "canvas", "retro", "hero"],
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  tone: "dark",
};
