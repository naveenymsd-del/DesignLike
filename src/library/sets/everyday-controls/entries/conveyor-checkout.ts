import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, inkOn, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Pack my order", maxLength: 22 },
  { name: "doneLabel", label: "Confirmed label", type: "text", default: "Parcel on its way", maxLength: 22 },
  { name: "stampText", label: "Stamp text", type: "text", default: "PAID", maxLength: 6 },
  { name: "body", label: "Machine colour", type: "color", default: "#1f2b27" },
  { name: "parcel", label: "Parcel kraft", type: "color", default: "#c99a62" },
  { name: "ink", label: "Stamp ink", type: "color", default: "#cf3f35" },
  { name: "speed", label: "Line speed", type: "range", min: 0.6, max: 1.8, step: 0.1, default: 1, unit: "x" },
  { name: "resetAfter", label: "Reset after (0 = stay confirmed)", type: "range", min: 0, max: 8, step: 0.5, default: 3, unit: "s" },
];

const ENGINE = String.raw`function mountConveyor(root/*@: HTMLElement*/, o/*@: ConveyorCheckoutOptions*/)/*@: () => void*/ {
  const reduced = ecReduced();
  const q = (s/*@: string*/) => root.querySelector(s)/*@ as HTMLElement*/;
  const parcel = q(".ec-cv__parcel");
  const box = q(".ec-cv__box");
  const tapeLid = q(".ec-cv__tape-lid");
  const tabL = q(".ec-cv__tab--l");
  const tabR = q(".ec-cv__tab--r");
  const gun = q(".ec-cv__gun");
  const stamp = q(".ec-cv__stamp");
  const ink = q(".ec-cv__ink");
  const tread = q(".ec-cv__tread");
  const status = q(".ec-cv__status");
  const rollers = Array.from(root.querySelectorAll(".ec-cv__roller"))/*@ as HTMLElement[]*/;
  const doneText = status.getAttribute("data-done") || "Done";
  const PW = 60;
  // Timeline, in seconds at speed 1.
  const T = { ride0: 0.1, ride1: 1.0, gunIn: 0.9, tape0: 1.18, tape1: 1.52, gunOut: 1.78, st0: 1.66, hit: 1.92, lift: 2.06, st1: 2.36, exit0: 2.42, exit1: 3.0, done: 2.9, end: 3.05 };
  const clamp = (x/*@: number*/, a/*@: number*/, b/*@: number*/) => Math.max(a, Math.min(b, x));
  const p01 = (s/*@: number*/, a/*@: number*/, b/*@: number*/) => clamp((s - a) / (b - a), 0, 1);
  const outCubic = (x/*@: number*/) => 1 - Math.pow(1 - x, 3);
  const inCubic = (x/*@: number*/) => x * x * x;
  const inOut = (x/*@: number*/) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  let seq = -1;
  let resetAt = -1;
  let now = 0;
  let beltOff = 0;
  let prevX = 0;
  let prevV = 0;
  let impact = 0;
  let touched = false;
  let hovering = false;
  let demoNext = 0.7;
  let confirmed = false;
  const tilt/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };

  const W = () => root.clientWidth || 360;
  const centre = () => W() / 2 - PW / 2;
  function parcelX(s/*@: number*/)/*@: number*/ {
    const start = -PW - 24;
    if (s < T.ride0) return start;
    if (s < T.exit0) return start + (centre() - start) * outCubic(p01(s, T.ride0, T.ride1));
    return centre() + (W() + 30 - centre()) * inCubic(p01(s, T.exit0, T.exit1));
  }

  function paint(s/*@: number*/, dt/*@: number*/) {
    const x = parcelX(s);
    const v = dt > 0 ? (x - prevX) / dt : 0;
    const a = dt > 0 ? (v - prevV) / dt : 0;
    prevX = x;
    prevV = v;
    tilt.to = clamp(-a * 0.0035, -7, 7);
    ecSpring(tilt, dt, 260, 11);
    if (impact > 0) impact = Math.max(0, impact - dt * 2.6);
    const wob = impact > 0 ? Math.sin((1 - impact) * 22) * impact : 0;
    parcel.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0) rotate(" + tilt.x.toFixed(2) + "deg)";
    box.style.transform = "scale(" + (1 + wob * 0.06).toFixed(3) + "," + (1 - wob * 0.1).toFixed(3) + ")";
    root.style.setProperty("--cv-jolt", (wob * 2.2).toFixed(2) + "px");

    // Tape gun: swoops in from the top left, runs along the lid, flicks away.
    const cx = centre();
    const top = parcel.offsetTop;
    let gx = -60;
    let gy = -60;
    let gr = -30;
    if (s >= T.gunIn && s < T.tape0) {
      const p = outCubic(p01(s, T.gunIn, T.tape0));
      gx = -60 + (cx - 10 + 60) * p;
      gy = -60 + (top - 22 + 60) * p;
      gr = -30 + 30 * p;
    } else if (s >= T.tape0 && s < T.tape1) {
      const p = inOut(p01(s, T.tape0, T.tape1));
      gx = cx - 10 + PW * p;
      gy = top - 22;
      gr = 0;
    } else if (s >= T.tape1 && s < T.gunOut) {
      const p = inCubic(p01(s, T.tape1, T.gunOut));
      gx = cx - 10 + PW + 70 * p;
      gy = top - 22 - 110 * p;
      gr = 40 * p;
    }
    gun.style.transform = "translate3d(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px,0) rotate(" + gr.toFixed(1) + "deg)";
    const tp = s < T.tape0 ? 0 : inOut(p01(s, T.tape0, T.tape1));
    tapeLid.style.transform = "scaleX(" + tp.toFixed(3) + ")";
    tabL.style.transform = "scaleY(" + (s >= T.tape0 ? 1 : 0) + ")";
    tabR.style.transform = "scaleY(" + (tp >= 0.98 ? 1 : 0) + ")";

    // Rubber stamp: falls, thumps, lingers, lifts.
    let sy = -120;
    if (s >= T.st0 && s < T.hit) sy = -120 + 120 * Math.pow(p01(s, T.st0, T.hit), 2);
    else if (s >= T.hit && s < T.lift) sy = 0;
    else if (s >= T.lift && s < T.st1) sy = -120 * outCubic(p01(s, T.lift, T.st1));
    stamp.style.transform = "translate3d(" + (cx + PW / 2).toFixed(1) + "px," + (sy + 0).toFixed(1) + "px,0) translateX(-50%)";
    if (s >= T.hit && ink.style.opacity !== "1") {
      ink.style.opacity = "1";
      impact = 1;
      root.classList.add("is-stamped");
    }

    // Belt and rollers follow the parcel.
    beltOff += v * dt;
    paintBelt();
  }

  function paintBelt() {
    tread.style.backgroundPosition = beltOff.toFixed(1) + "px 0";
    for (const r of rollers) r.style.transform = "rotate(" + ((beltOff / 8) * 57.3).toFixed(1) + "deg)";
  }

  function start() {
    if (seq >= 0 || confirmed) return;
    seq = 0;
    prevX = parcelX(0);
    prevV = 0;
    ink.style.opacity = "0";
    root.classList.add("is-running");
    root.classList.remove("is-stamped");
    root.setAttribute("aria-disabled", "true");
    loop.kick();
  }

  function finish() {
    confirmed = true;
    root.classList.add("is-done");
    root.setAttribute("aria-label", doneText);
    status.textContent = doneText;
    if (touched || !o.autoplay) ecEmit(root, "confirm");
    const wait = touched || !o.autoplay ? o.resetAfter : 1.8;
    resetAt = wait > 0 ? now + wait : -1;
  }

  function reset() {
    resetAt = -1;
    seq = -1;
    confirmed = false;
    root.classList.remove("is-running", "is-done", "is-stamped");
    root.removeAttribute("aria-label");
    root.removeAttribute("aria-disabled");
    status.textContent = "";
    ink.style.opacity = "0";
    paint(-1, 0);
    demoNext = now + 1.4;
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced && seq < 0 && !confirmed && t >= demoNext) start();
    if (seq >= 0) {
      seq += dt * o.speed;
      paint(seq, dt);
      if (seq >= T.done && !confirmed) finish();
      if (seq >= T.end) seq = -1;
    } else if (hovering && !confirmed) {
      beltOff += 16 * dt;
      paintBelt();
    }
    if (impact > 0 && seq < 0) paint(-1, dt);
    if (resetAt > 0 && t >= resetAt) reset();
    if (reduced) return resetAt > 0;
    return seq >= 0 || hovering || resetAt > 0 || impact > 0 || Math.abs(tilt.v) > 0.01 || (o.autoplay && !touched);
  };

  const loop = ecLoop(root, frame);
  paint(-1, 0);

  const click = () => {
    touched = true;
    if (seq >= 0 || confirmed) return;
    if (reduced) {
      ink.style.opacity = "1";
      root.classList.add("is-running", "is-stamped");
      finish();
      loop.kick();
      return;
    }
    start();
  };
  const enter = () => {
    hovering = true;
    loop.kick();
  };
  const leave = () => {
    hovering = false;
  };
  const down = () => {
    touched = true;
  };
  root.addEventListener("click", click);
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointerdown", down);
  root.addEventListener("focus", down);
  return () => {
    loop.stop();
    root.removeEventListener("click", click);
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("focus", down);
    root.classList.remove("is-running", "is-done", "is-stamped");
    root.removeAttribute("aria-label");
    root.removeAttribute("aria-disabled");
  };
}`;

const CSS = String.raw`.ec-cv { position: relative; isolation: isolate; display: block; width: 360px; height: 136px; padding: 0; border: 0; border-radius: 24px; overflow: hidden; cursor: pointer; color: var(--cv-label); font: 650 23px/1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.015em; text-align: center; background: linear-gradient(180deg, var(--cv-body-hi), var(--cv-body) 46%, var(--cv-body-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.16), inset 0 -2px 0 rgba(0,0,0,.35), 0 0 0 1px rgba(0,0,0,.55), 0 2px 0 rgba(255,255,255,.35), 0 30px 44px -22px rgba(20,12,4,.75), 0 12px 18px -10px rgba(20,12,4,.45); transform: translateY(var(--cv-jolt, 0px)); transition: box-shadow .25s ease, filter .25s ease; -webkit-tap-highlight-color: transparent; }
.ec-cv::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.022) 0 1px, transparent 1px 3px), radial-gradient(120% 80% at 50% -20%, rgba(255,255,255,.12), transparent 60%); pointer-events: none; }
.ec-cv::after { content: ""; position: absolute; inset: 9px; border-radius: 17px; pointer-events: none; background: radial-gradient(circle at 4px 4px, rgba(255,255,255,.4) 0 1px, rgba(0,0,0,.55) 1.6px 3px, transparent 3.4px) 0 0 / 100% 100% no-repeat, radial-gradient(circle at calc(100% - 4px) 4px, rgba(255,255,255,.4) 0 1px, rgba(0,0,0,.55) 1.6px 3px, transparent 3.4px) 0 0 / 100% 100% no-repeat; }
.ec-cv:hover { filter: brightness(1.05); }
.ec-cv:active:not([aria-disabled="true"]) { --cv-jolt: 1.5px; }
.ec-cv:focus-visible { outline: 3px solid var(--cv-ink-ring); outline-offset: 5px; }
.ec-cv__face { position: absolute; inset: 0 0 36px 0; display: grid; place-items: center; pointer-events: none; }
.ec-cv__label { display: inline-flex; align-items: center; gap: 11px; white-space: nowrap; text-shadow: 0 1px 0 rgba(0,0,0,.45); transition: transform .45s cubic-bezier(.3,1.4,.5,1), opacity .3s ease; }
.ec-cv__label svg { width: 22px; height: 22px; flex: none; opacity: .85; }
.ec-cv:hover .ec-cv__label { transform: translateY(-2px); }
.ec-cv.is-running .ec-cv__label { transform: translateY(-34px); opacity: 0; transition-duration: .35s, .2s; }
.ec-cv__done { position: absolute; inset: 0 0 36px 0; display: flex; align-items: center; justify-content: center; gap: 10px; white-space: nowrap; opacity: 0; transform: translateY(12px) scale(.96); transition: opacity .3s ease, transform .5s cubic-bezier(.25,1.5,.45,1); pointer-events: none; }
.ec-cv__done svg { width: 28px; height: 28px; flex: none; }
.ec-cv__done circle { fill: var(--cv-ok-wash); stroke: var(--cv-ok); stroke-width: 1.5; }
.ec-cv__done path { fill: none; stroke: var(--cv-ok); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset .45s .15s cubic-bezier(.6,0,.3,1); }
.ec-cv.is-done .ec-cv__done { opacity: 1; transform: none; }
.ec-cv.is-done .ec-cv__done path { stroke-dashoffset: 0; }
.ec-cv__rig { position: absolute; inset: 0; pointer-events: none; }
.ec-cv__belt { position: absolute; left: 10px; right: 10px; bottom: 9px; height: 24px; border-radius: 12px; background: linear-gradient(180deg, #0c0c0b, #1b1b19); box-shadow: inset 0 2px 5px rgba(0,0,0,.85), 0 1px 0 rgba(255,255,255,.1), 0 -1px 0 rgba(0,0,0,.4); overflow: hidden; }
.ec-cv__tread { position: absolute; left: 15px; right: 15px; top: 4px; height: 13px; border-radius: 2px; background-image: linear-gradient(180deg, rgba(255,255,255,.12), rgba(255,255,255,0) 40%, rgba(0,0,0,.35)), repeating-linear-gradient(90deg, #343330 0 5px, #232220 5px 6px, #1a1918 6px 8px); background-size: 100% 100%, 8px 100%; }
.ec-cv__roller { position: absolute; top: 3px; width: 17px; height: 17px; border-radius: 50%; background: radial-gradient(circle at 50% 50%, #e7e2d8 0 2px, #6b6760 2.5px 3.5px, transparent 4px), conic-gradient(from 0deg, #8d8a84, #d9d5cc, #77736d, #c9c4ba, #8d8a84); box-shadow: inset 0 0 0 1px rgba(0,0,0,.5), 0 1px 2px rgba(0,0,0,.6); }
.ec-cv__roller--l { left: 3px; }
.ec-cv__roller--r { right: 3px; }
.ec-cv__parcel { position: absolute; left: 0; bottom: 30px; width: 60px; height: 46px; transform-origin: 50% 100%; will-change: transform; }
.ec-cv__parcel::after { content: ""; position: absolute; left: 4px; right: 4px; bottom: -4px; height: 6px; border-radius: 50%; background: rgba(0,0,0,.55); filter: blur(2px); z-index: -1; }
.ec-cv__box { position: absolute; inset: 0; transform-origin: 50% 100%; }
.ec-cv__lid { position: absolute; left: 0; right: 0; top: 0; height: 10px; background: linear-gradient(180deg, var(--cv-kraft-hi), var(--cv-kraft)); clip-path: polygon(7% 0, 93% 0, 100% 100%, 0 100%); }
.ec-cv__lid::after { content: ""; position: absolute; left: 7%; right: 7%; top: 50%; height: 1px; background: rgba(60,30,5,.35); }
.ec-cv__front { position: absolute; left: 0; right: 0; top: 10px; bottom: 0; border-radius: 1px 1px 3px 3px; background: repeating-linear-gradient(92deg, rgba(90,50,10,.06) 0 1px, transparent 1px 4px), linear-gradient(180deg, var(--cv-kraft), var(--cv-kraft-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.25), inset 0 -2px 3px rgba(60,30,5,.3), inset 2px 0 0 rgba(255,255,255,.08), inset -2px 0 0 rgba(60,30,5,.18); overflow: hidden; }
.ec-cv__glyph { position: absolute; left: 5px; top: 4px; width: 10px; height: 10px; opacity: .55; }
.ec-cv__glyph path { fill: none; stroke: var(--cv-kraft-ink); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.ec-cv__tape-lid { position: absolute; left: -1px; right: -1px; top: 2px; height: 6px; background: linear-gradient(180deg, rgba(255,236,190,.75), rgba(214,170,90,.65)); box-shadow: 0 0 0 .5px rgba(120,80,20,.25); transform: scaleX(0); transform-origin: 0 50%; }
.ec-cv__tab { position: absolute; top: 9px; width: 6px; height: 9px; background: linear-gradient(180deg, rgba(255,236,190,.75), rgba(214,170,90,.6)); transform: scaleY(0); transform-origin: 50% 0; transition: transform .12s ease-out; }
.ec-cv__tab--l { left: 0; }
.ec-cv__tab--r { right: 0; }
.ec-cv__ink { position: absolute; left: 50%; top: 59%; padding: 3px 4px 2px; border: 1.8px solid var(--cv-stamp); border-radius: 3px; color: var(--cv-stamp); font: 900 10px/1 var(--font-sans, system-ui, sans-serif); letter-spacing: .08em; white-space: nowrap; transform: translate(-50%,-50%) rotate(-9deg); opacity: 0; mix-blend-mode: multiply; -webkit-mask-image: radial-gradient(circle at 30% 40%, #000 0 40%, rgba(0,0,0,.65) 70%), repeating-linear-gradient(35deg, #000 0 2px, rgba(0,0,0,.7) 2px 3px); mask-image: radial-gradient(circle at 30% 40%, #000 0 40%, rgba(0,0,0,.65) 70%), repeating-linear-gradient(35deg, #000 0 2px, rgba(0,0,0,.7) 2px 3px); -webkit-mask-composite: source-in; mask-composite: intersect; }
.ec-cv.is-stamped .ec-cv__ink { animation: ec-cv-ink .32s ease-out; }
@keyframes ec-cv-ink { from { transform: translate(-50%,-50%) rotate(-9deg) scale(1.18); filter: blur(.6px); } to { transform: translate(-50%,-50%) rotate(-9deg) scale(1); filter: none; } }
.ec-cv__gun { position: absolute; left: 0; top: 0; width: 40px; height: 30px; transform: translate3d(-60px,-60px,0); will-change: transform; }
.ec-cv__gun-roll { position: absolute; left: 4px; top: 0; width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle, #8a6a3e 0 4px, #c9a46a 4.5px 6px, rgba(244,206,128,.92) 6.5px 10px, rgba(170,120,40,.9) 10.5px); box-shadow: 0 2px 3px rgba(0,0,0,.45); }
.ec-cv__gun-body { position: absolute; left: 0; top: 14px; width: 36px; height: 8px; border-radius: 3px 6px 2px 2px; background: linear-gradient(180deg, #e74d3c, #a82c22); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 2px 3px rgba(0,0,0,.4); }
.ec-cv__gun-grip { position: absolute; left: 22px; top: 20px; width: 8px; height: 12px; border-radius: 2px 2px 4px 4px; background: linear-gradient(90deg, #26211c, #4a4038); transform: rotate(12deg); }
.ec-cv__stamp { position: absolute; left: 0; top: 34px; width: 44px; height: 56px; transform: translate3d(0,-130px,0); will-change: transform; filter: drop-shadow(0 5px 4px rgba(0,0,0,.45)); }
.ec-cv__stamp-knob { position: absolute; left: 50%; top: 0; width: 20px; height: 18px; margin-left: -10px; border-radius: 50% 50% 45% 45%; background: radial-gradient(circle at 38% 30%, #e8b983, #a8673a 55%, #6d3d1e); }
.ec-cv__stamp-neck { position: absolute; left: 50%; top: 15px; width: 10px; height: 22px; margin-left: -5px; background: linear-gradient(90deg, #6d3d1e, #b87845 45%, #7b4626); }
.ec-cv__stamp-base { position: absolute; left: 0; right: 0; bottom: 0; height: 20px; border-radius: 3px; background: linear-gradient(180deg, #c48a55, #8a532c 70%); box-shadow: inset 0 1px 0 rgba(255,255,255,.3); }
.ec-cv__stamp-base::after { content: ""; position: absolute; left: 2px; right: 2px; bottom: -3px; height: 4px; border-radius: 0 0 2px 2px; background: linear-gradient(180deg, #2a2522, var(--cv-stamp)); }
.ec-cv__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .ec-cv__label, .ec-cv__done, .ec-cv__done path { transition: opacity .2s ease; } .ec-cv.is-stamped .ec-cv__ink { animation: none; } }
.ec-cv-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(60% 55% at 50% 42%, var(--cv-room-hi), transparent 72%), linear-gradient(180deg, var(--cv-room) 0%, var(--cv-room-lo) 100%); }
.ec-cv-stage::before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(90,60,30,.035) 0 1px, transparent 1px 22px), repeating-linear-gradient(90deg, rgba(90,60,30,.035) 0 1px, transparent 1px 22px); pointer-events: none; }`;

const BOX_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /></svg>`;

export const spec: EcSpec = {
  key: "conveyor-checkout",
  fn: "mountConveyor",
  component: "ConveyorCheckout",
  title: "Conveyor checkout",
  hint: "Press the button and watch the line pack the parcel. Hover to nudge the belt.",
  kind: "button",
  helpers: ["reduced", "emit", "loop", "spring"],
  engine: ENGINE,
  optionsType: "speed: number; resetAfter: number;",
  css: CSS,
  fit: { card: 0.84, stage: 0.56 },
  rootClass: "ec-cv",
  stageClass: "ec-cv-stage",
  events: [{ name: "confirm", prop: "onConfirm", detail: "void", doc: "Fires once the parcel has shipped and the button shows its confirmed state." }],
  vars: (v) => {
    const body = color(v, "body", "#1f2b27");
    const kraft = color(v, "parcel", "#c99a62");
    const ink = color(v, "ink", "#cf3f35");
    const label = inkOn(body, "#16110c", "#f7f1e6");
    return {
      "--cv-body": body,
      "--cv-body-hi": mix(body, 0.14),
      "--cv-body-lo": mix(body, -0.32),
      "--cv-label": label,
      "--cv-ok": label === "#f7f1e6" ? "#8fe3b0" : "#1d6b41",
      "--cv-ok-wash": label === "#f7f1e6" ? "rgba(143,227,176,.14)" : "rgba(29,107,65,.12)",
      "--cv-ink-ring": mix(ink, 0.1),
      "--cv-kraft": kraft,
      "--cv-kraft-hi": mix(kraft, 0.22),
      "--cv-kraft-lo": mix(kraft, -0.18),
      "--cv-kraft-ink": mix(kraft, -0.6),
      "--cv-stamp": ink,
      "--cv-room": blend("#efe6d6", kraft, 0.12),
      "--cv-room-lo": blend("#d6c7ad", kraft, 0.2),
      "--cv-room-hi": alpha("#fffaf0", 0.85),
    };
  },
  options: (v) => ({
    speed: num(v, "speed", 1),
    resetAfter: num(v, "resetAfter", 3),
  }),
  label: (v) => str(v, "label", "Pack my order") || "Pack my order",
  inner: (v, label) => {
    const done = str(v, "doneLabel", "Parcel on its way") || "Parcel on its way";
    const stampText = str(v, "stampText", "PAID") || "PAID";
    return `<span class="ec-cv__face"><span class="ec-cv__label">${BOX_ICON}<span>${label}</span></span></span><span class="ec-cv__done" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.5" /><path d="M8.5 14.5l3.6 3.6 7.4-8" /></svg><span>${esc(done)}</span></span><span class="ec-cv__rig" aria-hidden="true"><span class="ec-cv__belt"><span class="ec-cv__tread"></span><span class="ec-cv__roller ec-cv__roller--l"></span><span class="ec-cv__roller ec-cv__roller--r"></span></span><span class="ec-cv__parcel"><span class="ec-cv__box"><span class="ec-cv__lid"></span><span class="ec-cv__front"><svg class="ec-cv__glyph" viewBox="0 0 10 10"><path d="M3 9V2M1.2 3.6 3 1.6l1.8 2M7 9V2M5.2 3.6 7 1.6l1.8 2" /></svg><span class="ec-cv__tab ec-cv__tab--l"></span><span class="ec-cv__tab ec-cv__tab--r"></span><span class="ec-cv__ink">${esc(stampText)}</span></span><span class="ec-cv__tape-lid"></span></span></span><span class="ec-cv__gun"><span class="ec-cv__gun-grip"></span><span class="ec-cv__gun-body"></span><span class="ec-cv__gun-roll"></span></span><span class="ec-cv__stamp"><span class="ec-cv__stamp-knob"></span><span class="ec-cv__stamp-neck"></span><span class="ec-cv__stamp-base"></span></span></span><span class="ec-cv__status" role="status" data-done="${esc(done)}"></span>`;
  },
};

export const entry: LibraryEntry = {
  key: "conveyor-checkout",
  name: "Conveyor checkout",
  group: "button",
  summary: "A checkout button that packs the order: a parcel rides a tiny conveyor, gets taped, stamped and shipped, then the button confirms.",
  description:
    "A small packing machine lives inside this button. Press it and the label lifts away as a kraft parcel rides in on a rubber conveyor belt, leaning back as it accelerates and settling as it stops. A red tape gun swoops down and runs a strip along the lid, a wooden rubber stamp thumps down and leaves a slightly worn ink mark, and the parcel rolls off to the right. The button then resolves to a confirmed state with a drawn-on tick.\n\nIt is purely a UI animation: the component makes no payment claims of its own and simply fires onConfirm when the sequence finishes, so you decide what happens next. Hovering nudges the belt into a slow crawl, the stamp text, labels, colours, line speed and reset delay are all yours, and with reduced motion the button confirms instantly with a simple fade.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy conveyor-checkout.tsx into your components folder.", "Render <ConveyorCheckout onConfirm={...} /> where your checkout button goes."],
  usage: `<ConveyorCheckoutStage>
  <ConveyorCheckout label="Pack my order" onConfirm={() => submitOrder()} />
</ConveyorCheckoutStage>`,
  accessibility:
    "A native <button> with its label as text and a visible focus ring. While the sequence runs it is aria-disabled so repeat presses are ignored; when it finishes the accessible name changes to the confirmed label and a polite status region announces it. All machinery is aria-hidden. With prefers-reduced-motion the conveyor, tape gun and stamp are skipped and the confirmed state fades in.",
  browserNotes: "DOM and CSS only, animated with one requestAnimationFrame loop that sleeps when idle. Uses CSS mask-composite for the worn stamp (falls back to a clean stamp where unsupported).",
  tags: ["button", "checkout", "conveyor", "parcel", "stamp", "confirm"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
  featured: true,
};
