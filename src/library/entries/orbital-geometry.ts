import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, n, num } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "rings", label: "Rings", type: "range", min: 3, max: 8, step: 1, default: 6 },
  { name: "nodes", label: "Nodes per ring", type: "range", min: 3, max: 12, step: 1, default: 7 },
  { name: "lineColor", label: "Line colour", type: "color", default: "#f1e3c4" },
  { name: "accent", label: "Accent", type: "color", default: "#ffb24a" },
  { name: "speed", label: "Rotation speed", type: "range", min: 0.2, max: 3, step: 0.1, default: 1 },
  { name: "connect", label: "Star chords", type: "toggle", default: true },
];

const BG = "#050403";

/**
 * A tilted brass instrument: concentric orbits seen at an angle, a dial of tick
 * marks, nodes that brighten as they swing toward the viewer, comet trails and
 * a glowing core. Back halves are drawn before the core and front halves after
 * it, so orbits pass behind and in front of the light.
 */
export const ENGINE = `${RGB_HELPER}

${engineOpen("mountOrbitalGeometry", "OrbitalOptions")}
  const L = hexRgb(o.lineColor);
  const A = hexRgb(o.accent);
  const hot = A.map((c) => Math.round(c + (255 - c) * 0.6));
  const tint = (c/*: number[]*/, a/*: number*/) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, a) + ")";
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
    g.addColorStop(1, "${BG}");
    d.fillStyle = g;
    d.fillRect(0, 0, w, h);
    const count = Math.round((w * h) / 2200);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      d.fillStyle = tint(L, 0.08 + r * 0.35);
      d.fillRect(Math.random() * w, Math.random() * h, r > 0.92 ? 1.6 : 1, r > 0.92 ? 1.6 : 1);
    }
  }

  function step(t/*: number*/, dt/*: number*/) {
    const k = dt === 0 ? 1 : Math.min(1, dt * 2.2);
    px += ((pointer.active && !reduced ? pointer.x / w - 0.5 : 0) - px) * k;
    py += ((pointer.active && !reduced ? pointer.y / h - 0.5 : 0) - py) * k;
    squash = 0.4 + py * 0.16 + Math.sin(t * 0.15) * 0.03;
    roll = -0.14 + px * 0.18;
  }

  // Project a point on a ring (radius r, angle a) into screen space.
  function proj(r/*: number*/, a/*: number*/)/*: [number, number]*/ {
    const x = r * Math.cos(a);
    const y = r * Math.sin(a) * squash;
    const c = Math.cos(roll);
    const s = Math.sin(roll);
    return [cx + x * c - y * s, cy + x * s + y * c];
  }

  function arc(r/*: number*/, a0/*: number*/, a1/*: number*/) {
    const steps = Math.max(8, Math.ceil(((a1 - a0) * r) / 14));
    for (let i = 0; i <= steps; i++) {
      const p = proj(r, a0 + ((a1 - a0) * i) / steps);
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
  }

  function ringRadius(i/*: number*/) {
    return S * (0.2 + (0.92 * i) / Math.max(1, o.rings - 1));
  }

  function ringSpin(i/*: number*/, t/*: number*/) {
    return (i % 2 ? -1 : 1) * t * o.speed * (0.32 / (1 + i * 0.35)) + i * 0.7;
  }

  // Half of every ring: back (sin < 0, behind the core) or front.
  function layer(t/*: number*/, front/*: boolean*/) {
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

  function core(t/*: number*/) {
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

  function draw(t/*: number*/) {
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

${engineTail(2, 6).replace("devicePixelRatio || 1, 2)", "devicePixelRatio || 1, o.maxDpr)")}
}`;

export const OPTIONS_TYPE = `interface OrbitalOptions {
  rings: number;
  nodes: number;
  lineColor: string;
  accent: string;
  speed: number;
  connect: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const entry: LibraryEntry = {
  key: "orbital-geometry",
  name: "Orbital geometry",
  group: "background",
  summary: "A tilted brass orrery: engraved orbits, comet trails and star chords circling a glowing core.",
  description:
    "Orbital geometry turns concentric orbits into a precise brass instrument seen at an angle. Each ring is engraved with tick marks, carries evenly spaced nodes and can draw star chords that join every node to the one two steps ahead. Alternate rings turn in opposite directions at different speeds, so the figure keeps recombining without repeating.\n\nDepth does the rest. Nodes swell and brighten as they swing toward the viewer, the lead node of each ring trails a glowing comet tail, and the far halves of the orbits pass behind a radiant core with a turning corona and a slow pulse. The whole system leans gently toward the pointer.\n\nIt is one Canvas 2D component with no dependencies, sized to bleed past the frame so it fills any hero. Use it for science, finance or product launches, or behind a countdown.",
  controls,
  generate(values) {
    const rings = Math.round(num(values, "rings", 6));
    const nodes = Math.max(3, Math.round(num(values, "nodes", 7)));
    const line = color(values, "lineColor", "#f1e3c4");
    const accent = color(values, "accent", "#ffb24a");
    const speed = num(values, "speed", 1);
    const connect = bool(values, "connect", true);

    const react = `"use client";

import { useEffect, useRef } from "react";

export interface OrbitalGeometryProps {
  /** 3 – 8 */
  rings?: number;
  /** Nodes on each ring, 3 – 12. */
  nodesPerRing?: number;
  lineColor?: string;
  accent?: string;
  /** Rotation speed multiplier. */
  speed?: number;
  /** Draw star chords inside each ring. */
  connect?: boolean;
  className?: string;
}

${OPTIONS_TYPE}

${toTs(ENGINE)}

export function OrbitalGeometry({
  rings = ${rings},
  nodesPerRing = ${nodes},
  lineColor = "${line}",
  accent = "${accent}",
  speed = ${n(speed)},
  connect = ${connect},
  className,
}: OrbitalGeometryProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountOrbitalGeometry(canvas, { rings, nodes: nodesPerRing, lineColor, accent, speed, connect, maxDpr: 2 });
  }, [rings, nodesPerRing, lineColor, accent, speed, connect]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${BG}" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Orbital geometry",
      BG,
      `  .orbital { position: relative; height: 100%; overflow: hidden; background: ${BG}; }
  .orbital canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }`,
      `<div class="orbital"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountOrbitalGeometry(document.querySelector(".orbital canvas"), {
  rings: ${rings}, nodes: ${nodes}, lineColor: "${line}", accent: "${accent}", speed: ${n(speed)}, connect: ${connect}, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy orbital-geometry.tsx into your components folder.", "Render <OrbitalGeometry /> inside a container with a height."],
  usage: `<OrbitalGeometry className="h-[560px] w-full" rings={6} nodesPerRing={7} />`,
  accessibility:
    "The canvas is decorative (aria-hidden). With prefers-reduced-motion the instrument renders one composed still frame and ignores the pointer. The loop pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D with additive blending. Works in all evergreen browsers; DPR is capped at 2.",
  tags: ["geometry", "orbit", "rings", "canvas", "ambient", "instrument"],
  tier: "free",
  tone: "dark",
};
