import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, inkOn, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Follow the sun", maxLength: 22 },
  { name: "petal", label: "Petal colour", type: "color", default: "#f5b21c" },
  { name: "centre", label: "Seed head", type: "color", default: "#4d2c15" },
  { name: "button", label: "Enamel colour", type: "color", default: "#2f4c30" },
  { name: "petals", label: "Petal count", type: "range", min: 14, max: 32, step: 1, default: 22 },
  { name: "follow", label: "Follow strength", type: "range", min: 0.2, max: 1.5, step: 0.1, default: 1 },
];

const ENGINE = String.raw`function mountSunflower(root/*@: HTMLElement*/, o/*@: SunflowerButtonOptions*/)/*@: () => void*/ {
  const reduced = ecReduced();
  const q = (s/*@: string*/) => root.querySelector(s)/*@ as SVGElement*/;
  const svg = q(".ec-sf__flower");
  const head = q(".ec-sf__head");
  const back = q(".ec-sf__back");
  const disk = q(".ec-sf__disk");
  const stem = q(".ec-sf__stem");
  const leaves = q(".ec-sf__leaves");
  const petals = Array.from(root.querySelectorAll(".ec-sf__petal"))/*@ as SVGElement[]*/;
  const base = petals.map((p) => parseFloat(p.getAttribute("data-a") || "0"));
  const order = petals.map((p) => parseFloat(p.getAttribute("data-i") || "0"));
  const REST = 0.8;
  const bloom/*@: EcSpring[]*/ = petals.map(() => ({ x: reduced ? 0.96 : REST, v: 0, to: REST }));
  const yaw/*@: EcSpring*/ = { x: 0.18, v: 0, to: 0.18 };
  const pitch/*@: EcSpring*/ = { x: -0.12, v: 0, to: -0.12 };
  const lift/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const HX = 70;
  const HY = 58;
  const clamp = (x/*@: number*/, a/*@: number*/, b/*@: number*/) => Math.max(a, Math.min(b, x));
  let hovering = false;
  let touched = false;
  let pressed = false;
  let open = false;
  let openAt = -10;
  let now = 0;

  function setOpen(v/*@: boolean*/) {
    if (v === open) return;
    open = v;
    openAt = now;
    loop.kick();
  }

  function aim(cx/*@: number*/, cy/*@: number*/) {
    const r = svg.getBoundingClientRect();
    const k = r.width / 140 || 1;
    const dx = (cx - (r.left + HX * k)) / k;
    const dy = (cy - (r.top + HY * k)) / k;
    yaw.to = clamp(dx / 240, -1, 1) * 0.8 * o.follow;
    pitch.to = clamp(dy / 220, -1, 1) * 0.6 * o.follow;
    loop.kick();
  }

  function paint(t/*@: number*/) {
    const y = clamp(yaw.x, -0.95, 0.95);
    const p = clamp(pitch.x, -0.9, 0.9);
    const sway = reduced ? 0 : Math.sin(t * 1.05) * 0.6 + Math.sin(t * 0.37 + 1) * 0.4;
    const sx = Math.max(0.5, Math.cos(y * 1.05));
    const sy = Math.max(0.56, Math.cos(p * 1.1));
    const hx = HX + y * 9 + sway * 1.4;
    const hy = HY + p * 7;
    head.setAttribute("transform", "translate(" + hx.toFixed(2) + " " + hy.toFixed(2) + ") rotate(" + (sway * 2 + y * 6).toFixed(2) + ") skewX(" + (y * p * -16).toFixed(2) + ") scale(" + sx.toFixed(3) + " " + sy.toFixed(3) + ")");
    back.setAttribute("transform", "translate(" + (-y * 8).toFixed(2) + " " + (-p * 7).toFixed(2) + ")");
    disk.setAttribute("transform", "translate(" + (y * 8).toFixed(2) + " " + (p * 7).toFixed(2) + ") scale(" + (1 - Math.abs(y) * 0.05).toFixed(3) + ")");
    stem.setAttribute("d", "M70 136 Q " + (70 + sway * 4 + y * 7).toFixed(2) + " 104 " + hx.toFixed(2) + " " + (hy + 8).toFixed(2));
    leaves.setAttribute("transform", "rotate(" + (sway * 3 + y * 5).toFixed(2) + " 70 132)");
    for (let i = 0; i < petals.length; i++) {
      const b = bloom[i].x;
      const fl = reduced ? 0 : Math.sin(t * 2.3 + i * 1.7) * 0.9 * (0.4 + b * 0.6);
      petals[i].setAttribute("transform", "rotate(" + (base[i] + fl).toFixed(2) + ") translate(0 " + (-(12 + b * 2.5)).toFixed(2) + ") scale(" + (0.6 + 0.4 * b).toFixed(3) + " " + (0.46 + 0.54 * b).toFixed(3) + ")");
    }
    root.style.setProperty("--sf-lift", lift.x.toFixed(2) + "px");
    root.style.setProperty("--sf-glow", (0.25 + 0.75 * clamp((bloom[0].x - REST) / (1 - REST), 0, 1.3)).toFixed(3));
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced) {
      const c = t * 0.42;
      yaw.to = Math.sin(c) * 0.6 * o.follow;
      pitch.to = -0.16 + Math.sin(c * 1.7) * 0.2 * o.follow;
      const ph = t % 8;
      setOpen(ph > 2.2 && ph < 6.2);
    }
    lift.to = pressed ? 2 : hovering ? -3 : 0;
    const target = open ? 1 : REST;
    let busy = false;
    for (let i = 0; i < bloom.length; i++) {
      const b = bloom[i];
      if (now - openAt >= order[i] * 0.024) b.to = reduced ? 0.96 : target;
      if (reduced) b.x = b.to;
      else ecSpring(b, dt, 170, 9);
      if (Math.abs(b.v) > 0.002 || Math.abs(b.to - b.x) > 0.002) busy = true;
    }
    for (const s of [yaw, pitch]) {
      if (reduced) s.x = s.to;
      else ecSpring(s, dt, 34, 7);
      if (Math.abs(s.v) > 0.002 || Math.abs(s.to - s.x) > 0.002) busy = true;
    }
    if (reduced) lift.x = lift.to;
    else ecSpring(lift, dt, 320, 16);
    if (Math.abs(lift.v) > 0.01 || Math.abs(lift.to - lift.x) > 0.01) busy = true;
    paint(t);
    if (reduced) return false;
    return busy || hovering || (o.autoplay && !touched);
  };

  const loop = ecLoop(root, frame);
  const stage = root.parentElement || root;
  const touch = () => {
    touched = true;
  };
  const move = (e/*@: PointerEvent*/) => {
    if (touched) aim(e.clientX, e.clientY);
  };
  const enter = () => {
    touched = true;
    hovering = true;
    setOpen(true);
  };
  const leave = () => {
    hovering = false;
    pressed = false;
    if (!root.matches(":focus-visible")) setOpen(false);
    loop.kick();
  };
  const down = () => {
    touched = true;
    pressed = true;
    loop.kick();
  };
  const up = () => {
    pressed = false;
    loop.kick();
  };
  const click = () => {
    touched = true;
    for (const b of bloom) b.v += reduced ? 0 : 2.6;
    setOpen(true);
    loop.kick();
  };
  const focus = () => {
    if (!root.matches(":focus-visible")) return;
    touched = true;
    setOpen(true);
  };
  const blur = () => {
    if (!hovering) setOpen(false);
  };
  stage.addEventListener("pointermove", touch);
  window.addEventListener("pointermove", move);
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointerdown", down);
  window.addEventListener("pointerup", up);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", blur);
  return () => {
    loop.stop();
    stage.removeEventListener("pointermove", touch);
    window.removeEventListener("pointermove", move);
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", blur);
  };
}`;

const CSS = String.raw`.ec-sf { position: relative; display: block; width: 360px; height: 214px; padding: 0; border: 0; background: none; cursor: pointer; color: var(--sf-label); font: 650 23px/1.1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.02em; text-align: left; -webkit-tap-highlight-color: transparent; }
.ec-sf:focus-visible { outline: none; }
.ec-sf:focus-visible .ec-sf__pill { outline: 3px solid var(--sf-ring); outline-offset: 5px; }
.ec-sf__pill { position: absolute; left: 0; right: 0; bottom: 0; height: 84px; display: flex; flex-direction: column; justify-content: center; gap: 6px; padding: 0 26px 0 146px; border-radius: 42px; box-sizing: border-box; transform: translateY(var(--sf-lift, 0px)); background: radial-gradient(circle at 20% 30%, rgba(255,255,255,.16) 0 .7px, transparent 1.2px) 0 0 / 9px 11px, radial-gradient(circle at 60% 70%, rgba(0,0,0,.22) 0 .7px, transparent 1.2px) 3px 4px / 13px 10px, radial-gradient(120% 140% at 30% -30%, var(--sf-body-hi), var(--sf-body) 55%, var(--sf-body-lo)); box-shadow: inset 0 2px 1px rgba(255,255,255,.28), inset 0 -6px 14px rgba(0,0,0,.32), inset 0 0 0 1px rgba(0,0,0,.25), 0 1px 0 rgba(255,255,255,.4), 0 26px 30px -18px rgba(70,35,0,.65), 0 8px 10px -6px rgba(70,35,0,.4); }
.ec-sf__pill::after { content: ""; position: absolute; left: 22px; right: 22px; top: 6px; height: 22px; border-radius: 40px 40px 18px 18px; background: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0)); pointer-events: none; }
.ec-sf__label { position: relative; white-space: nowrap; text-shadow: 0 1px 0 rgba(0,0,0,.35); }
.ec-sf__sub { position: relative; display: flex; gap: 5px; align-items: center; }
.ec-sf__sub i { display: block; width: 6px; height: 6px; border-radius: 50%; background: var(--sf-petal); box-shadow: 0 0 0 1px rgba(0,0,0,.2), 0 0 calc(10px * var(--sf-glow, .3)) var(--sf-petal); opacity: calc(.45 + .55 * var(--sf-glow, .3)); }
.ec-sf__sub i:nth-child(2) { opacity: calc(.3 + .5 * var(--sf-glow, .3)); }
.ec-sf__sub i:nth-child(3) { opacity: calc(.2 + .4 * var(--sf-glow, .3)); }
.ec-sf__flower { position: absolute; z-index: 2; left: 4px; top: 0; width: 140px; height: 214px; overflow: visible; pointer-events: none; filter: drop-shadow(0 7px 6px rgba(90,45,0,.32)); }
.ec-sf__stem { fill: none; stroke: url(#ec-sf-stem); stroke-width: 5.5; stroke-linecap: round; }
.ec-sf__leaf { fill: url(#ec-sf-leaf); }
.ec-sf__vein { fill: none; stroke: rgba(240,255,200,.35); stroke-width: .9; stroke-linecap: round; }
.ec-sf__grommet { fill: url(#ec-sf-brass); }
.ec-sf__sepal { fill: var(--sf-sepal); }
.ec-sf__calyx { fill: var(--sf-sepal-lo); }
.ec-sf__back .ec-sf__petal path:first-child { fill: url(#ec-sf-petal-back); }
.ec-sf__front .ec-sf__petal path:first-child { fill: url(#ec-sf-petal); }
.ec-sf__petal path:last-child { fill: none; stroke: var(--sf-petal-vein); stroke-width: .7; stroke-linecap: round; }
.ec-sf__disk-bg { fill: url(#ec-sf-disk); }
.ec-sf__disk-rim { fill: none; stroke: var(--sf-rim); stroke-width: 2.4; stroke-dasharray: 1.2 1.6; }
.ec-sf__seed { fill: var(--sf-seed); }
.ec-sf__seed--hi { fill: var(--sf-seed-hi); }
.ec-sf__shine { fill: rgba(255,240,200,.16); }
.ec-sf__stop-a { stop-color: var(--sf-petal-lo); }
.ec-sf__stop-b { stop-color: var(--sf-petal); }
.ec-sf__stop-c { stop-color: var(--sf-petal-hi); }
.ec-sf__stop-d { stop-color: var(--sf-petal-deep); }
.ec-sf__stop-e { stop-color: var(--sf-petal-lo); }
.ec-sf__stop-f { stop-color: var(--sf-centre-hi); }
.ec-sf__stop-g { stop-color: var(--sf-centre); }
.ec-sf__stop-h { stop-color: var(--sf-centre-lo); }
.ec-sf__stop-i { stop-color: var(--sf-leaf-hi); }
.ec-sf__stop-j { stop-color: var(--sf-leaf); }
.ec-sf__stop-k { stop-color: #f3d58c; }
.ec-sf__stop-l { stop-color: #8a6224; }
.ec-sf-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(34% 46% at 84% 12%, rgba(255,248,224,.95), rgba(255,226,160,.35) 45%, rgba(255,210,140,0) 72%), repeating-linear-gradient(118deg, rgba(255,244,214,0) 0 70px, rgba(255,244,214,.16) 70px 150px, rgba(255,244,214,0) 150px 240px), linear-gradient(168deg, var(--sf-wall-hi) 0%, var(--sf-wall) 52%, var(--sf-wall-lo) 100%); }
.ec-sf-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(circle at 30% 40%, rgba(120,70,20,.05) 0 1px, transparent 1.5px) 0 0 / 5px 6px, radial-gradient(circle at 70% 20%, rgba(255,250,230,.07) 0 1px, transparent 1.5px) 2px 3px / 7px 5px; }
.ec-sf-stage::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 22%; pointer-events: none; background: linear-gradient(180deg, rgba(110,55,15,0), rgba(110,55,15,.22)); }`;

/** Static SVG: petals and seeds are laid out here so the first frame is already a finished flower. */
function flowerSvg(count: number): string {
  const f = (x: number) => String(Number(x.toFixed(2)));
  const petalPath = (long: boolean) =>
    long
      ? `<path d="M0 0 C 8 -6, 10 -24, 0 -37 C -10 -24, -8 -6, 0 0 Z" /><path d="M0 -3 L0 -31" />`
      : `<path d="M0 0 C 7 -6, 9 -22, 0 -34 C -9 -22, -7 -6, 0 0 Z" /><path d="M0 -3 L0 -28" />`;
  const ring = (offset: number, long: boolean) => {
    let out = "";
    for (let i = 0; i < count; i++) {
      const a = (360 / count) * (i + offset);
      // data-i staggers the bloom from the top petal round both sides.
      const order = Math.min(i, count - i);
      out += `<g class="ec-sf__petal" data-a="${f(a)}" data-i="${order}" transform="rotate(${f(a)}) translate(0 -14) scale(0.92 0.89)">${petalPath(long)}</g>`;
    }
    return out;
  };
  let sepals = "";
  for (let i = 0; i < 12; i++) sepals += `<path class="ec-sf__sepal" transform="rotate(${f(i * 30 + 15)})" d="M0 -18 L5 -30 L0 -41 L-5 -30 Z" />`;
  let seeds = "";
  const N = 150;
  for (let k = 1; k <= N; k++) {
    const r = 20.5 * Math.sqrt(k / N);
    const a = k * 2.39996;
    seeds += `<circle class="ec-sf__seed${k % 3 === 0 ? " ec-sf__seed--hi" : ""}" cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(0.55 + 0.95 * (k / N))}" />`;
  }
  return `<svg class="ec-sf__flower" viewBox="0 0 140 214" aria-hidden="true" focusable="false"><defs><linearGradient id="ec-sf-petal" x1="0" y1="0" x2="0" y2="-34" gradientUnits="userSpaceOnUse"><stop offset="0" class="ec-sf__stop-a" /><stop offset=".45" class="ec-sf__stop-b" /><stop offset="1" class="ec-sf__stop-c" /></linearGradient><linearGradient id="ec-sf-petal-back" x1="0" y1="0" x2="0" y2="-37" gradientUnits="userSpaceOnUse"><stop offset="0" class="ec-sf__stop-d" /><stop offset="1" class="ec-sf__stop-e" /></linearGradient><radialGradient id="ec-sf-disk" cx=".42" cy=".38" r=".7"><stop offset="0" class="ec-sf__stop-f" /><stop offset=".6" class="ec-sf__stop-g" /><stop offset="1" class="ec-sf__stop-h" /></radialGradient><linearGradient id="ec-sf-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="ec-sf__stop-i" /><stop offset="1" class="ec-sf__stop-j" /></linearGradient><linearGradient id="ec-sf-stem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ec-sf__stop-j" /><stop offset=".5" class="ec-sf__stop-i" /><stop offset="1" class="ec-sf__stop-j" /></linearGradient><linearGradient id="ec-sf-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ec-sf__stop-k" /><stop offset="1" class="ec-sf__stop-l" /></linearGradient></defs><path class="ec-sf__stem" d="M70 136 Q 72 104 72 66" /><g class="ec-sf__leaves"><path class="ec-sf__leaf" d="M70 126 C 56 112, 36 114, 24 124 C 38 132, 58 134, 70 126 Z" /><path class="ec-sf__vein" d="M68 126 C 54 122, 40 122, 28 124" /><path class="ec-sf__leaf" d="M71 118 C 84 104, 104 104, 116 112 C 104 122, 84 124, 71 118 Z" /><path class="ec-sf__vein" d="M73 118 C 86 113, 100 112, 112 112" /></g><ellipse class="ec-sf__grommet" cx="70" cy="135" rx="9" ry="3.6" /><g class="ec-sf__head" transform="translate(72 58)"><g class="ec-sf__back"><circle class="ec-sf__calyx" r="22" />${sepals}${ring(0.5, true)}</g><g class="ec-sf__front">${ring(0, false)}</g><g class="ec-sf__disk"><circle class="ec-sf__disk-bg" r="23" /><circle class="ec-sf__disk-rim" r="21.8" />${seeds}<ellipse class="ec-sf__shine" cx="-7" cy="-8" rx="9" ry="6" /></g></g></svg>`;
}

export const spec: EcSpec = {
  key: "sunflower-button",
  fn: "mountSunflower",
  component: "SunflowerButton",
  title: "Sunflower button",
  hint: "Move your pointer around: the flower turns to face it. Hover to make it bloom.",
  kind: "button",
  helpers: ["reduced", "loop", "spring"],
  engine: ENGINE,
  optionsType: "follow: number;",
  css: CSS,
  fit: { card: 0.66, stage: 0.46 },
  rootClass: "ec-sf",
  stageClass: "ec-sf-stage",
  vars: (v) => {
    const petal = color(v, "petal", "#f5b21c");
    const centre = color(v, "centre", "#4d2c15");
    const body = color(v, "button", "#2f4c30");
    return {
      "--sf-petal": petal,
      "--sf-petal-hi": mix(petal, 0.42),
      "--sf-petal-lo": blend(petal, "#c0480c", 0.45),
      "--sf-petal-deep": blend(petal, "#8a3006", 0.55),
      "--sf-petal-vein": alpha(blend(petal, "#9a4a08", 0.6), 0.45),
      "--sf-centre": centre,
      "--sf-centre-hi": mix(centre, 0.28),
      "--sf-centre-lo": mix(centre, -0.45),
      "--sf-seed": mix(centre, -0.55),
      "--sf-seed-hi": blend(centre, petal, 0.35),
      "--sf-rim": blend(centre, petal, 0.55),
      "--sf-leaf": "#3d6b2a",
      "--sf-leaf-hi": "#86b04a",
      "--sf-sepal": "#4f7a30",
      "--sf-sepal-lo": "#2f5220",
      "--sf-body": body,
      "--sf-body-hi": mix(body, 0.22),
      "--sf-body-lo": mix(body, -0.35),
      "--sf-label": inkOn(body, "#1d1608", "#fbf3dd"),
      "--sf-ring": blend(petal, "#7a3a00", 0.35),
      "--sf-wall": blend("#e0a560", petal, 0.12),
      "--sf-wall-hi": blend("#f7dca8", petal, 0.08),
      "--sf-wall-lo": blend("#b46a35", centre, 0.12),
    };
  },
  options: (v) => ({ follow: num(v, "follow", 1) }),
  label: (v) => str(v, "label", "Follow the sun") || "Follow the sun",
  inner: (v, label) => {
    const count = Math.round(Math.max(14, Math.min(32, num(v, "petals", 22))));
    return `${flowerSvg(count)}<span class="ec-sf__pill"><span class="ec-sf__label">${label}</span><span class="ec-sf__sub" aria-hidden="true"><i></i><i></i><i></i></span></span>`;
  },
};

export const entry: LibraryEntry = {
  key: "sunflower-button",
  name: "Sunflower button",
  group: "button",
  summary: "An enamel call-to-action with a hand-drawn sunflower that turns its head toward your pointer and blooms when you hover.",
  description:
    "A sunflower grows out of a speckled enamel button. Its head is built like the real thing: two rings of gradient petals over green sepals, and a seed head laid out on the golden-angle spiral. Move your pointer anywhere nearby and the heavy head swings round to face it with a slow, springy lag, foreshortening as it turns so you see the sepals behind it.\n\nHover or focus the button and the petals open one after another from the top, overshooting a touch before they settle; press it and they flutter. At rest it sways very slightly and then goes still. With reduced motion the flower is drawn fully open, facing the viewer, and turns without animation.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy sunflower-button.tsx into your components folder.", "Use <SunflowerButton label=\"Follow the sun\" onClick={...} /> like any button."],
  usage: `<SunflowerButtonStage>
  <SunflowerButton label="Follow the sun" onClick={() => subscribe()} />
</SunflowerButtonStage>`,
  accessibility:
    "A native <button> named by its label. The flower SVG is aria-hidden. Keyboard focus blooms the flower and draws a visible ring around the enamel pill; Enter and Space click as normal. With prefers-reduced-motion the head turns instantly with no sway, flutter or spring.",
  browserNotes: "Inline SVG transforms driven by one requestAnimationFrame loop that sleeps when the flower is still. The flower follows the pointer across the whole page once someone has moved over its container.",
  tags: ["button", "cta", "sunflower", "svg", "follow-pointer", "spring"],
  tier: "free",
  tone: "light",
};
