import type { ControlDef, ControlValues, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, inkOn, mix } from "../shared/color";

type Variant = "match" | "bolt" | "squeegee";

const COPY: Record<Variant, { label: string; done: string }> = {
  match: { label: "Strike to confirm", done: "Lit and confirmed" },
  bolt: { label: "Slide to lock", done: "Locked tight" },
  squeegee: { label: "Wipe to reveal", done: "All clear" },
};

const controls: ControlDef[] = [
  {
    name: "variant",
    label: "Control",
    type: "select",
    options: [
      { value: "match", label: "Strike a match" },
      { value: "bolt", label: "Door bolt" },
      { value: "squeegee", label: "Squeegee window" },
    ],
    default: "match",
  },
  { name: "label", label: "Label (blank uses the control's own copy)", type: "text", default: "", maxLength: 24 },
  { name: "doneLabel", label: "Confirmed label (blank uses the control's own copy)", type: "text", default: "", maxLength: 24 },
  { name: "accent", label: "Paint and print colour", type: "color", default: "#b8402c" },
  { name: "surface", label: "Room colour", type: "color", default: "#2f2925" },
  { name: "threshold", label: "Snap point", type: "range", min: 0.7, max: 0.98, step: 0.02, default: 0.88 },
  { name: "resetAfter", label: "Reset after (0 = stay confirmed)", type: "range", min: 0, max: 8, step: 0.5, default: 3, unit: "s" },
];

function variantOf(v: ControlValues): Variant {
  const s = str(v, "variant", "match");
  return s === "bolt" || s === "squeegee" ? s : "match";
}

const ENGINE = String.raw`function mountSwipe(root/*@: HTMLElement*/, o/*@: SwipeConfirmOptions*/)/*@: () => void*/ {
  /*@type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number };*/
  const reduced = ecReduced();
  const q = (s/*@: string*/) => root.querySelector(s)/*@ as HTMLElement | null*/;
  const track = q(".ec-sw__track")/*@ as HTMLElement*/;
  const handle = q(".ec-sw__handle")/*@ as HTMLElement*/;
  const status = q(".ec-sw__status")/*@ as HTMLElement*/;
  const rod = q(".ec-sw__rod");
  const kind = o.variant;
  const doneText = status.getAttribute("data-done") || "Done";
  const clamp01 = (x/*@: number*/) => Math.max(0, Math.min(1, x));
  const smooth = (x/*@: number*/) => x * x * (3 - 2 * x);
  const p/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const bits/*@: Bit[]*/ = [];
  let range = 1;
  let dragging = false;
  let pid = -1;
  let grab = 0;
  let done = false;
  let poster = false;
  let touched = false;
  let now = 0;
  let resetAt = -1;
  let demoAt = 0.9;
  let demo = -1;
  let lastPx = 0;
  let speed = 0;
  let wipe = 0;
  let refog = false;
  let shownPct = -1;
  let emitAcc = 0;

  const layer = ecCanvas(root, "ec-sw__fx", o.maxDpr, () => loop.kick());
  const measure = () => {
    range = Math.max(1, track.clientWidth - handle.offsetWidth);
  };

  function paint(dt/*@: number*/) {
    const shown = Math.max(-0.03, Math.min(kind === "bolt" ? 1.045 : 1, p.x));
    const x = shown * range;
    handle.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
    root.style.setProperty("--sw-x", x.toFixed(1) + "px");
    root.style.setProperty("--sw-p", clamp01(p.x).toFixed(4));
    if (rod) rod.style.width = (Math.max(0, shown) * 78).toFixed(1) + "px";
    if (kind === "squeegee") {
      const edge = track.offsetLeft + x + handle.offsetWidth - 6;
      wipe = refog ? Math.max(edge, wipe - 320 * dt) : Math.max(wipe, edge);
      if (refog && wipe <= edge + 0.5) refog = false;
      root.style.setProperty("--sw-wipe", wipe.toFixed(1) + "px");
    }
    if (kind === "match") {
      root.style.setProperty("--sw-gx", (track.offsetLeft + x + handle.offsetWidth - 10).toFixed(1) + "px");
      root.style.setProperty("--sw-gy", (track.offsetTop + handle.offsetHeight / 2).toFixed(1) + "px");
    }
    const pct = Math.round(clamp01(p.x) * 100);
    if (pct !== shownPct) {
      shownPct = pct;
      handle.setAttribute("aria-valuenow", String(pct));
      if (!done) handle.setAttribute("aria-valuetext", pct + "%");
    }
  }

  function spark(x/*@: number*/, y/*@: number*/, power/*@: number*/) {
    const a = Math.PI + (Math.random() - 0.5) * 1.6 - 0.5;
    const s = 60 + Math.random() * 160 * power;
    bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, age: 0, life: 0.22 + Math.random() * 0.35, r: 0 });
  }

  function drop(x/*@: number*/, y/*@: number*/) {
    bits.push({ x, y, vx: 0, vy: 4 + Math.random() * 10, age: 0, life: 9, r: 1.3 + Math.random() * 2.1 });
  }

  function complete() {
    if (done) return;
    done = true;
    dragging = false;
    demo = -1;
    p.to = 1;
    root.classList.remove("is-dragging");
    root.classList.add("is-done");
    if (kind === "bolt" && !reduced) {
      root.classList.remove("is-click");
      void root.offsetWidth;
      root.classList.add("is-click");
    }
    if (kind === "match" && !reduced) {
      const hx = track.offsetLeft + p.x * range + handle.offsetWidth - 10;
      const hy = track.offsetTop + handle.offsetHeight / 2;
      for (let i = 0; i < 22; i++) spark(hx, hy, 1.4);
    }
    status.textContent = doneText;
    handle.setAttribute("aria-valuetext", doneText);
    const real = touched || !o.autoplay;
    if (real) ecEmit(root, "confirm");
    const wait = real ? o.resetAfter : 2.6;
    resetAt = wait > 0 ? now + wait : -1;
    loop.kick();
  }

  function reset() {
    done = false;
    poster = false;
    resetAt = -1;
    p.to = 0;
    refog = true;
    root.classList.remove("is-done", "is-click");
    status.textContent = "";
    shownPct = -1;
    demoAt = now + 1.6;
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    measure();
    if (o.autoplay && !touched && !done && demo < 0 && !reduced && t >= demoAt) demo = 0;
    if (demo >= 0) {
      demo += dt;
      const dur = kind === "match" ? 0.95 : 1.6;
      const k = Math.min(1, demo / dur);
      p.x = p.to = kind === "match" ? k * k : smooth(k);
      p.v = 0;
      if (k >= 1) complete();
    } else if (!dragging) {
      if (reduced) {
        p.x = p.to;
        p.v = 0;
      } else if (done && kind === "bolt") ecSpring(p, dt, 620, 13);
      else ecSpring(p, dt, 170, 17);
    }
    speed = dt > 0 ? ((p.x - lastPx) * range) / dt : 0;
    lastPx = p.x;
    paint(dt);

    // Particles: friction sparks for the match, running droplets for the window.
    if (!reduced && (dragging || demo >= 0) && speed > 40) {
      const x = track.offsetLeft + p.x * range + handle.offsetWidth;
      if (kind === "match" && speed > 110) {
        emitAcc += speed * dt * 0.09;
        while (emitAcc >= 1) {
          emitAcc -= 1;
          spark(x - 10, track.offsetTop + handle.offsetHeight / 2 + (Math.random() - 0.5) * 6, speed / 400);
        }
      }
      if (kind === "squeegee") {
        emitAcc += speed * dt * 0.05;
        while (emitAcc >= 1) {
          emitAcc -= 1;
          drop(x - 3 + Math.random() * 4, track.offsetTop + 6 + Math.random() * (track.clientHeight - 20));
        }
      }
    }

    const { canvas, ctx } = layer;
    const k = canvas.width / (root.offsetWidth || 1);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, canvas.width / k, canvas.height / k);
    const floor = track.offsetTop + track.clientHeight - 4;
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.age += dt;
      if (kind === "match") {
        if (b.age >= b.life) {
          bits.splice(i, 1);
          continue;
        }
        const ox = b.x;
        const oy = b.y;
        b.vy += 520 * dt;
        b.vx *= Math.pow(0.2, dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const heat = 1 - b.age / b.life;
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(255," + Math.round(150 + 100 * heat) + "," + Math.round(60 + 150 * heat * heat) + "," + (0.9 * heat).toFixed(3) + ")";
        ctx.lineWidth = 0.6 + heat;
        ctx.beginPath();
        ctx.moveTo(ox - (b.x - ox) * 1.6, oy - (b.y - oy) * 1.6);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
      } else {
        b.vy = Math.min(120, b.vy + (b.r > 2.2 ? 60 : 24) * dt);
        b.y += b.vy * dt;
        b.x += Math.sin(b.age * 7 + b.r * 9) * 4 * dt;
        if (b.y > floor) {
          bits.splice(i, 1);
          continue;
        }
        const trail = Math.min(26, b.age * 30);
        const g = ctx.createLinearGradient(b.x, b.y - trail, b.x, b.y);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, "rgba(255,255,255,0.28)");
        ctx.strokeStyle = g;
        ctx.lineWidth = b.r * 0.9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - trail);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        const lens = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, 0, b.x, b.y, b.r * 1.3);
        lens.addColorStop(0, "rgba(255,255,255,0.95)");
        lens.addColorStop(0.45, "rgba(220,235,240,0.35)");
        lens.addColorStop(1, "rgba(40,60,70,0.45)");
        ctx.fillStyle = lens;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.r, b.r * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (resetAt > 0 && t >= resetAt) reset();
    const moving = Math.abs(p.x - p.to) > 0.0005 || Math.abs(p.v) > 0.002;
    return dragging || demo >= 0 || bits.length > 0 || moving || resetAt > 0 || refog || (o.autoplay && !touched && !reduced);
  };

  const loop = ecLoop(root, frame);
  measure();

  // Reduced motion in a showcase: show the most beautiful (confirmed) frame.
  if (reduced && o.autoplay) {
    poster = true;
    done = true;
    p.x = p.to = 1;
    wipe = 9999;
    root.classList.add("is-done");
    handle.setAttribute("aria-valuetext", doneText);
    paint(0);
  }

  const wake = () => {
    touched = true;
    demo = -1;
    if (poster) {
      reset();
      p.x = 0;
      wipe = 0;
      refog = false;
    }
  };
  const local = (e/*@: PointerEvent*/) => {
    const r = track.getBoundingClientRect();
    const s = r.width / (track.offsetWidth || 1) || 1;
    return (e.clientX - r.left) / s;
  };
  const down = (e/*@: PointerEvent*/) => {
    if (e.button !== 0) return;
    wake();
    if (done) return;
    measure();
    dragging = true;
    pid = e.pointerId;
    handle.setPointerCapture(pid);
    grab = local(e) - p.x * range;
    root.classList.add("is-dragging");
    e.preventDefault();
    loop.kick();
  };
  const move = (e/*@: PointerEvent*/) => {
    if (!dragging || e.pointerId !== pid) return;
    p.x = p.to = clamp01((local(e) - grab) / range);
    p.v = 0;
    if (p.x >= 0.995) complete();
    loop.kick();
  };
  const up = (e/*@: PointerEvent*/) => {
    if (!dragging || e.pointerId !== pid) return;
    dragging = false;
    root.classList.remove("is-dragging");
    if (p.x >= o.threshold) complete();
    else p.to = 0;
    loop.kick();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    let to = p.to;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") to += 0.1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") to -= 0.1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      wake();
      complete();
      return;
    } else return;
    e.preventDefault();
    wake();
    if (done) return;
    to = clamp01(to);
    if (to >= o.threshold) complete();
    else p.to = to;
    loop.kick();
  };
  const end = () => root.classList.remove("is-click");
  handle.addEventListener("pointerdown", down);
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", up);
  handle.addEventListener("pointercancel", up);
  handle.addEventListener("keydown", key);
  root.addEventListener("animationend", end);
  return () => {
    loop.stop();
    layer.destroy();
    handle.removeEventListener("pointerdown", down);
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", up);
    handle.removeEventListener("pointercancel", up);
    handle.removeEventListener("keydown", key);
    root.removeEventListener("animationend", end);
    root.classList.remove("is-done", "is-click", "is-dragging");
  };
}`;

const CSS = String.raw`.ec-sw { position: relative; isolation: isolate; display: block; width: 400px; height: 132px; box-sizing: border-box; -webkit-user-select: none; user-select: none; font-family: var(--font-sans, system-ui, sans-serif); -webkit-tap-highlight-color: transparent; }
.ec-sw *, .ec-sw *::before, .ec-sw *::after { box-sizing: border-box; }
.ec-sw__track { position: absolute; z-index: 4; }
.ec-sw__handle { position: absolute; left: 0; top: 0; cursor: grab; touch-action: none; outline: none; will-change: transform; }
.ec-sw.is-dragging .ec-sw__handle { cursor: grabbing; }
.ec-sw.is-done .ec-sw__handle { cursor: default; }
.ec-sw__handle:focus-visible::before { content: ""; position: absolute; inset: -7px; border-radius: 12px; outline: 3px solid var(--sw-focus); outline-offset: 0; }
.ec-sw__fx { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 5; pointer-events: none; }
.ec-sw__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ec-sw__swap { display: grid; }
.ec-sw__swap > span { grid-area: 1 / 1; transition: opacity .35s ease, transform .55s cubic-bezier(.25,1.6,.45,1); }
.ec-sw__swap > span + span { opacity: 0; transform: translateY(8px); }
.ec-sw.is-done .ec-sw__swap > span:first-child { opacity: 0; transform: translateY(-8px); }
.ec-sw.is-done .ec-sw__swap > span + span { opacity: 1; transform: none; }

/* ---------- strike a match: printed matchbox sleeve with a striker strip */
.ec-sw[data-variant="match"] { border-radius: 7px; background: radial-gradient(130% 160% at 0% 0%, rgba(255,255,255,.4), transparent 45%), repeating-linear-gradient(0deg, rgba(120,90,50,.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(120,90,50,.035) 0 1px, transparent 1px 5px), linear-gradient(180deg, #f4ead3, #e6d6b6); box-shadow: inset 0 0 0 1px rgba(90,60,25,.28), inset 0 2px 0 rgba(255,255,255,.55), inset 0 -4px 0 rgba(90,60,25,.12), 0 30px 36px -20px rgba(0,0,0,.8), 0 10px 14px -8px rgba(0,0,0,.55), 0 2px 3px rgba(0,0,0,.35); }
.ec-sw__print { position: absolute; left: 14px; right: 14px; top: 12px; height: 62px; display: flex; align-items: center; gap: 13px; padding: 0 16px; border: 2px solid var(--sw-accent); border-radius: 3px; box-shadow: inset 0 0 0 3px #f1e6cd, inset 0 0 0 4px var(--sw-accent); color: var(--sw-accent-ink); mix-blend-mode: multiply; }
.ec-sw__emblem { width: 34px; height: 34px; flex: none; }
.ec-sw__emblem circle { fill: var(--sw-accent); }
.ec-sw__emblem path { fill: #f4ead3; }
.ec-sw__print .ec-sw__swap { font: 600 22px/1.05 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; letter-spacing: -.01em; white-space: nowrap; }
.ec-sw__print small { margin-left: auto; font: 500 10px/1.2 var(--font-sans, system-ui, sans-serif); text-align: right; opacity: .8; }
.ec-sw[data-variant="match"] .ec-sw__track { left: 14px; right: 14px; bottom: 12px; height: 36px; }
.ec-sw__strip { position: absolute; inset: 0; border-radius: 3px; overflow: hidden; background: radial-gradient(circle at 25% 30%, rgba(255,220,190,.12) 0 .8px, transparent 1.4px) 0 0 / 5px 4px, radial-gradient(circle at 70% 60%, rgba(0,0,0,.4) 0 .9px, transparent 1.5px) 1px 2px / 4px 5px, radial-gradient(circle at 50% 50%, rgba(255,190,150,.07) 0 1px, transparent 1.8px) 2px 1px / 7px 6px, linear-gradient(180deg, #7a4530, #55291a 55%, #4a2215); box-shadow: inset 0 2px 3px rgba(0,0,0,.55), inset 0 -1px 0 rgba(255,220,180,.12), 0 1px 0 rgba(255,255,255,.5); }
.ec-sw__scorch { position: absolute; left: 128px; top: 26%; height: 48%; width: var(--sw-x, 0px); border-radius: 50%; background: linear-gradient(90deg, rgba(20,8,4,0), rgba(20,8,4,.55) 30%, rgba(30,12,6,.75)); filter: blur(1.6px); }
.ec-sw[data-variant="match"] .ec-sw__handle { width: 150px; height: 36px; }
.ec-sw[data-variant="match"] .ec-sw__handle::after { content: ""; position: absolute; left: 6px; right: 6px; top: 25px; height: 6px; border-radius: 50%; background: rgba(0,0,0,.55); filter: blur(2.5px); z-index: -1; }
.ec-sw__stick { position: absolute; left: 0; right: 18px; top: 15px; height: 7px; border-radius: 2px; background: repeating-linear-gradient(90deg, rgba(150,100,40,.12) 0 9px, transparent 9px 21px), linear-gradient(180deg, #f6e2b8, #e0bb80 55%, #b98c4e); box-shadow: 0 1px 0 rgba(0,0,0,.25); }
.ec-sw__head { position: absolute; right: 0; top: 9px; width: 25px; height: 19px; border-radius: 55% 48% 48% 55% / 50%; background: radial-gradient(circle at 34% 30%, rgba(255,255,255,.55) 0 2px, transparent 5px), radial-gradient(120% 120% at 30% 30%, var(--sw-accent-hi), var(--sw-accent) 45%, var(--sw-accent-lo)); box-shadow: inset -2px -3px 4px rgba(0,0,0,.35), 0 2px 2px rgba(0,0,0,.4); transition: background .6s ease; }
.ec-sw.is-done .ec-sw__head { background: radial-gradient(circle at 34% 30%, rgba(255,190,120,.6) 0 2px, transparent 5px), radial-gradient(120% 120% at 30% 30%, #4a3a32, #211814 60%, #120c09); }
.ec-sw__flame { position: absolute; right: 0; bottom: 18px; width: 26px; height: 64px; transform-origin: 50% 100%; opacity: 0; transform: scale(.2); pointer-events: none; }
.ec-sw__flame::before, .ec-sw__flame::after, .ec-sw__flame span { content: ""; position: absolute; border-radius: 50% 50% 46% 46% / 64% 64% 36% 36%; }
.ec-sw__flame::before { inset: 0; background: radial-gradient(60% 52% at 50% 80%, #fff3c4 0%, #ffbe48 34%, #ff7419 64%, rgba(255,80,20,0) 100%); filter: blur(1.4px); }
.ec-sw__flame::after { left: 30%; right: 30%; top: 38%; bottom: 4%; background: radial-gradient(60% 60% at 50% 70%, #fffdf2, rgba(255,240,190,.6) 60%, rgba(255,230,160,0)); filter: blur(.8px); }
.ec-sw__flame span { left: 36%; right: 36%; bottom: 0; height: 22%; background: radial-gradient(circle at 50% 70%, rgba(80,140,255,.85), rgba(80,140,255,0) 70%); filter: blur(1px); }
.ec-sw.is-done .ec-sw__flame { opacity: 1; animation: ec-sw-ignite .55s cubic-bezier(.2,1.7,.4,1) both, ec-sw-flicker 1.1s .55s ease-in-out infinite alternate; }
@keyframes ec-sw-ignite { from { transform: scale(.15, .05); opacity: 0; } 60% { opacity: 1; } to { transform: scale(1); opacity: 1; } }
@keyframes ec-sw-flicker { 0% { transform: scale(1,1) skewX(0deg); } 22% { transform: scale(.95,1.06) skewX(2.5deg); } 47% { transform: scale(1.03,.95) skewX(-2deg); } 71% { transform: scale(.97,1.04) skewX(1.2deg); } 100% { transform: scale(1.01,.98) skewX(-1deg); } }
.ec-sw__glow { position: absolute; inset: 0; z-index: 3; border-radius: inherit; pointer-events: none; background: radial-gradient(circle at var(--sw-gx, 50%) var(--sw-gy, 50%), rgba(255,178,80,.55), rgba(255,140,40,.2) 26%, rgba(255,120,30,0) 62%); mix-blend-mode: screen; opacity: 0; transition: opacity .5s ease; }
.ec-sw.is-done .ec-sw__glow { opacity: 1; }

/* ---------- door bolt: brass barrel bolt on an enamel-painted door */
.ec-sw[data-variant="bolt"] { border-radius: 4px; background: radial-gradient(110% 140% at 10% 0%, rgba(255,255,255,.18), transparent 50%), repeating-linear-gradient(90deg, rgba(255,255,255,.028) 0 2px, transparent 2px 6px), linear-gradient(180deg, var(--sw-accent-hi), var(--sw-accent) 45%, var(--sw-accent-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.25), inset 0 -2px 0 rgba(0,0,0,.2), 0 30px 36px -20px rgba(0,0,0,.8), 0 10px 14px -8px rgba(0,0,0,.55); }
.ec-sw__panel { position: absolute; left: 12px; top: 12px; bottom: 12px; right: 88px; border-radius: 3px; box-shadow: inset 2px 2px 0 rgba(255,255,255,.13), inset -2px -2px 0 rgba(0,0,0,.2), 0 0 0 1px rgba(0,0,0,.1), 2px 2px 0 rgba(255,255,255,.08); }
.ec-sw__trim { position: absolute; right: 0; top: 0; bottom: 0; width: 76px; border-radius: 0 4px 4px 0; background: repeating-linear-gradient(90deg, rgba(120,100,70,.05) 0 1px, transparent 1px 4px), linear-gradient(90deg, #d9cfbd, #f1eadc 30%, #e3d9c6); box-shadow: -2px 0 0 rgba(0,0,0,.55), -3px 0 4px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.6); }
.ec-sw__plate { position: absolute; left: 28px; top: 18px; padding: 6px 22px; border-radius: 3px; color: #3d2a0a; font: 600 15px/1.1 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; white-space: nowrap; text-shadow: 0 1px 0 rgba(255,244,210,.55); background: radial-gradient(circle at 9px 50%, #8a6420 0 1.2px, #f8e7b0 1.6px 2.6px, transparent 3px), radial-gradient(circle at calc(100% - 9px) 50%, #8a6420 0 1.2px, #f8e7b0 1.6px 2.6px, transparent 3px), linear-gradient(180deg, #f6dc98, #d2a64c 55%, #a87b2a); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), inset 0 -1px 0 rgba(0,0,0,.25), 0 2px 3px rgba(0,0,0,.35); }
.ec-sw__barrel { position: absolute; left: 28px; top: 68px; width: 252px; height: 38px; border-radius: 4px; background: radial-gradient(circle at 9px 50%, #6e4e16 0 1.6px, #f6e1a4 2px 3.2px, transparent 3.6px), radial-gradient(circle at calc(100% - 9px) 50%, #6e4e16 0 1.6px, #f6e1a4 2px 3.2px, transparent 3.6px), linear-gradient(180deg, #f2d690, #c99c40 48%, #8d6522); box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 3px 4px rgba(0,0,0,.4), 0 8px 12px -6px rgba(0,0,0,.45); }
.ec-sw__tube { position: absolute; left: 20px; right: 0; top: 8px; height: 22px; border-radius: 11px 3px 3px 11px; background: linear-gradient(180deg, #6f4f15 0%, #fbeab0 20%, #e0b85c 45%, #a67a2c 75%, #5b3f0f 100%); box-shadow: 0 1px 1px rgba(0,0,0,.35); overflow: hidden; }
.ec-sw__tube::after { content: ""; position: absolute; top: 0; bottom: 0; left: -40%; width: 30%; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,240,.65), rgba(255,255,255,0)); transform: skewX(-18deg); opacity: 0; }
.ec-sw.is-done .ec-sw__tube::after { animation: ec-sw-glint .9s .1s ease-out; }
@keyframes ec-sw-glint { 0% { left: -40%; opacity: 1; } 100% { left: 120%; opacity: 1; } }
.ec-sw__slot { position: absolute; left: 14px; right: 12px; top: 9px; height: 5px; border-radius: 3px; background: #2a1c06; box-shadow: inset 0 1px 2px rgba(0,0,0,.8), 0 1px 0 rgba(255,240,200,.4); }
.ec-sw__rod { position: absolute; left: 280px; top: 80px; height: 14px; width: 0; border-radius: 0 7px 7px 0; background: linear-gradient(180deg, #5d4313, #f4dc96 25%, #c69a43 55%, #6d4f17); box-shadow: 0 2px 2px rgba(0,0,0,.4); z-index: 1; }
.ec-sw__keeper { position: absolute; left: 336px; top: 66px; width: 46px; height: 42px; z-index: 2; border-radius: 4px; background: radial-gradient(circle at 50% 7px, #6e4e16 0 1.4px, #f6e1a4 1.8px 3px, transparent 3.4px), radial-gradient(circle at 50% calc(100% - 7px), #6e4e16 0 1.4px, #f6e1a4 1.8px 3px, transparent 3.4px), linear-gradient(180deg, #f2d690, #c99c40 48%, #8d6522); box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 3px 4px rgba(0,0,0,.35); }
.ec-sw__keeper::before { content: ""; position: absolute; left: -2px; right: 6px; top: 11px; height: 20px; border-radius: 3px 10px 10px 3px; background: radial-gradient(60% 70% at 0% 50%, #1c1205 0 55%, transparent 60%), linear-gradient(180deg, #6f4f15 0%, #fbeab0 20%, #e0b85c 45%, #a67a2c 75%, #5b3f0f 100%); box-shadow: 0 1px 2px rgba(0,0,0,.4); }
.ec-sw[data-variant="bolt"] .ec-sw__track { left: 56px; top: 26px; width: 210px; height: 66px; }
.ec-sw[data-variant="bolt"] .ec-sw__handle { width: 30px; height: 66px; }
.ec-sw__knobwrap { position: absolute; inset: 0; transform-origin: 50% 100%; transition: transform .5s cubic-bezier(.3,1.9,.5,1); }
.ec-sw.is-dragging .ec-sw__knobwrap { transform: translateY(-2px) rotate(-4deg); transition-duration: .2s; }
.ec-sw.is-done .ec-sw__knobwrap { transform: translateY(4px) rotate(9deg); }
.ec-sw__stem { position: absolute; left: 11px; top: 24px; width: 8px; height: 40px; border-radius: 3px; background: linear-gradient(90deg, #5b3f0f, #f8e4a4 40%, #b8892f 70%, #6b4b14); box-shadow: 0 2px 2px rgba(0,0,0,.3); }
.ec-sw__knob { position: absolute; left: 1px; top: 2px; width: 28px; height: 28px; border-radius: 50%; background: radial-gradient(circle at 36% 30%, #fffbe6 0 2px, #f8e2a0 4px, #d7aa4e 40%, #8f6420 78%, #5c3f10); box-shadow: 0 6px 8px -2px rgba(0,0,0,.55), inset 0 -2px 3px rgba(0,0,0,.25); }
.ec-sw.is-click { animation: ec-sw-click .3s cubic-bezier(.3,.7,.3,1); }
@keyframes ec-sw-click { 0% { transform: translateX(0); } 20% { transform: translateX(2.2px); } 45% { transform: translateX(-1.2px); } 70% { transform: translateX(.5px); } 100% { transform: none; } }
.ec-sw[data-variant="bolt"] .ec-sw__handle:focus-visible::before { inset: -6px -8px; border-radius: 16px; }

/* ---------- squeegee: a fogged window in a painted wooden frame */
.ec-sw[data-variant="squeegee"] { border-radius: 6px; background: repeating-linear-gradient(180deg, rgba(0,0,0,.04) 0 1px, transparent 1px 7px), linear-gradient(180deg, var(--sw-accent-hi), var(--sw-accent) 50%, var(--sw-accent-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 -2px 0 rgba(0,0,0,.25), 0 30px 36px -20px rgba(0,0,0,.8), 0 10px 14px -8px rgba(0,0,0,.55); }
.ec-sw__glass { position: absolute; inset: 11px; border-radius: 2px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.35), inset 0 3px 6px rgba(0,0,0,.35); }
.ec-sw__view { position: absolute; inset: 0; background: radial-gradient(30% 60% at 80% 18%, rgba(255,246,218,.95), rgba(255,246,218,0) 70%), radial-gradient(55% 55% at 12% 118%, #577e55, rgba(87,126,85,0) 72%), radial-gradient(60% 60% at 62% 128%, #3f6a4d, rgba(63,106,77,0) 72%), radial-gradient(40% 45% at 96% 108%, #6b8e5a, rgba(107,142,90,0) 70%), linear-gradient(180deg, #b6d3dc, #e7e4cf 72%, #c4cfa6); }
.ec-sw__reveal { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 10px; color: #183526; font: italic 600 30px/1 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; letter-spacing: -.01em; text-shadow: 0 1px 0 rgba(255,255,255,.4); white-space: nowrap; }
.ec-sw__reveal svg { width: 28px; height: 28px; flex: none; }
.ec-sw__reveal path { fill: none; stroke: #183526; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.ec-sw__fog { position: absolute; inset: 0; background: radial-gradient(circle at 30% 40%, rgba(255,255,255,.6) 0 .9px, transparent 1.5px) 0 0 / 7px 9px, radial-gradient(circle at 70% 60%, rgba(255,255,255,.45) 0 1.3px, transparent 2px) 3px 4px / 11px 13px, radial-gradient(circle at 50% 50%, rgba(255,255,255,.35) 0 2px, transparent 2.8px) 5px 2px / 23px 19px, linear-gradient(180deg, rgba(234,240,242,.74), rgba(214,224,228,.82)); -webkit-backdrop-filter: blur(9px) saturate(.7); backdrop-filter: blur(9px) saturate(.7); -webkit-mask-image: linear-gradient(90deg, transparent var(--sw-wipe, 0px), #000 calc(var(--sw-wipe, 0px) + 16px)); mask-image: linear-gradient(90deg, transparent var(--sw-wipe, 0px), #000 calc(var(--sw-wipe, 0px) + 16px)); }
.ec-sw__fogtext { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding-left: 40px; color: #34495a; font: italic 500 25px/1 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; text-shadow: 0 0 3px rgba(255,255,255,.7); white-space: nowrap; }
.ec-sw[data-variant="squeegee"] .ec-sw__track { left: 11px; right: 11px; top: 11px; bottom: 11px; }
.ec-sw[data-variant="squeegee"] .ec-sw__handle { width: 46px; height: 100%; filter: drop-shadow(3px 5px 4px rgba(0,0,0,.35)); }
.ec-sw__blade { position: absolute; right: 0; top: 3px; bottom: 3px; width: 10px; border-radius: 3px; background: linear-gradient(90deg, #9aa1a6, #eef2f4 35%, #8c9398 70%, #5f666b); }
.ec-sw__blade::after { content: ""; position: absolute; right: -3px; top: 2px; bottom: 2px; width: 4px; border-radius: 0 2px 2px 0; background: linear-gradient(90deg, #2a2a2a, #111); }
.ec-sw__grip { position: absolute; left: 0; top: 50%; width: 38px; height: 15px; margin-top: -7.5px; border-radius: 8px 3px 3px 8px; background: repeating-linear-gradient(90deg, rgba(90,50,20,.12) 0 2px, transparent 2px 6px), linear-gradient(180deg, #e7b77e, #b97a3e 55%, #7e4b22); box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 1px 1px rgba(0,0,0,.3); }
.ec-sw[data-variant="squeegee"] .ec-sw__handle:focus-visible::before { inset: -3px; border-radius: 6px; }

@media (prefers-reduced-motion: reduce) { .ec-sw.is-done .ec-sw__flame { animation: none; transform: none; } .ec-sw.is-click, .ec-sw.is-done .ec-sw__tube::after { animation: none; } .ec-sw__swap > span, .ec-sw__knobwrap { transition: opacity .2s ease; } }
.ec-sw-stage { display: grid; place-items: center; overflow: hidden; background: var(--sw-tex), radial-gradient(65% 60% at 50% 44%, var(--sw-room-hi), transparent 72%), linear-gradient(180deg, var(--sw-room), var(--sw-room-lo)); }`;

const TEXTURE: Record<Variant, string> = {
  match:
    "repeating-linear-gradient(178deg, rgba(255,255,255,.022) 0 2px, transparent 2px 9px), repeating-linear-gradient(181deg, rgba(0,0,0,.09) 0 1px, transparent 1px 23px)",
  bolt: "radial-gradient(circle at 30% 30%, rgba(255,255,255,.035) 0 1px, transparent 2px) 0 0 / 6px 6px",
  squeegee:
    "linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px) 0 0 / 64px 64px, linear-gradient(0deg, rgba(255,255,255,.05) 0 2px, transparent 2px) 0 0 / 64px 64px",
};

const EMBLEM = `<svg class="ec-sw__emblem" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" /><path d="M17 6c1.2 4 5.8 6.4 5.8 12a5.8 5.8 0 0 1-11.6 0c0-2.6 1.4-4.2 2.7-5.4-.1 2 .8 3.4 2.1 3.6-1-3.6.2-7.4 1-10.2z" /></svg>`;

export const spec: EcSpec = {
  key: "swipe-set",
  fn: "mountSwipe",
  component: "SwipeConfirm",
  title: "Swipe to confirm set",
  hint: "Drag the handle all the way across, or focus it and use the arrow keys (Enter confirms).",
  kind: "widget",
  helpers: ["reduced", "emit", "loop", "canvas", "spring"],
  engine: ENGINE,
  optionsType: 'variant: string; threshold: number; resetAfter: number;',
  css: CSS,
  fit: { card: 0.9, stage: 0.62 },
  rootClass: "ec-sw",
  stageClass: "ec-sw-stage",
  events: [{ name: "confirm", prop: "onConfirm", detail: "void", doc: "Fires when the handle reaches the end and the control confirms." }],
  rootAttrs: (v) => `data-variant="${variantOf(v)}"`,
  vars: (v) => {
    const accent = color(v, "accent", "#b8402c");
    const room = color(v, "surface", "#2f2925");
    return {
      "--sw-accent": accent,
      "--sw-accent-hi": mix(accent, 0.16),
      "--sw-accent-lo": mix(accent, -0.3),
      "--sw-accent-ink": mix(accent, -0.35),
      "--sw-focus": inkOn(room, "#1c1612", "#ffd27a"),
      "--sw-room": room,
      "--sw-room-lo": mix(room, -0.45),
      "--sw-room-hi": alpha(mix(room, 0.3), 0.9),
      "--sw-tex": TEXTURE[variantOf(v)],
    };
  },
  options: (v) => ({
    variant: variantOf(v),
    threshold: num(v, "threshold", 0.88),
    resetAfter: num(v, "resetAfter", 3),
  }),
  label: (v) => str(v, "label", "").trim() || COPY[variantOf(v)].label,
  inner: (v, label) => {
    const variant = variantOf(v);
    const done = esc(str(v, "doneLabel", "").trim() || COPY[variant].done);
    const slider = (art: string) =>
      `<div class="ec-sw__handle" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0%">${art}</div>`;
    const status = `<span class="ec-sw__status" role="status" data-done="${done}"></span>`;
    if (variant === "bolt") {
      return `<span class="ec-sw__panel" aria-hidden="true"></span><span class="ec-sw__trim" aria-hidden="true"></span><span class="ec-sw__plate ec-sw__swap" aria-hidden="true"><span>${label}</span><span>${done}</span></span><span class="ec-sw__rod" aria-hidden="true"></span><span class="ec-sw__barrel" aria-hidden="true"><span class="ec-sw__tube"><span class="ec-sw__slot"></span></span></span><span class="ec-sw__keeper" aria-hidden="true"></span><div class="ec-sw__track">${slider(`<span class="ec-sw__knobwrap"><span class="ec-sw__stem"></span><span class="ec-sw__knob"></span></span>`)}</div>${status}`;
    }
    if (variant === "squeegee") {
      return `<div class="ec-sw__glass" aria-hidden="true"><div class="ec-sw__view"></div><div class="ec-sw__reveal"><svg viewBox="0 0 28 28"><path d="M6 14.5l5 5L22 8.5" /></svg><span>${done}</span></div><div class="ec-sw__fog"><span class="ec-sw__fogtext">${label}</span></div></div><div class="ec-sw__track">${slider(`<span class="ec-sw__grip"></span><span class="ec-sw__blade"></span>`)}</div>${status}`;
    }
    return `<div class="ec-sw__print" aria-hidden="true">${EMBLEM}<span class="ec-sw__swap"><span>${label}</span><span>${done}</span></span></div><span class="ec-sw__glow" aria-hidden="true"></span><div class="ec-sw__track"><span class="ec-sw__strip" aria-hidden="true"><span class="ec-sw__scorch"></span></span>${slider(`<span class="ec-sw__stick"></span><span class="ec-sw__head"></span><span class="ec-sw__flame"><span></span></span>`)}</div>${status}`;
  },
};

export const entry: LibraryEntry = {
  key: "swipe-set",
  name: "Swipe to confirm set",
  group: "interactive",
  summary: "Three tactile swipe-to-confirm controls in one: strike a match, shoot a brass door bolt, or squeegee a fogged window.",
  description:
    "Swipe-to-confirm, made physical. Strike a match along a matchbox striker and it throws friction sparks, scorches the strip and catches with a flickering flame that lights the printed sleeve. Shoot a brass barrel bolt along an enamel-painted door and it slides into the keeper with a springy overshoot, a tiny jolt and a glint along the tube. Or drag a squeegee across a fogged window: the condensation wipes away in a soft-edged band, droplets run down the glass and the confirmed message appears in the garden behind it.\n\nAll three share one robust engine: a real role=\"slider\" handle with pointer, touch and keyboard support, a spring-back if you let go early, a configurable snap point and an optional reset. Copy defaults to each control's own words (Strike to confirm, Slide to lock, Wipe to reveal) and you can replace it. The component fires onConfirm when the swipe completes.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy swipe-set.tsx into your components folder.", "Render <SwipeConfirm onConfirm={...} /> and pick the variant in OPTIONS (match, bolt or squeegee)."],
  usage: `<SwipeConfirmStage>
  <SwipeConfirm label="Strike to confirm" onConfirm={() => deleteProject()} />
</SwipeConfirmStage>`,
  accessibility:
    "The handle is a focusable role=\"slider\" (0 to 100) named by the label, with aria-valuenow and aria-valuetext kept in sync. Arrow keys move it in 10% steps, Home returns it, and End, Enter or Space confirm. A polite status region announces the confirmed label and the focus ring is always visible. With prefers-reduced-motion there are no particles, springs, flicker or jolt; showcases show the confirmed frame.",
  browserNotes: "DOM, CSS and a small canvas for sparks and droplets. The fogged glass uses backdrop-filter and CSS masks (supported in all current evergreen browsers); without them the fog is simply opaque.",
  tags: ["slider", "swipe", "confirm", "match", "bolt", "squeegee", "interactive"],
  tier: "premium",
  price: { amountMinor: 1600, currency: "USD" },
  tone: "dark",
  featured: true,
};
