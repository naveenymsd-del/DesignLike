"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { ASCII_RAMPS } from "../entries/ascii-environment";
import { bool, color, num, str, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/ascii-environment.ts (ENGINE): edit it there, then re-sync.
interface AsciiOptions {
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
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountAsciiEnvironment(canvas: HTMLCanvasElement, o: AsciiOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const chars = Array.from(o.ramp);
  const top = chars.length - 1;
  const C1 = hexRgb(o.color);
  const C2 = hexRgb(o.accent);
  const tint = (c: number[], a: number) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  const font = o.cellSize + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  const glow = document.createElement("canvas");
  const gctx = glow.getContext("2d");
  let cw = o.cellSize * 0.6;
  let cols = 0;
  let rows = 0;
  let rx = 0;
  let ry = 0;
  let flow = 2.4 * o.speed;
  const bgRows: string[] = [];
  const fgRows: string[] = [];

  function setup() {
    ctx.font = font;
    cw = ctx.measureText("M").width || o.cellSize * 0.6;
    cols = Math.ceil(w / cw) + 1;
    rows = Math.ceil(h / o.cellSize) + 1;
    glow.width = Math.max(1, Math.round(w / 4));
    glow.height = Math.max(1, Math.round(h / 4));
  }

  function step(t: number, dt: number) {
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

  function build(t: number) {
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

  function draw(t: number) {
    build(t);
    ctx.globalCompositeOperation = "source-over";
    const base = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
    base.addColorStop(0, tint(C2.map((c) => Math.round(c * 0.1)), 1));
    base.addColorStop(1, "#04030a");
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

  let raf = 0;
  let last = 0;
  let time = 2.4;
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
  const ramp = ASCII_RAMPS[str(values, "ramp", "classic")] ?? ASCII_RAMPS.classic;
  const glyph = color(values, "color", "#b8f2a0");
  const accent = color(values, "accent", "#f2b04f");
  const cellSize = num(values, "cellSize", 12);
  const speed = num(values, "speed", 0.7);
  const zoom = num(values, "zoom", 1.2);
  const ripple = bool(values, "ripple", true);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Cards are small: smaller glyphs keep the planet readable.
    const card = mode === "card";
    return mountAsciiEnvironment(canvas, {
      ramp,
      color: glyph,
      accent,
      cellSize: card ? Math.max(7, Math.round(cellSize * 0.7)) : cellSize,
      speed,
      zoom: card ? zoom * 0.7 : zoom,
      ripple,
      maxDpr: card ? 1.5 : 2,
    });
  }, [ramp, glyph, accent, cellSize, speed, zoom, ripple, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#04030a]">
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full touch-pan-y" />
    </div>
  );
}
