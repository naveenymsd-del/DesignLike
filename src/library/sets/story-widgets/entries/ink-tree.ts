import type { ControlDef } from "@/types/catalog";
import { num, str } from "@/library/entries/_shared";
import { FONT, grainCss, h, widgetEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "seed", label: "Seed", type: "range", min: 1, max: 999, step: 1, default: 128 },
  {
    name: "palette",
    label: "Ink and blossom",
    type: "select",
    options: [
      { value: "plum", label: "Sumi black, plum red" },
      { value: "indigo", label: "Indigo, white blossom" },
      { value: "sepia", label: "Sepia, gold leaf" },
    ],
    default: "plum",
  },
  { name: "growth", label: "Brush speed", type: "range", min: 0.4, max: 2.5, step: 0.1, default: 1 },
  { name: "depth", label: "Branching", type: "range", min: 5, max: 9, step: 1, default: 7 },
  { name: "density", label: "Blossoms", type: "range", min: 0.1, max: 1, step: 0.05, default: 0.6 },
  { name: "seal", label: "Seal text", type: "text", default: "Ume", maxLength: 4 },
];

interface Pal {
  paper: string;
  ink: string;
  petal: string;
  petal2: string;
  heart: string;
  seal: string;
  label: string;
}
export const PALETTES: Record<string, Pal> = {
  plum: { paper: "#f1e8d6", ink: "#1c1915", petal: "#c62f4b", petal2: "#e9798a", heart: "#f2c75c", seal: "#b3291f", label: "Plum branch after rain" },
  indigo: { paper: "#ebe8df", ink: "#1d2840", petal: "#fbf7ef", petal2: "#e7c6cc", heart: "#e2b04a", seal: "#a3322a", label: "White plum at dusk" },
  sepia: { paper: "#efe0c3", ink: "#45301f", petal: "#d6a443", petal2: "#f0d488", heart: "#8a3b1c", seal: "#9a3a1f", label: "Old plum, gold leaf" },
};
const pal = (v: Parameters<Piece["vars"]>[0]): Pal => PALETTES[str(v, "palette", "plum")] ?? PALETTES.plum;

export const piece: Piece = {
  key: "ink-tree",
  component: "InkTree",
  root: "dl-ink-tree",
  tag: "div",
  hint: "Move across the paper to blow the petals; press Grow it again to repaint",
  css: `
.dl-ink-tree { position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 520px); overflow: hidden; background: var(--it-paper); color: var(--it-ink); font-family: ${FONT.sans}; touch-action: pan-y; }
${grainCss("dl-ink-tree", 0.1, 0.22)}
.dl-ink-tree *, .dl-ink-tree *::before, .dl-ink-tree *::after { box-sizing: border-box; }
.dl-ink-tree .it-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.dl-ink-tree .it-caption { position: absolute; z-index: 2; top: clamp(20px, 6%, 44px); right: clamp(22px, 6%, 56px); margin: 0; writing-mode: vertical-rl; font: italic 500 clamp(15px, 1.9vw, 19px)/1.35 ${FONT.serif}; letter-spacing: .06em; color: var(--it-ink); opacity: .82; }
.dl-ink-tree .it-caption small { display: block; margin-right: 8px; font: 500 12px ${FONT.sans}; font-style: normal; letter-spacing: .08em; opacity: .75; }
.dl-ink-tree .it-seal { position: absolute; z-index: 2; right: clamp(22px, 6%, 56px); bottom: clamp(26px, 9%, 60px); display: grid; place-items: center; min-width: 52px; height: 52px; padding: 0 8px; border-radius: 7px; background: radial-gradient(60% 60% at 30% 30%, rgba(255,255,255,.16), transparent 70%), radial-gradient(40% 40% at 75% 70%, rgba(0,0,0,.18), transparent 70%), var(--it-seal); color: #fff4ea; font: 700 17px/1 ${FONT.serif}; letter-spacing: .04em; box-shadow: inset 0 0 0 3px var(--it-seal), inset 0 0 0 4.5px rgba(255,244,234,.85); mix-blend-mode: multiply; transform: rotate(-3deg); opacity: .93; }
.dl-ink-tree .it-again { position: absolute; z-index: 3; top: clamp(18px, 5%, 32px); left: clamp(18px, 5%, 32px); display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px 9px 12px; border: 0; border-radius: 999px; background: var(--it-ink); color: var(--it-paper); font: 600 14px ${FONT.sans}; cursor: pointer; box-shadow: 0 10px 22px -12px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.14); transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
.dl-ink-tree .it-again:hover { transform: translateY(-1px); }
.dl-ink-tree .it-again:active { transform: scale(.96); }
.dl-ink-tree .it-again:focus-visible { outline: 2px solid var(--it-ink); outline-offset: 3px; }
.dl-ink-tree .it-again svg { width: 16px; height: 16px; }`,
  vars: (v) => {
    const p = pal(v);
    return { "--it-paper": p.paper, "--it-ink": p.ink, "--it-seal": p.seal };
  },
  markup: (v) => {
    const p = pal(v);
    const seed = Math.round(num(v, "seed", 128));
    return [
      h("canvas", { class: "it-canvas", "aria-hidden": "true" }),
      h(
        "button",
        { class: "it-again", type: "button" },
        h(
          "svg",
          { viewBox: "0 0 24 24", "aria-hidden": "true", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round" },
          h("path", { d: "M12 21c0-5 0-8 0-12M12 13c-3-1-5-3-6-6M12 10c2.5-1 4-3 4.5-5.5" }),
        ),
        "Grow it again",
      ),
      h("p", { class: "it-caption" }, p.label, h("small", null, `Seed ${seed}`)),
      h("div", { class: "it-seal", "aria-hidden": "true" }, str(v, "seal", "Ume") || "Ume"),
    ];
  },
  rootAttrs: (v) => ({ role: "img", "aria-label": `Ink painting of a ${pal(v).label.toLowerCase()}, painted stroke by stroke` }),
  opts: (v) => ({
    seed: Math.round(num(v, "seed", 128)),
    palette: str(v, "palette", "plum"),
    growth: num(v, "growth", 1),
    depth: Math.round(num(v, "depth", 7)),
    density: num(v, "density", 0.6),
  }),
  optsType: "{ seed: number; palette: string; growth: number; depth: number; density: number; demo?: boolean }",
  helpers: ["loop", "fit", "rng"],
  script: `
  «type Seg = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; w0: number; w1: number; t0: number; dur: number; alpha: number; id: number; n: number; done: number };»
  «type Bloom = { x: number; y: number; t: number; size: number; rot: number; bud: boolean; fallAt: number; fell: boolean };»
  «type Petal = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; size: number; ground: number; landed: boolean; phase: number };»
  const PAL«: Record<string, { paper: string; ink: string; petal: string; petal2: string; heart: string }>» = {
    plum: { paper: "#f1e8d6", ink: "#1c1915", petal: "#c62f4b", petal2: "#e9798a", heart: "#f2c75c" },
    indigo: { paper: "#ebe8df", ink: "#1d2840", petal: "#fbf7ef", petal2: "#e7c6cc", heart: "#e2b04a" },
    sepia: { paper: "#efe0c3", ink: "#45301f", petal: "#d6a443", petal2: "#f0d488", heart: "#8a3b1c" },
  };
  const cv = $«<HTMLCanvasElement>»(".it-canvas");
  const again = $«<HTMLButtonElement>»(".it-again");
  const ctx = cv.getContext("2d");
  const paper = document.createElement("canvas");
  const ink = document.createElement("canvas");
  const pctx = paper.getContext("2d");
  const ictx = ink.getContext("2d");
  if (!ctx || !pctx || !ictx) return () => cleanups.forEach((f) => f());
  let W = 1, H = 1, K = 1, S = 1, ground = 1;
  let segs«: Seg[]» = [], blooms«: Bloom[]» = [], petals«: Petal[]» = [];
  let T = 0, endT = 1, key = "", stillDone = false, fade = 1;
  const wind = { x: 0, px: 0, py: 0, vx: 0, vy: 0, active: false, last: 0 };

  const hash = (a«: number», b«: number») => {
    let x = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ (o.seed * 2654435761);
    x = Math.imul(x ^ (x >>> 13), 1274126177);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  };
  const pal = () => PAL[o.palette] || PAL.plum;

  const paintPaper = () => {
    const p = pal();
    const r = rng(o.seed + 4049);
    pctx.setTransform(K, 0, 0, K, 0, 0);
    pctx.globalCompositeOperation = "source-over";
    pctx.globalAlpha = 1;
    pctx.fillStyle = p.paper;
    pctx.fillRect(0, 0, W, H);
    // Key light from the upper left, falling off across the sheet.
    const lg = pctx.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, "rgba(255,255,255,.34)");
    lg.addColorStop(0.55, "rgba(255,255,255,0)");
    lg.addColorStop(1, "rgba(60,40,20,.12)");
    pctx.fillStyle = lg;
    pctx.fillRect(0, 0, W, H);
    // Mottled pulp and long kozo fibres.
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, rr = 40 + r() * 160;
      const g = pctx.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, r() < 0.5 ? "rgba(255,255,255,.16)" : "rgba(120,90,50,.05)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      pctx.fillStyle = g;
      pctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    const fibres = Math.round((W * H) / 700);
    for (let i = 0; i < fibres; i++) {
      const x = r() * W, y = r() * H, len = 6 + r() * 34, a = r() * Math.PI;
      pctx.strokeStyle = r() < 0.55 ? "rgba(255,255,255," + (0.25 + r() * 0.3).toFixed(2) + ")" : "rgba(110,80,45," + (0.05 + r() * 0.07).toFixed(2) + ")";
      pctx.lineWidth = 0.4 + r() * 0.7;
      pctx.beginPath();
      pctx.moveTo(x, y);
      pctx.quadraticCurveTo(x + Math.cos(a + 0.6) * len * 0.5, y + Math.sin(a + 0.6) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
      pctx.stroke();
    }
    // A pale wash of ground.
    pctx.fillStyle = p.ink;
    for (let i = 0; i < 70; i++) {
      const x = W * 0.08 + r() * W * 0.84;
      pctx.globalAlpha = 0.018 + r() * 0.02;
      pctx.beginPath();
      pctx.ellipse(x, ground + 6 + r() * 14, 30 + r() * 90, 3 + r() * 6, 0, 0, Math.PI * 2);
      pctx.fill();
    }
    pctx.globalAlpha = 1;
  };

  const build = () => {
    const r = rng(o.seed * 9973 + 17);
    segs = [];
    blooms = [];
    petals = [];
    S = Math.min(W / 1.25, H) / 520;
    ground = H * 0.86;
    const speed = 150 * S * o.growth;
    const maxD = o.depth;
    const tips«: { x: number; y: number; t: number; d: number }[]» = [];
    const branch = (x«: number», y«: number», ang«: number», len«: number», w«: number», d«: number», t0«: number») => {
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const bend = (r() - 0.5) * len * 0.4;
      const w1 = w * 0.7;
      const dur = (len / speed) * (0.8 + d * 0.06);
      segs.push({ x0: x, y0: y, cx: (x + ex) / 2 + nx * bend, cy: (y + ey) / 2 + ny * bend, x1: ex, y1: ey, w0: w, w1, t0, dur, alpha: 0.5 + r() * 0.4, id: segs.length, n: Math.max(2, Math.ceil(len / 1.05)), done: 0 });
      const t1 = t0 + dur;
      if (d >= maxD || w1 < 0.55 * S) { tips.push({ x: ex, y: ey, t: t1, d }); return; }
      const kids = d === 0 ? 2 : r() < 0.28 ? 3 : 2;
      for (let i = 0; i < kids; i++) {
        const spread = (i - (kids - 1) / 2) * (0.55 + r() * 0.5);
        let a = ang + spread + (r() - 0.5) * 0.45;
        a = Math.max(-Math.PI - 0.3, Math.min(0.3, a));
        branch(ex, ey, a, len * (0.64 + r() * 0.2), w1 * (i === 0 ? 1 : 0.8), d + 1, t1 + r() * 0.12);
      }
      // Short angular spurs, the signature of an old plum.
      if (d >= 2 && r() < 0.45) {
        const a = ang + (r() < 0.5 ? -1 : 1) * (0.9 + r() * 0.4);
        const sl = len * 0.32;
        const sx = x + (ex - x) * 0.55, sy = y + (ey - y) * 0.55;
        segs.push({ x0: sx, y0: sy, cx: sx + Math.cos(a) * sl * 0.5, cy: sy + Math.sin(a) * sl * 0.5, x1: sx + Math.cos(a) * sl, y1: sy + Math.sin(a) * sl, w0: w1 * 0.6, w1: w1 * 0.3, t0: t0 + dur * 0.6, dur: sl / speed, alpha: 0.75, id: segs.length, n: Math.max(2, Math.ceil(sl / 1.05)), done: 0 });
        tips.push({ x: sx + Math.cos(a) * sl, y: sy + Math.sin(a) * sl, t: t0 + dur * 0.6 + sl / speed, d });
      }
    };
    const baseX = W * 0.4;
    branch(baseX, ground, -Math.PI / 2 - 0.14 + (r() - 0.5) * 0.18, H * 0.19, 15 * S, 0, 0);
    let last = 0;
    for (const tp of tips) {
      last = Math.max(last, tp.t);
      const n = r() < o.density ? (r() < o.density * 0.6 ? 2 : 1) : 0;
      for (let i = 0; i < n; i++) {
        const t = tp.t + 0.2 + r() * 0.9;
        blooms.push({ x: tp.x + (r() - 0.5) * 10 * S * i, y: tp.y + (r() - 0.5) * 10 * S * i, t, size: (6 + r() * 4.5) * S, rot: r() * 6.28, bud: r() < 0.22, fallAt: r() < 0.35 ? t + 2 + r() * 7 : Infinity, fell: false });
      }
    }
    endT = last + 1.4;
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.clearRect(0, 0, ink.width, ink.height);
    if (reduce) {
      // A still: fully grown, in bloom, a few petals already resting on the ground.
      T = endT + 6;
      for (const b of blooms) if (b.fallAt !== Infinity) {
        b.fell = true;
        petals.push({ x: b.x + (r() - 0.5) * 60 * S, y: ground + r() * 10, vx: 0, vy: 0, rot: r() * 6, vr: 0, size: b.size * 0.5, ground: ground + r() * 10, landed: true, phase: 0 });
      }
    }
  };

  const paintSeg = (sg«: Seg», upto«: number») => {
    const p = pal();
    ictx.setTransform(K, 0, 0, K, 0, 0);
    ictx.fillStyle = p.ink;
    const dx = sg.x1 - sg.x0, dy = sg.y1 - sg.y0, dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl, ny = dx / dl;
    for (let i = sg.done; i < upto; i++) {
      const t = i / (sg.n - 1), mt = 1 - t;
      const x = mt * mt * sg.x0 + 2 * mt * t * sg.cx + t * t * sg.x1;
      const y = mt * mt * sg.y0 + 2 * mt * t * sg.cy + t * t * sg.y1;
      const j = hash(sg.id, i);
      const rad = (sg.w0 + (sg.w1 - sg.w0) * t) * 0.5 * (0.86 + j * 0.28);
      // Wet bleed: a faint halo spreading into the fibres.
      ictx.globalAlpha = 0.03;
      ictx.beginPath();
      ictx.arc(x + (j - 0.5) * rad, y, rad * 2.1, 0, Math.PI * 2);
      ictx.fill();
      ictx.globalAlpha = sg.alpha * 0.42;
      ictx.beginPath();
      ictx.arc(x, y, rad, 0, Math.PI * 2);
      ictx.fill();
      // Dry brush: the bristles skip, leaving paper showing through.
      if (rad > 1.8 && j < 0.4) {
        ictx.globalCompositeOperation = "destination-out";
        ictx.globalAlpha = 0.45;
        const off = (hash(i, sg.id) - 0.5) * rad * 1.5;
        ictx.beginPath();
        ictx.ellipse(x + nx * off, y + ny * off, rad * 0.5, rad * 0.12, Math.atan2(dy, dx), 0, Math.PI * 2);
        ictx.fill();
        ictx.globalCompositeOperation = "source-over";
      }
    }
    ictx.globalAlpha = 1;
    sg.done = upto;
  };

  const drawBloom = (b«: Bloom», k«: number») => {
    if (k <= 0.01) return;
    const p = pal();
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.scale(k, k);
    const s = b.size;
    if (b.bud) {
      ctx.fillStyle = p.petal;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.42, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.ink;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, s * 0.42, s * 0.3, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const petalsLeft = b.fell ? 4 : 5;
    for (let i = 0; i < petalsLeft; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      const g = ctx.createRadialGradient(0, -s * 0.2, 0, 0, -s * 0.55, s * 0.7);
      g.addColorStop(0, p.petal2);
      g.addColorStop(0.55, p.petal);
      g.addColorStop(1, p.petal);
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.55, s * 0.48, s * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = p.heart;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const l = s * (0.5 + (i % 3) * 0.08);
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.15, Math.sin(a) * s * 0.15);
      ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      ctx.stroke();
      ctx.fillStyle = p.heart;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * l, Math.sin(a) * l, 0.9 + s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawPetal = (pt«: Petal») => {
    const p = pal();
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.scale(1, pt.landed ? 0.45 : 0.35 + Math.abs(Math.cos(pt.rot * 1.7)) * 0.65);
    ctx.fillStyle = p.petal;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, 0, pt.size * 0.5, pt.size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Spring-like opening: overshoots a touch, then settles.
  const open = (x«: number») => (x <= 0 ? 0 : 1 - Math.exp(-5 * x) * Math.cos(8 * x));

  const restart = () => {
    T = 0;
    stillDone = false;
    for (const sg of segs) sg.done = 0;
    for (const b of blooms) b.fell = false;
    petals = [];
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.clearRect(0, 0, ink.width, ink.height);
    if (reduce) build();
  };

  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    paper.width = ink.width = cv.width;
    paper.height = ink.height = cv.height;
    key = "";
  });

  const pointerMove = (e«: PointerEvent») => {
    const rc = root.getBoundingClientRect();
    const x = e.clientX - rc.left, y = e.clientY - rc.top;
    const now = performance.now();
    const dt = Math.max(8, now - (wind.last || now - 16)) / 1000;
    if (wind.active) { wind.vx = (x - wind.px) / dt; wind.vy = (y - wind.py) / dt; }
    wind.px = x; wind.py = y; wind.last = now; wind.active = true;
  };
  on(root, "pointermove", pointerMove);
  on(root, "pointerleave", () => { wind.active = false; });
  on(again, "click", restart);

  loop((t, dt) => {
    const nextKey = [o.seed, o.palette, o.growth, o.depth, o.density, W, H].join("|");
    if (nextKey !== key) {
      key = nextKey;
      paintPaper();
      build();
      if (!reduce) T = 0;
      stillDone = false;
    }
    if (reduce && stillDone) return;
    if (!reduce) T += dt;
    // Thumbnails: grow, bloom, let petals fall, wash away, repeat.
    if (o.demo && !reduce) {
      const hold = endT + 7;
      fade = T > hold ? Math.max(0, 1 - (T - hold) / 1.2) : 1;
      if (T > hold + 1.3) { restart(); fade = 1; }
    } else fade = 1;
    for (const sg of segs) {
      if (T <= sg.t0) continue;
      const upto = Math.min(sg.n, Math.ceil(((T - sg.t0) / sg.dur) * sg.n));
      if (upto > sg.done) paintSeg(sg, upto);
    }
    // Breeze from the pointer (or a slow sea wind in thumbnails).
    const breeze = o.demo ? Math.sin(t * 0.4) * 22 * S : wind.active ? wind.vx * 0.08 : 0;
    wind.vx *= 0.9;
    wind.x += (breeze - wind.x) * Math.min(1, dt * 3);
    for (const b of blooms) {
      if (!b.fell && T > b.fallAt) {
        b.fell = true;
        petals.push({ x: b.x, y: b.y, vx: (hash(b.t * 100, 3) - 0.5) * 20 * S, vy: 0, rot: b.rot, vr: (hash(b.t * 100, 5) - 0.5) * 4, size: b.size * 0.55, ground: ground + hash(b.t * 100, 9) * 14 * S, landed: false, phase: b.rot });
      }
    }
    for (const pt of petals) {
      if (pt.landed || dt === 0) continue;
      pt.vy += 26 * S * dt;
      pt.vy = Math.min(pt.vy, 46 * S);
      pt.vx += (Math.sin(t * 1.8 + pt.phase) * 34 * S + wind.x - pt.vx) * dt * 1.6;
      if (wind.active && !o.demo) {
        const d = Math.hypot(pt.x - wind.px, pt.y - wind.py);
        if (d < 110) { pt.vx += wind.vx * 0.02 * (1 - d / 110); pt.vy += wind.vy * 0.012 * (1 - d / 110); }
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vr * dt * (1 + Math.abs(pt.vx) * 0.01);
      if (pt.y >= pt.ground) { pt.y = pt.ground; pt.landed = true; }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(paper, 0, 0);
    ctx.globalAlpha = fade;
    ctx.drawImage(ink, 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    for (const b of blooms) drawBloom(b, open(T - b.t) * fade);
    ctx.globalAlpha = 1;
    for (const pt of petals) { ctx.globalAlpha = fade; drawPetal(pt); }
    ctx.globalAlpha = 1;
    if (reduce) stillDone = true;
  });
  return () => cleanups.forEach((f) => f());`,
  card: { width: 820, height: 512 },
};

export const entry = widgetEntry(piece, {
  name: "Ink plum tree",
  group: "background",
  summary: "A sumi-ink plum tree paints itself stroke by stroke on rice paper, then blossoms open and petals drift down in the breeze.",
  description:
    "A sheet of warm kozo paper, mottled pulp and long fibres, receives a plum tree painted the slow way. Branches are grown from a seeded random recursion and laid down as hundreds of brush dabs: wide and wet at the trunk with a faint bleed into the fibres, dry and broken where the bristles skip, tapering to hairline twigs with short angular spurs. When the brush reaches a tip, blossoms spring open with a little overshoot, and some of them let a petal go to flutter down and rest on the ground wash.\n\nThe same seed always paints the same tree, so you can pick a composition you love and keep it. Three ink sets are included (sumi and plum red, indigo with white blossom, sepia with gold leaf), with controls for brush speed, branching depth and blossom density, plus a vermilion seal carrying your own short text. Moving across the paper is a breeze on the falling petals; the Grow it again button repaints from the first stroke.",
  controls,
  accessibility:
    "The painting is one role=img with a descriptive label; the canvas is aria-hidden. The only control is a real 'Grow it again' button with visible focus. With prefers-reduced-motion the tree is shown fully grown and in bloom, with a few petals already on the ground, and nothing moves. The animation pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D, evergreen browsers. The paper texture and ink are rendered once per size into offscreen canvases, so each frame is two image copies plus the blossoms.",
  tags: ["generative", "ink", "sumi-e", "tree", "canvas", "blossom", "seeded", "background"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "light",
});
