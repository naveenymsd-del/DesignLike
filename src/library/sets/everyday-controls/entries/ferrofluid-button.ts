import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Charge the field", maxLength: 18 },
  { name: "dish", label: "Stone dish", type: "color", default: "#e8dfd1" },
  { name: "fluid", label: "Fluid tint", type: "color", default: "#0d0d12" },
  { name: "sheen", label: "Rim light", type: "color", default: "#9cc4e4" },
  { name: "strength", label: "Magnet strength", type: "range", min: 0.3, max: 2, step: 0.1, default: 1 },
  { name: "spikes", label: "Spike count", type: "range", min: 12, max: 40, step: 1, default: 26 },
  { name: "viscosity", label: "Viscosity", type: "range", min: 0.2, max: 1, step: 0.05, default: 0.5 },
];

const ENGINE = String.raw`function mountFerrofluid(root/*@: HTMLElement*/, o/*@: FerrofluidButtonOptions*/)/*@: () => void*/ {
  /*@type Spike = { k: number; h: number; v: number; to: number };*/
  const reduced = ecReduced();
  const B = 56;
  const M = 360;
  const S = Math.max(6, Math.round(o.spikes));
  const [fr, fg, fb] = ecRgb(o.fluid);
  const [sr, sg, sb] = ecRgb(o.sheen);
  let w = 1;
  let h = 1;
  let cx = 0;
  let cy = 0;
  let ra = 1;
  let rb = 1;
  // Boundary samples, uniform in arc length: base point and outward normal.
  const bx = new Float32Array(M);
  const by = new Float32Array(M);
  const nx = new Float32Array(M);
  const ny = new Float32Array(M);
  const disp = new Float32Array(M);
  const spikes/*@: Spike[]*/ = [];
  const ws = (M / S) * 0.46;
  let mx = -9999;
  let my = -9999;
  let near = 0;
  let boost = 0;
  let touched = false;
  let pointerIn = false;
  let field = 0;
  const drift/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const driftY/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };

  const layer = ecCanvas(root, "ec-ff__fx", o.maxDpr, () => {
    build();
    loop.kick();
  });

  function build() {
    w = root.offsetWidth || 320;
    h = root.offsetHeight || 116;
    cx = B + w / 2;
    cy = B + h / 2 + 4;
    ra = w * 0.4;
    rb = h * 0.3;
    const dense = 2048;
    const px/*@: number[]*/ = [];
    const py/*@: number[]*/ = [];
    const len/*@: number[]*/ = [0];
    for (let i = 0; i <= dense; i++) {
      const t = (i / dense) * Math.PI * 2;
      px.push(cx + Math.cos(t) * ra);
      py.push(cy + Math.sin(t) * rb);
      if (i > 0) len.push(len[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]));
    }
    const total = len[dense];
    let j = 0;
    for (let k = 0; k < M; k++) {
      const target = (k / M) * total;
      while (j < dense && len[j + 1] < target) j++;
      const f = (target - len[j]) / Math.max(1e-6, len[j + 1] - len[j]);
      const t = ((j + f) / dense) * Math.PI * 2;
      bx[k] = cx + Math.cos(t) * ra;
      by[k] = cy + Math.sin(t) * rb;
      const gx = Math.cos(t) / ra;
      const gy = Math.sin(t) / rb;
      const gl = Math.hypot(gx, gy) || 1;
      nx[k] = gx / gl;
      ny[k] = gy / gl;
    }
    spikes.length = 0;
    for (let i = 0; i < S; i++) spikes.push({ k: Math.round((i + 0.5) * (M / S)) % M, h: 0, v: 0, to: 0 });
  }

  function targets(dt/*@: number*/) {
    const active = near > 0.001;
    const k = 300 * (1.25 - o.viscosity);
    const d = 9 + 16 * o.viscosity;
    for (const s of spikes) {
      let to = 0;
      if (active) {
        const vx = mx - bx[s.k];
        const vy = my - by[s.k];
        const D = Math.hypot(vx, vy) || 1;
        const align = Math.max(0, (nx[s.k] * vx + ny[s.k] * vy) / D);
        to = 34 * o.strength * Math.pow(align, 1.6) / (1 + Math.pow(D / 105, 2)) * near;
        to = Math.min(to, Math.max(0, D - 10));
      }
      to += boost * 18 * (0.55 + 0.45 * Math.sin(s.k * 1.7));
      s.to = Math.min(to, 46);
      if (dt > 0) {
        const steps = Math.max(1, Math.ceil(dt / 0.008));
        const hh = dt / steps;
        for (let q = 0; q < steps; q++) {
          s.v += ((s.to - s.h) * k - s.v * d) * hh;
          s.h += s.v * hh;
        }
      } else s.h = s.to;
      if (s.h < 0) s.h = 0;
    }
    const fx = active ? Math.max(-1, Math.min(1, (mx - cx) / 220)) * 6 * near : 0;
    const fy = active ? Math.max(-1, Math.min(1, (my - cy) / 140)) * 3 * near : 0;
    drift.to = fx;
    driftY.to = fy;
    if (dt > 0) {
      ecSpring(drift, dt, 60, 9);
      ecSpring(driftY, dt, 60, 9);
    } else {
      drift.x = fx;
      driftY.x = fy;
    }
    // Surface field: peaks pop up inside the pool when the magnet hovers over it.
    const over = active ? near / (1 + Math.pow(Math.hypot((mx - cx) / ra, (my - cy) / (rb * 2.2)), 4)) : 0;
    const fieldTo = Math.min(1, over * o.strength + boost * 0.6);
    field += (fieldTo - field) * (dt > 0 ? Math.min(1, dt * (5 - 3 * o.viscosity)) : 1);
  }

  function shape() {
    disp.fill(0);
    for (const s of spikes) {
      if (s.h < 0.05) continue;
      const span = Math.ceil(ws);
      for (let q = -span; q <= span; q++) {
        const f = 1 - Math.abs(q) / ws;
        if (f <= 0) continue;
        const idx = (s.k + q + M) % M;
        disp[idx] += s.h * Math.pow(f, 2.3);
      }
    }
  }

  function pathAt(ctx/*@: CanvasRenderingContext2D*/, ox/*@: number*/, oy/*@: number*/) {
    ctx.beginPath();
    for (let k = 0; k < M; k++) {
      const x = bx[k] + nx[k] * disp[k] + drift.x + ox;
      const y = by[k] + ny[k] * disp[k] + driftY.x + oy;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  const rgba = (r/*@: number*/, g/*@: number*/, b/*@: number*/, a/*@: number*/) => "rgba(" + r + "," + g + "," + b + "," + a.toFixed(3) + ")";

  function draw() {
    const { canvas, ctx } = layer;
    const W = w + B * 2;
    const H = h + B * 2;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.clearRect(0, 0, W, H);
    shape();

    // Contact shadow in the stone well.
    ctx.save();
    ctx.filter = "blur(5px)";
    pathAt(ctx, 0, 5);
    ctx.fillStyle = "rgba(48,30,14,0.42)";
    ctx.fill();
    ctx.restore();

    // Body: near-black with a faint tint, darker toward the floor.
    const g = ctx.createLinearGradient(0, cy - rb - 40, 0, cy + rb + 12);
    g.addColorStop(0, rgba(Math.min(255, fr + 52), Math.min(255, fg + 52), Math.min(255, fb + 58), 1));
    g.addColorStop(0.42, rgba(fr, fg, fb, 1));
    g.addColorStop(1, rgba(Math.round(fr * 0.4), Math.round(fg * 0.4), Math.round(fb * 0.4), 1));
    pathAt(ctx, 0, 0);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    pathAt(ctx, 0, 0);
    ctx.clip();
    // Rosensweig peaks: a hex field of small cones, each with a pin highlight.
    if (field > 0.02) {
      const step = 15;
      for (let row = -4; row <= 4; row++) {
        for (let col = -12; col <= 12; col++) {
          const x = cx + drift.x + col * step + (row % 2 ? step / 2 : 0);
          const y = cy + driftY.x + row * step * 0.62;
          const e = Math.pow((x - cx) / (ra * 0.86), 2) + Math.pow((y - cy) / (rb * 0.8), 2);
          if (e > 1) continue;
          const local = field / (1 + Math.pow(Math.hypot(x - mx, (y - my) * 1.4) / 120, 2)) * (1 - e * 0.6);
          if (local < 0.04) continue;
          const r = 2 + 5.5 * local;
          const cg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.45, 0, x, y, r * 1.6);
          cg.addColorStop(0, rgba(255, 255, 255, 0.7 * local));
          cg.addColorStop(0.18, rgba(sr, sg, sb, 0.28 * local));
          cg.addColorStop(0.55, rgba(0, 0, 0, 0.25 * local));
          cg.addColorStop(1, rgba(0, 0, 0, 0));
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // Soft key-light reflection across the top of the pool.
    ctx.save();
    ctx.translate(cx - ra * 0.18 + drift.x, cy - rb * 0.52 + driftY.x);
    ctx.scale(1, 0.2);
    const kg = ctx.createRadialGradient(0, 0, 0, 0, 0, ra * 0.62);
    kg.addColorStop(0, "rgba(255,250,240,0.34)");
    kg.addColorStop(0.6, "rgba(255,250,240,0.08)");
    kg.addColorStop(1, "rgba(255,250,240,0)");
    ctx.fillStyle = kg;
    ctx.beginPath();
    ctx.arc(0, 0, ra * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Rim light from behind-right.
    const rg = ctx.createLinearGradient(cx - ra, cy - rb, cx + ra, cy + rb + 20);
    rg.addColorStop(0, rgba(sr, sg, sb, 0));
    rg.addColorStop(0.55, rgba(sr, sg, sb, 0.12));
    rg.addColorStop(1, rgba(sr, sg, sb, 0.75));
    ctx.save();
    ctx.filter = "blur(1.5px)";
    pathAt(ctx, 0, 0);
    ctx.strokeStyle = rg;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
    // Crisp specular edge where the surface rolls toward the key light.
    pathAt(ctx, 1.2, 2.4);
    ctx.strokeStyle = "rgba(255,252,246,0.5)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Spike flanks catch the light.
    ctx.lineCap = "round";
    for (const s of spikes) {
      if (s.h < 2.5) continue;
      const kk = s.k;
      const tipX = bx[kk] + nx[kk] * disp[kk] + drift.x;
      const tipY = by[kk] + ny[kk] * disp[kk] + driftY.x;
      const a = (kk - Math.round(ws * 0.7) + M) % M;
      const b = (kk + Math.round(ws * 0.7)) % M;
      const lit = bx[a] + by[a] < bx[b] + by[b] ? a : b;
      const fx0 = bx[lit] + nx[lit] * disp[lit] + drift.x;
      const fy0 = by[lit] + ny[lit] * disp[lit] + driftY.x;
      const t = Math.min(1, s.h / 22);
      ctx.strokeStyle = "rgba(255,250,242," + (0.55 * t).toFixed(3) + ")";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx0 + (tipX - fx0) * 0.25, fy0 + (tipY - fy0) * 0.25);
      ctx.lineTo(fx0 + (tipX - fx0) * 0.9, fy0 + (tipY - fy0) * 0.9);
      ctx.stroke();
      ctx.fillStyle = rgba(sr, sg, sb, 0.5 * t);
      ctx.beginPath();
      ctx.arc(tipX, tipY, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Showcase: a magnet drifts in from a new side each cycle, lingers, pulses once, leaves.
  let demoBase = 0;
  function demo(t/*@: number*/) {
    const cyc = Math.floor(t / 6.5);
    const ph = t - cyc * 6.5;
    const ang = -1.1 + Math.sin(cyc * 2.3) * 1.25;
    const inn = ph < 1.6 ? ph / 1.6 : ph < 4.4 ? 1 : Math.max(0, 1 - (ph - 4.4) / 1.6);
    const e = inn * inn * (3 - 2 * inn);
    const sway = Math.sin(ph * 0.9) * 0.35;
    const dist = 1.9 - 0.75 * e;
    mx = cx + Math.cos(ang + sway) * ra * dist * 0.85;
    my = cy + Math.sin(ang + sway) * rb * dist * 1.9;
    near = e;
    if (demoBase !== cyc && ph > 3) {
      demoBase = cyc;
      boost = 1;
    }
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (!spikes.length || root.offsetWidth !== w) build();
    if (o.autoplay && !touched && !reduced) demo(t);
    else if (!pointerIn) near = Math.max(0, near - dt * 2.5);
    else near = Math.min(1, near + dt * 6);
    if (boost > 0) boost = Math.max(0, boost - dt * 1.8);
    targets(reduced ? 0 : dt);
    draw();
    if (reduced) return false;
    let busy = boost > 0 || near > 0.001 || field > 0.01;
    for (const s of spikes) if (s.h > 0.05 || Math.abs(s.v) > 0.05) busy = true;
    return busy || (o.autoplay && !touched);
  };

  build();
  if (reduced) {
    // A composed still: a magnet hovering just above and to the right.
    mx = cx + ra * 0.55;
    my = cy - rb * 2.1;
    near = 1;
  }
  const loop = ecLoop(root, frame);

  const toLocal = (e/*@: PointerEvent*/) => {
    const r = root.getBoundingClientRect();
    const scale = r.width / (root.offsetWidth || 1) || 1;
    mx = (e.clientX - r.left) / scale + B;
    my = (e.clientY - r.top) / scale + B;
    const d = Math.hypot((mx - cx) / (ra + 150), (my - cy) / (rb + 130));
    pointerIn = d < 1;
  };
  const move = (e/*@: PointerEvent*/) => {
    if (reduced) return;
    toLocal(e);
    if (pointerIn) {
      touched = true;
      loop.kick();
    }
  };
  const out = (e/*@: PointerEvent*/) => {
    if (!e.relatedTarget) pointerIn = false;
  };
  const down = (e/*@: PointerEvent*/) => {
    touched = true;
    if (reduced) return;
    toLocal(e);
    pointerIn = true;
    boost = 1;
    loop.kick();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    if (reduced || (e.key !== "Enter" && e.key !== " ")) return;
    touched = true;
    if (!pointerIn) {
      mx = cx;
      my = cy - rb * 2.6;
      near = 1;
    }
    boost = 1;
    loop.kick();
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerout", out);
  root.addEventListener("pointerdown", down);
  root.addEventListener("keydown", key);
  return () => {
    loop.stop();
    layer.destroy();
    window.removeEventListener("pointermove", move);
    document.removeEventListener("pointerout", out);
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("keydown", key);
  };
}`;

const CSS = String.raw`.ec-ff { position: relative; isolation: isolate; display: grid; place-items: center; width: 320px; height: 116px; padding: 0; border: 0; border-radius: 58px; cursor: pointer; color: var(--ff-label); font: 620 18px/1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.012em; background: radial-gradient(circle at 18% 22%, rgba(120,96,70,.09) 0 1px, transparent 1.5px) 0 0 / 11px 13px, radial-gradient(circle at 70% 60%, rgba(255,255,255,.35) 0 1px, transparent 1.5px) 0 0 / 17px 9px, radial-gradient(120% 140% at 30% 0%, var(--ff-dish-hi), var(--ff-dish) 52%, var(--ff-dish-lo)); box-shadow: inset 0 10px 18px rgba(70,48,26,.32), inset 0 -3px 0 rgba(255,255,255,.55), inset 0 0 0 1px rgba(90,64,40,.18), 0 1px 0 rgba(255,255,255,.7), 0 2px 0 var(--ff-dish-lo), 0 20px 30px -14px rgba(60,40,20,.55), 0 6px 10px -4px rgba(60,40,20,.25); -webkit-tap-highlight-color: transparent; transition: transform .35s cubic-bezier(.3,1.6,.5,1); }
.ec-ff::before { content: ""; position: absolute; inset: 7px; border-radius: inherit; box-shadow: inset 0 3px 7px rgba(70,48,26,.35), inset 0 -1px 0 rgba(255,255,255,.4); pointer-events: none; }
.ec-ff:active { transform: translateY(1px) scale(.992); }
.ec-ff:focus-visible { outline: 3px solid var(--ff-ring); outline-offset: 6px; }
.ec-ff__fx { position: absolute; z-index: 1; left: -56px; top: -56px; width: calc(100% + 112px); height: calc(100% + 112px); pointer-events: none; }
.ec-ff__label { position: relative; z-index: 2; transform: translateY(4px); white-space: nowrap; text-shadow: 0 1px 0 rgba(0,0,0,.8), 0 0 14px rgba(0,0,0,.9); pointer-events: none; }
.ec-ff-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(55% 50% at 50% 48%, var(--ff-room-hi), transparent 75%), linear-gradient(180deg, var(--ff-room) 0%, var(--ff-room) 52%, var(--ff-floor) 100%); }
.ec-ff-stage::before { content: ""; position: absolute; left: -10%; right: -10%; top: 44%; bottom: 0; background: radial-gradient(60% 40% at 50% 30%, rgba(255,250,240,.5), transparent 70%); pointer-events: none; }`;

export const spec: EcSpec = {
  key: "ferrofluid-button",
  fn: "mountFerrofluid",
  component: "FerrofluidButton",
  title: "Ferrofluid button",
  hint: "Bring the pointer close: the fluid grows spikes toward it. Press to pull a burst.",
  kind: "button",
  helpers: ["reduced", "loop", "canvas", "rgb", "spring"],
  engine: ENGINE,
  optionsType: "fluid: string; sheen: string; strength: number; spikes: number; viscosity: number;",
  css: CSS,
  rootClass: "ec-ff",
  stageClass: "ec-ff-stage",
  fit: { card: 0.66, stage: 0.46 },
  vars: (v) => {
    const dish = color(v, "dish", "#e8dfd1");
    const sheen = color(v, "sheen", "#9cc4e4");
    return {
      "--ff-dish": dish,
      "--ff-dish-hi": mix(dish, 0.45),
      "--ff-dish-lo": mix(dish, -0.14),
      "--ff-label": "#f6efe2",
      "--ff-ring": mix(sheen, -0.35),
      "--ff-room": blend("#ece4d6", dish, 0.35),
      "--ff-room-hi": alpha("#fffaf1", 0.9),
      "--ff-floor": blend("#cdbfa8", dish, 0.25),
    };
  },
  options: (v) => ({
    fluid: color(v, "fluid", "#0d0d12"),
    sheen: color(v, "sheen", "#9cc4e4"),
    strength: num(v, "strength", 1),
    spikes: num(v, "spikes", 26),
    viscosity: num(v, "viscosity", 0.5),
  }),
  label: (v) => str(v, "label", "Charge the field") || "Charge the field",
  inner: (_v, label) => `<span class="ec-ff__label">${label}</span>`,
};

export const entry: LibraryEntry = {
  key: "ferrofluid-button",
  name: "Ferrofluid button",
  group: "button",
  summary: "A pool of glossy black ferrofluid in a stone dish that grows sharp spikes toward your pointer and calms flat when you leave.",
  description:
    "A shallow travertine dish holds a pool of magnetic fluid, lit like a product shot: a soft key reflection across the top, a cool rim light from behind, a crisp specular edge and a contact shadow in the stone. Bring the pointer near and the edge of the pool facing it rises into a crown of cone-shaped spikes, each one sprung so it overshoots and settles; hover right over it and a field of tiny peaks pops up across the surface.\n\nPress and the field surges, throwing every spike up at once before it slumps back. Move away and the fluid goes flat and still, and the animation loop sleeps. Spike count, magnet strength, viscosity, fluid tint, rim light and stone colour are all controls.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy ferrofluid-button.tsx into your components folder.", "Use <FerrofluidButton onClick={...} /> like any button. Give it ~60px of room: spikes can reach past the dish."],
  usage: `<FerrofluidButtonStage>
  <FerrofluidButton label="Charge the field" onClick={() => connect()} />
</FerrofluidButtonStage>`,
  accessibility:
    "A native <button> with its label as text in high-contrast cream over the black fluid, and a visible focus ring. Enter and Space pulse the fluid and click as usual. The canvas is aria-hidden and ignores pointer events. With prefers-reduced-motion the fluid is drawn once as a still frame and does not follow the pointer.",
  browserNotes: "Canvas 2D. Uses ctx.filter for the soft contact shadow and rim (skipped silently where unsupported, e.g. older Safari). The loop sleeps when the fluid is at rest.",
  tags: ["button", "ferrofluid", "magnetic", "canvas", "liquid", "physics"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "light",
  featured: true,
};
