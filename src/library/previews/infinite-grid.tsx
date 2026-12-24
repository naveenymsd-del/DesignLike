"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { color, num, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/infinite-grid.ts (ENGINE): edit it there, then re-sync.
interface GridOptions {
  lineColor: string;
  glowColor: string;
  speed: number;
  cellSize: number;
  horizon: number;
  lineWidth: number;
  /** Play the light sweep on a loop without a pointer (thumbnails, autoplay). */
  demo: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountInfiniteGrid(canvas: HTMLCanvasElement, o: GridOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const G = hexRgb(o.lineColor);
  const SUN = hexRgb(o.glowColor);
  const tint = (c: number[], a: number) => "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + Math.max(0, a) + ")";
  const TILE = [233, 224, 207];
  const TILE2 = [218, 206, 186];
  const HAZE = [247, 242, 233];
  const CHIPS = [[201, 183, 156], [160, 147, 128], [214, 140, 108], [140, 154, 142], [246, 240, 230], [120, 110, 100]];
  const room = document.createElement("canvas");
  let dpr = 1;
  let hy = 1;
  let f = 1;
  // Sun angle on a spring: value and velocity.
  let sun = 0;
  let sunV = 0;
  let lift = 0;
  let liftV = 0;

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

  // World floor (X sideways, Z depth) to screen.
  function px(X: number, Z: number) {
    return w / 2 + (X * f) / Z;
  }
  function py(Z: number) {
    return hy + f / Z;
  }

  function setup() {
    dpr = canvas.width / Math.max(1, w);
    hy = h * o.horizon;
    f = (h - hy) * 0.9;
    room.width = Math.max(1, Math.round(w * dpr));
    room.height = Math.max(1, Math.round(h * dpr));
    const s = room.getContext("2d");
    if (!s) return;
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Back: luminous haze, brighter toward the horizon.
    const sky = s.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, "#e6dfd2");
    sky.addColorStop(1, tint(HAZE, 1));
    s.fillStyle = sky;
    s.fillRect(0, 0, w, hy + 1);
    s.fillStyle = tint(TILE, 1);
    s.fillRect(0, hy, w, h - hy);
    const cs = o.cellSize / 100;
    const far = 26;
    // Tiles in two close tones, row by row.
    for (let z = 0.35; z < far; z += cs) {
      const y0 = py(z + cs);
      const y1 = Math.min(h, py(z));
      if (y1 - y0 < 0.6) break;
      const span = Math.ceil(((w / 2) * (z + cs)) / f / cs) + 1;
      for (let j = -span; j <= span; j++) {
        const row = Math.round(z / cs);
        if ((row + j) % 2 === 0) continue;
        s.fillStyle = tint(TILE2, 1);
        s.beginPath();
        s.moveTo(px(j * cs, z), y1);
        s.lineTo(px((j + 1) * cs, z), y1);
        s.lineTo(px((j + 1) * cs, z + cs), y0);
        s.lineTo(px(j * cs, z + cs), y0);
        s.closePath();
        s.fill();
      }
    }
    // Terrazzo chips, flattened by perspective.
    const count = Math.round((w * (h - hy)) / 120);
    for (let i = 0; i < count; i++) {
      const y = hy + 2 + Math.random() * (h - hy);
      const x = Math.random() * w;
      const Z = f / (y - hy);
      const r = ((0.004 + Math.random() * 0.009) * f) / Z;
      if (r < 0.35) continue;
      const c = CHIPS[Math.floor(Math.random() * CHIPS.length)];
      s.fillStyle = tint(c, 0.7);
      s.beginPath();
      s.ellipse(x, y, Math.max(0, r), Math.max(0, r * Math.min(1, (y - hy) / (f * 0.8)) * 0.9), Math.random() * 0.4 - 0.2, 0, Math.PI * 2);
      s.fill();
    }
    // Grout: cross lines and converging rails, thinner with distance.
    s.strokeStyle = tint(G, 0.9);
    for (let z = 0.35; z < far; z += cs) {
      const y = py(z);
      if (y > h + 2) continue;
      s.lineWidth = Math.max(0.3, o.lineWidth * Math.min(1.4, 1.6 / z));
      s.globalAlpha = Math.min(1, 2.4 / z);
      s.beginPath();
      s.moveTo(0, y);
      s.lineTo(w, y);
      s.stroke();
    }
    s.globalAlpha = 1;
    const rails = s.createLinearGradient(0, hy, 0, h);
    rails.addColorStop(0, tint(G, 0));
    rails.addColorStop(0.25, tint(G, 0.45));
    rails.addColorStop(1, tint(G, 0.95));
    s.strokeStyle = rails;
    s.lineWidth = o.lineWidth;
    const span = Math.min(200, Math.ceil(((w / 2) * far) / f / cs));
    s.beginPath();
    for (let j = -span; j <= span; j++) {
      s.moveTo(px(j * cs, 0.3), py(0.3));
      s.lineTo(px(j * cs, far), py(far));
    }
    s.stroke();
    // The room sits in soft cool shade so the sunlight can glow against it.
    s.globalCompositeOperation = "multiply";
    const shade = s.createLinearGradient(0, hy, 0, h);
    shade.addColorStop(0, "rgb(230,227,222)");
    shade.addColorStop(1, "rgb(176,177,182)");
    s.fillStyle = shade;
    s.fillRect(0, hy, w, h - hy);
    s.globalCompositeOperation = "source-over";
    // Daylight haze swallowing the far floor.
    const haze = s.createLinearGradient(0, hy - h * 0.04, 0, hy + (h - hy) * 0.45);
    haze.addColorStop(0, tint(HAZE, 1));
    haze.addColorStop(0.25, tint(HAZE, 0.85));
    haze.addColorStop(1, tint(HAZE, 0));
    s.fillStyle = haze;
    s.fillRect(0, hy - h * 0.04, w, (h - hy) * 0.5 + h * 0.04);
  }

  function step(t: number, dt: number) {
    let target = 0.25 * Math.sin(t * 0.22 * o.speed);
    let liftT = 0;
    if (o.demo) {
      target = 0.75 * Math.sin(t * 0.35 * Math.max(0.3, o.speed));
      liftT = 0.5 + 0.5 * Math.sin(t * 0.23);
    }
    if (pointer.active && !reduced) {
      target = (pointer.x / w - 0.5) * 1.8;
      liftT = 1 - pointer.y / h;
    }
    if (dt === 0) {
      sun = target;
      lift = liftT;
      return;
    }
    // Under-damped spring: the light swings past the pointer and settles.
    sunV += (target - sun) * 38 * dt;
    sunV *= Math.exp(-5.5 * dt);
    sun += sunV * dt;
    liftV += (liftT - lift) * 30 * dt;
    liftV *= Math.exp(-6 * dt);
    lift += liftV * dt;
  }

  // One window's light on the floor: 2 x 3 panes split by mullions.
  function patch(x0: number, z0: number, wd: number, dp: number, skew: number, grow: number, a: number) {
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 3; r++) {
        const m = 0.05;
        const X0 = x0 + (c * wd) / 2 + m - grow;
        const X1 = x0 + ((c + 1) * wd) / 2 - m + grow;
        const Z0 = z0 + (r * dp) / 3 + m - grow;
        const Z1 = z0 + ((r + 1) * dp) / 3 - m + grow;
        if (Z0 <= 0.2) continue;
        ctx.fillStyle = tint(SUN, a);
        ctx.beginPath();
        ctx.moveTo(px(X0 + skew * Z0, Z0), py(Z0));
        ctx.lineTo(px(X1 + skew * Z0, Z0), py(Z0));
        ctx.lineTo(px(X1 + skew * Z1, Z1), py(Z1));
        ctx.lineTo(px(X0 + skew * Z1, Z1), py(Z1));
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function draw(t: number) {
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(room, 0, 0, w, h);
    const skew = 0.55 + sun * 0.6;
    const depth = 1.1 + lift * 0.8;
    // Volumetric shafts from the windows above-left, faint and warm.
    ctx.globalCompositeOperation = "screen";
    for (let k = 0; k < 3; k++) {
      const z = 1.2 + k * 2;
      const tx = px(-1.05 + skew * (z + depth / 2), z + depth / 2);
      const ty = py(z + depth / 2);
      const g = ctx.createLinearGradient(tx - w * 0.5, -h * 0.2, tx, ty);
      g.addColorStop(0, tint(SUN, 0));
      g.addColorStop(1, tint(SUN, 0.16));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(tx - w * 0.55 - (f / z) * 0.5, -h * 0.2);
      ctx.lineTo(tx - w * 0.55 + (f / z) * 0.5, -h * 0.2);
      ctx.lineTo(tx + (f / z) * 0.55, ty);
      ctx.lineTo(tx - (f / z) * 0.55, ty);
      ctx.closePath();
      ctx.fill();
    }
    // Sunlit patches with a soft penumbra (wider, fainter copies first).
    for (let k = 0; k < 3; k++) {
      const z0 = 0.8 + k * 2;
      for (let p = 3; p >= 0; p--) patch(-1.7, z0, 1.3, depth, skew, p * 0.03, p === 0 ? 0.85 : 0.16);
    }
    ctx.globalCompositeOperation = "source-over";
    // Warm vignette and grain.
    const v = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h * 0.45, Math.max(w, h) * 0.8);
    v.addColorStop(0, "rgba(90,70,50,0)");
    v.addColorStop(1, "rgba(90,70,50,0.22)");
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
  let time = 1.5;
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
  const lineColor = color(values, "lineColor", "#b7a283");
  const glowColor = color(values, "glowColor", "#ffd596");
  const speed = num(values, "speed", 0.6);
  const cellSize = num(values, "cellSize", 90);
  const horizon = num(values, "horizon", 0.4);
  const lineWidth = num(values, "lineWidth", 1.25);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const card = mode === "card";
    return mountInfiniteGrid(canvas, {
      lineColor,
      glowColor,
      speed,
      cellSize: card ? cellSize * 1.15 : cellSize,
      horizon,
      lineWidth,
      demo: card,
      maxDpr: card ? 1.5 : 2,
    });
  }, [lineColor, glowColor, speed, cellSize, horizon, lineWidth, mode, reduced]);

  return (
    // The gradient is the poster frame shown before the canvas paints.
    <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(#e6dfd2, #f7f2e9 ${horizon * 100}%, #d9d1c2)` }}>
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full touch-pan-y" />
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 text-xs text-[#6e6e78]">Move the pointer to swing the sunlight</p> : null}
    </div>
  );
}
