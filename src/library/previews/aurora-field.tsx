"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { color, num, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/aurora-field.ts (ENGINE): edit it there, then re-sync.
interface AuroraOptions {
  colorA: string;
  colorB: string;
  colorC: string;
  bands: number;
  speed: number;
  intensity: number;
  blur: number;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountAuroraField(canvas: HTMLCanvasElement, o: AuroraOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const A = hexRgb(o.colorA);
  const B = hexRgb(o.colorB);
  const C = hexRgb(o.colorC);
  // Lookup tables along the curtain height: colour ramp and brightness profile.
  const LUT = 96;
  const lr = new Float32Array(LUT);
  const lg = new Float32Array(LUT);
  const lb = new Float32Array(LUT);
  const prof = new Float32Array(LUT);
  for (let i = 0; i < LUT; i++) {
    const d = i / (LUT - 1);
    const m1 = Math.min(1, d / 0.28);
    const m2 = Math.min(1, Math.max(0, (d - 0.3) / 0.45));
    for (let c = 0; c < 3; c++) {
      const ab = A[c] + (B[c] - A[c]) * m1;
      const v = ab + (C[c] - ab) * m2;
      (c === 0 ? lr : c === 1 ? lg : lb)[i] = v / 255;
    }
    // Bright core at the lower edge, long soft fade toward the top.
    prof[i] = Math.pow(1 - d, 1.15) * (0.6 + 2 * Math.exp(-d * 16)) * (1 + 0.6 * m2);
  }
  const sky = document.createElement("canvas");
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d");
  let bw = 1;
  let bh = 1;
  let R = new Float32Array(1);
  let G = new Float32Array(1);
  let Bl = new Float32Array(1);
  let img: ImageData | null = null;
  let stars: number[] = [];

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
      g.data[i + 3] = Math.random() * 14;
    }
    tctx.putImageData(g, 0, 0);
  }
  const grain = ctx.createPattern(tile, "repeat");

  function setup() {
    // Softness sets the buffer resolution: coarser buffers scale up softer.
    const div = 2.4 + o.blur / 14;
    bw = Math.max(8, Math.round(w / div));
    bh = Math.max(8, Math.round(h / div));
    buf.width = bw;
    buf.height = bh;
    R = new Float32Array(bw * bh);
    G = new Float32Array(bw * bh);
    Bl = new Float32Array(bw * bh);
    img = bctx ? bctx.createImageData(bw, bh) : null;
    // Sky, horizon haze and static stars, rendered once per size.
    sky.width = Math.max(1, Math.round(w));
    sky.height = Math.max(1, Math.round(h));
    const s = sky.getContext("2d");
    if (!s) return;
    const g = s.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#010208");
    g.addColorStop(0.55, "#030a17");
    g.addColorStop(1, "#040814");
    s.fillStyle = g;
    s.fillRect(0, 0, w, h);
    stars = [];
    const count = Math.round((w * h) / 1400);
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.pow(Math.random(), 1.4) * h * 0.85;
      const r = Math.random();
      s.fillStyle = "rgba(220,235,255," + (0.15 + r * 0.5) + ")";
      s.fillRect(x, y, r > 0.9 ? 1.5 : 1, r > 0.9 ? 1.5 : 1);
      if (r > 0.93) stars.push(x, y, Math.random() * 6.28);
    }
  }

  let drift = 3 * o.speed;
  function step(t: number, dt: number) {
    drift += dt * o.speed;
  }

  function curtains() {
    R.fill(0);
    G.fill(0);
    Bl.fill(0);
    const ts = drift;
    for (let b = 0; b < o.bands; b++) {
      const ph = b * 2.17;
      const base = 0.64 - 0.07 * (b % 3) - 0.025 * Math.floor(b / 3);
      const height = 0.36 + 0.1 * (b % 2);
      const gain = (b === 0 ? 1 : 0.75) * o.intensity;
      for (let x = 0; x < bw; x++) {
        const u = x / bw;
        const y0 = (base + 0.07 * Math.sin(u * 5.1 + ts * 0.5 + ph) + 0.045 * Math.sin(u * 13.3 - ts * 0.8 + ph * 1.7)) * bh;
        const hh = (height + 0.08 * Math.sin(u * 3.7 - ts * 0.3 + ph)) * bh;
        // Fine vertical rays drifting sideways, and a broad envelope so curtains fade in and out.
        const ray = 0.55 + 0.25 * Math.sin(u * 61 + ts * 1.3 + ph) + 0.2 * Math.sin(u * 137 - ts * 2.1 + ph * 3);
        const env = Math.max(0, Math.sin(u * 2.4 + ts * 0.21 + ph * 0.8) * 0.75 + 0.45);
        const k = gain * ray * ray * env;
        if (k <= 0.002) continue;
        const top = Math.max(0, Math.floor(y0 - hh));
        const bottom = Math.min(bh - 1, Math.ceil(y0 + 3));
        for (let y = top; y <= bottom; y++) {
          const d = (y0 - y) / hh;
          let p;
          let li;
          if (d < 0) {
            p = prof[0] * Math.exp(d * hh * 0.9);
            li = 0;
          } else {
            li = Math.min(LUT - 1, Math.floor(d * (LUT - 1)));
            p = prof[li];
          }
          const v = p * k;
          const idx = y * bw + x;
          R[idx] += lr[li] * v;
          G[idx] += lg[li] * v;
          Bl[idx] += lb[li] * v;
        }
      }
    }
    if (!img || !bctx) return;
    const data = img.data;
    for (let i = 0, j = 0; i < R.length; i++, j += 4) {
      data[j] = 255 * (1 - Math.exp(-R[i] * 2));
      data[j + 1] = 255 * (1 - Math.exp(-G[i] * 2));
      data[j + 2] = 255 * (1 - Math.exp(-Bl[i] * 2));
      data[j + 3] = 255;
    }
    bctx.putImageData(img, 0, 0);
  }

  function ridge(y: number, amp: number, seed: number, fill: string) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) {
      const u = x / w;
      const yy = y - amp * (0.5 + 0.3 * Math.sin(u * 7 + seed) + 0.15 * Math.sin(u * 19 + seed * 2) + 0.05 * Math.sin(u * 47 + seed));
      ctx.lineTo(x, yy);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function draw(t: number) {
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.drawImage(sky, 0, 0, w, h);
    // Twinkling bright stars.
    for (let i = 0; i < stars.length; i += 3) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + stars[i + 2]));
      ctx.fillStyle = "rgba(235,245,255," + a + ")";
      ctx.beginPath();
      ctx.arc(stars[i], stars[i + 1], Math.max(0, 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    curtains();
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(buf, 0, 0, w, h);
    // Bloom: the same buffer again, larger and fainter.
    ctx.globalAlpha = 0.45;
    ctx.drawImage(buf, -w * 0.04, -h * 0.06, w * 1.08, h * 1.12);
    ctx.globalAlpha = 1;
    // Horizon glow: a flattened radial gradient hugging the ridgeline.
    ctx.save();
    ctx.translate(w * 0.5, h * 0.86);
    ctx.scale(1, 0.28);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, w * 0.65));
    glow.addColorStop(0, "rgba(" + A[0] + "," + A[1] + "," + A[2] + "," + 0.05 * o.intensity + ")");
    glow.addColorStop(1, "rgba(" + A[0] + "," + A[1] + "," + A[2] + ",0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-w, -h * 4, w * 2, h * 8);
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";
    // Two silhouetted ridgelines give the sky a horizon and scale.
    ridge(h * 0.93, h * 0.14, 1.3, "#040712");
    ridge(h * 1.0, h * 0.12, 4.1, "#010205");
    // Vignette.
    const v = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h * 0.45, Math.max(w, h) * 0.8);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
    if (grain) {
      const ox = Math.floor(Math.random() * 128);
      const oy = Math.floor(Math.random() * 128);
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.fillStyle = grain;
      ctx.fillRect(ox, oy, w, h);
      ctx.restore();
    }
  }

  let raf = 0;
  let last = 0;
  let time = 3;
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
  const colorA = color(values, "colorA", "#3dffb1");
  const colorB = color(values, "colorB", "#14c8d4");
  const colorC = color(values, "colorC", "#8a5cff");
  const bands = Math.round(num(values, "bands", 4));
  const speed = num(values, "speed", 0.6);
  const intensity = num(values, "intensity", 0.8);
  const blur = num(values, "blur", 24);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountAuroraField(canvas, { colorA, colorB, colorC, bands, speed, intensity, blur, maxDpr: mode === "card" ? 1 : 2 });
  }, [colorA, colorB, colorC, bands, speed, intensity, blur, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#02030a]">
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
