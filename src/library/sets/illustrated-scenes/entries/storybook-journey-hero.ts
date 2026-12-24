import type { ControlDef } from "@/types/catalog";
import { num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Kid, type Piece } from "../../heroes-sections/_kit";
import { ART, grainCss } from "../_art";

const controls: ControlDef[] = [
  {
    name: "palette",
    label: "Light",
    type: "select",
    options: [
      { value: "morning", label: "Peach morning" },
      { value: "dusk", label: "Lavender dusk" },
      { value: "spring", label: "Bright spring" },
    ],
    default: "morning",
  },
  { name: "headline", label: "Headline", type: "text", default: "Every big goal is a walk you can map.", maxLength: 48 },
  { name: "brand", label: "Brand name", type: "text", default: "Lanternway", maxLength: 20 },
  { name: "cta", label: "Primary button", type: "text", default: "Map my first goal", maxLength: 26 },
  { name: "clouds", label: "Clouds", type: "range", min: 2, max: 7, step: 1, default: 5 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-tale";

const css = `
${R} {
  --ink: #23263a;
  --muted: #4a4d60;
  --paper: #fbf1e3;
  --pop: #e0643f;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 880px));
  display: flex;
  flex-direction: column;
  color: var(--ink);
  background: #f6dcc2;
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after { ${grainCss(0.6, "multiply")} }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: -2; }
${R} .mist { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: linear-gradient(90deg, rgba(251, 241, 227, .94) 0%, rgba(251, 241, 227, .82) 30%, rgba(251, 241, 227, 0) 56%); }
${R} .nav { position: relative; z-index: 3; display: flex; align-items: center; gap: clamp(16px, 2.6cqi, 36px); padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4.4cqi, 64px); }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 700 21px/1 ${FONT.serif}; letter-spacing: -.01em; }
${R} .brand svg { width: 28px; height: 28px; }
${R} .links { display: flex; gap: clamp(14px, 2.2cqi, 30px); margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a { color: var(--ink); text-decoration: none; font-size: 15px; }
${R} .links a:hover { text-decoration: underline; text-underline-offset: 5px; }
${R} .signin { padding: 10px 16px; border-radius: 999px; border: 1.5px solid var(--ink); color: var(--ink); text-decoration: none; font-size: 14.5px; font-weight: 600; }
${R} .copy { position: relative; z-index: 3; width: min(46%, 600px); margin: auto 0; padding: 0 0 clamp(40px, 6cqi, 90px) clamp(18px, 4.4cqi, 64px); }
${R} .kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 18px; font-size: 14px; color: var(--muted); }
${R} .kicker i { width: 26px; height: 2px; border-radius: 2px; background: var(--pop); }
${R} h1 { margin: 0; font: 600 clamp(40px, 5.4cqi, 80px)/1 ${FONT.serif}; letter-spacing: -.025em; text-wrap: balance; }
${R} .sub { margin: 20px 0 0; max-width: 40ch; font-size: clamp(15px, 1.25cqi, 17.5px); line-height: 1.6; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 28px; }
${R} .primary { display: inline-flex; align-items: center; gap: 10px; padding: 15px 22px; border-radius: 999px; background: var(--ink); color: #fff9ef; font-weight: 600; font-size: 15px; text-decoration: none; box-shadow: 0 14px 28px -16px rgba(35, 38, 58, .8); transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
${R} .primary:hover { transform: translateY(-2px); }
${R} .primary svg { width: 16px; height: 16px; }
${R} .secondary { display: inline-flex; align-items: center; gap: 8px; padding: 14px 20px; border-radius: 999px; background: rgba(255, 249, 239, .7); border: 1.5px solid rgba(35, 38, 58, .22); color: var(--ink); text-decoration: none; font-weight: 600; font-size: 15px; }
${R} .secondary:hover { border-color: var(--ink); }
${R} .steps { position: absolute; inset: 0; z-index: 2; margin: 0; padding: 0; list-style: none; pointer-events: none; }
${R} .step { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 10px; width: max-content; padding: 9px 14px 9px 9px; border-radius: 14px; background: var(--paper); box-shadow: 0 1px 0 rgba(255, 255, 255, .8) inset, 0 12px 24px -12px rgba(60, 40, 40, .45), 0 2px 6px rgba(60, 40, 40, .12); pointer-events: auto; transform: translate(-50%, -100%) translateY(-14px); transition: transform .7s cubic-bezier(.25, 1.7, .45, 1), opacity .3s; }
${R}.armed .step { opacity: 0; transform: translate(-50%, -100%) translateY(6px) scale(.6); }
${R}.armed .step.on { opacity: 1; transform: translate(-50%, -100%) translateY(-14px) scale(1); }
${R} .step:hover { transform: translate(-50%, -100%) translateY(-20px) !important; }
${R} .step::after { content: ""; position: absolute; left: 50%; bottom: -6px; width: 12px; height: 12px; background: var(--paper); transform: translateX(-50%) rotate(45deg); border-radius: 2px; }
${R} .ico { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: color-mix(in oklab, var(--tint) 22%, #fff); color: var(--tint); }
${R} .ico svg { width: 20px; height: 20px; }
${R} .step small { display: block; font-size: 11.5px; color: var(--muted); }
@container (max-width: 1100px) { ${R} .step small + strong + small { display: none; } }
${R} .step strong { display: block; font: 600 15px/1.2 ${FONT.sans}; }
${R} .check { width: 22px; height: 22px; margin-left: 4px; }
${R} .check circle { fill: none; stroke: rgba(35, 38, 58, .18); stroke-width: 1.6; }
${R} .check .fill { fill: #3f8a63; stroke: none; transform-origin: 11px 11px; transform: scale(0); transition: transform .45s cubic-bezier(.3, 1.8, .5, 1) .35s; }
${R} .check path { fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .4s cubic-bezier(.6, 0, .3, 1) .6s; }
${R} .step.on .check .fill, ${R}:not(.armed) .check .fill { transform: scale(1); }
${R} .step.on .check path, ${R}:not(.armed) .check path { stroke-dashoffset: 0; }
${R} .hint { position: absolute; z-index: 3; right: clamp(18px, 4.4cqi, 64px); bottom: clamp(16px, 2.4cqi, 28px); display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border: 0; border-radius: 999px; background: rgba(255, 249, 239, .82); color: var(--ink); font: 500 13px/1 ${FONT.sans}; cursor: pointer; }
${R} .hint svg { width: 14px; height: 14px; }
${R} :focus-visible { outline: 2px solid var(--pop); outline-offset: 3px; border-radius: 8px; }
@container (max-width: 760px) {
  ${R} .links { display: none; }
  ${R} .signin { margin-left: auto; }
  ${R} .copy { width: auto; margin: 8px 0 128cqi; padding-right: 18px; padding-bottom: 0; }
  ${R} .mist { background: linear-gradient(180deg, rgba(251, 241, 227, .9) 0%, rgba(251, 241, 227, .8) 42%, rgba(251, 241, 227, 0) 52%); }
  ${R} .step { padding: 6px 10px 6px 6px; gap: 7px; }
  ${R} .ico { width: 26px; height: 26px; }
  ${R} .step small { display: none; }
  ${R} .step strong { font-size: 13px; }
  ${R} .check { width: 18px; height: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .step, ${R} .check .fill, ${R} .check path, ${R} .primary { transition: none; }
}
`;

const icon = (d: string): Kid => h("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, h("path", { d, fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
const STEPS: [string, string, string, string][] = [
  ["Plan", "Name the summit", "M3 5l4.5-2 5 2L17 3v12l-4.5 2-5-2L3 17zM7.5 3v12M12.5 5v12", "#c0703f"],
  ["Build", "Lay the first stones", "M3 16h14M4 16v-4h5v4M9 16V9h5v7M6.5 12V8h5", "#5d7fa8"],
  ["Track", "Watch the trail grow", "M3 15l4-4 3 2 6-7M12 6h4v4", "#7b6aa6"],
  ["Reach", "Plant your flag", "M5 17V3M5 4h10l-2.5 3.5L15 11H5", "#3f8a63"],
];

const lantern = h(
  "svg",
  { viewBox: "0 0 28 28", "aria-hidden": "true" },
  h("path", { d: "M10 7h8M14 3v4M9 9h10l-1.4 12H10.4z M8 21h12", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }),
  h("circle", { cx: 14, cy: 15, r: 3, fill: "#e0643f" }),
);
const arrow = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));
const replay = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8a5 5 0 1 0 1.5-3.6M3 2.5v2.5h2.5", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round" }));

export const piece: Piece = {
  key: "storybook-journey-hero",
  component: "StorybookJourneyHero",
  root: "dl-tale",
  tag: "section",
  rootAttrs: (v) => ({ "data-palette": str(v, "palette", "morning"), "aria-label": "Introduction" }),
  css,
  vars: () => ({}),
  markup: (v) => [
    h("canvas", { "aria-hidden": "true" }),
    h("div", { class: "mist", "aria-hidden": "true" }),
    h(
      "header",
      { class: "nav" },
      h("a", { class: "brand", href: "#" }, lantern, str(v, "brand", "Lanternway")),
      h("ul", { class: "links" }, ["How it works", "Stories", "Pricing", "For teams"].map((l) => h("li", null, h("a", { href: "#" }, l)))),
      h("a", { class: "signin", href: "#" }, "Sign in"),
    ),
    h(
      "div",
      { class: "copy" },
      h("p", { class: "kicker" }, h("i", { "aria-hidden": "true" }), "A planner for long, worthwhile things"),
      h("h1", null, str(v, "headline", "Every big goal is a walk you can map.")),
      h("p", { class: "sub" }, "Turn a fuzzy ambition into a trail of small, checkable steps. We keep a light on the next one, so you always know where to put your feet."),
      h(
        "div",
        { class: "ctas" },
        h("a", { class: "primary", href: "#" }, str(v, "cta", "Map my first goal"), arrow),
        h("a", { class: "secondary", href: "#" }, "Watch a two-minute tour"),
      ),
    ),
    h(
      "ol",
      { class: "steps", "aria-label": "How it works" },
      STEPS.map(([title, line, d, tint], i) =>
        h(
          "li",
          { class: "step", "data-i": i, style: `--tint: ${tint}` },
          h("span", { class: "ico" }, icon(d)),
          h("span", null, h("small", null, `Step ${i + 1}`), h("strong", null, title), h("small", null, line)),
          h("svg", { class: "check", viewBox: "0 0 22 22", "aria-hidden": "true" }, h("circle", { cx: 11, cy: 11, r: 9.5 }), h("circle", { class: "fill", cx: 11, cy: 11, r: 9.5 }), h("path", { d: "M6.5 11.3l3 3 6-6.3", pathLength: 1 })),
        ),
      ),
    ),
    h("button", { class: "hint", type: "button" }, replay, "Walk the path again"),
  ],
  opts: (v) => ({
    palette: str(v, "palette", "morning"),
    clouds: num(v, "clouds", 5),
    motion: num(v, "motion", 1),
  }),
  optsType: "{ palette: string; clouds: number; motion: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  ${ART.rng}
  ${ART.color}
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const cards = $$(".step");
  const again = $(".hint");

  «type Pal = { skyA: string; skyB: string; skyC: string; sun: string; sea: string; far: string; far2: string; mid: string; mid2: string; front: string; front2: string; rim: string; cloud: string; cloudSh: string; cypress: string; roof: string; wall: string; path: string };»
  const PALS«: Record<string, Pal>» = {
    morning: { skyA: "#a9c6d8", skyB: "#f3d9c4", skyC: "#f8c9a2", sun: "#fff1cf", sea: "#7fb1bd", far: "#9ab7ae", far2: "#b5c8b6", mid: "#89a86f", mid2: "#a6bd7d", front: "#6f9a5a", front2: "#93b46b", rim: "#f6e3a6", cloud: "#fff8ee", cloudSh: "#d9c3c6", cypress: "#3f5e46", roof: "#cf7552", wall: "#f7eedf", path: "#fff7e6" },
    dusk: { skyA: "#8f8fbf", skyB: "#e3b3bf", skyC: "#f5c08f", sun: "#ffe0a8", sea: "#7d8db8", far: "#8f92b0", far2: "#a9a6c0", mid: "#7c8f78", mid2: "#9aa585", front: "#5e765c", front2: "#82936a", rim: "#f8cf98", cloud: "#fbeef0", cloudSh: "#b89fb8", cypress: "#34464a", roof: "#c2645a", wall: "#f3e5e2", path: "#fff2e4" },
    spring: { skyA: "#8ec3e6", skyB: "#d9ecf0", skyC: "#fbe9b8", sun: "#fff8dc", sea: "#4fa7c1", far: "#8cc0a8", far2: "#acd3b4", mid: "#79b25f", mid2: "#9dca6a", front: "#5ea550", front2: "#8cc65e", rim: "#f9f0b0", cloud: "#ffffff", cloudSh: "#c9d6e2", cypress: "#2f5a3f", roof: "#e0704b", wall: "#fffaf0", path: "#fffdf3" },
  };
  const pal = () => PALS[o.palette] || PALS.morning;
  let W = 1, H = 1, K = 1, F = 1, now = 0, built = "", narrow = false;
  let px = 0, py = 0, tpx = 0, tpy = 0;
  const layers«: Record<string, HTMLCanvasElement>» = {};
  const PAD = 24;
  const layer = (name«: string») => {
    const c = layers[name] || (layers[name] = document.createElement("canvas"));
    c.width = Math.round((W + PAD * 2) * K);
    c.height = Math.round((H + PAD * 2) * K);
    const g = c.getContext("2d")«!»;
    g.setTransform(K, 0, 0, K, PAD * K, PAD * K);
    return g;
  };

  /* Ground lines in normalised units, recomposed for narrow screens. */
  /* Narrow screens: the art lives in the band below the copy (art space 0..1 mapped onto it). */
  let t0 = 0;
  const Y = (v«: number») => (narrow ? t0 + v * (1 - t0) : v);
  const A = (v«: number») => (narrow ? v * (1 - t0) : v);
  const geo = () => narrow
    ? { hz: Y(0.2), far: [Y(0.18), A(0.03), 2.1, 0.4], mid: [Y(0.36), A(0.05), 2.8, 1.3], front: [Y(0.74), A(0.07), 2.2, 3.1], fox: [0.24, 0], pts: [[0.27, Y(0.72)], [0.42, Y(0.7)], [0.62, Y(0.62)], [0.74, Y(0.52)], [0.52, Y(0.46)], [0.3, Y(0.38)], [0.42, Y(0.28)], [0.6, Y(0.22)], [0.72, Y(0.14)]], at: [2, 4, 6, 8] }
    : { hz: 0.55, far: [0.53, 0.03, 2.4, 0.4], mid: [0.66, 0.05, 3.2, 1.3], front: [0.84, 0.07, 2.4, 2.7], fox: [0.61, 0], pts: [[0.635, 0.79], [0.6, 0.71], [0.6, 0.64], [0.7, 0.61], [0.82, 0.57], [0.8, 0.49], [0.66, 0.45], [0.73, 0.37], [0.87, 0.33]], at: [2, 4, 6, 8] };
  const ridge = (spec«: number[]», x«: number») => H * (spec[0] + spec[1] * Math.sin((x / W) * spec[2] * Math.PI + spec[3]) + spec[1] * 0.4 * Math.sin((x / W) * spec[2] * 2.7 + spec[3] * 1.7));

  const paintHill = (g«: CanvasRenderingContext2D», spec«: number[]», a«: string», b«: string», rim«: string», seed«: number», dip = 2) => {
    const rid = (x«: number») => ridge(spec, x) + Math.max(0, x / W - dip) * H * 0.5;
    g.beginPath();
    g.moveTo(-PAD, H + PAD);
    for (let x = -PAD; x <= W + PAD; x += 6) g.lineTo(x, rid(x));
    g.lineTo(W + PAD, H + PAD);
    g.closePath();
    const top = H * (spec[0] - spec[1] * 1.4);
    const gr = g.createLinearGradient(0, top, 0, H);
    gr.addColorStop(0, b);
    gr.addColorStop(1, a);
    g.fillStyle = gr;
    g.fill();
    g.save();
    g.clip();
    /* gouache strokes that follow the slope */
    const r = rng(seed);
    for (let i = 0; i < 520; i++) {
      const x = -PAD + r() * (W + PAD * 2);
      const y0 = rid(x);
      const y = y0 + r() * (H - y0 + PAD);
      const slope = (rid(x + 4) - y0) / 4;
      const len = (6 + r() * 18) * F;
      const dark = r() < 0.5;
      g.strokeStyle = rgba(dark ? mix(a, "#203020", 0.25) : mix(b, "#fffbe8", 0.25), 0.16 + r() * 0.18);
      g.lineWidth = (1.5 + r() * 2.5) * F;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + len / 2, y + slope * len / 2 - 2 * F, x + len, y + slope * len);
      g.stroke();
    }
    g.restore();
    /* rim light along the crest, brightest toward the sun */
    g.save();
    g.lineWidth = 3 * F;
    for (let x = -PAD; x <= W + PAD; x += 6) {
      const k = clamp(x / W, 0, 1);
      g.strokeStyle = rgba(rim, 0.15 + k * 0.6);
      g.beginPath();
      g.moveTo(x, rid(x) + 1.5 * F);
      g.lineTo(x + 6, rid(x + 6) + 1.5 * F);
      g.stroke();
    }
    g.restore();
  };

  const cypress = (g«: CanvasRenderingContext2D», x«: number», y«: number», hgt«: number», p«: Pal») => {
    const w = hgt * 0.2;
    g.fillStyle = rgba("#1a2a1a", 0.22);
    g.beginPath();
    g.ellipse(x - w * 0.9, y + 1, w * 1.6, w * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = p.cypress;
    g.beginPath();
    g.moveTo(x, y - hgt);
    g.bezierCurveTo(x + w * 1.1, y - hgt * 0.6, x + w * 0.9, y - hgt * 0.1, x + w * 0.3, y);
    g.lineTo(x - w * 0.3, y);
    g.bezierCurveTo(x - w * 0.9, y - hgt * 0.1, x - w * 1.1, y - hgt * 0.6, x, y - hgt);
    g.fill();
    g.fillStyle = rgba(p.rim, 0.35);
    g.beginPath();
    g.moveTo(x, y - hgt);
    g.bezierCurveTo(x + w * 1.1, y - hgt * 0.6, x + w * 0.9, y - hgt * 0.1, x + w * 0.3, y);
    g.lineTo(x + w * 0.1, y);
    g.bezierCurveTo(x + w * 0.5, y - hgt * 0.3, x + w * 0.5, y - hgt * 0.7, x, y - hgt);
    g.fill();
  };

  const house = (g«: CanvasRenderingContext2D», x«: number», y«: number», s«: number», p«: Pal», tower«: boolean») => {
    const w = s * (tower ? 0.6 : 1.2), hh = s * (tower ? 2 : 0.8);
    g.fillStyle = p.wall;
    g.fillRect(x, y - hh, w, hh);
    g.fillStyle = rgba("#5a4a60", 0.18);
    g.fillRect(x, y - hh, w * 0.35, hh);
    g.fillStyle = p.roof;
    g.beginPath();
    g.moveTo(x - s * 0.12, y - hh);
    g.lineTo(x + w / 2, y - hh - s * (tower ? 0.5 : 0.42));
    g.lineTo(x + w + s * 0.12, y - hh);
    g.fill();
    g.fillStyle = rgba("#3a3040", 0.6);
    g.fillRect(x + w * 0.6, y - hh * 0.62, s * 0.16, s * 0.22);
    if (tower) g.fillRect(x + w * 0.35, y - hh * 0.85, s * 0.18, s * 0.3);
  };

  const build = () => {
    const p = pal();
    const G = geo();
    /* sky */
    let g = layer("sky");
    const sg = g.createLinearGradient(0, -PAD, 0, H * G.hz);
    sg.addColorStop(0, p.skyA);
    sg.addColorStop(0.62, p.skyB);
    sg.addColorStop(1, p.skyC);
    g.fillStyle = sg;
    g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    const sunX = W * (narrow ? 0.8 : 0.74), sunY = H * (narrow ? Y(0.08) : 0.24);
    const halo = g.createRadialGradient(sunX, sunY, 10 * F, sunX, sunY, 340 * F);
    halo.addColorStop(0, rgba(p.sun, 0.9));
    halo.addColorStop(0.25, rgba(p.sun, 0.35));
    halo.addColorStop(1, rgba(p.sun, 0));
    g.fillStyle = halo;
    g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    g.fillStyle = p.sun;
    g.beginPath();
    g.arc(sunX, sunY, 38 * F, 0, Math.PI * 2);
    g.fill();
    /* far hills and the sea */
    g = layer("far");
    const seaTop = H * (G.hz - 0.015);
    g.fillStyle = p.sea;
    g.fillRect(-PAD, seaTop, W + PAD * 2, H * 0.3);
    g.strokeStyle = rgba("#ffffff", 0.55);
    g.lineCap = "round";
    const r = rng(5);
    for (let i = 0; i < 40; i++) {
      const x = W * (0.5 + r() * 0.5), y = seaTop + 3 * F + r() * H * 0.05;
      g.lineWidth = 1.4 * F;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (4 + r() * 14) * F, y);
      g.stroke();
    }
    paintHill(g, G.far, p.far, p.far2, p.rim, 11, narrow ? 0.3 : 0.5);
    /* mid hills with the village */
    g = layer("mid");
    paintHill(g, G.mid, p.mid, p.mid2, p.rim, 23);
    const vr = rng(8);
    const vx0 = W * (narrow ? 0.55 : 0.4);
    for (let i = 0; i < 9; i++) {
      const x = vx0 + i * 17 * F + vr() * 8 * F;
      const y = ridge(G.mid, x) + (6 + vr() * 16) * F;
      house(g, x, y, (12 + vr() * 5) * F, p, i === 4);
    }
    for (let i = 0; i < 7; i++) {
      const x = W * (narrow ? 0.1 : 0.3) + i * W * 0.1 + vr() * 20 * F;
      cypress(g, x, ridge(G.mid, x) + (8 + vr() * 10) * F, (40 + vr() * 34) * F, p);
    }
    /* front hill */
    g = layer("front");
    paintHill(g, G.front, p.front, p.front2, p.rim, 37);
    for (let i = 0; i < 3; i++) {
      const x = W * (narrow ? 0.72 + i * 0.09 : 0.86 + i * 0.05);
      cypress(g, x, ridge(G.front, x) + 30 * F, (70 + i * 14) * F, p);
    }
    /* flowers on the front hill */
    const fr = rng(19);
    for (let i = 0; i < 90; i++) {
      const x = fr() * W;
      const y = ridge(G.front, x) + (10 + fr() * 140) * F;
      g.fillStyle = fr() < 0.5 ? "#fff4e0" : rgba("#e98a6a", 0.9);
      g.beginPath();
      g.arc(x, y, (1.2 + fr() * 1.6) * F, 0, Math.PI * 2);
      g.fill();
    }
    built = o.palette + W + "x" + H;
  };

  /* Clouds: pre-painted puffs with a shaded belly and stippled texture. */
  «type Cloud = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number; v: number; depth: number };»
  let clouds«: Cloud[]» = [];
  let cloudKey = "";
  const makeClouds = () => {
    const p = pal();
    const r = rng(404);
    clouds = [];
    const n = Math.round(o.clouds);
    for (let i = 0; i < n; i++) {
      const w = (140 + r() * 160) * F, hh = w * 0.42;
      const c = document.createElement("canvas");
      c.width = Math.round(w * K);
      c.height = Math.round(hh * K);
      const g = c.getContext("2d")«!»;
      g.scale(K, K);
      const puffs«: number[][]» = [];
      const m = 6 + Math.floor(r() * 4);
      for (let k = 0; k < m; k++) {
        const u = (k + 0.5) / m;
        const rad = hh * (0.2 + Math.sin(u * Math.PI) * 0.3) * (0.8 + r() * 0.3);
        puffs.push([w * (0.1 + u * 0.8), hh - rad * 0.9 - hh * 0.06, rad]);
      }
      g.beginPath();
      for (const q of puffs) { g.moveTo(q[0] + q[2], q[1]); g.arc(q[0], q[1], q[2], 0, Math.PI * 2); }
      g.rect(w * 0.1, hh * 0.62, w * 0.8, hh * 0.3);
      g.fillStyle = p.cloud;
      g.fill();
      g.save();
      g.clip();
      const sh = g.createLinearGradient(0, hh * 0.3, 0, hh);
      sh.addColorStop(0, rgba(p.cloudSh, 0));
      sh.addColorStop(1, rgba(p.cloudSh, 0.95));
      g.fillStyle = sh;
      g.fillRect(0, 0, w, hh);
      g.fillStyle = rgba("#ffffff", 0.7);
      for (const q of puffs) { g.beginPath(); g.arc(q[0] + q[2] * 0.25, q[1] - q[2] * 0.3, q[2] * 0.55, 0, Math.PI * 2); g.fill(); }
      for (let k = 0; k < 260; k++) {
        g.fillStyle = r() < 0.5 ? rgba(p.cloudSh, 0.25) : rgba("#ffffff", 0.5);
        g.fillRect(r() * w, r() * hh, 1.2 * F, 1.2 * F);
      }
      g.restore();
      const top = narrow ? Y(-0.05) : 0.06;
      clouds.push({ c, x: r() * W, y: H * (top + r() * (narrow ? A(0.12) : 0.34)), w, h: hh, v: 4 + r() * 6, depth: 0.5 + r() * 0.8 });
    }
    cloudKey = o.palette + n + W + "x" + H;
  };

  /* The path: Catmull-Rom through the points, sampled with arc length. */
  let pts«: number[][]» = [];
  let lens«: number[]» = [];
  const samplePath = () => {
    const G = geo();
    const P = G.pts.map((q) => [q[0] * W, q[1] * H]);
    pts = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < 20; k++) {
        const t = k / 20, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    pts.push(P[P.length - 1]);
    lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1];
    cards.forEach((c, i) => {
      const j = G.at[i] * 20;
      c.style.left = (pts[j][0] / W) * 100 + "%";
      c.style.top = (pts[j][1] / H) * 100 + "%";
    });
  };

  let prog = reduce ? 1 : 0, playing = !reduce, holdT = 0;
  const shown = new Set«<number>»();
  const reset = () => {
    prog = 0;
    holdT = 0;
    playing = true;
    shown.clear();
    cards.forEach((c) => c.classList.remove("on"));
  };
  if (!reduce) root.classList.add("armed");
  cleanups.push(() => root.classList.remove("armed"));
  on(again, "click", () => {
    if (reduce) return;
    reset();
  });

  const fox = (x«: number», y«: number», s«: number», t«: number», m«: number») => {
    const sway = Math.sin(t * 1.6) * 0.12 * m;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(40,30,40,0.22)";
    ctx.beginPath();
    ctx.ellipse(-4, 1, 26, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    /* tail */
    ctx.save();
    ctx.translate(-12, -20);
    ctx.rotate(sway);
    ctx.fillStyle = "#d96a2e";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-14, 6, -30, -2, -30, -18);
    ctx.bezierCurveTo(-30, -30, -18, -34, -14, -28);
    ctx.bezierCurveTo(-18, -16, -8, -8, 2, -8);
    ctx.fill();
    ctx.fillStyle = "#fff3e2";
    ctx.beginPath();
    ctx.moveTo(-26, -26);
    ctx.bezierCurveTo(-24, -33, -16, -33, -14, -28);
    ctx.bezierCurveTo(-17, -24, -20, -22, -26, -26);
    ctx.fill();
    ctx.restore();
    /* legs */
    ctx.fillStyle = "#4a2c22";
    ctx.beginPath(); ctx.roundRect(-10, -12, 4.5, 12, 2); ctx.roundRect(-3, -12, 4.5, 12, 2); ctx.roundRect(5, -12, 4.5, 12, 2); ctx.roundRect(11, -12, 4.5, 12, 2); ctx.fill();
    /* body */
    ctx.fillStyle = "#e07434";
    ctx.beginPath();
    ctx.ellipse(1, -21, 16, 11, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(120,40,30,0.25)";
    ctx.beginPath();
    ctx.ellipse(-1, -16, 14, 6, 0, 0, Math.PI);
    ctx.fill();
    /* bedroll */
    ctx.fillStyle = "#6b5b8e";
    ctx.beginPath(); ctx.roundRect(-11, -36, 17, 8, 4); ctx.fill();
    ctx.strokeStyle = "#f3e4c8"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-6, -36); ctx.lineTo(-6, -28); ctx.moveTo(1, -36); ctx.lineTo(1, -28); ctx.stroke();
    /* chest */
    ctx.fillStyle = "#fff3e2";
    ctx.beginPath(); ctx.ellipse(12, -24, 5.5, 8, 0.2, 0, Math.PI * 2); ctx.fill();
    /* scarf with a fluttering tail */
    const fl = Math.sin(t * 5) * 3 * m;
    ctx.fillStyle = "#2f8f86";
    ctx.beginPath(); ctx.roundRect(5, -34, 13, 5.5, 2.5); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, -32);
    ctx.quadraticCurveTo(-4, -34 + fl, -12, -29 + fl * 1.4);
    ctx.lineTo(-11, -25 + fl * 1.4);
    ctx.quadraticCurveTo(-3, -29 + fl, 7, -29);
    ctx.fill();
    /* head */
    ctx.fillStyle = "#e07434";
    ctx.beginPath(); ctx.arc(14, -41, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -45); ctx.quadraticCurveTo(26, -42, 29, -38.5); ctx.quadraticCurveTo(22, -35, 15, -36); ctx.fill();
    ctx.fillStyle = "#fff3e2";
    ctx.beginPath(); ctx.moveTo(15, -36); ctx.quadraticCurveTo(22, -35, 29, -38.5); ctx.quadraticCurveTo(22, -38, 17, -40); ctx.fill();
    ctx.fillStyle = "#2b1d1a";
    ctx.beginPath(); ctx.arc(29, -38.6, 1.8, 0, Math.PI * 2); ctx.fill();
    const blink = (t % 4.2) < 0.12 ? 0.2 : 1;
    ctx.beginPath(); ctx.ellipse(17.5, -43, 1.4, 1.6 * blink, 0, 0, Math.PI * 2); ctx.fill();
    /* ears */
    ctx.fillStyle = "#e07434";
    ctx.beginPath(); ctx.moveTo(7, -46); ctx.lineTo(8, -58); ctx.lineTo(14, -48); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, -48); ctx.lineTo(17, -59); ctx.lineTo(20, -46); ctx.fill();
    ctx.fillStyle = "#4a2c22";
    ctx.beginPath(); ctx.moveTo(9, -48); ctx.lineTo(9, -55); ctx.lineTo(12, -48.5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, -48); ctx.lineTo(17, -55.5); ctx.lineTo(18.5, -47); ctx.fill();
    /* walking stick and lantern */
    ctx.strokeStyle = "#7a4e2c";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(30, -64); ctx.stroke();
    ctx.fillStyle = "#4a2c22";
    ctx.beginPath(); ctx.ellipse(21, -26, 4, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    const lx = 30, ly = -64;
    const swing = Math.sin(t * 2.1) * 0.18 * m;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(swing);
    const pulse = 0.75 + Math.sin(t * 3.3) * 0.12 * Math.min(1, m) + Math.sin(t * 7.1) * 0.05 * Math.min(1, m);
    const glow = ctx.createRadialGradient(0, 14, 1, 0, 14, 34);
    glow.addColorStop(0, "rgba(255,214,120," + (0.75 * pulse).toFixed(3) + ")");
    glow.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 14, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3b2a22"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 6); ctx.stroke();
    ctx.fillStyle = "#3b2a22";
    ctx.beginPath(); ctx.roundRect(-5, 6, 10, 3, 1); ctx.roundRect(-5, 20, 10, 3, 1); ctx.fill();
    ctx.fillStyle = "#ffd77a";
    ctx.beginPath(); ctx.moveTo(-4, 9); ctx.lineTo(4, 9); ctx.lineTo(5, 20); ctx.lineTo(-5, 20); ctx.fill();
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath(); ctx.ellipse(0, 15, 1.6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  };

  const draw = (dt«: number») => {
    if (built !== o.palette + W + "x" + H) { build(); samplePath(); }
    if (cloudKey !== o.palette + Math.round(o.clouds) + W + "x" + H) makeClouds();
    const m = o.motion;
    const G = geo();
    ctx.setTransform(K, 0, 0, K, 0, 0);
    const put = (name«: string», depth«: number») => ctx.drawImage(layers[name], -PAD + px * depth, -PAD + py * depth, W + PAD * 2, H + PAD * 2);
    put("sky", 0);
    for (const c of clouds) {
      if (!reduce) c.x += c.v * dt * m * F;
      if (c.x > W + 20) c.x = -c.w - 20;
      ctx.drawImage(c.c, c.x + px * c.depth * 1.6, c.y + py * c.depth, c.w, c.h);
    }
    put("far", 0.25);
    put("mid", 0.55);
    put("front", 1);
    /* dotted path, revealed as the traveller walks it */
    const total = lens[lens.length - 1] || 1;
    const upto = prog * total;
    ctx.fillStyle = pal().path;
    const gap = 11 * F;
    for (let d = 0; d < upto; d += gap) {
      let j = 0;
      while (j < lens.length - 1 && lens[j + 1] < d) j++;
      const seg = lens[j + 1] - lens[j] || 1;
      const u = (d - lens[j]) / seg;
      const q0 = pts[j], q1 = pts[Math.min(pts.length - 1, j + 1)];
      const x = lerp(q0[0], q1[0], u), y = lerp(q0[1], q1[1], u);
      const dep = clamp(1 - d / total, 0.3, 1);
      ctx.fillStyle = "rgba(60,40,40,0.18)";
      ctx.beginPath(); ctx.arc(x + px * dep + 1 * F, y + py * dep + 1.5 * F, 3 * F * (0.6 + dep * 0.4), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal().path;
      ctx.beginPath(); ctx.arc(x + px * dep, y + py * dep, 3 * F * (0.6 + dep * 0.4), 0, Math.PI * 2); ctx.fill();
    }
    const fx = W * G.fox[0] + px, fy = ridge(G.front, W * G.fox[0]) + 4 * F + py;
    fox(fx, fy, F * (narrow ? 1.05 : 1.25), now, reduce ? 0 : m);
  };

  const step = (dt«: number») => {
    const G = geo();
    if (playing) {
      prog = Math.min(1, prog + dt * 0.24 * Math.max(0.4, o.motion));
      const total = lens[lens.length - 1] || 1;
      G.at.forEach((a, i) => {
        if (prog * total >= lens[a * 20] - 4 && !shown.has(i)) { shown.add(i); cards[i].classList.add("on"); }
      });
      if (prog >= 1) playing = false;
    } else if (o.demo) {
      holdT += dt;
      if (holdT > 4.5) reset();
    }
    px += (tpx - px) * Math.min(1, dt * 3);
    py += (tpy - py) * Math.min(1, dt * 3);
    if (o.demo) { tpx = Math.sin(now * 0.4) * 10; tpy = Math.cos(now * 0.3) * 4; }
  };

  on(root, "pointermove", (e«: PointerEvent») => {
    if (reduce || o.demo) return;
    const r = root.getBoundingClientRect();
    tpx = ((e.clientX - r.left) / r.width - 0.5) * -22;
    tpy = ((e.clientY - r.top) / r.height - 0.5) * -10;
  });
  on(root, "pointerleave", () => { tpx = 0; tpy = 0; });

  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    narrow = W < 760;
    if (narrow) { const c = $(".copy"); t0 = (c.offsetTop + c.offsetHeight + 10) / H; }
    F = narrow ? clamp(W / 560, 0.55, 0.9) : clamp(Math.min(W / 1280, H / 800) * 1.05, 0.5, 1.3);
    build();
    makeClouds();
    samplePath();
    draw(0);
  });
  if (!reduce) {
    /* start walking once the section is actually seen */
    let seen = false;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) seen = true; }, { threshold: 0.12 });
    io.observe(root);
    cleanups.push(() => io.disconnect());
    loop((t, dt) => {
      now = t;
      if (seen) step(dt);
      draw(dt);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Storybook journey hero",
  group: "hero",
  summary: "A painted storybook landscape where a little fox traveller sets off and a dotted trail pops up four steps: plan, build, track, reach.",
  description:
    "Storybook journey hero turns a four-step how-it-works into a picture-book opening. A soft gouache landscape (rolling hills, a hillside village with terracotta roofs, cypress trees, a strip of sea and puffy textured clouds) is lit by a low sun, with rim light along every ridge.\n\nOn the nearest hill stands an original character: a small fox traveller with a scarf, a bedroll and a lantern on a stick. When the section comes into view a dotted trail draws itself from the fox's feet across the hills, and four step cards pop up along it one by one, each ticking its check mark as it lands. Clouds drift and the layers shift with the pointer for depth; a small button walks the path again.\n\nPick the light (peach morning, lavender dusk or bright spring), the number of clouds, motion intensity, brand, headline and button copy. On phones the art recomposes below the headline and the cards shrink to compact chips.",
  controls,
  accessibility:
    "The landscape is a decorative canvas (aria-hidden). The steps are a real ordered list labelled How it works, so screen readers get them in order regardless of the animation, and the check marks are decorative. A paper mist behind the copy keeps the headline and buttons above 7:1. With reduced motion the path and all four cards are shown at once and nothing drifts.",
  tags: ["hero", "illustration", "storybook", "steps", "onboarding", "character", "canvas"],
  tier: "premium",
  price: { amountMinor: 3600, currency: "USD" },
  tone: "light",
  featured: true,
});
