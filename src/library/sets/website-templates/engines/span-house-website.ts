/**
 * Span House website: a private residence (fictional) under one parabolic
 * concrete span, shown as an architect's model floating on paper. Drag to turn
 * the model; scroll and the camera rises over the span, looks straight down
 * through the round opening at its crown, falls through it and lands low in
 * front of the pool with the five garden terraces ahead.
 *
 * Everything is built in code with three.js: the rough-edged island, the round
 * pool, the strip-built arch with its opening, the terraces, glass, mullions
 * and about 900 instanced shrubs. A small screen-space ambient occlusion pass
 * gives the photographed-model look. The 3D draws on a transparent canvas over
 * the paper colour, so the paper is exactly the page colour.
 */
import type * as T from "three";
import { baseCss, esc, listeners, prefersReducedMotion, shell, STACK } from "./_kit";

export type ThreeNS = typeof T;

export interface Opts {
  brand: string;
  headline: string;
  water: string;
  sway: boolean;
  /** Gallery thumbnail: still camera at the model, no input. */
  card: boolean;
  /** The page scrolls inside its own box (live preview) instead of the window. */
  embedded: boolean;
  /** Local mirror folder used by the DesignLike preview ("" = Google Fonts and the jsDelivr build of three). */
  media: string;
}

/** No photos: the whole building is made in code. */
export const PHOTOS: string[] = [];

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js";

/** All copy outside the editable options. */
const COPY = {
  hint: "Drag to turn. Scroll to enter.",
  menu: ["The model", "The opening", "Under the span"],
  hashes: ["model", "oculus", "span"],
  notes: [
    { title: "The span", line: "114 m between its two feet", x: 0.06, y: 0.3, point: [-44, 30, 0] },
    { title: "The opening", line: "20 m of open sky over the water", x: 0.66, y: 0.12, point: [10.5, 70, 0] },
    { title: "Five terraces", line: "Each floor steps back into a garden", x: 0.06, y: 0.5, point: [-49, 14.5, -24] },
  ],
  stops: [
    { title: "The opening", line: "Twenty metres of sky, cut clean through the crown." },
    { title: "Under the span", line: "One curve of bare concrete carries the whole roofline." },
  ],
  narrow: "Open on a computer to walk through it.",
};

const PAPER = "#ECE6DA";
const INK = "#2B2A26";
const R = ".wt-sh";
const SANS = `"Jost",${STACK.sans}`;

const CSS = `
${baseCss(R)}
${R}{--focus:${INK};background:${PAPER};color:${INK};font:400 15px/1.5 ${SANS}}
${R} .wt-page,${R}.emb .wt-page{scroll-behavior:auto}
${R} .track{position:relative;height:calc(var(--vh,100svh) * 3)}
${R} .stage{position:sticky;top:0;height:var(--vh,100svh);overflow:hidden;background:${PAPER}}
${R} canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
${R}.grab canvas{cursor:grab}
${R}.grabbing canvas{cursor:grabbing}
${R} .leads{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
${R} :is(.hd,.s,.note){text-shadow:0 0 10px ${PAPER},0 0 2px ${PAPER}}
${R} .hd{position:absolute;top:32px;left:32px;right:32px;display:flex;justify-content:space-between;align-items:baseline;z-index:4}
${R} .mark{font:500 15px/1 ${SANS};letter-spacing:.32em;text-transform:uppercase}
${R} nav{display:flex;gap:28px;font:400 13px/1 ${SANS};letter-spacing:.08em}
${R} nav a{padding-bottom:5px;background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .35s}
${R} nav a:is(:hover,:focus-visible),${R} nav a[aria-current="true"]{background-size:100% 1px}
${R} .s{position:absolute;z-index:3;pointer-events:none;will-change:opacity,transform}
${R} .s0{left:48px;bottom:48px;max-width:420px}
${R} .s0 h1{font:400 34px/1.15 ${SANS};letter-spacing:-.005em;text-wrap:balance}
${R} .s0 p{margin-top:16px;font-size:13px;letter-spacing:.02em}
${R} .s1{right:48px;bottom:48px;text-align:right}
${R} .s2{left:48px;bottom:48px}
${R} .s h2{font:400 56px/1.05 ${SANS};letter-spacing:-.01em}
${R} .s .sub{margin-top:12px;font-size:15px}
${R} .rule{display:block;width:40px;height:1px;background:currentColor;margin-bottom:20px}
${R} .s1 .rule{margin-left:auto}
${R} .note{position:absolute;z-index:3;font:500 12px/1.4 ${SANS};white-space:nowrap;pointer-events:none}
${R} .note span{display:block;font-weight:400}
${R} .fallback{display:none}
${R}.narrow .fallback{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;gap:16px;padding:32px}
${R} .fallback h1{font:400 34px/1.15 ${SANS};max-width:420px}
${R} .fallback p{font-size:13px}
${R}.narrow :is(canvas,.leads,.s,.note,nav){display:none}
${R}.narrow .track{height:var(--vh,100svh)}
${R}.rm :is(.s,.note,.leads){transition:opacity .3s}
`;

export function markup(o: Opts): string {
  const brand = o.brand.trim() || "Span House";
  const headline = o.headline.trim() || "A house of five gardens, under a single concrete span";
  const menu = COPY.menu.map((m, i) => `<a href="#${COPY.hashes[i]}" data-go="${i}">${esc(m)}</a>`).join("");
  const notes = COPY.notes
    .map((n, i) => `<p class="note" data-note="${i}" style="left:${n.x * 100}%;top:${n.y * 100}%">${esc(n.title)}<span>${esc(n.line)}</span></p>`)
    .join("");
  const body = `
<div class="track" data-track>
<div class="stage" data-stage>
<svg class="leads" data-leads aria-hidden="true"></svg>
<header class="hd">
<a class="mark" href="#model" data-go="0" aria-label="${esc(brand)}, back to the model">${esc(brand)}</a>
<nav aria-label="Views">${menu}</nav>
</header>
<section class="s s0" data-stop="0" id="model" aria-label="${esc(COPY.menu[0])}">
<h1>${esc(headline)}</h1>
<p>${esc(COPY.hint)}</p>
</section>
${notes}
<section class="s s1" data-stop="1" id="oculus" aria-label="${esc(COPY.menu[1])}">
<span class="rule" aria-hidden="true"></span>
<h2>${esc(COPY.stops[0].title)}</h2>
<p class="sub">${esc(COPY.stops[0].line)}</p>
</section>
<section class="s s2" data-stop="2" id="span" aria-label="${esc(COPY.menu[2])}">
<span class="rule" aria-hidden="true"></span>
<h2>${esc(COPY.stops[1].title)}</h2>
<p class="sub">${esc(COPY.stops[1].line)}</p>
</section>
<div class="fallback">
<h1>${esc(headline)}</h1>
<p>${esc(COPY.narrow)}</p>
</div>
<p class="sr" aria-live="polite" data-live></p>
</div>
</div>`;
  return shell({ cursor: false, card: o.card, embedded: o.embedded, media: o.media }, "wt-sh", "", CSS, "jewellery-house-website.css", body, "");
}

/* ------------------------------------------------------------------ helpers */

/** Seeded random in [0, 1). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth periodic noise over an angle, in -1..1. */
function ring(seed: number, lo: number, hi: number): (a: number) => number {
  const r = rng(seed);
  const terms: [number, number, number][] = [];
  let sum = 0;
  for (let k = lo; k <= hi; k++) {
    const amp = 1 / k;
    terms.push([k, r() * Math.PI * 2, amp]);
    sum += amp;
  }
  return (a) => {
    let v = 0;
    for (const [k, ph, amp] of terms) v += Math.sin(k * a + ph) * amp;
    return (v / sum) * 1.6;
  };
}

interface Part {
  pos: number[];
  nor: number[];
  idx: number[];
}

function part(): Part {
  return { pos: [], nor: [], idx: [] };
}

/** Flips any triangle whose winding disagrees with its vertex normals. */
function fixWinding(p: Part): void {
  const { pos, nor, idx } = p;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3;
    const b = idx[i + 1] * 3;
    const c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    const nx = nor[a] + nor[b] + nor[c], ny = nor[a + 1] + nor[b + 1] + nor[c + 1], nz = nor[a + 2] + nor[b + 2] + nor[c + 2];
    if (cx * nx + cy * ny + cz * nz < 0) {
      const t = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = t;
    }
  }
}

function toGeometry(THREE: ThreeNS, parts: Part[], smooth: boolean): T.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  for (const p of parts) {
    fixWinding(p);
    const off = pos.length / 3;
    pos.push(...p.pos);
    nor.push(...p.nor);
    for (const i of p.idx) idx.push(i + off);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  if (smooth) g.computeVertexNormals();
  return g;
}

/** An annular sector box (r0..r1, y0..y1, angles a0..a1 in radians) with exact normals. */
function sectorBox(r0: number, r1: number, y0: number, y1: number, a0: number, a1: number, seg: number, ends: boolean): Part {
  const p = part();
  const quad = (v: number[][], n: number[][]) => {
    const o = p.pos.length / 3;
    for (let i = 0; i < 4; i++) {
      p.pos.push(...v[i]);
      p.nor.push(...n[i]);
    }
    p.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  const P = (r: number, y: number, a: number) => [r * Math.cos(a), y, r * Math.sin(a)];
  const Nr = (s: number, a: number) => [s * Math.cos(a), 0, s * Math.sin(a)];
  for (let i = 0; i < seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg;
    const b = a0 + ((a1 - a0) * (i + 1)) / seg;
    quad([P(r0, y1, a), P(r1, y1, a), P(r1, y1, b), P(r0, y1, b)], [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]);
    quad([P(r0, y0, a), P(r1, y0, a), P(r1, y0, b), P(r0, y0, b)], [[0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0]]);
    quad([P(r1, y0, a), P(r1, y1, a), P(r1, y1, b), P(r1, y0, b)], [Nr(1, a), Nr(1, a), Nr(1, b), Nr(1, b)]);
    quad([P(r0, y0, a), P(r0, y1, a), P(r0, y1, b), P(r0, y0, b)], [Nr(-1, a), Nr(-1, a), Nr(-1, b), Nr(-1, b)]);
  }
  if (ends) {
    const e = (a: number, s: number) => {
      const n = [s * -Math.sin(a), 0, s * Math.cos(a)];
      quad([P(r0, y0, a), P(r1, y0, a), P(r1, y1, a), P(r0, y1, a)], [n, n, n, n]);
    };
    e(a0, -1);
    e(a1, 1);
  }
  return p;
}

/* -------------------------------------------------------------- the model */

const ISLAND_C = [0, -10];
const outline7 = ring(11, 2, 9);
const column3 = ring(23, 5, 18);
const drop9 = ring(37, 3, 14);

/** Radius of the island outline (from its centre) at angle a. */
function islandRadius(a: number): number {
  const ex = 118 * Math.cos(a);
  const ez = 96 * Math.sin(a);
  return Math.hypot(ex, ez) + outline7(a) * 7 + column3(a) * 3;
}

function islandPoint(a: number): [number, number] {
  const r = islandRadius(a);
  const ex = 118 * Math.cos(a);
  const ez = 96 * Math.sin(a);
  const l = Math.hypot(ex, ez);
  return [ISLAND_C[0] + (ex / l) * r, ISLAND_C[1] + (ez / l) * r];
}

const ARCH_HALF = 57;
const archY = (x: number) => 72 * (1 - (x / ARCH_HALF) ** 2);
const archW = (x: number) => 14 + 18 * Math.pow(1 - (x / ARCH_HALF) ** 2, 3);
const archT = (x: number) => 2.5 + (6 - 2.5) * (x / ARCH_HALF) ** 2;

/** Builds the parabolic arch, strip by strip, with the round opening at its crown. */
function archParts(): Part[] {
  const xs: number[] = [];
  const N = 300;
  for (let i = 0; i < N; i++) xs.push(-ARCH_HALF * Math.cos((Math.PI * i) / (N - 1)));
  for (let x = 9.1; x < 10; x += 0.1) xs.push(x, -x);
  xs.push(10, -10, 0);
  xs.sort((a, b) => a - b);
  const X = xs.filter((x, i) => i === 0 || x - xs[i - 1] > 1e-4);

  const frame = (x: number) => {
    const dy = (-144 * x) / (ARCH_HALF * ARCH_HALF);
    const l = Math.hypot(1, dy);
    const t = [1 / l, dy / l];
    const n = [-dy / l, 1 / l];
    const c = [x, archY(x)];
    const th = archT(x);
    return { t, n, top: c, bot: [c[0] - n[0] * th, c[1] - n[1] * th] };
  };
  const hole = (x: number) => (Math.abs(x) < 10 ? Math.sqrt(100 - x * x) : 0);
  const F = X.map(frame);

  const top = part();
  const bot = part();
  const SPLIT = 4;
  // Two pieces per column: z in [-w/2, -h] and [h, w/2] (h = 0 outside the opening).
  for (const side of [-1, 1]) {
    for (const [surf, which] of [[top, "top"], [bot, "bot"]] as const) {
      const base = surf.pos.length / 3;
      X.forEach((x, i) => {
        const f = F[i];
        const w = archW(x) / 2;
        const h = hole(x);
        const pt = which === "top" ? f.top : f.bot;
        const s = which === "top" ? 1 : -1;
        for (let k = 0; k <= SPLIT; k++) {
          const z = side * (h + ((w - h) * k) / SPLIT);
          surf.pos.push(pt[0], pt[1], z);
          surf.nor.push(f.n[0] * s, f.n[1] * s, 0);
        }
      });
      for (let i = 0; i < X.length - 1; i++) {
        for (let k = 0; k < SPLIT; k++) {
          const a = base + i * (SPLIT + 1) + k;
          const b = a + SPLIT + 1;
          surf.idx.push(a, b, b + 1, a, b + 1, a + 1);
        }
      }
    }
  }

  // Outer side walls at z = +-w/2.
  const walls = part();
  for (const side of [-1, 1]) {
    const base = walls.pos.length / 3;
    X.forEach((x, i) => {
      const f = F[i];
      const dw = (-18 * 3 * Math.pow(1 - (x / ARCH_HALF) ** 2, 2) * 2 * x) / (ARCH_HALF * ARCH_HALF);
      const k = (dw / 2) * f.t[0];
      const nx = -k * f.t[0];
      const ny = -k * f.t[1];
      const l = Math.hypot(nx, ny, 1);
      const z = (side * archW(x)) / 2;
      for (const pt of [f.top, f.bot]) {
        walls.pos.push(pt[0], pt[1], z);
        walls.nor.push((nx * side) / l, (ny * side) / l, side / l);
      }
    });
    for (let i = 0; i < X.length - 1; i++) {
      const a = base + i * 2;
      walls.idx.push(a, a + 2, a + 3, a, a + 3, a + 1);
    }
  }

  // The opening's wall, joining top and bottom along z = +-h.
  const hw = part();
  const inHole = X.map((x, i) => [x, i] as const).filter(([x]) => Math.abs(x) <= 10);
  for (const side of [-1, 1]) {
    const base = hw.pos.length / 3;
    for (const [x, i] of inHole) {
      const f = F[i];
      const z = side * hole(x);
      // Normal points into the opening: -(t * x + z axis * z) / 10.
      const nx = -f.t[0] * x;
      const ny = -f.t[1] * x;
      const nz = -z;
      const l = Math.hypot(nx, ny, nz) || 1;
      for (const pt of [f.top, f.bot]) {
        hw.pos.push(pt[0], pt[1], z);
        hw.nor.push(nx / l, ny / l, nz / l);
      }
    }
    for (let j = 0; j < inHole.length - 1; j++) {
      const a = base + j * 2;
      hw.idx.push(a, a + 2, a + 3, a, a + 3, a + 1);
    }
  }

  // End caps at the feet.
  const caps = part();
  for (const i of [0, X.length - 1]) {
    const f = F[i];
    const w = archW(X[i]) / 2;
    const s = i === 0 ? -1 : 1;
    const n = [f.t[0] * s, f.t[1] * s, 0];
    const o = caps.pos.length / 3;
    caps.pos.push(f.top[0], f.top[1], -w, f.top[0], f.top[1], w, f.bot[0], f.bot[1], w, f.bot[0], f.bot[1], -w);
    for (let k = 0; k < 4; k++) caps.nor.push(...n);
    caps.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  return [top, bot, walls, hw, caps];
}

/** Island: top face, smooth rocky side walls and a rough underside. */
function islandParts(THREE: ThreeNS): { top: Part; sides: Part } {
  const N = 128;
  const ROWS = 40;
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) pts.push(islandPoint((Math.PI * 2 * i) / N));
  const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);

  const top = part();
  for (const [x, z] of pts) {
    top.pos.push(x, 0, z);
    top.nor.push(0, 1, 0);
  }
  for (const t of tris) top.idx.push(t[0], t[1], t[2]);

  const sides = part();
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i < N; i++) {
      const a = (Math.PI * 2 * i) / N;
      const [x, z] = pts[i];
      const drop = j === ROWS ? ((drop9(a) + 1) / 2) * 9 : 0;
      sides.pos.push(x, -j - drop, z);
      const dx = x - ISLAND_C[0];
      const dz = z - ISLAND_C[1];
      const l = Math.hypot(dx, dz);
      sides.nor.push(dx / l, 0, dz / l);
    }
  }
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * N + i;
      const b = j * N + ((i + 1) % N);
      sides.idx.push(a, a + N, b + N, a, b + N, b);
    }
  }
  const off = sides.pos.length / 3;
  for (let i = 0; i < N; i++) {
    sides.pos.push(sides.pos[(ROWS * N + i) * 3], sides.pos[(ROWS * N + i) * 3 + 1], sides.pos[(ROWS * N + i) * 3 + 2]);
    sides.nor.push(0, -1, 0);
  }
  for (const t of tris) sides.idx.push(off + t[0], off + t[1], off + t[2]);
  return { top, sides };
}

const deg = Math.PI / 180;
const TER_A0 = 200 * deg;
const TER_A1 = 340 * deg;

interface Shrub {
  x: number;
  y: number;
  z: number;
  r: number;
  sy: number;
  c: number;
}

function shrubs(): Shrub[] {
  const r = rng(7);
  const out: Shrub[] = [];
  // Planter rows along each terrace's front edge.
  for (let k = 1; k <= 5; k++) {
    const rin = 36 + 6 * (k - 1);
    const yTop = 4.5 * (k - 1) + 0.6;
    const rr = rin + 1.7;
    const len = rr * (TER_A1 - TER_A0);
    const n = Math.floor(len / 2.5);
    for (let i = 0; i < n; i++) {
      const a = TER_A0 + ((i + 0.5) / n) * (TER_A1 - TER_A0) + (r() - 0.5) * 0.008;
      const s = 1 + r() * 0.5;
      out.push({ x: rr * Math.cos(a), y: yTop + s * 0.55, z: rr * Math.sin(a), r: s, sy: 0.85, c: Math.floor(r() * 3) });
    }
  }
  const blocked = (x: number, z: number, pad: number) => {
    const d0 = Math.hypot(x, z);
    if (d0 < 29.5 + 6 + pad) return true;
    if (Math.abs(x) < 60 && Math.abs(z) < archW(Math.min(Math.abs(x), ARCH_HALF)) / 2 + 3 + pad) return true;
    if (Math.abs(x) < 16 + pad && z > 29.5) return true;
    if (Math.hypot(x, z - 70) < 36 + pad) return true;
    let a = Math.atan2(z, x);
    if (a < 0) a += Math.PI * 2;
    if (a > TER_A0 - 0.06 && a < TER_A1 + 0.06 && d0 < 75 + pad) return true;
    const ia = Math.atan2(z - ISLAND_C[1], x - ISLAND_C[0]);
    const ir = Math.hypot(x - ISLAND_C[0], z - ISLAND_C[1]);
    return ir > islandRadius(ia) - 2 - pad;
  };
  let tries = 0;
  while (out.length < 900 && tries < 20000) {
    tries++;
    const a = r() * Math.PI * 2;
    const t = Math.sqrt(r());
    const ir = islandRadius(a) * t;
    const cx = ISLAND_C[0] + Math.cos(a) * ir;
    const cz = ISLAND_C[1] + Math.sin(a) * ir;
    const edge = t * t;
    const foot = Math.max(0, 1 - Math.min(Math.hypot(cx - 57, cz), Math.hypot(cx + 57, cz)) / 30);
    if (r() > 0.2 + 0.7 * edge + 0.8 * foot) continue;
    if (blocked(cx, cz, 2)) continue;
    const n = 3 + Math.floor(r() * 5);
    for (let i = 0; i < n && out.length < 900; i++) {
      const s = 2 + r() * r() * 4;
      const x = cx + (r() - 0.5) * 9;
      const z = cz + (r() - 0.5) * 9;
      if (blocked(x, z, s * 0.6)) continue;
      out.push({ x, y: s * 0.8 * 0.45, z, r: s, sy: 0.8, c: Math.floor(r() * 3) });
    }
  }
  return out;
}

/* ------------------------------------------------------------- the camera */

const STOP0_TARGET = [0, -6, -10];
const STOP0_DIST = 520;
const STOP0_EL = 26 * deg;
const BASE_AZ = -18;

interface Key {
  p: number;
  pos: [number, number, number];
  look: [number, number, number];
  up: [number, number, number];
  fov: number;
}

const KEYS: Key[] = [
  { p: 1, pos: [0, 260, 0.01], look: [0, 0, 0], up: [0, 0, -1], fov: 30 },
  { p: 1.2, pos: [0, 120, 0], look: [0, 0, 0], up: [0, 0, -1], fov: 34 },
  { p: 1.35, pos: [0, 60, 2], look: [0, 0, -30], up: [0, 0, -1], fov: 46 },
  { p: 1.62, pos: [0, 30, 22], look: [0, 2, -40], up: [0, 1, 0], fov: 52 },
  { p: 2, pos: [0, 4, 70], look: [0, 28, -20], up: [0, 1, 0], fov: 64 },
];

const sine = (u: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ---------------------------------------------------------------- shaders */

const QUAD_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const AO_FRAG = `
uniform sampler2D tDepth; uniform mat4 uInvProj; uniform mat4 uProj; uniform vec2 uRes; uniform float uRadius;
varying vec2 vUv;
vec3 vpos(vec2 uv){ float d = textureLod(tDepth, uv, 0.0).x; vec4 p = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main(){
  float d = texture2D(tDepth, vUv).x;
  if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec2 tx = 1.0 / uRes;
  vec3 P = vpos(vUv);
  vec3 pr = vpos(vUv + vec2(tx.x, 0.0)), pl = vpos(vUv - vec2(tx.x, 0.0));
  vec3 pu = vpos(vUv + vec2(0.0, tx.y)), pd = vpos(vUv - vec2(0.0, tx.y));
  vec3 dx = abs(pr.z - P.z) < abs(pl.z - P.z) ? pr - P : P - pl;
  vec3 dy = abs(pu.z - P.z) < abs(pd.z - P.z) ? pu - P : P - pd;
  vec3 N = normalize(cross(dx, dy));
  vec2 rad = vec2(uProj[0][0], uProj[1][1]) * 0.5 * uRadius / -P.z;
  float m = max(rad.x, rad.y);
  if (m > 0.07) rad *= 0.07 / m;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float ao = 0.0;
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996 + n * 6.2832;
    float r = sqrt((fi + 0.5) / 16.0);
    vec3 S = vpos(vUv + vec2(cos(a), sin(a)) * r * rad);
    vec3 v = S - P;
    float l = length(v);
    ao += max(0.0, dot(N, v / max(l, 1e-4)) - 0.1) * (1.0 - smoothstep(uRadius * 0.5, uRadius * 1.5, l));
  }
  ao = clamp(ao / 16.0 * 1.7, 0.0, 1.0);
  gl_FragColor = vec4(vec3(1.0 - ao), 1.0);
}`;

const COMP_FRAG = `
uniform sampler2D tColor; uniform sampler2D tAO; uniform sampler2D tDepth; uniform vec2 uAoRes; uniform float uStrength; uniform mat4 uInvProj;
varying vec2 vUv;
float vz(vec2 uv){ float d = textureLod(tDepth, uv, 0.0).x; vec4 p = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.z / p.w; }
void main(){
  vec4 col = texture2D(tColor, vUv);
  float a = col.a;
  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }
  float zc = vz(vUv);
  float sum = 0.0, wsum = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 o = vec2(float(i), float(j)) / uAoRes;
    float w = exp(-abs(vz(vUv + o) - zc) / (abs(zc) * 0.02 + 0.05)) * (1.0 - 0.12 * float(i * i + j * j));
    sum += textureLod(tAO, vUv + o, 0.0).r * w; wsum += w;
  }
  float ao = wsum > 0.0 ? sum / wsum : 1.0;
  gl_FragColor = vec4(col.rgb / a * mix(1.0, ao, uStrength), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a);
}`;

/* ------------------------------------------------------------------ mount */

function loadThree(o: Opts): Promise<ThreeNS> {
  // The DesignLike preview serves a local copy (its CSP blocks CDNs); a buyer's HTML file loads it from jsDelivr.
  const url = o.media ? "/vendor/three/three.module.js" : THREE_URL;
  return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<ThreeNS>;
}

/**
 * Wires the page: scroll track, keys, menu and hash links, then builds the
 * model once three.js has loaded. `load` lets a bundled app pass its own
 * three (for example `() => import("three")`).
 */
export function mount(root: HTMLElement, o: Opts, load?: () => Promise<ThreeNS>): () => void {
  const el = root.querySelector<HTMLElement>(".wt-sh");
  const page = el?.querySelector<HTMLElement>(".wt-page");
  const stage = el?.querySelector<HTMLElement>("[data-stage]");
  const track = el?.querySelector<HTMLElement>("[data-track]");
  if (!el || !page || !stage || !track) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("rm");
  const live = el.querySelector<HTMLElement>("[data-live]");
  const stops = Array.from(el.querySelectorAll<HTMLElement>(".s[data-stop]"));
  const notes = Array.from(el.querySelectorAll<HTMLElement>("[data-note]"));
  const links = Array.from(el.querySelectorAll<HTMLAnchorElement>("nav [data-go]"));
  const leads = el.querySelector<SVGSVGElement>("[data-leads]");
  let disposed = false;
  let raf = 0;
  let narrow = false;
  let started = false;
  let visible = true;
  let cleanupGL: (() => void) | null = null;
  let frameFn: ((now: number) => void) | null = null;

  if (o.embedded) page.tabIndex = 0;
  page.setAttribute("aria-label", "Span House model. Use the arrow keys or Page Up and Page Down to move between views.");

  /* scroll metrics */
  const vh = () => (o.embedded ? page.clientHeight : window.innerHeight) || 1;
  const trackTop = () => (o.embedded ? track.offsetTop : track.getBoundingClientRect().top + window.scrollY);
  const getScroll = () => (o.embedded ? page.scrollTop : window.scrollY) - trackTop();
  const setScroll = (v: number) => {
    const y = v + trackTop();
    if (o.embedded) page.scrollTop = y;
    else window.scrollTo(0, y);
  };
  const progress = () => clamp(getScroll() / vh(), 0, 2);

  const size = () => {
    if (o.embedded) el.style.setProperty("--vh", `${page.clientHeight}px`);
    const n = stage.clientWidth < 900;
    if (n !== narrow) {
      narrow = n;
      el.classList.toggle("narrow", n);
    }
    if (!narrow && !started) start();
  };

  /* scroll tween between stops */
  let tween: { from: number; to: number; t0: number; dur: number } | null = null;
  const go = (stop: number) => {
    const target = clamp(Math.round(stop), 0, 2);
    const from = progress();
    const d = Math.abs(target - from);
    if (reduced || o.card) {
      setScroll(target * vh());
      tween = null;
      return;
    }
    const span = Math.round(Math.min(from, target)) === 0 && Math.round(Math.max(from, target)) === 1 ? 3 : 4.4;
    const dur = d > 1.5 ? 6 : span * Math.min(1, Math.max(0.35, d));
    tween = { from: getScroll(), to: target * vh(), t0: performance.now(), dur: dur * 1000 };
    kick();
  };
  const currentStop = () => Math.round(progress());

  L.on(el, "click", (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("[data-go]");
    if (!a) return;
    e.preventDefault();
    go(Number(a.getAttribute("data-go")));
  });
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    const k = e.key;
    if (k === "ArrowDown" || k === "PageDown" || k === " ") go(currentStop() + 1);
    else if (k === "ArrowUp" || k === "PageUp") go(currentStop() - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(2);
    else if ((k === "ArrowLeft" || k === "ArrowRight") && progress() < 0.5) turnBy(k === "ArrowLeft" ? -10 : 10);
    else return;
    e.preventDefault();
  };
  L.on(o.embedded ? el : document, "keydown", onKey);
  L.on(o.embedded ? page : window, "wheel", () => {
    tween = null;
    kick();
  }, { passive: true });
  L.on(o.embedded ? page : window, "scroll", () => kick(), { passive: true });

  /* drag state */
  let az = 0;
  let vel = 0;
  let turn: { from: number; to: number; t0: number } | null = null;
  let lastInput = performance.now();
  let swayT = 0;
  let swayAmp = 0;
  const turnBy = (d: number) => {
    turn = { from: az, to: clamp(az + d, -35, 35), t0: performance.now() };
    lastInput = performance.now();
    kick();
  };

  let lastStop = -1;
  const announce = (s: number) => {
    if (s === lastStop) return;
    lastStop = s;
    links.forEach((l, i) => l.setAttribute("aria-current", i === s ? "true" : "false"));
    if (live && started) live.textContent = COPY.menu[s];
  };

  const kick = () => {
    if (!raf && frameFn && visible && !disposed) raf = requestAnimationFrame(frameFn);
  };

  const ro = new ResizeObserver(size);
  ro.observe(page);
  ro.observe(stage);

  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting);
    kick();
  });
  io.observe(stage);
  const onVis = () => {
    visible = !document.hidden;
    kick();
  };
  L.on(document, "visibilitychange", onVis);

  // Hash links open at their stop.
  const hashStop = COPY.hashes.indexOf((typeof location !== "undefined" ? location.hash : "").slice(1));

  function start() {
    started = true;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    stage!.prepend(canvas);
    (load ? load() : loadThree(o))
      .then((THREE) => {
        if (disposed) return;
        cleanupGL = build(THREE, canvas);
      })
      .catch(() => {
        el!.classList.add("narrow");
      });
  }

  function build(THREE: ThreeNS, canvas: HTMLCanvasElement): () => void {
    let renderer: T.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      el!.classList.add("narrow");
      return () => {};
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x000000, 0);
    const dpr = Math.min(window.devicePixelRatio || 1, o.card ? 1 : 2);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 3000);
    const disposables: { dispose: () => void }[] = [];
    const keep = <D extends { dispose: () => void }>(d: D): D => {
      disposables.push(d);
      return d;
    };

    /* materials */
    const concrete = keep(new THREE.MeshStandardMaterial({ color: "#D9D4CA", roughness: 0.92, metalness: 0 }));
    const ground = keep(new THREE.MeshStandardMaterial({ color: "#D3CFC0", roughness: 1, metalness: 0 }));
    const glass = keep(new THREE.MeshStandardMaterial({ color: "#59605B", roughness: 0.18, metalness: 0.1, emissive: "#59605B", emissiveIntensity: 0.55 }));
    const rock = keep(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 0 }));
    const leaves = keep(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, metalness: 0, flatShading: true }));

    // Rock bands by world height: 1.5 m of soil, then seeded 3-7 m bands with 0.3 m soft edges.
    const br = rng(41);
    const bounds: number[] = [1.5];
    while (bounds.length < 16) bounds.push(bounds[bounds.length - 1] + 3 + br() * 4);
    const bandCols = ["#BDB3A3", "#A89D8B", "#CFC6B8"].map((c) => new THREE.Color(c));
    const soil = new THREE.Color("#8C7A62");
    rock.onBeforeCompile = (sh) => {
      sh.uniforms.uB = { value: bounds };
      sh.uniforms.uC = { value: bounds.map((_, i) => bandCols[i % 3]) };
      sh.uniforms.uSoil = { value: soil };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vWY;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vWY;\nuniform float uB[16];\nuniform vec3 uC[16];\nuniform vec3 uSoil;")
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\nfloat dd = -vWY; vec3 bc = uSoil;\nfor (int i = 0; i < 16; i++) bc = mix(bc, uC[i], smoothstep(uB[i] - 0.15, uB[i] + 0.15, dd));\ndiffuseColor.rgb = bc;",
        );
    };

    /* water: environment only here, low, no hotspot */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.53, 0.5), side: THREE.BackSide }));
    envScene.add(room);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.5) }));
    panel.position.y = 4.9;
    panel.rotation.x = Math.PI / 2;
    envScene.add(panel);
    const envRT = keep(pmrem.fromScene(envScene, 0.04));
    room.geometry.dispose();
    (room.material as T.Material).dispose();
    panel.geometry.dispose();
    (panel.material as T.Material).dispose();
    pmrem.dispose();

    const water = keep(new THREE.MeshStandardMaterial({ color: o.water || "#4E9E96", roughness: 0.32, metalness: 0, envMap: envRT.texture, envMapIntensity: 0.2 }));
    water.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vR;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvR = length(position.xy) / 27.5;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vR;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.1 * (1.0 - vR);");
    };

    const add = (g: T.BufferGeometry, m: T.Material) => {
      keep(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    /* island */
    const isl = islandParts(THREE);
    add(toGeometry(THREE, [isl.top], false), ground);
    add(toGeometry(THREE, [isl.sides], true), rock);

    /* pool and rim */
    const disc = new THREE.CircleGeometry(27.5, 128);
    const pool = add(disc, water);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.05;
    pool.castShadow = false;
    add(toGeometry(THREE, [sectorBox(27.5, 29.5, 0, 0.8, 0, Math.PI * 2, 160, false)], false), concrete);

    /* arch: the same concrete, plus warm light bounced up from the sunlit court beneath it */
    const archMat = keep(concrete.clone());
    archMat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <lights_fragment_end>",
        // Diffuse fill from a broad source on the ground at the arch's centre: lights the underside and
        // inner legs, never the outer faces, so the stone keeps its form.
        // It fades with height, so the crown stays deeper than the feet.
        "{ vec3 bp = (viewMatrix * vec4(0.0, 2.0, 0.0, 1.0)).xyz; vec3 bv = bp + vViewPosition; vec3 bl = normalize(bv);\n" +
          "  float bh = -dot(bv, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);\n" +
          "  irradiance += vec3(1.0, 0.89, 0.74) * 0.95 * (1.0 - 0.5 * smoothstep(8.0, 72.0, bh)) * smoothstep(0.0, 0.7, dot(normal, bl)); }\n#include <lights_fragment_end>",
      );
    };
    add(toGeometry(THREE, archParts(), false), archMat);

    /* terraces */
    const slabs: Part[] = [];
    const glassParts: Part[] = [];
    const mull: { x: number; y: number; z: number; a: number; h: number }[] = [];
    for (let k = 1; k <= 5; k++) {
      const rin = 36 + 6 * (k - 1);
      const yTop = 4.5 * (k - 1) + 0.6;
      const rg = rin + 6.5;
      const gh = k === 5 ? 3.2 : 3.9;
      slabs.push(sectorBox(rin, 72, yTop - 0.6, yTop, TER_A0, TER_A1, 96, true));
      glassParts.push(sectorBox(rg - 0.05, rg + 0.05, yTop, yTop + gh, TER_A0, TER_A1, 96, false));
      // Sector end walls and a back wall close the interior like a model.
      slabs.push(sectorBox(rg, 72, yTop, yTop + gh, TER_A0, TER_A0 + 0.006, 1, true));
      slabs.push(sectorBox(rg, 72, yTop, yTop + gh, TER_A1 - 0.006, TER_A1, 1, true));
      slabs.push(sectorBox(71.6, 72, yTop, yTop + gh, TER_A0, TER_A1, 64, false));
      if (k === 5) slabs.push(sectorBox(rg, 72, yTop + gh, yTop + gh + 0.6, TER_A0, TER_A1, 96, true));
      const n = Math.floor((rg * (TER_A1 - TER_A0)) / 4);
      for (let i = 0; i <= n; i++) {
        const a = TER_A0 + (i / n) * (TER_A1 - TER_A0);
        mull.push({ x: (rg + 0.12) * Math.cos(a), y: yTop + gh / 2, z: (rg + 0.12) * Math.sin(a), a, h: gh });
      }
    }
    add(toGeometry(THREE, slabs, false), concrete);
    add(toGeometry(THREE, glassParts, false), glass);
    const mullGeo = keep(new THREE.BoxGeometry(0.15, 1, 0.2));
    const mullMesh = new THREE.InstancedMesh(mullGeo, concrete, mull.length);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v3 = new THREE.Vector3();
    const s3 = new THREE.Vector3();
    const yAxis = new THREE.Vector3(0, 1, 0);
    mull.forEach((m, i) => {
      q.setFromAxisAngle(yAxis, -m.a - Math.PI / 2);
      m4.compose(v3.set(m.x, m.y, m.z), q, s3.set(1, m.h, 1));
      mullMesh.setMatrixAt(i, m4);
    });
    mullMesh.castShadow = true;
    mullMesh.receiveShadow = true;
    scene.add(mullMesh);

    /* planting */
    const list = shrubs();
    const ico = keep(new THREE.IcosahedronGeometry(1, 1));
    const bush = new THREE.InstancedMesh(ico, leaves, list.length);
    const greens = ["#7E946A", "#6A8259", "#8FA27A"].map((c) => new THREE.Color(c));
    const tint = new THREE.Color();
    const jr = rng(99);
    list.forEach((s, i) => {
      q.setFromAxisAngle(yAxis, jr() * Math.PI * 2);
      m4.compose(v3.set(s.x, s.y, s.z), q, s3.set(s.r, s.r * s.sy, s.r));
      bush.setMatrixAt(i, m4);
      tint.copy(greens[s.c]).multiplyScalar(0.94 + jr() * 0.1);
      bush.setColorAt(i, tint);
    });
    bush.castShadow = true;
    bush.receiveShadow = true;
    scene.add(bush);

    /* light */
    const sun = new THREE.DirectionalLight("#FFF4E6", 3);
    sun.position.set(-160, 260, 140);
    sun.castShadow = true;
    const sm = o.card ? 2048 : 4096;
    sun.shadow.mapSize.set(sm, sm);
    const sc = sun.shadow.camera;
    sc.left = -170;
    sc.right = 170;
    sc.top = 170;
    sc.bottom = -170;
    sc.near = 50;
    sc.far = 800;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.6;
    scene.add(sun, sun.target);
    scene.add(new THREE.HemisphereLight("#F3EEE4", "#B7AE9C", 1.05));

    /* post: MSAA scene target -> AO (half res) -> composite with tone mapping */
    const depthTex = keep(new THREE.DepthTexture(1, 1));
    const rt = keep(new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: depthTex }));
    const aoRT = keep(new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType, depthBuffer: false }));
    const quadGeo = keep(new THREE.PlaneGeometry(2, 2));
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const aoMat = keep(
      new THREE.ShaderMaterial({
        vertexShader: QUAD_VERT,
        fragmentShader: AO_FRAG,
        uniforms: { tDepth: { value: depthTex }, uInvProj: { value: new THREE.Matrix4() }, uProj: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(1, 1) }, uRadius: { value: 6 } },
        depthTest: false,
        depthWrite: false,
      }),
    );
    aoMat.toneMapped = false;
    const compMat = keep(
      new THREE.ShaderMaterial({
        vertexShader: QUAD_VERT,
        fragmentShader: COMP_FRAG,
        uniforms: { tColor: { value: rt.texture }, tAO: { value: aoRT.texture }, tDepth: { value: depthTex }, uAoRes: { value: new THREE.Vector2(1, 1) }, uStrength: { value: 0.6 }, uInvProj: { value: new THREE.Matrix4() } },
        depthTest: false,
        depthWrite: false,
        transparent: false,
      }),
    );
    const quad = new THREE.Mesh(quadGeo, aoMat);
    const post = new THREE.Scene();
    post.add(quad);

    let W = 0;
    let H = 0;
    const resize = () => {
      const w = stage!.clientWidth;
      const h = stage!.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w;
      H = h;
      renderer.setSize(w, h, false);
      const pw = Math.floor(w * dpr);
      const ph = Math.floor(h * dpr);
      rt.setSize(pw, ph);
      aoRT.setSize(Math.ceil(pw / 2), Math.ceil(ph / 2));
      aoMat.uniforms.uRes.value.set(pw, ph);
      compMat.uniforms.uAoRes.value.set(Math.ceil(pw / 2), Math.ceil(ph / 2));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    /* camera keys */
    const keyQ = KEYS.map((k) => {
      const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...k.pos), new THREE.Vector3(...k.look), new THREE.Vector3(...k.up));
      return new THREE.Quaternion().setFromRotationMatrix(m);
    });
    const curve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal");
    const tgt0 = new THREE.Vector3(...STOP0_TARGET);
    const up0 = new THREE.Vector3(0, 1, 0);
    const p0 = new THREE.Vector3();
    const q0 = new THREE.Quaternion();
    const mtx = new THREE.Matrix4();
    const tmp = new THREE.Vector3();
    const tmpQ = new THREE.Quaternion();
    const K1 = new THREE.Vector3(...KEYS[0].pos);

    const stop0 = (azDeg: number) => {
      const a = (BASE_AZ + azDeg) * deg;
      p0.set(tgt0.x + STOP0_DIST * Math.sin(a) * Math.cos(STOP0_EL), tgt0.y + STOP0_DIST * Math.sin(STOP0_EL), tgt0.z + STOP0_DIST * Math.cos(a) * Math.cos(STOP0_EL));
      mtx.lookAt(p0, tgt0, up0);
      q0.setFromRotationMatrix(mtx);
    };

    const place = (p: number, azDeg: number) => {
      stop0(azDeg);
      let fov: number;
      if (p <= 1) {
        const u = sine(p);
        const cx = 0.3 * p0.x;
        const cz = 0.3 * p0.z;
        const a = (1 - u) * (1 - u);
        const b = 2 * (1 - u) * u;
        const c = u * u;
        camera.position.set(a * p0.x + b * cx + c * K1.x, a * p0.y + b * 320 + c * K1.y, a * p0.z + b * cz + c * K1.z);
        camera.quaternion.slerpQuaternions(q0, keyQ[0], u);
        fov = 28 + 2 * u;
      } else {
        let i = 0;
        while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
        const ka = KEYS[i];
        const kb = KEYS[i + 1];
        const u = clamp((p - ka.p) / (kb.p - ka.p), 0, 1);
        curve.getPoint((i + u) / (KEYS.length - 1), tmp);
        camera.position.copy(tmp);
        const e = sine(u);
        tmpQ.slerpQuaternions(keyQ[i], keyQ[i + 1], e);
        camera.quaternion.copy(tmpQ);
        fov = ka.fov + (kb.fov - ka.fov) * e;
      }
      if (Math.abs(camera.fov - fov) > 1e-4) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    };

    /* drag */
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    const atModel = () => shown < 0.5;
    const onDown = (e: PointerEvent) => {
      if (o.card || !atModel() || e.button !== 0) return;
      dragging = true;
      turn = null;
      lastX = e.clientX;
      lastT = performance.now();
      vel = 0;
      canvas.setPointerCapture(e.pointerId);
      el!.classList.add("grabbing");
      if (o.embedded) page!.focus({ preventScroll: true });
      lastInput = performance.now();
      kick();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const d = (e.clientX - lastX) * 0.25;
      const dt = Math.max(1, now - lastT) / 1000;
      az = clamp(az - d, -35, 35);
      vel = vel * 0.6 + (-d / dt) * 0.4;
      lastX = e.clientX;
      lastT = now;
      lastInput = now;
      kick();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      el!.classList.remove("grabbing");
      if (performance.now() - lastT > 80) vel = 0;
      lastInput = performance.now();
      kick();
    };
    L.on(canvas, "pointerdown", onDown);
    L.on(canvas, "pointermove", onMove);
    L.on(canvas, "pointerup", onUp);
    L.on(canvas, "pointercancel", onUp);

    /* labels */
    const NS = "http://www.w3.org/2000/svg";
    const paths = notes.map(() => {
      const g = document.createElementNS(NS, "g");
      const path = document.createElementNS(NS, "path");
      const dot = document.createElementNS(NS, "circle");
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", INK);
      path.setAttribute("stroke-width", "1");
      dot.setAttribute("r", "2.5");
      dot.setAttribute("fill", "none");
      dot.setAttribute("stroke", INK);
      dot.setAttribute("stroke-width", "1");
      g.append(path, dot);
      leads?.append(g);
      return { path, dot };
    });
    const notePts = COPY.notes.map((n) => new THREE.Vector3(n.point[0], n.point[1], n.point[2]));
    const proj = new THREE.Vector3();

    const drawLeads = (op: number) => {
      if (!leads) return;
      leads.style.opacity = String(op);
      if (op <= 0.001) return;
      const sb = stage!.getBoundingClientRect();
      notes.forEach((n, i) => {
        proj.copy(notePts[i]).project(camera);
        const px = (proj.x * 0.5 + 0.5) * W;
        const py = (-proj.y * 0.5 + 0.5) * H;
        const r = n.getBoundingClientRect();
        const left = r.left - sb.left;
        const right = r.right - sb.left;
        const y = r.top - sb.top + 8.5;
        const fromRight = px > (left + right) / 2;
        const x0 = fromRight ? right + 6 : left - 6;
        const x1 = fromRight ? x0 + 24 : x0 - 24;
        const dx = px - x1;
        const dy = py - y;
        const l = Math.hypot(dx, dy) || 1;
        const ex = px - (dx / l) * 2.5;
        const ey = py - (dy / l) * 2.5;
        paths[i].path.setAttribute("d", `M${x0.toFixed(1)} ${y.toFixed(1)}H${x1.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);
        paths[i].dot.setAttribute("cx", px.toFixed(1));
        paths[i].dot.setAttribute("cy", py.toFixed(1));
      });
    };

    /* frame loop */
    let shown = progress();
    let last = performance.now();
    let settled = 0;
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      resize();
      if (tween) {
        const u = clamp((now - tween.t0) / tween.dur, 0, 1);
        setScroll(tween.from + (tween.to - tween.from) * sine(u));
        if (u >= 1) tween = null;
      }
      const p = progress();
      if (reduced || o.card) shown = p;
      else shown += (p - shown) * (1 - Math.exp(-6 * dt));
      if (Math.abs(p - shown) < 1e-4) shown = p;

      // Turning: drag inertia, arrow turns, idle sway.
      if (!dragging && Math.abs(vel) > 0.01) {
        az = clamp(az + vel * dt, -35, 35);
        vel *= Math.exp(-dt / 0.15);
        if (Math.abs(vel) < 0.05) vel = 0;
      }
      if (turn) {
        const u = clamp((now - turn.t0) / 500, 0, 1);
        az = turn.from + (turn.to - turn.from) * sine(u);
        if (u >= 1) turn = null;
      }
      const idle = !dragging && !turn && vel === 0 && now - lastInput > 2000 && o.sway && !reduced && !o.card;
      swayAmp += ((idle ? 1 : 0) - swayAmp) * (1 - Math.exp(-dt / 1.2));
      if (swayAmp > 0.001) swayT += dt;
      const sway = 3 * Math.sin((swayT * Math.PI * 2) / 14) * swayAmp;
      place(shown, az + sway);

      el!.classList.toggle("grab", !o.card && shown < 0.5);

      // Text: opacity 1 - 2.5 |shown - stop|, drifting up 12 px as it fades.
      stops.forEach((s) => {
        const k = Number(s.dataset.stop);
        const op = clamp(1 - 2.5 * Math.abs(shown - k), 0, 1);
        s.style.opacity = String(op);
        s.style.transform = reduced ? "" : `translateY(${(-12 * (1 - op)).toFixed(1)}px)`;
        s.style.visibility = op <= 0.001 ? "hidden" : "visible";
      });
      const op0 = clamp(1 - 2.5 * shown, 0, 1);
      notes.forEach((n) => {
        n.style.opacity = String(op0);
        n.style.transform = reduced ? "" : `translateY(${(-12 * (1 - op0)).toFixed(1)}px)`;
        n.style.visibility = op0 <= 0.001 ? "hidden" : "visible";
      });
      announce(Math.round(shown));

      // Render: scene -> MSAA target, AO at half size, composite to screen.
      camera.updateMatrixWorld();
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, camera);
      aoMat.uniforms.uProj.value.copy(camera.projectionMatrix);
      aoMat.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
      compMat.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
      quad.material = aoMat;
      renderer.setRenderTarget(aoRT);
      renderer.render(post, quadCam);
      quad.material = compMat;
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(post, quadCam);
      drawLeads(op0);

      const moving = tween || turn || dragging || vel !== 0 || Math.abs(p - shown) > 1e-4 || swayAmp > 0.001 || (o.sway && !reduced && !o.card && shown < 0.5);
      settled = moving ? 0 : settled + 1;
      if ((moving || settled < 3) && visible && !disposed) raf = requestAnimationFrame(loop);
    };
    frameFn = loop;

    if (hashStop > 0 && !o.card) {
      setScroll(hashStop * vh());
      shown = hashStop;
    }
    kick();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      frameFn = null;
      disposables.forEach((d) => d.dispose());
      bush.dispose();
      mullMesh.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }

  size();
  announce(currentStop());
  if (hashStop > 0 && !o.card) setScroll(hashStop * vh());

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    L.off();
    ro.disconnect();
    io.disconnect();
    cleanupGL?.();
  };
}
