import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Say hello", maxLength: 20 },
  { name: "water", label: "Water tint", type: "color", default: "#1d7a74" },
  { name: "fish", label: "Fish colour", type: "color", default: "#ff9852" },
  { name: "glass", label: "Glass edge", type: "color", default: "#bfe9dc" },
  { name: "bubbles", label: "Bubbles", type: "range", min: 0, max: 2.5, step: 0.1, default: 1 },
  { name: "speed", label: "Swim speed", type: "range", min: 0.5, max: 2, step: 0.1, default: 1, unit: "x" },
];

const ENGINE = String.raw`function mountAquarium(root/*@: HTMLElement*/, o/*@: AquariumGlassButtonOptions*/)/*@: () => void*/ {
  /*@type Bubble = { x: number; y: number; r: number; ph: number; vy: number; age: number };*/
  const reduced = ecReduced();
  const q = (s/*@: string*/) => root.querySelector(s)/*@ as HTMLElement*/;
  const tank = q(".ec-aq__tank");
  const fish = q(".ec-aq__fish");
  const side = q(".ec-aq__side");
  const front = q(".ec-aq__front");
  const tail = q(".ec-aq__tail");
  const pec = q(".ec-aq__pec");
  const smudge = q(".ec-aq__smudge");
  const pupils = Array.from(root.querySelectorAll(".ec-aq__fpupil"))/*@ as SVGElement[]*/;
  const sp = o.speed;
  const clamp = (x/*@: number*/, a/*@: number*/, b/*@: number*/) => Math.max(a, Math.min(b, x));
  let W = tank.clientWidth || 336;
  let H = tank.clientHeight || 190;
  const X/*@: EcSpring*/ = { x: W * 0.36, v: 0, to: W * 0.36 };
  const Y/*@: EcSpring*/ = { x: H * 0.42, v: 0, to: H * 0.42 };
  const S/*@: EcSpring*/ = { x: 0.62, v: 0, to: 0.62 };
  const F/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const D/*@: EcSpring*/ = { x: 1, v: 0, to: 1 };
  const bubbles/*@: Bubble[]*/ = [];
  let hovering = false;
  let focused = false;
  let touched = false;
  let px = W / 2;
  let flip = -1;
  let fog = 0;
  let nextPuff = 0;
  let lastX = X.x;
  let lastPh = 0;
  let emit = 0;
  const layer = ecCanvas(tank, "ec-aq__fx", o.maxDpr, () => loop.kick());

  function bubble(x/*@: number*/, y/*@: number*/, r/*@: number*/) {
    bubbles.push({ x, y, r, ph: Math.random() * 6.28, vy: -(16 + r * 7) * (0.8 + Math.random() * 0.4), age: 0 });
  }

  function mouth() {
    const f = F.x;
    return { x: X.x + D.x * (1 - f) * 30 * S.x, y: Y.x + (6 + f * 8) * S.x };
  }

  function happy() {
    if (flip < 0) flip = 0;
    if (!reduced) {
      const m = mouth();
      for (let i = 0; i < 22; i++) bubble(m.x + (Math.random() - 0.5) * 40, m.y + (Math.random() - 0.5) * 24, 1.4 + Math.random() * 3.6);
    }
    loop.kick();
  }

  function draw(t/*@: number*/) {
    const { ctx, dpr, w, h } = layer;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const b of bubbles) {
      const x = b.x + Math.sin(t * 3 + b.ph) * (0.6 + b.r * 0.25);
      const g = ctx.createRadialGradient(x - b.r * 0.35, b.y - b.r * 0.35, 0, x, b.y, b.r);
      g.addColorStop(0, "rgba(255,255,255,0.05)");
      g.addColorStop(0.75, "rgba(220,255,250,0.12)");
      g.addColorStop(1, "rgba(235,255,252,0.55)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath();
      ctx.arc(x - b.r * 0.38, b.y - b.r * 0.38, Math.max(0.5, b.r * 0.22), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paint(t/*@: number*/, dt/*@: number*/) {
    const bob = reduced ? 0 : Math.sin(t * 2.1) * 1.6;
    let rot = 0;
    if (flip >= 0) {
      flip += dt / 0.95;
      const e = flip >= 1 ? 1 : 1 + 2.2 * Math.pow(flip - 1, 3) + 1.2 * Math.pow(flip - 1, 2);
      rot = 360 * e;
      if (flip >= 1) flip = -1;
    }
    const d = clamp((S.x - 0.6) / 0.55, 0, 1);
    fish.style.transform = "translate3d(" + (X.x - 60).toFixed(2) + "px," + (Y.x - 50 + bob).toFixed(2) + "px,0) scale(" + S.x.toFixed(3) + ") rotate(" + rot.toFixed(1) + "deg)";
    fish.style.filter = "blur(" + ((1 - d) * 0.8).toFixed(2) + "px) saturate(" + (0.72 + 0.28 * d).toFixed(2) + ") brightness(" + (0.84 + 0.16 * d).toFixed(2) + ")";
    const f = clamp(F.x, 0, 1);
    const sk = D.x * Math.max(0, 1 - 2 * f);
    side.setAttribute("transform", "translate(60 0) scale(" + sk.toFixed(3) + " 1) translate(-60 0)");
    const fk = Math.max(0, 2 * f - 1);
    front.setAttribute("transform", "translate(60 52) scale(" + (fk * (1 + 0.09 * fk)).toFixed(3) + " " + (1 - 0.05 * fk).toFixed(3) + ") translate(-60 -52)");
    const vx = Math.abs(X.v);
    const wag = reduced ? 0 : Math.sin(t * 7 * sp) * (9 + Math.min(18, vx * 0.25));
    tail.setAttribute("transform", "rotate(" + wag.toFixed(2) + " 30 50)");
    pec.setAttribute("transform", "rotate(" + (reduced ? 0 : Math.sin(t * 9) * 20).toFixed(2) + " 62 58)");
    const look = clamp((px - X.x) / 70, -1, 1) * 2.6;
    for (const p of pupils) p.setAttribute("transform", "translate(" + look.toFixed(2) + " 1)");
    const m = mouth();
    smudge.style.transform = "translate3d(" + m.x.toFixed(1) + "px," + m.y.toFixed(1) + "px,0) translate(-50%,-50%) scale(" + (0.7 + 0.5 * S.x).toFixed(3) + ")";
    smudge.style.opacity = fog.toFixed(3);
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    W = tank.clientWidth || W;
    H = tank.clientHeight || H;
    let visit = hovering || focused;
    if (o.autoplay && !touched && !reduced) {
      const ph = t % 10;
      visit = ph > 2.4 && ph < 7.6;
      px = W / 2 + Math.sin(t * 0.6) * W * 0.1;
      if (lastPh < 5.4 && ph >= 5.4) happy();
      lastPh = ph;
    }
    if (visit) {
      X.to = clamp(px, 70, W - 70);
      Y.to = H * 0.43;
      S.to = 1.16;
    } else {
      X.to = W / 2 + Math.sin(t * 0.27 * sp) * W * 0.3;
      Y.to = H * 0.4 + Math.sin(t * 0.63 * sp + 1) * H * 0.13;
      S.to = 0.6;
    }
    const arrived = visit && Math.abs(X.x - X.to) < 16 && S.x > 1.05;
    F.to = arrived ? 1 : 0;
    if (reduced) {
      X.x = X.to;
      Y.x = Y.to;
      S.x = S.to;
      F.x = visit ? 1 : 0;
      D.x = 1;
      fog = visit ? 0.8 : 0;
    } else {
      ecSpring(X, dt * sp, visit ? 14 : 3.2, visit ? 6.4 : 2.8);
      ecSpring(Y, dt * sp, visit ? 14 : 3.2, visit ? 6.4 : 2.8);
      ecSpring(S, dt * sp, 9, 5);
      ecSpring(F, dt, 80, 12);
      const vx = dt > 0 ? (X.x - lastX) / dt : 0;
      lastX = X.x;
      if (F.x < 0.15 && Math.abs(vx) > 5) D.to = vx > 0 ? 1 : -1;
      ecSpring(D, dt, 55, 10);
      const want = F.x > 0.7 ? 1 : 0;
      fog += (want - fog) * Math.min(1, dt * (want ? 3 : 0.45));
      if (F.x > 0.85 && t > nextPuff) {
        nextPuff = t + 1.5 + Math.random();
        const m = mouth();
        for (let i = 0; i < 3; i++) bubble(m.x + (Math.random() - 0.5) * 6, m.y - i * 7, 1.3 + Math.random() * 1.6);
      }
      emit += dt * 2.6 * o.bubbles;
      while (emit >= 1) {
        emit -= 1;
        bubble(W * 0.83 + (Math.random() - 0.5) * 5, H - 22, 1.2 + Math.random() * 2.8);
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.age += dt;
        b.y += b.vy * dt;
        if (b.y < 10 + b.r) bubbles.splice(i, 1);
      }
    }
    paint(t, reduced ? 0 : dt);
    draw(t);
    return !reduced;
  };

  if (reduced) {
    for (let i = 0; i < 9; i++) bubbles.push({ x: 0.83 * W + Math.sin(i * 2.1) * 4, y: H - 30 - i * 15, r: 1.4 + (i % 3) * 0.9, ph: i, vy: 0, age: 0 });
  }
  const loop = ecLoop(root, frame);

  const local = (e/*@: PointerEvent*/) => {
    const r = root.getBoundingClientRect();
    const k = r.width / (root.offsetWidth || 1) || 1;
    px = (e.clientX - r.left) / k - tank.offsetLeft;
  };
  const enter = (e/*@: PointerEvent*/) => {
    touched = true;
    hovering = true;
    local(e);
    loop.kick();
  };
  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    local(e);
    loop.kick();
  };
  const leave = () => {
    hovering = false;
    loop.kick();
  };
  const click = () => {
    touched = true;
    if (!hovering) {
      focused = true;
      px = W / 2;
    }
    happy();
  };
  const focus = () => {
    if (!root.matches(":focus-visible")) return;
    touched = true;
    focused = true;
    px = W / 2;
    loop.kick();
  };
  const blur = () => {
    focused = false;
    loop.kick();
  };
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", blur);
  return () => {
    loop.stop();
    layer.destroy();
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", blur);
  };
}`;

const CSS = String.raw`.ec-aq { position: relative; isolation: isolate; display: block; width: 360px; height: 214px; padding: 0; border: 0; border-radius: 18px; cursor: pointer; background: repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 1px, transparent 1px 3px), linear-gradient(180deg, #3a3f43, #1c2023 40%, #121517); box-shadow: inset 0 1px 0 rgba(255,255,255,.22), inset 0 -1px 0 rgba(0,0,0,.6), 0 0 0 1px rgba(0,0,0,.5), 0 34px 40px -22px rgba(10,30,30,.7), 0 14px 16px -10px rgba(10,30,30,.45), 0 0 90px -20px var(--aq-glow); -webkit-tap-highlight-color: transparent; }
.ec-aq:focus-visible { outline: 3px solid var(--aq-ring); outline-offset: 5px; }
.ec-aq__tank { position: absolute; left: 11px; right: 11px; top: 13px; bottom: 11px; border-radius: 8px; overflow: hidden; background: radial-gradient(90% 70% at 40% 0%, var(--aq-water-hi), transparent 70%), linear-gradient(180deg, var(--aq-air) 0 9px, var(--aq-water-hi) 9px, var(--aq-water) 46%, var(--aq-water-lo) 100%); box-shadow: inset 0 0 0 1px rgba(0,0,0,.5); }
.ec-aq__tank::before { content: ""; position: absolute; inset: 9px 0 0; z-index: 1; pointer-events: none; mix-blend-mode: screen; opacity: .8; background: radial-gradient(28px 11px at 30% 40%, rgba(255,255,255,.16), transparent 70%) 0 0 / 74px 46px, radial-gradient(22px 9px at 60% 70%, rgba(255,255,255,.12), transparent 70%) 0 0 / 58px 38px, radial-gradient(36px 12px at 50% 50%, rgba(255,255,240,.1), transparent 70%) 0 0 / 96px 64px; animation: ec-aq-caustic 14s linear infinite; -webkit-mask-image: linear-gradient(180deg, #000, rgba(0,0,0,.2) 85%); mask-image: linear-gradient(180deg, #000, rgba(0,0,0,.2) 85%); }
.ec-aq__tank::after { content: ""; position: absolute; left: 0; right: 0; top: 7px; height: 4px; z-index: 6; pointer-events: none; background: linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,.08)); }
@keyframes ec-aq-caustic { from { background-position: 0 0, 0 0, 0 0; } to { background-position: 74px 46px, -116px 38px, 96px -64px; } }
.ec-aq__rays { position: absolute; inset: 9px 0 0; z-index: 1; pointer-events: none; background: linear-gradient(100deg, transparent 0 16%, rgba(255,255,240,.11) 21%, transparent 29%, transparent 50%, rgba(255,255,240,.08) 55%, transparent 63%, transparent 74%, rgba(255,255,240,.06) 78%, transparent 84%); animation: ec-aq-rays 9s ease-in-out infinite alternate; }
@keyframes ec-aq-rays { from { opacity: .6; transform: translateX(-6px); } to { opacity: 1; transform: translateX(8px); } }
.ec-aq__weed { position: absolute; z-index: 2; bottom: 14px; overflow: visible; pointer-events: none; }
.ec-aq__weed--l { left: 2px; width: 74px; height: 132px; }
.ec-aq__weed--r { right: 4px; width: 62px; height: 104px; }
.ec-aq__blade { transform-box: fill-box; transform-origin: 50% 100%; animation: ec-aq-sway 5.5s ease-in-out infinite alternate; }
.ec-aq__blade:nth-child(2) { animation-duration: 6.8s; animation-delay: -2s; }
.ec-aq__blade:nth-child(3) { animation-duration: 4.9s; animation-delay: -3.4s; }
.ec-aq__blade:nth-child(4) { animation-duration: 7.4s; animation-delay: -1s; }
@keyframes ec-aq-sway { from { transform: rotate(-4deg) skewX(-3deg); } to { transform: rotate(4deg) skewX(3deg); } }
.ec-aq__blade path { fill: url(#ec-aq-kelp); }
.ec-aq__blade path + path { fill: none; stroke: rgba(220,255,190,.22); stroke-width: .8; }
.ec-aq__sand { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; width: 100%; height: 40px; pointer-events: none; }
.ec-aq__sand-fill { fill: url(#ec-aq-sand); }
.ec-aq__grain { fill: rgba(90,60,30,.35); }
.ec-aq__grain--hi { fill: rgba(255,250,230,.5); }
.ec-aq__rock { fill: url(#ec-aq-rock); }
.ec-aq__moss { fill: rgba(110,150,70,.7); }
.ec-aq__stone { fill: #6e7472; }
.ec-aq__fish { position: absolute; z-index: 4; left: 0; top: 0; width: 120px; height: 100px; overflow: visible; transform-origin: 60px 50px; pointer-events: none; will-change: transform; filter: drop-shadow(0 6px 5px rgba(0,30,30,.25)); }
.ec-aq__body { fill: url(#ec-aq-body); }
.ec-aq__belly { fill: var(--aq-fish-belly); opacity: .85; }
.ec-aq__fin { fill: var(--aq-fish-fin); opacity: .9; }
.ec-aq__spot { fill: var(--aq-fish-spot); opacity: .55; }
.ec-aq__sclera { fill: #fdfcf7; stroke: var(--aq-fish-lo); stroke-width: 1.2; }
.ec-aq__pupil, .ec-aq__fpupil { fill: #141a22; }
.ec-aq__glint { fill: #fff; }
.ec-aq__mouth { fill: none; stroke: var(--aq-fish-lo); stroke-width: 1.6; stroke-linecap: round; }
.ec-aq__blush { fill: #ff6f7d; opacity: .35; }
.ec-aq__lips { fill: var(--aq-lips); }
.ec-aq__lips-shine { fill: rgba(255,255,255,.75); }
.ec-aq__stop-a { stop-color: var(--aq-fish-hi); }
.ec-aq__stop-b { stop-color: var(--aq-fish); }
.ec-aq__stop-c { stop-color: var(--aq-fish-lo); }
.ec-aq__stop-d { stop-color: #6fa64a; }
.ec-aq__stop-e { stop-color: #23542e; }
.ec-aq__stop-f { stop-color: #f2e1b8; }
.ec-aq__stop-g { stop-color: #c4a26c; }
.ec-aq__stop-h { stop-color: #9aa39e; }
.ec-aq__stop-i { stop-color: #4b524f; }
.ec-aq__fx { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 5; pointer-events: none; }
.ec-aq__smudge { position: absolute; z-index: 6; left: 0; top: 0; width: 46px; height: 30px; border-radius: 50%; opacity: 0; pointer-events: none; background: radial-gradient(closest-side, rgba(255,255,255,.34), rgba(255,255,255,.16) 55%, rgba(255,255,255,0)); box-shadow: 0 0 22px 10px rgba(230,250,248,.14); }
.ec-aq__glass { position: absolute; inset: 0; z-index: 7; pointer-events: none; border-radius: 8px; background: linear-gradient(112deg, rgba(255,255,255,0) 8%, rgba(255,255,255,.2) 12%, rgba(255,255,255,0) 19%, rgba(255,255,255,0) 64%, rgba(255,255,255,.1) 67%, rgba(255,255,255,0) 71%), linear-gradient(180deg, rgba(255,255,255,.1), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 2px var(--aq-glass-edge), inset 0 0 26px var(--aq-glass-soft), inset 3px 0 0 rgba(255,255,255,.18); }
.ec-aq__decal { position: absolute; z-index: 8; left: 50%; bottom: 22px; display: inline-flex; align-items: center; gap: 8px; padding: 9px 17px 9px 13px; border-radius: 999px; transform: translateX(-50%); white-space: nowrap; color: var(--aq-decal-ink); font: 650 17px/1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.01em; background: radial-gradient(circle at 30% 30%, rgba(0,0,0,.025) 0 1px, transparent 1.5px) 0 0 / 4px 4px, linear-gradient(180deg, #fffdf6, #f1ead9); box-shadow: inset 0 1px 0 #fff, inset 0 -1px 0 rgba(0,0,0,.08), 0 1px 1px rgba(0,0,0,.2), 0 6px 12px -4px rgba(0,20,20,.35); transition: transform .35s cubic-bezier(.3,1.6,.5,1); }
.ec-aq__decal svg { width: 18px; height: 14px; flex: none; }
.ec-aq__decal path { fill: var(--aq-fish); stroke: var(--aq-decal-ink); stroke-width: 1.2; stroke-linejoin: round; }
.ec-aq__decal circle { fill: var(--aq-decal-ink); }
.ec-aq:hover .ec-aq__decal, .ec-aq:focus-visible .ec-aq__decal { transform: translateX(-50%) translateY(-2px); }
.ec-aq:active .ec-aq__decal { transform: translateX(-50%) translateY(1px) scale(.97); }
@media (prefers-reduced-motion: reduce) { .ec-aq__tank::before, .ec-aq__rays, .ec-aq__blade { animation: none; } }
.ec-aq-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(46% 50% at 50% 44%, var(--aq-room-glow), transparent 72%), linear-gradient(180deg, #e4ebe7 0%, #cbd6d1 58%, #aab8b2 58.2%, #b9c5bf 64%, #8e9c96 100%); }
.ec-aq-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(90deg, rgba(60,80,75,.03) 0 1px, transparent 1px 5px); }`;

const FISH = `<svg class="ec-aq__fish" viewBox="0 0 120 100" aria-hidden="true" focusable="false"><defs><radialGradient id="ec-aq-body" cx=".38" cy=".3" r=".78"><stop offset="0" class="ec-aq__stop-a" /><stop offset=".55" class="ec-aq__stop-b" /><stop offset="1" class="ec-aq__stop-c" /></radialGradient></defs><g class="ec-aq__side"><path class="ec-aq__fin ec-aq__tail" d="M30 50 C 20 38, 11 33, 5 35 C 10 44, 10 56, 5 65 C 11 67, 20 62, 30 50 Z" /><path class="ec-aq__fin" d="M42 27 C 50 12, 66 11, 74 24 C 62 21, 52 23, 42 27 Z" /><path class="ec-aq__fin" d="M48 74 C 54 84, 64 84, 68 76 C 62 78, 54 77, 48 74 Z" /><ellipse class="ec-aq__body" cx="58" cy="50" rx="34" ry="27" /><path class="ec-aq__belly" d="M30 58 C 42 77, 78 80, 91 60 C 76 69, 46 69, 30 58 Z" /><circle class="ec-aq__spot" cx="44" cy="40" r="3.2" /><circle class="ec-aq__spot" cx="52" cy="33" r="2.2" /><circle class="ec-aq__spot" cx="38" cy="50" r="2.4" /><circle class="ec-aq__spot" cx="60" cy="30" r="1.8" /><path class="ec-aq__fin ec-aq__pec" d="M62 58 C 70 60, 75 68, 68 73 C 64 69, 62 64, 62 58 Z" /><ellipse class="ec-aq__blush" cx="80" cy="57" rx="5" ry="3" /><circle class="ec-aq__sclera" cx="76" cy="43" r="10" /><circle class="ec-aq__pupil" cx="79" cy="44" r="5.6" /><circle class="ec-aq__glint" cx="81" cy="41" r="2" /><path class="ec-aq__mouth" d="M87 57 C 89 59.5, 92 59.5, 93.5 57" /></g><g class="ec-aq__front" transform="translate(60 52) scale(0 1) translate(-60 -52)"><path class="ec-aq__fin" d="M28 56 C 16 50, 11 60, 18 67 C 23 64, 26 60, 28 56 Z" /><path class="ec-aq__fin" d="M92 56 C 104 50, 109 60, 102 67 C 97 64, 94 60, 92 56 Z" /><path class="ec-aq__fin" d="M50 22 C 54 9, 66 9, 70 22 Z" /><circle class="ec-aq__body" cx="60" cy="52" r="33" /><ellipse class="ec-aq__belly" cx="60" cy="68" rx="22" ry="14" /><circle class="ec-aq__spot" cx="45" cy="30" r="2.4" /><circle class="ec-aq__spot" cx="76" cy="29" r="2" /><ellipse class="ec-aq__blush" cx="40" cy="60" rx="6" ry="3.6" /><ellipse class="ec-aq__blush" cx="80" cy="60" rx="6" ry="3.6" /><circle class="ec-aq__sclera" cx="47" cy="44" r="10.5" /><circle class="ec-aq__sclera" cx="73" cy="44" r="10.5" /><g class="ec-aq__fpupil"><circle cx="47" cy="45" r="5.8" /><circle class="ec-aq__glint" cx="49.5" cy="42" r="2" /></g><g class="ec-aq__fpupil"><circle cx="73" cy="45" r="5.8" /><circle class="ec-aq__glint" cx="75.5" cy="42" r="2" /></g><ellipse class="ec-aq__lips" cx="60" cy="64" rx="8.5" ry="6" /><ellipse class="ec-aq__lips-shine" cx="60" cy="62.4" rx="5" ry="2.2" /></g></svg>`;

function weeds(side: "l" | "r"): string {
  const l = side === "l";
  const w = l ? 74 : 62;
  const h = l ? 132 : 104;
  const blade = (x: number, top: number, bend: number, width: number) =>
    `<g class="ec-aq__blade"><path d="M${x - width} ${h} C ${x - width + bend} ${h * 0.6}, ${x + bend * 1.6} ${top + 20}, ${x + bend} ${top} C ${x + bend * 1.2 + width * 0.6} ${top + 26}, ${x + width + bend * 0.4} ${h * 0.6}, ${x + width} ${h} Z" /><path d="M${x} ${h} C ${x + bend * 0.5} ${h * 0.6}, ${x + bend * 1.2} ${top + 30}, ${x + bend} ${top + 6}" /></g>`;
  const blades = l
    ? blade(16, 8, 8, 6) + blade(34, 26, -6, 7) + blade(50, 44, 10, 5) + blade(26, 60, 12, 4)
    : blade(44, 6, -8, 6) + blade(26, 30, 6, 6) + blade(14, 52, -4, 4) + blade(52, 46, 4, 4);
  return `<svg class="ec-aq__weed ec-aq__weed--${side}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${blades}</svg>`;
}

function sand(): string {
  let grains = "";
  for (let i = 0; i < 70; i++) {
    const x = (i * 97.31) % 340;
    const y = 16 + ((i * 53.7) % 22);
    grains += `<circle class="ec-aq__grain${i % 4 === 0 ? " ec-aq__grain--hi" : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + (i % 3) * 0.35).toFixed(2)}" />`;
  }
  return `<svg class="ec-aq__sand" viewBox="0 0 340 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="ec-aq-kelp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ec-aq__stop-d" /><stop offset="1" class="ec-aq__stop-e" /></linearGradient><linearGradient id="ec-aq-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ec-aq__stop-f" /><stop offset="1" class="ec-aq__stop-g" /></linearGradient><radialGradient id="ec-aq-rock" cx=".35" cy=".3" r=".8"><stop offset="0" class="ec-aq__stop-h" /><stop offset="1" class="ec-aq__stop-i" /></radialGradient></defs><path class="ec-aq__sand-fill" d="M0 14 C 40 8, 80 16, 130 12 C 180 8, 230 15, 280 10 C 310 8, 330 12, 340 11 L340 40 L0 40 Z" />${grains}<ellipse class="ec-aq__rock" cx="92" cy="16" rx="16" ry="9" /><ellipse class="ec-aq__rock" cx="108" cy="19" rx="9" ry="6" /><path class="ec-aq__moss" d="M80 10 C 86 6, 96 6, 102 10 C 94 9, 88 9, 80 10 Z" /><ellipse class="ec-aq__stone" cx="282" cy="14" rx="6" ry="3" /></svg>`;
}

const DECAL_FISH = `<svg viewBox="0 0 18 14" aria-hidden="true" focusable="false"><path d="M1.5 7 C 3 4, 4 4, 5 5.5 C 7 2, 13 1.5, 16.5 7 C 13 12.5, 7 12, 5 8.5 C 4 10, 3 10, 1.5 7 Z" /><circle cx="13" cy="6" r="1.1" /></svg>`;

export const spec: EcSpec = {
  key: "aquarium-glass-button",
  fn: "mountAquarium",
  component: "AquariumGlassButton",
  title: "Aquarium glass button",
  hint: "Hover the glass and the fish swims up to say hello. Click for a happy flip.",
  kind: "button",
  helpers: ["reduced", "loop", "canvas", "spring"],
  engine: ENGINE,
  optionsType: "bubbles: number; speed: number;",
  css: CSS,
  fit: { card: 0.66, stage: 0.48 },
  rootClass: "ec-aq",
  stageClass: "ec-aq-stage",
  vars: (v) => {
    const water = color(v, "water", "#1d7a74");
    const fish = color(v, "fish", "#ff9852");
    const glass = color(v, "glass", "#bfe9dc");
    return {
      "--aq-water": water,
      "--aq-water-hi": mix(water, 0.32),
      "--aq-water-lo": mix(water, -0.5),
      "--aq-air": blend(glass, "#ffffff", 0.35),
      "--aq-glow": alpha(water, 0.55),
      "--aq-fish": fish,
      "--aq-fish-hi": mix(fish, 0.45),
      "--aq-fish-lo": blend(fish, "#6a1e08", 0.55),
      "--aq-fish-belly": mix(fish, 0.7),
      "--aq-fish-fin": blend(fish, "#ffe1a8", 0.35),
      "--aq-fish-spot": blend(fish, "#7a2a0c", 0.5),
      "--aq-lips": blend(fish, "#ffd0c4", 0.6),
      "--aq-glass-edge": alpha(glass, 0.55),
      "--aq-glass-soft": alpha(glass, 0.3),
      "--aq-ring": mix(fish, -0.1),
      "--aq-decal-ink": blend(water, "#0a1414", 0.72),
      "--aq-room-glow": alpha(mix(water, 0.5), 0.45),
    };
  },
  options: (v) => ({
    bubbles: num(v, "bubbles", 1),
    speed: num(v, "speed", 1),
  }),
  label: (v) => str(v, "label", "Say hello") || "Say hello",
  inner: (_v, label) =>
    `<span class="ec-aq__tank" aria-hidden="true"><span class="ec-aq__rays"></span>${weeds("l")}${weeds("r")}${FISH}${sand()}<span class="ec-aq__smudge"></span><span class="ec-aq__glass"></span></span><span class="ec-aq__decal">${DECAL_FISH}<span>${label}</span></span>`,
};

export const entry: LibraryEntry = {
  key: "aquarium-glass-button",
  name: "Aquarium glass button",
  group: "hover",
  summary: "A button inside a little aquarium: hover the glass and a round, big-eyed fish swims up and presses its face to it.",
  description:
    "The button is a small planted tank: brushed-metal frame, thick green-edged glass with reflections, rippling caustic light, swaying kelp, a sand bed with pebbles and a bubbler. The label is a cream vinyl decal stuck to the front of the glass. A round apricot fish potters about at the back, slightly soft-focus with depth.\n\nPoint at the glass and it notices you: it swims forward toward your pointer, turns to face you and squashes its cheeks against the glass, leaving a little misty smudge and puffing bubbles while its eyes follow you. Click and it does a happy backflip in a burst of bubbles. Leave and it drifts back into the water while the mist slowly clears.\n\nFish, water, glass and bubble amounts are all tunable. With reduced motion the scene is still: the fish simply appears at the glass when you hover.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy aquarium-glass-button.tsx into your components folder.", "Use <AquariumGlassButton label=\"Say hello\" onClick={...} /> like any button."],
  usage: `<AquariumGlassButtonStage>
  <AquariumGlassButton label="Say hello" onClick={() => openChat()} />
</AquariumGlassButtonStage>`,
  accessibility:
    "A native <button> named by the decal label; the whole tank is aria-hidden. Keyboard focus brings the fish to the glass and shows a visible ring; Enter and Space click normally. The decal uses dark ink on cream for strong contrast. With prefers-reduced-motion there is no swimming, caustic shimmer, swaying or rising bubbles.",
  browserNotes: "Inline SVG and CSS for the scene, one small canvas for bubbles, one requestAnimationFrame loop that pauses off-screen and in hidden tabs.",
  tags: ["button", "hover", "aquarium", "fish", "bubbles", "glass", "playful"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
};
