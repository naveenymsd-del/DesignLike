import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, n, num, str } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "color", label: "Glow colour", type: "color", default: "#ffb547" },
  { name: "spacing", label: "Grid spacing", type: "range", min: 14, max: 48, step: 1, default: 22, unit: "px" },
  { name: "dotSize", label: "Dot size", type: "range", min: 0.8, max: 4, step: 0.1, default: 1.4, unit: "px" },
  {
    name: "mode",
    label: "Cursor force",
    type: "select",
    options: [
      { value: "repel", label: "Push away" },
      { value: "attract", label: "Pull in" },
    ],
    default: "repel",
  },
  { name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.05, default: 0.85 },
  { name: "radius", label: "Reach", type: "range", min: 60, max: 320, step: 10, default: 190, unit: "px" },
  { name: "wave", label: "Idle drift", type: "toggle", default: true },
];

const BG = "#070504";

/**
 * Dots sit on damped springs. The pointer (or, when idle, a drifting virtual
 * cursor) pushes or pulls them; the warped grid is drawn as faint mesh lines
 * plus dots, both lit by one radial gradient centred on the cursor.
 */
export const ENGINE = `${RGB_HELPER}

${engineOpen("mountMagneticMesh", "MeshOptions")}
  const pull = o.mode === "attract" ? 1 : -1;
  const rgb = hexRgb(o.color);
  const hot = rgb.map((c) => Math.round(c + (255 - c) * 0.6));
  const tint = (c/*: number[]*/, a/*: number*/) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  // Flat layout per dot: baseX, baseY, x, y, vx, vy
  let dots = new Float32Array(0);
  let cols = 0;
  let rows = 0;
  // Smoothed cursor (real pointer, or the idle drift path).
  let cx = 0;
  let cy = 0;
  let force = 0;

  function setup() {
    cols = Math.ceil(w / o.spacing) + 3;
    rows = Math.ceil(h / o.spacing) + 3;
    const ox = (w - (cols - 1) * o.spacing) / 2;
    const oy = (h - (rows - 1) * o.spacing) / 2;
    dots = new Float32Array(cols * rows * 6);
    let k = 0;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = ox + i * o.spacing;
        const y = oy + j * o.spacing;
        dots[k] = x;
        dots[k + 1] = y;
        dots[k + 2] = x;
        dots[k + 3] = y;
        k += 6;
      }
    }
    cx = w * 0.5;
    cy = h * 0.5;
  }

  function step(t/*: number*/, dt/*: number*/) {
    const f = Math.min(2, dt * 60);
    const damp = Math.pow(0.82, f);
    let tx = cx;
    let ty = cy;
    let on = 0;
    if (pointer.active && !reduced) {
      tx = pointer.x;
      ty = pointer.y;
      on = 1;
    } else if (o.wave) {
      // Idle: a virtual cursor drifts on a slow Lissajous path so the field always shows its warp.
      tx = w * (0.5 + 0.32 * Math.sin(t * 0.43));
      ty = h * (0.5 + 0.26 * Math.sin(t * 0.61 + 1.2));
      on = 0.85;
    }
    const k = dt === 0 ? 1 : Math.min(1, dt * 5);
    cx += (tx - cx) * k;
    cy += (ty - cy) * k;
    force += (on - force) * (dt === 0 ? 1 : Math.min(1, dt * 3));
    const reach = o.radius;
    for (let i = 0; i < dots.length; i += 6) {
      const bx = dots[i];
      const by = dots[i + 1];
      let gx = bx;
      let gy = by;
      const dx = cx - bx;
      const dy = cy - by;
      const d = Math.hypot(dx, dy);
      if (d < reach && d > 0.001 && force > 0.001) {
        const fall = 1 - d / reach;
        let amount = fall * fall * o.strength * reach * 0.38 * force;
        if (pull > 0) amount = Math.min(amount, d * 0.85);
        gx += (dx / d) * amount * pull;
        gy += (dy / d) * amount * pull;
      }
      if (o.wave) gy += Math.sin(t * 1.2 + bx * 0.02 + by * 0.012) * o.spacing * 0.08;
      if (dt === 0) {
        dots[i + 2] = gx;
        dots[i + 3] = gy;
        dots[i + 4] = 0;
        dots[i + 5] = 0;
      } else {
        dots[i + 4] = (dots[i + 4] + (gx - dots[i + 2]) * 0.1 * f) * damp;
        dots[i + 5] = (dots[i + 5] + (gy - dots[i + 3]) * 0.1 * f) * damp;
        dots[i + 2] += dots[i + 4] * f;
        dots[i + 3] += dots[i + 5] * f;
      }
    }
  }

  function light(a0/*: number*/, a1/*: number*/, r/*: number*/) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, r));
    g.addColorStop(0, tint(hot, a0));
    g.addColorStop(0.35, tint(rgb, a0 * 0.7));
    g.addColorStop(1, tint(rgb, a1));
    return g;
  }

  function draw(t/*: number*/) {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "${BG}";
    ctx.fillRect(0, 0, w, h);
    const lift = 0.35 + 0.65 * force;
    // Warm ambient pool under the cursor.
    ctx.globalCompositeOperation = "lighter";
    const pool = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, o.radius * 2.6));
    pool.addColorStop(0, tint(rgb, 0.22 * lift));
    pool.addColorStop(1, tint(rgb, 0));
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, w, h);
    // Mesh lines through the displaced dots.
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = light(0.5 * lift, 0.11, o.radius * 2);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const k = (j * cols + i) * 6;
        if (i === 0) ctx.moveTo(dots[k + 2], dots[k + 3]);
        else ctx.lineTo(dots[k + 2], dots[k + 3]);
      }
    }
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const k = (j * cols + i) * 6;
        if (j === 0) ctx.moveTo(dots[k + 2], dots[k + 3]);
        else ctx.lineTo(dots[k + 2], dots[k + 3]);
      }
    }
    ctx.stroke();
    // Dots: displaced ones swell and get a soft halo.
    const reach = o.spacing * 0.9;
    ctx.fillStyle = light(1, 0.55, o.radius * 2.2);
    ctx.beginPath();
    for (let i = 0; i < dots.length; i += 6) {
      const x = dots[i + 2];
      const y = dots[i + 3];
      const e = Math.min(1, Math.hypot(x - dots[i], y - dots[i + 1]) / reach);
      const r = Math.max(0, o.dotSize * (1 + e * 1.1));
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = light(0.22 * lift, 0, o.radius * 1.2);
    ctx.beginPath();
    for (let i = 0; i < dots.length; i += 6) {
      const x = dots[i + 2];
      const y = dots[i + 3];
      const e = Math.min(1, Math.hypot(x - dots[i], y - dots[i + 1]) / reach);
      if (e < 0.25) continue;
      const r = Math.max(0, o.dotSize * 4 * e);
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    // Vignette.
    ctx.globalCompositeOperation = "source-over";
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0," + (0.55 + 0.05 * Math.sin(t)) + ")");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }

${engineTail(2, 1.2).replace("devicePixelRatio || 1, 2)", "devicePixelRatio || 1, o.maxDpr)")}
}`;

export const OPTIONS_TYPE = `interface MeshOptions {
  color: string;
  spacing: number;
  dotSize: number;
  mode: "attract" | "repel";
  strength: number;
  radius: number;
  wave: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "magnetic-mesh",
  name: "Magnetic mesh",
  group: "background",
  summary: "A luminous amber mesh that warps around the cursor on springs, lit by a warm pool of light that follows it.",
  description:
    "Magnetic mesh lays a fine grid of dots and mesh lines over a near-black field. Every dot is tied to its home position by a damped spring, and the cursor pushes or pulls it with a force that falls off with distance, so the mesh dents or bulges like stretched fabric and ripples back when the cursor leaves.\n\nThe whole surface is lit from the cursor: one radial gradient brightens the lines and dots nearby, displaced dots swell and gain a soft halo, and a warm pool of light glows underneath with additive blending. When nobody is interacting, a virtual cursor drifts slowly across the field, so the warp is always on show in a hero or a thumbnail.\n\nIt works with mouse, pen and touch, rebuilds on resize and is a single canvas with no dependencies.",
  controls,
  generate(values) {
    const c = color(values, "color", "#ffb547");
    const spacing = num(values, "spacing", 22);
    const dotSize = num(values, "dotSize", 1.4);
    const mode = str(values, "mode", "repel") === "attract" ? "attract" : "repel";
    const strength = num(values, "strength", 0.85);
    const radius = num(values, "radius", 190);
    const wave = bool(values, "wave", true);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface MagneticMeshProps {
  color?: string;
  /** Distance between dots in px. */
  spacing?: number;
  /** Resting dot radius in px. */
  dotSize?: number;
  mode?: "attract" | "repel";
  /** 0 – 1 */
  strength?: number;
  /** Cursor reach in px. */
  radius?: number;
  /** While the pointer is away, a virtual cursor drifts across the mesh. */
  idleWave?: boolean;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function MagneticMesh({
  color = "${c}",
  spacing = ${n(spacing)},
  dotSize = ${n(dotSize)},
  mode = "${mode}",
  strength = ${n(strength)},
  radius = ${n(radius)},
  idleWave = ${wave},
  className,
}: MagneticMeshProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountMagneticMesh(canvas, { color, spacing, dotSize, mode, strength, radius, wave: idleWave, maxDpr: 2 });
  }, [color, spacing, dotSize, mode, strength, radius, idleWave]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${BG}" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "pan-y" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Magnetic mesh",
      BG,
      `  .mesh { position: relative; height: 100%; overflow: hidden; background: ${BG}; }\n  .mesh canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }`,
      `<div class="mesh"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountMagneticMesh(document.querySelector(".mesh canvas"), {
  color: "${c}", spacing: ${n(spacing)}, dotSize: ${n(dotSize)}, mode: "${mode}",
  strength: ${n(strength)}, radius: ${n(radius)}, wave: ${wave}, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy magnetic-mesh.tsx into your components folder.", "Render <MagneticMesh /> inside a container with a height."],
  usage: `<MagneticMesh className="h-[480px] w-full" mode="repel" strength={0.7} />`,
  accessibility:
    "The canvas is decorative and aria-hidden, so it never traps focus or reads out. With prefers-reduced-motion the grid renders once and ignores the pointer. The animation loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D with pointer events (mouse, pen and touch). DPR capped at 2. Works in all evergreen browsers.",
  tags: ["grid", "dots", "cursor", "canvas", "interactive"],
  tier: "free",
  tone: "dark",
};
