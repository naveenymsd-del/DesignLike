import type { ControlDef } from "@/types/catalog";
import { num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../../heroes-sections/_kit";
import { ART, grainCss } from "../_art";

const controls: ControlDef[] = [
  {
    name: "palette",
    label: "Season",
    type: "select",
    options: [
      { value: "summer", label: "High summer" },
      { value: "autumn", label: "Early autumn" },
      { value: "dawn", label: "Misty dawn" },
    ],
    default: "summer",
  },
  { name: "headline", label: "Headline", type: "text", default: "The slow river weekends", maxLength: 36 },
  { name: "dates", label: "Date line", type: "text", default: "Saturdays, 14 June to 30 August 2027", maxLength: 48 },
  { name: "brand", label: "Organiser", type: "text", default: "Riverkeep Outdoor Society", maxLength: 32 },
  { name: "birds", label: "Birds overhead", type: "range", min: 0, max: 6, step: 1, default: 3 },
  { name: "motion", label: "Current speed", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-river";

const css = `
${R} {
  --paper: #f3ecdc;
  --ink: #1f2a22;
  --cream: #fbf5e6;
  position: relative;
  container-type: inline-size;
  min-height: var(--dl-fill, auto);
  display: flex;
  padding: clamp(10px, 1.6cqi, 22px);
  background: var(--paper);
  color: var(--ink);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .poster { position: relative; isolation: isolate; overflow: hidden; flex: 1; display: grid; grid-template-rows: auto 1fr auto; min-height: clamp(560px, 62cqi, 860px); border-radius: 6px; background: #4f7a45; color: var(--cream); }
${R} .poster::after { ${grainCss(0.6, "overlay")} }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: -1; }
${R} .head { position: relative; z-index: 2; padding: clamp(20px, 3.2cqi, 44px) clamp(20px, 3.6cqi, 52px) 0; max-width: 62%; }
${R} .kicker { display: flex; align-items: center; gap: 10px; margin: 0 0 14px; font-size: 13.5px; letter-spacing: .01em; }
${R} .kicker svg { width: 22px; height: 22px; }
${R} h2 { margin: 0; font: 800 clamp(48px, 8.4cqi, 128px)/.86 ${FONT.display}; letter-spacing: -.05em; text-wrap: balance; text-shadow: 0 2px 24px rgba(10, 30, 20, .35); }
${R} .dates { display: inline-block; margin: 18px 0 0; padding: 8px 14px; border-radius: 4px; background: var(--cream); color: var(--ink); font: 600 clamp(14px, 1.3cqi, 17px)/1.2 ${FONT.sans}; }
${R} .card { position: relative; z-index: 2; grid-row: 3; align-self: end; justify-self: start; width: min(420px, calc(100% - 40px)); margin: 0 0 clamp(20px, 3cqi, 40px) clamp(20px, 3.6cqi, 52px); padding: 20px 22px 22px; border-radius: 6px; background: var(--cream); color: var(--ink); box-shadow: 0 24px 40px -24px rgba(10, 30, 20, .7); }
${R} .card p { margin: 0; font-size: 15px; line-height: 1.55; color: #3c463e; }
${R} .facts { display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: 4px 22px; margin: 0 0 14px; padding: 0 0 14px; border-bottom: 1px solid rgba(31, 42, 34, .14); }
${R} .facts dt { font-size: 12px; color: #5a655c; }
${R} .facts dd { margin: 0; font-weight: 650; font-size: 15px; }
${R} .facts div { display: grid; }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; margin-top: 18px; }
${R} .go { display: inline-flex; align-items: center; gap: 10px; padding: 13px 18px; border-radius: 999px; background: #1f4d3f; color: #fff; text-decoration: none; font-weight: 600; font-size: 15px; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
${R} .go:hover { transform: translateY(-2px); }
${R} .go svg { width: 16px; height: 16px; }
${R} .map { color: var(--ink); font-size: 14.5px; text-decoration: underline; text-underline-offset: 4px; }
${R} .legend { position: absolute; z-index: 2; right: clamp(16px, 3cqi, 40px); bottom: clamp(16px, 3cqi, 40px); margin: 0; display: grid; gap: 6px; font-size: 12.5px; color: var(--cream); text-shadow: 0 1px 6px rgba(0, 0, 0, .5); }
${R} .legend span { display: flex; align-items: center; gap: 8px; }
${R} .legend i { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid currentColor; }
${R} :focus-visible { outline: 2px solid #f3c969; outline-offset: 3px; border-radius: 6px; }
@container (max-width: 760px) {
  ${R} .head { max-width: none; margin-bottom: 78cqi; }
  ${R} .poster { min-height: 0; }
  ${R} .facts { gap: 4px 16px; }
  ${R} .legend { display: none; }
}
@media (prefers-reduced-motion: reduce) { ${R} .go { transition: none; } }
`;

const leaf = h("svg", { viewBox: "0 0 22 22", "aria-hidden": "true" }, h("path", { d: "M4 18C4 9 9 4 19 3c-1 10-6 15-15 15zM4 18l8-8", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
const arrow = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));

export const piece: Piece = {
  key: "river-poster-section",
  component: "RiverPosterSection",
  root: "dl-river",
  tag: "section",
  rootAttrs: (v) => ({ "data-palette": str(v, "palette", "summer"), "aria-labelledby": "river-title" }),
  css,
  vars: () => ({}),
  markup: (v) => [
    h(
      "div",
      { class: "poster" },
      h("canvas", { "aria-hidden": "true" }),
      h(
        "header",
        { class: "head" },
        h("p", { class: "kicker" }, leaf, str(v, "brand", "Riverkeep Outdoor Society"), ", summer programme"),
        h("h2", { id: "river-title" }, str(v, "headline", "The slow river weekends")),
        h("p", { class: "dates" }, str(v, "dates", "Saturdays, 14 June to 30 August 2027")),
      ),
      h(
        "div",
        { class: "card" },
        h(
          "dl",
          { class: "facts" },
          h("div", null, h("dt", null, "Walk"), h("dd", null, "3 hours")),
          h("div", null, h("dt", null, "Depth"), h("dd", null, "Knee high")),
          h("div", null, h("dt", null, "Group"), h("dd", null, "12 people")),
        ),
        h("p", null, "Guided wading walks down the shallow bends: read the current, spot trout in the riffles and finish with tea on the gravel bar. Waders and sticks are lent on the day."),
        h("div", { class: "ctas" }, h("a", { class: "go", href: "#" }, "Reserve a wading walk", arrow), h("a", { class: "map", href: "#" }, "See the river map")),
      ),
      h("p", { class: "legend", "aria-hidden": "true" }, h("span", null, h("i", null), "Rising trout"), h("span", null, h("i", { style: "border-style: dashed" }), "Wading route")),
    ),
  ],
  opts: (v) => ({
    palette: str(v, "palette", "summer"),
    birds: num(v, "birds", 3),
    motion: num(v, "motion", 1),
  }),
  optsType: "{ palette: string; birds: number; motion: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  ${ART.rng}
  ${ART.color}
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  «type Pal = { land: string; land2: string; field: string; field2: string; forest: string; forestHi: string; sand: string; water: string; deep: string; shade: string; mist: number };»
  const PALS«: Record<string, Pal>» = {
    summer: { land: "#5e8a4c", land2: "#6f9a55", field: "#a7b85e", field2: "#c9c873", forest: "#2f5433", forestHi: "#5e8a46", sand: "#ead9ad", water: "#4f9c8e", deep: "#2a6f6c", shade: "#1d2a3a", mist: 0 },
    autumn: { land: "#8a8a4a", land2: "#9c9550", field: "#d0a457", field2: "#e2bf6f", forest: "#6b4a2c", forestHi: "#c0773c", sand: "#ecd8aa", water: "#3f8b8c", deep: "#235f68", shade: "#2a1f30", mist: 0 },
    dawn: { land: "#7b9a84", land2: "#8aa890", field: "#b8c3a2", field2: "#cfd3b4", forest: "#486a5e", forestHi: "#7f9e88", sand: "#eee2c8", water: "#8db8b4", deep: "#5f8f96", shade: "#34405a", mist: 1 },
  };
  const pal = () => PALS[o.palette] || PALS.summer;
  let W = 1, H = 1, K = 1, U = 1, now = 0, narrow = false;
  let bg«: HTMLCanvasElement | null» = null, bgKey = "";
  «type P = { x: number; y: number; nx: number; ny: number; w: number; k: number; s: number };»
  let line«: P[]» = [];

  /* River centreline: a lazy S from top to bottom, with curvature for bars and deep water. */
  const buildLine = () => {
    line = [];
    const cx = narrow ? 0.55 : 0.64;
    const amp = W * (narrow ? 0.26 : 0.16);
    let s = 0;
    let prev«: number[] | null» = null;
    for (let i = -10; i <= 130; i++) {
      const y = (i / 120) * H;
      const x = W * cx + amp * Math.sin((i / 120) * Math.PI * 2.2 + 0.6) + amp * 0.25 * Math.sin((i / 120) * Math.PI * 5 + 1);
      if (prev) s += Math.hypot(x - prev[0], y - prev[1]);
      prev = [x, y];
      line.push({ x, y, nx: 0, ny: 0, w: (82 + 16 * Math.sin(i * 0.11)) * U, k: 0, s });
    }
    for (let i = 1; i < line.length - 1; i++) {
      const a = line[i - 1], b = line[i + 1];
      const tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1;
      line[i].nx = -ty / tl;
      line[i].ny = tx / tl;
      line[i].k = (b.x - 2 * line[i].x + a.x) / (U * 3);
    }
    line[0].nx = line[1].nx; line[0].ny = line[1].ny;
    const L = line.length - 1;
    line[L].nx = line[L - 1].nx; line[L].ny = line[L - 1].ny;
  };

  const band = (g«: CanvasRenderingContext2D», left«: (p: P) => number», right«: (p: P) => number») => {
    g.beginPath();
    line.forEach((p, i) => { const d = left(p); i ? g.lineTo(p.x + p.nx * d, p.y + p.ny * d) : g.moveTo(p.x + p.nx * d, p.y + p.ny * d); });
    for (let i = line.length - 1; i >= 0; i--) { const p = line[i]; const d = -right(p); g.lineTo(p.x + p.nx * d, p.y + p.ny * d); }
    g.closePath();
  };

  «type Tree = { x: number; y: number; r: number };»
  let trees«: Tree[]» = [];
  const nearRiver = (x«: number», y«: number», pad«: number») => line.some((p) => Math.hypot(p.x - x, p.y - y) < p.w / 2 + pad);

  const paintBg = () => {
    const p = pal();
    const c = bg || (bg = document.createElement("canvas"));
    c.width = cv.width;
    c.height = cv.height;
    const g = c.getContext("2d")«!»;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.fillStyle = p.land;
    g.fillRect(0, 0, W, H);
    /* fields: tilted patchwork with crop rows */
    const r = rng(1414);
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, w = (120 + r() * 220) * U, hh = (80 + r() * 140) * U, a = -0.3 + r() * 0.25;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = [p.field, p.field2, p.land2][Math.floor(r() * 3)];
      g.fillRect(-w / 2, -hh / 2, w, hh);
      g.strokeStyle = rgba(p.shade, 0.08);
      g.lineWidth = 1.2 * U;
      g.beginPath();
      for (let k = -w / 2; k < w / 2; k += 7 * U) { g.moveTo(k, -hh / 2); g.lineTo(k, hh / 2); }
      g.stroke();
      g.strokeStyle = rgba("#fffbe8", 0.25);
      g.strokeRect(-w / 2, -hh / 2, w, hh);
      g.restore();
    }
    /* meadow strip along the water */
    g.fillStyle = p.land2;
    band(g, (q) => q.w / 2 + 60 * U, (q) => q.w / 2 + 60 * U);
    g.fill();
    /* gravel bars on the inside of bends */
    g.fillStyle = p.sand;
    band(g, (q) => q.w / 2 + Math.max(0, q.k) * 120 * U + 6 * U, (q) => q.w / 2 + Math.max(0, -q.k) * 120 * U + 5 * U);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 700; i++) {
      const q = line[Math.floor(r() * line.length)];
      const side = r() < 0.5 ? 1 : -1;
      const d = side * (q.w / 2 + r() * 60 * U);
      g.fillStyle = rgba(r() < 0.5 ? "#9a8a70" : "#ffffff", 0.35);
      g.beginPath();
      g.arc(q.x + q.nx * d, q.y + q.ny * d, (0.8 + r() * 1.8) * U, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    /* water: shallow edge, body and a deep thalweg swinging to the outside of each bend */
    g.fillStyle = mix(p.water, p.sand, 0.35);
    band(g, (q) => q.w / 2 + 3 * U, (q) => q.w / 2 + 3 * U);
    g.fill();
    g.fillStyle = p.water;
    band(g, (q) => q.w / 2 - 3 * U, (q) => q.w / 2 - 3 * U);
    g.fill();
    g.fillStyle = rgba(p.deep, 0.85);
    band(g, (q) => q.w * 0.2 - q.k * 18 * U, (q) => q.w * 0.2 + q.k * 18 * U);
    g.fill();
    /* riffles: light chevrons where the water runs over stones */
    g.strokeStyle = rgba("#ffffff", 0.35);
    g.lineWidth = 1.2 * U;
    for (let i = 8; i < line.length - 8; i += 17) {
      const q = line[i];
      for (let k = -2; k <= 2; k++) {
        const d = k * q.w * 0.14;
        g.beginPath();
        g.moveTo(q.x + q.nx * d - 4 * U, q.y + q.ny * d - 3 * U);
        g.lineTo(q.x + q.nx * d, q.y + q.ny * d);
        g.lineTo(q.x + q.nx * d + 4 * U, q.y + q.ny * d - 3 * U);
        g.stroke();
      }
    }
    /* trees along the outer banks and in clumps, shadows first */
    trees = [];
    let tries = 0;
    while (trees.length < 90 && tries < 2000) {
      tries++;
      const q = line[Math.floor(r() * line.length)];
      const side = r() < 0.5 ? 1 : -1;
      const off = side * (q.w / 2 + (14 + r() * 140) * U);
      const x = q.x + q.nx * off + (r() - 0.5) * 30 * U, y = q.y + q.ny * off;
      if (nearRiver(x, y, 12 * U)) continue;
      trees.push({ x, y, r: (8 + r() * 12) * U });
    }
    for (let i = 0; i < 40; i++) {
      const x = r() * W * (narrow ? 1 : 0.5), y = r() * H;
      if (!nearRiver(x, y, 30 * U)) trees.push({ x, y, r: (9 + r() * 10) * U });
    }
    g.fillStyle = rgba(p.shade, 0.32);
    for (const t of trees) { g.beginPath(); g.ellipse(t.x + t.r * 0.9, t.y + t.r * 0.7, t.r * 1.15, t.r * 0.9, 0.6, 0, Math.PI * 2); g.fill(); }
    for (const t of trees) {
      g.fillStyle = p.forest;
      g.beginPath(); g.arc(t.x, t.y, t.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = mix(p.forest, p.forestHi, 0.6);
      g.beginPath(); g.arc(t.x - t.r * 0.22, t.y - t.r * 0.22, t.r * 0.68, 0, Math.PI * 2); g.fill();
      g.fillStyle = rgba(p.forestHi, 0.9);
      g.beginPath(); g.arc(t.x - t.r * 0.38, t.y - t.r * 0.38, t.r * 0.3, 0, Math.PI * 2); g.fill();
    }
    /* dashed wading route along the inside bar */
    g.strokeStyle = rgba("#fff7e0", 0.85);
    g.setLineDash([5 * U, 6 * U]);
    g.lineWidth = 1.6 * U;
    g.beginPath();
    const a0 = Math.floor(line.length * 0.35), a1 = Math.floor(line.length * 0.8);
    for (let i = a0; i < a1; i++) {
      const q = line[i];
      const d = (q.k > 0 ? 1 : -1) * (q.w * 0.34);
      i === a0 ? g.moveTo(q.x + q.nx * d, q.y + q.ny * d) : g.lineTo(q.x + q.nx * d, q.y + q.ny * d);
    }
    g.stroke();
    g.setLineDash([]);
    /* soft darkening behind the headline */
    const sg = g.createLinearGradient(0, 0, W * 0.7, H * 0.5);
    sg.addColorStop(0, rgba(p.shade, 0.45));
    sg.addColorStop(1, rgba(p.shade, 0));
    g.fillStyle = sg;
    g.fillRect(0, 0, W, H);
    if (p.mist) {
      const mg = g.createLinearGradient(0, H, 0, 0);
      mg.addColorStop(0, "rgba(255,250,240,0.35)");
      mg.addColorStop(1, "rgba(255,250,240,0)");
      g.fillStyle = mg;
      g.fillRect(0, 0, W, H);
    }
    bgKey = o.palette + W + "x" + H;
  };

  const at = (f«: number», d«: number») => {
    const q = line[Math.floor(clamp(f, 0, 0.999) * line.length)];
    return { x: q.x + q.nx * d * q.w, y: q.y + q.ny * d * q.w, q };
  };
  const ring = (x«: number», y«: number», age«: number», max«: number») => {
    const a = clamp(1 - age / max, 0, 1);
    ctx.strokeStyle = "rgba(255,255,255," + (a * 0.75).toFixed(3) + ")";
    ctx.lineWidth = 1.1 * U;
    ctx.beginPath();
    ctx.ellipse(x, y, (3 + age * 9) * U, (2.4 + age * 7) * U, 0.3, 0, Math.PI * 2);
    ctx.stroke();
  };
  const person = (x«: number», y«: number», face«: number», shirt«: string», hat«: string») => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(face);
    ctx.fillStyle = rgba(pal().shade, 0.35);
    ctx.beginPath(); ctx.ellipse(6 * U, 5 * U, 7 * U, 3 * U, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shirt;
    ctx.beginPath(); ctx.ellipse(0, 0, 3 * U, 5 * U, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.arc(0.6 * U, 0, 2.7 * U, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  /* Fish rises: rings that appear at random in the water. */
  const rises«: number[][]» = [];
  «type Bird = { f: number; off: number; v: number; ph: number };»
  let birdsArr«: Bird[]» = [];
  const draw = (dt«: number») => {
    const p = pal();
    const m = o.motion;
    if (bgKey !== o.palette + W + "x" + H) paintBg();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg«!», 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    /* current: light dashes drifting downstream */
    ctx.save();
    band(ctx, (q) => q.w / 2 - 4 * U, (q) => q.w / 2 - 4 * U);
    ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,0.32)";
    ctx.lineWidth = 1.1 * U;
    ctx.lineCap = "round";
    const flow = now * 26 * U * m;
    for (let lane = -2; lane <= 2; lane++) {
      ctx.beginPath();
      const d = lane * 0.17;
      for (let i = 0; i < line.length - 1; i++) {
        const q = line[i];
        const ph = ((q.s - flow + lane * 40) % (60 * U) + 60 * U) % (60 * U);
        if (ph < 14 * U) {
          const n = line[i + 1];
          ctx.moveTo(q.x + q.nx * d * q.w, q.y + q.ny * d * q.w);
          ctx.lineTo(n.x + n.nx * d * n.w, n.y + n.ny * d * n.w);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
    /* waders with ripples, a fisher on the bar, a dog splashing */
    const waders«: [number, number, string, string][]» = [[0.42, 0.18, "#c9533f", "#f2e6c8"], [0.47, -0.12, "#2f4f7a", "#e9b23c"], [0.66, 0.1, "#f2e6c8", "#3b2a1f"]];
    waders.forEach((wd, i) => {
      const bob = reduce ? 0 : Math.sin(now * 0.6 + i) * 0.02;
      const pt = at(wd[0] + bob * 0.2, wd[1]);
      for (let k = 0; k < 3; k++) {
        const age = reduce ? k * 0.9 + 0.3 : ((now * 0.7 * Math.max(0.3, m) + k / 3 + i * 0.3) % 1) * 2.6;
        ring(pt.x, pt.y, age, 2.6);
      }
      person(pt.x, pt.y, Math.atan2(pt.q.ny, pt.q.nx), wd[2], wd[3]);
    });
    const fq = at(0.56, 0);
    const side = fq.q.k > 0 ? 1 : -1;
    const fisher = { x: fq.q.x + fq.q.nx * side * (fq.q.w / 2 + 16 * U), y: fq.q.y + fq.q.ny * side * (fq.q.w / 2 + 16 * U) };
    const tug = reduce ? 0 : Math.sin(now * 1.1) * 3 * U;
    const bob = { x: fq.q.x + fq.q.nx * side * 0.05 * fq.q.w + tug, y: fq.q.y + fq.q.ny * side * 0.05 * fq.q.w };
    ctx.strokeStyle = "rgba(40,30,20,0.8)";
    ctx.lineWidth = 1.4 * U;
    const tipX = fisher.x - fq.q.nx * side * 26 * U, tipY = fisher.y - fq.q.ny * side * 26 * U - 6 * U;
    ctx.beginPath(); ctx.moveTo(fisher.x, fisher.y); ctx.lineTo(tipX, tipY); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 0.7 * U;
    ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo((tipX + bob.x) / 2, (tipY + bob.y) / 2 + 8 * U, bob.x, bob.y); ctx.stroke();
    for (let k = 0; k < 2; k++) ring(bob.x, bob.y, reduce ? 0.6 + k : ((now * 0.5 + k / 2) % 1) * 2, 2);
    ctx.fillStyle = "#e5523a";
    ctx.beginPath(); ctx.arc(bob.x, bob.y, 1.8 * U, 0, Math.PI * 2); ctx.fill();
    person(fisher.x, fisher.y, Math.atan2(-fq.q.ny * side, -fq.q.nx * side), "#6f7f4a", "#e6d5a8");
    /* fish rises */
    if (!reduce && Math.random() < dt * 0.9 * Math.max(0.2, m)) {
      const f = 0.1 + Math.random() * 0.8;
      const pt = at(f, (Math.random() - 0.5) * 0.5);
      rises.push([pt.x, pt.y, now]);
    }
    if (reduce && !rises.length) { const pt = at(0.3, 0.1); rises.push([pt.x, pt.y, -1.2]); const p2 = at(0.82, -0.1); rises.push([p2.x, p2.y, -0.6]); }
    for (let i = rises.length - 1; i >= 0; i--) {
      const age = now - rises[i][2];
      if (age > 3.2 && !reduce) { rises.splice(i, 1); continue; }
      ring(rises[i][0], rises[i][1], age, 3.2);
      ring(rises[i][0], rises[i][1], Math.max(0, age - 0.5), 3.2);
    }
    /* birds gliding, with their shadows on the ground */
    const nb = Math.round(o.birds);
    if (birdsArr.length !== nb) {
      const r = rng(66);
      birdsArr = [];
      for (let i = 0; i < nb; i++) birdsArr.push({ f: r(), off: (r() - 0.5) * 3, v: 0.012 + r() * 0.01, ph: r() * 6 });
    }
    for (const b of birdsArr) {
      if (!reduce) b.f = (b.f + dt * b.v * Math.max(0.3, m)) % 1;
      const pt = at(1 - b.f, b.off);
      const nxt = at(1 - b.f - 0.01, b.off);
      const ang = Math.atan2(nxt.y - pt.y, nxt.x - pt.x);
      const flap = reduce ? 0.6 : 0.6 + Math.sin(now * 2.4 + b.ph) * 0.25;
      for (const pass of [0, 1]) {
        ctx.save();
        ctx.translate(pt.x + (pass ? 0 : 34 * U), pt.y + (pass ? 0 : 26 * U));
        ctx.rotate(ang);
        ctx.scale(1.7, 1.7);
        ctx.fillStyle = pass ? "#f8f3ea" : rgba(p.shade, 0.3);
        ctx.beginPath();
        ctx.moveTo(6 * U, 0);
        ctx.quadraticCurveTo(0, -12 * U * flap, -3 * U, -14 * U * flap);
        ctx.quadraticCurveTo(-1 * U, -3 * U, -6 * U, 0);
        ctx.quadraticCurveTo(-1 * U, 3 * U, -3 * U, 14 * U * flap);
        ctx.quadraticCurveTo(0, 12 * U * flap, 6 * U, 0);
        ctx.fill();
        if (pass) { ctx.fillStyle = "#2a2a2a"; ctx.beginPath(); ctx.arc(6.5 * U, 0, 1.2 * U, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
    }
  };

  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    narrow = W < 760;
    U = clamp(W / 1280, 0.6, 1.3);
    buildLine();
    paintBg();
    draw(0);
  });
  if (!reduce) loop((t, dt) => { now = t; draw(dt); });
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "River poster section",
  group: "section",
  summary: "An editorial campaign poster: a winding river from above, with waders, a fisher, rising trout and gliding birds, under a huge headline.",
  description:
    "River poster section is a seasonal feature block that reads like a printed poster. The art is an aerial view of a lazy river bend: patchwork fields with crop rows, gravel bars on the inside of each bend, a deep channel swinging to the outside, riffles, and trees whose shadows all fall the same way.\n\nThe water is alive. The current drifts downstream in faint dashes, waders stand inside their own rings, a fisher's float bobs and ripples, trout rise at random, and birds glide down the valley with their shadows sliding over the ground beneath them.\n\nA big bold headline and a cream date chip sit on the darker land, and a paper card carries the facts, copy and booking link. Switch season (high summer, early autumn, misty dawn), number of birds, current speed, headline, date line and organiser name.",
  controls,
  accessibility:
    "A labelled section with a real h2, a definition list for the walk facts and plain links. The art is a decorative canvas; the legend is hidden from screen readers. The headline sits on a darkened band of land and the details are on a solid card, both above 4.5:1. With reduced motion the river is drawn still, with a few frozen ripples.",
  tags: ["section", "poster", "illustration", "river", "aerial", "event", "campaign", "canvas"],
  tier: "premium",
  price: { amountMinor: 2600, currency: "USD" },
  tone: "light",
});
