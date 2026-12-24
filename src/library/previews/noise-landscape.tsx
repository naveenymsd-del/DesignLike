"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { bool, color, num, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/noise-landscape.ts (ENGINE): edit it there, then re-sync.
interface LandscapeOptions {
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
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function hash2(x: number, y: number): number {
  let k = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  k = Math.imul(k ^ (k >>> 13), 1274126177);
  k ^= k >>> 16;
  return (k >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number): number {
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

function fbm(x: number, y: number, octaves: number): number {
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
}

function mountNoiseLandscape(canvas: HTMLCanvasElement, o: LandscapeOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const line = hexRgb(o.lineColor);
  const glow = hexRgb(o.glowColor);
  const BG = [7, 4, 10];
  const SAMPLE = o.sample || 5;
  const tint = (c: number[], a: number) => "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + Math.max(0, a) + ")";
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
  function step(t: number, dt: number) {
    travel += dt * o.speed * 1.2;
  }

  function draw(t: number) {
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

  let raf = 0;
  let last = 0;
  let time = 4;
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
  const lineColor = color(values, "lineColor", "#ffe1e6");
  const glowColor = color(values, "glowColor", "#ff2e55");
  const lines = Math.round(num(values, "lines", 44));
  const amplitude = num(values, "amplitude", 0.9);
  const speed = num(values, "speed", 0.6);
  const roughness = Math.round(num(values, "roughness", 4));
  const occlude = bool(values, "occlude", true);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Cards draw fewer ridges at a coarser sample step.
    const card = mode === "card";
    return mountNoiseLandscape(canvas, {
      lineColor,
      glowColor,
      lines: card ? Math.max(14, Math.round(lines * 0.65)) : lines,
      amplitude,
      speed,
      roughness,
      occlude,
      sample: card ? 8 : 5,
      maxDpr: card ? 1.5 : 2,
    });
  }, [lineColor, glowColor, lines, amplitude, speed, roughness, occlude, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#07040a]">
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
