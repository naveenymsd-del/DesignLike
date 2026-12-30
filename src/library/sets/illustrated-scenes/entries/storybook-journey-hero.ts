import type { ControlDef } from "@/types/catalog";
import { num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../../heroes-sections/_kit";
import { ART, grainCss } from "../_art";

/*
 * Storybook journey hero: a hand-folded pop-up book on a linen table.
 *
 * The book is a real "theatre" pop-up: the lower page lies on the table, the
 * upper page stands as the sky, and five die-cut card layers stand between
 * them on V-folds. Everything is drawn on one canvas with a small perspective
 * camera; each paper plane is rendered in pixel-snapped strips so the layers
 * rise in true perspective, catch the key light and cast shadows onto the
 * page and the sky behind them. A paper pull-tab (a real range input) walks
 * a little paper traveller through four chapters of the trip.
 */

const controls: ControlDef[] = [
  {
    name: "palette",
    label: "Paper and light",
    type: "select",
    options: [
      { value: "dusk", label: "Harbour dusk" },
      { value: "snow", label: "First snow" },
      { value: "noon", label: "Summer noon" },
    ],
    default: "dusk",
  },
  { name: "headline", label: "Headline", type: "text", default: "Your trip, folded into a book that stands up.", maxLength: 48 },
  { name: "brand", label: "Brand name", type: "text", default: "Foldaway Press", maxLength: 20 },
  { name: "cta", label: "Primary button", type: "text", default: "Tell us about your trip", maxLength: 26 },
  { name: "rise", label: "Pop-up height", type: "range", min: 0.7, max: 1.15, step: 0.05, default: 1 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-tale";

const SERIF = `"Newsreader", "Iowan Old Style", "Palatino Linotype", Georgia, serif`;
const SANS = `"Inter Tight", ${FONT.sans}`;

const css = `
${R} {
  --table: #18201e;
  --text: #f3eee4;
  --muted: #c2bbad;
  --accent: #f2b552;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 900px));
  display: flex;
  flex-direction: column;
  color: var(--text);
  background: var(--table);
  font-family: ${SANS};
}
${R}[data-palette="snow"] { --table: #22272c; --accent: #f0c27a; }
${R}[data-palette="noon"] { --table: #231f1b; }
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after { ${grainCss(0.28, "soft-light")} }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 0; }
${R} .nav { position: relative; z-index: 3; display: flex; align-items: center; gap: clamp(16px, 2.6cqi, 36px); padding: clamp(16px, 2.2cqi, 28px) clamp(20px, 4.6cqi, 72px); }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; font: 400 22px/1 ${SERIF}; letter-spacing: -.01em; }
${R} .brand svg { width: 30px; height: 30px; }
${R} .links { display: flex; gap: clamp(14px, 2.2cqi, 32px); margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a, ${R} .orders { color: var(--text); text-decoration: none; font-size: 15px; text-underline-offset: 6px; text-decoration-thickness: 1px; }
${R} .links a:hover, ${R} .orders:hover { text-decoration-line: underline; }
${R} .orders { padding: 9px 15px; border: 1px solid rgba(243, 238, 228, .38); border-radius: 4px; font-weight: 500; }
${R} .copy { position: relative; z-index: 2; width: min(40%, 580px); margin: auto 0; padding: 0 0 clamp(56px, 8cqi, 120px) clamp(20px, 4.6cqi, 72px); }
${R} h1 { margin: 0; font: 400 clamp(44px, 5.5cqi, 86px)/1 ${SERIF}; letter-spacing: -.028em; text-wrap: balance; }
${R} .sub { margin: 24px 0 0; max-width: 41ch; font-size: clamp(15.5px, 1.2cqi, 17.5px); line-height: 1.6; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-top: 32px; }
${R} .primary { display: inline-flex; align-items: center; padding: 16px 24px; border-radius: 3px; background: linear-gradient(180deg, #f7f2e8, #ebe3d3); color: #1d1b17; font-weight: 600; font-size: 15.5px; text-decoration: none; box-shadow: 0 1px 0 rgba(255, 255, 255, .7) inset, 0 -1px 0 rgba(0, 0, 0, .12) inset, 0 14px 26px -14px rgba(0, 0, 0, .9), 0 2px 4px rgba(0, 0, 0, .3); transition: transform .5s cubic-bezier(.3, 1.7, .45, 1), box-shadow .5s; }
${R} .primary:hover { transform: translateY(-3px) rotate(-.8deg); box-shadow: 0 1px 0 rgba(255, 255, 255, .7) inset, 0 -1px 0 rgba(0, 0, 0, .12) inset, 0 22px 30px -16px rgba(0, 0, 0, .9), 0 3px 6px rgba(0, 0, 0, .3); }
${R} .again { display: inline-flex; align-items: center; gap: 9px; padding: 8px 0; border: 0; background: none; color: var(--text); font: 500 15px/1.2 ${SANS}; text-decoration: underline; text-decoration-color: rgba(243, 238, 228, .4); text-underline-offset: 6px; cursor: pointer; }
${R} .again:hover { text-decoration-color: var(--text); }
${R} .again svg { width: 18px; height: 18px; flex: none; }
${R} .note { margin: 30px 0 0; font: italic 300 16px/1.45 ${SERIF}; color: var(--muted); }
${R} .book-space { position: absolute; z-index: 1; left: 41%; right: 2.5%; top: 9%; bottom: 2%; pointer-events: none; }
${R} .pull { position: absolute; z-index: 3; left: 0; top: 0; width: min(330px, 84cqi); display: grid; justify-items: center; gap: 8px; transform: translateX(-50%); opacity: 0; transition: opacity .6s; }
${R} .pull.placed { opacity: 1; }
${R} .cap { margin: 0; min-height: 2.9em; display: flex; align-items: baseline; justify-content: center; gap: 10px; text-align: center; font: italic 300 19px/1.3 ${SERIF}; color: var(--text); }
${R} .cap-no { flex: none; font: italic 400 15px/1 ${SERIF}; color: var(--accent); }
${R} .pull.turn .cap { animation: dl-tale-turn .55s cubic-bezier(.2, 1.5, .4, 1); }
@keyframes dl-tale-turn { from { opacity: .1; transform: translateY(6px) rotateX(55deg); } to { opacity: 1; transform: none; } }
${R} .slot { width: 100%; }
${R} .tab { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 36px; margin: 0; background: transparent; cursor: grab; }
${R} .tab:active { cursor: grabbing; }
${R} .tab::-webkit-slider-runnable-track { height: 7px; border-radius: 4px; background: #070a09; box-shadow: inset 0 2px 3px rgba(0, 0, 0, .9), 0 1px 0 rgba(255, 255, 255, .14); }
${R} .tab::-moz-range-track { height: 7px; border-radius: 4px; background: #070a09; box-shadow: inset 0 2px 3px rgba(0, 0, 0, .9), 0 1px 0 rgba(255, 255, 255, .14); }
${R} .tab::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 52px; height: 32px; margin-top: -13px; border: 0; border-radius: 4px 4px 14px 14px; background: radial-gradient(circle at 50% 118%, rgba(60, 45, 30, .22) 0 10px, transparent 11px), repeating-linear-gradient(90deg, transparent 0 21px, rgba(60, 45, 30, .16) 21px 22px, transparent 22px 25px), linear-gradient(180deg, #f8f3e9, #e4dbc9); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), 0 8px 12px -5px rgba(0, 0, 0, .75), 0 1px 2px rgba(0, 0, 0, .4); }
${R} .tab::-moz-range-thumb { width: 52px; height: 32px; border: 0; border-radius: 4px 4px 14px 14px; background: radial-gradient(circle at 50% 118%, rgba(60, 45, 30, .22) 0 10px, transparent 11px), repeating-linear-gradient(90deg, transparent 0 21px, rgba(60, 45, 30, .16) 21px 22px, transparent 22px 25px), linear-gradient(180deg, #f8f3e9, #e4dbc9); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), 0 8px 12px -5px rgba(0, 0, 0, .75), 0 1px 2px rgba(0, 0, 0, .4); }
${R} .ticks { display: flex; justify-content: space-between; padding: 8px 20px 0; font: italic 400 13px/1 ${SERIF}; color: var(--muted); }
${R} .ticks i { width: 12px; text-align: center; font-style: inherit; }
${R} .hint { margin: 2px 0 0; font-size: 13px; color: var(--muted); }
${R} :focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; border-radius: 4px; }
${R} .tab:focus-visible { outline-offset: 2px; border-radius: 10px; }
@container (max-width: 820px) {
  ${R} .links { display: none; }
  ${R} .orders { margin-left: auto; }
  ${R} .copy { width: auto; margin: 10px 0 0; padding: 0 20px; }
  ${R} h1 { font-size: clamp(38px, 10.4cqi, 60px); }
  ${R} .sub { margin-top: 16px; }
  ${R} .ctas { margin-top: 22px; }
  ${R} .note { display: none; }
  ${R} .book-space { position: relative; left: auto; right: auto; top: auto; bottom: auto; height: calc(88cqi + 150px); margin: 6px 8px 10px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .primary, ${R} .pull { transition: none; }
  ${R} .pull.turn .cap { animation: none; }
}
`;

const bookMark = h(
  "svg",
  { viewBox: "0 0 30 30", "aria-hidden": "true" },
  h("path", { d: "M3 22.5l12 3 12-3V9l-12 3L3 9z", fill: "none", stroke: "currentColor", "stroke-width": 1.5, "stroke-linejoin": "round" }),
  h("path", { d: "M15 12v13.5", fill: "none", stroke: "currentColor", "stroke-width": 1.5 }),
  h("path", { d: "M9.5 17.5l3-6 2.5 4 3-7 3.5 9.5", fill: "none", stroke: "#f2b552", "stroke-width": 1.5, "stroke-linejoin": "round", "stroke-linecap": "round" }),
);
const rewind = h(
  "svg",
  { viewBox: "0 0 18 18", "aria-hidden": "true" },
  h("path", { d: "M2.5 13.5l6.5 1.5 6.5-1.5V4l-6.5 1.5L2.5 4z", fill: "none", stroke: "currentColor", "stroke-width": 1.3, "stroke-linejoin": "round" }),
  h("path", { d: "M9 5.5V15", fill: "none", stroke: "currentColor", "stroke-width": 1.3 }),
);

const FIRST = "We left before the bakery opened.";

export const piece: Piece = {
  key: "storybook-journey-hero",
  component: "StorybookJourneyHero",
  root: "dl-tale",
  tag: "section",
  rootAttrs: (v) => ({ "data-palette": str(v, "palette", "dusk"), "aria-label": "Introduction" }),
  css,
  vars: () => ({}),
  markup: (v) => [
    h("canvas", { "aria-hidden": "true" }),
    h(
      "header",
      { class: "nav" },
      h("a", { class: "brand", href: "#" }, bookMark, str(v, "brand", "Foldaway Press")),
      h("ul", { class: "links" }, ["Sample books", "How a book is made", "Gift a book", "Journal"].map((l) => h("li", null, h("a", { href: "#" }, l)))),
      h("a", { class: "orders", href: "#" }, "Your orders"),
    ),
    h(
      "div",
      { class: "copy" },
      h("h1", null, str(v, "headline", "Your trip, folded into a book that stands up.")),
      h(
        "p",
        { class: "sub" },
        "Send us your photos and the small stories you keep retelling. Our paper engineers cut, fold and glue them into a pop-up book of your trip, one family at a time.",
      ),
      h(
        "div",
        { class: "ctas" },
        h("a", { class: "primary", href: "#" }, str(v, "cta", "Tell us about your trip")),
        h("button", { class: "again", type: "button" }, rewind, "Read it from the start"),
      ),
      h("p", { class: "note" }, "Every spread is cut from 300 gsm card and folded by hand."),
    ),
    h("div", { class: "book-space", "aria-hidden": "true" }),
    h(
      "div",
      { class: "pull" },
      h("p", { class: "cap", "aria-live": "polite" }, h("span", { class: "cap-no" }, "I"), h("span", { class: "cap-line" }, FIRST)),
      h(
        "div",
        { class: "slot" },
        h("input", {
          class: "tab",
          type: "range",
          min: 0,
          max: 3,
          step: 1,
          value: 0,
          "aria-label": "Pull the tab to walk through the story",
          "aria-valuetext": `Chapter one: ${FIRST}`,
        }),
        h("div", { class: "ticks", "aria-hidden": "true" }, h("i", null, "I"), h("i", null, "II"), h("i", null, "III"), h("i", null, "IV")),
      ),
      h("p", { class: "hint" }, "Pull the paper tab to walk the story"),
    ),
  ],
  opts: (v) => ({
    palette: str(v, "palette", "dusk"),
    rise: num(v, "rise", 1),
    motion: num(v, "motion", 1),
  }),
  optsType: "{ palette: string; rise: number; motion: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  /* Self-hosted type (Newsreader + Inter Tight). Falls back to system serif and sans if the file is absent. */
  const FONT_HREF = "/media/websites/fonts/photographer-portfolio-website.css";
  if (!document.querySelector('link[href="' + FONT_HREF + '"]')) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = FONT_HREF;
    document.head.appendChild(l);
  }
  ${ART.rng}
  ${ART.color}
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d")«!»;
  let cx = bctx;
  const space = $(".book-space");
  const pull = $(".pull");
  const tab = $(".tab") «as HTMLInputElement»;
  const capNo = $(".cap-no");
  const capLine = $(".cap-line");
  const again = $(".again");
  const CH = [
    ["I", "Chapter one", "We left before the bakery opened."],
    ["II", "Chapter two", "Lost a mitten on the old stone bridge."],
    ["III", "Chapter three", "Found the village with the blue doors."],
    ["IV", "Chapter four", "Waved at the lighthouse until it waved back."],
  ];

  «type Pal = { table: string; pool: string; cloth: string; foil: string; paper: string; back: string; ink: string; skyTop: string; skyMid: string; skyLow: string; sun: string; sea: string; far: string; tower: string; band: string; hills: string; wall: string; roof: string; door: string; win: string; stone: string; trees: string; pines: string; grass: string; ground: string; river: string; path: string; coat: string; cloud: string; stars: boolean; snow: boolean; glow: boolean; lamp: boolean; sunY: number };»
  const PALS«: Record<string, Pal>» = {
    dusk: { table: "#18201e", pool: "#4e4b3d", cloth: "#6b2b2c", foil: "#d9b46c", paper: "#efe8da", back: "#e4dccc", ink: "#1b1620", skyTop: "#1c2d4c", skyMid: "#4d5884", skyLow: "#de9878", sun: "#f2b552", sea: "#2c4867", far: "#3a5475", tower: "#efe8da", band: "#b3403a", hills: "#4f6b5c", wall: "#e5d6be", roof: "#9a4238", door: "#3f6f9e", win: "#ffcf73", stone: "#a49886", trees: "#3a5747", pines: "#27423a", grass: "#5c7d4d", ground: "#7a9570", river: "#335c7b", path: "#f1e8d4", coat: "#f2b552", cloud: "#c79aa0", stars: true, snow: false, glow: true, lamp: true, sunY: 0.29 },
    snow: { table: "#22272c", pool: "#4a545e", cloth: "#2b4560", foil: "#e4e0d4", paper: "#f1eee7", back: "#e6e2d9", ink: "#18202a", skyTop: "#8aa5ba", skyMid: "#c3d1db", skyLow: "#eef0ec", sun: "#f8f2e2", sea: "#5a778c", far: "#8ea4b5", tower: "#f6f3ec", band: "#b8463d", hills: "#e8edef", wall: "#d6cab8", roof: "#7b4842", door: "#3f6f9e", win: "#f6c56a", stone: "#959fa5", trees: "#455e5e", pines: "#304c4a", grass: "#e4eaec", ground: "#dfe6e9", river: "#6a8aa0", path: "#8797a2", coat: "#c4473b", cloud: "#f6f7f5", stars: false, snow: true, glow: true, lamp: true, sunY: 0.52 },
    noon: { table: "#231f1b", pool: "#4b4237", cloth: "#2c5a4d", foil: "#e3c47e", paper: "#f2ecdf", back: "#e7e0d1", ink: "#1c1a16", skyTop: "#4a96c1", skyMid: "#93c3db", skyLow: "#e4f0ea", sun: "#fff0bc", sea: "#28799f", far: "#6a9bb3", tower: "#f6f2e9", band: "#d2553c", hills: "#7ca662", wall: "#f1e5d0", roof: "#cc5e3e", door: "#2f6b9c", win: "#3a4954", stone: "#c4b59c", trees: "#3c744e", pines: "#2b5942", grass: "#76a650", ground: "#a2bc79", river: "#3c8db3", path: "#fbf6e8", coat: "#e0563d", cloud: "#fbfcfa", stars: false, snow: false, glow: false, lamp: false, sunY: 0.7 },
  };
  const pal = () => PALS[o.palette] || PALS.dusk;

  /* ---------- world: x right, y up, z toward the reader. Spine on z = 0. */
  const PW = 1.5, PD = 1, M = 0.04, TB = 0.022, TP = 0.03, G0 = TB + TP, OFF = TP + TB * 0.5;
  const LT = [-0.62, 0.72, 0.42];
  const ln = Math.hypot(LT[0], LT[1], LT[2]);
  LT[0] /= ln; LT[1] /= ln; LT[2] /= ln;
  const OPEN = (100 * Math.PI) / 180, SHUT = (3 * Math.PI) / 180;
  const BETA = 0.6, DIST = 3.5, TY = 0.3, TZ = 0.46;
  let camX = 0, camB = BETA, Cy = 0, Cz = 0, cbt = 1, sbt = 0;
  const setCam = () => { cbt = Math.cos(camB); sbt = Math.sin(camB); Cy = TY + DIST * sbt; Cz = TZ + DIST * cbt; };
  let S = 1, OX = 0, OY = 0, PX = 0, PY = 0, PZ = 1;
  const P = (x«: number», y«: number», z«: number») => {
    const dx = x - camX, dy = y - Cy, dz = z - Cz;
    const yc = dy * cbt - dz * sbt;
    const zc = Math.max(0.05, -dy * sbt - dz * cbt);
    PZ = zc;
    PX = OX + (S * dx) / zc;
    PY = OY - (S * yc) / zc;
  };
  /* true when the face with normal (0, ny, nz) at (y, z) looks toward the camera */
  const faces = (ny«: number», nz«: number», y«: number», z«: number») => ny * (Cy - y) + nz * (Cz - z) > 0;

  /* ---------- strip renderer: a flat sprite on a plane whose rows are parallel to x. */
  «type At = (v: number) => number[];»
  const plane = (img«: HTMLCanvasElement», x0«: number», w«: number», hh«: number», at«: At», alpha«: number») => {
    if (alpha <= 0.003 || hh <= 0) return;
    const iw = img.width, ih = img.height;
    const a0 = at(0), a1 = at(hh * 0.5), a2 = at(hh);
    P(x0 + w * 0.5, a0[0], a0[1]); const y0 = PY;
    P(x0 + w * 0.5, a1[0], a1[1]); const y1 = PY;
    P(x0 + w * 0.5, a2[0], a2[1]); const y2 = PY;
    const n = Math.max(2, Math.min(520, Math.ceil((Math.abs(y1 - y0) + Math.abs(y2 - y1)) / 1.2)));
    cx.globalAlpha = alpha;
    let d = a0[2] || 0;
    P(x0 + d, a0[0], a0[1]);
    let sl = PX, sr = 0, vs = 0, es = Math.round(PY);
    P(x0 + w + d, a0[0], a0[1]); sr = PX;
    for (let k = 1; k <= n; k++) {
      const v = (hh * k) / n;
      const q = at(v);
      d = q[2] || 0;
      P(x0 + d, q[0], q[1]);
      const lx = PX, ly = PY;
      P(x0 + w + d, q[0], q[1]);
      const rx = PX;
      const e = Math.round(ly);
      if (e !== es || k === n) {
        const top = Math.min(e, es), hgt = Math.abs(e - es);
        const L = (sl + lx) * 0.5, Rr = (sr + rx) * 0.5;
        if (hgt > 0 && Rr - L > 0.4) {
          const s0 = ih * (1 - v / hh), sh = (ih * (v - vs)) / hh;
          cx.drawImage(img, 0, Math.max(0, s0), iw, Math.max(0.01, Math.min(sh, ih - s0)), L, top, Rr - L, hgt);
        }
        sl = lx; sr = rx; vs = v; es = e;
      }
    }
    cx.globalAlpha = 1;
  };

  /* ---------- sprites */
  let pxu = 400;
  const mk = (w«: number», hh«: number») => {
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(w * pxu));
    c.height = Math.max(2, Math.round(hh * pxu));
    const g = c.getContext("2d")«!»;
    g.scale(c.width / w, c.height / hh);
    return { c, g };
  };
  const solid = (col«: string») => {
    const c = document.createElement("canvas");
    c.width = c.height = 4;
    const g = c.getContext("2d")«!»;
    g.fillStyle = col;
    g.fillRect(0, 0, 4, 4);
    return c;
  };
  const tile = document.createElement("canvas");
  tile.width = tile.height = 160;
  {
    const tg = tile.getContext("2d")«!»;
    const r = rng(77);
    for (let i = 0; i < 1500; i++) {
      tg.fillStyle = r() < 0.55 ? "rgba(70,52,36," + (0.03 + r() * 0.07).toFixed(3) + ")" : "rgba(255,255,255," + (0.04 + r() * 0.09).toFixed(3) + ")";
      tg.fillRect(r() * 160, r() * 160, r() < 0.2 ? 2 : 1, 1);
    }
    tg.lineCap = "round";
    for (let i = 0; i < 110; i++) {
      const x = r() * 160, y = r() * 160, a = r() * 6.3, l = 3 + r() * 9;
      tg.strokeStyle = r() < 0.5 ? "rgba(80,60,40,0.07)" : "rgba(255,255,255,0.1)";
      tg.lineWidth = 0.7;
      tg.beginPath();
      tg.moveTo(x, y);
      tg.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.6, y + Math.sin(a + 0.6) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l);
      tg.stroke();
    }
  }
  const grain = (c«: HTMLCanvasElement», k = 1) => {
    const g = c.getContext("2d")«!»;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = k;
    const pat = g.createPattern(tile, "repeat");
    if (pat) { g.fillStyle = pat; g.fillRect(0, 0, c.width, c.height); }
    g.restore();
  };
  const band = (mask«: HTMLCanvasElement», dx«: number», dy«: number», col«: string») => {
    const c = document.createElement("canvas");
    c.width = mask.width; c.height = mask.height;
    const g = c.getContext("2d")«!»;
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = col;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-out";
    g.drawImage(mask, dx, dy);
    return c;
  };
  const soft = (src«: HTMLCanvasElement», f«: number») => {
    const a = document.createElement("canvas");
    a.width = Math.max(2, Math.round(src.width / f)); a.height = Math.max(2, Math.round(src.height / f));
    a.getContext("2d")«!».drawImage(src, 0, 0, a.width, a.height);
    const b = document.createElement("canvas");
    b.width = Math.max(2, Math.round(a.width / 2)); b.height = Math.max(2, Math.round(a.height / 2));
    b.getContext("2d")«!».drawImage(a, 0, 0, b.width, b.height);
    return b;
  };
  «type Cut = { face: HTMLCanvasElement; back: HTMLCanvasElement; sil: HTMLCanvasElement; blur: HTMLCanvasElement };»
  /* A die-cut card: shape() fills the silhouette, paint() prints the artwork. */
  const cut = (w«: number», hh«: number», shape«: (g: CanvasRenderingContext2D) => void», paint«: (g: CanvasRenderingContext2D) => void», p«: Pal»)«: Cut» => {
    const m = mk(w, hh);
    m.g.fillStyle = p.ink;
    shape(m.g);
    const f = mk(w, hh);
    paint(f.g);
    f.g.fillStyle = vgrad(f.g, hh - 0.07, hh, rgba(p.ink, 0), rgba(p.ink, 0.3));
    f.g.fillRect(0, hh - 0.07, w, 0.07);
    grain(f.c);
    f.g.save();
    f.g.setTransform(1, 0, 0, 1, 0, 0);
    f.g.globalCompositeOperation = "destination-in";
    f.g.drawImage(m.c, 0, 0);
    f.g.globalCompositeOperation = "source-over";
    const e = Math.max(1.5, pxu * 0.0032);
    f.g.globalAlpha = 0.5;
    f.g.drawImage(band(m.c, e, e, "#fffaf0"), 0, 0);
    f.g.globalAlpha = 0.4;
    f.g.drawImage(band(m.c, -e, -e, "#1a1410"), 0, 0);
    f.g.restore();
    const b = mk(w, hh);
    b.g.fillStyle = p.back;
    b.g.fillRect(0, 0, w, hh);
    grain(b.c, 1.2);
    b.g.setTransform(1, 0, 0, 1, 0, 0);
    b.g.globalCompositeOperation = "destination-in";
    b.g.drawImage(m.c, 0, 0);
    b.g.globalCompositeOperation = "source-over";
    b.g.globalAlpha = 0.35;
    b.g.drawImage(band(m.c, -e, -e, "#1a1410"), 0, 0);
    return { face: f.c, back: b.c, sil: m.c, blur: soft(m.c, 6) };
  };

  /* drawing helpers in sprite space: u to the right, y down, the fold line at y = hh */
  const Yf = (hh«: number», f«: number») => hh * (1 - f);
  const ridge = (g«: CanvasRenderingContext2D», w«: number», hh«: number», pts«: number[][]») => {
    g.beginPath();
    g.moveTo(0, hh);
    g.lineTo(0, Yf(hh, pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      g.quadraticCurveTo(a[0], Yf(hh, a[1]), (a[0] + b[0]) / 2, (Yf(hh, a[1]) + Yf(hh, b[1])) / 2);
    }
    const last = pts[pts.length - 1];
    g.lineTo(last[0], Yf(hh, last[1]));
    g.lineTo(w, hh);
    g.closePath();
    g.fill();
  };
  const fAt = (pts«: number[][]», u«: number») => {
    for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0] || 1)); }
    return pts[pts.length - 1][1];
  };
  const blob = (g«: CanvasRenderingContext2D», x«: number», y«: number», r«: number», col«: string», a«: number») => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(col, a));
    gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const washes = (g«: CanvasRenderingContext2D», w«: number», hh«: number», seed«: number», a«: number») => {
    const r = rng(seed);
    for (let i = 0; i < 26; i++) blob(g, r() * w, r() * hh, (0.04 + r() * 0.16) * Math.max(w, hh), r() < 0.5 ? "#ffffff" : "#20180f", a * (0.4 + r() * 0.6));
  };
  const vgrad = (g«: CanvasRenderingContext2D», y0«: number», y1«: number», a«: string», b«: string») => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, a);
    gr.addColorStop(1, b);
    return gr;
  };

  /* ---------- the five standing layers */
  «type Glow = { u: number; f: number };»
  «type Spr = { x: number; v: number };»
  «type Leaf = { z: number; x0: number; w: number; hb: number; hh: number; cut: Cut | null; glows: Glow[]; lamp: Glow | null; s: Spr };»
  const LEAVES«: Leaf[]» = [
    { z: 0.1, x0: -0.72, w: 1.44, hb: 0.62, hh: 0.62, cut: null, glows: [], lamp: null, s: { x: 0, v: 0 } },
    { z: 0.3, x0: -0.72, w: 1.17, hb: 0.4, hh: 0.4, cut: null, glows: [], lamp: null, s: { x: 0, v: 0 } },
    { z: 0.5, x0: -0.28, w: 1.0, hb: 0.34, hh: 0.34, cut: null, glows: [], lamp: null, s: { x: 0, v: 0 } },
    { z: 0.68, x0: -0.72, w: 0.72, hb: 0.26, hh: 0.26, cut: null, glows: [], lamp: null, s: { x: 0, v: 0 } },
    { z: 0.88, x0: -0.75, w: 1.5, hb: 0.12, hh: 0.12, cut: null, glows: [], lamp: null, s: { x: 0, v: 0 } },
  ];

  const H0 = [[0, 0.1], [0.16, 0.17], [0.34, 0.12], [0.52, 0.19], [0.68, 0.15], [0.8, 0.22], [0.86, 0.4], [0.92, 0.47], [1.22, 0.48], [1.32, 0.38], [1.4, 0.3], [1.44, 0.27]];
  const tower = (g«: CanvasRenderingContext2D», hh«: number») => {
    g.beginPath();
    g.moveTo(1.083, Yf(hh, 0.46)); g.lineTo(1.157, Yf(hh, 0.46)); g.lineTo(1.145, Yf(hh, 0.88)); g.lineTo(1.095, Yf(hh, 0.88)); g.closePath(); g.fill();
    g.fillRect(1.08, Yf(hh, 0.905), 0.08, hh * 0.025);
    g.fillRect(1.098, Yf(hh, 0.965), 0.044, hh * 0.06);
    g.beginPath(); g.arc(1.12, Yf(hh, 0.965), 0.024, Math.PI, 0); g.fill();
    g.fillRect(1.118, Yf(hh, 0.965) - 0.034, 0.004, 0.012);
  };
  const cottage = (g«: CanvasRenderingContext2D», hh«: number») => {
    g.fillRect(0.975, Yf(hh, 0.56), 0.085, hh * 0.11);
    g.beginPath(); g.moveTo(0.965, Yf(hh, 0.56)); g.lineTo(1.0175, Yf(hh, 0.65)); g.lineTo(1.07, Yf(hh, 0.56)); g.closePath(); g.fill();
  };
  const leaf0 = (L«: Leaf», p«: Pal») => {
    const w = L.w, hh = L.hh;
    L.lamp = { u: 1.12, f: 0.935 };
    return cut(w, hh, (g) => { ridge(g, w, hh, H0); tower(g, hh); cottage(g, hh); }, (g) => {
      g.fillStyle = vgrad(g, Yf(hh, 0.5), hh, mix(p.far, "#ffffff", 0.12), mix(p.far, p.ink, 0.12));
      g.fillRect(0, 0, w, hh);
      const r = rng(31);
      g.lineCap = "round";
      for (let i = 0; i < 26; i++) {
        const f0 = 0.05 + r() * 0.36, u0 = 0.86 + r() * 0.3;
        g.strokeStyle = rgba(r() < 0.6 ? p.ink : "#ffffff", 0.07 + r() * 0.07);
        g.lineWidth = 0.002 + r() * 0.002;
        g.beginPath(); g.moveTo(u0, Yf(hh, f0)); g.quadraticCurveTo(u0 + 0.08, Yf(hh, f0 + 0.015), u0 + 0.12 + r() * 0.12, Yf(hh, f0 - 0.01)); g.stroke();
      }
      g.fillStyle = mix(p.hills, p.far, 0.35);
      g.save();
      g.beginPath(); g.rect(0.8, 0, 0.64, hh); g.clip();
      ridge(g, w, hh, H0);
      g.fillStyle = mix(p.far, p.ink, 0.06);
      ridge(g, w, hh, H0.map((q) => [q[0], q[1] - 0.045]));
      g.restore();
      for (let i = 0; i < 120; i++) {
        const u = r() * 0.84, top = fAt(H0, u);
        g.strokeStyle = rgba(p.snow ? "#ffffff" : mix(p.far, "#f4e7c8", 0.5), 0.25 + r() * 0.3);
        g.lineWidth = 0.0025;
        const y = Yf(hh, top * (0.3 + r() * 0.65));
        g.beginPath(); g.moveTo(u, y); g.lineTo(u + 0.004, y - 0.012 - r() * 0.01); g.stroke();
      }
      if (p.snow) { g.fillStyle = "#f4f6f6"; ridge(g, w, hh, H0); g.fillStyle = p.far; ridge(g, w, hh, H0.map((q) => [q[0], q[1] - 0.035])); }
      g.fillStyle = p.tower;
      tower(g, hh);
      g.save();
      g.beginPath(); g.moveTo(1.083, Yf(hh, 0.46)); g.lineTo(1.157, Yf(hh, 0.46)); g.lineTo(1.145, Yf(hh, 0.88)); g.lineTo(1.095, Yf(hh, 0.88)); g.closePath(); g.clip();
      g.fillStyle = p.band;
      g.fillRect(1.07, Yf(hh, 0.64), 0.1, hh * 0.07);
      g.fillRect(1.07, Yf(hh, 0.8), 0.1, hh * 0.07);
      g.fillStyle = rgba(p.ink, 0.18);
      g.fillRect(1.128, 0, 0.04, hh);
      g.restore();
      g.fillStyle = rgba(p.ink, 0.85);
      g.fillRect(1.08, Yf(hh, 0.905), 0.08, hh * 0.025);
      g.fillStyle = p.lamp ? p.win : mix(p.sea, "#ffffff", 0.35);
      g.fillRect(1.103, Yf(hh, 0.958), 0.034, hh * 0.048);
      g.fillStyle = rgba(p.ink, 0.6);
      g.fillRect(1.119, Yf(hh, 0.958), 0.002, hh * 0.048);
      g.fillStyle = p.band;
      g.beginPath(); g.arc(1.12, Yf(hh, 0.965), 0.024, Math.PI, 0); g.fill();
      g.fillStyle = p.wall;
      g.fillRect(0.975, Yf(hh, 0.56), 0.085, hh * 0.11);
      g.fillStyle = p.roof;
      g.beginPath(); g.moveTo(0.965, Yf(hh, 0.56)); g.lineTo(1.0175, Yf(hh, 0.65)); g.lineTo(1.07, Yf(hh, 0.56)); g.closePath(); g.fill();
      g.fillStyle = p.glow ? p.win : rgba(p.ink, 0.6);
      g.fillRect(1.03, Yf(hh, 0.535), 0.014, 0.016);
    }, p);
  };

  const H1 = [[0, 0.5], [0.12, 0.64], [0.28, 0.56], [0.44, 0.68], [0.6, 0.55], [0.78, 0.46], [0.94, 0.32], [1.06, 0.2], [1.17, 0.12]];
  const HOUSES = [[0.08, 0.075, 0.2, 0.1], [0.18, 0.065, 0.16, 0.09], [0.27, 0.085, 0.22, 0.1], [0.385, 0.045, 0.2, 0.12], [0.47, 0.075, 0.18, 0.09], [0.56, 0.065, 0.15, 0.08]];
  const leaf1 = (L«: Leaf», p«: Pal») => {
    const w = L.w, hh = L.hh;
    const glows«: Glow[]» = [];
    const house = (g«: CanvasRenderingContext2D», q«: number[]», col«: string | null», roof«: string | null») => {
      const base = fAt(H1, q[0] + q[1] / 2) - 0.14;
      const x = q[0], wd = q[1], top = base + q[2] + 0.14;
      if (col) g.fillStyle = col;
      g.fillRect(x, Yf(hh, top), wd, hh * (top - base));
      if (roof) g.fillStyle = roof;
      g.beginPath(); g.moveTo(x - 0.008, Yf(hh, top)); g.lineTo(x + wd / 2, Yf(hh, top + q[3])); g.lineTo(x + wd + 0.008, Yf(hh, top)); g.closePath(); g.fill();
      return top;
    };
    const c = cut(w, hh, (g) => { ridge(g, w, hh, H1); HOUSES.forEach((q) => house(g, q, null, null)); }, (g) => {
      g.fillStyle = vgrad(g, Yf(hh, 0.7), hh, mix(p.hills, "#fff8e0", 0.14), mix(p.hills, p.ink, 0.2));
      g.fillRect(0, 0, w, hh);
      const r = rng(41);
      for (let i = 0; i < 7; i++) {
        g.fillStyle = rgba(i % 2 ? "#ffffff" : p.ink, 0.06);
        g.beginPath();
        const y = Yf(hh, 0.1 + i * 0.07);
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y - 0.02 - r() * 0.02, w * 0.6, y + 0.02, w, y - 0.01);
        g.lineTo(w, y + 0.012); g.bezierCurveTo(w * 0.6, y + 0.032, w * 0.3, y - 0.01, 0, y + 0.012);
        g.fill();
      }
      if (p.snow) { g.fillStyle = "rgba(160,180,195,0.35)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * w, Yf(hh, r() * 0.5), 0.03, 0.004, 0, 0, 6.3); g.fill(); } }
      HOUSES.forEach((q, i) => {
        const top = house(g, q, p.wall, p.roof);
        g.fillStyle = rgba(p.ink, 0.16);
        g.fillRect(q[0] + q[1] * 0.62, Yf(hh, top), q[1] * 0.38, hh * 0.3);
        if (p.snow) { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(q[0] - 0.008, Yf(hh, top)); g.lineTo(q[0] + q[1] / 2, Yf(hh, top + q[3])); g.lineTo(q[0] + q[1] + 0.008, Yf(hh, top)); g.lineTo(q[0] + q[1] / 2, Yf(hh, top + q[3] * 0.55)); g.closePath(); g.fill(); }
        const base = top - q[2];
        if (i === 3) {
          g.fillStyle = p.glow ? p.win : rgba(p.ink, 0.7);
          g.beginPath(); g.arc(q[0] + q[1] / 2, Yf(hh, top - 0.08), 0.009, 0, 6.3); g.fill();
          glows.push({ u: q[0] + q[1] / 2, f: top - 0.08 });
          return;
        }
        g.fillStyle = p.door;
        g.fillRect(q[0] + q[1] * 0.18, Yf(hh, base + 0.075), 0.016, hh * 0.075);
        g.fillStyle = p.glow ? p.win : rgba(p.ink, 0.7);
        const wx = q[0] + q[1] * 0.55, wy = base + q[2] * 0.62;
        g.fillRect(wx, Yf(hh, wy), 0.014, hh * 0.05);
        if (p.glow && i % 2 === 0) glows.push({ u: wx + 0.007, f: wy - 0.025 });
      });
      for (const t of [[0.7, 0.53], [0.79, 0.47], [0.88, 0.38]]) {
        g.fillStyle = mix(p.trees, p.ink, 0.25);
        g.fillRect(t[0] - 0.003, Yf(hh, t[1]), 0.006, hh * 0.08);
        g.fillStyle = p.snow ? "#f2f5f6" : p.trees;
        g.beginPath(); g.arc(t[0], Yf(hh, t[1] + 0.07), 0.026, 0, 6.3); g.fill();
        g.fillStyle = rgba("#ffffff", 0.14);
        g.beginPath(); g.arc(t[0] - 0.008, Yf(hh, t[1] + 0.085), 0.012, 0, 6.3); g.fill();
      }
    }, p);
    L.glows = glows;
    return c;
  };

  const leaf2 = (L«: Leaf», p«: Pal») => {
    const w = L.w, hh = L.hh;
    const body = (g«: CanvasRenderingContext2D») => {
      g.beginPath();
      g.moveTo(0.0, hh); g.lineTo(0.03, Yf(hh, 0.3)); g.lineTo(0.13, Yf(hh, 0.64)); g.lineTo(0.13, Yf(hh, 0.74)); g.lineTo(0.61, Yf(hh, 0.74)); g.lineTo(0.61, Yf(hh, 0.64)); g.lineTo(0.71, Yf(hh, 0.3)); g.lineTo(0.74, hh); g.closePath(); g.fill();
    };
    const arch = (g«: CanvasRenderingContext2D») => { g.beginPath(); g.ellipse(0.37, hh, 0.16, hh * 0.56, 0, Math.PI, 0); g.fill(); };
    const trees = (g«: CanvasRenderingContext2D», shadeCol«: string | null») => {
      for (const t of [[0.81, 0.95, 0.075], [0.94, 0.72, 0.055]]) {
        g.fillRect(t[0] - 0.006, Yf(hh, t[1] * 0.55), 0.012, hh * t[1] * 0.55);
        for (let k = 0; k < 5; k++) {
          const a = k * 1.3;
          g.beginPath(); g.arc(t[0] + Math.cos(a) * t[2] * 0.45, Yf(hh, t[1]) + t[2] * 0.9 + Math.sin(a) * t[2] * 0.4, t[2] * 0.62, 0, 6.3); g.fill();
        }
        if (shadeCol) { const keep = g.fillStyle; g.fillStyle = shadeCol; g.beginPath(); g.arc(t[0] + t[2] * 0.3, Yf(hh, t[1]) + t[2] * 1.15, t[2] * 0.5, 0, 6.3); g.fill(); g.fillStyle = keep; }
      }
      g.beginPath(); g.ellipse(0.68, hh, 0.045, hh * 0.28, 0, Math.PI, 0); g.fill();
    };
    return cut(w, hh, (g) => {
      body(g);
      g.globalCompositeOperation = "destination-out"; arch(g); g.globalCompositeOperation = "source-over";
      trees(g, null);
    }, (g) => {
      g.fillStyle = p.stone;
      g.fillRect(0, 0, w, hh);
      const r = rng(52);
      g.strokeStyle = rgba(p.ink, 0.22);
      g.lineWidth = 0.0022;
      for (let row = 0; row < 9; row++) {
        const y = Yf(hh, 0.06 + row * 0.085);
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        for (let u = (row % 2) * 0.025; u < 0.75; u += 0.05 + r() * 0.012) { g.beginPath(); g.moveTo(u, y); g.lineTo(u, y + hh * 0.085); g.stroke(); }
      }
      for (let i = 0; i < 70; i++) { g.fillStyle = rgba(r() < 0.5 ? "#ffffff" : p.ink, 0.06 + r() * 0.08); g.fillRect(r() * 0.74, Yf(hh, r() * 0.74), 0.02 + r() * 0.02, 0.008); }
      g.strokeStyle = rgba(p.ink, 0.3);
      g.lineWidth = 0.0028;
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI + (k / 12) * Math.PI;
        g.beginPath();
        g.moveTo(0.37 + Math.cos(a) * 0.16, hh + Math.sin(a) * hh * 0.56);
        g.lineTo(0.37 + Math.cos(a) * 0.205, hh + Math.sin(a) * (hh * 0.56 + 0.045));
        g.stroke();
      }
      g.fillStyle = mix(p.stone, "#ffffff", 0.3);
      g.fillRect(0.13, Yf(hh, 0.74), 0.48, hh * 0.025);
      g.fillStyle = rgba(p.ink, 0.25);
      g.beginPath(); g.ellipse(0.37, hh, 0.18, hh * 0.6, 0, Math.PI, 0); g.fill();
      g.fillStyle = p.stone;
      g.beginPath(); g.ellipse(0.37, hh, 0.205, hh * 0.56 + 0.045, 0, Math.PI, 0); g.lineTo(0.165, hh); g.fill();
      g.strokeStyle = rgba(p.ink, 0.3);
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI + (k / 12) * Math.PI;
        g.beginPath(); g.moveTo(0.37 + Math.cos(a) * 0.16, hh + Math.sin(a) * hh * 0.56); g.lineTo(0.37 + Math.cos(a) * 0.205, hh + Math.sin(a) * (hh * 0.56 + 0.045)); g.stroke();
      }
      if (p.snow) { g.fillStyle = "#ffffff"; g.fillRect(0.13, Yf(hh, 0.76), 0.48, hh * 0.03); }
      g.fillStyle = p.snow ? "#eef2f3" : p.trees;
      trees(g, rgba(p.ink, 0.16));
      g.fillStyle = mix(p.trees, p.ink, 0.35);
      g.fillRect(0.804, Yf(hh, 0.52), 0.012, hh * 0.52);
      g.fillRect(0.934, Yf(hh, 0.4), 0.012, hh * 0.4);
    }, p);
  };

  const PINES = [[0.07, 1, 0.12], [0.18, 0.78, 0.1], [0.29, 0.94, 0.12], [0.41, 0.66, 0.1], [0.51, 0.5, 0.09], [0.6, 0.36, 0.08], [0.67, 0.24, 0.06]];
  const pine = (g«: CanvasRenderingContext2D», hh«: number», q«: number[]», lit«: string | null», snow«: boolean») => {
    const x = q[0], top = Yf(hh, q[1]), base = Yf(hh, 0.08), hw = q[2] / 2;
    const tier = (y0«: number», y1«: number», k«: number») => {
      g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + hw * k * 0.4, y0 + (y1 - y0) * 0.6, x + hw * k, y1); g.lineTo(x - hw * k, y1); g.quadraticCurveTo(x - hw * k * 0.4, y0 + (y1 - y0) * 0.6, x, y0); g.fill();
    };
    const span = base - top;
    g.fillRect(x - 0.004, base - span * 0.2, 0.008, span * 0.2);
    tier(top, top + span * 0.45, 0.62);
    tier(top + span * 0.2, top + span * 0.68, 0.82);
    tier(top + span * 0.42, top + span * 0.9, 1);
    if (lit) {
      g.fillStyle = lit;
      g.beginPath(); g.moveTo(x, top); g.lineTo(x - hw * 0.2, top + span * 0.88); g.lineTo(x - hw * 0.95, top + span * 0.88); g.closePath(); g.fill();
    }
    if (snow) {
      g.fillStyle = "#ffffff";
      for (const s of [[0, 0.45, 0.62], [0.2, 0.68, 0.82], [0.42, 0.9, 1]]) {
        const y1 = top + span * s[1];
        g.beginPath(); g.moveTo(x - hw * s[2], y1); g.quadraticCurveTo(x, y1 - span * 0.06, x + hw * s[2], y1); g.quadraticCurveTo(x, y1 - span * 0.12, x - hw * s[2], y1); g.fill();
      }
    }
  };
  const leaf3 = (L«: Leaf», p«: Pal») => {
    const w = L.w, hh = L.hh;
    const gnd = [[0, 0.07], [0.36, 0.1], [0.72, 0.05]];
    return cut(w, hh, (g) => { ridge(g, w, hh, gnd); PINES.forEach((q) => pine(g, hh, q, null, false)); }, (g) => {
      g.fillStyle = p.pines;
      g.fillRect(0, 0, w, hh);
      g.fillStyle = p.snow ? "#e9eef0" : mix(p.ground, p.ink, 0.1);
      ridge(g, w, hh, gnd);
      g.fillStyle = p.pines;
      PINES.forEach((q) => { g.fillStyle = p.pines; pine(g, hh, q, rgba("#ffffff", 0.1), p.snow); });
    }, p);
  };

  const leaf4 = (L«: Leaf», p«: Pal») => {
    const w = L.w, hh = L.hh;
    const r0 = 61;
    const tufts = (g«: CanvasRenderingContext2D», paint«: boolean») => {
      const r = rng(r0);
      for (const side of [[0, 0.32], [1.18, 1.5]]) {
        for (let i = 0; i < 46; i++) {
          const u = side[0] + r() * (side[1] - side[0]);
          const edge = Math.min(u - side[0], side[1] - u) / (side[1] - side[0]);
          const hf = (0.35 + r() * 0.65) * (0.45 + edge * 1.1);
          const lean = (r() - 0.5) * 0.05;
          if (paint) g.fillStyle = r() < 0.5 ? p.grass : mix(p.grass, p.ink, 0.25);
          g.beginPath(); g.moveTo(u - 0.006, hh); g.quadraticCurveTo(u, Yf(hh, hf * 0.6), u + lean, Yf(hh, Math.min(1, hf))); g.quadraticCurveTo(u + 0.002, Yf(hh, hf * 0.5), u + 0.007, hh); g.fill();
        }
        for (let i = 0; i < 7; i++) {
          const u = side[0] + 0.03 + r() * (side[1] - side[0] - 0.06), f = 0.55 + r() * 0.4;
          if (paint) { g.strokeStyle = mix(p.grass, p.ink, 0.3); g.lineWidth = 0.003; }
          g.beginPath(); g.moveTo(u, hh); g.lineTo(u + 0.004, Yf(hh, f)); if (paint) g.stroke(); else { g.lineWidth = 0.004; g.stroke(); }
          if (paint) g.fillStyle = i % 3 === 0 ? p.coat : p.snow ? "#ffffff" : "#f3ece0";
          g.beginPath(); g.arc(u + 0.004, Yf(hh, f), 0.008, 0, 6.3); g.fill();
        }
      }
    };
    return cut(w, hh, (g) => { g.strokeStyle = p.ink; tufts(g, false); }, (g) => { g.fillStyle = p.grass; g.fillRect(0, 0, w, hh); tufts(g, true); }, p);
  };

  /* the traveller: a small paper figure in a raincoat */
  const TW = 0.085, TH = 0.15;
  const traveller = (p«: Pal», flip«: boolean») => {
    const draw = (g«: CanvasRenderingContext2D», paint«: boolean») => {
      g.save();
      if (flip) { g.translate(TW, 0); g.scale(-1, 1); }
      const c = (col«: string») => { if (paint) g.fillStyle = col; };
      c("#2d2a30");
      g.fillRect(0.031, Yf(TH, 0.3), 0.009, TH * 0.3);
      g.fillRect(0.046, Yf(TH, 0.3), 0.009, TH * 0.3);
      c("#7a2f25");
      g.fillRect(0.029, Yf(TH, 0.06), 0.013, TH * 0.06);
      g.fillRect(0.045, Yf(TH, 0.06), 0.015, TH * 0.06);
      c(p.coat);
      g.beginPath(); g.moveTo(0.018, Yf(TH, 0.25)); g.lineTo(0.067, Yf(TH, 0.25)); g.lineTo(0.056, Yf(TH, 0.69)); g.lineTo(0.03, Yf(TH, 0.69)); g.closePath(); g.fill();
      c("#f0c8a3");
      g.beginPath(); g.arc(0.044, Yf(TH, 0.79), 0.0185, 0, 6.3); g.fill();
      c("#3b2a22");
      g.beginPath(); g.arc(0.04, Yf(TH, 0.81), 0.0195, Math.PI * 0.75, Math.PI * 2.05); g.fill();
      g.fillRect(0.021, Yf(TH, 0.82), 0.014, TH * 0.12);
      c(mix(p.coat, p.ink, 0.25));
      g.beginPath(); g.arc(0.041, Yf(TH, 0.865), 0.021, Math.PI, 0); g.fill();
      c(p.band);
      g.fillRect(0.028, Yf(TH, 0.7), 0.03, TH * 0.04);
      g.beginPath(); g.moveTo(0.03, Yf(TH, 0.69)); g.lineTo(0.018, Yf(TH, 0.56)); g.lineTo(0.026, Yf(TH, 0.555)); g.lineTo(0.036, Yf(TH, 0.68)); g.fill();
      c("#6b4a32");
      g.fillRect(0.012, Yf(TH, 0.52), 0.016, TH * 0.13);
      if (paint) { g.fillStyle = rgba(p.ink, 0.18); g.fillRect(0.046, Yf(TH, 0.69), 0.012, TH * 0.44); g.fillStyle = "#2b1d1a"; g.beginPath(); g.arc(0.053, Yf(TH, 0.795), 0.0024, 0, 6.3); g.fill(); }
      g.restore();
    };
    return cut(TW, TH, (g) => draw(g, false), (g) => { g.fillStyle = p.coat; g.fillRect(0, 0, TW, TH); draw(g, true); }, p);
  };

  /* ---------- the printed pages, the cloth and the cover */
  const PATH = [[-0.02, 0.98], [-0.2, 0.8], [-0.02, 0.72], [0.12, 0.67], [0.32, 0.6], [0.2, 0.54], [0.09, 0.5], [-0.18, 0.45], [-0.42, 0.4], [-0.12, 0.4], [0.26, 0.39], [0.53, 0.33], [0.54, 0.25], [0.44, 0.19]];
  const ANCH = [1, 4, 8, 13];
  const RIVER = [[0.04, 0], [0.1, 0.2], [0.15, 0.38], [0.13, 0.5], [0.1, 0.62], [0.18, 0.8], [0.34, 1.0]];
  let wp«: number[][]» = [], wl«: number[]» = [], al«: number[]» = [];
  const curve = (pts«: number[][]», per«: number») => {
    const out«: number[][]» = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  {
    wp = curve(PATH, 24);
    wl = [0];
    for (let i = 1; i < wp.length; i++) wl.push(wl[i - 1] + Math.hypot(wp[i][0] - wp[i - 1][0], wp[i][1] - wp[i - 1][1]));
    al = ANCH.map((a) => wl[a * 24]);
  }
  const atLen = (d«: number») => {
    let j = 0;
    while (j < wl.length - 2 && wl[j + 1] < d) j++;
    const u = clamp((d - wl[j]) / (wl[j + 1] - wl[j] || 1), 0, 1);
    return [lerp(wp[j][0], wp[j + 1][0], u), lerp(wp[j][1], wp[j + 1][1], u)];
  };
  const riv = curve(RIVER, 16);
  const riverW = (z«: number») => 0.045 + z * 0.06;
  const nearRiver = (x«: number», z«: number») => {
    let best = 9;
    for (const q of riv) best = Math.min(best, Math.hypot(q[0] - x, q[1] - z) - riverW(q[1]) * 0.5);
    return best;
  };

  const groundSprite = (p«: Pal») => {
    const { c, g } = mk(PW, PD);
    const X = (x«: number») => x + PW / 2;
    g.fillStyle = p.ground;
    g.fillRect(0, 0, PW, PD);
    washes(g, PW, PD, 12, 0.05);
    const r = rng(14);
    g.lineCap = "round";
    for (let i = 0; i < 700; i++) {
      const x = r() * PW, y = r() * PD;
      g.strokeStyle = rgba(r() < 0.5 ? p.ink : "#fff6dc", 0.05 + r() * 0.07);
      g.lineWidth = 0.002 + r() * 0.002;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 0.006, y - 0.008 - r() * 0.01); g.stroke();
    }
    const bankL«: number[][]» = [], bankR«: number[][]» = [];
    for (let i = 0; i < riv.length; i++) {
      const a = riv[Math.max(0, i - 1)], b = riv[Math.min(riv.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      const nx = -dz / l, nz = dx / l, hw = riverW(riv[i][1]) / 2;
      bankL.push([X(riv[i][0] + nx * hw), riv[i][1] + nz * hw]);
      bankR.push([X(riv[i][0] - nx * hw), riv[i][1] - nz * hw]);
    }
    g.beginPath();
    bankL.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    for (let i = bankR.length - 1; i >= 0; i--) g.lineTo(bankR[i][0], bankR[i][1]);
    g.closePath();
    g.fillStyle = mix(p.ground, "#fff6dc", 0.35);
    g.save(); g.translate(0.006, 0.004); g.fill(); g.restore();
    g.fillStyle = p.river;
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 90; i++) {
      const q = riv[Math.floor(r() * riv.length)];
      g.strokeStyle = rgba("#ffffff", 0.18 + r() * 0.2);
      g.lineWidth = 0.0025;
      const x = X(q[0] + (r() - 0.5) * 0.06), y = q[1] + (r() - 0.5) * 0.03;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.012 + r() * 0.012, y + 0.002); g.stroke();
    }
    g.restore();
    /* the dotted walk, with stepping stones where it fords the river */
    const total = wl[wl.length - 1];
    for (let d = 0; d < total; d += 0.027) {
      const q = atLen(d);
      const wet = nearRiver(q[0], q[1]) < 0;
      g.fillStyle = rgba(p.ink, 0.22);
      g.beginPath(); g.ellipse(X(q[0]) + 0.002, q[1] + 0.003, wet ? 0.014 : 0.0075, wet ? 0.009 : 0.005, 0, 0, 6.3); g.fill();
      g.fillStyle = wet ? mix(p.stone, "#ffffff", 0.2) : p.path;
      g.beginPath(); g.ellipse(X(q[0]), q[1], wet ? 0.014 : 0.0075, wet ? 0.009 : 0.005, 0, 0, 6.3); g.fill();
    }
    g.fillStyle = rgba(p.ink, 0.62);
    g.font = "italic 400 0.034px " + ${JSON.stringify(SERIF)};
    g.textAlign = "center";
    ANCH.forEach((a, i) => { const q = PATH[a]; g.fillText(CH[i][0], X(q[0]) + (i === 2 ? -0.05 : 0.055), q[1] + 0.045); });
    for (let i = 0; i < 140; i++) {
      const x = r() * PW, y = 0.1 + r() * 0.9;
      if (nearRiver(x - PW / 2, y) < 0.01) continue;
      g.fillStyle = r() < 0.3 ? rgba(p.coat, 0.75) : rgba(p.snow ? "#ffffff" : "#f6efdf", 0.7);
      g.beginPath(); g.arc(x, y, 0.0028 + r() * 0.002, 0, 6.3); g.fill();
    }
    for (const L of LEAVES) {
      for (const ex of [L.x0 + 0.004, L.x0 + L.w - 0.034]) {
        g.fillStyle = rgba(p.back, 0.92);
        g.fillRect(X(ex), L.z - 0.028, 0.03, 0.028);
        g.fillStyle = rgba(p.ink, 0.12);
        g.fillRect(X(ex), L.z - 0.028, 0.03, 0.003);
      }
    }
    g.fillStyle = vgrad(g, 0, 0.12, rgba(p.ink, 0.42), rgba(p.ink, 0));
    g.fillRect(0, 0, PW, 0.12);
    const ed = g.createLinearGradient(0, 0, PW, 0);
    ed.addColorStop(0, rgba(p.ink, 0.12)); ed.addColorStop(0.04, rgba(p.ink, 0)); ed.addColorStop(0.96, rgba(p.ink, 0)); ed.addColorStop(1, rgba(p.ink, 0.12));
    g.fillStyle = ed;
    g.fillRect(0, 0, PW, PD);
    grain(c);
    return c;
  };

  const backdropSprite = (p«: Pal») => {
    const { c, g } = mk(PW, PD);
    const hz = 0.79;
    const sky = g.createLinearGradient(0, 0, 0, PD * hz);
    sky.addColorStop(0, p.skyTop); sky.addColorStop(0.55, p.skyMid); sky.addColorStop(1, p.skyLow);
    g.fillStyle = sky;
    g.fillRect(0, 0, PW, PD);
    washes(g, PW, PD * hz, 21, 0.05);
    const r = rng(23);
    if (p.stars) for (let i = 0; i < 120; i++) { g.fillStyle = rgba("#fff6e0", 0.3 + r() * 0.6); const s = 0.0015 + r() * 0.003; g.fillRect(r() * PW, r() * PD * 0.42, s, s); }
    const sx = PW * 0.34, sy = PD * (1 - p.sunY), sr = 0.085;
    blob(g, sx, sy, sr * 4, p.sun, p.lamp ? 0.3 : 0.45);
    g.fillStyle = p.sea;
    g.fillRect(0, PD * hz, PW, PD * (1 - hz));
    g.fillStyle = rgba("#ffffff", 0.35);
    g.fillRect(0, PD * hz, PW, 0.003);
    for (let i = 0; i < 70; i++) {
      const y = PD * hz + 0.01 + r() * PD * (1 - hz - 0.03);
      const near = Math.abs((r() * PW) - sx) < 0.08;
      g.fillStyle = rgba(near ? p.sun : "#ffffff", near ? 0.7 : 0.22);
      g.fillRect(near ? sx - 0.05 + r() * 0.1 : r() * PW, y, 0.012 + r() * 0.03, 0.0025);
    }
    const sun = cut(sr * 2, sr * 2, (q) => { q.beginPath(); q.arc(sr, sr, sr * 0.98, 0, 6.3); q.fill(); }, (q) => {
      const gr = q.createRadialGradient(sr * 0.8, sr * 0.8, 0, sr, sr, sr);
      gr.addColorStop(0, mix(p.sun, "#ffffff", 0.35)); gr.addColorStop(1, p.sun);
      q.fillStyle = gr; q.fillRect(0, 0, sr * 2, sr * 2);
    }, p);
    g.globalAlpha = 0.35;
    g.drawImage(sun.blur, sx - sr + 0.008, sy - sr + 0.012, sr * 2, sr * 2);
    g.globalAlpha = 1;
    g.drawImage(sun.face, sx - sr, sy - sr, sr * 2, sr * 2);
    const cloud = (cw«: number», seed«: number») => {
      const ch = cw * 0.36;
      const rr = rng(seed);
      const bumps«: number[][]» = [];
      for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6; bumps.push([cw * (0.12 + u * 0.76), ch * (0.62 - Math.sin(u * Math.PI) * 0.25), ch * (0.2 + Math.sin(u * Math.PI) * 0.22) * (0.85 + rr() * 0.3)]); }
      const shape = (q«: CanvasRenderingContext2D») => { for (const b of bumps) { q.beginPath(); q.arc(b[0], b[1], b[2], 0, 6.3); q.fill(); } q.fillRect(cw * 0.1, ch * 0.6, cw * 0.8, ch * 0.32); q.beginPath(); q.arc(cw * 0.1, ch * 0.76, ch * 0.16, 0, 6.3); q.arc(cw * 0.9, ch * 0.76, ch * 0.16, 0, 6.3); q.fill(); };
      return { cw, ch, k: cut(cw, ch, shape, (q) => { q.fillStyle = vgrad(q, 0, ch, mix(p.cloud, "#ffffff", 0.35), p.cloud); q.fillRect(0, 0, cw, ch); }, p) };
    };
    for (const cl of [[0.92, 0.2, 0.32, 5], [0.12, 0.34, 0.24, 9], [1.2, 0.5, 0.2, 13]]) {
      const k = cloud(cl[2], cl[3]);
      g.globalAlpha = 0.3;
      g.drawImage(k.k.blur, cl[0] + 0.01, cl[1] + 0.014, k.cw, k.ch);
      g.globalAlpha = 1;
      g.drawImage(k.k.face, cl[0], cl[1], k.cw, k.ch);
    }
    g.strokeStyle = rgba(p.ink, 0.55);
    g.lineWidth = 0.003;
    for (const b of [[0.62, 0.34], [0.66, 0.31], [0.7, 0.355]]) { g.beginPath(); g.moveTo(b[0] - 0.012, b[1] - 0.004); g.quadraticCurveTo(b[0] - 0.005, b[1] - 0.009, b[0], b[1]); g.quadraticCurveTo(b[0] + 0.005, b[1] - 0.009, b[0] + 0.012, b[1] - 0.004); g.stroke(); }
    g.fillStyle = vgrad(g, PD - 0.13, PD, rgba(p.ink, 0), rgba(p.ink, 0.45));
    g.fillRect(0, PD - 0.13, PW, 0.13);
    grain(c);
    return c;
  };

  const clothSprite = (p«: Pal», cover«: boolean», brand«: string») => {
    const w = PW + 2 * M, hh = PD + M;
    const { c, g } = mk(w, hh);
    g.fillStyle = cover ? p.cloth : mix(p.cloth, p.ink, 0.18);
    g.fillRect(0, 0, w, hh);
    const r = rng(cover ? 3 : 4);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rgba(r() < 0.5 ? "#ffffff" : "#000000", 0.035);
      if (r() < 0.5) g.fillRect(0, r() * hh, w, 0.0012); else g.fillRect(r() * w, 0, 0.0012, hh);
    }
    const ed = g.createRadialGradient(w / 2, hh / 2, hh * 0.3, w / 2, hh / 2, w * 0.62);
    ed.addColorStop(0, rgba("#ffffff", 0)); ed.addColorStop(1, rgba("#ffffff", cover ? 0.09 : 0.04));
    g.fillStyle = ed;
    g.fillRect(0, 0, w, hh);
    if (cover) {
      g.save();
      g.translate(0, hh);
      g.scale(1, -1);
      const inset = 0.07;
      g.strokeStyle = rgba(p.ink, 0.45);
      g.lineWidth = 0.004;
      g.strokeRect(inset + 0.002, inset + 0.002, w - inset * 2, hh - inset * 2);
      g.strokeStyle = rgba("#ffffff", 0.12);
      g.strokeRect(inset - 0.002, inset - 0.002, w - inset * 2, hh - inset * 2);
      const foil = g.createLinearGradient(w * 0.3, 0, w * 0.7, hh);
      foil.addColorStop(0, mix(p.foil, "#ffffff", 0.35)); foil.addColorStop(0.5, p.foil); foil.addColorStop(1, mix(p.foil, p.ink, 0.25));
      g.fillStyle = foil;
      g.textAlign = "center";
      g.font = "italic 300 0.105px " + ${JSON.stringify(SERIF)};
      g.fillText("The long way", w / 2, hh * 0.46);
      g.fillText("to the lighthouse", w / 2, hh * 0.58);
      g.font = '500 0.03px "Inter Tight", system-ui, sans-serif';
      g.fillText(brand, w / 2, hh * 0.8);
      g.strokeStyle = foil;
      g.lineWidth = 0.004;
      g.beginPath(); g.moveTo(w / 2 - 0.02, hh * 0.32); g.lineTo(w / 2 - 0.013, hh * 0.22); g.lineTo(w / 2 + 0.013, hh * 0.22); g.lineTo(w / 2 + 0.02, hh * 0.32); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(w / 2 - 0.06, hh * 0.2); g.lineTo(w / 2 - 0.022, hh * 0.21); g.moveTo(w / 2 + 0.06, hh * 0.2); g.lineTo(w / 2 + 0.022, hh * 0.21); g.stroke();
      g.restore();
    }
    grain(c, 0.7);
    return c;
  };
  const edgeSprite = (p«: Pal») => {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 24;
    const g = c.getContext("2d")«!»;
    g.fillStyle = mix(p.paper, p.ink, 0.12);
    g.fillRect(0, 0, 64, 24);
    for (let y = 0; y < 24; y += 2) { g.fillStyle = rgba(y % 4 ? "#ffffff" : p.ink, y % 4 ? 0.35 : 0.12); g.fillRect(0, y, 64, 1); }
    return c;
  };

  /* ---------- table: linen under a warm pool of light */
  const table = document.createElement("canvas");
  const paintTable = (p«: Pal», cxp«: number», cyp«: number», rad«: number») => {
    table.width = cv.width; table.height = cv.height;
    const g = table.getContext("2d")«!»;
    g.fillStyle = p.table;
    g.fillRect(0, 0, table.width, table.height);
    const pool = g.createRadialGradient(cxp - rad * 0.2, cyp - rad * 0.35, rad * 0.05, cxp, cyp, rad * 1.25);
    pool.addColorStop(0, rgba(p.pool, 0.95)); pool.addColorStop(0.55, rgba(p.pool, 0.4)); pool.addColorStop(1, rgba(p.pool, 0));
    g.fillStyle = pool;
    g.fillRect(0, 0, table.width, table.height);
    const lt = document.createElement("canvas");
    lt.width = lt.height = 96;
    const lg = lt.getContext("2d")«!»;
    const r = rng(9);
    for (let y = 0; y < 96; y += 2) { lg.fillStyle = "rgba(255,255,255," + (0.02 + r() * 0.035).toFixed(3) + ")"; lg.fillRect(0, y, 96, 1); }
    for (let x = 0; x < 96; x += 2) { lg.fillStyle = "rgba(0,0,0," + (0.03 + r() * 0.04).toFixed(3) + ")"; lg.fillRect(x, 0, 1, 96); }
    for (let i = 0; i < 260; i++) { lg.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; lg.fillRect(r() * 96, r() * 96, 3 + r() * 6, 1); }
    const pat = g.createPattern(lt, "repeat");
    if (pat) { g.fillStyle = pat; g.fillRect(0, 0, table.width, table.height); }
    const vg = g.createRadialGradient(cxp, cyp, rad * 0.6, cxp, cyp, Math.hypot(table.width, table.height) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = vg;
    g.fillRect(0, 0, table.width, table.height);
  };

  /* ---------- assets */
  «type Assets = { ground: HTMLCanvasElement; sky: HTMLCanvasElement; inner: HTMLCanvasElement; cover: HTMLCanvasElement; edge: HTMLCanvasElement; clothEdge: HTMLCanvasElement; ink: HTMLCanvasElement; shadow: HTMLCanvasElement; walker: Cut; walkerL: Cut };»
  let A«: Assets | null» = null;
  let builtKey = "", fontsOk = false;
  const brandName = (root.querySelector(".brand")«?».textContent || "").trim();
  const build = () => {
    const p = pal();
    for (let i = 0; i < LEAVES.length; i++) LEAVES[i].hh = LEAVES[i].hb * o.rise;
    LEAVES[0].cut = leaf0(LEAVES[0], p);
    LEAVES[1].cut = leaf1(LEAVES[1], p);
    LEAVES[2].cut = leaf2(LEAVES[2], p);
    LEAVES[3].cut = leaf3(LEAVES[3], p);
    LEAVES[4].cut = leaf4(LEAVES[4], p);
    const sh = document.createElement("canvas");
    sh.width = sh.height = 48;
    const sg = sh.getContext("2d")«!»;
    sg.fillStyle = "#000";
    sg.fillRect(9, 9, 30, 30);
    A = {
      ground: groundSprite(p),
      sky: backdropSprite(p),
      inner: clothSprite(p, false, brandName),
      cover: clothSprite(p, true, brandName),
      edge: edgeSprite(p),
      clothEdge: solid(mix(p.cloth, p.ink, 0.45)),
      ink: solid(p.ink),
      shadow: soft(sh, 4),
      walker: traveller(p, false),
      walkerL: traveller(p, true),
    };
  };

  /* ---------- motion state */
  const book«: Spr» = { x: reduce ? OPEN : SHUT, v: 0 };
  const walker«: Spr» = { x: 0, v: 0 };
  const stand«: Spr» = { x: reduce ? Math.PI / 2 : 0, v: 0 };
  const lamp«: Spr» = { x: 0, v: 0 };
  if (reduce) LEAVES.forEach((L) => (L.s.x = OPEN));
  let lastPx = 0, target = reduce ? OPEN : SHUT, chapter = 0, phase = reduce ? "open" : "wait", clock = 0, hold = 0, seen = false, facing = 1, stepPh = 0, lastX = 0, now = 0;
  let tcamX = 0, tcamB = BETA;
  const spring = (s«: Spr», to«: number», k«: number», z«: number», dt«: number») => {
    const n = Math.max(1, Math.ceil(dt / 0.006)), hstep = dt / n, c = 2 * z * Math.sqrt(k);
    for (let i = 0; i < n; i++) { s.v += (-k * (s.x - to) - c * s.v) * hstep; s.x += s.v * hstep; }
  };

  const setChapter = (i«: number», announce«: boolean») => {
    chapter = clamp(Math.round(i), 0, 3);
    tab.value = String(chapter);
    tab.setAttribute("aria-valuetext", CH[chapter][1] + ": " + CH[chapter][2]);
    capNo.textContent = CH[chapter][0];
    capLine.textContent = CH[chapter][2];
    if (announce && !reduce) { pull.classList.remove("turn"); void pull.offsetWidth; pull.classList.add("turn"); }
    if (reduce) walker.x = chapter;
  };

  /* ---------- rendering */
  let W = 1, H = 1, K = 1, lastSig = "", dirty = true, clipPts«: number[][]» = [];
  const shadowOf = (y«: number», z«: number»)«: number[]» => {
    const tg = (y - G0) / LT[1];
    const zg = z - tg * LT[2];
    if (zg >= 0) return [G0, zg, -tg * LT[0]];
    const a = book.x, ca = Math.cos(a), sa = Math.sin(a);
    const t = ((y - G0) * ca - z * sa) / (LT[1] * ca - LT[2] * sa);
    return [y - t * LT[1], z - t * LT[2], -t * LT[0]];
  };
  const shadeOf = (ny«: number», nz«: number») => 0.06 + 0.5 * (1 - Math.max(0, ny * LT[1] + nz * LT[2]));
  const clipPages = () => {
    cx.beginPath();
    for (let i = 0; i < clipPts.length; i += 4) {
      cx.moveTo(clipPts[i][0], clipPts[i][1]);
      for (let k = 1; k < 4; k++) cx.lineTo(clipPts[i + k][0], clipPts[i + k][1]);
      cx.closePath();
    }
    cx.clip();
  };
  const standing = (img«: Cut», x0«: number», w«: number», hh«: number», z«: number», ph«: number», lift«: number») => {
    const sp = Math.sin(ph), cp = Math.cos(ph);
    const at = (v«: number») => [G0 + lift + v * sp, z + v * cp];
    const front = faces(-cp, sp, G0 + hh * 0.5 * sp, z + hh * 0.5 * cp);
    if (front && sp > 0.02) {
      cx.save();
      clipPages();
      plane(img.blur, x0, w, hh, (v) => shadowOf(G0 + v * sp, z + v * cp), 0.55 * clamp(sp * 1.3, 0, 1) * clamp((book.x - 1.2) / 0.35, 0, 1));
      cx.restore();
    }
    /* the card's thickness: its pale core shows along the top edges */
    const th = front ? -0.0055 : 0.0055;
    plane(img.back, x0, w, hh, (v) => [G0 + lift + v * sp + th * cp, z + v * cp - th * sp], 1);
    plane(front ? img.face : img.back, x0, w, hh, at, 1);
    plane(img.sil, x0, w, hh, at, front ? shadeOf(-cp, sp) : shadeOf(cp, -sp));
  };

  const render = () => {
    if (!A) return;
    cx = bctx;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.globalCompositeOperation = "source-over";
    cx.drawImage(table, 0, 0);
    const a = book.x, sa = Math.sin(a), ca = Math.cos(a);
    const BW = PW + 2 * M;
    /* soft contact shadow of the book on the linen */
    plane(A.shadow, -BW / 2 + 0.02, BW + 0.08, PD + M + 0.16, (v) => [0, PD + M + 0.05 - v, 0], 0.7);
    plane(A.clothEdge, -BW / 2, BW, TB, (v) => [v, PD + M], 1);
    plane(A.inner, -BW / 2, BW, PD + M, (v) => [TB, PD + M - v], 1);
    plane(A.ink, -BW / 2, BW, PD + M, (v) => [TB, PD + M - v], shadeOf(1, 0) * 0.6);
    plane(A.edge, -PW / 2, PW, TP, (v) => [TB + v, PD], 1);
    plane(A.ground, -PW / 2, PW, PD, (v) => [G0, PD - v], 1);
    plane(A.ink, -PW / 2, PW, PD, (v) => [G0, PD - v], shadeOf(1, 0) * 0.5);
    /* page outlines for clipping shadows */
    clipPts = [];
    for (const q of [[-PW / 2, G0, PD], [PW / 2, G0, PD], [PW / 2, G0, 0], [-PW / 2, G0, 0], [-PW / 2, G0, 0], [PW / 2, G0, 0], [PW / 2, G0 + PD * sa, PD * ca], [-PW / 2, G0 + PD * sa, PD * ca]]) { P(q[0], q[1], q[2]); clipPts.push([PX, PY]); }
    const upFront = faces(-ca, sa, G0 + 0.5 * sa, 0.5 * ca);
    const upper = () => {
      const atB = (v«: number») => [G0 + v * sa + OFF * ca, v * ca - OFF * sa];
      const atP = (v«: number») => [G0 + v * sa, v * ca];
      const atE = (t«: number») => [G0 + PD * sa + t * ca, PD * ca - t * sa];
      const atBE = (t«: number») => [G0 + (PD + M) * sa + (TP + t) * ca, (PD + M) * ca - (TP + t) * sa];
      const edgeVis = faces(sa, ca, G0 + PD * sa, PD * ca);
      if (upFront) {
        plane(A«!».inner, -BW / 2, BW, PD + M, atB, 1);
        plane(A«!».ink, -BW / 2, BW, PD + M, atB, shadeOf(-ca, sa) * 0.8);
        if (edgeVis) { plane(A«!».clothEdge, -BW / 2, BW, TB, atBE, 1); plane(A«!».edge, -PW / 2, PW, TP, atE, 1); }
        plane(A«!».sky, -PW / 2, PW, PD, atP, 1);
        plane(A«!».ink, -PW / 2, PW, PD, atP, shadeOf(-ca, sa) * 0.55);
      } else {
        if (edgeVis) { plane(A«!».edge, -PW / 2, PW, TP, atE, 1); plane(A«!».clothEdge, -BW / 2, BW, TB, atBE, 1); }
        const atC = (v«: number») => [G0 + v * sa + (OFF + TB * 0.5) * ca, v * ca - (OFF + TB * 0.5) * sa];
        plane(A«!».cover, -BW / 2, BW, PD + M, atC, 1);
        plane(A«!».ink, -BW / 2, BW, PD + M, atC, shadeOf(ca, -sa) * 0.7);
      }
    };
    «type Item = { z: number; draw: () => void };»
    const items«: Item[]» = LEAVES.map((L) => ({ z: L.z, draw: () => { if (L.cut) standing(L.cut, L.x0, L.w, L.hh, L.z, L.s.x, 0); } }));
    const s = clamp(walker.x, 0, 3), i0 = Math.min(2, Math.floor(s));
    const pos = atLen(lerp(al[i0], al[i0 + 1], s - i0));
    const bob = Math.abs(Math.sin(stepPh)) * 0.012 * clamp(Math.abs(walker.v) * 2, 0, 1);
    if (stand.x > 0.04) items.push({ z: pos[1], draw: () => standing(facing > 0 ? A«!».walker : A«!».walkerL, pos[0] - TW / 2, TW, TH, pos[1], stand.x, bob) });
    if (upFront) {
      upper();
      items.sort((m, n) => m.z - n.z).forEach((it) => it.draw());
    } else {
      items.sort((m, n) => n.z - m.z).forEach((it) => it.draw());
      upper();
    }
  };

  /* lights that live on top of the paper: lit windows and the lighthouse lamp */
  const glows = () => {
    const p = pal();
    const a = book.x;
    if (a < 1.2) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const flick = (k«: number») => (reduce ? 1 : 0.85 + Math.sin(now * 2.3 + k * 1.7) * 0.08 + Math.sin(now * 7.1 + k) * 0.05);
    const glowAt = (x«: number», y«: number», z«: number», r«: number», col«: string», al2«: number») => {
      P(x, y, z);
      const rr = (r * S) / PZ;
      const gr = ctx.createRadialGradient(PX, PY, 0, PX, PY, rr);
      gr.addColorStop(0, rgba(col, al2)); gr.addColorStop(0.35, rgba(col, al2 * 0.35)); gr.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = gr;
      ctx.fillRect(PX - rr, PY - rr, rr * 2, rr * 2);
    };
    const L1 = LEAVES[1], sp1 = Math.sin(L1.s.x), cp1 = Math.cos(L1.s.x);
    if (p.glow) L1.glows.forEach((gw, k) => glowAt(L1.x0 + gw.u, G0 + gw.f * L1.hh * sp1, L1.z + gw.f * L1.hh * cp1, 0.035, p.win, 0.32 * flick(k)));
    const L0 = LEAVES[0];
    const lampK = reduce ? (chapter === 3 ? 1 : p.lamp ? 0.55 : 0) : lamp.x;
    if (L0.lamp && lampK > 0.02) {
      const sp0 = Math.sin(L0.s.x), cp0 = Math.cos(L0.s.x);
      const lx = L0.x0 + L0.lamp.u, ly = G0 + L0.lamp.f * L0.hh * sp0, lz = L0.z + L0.lamp.f * L0.hh * cp0;
      const k = lampK;
      glowAt(lx, ly, lz, 0.12, p.win, 0.55 * k);
      P(lx, ly, lz);
      const ox = PX, oy = PY, unit = S / PZ;
      const th = reduce ? 2.4 : now * 0.75;
      ctx.save();
      clipPages();
      for (const off of [0, Math.PI]) {
        const dir = th + off, dx = Math.cos(dir), dz = Math.sin(dir);
        const vis = 0.3 + 0.7 * Math.max(0, dz);
        const len = 1.1 * unit, ex = ox + dx * len, ey = oy - dz * 0.12 * unit;
        const wv = (0.06 + 0.06 * Math.max(0, dz)) * unit;
        const gr = ctx.createLinearGradient(ox, oy, ex, ey);
        gr.addColorStop(0, rgba(p.win, 0.32 * k * vis)); gr.addColorStop(1, rgba(p.win, 0));
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(ox, oy - 1); ctx.lineTo(ex, ey - wv); ctx.lineTo(ex, ey + wv); ctx.lineTo(ox, oy + 1); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  };

  const frame = () => {
    const sig = [book.x, walker.x, stand.x, camX, camB, ...LEAVES.map((L) => L.s.x)].map((v) => Math.round(v * 1500)).join(",");
    if (dirty || sig !== lastSig) { render(); lastSig = sig; dirty = false; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(buf, 0, 0);
    cx = ctx;
    glows();
    cx = bctx;
  };

  const ensure = () => {
    const key = o.palette + "|" + o.rise + "|" + Math.round(pxu / 40) + "|" + fontsOk;
    if (key !== builtKey) { build(); builtKey = key; dirty = true; }
  };

  const layout = () => {
    W = cv.offsetWidth || 1; H = cv.offsetHeight || 1;
    buf.width = cv.width; buf.height = cv.height;
    const pr = pull.offsetHeight + 18;
    const rx = space.offsetLeft, ry = space.offsetTop, rw = Math.max(40, space.offsetWidth), rh = Math.max(40, space.offsetHeight - pr);
    camX = 0; camB = BETA; setCam();
    S = 1; OX = 0; OY = 0;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const BW = PW / 2 + M, so = Math.sin(OPEN), co = Math.cos(OPEN);
    for (const q of [[-BW, 0, PD + M], [BW, 0, PD + M], [-BW, 0, 0], [BW, 0, 0], [-BW, G0 + (PD + M) * so + OFF * co, (PD + M) * co - OFF * so], [BW, G0 + (PD + M) * so + OFF * co, (PD + M) * co - OFF * so]]) {
      P(q[0], q[1], q[2]);
      x0 = Math.min(x0, PX); x1 = Math.max(x1, PX); y0 = Math.min(y0, PY); y1 = Math.max(y1, PY);
    }
    const sl = Math.min(rw / (x1 - x0), rh / (y1 - y0));
    S = sl * K;
    OX = (rx + rw / 2 - (sl * (x0 + x1)) / 2) * K;
    OY = (ry + rh / 2 - (sl * (y0 + y1)) / 2) * K;
    P(0, 0, PD + M);
    pull.style.left = PX / K + "px";
    pull.style.top = Math.min(H - pull.offsetHeight - 8, PY / K + 14) + "px";
    pull.classList.add("placed");
    P(0, 0.4, 0.3);
    paintTable(pal(), PX, PY, (S / PZ) * 1.1);
    pxu = clamp((S / DIST) * 1.15, 160, 1100);
    dirty = true;
    builtKey = builtKey + "~";
  };

  const step = (dt«: number») => {
    const m = o.motion, sp = clamp(m, 0.45, 1.6);
    clock += dt;
    if (phase === "wait" && seen && clock > 0.45 && (fontsOk || clock > 1.6)) { target = OPEN; phase = "open"; clock = 0; }
    if (phase === "closing" && book.x < SHUT + 0.05) { phase = "reopen"; hold = 0; }
    if (phase === "reopen") { hold += dt; if (hold > 0.55) { setChapter(0, true); target = OPEN; phase = "open"; clock = 0; } }
    if (o.demo && phase === "open" && clock > 3.2) {
      hold += dt;
      if (hold > 1.9) { hold = 0; if (chapter < 3) setChapter(chapter + 1, true); else { target = SHUT; phase = "closing"; } }
    }
    const closing = target === SHUT;
    spring(book, target, (closing ? 12 : 7.5) * sp * sp, closing ? 0.9 : 0.58, dt);
    LEAVES.forEach((L, i) => spring(L.s, closing ? book.x : Math.min(book.x, OPEN), (closing ? 90 : 72 - i * 9) * sp * sp, closing ? 1 : 0.34, dt));
    spring(stand, !closing && book.x > 1.3 ? Math.PI / 2 : 0, (closing ? 60 : 34) * sp * sp, closing ? 1 : 0.32, dt);
    spring(walker, chapter, 6 * sp * sp, 0.92, dt);
    const lampTo = book.x > 1.3 ? (chapter === 3 ? 1 : pal().lamp ? 0.55 : 0) : 0;
    spring(lamp, lampTo, 10, 0.7, dt);
    const posX = walker.x;
    const s = clamp(walker.x, 0, 3), i0 = Math.min(2, Math.floor(s));
    const px = atLen(lerp(al[i0], al[i0 + 1], s - i0))[0];
    if (Math.abs(posX - lastX) > 0.0004) facing = px >= lastPx ? 1 : -1;
    lastPx = px;
    stepPh += Math.abs(posX - lastX) * 26;
    lastX = posX;
    if (o.demo) { tcamX = Math.sin(now * 0.35) * 0.1 * m; tcamB = BETA + Math.sin(now * 0.27) * 0.02 * m; }
    camX += (tcamX - camX) * Math.min(1, dt * 3.5);
    camB += (tcamB - camB) * Math.min(1, dt * 3.5);
    setCam();
  };

  on(tab, "input", () => {
    setChapter(Number(tab.value), true);
    if (target !== OPEN && phase !== "reopen") { target = OPEN; phase = "open"; clock = 0; }
    if (reduce) { dirty = true; frame(); }
  });
  on(again, "click", () => {
    if (reduce) { setChapter(0, true); dirty = true; frame(); return; }
    target = SHUT;
    phase = "closing";
  });
  on(root, "pointermove", (e«: PointerEvent») => {
    if (reduce || o.demo) return;
    const r = root.getBoundingClientRect();
    tcamX = ((e.clientX - r.left) / r.width - 0.5) * 0.34 * o.motion;
    tcamB = BETA + ((e.clientY - r.top) / r.height - 0.5) * 0.06 * o.motion;
  });
  on(root, "pointerleave", () => { tcamX = 0; tcamB = BETA; });

  if (document.fonts) {
    document.fonts.load("italic 300 40px Newsreader").then(() => document.fonts.ready).then(() => { fontsOk = true; if (reduce) { ensure(); frame(); } }).catch(() => undefined);
  }

  fit(cv, (w, hh, k) => {
    void w; void hh;
    K = k;
    layout();
    ensure();
    frame();
  });
  const ro = new ResizeObserver(() => { layout(); ensure(); frame(); });
  ro.observe(space);
  cleanups.push(() => ro.disconnect());
  if (!reduce) {
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) seen = true; }, { threshold: 0.15 });
    io.observe(root);
    cleanups.push(() => io.disconnect());
    loop((t, dt) => {
      now = t;
      step(dt);
      ensure();
      frame();
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Storybook journey hero",
  group: "hero",
  summary: "A hand-folded pop-up book opens on a linen table, five die-cut card layers rise on their folds, and a paper pull-tab walks a small traveller through four chapters of a trip.",
  description:
    "Storybook journey hero is built around a real paper-engineering object: a theatre-style pop-up book. A cloth-bound hardcover lies on a linen table under a warm pool of light. When the section comes into view the cover lifts, and as the upper page swings up into a painted sky, five die-cut card layers stand up on their V-folds one after another (headland and lighthouse, a hillside village with blue doors, a stone bridge over the river, a pine wood, a meadow edge), each settling with a small paper flutter.\n\nEvery layer is drawn in true perspective with bevelled cut edges, paper grain and a printed back, catches the key light and casts a soft shadow onto the page and up the sky behind it. A real pull-tab under the book walks a little paper traveller in a raincoat along the dotted path, fording the river on stepping stones and ducking under the bridge arch, while the caption above the tab turns to the next chapter. At the last chapter the lighthouse lamp brightens and sweeps.\n\nPick the paper and light (harbour dusk with lit windows, first snow, or summer noon), the pop-up height, motion intensity, brand, headline and button copy. On phones the book sits below the headline at full width.",
  controls,
  accessibility:
    "The book is a decorative canvas (aria-hidden). The pull-tab is a native range input with an accessible name and a spoken value for each chapter (for example: Chapter two: Lost a mitten on the old stone bridge), so it works with arrow keys, touch and screen readers, and the caption above it is a polite live region. Text sits on the dark linen at well above 7:1. Every control has a visible focus ring. With reduced motion the book is shown already open with every layer standing and nothing sweeps or drifts; the tab still moves the traveller, instantly.",
  tags: ["hero", "illustration", "storybook", "pop-up book", "paper", "journey", "canvas"],
  tier: "premium",
  price: { amountMinor: 3600, currency: "USD" },
  tone: "dark",
  featured: true,
});
