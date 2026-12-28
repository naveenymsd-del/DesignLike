/**
 * Iso town: a local-delivery hero built around a living isometric
 * neighbourhood. Vans, cars and people move along the streets (depth-sorted
 * against the buildings as they go), and one switch relights the whole town
 * from afternoon to night: windows come on at random, street lamps glow and
 * headlights sweep ahead of every vehicle.
 */
import { esc, frameLoop, listeners, mixHex, prefersReducedMotion, seeded } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  cta: string;
  accent: string;
  night: boolean;
  traffic: number;
  card: boolean;
  embedded: boolean;
}

const DISPLAY = `"Familjen Grotesk", "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif`;
const SANS = `"Figtree", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

/** Tile half-width, half-height and the screen height of one storey. */
const TW = 32;
const TH = 16;
const ZH = 24;
const N = 10;

function iso(x: number, y: number, z: number): [number, number] {
  return [(x - y) * TW, (x + y) * TH - z * ZH];
}
function pts(list: [number, number][]): string {
  return list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
}

/** The three visible faces of a box, as SVG polygons with face classes t (top), l (left, +y) and r (right, +x). */
function box(x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, cls: string): string {
  const A = iso(x0, y0, z1);
  const B = iso(x1, y0, z1);
  const C = iso(x1, y1, z1);
  const D = iso(x0, y1, z1);
  const Cb = iso(x1, y1, z0);
  const Db = iso(x0, y1, z0);
  const Bb = iso(x1, y0, z0);
  return `<g class="${cls}"><polygon class="l" points="${pts([D, C, Cb, Db])}"/><polygon class="r" points="${pts([B, C, Cb, Bb])}"/><polygon class="t" points="${pts([A, B, C, D])}"/></g>`;
}

/** Window panes on the left (+y) and right (+x) faces of a building. */
function windows(x0: number, y0: number, x1: number, y1: number, floors: number, r: () => number): string {
  let out = "";
  for (let f = 0; f < floors; f++) {
    const z0 = f + 0.3;
    const z1 = f + 0.72;
    for (let i = 0; i < 2; i++) {
      const a = x0 + ((x1 - x0) * (i * 2 + 1)) / 4.6;
      const b = a + (x1 - x0) * 0.26;
      const off = r() > 0.55 ? " off" : "";
      out += `<polygon class="w${off}" points="${pts([iso(a, y1, z1), iso(b, y1, z1), iso(b, y1, z0), iso(a, y1, z0)])}"/>`;
      const c = y0 + ((y1 - y0) * (i * 2 + 1)) / 4.6;
      const d = c + (y1 - y0) * 0.26;
      const off2 = r() > 0.55 ? " off" : "";
      out += `<polygon class="w${off2}" points="${pts([iso(x1, c, z1), iso(x1, d, z1), iso(x1, d, z0), iso(x1, c, z0)])}"/>`;
    }
  }
  return out;
}

function tree(x: number, y: number, s: number): string {
  const [tx, ty] = iso(x, y, 0);
  return `<g class="tree"><ellipse cx="${tx}" cy="${ty}" rx="${9 * s}" ry="${4.5 * s}" class="sh"/><rect x="${tx - 1.5 * s}" y="${ty - 12 * s}" width="${3 * s}" height="${12 * s}" class="trunk"/><circle cx="${tx}" cy="${ty - 18 * s}" r="${10 * s}" class="leaf"/><circle cx="${tx - 3 * s}" cy="${ty - 21 * s}" r="${4.5 * s}" class="leafHi"/></g>`;
}

function lamp(x: number, y: number): string {
  const [lx, ly] = iso(x, y, 0);
  return `<g class="lamp"><circle cx="${lx}" cy="${ly}" r="26" class="pool"/><rect x="${lx - 1}" y="${ly - 30}" width="2" height="30" class="post"/><circle cx="${lx}" cy="${ly - 31}" r="3" class="bulb"/><circle cx="${lx}" cy="${ly - 31}" r="14" class="halo"/></g>`;
}

interface Cell {
  kind: "road" | "building" | "shop" | "park" | "plaza";
  floors: number;
  colour: number;
}

/** The town plan: a road along x = 4 and one along y = 6; everything else is decided per cell from a seed. */
function plan(): Cell[][] {
  const r = seeded(2027);
  const grid: Cell[][] = [];
  for (let x = 0; x < N; x++) {
    grid.push([]);
    for (let y = 0; y < N; y++) {
      let c: Cell;
      if (x === 4 || y === 6) c = { kind: "road", floors: 0, colour: 0 };
      else if ((x === 5 && y > 6) || (y === 7 && x < 4) || (x === 2 && y === 2) || (x === 8 && y === 1)) c = { kind: "park", floors: 0, colour: 0 };
      else if (x === 3 || y === 5) c = { kind: "shop", floors: 1, colour: Math.floor(r() * 4) };
      else c = { kind: "building", floors: 1 + Math.floor(r() * (x + y > 9 ? 2 : 4)), colour: Math.floor(r() * 4) };
      grid[x].push(c);
    }
  }
  grid[6][3] = { kind: "plaza", floors: 0, colour: 0 };
  return grid;
}

/** Static scene items with their painter's-order key (x + y of the cell). */
function scene(): { ground: string; items: { key: number; svg: string }[] } {
  const grid = plan();
  const r = seeded(77);
  const items: { key: number; svg: string }[] = [];
  const g0 = iso(0, 0, 0);
  const g1 = iso(N, 0, 0);
  const g2 = iso(N, N, 0);
  const g3 = iso(0, N, 0);
  const d = 0.9;
  let ground = `<polygon class="slabL" points="${pts([g3, g2, [g2[0], g2[1] + d * ZH], [g3[0], g3[1] + d * ZH]])}"/><polygon class="slabR" points="${pts([g1, g2, [g2[0], g2[1] + d * ZH], [g1[0], g1[1] + d * ZH]])}"/><polygon class="grass" points="${pts([g0, g1, g2, g3])}"/>`;
  // Roads with a dashed centre line, then pavements.
  ground += `<polygon class="road" points="${pts([iso(4, 0, 0), iso(5, 0, 0), iso(5, N, 0), iso(4, N, 0)])}"/>`;
  ground += `<polygon class="road" points="${pts([iso(0, 6, 0), iso(N, 6, 0), iso(N, 7, 0), iso(0, 7, 0)])}"/>`;
  ground += `<polyline class="dash" points="${pts([iso(4.5, 0, 0), iso(4.5, N, 0)])}"/><polyline class="dash" points="${pts([iso(0, 6.5, 0), iso(N, 6.5, 0)])}"/>`;
  ground += `<polygon class="cross" points="${pts([iso(4, 6, 0), iso(5, 6, 0), iso(5, 7, 0), iso(4, 7, 0)])}"/>`;
  for (let i = 0; i < 4; i++) ground += `<polyline class="zebra" points="${pts([iso(4.1 + i * 0.24, 5.72, 0), iso(4.1 + i * 0.24, 5.95, 0)])}"/>`;
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++) {
      const c = grid[x][y];
      const key = x + y;
      const m = 0.1;
      if (c.kind === "park") {
        ground += `<polygon class="park" points="${pts([iso(x + 0.04, y + 0.04, 0), iso(x + 0.96, y + 0.04, 0), iso(x + 0.96, y + 0.96, 0), iso(x + 0.04, y + 0.96, 0)])}"/>`;
        items.push({ key, svg: tree(x + 0.3 + r() * 0.15, y + 0.35, 0.9) + tree(x + 0.68, y + 0.62 + r() * 0.1, 1.05) });
      } else if (c.kind === "plaza") {
        ground += `<polygon class="plaza" points="${pts([iso(x + 0.04, y + 0.04, 0), iso(x + 0.96, y + 0.04, 0), iso(x + 0.96, y + 0.96, 0), iso(x + 0.04, y + 0.96, 0)])}"/>`;
        const [fx, fy] = iso(x + 0.5, y + 0.5, 0);
        items.push({ key, svg: `<g class="fountain"><ellipse cx="${fx}" cy="${fy}" rx="20" ry="10" class="rim"/><ellipse cx="${fx}" cy="${fy - 2}" rx="15" ry="7.5" class="water"/><rect x="${fx - 1.5}" y="${fy - 16}" width="3" height="14" class="rim"/></g>` });
      } else if (c.kind === "shop") {
        const x0 = x + m;
        const y0 = y + m;
        const x1 = x + 1 - m;
        const y1 = y + 1 - m;
        let s = box(x0, y0, x1, y1, 0, 1.15, `bld b${c.colour}`);
        // Striped awning over the shopfront on whichever face looks onto the road.
        const onX = x === 3;
        const aw: [number, number][] = onX
          ? [iso(x1, y0 + 0.08, 0.78), iso(x1, y1 - 0.08, 0.78), iso(x1 + 0.2, y1 - 0.08, 0.55), iso(x1 + 0.2, y0 + 0.08, 0.55)]
          : [iso(x0 + 0.08, y1, 0.78), iso(x1 - 0.08, y1, 0.78), iso(x1 - 0.08, y1 + 0.2, 0.55), iso(x0 + 0.08, y1 + 0.2, 0.55)];
        s += onX
          ? `<polygon class="w" points="${pts([iso(x1, y0 + 0.15, 0.62), iso(x1, y1 - 0.15, 0.62), iso(x1, y1 - 0.15, 0.12), iso(x1, y0 + 0.15, 0.12)])}"/>`
          : `<polygon class="w" points="${pts([iso(x0 + 0.15, y1, 0.62), iso(x1 - 0.15, y1, 0.62), iso(x1 - 0.15, y1, 0.12), iso(x0 + 0.15, y1, 0.12)])}"/>`;
        s += `<polygon class="awning a${c.colour % 2}" points="${pts(aw)}"/>`;
        items.push({ key, svg: s });
      } else if (c.kind === "building") {
        const x0 = x + m;
        const y0 = y + m;
        const x1 = x + 1 - m;
        const y1 = y + 1 - m;
        let s = box(x0, y0, x1, y1, 0, c.floors, `bld b${c.colour}`);
        s += windows(x0, y0, x1, y1, c.floors, r);
        if (c.floors >= 3 && r() > 0.4) s += box(x0 + 0.5, y0 + 0.15, x0 + 0.72, y0 + 0.37, c.floors, c.floors + 0.35, "bld tank");
        else if (r() > 0.5) s += box(x0 + 0.15, y0 + 0.5, x0 + 0.4, y0 + 0.7, c.floors, c.floors + 0.14, "bld unit");
        items.push({ key, svg: s });
      }
    }
  for (const [lx, ly] of [
    [3.92, 1.5],
    [3.92, 4.2],
    [5.08, 8.6],
    [1.6, 5.94],
    [8.2, 5.94],
    [7, 7.06],
  ])
    items.push({ key: Math.floor(lx) + Math.floor(ly) + 0.9, svg: lamp(lx, ly) });
  return { ground, items: items.sort((a, b) => a.key - b.key) };
}

interface Mover {
  el: SVGGElement;
  axis: "x" | "y";
  lane: number;
  dir: 1 | -1;
  pos: number;
  speed: number;
  key: number;
}

function vehicle(axis: "x" | "y", kind: number, accent: string): string {
  // Built around (0,0): a body box and a cabin, with headlight cones for the night.
  const len = kind === 0 ? 0.7 : 0.56;
  const wid = 0.32;
  const [hx, hy] = axis === "y" ? [wid / 2, len / 2] : [len / 2, wid / 2];
  const body = box(-hx, -hy, hx, hy, 0.02, 0.3, `car k${kind}`);
  const cab = axis === "y" ? box(-hx * 0.85, kind === 0 ? hy * 0.25 : -hy * 0.4, hx * 0.85, hy * 0.85, 0.3, 0.5, `car k${kind} cab`) : box(kind === 0 ? hx * 0.25 : -hx * 0.4, -hy * 0.85, hx * 0.85, hy * 0.85, 0.3, 0.5, `car k${kind} cab`);
  const tip = axis === "y" ? iso(0, hy, 0.12) : iso(hx, 0, 0.12);
  const far = axis === "y" ? [iso(-0.22, hy + 0.9, 0), iso(0.22, hy + 0.9, 0)] : [iso(hx + 0.9, -0.22, 0), iso(hx + 0.9, 0.22, 0)];
  const beam = `<polygon class="beam" points="${pts([tip, far[0], far[1]])}"/>`;
  const stripe = kind === 0 ? `<polygon style="fill:${accent}" points="${pts(axis === "y" ? [iso(hx, -hy, 0.22), iso(hx, hy * 0.2, 0.22), iso(hx, hy * 0.2, 0.14), iso(hx, -hy, 0.14)] : [iso(-hx, hy, 0.22), iso(hx * 0.2, hy, 0.22), iso(hx * 0.2, hy, 0.14), iso(-hx, hy, 0.14)])}"/>` : "";
  const [sx, sy] = iso(0, 0, 0);
  return `<g class="veh"><g class="fwd">${beam}</g><ellipse cx="${sx}" cy="${sy + 2}" rx="${TW * 0.5}" ry="${TH * 0.45}" class="sh"/>${body}${cab}${stripe}</g>`;
}

function person(c: number): string {
  return `<g class="ppl"><ellipse cx="0" cy="1" rx="3" ry="1.5" class="sh"/><rect x="-2" y="-9" width="4" height="8" rx="2" class="p${c}"/><circle cx="0" cy="-11.5" r="2.4" class="skin"/></g>`;
}

const R = ".dl-it";

function css(o: Opts): string {
  const day = ["#f28c6b", "#f6d58e", "#7fb8a4", "#e9e2d3"];
  const night = ["#5a4660", "#5d5a6e", "#33536a", "#4a5064"];
  const faces = day
    .map((c, i) => {
      const n = night[i];
      return `--b${i}t:${mixHex(c, "#ffffff", 0.18)};--b${i}l:${c};--b${i}r:${mixHex(c, "#2b2140", 0.22)};--n${i}t:${mixHex(n, "#ffffff", 0.1)};--n${i}l:${n};--n${i}r:${mixHex(n, "#000000", 0.3)};`;
    })
    .join("");
  const faceRules = [0, 1, 2, 3].map((i) => `${R} .b${i} .t{fill:var(--b${i}t)}${R} .b${i} .l{fill:var(--b${i}l)}${R} .b${i} .r{fill:var(--b${i}r)}${R}.is-night .b${i} .t{fill:var(--n${i}t)}${R}.is-night .b${i} .l{fill:var(--n${i}l)}${R}.is-night .b${i} .r{fill:var(--n${i}r)}`).join("\n");
  return `
${R}{${faces}--accent:${o.accent};position:absolute;inset:0;overflow:hidden;container-type:size;color:#17202a;font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate;background:#f3ead9}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .it-sky,${R} .it-night{position:absolute;inset:0;transition:opacity 1.4s ease}
${R} .it-sky{background:radial-gradient(90% 70% at 72% 60%,#fbf4e6 0%,#f3ead9 50%,#e6eee4 100%)}
${R} .it-night{opacity:0;background:radial-gradient(90% 70% at 72% 60%,#22385a 0%,#14223a 55%,#0c1526 100%)}
${R} .it-stars{position:absolute;inset:0;opacity:0;transition:opacity 1.6s ease .4s}
${R} .it-stars i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;box-shadow:0 0 6px rgba(255,255,255,.8)}
${R}.is-night .it-night,${R}.is-night .it-stars{opacity:1}
${R} .it-town{position:absolute;z-index:2;right:clamp(-40px,-1cqi,0px);top:50%;width:min(66cqi,124cqh);transform:translateY(-46%);will-change:transform}
${R} .it-town svg{display:block;width:100%;height:auto;overflow:visible}
${R} polygon,${R} rect,${R} circle,${R} ellipse,${R} polyline{transition:fill 1.4s ease,opacity 1.4s ease,stroke 1.4s ease}
${R} .grass{fill:#cfe3cc}${R}.is-night .grass{fill:#1f3b3a}
${R} .slabL{fill:#b48e6a}${R} .slabR{fill:#946f52}${R}.is-night .slabL{fill:#3a2f35}${R}.is-night .slabR{fill:#2a2229}
${R} .road,${R} .cross{fill:#5d6573}${R}.is-night .road,${R}.is-night .cross{fill:#283041}
${R} .dash{fill:none;stroke:#f6eed9;stroke-width:1.4;stroke-dasharray:7 9;opacity:.8}
${R} .zebra{fill:none;stroke:#f6eed9;stroke-width:3;opacity:.85}
${R} .park{fill:#9fcb8f}${R}.is-night .park{fill:#24493f}
${R} .plaza{fill:#efe2c8}${R}.is-night .plaza{fill:#3b3a45}
${R} .rim{fill:#dccfb4}${R} .water{fill:#8ccbd6}${R}.is-night .rim{fill:#575566}${R}.is-night .water{fill:#3c6f86}
${R} .sh{fill:rgba(30,40,30,.18)}
${R} .trunk{fill:#8a5a3c}${R} .leaf{fill:#5f9a62}${R} .leafHi{fill:#86bb7f}
${R}.is-night .trunk{fill:#3a2c2a}${R}.is-night .leaf{fill:#1f4a3c}${R}.is-night .leafHi{fill:#2b5d4a}
${faceRules}
${R} .tank .t{fill:#c9c1b2}${R} .tank .l{fill:#a99f8e}${R} .tank .r{fill:#8c8272}
${R} .unit .t{fill:#e5e1da}${R} .unit .l{fill:#c5c0b7}${R} .unit .r{fill:#a8a298}
${R}.is-night .tank .t,${R}.is-night .unit .t{fill:#4c4f5e}${R}.is-night .tank .l,${R}.is-night .unit .l{fill:#3b3d4a}${R}.is-night .tank .r,${R}.is-night .unit .r{fill:#2d2f3a}
${R} .w{fill:#b8dbe6;opacity:.85}
${R}.is-night .w{fill:#ffd37a;opacity:1}
${R}.is-night .w.off{fill:#1d2333;opacity:.9}
${R} .awning.a0{fill:var(--accent)}${R} .awning.a1{fill:#fbf6ea}
${R}.is-night .awning.a1{fill:#7d7a8c}
${R} .post{fill:#4b4f5c}${R} .bulb{fill:#efe8d6}${R}.is-night .bulb{fill:#fff1c2}
${R} .halo,${R} .pool{fill:#ffd88a;opacity:0}
${R}.is-night .halo{opacity:.35}${R}.is-night .pool{opacity:.22}
${R} .car .t{fill:#f6f1e7}${R} .car .l{fill:#ddd5c6}${R} .car .r{fill:#bdb4a3}
${R} .car.k1 .t{fill:#f6c453}${R} .car.k1 .l{fill:#e3a93a}${R} .car.k1 .r{fill:#c38a26}
${R} .car.k2 .t{fill:#5fa3a0}${R} .car.k2 .l{fill:#44847f}${R} .car.k2 .r{fill:#336763}
${R} .cab .t{fill:#bfe0ea!important}
${R}.is-night .car .t{fill:#8d8a99}${R}.is-night .car .l{fill:#6d6a7b}${R}.is-night .car .r{fill:#565364}
${R}.is-night .cab .t{fill:#ffe3a0!important}
${R} .beam{fill:#fff3c4;opacity:0}${R}.is-night .beam{opacity:.32}
${R} .p0{fill:#e4572e}${R} .p1{fill:#2c5e8f}${R} .p2{fill:#f0b23b}${R} .p3{fill:#3e7d5a}${R} .skin{fill:#c9906a}
${R}.is-night .p0,${R}.is-night .p1,${R}.is-night .p2,${R}.is-night .p3{fill:#5b5870}
${R} .it-nav{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .it-brand{display:inline-flex;align-items:center;gap:10px;font:700 19px/1 ${DISPLAY};letter-spacing:-.02em}
${R} .it-brand svg{width:24px;height:24px}
${R} .it-links{display:flex;gap:26px;margin-left:auto;font:500 15px/1 ${SANS};opacity:.78}
${R} .it-links a{padding:8px 0;transition:opacity .2s}
${R} .it-links a:hover{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}
${R} .it-copy{position:absolute;z-index:5;left:clamp(20px,5cqi,80px);top:50%;transform:translateY(-52%);max-width:min(520px,38cqi)}
${R} h1{margin:0;font:700 clamp(38px,4.6cqi,72px)/1 ${DISPLAY};letter-spacing:-.04em;text-wrap:balance}
${R} .it-sub{margin:20px 0 0;max-width:36ch;font:400 clamp(15px,1.2cqi,18px)/1.55 ${SANS};opacity:.82;text-wrap:pretty}
${R} .it-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:14px 16px;margin-top:30px}
${R} .it-btn{display:inline-flex;align-items:center;gap:10px;padding:15px 22px;border-radius:12px;background:var(--accent);color:#fff;font:600 15px/1 ${SANS};box-shadow:0 1px 0 rgba(255,255,255,.35) inset,0 10px 22px -10px var(--accent);transition:transform .35s cubic-bezier(.3,1.6,.5,1),box-shadow .35s}
${R} .it-btn:hover{transform:translateY(-3px);box-shadow:0 1px 0 rgba(255,255,255,.35) inset,0 18px 28px -12px var(--accent)}
${R} .it-btn:active{transform:translateY(1px) scale(.98)}
${R} .it-btn svg{width:18px;height:18px}
${R} .it-switch{display:inline-flex;align-items:center;gap:12px;padding:6px 16px 6px 6px;min-height:48px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:600 14px/1 ${SANS};cursor:pointer}
${R} .it-track{position:relative;width:58px;height:34px;border-radius:999px;background:#f6d58e;transition:background .6s}
${R} .it-knob{position:absolute;left:3px;top:3px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25);transition:transform .55s cubic-bezier(.3,1.6,.5,1);display:grid;place-items:center}
${R} .it-knob svg{width:18px;height:18px}
${R} .it-knob .moon{display:none}
${R}.is-night .it-track{background:#33466b}
${R}.is-night .it-knob{transform:translateX(24px)}
${R}.is-night .it-knob .sun{display:none}${R}.is-night .it-knob .moon{display:block}
${R} .it-switch:hover .it-knob{box-shadow:0 3px 10px rgba(0,0,0,.35)}
${R}.is-night{color:#f3efe6}
${R} .it-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:2.5px solid currentColor;outline-offset:4px;border-radius:12px}
${R}.still *{transition:none!important}
@container (max-width:760px){
  ${R} .it-links{display:none}
  ${R} .it-copy{top:80px;transform:none;right:20px;max-width:none}
  ${R} h1{font-size:clamp(32px,9.6cqi,46px)}
  ${R} .it-sub{font-size:15px;margin-top:12px}
  ${R} .it-ctas{margin-top:20px}
  ${R} .it-town{top:auto;bottom:max(2cqh,calc((100cqh - 370px - min(124cqi,64cqh)*.714)/2));right:50%;width:min(124cqi,64cqh);transform:translateX(50%)}
}
`;
}

export function markup(o: Opts): string {
  const { ground, items } = scene();
  const stars = Array.from({ length: 40 }, (_, i) => {
    const r = seeded(i * 31 + 5);
    return `<i style="left:${(r() * 100).toFixed(1)}%;top:${(r() * 70).toFixed(1)}%;opacity:${(0.35 + r() * 0.65).toFixed(2)}"></i>`;
  }).join("");
  const world = items.map((it) => `<g data-k="${it.key}">${it.svg}</g>`).join("");
  return `<div class="dl-it${o.night ? " is-night" : ""}">
<style>${css(o)}</style>
<div class="it-sky" aria-hidden="true"></div><div class="it-night" aria-hidden="true"></div><div class="it-stars" aria-hidden="true">${stars}</div>
<div class="it-town" aria-hidden="true"><svg viewBox="-350 -150 700 500" focusable="false"><g class="ground">${ground}</g><g class="world">${world}</g></svg></div>
<header class="it-nav">
<a class="it-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z" fill="var(--accent)"/><path d="M12 12 21 7M12 12v10M12 12 3 7" stroke="#fff" stroke-width="1.4" opacity=".7"/></svg>${esc(o.brand)}</a>
<nav class="it-links" aria-label="Primary"><a href="#">For shops</a><a href="#">Riders</a><a href="#">Coverage</a></nav>
</header>
<div class="it-copy">
<h1>${esc(o.headline)}</h1>
<p class="it-sub">Same-afternoon delivery from the bakery, the bike shop and the bookshop on your street, by riders who live round the corner.</p>
<div class="it-ctas"><a class="it-btn" href="#">${esc(o.cta)}<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 16s5-4.6 5-8.5A5 5 0 0 0 4 7.5C4 11.4 9 16 9 16Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="7.5" r="1.8" fill="currentColor"/></svg></a><button class="it-switch" type="button" aria-pressed="${o.night ? "true" : "false"}" data-toggle><span class="it-track" aria-hidden="true"><span class="it-knob"><svg class="sun" viewBox="0 0 18 18"><circle cx="9" cy="9" r="3.6" fill="#f0a93b"/><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.7 3.7l1.4 1.4M12.9 12.9l1.4 1.4M3.7 14.3l1.4-1.4M12.9 5.1l1.4-1.4" stroke="#f0a93b" stroke-width="1.5" stroke-linecap="round"/></svg><svg class="moon" viewBox="0 0 18 18"><path d="M12.5 12.8A6 6 0 0 1 7 3.2a6 6 0 1 0 5.5 9.6Z" fill="#33466b"/></svg></span></span>Night shift</button></div>
</div>
<p class="it-sr" aria-live="polite" data-live></p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-it");
  const world = el?.querySelector<SVGGElement>(".world");
  if (!el || !world) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const L = listeners();
  const town = el.querySelector<HTMLElement>(".it-town");
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const toggle = el.querySelector<HTMLButtonElement>("[data-toggle]");
  const NS = "http://www.w3.org/2000/svg";
  const keys = new Map<Element, number>();
  for (const child of Array.from(world.children)) keys.set(child, Number((child as SVGGElement).dataset.k));

  const r = seeded(11);
  const count = Math.max(2, Math.min(8, Math.round(o.traffic)));
  const movers: Mover[] = [];
  const add = (svg: string, axis: "x" | "y", lane: number, dir: 1 | -1, speed: number, pos: number) => {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = svg;
    world.appendChild(g);
    const m: Mover = { el: g, axis, lane, dir, pos, speed, key: -1 };
    movers.push(m);
    return m;
  };
  const lanes: [("x" | "y"), number, 1 | -1][] = [
    ["y", 4.3, 1],
    ["y", 4.7, -1],
    ["x", 6.3, -1],
    ["x", 6.7, 1],
  ];
  for (let i = 0; i < count; i++) {
    const [axis, lane, dir] = lanes[i % 4];
    const m = add(vehicle(axis, i % 3, o.accent), axis, lane, dir, 0.9 + r() * 0.5, r() * N);
    if (dir < 0) {
      const fwd = m.el.querySelector<SVGGElement>(".fwd");
      // Mirror the headlight beam to point the way the vehicle travels.
      if (fwd) fwd.setAttribute("transform", "rotate(180)");
    }
  }
  const walkLanes: [("x" | "y"), number][] = [
    ["y", 4.06],
    ["y", 4.94],
    ["x", 6.06],
    ["x", 6.94],
  ];
  for (let i = 0; i < 10; i++) {
    const [axis, lane] = walkLanes[i % 4];
    add(person(i % 4), axis, lane, r() > 0.5 ? 1 : -1, 0.18 + r() * 0.12, r() * N);
  }

  const place = (m: Mover) => {
    const x = m.axis === "y" ? m.lane : m.pos;
    const y = m.axis === "y" ? m.pos : m.lane;
    const [sx, sy] = iso(x, y, 0);
    m.el.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
    const edge = Math.min(m.pos + 0.2, N + 0.2 - m.pos);
    m.el.style.opacity = String(Math.max(0, Math.min(1, edge * 1.6)));
    const key = Math.floor(x) + Math.floor(y) + 0.5;
    if (key !== m.key) {
      m.key = key;
      keys.set(m.el, key);
      // Painter's order: insert before the first item that sits further forward.
      let before: Element | null = null;
      for (const child of Array.from(world.children)) {
        if (child === m.el) continue;
        if ((keys.get(child) ?? 0) > key) {
          before = child;
          break;
        }
      }
      world.insertBefore(m.el, before);
    }
  };
  movers.forEach(place);

  const setNight = (night: boolean, announce: boolean) => {
    el.classList.toggle("is-night", night);
    toggle?.setAttribute("aria-pressed", night ? "true" : "false");
    if (announce && liveRegion) liveRegion.textContent = night ? "Night: windows and street lamps are on." : "Afternoon: the town is back in daylight.";
  };
  if (toggle) L.on(toggle, "click", () => setNight(!el.classList.contains("is-night"), true));

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const b = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - b.left) / b.width) * 2 - 1;
    pointer.ty = ((e.clientY - b.top) / b.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
  });
  const narrow = () => el.clientWidth < 760;

  let cardT = 0;
  const loop = frameLoop(
    el,
    (_time, dt) => {
      for (const m of movers) {
        m.pos += m.dir * m.speed * dt;
        if (m.pos > N + 0.3) m.pos = -0.3;
        if (m.pos < -0.3) m.pos = N + 0.3;
        place(m);
      }
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      if (town) town.style.transform = narrow() ? "" : `translate(${(pointer.x * -10).toFixed(2)}px, calc(-46% + ${(pointer.y * -6).toFixed(2)}px))`;
      if (o.card) {
        cardT += dt;
        if (cardT > 4.5) {
          cardT = 0;
          setNight(!el.classList.contains("is-night"), false);
        }
      }
    },
    reduced,
    0,
  );

  return () => {
    loop.stop();
    L.off();
    for (const m of movers) m.el.remove();
  };
}
