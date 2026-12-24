import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Light it up", maxLength: 24 },
  { name: "body", label: "Button body", type: "color", default: "#1d1512" },
  { name: "cord", label: "Fuse cord", type: "color", default: "#c9a46c" },
  { name: "spark", label: "Spark colour", type: "color", default: "#ffae45" },
  { name: "speed", label: "Burn speed", type: "range", min: 50, max: 260, step: 5, default: 125, unit: "px/s" },
  { name: "sparks", label: "Spark density", type: "range", min: 0.3, max: 2.5, step: 0.1, default: 1.2 },
  { name: "smoke", label: "Smoke wisps", type: "toggle", default: true },
];

const ENGINE = String.raw`function mountFuse(root/*@: HTMLElement*/, o/*@: FuseButtonOptions*/)/*@: () => void*/ {
  /*@type Spark = { x: number; y: number; px: number; py: number; vx: number; vy: number; age: number; life: number; split: boolean };
  type Puff = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number; seed: number };*/
  const PAD = 84;
  const reduced = sigReduced();
  const [sr, sg, sb] = sigRgb(o.spark);
  const [cr, cg, cb] = sigRgb(o.cord);
  let w = 0;
  let h = 0;
  let px = new Float32Array(0);
  let py = new Float32Array(0);
  let nx = new Float32Array(0);
  let ny = new Float32Array(0);
  let N = 0;
  let head = 0;
  let burn = 0;
  let lit = false;
  let litAmt = 0;
  let flash = 0;
  let flashX = 0;
  let flashY = 0;
  let ring = -1;
  let emitAcc = 0;
  let smokeAcc = 0;
  let touched = false;
  let demoPhase = 0;
  let relightAt = -1;
  let now = 0;
  const sparks/*@: Spark[]*/ = [];
  const puffs/*@: Puff[]*/ = [];

  const layer = sigCanvas(root, "sig-fuse__fx", o.maxDpr, () => {
    build();
    loop.kick();
  });

  function build() {
    w = root.clientWidth;
    h = root.clientHeight;
    const inset = 8;
    const r = Math.max(2, (parseFloat(getComputedStyle(root).borderTopLeftRadius) || 18) - inset);
    const x0 = PAD + inset;
    const y0 = PAD + inset;
    const x1 = PAD + w - inset;
    const y1 = PAD + h - inset;
    const pts/*@: number[]*/ = [];
    const seg = (ax/*@: number*/, ay/*@: number*/, bx/*@: number*/, by/*@: number*/) => {
      const steps = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i < steps; i++) pts.push(ax + ((bx - ax) * i) / steps, ay + ((by - ay) * i) / steps);
    };
    const arc = (cx/*@: number*/, cy/*@: number*/, a0/*@: number*/) => {
      const steps = Math.max(2, Math.round((r * Math.PI) / 2));
      for (let i = 0; i < steps; i++) {
        const a = a0 + ((Math.PI / 2) * i) / steps;
        pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
    };
    seg(x0 + r, y0, x1 - r, y0);
    arc(x1 - r, y0 + r, -Math.PI / 2);
    seg(x1, y0 + r, x1, y1 - r);
    arc(x1 - r, y1 - r, 0);
    seg(x1 - r, y1, x0 + r, y1);
    arc(x0 + r, y1 - r, Math.PI / 2);
    seg(x0, y1 - r, x0, y0 + r);
    arc(x0 + r, y0 + r, Math.PI);
    N = pts.length / 2;
    px = new Float32Array(N);
    py = new Float32Array(N);
    nx = new Float32Array(N);
    ny = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      px[i] = pts[i * 2];
      py[i] = pts[i * 2 + 1];
    }
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const k = (i - 1 + N) % N;
      const tx = px[j] - px[k];
      const ty = py[j] - py[k];
      const l = Math.hypot(tx, ty) || 1;
      nx[i] = ty / l;
      ny[i] = -tx / l;
    }
  }

  const idx = (s/*@: number*/) => ((Math.floor(s) % N) + N) % N;

  function nearest(x/*@: number*/, y/*@: number*/) {
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < N; i += 2) {
      const d = (px[i] - x) * (px[i] - x) + (py[i] - y) * (py[i] - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }

  function light(at/*@: number*/) {
    if (!N) build();
    if (!lit) {
      head = at;
      burn = 0;
    }
    lit = true;
    loop.kick();
  }

  function douse() {
    if (!lit) return;
    lit = false;
    const i = idx(head);
    for (let k = 0; k < 7; k++) puff(px[i], py[i], 0.9);
    loop.kick();
  }

  function puff(x/*@: number*/, y/*@: number*/, life/*@: number*/) {
    if (!o.smoke || reduced) return;
    puffs.push({ x, y, vx: (Math.random() - 0.5) * 16, vy: -14 - Math.random() * 18, age: 0, life: life * (0.8 + Math.random() * 0.6), r: 2 + Math.random() * 3, seed: Math.random() * 6.28 });
  }

  function spark(x/*@: number*/, y/*@: number*/, ang/*@: number*/, speed/*@: number*/, life/*@: number*/) {
    sparks.push({ x, y, px: x, py: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, age: 0, life, split: Math.random() < 0.28 });
  }

  function boom() {
    if (!N) build();
    const i = idx(lit ? head : N * 0.75);
    flashX = px[i];
    flashY = py[i];
    flash = 1;
    ring = 0;
    if (!reduced) {
      for (let k = 0; k < 64 * o.sparks; k++) spark(flashX, flashY, Math.random() * Math.PI * 2, 120 + Math.random() * 320, 0.35 + Math.random() * 0.55);
      for (let k = 0; k < 16; k++) puff(flashX + (Math.random() - 0.5) * 20, flashY + (Math.random() - 0.5) * 12, 1.6);
      root.classList.remove("is-boom");
      void root.offsetWidth;
      root.classList.add("is-boom");
    }
    lit = false;
    burn = Math.max(burn, 1);
    relightAt = now + 0.9;
    loop.kick();
  }

  function drawCord(ctx/*@: CanvasRenderingContext2D*/) {
    const from = burn > 0 ? Math.floor(head) + 1 : 0;
    const count = burn > 0 ? N - Math.min(N - 1, Math.ceil(burn)) : N;
    if (count <= 1) return;
    const path = () => {
      ctx.beginPath();
      for (let k = 0; k < count; k++) {
        const i = idx(from + k);
        if (k === 0) ctx.moveTo(px[i], py[i]);
        else ctx.lineTo(px[i], py[i]);
      }
      if (burn <= 0) ctx.closePath();
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    path();
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 5.4;
    ctx.stroke();
    path();
    ctx.strokeStyle = o.cord;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    // Braided twist: short dark diagonals every few pixels, plus a soft top highlight.
    ctx.beginPath();
    for (let k = 2; k < count - 2; k += 4) {
      const i = idx(from + k);
      const j = idx(from + k + 1);
      const tx = px[j] - px[i];
      const ty = py[j] - py[i];
      ctx.moveTo(px[i] + nx[i] * 1.6 - tx * 1.4, py[i] + ny[i] * 1.6 - ty * 1.4);
      ctx.lineTo(px[i] - nx[i] * 1.6 + tx * 1.4, py[i] - ny[i] * 1.6 + ty * 1.4);
    }
    ctx.strokeStyle = "rgba(" + Math.round(cr * 0.42) + "," + Math.round(cg * 0.36) + "," + Math.round(cb * 0.3) + ",0.85)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k < count; k++) {
      const i = idx(from + k);
      const x = px[i] - nx[i] * 0.2 - 0.5;
      const y = py[i] - ny[i] * 0.2 - 0.7;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255,248,230,0.28)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  function drawAsh(ctx/*@: CanvasRenderingContext2D*/, t/*@: number*/) {
    if (burn <= 0) return;
    const len = Math.min(N - 1, Math.ceil(burn));
    // Ash: a thin, broken grey core.
    for (let k = 4; k < len; k += 3) {
      const i = idx(head - k);
      const a = 0.55 * (1 - k / (len + 20));
      if (((i * 7919) % 11) < 2) continue;
      ctx.fillStyle = "rgba(120,112,104," + a.toFixed(3) + ")";
      ctx.fillRect(px[i] - 1, py[i] - 1, 2, 2);
    }
    // Ember: the last few pixels still glow.
    if (litAmt > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      const emberLen = Math.min(len, 26);
      for (let k = 0; k < emberLen; k++) {
        const i = idx(head - k);
        const e = (1 - k / emberLen) * litAmt * (0.75 + 0.25 * Math.sin(t * 40 + k));
        ctx.fillStyle = "rgba(255," + Math.round(90 + 90 * e) + ",30," + (e * 0.9).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(px[i], py[i], 1.8 + e * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    const { canvas, ctx, dpr } = layer;
    if (!N || root.clientWidth !== w || root.clientHeight !== h) build();
    if (!N) return true;

    if (o.autoplay && !touched && !reduced) {
      const p = t % 6.4;
      if (p < demoPhase) demoPhase = 0;
      if (demoPhase < 0.6 && p >= 0.6) light(N - Math.round(h / 2));
      if (demoPhase < 4.3 && p >= 4.3) boom();
      demoPhase = p;
    }
    if (relightAt > 0 && t >= relightAt) {
      relightAt = -1;
      burn = 0;
      if (root.matches(":hover") || root.matches(":focus-visible")) light(head);
    }

    litAmt += ((lit ? 1 : 0) - litAmt) * Math.min(1, dt * (lit ? 10 : 4));
    if (lit && !reduced) {
      const step = o.speed * dt;
      head = (head + step) % N;
      burn = Math.min(N * 0.82, burn + step);
    } else if (!lit && burn > 0 && relightAt < 0) {
      burn = Math.max(0, burn - N * dt * 1.4);
    }

    const hi = idx(head);
    const hx = px[hi];
    const hy = py[hi];

    if (lit && !reduced) {
      emitAcc += dt * 70 * o.sparks;
      while (emitAcc >= 1) {
        emitAcc -= 1;
        const a = Math.atan2(ny[hi], nx[hi]) + (Math.random() - 0.5) * 2.6;
        spark(hx, hy, a, 50 + Math.random() * 150, 0.18 + Math.random() * 0.42);
      }
      smokeAcc += dt * 16;
      while (smokeAcc >= 1) {
        smokeAcc -= 1;
        puff(hx, hy, 1.4);
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    // Warm light the spark throws onto the button and the floor.
    const glow = Math.max(litAmt, flash);
    if (glow > 0.01) {
      const gx = flash > litAmt ? flashX : hx;
      const gy = flash > litAmt ? flashY : hy;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 66 + flash * 14);
      g.addColorStop(0, "rgba(" + sr + "," + sg + "," + sb + "," + (0.22 * glow).toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + sr + "," + sg + "," + sb + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w + PAD * 2, h + PAD * 2);
    }

    drawCord(ctx);
    drawAsh(ctx, t);

    // Smoke wisps rise, curl and spread.
    for (let k = puffs.length - 1; k >= 0; k--) {
      const s = puffs[k];
      s.age += dt;
      if (s.age >= s.life) {
        puffs.splice(k, 1);
        continue;
      }
      const f = s.age / s.life;
      s.vx += Math.sin(s.age * 3 + s.seed) * 30 * dt;
      s.vy -= 6 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const r = s.r + f * 16;
      const a = 0.16 * (1 - f) * Math.min(1, f * 6);
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
      g.addColorStop(0, "rgba(196,186,176," + a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(196,186,176,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "lighter";
    // Sparks: streaks that cool from white to orange, some fork mid-flight.
    ctx.lineCap = "round";
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k];
      s.age += dt;
      if (s.age >= s.life) {
        sparks.splice(k, 1);
        continue;
      }
      const f = s.age / s.life;
      if (s.split && f > 0.45) {
        s.split = false;
        const sp = Math.hypot(s.vx, s.vy) * 0.6;
        const a = Math.atan2(s.vy, s.vx);
        for (let q = 0; q < 3; q++) spark(s.x, s.y, a + (Math.random() - 0.5) * 2.2, sp, (s.life - s.age) * 0.8);
      }
      s.px = s.x;
      s.py = s.y;
      s.vx *= Math.pow(0.18, dt);
      s.vy = s.vy * Math.pow(0.18, dt) + 260 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const heat = 1 - f;
      const g = Math.round(sg + (255 - sg) * heat * heat);
      const b = Math.round(sb * 0.5 + (230 - sb * 0.5) * heat * heat * heat);
      ctx.strokeStyle = "rgba(255," + g + "," + b + "," + (0.95 * heat).toFixed(3) + ")";
      ctx.lineWidth = 0.6 + heat * 1.3;
      ctx.beginPath();
      ctx.moveTo(s.px - (s.x - s.px) * 1.5, s.py - (s.y - s.py) * 1.5);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }

    // The spark itself: a flickering white-hot core in a coloured bloom.
    if (litAmt > 0.02) {
      const fl = reduced ? 1 : 0.8 + 0.2 * Math.sin(t * 53) * Math.sin(t * 31);
      const r = (16 + 6 * fl) * litAmt;
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, r);
      g.addColorStop(0, "rgba(255,250,235," + (0.95 * litAmt).toFixed(3) + ")");
      g.addColorStop(0.18, "rgba(" + sr + "," + sg + "," + sb + "," + (0.75 * litAmt).toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + sr + "," + Math.round(sg * 0.5) + ",0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + (0.9 * litAmt).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(hx, hy, 1.8 * fl, 0, Math.PI * 2);
      ctx.fill();
    }

    if (flash > 0.005) {
      const r = 30 + (1 - flash) * 60;
      const g = ctx.createRadialGradient(flashX, flashY, 0, flashX, flashY, r);
      g.addColorStop(0, "rgba(255,252,240," + flash.toFixed(3) + ")");
      g.addColorStop(0.35, "rgba(" + sr + "," + sg + "," + sb + "," + (flash * 0.6).toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + sr + "," + sg + "," + sb + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(flashX, flashY, r, 0, Math.PI * 2);
      ctx.fill();
      flash *= Math.pow(0.012, dt || 0.016);
    } else flash = 0;
    ctx.globalCompositeOperation = "source-over";

    if (ring >= 0) {
      ring += dt * 2.4;
      const a = Math.max(0, 1 - ring);
      ctx.strokeStyle = "rgba(255,236,200," + (a * 0.5).toFixed(3) + ")";
      ctx.lineWidth = 2 * a + 0.5;
      ctx.beginPath();
      ctx.arc(flashX, flashY, 8 + ring * 68, 0, Math.PI * 2);
      ctx.stroke();
      if (ring >= 1) ring = -1;
    }

    if (reduced) return false;
    const busy = lit || sparks.length || puffs.length || flash > 0 || ring >= 0 || burn > 0 || relightAt > 0;
    return busy || (o.autoplay && !touched) ? true : false;
  };

  const loop = sigLoop(root, frame);

  const enter = (e/*@: PointerEvent*/) => {
    touched = true;
    if (e.pointerType === "touch") return;
    if (!N) build();
    const r = root.getBoundingClientRect();
    light(nearest(e.clientX - r.left + PAD, e.clientY - r.top + PAD));
  };
  const leave = () => {
    if (relightAt < 0) douse();
  };
  const click = () => {
    touched = true;
    boom();
  };
  const focus = () => {
    if (root.matches(":focus-visible")) {
      touched = true;
      light(N - Math.round(h / 2));
    }
  };
  const end = () => {
    root.classList.remove("is-boom");
  };
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", leave);
  root.addEventListener("animationend", end);
  return () => {
    loop.stop();
    layer.destroy();
    root.classList.remove("is-boom");
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
    root.removeEventListener("animationend", end);
  };
}`;

const CSS = String.raw`.sig-fuse { position: relative; isolation: isolate; display: inline-grid; place-items: center; width: 300px; height: 84px; padding: 0 28px; border: 0; border-radius: 18px; cursor: pointer; color: var(--fz-label); font: 650 20px/1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.01em; background: radial-gradient(130% 150% at 50% -10%, var(--fz-body-hi), var(--fz-body) 58%, var(--fz-body-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.09), inset 0 -12px 26px rgba(0,0,0,.5), 0 0 0 1px rgba(0,0,0,.65), 0 30px 46px -22px rgba(0,0,0,.95); -webkit-tap-highlight-color: transparent; }
.sig-fuse::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(115deg, rgba(255,255,255,.018) 0 2px, transparent 2px 7px); pointer-events: none; }
.sig-fuse:focus-visible { outline: 2px solid var(--fz-spark); outline-offset: 6px; }
.sig-fuse__label { position: relative; z-index: 1; white-space: nowrap; text-shadow: 0 1px 0 rgba(0,0,0,.6); transition: text-shadow .4s ease, color .4s ease; }
.sig-fuse:hover .sig-fuse__label, .sig-fuse:focus-visible .sig-fuse__label { text-shadow: 0 1px 0 rgba(0,0,0,.6), 0 0 18px var(--fz-spark-soft); }
.sig-fuse__fx { position: absolute; z-index: 2; left: -84px; top: -84px; width: calc(100% + 168px); height: calc(100% + 168px); pointer-events: none; }
.sig-fuse.is-boom { animation: sig-fuse-jolt .42s cubic-bezier(.3,.7,.3,1); }
.sig-fuse.is-boom .sig-fuse__label { color: #fffaf0; text-shadow: 0 0 22px var(--fz-spark), 0 0 4px #fff; }
@keyframes sig-fuse-jolt { 0% { transform: translate(0,0) scale(1); } 12% { transform: translate(-2px,1px) scale(.97); } 30% { transform: translate(2px,-1px) scale(1.015); } 55% { transform: translate(-1px,0) scale(.995); } 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .sig-fuse.is-boom { animation: none; } }
.sig-fuse-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(40% 18% at 50% 64%, rgba(0,0,0,.55), transparent 70%), radial-gradient(50% 50% at 50% 50%, var(--fz-room-hi), transparent 70%), radial-gradient(90% 80% at 16% 10%, rgba(120,92,70,.5), transparent 60%), linear-gradient(180deg, #3a2e27 0%, #2a211c 55%, #1c1613 100%); }
.sig-fuse-stage::after { content: ""; position: absolute; left: 0; right: 0; top: calc(50% + 70px); bottom: 0; background: linear-gradient(180deg, rgba(0,0,0,.0), rgba(0,0,0,.35)); border-top: 1px solid rgba(255,220,180,.06); pointer-events: none; }`;

export const spec: SigSpec = {
  key: "fuse",
  fn: "mountFuse",
  component: "FuseButton",
  title: "Fuse button",
  kind: "button",
  hint: "Hover to light the fuse where you touch it, click to set it off",
  helpers: ["reduced", "loop", "canvas", "rgb"],
  engine: ENGINE,
  optionsType: "cord: string; spark: string; speed: number; sparks: number; smoke: boolean;",
  css: CSS,
  rootClass: "sig-fuse",
  stageClass: "sig-fuse-stage",
  vars: (v) => {
    const body = color(v, "body", "#1d1512");
    const spark = color(v, "spark", "#ffae45");
    return {
      "--fz-body": body,
      "--fz-body-hi": mix(body, 0.13),
      "--fz-body-lo": mix(body, -0.35),
      "--fz-label": mix(color(v, "cord", "#c9a46c"), 0.72),
      "--fz-spark": spark,
      "--fz-spark-soft": alpha(spark, 0.45),
      "--fz-room": mix(body, -0.2),
      "--fz-room-hi": alpha(spark, 0.1),
    };
  },
  options: (v) => ({
    cord: color(v, "cord", "#c9a46c"),
    spark: color(v, "spark", "#ffae45"),
    speed: num(v, "speed", 125),
    sparks: num(v, "sparks", 1.2),
    smoke: bool(v, "smoke", true),
  }),
  label: (v) => str(v, "label", "Light it up") || "Light it up",
  inner: (_v, label) => `<span class="sig-fuse__label">${label}</span>`,
};

export const entry: LibraryEntry = {
  key: "fuse",
  name: "Fuse button",
  group: "button",
  summary: "A braided fuse runs around the button. Hover lights it where you touched; click detonates a small, tidy burst.",
  description:
    "A braided black-powder fuse is laid around the edge of a charred-paper button. Point at it and the fuse catches at the spot nearest your pointer: a white-hot spark crawls clockwise along the cord, throwing forked sparks that cool from white to orange, curling smoke and a warm light that washes across the button face. Behind it the cord turns to broken ash with a glowing ember tail.\n\nClick and it detonates where the spark is: a flash, a shock ring, a shower of forking sparks, a puff of smoke and a short physical jolt of the button. Then the fuse quietly re-forms and relights if you are still there.\n\nEverything is drawn on one canvas that only runs while something is burning, and sleeps otherwise. It is a native <button>; keyboard focus lights the fuse and Enter or Space detonates it.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy fuse.tsx into your components folder.", "Use <FuseButton label=\"Launch\" onClick={...} /> like any button. Wrap it in <FuseButtonStage> for the dark backdrop."],
  usage: `<FuseButtonStage>
  <FuseButton label="Light it up" onClick={() => launch()} />
</FuseButtonStage>`,
  accessibility:
    "A real <button> with its label as text. Keyboard focus lights the fuse and shows a visible outline; Enter and Space detonate it through the normal click event. The canvas is aria-hidden and pointer-events: none. With prefers-reduced-motion there are no particles or jolt: the fuse shows a steady ember and a click gives a brief flash.",
  browserNotes: "Canvas 2D only. Works in all evergreen browsers. The canvas extends 84px beyond the button for sparks, so give the button some room (no overflow: hidden on its parent).",
  tags: ["button", "fuse", "sparks", "particles", "canvas", "signature"],
  tier: "premium",
  price: { amountMinor: 1000, currency: "USD" },
  tone: "dark",
};
