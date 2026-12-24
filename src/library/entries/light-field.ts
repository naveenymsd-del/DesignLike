import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, n, num, str } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  {
    name: "pattern",
    label: "Texture",
    type: "select",
    options: [
      { value: "dots", label: "Dot grid" },
      { value: "grid", label: "Line grid" },
      { value: "stipple", label: "Stipple" },
    ],
    default: "dots",
  },
  { name: "lightColor", label: "Key light", type: "color", default: "#ffb054" },
  { name: "fillColor", label: "Fill light", type: "color", default: "#4d7cff" },
  { name: "radius", label: "Light radius", type: "range", min: 80, max: 420, step: 10, default: 300, unit: "px" },
  { name: "intensity", label: "Intensity", type: "range", min: 0.2, max: 1, step: 0.05, default: 0.85 },
  { name: "cellSize", label: "Texture spacing", type: "range", min: 10, max: 40, step: 1, default: 16, unit: "px" },
  { name: "wander", label: "Idle wander speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.8 },
];

const BG = "#08070d";

/**
 * Two spotlights (a warm key that follows the pointer and a cool fill that
 * wanders) shine down through volumetric cones onto a textured floor. The lit
 * texture is the light map masked by the texture, added on top of a dim copy.
 */
export const ENGINE = `${RGB_HELPER}

${engineOpen("mountLightField", "LightOptions")}
  const K = hexRgb(o.lightColor);
  const F = hexRgb(o.fillColor);
  const tint = (c/*: number[]*/, a/*: number*/) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, a) + ")";
  const tex = document.createElement("canvas");
  const map = document.createElement("canvas");
  const mctx = map.getContext("2d");
  let dpr = 1;
  let kx = 0;
  let ky = 0;
  let fx = 0;
  let fy = 0;
  let placed = false;

  function hash(k/*: number*/) {
    const s = Math.sin(k * 127.1) * 43758.5453;
    return s - Math.floor(s);
  }

  function setup() {
    dpr = canvas.width / Math.max(1, w);
    for (const c of [tex, map]) {
      c.width = Math.max(1, Math.round(w * dpr));
      c.height = Math.max(1, Math.round(h * dpr));
    }
    const g = tex.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#fff";
    g.strokeStyle = "#fff";
    g.beginPath();
    const cs = o.cellSize;
    if (o.pattern === "grid") {
      g.lineWidth = 1;
      for (let x = 0.5; x < w; x += cs) {
        g.moveTo(x, 0);
        g.lineTo(x, h);
      }
      for (let y = 0.5; y < h; y += cs) {
        g.moveTo(0, y);
        g.lineTo(w, y);
      }
      g.stroke();
      return;
    }
    for (let y = cs / 2, j = 0; y < h + cs; y += cs, j++) {
      for (let x = cs / 2, i = 0; x < w + cs; x += cs, i++) {
        if (o.pattern === "stipple") {
          for (let k = 0; k < 3; k++) {
            const seed = i * 7919 + j * 104729 + k * 31;
            const px = x + (hash(seed) - 0.5) * cs;
            const py = y + (hash(seed + 1) - 0.5) * cs;
            const r = Math.max(0, 0.5 + hash(seed + 2) * 1.2);
            g.moveTo(px + r, py);
            g.arc(px, py, r, 0, Math.PI * 2);
          }
        } else {
          const r = Math.max(0, cs * 0.09);
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, Math.PI * 2);
        }
      }
    }
    g.fill();
  }

  function step(t/*: number*/, dt/*: number*/) {
    const tw = t * o.wander;
    let tx = w * (0.38 + 0.26 * Math.sin(tw * 0.37));
    let ty = h * (0.55 + 0.22 * Math.sin(tw * 0.53 + 1.2));
    if (pointer.active && !reduced) {
      tx = pointer.x;
      ty = pointer.y;
    }
    const gx = w * (0.64 + 0.22 * Math.sin(tw * 0.29 + 2.4));
    const gy = h * (0.5 + 0.24 * Math.cos(tw * 0.41 + 0.7));
    if (!placed || dt === 0) {
      kx = tx;
      ky = ty;
      fx = gx;
      fy = gy;
      placed = true;
      return;
    }
    const k = Math.min(1, dt * 6);
    kx += (tx - kx) * k;
    ky += (ty - ky) * k;
    fx += (gx - fx) * k;
    fy += (gy - fy) * k;
  }

  function pool(c/*: CanvasRenderingContext2D*/, x/*: number*/, y/*: number*/, r/*: number*/, rgb/*: number[]*/, a/*: number*/) {
    const g = c.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
    g.addColorStop(0, tint(rgb.map((v) => v + (255 - v) * 0.5), a));
    g.addColorStop(0.35, tint(rgb, a * 0.75));
    g.addColorStop(1, tint(rgb, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // A soft cone of light from a source above the frame down to the pool.
  function beam(x/*: number*/, y/*: number*/, r/*: number*/, rgb/*: number[]*/, side/*: number*/) {
    const sx = x + (x - w / 2) * 0.25 + side * w * 0.12;
    const sy = -h * 0.25;
    const ang = Math.atan2(y - sy, x - sx);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    const len = Math.hypot(x - sx, y - sy);
    const ex = sx + Math.cos(ang) * (len + r * 0.7);
    const ey = sy + Math.sin(ang) * (len + r * 0.7);
    const g = ctx.createLinearGradient(sx, sy, ex, ey);
    g.addColorStop(0, tint(rgb, 0));
    g.addColorStop(0.55, tint(rgb, 0.03 * o.intensity));
    g.addColorStop(0.82, tint(rgb, 0.065 * o.intensity));
    g.addColorStop(1, tint(rgb, 0));
    ctx.fillStyle = g;
    // Stacked cones of shrinking width give the beam a soft edge and a bright core.
    const layers = 12;
    for (let i = 1; i <= layers; i++) {
      const s = (i / layers) * r * 0.85;
      ctx.beginPath();
      ctx.moveTo(sx + nx * s * 0.05, sy + ny * s * 0.05);
      ctx.lineTo(ex + nx * s, ey + ny * s);
      ctx.lineTo(ex - nx * s, ey - ny * s);
      ctx.lineTo(sx - nx * s * 0.05, sy - ny * s * 0.05);
      ctx.closePath();
      ctx.fill();
    }
  }

  function draw(t/*: number*/) {
    const R = o.radius;
    const I = o.intensity;
    ctx.globalCompositeOperation = "source-over";
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#050409");
    bg.addColorStop(1, "#0d0b16");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Dim texture everywhere.
    ctx.globalAlpha = 0.16;
    ctx.drawImage(tex, 0, 0, w, h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "lighter";
    // Light falling on the floor itself.
    pool(ctx, kx, ky, R * 1.7, K, 0.36 * I);
    pool(ctx, fx, fy, R * 1.5, F, 0.3 * I);
    beam(kx, ky, R, K, -1);
    beam(fx, fy, R * 0.9, F, 1);
    // Lit texture: the light map, masked to the texture, added on top.
    if (mctx) {
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.globalCompositeOperation = "source-over";
      mctx.clearRect(0, 0, w, h);
      mctx.globalCompositeOperation = "lighter";
      pool(mctx, kx, ky, R, K, 1);
      pool(mctx, fx, fy, R * 0.85, F, 0.9);
      mctx.globalCompositeOperation = "destination-in";
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.drawImage(tex, 0, 0);
      ctx.globalAlpha = 0.45 + 0.55 * I;
      ctx.drawImage(map, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    // Hot cores where the beams land.
    pool(ctx, kx, ky, R * 0.25, [255, 255, 255], 0.16 * I * (0.85 + 0.15 * Math.sin(t * 2.1)));
    pool(ctx, fx, fy, R * 0.2, [255, 255, 255], 0.1 * I);
    ctx.globalCompositeOperation = "source-over";
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }

${engineTail(2, 2).replace("devicePixelRatio || 1, 2)", "devicePixelRatio || 1, o.maxDpr)")}
}`;

export const OPTIONS_TYPE = `interface LightOptions {
  pattern: "dots" | "grid" | "stipple";
  lightColor: string;
  fillColor: string;
  radius: number;
  intensity: number;
  cellSize: number;
  wander: number;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "light-field",
  name: "Light field",
  group: "background",
  summary: "Two stage spotlights, warm and cool, cut volumetric beams through the dark and light up a textured floor.",
  description:
    "Light field stages a dark, textured floor under two spotlights. A warm key light follows the pointer and a cool fill light wanders on its own, so the colours cross and mix wherever the pools overlap. Each light arrives through a soft volumetric cone from above the frame and lands in a bright core.\n\nThe floor texture is lit for real: every frame builds a light map from the two pools, masks it with the texture and adds it on top of a barely visible base, so dots, grid lines or stipple glow in the colour of whichever light reaches them. When nobody is interacting, the key light wanders slowly, so the scene is never static.\n\nChoose between a dot grid, a line grid and a seeded stipple. It is one Canvas 2D component with no dependencies and works with mouse, pen and touch.",
  controls,
  generate(values) {
    const raw = str(values, "pattern", "dots");
    const pattern = ["dots", "grid", "stipple"].includes(raw) ? raw : "dots";
    const key = color(values, "lightColor", "#ffb054");
    const fill = color(values, "fillColor", "#4d7cff");
    const radius = num(values, "radius", 300);
    const intensity = num(values, "intensity", 0.85);
    const cellSize = num(values, "cellSize", 16);
    const wander = num(values, "wander", 0.8);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface LightFieldProps {
  pattern?: "dots" | "grid" | "stipple";
  /** Warm key light that follows the pointer. */
  lightColor?: string;
  /** Cool fill light that wanders on its own. */
  fillColor?: string;
  /** Beam radius in px. */
  radius?: number;
  /** 0.2 – 1 */
  intensity?: number;
  /** Texture spacing in px. */
  cellSize?: number;
  /** Speed of the idle wander. */
  wander?: number;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function LightField({
  pattern = "${pattern}",
  lightColor = "${key}",
  fillColor = "${fill}",
  radius = ${n(radius)},
  intensity = ${n(intensity)},
  cellSize = ${n(cellSize)},
  wander = ${n(wander)},
  className,
}: LightFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountLightField(canvas, { pattern, lightColor, fillColor, radius, intensity, cellSize, wander, maxDpr: 2 });
  }, [pattern, lightColor, fillColor, radius, intensity, cellSize, wander]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${BG}" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "pan-y" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Light field",
      BG,
      `  .light-field { position: relative; height: 100%; overflow: hidden; background: ${BG}; }
  .light-field canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }`,
      `<div class="light-field"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountLightField(document.querySelector(".light-field canvas"), {
  pattern: "${pattern}", lightColor: "${key}", fillColor: "${fill}", radius: ${n(radius)}, intensity: ${n(intensity)}, cellSize: ${n(cellSize)}, wander: ${n(wander)}, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy light-field.tsx into your components folder.", "Render <LightField /> inside a container with a height."],
  usage: `<LightField className="h-[520px] w-full" pattern="dots" lightColor="#ffb054" fillColor="#4d7cff" />`,
  accessibility:
    "Purely decorative: the canvas is aria-hidden and not focusable, so it never traps keyboard focus. With prefers-reduced-motion the lights rest in one composed position and do not follow the pointer. The loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D compositing (destination-in, destination-over, lighter). Works in all evergreen browsers; DPR is capped at 2. Touch drags move the light while vertical scrolling stays available.",
  tags: ["spotlight", "cursor", "texture", "canvas", "interactive"],
  tier: "free",
  tone: "dark",
};
