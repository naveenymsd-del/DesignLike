import type { ControlDef, ControlValues } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type El, type Kid, type Piece } from "../../heroes-sections/_kit";

const controls: ControlDef[] = [
  { name: "ink", label: "Ink", type: "color", default: "#22409c" },
  { name: "paper", label: "Paper", type: "color", default: "#fbfaf5" },
  { name: "brand", label: "Brand name", type: "text", default: "Kestrelhaven", maxLength: 22 },
  { name: "news", label: "Newsletter heading", type: "text", default: "Letters from the harbour", maxLength: 36 },
  { name: "detail", label: "Engraving detail", type: "range", min: 1, max: 3, step: 1, default: 2 },
  { name: "speed", label: "Drawing speed", type: "range", min: 0.5, max: 2, step: 0.25, default: 1 },
];

const R = ".dl-toile";

const css = `
${R} {
  --ink: #22409c;
  --paper: #fbfaf5;
  --soft: color-mix(in oklab, var(--ink) 84%, var(--paper));
  --rule: color-mix(in oklab, var(--ink) 16%, var(--paper));
  --speed: 1;
  position: relative;
  container-type: inline-size;
  min-height: var(--dl-fill, auto);
  display: flex;
  flex-direction: column;
  background: var(--paper);
  color: var(--ink);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .top { display: grid; grid-template-columns: minmax(0, 1.5fr) repeat(4, minmax(0, 1fr)) minmax(0, 1.6fr); gap: clamp(20px, 3cqi, 44px); padding: clamp(36px, 5cqi, 72px) clamp(18px, 4.4cqi, 64px) clamp(22px, 3cqi, 40px); }
${R} .brand { margin: 0; font: 500 clamp(30px, 3.2cqi, 44px)/1 ${FONT.serif}; letter-spacing: -.01em; font-style: italic; }
${R} .brand a { color: inherit; text-decoration: none; }
${R} .tag { margin: 12px 0 20px; max-width: 30ch; font-size: 14.5px; line-height: 1.55; color: var(--soft); }
${R} address { display: grid; gap: 9px; font-style: normal; font-size: 14px; }
${R} address a, ${R} address span { display: flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; }
${R} address svg, ${R} .social svg { width: 18px; height: 18px; flex: none; }
${R} .social { display: flex; gap: 8px; margin-top: 20px; padding: 0; list-style: none; }
${R} .social a { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--rule); color: var(--ink); transition: background .3s, color .3s, transform .45s cubic-bezier(.3, 1.6, .5, 1); }
${R} .social a:hover { background: var(--ink); color: var(--paper); transform: translateY(-2px); }
${R} .col h3 { margin: 4px 0 14px; font: 600 13.5px/1.2 ${FONT.sans}; }
${R} .col ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
${R} .col a { color: var(--soft); text-decoration: none; font-size: 14.5px; background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .4s cubic-bezier(.2, .8, .2, 1), color .2s; }
${R} .col a:hover, ${R} .col a:focus-visible { color: var(--ink); background-size: 100% 1px; }
${R} .news h3 { margin: 4px 0 8px; font: 500 22px/1.15 ${FONT.serif}; font-style: italic; }
${R} .news p { margin: 0 0 14px; font-size: 14px; line-height: 1.5; color: var(--soft); }
${R} .news form { display: flex; align-items: center; height: 50px; padding: 0 5px 0 16px; border: 1px solid var(--ink); border-radius: 999px; background: var(--paper); }
${R} .news input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; color: var(--ink); font: inherit; font-size: 15px; outline: none; }
${R} .news input::placeholder { color: var(--soft); }
${R} .news button { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--ink); color: var(--paper); cursor: pointer; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
${R} .news button:hover { transform: translateX(3px); }
${R} .news button svg { width: 18px; height: 18px; }
${R} .news form:focus-within { box-shadow: 0 0 0 3px var(--rule); }
${R} .status { min-height: 1.4em; margin-top: 8px; font-size: 13px; }
${R} .art { position: relative; display: block; width: 100%; height: clamp(220px, 30cqi, 440px); }
${R} .art svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
${R} .art path, ${R} .art circle, ${R} .art rect { fill: none; stroke: var(--ink); stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
${R} .art .fine { stroke-width: .7; opacity: .85; }
${R} .art .bold { stroke-width: 1.6; }
${R} .art .solid { fill: var(--ink); stroke: none; }
${R} .ln { stroke-dasharray: 1; stroke-dashoffset: 0; }
${R}.armed .ln { stroke-dashoffset: 1; }
${R}.armed.in .ln { stroke-dashoffset: 0; transition: stroke-dashoffset calc(2.2s / var(--speed)) cubic-bezier(.55, .1, .25, 1) calc(var(--d) / var(--speed)); }
${R}.armed .solid { opacity: 0; }
${R}.armed.in .solid { opacity: 1; transition: opacity 1s calc(var(--d) / var(--speed) + 1s); }
${R} .sails { transform-box: fill-box; transform-origin: center; animation: dl-toile-turn 14s linear infinite; }
${R} .sails.slow { animation-duration: 20s; animation-direction: reverse; }
${R} .drift { animation: dl-toile-drift 26s ease-in-out infinite alternate; }
${R} .bob { transform-box: fill-box; transform-origin: center bottom; animation: dl-toile-bob 4.5s ease-in-out infinite; }
${R} .wing { transform-box: fill-box; transform-origin: center bottom; animation: dl-toile-flap .9s ease-in-out infinite alternate; }
${R} .fly { animation: dl-toile-fly 30s linear infinite; }
@keyframes dl-toile-turn { to { transform: rotate(360deg); } }
@keyframes dl-toile-drift { from { transform: translateX(-60px); } to { transform: translateX(220px); } }
@keyframes dl-toile-bob { 0%, 100% { transform: rotate(-1.5deg) translateY(0); } 50% { transform: rotate(1.5deg) translateY(2px); } }
@keyframes dl-toile-flap { from { transform: scaleY(1); } to { transform: scaleY(-.55); } }
@keyframes dl-toile-fly { from { transform: translate(-120px, 10px); } to { transform: translate(1700px, -30px); } }
${R} .legal { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 26px; padding: 16px clamp(18px, 4.4cqi, 64px) 20px; border-top: 1px solid var(--ink); font-size: 13px; }
${R} .legal p { margin: 0 auto 0 0; }
${R} .legal a { color: var(--ink); text-decoration: none; }
${R} .legal a:hover { text-decoration: underline; text-underline-offset: 4px; }
${R} :focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 6px; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container (max-width: 1080px) {
  ${R} .top { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  ${R} .about, ${R} .news { grid-column: span 2; }
}
@container (max-width: 600px) {
  ${R} .top { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${R} .about, ${R} .news { grid-column: 1 / -1; }
  ${R} .legal p { flex-basis: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .sails, ${R} .drift, ${R} .bob, ${R} .wing, ${R} .fly { animation: none; }
  ${R} .ln { transition: none !important; }
}
`;

/* ---------- engraving, generated deterministically ---------- */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n: number) => String(Math.round(n * 10) / 10);
const VW = 1600;
const SEA = 318;

function ln(d: string, x: number, cls = "", extra = 0): El {
  const delay = Math.max(0, (x / VW) * 1.4 + extra);
  return h("path", { class: `ln ${cls}`.trim(), d, pathLength: 1, style: `--d: ${f(delay)}s` });
}

function hatch(r: () => number, x0: number, x1: number, y: number, gapP: number): string {
  let d = "";
  let x = x0;
  while (x < x1) {
    const len = 18 + r() * 70;
    const end = Math.min(x1, x + len);
    d += `M${f(x)} ${f(y + (r() - 0.5) * 0.8)}H${f(end)}`;
    x = end + (r() < gapP ? 20 + r() * 60 : 5 + r() * 10);
  }
  return d;
}

function sky(r: () => number, detail: number): Kid[] {
  const out: Kid[] = [];
  const step = [9, 6.5, 4.6][detail - 1];
  for (let y = 120; y < 262; y += step * (1 - (y - 120) / 400)) {
    const fade = (y - 120) / 140;
    let d = "";
    const segs = hatch(r, 0, VW, y, 0.75 - fade * 0.5).split("M").filter(Boolean);
    for (const s of segs) {
      const [xs] = s.split(" ");
      const x = Number(xs);
      if (Math.hypot(x - 1250, y - 150) < 78) continue;
      if (r() > 0.25 + fade * 0.75) continue;
      d += "M" + s;
    }
    if (d) out.push(ln(d, 200 + r() * 1200, "fine", 0.4));
  }
  return out;
}

function sun(): Kid[] {
  const rays: string[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r0 = 58, r1 = i % 2 ? 70 : 82;
    rays.push(`M${f(1250 + Math.cos(a) * r0)} ${f(150 + Math.sin(a) * r0)}L${f(1250 + Math.cos(a) * r1)} ${f(150 + Math.sin(a) * r1)}`);
  }
  return [
    h("circle", { class: "ln bold", cx: 1250, cy: 150, r: 44, pathLength: 1, style: "--d: 0.2s" }),
    h("circle", { class: "ln fine", cx: 1250, cy: 150, r: 50, pathLength: 1, style: "--d: 0.4s" }),
    ln(rays.join(""), 1250, "fine", -0.6),
  ];
}

function cloud(x: number, y: number, w: number): Kid {
  let d = `M${f(x)} ${f(y)}`;
  const n = Math.round(w / 26);
  for (let i = 0; i < n; i++) {
    const x1 = x + ((i + 1) / n) * w;
    const lift = 10 + Math.sin((i / (n - 1)) * Math.PI) * 26;
    d += `Q${f(x + ((i + 0.5) / n) * w)} ${f(y - lift)} ${f(x1)} ${f(y)}`;
  }
  d += `M${f(x - 10)} ${f(y)}H${f(x + w + 14)}`;
  for (let i = 0; i < 4; i++) d += `M${f(x + 10 + i * 6)} ${f(y + 5 + i * 4)}H${f(x + w - 20 - i * 10)}`;
  return ln(d, x, "fine", 0.2);
}

function hills(r: () => number, detail: number): Kid[] {
  let ridge = "";
  let hatchD = "";
  const yOf = (x: number) => 262 - 22 * Math.sin(x / 210 + 0.8) - 12 * Math.sin(x / 90);
  for (let x = 760; x <= VW; x += 10) ridge += `${x === 760 ? "M" : "L"}${f(x)} ${f(yOf(x))}`;
  const step = [16, 10, 7][detail - 1];
  for (let x = 770; x < VW; x += step) {
    const y = yOf(x);
    const len = 8 + r() * (SEA - 8 - y) * 0.7;
    hatchD += `M${f(x)} ${f(y + 4)}l${f(-len * 0.35)} ${f(len)}`;
  }
  return [ln(ridge, 900, "", 0.1), ln(hatchD, 1000, "fine", 0.5)];
}

function house(r: () => number, x: number, w: number, hgt: number, kind: number, detail: number): Kid {
  const base = SEA - 8;
  const top = base - hgt;
  let d = `M${f(x)} ${f(base)}V${f(top)}`;
  if (kind === 0) d += `L${f(x + w / 2)} ${f(top - w * 0.55)}L${f(x + w)} ${f(top)}`;
  else if (kind === 1) {
    const s = w / 6;
    d += `H${f(x + s)}V${f(top - 10)}H${f(x + 2 * s)}V${f(top - 20)}H${f(x + 3 * s)}V${f(top - 30)}H${f(x + 4 * s)}V${f(top - 20)}H${f(x + 5 * s)}V${f(top - 10)}H${f(x + w)}V${f(top)}`;
  } else d += `Q${f(x + w / 2)} ${f(top - w * 0.6)} ${f(x + w)} ${f(top)}`;
  d += `V${f(base)}`;
  /* windows */
  const rows = Math.max(1, Math.floor((hgt - 24) / 22));
  const cols = Math.max(1, Math.floor((w - 10) / 16));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const wx = x + 8 + j * ((w - 16) / cols) + 2, wy = top + 10 + i * 22;
      d += `M${f(wx)} ${f(wy)}h7v10h-7z`;
    }
  d += `M${f(x + w / 2 - 5)} ${f(base)}v-15h10v15`;
  /* shadow side hatching */
  let sh = "";
  const step = [7, 4.5, 3][detail - 1];
  for (let xx = x + w * 0.66; xx < x + w - 1; xx += step) sh += `M${f(xx)} ${f(top + 4 + r() * 4)}V${f(base - 2)}`;
  return h("g", null, ln(d, x, "", 0), ln(sh, x, "fine", 0.4));
}

function church(x: number): Kid {
  const base = SEA - 8;
  const d =
    `M${x} ${base}V${base - 120}H${x + 44}V${base}` +
    `M${x - 4} ${base - 120}H${x + 48}M${x + 6} ${base - 120}V${base - 168}H${x + 38}V${base - 120}` +
    `M${x + 4} ${base - 168}L${x + 22} ${base - 250}L${x + 40} ${base - 168}` +
    `M${x + 22} ${base - 250}V${base - 266}M${x + 16} ${base - 259}H${x + 28}` +
    `M${x + 14} ${base - 150}a8 8 0 0 1 16 0v12h-16z` +
    `M${x + 12} ${base}v-30a10 10 0 0 1 20 0v30` +
    `M${x + 22} ${base - 100}a9 9 0 1 0 0.1 0`;
  let hatchD = "";
  for (let i = 0; i < 12; i++) hatchD += `M${x + 24 + i * 1.3} ${base - 238 + i * 6}L${x + 37 - i * 0.2} ${base - 172}`;
  return h("g", null, ln(d, x, "bold", 0), ln(hatchD, x, "fine", 0.5));
}

function windmill(x: number, scale: number, slow: boolean): Kid {
  const base = SEA - 8;
  const s = scale;
  const top = base - 120 * s;
  const tower = `M${f(x - 26 * s)} ${f(base)}L${f(x - 15 * s)} ${f(top)}H${f(x + 15 * s)}L${f(x + 26 * s)} ${f(base)}` + `M${f(x - 20 * s)} ${f(top)}Q${f(x)} ${f(top - 26 * s)} ${f(x + 20 * s)} ${f(top)}` + `M${f(x - 6 * s)} ${f(base)}v${f(-18 * s)}h${f(12 * s)}v${f(18 * s)}M${f(x - 4 * s)} ${f(top + 30 * s)}h${f(8 * s)}v${f(10 * s)}h${f(-8 * s)}z` + `M${f(x - 24 * s)} ${f(base - 40 * s)}H${f(x + 24 * s)}`;
  let hatchD = "";
  for (let i = 0; i < 8; i++) hatchD += `M${f(x + 6 * s + i * 2.4 * s)} ${f(top + 4 * s)}L${f(x + 9 * s + i * 2.6 * s)} ${f(base - 2)}`;
  const hx = x, hy = top - 8 * s;
  let sails = "";
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.3;
    const c = Math.cos(a), sn = Math.sin(a);
    const px = -sn, py = c;
    const L = 92 * s, w0 = 4 * s, w1 = 16 * s;
    const P = (t: number, o: number) => `${f(hx + c * t + px * o)} ${f(hy + sn * t + py * o)}`;
    sails += `M${P(0, 0)}L${P(L, 0)}M${P(18 * s, w0)}L${P(L, w0)}L${P(L, w1)}L${P(18 * s, w1)}z`;
    for (let t = 26 * s; t < L; t += 12 * s) sails += `M${P(t, w0)}L${P(t, w1)}`;
  }
  return h(
    "g",
    null,
    ln(tower, x, "bold", 0.2),
    ln(hatchD, x, "fine", 0.6),
    h("g", { class: slow ? "sails slow" : "sails" }, ln(sails, x, "", 0.5), h("circle", { class: "solid", cx: f(hx), cy: f(hy), r: f(4 * s) })),
  );
}

function bridge(x0: number, x1: number): Kid {
  const deck = SEA - 46;
  const n = 3;
  const span = (x1 - x0) / n;
  let d = `M${x0 - 30} ${deck + 6}L${x0} ${deck}H${x1}L${x1 + 30} ${deck + 6}M${x0} ${deck - 10}H${x1}`;
  for (let i = 0; i <= 30; i++) d += `M${f(x0 + i * ((x1 - x0) / 30))} ${deck - 10}v10`;
  let stones = "";
  let refl = "";
  for (let i = 0; i < n; i++) {
    const a = x0 + i * span + 10, b = a + span - 20;
    const cx = (a + b) / 2, rx = (b - a) / 2;
    d += `M${f(a)} ${SEA}V${f(deck + 26)}A${f(rx)} ${f(rx * 0.7)} 0 0 1 ${f(b)} ${f(deck + 26)}V${SEA}`;
    for (let k = 1; k < 10; k++) {
      const t = Math.PI - (k / 10) * Math.PI;
      const ix = cx + Math.cos(t) * rx, iy = deck + 26 - Math.sin(t) * rx * 0.7;
      const ox = cx + Math.cos(t) * (rx + 9), oy = deck + 26 - Math.sin(t) * (rx * 0.7 + 9);
      stones += `M${f(ix)} ${f(iy)}L${f(ox)} ${f(oy)}`;
    }
    for (let k = 0; k < 6; k++) refl += `M${f(a + 6 + k * 3)} ${f(SEA + 8 + k * 7)}h${f(b - a - 12 - k * 6)}`;
  }
  return h("g", null, ln(d, x0, "bold", 0.1), ln(stones, x0, "fine", 0.5), ln(refl, x0, "fine", 0.8));
}

function boat(x: number, y: number, s: number): Kid {
  const d =
    `M${f(x - 40 * s)} ${f(y)}Q${f(x)} ${f(y + 16 * s)} ${f(x + 46 * s)} ${f(y - 4 * s)}L${f(x + 38 * s)} ${f(y - 8 * s)}H${f(x - 44 * s)}z` +
    `M${f(x)} ${f(y - 8 * s)}V${f(y - 96 * s)}` +
    `M${f(x + 3 * s)} ${f(y - 92 * s)}L${f(x + 44 * s)} ${f(y - 14 * s)}H${f(x + 3 * s)}` +
    `M${f(x - 3 * s)} ${f(y - 78 * s)}Q${f(x - 30 * s)} ${f(y - 40 * s)} ${f(x - 34 * s)} ${f(y - 14 * s)}H${f(x - 3 * s)}` +
    `M${f(x)} ${f(y - 96 * s)}l${f(10 * s)} ${f(4 * s)}l${f(-10 * s)} ${f(4 * s)}`;
  let hatchD = "";
  for (let i = 1; i < 9; i++) hatchD += `M${f(x + 3 * s)} ${f(y - 14 * s - i * 8 * s)}H${f(x + 3 * s + (44 - i * 5) * s * ((i * 8) / 78) + 2)}`;
  let ripple = "";
  for (let i = 0; i < 4; i++) ripple += `M${f(x - 50 * s + i * 6)} ${f(y + 8 + i * 6)}h${f(90 * s - i * 14)}`;
  return h("g", { class: "bob" }, ln(d, x, "bold", 0.3), ln(hatchD, x, "fine", 0.7), ln(ripple, x, "fine", 0.9));
}

function water(r: () => number, detail: number): Kid[] {
  const out: Kid[] = [];
  const step = [10, 7, 5][detail - 1];
  for (let y = SEA + 6; y < 440; y += step * (1 - (y - SEA) / 400)) {
    let d = "";
    let x = r() * 30;
    while (x < VW) {
      const len = 10 + r() * 46;
      if (r() < 0.6) d += `M${f(x)} ${f(y)}q${f(len / 2)} ${f(-2.4)} ${f(len)} 0`;
      x += len + 8 + r() * 30;
    }
    out.push(ln(d, 100 + r() * 1300, "fine", 0.6));
  }
  return out;
}

function engraving(v: ControlValues): Kid {
  const detail = Math.round(num(v, "detail", 2));
  const r = rng(1961);
  const kids: Kid[] = [];
  kids.push(...sky(r, detail), ...sun(), cloud(160, 150, 240), cloud(640, 112, 180), cloud(1430, 196, 150));
  kids.push(...hills(r, detail));
  /* quay and town */
  let quay = `M0 ${SEA - 8}H900M0 ${SEA}H900`;
  for (let x = 0; x < 900; x += 22) quay += `M${x} ${SEA - 8}v8`;
  kids.push(ln(quay, 0, "", 0.1));
  let x = 18;
  let k = 0;
  while (x < 760) {
    if (Math.abs(x - 420) < 30) {
      kids.push(church(x));
      x += 56;
      continue;
    }
    const w = 40 + Math.floor(r() * 3) * 12;
    const hgt = 60 + r() * 58;
    kids.push(house(r, x, w, hgt, k % 3, detail));
    x += w + 2;
    k++;
  }
  kids.push(windmill(870, 1, false), windmill(1450, 0.8, true));
  kids.push(bridge(1010, 1330));
  kids.push(...water(r, detail));
  /* town reflections */
  let refl = "";
  for (let i = 0; i < 70; i++) {
    const rx = 20 + r() * 740;
    refl += `M${f(rx)} ${f(SEA + 6 + r() * 20)}v${f(6 + r() * 24)}`;
  }
  kids.push(ln(refl, 300, "fine", 0.9));
  kids.push(boat(640, SEA + 26, 0.9));
  kids.push(h("g", { class: "drift" }, boat(1060, SEA + 70, 0.75)));
  /* birds */
  const birds: Kid[] = [];
  for (let i = 0; i < 5; i++) {
    const bx = 200 + i * 60 + (i % 2) * 20, by = 70 + (i % 3) * 18;
    birds.push(
      h(
        "g",
        { class: "wing", style: `animation-delay: -${f(i * 0.17)}s` },
        ln(`M${bx - 9} ${by}q4.5 -6 9 0q4.5 -6 9 0`, 400, "", 1.2),
      ),
    );
  }
  kids.push(h("g", { class: "fly" }, ...birds));
  return h("svg", { viewBox: "0 0 1600 440", preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true", focusable: "false" }, ...kids);
}

/* ---------- small icons ---------- */
const ic = (d: string): Kid => h("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, h("path", { d, fill: "none", stroke: "currentColor", "stroke-width": 1.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
const PIN = "M10 18s6-5.3 6-10a6 6 0 0 0-12 0c0 4.7 6 10 6 10zM10 10.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z";
const PHONE = "M5 2.5h3l1.5 4-2 1.2a9 9 0 0 0 4.8 4.8l1.2-2 4 1.5v3a2 2 0 0 1-2 2A14.5 14.5 0 0 1 3 4.5a2 2 0 0 1 2-2z";
const MAIL = "M3 5h14v10H3zM3 5l7 6 7-6";
const CAMERA = "M3 6.5h3l1.5-2h5L14 6.5h3v9H3zM10 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
const PINBOARD = "M10 2.5a5.5 5.5 0 0 0-2 10.6L7 17.5M10 2.5a5.5 5.5 0 0 1 1 10.9";
const PLAY = "M3 5.5h14v9H3zM8.5 7.8v4.4L12 10z";
const ARROW = "M4 10h12M11 5l5 5-5 5";

const COLS: [string, string[]][] = [
  ["Shop", ["Tableware", "Serving pieces", "Seconds sale", "Gift cards"]],
  ["Studio", ["Our story", "The painters", "Glazes", "Journal"]],
  ["Visit", ["Harbour shop", "Workshops", "Opening hours", "Getting here"]],
  ["Help", ["Shipping", "Returns", "Care guide", "Trade orders"]],
];

export const piece: Piece = {
  key: "ink-heritage-footer",
  component: "InkHeritageFooter",
  root: "dl-toile",
  tag: "footer",
  css,
  vars: (v) => ({ "--ink": color(v, "ink", "#22409c"), "--paper": color(v, "paper", "#fbfaf5"), "--speed": String(num(v, "speed", 1)) }),
  markup: (v) => {
    const brand = str(v, "brand", "Kestrelhaven");
    return [
      h(
        "div",
        { class: "top" },
        h(
          "div",
          { class: "about" },
          h("p", { class: "brand" }, h("a", { href: "#" }, brand)),
          h("p", { class: "tag" }, "Blue-and-white tableware, thrown and hand-painted by the harbour since 1961."),
          h(
            "address",
            null,
            h("span", null, ic(PIN), "4 Ropewalk Quay, Kestrelhaven"),
            h("a", { href: "#" }, ic(PHONE), "+00 1234 567 890"),
            h("a", { href: "#" }, ic(MAIL), "hello@example.com"),
          ),
          h(
            "ul",
            { class: "social" },
            h("li", null, h("a", { href: "#", "aria-label": "Instagram" }, ic(CAMERA))),
            h("li", null, h("a", { href: "#", "aria-label": "Pinterest" }, ic(PINBOARD))),
            h("li", null, h("a", { href: "#", "aria-label": "YouTube" }, ic(PLAY))),
          ),
        ),
        COLS.map(([title, links]) => h("nav", { class: "col", "aria-label": title }, h("h3", null, title), h("ul", null, links.map((l) => h("li", null, h("a", { href: "#" }, l)))))),
        h(
          "div",
          { class: "news" },
          h("h3", null, str(v, "news", "Letters from the harbour")),
          h("p", null, "New patterns, kiln days and seconds sales, about once a month."),
          h(
            "form",
            { action: "#" },
            h("label", { class: "sr", for: "toile-email" }, "Email address"),
            h("input", { id: "toile-email", type: "email", name: "email", placeholder: "Your email address", autocomplete: "email", required: true }),
            h("button", { type: "submit", "aria-label": "Subscribe" }, ic(ARROW)),
          ),
          h("p", { class: "status", role: "status", "aria-live": "polite" }),
        ),
      ),
      h("div", { class: "art" }, engraving(v)),
      h(
        "div",
        { class: "legal" },
        h("p", null, `© 2027 ${brand} Pottery Ltd. Illustrated in ink on the quay.`),
        h("a", { href: "#" }, "Privacy"),
        h("a", { href: "#" }, "Terms"),
        h("a", { href: "#" }, "Cookies"),
        h("a", { href: "#" }, "Accessibility"),
      ),
    ];
  },
  opts: (v) => ({ speed: num(v, "speed", 1) }),
  optsType: "{ speed: number; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const art = $(".art");
  const form = $("form") «as HTMLFormElement»;
  const status = $(".status");
  on(form, "submit", (e«: Event») => {
    e.preventDefault();
    const input = form.querySelector("input") «as HTMLInputElement»;
    status.textContent = input.value ? "Thank you. Check your inbox to confirm your letter subscription." : "Add your email address first.";
    if (input.value) form.reset();
  });
  if (reduce) {
    root.classList.remove("armed");
    return () => cleanups.forEach((f) => f());
  }
  root.classList.add("armed");
  cleanups.push(() => root.classList.remove("armed", "in"));
  /* Draw the engraving in when it scrolls into view. */
  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) root.classList.add("in");
  }, { threshold: 0.1 });
  io.observe(art);
  cleanups.push(() => io.disconnect());
  /* Thumbnails replay the drawing on a slow cycle. */
  let last = 0;
  loop((t) => {
    if (!o.demo) return;
    const cycle = 9 / Math.max(0.5, o.speed);
    const phase = Math.floor(t / cycle);
    if (phase !== last) {
      last = phase;
      root.classList.remove("in");
      void root.offsetWidth;
      requestAnimationFrame(() => root.classList.add("in"));
    }
  });
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1280, offsetY: 230 },
};

export const entry = sectionEntry(piece, {
  name: "Ink heritage footer",
  group: "section",
  summary: "A full site footer over a cobalt engraved harbour town that draws itself in, line by line, as it scrolls into view.",
  description:
    "Ink heritage footer pairs a complete footer (serif wordmark, contact rows with icons, social links, four link columns, a newsletter field with an arrow button and a legal row) with a wide engraving in the style of blue-and-white toile: a harbour town with rowhouses and a spire, two windmills, a stone bridge with its reflections, sailboats and gulls.\n\nEvery line of the engraving is real SVG. When the footer scrolls into view the picture draws itself in from left to right like a plate being inked: outlines first, then the cross-hatching, then the water. After that it stays quietly alive: windmill sails turn, one boat drifts across the bay, the moored boat bobs and the birds flap past.\n\nSet the ink and paper colours (cobalt on white by default), how dense the hatching is, how fast it draws, the brand and the newsletter heading.",
  controls,
  accessibility:
    "A footer landmark with labelled navigation for each column, an address block and a labelled newsletter form whose result is announced through a polite live region. Social links have accessible names. The engraving is decorative (aria-hidden, not focusable). With reduced motion it is shown fully drawn and still.",
  tags: ["footer", "illustration", "engraving", "toile", "svg", "newsletter", "draw-on-scroll"],
  tier: "premium",
  price: { amountMinor: 2800, currency: "USD" },
  tone: "light",
});
