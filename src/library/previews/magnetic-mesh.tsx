"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { bool, color, num, str, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/magnetic-mesh.ts (ENGINE): edit it there, then re-sync.
interface MeshOptions {
  color: string;
  spacing: number;
  dotSize: number;
  mode: "attract" | "repel";
  strength: number;
  radius: number;
  wave: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountMagneticMesh(canvas: HTMLCanvasElement, o: MeshOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const pull = o.mode === "attract" ? 1 : -1;
  const rgb = hexRgb(o.color);
  const hot = rgb.map((c) => Math.round(c + (255 - c) * 0.6));
  const tint = (c: number[], a: number) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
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

  function step(t: number, dt: number) {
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

  function light(a0: number, a1: number, r: number) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, r));
    g.addColorStop(0, tint(hot, a0));
    g.addColorStop(0.35, tint(rgb, a0 * 0.7));
    g.addColorStop(1, tint(rgb, a1));
    return g;
  }

  function draw(t: number) {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#070504";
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

  let raf = 0;
  let last = 0;
  let time = 1.2;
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
  const glow = color(values, "color", "#ffb547");
  const spacing = num(values, "spacing", 22);
  const dotSize = num(values, "dotSize", 1.4);
  const force = str(values, "mode", "repel") === "attract" ? "attract" : "repel";
  const strength = num(values, "strength", 0.85);
  const radius = num(values, "radius", 190);
  const wave = bool(values, "wave", true);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Cards are small, so the reach scales down to keep the same proportion of the frame.
    const reach = mode === "card" ? radius * 0.7 : radius;
    return mountMagneticMesh(canvas, { color: glow, spacing, dotSize, mode: force, strength, radius: reach, wave, maxDpr: mode === "card" ? 1.5 : 2 });
  }, [glow, spacing, dotSize, force, strength, radius, wave, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#070504]">
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full touch-pan-y" />
    </div>
  );
}
