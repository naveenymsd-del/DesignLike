import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, n, num, str } from "./_shared";
import { canvasPage, engineOpen, engineTail, RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "color", label: "Dust colour", type: "color", default: "#fff0d4" },
  { name: "accent", label: "Sunlight colour", type: "color", default: "#ffb45a" },
  { name: "count", label: "Motes", type: "range", min: 60, max: 420, step: 10, default: 320 },
  { name: "speed", label: "Air drift", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  {
    name: "interaction",
    label: "Cursor",
    type: "select",
    options: [
      { value: "repel", label: "Waft the dust away" },
      { value: "attract", label: "Draw the dust in" },
      { value: "none", label: "Stir only" },
    ],
    default: "repel",
  },
  { name: "links", label: "Window light shaft", type: "toggle", default: true },
  { name: "linkDistance", label: "Depth of field", type: "range", min: 50, max: 180, step: 5, default: 110 },
];

/** Static poster frame: wall, beam and floor, shown until the canvas paints. */
export const PU_BACKGROUND =
  "linear-gradient(118deg, transparent 18%, rgba(255,180,90,.16) 30%, rgba(255,180,90,.06) 46%, transparent 56%), linear-gradient(180deg, #2c1e15 0%, #1b130d 76%, #120c08 100%)";

export const OPTIONS_TYPE = `interface SunbeamOptions {
  /** Mote tint. */
  color: string;
  /** Sunlight tint. */
  accent: string;
  count: number;
  /** Air drift multiplier. 0 holds the air still; the cursor still stirs it. */
  speed: number;
  interaction: string;
  /** Window light shaft; off gives an even lamp glow. */
  links: boolean;
  /** Depth of field: larger values give bigger out-of-focus motes in front. */
  linkDistance: number;
  /** Waves an invisible hand through the beam every few seconds. */
  autoStir: boolean;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

export const ENGINE = `${RGB_HELPER}

${engineOpen("mountSunbeamDust", "SunbeamOptions")}
  const S = 7; // x, y (0 – 1), depth, vx, vy, phase, size jitter
  const M = hexRgb(o.color);
  const L = hexRgb(o.accent);
  const rgba = (c/*: number[]*/, a/*: number*/) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, Math.min(1, a)) + ")";
  const bg = document.createElement("canvas");
  const sharp = document.createElement("canvas");
  const soft = document.createElement("canvas");
  let ps = new Float32Array(0);
  let sprites = false;
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // Beam: top edge at the window (off the top left), bottom edge on the floor.
  const BEAM = [0.04, -0.06, 0.34, -0.06, 0.9, 0.9, 0.54, 0.95];
  let prevAir = { x: 0, y: 0 };
  const air = { x: 0, y: 0, vx: 0, vy: 0, on: false };

  function smooth(a/*: number*/, b/*: number*/, v/*: number*/) {
    const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }
  // 0 – 1: how much sunlight reaches a point.
  function lit(x/*: number*/, y/*: number*/) {
    if (!o.links) return 0.42;
    const tx = (BEAM[0] + BEAM[2]) / 2;
    const ty = (BEAM[1] + BEAM[3]) / 2;
    const bx = (BEAM[4] + BEAM[6]) / 2;
    const by = (BEAM[5] + BEAM[7]) / 2;
    const dx = bx - tx;
    const dy = by - ty;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const px = x / w - tx;
    const py = y / h - ty;
    const t = (px * ux + py * uy) / len;
    if (t < 0 || t > 1.02) return 0;
    const perp = Math.abs(px * -uy + py * ux);
    const half = 0.15 + t * 0.07;
    return (1 - smooth(0.5, 1, perp / half)) * (1 - 0.45 * t);
  }
  function sprite(c/*: HTMLCanvasElement*/, bokeh/*: boolean*/) {
    const R = 32;
    c.width = R * 2;
    c.height = R * 2;
    const g = c.getContext("2d");
    if (!g) return;
    const grad = g.createRadialGradient(R, R, 0, R, R, R);
    if (bokeh) {
      grad.addColorStop(0, rgba(M, 0.55));
      grad.addColorStop(0.72, rgba(M, 0.62));
      grad.addColorStop(0.86, rgba(M, 0.8));
      grad.addColorStop(1, rgba(M, 0));
    } else {
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.3, rgba(M, 0.95));
      grad.addColorStop(0.55, rgba(M, 0.32));
      grad.addColorStop(1, rgba(M, 0));
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, R * 2, R * 2);
  }
  function painting() {
    bg.width = Math.max(1, Math.round(w));
    bg.height = Math.max(1, Math.round(h));
    const g = bg.getContext("2d", { willReadFrequently: true });
    if (!g) return;
    const wall = g.createLinearGradient(0, 0, 0, h);
    wall.addColorStop(0, "#2c1e15");
    wall.addColorStop(0.76, "#1b130d");
    wall.addColorStop(0.77, "#16100b");
    wall.addColorStop(1, "#0f0a07");
    g.fillStyle = wall;
    g.fillRect(0, 0, w, h);
    // Cool fill light from the right keeps the shadows from going flat.
    const fill = g.createRadialGradient(w * 1.05, h * 0.45, 0, w * 1.05, h * 0.45, Math.max(1, w * 0.6));
    fill.addColorStop(0, "rgba(120,140,150,0.16)");
    fill.addColorStop(1, "rgba(120,140,150,0)");
    g.fillStyle = fill;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(w * 0.19, 0, 0, w * 0.19, 0, Math.max(1, w * 0.42));
    glow.addColorStop(0, rgba(L, 0.42));
    glow.addColorStop(1, rgba(L, 0));
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    if (o.links) {
      for (let pass = 0; pass < 2; pass++) {
        const k = pass ? 0.45 : 1;
        const cx = (BEAM[0] + BEAM[2] + BEAM[4] + BEAM[6]) / 4;
        const cy = (BEAM[1] + BEAM[3] + BEAM[5] + BEAM[7]) / 4;
        g.beginPath();
        for (let i = 0; i < 8; i += 2) {
          const x = (cx + (BEAM[i] - cx) * (pass ? 0.5 : 1)) * w;
          const y = (cy + (BEAM[i + 1] - cy) * (pass ? 0.9 : 1)) * h;
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.closePath();
        const beam = g.createLinearGradient(w * 0.2, 0, w * 0.72, h);
        beam.addColorStop(0, rgba(L, 0.2 * k + 0.04));
        beam.addColorStop(0.7, rgba(L, 0.07 * k));
        beam.addColorStop(1, rgba(L, 0.02));
        g.fillStyle = beam;
        g.fill();
      }
      // The window, projected on the floor: four panes split by mullions.
      const fx = [0.53, 0.87, 0.98, 0.6];
      const fy = [0.8, 0.8, 0.98, 0.98];
      for (let pi = 0; pi < 2; pi++) {
        for (let pj = 0; pj < 2; pj++) {
          const q = (u/*: number*/, v/*: number*/) => {
            const x0 = fx[0] + (fx[1] - fx[0]) * u;
            const x1 = fx[3] + (fx[2] - fx[3]) * u;
            return [(x0 + (x1 - x0) * v) * w, (fy[0] + (fy[3] - fy[0]) * v) * h];
          };
          const gap = 0.035;
          const u0 = pi * 0.5 + gap;
          const u1 = pi * 0.5 + 0.5 - gap;
          const v0 = pj * 0.5 + gap * 1.6;
          const v1 = pj * 0.5 + 0.5 - gap * 1.6;
          const pts = [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
          g.beginPath();
          g.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < 4; k++) g.lineTo(pts[k][0], pts[k][1]);
          g.closePath();
          g.fillStyle = rgba(L, 0.3 - pj * 0.08);
          g.fill();
        }
      }
    } else {
      const lamp = g.createRadialGradient(w * 0.5, h * 0.55, 0, w * 0.5, h * 0.55, Math.max(1, Math.max(w, h) * 0.6));
      lamp.addColorStop(0, rgba(L, 0.2));
      lamp.addColorStop(1, rgba(L, 0));
      g.fillStyle = lamp;
      g.fillRect(0, 0, w, h);
    }
    g.globalCompositeOperation = "source-over";
    const vig = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.3, w / 2, h * 0.48, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(6,3,1,0.62)");
    g.fillStyle = vig;
    g.fillRect(0, 0, w, h);
    // Film grain, about 3 %.
    const img = g.getImageData(0, 0, bg.width, bg.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (rand() - 0.5) * 16;
      d[i] += v;
      d[i + 1] += v;
      d[i + 2] += v;
    }
    g.putImageData(img, 0, 0);
  }

  function setup() {
    if (ps.length !== o.count * S) {
      seed = 7;
      ps = new Float32Array(o.count * S);
      for (let i = 0; i < ps.length; i += S) {
        ps[i] = rand();
        ps[i + 1] = rand();
        ps[i + 2] = Math.pow(rand(), 1.4);
        ps[i + 5] = rand() * Math.PI * 2;
        ps[i + 6] = 0.6 + rand() * 0.8;
      }
    }
    if (!sprites) {
      sprite(sharp, false);
      sprite(soft, true);
      sprites = true;
    }
    painting();
  }

  function step(t/*: number*/, dt/*: number*/) {
    // The air: a real pointer, or an invisible hand that sweeps through the beam now and then.
    let ax = 0;
    let ay = 0;
    let on = false;
    if (pointer.active) {
      ax = pointer.x;
      ay = pointer.y;
      on = true;
    } else if (o.autoStir) {
      const u = (t % 7) / 7;
      if (u > 0.55 && u < 0.85) {
        const k = (u - 0.55) / 0.3;
        ax = w * (0.1 + 0.9 * k);
        ay = h * (0.25 + 0.35 * Math.sin(k * Math.PI));
        on = true;
      }
    }
    const vx = on && air.on ? (ax - prevAir.x) / Math.max(dt, 1e-3) : 0;
    const vy = on && air.on ? (ay - prevAir.y) / Math.max(dt, 1e-3) : 0;
    air.vx += (vx - air.vx) * Math.min(1, dt * 10);
    air.vy += (vy - air.vy) * Math.min(1, dt * 10);
    prevAir = { x: ax, y: ay };
    air.on = on;
    const reach = Math.min(w, h) * 0.22;
    const drag = Math.exp(-dt * 0.9);
    for (let i = 0; i < ps.length; i += S) {
      const ph = ps[i + 5];
      const z = ps[i + 2];
      const x = ps[i] * w;
      const y = ps[i + 1] * h;
      // Slow turbulence plus a little convection where the sun warms the air.
      let fx = (Math.sin(t * 0.37 + ph * 5.1) * 0.006 + Math.sin(t * 1.1 + ph * 2.3) * 0.003) * o.speed;
      let fy = (Math.cos(t * 0.31 + ph * 4.7) * 0.005 - 0.004 * lit(x, y)) * o.speed;
      if (on) {
        const dx = x - ax;
        const dy = y - ay;
        const d = Math.hypot(dx, dy);
        if (d < reach) {
          const f = 1 - d / reach;
          // Stir: the moving hand drags the air with it; then push or pull.
          fx += (air.vx / w) * f * 1.6;
          fy += (air.vy / h) * f * 1.6;
          const dir = o.interaction === "attract" ? -1 : o.interaction === "repel" ? 1 : 0;
          fx += (dir * dx) / Math.max(1, d) * f * f * 0.9 * (h / w);
          fy += (dir * dy) / Math.max(1, d) * f * f * 0.9;
        }
      }
      ps[i + 3] = ps[i + 3] * drag + fx * dt;
      ps[i + 4] = ps[i + 4] * drag + fy * dt;
      ps[i] += ps[i + 3] * dt * (0.5 + z);
      ps[i + 1] += ps[i + 4] * dt * (0.5 + z);
      if (ps[i] < -0.05) ps[i] += 1.1;
      if (ps[i] > 1.05) ps[i] -= 1.1;
      if (ps[i + 1] < -0.05) ps[i + 1] += 1.1;
      if (ps[i + 1] > 1.05) ps[i + 1] -= 1.1;
    }
  }

  function draw(t/*: number*/) {
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.drawImage(bg, 0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const dof = o.linkDistance / 110;
    const unit = Math.min(w, h) / 420;
    for (let i = 0; i < ps.length; i += S) {
      const z = ps[i + 2];
      const x = ps[i] * w;
      const y = ps[i + 1] * h;
      const l = lit(x, y);
      if (l < 0.02 && z < 0.75) continue;
      // Motes catch the sun as they tumble: a slow shimmer with the odd bright glint.
      const ph = ps[i + 5];
      const glint = 0.7 + 0.3 * Math.sin(t * 1.7 + ph * 9) + 0.9 * Math.pow(Math.max(0, Math.sin(t * 0.9 + ph * 13)), 24);
      const bokeh = z > 0.72;
      const r = Math.max(0.5, (1.3 + z * z * 3.4 * (bokeh ? dof : 1)) * ps[i + 6] * unit * (bokeh ? 2.4 : 1));
      ctx.globalAlpha = Math.max(0, Math.min(1, (0.04 + 1.1 * l) * glint * (bokeh ? 0.42 / dof : 0.6 + 0.6 * z)));
      ctx.drawImage(bokeh ? soft : sharp, x - r * 2, y - r * 2, r * 4, r * 4);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

${engineTail(2, 4).replace("window.devicePixelRatio || 1, 2)", "window.devicePixelRatio || 1, o.maxDpr)")}
}`;

export const entry: LibraryEntry = {
  key: "particle-universe",
  name: "Sunbeam dust",
  group: "background",
  summary: "Dust motes drift through a shaft of afternoon window light, visible only where the sun catches them, and swirl when you wave through them.",
  description:
    "A shaft of low afternoon sun falls through a window into a warm, dim room and lands on the floor as four bright panes. The air is full of dust, but, as in a real room, you only see it inside the beam: each mote is lit by how deep it sits in the shaft, shimmers as it tumbles and now and then flashes a bright glint. Motes close to the lens are out of focus and bloom into soft discs, and the far ones are pin-sharp.\n\nThe dust moves like dust. It rides slow turbulence, rises a little where the sun warms the air, and has inertia. Wave the pointer through the beam and the air follows your hand, swirling the motes along before they drift back to rest. You can also have the cursor waft the dust away or draw it in.\n\nThe room, the beam, the window light and a 3 % film grain are painted once to an offscreen canvas, so each frame is one image plus a few hundred sprites. Turn the shaft off for an even lamp-lit haze.",
  controls,
  generate(values) {
    const c = color(values, "color", "#fff0d4");
    const a = color(values, "accent", "#ffb45a");
    const count = Math.round(num(values, "count", 320));
    const speed = num(values, "speed", 0.6);
    const raw = str(values, "interaction", "repel");
    const interaction = raw === "attract" || raw === "none" ? raw : "repel";
    const links = bool(values, "links", true);
    const dof = num(values, "linkDistance", 110);

    const react = `"use client";

import { useEffect, useRef } from "react";

${OPTIONS_TYPE}

${toTs(ENGINE)}

export interface SunbeamDustProps {
  /** Mote tint. */
  color?: string;
  /** Sunlight tint. */
  accent?: string;
  count?: number;
  /** Air drift multiplier. */
  speed?: number;
  interaction?: "repel" | "attract" | "none";
  /** Window light shaft; false gives an even lamp glow. */
  shaft?: boolean;
  /** Depth of field, 50 – 180. */
  depthOfField?: number;
  /** Waves an invisible hand through the beam every few seconds. */
  autoStir?: boolean;
  className?: string;
}

export function SunbeamDust({
  color = "${c}",
  accent = "${a}",
  count = ${count},
  speed = ${n(speed)},
  interaction = "${interaction}",
  shaft = ${links},
  depthOfField = ${n(dof)},
  autoStir = false,
  className,
}: SunbeamDustProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountSunbeamDust(canvas, { color, accent, count, speed, interaction, links: shaft, linkDistance: depthOfField, autoStir, maxDpr: 2 });
  }, [color, accent, count, speed, interaction, shaft, depthOfField, autoStir]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${PU_BACKGROUND}" }}>
      <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "pan-y" }} />
    </div>
  );
}
`;

    const htmlOut = canvasPage(
      "Sunbeam dust",
      "#120c08",
      `  .sunbeam { position: relative; height: 100%; overflow: hidden; background: ${PU_BACKGROUND}; }\n  .sunbeam canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; }`,
      `<div class="sunbeam"><canvas aria-hidden="true"></canvas></div>`,
      `${toJs(ENGINE)}
mountSunbeamDust(document.querySelector(".sunbeam canvas"), {
  color: "${c}", accent: "${a}", count: ${count}, speed: ${n(speed)},
  interaction: "${interaction}", links: ${links}, linkDistance: ${n(dof)}, autoStir: false, maxDpr: 2,
});`,
    );
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy particle-universe.tsx into your components folder.", "Render <SunbeamDust /> inside a container with a height; place content above it."],
  usage: `<SunbeamDust className="h-screen w-full" interaction="repel" shaft />`,
  accessibility:
    "Decorative canvas, aria-hidden; the container shows a painted gradient of the same room before the canvas draws. With prefers-reduced-motion the room renders one still frame with the dust at rest. The loop pauses when the canvas leaves the viewport or the tab is hidden.",
  browserNotes:
    "Canvas 2D with additive sprites and pointer events (mouse, pen and touch). The background and grain are painted once per resize. Keep the mote count under about 500 on low-end phones. DPR capped at 2.",
  tags: ["particles", "dust", "sunlight", "canvas", "cursor", "atmosphere", "hero"],
  tier: "premium",
  price: { amountMinor: 600, currency: "USD" },
  tone: "dark",
  featured: true,
};
