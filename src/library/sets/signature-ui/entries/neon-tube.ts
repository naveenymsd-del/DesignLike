import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Sign text", type: "text", default: "Open late", maxLength: 18 },
  { name: "gas", label: "Gas colour", type: "color", default: "#ff6a3d" },
  { name: "wall", label: "Plaster wall", type: "color", default: "#d9a88d" },
  { name: "flicker", label: "Warm-up flicker", type: "range", min: 0, max: 1, step: 0.05, default: 0.75 },
  { name: "glow", label: "Glow on the wall", type: "range", min: 0.2, max: 1.5, step: 0.05, default: 1 },
  { name: "tube", label: "Tube thickness", type: "range", min: 4, max: 10, step: 0.5, default: 6.5, unit: "px" },
];

const ENGINE = String.raw`function mountNeonTube(root/*@: HTMLElement*/, o/*@: NeonTubeButtonOptions*/)/*@: () => void*/ {
  /*@type Step = { at: number; level: number };*/
  const reduced = sigReduced();
  const NS = "http://www.w3.org/2000/svg";
  const PAD = 40;
  const uid = "sig-nt-" + Math.random().toString(36).slice(2, 9);
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "sig-nt__tube");
  svg.setAttribute("aria-hidden", "true");
  root.insertBefore(svg, root.firstChild);
  const el = (tag/*@: string*/, attrs/*@: Record<string, string | number>*/, parent/*@: Element*/) => {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, String(attrs[k]));
    parent.appendChild(node);
    return node;
  };

  let level = 0;
  let powered = false;
  let poweredAt = 0;
  let surge = 0;
  let surgeV = 0;
  let now = 0;
  let touched = false;
  let demoPrev = 0;
  let steps/*@: Step[]*/ = [];
  let glow/*@: Element | null*/ = null;
  let core/*@: Element | null*/ = null;
  let w = 0;
  let h = 0;

  function build() {
    w = root.clientWidth;
    h = root.clientHeight;
    if (!w || !h) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const W = w + PAD * 2;
    const H = h + PAD * 2;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    const T = o.tube;
    const defs = el("defs", {}, svg);
    const fg = el("filter", { id: uid + "-glow", x: "-30%", y: "-60%", width: "160%", height: "220%" }, defs);
    el("feGaussianBlur", { stdDeviation: T * 1.3 }, fg);
    const fs = el("filter", { id: uid + "-shadow", x: "-20%", y: "-40%", width: "140%", height: "180%" }, defs);
    el("feGaussianBlur", { stdDeviation: 2.2 }, fs);
    const mg = el("linearGradient", { id: uid + "-metal", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#fbfaf7" }, mg);
    el("stop", { offset: 0.45, "stop-color": "#a7a39b" }, mg);
    el("stop", { offset: 1, "stop-color": "#e3dfd7" }, mg);

    const ins = 13;
    const x0 = PAD + ins;
    const y0 = PAD + ins;
    const x1 = PAD + w - ins;
    const y1 = PAD + h - ins;
    const r = Math.min(24, (y1 - y0) / 2);
    const cx = PAD + w / 2;
    const g = 15;
    const d = "M" + (cx - g) + " " + y1 + " H" + (x0 + r) + " A" + r + " " + r + " 0 0 1 " + x0 + " " + (y1 - r) + " V" + (y0 + r) + " A" + r + " " + r + " 0 0 1 " + (x0 + r) + " " + y0 + " H" + (x1 - r) + " A" + r + " " + r + " 0 0 1 " + x1 + " " + (y0 + r) + " V" + (y1 - r) + " A" + r + " " + r + " 0 0 1 " + (x1 - r) + " " + y1 + " H" + (cx + g);
    const base = { d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" };
    // Shadow of the glass on the wall behind the clear panel.
    el("path", Object.assign({}, base, { stroke: "rgba(70,30,14,0.32)", "stroke-width": T, transform: "translate(4 7)", filter: "url(#" + uid + "-shadow)" }), svg);
    glow = el("path", Object.assign({}, base, { stroke: o.gas, "stroke-width": T * 2.6, filter: "url(#" + uid + "-glow)", opacity: 0 }), svg);
    // Unlit glass: a pale tinted tube with darker walls.
    el("path", Object.assign({}, base, { stroke: "rgba(70,40,30,0.28)", "stroke-width": T + 1.6 }), svg);
    el("path", Object.assign({}, base, { style: "stroke: var(--nt-glass)", "stroke-width": T }), svg);
    core = el("path", Object.assign({}, base, { style: "stroke: var(--nt-core)", "stroke-width": T * 0.55, opacity: 0 }), svg);
    // Specular streak along the upper wall of the glass.
    el("path", Object.assign({}, base, { stroke: "rgba(255,255,255,0.75)", "stroke-width": Math.max(0.8, T * 0.16), transform: "translate(-0.6 -" + (T * 0.22).toFixed(2) + ")" }), svg);

    // Electrode ends: blacked-out glass, a metal collar and the wire into the wall.
    [[cx - g, 1], [cx + g, -1]].forEach((e) => {
      const ex = e[0];
      const dir = e[1];
      el("path", { d: "M" + ex + " " + y1 + " h" + dir * 8, stroke: "#2b2320", "stroke-width": T + 0.6, "stroke-linecap": "round", fill: "none" }, svg);
      el("rect", { x: ex + dir * 8 - (dir > 0 ? 0 : 3), y: y1 - T / 2 - 1.5, width: 3, height: T + 3, rx: 1, fill: "url(#" + uid + "-metal)" }, svg);
      el("path", { d: "M" + (ex + dir * 10) + " " + y1 + " q" + dir * 4 + " 0 " + dir * 5 + " 7", stroke: "#3a302b", "stroke-width": 1.4, fill: "none", "stroke-linecap": "round" }, svg);
      el("circle", { cx: ex + dir * 15, cy: y1 + 7.5, r: 2.4, fill: "#3b2a22" }, svg);
    });
    // Mounting clips with their stand-offs.
    const clips = [[x0 + (x1 - x0) * 0.22, y0], [x0 + (x1 - x0) * 0.78, y0], [x0 + (x1 - x0) * 0.22, y1], [x0 + (x1 - x0) * 0.78, y1]];
    clips.forEach((c) => {
      el("ellipse", { cx: c[0] + 2, cy: c[1] + 4, rx: 4, ry: 2.5, fill: "rgba(70,30,14,0.25)" }, svg);
      el("rect", { x: c[0] - 2.6, y: c[1] - T / 2 - 2.6, width: 5.2, height: T + 5.2, rx: 1.6, fill: "url(#" + uid + "-metal)", stroke: "rgba(40,30,20,0.35)", "stroke-width": 0.6 }, svg);
    });
    paint();
  }

  function schedule() {
    // A warm-up pattern: a few stutters of partial ignition before the gas settles.
    steps = [];
    let t = 0;
    const n = Math.round(2 + o.flicker * 5);
    for (let i = 0; i < n && o.flicker > 0; i++) {
      t += 0.035 + Math.random() * 0.07;
      steps.push({ at: t, level: 0.25 + Math.random() * 0.65 });
      t += 0.03 + Math.random() * 0.08;
      steps.push({ at: t, level: Math.random() * 0.12 });
    }
    steps.push({ at: t + 0.05, level: -1 });
  }

  function target(s/*@: number*/) {
    if (!powered) return 0;
    for (let i = 0; i < steps.length; i++) {
      if (s < steps[i].at) return i === 0 ? 0 : steps[i - 1].level;
      if (steps[i].level < 0) break;
    }
    const last = steps.length ? steps[steps.length - 1].at : 0;
    return 0.82 + 0.18 * (1 - Math.exp(-(s - last) * 7));
  }

  function paint() {
    const on = Math.max(0, level + surge);
    root.style.setProperty("--on", Math.min(1.3, on).toFixed(3));
    if (glow) glow.setAttribute("opacity", Math.min(1, on * 0.9 * o.glow).toFixed(3));
    if (core) core.setAttribute("opacity", Math.min(1, on).toFixed(3));
  }

  function power(on/*@: boolean*/) {
    if (on === powered) return;
    powered = on;
    if (on) {
      poweredAt = now;
      schedule();
    }
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (!w || root.clientWidth !== w || root.clientHeight !== h) build();
    if (o.autoplay && !touched && !reduced) {
      const c = t % 6.5;
      if (c < demoPrev) demoPrev = 0;
      if (demoPrev < 0.6 && c >= 0.6) power(true);
      if (demoPrev < 3.4 && c >= 3.4) surgeV += 7;
      if (demoPrev < 5.6 && c >= 5.6) power(false);
      demoPrev = c;
    }
    const s = t - poweredAt;
    const tg = target(s);
    if (reduced) {
      level = powered ? 1 : 0;
      surge = 0;
    } else if (powered) {
      const inWarmup = steps.length > 0 && s < steps[steps.length - 1].at;
      level = inWarmup ? tg : level + (tg - level) * Math.min(1, dt * 12);
    } else {
      // Afterglow: the gas fades out over a quarter second.
      level *= Math.exp(-dt * 9);
    }
    // Brightness surge on click: a damped spring.
    surgeV += (-surge * 120 - surgeV * 12) * dt;
    surge += surgeV * dt;
    paint();
    if (reduced) return false;
    const settled = Math.abs(surge) < 0.002 && Math.abs(surgeV) < 0.01 && (powered ? s > 1.4 : level < 0.002);
    return !settled || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const enter = (e/*@: PointerEvent*/) => {
    touched = true;
    if (e.pointerType !== "touch") power(true);
  };
  const leave = () => power(false);
  const click = () => {
    touched = true;
    if (!powered) power(true);
    surgeV += 7;
    loop.kick();
  };
  const focus = () => {
    if (root.matches(":focus-visible")) {
      touched = true;
      power(true);
    }
  };
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", leave);
  return () => {
    loop.stop();
    svg.remove();
    root.style.removeProperty("--on");
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
  };
}`;

const CSS = String.raw`.sig-nt { --on: 0; position: relative; isolation: isolate; display: inline-grid; place-items: center; width: 320px; height: 104px; padding: 0 36px; border: 0; border-radius: 10px; cursor: pointer; color: color-mix(in srgb, var(--nt-core) calc(min(var(--on), 1) * 100%), var(--nt-glass-text)); font: 500 30px/1 ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Arial Rounded MT Bold", var(--font-display, system-ui), sans-serif; letter-spacing: .01em; background: linear-gradient(135deg, rgba(255,255,255,.3), rgba(255,255,255,.07) 45%, rgba(255,255,255,.14)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.55), inset 0 1px 0 rgba(255,255,255,.8), 0 1px 0 rgba(90,40,20,.18), 0 22px 30px -16px rgba(90,40,20,.4); -webkit-tap-highlight-color: transparent; }
.sig-nt::before { content: ""; position: absolute; z-index: -1; inset: -70px -90px; border-radius: 50%; background: radial-gradient(closest-side, var(--nt-spill), transparent); opacity: calc(min(var(--on), 1.2) * var(--nt-glow)); pointer-events: none; }
.sig-nt::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: radial-gradient(circle at 12px 12px, #fff 0 2.2px, #9a958c 2.6px 3.6px, transparent 4px), radial-gradient(circle at calc(100% - 12px) 12px, #fff 0 2.2px, #9a958c 2.6px 3.6px, transparent 4px), radial-gradient(circle at 12px calc(100% - 12px), #fff 0 2.2px, #9a958c 2.6px 3.6px, transparent 4px), radial-gradient(circle at calc(100% - 12px) calc(100% - 12px), #fff 0 2.2px, #9a958c 2.6px 3.6px, transparent 4px); }
.sig-nt:focus-visible { outline: 2px solid var(--nt-gas); outline-offset: 7px; }
.sig-nt__tube { position: absolute; z-index: 0; left: -40px; top: -40px; width: calc(100% + 80px); height: calc(100% + 80px); pointer-events: none; overflow: visible; }
.sig-nt__label { position: relative; z-index: 1; white-space: nowrap; -webkit-text-stroke: .4px rgba(255,255,255,calc(.5 - min(var(--on), 1) * .3)); text-shadow: 0 0 calc(var(--on) * 3px) var(--nt-gas), 0 0 calc(var(--on) * 10px) var(--nt-gas), 0 0 calc(var(--on) * 26px) var(--nt-gas-soft), 2px 5px 3px rgba(80,34,16,calc(.3 - min(var(--on), 1) * .18)); }
.sig-nt-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(45% 22% at 50% 66%, rgba(80,34,16,.18), transparent 70%), radial-gradient(85% 75% at 14% 8%, var(--nt-wall-hi), transparent 62%), linear-gradient(180deg, var(--nt-wall) 0%, var(--nt-wall-lo) 100%); }
.sig-nt-stage::before { content: ""; position: absolute; inset: 0; opacity: .55; mix-blend-mode: multiply; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.018 .03' numOctaves='4' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .62 0 0 0 0 .5 0 0 0 0 .44 0 0 0 .55 -.12'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23p)'/%3E%3C/svg%3E"); pointer-events: none; }
.sig-nt-stage > .sig-nt { position: relative; }`;

export const spec: SigSpec = {
  key: "neon-tube",
  fn: "mountNeonTube",
  component: "NeonTubeButton",
  title: "Neon tube button",
  kind: "button",
  hint: "Hover to strike the gas, click for a surge",
  helpers: ["reduced", "loop"],
  engine: ENGINE,
  optionsType: "gas: string; flicker: number; glow: number; tube: number;",
  css: CSS,
  rootClass: "sig-nt",
  stageClass: "sig-nt-stage",
  vars: (v) => {
    const gas = color(v, "gas", "#ff6a3d");
    const wall = color(v, "wall", "#d9a88d");
    return {
      "--nt-gas": gas,
      "--nt-gas-soft": alpha(gas, 0.55),
      "--nt-core": mix(gas, 0.82),
      "--nt-glass": alpha(blend(gas, "#f3ece4", 0.55), 0.72),
      "--nt-glass-text": blend(gas, "#8a5a48", 0.55),
      "--nt-spill": alpha(mix(gas, 0.15), 0.5),
      "--nt-glow": String(num(v, "glow", 1)),
      "--nt-wall": wall,
      "--nt-wall-hi": alpha(mix(wall, 0.45), 0.9),
      "--nt-wall-lo": mix(wall, -0.22),
    };
  },
  options: (v) => ({
    gas: color(v, "gas", "#ff6a3d"),
    flicker: num(v, "flicker", 0.75),
    glow: num(v, "glow", 1),
    tube: num(v, "tube", 6.5),
  }),
  label: (v) => str(v, "label", "Open late") || "Open late",
  inner: (_v, label) => `<span class="sig-nt__label">${label}</span>`,
};

export const entry: LibraryEntry = {
  key: "neon-tube",
  name: "Neon tube button",
  group: "button",
  summary: "A hand-bent neon sign on a clear acrylic panel. Hover and the gas stutters, catches and settles into a steady warm glow on the plaster.",
  description:
    "This is a small shop sign, not a glowing text effect. A glass tube is bent around a clear acrylic panel held off a plaster wall by four chrome stand-offs. You can see the glass when it is off: a pale tinted tube with a specular streak, blacked-out electrode ends, a metal collar, the wires disappearing into the wall and the clips holding it in place, all casting a soft shadow on the wall behind.\n\nPoint at it and the transformer strikes: the gas stutters through a few uneven partial ignitions before it catches and settles into a steady, buzz-free glow that spills warm light onto the plaster. Leave and it fades with a short afterglow. Click for a brief surge that springs back to steady.\n\nEverything is SVG and CSS custom properties. The animation loop runs only during warm-up, surges and fades, and sleeps while the sign is simply on or off. It is a native <button>.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy neon-tube.tsx into your components folder.", "Use <NeonTubeButton label=\"Open late\" onClick={...} />. It reads best on a light, warm wall: wrap it in <NeonTubeButtonStage> or give its parent your own backdrop."],
  usage: `<NeonTubeButtonStage>
  <NeonTubeButton label="Open late" onClick={book} />
</NeonTubeButtonStage>`,
  accessibility:
    "A real <button> with its sign text as the label. Keyboard focus strikes the gas and shows a visible outline; Enter and Space give the surge through the normal click. The unlit text keeps enough contrast against the panel to stay readable. With prefers-reduced-motion the sign switches on and off without flicker.",
  browserNotes: "Uses color-mix() and min() inside calc(), supported in current Chrome, Edge, Safari and Firefox. SVG blur filters on the glow are cheap at this size.",
  tags: ["button", "neon", "glass", "sign", "svg", "signature"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "light",
};
