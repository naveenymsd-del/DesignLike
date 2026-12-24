import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, n, num, str } from "./_shared";
import { RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const MODES = ["pointer", "sweep", "bloom"];

const controls: ControlDef[] = [
  { name: "dotSize", label: "Screen pitch", type: "range", min: 5, max: 20, step: 1, default: 8, unit: "px" },
  { name: "angle", label: "Screen angle", type: "range", min: 0, max: 90, step: 1, default: 15, unit: "°" },
  { name: "ink", label: "Shadow ink", type: "color", default: "#0b6b72" },
  { name: "ink2", label: "Key ink", type: "color", default: "#ff4f8b" },
  { name: "paper", label: "Paper stock", type: "color", default: "#f3ecdf" },
  {
    name: "reveal",
    label: "Reveal",
    type: "select",
    options: [
      { value: "pointer", label: "Printer's loupe" },
      { value: "sweep", label: "Diagonal wipe" },
      { value: "bloom", label: "Radial bloom" },
    ],
    default: "pointer",
  },
  { name: "speed", label: "Speed", type: "range", min: 0.2, max: 2, step: 0.05, default: 0.7 },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32  0 0 0 0 .27  0 0 0 0 .22  0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Set, sheet, marks and colour bars. Vars on .hr-root: --ink, --ink2, --paper. */
export const HR_CSS = `.hr-root { position: relative; overflow: hidden; isolation: isolate; container-type: inline-size; font-family: var(--hr-font, inherit);
  background: radial-gradient(85% 75% at 16% 6%, rgba(255,255,255,.6), transparent 62%), radial-gradient(120% 95% at 96% 112%, rgba(24,34,44,.34), transparent 58%), linear-gradient(160deg, #c9cfd2, #a9b2b8); }
.hr-root::after { content: ""; position: absolute; inset: 0; z-index: 4; pointer-events: none; background-image: ${GRAIN}; opacity: .28; mix-blend-mode: multiply; }
.hr-sheet { position: absolute; inset: 8% 9% 9.5%; rotate: -.7deg; padding: 3.4% 3.4% 0; box-sizing: border-box; display: flex; flex-direction: column;
  background: radial-gradient(120% 90% at 12% 0%, rgba(255,255,255,.7), transparent 55%), linear-gradient(165deg, transparent 55%, rgba(60,45,30,.07)), var(--paper);
  box-shadow: 0 1px 1px rgba(25,30,35,.28), 0 3px 6px rgba(25,30,35,.12), 0 24px 40px -20px rgba(20,28,36,.55), 0 60px 90px -50px rgba(20,28,36,.5); }
.hr-sheet::after { content: ""; position: absolute; inset: 0; pointer-events: none; background-image: ${GRAIN}; opacity: .55; mix-blend-mode: multiply; }
.hr-print { position: relative; flex: 1; min-height: 0; }
.hr-print canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; mix-blend-mode: multiply; cursor: crosshair; touch-action: pan-y; }
.hr-mark { position: absolute; width: clamp(9px, 2.1cqw, 20px); height: clamp(9px, 2.1cqw, 20px); color: var(--ink); opacity: .8; pointer-events: none; }
.hr-mark svg { display: block; width: 100%; height: 100%; overflow: visible; }
.hr-mark.tl { left: .7%; top: 1.1%; } .hr-mark.tr { right: .7%; top: 1.1%; } .hr-mark.bl { left: .7%; bottom: 1.1%; } .hr-mark.br { right: .7%; bottom: 1.1%; }
.hr-foot { flex: none; height: 5.6cqw; display: flex; align-items: center; gap: .5em; font-size: clamp(8px, 1.3cqw, 13px); font-weight: 600; letter-spacing: .01em; color: color-mix(in srgb, var(--ink), #222 35%); }
.hr-chip { width: 2.4em; height: 1.05em; mix-blend-mode: multiply; }
.hr-chip.a { background: var(--ink2); } .hr-chip.b { background: var(--ink); } .hr-chip.c { background: var(--ink2); position: relative; }
.hr-chip.c::after { content: ""; position: absolute; inset: 0; background: var(--ink); mix-blend-mode: multiply; }
.hr-caption { margin-left: auto; white-space: nowrap; opacity: .85; }
@container (max-width: 440px) { .hr-caption { display: none; } .hr-chip { width: 1.8em; } }`;

const MARK_SVG = `<svg viewBox="-10 -10 20 20" fill="none" stroke="currentColor" stroke-width="1.1"><circle r="5.2"/><path d="M-10 0H10M0 -10V10"/></svg>`;

export const OPTIONS_TYPE = `interface HalftoneOptions {
  /** Distance between dot centres at a 760px wide print, in px. */
  pitch: number;
  /** Shadow-ink screen angle in degrees; the key ink prints 45° off it. */
  angle: number;
  ink: string;
  ink2: string;
  paper: string;
  reveal: string;
  speed: number;
  /** Device-pixel-ratio cap for the canvas backing store. */
  maxDpr: number;
}`;

/** Canvas engine shared by the preview, the React file and the HTML file. */
export const ENGINE = `${RGB_HELPER}

function mountHalftoneReveal(canvas/*: HTMLCanvasElement*/, o/*: HalftoneOptions*/)/*: () => void*/ {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const zone = canvas.parentElement || canvas;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const A = hexRgb(o.ink);
  const B = hexRgb(o.ink2);
  const Q = hexRgb(o.paper);
  // Key light: from the upper left, slightly in front of the set.
  const LX = -0.55;
  const LY = -0.6;
  const LZ = 0.58;
  const tone = document.createElement("canvas");
  const lens = document.createElement("canvas");
  const pointer = { x: 0, y: 0, active: false, down: false };
  // Loupe x, vx, y, vy, radius, vr.
  const st = [0, 0, 0, 0, 0, 0];
  let w = 1;
  let h = 1;
  let dpr = 1;
  let pitch = 8;
  let R0 = 60;
  let lensPad = 80;
  let layerA = new Float32Array(0);
  let layerB = new Float32Array(0);
  let inkT = 0;
  let inkP = 0;
  let idle = 99;
  let seeded = false;
  let front = 0;

  const clamp01 = (v/*: number*/) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function smooth(a/*: number*/, b/*: number*/, v/*: number*/) {
    const k = clamp01((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  }
  function ell(X/*: number*/, Y/*: number*/, cx/*: number*/, cy/*: number*/, rx/*: number*/, ry/*: number*/, soft/*: number*/) {
    const d = Math.hypot((X - cx) / rx, (Y - cy) / ry);
    return 1 - smooth(1 - soft, 1 + soft, d);
  }
  function arch(X/*: number*/, Y/*: number*/, x0/*: number*/, x1/*: number*/, top/*: number*/, bottom/*: number*/) {
    const r = (x1 - x0) / 2;
    if (X < x0 || X > x1 || Y > bottom) return false;
    return Y >= top || Math.hypot(X - x0 - r, Y - top) <= r;
  }

  // The subject: a plaster still life (arch, plinth, two spheres) under one key light.
  // Writes the two ink densities for a point into inkT (shadow ink) and inkP (key ink).
  function shade(x/*: number*/, y/*: number*/) {
    const X = (x - w * 0.5) / h;
    const Y = (y - h * 0.6) / h;
    const floorY = 0.17;
    let lum = 0;
    let warm = 0;
    if (Y < floorY) {
      let sh = 1;
      if (arch(X - 0.085, Y - 0.05, 0.06, 0.5, -0.36, floorY)) sh = 0.5;
      lum = 0.3 + (0.3 + 0.42 * Math.exp(-((X + 0.62) * (X + 0.62) * 1.1 + (Y + 0.52) * (Y + 0.52) * 1.5))) * sh;
      warm = 0.55 * sh;
    } else {
      const fy = Y - floorY;
      let sh = 1;
      sh *= 1 - 0.6 * ell(X, Y, -0.08, floorY + 0.045, 0.34, 0.045, 0.45);
      sh *= 1 - 0.55 * ell(X, Y, 0.72, 0.385, 0.15, 0.03, 0.5);
      sh *= 1 - 0.7 * ell(X, Y, 0.6, 0.39, 0.075, 0.014, 0.45);
      sh *= 1 - 0.4 * ell(X, Y, 0.28, floorY + 0.012, 0.3, 0.018, 0.6);
      lum = 0.26 + (0.62 - fy * 1.1 + 0.1 * Math.exp(-(X + 0.4) * (X + 0.4) * 2)) * sh;
      warm = 0.2 * sh;
    }
    // Arch: thickness on the shadow side, lit front face, recessed niche.
    if (!arch(X, Y, 0.06, 0.5, -0.36, floorY) && arch(X - 0.04, Y + 0.012, 0.06, 0.5, -0.36, floorY + 0.012)) {
      lum = 0.2;
      warm = 0.15;
    }
    if (arch(X, Y, 0.06, 0.5, -0.36, floorY)) {
      lum = 0.7 + 0.08 * Math.exp(-(X - 0.1) * (X - 0.1) * 20) - (Y + 0.6) * 0.06;
      warm = 0.7;
      if (arch(X, Y, 0.145, 0.415, -0.27, floorY)) {
        lum = 0.14 + 0.46 * smooth(0.15, 0.3, X) - 0.1 * smooth(-0.1, -0.3, Y);
        warm = 0.35;
      }
    }
    // Plinth: a cylinder lit across its curve, with a bright top.
    const pc = -0.38;
    const prx = 0.19;
    const pTop = -0.04;
    const pry = 0.05;
    const pBot = 0.25;
    const r1 = 0.165;
    const c1x = pc + 0.01;
    const c1y = pTop - r1 * 0.93;
    if (Math.abs(X - pc) < prx) {
      const s = (X - pc) / prx;
      const nz = Math.sqrt(1 - s * s);
      if (Y > pTop && Y < pBot + nz * pry) {
        const k = Math.max(0, s * LX + nz * LZ);
        lum = 0.12 + 0.8 * k + 0.08 * smooth(pBot - 0.08, pBot, Y);
        warm = 0.75 * k;
      }
      if (s * s + ((Y - pTop) / pry) * ((Y - pTop) / pry) < 1) {
        lum = 0.9 * (1 - 0.5 * ell(X, Y, c1x + 0.07, pTop + 0.006, 0.15, 0.03, 0.5));
        warm = 0.3;
      }
    }
    // Spheres: Lambert key, a tight highlight and warm bounce light from below.
    const balls = [c1x, c1y, r1, 0.6, 0.39 - 0.082, 0.082];
    for (let i = 0; i < balls.length; i += 3) {
      const dx = (X - balls[i]) / balls[i + 2];
      const dy = (Y - balls[i + 1]) / balls[i + 2];
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const nz = Math.sqrt(1 - d2);
      const k = Math.max(0, dx * LX + dy * LY + nz * LZ);
      const spec = Math.pow(k, 36);
      lum = 0.08 + 0.78 * k + 0.6 * spec + Math.max(0, dy) * 0.14 * (1 - k);
      warm = 0.9 * k * (1 - spec);
    }
    const d = 1 - clamp01(lum);
    inkT = smooth(0.32, 0.95, d);
    inkP = clamp01(smooth(0.04, 0.55, d) * (0.3 + 0.75 * warm));
  }

  function screen(deg/*: number*/, which/*: number*/) {
    const a = (deg * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const n = Math.ceil(Math.hypot(w, h) / 2 / pitch) + 1;
    const maxR = Math.hypot(w / 2, h / 2);
    const out/*: number[]*/ = [];
    for (let i = -n; i <= n; i++) {
      for (let j = -n; j <= n; j++) {
        const x = w / 2 + (i * ux - j * uy) * pitch;
        const y = h / 2 + (i * uy + j * ux) * pitch;
        if (x < -pitch || x > w + pitch || y < -pitch || y > h + pitch) continue;
        shade(x, y);
        const dens = which ? inkP : inkT;
        if (dens < 0.004) continue;
        const s = o.reveal === "bloom" ? Math.hypot(x - w / 2, y - h / 2) / maxR : (x * 0.75 + y * 0.45) / (w * 0.75 + h * 0.45);
        out.push(x, y, Math.sqrt(dens), s);
      }
    }
    return Float32Array.from(out);
  }

  function setup() {
    pitch = o.pitch * Math.min(1, Math.max(0.55, w / 760));
    layerA = screen(o.angle, 0);
    layerB = screen(o.angle + 45, 1);
    // Continuous-tone proof of the same image, shown where the screen dissolves.
    const k = 0.45;
    tone.width = Math.max(1, Math.round(w * k));
    tone.height = Math.max(1, Math.round(h * k));
    const tc = tone.getContext("2d");
    if (tc) {
      const img = tc.createImageData(tone.width, tone.height);
      const px = img.data;
      for (let j = 0; j < tone.height; j++) {
        for (let i = 0; i < tone.width; i++) {
          shade((i + 0.5) / k, (j + 0.5) / k);
          const p = (j * tone.width + i) * 4;
          for (let c = 0; c < 3; c++) px[p + c] = Q[c] * (1 - inkT * (1 - A[c] / 255)) * (1 - inkP * (1 - B[c] / 255));
          px[p + 3] = 255;
        }
      }
      tc.putImageData(img, 0, 0);
    }
    R0 = Math.min(w, h) * 0.24;
    lensPad = R0 * 1.35;
    if (o.reveal === "pointer") {
      lens.width = Math.max(1, Math.ceil(lensPad * 2 * dpr));
      lens.height = lens.width;
    } else {
      lens.width = Math.max(1, Math.round(w * dpr));
      lens.height = Math.max(1, Math.round(h * dpr));
    }
    if (!seeded) {
      seeded = true;
      st[0] = w * 0.5 - 0.37 * h;
      st[2] = h * 0.6 - 0.2 * h;
      st[4] = R0;
    }
  }

  function spring(i/*: number*/, target/*: number*/, dt/*: number*/, k/*: number*/, c/*: number*/) {
    st[i + 1] += (k * (target - st[i]) - c * st[i + 1]) * dt;
    st[i] += st[i + 1] * dt;
  }

  function step(t/*: number*/, dt/*: number*/) {
    idle += dt;
    if (o.reveal !== "pointer") {
      const c = (t * o.speed * 0.32) % 3;
      const ease = (v/*: number*/) => v * v * v * (v * (v * 6 - 15) + 10);
      front = c < 1 ? ease(c) : c < 1.5 ? 1 : c < 2.5 ? 1 - ease(c - 1.5) : 0;
      return;
    }
    let tx = st[0];
    let ty = st[2];
    if (pointer.active) {
      tx = pointer.x;
      ty = pointer.y;
      idle = 0;
    } else if (idle > 1.6) {
      tx = w * (0.5 + 0.31 * Math.sin(t * 0.33 * o.speed + 0.4));
      ty = h * (0.52 + 0.25 * Math.sin(t * 0.51 * o.speed + 1.3));
    }
    spring(0, tx, dt, 48, 9);
    spring(2, ty, dt, 48, 9);
    spring(4, R0 * (pointer.down ? 1.3 : 1), dt, 150, 11);
  }

  function factor(x/*: number*/, y/*: number*/, s/*: number*/, soft/*: number*/) {
    if (o.reveal === "pointer") {
      const R = Math.max(1, st[4]);
      return smooth(R * 0.5, R * 0.95, Math.hypot(x - st[0], y - st[2]));
    }
    return smooth(front * (1 + soft) - soft, front * (1 + soft), s);
  }

  function layer(arr/*: Float32Array*/, rgb/*: number[]*/, op/*: GlobalCompositeOperation*/, ox/*: number*/, oy/*: number*/) {
    const base = pitch * 0.7;
    const soft = 0.2;
    ctx.globalCompositeOperation = op;
    ctx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
    ctx.beginPath();
    for (let k = 0; k < arr.length; k += 4) {
      const x = arr[k] + ox;
      const y = arr[k + 1] + oy;
      const r = base * arr[k + 2] * factor(arr[k], arr[k + 1], arr[k + 3], soft);
      if (r < 0.3) continue;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function draw() {
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    const mis = pitch / 9;
    layer(layerB, B, "source-over", 0.7 * mis, -0.5 * mis);
    layer(layerA, A, "multiply", 0, 0);
    const lc = lens.getContext("2d");
    if (!lc) return;
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = "source-over";
    lc.clearRect(0, 0, lens.width, lens.height);
    if (o.reveal === "pointer") {
      const R = Math.max(0, st[4]);
      const cx = st[0];
      const cy = st[2];
      lc.setTransform(dpr, 0, 0, dpr, -(cx - lensPad) * dpr, -(cy - lensPad) * dpr);
      lc.drawImage(tone, 0, 0, w, h);
      lc.globalCompositeOperation = "destination-in";
      const g = lc.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R * 0.95));
      g.addColorStop(0, "#000");
      g.addColorStop(0.55, "#000");
      g.addColorStop(1, "rgba(0,0,0,0)");
      lc.fillStyle = g;
      lc.fillRect(cx - lensPad, cy - lensPad, lensPad * 2, lensPad * 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(lens, cx - lensPad, cy - lensPad, lensPad * 2, lensPad * 2);
      // The loupe's rim and register ticks, printed in the shadow ink.
      ctx.strokeStyle = "rgba(" + A[0] + "," + A[1] + "," + A[2] + ",0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(0, R * 0.98), 0, Math.PI * 2);
      for (let q = 0; q < 4; q++) {
        const a = (q * Math.PI) / 2;
        ctx.moveTo(cx + Math.cos(a) * R * 1.04, cy + Math.sin(a) * R * 1.04);
        ctx.lineTo(cx + Math.cos(a) * R * 1.16, cy + Math.sin(a) * R * 1.16);
      }
      ctx.stroke();
      return;
    }
    if (front <= 0) return;
    lc.setTransform(dpr, 0, 0, dpr, 0, 0);
    lc.drawImage(tone, 0, 0, w, h);
    lc.globalCompositeOperation = "destination-in";
    const soft = 0.2;
    const lo = front * (1 + soft) - soft;
    const hi = front * (1 + soft);
    const alphaAt = (s/*: number*/) => 1 - smooth(lo, hi, s);
    let g;
    if (o.reveal === "bloom") {
      g = lc.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(1, Math.hypot(w / 2, h / 2)));
    } else {
      const k = (w * 0.75 + h * 0.45) / (0.75 * 0.75 + 0.45 * 0.45);
      g = lc.createLinearGradient(0, 0, k * 0.75, k * 0.45);
    }
    g.addColorStop(0, "rgba(0,0,0," + alphaAt(0) + ")");
    for (let q = 1; q < 12; q++) {
      const s = lo + ((hi - lo) * q) / 12;
      if (s > 0 && s < 1) g.addColorStop(s, "rgba(0,0,0," + alphaAt(s) + ")");
    }
    g.addColorStop(1, "rgba(0,0,0," + alphaAt(1) + ")");
    lc.fillStyle = g;
    lc.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(lens, 0, 0, w, h);
  }

  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  function tick(now/*: number*/) {
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    step(time, dt);
    draw();
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    setup();
    if (reduced) front = 0.62;
    draw();
  }
  function move(e/*: PointerEvent*/) {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  }
  function down(e/*: PointerEvent*/) {
    move(e);
    pointer.down = true;
  }
  function up() {
    pointer.down = false;
  }
  function leave() {
    pointer.active = false;
    pointer.down = false;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  zone.addEventListener("pointermove", move);
  zone.addEventListener("pointerdown", down);
  zone.addEventListener("pointerup", up);
  zone.addEventListener("pointerleave", leave);
  zone.addEventListener("pointercancel", leave);
  resize();
  play();
  return () => {
    pause();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    zone.removeEventListener("pointermove", move);
    zone.removeEventListener("pointerdown", down);
    zone.removeEventListener("pointerup", up);
    zone.removeEventListener("pointerleave", leave);
    zone.removeEventListener("pointercancel", leave);
  };
}`;

export const HR_CAPTION = "Still life No. 7, two-colour riso";

export const entry: LibraryEntry = {
  key: "halftone-reveal",
  name: "Halftone reveal",
  group: "effect",
  summary: "A two-colour riso print of a plaster still life; a printer's loupe dissolves the dot screen into continuous tone.",
  description:
    "Halftone reveal is a print you can inspect. An original still life, a plaster arch, a plinth and two spheres under one warm key light, is separated into two inks and printed as two rotated dot screens, the way a risograph prints it: a shadow ink for the darks and a fluorescent key ink for the lit planes, overprinting into rich plum where they meet, with a hair of misregistration between the passes.\n\nMove across the print and a sprung loupe follows, dissolving the dots into the continuous-tone proof underneath; press to magnify the loupe. Without a pointer it drifts across the set by itself, and a diagonal wipe or radial bloom mode turns the same reveal into a loop. The sheet sits on a cool studio table with registration marks, colour bars and paper fibre, so it reads as an object, not a filter.\n\nThe image is computed once per resize and every dot of both screens is batched into one path per ink, so it stays smooth at small pitches.",
  controls,
  generate(values) {
    const pitch = num(values, "dotSize", 8);
    const angle = num(values, "angle", 15);
    const ink = color(values, "ink", "#0b6b72");
    const ink2 = color(values, "ink2", "#ff4f8b");
    const paper = color(values, "paper", "#f3ecdf");
    const rv = str(values, "reveal", "pointer");
    const reveal = MODES.includes(rv) ? rv : "pointer";
    const speed = num(values, "speed", 0.7);

    const marksJsx = ["tl", "tr", "bl", "br"]
      .map(
        (c) =>
          `        <span className="hr-mark ${c}" aria-hidden="true">
          <svg viewBox="-10 -10 20 20" fill="none" stroke="currentColor" strokeWidth={1.1}><circle r="5.2" /><path d="M-10 0H10M0 -10V10" /></svg>
        </span>`,
      )
      .join("\n");
    const marksHtml = ["tl", "tr", "bl", "br"].map((c) => `    <span class="hr-mark ${c}" aria-hidden="true">${MARK_SVG}</span>`).join("\n");

    const react = `"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const CSS = ${JSON.stringify(HR_CSS)};

${OPTIONS_TYPE}

${toTs(ENGINE)}

export interface HalftoneRevealProps {
  /** Distance between dot centres at a 760px wide print, in px. */
  dotSize?: number;
  /** Shadow-ink screen angle in degrees. */
  angle?: number;
  /** Shadow ink. */
  ink?: string;
  /** Key ink. */
  ink2?: string;
  paper?: string;
  reveal?: "pointer" | "sweep" | "bloom";
  speed?: number;
  /** Small print caption on the sheet's foot. */
  caption?: string;
  className?: string;
}

export function HalftoneReveal({
  dotSize = ${n(pitch)},
  angle = ${n(angle)},
  ink = "${ink}",
  ink2 = "${ink2}",
  paper = "${paper}",
  reveal = "${reveal}",
  speed = ${n(speed)},
  caption = ${JSON.stringify(HR_CAPTION)},
  className,
}: HalftoneRevealProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountHalftoneReveal(canvas, { pitch: dotSize, angle, ink, ink2, paper, reveal, speed, maxDpr: 2 });
  }, [dotSize, angle, ink, ink2, paper, reveal, speed]);

  return (
    <div className={"hr-root " + (className ?? "")} style={{ "--ink": ink, "--ink2": ink2, "--paper": paper } as CSSProperties}>
      <style>{CSS}</style>
      <div className="hr-sheet">
${marksJsx}
        <div className="hr-print">
          <canvas ref={ref} aria-hidden="true" />
        </div>
        <div className="hr-foot" aria-hidden="true">
          <span className="hr-chip a" />
          <span className="hr-chip b" />
          <span className="hr-chip c" />
          <span className="hr-caption">{caption}</span>
        </div>
      </div>
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Halftone reveal</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  body > .hr-root { height: 100%; }
${HR_CSS}
</style>
</head>
<body>
<div class="hr-root" role="img" aria-label="Two-colour halftone print of a plaster still life" style="--ink: ${ink}; --ink2: ${ink2}; --paper: ${paper}">
  <div class="hr-sheet">
${marksHtml}
    <div class="hr-print"><canvas aria-hidden="true"></canvas></div>
    <div class="hr-foot" aria-hidden="true"><span class="hr-chip a"></span><span class="hr-chip b"></span><span class="hr-chip c"></span><span class="hr-caption">${HR_CAPTION}</span></div>
  </div>
</div>
<script>
(() => {
${toJs(ENGINE)}
mountHalftoneReveal(document.querySelector(".hr-print canvas"), {
  pitch: ${n(pitch)}, angle: ${n(angle)}, ink: "${ink}", ink2: "${ink2}", paper: "${paper}", reveal: "${reveal}", speed: ${n(speed)}, maxDpr: 2,
});
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy halftone-reveal.tsx into your components folder.", "Render <HalftoneReveal /> inside a container with a height."],
  usage: `<HalftoneReveal className="h-[520px] w-full" ink="#0b6b72" ink2="#ff4f8b" />`,
  accessibility:
    "The canvas, marks and colour bars are aria-hidden; give the wrapper a role and label if the artwork carries meaning (the HTML version shows how). With prefers-reduced-motion the print renders as a still with the loupe resting over the plaster sphere, or the wipe held part-way, and never animates. The loop pauses off screen and in hidden tabs. The loupe follows touch as well as a mouse; without a pointer it drifts on its own.",
  browserNotes:
    "Canvas 2D with multiply compositing, CSS mix-blend-mode, color-mix() and container query units. Current Chrome, Edge, Firefox and Safari 16.4+. Both dot screens are batched into one path per ink; the device pixel ratio is capped at 2.",
  tags: ["halftone", "risograph", "print", "canvas", "reveal", "loupe"],
  tier: "premium",
  price: { amountMinor: 600, currency: "USD" },
  tone: "light",
  featured: true,
};
