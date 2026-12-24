"use client";

import { useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { bool, color, num, useReducedMotion } from "./_runtime";

// <engine> Generated from entries/orbital-geometry.ts (ENGINE): edit it there, then re-sync.
interface OrbitalOptions {
  rings: number;
  nodes: number;
  lineColor: string;
  accent: string;
  speed: number;
  connect: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}

function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mountOrbitalGeometry(canvas: HTMLCanvasElement, o: OrbitalOptions): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  const L = hexRgb(o.lineColor);
  const A = hexRgb(o.accent);
  const hot = A.map((c) => Math.round(c + (255 - c) * 0.6));
  const tint = (c: number[], a: number) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, a) + ")";
  const TAU = Math.PI * 2;
  const dust = document.createElement("canvas");
  let px = 0;
  let py = 0;
  let cx = 0;
  let cy = 0;
  let S = 1;
  let squash = 0.42;
  let roll = -0.14;

  function setup() {
    dust.width = Math.max(1, Math.round(w));
    dust.height = Math.max(1, Math.round(h));
    const d = dust.getContext("2d");
    if (!d) return;
    const g = d.createRadialGradient(w * 0.5, h * 0.52, 0, w * 0.5, h * 0.52, Math.max(w, h) * 0.8);
    g.addColorStop(0, "rgb(" + Math.round(A[0] * 0.09 + 8) + "," + Math.round(A[1] * 0.07 + 6) + "," + Math.round(A[2] * 0.05 + 5) + ")");
    g.addColorStop(1, "#050403");
    d.fillStyle = g;
    d.fillRect(0, 0, w, h);
    const count = Math.round((w * h) / 2200);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      d.fillStyle = tint(L, 0.08 + r * 0.35);
      d.fillRect(Math.random() * w, Math.random() * h, r > 0.92 ? 1.6 : 1, r > 0.92 ? 1.6 : 1);
    }
  }

  function step(t: number, dt: number) {
    const k = dt === 0 ? 1 : Math.min(1, dt * 2.2);
    px += ((pointer.active && !reduced ? pointer.x / w - 0.5 : 0) - px) * k;
    py += ((pointer.active && !reduced ? pointer.y / h - 0.5 : 0) - py) * k;
    squash = 0.4 + py * 0.16 + Math.sin(t * 0.15) * 0.03;
    roll = -0.14 + px * 0.18;
  }

  // Project a point on a ring (radius r, angle a) into screen space.
  function proj(r: number, a: number): [number, number] {
    const x = r * Math.cos(a);
    const y = r * Math.sin(a) * squash;
    const c = Math.cos(roll);
    const s = Math.sin(roll);
    return [cx + x * c - y * s, cy + x * s + y * c];
  }

  function arc(r: number, a0: number, a1: number) {
    const steps = Math.max(8, Math.ceil(((a1 - a0) * r) / 14));
    for (let i = 0; i <= steps; i++) {
      const p = proj(r, a0 + ((a1 - a0) * i) / steps);
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
  }

  function ringRadius(i: number) {
    return S * (0.2 + (0.92 * i) / Math.max(1, o.rings - 1));
  }

  function ringSpin(i: number, t: number) {
    return (i % 2 ? -1 : 1) * t * o.speed * (0.32 / (1 + i * 0.35)) + i * 0.7;
  }

  // Half of every ring: back (sin < 0, behind the core) or front.
  function layer(t: number, front: boolean) {
    const a0 = front ? 0 : Math.PI;
    const a1 = front ? Math.PI : TAU;
    for (let i = 0; i < o.rings; i++) {
      const r = ringRadius(i);
      const spin = ringSpin(i, t);
      ctx.lineWidth = i === o.rings - 1 ? 1.4 : 1;
      ctx.strokeStyle = tint(L, front ? 0.34 : 0.14);
      ctx.beginPath();
      arc(r, a0, a1);
      ctx.stroke();
      // Engraved ticks along the ring.
      const ticks = Math.round(24 + i * 10);
      ctx.strokeStyle = tint(L, front ? 0.22 : 0.08);
      ctx.beginPath();
      for (let k = 0; k < ticks; k++) {
        const a = (k / ticks) * TAU + spin * 0.25;
        const s = Math.sin(a);
        if (s >= 0 !== front) continue;
        const p0 = proj(r, a);
        const p1 = proj(r * (k % 5 ? 1.018 : 1.04), a);
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
      }
      ctx.stroke();
      if (o.connect) {
        // Star chords: each node joined to the one two steps ahead.
        ctx.strokeStyle = tint(A, front ? 0.2 : 0.08);
        ctx.beginPath();
        for (let k = 0; k < o.nodes; k++) {
          const a = spin + (k / o.nodes) * TAU;
          const b = spin + (((k + 2) % o.nodes) / o.nodes) * TAU;
          if ((Math.sin(a) + Math.sin(b) >= 0) !== front) continue;
          const p = proj(r, a);
          const q = proj(r, b);
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(q[0], q[1]);
        }
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "lighter";
      // Comet trail behind the lead node of every ring.
      const lead = spin;
      if (Math.sin(lead) >= 0 === front) {
        const dir = i % 2 ? 1 : -1;
        const len = 1.1;
        const segs = 18;
        for (let s = 0; s < segs; s++) {
          const f = 1 - s / segs;
          ctx.strokeStyle = tint(A, 0.55 * f * f);
          ctx.lineWidth = Math.max(0.5, 2.6 * f);
          ctx.beginPath();
          const pa = proj(r, lead + dir * (s / segs) * len);
          const pb = proj(r, lead + dir * ((s + 1) / segs) * len);
          ctx.moveTo(pa[0], pa[1]);
          ctx.lineTo(pb[0], pb[1]);
          ctx.stroke();
        }
      }
      // Nodes: bigger and brighter on the near side of the orbit.
      for (let k = 0; k < o.nodes; k++) {
        const a = spin + (k / o.nodes) * TAU;
        const z = Math.sin(a);
        if (z >= 0 !== front) continue;
        const p = proj(r, a);
        const near = 0.5 + 0.5 * z;
        const size = Math.max(0, S * 0.009 * (0.7 + 0.7 * near) * (k === 0 ? 1.6 : 1));
        const halo = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], Math.max(0.001, size * 4.5));
        halo.addColorStop(0, tint(A, 0.4 * (0.4 + near)));
        halo.addColorStop(1, tint(A, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p[0], p[1], Math.max(0, size * 4.5), 0, TAU);
        ctx.fill();
        ctx.fillStyle = k === 0 ? tint(hot, 1) : i % 2 ? tint(L, 0.5 + 0.5 * near) : tint(A, 0.6 + 0.4 * near);
        ctx.beginPath();
        ctx.arc(p[0], p[1], size, 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  function core(t: number) {
    const R = S * 0.07;
    ctx.globalCompositeOperation = "lighter";
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R * 9));
    halo.addColorStop(0, tint(A, 0.5));
    halo.addColorStop(0.25, tint(A, 0.16));
    halo.addColorStop(1, tint(A, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(cx - R * 9, cy - R * 9, R * 18, R * 18);
    // Corona: thin rays that slowly turn and breathe.
    ctx.lineWidth = 1;
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU + t * 0.05;
      const len = R * (2.2 + 1.4 * Math.abs(Math.sin(k * 2.3 + t * 0.8)));
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      g.addColorStop(0, tint(hot, 0.35));
      g.addColorStop(1, tint(A, 0));
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.stroke();
    }
    const body = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 0, cx, cy, Math.max(0.001, R));
    body.addColorStop(0, "rgba(255,255,255,1)");
    body.addColorStop(0.5, tint(hot, 1));
    body.addColorStop(1, tint(A, 0.9));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0, R), 0, TAU);
    ctx.fill();
    // Expanding pulse ring.
    const f = (t * 0.45) % 1;
    ctx.strokeStyle = tint(A, 0.5 * (1 - f));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0, R * (1.4 + f * 4)), 0, TAU);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  }

  function draw(t: number) {
    S = Math.max(w * 0.5, h * 0.72);
    cx = w * 0.5 - px * 18;
    cy = h * 0.54 - py * 12;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(dust, 0, 0, w, h);
    layer(t, false);
    core(t);
    layer(t, true);
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.78);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }

  let raf = 0;
  let last = 0;
  let time = 6;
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
  const rings = Math.round(num(values, "rings", 6));
  const nodes = Math.max(3, Math.round(num(values, "nodes", 7)));
  const lineColor = color(values, "lineColor", "#f1e3c4");
  const accent = color(values, "accent", "#ffb24a");
  const speed = num(values, "speed", 1);
  const connect = bool(values, "connect", true);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountOrbitalGeometry(canvas, { rings, nodes, lineColor, accent, speed, connect, maxDpr: mode === "card" ? 1.5 : 2 });
  }, [rings, nodes, lineColor, accent, speed, connect, mode, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#050403]">
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
