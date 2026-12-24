"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { bool, color, num, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/liquid-gradient.ts (ENGINE): edit it there, then re-sync.
interface LiquidOptions {
  colorA: string;
  colorB: string;
  colorC: string;
  base: string;
  speed: number;
  softness: number;
  grain: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountLiquidGradient(canvas: HTMLCanvasElement, o: LiquidOptions): () => void {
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
  let img: ImageData | null = null;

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
  function step(t: number, dt: number) {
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

  function draw(t: number) {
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
  const colorA = color(values, "colorA", "#ff8a5b");
  const colorB = color(values, "colorB", "#e5307e");
  const colorC = color(values, "colorC", "#2f4bff");
  const base = color(values, "base", "#0b0620");
  const speed = num(values, "speed", 0.7);
  const softness = num(values, "softness", 70);
  const grain = bool(values, "grain", true);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountLiquidGradient(canvas, { colorA, colorB, colorC, base, speed, softness, grain, maxDpr: mode === "card" ? 1 : 2 });
  }, [colorA, colorB, colorC, base, speed, softness, grain, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: base }}>
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
