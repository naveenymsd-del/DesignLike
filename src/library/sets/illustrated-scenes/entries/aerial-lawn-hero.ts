import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../../heroes-sections/_kit";
import { ART, grainCss } from "../_art";

const controls: ControlDef[] = [
  {
    name: "palette",
    label: "Coast",
    type: "select",
    options: [
      { value: "riviera", label: "Riviera noon" },
      { value: "baltic", label: "Northern shore" },
      { value: "evening", label: "Late swim" },
    ],
    default: "riviera",
  },
  { name: "accent", label: "Parasol colour", type: "color", default: "#e8553b" },
  { name: "headline", label: "Headline", type: "text", default: "find your quiet stretch of sand.", maxLength: 44 },
  { name: "brand", label: "Brand name", type: "text", default: "sundeck", maxLength: 18 },
  { name: "density", label: "Beach crowd", type: "range", min: 3, max: 14, step: 1, default: 8 },
  { name: "wind", label: "Wind and waves", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-lido";

const css = `
${R} {
  --ink: #1d2a2c;
  --muted: #3d4a4a;
  --accent: #e8553b;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  flex-direction: column;
  color: var(--ink);
  background: #efd9ad;
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after { ${grainCss(0.55, "multiply")} }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: -2; }
${R} .nav { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr minmax(0, 420px) 1fr; align-items: center; gap: 18px; padding: clamp(16px, 2.4cqi, 26px) clamp(18px, 4cqi, 56px); }
${R} .brand { justify-self: start; display: inline-flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; font: 650 21px/1 ${FONT.display}; letter-spacing: -.03em; text-shadow: 0 1px 12px rgba(0, 40, 60, .35); }
${R} .brand svg { width: 28px; height: 28px; }
${R} .search { position: relative; display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 6px 0 18px; border-radius: 999px; background: rgba(255, 253, 247, .94); box-shadow: 0 12px 30px -14px rgba(0, 40, 60, .55), inset 0 0 0 1px rgba(255, 255, 255, .6); transition: box-shadow .3s, transform .45s cubic-bezier(.3, 1.5, .5, 1); }
${R} .search:focus-within { transform: translateY(-1px); box-shadow: 0 16px 34px -14px rgba(0, 40, 60, .6), 0 0 0 3px rgba(255, 255, 255, .55); }
${R} .search svg { width: 18px; height: 18px; flex: none; color: #4f5d5c; }
${R} .search input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; font: inherit; font-size: 15px; color: var(--ink); outline: none; }
${R} .search input::placeholder { color: #5d6a69; }
${R} .search button { height: 36px; padding: 0 14px; border: 0; border-radius: 999px; background: var(--ink); color: #fff; font: 600 13.5px/1 ${FONT.sans}; cursor: pointer; }
${R} .side { justify-self: end; display: flex; gap: 22px; align-items: center; }
${R} .side a { white-space: nowrap; color: #fff; text-decoration: none; font-size: 15px; text-shadow: 0 1px 10px rgba(0, 40, 60, .4); }
${R} .side a.pill { padding: 10px 16px; border-radius: 999px; background: rgba(255, 255, 255, .18); border: 1px solid rgba(255, 255, 255, .5); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); text-shadow: none; }
${R} .copy { position: relative; z-index: 2; margin-top: auto; max-width: min(560px, 100%); padding: 0 clamp(18px, 4cqi, 56px) clamp(28px, 4.6cqi, 64px); }
${R} .copy::before { content: ""; position: absolute; z-index: -1; inset: -40px -60px -20px -80px; background: radial-gradient(closest-side, rgba(247, 232, 200, .85), rgba(247, 232, 200, 0)); pointer-events: none; }
${R} .tag { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 16px; padding: 6px 12px 6px 8px; border-radius: 999px; background: rgba(255, 250, 238, .8); font-size: 13px; color: var(--muted); }
${R} .tag i { width: 18px; height: 18px; border-radius: 50%; background: conic-gradient(var(--accent) 0 25%, #fff6e6 0 50%, var(--accent) 0 75%, #fff6e6 0); }
${R} h1 { margin: 0; font: 600 clamp(40px, 6cqi, 86px)/.95 ${FONT.display}; letter-spacing: -.045em; text-wrap: balance; }
${R} .sub { margin: 18px 0 0; max-width: 38ch; font-size: clamp(15px, 1.25cqi, 17px); line-height: 1.55; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin-top: 26px; }
${R} .primary { display: inline-flex; align-items: center; gap: 10px; padding: 14px 20px; border-radius: 999px; background: var(--ink); color: #fff; text-decoration: none; font-weight: 600; font-size: 15px; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
${R} .primary:hover { transform: translateY(-2px); }
${R} .primary b { width: 10px; height: 10px; border-radius: 50%; background: var(--accent); }
${R} .ghost { color: var(--ink); font-size: 15px; text-decoration: underline; text-underline-offset: 5px; }
${R} .corner { position: absolute; z-index: 2; right: clamp(18px, 4cqi, 56px); bottom: clamp(28px, 4.6cqi, 64px); margin: 0; padding: 10px 14px; border-radius: 12px; background: rgba(255, 250, 238, .86); font-size: 13px; line-height: 1.45; color: var(--muted); }
${R} .corner strong { display: block; color: var(--ink); font-weight: 600; }
${R} :focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 8px; }
@container (max-width: 1040px) {
  ${R} .side a:not(.pill) { display: none; }
}
@container (max-width: 760px) {
  ${R} .nav { grid-template-columns: 1fr auto; }
  ${R} .search { grid-column: 1 / -1; grid-row: 2; }
  ${R} .side a:not(.pill) { display: none; }
  ${R} .corner { display: none; }
  ${R} .copy { margin-top: 0; padding-top: 96cqi; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .search, ${R} .primary { transition: none; }
}
`;

const logo = h(
  "svg",
  { viewBox: "0 0 28 28", "aria-hidden": "true" },
  h("circle", { cx: 14, cy: 14, r: 12, fill: "#fff6e6" }),
  h("path", { d: "M14 2a12 12 0 0 1 12 12H14z M14 26A12 12 0 0 1 2 14h12z", fill: "currentColor" }),
  h("circle", { cx: 14, cy: 14, r: 1.6, fill: "#1d2a2c" }),
);
const lens = h("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, h("circle", { cx: 8.5, cy: 8.5, r: 5.5, fill: "none", stroke: "currentColor", "stroke-width": 1.8 }), h("path", { d: "M13 13l4 4", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round" }));

export const piece: Piece = {
  key: "aerial-lawn-hero",
  component: "AerialBeachHero",
  root: "dl-lido",
  tag: "section",
  rootAttrs: () => ({ "aria-label": "Introduction" }),
  css,
  vars: (v) => ({ "--accent": color(v, "accent", "#e8553b") }),
  markup: (v) => [
    h("canvas", { "aria-hidden": "true" }),
    h(
      "header",
      { class: "nav" },
      h("a", { class: "brand", href: "#", style: `color: ${color(v, "accent", "#e8553b")}` }, logo, h("span", { style: "color: #fff" }, str(v, "brand", "sundeck"))),
      h(
        "form",
        { class: "search", role: "search", action: "#" },
        lens,
        h("label", { class: "sr", for: "lido-q", style: "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" }, "Search beaches"),
        h("input", { id: "lido-q", type: "search", name: "q", placeholder: "Search a cove, lido or town", autocomplete: "off" }),
        h("button", { type: "submit" }, "Find a spot"),
      ),
      h("nav", { class: "side", "aria-label": "Account" }, h("a", { href: "#" }, "Map"), h("a", { href: "#" }, "Tide times"), h("a", { class: "pill", href: "#" }, "Sign in")),
    ),
    h(
      "div",
      { class: "copy" },
      h("p", { class: "tag" }, h("i", { "aria-hidden": "true" }), "214 beaches with free shade today"),
      h("h1", null, str(v, "headline", "find your quiet stretch of sand.")),
      h("p", { class: "sub" }, "Live crowd levels, water temperature and the last free parasols, for every beach within an hour of you."),
      h("div", { class: "ctas" }, h("a", { class: "primary", href: "#" }, h("b", { "aria-hidden": "true" }), "Show me quiet beaches"), h("a", { class: "ghost", href: "#" }, "How the crowd meter works")),
    ),
    h("p", { class: "corner" }, h("strong", null, "Water 23°C, light breeze"), "Sample conditions for the demo cove"),
  ],
  opts: (v) => ({
    palette: str(v, "palette", "riviera"),
    accent: color(v, "accent", "#e8553b"),
    density: num(v, "density", 8),
    wind: num(v, "wind", 1),
  }),
  optsType: "{ palette: string; accent: string; density: number; wind: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  ${ART.rng}
  ${ART.color}
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const shCv = document.createElement("canvas");
  const sx = shCv.getContext("2d")«!»;
  on($("form"), "submit", (e«: Event») => e.preventDefault());

  «type Pal = { deep: string; sea: string; shallow: string; sand: string; wet: string; pine: string; pineHi: string; shade: string; warm: number };»
  const PALS«: Record<string, Pal>» = {
    riviera: { deep: "#0f5f86", sea: "#1d93a6", shallow: "#6fd0c4", sand: "#efd9ad", wet: "#d9bd8a", pine: "#2d4a33", pineHi: "#6c8f4f", shade: "#3a2b5e", warm: 0 },
    baltic: { deep: "#2f5466", sea: "#4f8592", shallow: "#9cc4bd", sand: "#e7dcc4", wet: "#cdbd9e", pine: "#2a3f34", pineHi: "#5e7c58", shade: "#2c3550", warm: 0 },
    evening: { deep: "#1f4a72", sea: "#3c7d98", shallow: "#8cc3bf", sand: "#f0cfa0", wet: "#d6aa78", pine: "#2f3f2c", pineHi: "#8a8a4a", shade: "#4a2a5a", warm: 1 },
  };
  const pal = () => PALS[o.palette] || PALS.riviera;
  let W = 1, H = 1, K = 1, U = 1, now = 0;
  const LX = -0.82, LY = 0.5; /* shadows fall down and to the left: the sun is high on the right */
  const shoreBase = () => (W < 760 ? 0.24 : 0.3);
  const shore = (x«: number») => H * shoreBase() + H * 0.07 * Math.sin((x / W) * 3.2 + 1.1) + (x / W) * H * 0.05;

  «type Spot = { x: number; y: number; a: number; towel: string; stripe: string; pose: number; suit: string; skin: string; hair: string; parasol: boolean; ph: number };»
  let spots«: Spot[]» = [];
  «type Swimmer = { x: number; y: number; ph: number; rings: number[] };»
  let swimmers«: Swimmer[]» = [];
  const prints«: number[][]» = [];
  const walker = { u: 0, dir: 1, x: 0, y: 0, home: 0, phase: 0 };
  let builtFor = "";

  const textZone = (x«: number», y«: number») => {
    if (W < 760) {
      const c = $(".copy"), t = $(".tag");
      return y > c.offsetTop + t.offsetTop - 30 * U;
    }
    return (x < W * 0.5 && y > H * 0.4) || (x > W * 0.74 && y > H * 0.78);
  };
  const build = () => {
    const r = rng(2108);
    const n = Math.round(o.density);
    const towels = ["#f4efe4", "#2e5f8a", "#f2c14e", "#e7a1a0", "#6aa58f", "#f4efe4", "#c9533f"];
    const suits = ["#c9533f", "#22324a", "#f2c14e", "#2f7d74", "#e48aa0", "#f4efe4"];
    const skins = ["#e8bf98", "#c98f66", "#8d5a3b", "#f0cfb0", "#b57852"];
    const hairs = ["#2a1d15", "#6b4428", "#d9b37a", "#1b1b1b", "#a2542b"];
    spots = [];
    let tries = 0;
    while (spots.length < n && tries < 600) {
      tries++;
      const x = W * (0.06 + r() * 0.86);
      const y = shore(x) + 60 * U + r() * (H - shore(x) - 80 * U);
      if (textZone(x, y) || x > W * 0.86) continue;
      if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 96 * U)) continue;
      spots.push({
        x, y, a: -0.35 + r() * 0.5,
        towel: towels[Math.floor(r() * towels.length)], stripe: towels[Math.floor(r() * towels.length)],
        pose: Math.floor(r() * 3), suit: suits[Math.floor(r() * suits.length)], skin: skins[Math.floor(r() * skins.length)], hair: hairs[Math.floor(r() * hairs.length)],
        parasol: r() < 0.55, ph: r() * 6,
      });
    }
    swimmers = [];
    for (let i = 0; i < 4; i++) {
      const x = W * (0.18 + i * 0.19 + r() * 0.08);
      swimmers.push({ x, y: shore(x) - (22 + r() * 60) * U, ph: r() * 3, rings: [] });
    }
    walker.home = spots.length ? 0 : -1;
    prints.length = 0;
    builtFor = W + "x" + H + ":" + n;
  };

  const ell = (g«: CanvasRenderingContext2D», x«: number», y«: number», rx«: number», ry«: number», rot«: number», fill«: string») => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    g.fill();
  };
  const rrect = (g«: CanvasRenderingContext2D», x«: number», y«: number», w«: number», hh«: number», rad«: number») => {
    g.beginPath();
    g.roundRect(x, y, w, hh, rad);
  };

  const sea = (p«: Pal», m«: number») => {
    const swash = reduce ? 0 : Math.sin(now * 0.55) * 9 * U * Math.min(1.4, m + 0.2);
    const g = ctx.createLinearGradient(0, 0, 0, H * shoreBase() + H * 0.12);
    g.addColorStop(0, p.deep);
    g.addColorStop(0.6, p.sea);
    g.addColorStop(1, p.shallow);
    /* wet sand band where the waves reach */
    ctx.fillStyle = p.wet;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, shore(x) + 24 * U);
    ctx.lineTo(W, 0);
    ctx.fill();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, shore(x) + swash + 4 * U * Math.sin(x * 0.02 + now));
    ctx.lineTo(W, 0);
    ctx.fill();
    /* shallow glass bands */
    for (let i = 1; i <= 3; i++) {
      ctx.strokeStyle = rgba(p.shallow, 0.28 - i * 0.06);
      ctx.lineWidth = 16 * U * i;
      ctx.beginPath();
      for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, shore(x) + swash - 8 * U * i);
      ctx.stroke();
    }
    /* swash foam */
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineCap = "round";
    for (let x = 0; x < W; x += 6) {
      const wv = 1.4 + Math.sin(x * 0.05 + now * 1.3) * 1.1 + Math.sin(x * 0.013) * 0.8;
      ctx.lineWidth = Math.max(0.6, wv) * U;
      ctx.beginPath();
      ctx.moveTo(x, shore(x) + swash);
      ctx.lineTo(x + 6, shore(x + 6) + swash);
      ctx.stroke();
    }
    /* incoming wave lines, travelling shoreward */
    for (let k = 0; k < 4; k++) {
      const ph = ((now * 0.09 * (m + 0.15) + k / 4) % 1);
      const d = (1 - ph) * 140 * U + 14 * U;
      ctx.strokeStyle = "rgba(255,255,255," + (0.5 * Math.sin(ph * Math.PI)).toFixed(3) + ")";
      ctx.lineWidth = 1.4 * U;
      ctx.beginPath();
      let pen = false;
      for (let x = 0; x <= W; x += 10) {
        const gap = Math.sin(x * 0.011 + k * 2) > 0.55;
        if (gap) { pen = false; continue; }
        const y = shore(x) - d;
        if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    /* sun glints */
    const r = rng(77);
    for (let i = 0; i < 70; i++) {
      const x = r() * W;
      const y = r() * (shore(x) - 30 * U);
      const tw = reduce ? 0.5 : (Math.sin(now * (1.5 + r() * 2) + i) + 1) / 2;
      ctx.fillStyle = "rgba(255,255,255," + (tw * 0.55).toFixed(3) + ")";
      ctx.fillRect(x + Math.sin(now * 0.3 + i) * 4 * U, y, (6 + r() * 10) * U, 1.3 * U);
    }
    return swash;
  };

  /* Figure lying on a towel, seen from above. pose 0: on back, 1: on front reading, 2: sitting */
  const body = (s«: Spot», m«: number») => {
    const M = 22 * U;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.a);
    const kick = reduce ? 0 : Math.sin(now * 3 + s.ph) * 0.12 * Math.min(1, m);
    if (s.pose === 2) {
      ell(ctx, 0.05 * M, -0.12 * M, 0.38 * M, 0.08 * M, 0.15, s.skin);
      ell(ctx, 0.05 * M, 0.12 * M, 0.38 * M, 0.08 * M, -0.15, s.skin);
      ell(ctx, -0.25 * M, 0, 0.2 * M, 0.27 * M, 0, s.suit);
      ell(ctx, -0.22 * M, 0, 0.12 * M, 0.12 * M, 0, s.skin);
      ell(ctx, -0.27 * M, 0, 0.11 * M, 0.115 * M, 0, s.hair);
      ctx.restore();
      return;
    }
    /* legs */
    ctx.strokeStyle = s.skin;
    ctx.lineCap = "round";
    ctx.lineWidth = 0.15 * M;
    ctx.beginPath();
    ctx.moveTo(0.1 * M, -0.1 * M); ctx.lineTo(0.95 * M, -0.13 * M + (s.pose === 1 ? kick * M : 0));
    ctx.moveTo(0.1 * M, 0.1 * M); ctx.lineTo(0.95 * M, 0.14 * M - (s.pose === 1 ? kick * M : 0));
    ctx.stroke();
    /* arms */
    ctx.lineWidth = 0.09 * M;
    ctx.beginPath();
    if (s.pose === 1) {
      ctx.moveTo(-0.5 * M, -0.2 * M); ctx.lineTo(-0.85 * M, -0.12 * M);
      ctx.moveTo(-0.5 * M, 0.2 * M); ctx.lineTo(-0.85 * M, 0.12 * M);
    } else {
      ctx.moveTo(-0.5 * M, -0.22 * M); ctx.lineTo(-0.82 * M, -0.3 * M); ctx.lineTo(-0.88 * M, -0.08 * M);
      ctx.moveTo(-0.5 * M, 0.22 * M); ctx.lineTo(-0.05 * M, 0.3 * M);
    }
    ctx.stroke();
    rrect(ctx, -0.62 * M, -0.24 * M, 0.75 * M, 0.48 * M, 0.2 * M);
    ctx.fillStyle = s.skin;
    ctx.fill();
    rrect(ctx, -0.12 * M, -0.2 * M, 0.3 * M, 0.4 * M, 0.12 * M);
    ctx.fillStyle = s.suit;
    ctx.fill();
    if (s.pose === 0 || s.suit === "#e48aa0") { rrect(ctx, -0.52 * M, -0.2 * M, 0.2 * M, 0.4 * M, 0.08 * M); ctx.fillStyle = s.suit; ctx.fill(); }
    ell(ctx, -0.78 * M, 0, 0.14 * M, 0.13 * M, 0, s.skin);
    ell(ctx, -0.84 * M, 0, 0.13 * M, 0.135 * M, 0, s.hair);
    if (s.pose === 1) {
      ctx.fillStyle = "#fbf6ea";
      ctx.fillRect(-1.2 * M, -0.2 * M, 0.26 * M, 0.4 * M);
      ctx.fillStyle = "#c9533f";
      ctx.fillRect(-1.2 * M, -0.01 * M, 0.26 * M, 0.02 * M);
    }
    /* sunglasses on the ones facing up */
    if (s.pose === 0) { ctx.fillStyle = "#1a1a1a"; ctx.fillRect(-0.74 * M, -0.08 * M, 0.04 * M, 0.16 * M); }
    ctx.restore();
  };

  const towel = (s«: Spot») => {
    const M = 22 * U;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.a);
    rrect(ctx, -1.15 * M, -0.55 * M, 2.3 * M, 1.1 * M, 0.06 * M);
    ctx.fillStyle = s.towel;
    ctx.fill();
    ctx.fillStyle = s.stripe === s.towel ? "rgba(0,0,0,0.12)" : s.stripe;
    for (let i = 0; i < 3; i++) ctx.fillRect(-1.15 * M + (0.3 + i * 0.22) * M, -0.55 * M, 0.08 * M, 1.1 * M);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 12; i++) { ctx.fillRect(-1.2 * M, -0.5 * M + i * 0.09 * M, 0.05 * M, 0.03 * M); ctx.fillRect(1.15 * M, -0.5 * M + i * 0.09 * M, 0.05 * M, 0.03 * M); }
    ctx.restore();
  };

  const parasolAt = (s«: Spot») => [s.x - 18 * U * Math.cos(s.a), s.y - 18 * U * Math.sin(s.a) - 6 * U];
  const parasol = (s«: Spot», m«: number») => {
    const [px, py] = parasolAt(s);
    const rad = 34 * U;
    const spin = reduce ? 0 : Math.sin(now * 1.4 + s.ph) * 0.03 * m;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(s.ph + spin);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? "#fbf3e3" : o.accent;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rad, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }
    /* light from the upper right: shade the far side of the canopy */
    const g = ctx.createLinearGradient(rad * 0.7, -rad * 0.7, -rad, rad);
    g.addColorStop(0, "rgba(255,255,255,0.25)");
    g.addColorStop(1, "rgba(40,20,60,0.25)");
    ctx.rotate(-(s.ph + spin));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ell(ctx, 0, 0, 2.6 * U, 2.6 * U, 0, "#f6efe0");
    ctx.restore();
  };

  /* Pine canopy along the right edge, with sun flecks cut out of its shadow. */
  const pines = [[1.02, 0.55, 120], [0.97, 0.78, 96], [1.04, 0.98, 130], [0.93, 1.06, 80], [1.0, 0.3, 70]];
  const canopy = (g«: CanvasRenderingContext2D», dx«: number», dy«: number», sway«: number», fillA«: string», fillB«: string | null») => {
    for (let i = 0; i < pines.length; i++) {
      const [fx, fy, rr0] = pines[i];
      const cx = fx * W + dx + sway * (1 + i * 0.2), cy = fy * H + dy;
      const r = rng(i * 31 + 5);
      const rad = rr0 * U;
      g.fillStyle = fillA;
      g.beginPath();
      for (let k = 0; k < 11; k++) {
        const a = (k / 11) * Math.PI * 2 + r();
        const d = rad * (0.35 + r() * 0.45);
        const br = rad * (0.32 + r() * 0.22);
        g.moveTo(cx + Math.cos(a) * d + br, cy + Math.sin(a) * d);
        g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, br, 0, Math.PI * 2);
      }
      g.moveTo(cx + rad * 0.6, cy);
      g.arc(cx, cy, rad * 0.6, 0, Math.PI * 2);
      g.fill();
      if (fillB) {
        g.save();
        g.clip();
        const r2 = rng(i * 31 + 5);
        g.fillStyle = fillB;
        g.beginPath();
        for (let k = 0; k < 11; k++) {
          const a = (k / 11) * Math.PI * 2 + r2();
          const d = rad * (0.35 + r2() * 0.45);
          const br = rad * (0.32 + r2() * 0.22);
          const ox = cx + Math.cos(a) * d + br * 0.32, oy = cy + Math.sin(a) * d - br * 0.32;
          g.moveTo(ox + br * 0.62, oy);
          g.arc(ox, oy, br * 0.62, 0, Math.PI * 2);
        }
        g.fill();
        g.fillStyle = "rgba(255,240,190,0.22)";
        const r3 = rng(i + 90);
        for (let k = 0; k < 40; k++) {
          g.beginPath();
          g.arc(cx + (r3() - 0.5) * rad * 1.8, cy + (r3() - 0.5) * rad * 1.8, (2 + r3() * 3) * U, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
    }
  };

  const shadows = (p«: Pal», m«: number») => {
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.clearRect(0, 0, shCv.width, shCv.height);
    sx.setTransform(K, 0, 0, K, 0, 0);
    sx.fillStyle = "#000";
    const sw = reduce ? 0 : Math.sin(now * 0.8) * 7 * U * m + Math.sin(now * 1.9) * 2 * U * m;
    canopy(sx, LX * 120 * U, LY * 120 * U, sw * 1.6, "#000", null);
    /* sun flecks through the needles */
    sx.globalCompositeOperation = "destination-out";
    const r = rng(9);
    for (let i = 0; i < 90; i++) {
      const x = W * (0.72 + r() * 0.3) + sw * (1 + r());
      const y = H * (0.2 + r() * 0.9);
      sx.beginPath();
      sx.ellipse(x, y, (3 + r() * 7) * U, (2 + r() * 5) * U, 0.5, 0, Math.PI * 2);
      sx.fill();
    }
    sx.globalCompositeOperation = "source-over";
    for (const s of spots) {
      if (s.parasol) {
        const [px, py] = parasolAt(s);
        ell(sx, px + LX * 40 * U, py + LY * 40 * U, 34 * U, 26 * U, -0.5, "#000");
        sx.strokeStyle = "#000";
        sx.lineWidth = 2 * U;
        sx.beginPath(); sx.moveTo(px, py); sx.lineTo(px + LX * 40 * U, py + LY * 40 * U); sx.stroke();
      }
      ell(sx, s.x + LX * 4 * U, s.y + LY * 4 * U, 15 * U, 6 * U, s.a, "#000");
    }
    const wx = walker.x, wy = walker.y;
    sx.save();
    sx.translate(wx, wy);
    sx.rotate(Math.atan2(LY, LX));
    sx.fillRect(0, -3 * U, 26 * U, 6 * U);
    ell(sx, 29 * U, 0, 4 * U, 3.4 * U, 0, "#000");
    sx.restore();
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.globalCompositeOperation = "source-in";
    sx.fillStyle = p.shade;
    sx.fillRect(0, 0, shCv.width, shCv.height);
    sx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.3;
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(shCv, 0, 0);
    ctx.restore();
  };

  const draw = (dt«: number») => {
    const p = pal();
    const m = o.wind;
    if (builtFor !== W + "x" + H + ":" + Math.round(o.density)) build();
    ctx.setTransform(K, 0, 0, K, 0, 0);
    const sg = ctx.createLinearGradient(0, 0, W, H);
    sg.addColorStop(0, mix(p.sand, "#ffffff", 0.12));
    sg.addColorStop(1, mix(p.sand, p.wet, 0.35));
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, H);
    /* wind ripples in the dry sand */
    const r = rng(12);
    ctx.strokeStyle = rgba(p.wet, 0.45);
    ctx.lineWidth = 1 * U;
    for (let i = 0; i < 60; i++) {
      const x = r() * W, y = H * 0.35 + r() * H * 0.7, l = (20 + r() * 40) * U;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + l / 2, y - 3 * U, x + l, y + 1 * U);
      ctx.stroke();
    }
    /* footprints */
    for (const f of prints) {
      ctx.fillStyle = rgba(p.wet, 0.8 * Math.max(0, 1 - (now - f[3]) / 14));
      ctx.beginPath();
      ctx.ellipse(f[0], f[1], 2.2 * U, 1.3 * U, f[2], 0, Math.PI * 2);
      ctx.fill();
    }
    sea(p, m);
    /* swimmers and their ripples */
    for (const s of swimmers) {
      const by = reduce ? 0 : Math.sin(now * 1.6 + s.ph) * 1.5 * U;
      if (!reduce && dt > 0) {
        if (!s.rings.length || now - s.rings[s.rings.length - 1] > 1.7) s.rings.push(now);
        while (s.rings.length && now - s.rings[0] > 4) s.rings.shift();
      }
      const rings = reduce ? [now - 1, now - 2.5] : s.rings.map((t0) => now - t0);
      for (const age of rings) {
        const a = Math.max(0, 1 - age / 4);
        ctx.strokeStyle = "rgba(255,255,255," + (a * 0.7).toFixed(3) + ")";
        ctx.lineWidth = 1.2 * U;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + by, (6 + age * 12) * U, (4 + age * 8) * U, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ell(ctx, s.x + 3 * U, s.y + by + 2 * U, 6 * U, 4 * U, 0, "rgba(10,40,60,0.25)");
      ell(ctx, s.x, s.y + by, 4.2 * U, 4.2 * U, 0, "#c98f66");
      ell(ctx, s.x - 0.8 * U, s.y + by - 0.6 * U, 3.6 * U, 3.4 * U, 0, s.ph > 1.5 ? "#2a1d15" : o.accent);
    }
    /* drifting swim ring */
    const fx = W * 0.62 + (reduce ? 0 : Math.sin(now * 0.12) * 40 * U), fy = shore(W * 0.62) - 70 * U + (reduce ? 0 : Math.cos(now * 0.2) * 8 * U);
    ctx.lineWidth = 6 * U;
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = i % 2 ? "#fbf3e3" : o.accent;
      ctx.beginPath();
      ctx.arc(fx, fy, 9 * U, (i / 8) * Math.PI * 2 + now * 0.1, ((i + 1) / 8) * Math.PI * 2 + now * 0.1);
      ctx.stroke();
    }
    for (const s of spots) towel(s);
    shadows(p, m);
    for (const s of spots) body(s, m);
    /* walker heading for the water */
    const M = 22 * U;
    ctx.save();
    ctx.translate(walker.x, walker.y);
    ctx.rotate(walker.dir > 0 ? -Math.PI / 2 - 0.25 : Math.PI / 2 - 0.25);
    const st = Math.sin(walker.phase) * 0.22 * M;
    ell(ctx, st, -0.1 * M, 0.12 * M, 0.06 * M, 0, "#c98f66");
    ell(ctx, -st, 0.1 * M, 0.12 * M, 0.06 * M, 0, "#c98f66");
    ell(ctx, 0, 0, 0.14 * M, 0.25 * M, 0, "#2f7d74");
    ell(ctx, 0.02 * M, 0, 0.11 * M, 0.11 * M, 0, "#c98f66");
    ell(ctx, -0.02 * M, 0, 0.1 * M, 0.105 * M, 0, "#1b1b1b");
    ctx.restore();
    for (const s of spots) if (s.parasol) parasol(s, m);
    const sw = reduce ? 0 : Math.sin(now * 0.8) * 7 * U * m + Math.sin(now * 1.9) * 2 * U * m;
    canopy(ctx, 0, 0, sw * 0.4, p.pine, p.pineHi);
    /* warm wash for the evening palette */
    if (p.warm) {
      ctx.globalCompositeOperation = "soft-light";
      const g = ctx.createLinearGradient(W, 0, 0, H);
      g.addColorStop(0, "rgba(255,170,110,0.55)");
      g.addColorStop(1, "rgba(255,170,110,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
  };

  const stepWalker = (dt«: number») => {
    const s = spots[0];
    if (!s) return;
    const sxp = s.x + 40 * U, syp = s.y;
    const tx = sxp - 60 * U, ty = shore(sxp - 60 * U) + 4 * U;
    walker.u = clamp(walker.u + dt * 0.05 * walker.dir, 0, 1);
    if (walker.u >= 1 || walker.u <= 0) walker.dir *= -1;
    const u = smooth(walker.u);
    const nx = lerp(sxp, tx, u), ny = lerp(syp, ty, u);
    const moved = Math.hypot(nx - walker.x, ny - walker.y);
    walker.x = nx; walker.y = ny;
    walker.phase += moved * 0.35 / U;
    if (moved > 0 && Math.floor(walker.phase / Math.PI) !== Math.floor((walker.phase - moved * 0.35 / U) / Math.PI)) {
      const side = Math.floor(walker.phase / Math.PI) % 2 ? 1 : -1;
      prints.push([walker.x + side * 2.5 * U, walker.y, 0.3, now]);
      if (prints.length > 80) prints.shift();
    }
  };

  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    U = Math.max(0.55, Math.min(1.25, W / 1280));
    shCv.width = cv.width;
    shCv.height = cv.height;
    build();
    walker.u = 0.55;
    stepWalker(0);
    draw(0);
  });
  if (!reduce) {
    loop((t, dt) => {
      now = t;
      stepWalker(dt * Math.max(0.3, o.wind));
      draw(dt);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Aerial beach hero",
  group: "hero",
  summary: "A summer beach from straight above: towels, parasols and swimmers, waves washing in and a pine canopy throwing dappled shade.",
  description:
    "Aerial beach hero is a landing section painted as a flat-but-rich editorial illustration. You look straight down at a stretch of coast: the sea laps up the sand and pulls back, foam lines roll in, swimmers bob inside their own spreading ripples, a swim ring drifts and someone walks down to the water leaving footprints that slowly fade.\n\nOne sun lights everything. Parasols, people and the big pine at the edge cast soft violet shadows into a single shadow layer, and the pine's shadow is cut through with sun flecks that shimmer as the branches sway in the wind.\n\nThe nav carries a real pill search field. Choose the coast (Riviera noon, a cooler northern shore or a late swim), the parasol colour, how crowded the beach is, the wind, and your own brand and headline. Text sits on clear sand, so it stays readable without a heavy scrim.",
  controls,
  accessibility:
    "The scene is a single decorative canvas (aria-hidden). The search is a labelled form with role search, the links are real anchors and the headline is an h1. Dark text sits on pale sand with a soft paper glow behind it for contrast above 7:1. With reduced motion the beach is drawn as one still frame with the waves at rest.",
  tags: ["hero", "illustration", "beach", "aerial", "summer", "search", "canvas"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "light",
});
