"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { PD_CSS } from "../entries/pixel-dissolve";
import { bool, color, fitCanvas, num, str, startLoop, useReducedMotion } from "./_runtime";

function mix(a: string, b: string, t: number): string {
  const ex = (h: string) => {
    const s = h.length === 4 ? h.slice(1).replace(/./g, "$&$&") : h.slice(1);
    const v = parseInt(s, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const pa = ex(a), pb = ex(b);
  return "#" + pa.map((c, i) => Math.round(c + (pb[i] - c) * t).toString(16).padStart(2, "0")).join("");
}

function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function halo(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r));
  g.addColorStop(0, col);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}

/** Scene one: a slatted sun setting behind layered ridges. */
function paintDusk(c: CanvasRenderingContext2D, w: number, h: number, accent: string) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix(accent, "#12041f", 0.86));
  sky.addColorStop(0.45, mix(accent, "#3a0a3a", 0.35));
  sky.addColorStop(0.78, mix(accent, "#ffcf6e", 0.35));
  sky.addColorStop(1, mix(accent, "#fff1c4", 0.6));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const m = Math.min(w, h), sx = w * 0.5, sy = h * 0.6, r = Math.max(1, m * 0.27);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = "rgba(255,240,220," + (0.25 + 0.6 * hash(i, 3)).toFixed(2) + ")";
    c.fillRect(hash(i, 1) * w, hash(i, 2) * h * 0.4, 1.5, 1.5);
  }
  c.globalCompositeOperation = "lighter";
  halo(c, sx, sy, r * 2.6, mix(accent, "#ffd27a", 0.5), 0.55);
  c.globalCompositeOperation = "source-over";
  const sun = c.createLinearGradient(0, sy - r, 0, sy + r);
  sun.addColorStop(0, "#fff7d6");
  sun.addColorStop(0.55, mix(accent, "#ffd27a", 0.55));
  sun.addColorStop(1, mix(accent, "#ff3d6e", 0.25));
  c.fillStyle = sun;
  c.beginPath();
  c.arc(sx, sy, r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = mix(accent, "#ffcf6e", 0.3);
  for (let i = 0; i < 5; i++) c.fillRect(sx - r, sy + r * (0.08 + i * 0.18), r * 2, r * (0.03 + i * 0.03));
  c.fillStyle = mix(accent, "#5a1250", 0.55);
  c.beginPath();
  c.moveTo(0, h * 0.74);
  c.lineTo(w * 0.18, h * 0.62);
  c.lineTo(w * 0.34, h * 0.7);
  c.lineTo(w * 0.58, h * 0.56);
  c.lineTo(w * 0.8, h * 0.68);
  c.lineTo(w, h * 0.6);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  c.fillStyle = mix(accent, "#2a0830", 0.75);
  c.beginPath();
  c.moveTo(0, h * 0.84);
  c.lineTo(w * 0.26, h * 0.72);
  c.lineTo(w * 0.46, h * 0.82);
  c.lineTo(w * 0.7, h * 0.7);
  c.lineTo(w, h * 0.8);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  c.fillStyle = mix(accent, "#0c0214", 0.9);
  c.beginPath();
  c.moveTo(0, h * 0.92);
  c.quadraticCurveTo(w * 0.3, h * 0.8, w * 0.55, h * 0.9);
  c.quadraticCurveTo(w * 0.8, h * 0.99, w, h * 0.86);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
}

/** Scene two: a moonlit sea of tide lines under a field of stars. */
function paintTide(c: CanvasRenderingContext2D, w: number, h: number, accent: string) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix(accent, "#02030c", 0.88));
  sky.addColorStop(0.6, mix(accent, "#06102a", 0.55));
  sky.addColorStop(1, mix(accent, "#e9c7a6", 0.45));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const m = Math.min(w, h), step = Math.max(6, m * 0.05);
  for (let y = step; y < h * 0.62; y += step) {
    for (let x = step * 0.5; x < w; x += step) {
      const k = hash(x, y);
      c.fillStyle = "rgba(220,235,255," + (0.08 + 0.5 * k * k).toFixed(2) + ")";
      c.fillRect(x + k * step * 0.6, y, k > 0.9 ? 2 : 1.2, k > 0.9 ? 2 : 1.2);
    }
  }
  const mx = w * 0.72, my = h * 0.3, mr = Math.max(1, m * 0.13);
  c.globalCompositeOperation = "lighter";
  halo(c, mx, my, mr * 3.2, mix(accent, "#9fd8ff", 0.5), 0.5);
  c.globalCompositeOperation = "source-over";
  c.save();
  c.beginPath();
  c.arc(mx, my, mr, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = "#f2f7ff";
  c.beginPath();
  c.rect(0, 0, w, h);
  c.arc(mx + mr * 0.42, my - mr * 0.22, mr * 0.88, 0, Math.PI * 2);
  c.fill("evenodd");
  c.restore();
  const hz = h * 0.62;
  const sea = c.createLinearGradient(0, hz, 0, h);
  sea.addColorStop(0, mix(accent, "#0b1420", 0.35));
  sea.addColorStop(1, mix(accent, "#03060c", 0.82));
  c.fillStyle = sea;
  c.fillRect(0, hz, w, h - hz);
  c.fillStyle = mix(accent, "#03060c", 0.78);
  c.beginPath();
  c.moveTo(0, hz);
  c.bezierCurveTo(w * 0.12, hz - m * 0.16, w * 0.22, hz - m * 0.08, w * 0.34, hz);
  c.closePath();
  c.fill();
  for (let i = 0; i < 9; i++) {
    const y = hz + (h - hz) * ((i + 1) / 10) ** 1.4;
    c.fillStyle = "rgba(200,225,255," + (0.05 + i * 0.012).toFixed(3) + ")";
    c.fillRect(0, y, w, Math.max(1, m * 0.004 * (1 + i * 0.4)));
  }
  c.fillStyle = "rgba(230,245,255,0.85)";
  for (let i = 0; i < 7; i++) {
    const gw = mr * (1.4 - i * 0.16);
    c.fillRect(mx - gw / 2 + Math.sin(i * 1.7) * mr * 0.2, h * 0.66 + i * m * 0.035, gw, 1.6);
  }
}

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const blockSize = Math.round(num(values, "blockSize", 14));
  const order = str(values, "order", "radial");
  const duration = num(values, "duration", 1.6);
  const colorA = color(values, "colorA", "#ff7a45");
  const colorB = color(values, "colorB", "#3f6f8f");
  const glow = bool(values, "glow", true);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const sceneA = document.createElement("canvas");
    const sceneB = document.createElement("canvas");
    let w = 1;
    let h = 1;
    let cols = 1;
    let rows = 1;
    let ths = new Float32Array(1);
    const hold = 1.2;

    const build = (dpr: number) => {
      for (const [scene, paint, accent] of [
        [sceneA, paintDusk, colorA],
        [sceneB, paintTide, colorB],
      ] as const) {
        scene.width = Math.round(w * dpr);
        scene.height = Math.round(h * dpr);
        const sc = scene.getContext("2d");
        if (!sc) continue;
        sc.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint(sc, w, h, accent);
      }
      cols = Math.ceil(w / blockSize);
      rows = Math.ceil(h / blockSize);
      ths = new Float32Array(cols * rows);
      const maxD = Math.hypot(cols / 2, rows / 2);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const rnd = hash(x, y);
          let th = rnd;
          if (order === "radial") th = (Math.hypot(x + 0.5 - cols / 2, y + 0.5 - rows / 2) / maxD) * 0.85 + rnd * 0.15;
          else if (order === "scan") th = (y / rows) * 0.8 + rnd * 0.2;
          ths[y * cols + x] = th;
        }
      }
    };

    const draw = (t: number) => {
      const L = duration + hold;
      const seg = Math.floor(t / L) % 2;
      const local = t % L;
      const raw = Math.min(1, local / duration);
      const p = raw * raw * (3 - 2 * raw) * 1.08;
      const from = seg === 0 ? sceneA : sceneB;
      const to = seg === 0 ? sceneB : sceneA;
      ctx.drawImage(from, 0, 0, w, h);
      if (raw <= 0) return;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < ths.length; i++) {
        if (ths[i] < p) ctx.rect((i % cols) * blockSize, Math.floor(i / cols) * blockSize, blockSize, blockSize);
      }
      ctx.clip();
      ctx.drawImage(to, 0, 0, w, h);
      ctx.restore();
      if (glow && raw < 1) {
        const hot = mix(seg === 0 ? colorB : colorA, "#ffffff", 0.55);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hot;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        for (let i = 0; i < ths.length; i++) {
          const d = p - ths[i];
          if (d > 0 && d < 0.14) ctx.rect((i % cols) * blockSize - 2, Math.floor(i / cols) * blockSize - 2, blockSize + 3, blockSize + 3);
        }
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        for (let i = 0; i < ths.length; i++) {
          const d = p - ths[i];
          if (d > 0 && d < 0.05) ctx.rect((i % cols) * blockSize, Math.floor(i / cols) * blockSize, blockSize - 1, blockSize - 1);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
    };

    const loop = startLoop(canvas, (t) => draw(t), { still: reduced, stillTime: duration * 0.5 });
    const unfit = fitCanvas(canvas, mode === "card" ? 1.5 : 2, ({ width, height, dpr }) => {
      w = width;
      h = height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      build(dpr);
      loop.redraw();
    });
    return () => {
      loop.stop();
      unfit();
    };
  }, [blockSize, order, duration, colorA, colorB, glow, mode, reduced]);

  return (
    <div className="pd-wall absolute inset-0">
      <style href="dl-pixel-dissolve" precedence="medium">
        {PD_CSS}
      </style>
      <div className="pd-frame">
        <div className="pd-art">
          <canvas ref={ref} aria-hidden="true" />
        </div>
      </div>
      {mode === "stage" && (
        <p aria-hidden="true" className="pointer-events-none absolute bottom-3 left-4 z-[2] m-0 text-xs text-[#5b6266]">
          Watch dusk give way to the tide, tile by tile
        </p>
      )}
    </div>
  );
}
