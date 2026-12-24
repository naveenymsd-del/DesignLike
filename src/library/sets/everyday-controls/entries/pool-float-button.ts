import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Dive in", maxLength: 18 },
  { name: "vinyl", label: "Vinyl colour", type: "color", default: "#ff6a4d" },
  { name: "stripe", label: "Stripe colour", type: "color", default: "#fff3df" },
  { name: "water", label: "Water colour", type: "color", default: "#1fb3c4" },
  { name: "bob", label: "Bob amount", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "wobble", label: "Wobble", type: "range", min: 0.1, max: 1, step: 0.05, default: 0.6 },
];

const ENGINE = String.raw`function mountPoolFloat(root/*@: HTMLElement*/, o/*@: PoolFloatButtonOptions*/)/*@: () => void*/ {
  /*@type Ripple = { age: number; life: number; power: number };*/
  const reduced = ecReduced();
  const PAD = 160;
  const body = root.querySelector(".ec-pf__body")/*@ as HTMLElement*/;
  const [wr, wg, wb] = ecRgb(o.water);
  const sq/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const dip/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const tilt/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const ripples/*@: Ripple[]*/ = [];
  let touched = false;
  let pressed = false;
  let demoAt = 1.0;
  let demoUp = -1;
  let time = 0;
  let lastRipple = -1;

  const layer = ecCanvas(root, "ec-pf__water", o.maxDpr, () => loop.kick());
  const GW = 96;
  const GH = 64;
  const off = document.createElement("canvas");
  off.width = GW;
  off.height = GH;
  const octx = off.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const img = octx.createImageData(GW, GH);

  function pill(ctx/*@: CanvasRenderingContext2D*/, x/*@: number*/, y/*@: number*/, w/*@: number*/, h/*@: number*/) {
    const r = Math.min(h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();
  }

  function caustics(t/*@: number*/) {
    const d = img.data;
    for (let gy = 0; gy < GH; gy++) {
      const v = gy * 1.6;
      const ey = Math.min(gy, GH - 1 - gy) / 12;
      for (let gx = 0; gx < GW; gx++) {
        const u = gx * 1.6;
        const a = Math.sin(u * 0.21 + t * 0.9 + Math.sin(v * 0.17 + t * 0.6) * 1.7);
        const b = Math.sin(v * 0.26 - t * 0.7 + Math.sin(u * 0.13 - t * 0.5) * 1.9);
        const c = Math.sin((u - v) * 0.15 + t * 0.8);
        let val = 1 - Math.abs(a + b + c) / 3;
        val = val * val * val * val * val * val;
        const ex = Math.min(gx, GW - 1 - gx) / 16;
        const edge = Math.min(1, ex, ey);
        const i = (gy * GW + gx) * 4;
        d[i] = 255;
        d[i + 1] = 252;
        d[i + 2] = 226;
        d[i + 3] = Math.round(255 * Math.min(1, val * 0.75 * edge * edge));
      }
    }
    octx.putImageData(img, 0, 0);
  }

  function place(bobY/*@: number*/, rot/*@: number*/) {
    const s = sq.x;
    const sx = 1 + s * 0.085;
    const sy = 1 - s * 0.13;
    body.style.transform = "translate3d(0," + (bobY + dip.x * 4 + s * 3).toFixed(2) + "px,0) rotate(" + (rot + tilt.x).toFixed(2) + "deg) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    time = t;
    const W = root.offsetWidth || 300;
    const H = root.offsetHeight || 96;
    const LW = W + PAD * 2;
    const LH = H + PAD * 2;
    if (o.autoplay && !touched && !reduced) {
      if (t >= demoAt) {
        press();
        demoUp = t + 0.24;
        demoAt = t + 3.8;
      }
      if (demoUp > 0 && t >= demoUp) {
        demoUp = -1;
        release();
      }
    }
    const damp = 16 - o.wobble * 12;
    ecSpring(sq, dt, 340, damp);
    ecSpring(dip, dt, 120, 9);
    ecSpring(tilt, dt, 90, 7);
    const amp = reduced ? 0 : o.bob;
    const bobY = Math.sin(t * 1.25) * 3.2 * amp + Math.sin(t * 0.53 + 1) * 1.6 * amp;
    const rot = Math.sin(t * 0.8 + 0.4) * 1.1 * amp;
    place(bobY, rot);

    const { ctx, canvas, w } = layer;
    const k = (w / LW) * layer.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, 0, 0);

    // Sunlight caustics on the pool floor.
    caustics(reduced ? 2.4 : t * 0.9);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.55;
    ctx.drawImage(off, 0, 0, LW, LH);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // The float's shadow on the floor, further away when it rides higher.
    const lift = -bobY * 0.6;
    ctx.save();
    ctx.filter = "blur(" + (12 + lift).toFixed(1) + "px)";
    ctx.fillStyle = "rgba(" + Math.round(wr * 0.12) + "," + Math.round(wg * 0.3) + "," + Math.round(wb * 0.42) + "," + (0.42 - sq.x * 0.05).toFixed(3) + ")";
    pill(ctx, PAD + 26 + lift, PAD + 40 + lift * 1.4, W - 10, H - 12);
    ctx.fill();
    ctx.restore();

    // Ripple rings spread from the float.
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.age += dt;
      if (r.age >= r.life) {
        ripples.splice(i, 1);
        continue;
      }
      const f = r.age / r.life;
      const grow = 6 + f * 120 * r.power;
      const a = (1 - f) * (1 - f) * 0.7 * r.power;
      pill(ctx, PAD - grow, PAD - grow * 0.8, W + grow * 2, H + grow * 1.6);
      ctx.lineWidth = 2.4 * (1 - f) + 0.6;
      ctx.strokeStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
      ctx.stroke();
      pill(ctx, PAD - grow + 3, PAD - grow * 0.8 + 4, W + grow * 2 - 6, H + grow * 1.6 - 8);
      ctx.lineWidth = 3 * (1 - f) + 0.5;
      ctx.strokeStyle = "rgba(" + Math.round(wr * 0.25) + "," + Math.round(wg * 0.45) + "," + Math.round(wb * 0.55) + "," + (a * 0.35).toFixed(3) + ")";
      ctx.stroke();
    }

    // Meniscus: a bright wet rim where vinyl meets water.
    const glint = 0.28 + 0.1 * Math.sin(t * 2.1);
    pill(ctx, PAD - 4, PAD - 3 + bobY * 0.4, W + 8, H + 8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,255,255," + glint.toFixed(3) + ")";
    ctx.stroke();

    if (reduced) return false;
    if (!pressed && Math.abs(sq.x) < 0.001 && Math.abs(sq.v) < 0.01 && amp === 0 && !ripples.length && !(o.autoplay && !touched)) return false;
    return true;
  };

  function press() {
    pressed = true;
    sq.to = 1;
    dip.to = 1;
    loop.kick();
  }
  function release() {
    if (!pressed) return;
    pressed = false;
    sq.to = 0;
    dip.to = root.matches(":hover") ? 0.4 : 0;
    if (time - lastRipple > 0.12) {
      ripples.push({ age: 0, life: 1.6, power: 1 });
      ripples.push({ age: -0.22, life: 1.7, power: 0.7 });
      lastRipple = time;
    }
    loop.kick();
  }

  const loop = ecLoop(root, frame);

  const down = () => {
    touched = true;
    press();
  };
  const move = (e/*@: PointerEvent*/) => {
    if (reduced) return;
    const r = root.getBoundingClientRect();
    const nx = (e.clientX - r.left) / (r.width || 1) - 0.5;
    tilt.to = nx * 4;
    if (!pressed) dip.to = 0.4;
    loop.kick();
  };
  const leave = () => {
    tilt.to = 0;
    dip.to = 0;
    release();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    if (e.key !== " " && e.key !== "Enter") return;
    touched = true;
    if (e.type === "keydown" && !pressed) press();
    if (e.type === "keyup") release();
  };
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointerup", release);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("keydown", key);
  root.addEventListener("keyup", key);
  root.addEventListener("blur", release);
  return () => {
    loop.stop();
    layer.destroy();
    body.style.transform = "";
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointerup", release);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("keydown", key);
    root.removeEventListener("keyup", key);
    root.removeEventListener("blur", release);
  };
}`;

const CSS = String.raw`.ec-pf { position: relative; isolation: isolate; display: block; width: 300px; height: 96px; padding: 0; border: 0; border-radius: 48px; background: transparent; cursor: pointer; font: 800 21px/1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.01em; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.ec-pf:focus-visible { outline: 3px solid var(--pf-focus); outline-offset: 10px; }
.ec-pf__water { position: absolute; z-index: 0; left: -160px; top: -160px; width: calc(100% + 320px); height: calc(100% + 320px); pointer-events: none; }
.ec-pf__body { position: absolute; z-index: 1; inset: 0; border-radius: inherit; transform-origin: 50% 60%; will-change: transform; }
.ec-pf__vinyl { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; background: radial-gradient(60% 70% at 28% 12%, rgba(255,255,255,.55), rgba(255,255,255,0) 62%), linear-gradient(180deg, rgba(255,255,255,.2), transparent 32%, transparent 58%, rgba(60,10,0,.32)), repeating-linear-gradient(90deg, var(--pf-vinyl) 0 34px, var(--pf-stripe) 34px 58px); box-shadow: inset 0 9px 12px -5px rgba(255,255,255,.6), inset 0 -16px 20px -8px rgba(70,15,0,.38), inset 14px 0 18px -10px rgba(70,15,0,.25), inset -14px 0 18px -10px rgba(70,15,0,.3), 0 0 0 1px rgba(90,25,10,.22); }
.ec-pf__vinyl::before { content: ""; position: absolute; inset: 15px 30px; border-radius: 999px; box-shadow: 0 0 0 1.5px rgba(90,25,10,.16), inset 0 2px 0 rgba(255,255,255,.35), 0 2px 0 rgba(255,255,255,.3), inset 0 -8px 12px -6px rgba(70,15,0,.22); }
.ec-pf__vinyl::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 38%; background: linear-gradient(180deg, transparent, var(--pf-wet) 75%); }
.ec-pf__gloss { position: absolute; left: 13%; top: 9px; width: 46%; height: 9px; border-radius: 999px; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.95) 25%, rgba(255,255,255,.75) 70%, rgba(255,255,255,0)); filter: blur(.6px); transform: rotate(-1.5deg); pointer-events: none; }
.ec-pf__gloss::after { content: ""; position: absolute; right: -40px; top: 2px; width: 9px; height: 6px; border-radius: 50%; background: rgba(255,255,255,.9); }
.ec-pf__valve { position: absolute; right: 22px; top: 16px; width: 15px; height: 15px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fffdf8, #e6ddd0 45%, #b9ab98); box-shadow: 0 0 0 2.5px rgba(255,255,255,.5), 0 2px 3px rgba(80,20,5,.4), inset 0 -1px 2px rgba(0,0,0,.2); }
.ec-pf__valve::after { content: ""; position: absolute; left: 4px; top: 4px; width: 7px; height: 7px; border-radius: 50%; box-shadow: inset 0 1px 2px rgba(0,0,0,.3); }
.ec-pf__label { position: absolute; z-index: 2; left: 50%; top: 50%; padding: 9px 18px 8px; border-radius: 999px; transform: translate(-50%,-50%); white-space: nowrap; color: var(--pf-decal-ink); background: linear-gradient(180deg, var(--pf-decal-hi), var(--pf-decal)); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 -2px 4px rgba(0,0,0,.25), 0 1px 0 rgba(255,255,255,.4); text-shadow: 0 1px 0 rgba(0,0,0,.3); }
.ec-pf__label::after { content: ""; position: absolute; left: 14%; right: 40%; top: 3px; height: 4px; border-radius: 999px; background: rgba(255,255,255,.28); }
.ec-pf-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(80% 70% at 22% 10%, rgba(255,252,225,.38), transparent 55%), repeating-linear-gradient(0deg, rgba(255,255,255,.1) 0 1.5px, transparent 1.5px 46px), repeating-linear-gradient(90deg, rgba(255,255,255,.1) 0 1.5px, transparent 1.5px 46px), radial-gradient(130% 120% at 50% 40%, var(--pf-water-hi), var(--pf-water) 55%, var(--pf-water-lo)); }`;

export const spec: EcSpec = {
  key: "pool-float-button",
  fn: "mountPoolFloat",
  component: "PoolFloatButton",
  title: "Pool float button",
  hint: "Press the float to dunk it. Hover and it tips toward you.",
  kind: "button",
  helpers: ["reduced", "loop", "canvas", "rgb", "spring"],
  engine: ENGINE,
  optionsType: "water: string; bob: number; wobble: number;",
  css: CSS,
  fit: { card: 0.62, stage: 0.45 },
  rootClass: "ec-pf",
  stageClass: "ec-pf-stage",
  vars: (v) => {
    const vinyl = color(v, "vinyl", "#ff6a4d");
    const stripe = color(v, "stripe", "#fff3df");
    const water = color(v, "water", "#1fb3c4");
    const decal = blend(water, "#062a3a", 0.72);
    return {
      "--pf-vinyl": vinyl,
      "--pf-stripe": stripe,
      "--pf-decal": decal,
      "--pf-decal-hi": mix(decal, 0.16),
      "--pf-decal-ink": "#fff6e6",
      "--pf-focus": "#fff6e6",
      "--pf-wet": blend(water, "#0a5d70", 0.3) + "8c",
      "--pf-water": water,
      "--pf-water-hi": mix(water, 0.28),
      "--pf-water-lo": blend(water, "#06394a", 0.6),
    };
  },
  options: (v) => ({
    water: color(v, "water", "#1fb3c4"),
    bob: num(v, "bob", 0.55),
    wobble: num(v, "wobble", 0.6),
  }),
  label: (v) => str(v, "label", "Dive in") || "Dive in",
  inner: (_v, label) =>
    `<span class="ec-pf__body"><span class="ec-pf__vinyl" aria-hidden="true"></span><span class="ec-pf__gloss" aria-hidden="true"></span><span class="ec-pf__valve" aria-hidden="true"></span><span class="ec-pf__label">${label}</span></span>`,
};

export const entry: LibraryEntry = {
  key: "pool-float-button",
  name: "Pool float button",
  group: "button",
  summary: "A glossy inflatable vinyl float bobbing in a sunlit pool. Press it and it squishes, wobbles and sends ripples across the water.",
  description:
    "A striped vinyl lounger floats in turquoise water, seen from the poolside. The vinyl has welded chamber seams, a soft key light, a sharp specular streak and a little valve plug; its underside is darkened where it sits in the water and a wet meniscus glints around its edge. Below, sunlight caustics shimmer across the pool tiles and the float's shadow drifts on the floor, falling further away as it rides higher.\n\nIt bobs and rocks gently on its own. Hover and it dips and tips toward your pointer; press and it squashes into the water, then springs back with a wobble you can tune and sends ripple rings out across the surface. Vinyl, stripe and water colours, bob and wobble are all controls.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy pool-float-button.tsx into your components folder.", "Use <PoolFloatButton label=\"Dive in\" onClick={...} /> like any button. Wrap it in <PoolFloatButtonStage> for the pool."],
  usage: `<PoolFloatButtonStage>
  <PoolFloatButton label="Dive in" onClick={() => openSummerSale()} />
</PoolFloatButtonStage>`,
  accessibility:
    "A native <button> named by its label, printed on a dark decal with more than 7:1 contrast. The vinyl and water are aria-hidden. Keyboard focus draws a cream outline clear of the float, and Enter or Space dunk it like a press. With prefers-reduced-motion the float sits still and the water shows one frozen frame of caustics.",
  browserNotes: "DOM, CSS and one Canvas 2D layer that extends 160px around the button for the water, so do not clip its parent. The floor shadow uses ctx.filter blur, which Safari before 17 ignores (the shadow is then sharper).",
  tags: ["button", "pool", "inflatable", "vinyl", "water", "summer"],
  tier: "premium",
  price: { amountMinor: 800, currency: "USD" },
  tone: "light",
};
