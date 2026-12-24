"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { color, num, str, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/light-field.ts (ENGINE): edit it there, then re-sync.
interface LightOptions {
  pattern: "dots" | "grid" | "stipple";
  lightColor: string;
  fillColor: string;
  radius: number;
  intensity: number;
  cellSize: number;
  wander: number;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountLightField(canvas: HTMLCanvasElement, o: LightOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const K = hexRgb(o.lightColor);
  const F = hexRgb(o.fillColor);
  const tint = (c: number[], a: number) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, a) + ")";
  const tex = document.createElement("canvas");
  const map = document.createElement("canvas");
  const mctx = map.getContext("2d");
  let dpr = 1;
  let kx = 0;
  let ky = 0;
  let fx = 0;
  let fy = 0;
  let placed = false;

  function hash(k: number) {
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

  function step(t: number, dt: number) {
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

  function pool(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: number[], a: number) {
    const g = c.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
    g.addColorStop(0, tint(rgb.map((v) => v + (255 - v) * 0.5), a));
    g.addColorStop(0.35, tint(rgb, a * 0.75));
    g.addColorStop(1, tint(rgb, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // A soft cone of light from a source above the frame down to the pool.
  function beam(x: number, y: number, r: number, rgb: number[], side: number) {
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

  function draw(t: number) {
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

  let raf = 0;
  let last = 0;
  let time = 2;
  let onScreen = true;
  function frame(dt: number) {
    step(time, dt);
    draw(time);
  }
  function tick(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(dt);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    setup();
    frame(0);
  }
  function move(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  }
  function leave() {
    pointer.active = false;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
  resize();
  play();
  return () => {
    pause();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerdown", move);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("pointercancel", leave);
  };
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const raw = str(values, "pattern", "dots");
  const pattern = raw === "grid" || raw === "stipple" ? raw : "dots";
  const lightColor = color(values, "lightColor", "#ffb054");
  const fillColor = color(values, "fillColor", "#4d7cff");
  const radius = num(values, "radius", 300);
  const intensity = num(values, "intensity", 0.85);
  const cellSize = num(values, "cellSize", 16);
  const wander = num(values, "wander", 0.8);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Cards are small, so the beams shrink to keep the same proportion of the frame.
    const card = mode === "card";
    return mountLightField(canvas, {
      pattern,
      lightColor,
      fillColor,
      radius: card ? radius * 0.6 : radius,
      intensity,
      cellSize: card ? Math.max(10, cellSize * 0.75) : cellSize,
      wander,
      maxDpr: card ? 1.5 : 2,
    });
  }, [pattern, lightColor, fillColor, radius, intensity, cellSize, wander, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#08070d]">
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full touch-pan-y" />
    </div>
  );
}
