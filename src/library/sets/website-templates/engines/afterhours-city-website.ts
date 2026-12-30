/**
 * Afterhours city website: a one-screen city guide where the map is a toy.
 * One cut block of a city (100 x 100 units, generated from a fixed seed) floats
 * on a flat page colour. On load it builds itself: the block slides up, the
 * buildings rise from the edges inward and the tallest towers shoot up last,
 * through the giant title. Turning the city is the clock: one full turn is one
 * day, so the sunlight, the lit windows and the page colour all follow the
 * angle. Hover a district and its lights come on; click and the camera dives
 * down over its street and opens the place's card.
 *
 * three.js is loaded as an ES module at runtime (jsDelivr in the product, a
 * self-hosted copy in the DesignLike preview), so the page needs no build step.
 */
import type * as T from "three";
import { baseCss, boot, esc, shell, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  title: string;
  hint: string;
  accent: string;
}

/** No photos: the whole city is generated in code. */
export const PHOTOS: string[] = [];

type ThreeNS = typeof import("three");

/** three.js release the page loads (an ES module build). */
const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.188.0/+esm";

interface Place {
  name: string;
  hour: number;
  line: string;
  facts: [string, string][];
  /** Anchor on the block (0..100, origin at the north-west corner). */
  at: [number, number];
}

const PLACES: Place[] = [
  { name: "The Span", hour: 18.5833, line: "Cross on foot as the sun drops behind you.", facts: [["Go for", "The last light on the cables"], ["Stay for", "The skyline switching on"], ["Bring", "A jacket, whatever the season"]], at: [86, 92] },
  { name: "Rowing Lake", hour: 8, line: "Boats at dawn, joggers by eight, picnics by noon.", facts: [["Go for", "The quiet paths"], ["Stay for", "A rowboat for an hour"], ["Bring", "A takeaway coffee"]], at: [30, 25] },
  { name: "Old Quarter", hour: 14, line: "Brick lanes, slow cafés and long afternoons.", facts: [["Go for", "The shady side of the lane"], ["Stay for", "Dessert, then another"], ["Bring", "An empty afternoon"]], at: [20, 65] },
  { name: "Marquee Street", hour: 21, line: "Signs blazing, doors open, queues round the corner.", facts: [["Go for", "The opening crowd"], ["Stay for", "The encore"], ["Bring", "Your ticket, and patience"]], at: [55, 50] },
  { name: "Lantern Lane", hour: 2, line: "Past two and the woks are still roaring.", facts: [["Go for", "Dumplings"], ["Stay for", "A second bowl"], ["Bring", "Small change"]], at: [80, 30] },
];

const CLOCK_LINES: [number, string][] = [
  [0, "Last trains pull out. Nobody hurries."],
  [2, "Only the kitchens are still awake."],
  [4.5, "Bakers, night shifts and early flights."],
  [6.5, "Sunrise lands on the tallest roofs first."],
  [9, "Every lift in the city is full."],
  [12, "Lunch queues out of every door."],
  [15, "The brick holds the afternoon heat."],
  [17.5, "The river turns copper."],
  [19.5, "The windows light up, floor by floor."],
  [21, "The marquees outshine the street lamps."],
  [23, "Still nobody wants to go home."],
];

const BG_KEYS: [number, string][] = [
  [0, "#1F2C47"], [3, "#1A253D"], [5.2, "#3F4C6C"], [6.6, "#B3908C"], [8, "#A7B8C4"], [11, "#9FBACB"], [14, "#9BB6C8"],
  [17, "#C4AB8B"], [18.7, "#B07F69"], [20, "#5F7F9C"], [21.3, "#31466A"], [24, "#1F2C47"],
];

const SUN_KEYS: [number, string, number][] = [
  [0, "#4a5c92", 0.22], [5, "#5d6c9c", 0.3], [6.5, "#ffb79a", 0.9], [8, "#fff1de", 2.1], [12, "#ffffff", 2.5], [17, "#ffdfc0", 2.2],
  [18.67, "#f2a3a0", 1.25], [20, "#6d7db0", 0.42], [24, "#4a5c92", 0.22],
];

const INK = "#15181D";
const FACADES = ["#8A5A44", "#A06B52", "#B9A58A", "#C9C2B5", "#7E8288", "#5E6670"];
const BOARDS = ["#ff3d6e", "#25c9ff", "#ffb81c", "#8c5bff", "#33e39a", "#ff6b2b"];

/* ------------------------------------------------------------------ markup */

const CSS = `${baseCss(".wt-ah")}
.wt-ah{--bg:#5F7F9C;--ink:#ffffff;--acc:#F7B21A;--ttl:#ffffff;font-family:Figtree,${STACK.sans};color:var(--ink)}
.wt-ah .wt-page{height:var(--vh,100vh);overflow:hidden;background:var(--bg)}
.wt-ah.emb .wt-page{overflow:hidden}
.wt-ah .ah-ttl{position:absolute;left:50%;top:2%;z-index:0;margin:0;transform:translateX(-50%);white-space:nowrap;font-family:Archivo,${STACK.condensed};font-weight:800;font-stretch:125%;font-size:12vw;line-height:.8;letter-spacing:-.01em;color:var(--ttl);overflow:hidden;padding:.02em .02em .06em;transition:opacity .3s}
.wt-ah .ah-ttl .l{display:inline-block}
.wt-ah.anim .ah-ttl .l{transform:translateY(112%)}
.wt-ah.anim.is-in .ah-ttl .l{transform:none;transition:transform .5s cubic-bezier(.2,.8,.2,1) calc(var(--i)*.06s)}
.wt-ah .ah-stage{position:absolute;inset:0;z-index:1;outline:none}
.wt-ah .ah-stage canvas{display:block;width:100%;height:100%}
.wt-ah .ah-stage:focus-visible{outline:2px solid var(--acc);outline-offset:-6px}
.wt-ah.hot .ah-stage{cursor:pointer}
.wt-ah.drag .ah-stage{cursor:grabbing}
.wt-ah .ah-ui{transition:opacity .3s}
.wt-ah .ah-clock{position:absolute;left:40px;bottom:56px;z-index:2;pointer-events:none}
.wt-ah .ah-time{display:flex;align-items:baseline;gap:6px;font-family:Archivo,${STACK.condensed};font-weight:700;font-stretch:75%;font-size:76px;line-height:.9;font-variant-numeric:tabular-nums}
.wt-ah .ah-time small{font-size:28px;font-weight:700}
.wt-ah .ah-line{margin-top:8px;font-size:15px;font-weight:500;max-width:340px}
.wt-ah .ah-hint{position:absolute;right:40px;bottom:56px;z-index:2;margin:0;font-size:13px;font-weight:500;line-height:1.4;text-align:right;white-space:pre-line;pointer-events:none}
.wt-ah .ah-ruler{position:absolute;left:0;right:0;bottom:0;height:44px;z-index:2;touch-action:none;cursor:ew-resize}
.wt-ah .ah-ruler canvas{display:block;width:100%;height:100%}
.wt-ah .ah-lbls{position:absolute;inset:0;z-index:3;pointer-events:none}
.wt-ah .ah-lb{position:absolute;left:0;top:0;display:block;pointer-events:auto;text-align:left;background:${INK};color:#fff;border-radius:3px;padding:6px 9px 6px;white-space:nowrap;opacity:0;transform-origin:50% 100%;will-change:transform;transition:background-color .15s,color .15s}
.wt-ah .ah-lb b{display:block;font-size:12px;font-weight:600;line-height:1.2}
.wt-ah .ah-lb i{display:block;font-style:normal;font-size:11px;opacity:.7;line-height:1.3}
.wt-ah .ah-lb span{display:none;max-width:220px;white-space:normal;font-size:12px;font-weight:500;line-height:1.35;margin-top:3px}
.wt-ah .ah-lb.on{background:var(--acc);color:${INK}}
.wt-ah .ah-lb.on span{display:block}
.wt-ah .ah-lb:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.wt-ah.dived .ah-ui,.wt-ah.dived .ah-ttl,.wt-ah.dived .ah-lbls{opacity:0;pointer-events:none}
.wt-ah .ah-card{position:absolute;left:40px;bottom:40px;z-index:4;width:360px;max-width:calc(100% - 32px);padding:24px;border-radius:3px;background:${INK};color:#fff;opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .35s,transform .35s,visibility 0s .35s}
.wt-ah.landed .ah-card{opacity:1;visibility:visible;transform:none;transition:opacity .35s,transform .35s}
.wt-ah .ah-card .hr{font-size:13px;font-weight:600;color:var(--acc)}
.wt-ah .ah-card h2{margin:4px 0 8px;font-family:Archivo,${STACK.condensed};font-weight:800;font-size:36px;line-height:1;outline:none}
.wt-ah .ah-card p{font-size:14px;font-weight:500;opacity:.8;line-height:1.45}
.wt-ah .ah-card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:16px 0 20px;font-size:12px}
.wt-ah .ah-card dt{opacity:.55}
.wt-ah .ah-card dd{opacity:.9}
.wt-ah .ah-card .acts{display:flex;flex-wrap:wrap;gap:8px}
.wt-ah .ah-card button{font-size:13px;font-weight:600;padding:10px 14px;border-radius:3px;border:1px solid #fff}
.wt-ah .ah-card button.next{background:var(--acc);border-color:var(--acc);color:${INK}}
.wt-ah .ah-card button:hover{filter:brightness(1.08)}
.wt-ah .ah-card button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.wt-ah .ah-card button.back:focus-visible{outline-color:#fff}
.wt-ah .ah-nogl{display:none;position:absolute;left:40px;bottom:56px;z-index:2;max-width:380px;font-size:15px;font-weight:500}
.wt-ah.nogl .ah-nogl{display:block}
.wt-ah.nogl .ah-ui,.wt-ah.nogl .ah-lbls,.wt-ah.nogl .ah-stage{display:none}
@container (max-width:720px){
.wt-ah .ah-clock{left:20px;bottom:52px}
.wt-ah .ah-time{font-size:52px}
.wt-ah .ah-time small{font-size:20px}
.wt-ah .ah-line{font-size:13px;max-width:60vw}
.wt-ah .ah-hint{right:20px;font-size:12px}
.wt-ah .ah-card{left:16px;bottom:16px;padding:18px}
.wt-ah .ah-card h2{font-size:28px}
}
`;

export function markup(o: Opts): string {
  const title = (o.title || "AFTERHOURS").trim().toUpperCase().slice(0, 14) || "AFTERHOURS";
  const letters = Array.from(title)
    .map((c, i) => `<span class="l" style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`)
    .join("");
  const labels = PLACES.map(
    (p, i) => `<button type="button" class="ah-lb" data-place="${i}" aria-label="${esc(p.name)}, ${esc(fmtHour(p.hour))}. Fly to this place"><b>${esc(p.name)}</b><i>${esc(fmtHour(p.hour))}</i><span>${esc(p.line)}</span></button>`,
  ).join("");
  const body = `
<h1 class="ah-ttl" aria-label="${esc(title)}" data-ttl>${letters}</h1>
<div class="ah-stage" data-stage tabindex="0" role="slider" aria-label="Time of day. Turn the city block with the left and right arrow keys, or drag it: one full turn is one day" aria-valuemin="0" aria-valuemax="24" aria-valuenow="20" aria-valuetext="8:00 PM"></div>
<div class="ah-lbls" data-lbls>${labels}</div>
<div class="ah-ui">
<div class="ah-clock"><div class="ah-time"><span data-time>8:00</span><small data-ampm>PM</small></div><p class="ah-line" data-line>${esc(CLOCK_LINES[8][1])}</p></div>
<p class="ah-hint">${esc(o.hint || "Drag to turn the city.\nOne turn is one day.")}</p>
<div class="ah-ruler" data-ruler aria-hidden="true"><canvas></canvas></div>
</div>
<p class="ah-nogl">This city is drawn live with WebGL, which this browser has turned off. Open the page in a current browser to turn it.</p>
<section class="ah-card" data-card aria-labelledby="ah-card-h" aria-hidden="true">
<p class="hr" data-c-hour></p>
<h2 id="ah-card-h" tabindex="-1" data-c-name></h2>
<p data-c-line></p>
<dl data-c-facts></dl>
<div class="acts"><button type="button" class="next" data-next>Next</button><button type="button" class="back" data-back>Back to the city</button></div>
</section>
<p class="sr" aria-live="polite" data-live></p>`;
  const vars = `--acc:${esc(o.accent || "#F7B21A")}`;
  return shell(o, "wt-ah", vars, CSS, "fashion-label-website.css", body, "");
}

/* ------------------------------------------------------------------ helpers */

function fmtHour(h: number): string {
  const hh = ((h % 24) + 24) % 24;
  let H = Math.floor(hh);
  let M = Math.round((hh - H) * 60);
  if (M === 60) {
    M = 0;
    H = (H + 1) % 24;
  }
  const pm = H >= 12;
  const h12 = H % 12 === 0 ? 12 : H % 12;
  return `${h12}:${String(M).padStart(2, "0")} ${pm ? "PM" : "AM"}`;
}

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

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

/** cubic-bezier(x1, y1, x2, y2) easing, solved by bisection. */
function bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const c = (a: number, b: number, t: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      if (c(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return c(y1, y2, t);
  };
}

function hex(h: string): [number, number, number] {
  const v = parseInt(h.replace("#", ""), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/** Samples hour-keyed colours (linear blend in sRGB, wrapping at 24). */
function keyed(keys: [number, string][], h: number): [number, number, number] {
  for (let i = 0; i < keys.length - 1; i++) {
    const [h0, c0] = keys[i];
    const [h1, c1] = keys[i + 1];
    if (h >= h0 && h <= h1) {
      const t = smooth(0, 1, (h - h0) / (h1 - h0));
      const a = hex(c0);
      const b = hex(c1);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
  }
  return hex(keys[0][1]);
}

const toHex = (c: [number, number, number]) => "#" + c.map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, "0")).join("");
const lum = (c: [number, number, number]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** 0 by day (7 AM to 6 PM), 1 at night (9 PM to 4 AM), eased between. */
function nightAt(h: number): number {
  if (h >= 7 && h <= 18) return 0;
  if (h > 18 && h < 21) return smooth(18, 21, h);
  if (h >= 21 || h <= 4) return 1;
  return 1 - smooth(4, 7, h);
}

/** Share of windows lit: 0 at 5 PM, 55% at 9 PM, 20% at 3 AM, 0 at 7 AM. */
function litChance(h: number): number {
  const x = h < 7 ? h + 24 : h;
  if (x <= 17) return 0;
  if (x <= 21) return 0.55 * smooth(17, 21, x);
  if (x <= 27) return 0.55 + (0.2 - 0.55) * smooth(21, 27, x);
  if (x <= 31) return 0.2 * (1 - smooth(27, 31, x));
  return 0;
}

const hourOf = (deg: number) => (((20 + (deg + 135) / 15) % 24) + 24) % 24;
const degOf = (hour: number) => (hour - 20) * 15 - 135;

/* ------------------------------------------------------------------ city plan */

interface Part {
  /** Owning building (rises with it). */
  b: number;
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  ry: number;
  color: string;
  /** Windows on the facades. */
  win: boolean;
}

interface Building {
  x: number;
  z: number;
  w: number;
  d: number;
  /** Total height including setbacks and spire. */
  top: number;
  roof: number;
  district: number;
  start: number;
  dur: number;
}

interface Pop {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  ry: number;
  color: string;
  start: number;
}

interface Plan {
  buildings: Building[];
  boxes: Part[];
  tanks: Part[];
  cones: Part[];
  boards: Part[];
  crowns: Pop[];
  trunks: Pop[];
  cars: Pop[];
  posts: Pop[];
  heads: Pop[];
  lanterns: Pop[];
  strings: number[];
  blocks: { x0: number; z0: number; x1: number; z1: number }[];
  tallest: number;
  tip: [number, number, number];
}

const AVENUES = [10, 30, 50, 70, 90];
const STREETS = [6, 18, 30, 42, 54, 66, 78];
const ROAD = 2.5;
const PAVE = 0.6;
const RIVER_Z = 82;
const PARK = { x0: 20, z0: 10, x1: 40, z1: 40 };
const TOWER_C: [number, number] = [55, 47];
const BRIDGE_X = 90;
/** Ground level of the lots (top of the pavement slabs). */
const LOT_Y = 0.15;

function planCity(): Plan {
  const r = rng(20251229);
  const boxes: Part[] = [];
  const tanks: Part[] = [];
  const cones: Part[] = [];
  const boards: Part[] = [];
  const buildings: Building[] = [];
  const blocks: Plan["blocks"] = [];

  const districtOf = (x: number, z: number) => {
    let best = -1;
    let bd = 16;
    PLACES.forEach((p, i) => {
      if (i === 1) return; // the lake district is the park itself
      const d = Math.hypot(x - p.at[0], z - p.at[1]);
      if (d <= bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };

  // Block edges between the roads.
  const xs: [number, number][] = [];
  let prev = 0;
  for (const a of AVENUES) {
    xs.push([prev, a - ROAD / 2]);
    prev = a + ROAD / 2;
  }
  xs.push([prev, 100]);
  const zs: [number, number][] = [];
  prev = 0;
  for (const s of STREETS) {
    zs.push([prev, s - ROAD / 2]);
    prev = s + ROAD / 2;
  }
  zs.push([prev, RIVER_Z]);

  const inPark = (x0: number, z0: number, x1: number, z1: number) => x1 > PARK.x0 && x0 < PARK.x1 && z1 > PARK.z0 && z0 < PARK.z1;

  const addBuilding = (x0: number, x1: number, z0: number, z1: number) => {
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const w = x1 - x0;
    const d = z1 - z0;
    const dist = districtOf(cx, cz);
    const dT = Math.hypot(cx - TOWER_C[0], cz - TOWER_C[1]);
    const dC = Math.hypot(cx - 50, cz - 42);
    let h: number;
    if (dT < 15 && w > 4.8) h = 40 + 35 * clamp(1 - dT / 17, 0, 1) * (0.55 + 0.45 * r());
    else if (dist === 2 || dist === 4) h = 8 + 8 * r();
    else h = 12 + 23 * clamp(1.05 - dC / 55, 0.1, 1) * (0.45 + 0.55 * r());
    h = Math.round(h * 4) / 4;
    const bi = buildings.length;
    const color = FACADES[Math.floor(r() * FACADES.length)];
    let top = h;
    let body = h;
    const tall = h > 30;
    if (tall && r() < 0.3) {
      body = h * 0.78;
      const sh = h - body;
      boxes.push({ b: bi, x: cx, y: LOT_Y + body, z: cz, sx: w * 0.7, sy: sh, sz: d * 0.7, ry: 0, color, win: true });
    }
    boxes.push({ b: bi, x: cx, y: LOT_Y, z: cz, sx: w, sy: body, sz: d, ry: 0, color, win: true });
    // roof slab on the highest box
    const roofW = body < h ? w * 0.7 : w;
    const roofD = body < h ? d * 0.7 : d;
    boxes.push({ b: bi, x: cx, y: LOT_Y + h, z: cz, sx: roofW + 0.25, sy: 0.32, sz: roofD + 0.25, ry: 0, color: "#55575c", win: false });
    top = h + 0.32;
    if (!tall && h < 18 && r() < 0.15) {
      tanks.push({ b: bi, x: cx + (r() - 0.5) * w * 0.4, y: LOT_Y + top, z: cz + (r() - 0.5) * d * 0.4, sx: 0.65, sy: 1.5, sz: 0.65, ry: 0, color: "#7a6a5a", win: false });
      top += 1.5;
    }
    // Theatre Row billboards on the street side, lower floors.
    if (dist === 3 && Math.abs(cx - 55) < 20) {
      for (const side of [1, -1] as const) {
        if (Math.abs(cz + side * (d / 2) - 54) > 3) continue;
        const n = w > 5 ? 2 : 1;
        for (let k = 0; k < n; k++) {
          const bw = Math.min((w / n) * 0.82, 4.6);
          const bh = 2.4 + r() * 3.2;
          const bxx = cx + (n === 2 ? (k - 0.5) * (w / 2) : 0);
          boards.push({ b: bi, x: bxx, y: LOT_Y + 1.6 + bh / 2 + r() * 2.6, z: cz + side * (d / 2 + 0.06), sx: bw, sy: bh, sz: 1, ry: side === 1 ? 0 : Math.PI, color: BOARDS[Math.floor(r() * BOARDS.length)], win: false });
        }
        // a vertical blade sign at the corner, sticking out over the pavement so it reads down the street
        const blH = 4 + r() * 3.5;
        boards.push({ b: bi, x: cx + w / 2 - 0.45, y: LOT_Y + 2.2 + blH / 2, z: cz + side * (d / 2 + 0.7), sx: 1.25, sy: blH, sz: 1, ry: Math.PI / 2, color: BOARDS[Math.floor(r() * BOARDS.length)], win: false });
      }
    }
    buildings.push({ x: cx, z: cz, w, d, top, roof: h, district: dist, start: 0, dur: 0 });
  };

  for (const [x0, x1] of xs) {
    for (const [z0, z1] of zs) {
      if (inPark(x0, z0, x1, z1)) continue;
      blocks.push({ x0, z0, x1, z1 });
      const ix0 = x0 + PAVE;
      const ix1 = x1 - PAVE;
      const iz0 = z0 + PAVE;
      const iz1 = z1 - PAVE;
      const depth = iz1 - iz0;
      if (depth < 3) continue;
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      const towerZone = Math.hypot(cx - TOWER_C[0], cz - TOWER_C[1]) < 15;
      const rows: [number, number][] = towerZone || depth < 7.5 ? [[iz0, iz1]] : [[iz0, (iz0 + iz1) / 2], [(iz0 + iz1) / 2, iz1]];
      for (const [rz0, rz1] of rows) {
        let x = ix0;
        while (x < ix1 - 1.5) {
          let lw = towerZone ? 5.6 + r() * 2.8 : 2.8 + r() * 1.7;
          if (ix1 - (x + lw) < (towerZone ? 4 : 2.8)) lw = ix1 - x;
          addBuilding(x + 0.08, x + lw - 0.08, rz0 + 0.08, rz1 - 0.08);
          x += lw;
        }
      }
    }
  }

  // Spires on the three tallest.
  const order = buildings.map((b, i) => i).sort((a, b) => buildings[b].roof - buildings[a].roof);
  order.slice(0, 3).forEach((bi, k) => {
    const b = buildings[bi];
    const sw = Math.min(b.w, b.d) * 0.55;
    if (k === 1) {
      // stepped crown
      let y = LOT_Y + b.top;
      let s = sw;
      for (let i = 0; i < 3; i++) {
        boxes.push({ b: bi, x: b.x, y, z: b.z, sx: s, sy: 1.6, sz: s, ry: 0, color: "#8c9098", win: false });
        y += 1.6;
        s *= 0.68;
      }
      cones.push({ b: bi, x: b.x, y, z: b.z, sx: s * 0.4, sy: 6, sz: s * 0.4, ry: 0, color: "#b7bac0", win: false });
      b.top = y - LOT_Y + 6;
    } else {
      const sh = 9 + (2 - k) * 2;
      cones.push({ b: bi, x: b.x, y: LOT_Y + b.top, z: b.z, sx: sw * 0.5, sy: sh, sz: sw * 0.5, ry: 0, color: "#b7bac0", win: false });
      b.top += sh;
    }
  });
  let tallest = 0;
  let tip: [number, number, number] = [0, 0, 0];
  for (const b of buildings) {
    if (b.top > tallest) {
      tallest = b.top;
      tip = [b.x - 50, b.top + LOT_Y, b.z - 50];
    }
  }

  // Rise timing: edges first, centre last, tallest last of all.
  for (const b of buildings) {
    const c = 1 - Math.max(Math.abs(b.x - 50), Math.abs(b.z - 50)) / 50;
    b.start = 0.35 + 1.15 * clamp(c, 0, 1) + r() * 0.28 + 0.55 * (b.top / tallest);
    b.dur = 0.75 + 0.012 * b.top;
  }
  const nearestStart = (x: number, z: number) => {
    let bd = 1e9;
    let s = 0.6;
    for (const b of buildings) {
      const d = (b.x - x) ** 2 + (b.z - z) ** 2;
      if (d < bd) {
        bd = d;
        s = b.start;
      }
    }
    return s;
  };

  // Trees: the park, then the avenues.
  const crowns: Pop[] = [];
  const trunks: Pop[] = [];
  const greens = ["#4f7a3c", "#6a8f45"];
  const pond = { x: 33, z: 30, rx: 4.2, rz: 6 };
  const tree = (x: number, z: number, s: number, start: number) => {
    const g = greens[Math.floor(r() * 2)];
    trunks.push({ x, y: LOT_Y + 0.2, z, sx: 0.16 * s, sy: 1.1 * s, sz: 0.16 * s, ry: 0, color: "#5b4636", start });
    crowns.push({ x, y: LOT_Y + 0.2 + 1.1 * s, z, sx: 1.05 * s, sy: 1.25 * s, sz: 1.05 * s, ry: r() * 6, color: g, start });
  };
  let n = 0;
  let guard = 0;
  while (n < 120 && guard++ < 5000) {
    const x = PARK.x0 + 0.8 + r() * (PARK.x1 - PARK.x0 - 1.6);
    const z = PARK.z0 + 0.8 + r() * (PARK.z1 - PARK.z0 - 1.6);
    if (((x - pond.x) / (pond.rx + 1)) ** 2 + ((z - pond.z) / (pond.rz + 1)) ** 2 < 1) continue;
    if (Math.abs(x - 30) < 0.9 || Math.abs(z - 22) < 0.9) continue; // paths
    tree(x, z, 0.8 + r() * 0.6, 0.5 + r() * 0.9);
    n++;
  }
  for (const a of AVENUES) {
    for (let z = 3; z < RIVER_Z - 1; z += 5.5) {
      if (STREETS.some((s) => Math.abs(z - s) < 2)) continue;
      for (const side of [-1, 1]) {
        const x = a + side * (ROAD / 2 + PAVE * 0.5 + 0.05);
        if (x > PARK.x0 - 0.5 && x < PARK.x1 + 0.5 && z > PARK.z0 - 0.5 && z < PARK.z1 + 0.5) continue;
        if (r() < 0.25) continue;
        tree(x, z, 0.5 + r() * 0.15, nearestStart(x, z));
      }
    }
  }

  // Cars on the roads.
  const cars: Pop[] = [];
  const carCols = ["#d9d9d6", "#2e3440", "#8b1e2b", "#3a5a8c", "#9aa0a6"];
  guard = 0;
  while (cars.length < 60 && guard++ < 4000) {
    const along = r() < 0.5;
    const cab = cars.length % 3 === 0;
    const color = cab ? "#F7B21A" : carCols[Math.floor(r() * carCols.length)];
    const lane = r() < 0.5 ? -0.6 : 0.6;
    if (along) {
      const a = AVENUES[Math.floor(r() * AVENUES.length)];
      const z = 1 + r() * (RIVER_Z - 2);
      if (STREETS.some((s) => Math.abs(z - s) < 1.8)) continue;
      if (a > PARK.x0 && a < PARK.x1 && z > PARK.z0 - 1 && z < PARK.z1 + 1) continue;
      cars.push({ x: a + lane, y: 0.42, z, sx: 0.85, sy: 0.75, sz: 1.9, ry: 0, color, start: nearestStart(a, z) });
    } else {
      const s = STREETS[Math.floor(r() * STREETS.length)];
      const x = 1 + r() * 98;
      if (AVENUES.some((a) => Math.abs(x - a) < 1.8)) continue;
      if (x > PARK.x0 - 1 && x < PARK.x1 + 1 && s > PARK.z0 && s < PARK.z1) continue;
      cars.push({ x, y: 0.42, z: s + lane, sx: 1.9, sy: 0.75, sz: 0.85, ry: 0, color, start: nearestStart(x, s) });
    }
  }

  // Street lamps every 8 units along the avenues.
  const posts: Pop[] = [];
  const heads: Pop[] = [];
  for (const a of AVENUES) {
    for (let z = 4; z < RIVER_Z; z += 8) {
      for (const side of [-1, 1]) {
        const x = a + side * (ROAD / 2 + 0.12);
        const zz = z + (side > 0 ? 4 : 0);
        if (zz > RIVER_Z - 0.5) continue;
        if (x > PARK.x0 && x < PARK.x1 && zz > PARK.z0 && zz < PARK.z1) continue;
        const st = nearestStart(x, zz);
        posts.push({ x, y: LOT_Y, z: zz, sx: 0.09, sy: 2.6, sz: 0.09, ry: 0, color: "#30343a", start: st });
        heads.push({ x, y: LOT_Y + 2.7, z: zz, sx: 0.16, sy: 0.16, sz: 0.16, ry: 0, color: "#ffc98a", start: st });
      }
    }
  }

  // Lantern Lane: red lanterns strung across the street at z = 30.
  const lanterns: Pop[] = [];
  const strings: number[] = [];
  const lz0 = 30 - ROAD / 2 - PAVE + 0.1;
  const lz1 = 30 + ROAD / 2 + PAVE - 0.1;
  for (let x = 64; x <= 88.5; x += 2) {
    if (AVENUES.some((a) => Math.abs(x - a) < 1.6)) continue;
    const st = nearestStart(x, 30) + 0.3;
    const yTop = 5.2;
    const N = 4;
    let px = 0;
    let py = 0;
    let pz = 0;
    for (let i = 0; i <= N + 1; i++) {
      const t = i / (N + 1);
      const z = lz0 + (lz1 - lz0) * t;
      const y = yTop - Math.sin(Math.PI * t) * 0.9;
      if (i > 0) strings.push(px, py, pz, x, y, z);
      px = x;
      py = y;
      pz = z;
      if (i > 0 && i <= N) lanterns.push({ x, y: y - 0.28, z, sx: 0.25, sy: 0.3, sz: 0.25, ry: 0, color: "#6a1408", start: st });
    }
  }

  return { buildings, boxes, tanks, cones, boards, crowns, trunks, cars, posts, heads, lanterns, strings, blocks, tallest, tip };
}

/* ------------------------------------------------------------------ shaders */

const WIN_VERT_PARS = `
attribute vec3 aSize;
attribute vec4 aInfo;
varying vec3 vFac;
varying vec4 vInfo;
varying float vLY;
varying float vW;
varying float vH;
`;

const WIN_VERT = `
vec3 lp = position * aSize;
float ax = abs(normal.x) > .5 ? 1. : 0.;
float az = abs(normal.z) > .5 ? 1. : 0.;
float fid = ax > .5 ? (normal.x > 0. ? 0. : 1.) : (az > .5 ? (normal.z > 0. ? 2. : 3.) : 4.);
vFac = vec3(ax > .5 ? lp.z : lp.x, lp.y, fid);
vW = ax > .5 ? aSize.z : aSize.x;
vH = aSize.y;
vInfo = aInfo;
vLY = (instanceMatrix * vec4(position, 1.)).y;
`;

const WIN_FRAG_PARS = `
uniform float uNight;
uniform float uChance;
uniform float uHi;
uniform float uHiAmt;
uniform float uDim;
varying vec3 vFac;
varying vec4 vInfo;
varying float vLY;
varying float vW;
varying float vH;
float ahHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
`;

const WIN_FRAG_COLOR = `
float ahIsHi = (uHi >= 0. && abs(vInfo.y - uHi) < .5) ? 1. : 0.;
float ahDimK = 1. - .4 * uDim * (1. - ahIsHi);
vec3 ahWall = diffuseColor.rgb;
float ahWin = 0.;
float ahLit = 0.;
if (vInfo.z > .5 && vFac.z < 3.5) {
  float nc = max(1., floor(vW / .9));
  float cu = vFac.x / .9 + nc * .5;
  float ci = floor(cu);
  float fu = fract(cu);
  float cv = vFac.y / 1.2;
  float ri = floor(cv);
  float fv = fract(cv);
  float aw = fwidth(cu) * .8 + 1e-4;
  float av = fwidth(cv) * .8 + 1e-4;
  float mu = smoothstep(.25 + aw, .25 - aw, abs(fu - .5));
  float mv = smoothstep(.31 + av, .31 - av, abs(fv - .5));
  float inside = step(0., ci) * step(ci, nc - 1.) * step(1., ri) * step(vFac.y, vH - .45);
  ahWin = mu * mv * inside;
  float th = ahHash(vec3(vInfo.x * 17.13, ci + vFac.z * 53.1, ri));
  float ch = mix(uChance, 1., ahIsHi * uHiAmt);
  ahLit = smoothstep(th, th + .015, ch) * ahWin;
}
if (vFac.z > 3.5) diffuseColor.rgb *= .82;
diffuseColor.rgb = mix(diffuseColor.rgb, ahWall * vec3(.42, .46, .54), ahWin * .9);
diffuseColor.rgb *= ahDimK;
`;

const WIN_FRAG_EMIT = `
totalEmissiveRadiance += ahWall * vec3(.55, .62, .95) * .32 * uNight * ahDimK;
float ahWinDim = ahIsHi > .5 ? 1. : mix(1., .45, uDim * uNight);
totalEmissiveRadiance += vec3(1., .63, .254) * 1.3 * ahLit * ahWinDim;
`;

/* ------------------------------------------------------------------ mount */

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const { el, page, reduced } = ctx;
  const stage = el.querySelector<HTMLElement>("[data-stage]");
  const ttl = el.querySelector<HTMLElement>("[data-ttl]");
  const live = el.querySelector<HTMLElement>("[data-live]");
  if (!stage || !ttl) return () => ctx.done();
  let dead = false;
  let teardown: (() => void) | null = null;

  // Fit the title to 96% of the width.
  const fitTitle = () => {
    ttl.style.fontSize = "100px";
    const w = ttl.scrollWidth || 1;
    ttl.style.fontSize = `${(page.clientWidth * 0.96 * 100) / w}px`;
  };
  fitTitle();
  if (document.fonts) document.fonts.ready.then(() => !dead && fitTitle()).catch(() => {});

  const url = String(o.media || "").trim() ? "/vendor/three/three.module.js" : THREE_CDN;
  (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<ThreeNS>)
    .then((THREE) => {
      if (dead) return;
      try {
        teardown = run(THREE);
      } catch {
        el.classList.add("nogl");
      }
    })
    .catch(() => {
      if (!dead) el.classList.add("nogl");
    });

  const run = (THREE: ThreeNS): (() => void) => {
    if (!stage || !ttl) return () => {};
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const dprCap = o.card ? 1 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    stage.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(20.4, 16 / 10, 1, 4000);
    const city = new THREE.Group();
    scene.add(city);
    const plan = planCity();
    const disposables: { dispose: () => void }[] = [];
    const keep = <D extends { dispose: () => void }>(d: D) => {
      disposables.push(d);
      return d;
    };

    /* ----- shared uniforms */
    const U = {
      uNight: { value: 0 },
      uChance: { value: 0 },
      uHi: { value: -1 },
      uHiAmt: { value: 0 },
      uDim: { value: 0 },
      uGlow: { value: 0 },
      uMarket: { value: 0 },
      uTheatre: { value: 0 },
    };

    /* ----- the block: earth sides, asphalt top, river with a cut water layer */
    const earth = (topY: number, waterBand: boolean) => {
      const m = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }));
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uNight = U.uNight;
        sh.uniforms.uDim = U.uDim;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vEY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvEY = position.y;");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying float vEY;\nuniform float uNight;\nuniform float uDim;")
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
float dy = ${topY.toFixed(2)} - vEY;
float bi = floor((dy - 1.) / 1.67);
vec3 ec = bi < .5 ? vec3(.42,.345,.282) : (bi < 1.5 ? vec3(.341,.282,.235) : vec3(.275,.227,.192));
if (dy < 1.) ec = vec3(.23,.225,.22);
${waterBand ? "if (dy < .6) ec = vec3(.18,.345,.408);" : ""}
diffuseColor.rgb = ec * (1. - .4 * uDim);`,
          )
          .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.55,.62,.95) * .32 * uNight;");
      };
      return m;
    };
    const asphalt = keep(new THREE.MeshStandardMaterial({ color: "#3A3D42", roughness: 0.92 }));
    const water = keep(new THREE.MeshStandardMaterial({ color: "#2E5868", roughness: 0.25, metalness: 0.1 }));
    const under = keep(new THREE.MeshStandardMaterial({ color: "#2b2420", roughness: 1 }));
    const cityEarth = earth(0, false);
    const riverEarth = earth(-2.4, true);
    const baseCity = new THREE.Mesh(keep(new THREE.BoxGeometry(100, 6, RIVER_Z)), [cityEarth, cityEarth, asphalt, under, cityEarth, cityEarth]);
    baseCity.geometry.translate(0, -3, 0);
    baseCity.position.set(0, 0, RIVER_Z / 2 - 50);
    baseCity.receiveShadow = true;
    city.add(baseCity);
    const rD = 100 - RIVER_Z;
    const baseRiver = new THREE.Mesh(keep(new THREE.BoxGeometry(100, 3.6, rD)), [riverEarth, riverEarth, water, under, riverEarth, riverEarth]);
    baseRiver.geometry.translate(0, -1.8 - 2.4, 0);
    baseRiver.position.set(0, 0, RIVER_Z + rD / 2 - 50);
    baseRiver.receiveShadow = true;
    city.add(baseRiver);
    // The earth shader reads local y of the box, so give both boxes their own frame.
    const stone = keep(new THREE.MeshStandardMaterial({ color: "#8d877d", roughness: 0.9 }));
    const emb = new THREE.Mesh(keep(new THREE.BoxGeometry(100, 2.75, 0.7)), stone);
    emb.position.set(0, -1.05, RIVER_Z - 50 + 0.35);
    emb.receiveShadow = true;
    city.add(emb);

    /* ----- pavements (blocks) and the park */
    const pavement = keep(new THREE.MeshStandardMaterial({ color: "#b9b4aa", roughness: 0.9 }));
    const blockGeo = keep(new THREE.BoxGeometry(1, 1, 1));
    blockGeo.translate(0, 0.5, 0);
    const blocks = new THREE.InstancedMesh(blockGeo, pavement, plan.blocks.length + 1);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v3 = new THREE.Vector3();
    const s3 = new THREE.Vector3();
    const yAxis = new THREE.Vector3(0, 1, 0);
    plan.blocks.forEach((b, i) => {
      m4.compose(v3.set((b.x0 + b.x1) / 2 - 50, 0, (b.z0 + b.z1) / 2 - 50), q.identity(), s3.set(b.x1 - b.x0, LOT_Y, b.z1 - b.z0));
      blocks.setMatrixAt(i, m4);
    });
    // riverside promenade
    m4.compose(v3.set(0, 0, RIVER_Z - 1.4 - 50), q.identity(), s3.set(100, LOT_Y, 2.1));
    blocks.setMatrixAt(plan.blocks.length, m4);
    blocks.receiveShadow = true;
    city.add(blocks);

    const parkMat = keep(new THREE.MeshStandardMaterial({ color: "#5E7A4A", roughness: 1 }));
    const parkGroup = new THREE.Group();
    const parkSlab = new THREE.Mesh(blockGeo, parkMat);
    parkSlab.scale.set(PARK.x1 - PARK.x0, 0.2, PARK.z1 - PARK.z0);
    parkSlab.position.set((PARK.x0 + PARK.x1) / 2 - 50, 0, (PARK.z0 + PARK.z1) / 2 - 50);
    parkSlab.receiveShadow = true;
    parkGroup.add(parkSlab);
    const pathMat = keep(new THREE.MeshStandardMaterial({ color: "#d3c9b4", roughness: 1 }));
    const path1 = new THREE.Mesh(blockGeo, pathMat);
    path1.scale.set(1.1, 0.05, PARK.z1 - PARK.z0);
    path1.position.set(30 - 50, 0.2, (PARK.z0 + PARK.z1) / 2 - 50);
    const path2 = new THREE.Mesh(blockGeo, pathMat);
    path2.scale.set(PARK.x1 - PARK.x0, 0.05, 1.1);
    path2.position.set((PARK.x0 + PARK.x1) / 2 - 50, 0.2, 22 - 50);
    const ring = new THREE.Mesh(keep(new THREE.RingGeometry(5.3, 6.3, 48)), pathMat);
    ring.rotation.x = -Math.PI / 2;
    ring.scale.set(0.75, 1.05, 1);
    ring.position.set(33 - 50, 0.23, 30 - 50);
    const pondMesh = new THREE.Mesh(keep(new THREE.CircleGeometry(1, 48)), water);
    pondMesh.rotation.x = -Math.PI / 2;
    pondMesh.scale.set(4.2, 6, 1);
    pondMesh.position.set(33 - 50, 0.22, 30 - 50);
    parkGroup.add(path1, path2, ring, pondMesh);
    parkGroup.traverse((m) => (m.receiveShadow = true));
    city.add(parkGroup);

    /* ----- buildings (instanced boxes with the window shader) */
    const unitBox = keep(new THREE.BoxGeometry(1, 1, 1));
    unitBox.translate(0, 0.5, 0);
    const winMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0 }));
    winMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uNight: U.uNight, uChance: U.uChance, uHi: U.uHi, uHiAmt: U.uHiAmt, uDim: U.uDim });
      sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${WIN_VERT_PARS}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${WIN_VERT}`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `#include <common>\n${WIN_FRAG_PARS}`)
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vLY < -.02) discard;")
        .replace("#include <color_fragment>", `#include <color_fragment>\n${WIN_FRAG_COLOR}`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${WIN_FRAG_EMIT}`);
    };
    const boxGeo = unitBox.clone();
    keep(boxGeo);
    const NB = plan.boxes.length;
    const aSize = new Float32Array(NB * 3);
    const aInfo = new Float32Array(NB * 4);
    plan.boxes.forEach((p, i) => {
      aSize.set([p.sx, p.sy, p.sz], i * 3);
      aInfo.set([(i * 0.6180339) % 1 * 97 + p.b, plan.buildings[p.b].district < 0 ? 9 : plan.buildings[p.b].district, p.win ? 1 : 0, 0], i * 4);
    });
    boxGeo.setAttribute("aSize", new THREE.InstancedBufferAttribute(aSize, 3));
    boxGeo.setAttribute("aInfo", new THREE.InstancedBufferAttribute(aInfo, 4));
    const boxMesh = new THREE.InstancedMesh(boxGeo, winMat, NB);
    boxMesh.castShadow = true;
    boxMesh.receiveShadow = true;
    boxMesh.frustumCulled = false;
    const col = new THREE.Color();
    const r = rng(7);
    plan.boxes.forEach((p, i) => {
      col.set(p.color);
      const hsl = { h: 0, s: 0, l: 0 };
      col.getHSL(hsl);
      col.setHSL(hsl.h, hsl.s * (0.9 + r() * 0.2), clamp(hsl.l * (0.92 + r() * 0.16), 0, 1));
      boxMesh.setColorAt(i, col);
    });
    city.add(boxMesh);

    const partMesh = (geo: T.BufferGeometry, parts: Part[], mat: T.Material) => {
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, parts.length));
      mesh.count = parts.length;
      parts.forEach((p, i) => mesh.setColorAt(i, col.set(p.color)));
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      city.add(mesh);
      return mesh;
    };
    const plainMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0.15 }));
    plainMat.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = U.uNight;
      sh.uniforms.uDim = U.uDim;
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uNight;\nuniform float uDim;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.55,.62,.95) * .3 * uNight;");
    };
    const tankGeo = keep(new THREE.CylinderGeometry(0.5, 0.5, 1, 12));
    tankGeo.translate(0, 0.5, 0);
    const coneGeo = keep(new THREE.ConeGeometry(0.5, 1, 4));
    coneGeo.translate(0, 0.5, 0);
    const tankMesh = partMesh(tankGeo, plan.tanks, plainMat);
    const coneMesh = partMesh(coneGeo, plan.cones, plainMat);
    const boardGeo = keep(new THREE.PlaneGeometry(1, 1));
    const boardMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: THREE.DoubleSide }));
    boardMat.onBeforeCompile = (sh) => {
      sh.uniforms.uTheatre = U.uTheatre;
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uTheatre;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .85 * uTheatre;");
    };
    const boardMesh = partMesh(boardGeo, plan.boards, boardMat);
    boardMesh.castShadow = false;

    /* ----- pop-up props: trees, cars, lamps, lanterns */
    const popMesh = (geo: T.BufferGeometry, items: Pop[], mat: T.Material, shadow: boolean) => {
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length));
      mesh.count = items.length;
      items.forEach((p, i) => mesh.setColorAt(i, col.set(p.color)));
      mesh.castShadow = shadow;
      mesh.receiveShadow = shadow;
      mesh.frustumCulled = false;
      city.add(mesh);
      return mesh;
    };
    const crownGeo = keep(new THREE.IcosahedronGeometry(0.5, 1));
    const trunkGeo = keep(unitBox.clone());
    const carGeo = keep(new THREE.BoxGeometry(1, 1, 1));
    const sphereGeo = keep(new THREE.SphereGeometry(1, 12, 8));
    const leafMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }));
    const crownMesh = popMesh(crownGeo, plan.crowns, leafMat, true);
    const trunkMesh = popMesh(trunkGeo, plan.trunks, plainMat, false);
    const carMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.2 }));
    const carMesh = popMesh(carGeo, plan.cars, carMat, true);
    const postMesh = popMesh(trunkGeo, plan.posts, plainMat, false);
    const headMat = keep(new THREE.MeshBasicMaterial({ color: "#ffc98a" }));
    const headMesh = popMesh(sphereGeo, plan.heads, headMat, false);
    const lanternMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
    lanternMat.onBeforeCompile = (sh) => {
      sh.uniforms.uMarket = U.uMarket;
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uMarket;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .075, .028) * .9 * uMarket;");
    };
    const lanternMesh = popMesh(sphereGeo, plan.lanterns, lanternMat, false);
    const strGeo = keep(new THREE.BufferGeometry());
    strGeo.setAttribute("position", new THREE.Float32BufferAttribute(plan.strings.map((v, i) => (i % 3 === 1 ? v : v - 50)), 3));
    const strMat = keep(new THREE.LineBasicMaterial({ color: "#2a2522", transparent: true, opacity: 0 }));
    const strLines = new THREE.LineSegments(strGeo, strMat);
    city.add(strLines);

    // Lamp halos: additive points, a soft wide bloom with a hot core.
    const glowGeo = keep(new THREE.BufferGeometry());
    glowGeo.setAttribute("position", new THREE.Float32BufferAttribute(plan.heads.flatMap((h) => [h.x - 50, h.y, h.z - 50]), 3));
    const glowMat = keep(
      new THREE.ShaderMaterial({
        uniforms: { uGlow: U.uGlow, uScale: { value: 400 } },
        vertexShader: "uniform float uScale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(256.,uScale*projectionMatrix[1][1]*3.8/-mv.z);gl_Position=projectionMatrix*mv;}",
        fragmentShader: "uniform float uGlow;void main(){float d=length(gl_PointCoord-.5)*2.;float a=.55*pow(max(0.,1.-d),2.4)+.6*pow(max(0.,1.-d*2.8),2.);gl_FragColor=vec4(vec3(1.,.6,.28)*a*uGlow,1.);}",
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const glows = new THREE.Points(glowGeo, glowMat);
    city.add(glows);
    // Lamp pools: a warm disc of light on the pavement and road under each lamp, additive, night only.
    const poolGeo = keep(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    const poolMat = keep(
      new THREE.ShaderMaterial({
        uniforms: { uGlow: U.uGlow },
        vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",
        fragmentShader: "uniform float uGlow;varying vec2 vUv;void main(){float d=length(vUv-.5)*2.;float a=1.-smoothstep(0.,1.,d);gl_FragColor=vec4(vec3(1.,.62,.3)*a*a*uGlow*.5,1.);}",
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const pools: Pop[] = plan.heads.map((h) => ({ ...h, y: LOT_Y + 0.04, sx: 5.4, sy: 1, sz: 5.4 }));
    const poolMesh = new THREE.InstancedMesh(poolGeo, poolMat, Math.max(1, pools.length));
    poolMesh.count = pools.length;
    poolMesh.frustumCulled = false;
    poolMesh.visible = false;
    city.add(poolMesh);

    /* ----- the bridge */
    const bridge = new THREE.Group();
    const bx = BRIDGE_X - 50;
    const deckY = 0.6;
    const deckMat = keep(new THREE.MeshStandardMaterial({ color: "#6f6a63", roughness: 0.85 }));
    const deck = new THREE.Mesh(blockGeo, deckMat);
    deck.scale.set(4, 0.6, rD);
    const deckPivot = new THREE.Group();
    deckPivot.position.set(bx, deckY - 0.3, RIVER_Z - 50);
    deck.position.set(0, 0, rD / 2);
    deckPivot.add(deck);
    deck.castShadow = true;
    deck.receiveShadow = true;
    bridge.add(deckPivot);
    const towerMat = keep(new THREE.MeshStandardMaterial({ color: "#a69c8c", roughness: 0.9 }));
    const towers: T.Mesh[] = [];
    const towerZ = [RIVER_Z + 4, RIVER_Z + 14.5];
    for (const tz of towerZ) {
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(unitBox, towerMat);
        leg.scale.set(0.9, 24.4, 1.2);
        leg.position.set(bx + side * 2.45, -2.4, tz - 50);
        leg.castShadow = true;
        towers.push(leg);
        bridge.add(leg);
      }
      for (const yy of [8, 14.5, 20.5]) {
        const beam = new THREE.Mesh(unitBox, towerMat);
        beam.scale.set(5.8, 0.8, 1);
        beam.position.set(bx, yy, tz - 50);
        beam.castShadow = true;
        towers.push(beam);
        bridge.add(beam);
      }
    }
    // cables: anchored at the block edge on the deck, over both towers, cut at the far edge
    const cableMat = keep(new THREE.MeshStandardMaterial({ color: "#d7d2c8", roughness: 0.5, metalness: 0.3 }));
    const cables: T.Mesh[] = [];
    const hangerPos: number[] = [];
    const topY = 21.6;
    const cableY = (z: number) => {
      const [t1, t2] = towerZ;
      if (z <= t1) return deckY + 1 + (topY - deckY - 1) * Math.pow((z - RIVER_Z) / (t1 - RIVER_Z), 1.6);
      if (z <= t2) {
        const u = (z - t1) / (t2 - t1);
        return topY - (topY - deckY - 2.2) * 4 * u * (1 - u);
      }
      const u = (z - t2) / (t2 - t1);
      return topY - (topY - deckY - 2.2) * 4 * u * (1 - u);
    };
    for (const side of [-1, 1]) {
      const pts: T.Vector3[] = [];
      for (let z = RIVER_Z; z <= 100.001; z += 0.25) pts.push(new THREE.Vector3(bx + side * 2.2, cableY(z), z - 50));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tg = keep(new THREE.TubeGeometry(curve, 160, 0.14, 6, false));
      const cable = new THREE.Mesh(tg, cableMat);
      cable.geometry.setDrawRange(0, 0);
      cables.push(cable);
      bridge.add(cable);
      for (let z = RIVER_Z + 1.2; z < 100; z += 1.2) {
        if (towerZ.some((t) => Math.abs(z - t) < 0.8)) continue;
        const cy = cableY(z);
        hangerPos.push(bx + side * 2.2, deckY, z - 50, bx + side * 2.2, cy, z - 50);
      }
    }
    const hangGeo = keep(new THREE.BufferGeometry());
    hangGeo.setAttribute("position", new THREE.Float32BufferAttribute(hangerPos, 3));
    const hangMat = keep(new THREE.LineBasicMaterial({ color: "#cfc9be", transparent: true, opacity: 0 }));
    const hangers = new THREE.LineSegments(hangGeo, hangMat);
    bridge.add(hangers);
    city.add(bridge);

    /* ----- lights */
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera as T.OrthographicCamera;
    sc.left = -95;
    sc.right = 95;
    sc.top = 95;
    sc.bottom = -95;
    sc.near = 10;
    sc.far = 420;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.25;
    sun.shadow.radius = 3;
    scene.add(sun, sun.target);
    const hemiPage = new THREE.HemisphereLight(0xffffff, 0x444444, 0.9);
    const hemiCool = new THREE.HemisphereLight("#A3B3DD", "#2A2F3A", 0.6);
    scene.add(hemiPage, hemiCool);

    /* ----- camera framing: corner at 86% of the height, spire tip at 8% */
    const ELEV = (33.5 * Math.PI) / 180;
    const camDir = new THREE.Vector3(0, Math.sin(ELEV), Math.cos(ELEV));
    const orbit = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 20.4 };
    let W = 1;
    let H = 1;
    const frame = () => {
      camera.fov = 20.4;
      camera.aspect = W / H;
      let D = 330;
      const look = new THREE.Vector3(0, 10, 0);
      const corner = new THREE.Vector3(0, -6, 70.7);
      const tip = new THREE.Vector3(0, plan.tip[1], 0);
      const p = new THREE.Vector3();
      const fy = (v: T.Vector3) => (1 - p.copy(v).project(camera).y) / 2;
      const place = () => {
        camera.position.copy(look).addScaledVector(camDir, D);
        camera.lookAt(look);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      };
      for (let i = 0; i < 40; i++) {
        place();
        const fc = fy(corner);
        const ft = fy(tip);
        D *= (fc - ft) / 0.78;
        place();
        const fc2 = fy(corner);
        look.y += (0.86 - fc2) * 2 * D * Math.tan((camera.fov * Math.PI) / 360) * 0.9;
      }
      // keep the turning block inside the width on narrow screens
      for (let i = 0; i < 30; i++) {
        place();
        const xr = Math.abs(p.set(72, 0, 0).project(camera).x);
        if (xr <= 0.94) break;
        D *= xr / 0.94;
        place();
        look.y += (0.84 - fy(corner)) * 2 * D * Math.tan((camera.fov * Math.PI) / 360) * 0.9;
      }
      place();
      orbit.pos.copy(camera.position);
      orbit.look.copy(look);
      glowMat.uniforms.uScale.value = (H * renderer.getPixelRatio()) / 2;
    };

    const resize = () => {
      W = Math.max(1, page.clientWidth);
      H = Math.max(1, page.clientHeight);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      frame();
      if (mode !== "orbit") applyPose(curPose);
      fitTitle();
      sizeRuler();
    };

    /* ----- DOM bits */
    const timeEl = el.querySelector<HTMLElement>("[data-time]");
    const ampmEl = el.querySelector<HTMLElement>("[data-ampm]");
    const lineEl = el.querySelector<HTMLElement>("[data-line]");
    const ruler = el.querySelector<HTMLElement>("[data-ruler]");
    const rCan = ruler?.querySelector("canvas") ?? null;
    const rg = rCan?.getContext("2d") ?? null;
    const labels = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-place]"));
    const card = el.querySelector<HTMLElement>("[data-card]");
    const sizeRuler = () => {
      if (!rCan || !ruler) return;
      const k = Math.min(window.devicePixelRatio || 1, 2);
      rCan.width = Math.round(ruler.clientWidth * k);
      rCan.height = Math.round(ruler.clientHeight * k);
    };

    /* ----- state */
    const BUILD_END = 6.4;
    let buildT = reduced ? BUILD_END + 1 : 0;
    let speed = 1;
    let angle = reduced ? degOf(20) : degOf(13);
    let vel = 0;
    let target: number | null = null;
    let idle = 0;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let hi = -1;
    let hiAmt = 0;
    let lastHourShown = "";
    let mode: "orbit" | "turn" | "fly" | "landed" = "orbit";
    let placeIdx = -1;
    const pointer = { x: 0, y: 0, in: false };
    const lean = { x: 0, y: 0 };
    interface Pose {
      pos: T.Vector3;
      look: T.Vector3;
      fov: number;
    }
    const curPose: Pose = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 20.4 };
    let flight: { from: Pose; to: Pose; t: number; dur: number; a0: number; a1: number; turnShare: number; arc: number; done: () => void } | null = null;
    let turn: { a0: number; a1: number; t: number; dur: number; then: () => void } | null = null;

    const applyPose = (p: Pose) => {
      camera.position.copy(p.pos);
      camera.fov = p.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(p.look);
    };

    /* ----- per-building rise and props */
    const rise = new Float32Array(plan.buildings.length);
    const setParts = (mesh: T.InstancedMesh, parts: Part[]) => {
      parts.forEach((p, i) => {
        const b = plan.buildings[p.b];
        const off = -(1 - rise[p.b]) * (b.top + 1);
        q.setFromAxisAngle(yAxis, p.ry);
        m4.compose(v3.set(p.x - 50, p.y + off, p.z - 50), q, s3.set(p.sx, p.sy, p.sz));
        mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    const setPops = (mesh: T.InstancedMesh, items: Pop[], t: number) => {
      items.forEach((p, i) => {
        const k = easeOutQuart(clamp((t - p.start) / 0.3, 0, 1));
        q.setFromAxisAngle(yAxis, p.ry);
        m4.compose(v3.set(p.x - 50, p.y, p.z - 50), q, s3.set(p.sx * k + 1e-4, p.sy * k + 1e-4, p.sz * k + 1e-4));
        mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    const slide = bezier(0.16, 1, 0.3, 1);
    const updateBuild = (t: number) => {
      city.position.y = -40 * (1 - slide(clamp(t / 1.15, 0, 1)));
      plan.buildings.forEach((b, i) => {
        rise[i] = easeOutQuart(clamp((t - b.start) / b.dur, 0, 1));
      });
      setParts(boxMesh, plan.boxes);
      setParts(tankMesh, plan.tanks);
      setParts(coneMesh, plan.cones);
      setParts(boardMesh, plan.boards);
      setPops(crownMesh, plan.crowns, t);
      setPops(trunkMesh, plan.trunks, t);
      setPops(carMesh, plan.cars, t);
      setPops(postMesh, plan.posts, t);
      setPops(headMesh, plan.heads, t);
      setPops(poolMesh, pools, t);
      setPops(lanternMesh, plan.lanterns, t);
      strMat.opacity = clamp((t - 2.4) / 0.5, 0, 1) * 0.9;
      // bridge: towers rise, deck extends out over the river, then the cables draw
      const tb = clamp((t - 1.3) / 0.9, 0, 1);
      towers.forEach((m) => (m.visible = tb > 0));
      towers.forEach((m) => {
        m.scale.y = m.userData.sy * easeOutQuart(tb) + 1e-4;
      });
      deckPivot.scale.z = easeOutQuart(clamp((t - 1.6) / 1.2, 0, 1)) + 1e-4;
      const cp = clamp((t - 2.8) / 1.1, 0, 1);
      cables.forEach((c) => {
        const idx = c.geometry.index;
        const total = idx ? idx.count : 0;
        c.geometry.setDrawRange(0, Math.floor((total * easeInOutSine(cp)) / 6) * 6);
      });
      hangMat.opacity = clamp((t - 3.6) / 0.5, 0, 1) * 0.85;
      // labels pop in last
      labels.forEach((lb, i) => {
        const k = clamp((t - 4.6 - i * 0.12) / 0.25, 0, 1);
        lb.style.opacity = String(k);
        lb.dataset.k = String(k);
      });
    };
    towers.forEach((m) => (m.userData.sy = m.scale.y));

    /* ----- hour-driven look */
    const sunCol = new THREE.Color();
    const tmpCol = new THREE.Color();
    const sunKey = (h: number): [number, number, number, number] => {
      for (let i = 0; i < SUN_KEYS.length - 1; i++) {
        const [h0, c0, i0] = SUN_KEYS[i];
        const [h1, c1, i1] = SUN_KEYS[i + 1];
        if (h >= h0 && h <= h1) {
          const t = smooth(0, 1, (h - h0) / (h1 - h0));
          const a = hex(c0);
          const b = hex(c1);
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, i0 + (i1 - i0) * t];
        }
      }
      return [1, 1, 1, 2];
    };
    const applyHour = (h: number) => {
      const night = nightAt(h);
      U.uNight.value = night;
      U.uChance.value = litChance(h);
      const bg = keyed(BG_KEYS, h);
      const bgHex = toHex(bg);
      el.style.setProperty("--bg", bgHex);
      el.style.setProperty("--ink", lum(bg) > 0.36 ? INK : "#ffffff");
      const tc = [1 + (1 - 1) * night, 1 + (0.839 - 1) * night, 1 + (0.573 - 1) * night] as [number, number, number];
      el.style.setProperty("--ttl", toHex(tc));
      const [sr, sg, sb, si] = sunKey(h);
      sunCol.setRGB(sr, sg, sb, THREE.SRGBColorSpace);
      sun.color.copy(sunCol);
      sun.intensity = si;
      const dusk = clamp(1 - si / 2.2, 0, 1);
      const elev = ((40 - 26 * dusk) * Math.PI) / 180;
      // from the camera's front-left, whatever the hour
      sun.position.set(-Math.sin(0.75) * Math.cos(elev) * 220, Math.sin(elev) * 220, Math.cos(0.75) * Math.cos(elev) * 220);
      sun.shadow.intensity = clamp(1 - night * 1.4, 0, 1) * 0.85;
      hemiPage.color.setRGB(bg[0], bg[1], bg[2], THREE.SRGBColorSpace);
      hemiPage.groundColor.copy(hemiPage.color).multiplyScalar(0.35);
      hemiPage.intensity = 0.9 - 0.4 * night;
      hemiCool.intensity = 0.6 + 1.4 * night;
      U.uGlow.value = night;
      poolMesh.visible = night > 0.01;
      headMat.color.copy(tmpCol.set("#9a968e").lerp(tmpCol.clone().set("#ffc98a").multiplyScalar(1.6), night));
      // clock
      const label = fmtHour(h);
      const [hm, ap] = label.split(" ");
      if (label !== lastHourShown) {
        lastHourShown = label;
        if (timeEl) timeEl.textContent = hm;
        stage.setAttribute("aria-valuenow", String(Math.round(h * 100) / 100));
        stage.setAttribute("aria-valuetext", label);
        if (ampmEl) ampmEl.textContent = ap;
        let line = CLOCK_LINES[CLOCK_LINES.length - 1][1];
        for (const [kh, kl] of CLOCK_LINES) if (h >= kh) line = kl;
        if (lineEl && lineEl.textContent !== line) lineEl.textContent = line;
      }
    };

    /* ----- ruler */
    const PX_H = 64;
    const drawRuler = (h: number) => {
      if (!rg || !rCan) return;
      const k = rCan.width / Math.max(1, ruler?.clientWidth || 1);
      const w = rCan.width;
      const hh = rCan.height;
      rg.setTransform(k, 0, 0, k, 0, 0);
      rg.clearRect(0, 0, w, hh);
      const cw = w / k;
      const ch = hh / k;
      const ink = getComputedStyle(el).getPropertyValue("--ink").trim() || "#fff";
      rg.strokeStyle = ink;
      rg.fillStyle = ink;
      rg.globalAlpha = 0.55;
      rg.lineWidth = 1;
      rg.beginPath();
      rg.moveTo(0, ch - 18.5);
      rg.lineTo(cw, ch - 18.5);
      rg.stroke();
      rg.font = "500 11px Figtree, system-ui, sans-serif";
      rg.textAlign = "center";
      const span = Math.ceil(cw / PX_H / 2) + 1;
      const base = Math.floor(h);
      for (let i = -span; i <= span + 1; i++) {
        const hr = base + i;
        const x = cw / 2 + (hr - h) * PX_H;
        const hw = ((hr % 24) + 24) % 24;
        rg.globalAlpha = 0.55;
        rg.beginPath();
        rg.moveTo(Math.round(x) + 0.5, ch - 18.5);
        rg.lineTo(Math.round(x) + 0.5, ch - (hw % 2 === 0 ? 26 : 22));
        rg.stroke();
        if (hw % 2 === 0) {
          rg.globalAlpha = 0.8;
          const hh12 = hw % 12 === 0 ? 12 : hw % 12;
          rg.fillText(`${hh12} ${hw < 12 ? "AM" : "PM"}`, x, ch - 4);
        }
      }
      rg.globalAlpha = 1;
      rg.fillStyle = o.accent || "#F7B21A";
      for (const p of PLACES) {
        for (const wrap of [-24, 0, 24]) {
          const x = cw / 2 + (p.hour + wrap - h) * PX_H;
          if (x < -10 || x > cw + 10) continue;
          rg.beginPath();
          rg.arc(x, ch - 18.5, 3, 0, Math.PI * 2);
          rg.fill();
        }
      }
      // marker
      rg.beginPath();
      rg.moveTo(cw / 2 - 6, ch - 40);
      rg.lineTo(cw / 2 + 6, ch - 40);
      rg.lineTo(cw / 2, ch - 31);
      rg.closePath();
      rg.fill();
    };

    /* ----- labels */
    const labelAnchors = PLACES.map((p, i) => {
      const near = plan.buildings.filter((b) => Math.hypot(b.x - p.at[0], b.z - p.at[1]) < 10).map((b) => b.roof).sort((a, b) => a - b);
      let top = near.length ? near[Math.floor(near.length * 0.6)] : 4;
      if (i === 0) top = 22;
      if (i === 1) top = 4;
      return new THREE.Vector3(p.at[0] - 50, top + 3, p.at[1] - 50);
    });
    const pw = new THREE.Vector3();
    const placeLabels = () => {
      const rects: { i: number; x: number; y: number; w: number; h: number }[] = [];
      labels.forEach((lb, i) => {
        pw.copy(labelAnchors[i]);
        city.localToWorld(pw);
        pw.project(camera);
        const w = lb.offsetWidth;
        const h = lb.offsetHeight;
        const x = ((pw.x + 1) / 2) * W - w / 2;
        let y = ((1 - pw.y) / 2) * H - h - 6;
        y = Math.max(y, H * 0.08);
        rects.push({ i, x, y, w, h });
      });
      for (let it = 0; it < 6; it++) {
        rects.sort((a, b) => a.y - b.y);
        for (let a = 0; a < rects.length; a++) {
          for (let b = a + 1; b < rects.length; b++) {
            const A = rects[a];
            const B = rects[b];
            if (A.x < B.x + B.w + 4 && B.x < A.x + A.w + 4 && A.y < B.y + B.h + 4 && B.y < A.y + A.h + 4) {
              const push = (A.y + A.h + 4 - B.y) / 2;
              A.y -= push;
              B.y += push;
              if (A.y < H * 0.08) {
                B.y += H * 0.08 - A.y;
                A.y = H * 0.08;
              }
            }
          }
        }
      }
      for (const rc of rects) {
        const lb = labels[rc.i];
        const k = parseFloat(lb.dataset.k || "1");
        const s = 0.8 + 0.2 * k;
        lb.style.transform = `translate(${Math.round(rc.x)}px,${Math.round(rc.y)}px) scale(${s})`;
      }
    };

    /* ----- hover */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (): number => {
      ndc.set((pointer.x / W) * 2 - 1, -(pointer.y / H) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects([boxMesh, parkSlab, baseCity, baseRiver, deck], false);
      const h = hits[0];
      if (!h) return -1;
      if (h.object === parkSlab) return 1;
      if (h.object === deck) return 0;
      if (h.object === boxMesh && h.instanceId !== undefined) {
        const d = plan.buildings[plan.boxes[h.instanceId].b].district;
        return d;
      }
      return -1;
    };
    const setHi = (i: number) => {
      if (i === hi) return;
      hi = i;
      labels.forEach((lb, k) => lb.classList.toggle("on", k === i));
      el.classList.toggle("hot", i >= 0);
    };

    /* ----- flights */
    const roofUnder = (wx: number, wz: number) => {
      v3.set(wx, 0, wz);
      city.worldToLocal(v3);
      const lx = v3.x + 50;
      const lz = v3.z + 50;
      let top = 0;
      for (const b of plan.buildings) {
        if (Math.abs(lx - b.x) < b.w / 2 + 3 && Math.abs(lz - b.z) < b.d / 2 + 3) top = Math.max(top, b.top);
      }
      return top;
    };
    const droneLocal = (i: number): { pos: T.Vector3; look: T.Vector3; fov: number } => {
      const p = PLACES[i];
      const [ax, az] = p.at;
      const tallestNear = (r0: number) => {
        let t = 0;
        for (const b of plan.buildings) if (Math.hypot(b.x - ax, b.z - az) < r0) t = Math.max(t, b.roof);
        return t;
      };
      let pos: [number, number, number];
      let dir: [number, number];
      let pitch = 14;
      let fov = 40;
      if (i === 0) {
        // Out over the river, so the whole bridge sits in the right third with the skyline beside it.
        pos = [44, 15, 132];
        dir = [0.6, -0.8];
        pitch = 9;
      } else if (i === 1) {
        // High over the north-west corner, wide enough that the park, the lake and the tallest spire all fit.
        pos = [-8, 62, -18];
        dir = [0.62, 0.785];
        pitch = 20;
        fov = 54;
      } else if (i === 2) {
        const h = tallestNear(16) + 10;
        pos = [ax - 26 - 4, h, 66];
        dir = [1, 0];
        pitch = 22;
      } else if (i === 3) {
        // Above the east end of the street, looking down it: the road, the lamps and the blade signs read.
        pos = [ax + 35, 28, 54];
        dir = [-1, 0];
        pitch = 32;
        fov = 46;
      } else {
        pos = [ax + 22, Math.max(20, tallestNear(6) + 6), 30];
        dir = [-1, 0];
        pitch = 20;
      }
      // Narrower than 16:10: keep the landscape's horizontal view (up to 76 degrees tall) and tilt down a
      // little, so the place stays in frame above the card on a phone.
      const asp = W / H;
      if (asp < 1.6) {
        const wide = Math.min(76, (360 / Math.PI) * Math.atan((Math.tan((fov * Math.PI) / 360) * 1.6) / asp));
        pitch += (wide - fov) * 0.35;
        fov = Math.max(fov, wide);
      }
      const pr = (pitch * Math.PI) / 180;
      const P = new THREE.Vector3(pos[0] - 50, pos[1], pos[2] - 50);
      const L = P.clone().add(new THREE.Vector3(dir[0] * Math.cos(pr), -Math.sin(pr), dir[1] * Math.cos(pr)).multiplyScalar(40));
      return { pos: P, look: L, fov };
    };
    const droneWorld = (i: number, ang: number): Pose => {
      const d = droneLocal(i);
      const rot = new THREE.Matrix4().makeRotationY((ang * Math.PI) / 180);
      const y = city.position.y;
      return { pos: d.pos.applyMatrix4(rot).setY(d.pos.y + y), look: d.look.applyMatrix4(rot).setY(d.look.y + y), fov: d.fov };
    };
    const orbitPose = (): Pose => ({ pos: orbit.pos.clone(), look: orbit.look.clone(), fov: 20.4 });
    const shortestTo = (from: number, hour: number) => {
      const t = degOf(hour);
      let d = (((t - from) % 360) + 540) % 360 - 180;
      if (Math.abs(d) < 1e-6) d = 0;
      return from + d;
    };
    const fly = (to: Pose, dur: number, a1: number, turnShare: number, arc: number, done: () => void) => {
      flight = { from: { pos: camera.position.clone(), look: curPose.look.clone(), fov: camera.fov }, to, t: 0, dur, a0: angle, a1, turnShare, arc, done };
      mode = "fly";
    };
    const showCard = (i: number) => {
      const p = PLACES[i];
      if (!card) return;
      const q2 = (s: string) => card.querySelector<HTMLElement>(s);
      const hEl = q2("[data-c-hour]");
      const nEl = q2("[data-c-name]");
      const lEl = q2("[data-c-line]");
      const fEl = q2("[data-c-facts]");
      const nx = q2("[data-next]");
      if (hEl) hEl.textContent = fmtHour(p.hour);
      if (nEl) nEl.textContent = p.name;
      if (lEl) lEl.textContent = p.line;
      if (fEl) fEl.innerHTML = p.facts.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
      if (nx) nx.textContent = `Next: ${PLACES[(i + 1) % PLACES.length].name}`;
      card.setAttribute("aria-hidden", "false");
      el.classList.add("landed");
      nEl?.focus({ preventScroll: true });
      if (live) live.textContent = `${p.name}, ${fmtHour(p.hour)}. ${p.line}`;
    };
    const land = (i: number) => {
      mode = "landed";
      showCard(i);
    };
    const hideCard = () => {
      el.classList.remove("landed");
      card?.setAttribute("aria-hidden", "true");
    };
    const diveTo = (i: number) => {
      if (buildT < BUILD_END) {
        speed = 4;
        return;
      }
      if (mode !== "orbit") return;
      placeIdx = i;
      setHi(-1);
      el.classList.add("dived");
      curPose.pos.copy(orbit.pos);
      curPose.look.copy(orbit.look);
      const a1 = shortestTo(angle, PLACES[i].hour);
      const tdur = reduced ? Math.min(0.5, Math.abs(a1 - angle) / 120) : Math.min(1.3, 0.25 + Math.abs(a1 - angle) / 140);
      mode = "turn";
      vel = 0;
      target = null;
      turn = {
        a0: angle,
        a1,
        t: 0,
        dur: Math.max(0.05, tdur),
        then: () => fly(droneWorld(i, a1), reduced ? 1.2 : 2.3, a1, 0, 0, () => land(i)),
      };
    };
    const nextPlace = () => {
      if (mode !== "landed") return;
      hideCard();
      const i = (placeIdx + 1) % PLACES.length;
      placeIdx = i;
      const a1 = shortestTo(angle, PLACES[i].hour);
      fly(droneWorld(i, a1), reduced ? 1.2 : 3, a1, 0.45, 26, () => land(i));
    };
    const backOut = () => {
      if (mode !== "landed") return;
      hideCard();
      fly(orbitPose(), reduced ? 1.2 : 2.3, angle, 0, 0, () => {
        mode = "orbit";
        el.classList.remove("dived");
        placeIdx = -1;
        stage.focus({ preventScroll: true });
      });
    };

    /* ----- input */
    const local = (e: PointerEvent | MouseEvent) => {
      const rc = stage.getBoundingClientRect();
      const s = rc.width / Math.max(1, stage.offsetWidth);
      pointer.x = (e.clientX - rc.left) / (s || 1);
      pointer.y = (e.clientY - rc.top) / (s || 1);
    };
    if (!o.card) {
      ctx.on(stage, "pointerdown", (e: PointerEvent) => {
        local(e);
        if (buildT < BUILD_END) speed = 4;
        if (mode !== "orbit") return;
        dragging = true;
        lastX = e.clientX;
        lastT = performance.now();
        vel = 0;
        target = null;
        idle = 0;
        stage.setPointerCapture(e.pointerId);
        stage.dataset.downX = String(e.clientX);
        stage.dataset.downY = String(e.clientY);
      });
      ctx.on(stage, "pointermove", (e: PointerEvent) => {
        local(e);
        pointer.in = true;
        if (!dragging) return;
        const now = performance.now();
        const dx = e.clientX - lastX;
        const dd = (dx / Math.max(1, W)) * 150;
        angle += dd;
        const dt = Math.max(1, now - lastT) / 1000;
        vel = dd / dt;
        lastX = e.clientX;
        lastT = now;
        idle = 0;
        if (Math.abs(e.clientX - parseFloat(stage.dataset.downX || "0")) > 4) el.classList.add("drag");
      });
      const up = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove("drag");
        if (performance.now() - lastT > 80) vel = 0;
        const moved = Math.hypot(e.clientX - parseFloat(stage.dataset.downX || "0"), e.clientY - parseFloat(stage.dataset.downY || "0"));
        if (moved < 5 && buildT >= BUILD_END) {
          local(e);
          const d = pick();
          if (d >= 0) diveTo(d);
        }
      };
      ctx.on(stage, "pointerup", up);
      ctx.on(stage, "pointercancel", () => {
        dragging = false;
        el.classList.remove("drag");
      });
      ctx.on(stage, "pointerleave", () => {
        pointer.in = false;
        if (mode === "orbit") setHi(-1);
      });
      ctx.on(
        el,
        "wheel",
        (e: WheelEvent) => {
          if ((e.target as Element).closest?.(".ah-card")) return;
          e.preventDefault();
          if (buildT < BUILD_END) {
            speed = 4;
            return;
          }
          if (mode === "landed") {
            if (e.deltaY < 0) backOut();
            return;
          }
          if (mode !== "orbit") return;
          if (Math.abs(e.deltaY) + Math.abs(e.deltaX) < 2) return;
          const step = (e.deltaY || e.deltaX) > 0 ? 15 : -15;
          target = (target ?? angle) + step;
          vel = 0;
          idle = 0;
        },
        { passive: false },
      );
      ctx.on(el, "keydown", (e: KeyboardEvent) => {
        if (e.key === "Escape" && mode === "landed") {
          e.preventDefault();
          backOut();
          return;
        }
        if (mode !== "orbit") return;
        if ((e.target as Element).closest?.(".ah-card")) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          if (buildT < BUILD_END) speed = 4;
          target = (target ?? angle) + (e.key === "ArrowRight" ? 15 : -15);
          vel = 0;
          idle = 0;
        }
      });
      labels.forEach((lb, i) => {
        ctx.on(lb, "pointerenter", () => mode === "orbit" && setHi(i));
        ctx.on(lb, "pointerleave", () => mode === "orbit" && setHi(-1));
        ctx.on(lb, "focus", () => mode === "orbit" && setHi(i));
        ctx.on(lb, "blur", () => mode === "orbit" && setHi(-1));
        ctx.on(lb, "click", () => diveTo(i));
      });
      const nb = el.querySelector("[data-next]");
      const bb = el.querySelector("[data-back]");
      if (nb) ctx.on(nb, "click", nextPlace);
      if (bb) ctx.on(bb, "click", backOut);
      // Ruler drag turns the city (dragging left moves time forward).
      if (ruler) {
        let rx: number | null = null;
        ctx.on(ruler, "pointerdown", (e: PointerEvent) => {
          if (mode !== "orbit") return;
          rx = e.clientX;
          target = null;
          vel = 0;
          ruler.setPointerCapture(e.pointerId);
        });
        ctx.on(ruler, "pointermove", (e: PointerEvent) => {
          if (rx === null) return;
          const dx = e.clientX - rx;
          rx = e.clientX;
          angle -= (dx / PX_H) * 15;
          idle = 0;
        });
        const rup = () => (rx = null);
        ctx.on(ruler, "pointerup", rup);
        ctx.on(ruler, "pointercancel", rup);
      }
    }

    /* ----- loop */
    let raf = 0;
    let prev = performance.now();
    let visible = true;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      kick();
    });
    io.observe(stage);
    const vis = () => {
      visible = !document.hidden;
      kick();
    };
    ctx.on(document, "visibilitychange", vis);
    const kick = () => {
      if (!raf && visible && onScreen) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const tick = (now: number) => {
      raf = 0;
      if (!visible || !onScreen) return;
      const dt = clamp((now - prev) / 1000, 0, 0.05);
      prev = now;

      if (buildT <= BUILD_END + 0.5) {
        buildT += dt * speed;
        updateBuild(buildT);
        if (!reduced) {
          const k = easeInOutCubic(clamp((buildT - 0.35) / 5, 0, 1));
          angle = degOf(13) + 105 * k;
        }
        if (buildT > BUILD_END + 0.5) {
          boxMesh.computeBoundingSphere();
          boxMesh.computeBoundingBox();
        }
      } else if (mode === "orbit") {
        if (target !== null) {
          const d = target - angle;
          angle += d * (1 - Math.exp(-dt * 9));
          if (Math.abs(d) < 0.02) {
            angle = target;
            target = null;
          }
        } else if (!dragging) {
          if (Math.abs(vel) > 0.01) {
            angle += vel * dt;
            vel *= Math.pow(0.96, dt * 60);
            if (Math.abs(vel) < 0.5) vel = 0;
          }
          idle += dt;
          if (idle > 3.5 && !reduced && Math.abs(vel) < 0.5 && hi < 0) angle += 1.6 * dt;
        }
      }

      if (turn) {
        turn.t += dt;
        const k = easeInOutSine(clamp(turn.t / turn.dur, 0, 1));
        angle = turn.a0 + (turn.a1 - turn.a0) * k;
        if (turn.t >= turn.dur) {
          const then = turn.then;
          turn = null;
          then();
        }
      }
      if (flight) {
        flight.t += dt;
        const u = clamp(flight.t / flight.dur, 0, 1);
        const e = easeInOutSine(u);
        if (flight.turnShare > 0) {
          const ku = easeInOutSine(clamp(u / flight.turnShare, 0, 1));
          angle = flight.a0 + (flight.a1 - flight.a0) * ku;
        }
        const L = flight.from.look.clone().lerp(flight.to.look, e);
        const va = flight.from.pos.clone().sub(flight.from.look);
        const vb = flight.to.pos.clone().sub(flight.to.look);
        const la = Math.max(0.1, va.length());
        const lb = Math.max(0.1, vb.length());
        const dir = va.normalize().lerp(vb.normalize(), e).normalize();
        const len = Math.exp(Math.log(la) + (Math.log(lb) - Math.log(la)) * e);
        const P = L.clone().addScaledVector(dir, len);
        P.y += Math.sin(Math.PI * u) * flight.arc;
        const floorY = roofUnder(P.x, P.z) + city.position.y + 6;
        if (P.y < floorY && u < 0.999) P.y = floorY;
        curPose.pos.copy(P);
        curPose.look.copy(L);
        curPose.fov = flight.from.fov + (flight.to.fov - flight.from.fov) * e;
        applyPose(curPose);
        if (u >= 1) {
          const done = flight.done;
          flight = null;
          done();
        }
      }

      const hour = hourOf(angle);
      city.rotation.y = (angle * Math.PI) / 180;
      applyHour(hour);

      if (mode === "orbit" && !flight) {
        camera.position.copy(orbit.pos);
        camera.fov = 20.4;
        camera.updateProjectionMatrix();
        camera.lookAt(orbit.look);
        if (!o.card && buildT > BUILD_END && pointer.in && !dragging && Math.abs(vel) < 1) setHi(pick());
      } else if (mode === "landed") {
        const tx = pointer.in ? (pointer.x / W - 0.5) * 2 : 0;
        const ty = pointer.in ? (pointer.y / H - 0.5) * 2 : 0;
        const k = reduced ? 1 : 1 - Math.exp(-dt * 3);
        lean.x += (tx - lean.x) * k;
        lean.y += (ty - lean.y) * k;
        applyPose(curPose);
        camera.rotateY((-lean.x * 3 * Math.PI) / 180);
        camera.rotateX((-lean.y * 2 * Math.PI) / 180);
      }

      // district highlight
      const want = hi >= 0 ? 1 : 0;
      hiAmt += (want - hiAmt) * (1 - Math.exp(-dt / 0.05));
      U.uHi.value = hi >= 0 ? hi : U.uHi.value;
      if (hi < 0 && hiAmt < 0.01) U.uHi.value = -1;
      U.uHiAmt.value = hiAmt;
      U.uDim.value = hiAmt;
      const night = U.uNight.value;
      U.uTheatre.value = Math.max(night, U.uHi.value === 3 ? hiAmt : 0, mode !== "orbit" && placeIdx === 3 ? 1 : 0);
      U.uMarket.value = Math.max(night, U.uHi.value === 4 ? hiAmt : 0, mode !== "orbit" && placeIdx === 4 ? 1 : 0);

      renderer.render(scene, camera);
      if (mode === "orbit" && !flight) placeLabels();
      drawRuler(hour);
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(page);
    resize();
    if (reduced) {
      updateBuild(buildT);
      boxMesh.computeBoundingSphere();
      boxMesh.computeBoundingBox();
    }
    kick();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      [boxMesh, tankMesh, coneMesh, boardMesh, crownMesh, trunkMesh, carMesh, postMesh, headMesh, poolMesh, lanternMesh, blocks].forEach((m) => m.dispose());
      sun.shadow.map?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  };

  return () => {
    dead = true;
    teardown?.();
    ctx.done();
  };
}
