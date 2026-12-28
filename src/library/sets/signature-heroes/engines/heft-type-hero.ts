/**
 * Heft type: a type-foundry hero where the display word is made of physical
 * letters. They drop onto the composing table, knock into each other and
 * settle; grab any letter and it dangles from your pointer, throw it and it
 * tumbles. A small verlet rigid-body solver (four points per letter, SAT
 * contacts with friction) keeps it light: no physics library.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion, seeded, sizeCanvas } from "./_kit";

export interface Opts {
  word: string;
  brand: string;
  headline: string;
  cta: string;
  palette: string;
  gravity: number;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  bg: string;
  floor: string;
  ink: string;
  muted: string;
  btnText: string;
  shadow: string;
  letters: string[];
}

const PALETTES: Record<string, Palette> = {
  foundry: { bg: "#ece5d6", floor: "#ddd2bd", ink: "#1c1a17", muted: "#5b544a", btnText: "#f6f1e6", shadow: "rgba(40,28,12,.34)", letters: ["#1c1a17", "#e4572e", "#2c5e4f", "#f0b23b", "#3a5ba0"] },
  blueprint: { bg: "#1f3a5f", floor: "#18304f", ink: "#f4efe4", muted: "#c3ccd9", btnText: "#1f3a5f", shadow: "rgba(4,12,26,.5)", letters: ["#f4efe4", "#f3c24b", "#ff8a65", "#9cd3c9", "#f4efe4"] },
  night: { bg: "#17161b", floor: "#222027", ink: "#f2ede3", muted: "#aaa4b0", btnText: "#17161b", shadow: "rgba(0,0,0,.6)", letters: ["#f2ede3", "#ff6b3d", "#f4c152", "#7fc8a9", "#e9a6c8"] },
};

const DISPLAY = `"Unbounded", "Arial Black", "Segoe UI Black", system-ui, sans-serif`;
const SANS = `"Instrument Sans", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-heft";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:var(--bg);color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .hf-floor{position:absolute;left:0;right:0;bottom:0;height:var(--floorH,14cqh);background:var(--floor);border-top:1.5px solid color-mix(in srgb,var(--ink) 22%,transparent)}
${R} .hf-floor::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 47px,color-mix(in srgb,var(--ink) 6%,transparent) 47px 48px)}
${R} canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2;cursor:grab;touch-action:pan-y}
${R}.is-grab canvas{cursor:grabbing}
${R} .hf-nav{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;gap:32px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px);pointer-events:none}
${R} .hf-nav>*{pointer-events:auto}
${R} .hf-brand{display:inline-flex;align-items:center;gap:10px;font:800 17px/1 ${DISPLAY};letter-spacing:-.02em}
${R} .hf-brand i{width:20px;height:20px;border-radius:4px;background:var(--l1);box-shadow:5px 5px 0 var(--ink);transform:rotate(-8deg)}
${R} .hf-links{display:flex;gap:28px;margin-left:auto;font:500 15px/1 ${SANS};color:var(--muted)}
${R} .hf-links a{padding:8px 0;background:linear-gradient(currentColor,currentColor) 0 100%/0 1.5px no-repeat;transition:background-size .35s cubic-bezier(.2,.8,.2,1),color .2s}
${R} .hf-links a:hover{color:var(--ink);background-size:100% 1.5px}
${R} .hf-copy{position:absolute;z-index:4;left:clamp(20px,4cqi,56px);top:clamp(92px,15cqh,150px);max-width:min(560px,46cqi);pointer-events:none}
${R} .hf-copy>*{pointer-events:auto}
${R} h1{margin:0;font:800 clamp(34px,4.4cqi,66px)/1.02 ${DISPLAY};letter-spacing:-.045em;text-wrap:balance}
${R} .hf-sub{margin:18px 0 0;max-width:40ch;font:400 clamp(15px,1.2cqi,18px)/1.55 ${SANS};color:var(--muted);text-wrap:pretty}
${R} .hf-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:28px}
${R} .hf-btn{position:relative;display:inline-flex;align-items:center;gap:10px;padding:15px 22px;border:0;border-radius:999px;background:var(--ink);color:var(--btnText);font:600 15px/1 ${SANS};cursor:pointer;box-shadow:0 5px 0 var(--l1);transform:translateY(0);transition:transform .25s cubic-bezier(.3,1.6,.5,1),box-shadow .25s cubic-bezier(.3,1.6,.5,1)}
${R} .hf-btn:hover{transform:translateY(-3px);box-shadow:0 8px 0 var(--l1)}
${R} .hf-btn:active{transform:translateY(4px);box-shadow:0 1px 0 var(--l1);transition-duration:.06s}
${R} .hf-btn svg{width:16px;height:16px}
${R} .hf-ghost{display:inline-flex;align-items:center;gap:8px;padding:10px 2px;border:0;background:none;color:var(--ink);font:600 15px/1 ${SANS};cursor:pointer}
${R} .hf-ghost span{background:linear-gradient(currentColor,currentColor) 0 100%/100% 1.5px no-repeat;padding-bottom:4px;transition:background-size .35s cubic-bezier(.2,.8,.2,1)}
${R} .hf-ghost:hover span{background-size:30% 1.5px}
${R} .hf-tools{position:absolute;z-index:5;right:clamp(20px,4cqi,56px);bottom:calc(var(--floorH,14cqh) * .5);transform:translateY(50%);display:flex;gap:8px}
${R} .hf-tool{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:10px 14px;border-radius:999px;border:1.5px solid color-mix(in srgb,var(--ink) 30%,transparent);background:color-mix(in srgb,var(--bg) 70%,transparent);color:var(--ink);font:600 13px/1 ${SANS};cursor:pointer;transition:background .2s,border-color .2s,transform .3s cubic-bezier(.3,1.6,.5,1)}
${R} .hf-tool:hover{border-color:var(--ink);transform:translateY(-2px)}
${R} .hf-tool:active{transform:translateY(1px)}
${R} .hf-tool svg{width:15px;height:15px}
${R} .hf-hint{position:absolute;z-index:5;left:clamp(20px,4cqi,56px);bottom:calc(var(--floorH,14cqh) * .5);transform:translateY(50%);margin:0;font:500 13px/1.3 ${SANS};color:var(--muted)}
${R} .hf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:2.5px solid var(--l2);outline-offset:4px;border-radius:999px}
@container (max-width:760px){
  ${R} .hf-links{display:none}
  ${R} .hf-copy{max-width:none;right:20px;top:84px}
  ${R} h1{font-size:clamp(32px,9.6cqi,46px)}
  ${R} .hf-sub{font-size:15px;margin-top:12px}
  ${R} .hf-ctas{margin-top:20px}
  ${R} .hf-hint{display:none}
  ${R} .hf-tools{left:20px;right:20px;justify-content:center}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.foundry;
}

export function markup(o: Opts): string {
  const p = pal(o);
  const word = (o.word.trim() || "HEFT").slice(0, 8);
  return `<div class="dl-heft" style="--bg:${p.bg};--floor:${p.floor};--ink:${p.ink};--muted:${p.muted};--btnText:${p.btnText};--l1:${p.letters[1]};--l2:${p.letters[2]}">
<style>${CSS}</style>
<div class="hf-floor" aria-hidden="true"></div>
<canvas aria-hidden="true"></canvas>
<header class="hf-nav">
<a class="hf-brand" href="#" aria-label="${esc(o.brand)} home"><i aria-hidden="true"></i>${esc(o.brand)}</a>
<nav class="hf-links" aria-label="Primary"><a href="#">Typefaces</a><a href="#">Specimens</a><a href="#">Licensing</a></nav>
</header>
<div class="hf-copy">
<h1>${esc(o.headline)}<span class="hf-sr"> ${esc(word)}</span></h1>
<p class="hf-sub">Nine display families cut for posters, packaging and anything that has to be read from across the street.</p>
<div class="hf-ctas"><a class="hf-btn" href="#">${esc(o.cta)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a class="hf-ghost" href="#"><span>Download a specimen</span></a></div>
</div>
<p class="hf-hint">Pick up a letter. Throw it.</p>
<div class="hf-tools"><button class="hf-tool" type="button" data-act="drop"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9M4.5 7.5 8 11l3.5-3.5M3 14h10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Drop the type again</button><button class="hf-tool" type="button" data-act="knock"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 12h12M4 9l1.5-4M8 8V3M12 9l-1.5-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>Knock the table</button></div>
<p class="hf-sr" aria-live="polite" data-live></p>
</div>`;
}

/* ------------------------------------------------------------------ physics */

interface Pt {
  x: number;
  y: number;
  ox: number;
  oy: number;
}
interface Body {
  ch: string;
  color: string;
  p: Pt[];
  rest: number[];
  w: number;
  h: number;
  /** Offset from the ink box centre to the text drawing origin (alphabetic baseline, left). */
  gx: number;
  gy: number;
  spawnAt: number;
  live: boolean;
  /** Pre-rendered glyph and blurred silhouette (drawn rotated every frame; cheap drawImage). */
  img?: HTMLCanvasElement;
  sh?: HTMLCanvasElement;
}
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [0, 2],
  [1, 3],
];

function makeBody(ch: string, color: string, cx: number, cy: number, w: number, h: number, angle: number, gx: number, gy: number, spawnAt: number): Body {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const corners: [number, number][] = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ];
  const p = corners.map(([x, y]) => {
    const px = cx + x * c - y * s;
    const py = cy + x * s + y * c;
    return { x: px, y: py, ox: px, oy: py };
  });
  const rest = EDGES.map(([a, b]) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y));
  return { ch, color, p, rest, w, h, gx, gy, spawnAt, live: false };
}

function centre(b: Body): [number, number] {
  return [(b.p[0].x + b.p[1].x + b.p[2].x + b.p[3].x) / 4, (b.p[0].y + b.p[1].y + b.p[2].y + b.p[3].y) / 4];
}

function project(b: Body, nx: number, ny: number): [number, number] {
  let mn = Infinity;
  let mx = -Infinity;
  for (const q of b.p) {
    const d = q.x * nx + q.y * ny;
    if (d < mn) mn = d;
    if (d > mx) mx = d;
  }
  return [mn, mx];
}

/** SAT contact between two convex quads, resolved Jakobsen-style (vertex against edge) with friction. */
function collide(a: Body, b: Body, friction: number): void {
  let depth = Infinity;
  let nx = 0;
  let ny = 0;
  let edgeBody: Body | null = null;
  let e0 = 0;
  let e1 = 0;
  for (const body of [a, b]) {
    for (let i = 0; i < 4; i++) {
      const p0 = body.p[i];
      const p1 = body.p[(i + 1) % 4];
      let ax = p0.y - p1.y;
      let ay = p1.x - p0.x;
      const len = Math.hypot(ax, ay) || 1;
      ax /= len;
      ay /= len;
      const [amn, amx] = project(a, ax, ay);
      const [bmn, bmx] = project(b, ax, ay);
      const overlap = Math.min(amx, bmx) - Math.max(amn, bmn);
      if (overlap <= 0) return;
      if (overlap < depth) {
        depth = overlap;
        nx = ax;
        ny = ay;
        edgeBody = body;
        e0 = i;
        e1 = (i + 1) % 4;
      }
    }
  }
  if (!edgeBody) return;
  const vb = edgeBody === a ? b : a;
  const [ecx, ecy] = centre(edgeBody);
  const [vcx, vcy] = centre(vb);
  if ((vcx - ecx) * nx + (vcy - ecy) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  let vi = 0;
  let best = Infinity;
  for (let i = 0; i < 4; i++) {
    const d = (vb.p[i].x - ecx) * nx + (vb.p[i].y - ecy) * ny;
    if (d < best) {
      best = d;
      vi = i;
    }
  }
  const v = vb.p[vi];
  const E0 = edgeBody.p[e0];
  const E1 = edgeBody.p[e1];
  const cx = nx * depth;
  const cy = ny * depth;
  const ex = E1.x - E0.x;
  const ey = E1.y - E0.y;
  const el = ex * ex + ey * ey || 1;
  let t = ((v.x - cx - E0.x) * ex + (v.y - cy - E0.y) * ey) / el;
  t = Math.min(1, Math.max(0, t));
  const lambda = 1 / (t * t + (1 - t) * (1 - t));
  E0.x -= cx * (1 - t) * 0.5 * lambda;
  E0.y -= cy * (1 - t) * 0.5 * lambda;
  E1.x -= cx * t * 0.5 * lambda;
  E1.y -= cy * t * 0.5 * lambda;
  v.x += cx * 0.5;
  v.y += cy * 0.5;
  // Friction: damp the vertex's sliding velocity relative to the edge.
  const evx = (E0.x - E0.ox) * (1 - t) + (E1.x - E1.ox) * t;
  const evy = (E0.y - E0.oy) * (1 - t) + (E1.y - E1.oy) * t;
  const rvx = v.x - v.ox - evx;
  const rvy = v.y - v.oy - evy;
  const tx = -ny;
  const ty = nx;
  const slide = rvx * tx + rvy * ty;
  v.ox += tx * slide * friction;
  v.oy += ty * slide * friction;
}

interface World {
  bodies: Body[];
  w: number;
  h: number;
  floor: number;
  g: number;
  time: number;
}

function step(world: World, h: number, grab: Grab | null): void {
  const g = world.g * h * h;
  for (const b of world.bodies) {
    if (!b.live) {
      if (world.time >= b.spawnAt) b.live = true;
      else continue;
    }
    const vmax = world.g * 0.012;
    for (const q of b.p) {
      // Damped, and clamped so a hard throw can never tunnel through a neighbour.
      const vx = Math.max(-vmax, Math.min(vmax, (q.x - q.ox) * 0.998));
      const vy = Math.max(-vmax, Math.min(vmax, (q.y - q.oy) * 0.998));
      q.ox = q.x;
      q.oy = q.y;
      q.x += vx;
      q.y += vy + g;
    }
  }
  const live = world.bodies.filter((b) => b.live);
  for (let it = 0; it < 6; it++) {
    if (grab) applyGrab(grab);
    for (const b of live) {
      for (let k = 0; k < EDGES.length; k++) {
        const [i, j] = EDGES[k];
        const A = b.p[i];
        const B = b.p[j];
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const d = Math.hypot(dx, dy) || 1;
        const diff = ((d - b.rest[k]) / d) * 0.5;
        A.x += dx * diff;
        A.y += dy * diff;
        B.x -= dx * diff;
        B.y -= dy * diff;
      }
    }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) collide(live[i], live[j], 0.22);
    for (const b of live) {
      for (const q of b.p) {
        if (q.y > world.floor) {
          q.y = world.floor;
          q.ox += (q.x - q.ox) * 0.35; // floor friction
        }
        if (q.x < 0) {
          q.x = 0;
          q.oy += (q.y - q.oy) * 0.2;
        } else if (q.x > world.w) {
          q.x = world.w;
          q.oy += (q.y - q.oy) * 0.2;
        }
        if (q.y < -world.h * 1.5) q.y = -world.h * 1.5;
      }
    }
  }
  world.time += h;
}

interface Grab {
  body: Body;
  u: number;
  v: number;
  tx: number;
  ty: number;
}

function bilinear(b: Body, u: number, v: number): [number, number] {
  const [p0, p1, p2, p3] = b.p;
  const x = (1 - u) * (1 - v) * p0.x + u * (1 - v) * p1.x + u * v * p2.x + (1 - u) * v * p3.x;
  const y = (1 - u) * (1 - v) * p0.y + u * (1 - v) * p1.y + u * v * p2.y + (1 - u) * v * p3.y;
  return [x, y];
}

function applyGrab(g: Grab): void {
  const [x, y] = bilinear(g.body, g.u, g.v);
  const w = [(1 - g.u) * (1 - g.v), g.u * (1 - g.v), g.u * g.v, (1 - g.u) * g.v];
  const sum = w.reduce((s, x2) => s + x2 * x2, 0) || 1;
  const dx = (g.tx - x) * 0.35;
  const dy = (g.ty - y) * 0.35;
  for (let i = 0; i < 4; i++) {
    g.body.p[i].x += (dx * w[i]) / sum;
    g.body.p[i].y += (dy * w[i]) / sum;
  }
}

/** Local (u, v) in [0,1]² of a point inside the body, or null when it is outside. */
function hit(b: Body, x: number, y: number): [number, number] | null {
  const [p0, p1, , p3] = b.p;
  const ux = p1.x - p0.x;
  const uy = p1.y - p0.y;
  const vx = p3.x - p0.x;
  const vy = p3.y - p0.y;
  const det = ux * vy - uy * vx || 1;
  const dx = x - p0.x;
  const dy = y - p0.y;
  const u = (dx * vy - dy * vx) / det;
  const v = (ux * dy - uy * dx) / det;
  const pad = 0.12;
  if (u < -pad || u > 1 + pad || v < -pad || v > 1 + pad) return null;
  return [Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))];
}

/* -------------------------------------------------------------------- mount */

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-heft");
  const canvas = el?.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!el || !canvas || !ctx) return () => {};
  const reduced = prefersReducedMotion();
  const p = pal(o);
  const L = listeners();
  const grain = addGrain(el, 0.05, 11);
  const live = el.querySelector<HTMLElement>("[data-live]");
  const chars = Array.from((o.word.trim() || "HEFT").slice(0, 8));
  const rand = seeded(chars.join("").length * 97 + 13);

  let world: World = { bodies: [], w: 1, h: 1, floor: 1, g: 1, time: 0 };
  let size = 100;
  let grab: Grab | null = null;
  let still = reduced;
  let acc = 0;
  let cardClock = 0;

  const font = (s: number) => `800 ${s}px ${DISPLAY}`;

  const build = (instant: boolean) => {
    const W = el.clientWidth;
    const H = el.clientHeight;
    if (!W || !H) return;
    const narrow = W < 760;
    const floorH = narrow ? H * 0.17 : H * 0.14;
    el.style.setProperty("--floorH", `${floorH}px`);
    ctx.font = font(100);
    const boxes = chars.map((ch) => {
      const m = ctx.measureText(ch);
      const left = m.actualBoundingBoxLeft || 0;
      const right = m.actualBoundingBoxRight || m.width;
      const asc = m.actualBoundingBoxAscent || 72;
      const desc = m.actualBoundingBoxDescent || 0;
      return { ch, w: Math.max(18, left + right), h: Math.max(30, asc + desc), left, asc };
    });
    const total = boxes.reduce((s, b) => s + b.w, 0) + (boxes.length - 1) * 14;
    const maxH = narrow ? H * 0.24 : H * 0.34;
    size = Math.max(40, Math.min((W * (narrow ? 0.9 : 0.64) * 100) / total, (maxH * 100) / 72));
    const k = size / 100;
    const floor = H - floorH;
    const startX = narrow ? (W - total * k) / 2 : W * 0.97 - total * k;
    let x = startX;
    const bodies: Body[] = [];
    boxes.forEach((b, i) => {
      const w = b.w * k;
      const h = b.h * k;
      const cx = x + w / 2 + (rand() - 0.5) * w * 0.1;
      x += w + 14 * k;
      const fallFrom = instant ? floor - h / 2 - 2 : -h * 0.7 - rand() * h * 0.5;
      const angle = instant ? (rand() - 0.5) * 0.05 : (rand() - 0.5) * 0.16;
      const gx = -b.w * 0.5 * k + b.left * k;
      const gy = -b.h * 0.5 * k + b.asc * k;
      bodies.push(makeBody(b.ch, p.letters[i % p.letters.length], cx, fallFrom, w, h, angle, gx, gy, instant ? 0 : 0.1 + i * 0.32 + rand() * 0.08));
    });
    world = { bodies, w: W, h: H, floor, g: 9.5 * size * Math.max(0.2, o.gravity), time: 0 };
    sprites();
    grab = null;
    el.classList.remove("is-grab");
  };

  /** Runs the simulation forward synchronously (reduced motion and resets there). */
  const settle = (seconds: number) => {
    const h = 1 / 120;
    for (let i = 0; i < seconds * 120; i++) step(world, h, null);
  };

  let spriteK = 0;
  /** Renders each letter once: the lit glyph, and a blurred silhouette used as its world-space shadow. */
  const sprites = () => {
    const k = Math.min(window.devicePixelRatio || 1, 1.75) * (canvas.offsetWidth ? Math.min(1, canvas.getBoundingClientRect().width / canvas.offsetWidth) || 1 : 1);
    spriteK = k;
    const pad = size * 0.14;
    for (const b of world.bodies) {
      const cw = Math.ceil((b.w + pad * 2) * k);
      const chh = Math.ceil((b.h + pad * 2) * k);
      const img = b.img ?? document.createElement("canvas");
      const sh = b.sh ?? document.createElement("canvas");
      img.width = sh.width = cw;
      img.height = sh.height = chh;
      const g = img.getContext("2d");
      const s2 = sh.getContext("2d");
      if (!g || !s2) continue;
      g.setTransform(k, 0, 0, k, (pad + b.w / 2) * k, (pad + b.h / 2) * k);
      g.font = font(size);
      g.textBaseline = "alphabetic";
      g.fillStyle = b.color;
      g.fillText(b.ch, b.gx, b.gy);
      // Key light from above: a soft highlight along the top, a little falloff at the foot.
      g.globalCompositeOperation = "source-atop";
      const gr = g.createLinearGradient(0, -b.h / 2, 0, b.h / 2);
      gr.addColorStop(0, "rgba(255,255,255,.26)");
      gr.addColorStop(0.14, "rgba(255,255,255,0)");
      gr.addColorStop(0.78, "rgba(0,0,0,0)");
      gr.addColorStop(1, "rgba(0,0,0,.18)");
      g.fillStyle = gr;
      g.fillRect(-b.w, -b.h, b.w * 2, b.h * 2);
      // Shadow: draw the glyph far off-canvas and let shadowOffset bring only its blurred shadow back.
      s2.setTransform(k, 0, 0, k, (pad + b.w / 2) * k, (pad + b.h / 2) * k);
      s2.font = font(size);
      s2.textBaseline = "alphabetic";
      s2.shadowColor = p.shadow;
      s2.shadowBlur = size * 0.07 * k;
      s2.shadowOffsetX = 20000 * k;
      s2.fillStyle = "#000";
      s2.fillText(b.ch, b.gx - 20000, b.gy);
      b.img = img;
      b.sh = sh;
    }
  };

  const draw = () => {
    const { k } = sizeCanvas(canvas, 1.75);
    if (Math.abs(k - spriteK) > 0.05) sprites();
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, world.w, world.h);
    const pad = size * 0.14;
    const offX = size * 0.05;
    const offY = size * 0.075;
    for (const b of world.bodies) {
      if (!b.live && world.time < b.spawnAt) continue;
      const [cx, cy] = centre(b);
      const ang = Math.atan2(b.p[1].y - b.p[0].y, b.p[1].x - b.p[0].x);
      // Contact shadow on the table: an ellipse that tightens as the letter nears the floor.
      const lift = Math.max(0, world.floor - Math.max(b.p[0].y, b.p[1].y, b.p[2].y, b.p[3].y));
      const sAlpha = Math.max(0, 0.6 - lift / (size * 2.5));
      if (sAlpha > 0.02) {
        ctx.globalAlpha = sAlpha;
        ctx.fillStyle = p.shadow;
        ctx.beginPath();
        ctx.ellipse(cx + offX, world.floor + 1, b.w * 0.5 + lift * 0.1, size * 0.03 + lift * 0.015, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (!b.img || !b.sh) continue;
      const dw = b.w + pad * 2;
      const dh = b.h + pad * 2;
      ctx.save();
      ctx.translate(cx + offX, cy + offY);
      ctx.rotate(ang);
      ctx.drawImage(b.sh, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.drawImage(b.img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }
  };

  const local = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    const sx = world.w / (r.width || 1);
    return [(e.clientX - r.left) * sx, (e.clientY - r.top) * sx];
  };
  const pick = (x: number, y: number): Grab | null => {
    for (let i = world.bodies.length - 1; i >= 0; i--) {
      const b = world.bodies[i];
      if (!b.live) continue;
      const uv = hit(b, x, y);
      if (uv) return { body: b, u: uv[0], v: uv[1], tx: x, ty: y };
    }
    return null;
  };

  build(reduced);
  if (reduced) settle(4);
  draw();

  if (!o.card && !reduced) {
    L.on(canvas, "touchstart", (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const r = canvas.getBoundingClientRect();
      const sx = world.w / (r.width || 1);
      if (pick((t.clientX - r.left) * sx, (t.clientY - r.top) * sx)) e.preventDefault();
    }, { passive: false });
    L.on(canvas, "pointerdown", (e: PointerEvent) => {
      const [x, y] = local(e);
      const g = pick(x, y);
      if (!g) return;
      grab = g;
      el.classList.add("is-grab");
      canvas.setPointerCapture(e.pointerId);
    });
    L.on(canvas, "pointermove", (e: PointerEvent) => {
      const [x, y] = local(e);
      if (grab) {
        grab.tx = x;
        grab.ty = y;
      } else canvas.style.cursor = pick(x, y) ? "grab" : "default";
    });
    const release = () => {
      grab = null;
      el.classList.remove("is-grab");
    };
    L.on(canvas, "pointerup", release);
    L.on(canvas, "pointercancel", release);
  }

  const say = (msg: string) => {
    if (live) live.textContent = msg;
  };
  const drop = () => {
    build(false);
    if (still) {
      settle(5);
      draw();
    }
    say(`The letters ${chars.join(" ")} drop onto the table again.`);
  };
  const knock = () => {
    for (const b of world.bodies) {
      if (!b.live) continue;
      const kick = size * (0.12 + rand() * 0.1);
      const spin = (rand() - 0.5) * size * 0.08;
      b.p.forEach((q, i) => {
        q.oy += kick + (i < 2 ? spin : -spin);
        q.ox += (rand() - 0.5) * size * 0.04;
      });
    }
    if (still) {
      settle(5);
      draw();
    }
    say("The table is knocked and the letters jump.");
  };
  el.querySelectorAll<HTMLButtonElement>("[data-act]").forEach((btn) => {
    L.on(btn, "click", () => (btn.dataset.act === "drop" ? drop() : knock()));
  });

  const ro = new ResizeObserver(() => {
    const W = el.clientWidth;
    const H = el.clientHeight;
    if (Math.abs(W - world.w) < 2 && Math.abs(H - world.h) < 2) return;
    build(true);
    settle(1.5);
    draw();
  });
  ro.observe(el);
  // Letter boxes are measured from the font, so rebuild once the display face has actually loaded.
  let disposed = false;
  if (document.fonts?.load)
    void document.fonts
      .load(font(100), chars.join(""))
      .then((faces) => {
        if (disposed || !faces.length) return;
        const late = world.time > 0.6;
        build(reduced || late);
        if (still || late) settle(2);
        draw();
      })
      .catch(() => {});

  const loop = frameLoop(
    el,
    (_time, dt) => {
      if (still) return;
      if (o.card) {
        cardClock += dt;
        // Card loop: drop, settle, a ghost hand lifts one letter and tosses it, then reset.
        if (cardClock > 3.2 && cardClock < 4.6) {
          const b = world.bodies[Math.min(1, world.bodies.length - 1)];
          if (b) {
            if (!grab) grab = { body: b, u: 0.5, v: 0.15, tx: centre(b)[0], ty: centre(b)[1] };
            const t = (cardClock - 3.2) / 1.4;
            grab.tx = world.w * (0.55 + 0.2 * t);
            grab.ty = world.floor - size * (1.6 + Math.sin(t * Math.PI) * 0.8);
          }
        } else if (grab) grab = null;
        if (cardClock > 8.5) {
          cardClock = 0;
          build(false);
        }
      }
      acc += dt;
      const h = 1 / 120;
      let n = 0;
      while (acc >= h && n < 8) {
        step(world, h, grab);
        acc -= h;
        n++;
      }
      if (n === 8) acc = 0;
      draw();
    },
    reduced,
    0,
  );

  return () => {
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
    still = true;
    disposed = true;
  };
}
