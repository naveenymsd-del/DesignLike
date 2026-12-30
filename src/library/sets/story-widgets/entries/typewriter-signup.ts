import type { ControlDef, ControlValues } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, mix, readableOn, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "masthead", label: "Newsletter name", type: "text", default: "The Sunday Carbon", maxLength: 28 },
  { name: "tagline", label: "Tagline", type: "text", default: "One unhurried letter about writing, every Sunday morning.", maxLength: 70 },
  { name: "sendLabel", label: "Button label", type: "text", default: "Send my address", maxLength: 24 },
  { name: "confirm", label: "Confirmation note", type: "text", default: "Thank you. Your first letter arrives on Sunday.", maxLength: 80 },
  { name: "enamel", label: "Enamel", type: "color", default: "#3c5f5c" },
  { name: "desk", label: "Desk", type: "color", default: "#3b281b" },
  {
    name: "ribbon",
    label: "Ribbon",
    type: "select",
    options: [
      { value: "black", label: "Black and red" },
      { value: "navy", label: "Navy and red" },
      { value: "sepia", label: "Sepia and red" },
    ],
    default: "black",
  },
  { name: "speed", label: "Strike speed", type: "range", min: 0.6, max: 1.8, step: 0.1, default: 1 },
];

/* ------------------------------------------------------------ geometry (viewBox units) */

const VW = 1100;
const VH = 730;
const C = 550; // machine centre line
const TY = 290; // baseline of the line being typed (the printing point)
const LINE = 24; // line feed
const PITCH = 11; // carriage advance per character
const COLS = 28; // characters per line
const FS = 18.3; // type size (Courier advance is 0.6 em, so 11 units)
const BY = 346; // centre of the type-bar segment on the deck
const BR = 105; // segment radius (bar length equals it, so a flipped bar lands on the centre)
const BF = 0.42; // foreshortening of the deck seen from above
const NB = 30; // type bars
const PH0 = 18;
const PH1 = 162;
/**
 * Paper bail. The sheet only ever rests on whole line feeds, so typed lines sit at TY, TY - LINE,
 * TY - 2 LINE... The bail is centred in the gap between the third and fourth line above the printing
 * point (between the descenders of one and the capitals of the next), so at rest nothing typed is under it.
 */
const BAIL = TY - 3.5 * LINE - 4;

/** Walnut grain: stretched fractal noise turned into dark streaks (an inline SVG, painted once). */
const WOOD = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1400' height='900'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.0016 0.055' numOctaves='4' seed='11'/%3E%3CfeColorMatrix values='0 0 0 0 0.05 0 0 0 0 0.03 0 0 0 0 0.01 1.9 0 0 0 -0.78'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23w)'/%3E%3C/svg%3E")`;

const r1 = (x: number) => Math.round(x * 10) / 10;
const stop = (offset: string, c: string, op?: number): Kid =>
  h("stop", { offset, "stop-color": c, ...(op !== undefined ? { "stop-opacity": op } : {}) });

/** x of a character column on the sheet, in carriage coordinates (carriage at rest = centred). */
const colPos = (col: number) => C - (COLS * PITCH) / 2 + PITCH / 2 + col * PITCH;

const ROWS: { keys: string[]; y: number; r: number; gap: number; dx: number }[] = [
  { keys: ["1", "2@", "3", "4", "5", "6", "7", "8", "9", "0", "-_", "=+"], y: 474, r: 15.5, gap: 43.5, dx: -6 },
  { keys: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "'"], y: 515, r: 16.5, gap: 46, dx: 4 },
  { keys: ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"], y: 557, r: 17.5, gap: 48.5, dx: 10 },
  { keys: ["⇧", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "⇧"], y: 601, r: 18.5, gap: 51, dx: 0 },
];

function key(k: string, x: number, y: number, r: number): Kid {
  const shift = k === "⇧";
  const ry = r * 0.8;
  const main = shift ? "" : k[0];
  const keys = shift ? "shift" : k.split("").join(" ");
  return h(
    "g",
    { class: "tw-key", "data-k": keys },
    h("ellipse", { class: "tw-kshadow", cx: r1(x + 3), cy: r1(y + ry + 9), rx: r1(r * 1.02), ry: r1(ry * 0.72) }),
    h("rect", { x: r1(x - 2.2), y: r1(y), width: 4.4, height: r1(ry + 8), fill: "#15161a" }),
    h("g", { class: "tw-cap" },
      h("ellipse", { cx: x, cy: r1(y + 3), rx: r1(r + 1.6), ry: r1(ry + 1.6), fill: "url(#tw-chrome-r)" }),
      h("ellipse", { cx: x, cy: y, rx: r, ry: r1(ry), fill: "url(#tw-glass)" }),
      h("ellipse", { cx: r1(x - r * 0.28), cy: r1(y - ry * 0.42), rx: r1(r * 0.5), ry: r1(ry * 0.22), fill: "rgba(255,255,255,.16)" }),
      shift
        ? h("path", { d: `M${x} ${r1(y - 6)} l6 6 h-3.4 v5 h-5.2 v-5 h-3.4z`, fill: "#ece4d3" })
        : h("text", { class: "tw-legend", x, y: r1(y + 4.6), "text-anchor": "middle" }, main.toUpperCase()),
    ),
  );
}

function keyboard(): Kid[] {
  const out: Kid[] = [];
  for (const row of ROWS) {
    const w = (row.keys.length - 1) * row.gap;
    row.keys.forEach((k, i) => out.push(key(k, r1(C - w / 2 + row.dx + i * row.gap), row.y, row.r)));
  }
  // Space bar: a chrome bar on two stems.
  out.push(
    h(
      "g",
      { class: "tw-key", "data-k": "space" },
      h("ellipse", { class: "tw-kshadow", cx: C + 4, cy: 664, rx: 162, ry: 7 }),
      h("rect", { x: C - 112, y: 646, width: 5, height: 14, fill: "#15161a" }),
      h("rect", { x: C + 107, y: 646, width: 5, height: 14, fill: "#15161a" }),
      h("g", { class: "tw-cap" }, h("rect", { x: C - 158, y: 636, width: 316, height: 14, rx: 7, fill: "url(#tw-chrome)" })),
    ),
  );
  return out;
}

function bars(): Kid[] {
  const out: Kid[] = [];
  for (let i = 0; i < NB; i++) {
    const a = ((PH0 + (i * (PH1 - PH0)) / (NB - 1)) * Math.PI) / 180;
    const px = r1(C + BR * Math.cos(a));
    const py = r1(BY + BR * Math.sin(a) * BF);
    const tx = r1(C + 2 * BR * Math.cos(a));
    const ty = r1(BY + 2 * BR * Math.sin(a) * BF);
    const sx = r1(C + 1.86 * BR * Math.cos(a));
    const sy = r1(BY + 1.86 * BR * Math.sin(a) * BF);
    out.push(
      h(
        "g",
        { class: "tw-bar" },
        h("line", { class: "tw-arm", x1: px, y1: py, x2: tx, y2: ty }),
        h("line", { class: "tw-slug", x1: sx, y1: sy, x2: tx, y2: ty }),
      ),
    );
  }
  return out;
}

function knob(x: number): Kid {
  const ridges: Kid[] = [];
  for (let i = -2; i < 16; i++) ridges.push(h("rect", { x: x - 15, y: 254 + i * 5, width: 30, height: 1.6, fill: "rgba(255,255,255,.09)" }));
  return h(
    "g",
    null,
    h("rect", { x: x - 15, y: 262, width: 30, height: 64, rx: 9, fill: "url(#tw-bakelite)" }),
    h("g", { "clip-path": `url(#tw-knob-${x < C ? "l" : "r"})` }, h("g", { class: "tw-knurl" }, ridges)),
    h("rect", { x: x - 11, y: 266, width: 7, height: 56, rx: 3.5, fill: "rgba(255,255,255,.1)" }),
  );
}

function scale(): Kid[] {
  const out: Kid[] = [h("rect", { x: C - 300, y: 322, width: 600, height: 12, fill: "url(#tw-chrome)" })];
  for (let col = -12; col <= COLS + 12; col++) {
    const x = r1(colPos(col));
    if (x < C - 296 || x > C + 296) continue;
    const big = col % 10 === 0;
    out.push(h("line", { x1: x, y1: 322, x2: x, y2: big ? 330 : 326, stroke: "#2b2d31", "stroke-width": big ? 1.2 : 0.8 }));
    if (big && col >= 0) out.push(h("text", { class: "tw-scale-n", x: r1(x + 2), y: 332.6 }, String(col)));
  }
  return out;
}

function sheetMasthead(name: string, tagline: string): Kid[] {
  return [
    h("text", { class: "tw-mast", x: C, y: 92, "text-anchor": "middle" }, name),
    h("text", { class: "tw-tag", x: C, y: 122, "text-anchor": "middle" }, tagline),
    h("line", { x1: C - 176, y1: 144, x2: C + 176, y2: 144, class: "tw-rule" }),
    h("line", { x1: C - 176, y1: 148, x2: C + 176, y2: 148, class: "tw-rule tw-rule-thin" }),
    h("text", { class: "tw-printed", x: r1(colPos(0) - PITCH / 2), y: 264 }, "Email address"),
    h("text", { class: "tw-printed tw-sample", x: r1(colPos(0) - PITCH / 2), y: TY }, "you@example.com"),
    h("line", { x1: r1(colPos(0) - PITCH / 2), y1: TY + 6, x2: r1(colPos(COLS - 1) + PITCH / 2), y2: TY + 6, class: "tw-rule tw-dots" }),
  ];
}

function paper(cls: string, inner: Kid[]): Kid {
  return h(
    "g",
    { class: `tw-roll ${cls}` },
    h("rect", { x: C - 226, y: 20, width: 452, height: 600, rx: 6, fill: "rgba(20,14,8,.1)" }),
    h("rect", { x: C - 223, y: 23, width: 446, height: 600, rx: 3, fill: "rgba(20,14,8,.16)" }),
    h("rect", { x: C - 220, y: 26, width: 440, height: 600, fill: "url(#tw-paper)" }),
    h("rect", { x: C - 220, y: 26, width: 440, height: 3, fill: "rgba(255,255,255,.8)" }),
    inner,
  );
}

function machine(v: ControlValues): Kid[] {
  const name = str(v, "masthead", "The Sunday Carbon") || "The Sunday Carbon";
  const tagline = str(v, "tagline", "");
  const body = `M240 318 H860 Q905 318 916 360 L986 640 Q996 690 946 690 H154 Q104 690 114 640 L184 360 Q195 318 240 318 Z`;
  const layer = (cls: string, ...kids: Kid[]) => h("svg", { class: `tw-svg ${cls}`, viewBox: `0 0 ${VW} ${VH}`, "aria-hidden": "true" }, ...kids);
  return [
    layer(
    "tw-svg-back",
    h(
      "defs",
      null,
      h("linearGradient", { id: "tw-enamel", x1: "0", y1: "0", x2: "0.35", y2: "1" }, stop("0", "var(--tw-enamel-hi)"), stop("0.45", "var(--tw-enamel)"), stop("1", "var(--tw-enamel-lo)")),
      h("linearGradient", { id: "tw-face", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--tw-enamel-lo)"), stop("1", "var(--tw-enamel-deep)")),
      h("linearGradient", { id: "tw-bed", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#0d0f10"), stop("0.12", "#1d2123"), stop("1", "#272c2e")),
      h("linearGradient", { id: "tw-chrome", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#fbfcfd"), stop("0.35", "#a7adb2"), stop("0.55", "#eef0f1"), stop("0.8", "#6a7075"), stop("1", "#c9ced2")),
      h("linearGradient", { id: "tw-chrome-r", x1: "0", y1: "0", x2: "0.3", y2: "1" }, stop("0", "#f5f7f8"), stop("0.5", "#8d9398"), stop("1", "#3c4145")),
      h("radialGradient", { id: "tw-glass", cx: "0.4", cy: "0.32", r: "0.75" }, stop("0", "#4d5156"), stop("0.55", "#202326"), stop("1", "#0b0c0e")),
      h("linearGradient", { id: "tw-platen", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#0b0b0c"), stop("0.2", "#2a2a2d"), stop("0.33", "#66676b"), stop("0.45", "#2b2b2e"), stop("1", "#09090a")),
      h("linearGradient", { id: "tw-wrap", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#000", 0.28), stop("0.3", "#000", 0), stop("0.55", "#fff", 0.18), stop("0.75", "#000", 0.06), stop("1", "#000", 0.5)),
      h("linearGradient", { id: "tw-bakelite", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#101012"), stop("0.3", "#3a3a3e"), stop("0.5", "#18181a"), stop("1", "#050506")),
      h("linearGradient", { id: "tw-paper", x1: "0", y1: "0", x2: "0.2", y2: "1" }, stop("0", "var(--tw-paper-hi)"), stop("0.3", "var(--tw-paper)"), stop("1", "var(--tw-paper-lo)")),
      h("linearGradient", { id: "tw-table", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--tw-enamel-lo)"), stop("1", "var(--tw-enamel)")),
      h("radialGradient", { id: "tw-cavity", cx: "0.5", cy: "0", r: "1" }, stop("0", "#020303"), stop("0.7", "#0f1213"), stop("1", "#22282a")),
      h("radialGradient", { id: "tw-spool", cx: "0.4", cy: "0.35", r: "0.7" }, stop("0", "#f2f4f5"), stop("0.6", "#9ba1a6"), stop("1", "#454a4e")),
      h("radialGradient", { id: "tw-shade" }, stop("0", "#080402", 0.82), stop("0.55", "#080402", 0.45), stop("1", "#080402", 0)),
      h("radialGradient", { id: "tw-kshade" }, stop("0", "#000", 0.7), stop("0.6", "#000", 0.35), stop("1", "#000", 0)),
      // Ink: struck type is never a perfect vector edge; a little turbulence roughens it like ribbon ink on fibre.
      h(
        "filter",
        { id: "tw-ink", x: "-5%", y: "-20%", width: "110%", height: "140%" },
        h("feTurbulence", { type: "fractalNoise", baseFrequency: "0.9", numOctaves: 2, seed: 4, result: "n" }),
        h("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 1.6, xChannelSelector: "R", yChannelSelector: "G" }),
      ),
      h("clipPath", { id: "tw-sheet-clip" }, h("rect", { x: -400, y: -1200, width: 1900, height: 1522 })),
      h("clipPath", { id: "tw-knob-l" }, h("rect", { x: C - 360, y: 262, width: 30, height: 64, rx: 9 })),
      h("clipPath", { id: "tw-knob-r" }, h("rect", { x: C + 330, y: 262, width: 30, height: 64, rx: 9 })),
    ),
    // Desk shadow, then the machine body.
    h("ellipse", { cx: C + 18, cy: 708, rx: 520, ry: 56, fill: "url(#tw-shade)" }),
    h("ellipse", { cx: C + 6, cy: 714, rx: 456, ry: 16, fill: "url(#tw-shade)" }),
    h("path", { d: body, transform: "translate(0 24)", fill: "url(#tw-face)" }),
    h("path", { d: body, fill: "url(#tw-enamel)" }),
    h("path", { d: "M196 352 Q206 324 244 322 H700", fill: "none", stroke: "rgba(255,255,255,.4)", "stroke-width": 2, "stroke-linecap": "round" }),
    h("path", { d: "M150 640 L186 380", fill: "none", stroke: "rgba(255,255,255,.1)", "stroke-width": 7, "stroke-linecap": "round" }),
    h("text", { class: "tw-badge", x: C, y: 708, "text-anchor": "middle" }, "Alder 32"),
    // Deck: type-bar basket, segment, ribbon spools.
    h("path", { d: `M${C - 244} 336 A244 108 0 0 0 ${C + 244} 336 Z`, fill: "url(#tw-cavity)" }),
    h("path", { d: `M${C - 244} 336 A244 108 0 0 0 ${C + 244} 336`, fill: "none", stroke: "rgba(255,255,255,.22)", "stroke-width": 1.5 }),
    h("path", { d: `M${C - BR} ${BY} A${BR} ${r1(BR * BF)} 0 0 0 ${C + BR} ${BY}`, fill: "none", stroke: "url(#tw-chrome)", "stroke-width": 5 }),
    [-1, 1].map((s) =>
      h(
        "g",
        null,
        h("ellipse", { cx: C + s * 300 + 4, cy: 394, rx: 56, ry: 28, fill: "url(#tw-kshade)" }),
        h("ellipse", { cx: C + s * 300, cy: 386, rx: 44, ry: 20, fill: "url(#tw-spool)" }),
        h("ellipse", { cx: C + s * 300, cy: 386, rx: 30, ry: 13, fill: "var(--tw-ink)" }),
        h("ellipse", { cx: C + s * 300, cy: 386, rx: 30, ry: 13, fill: "none", stroke: "rgba(255,255,255,.12)", "stroke-width": 1 }),
        h("ellipse", { cx: C + s * 300, cy: 386, rx: 7, ry: 3.4, fill: "url(#tw-chrome)" }),
      ),
    ),
    h("path", { class: "tw-ribbon-run", d: `M${C - 300} 380 L${C - 74} 306 H${C + 74} L${C + 300} 380` }),
    ),
    // Carriage: paper table, sheets, platen, knobs, scale, return lever. Its own layer, slid by a CSS transform.
    layer(
      "tw-svg-car",
      h("g", { class: "tw-car" },
      h("path", { d: `M${C - 240} 128 H${C + 240} L${C + 262} 270 H${C - 262} Z`, fill: "url(#tw-table)" }),
      h("path", { d: `M${C - 240} 128 H${C + 240}`, stroke: "rgba(255,255,255,.3)", "stroke-width": 1.5 }),
      h("rect", { x: C - 310, y: 266, width: 620, height: 56, rx: 6, fill: "url(#tw-platen)" }),
      h(
        "g",
        { "clip-path": "url(#tw-sheet-clip)" },
        paper("tw-roll-form", [sheetMasthead(name, tagline), h("g", { class: "tw-type tw-type-form", filter: "url(#tw-ink)" })]),
        paper("tw-roll-note", [
          h("text", { class: "tw-mast tw-mast-sm", x: C, y: 104, "text-anchor": "middle" }, name),
          h("line", { x1: C - 120, y1: 120, x2: C + 120, y2: 120, class: "tw-rule tw-rule-thin" }),
          h("g", { class: "tw-type tw-type-note", filter: "url(#tw-ink)" }),
        ]),
      ),
      h("rect", { class: "tw-wrap", x: C - 220, y: 266, width: 440, height: 56, fill: "url(#tw-wrap)" }),
      h("rect", { x: C - 326, y: 256, width: 18, height: 76, rx: 4, fill: "url(#tw-face)" }),
      h("rect", { x: C + 308, y: 256, width: 18, height: 76, rx: 4, fill: "url(#tw-face)" }),
      knob(C - 345),
      knob(C + 345),
      scale(),
      // Paper bail with two rubber rollers.
      h("rect", { x: C - 304, y: BAIL - 1.5, width: 608, height: 3, rx: 1.5, fill: "url(#tw-chrome)" }),
      h("rect", { x: C - 132, y: BAIL - 3, width: 26, height: 6, rx: 3, fill: "#1b1b1d" }),
      h("rect", { x: C + 106, y: BAIL - 3, width: 26, height: 6, rx: 3, fill: "#1b1b1d" }),
      h("path", { d: `M${C - 304} ${BAIL} L${C - 318} 262`, stroke: "url(#tw-chrome)", "stroke-width": 4 }),
      h("path", { d: `M${C + 304} ${BAIL} L${C + 318} 262`, stroke: "url(#tw-chrome)", "stroke-width": 4 }),
      h(
        "g",
        { class: "tw-lever" },
        h("path", { d: `M${C - 318} 278 C${C - 350} 262 ${C - 372} 236 ${C - 386} 206`, fill: "none", stroke: "rgba(0,0,0,.35)", "stroke-width": 11, "stroke-linecap": "round", transform: "translate(4 6)" }),
        h("path", { d: `M${C - 318} 278 C${C - 350} 262 ${C - 372} 236 ${C - 386} 206`, fill: "none", stroke: "url(#tw-chrome)", "stroke-width": 9, "stroke-linecap": "round" }),
        h("circle", { cx: C - 390, cy: 198, r: 14, fill: "url(#tw-bakelite)" }),
        h("ellipse", { cx: C - 394, cy: 192, rx: 6, ry: 3.6, fill: "rgba(255,255,255,.28)" }),
      ),
      ),
    ),
    layer(
    "tw-svg-front",
    // Fixed parts at the printing point: card guide, ribbon vibrator, pointer.
    h("g", { class: "tw-guide" },
      h("path", { d: `M${C - 30} 314 L${C - 22} 296 M${C + 30} 314 L${C + 22} 296`, stroke: "url(#tw-chrome)", "stroke-width": 3, "stroke-linecap": "round" }),
      h("g", { class: "tw-vib" },
        h("rect", { x: C - 74, y: 302, width: 148, height: 4, fill: "var(--tw-ink)" }),
        h("rect", { x: C - 74, y: 306, width: 148, height: 4, fill: "var(--tw-red)" }),
        h("path", { d: `M${C - 20} 300 h40 v12 h-40z`, fill: "none", stroke: "url(#tw-chrome)", "stroke-width": 2.2 }),
      ),
      h("path", { class: "tw-pointer", d: `M${C} 313 l5 9 h-10z` }),
    ),
    h("g", { class: "tw-bars" }, bars()),
    // Keyboard bed and keys.
    h("path", { d: `M206 450 H894 L934 638 Q940 664 912 664 H188 Q160 664 166 638 Z`, fill: "url(#tw-bed)" }),
    h("path", { d: `M206 450 H894`, stroke: "rgba(255,255,255,.25)", "stroke-width": 1.4 }),
    h("g", { class: "tw-keys" }, keyboard()),
    ),
  ];
}

export const piece: Piece = {
  key: "typewriter-signup",
  component: "TypewriterSignup",
  root: "dl-typewriter",
  tag: "section",
  rootAttrs: () => ({ "aria-label": "Newsletter signup" }),
  hint: "Click the sheet and type your email; Enter or the lever returns the carriage",
  css: `
.dl-typewriter { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; min-height: var(--dl-fill, 100svh); display: grid; place-items: center; padding: 24px 16px 28px; font-family: ${FONT.sans}; color: var(--tw-text); container-type: inline-size;
  background:
    radial-gradient(60% 70% at 24% 14%, var(--tw-lamp), transparent 70%),
    ${WOOD} 0 0 / 100% 100% no-repeat,
    linear-gradient(175deg, var(--tw-desk-hi), var(--tw-desk) 52%, var(--tw-desk-lo)); }
${grainCss("dl-typewriter", 0.09, 0.42)}
.dl-typewriter *, .dl-typewriter *::before, .dl-typewriter *::after { box-sizing: border-box; }
.dl-typewriter .tw-form { position: relative; z-index: 1; width: 100%; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 6px; margin: 0; }
.dl-typewriter .tw-machine { position: relative; width: min(100%, 1060px); aspect-ratio: ${VW} / ${VH}; }
.dl-typewriter .tw-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
.dl-typewriter .tw-mast { font: italic 600 34px ${FONT.serif}; fill: #1c1a20; letter-spacing: -0.01em; }
.dl-typewriter .tw-mast-sm { font-size: 19px; }
.dl-typewriter .tw-tag { font: 400 14.5px ${FONT.sans}; fill: #4d4840; }
.dl-typewriter .tw-printed { font: 500 12.5px ${FONT.sans}; fill: #5a544b; }
.dl-typewriter .tw-sample { font: 400 ${FS}px var(--tw-type); fill: #6e685e; opacity: .55; transition: opacity .2s; }
.dl-typewriter.is-typed .tw-sample, .dl-typewriter.is-focus .tw-sample { opacity: 0; }
.dl-typewriter .tw-rule { stroke: #1c1a20; stroke-width: 1.3; }
.dl-typewriter .tw-rule-thin { stroke-width: .6; }
.dl-typewriter .tw-dots { stroke: #8b8478; stroke-width: 1; stroke-dasharray: 1 3; }
.dl-typewriter .tw-type text { font: 400 ${FS}px var(--tw-type); fill: var(--tw-ink); }
.dl-typewriter .tw-type text.is-red { fill: var(--tw-red); }
.dl-typewriter .tw-type text.is-heavy { stroke: var(--tw-ink); stroke-width: .4px; }
.dl-typewriter .tw-type text.is-heavy.is-red { stroke: var(--tw-red); }
.dl-typewriter .tw-wrap { transition: opacity .25s; }
.dl-typewriter.is-bare .tw-wrap { opacity: 0; }
.dl-typewriter .tw-type text.is-lift { transition: opacity .25s ease-out; opacity: 0 !important; }
.dl-typewriter .tw-badge { font: italic 700 15px ${FONT.serif}; fill: #d9dde0; letter-spacing: .02em; paint-order: stroke; stroke: rgba(0,0,0,.35); stroke-width: .8px; }
.dl-typewriter .tw-legend { font: 600 12px ${FONT.sans}; fill: #ece4d3; }
.dl-typewriter .tw-scale-n { font: 600 7px ${FONT.sans}; fill: #2b2d31; }
.dl-typewriter .tw-kshadow { fill: url(#tw-kshade); transition: opacity .07s; }
.dl-typewriter .tw-svg-front { pointer-events: none; }
.dl-typewriter .tw-svg-car { will-change: transform; }
.dl-typewriter .tw-cap { transition: transform .09s cubic-bezier(.3,1.6,.5,1); }
.dl-typewriter .tw-key.is-down .tw-cap { transform: translateY(5px); transition-duration: .035s; }
.dl-typewriter .tw-key.is-down .tw-kshadow { opacity: .45; }
.dl-typewriter .tw-arm { stroke: #c4c9cd; stroke-width: 3; stroke-linecap: round; }
.dl-typewriter .tw-slug { stroke: #2a2c2f; stroke-width: 4.6; stroke-linecap: round; }
.dl-typewriter .tw-bar.is-up .tw-arm { stroke: #eef1f3; }
.dl-typewriter .tw-ribbon-run { fill: none; stroke: var(--tw-ink); stroke-width: 4; opacity: .9; }
.dl-typewriter .tw-vib { transition: transform .1s cubic-bezier(.3,1.5,.5,1); }
.dl-typewriter .tw-vib.is-up { transform: translateY(-7px); transition-duration: .03s; }
.dl-typewriter.is-red .tw-vib.is-up { transform: translateY(-11px); }
.dl-typewriter .tw-pointer { fill: var(--tw-red); }
.dl-typewriter.is-focus .tw-pointer { animation: tw-blink 1.1s steps(2, jump-none) infinite; }
@keyframes tw-blink { 50% { opacity: .25; } }
.dl-typewriter .tw-lever { transform-box: fill-box; transform-origin: 96% 96%; cursor: pointer; }
.dl-typewriter .tw-lever.is-pulled { animation: tw-lever .62s cubic-bezier(.3,.9,.4,1.3); }
@keyframes tw-lever { 0% { transform: none; } 30% { transform: rotate(-24deg) translateX(10px); } 100% { transform: none; } }
.dl-typewriter .tw-overlay { position: absolute; inset: 0; pointer-events: none; }
.dl-typewriter .tw-car-h, .dl-typewriter .tw-roll-h { position: absolute; inset: 0; }
.dl-typewriter .tw-input { position: absolute; pointer-events: auto; left: ${r1(((colPos(0) - PITCH / 2 - 4) / VW) * 100)}%; width: ${r1(((COLS * PITCH + 8) / VW) * 100)}%; top: ${r1(((TY - 22) / VH) * 100)}%; height: ${r1((32 / VH) * 100)}%; margin: 0; padding: 0 4px; border: 0; border-radius: 3px; background: transparent; color: transparent; caret-color: transparent; font: 16px ${FONT.mono}; outline: none; cursor: text; }
.dl-typewriter .tw-input::selection { background: transparent; }
.dl-typewriter .tw-input::placeholder { color: transparent; }
.dl-typewriter .tw-input:focus-visible { box-shadow: 0 0 0 2px var(--tw-paper), 0 0 0 4px #1d2a6b; }
.dl-typewriter.is-out .tw-input { visibility: hidden; }
.dl-typewriter.is-out .tw-label, .dl-typewriter.is-out .tw-help { display: none; }
.dl-typewriter .tw-row { position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 18px; margin-top: -6px; }
.dl-typewriter .tw-label { font: 600 14px ${FONT.sans}; color: var(--tw-text); }
.dl-typewriter .tw-help { font-size: 13px; color: var(--tw-muted); }
.dl-typewriter .tw-btn { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 10px 20px 10px 14px; border: 0; border-radius: 10px; cursor: pointer; font: 650 15px ${FONT.sans}; color: var(--tw-btn-ink); background: linear-gradient(180deg, var(--tw-enamel-hi), var(--tw-enamel) 55%, var(--tw-enamel-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), inset 0 -3px 0 rgba(0,0,0,.28), 0 10px 18px -8px rgba(0,0,0,.6), 0 2px 3px rgba(0,0,0,.35); transition: transform .3s cubic-bezier(.3,1.6,.5,1); }
.dl-typewriter .tw-btn:hover { transform: translateY(-1px); }
.dl-typewriter .tw-btn:active { transform: translateY(2px); }
.dl-typewriter .tw-btn:focus-visible { outline: 3px solid var(--tw-paper); outline-offset: 3px; }
.dl-typewriter .tw-btn[aria-disabled="true"] { opacity: .7; cursor: progress; }
.dl-typewriter .tw-btn[hidden] { display: none; }
.dl-typewriter .tw-btn svg { width: 22px; height: 22px; }
.dl-typewriter .tw-again { background: linear-gradient(180deg, var(--tw-paper-hi), var(--tw-paper-lo)); color: #1c1a20; }
.dl-typewriter .tw-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.dl-typewriter.is-demo { padding: 0; }
.dl-typewriter.is-demo .tw-row { display: none; }
.dl-typewriter.is-demo .tw-machine { width: 112%; margin: -4% 0 -2%; }
@container (max-width: 640px) {
  .dl-typewriter { padding-inline: 0; }
  .dl-typewriter .tw-machine { width: 150%; max-width: none; margin: -4% -25% 2%; }
  .dl-typewriter .tw-row { padding-inline: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .dl-typewriter .tw-cap, .dl-typewriter .tw-vib, .dl-typewriter .tw-btn { transition: none; }
  .dl-typewriter .tw-lever.is-pulled { animation: none; }
  .dl-typewriter.is-focus .tw-pointer { animation: none; }
}`,
  vars: (v) => {
    const enamel = color(v, "enamel", "#3c5f5c");
    const desk = color(v, "desk", "#3b281b");
    const ribbon = str(v, "ribbon", "black");
    const ink = ribbon === "navy" ? "#1b2550" : ribbon === "sepia" ? "#3e2716" : "#1b1a1f";
    const paperC = "#f4f1e9";
    const btnBg = enamel;
    return {
      "--tw-enamel": enamel,
      "--tw-enamel-hi": shade(enamel, 0.22),
      "--tw-enamel-lo": shade(enamel, -0.38),
      "--tw-enamel-deep": shade(enamel, -0.7),
      "--tw-desk": desk,
      "--tw-desk-hi": shade(desk, 0.14),
      "--tw-desk-lo": shade(desk, -0.55),
      "--tw-lamp": alpha(mix(desk, "#ffd9a0", 0.75), 0.42),
      "--tw-paper": paperC,
      "--tw-paper-hi": "#fbfaf6",
      "--tw-paper-lo": "#e6e1d5",
      "--tw-ink": ink,
      "--tw-red": "#b0231b",
      "--tw-type": `"Courier Prime", "American Typewriter", "Courier New", Courier, ui-monospace, monospace`,
      "--tw-text": readableOn(desk, "#1d150e", "#f6efe3"),
      "--tw-muted": readableOn(desk, "#4a3d31", "#d9ccb9"),
      "--tw-btn-ink": readableOn(btnBg, "#14100c", "#fbf6ec"),
    };
  },
  markup: (v) => {
    const send = str(v, "sendLabel", "Send my address") || "Subscribe";
    return [
      h(
        "form",
        { class: "tw-form" },
        h(
          "div",
          { class: "tw-machine" },
          machine(v),
          h(
            "div",
            { class: "tw-overlay" },
            h(
              "div",
              { class: "tw-car-h" },
              h(
                "div",
                { class: "tw-roll-h" },
                h("input", {
                  class: "tw-input",
                  id: "tw-email",
                  type: "email",
                  name: "email",
                  autocomplete: "email",
                  inputmode: "email",
                  enterkeyhint: "send",
                  spellcheck: "false",
                  maxlength: 254,
                  required: true,
                  placeholder: "you@example.com",
                  "aria-describedby": "tw-email-help tw-email-error",
                }),
              ),
            ),
          ),
        ),
        h(
          "div",
          { class: "tw-row" },
          h("label", { class: "tw-label", for: "tw-email" }, "Email address"),
          h("span", { class: "tw-help", id: "tw-email-help" }, "Type it on the sheet in the machine"),
          h(
            "button",
            { class: "tw-btn tw-send", type: "submit" },
            h(
              "svg",
              { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" },
              h("path", { d: "M20 6v5a3 3 0 0 1-3 3H6" }),
              h("path", { d: "M9 10l-4 4 4 4" }),
            ),
            h("span", null, send),
          ),
          h("button", { class: "tw-btn tw-again", type: "button", hidden: true }, "Feed a new sheet"),
        ),
        h("p", { class: "tw-sr tw-err", id: "tw-email-error" }),
        h("p", { class: "tw-sr tw-status", role: "status", "aria-live": "polite" }),
      ),
    ];
  },
  opts: (v) => ({
    confirm: str(v, "confirm", "Thank you. Your first letter arrives on Sunday.") || "Thank you.",
    speed: num(v, "speed", 1),
  }),
  optsType: "{ confirm: string; speed: number; demo?: boolean }",
  events: [
    {
      name: "submit",
      prop: "onSubmit",
      detail: "string",
      returns: "boolean | void | Promise<boolean | void>",
      doc: "Called with the validated email address when the carriage is returned. Return (or resolve) false to show the 'not sent' message typed in red.",
    },
  ],
  helpers: ["loop", "rng"],
  script: `
  const NS = "http://www.w3.org/2000/svg";
  const COLS = ${COLS}, PITCH = ${PITCH}, LINE = ${LINE}, C = ${C}, TY = ${TY}, VW = ${VW}, VH = ${VH};
  const BY = ${BY}, BR = ${BR}, BF = ${BF}, NB = ${NB}, PH0 = ${PH0}, PH1 = ${PH1};
  const form = $«<HTMLFormElement>»(".tw-form");
  form.noValidate = true;
  const input = $«<HTMLInputElement>»(".tw-input");
  const send = $«<HTMLButtonElement>»(".tw-send");
  const again = $«<HTMLButtonElement>»(".tw-again");
  const status = $(".tw-status");
  const errP = $(".tw-err");
  const car = $«<SVGSVGElement>»(".tw-svg-car");
  const carH = $(".tw-car-h");
  const rollH = $(".tw-roll-h");
  const sheets = { form: $«<SVGGElement>»(".tw-roll-form"), note: $«<SVGGElement>»(".tw-roll-note") };
  const layers = { form: $«<SVGGElement>»(".tw-type-form"), note: $«<SVGGElement>»(".tw-type-note") };
  const lever = $«<SVGGElement>»(".tw-lever");
  const vib = $«<SVGGElement>»(".tw-vib");
  const knurls = $$«<SVGGElement>»(".tw-knurl");
  const bars = $$«<SVGGElement>»(".tw-bar").map((g) => {
    const lines = g.querySelectorAll«<SVGLineElement>»("line");
    return { g, arm: lines[0], slug: lines[1] };
  });
  const keyMap«: Record<string, Element>» = {};
  $$(".tw-key").forEach((k) => (k.getAttribute("data-k") || "").split(" ").forEach((c) => { if (c) keyMap[c] = k; }));
  // Unique ids so several signups can share a page.
  const uid = "tw" + Math.random().toString(36).slice(2, 8);
  input.id = uid + "-email";
  errP.id = uid + "-error";
  const help = $(".tw-help");
  help.id = uid + "-help";
  input.setAttribute("aria-describedby", uid + "-help " + uid + "-error");
  $(".tw-label").setAttribute("for", input.id);

  // Start from a clean sheet (React may run this twice in development).
  layers.form.textContent = "";
  layers.note.textContent = "";
  root.classList.remove("is-typed", "is-out", "is-red", "is-bare", "is-focus");
  input.value = "";
  input.removeAttribute("aria-invalid");
  errP.textContent = "";
  send.hidden = false;
  again.hidden = true;
  «type Sheet = "form" | "note";»
  «type Item = { el: SVGTextElement | null; col: number; line: number; sheet: Sheet; ch: string };»
  const colX = (col«: number») => (COLS / 2 - 0.5 - col) * PITCH;
  const posX = (col«: number») => C - (COLS * PITCH) / 2 + PITCH / 2 + col * PITCH;
  const spring = { x: colX(0), v: 0, to: colX(0) };
  const roll«: Record<Sheet, { y: number; v: number; to: number; k: number }>» = {
    form: { y: 0, v: 0, to: 0, k: 300 },
    note: { y: 320, v: 0, to: 320, k: 300 },
  };
  const drawn = { car: "", form: "", note: "", knurl: "" };
  let time = 0, lastStrike = -1, phase = "type", prev = "", errOn = false, knurl = 0;
  let els«: SVGTextElement[]» = [];
  let errEls«: SVGTextElement[]» = [];
  const queue«: Item[]» = [];
  const strikes«: { bar: number; keys: Element[]; t0: number }[]» = [];
  const timers«: { at: number; fn: () => void }[]» = [];
  const idle«: (() => void)[]» = [];
  const at = (d«: number», fn«: () => void») => timers.push({ at: time + (reduce ? 0 : d), fn });
  const say = (m«: string») => { status.textContent = m; };

  const makeChar = (sheet«: Sheet», ch«: string», seed«: number», red«: boolean») => {
    const t = document.createElementNS(NS, "text");
    t.textContent = ch;
    const r = rng(seed * 7919 + ch.charCodeAt(0) * 131);
    // Ink varies stroke to stroke: pressure, a hair of skew, an uneven baseline.
    const heavy = r() < 0.12;
    t.dataset.o = String(heavy ? 1 : 0.72 + r() * 0.24);
    t.dataset.dx = (r() * 1.2 - 0.6).toFixed(2);
    t.dataset.dy = (r() * 1.4 - 0.7).toFixed(2);
    t.dataset.r = (r() * 2.4 - 1.2).toFixed(2);
    t.setAttribute("text-anchor", "middle");
    if (red) t.classList.add("is-red");
    if (heavy) t.classList.add("is-heavy");
    t.style.opacity = "0";
    layers[sheet].appendChild(t);
    return t;
  };
  const place = (t«: SVGTextElement», col«: number», line«: number») => {
    const x = posX(col) + Number(t.dataset.dx), y = TY + line * LINE + Number(t.dataset.dy);
    t.setAttribute("x", x.toFixed(2));
    t.setAttribute("y", y.toFixed(2));
    t.setAttribute("transform", "rotate(" + t.dataset.r + " " + x.toFixed(1) + " " + y.toFixed(1) + ")");
  };
  const lift = (t«: SVGTextElement») => {
    t.dataset.gone = "1";
    t.classList.add("is-lift");
    at(0.3, () => t.remove());
    if (reduce) t.remove();
  };
  const wrap = (text«: string») => {
    const lines«: string[]» = [];
    let cur = "";
    text.split(/\\s+/).filter(Boolean).forEach((w) => {
      while (w.length > COLS) { if (cur) { lines.push(cur); cur = ""; } lines.push(w.slice(0, COLS)); w = w.slice(COLS); }
      if (!w) return;
      if (cur && cur.length + 1 + w.length > COLS) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
    });
    if (cur) lines.push(cur);
    return lines;
  };
  /** Queues a message, word-wrapped, starting at a line. Spaces advance the carriage without a strike. */
  const typeMessage = (sheet«: Sheet», text«: string», line0«: number», red«: boolean») => {
    const out«: SVGTextElement[]» = [];
    wrap(text).forEach((ln, li) => {
      ln.split("").forEach((ch, col) => {
        const el = ch === " " ? null : makeChar(sheet, ch, (line0 + li) * 64 + col, red);
        if (el) { place(el, col, line0 + li); out.push(el); }
        queue.push({ el, col, line: line0 + li, sheet, ch });
      });
    });
    return out;
  };
  const emailLines = () => Math.floor(Math.max(0, prev.length - 1) / COLS) + 1;

  const keysFor = (ch«: string») => {
    const lower = ch.toLowerCase();
    const k = keyMap[lower] || keyMap[ch];
    const out = k ? [k] : [];
    if ((ch !== lower || "@_+".indexOf(ch) >= 0) && keyMap.shift) out.push(keyMap.shift);
    return out;
  };
  const strike = (it«: Item») => {
    lastStrike = time;
    if (!it.el) {
      const sp = keyMap.space;
      if (!reduce) strikes.push({ bar: -1, keys: sp ? [sp] : [], t0: time });
      spring.to = colX(it.col + 1);
      return;
    }
    const el = it.el;
    if (reduce) { el.style.opacity = el.dataset.o || "1"; spring.to = colX(it.col + 1); return; }
    strikes.push({ bar: (it.ch.charCodeAt(0) * 7) % NB, keys: keysFor(it.ch), t0: time });
    // The slug meets the platen about 35 ms in; the escapement lets the carriage step a moment later.
    at(0.035 / o.speed, () => { if (!el.dataset.gone) el.style.opacity = el.dataset.o || "1"; });
    at(0.045 / o.speed, () => { spring.to = colX(it.col + 1); });
  };

  const syncEmail = () => {
    const val = input.value;
    if (val === prev) return;
    let p = 0;
    while (p < prev.length && p < val.length && prev[p] === val[p]) p++;
    let s = 0;
    while (s < prev.length - p && s < val.length - p && prev[prev.length - 1 - s] === val[val.length - 1 - s]) s++;
    els.splice(p, prev.length - p - s).forEach(lift);
    const fresh«: SVGTextElement[]» = [];
    for (let i = p; i < val.length - s; i++) fresh.push(makeChar("form", val[i], i, false));
    els.splice(p, 0, ...fresh);
    for (let i = p; i < els.length; i++) place(els[i], i % COLS, Math.floor(i / COLS));
    // A paste rattles in as a burst; ordinary typing strikes one key at a time.
    fresh.forEach((el, j) => queue.push({ el, col: (p + j) % COLS, line: Math.floor((p + j) / COLS), sheet: "form", ch: val[p + j] }));
    prev = val;
    root.classList.toggle("is-typed", val.length > 0);
  };
  const clearError = () => {
    if (!errOn) return;
    errOn = false;
    root.classList.remove("is-red");
    errEls.forEach(lift);
    errEls = [];
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i].el && queue[i].el«!».classList.contains("is-red")) queue.splice(i, 1);
    input.removeAttribute("aria-invalid");
    errP.textContent = "";
  };
  const showError = (msg«: string») => {
    clearError();
    errOn = true;
    root.classList.add("is-red");
    input.setAttribute("aria-invalid", "true");
    errP.textContent = msg;
    say(msg);
    errEls = typeMessage("form", msg, emailLines(), true);
  };
  const pull = () => {
    lever.classList.remove("is-pulled");
    void lever.getBoundingClientRect();
    lever.classList.add("is-pulled");
  };
  const whenIdle = (fn«: () => void») => idle.push(fn);

  const submit = () => {
    if (phase !== "type") return;
    syncEmail();
    pull();
    const val = input.value.trim();
    if (!val) { showError("Type your email address first."); return; }
    if (!input.checkValidity() || !/^[^\\s@]+@[^\\s@.]+(\\.[^\\s@.]+)*\\.[^\\s@.]{2,}$/.test(val)) { showError("That address looks incomplete."); return; }
    clearError();
    phase = "busy";
    send.setAttribute("aria-disabled", "true");
    say("Sending…");
    whenIdle(() => {
      // Carriage return: back to the margin and one line feed.
      spring.to = colX(0);
      roll.form.to = -emailLines() * LINE;
      let verdict«: unknown»;
      try { verdict = emit("submit", val); } catch { verdict = false; }
      const minWait = new Promise«<void>»((res) => at(0.75, () => res()));
      Promise.all([Promise.resolve(verdict), minWait]).then(
        ([ok]) => (ok === false ? reject() : accept()),
        () => reject(),
      );
    });
  };
  const reject = () => {
    phase = "type";
    send.removeAttribute("aria-disabled");
    showError("Not sent. Please try again.");
  };
  const accept = () => {
    phase = "done";
    root.classList.add("is-out");
    root.classList.remove("is-focus");
    roll.form.k = 70;
    // Far enough that the pulled card clears the sheet clip even on a tall, narrow stage.
    roll.form.to = -1900;
    root.classList.add("is-bare");
    send.hidden = true;
    send.removeAttribute("aria-disabled");
    at(0.55, () => {
      roll.note.k = 160;
      roll.note.y = 320;
      roll.note.to = 0;
      spring.to = colX(0);
    });
    at(0.75, () => root.classList.remove("is-bare"));
    at(1.2, () => {
      typeMessage("note", o.confirm, 0, false);
      whenIdle(() => {
        roll.note.k = 160;
        // One last line feed: the note rests a whole line above the printing point, older lines
        // rolled up past the bail (which sits between two lines, so nothing typed hides under it).
        roll.note.to = -wrap(o.confirm).length * LINE;
        again.hidden = false;
        const hadFocus = root.contains(document.activeElement) || document.activeElement === document.body;
        if (!o.demo && hadFocus) again.focus({ preventScroll: true });
        say("Signed up. " + o.confirm);
      });
    });
  };
  const reset = () => {
    phase = "type";
    queue.length = 0;
    roll.note.k = 70;
    roll.note.to = -1000;
    at(0.2, () => root.classList.add("is-bare"));
    at(0.5, () => {
      layers.note.textContent = "";
      els.forEach((e) => e.remove());
      els = [];
      prev = "";
      input.value = "";
      root.classList.remove("is-typed", "is-out");
      roll.form.k = 160;
      roll.form.y = 320;
      roll.form.to = 0;
      spring.to = colX(0);
      at(0.2, () => root.classList.remove("is-bare"));
      again.hidden = true;
      send.hidden = false;
      say("A new sheet is in the machine.");
      if (!o.demo) input.focus({ preventScroll: true });
    });
  };

  on(input, "input", () => { if (phase !== "type") return; clearError(); syncEmail(); });
  on(input, "focus", () => root.classList.add("is-focus"));
  on(input, "blur", () => root.classList.remove("is-focus"));
  on«<SubmitEvent>»(form, "submit", (e) => { e.preventDefault(); submit(); });
  on(send, "click", (e) => { if (send.getAttribute("aria-disabled") === "true") e.preventDefault(); });
  on(again, "click", reset);
  on(lever, "click", () => submit());

  const project = (k«: number», th«: number») => {
    const a = ((PH0 + (k * (PH1 - PH0)) / (NB - 1)) * Math.PI) / 180;
    const dx = Math.cos(a), dy = Math.sin(a);
    const px = BR * dx, py = BR * dy;
    const reach = BR * Math.cos(th), z = BR * Math.sin(th);
    // Arc the bar up out of the basket; as it lands, ease the slug onto the printing point.
    const land = (1 - Math.cos(th)) / 2;
    const tx = C + px + reach * dx;
    const ty = BY + (py + reach * dy) * BF - z * 0.62 + (TY - 6 - BY) * land * land;
    return { px: C + px, py: BY + py * BF, tx, ty };
  };
  const drawBar = (k«: number», th«: number») => {
    const b = bars[k];
    if (!b) return;
    const p = project(k, th);
    const sx = p.tx + (p.px - p.tx) * 0.14, sy = p.ty + (p.py - p.ty) * 0.14;
    b.arm.setAttribute("x2", p.tx.toFixed(1)); b.arm.setAttribute("y2", p.ty.toFixed(1));
    b.slug.setAttribute("x1", sx.toFixed(1)); b.slug.setAttribute("y1", sy.toFixed(1));
    b.slug.setAttribute("x2", p.tx.toFixed(1)); b.slug.setAttribute("y2", p.ty.toFixed(1));
    b.g.classList.toggle("is-up", th > 0.05);
    // A raised bar is drawn last so it passes over its neighbours.
    if (th > 0.05 && b.g.parentNode && b.g.parentNode.lastChild !== b.g) b.g.parentNode.appendChild(b.g);
  };

  loop((t, dt) => {
    time = t;
    for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= time) { const f = timers[i].fn; timers.splice(i, 1); f(); }
    // Carriage follows the caret while you edit, so it always rests where the next letter will land.
    if (phase === "type" && !queue.length && !errOn && document.activeElement === input) {
      const c = input.selectionStart === null ? prev.length : input.selectionStart;
      spring.to = colX(c % COLS);
      roll.form.to = -Math.floor(c / COLS) * LINE;
    }
    // Strike queue: wait for the carriage (and sheet) to arrive, then fire the next type bar.
    const gap = (o.demo ? 0.1 : 0.06) / o.speed;
    let guard = 0;
    while (queue.length && (reduce || time - lastStrike >= gap) && guard++ < 400) {
      const it = queue[0];
      if (it.el && it.el.dataset.gone) { queue.shift(); continue; }
      const tx = colX(it.col), ty = -it.line * LINE;
      const rl = roll[it.sheet];
      spring.to = tx;
      rl.to = ty;
      if (reduce || (Math.abs(spring.x - tx) < 1.4 && Math.abs(rl.y - ty) < 1.4)) { queue.shift(); strike(it); }
      if (!reduce) break;
    }
    // Springs: a stiff, slightly under-damped escapement step; a softer push for a carriage return.
    const far = Math.abs(spring.to - spring.x) > PITCH * 2.5;
    if (reduce || dt === 0) {
      if (reduce) { spring.x = spring.to; spring.v = 0; roll.form.y = roll.form.to; roll.note.y = roll.note.to; }
    } else {
      const k = far ? 90 * o.speed : 1700 * o.speed;
      const z = far ? 0.82 : 0.5;
      spring.v += ((spring.to - spring.x) * k - spring.v * 2 * Math.sqrt(k) * z) * dt;
      spring.x += spring.v * dt;
      (["form", "note"]« as Sheet[]»).forEach((s) => {
        const r = roll[s];
        const before = r.y;
        r.v += ((r.to - r.y) * r.k - r.v * 2 * Math.sqrt(r.k) * 0.9) * dt;
        r.y += r.v * dt;
        knurl += r.y - before;
      });
    }
    // Only touch the DOM when something actually moved, so an idle machine costs nothing.
    const cxs = "translateX(" + ((spring.x / VW) * 100).toFixed(3) + "%)";
    if (cxs !== drawn.car) { drawn.car = cxs; car.style.transform = cxs; carH.style.transform = cxs; }
    const fys = roll.form.y.toFixed(2);
    if (fys !== drawn.form) {
      drawn.form = fys;
      sheets.form.setAttribute("transform", "translate(0 " + fys + ")");
      rollH.style.transform = "translateY(" + ((roll.form.y / VH) * 100).toFixed(3) + "%)";
    }
    const nys = roll.note.y.toFixed(2);
    if (nys !== drawn.note) { drawn.note = nys; sheets.note.setAttribute("transform", "translate(0 " + nys + ")"); }
    const kn = "translate(0 " + ((((knurl * 0.5) % 5) + 5) % 5).toFixed(1) + ")";
    if (kn !== drawn.knurl) { drawn.knurl = kn; knurls.forEach((g) => g.setAttribute("transform", kn)); }
    // Type bars, keys and the ribbon vibrator.
    let up = false;
    for (let i = strikes.length - 1; i >= 0; i--) {
      const s = strikes[i];
      const dur = 0.15 / o.speed;
      const u = (time - s.t0) / dur;
      const down = u < 0.55;
      s.keys.forEach((k) => k.classList.toggle("is-down", down));
      if (s.bar >= 0) {
        const th = u >= 1 ? 0 : u < 0.25 ? Math.PI * Math.pow(u / 0.25, 1.6) : Math.PI * (1 - Math.pow((u - 0.25) / 0.75, 0.7));
        drawBar(s.bar, Math.max(0, th));
        if (u < 0.5) up = true;
      }
      if (u >= 1) { s.keys.forEach((k) => k.classList.remove("is-down")); strikes.splice(i, 1); }
    }
    if (vib.classList.contains("is-up") !== up) vib.classList.toggle("is-up", up);
    if (idle.length && !queue.length && !strikes.length && Math.abs(spring.to - spring.x) < 0.8) {
      const fns = idle.splice(0, idle.length);
      fns.forEach((f) => f());
    }
  });

  // Card thumbnails: a sample address is typed, the carriage is returned and the machine types its reply.
  if (o.demo) {
    const sample = "reader@example.com";
    if (reduce) {
      input.value = sample;
      syncEmail();
    } else {
      const cycle = () => {
        sample.split("").forEach((_, i) => at(0.8 + i * 0.17, () => { input.value = sample.slice(0, i + 1); syncEmail(); }));
        at(0.8 + sample.length * 0.17 + 0.7, submit);
        at(0.8 + sample.length * 0.17 + 7.2, reset);
        at(0.8 + sample.length * 0.17 + 8.6, cycle);
      };
      cycle();
    }
  }
  return () => cleanups.forEach((f) => f());`,
  card: { width: 720, height: 450 },
};

export const entry = widgetEntry(piece, {
  name: "Typewriter newsletter signup",
  group: "interactive",
  summary:
    "A newsletter signup on a portable typewriter: every letter of the email is struck onto the reply card by a real type bar, the carriage steps along, and returning the carriage sends it.",
  description:
    "A petrol-green portable typewriter sits under a desk lamp with a pre-printed reply card rolled into the platen. Click the card and type: each key dips on its stem, the matching type bar swings up out of the basket and strikes, the ribbon vibrator lifts, and the letter appears in uneven ribbon ink as the carriage steps one pitch to the left. Backspace lifts letters off like correction tape, a paste rattles in as a burst, and the carriage always rests where your caret is.\n\nPress Enter, the button or the return lever and the carriage slides home with a line feed. A bad address is answered on the next line in the red half of the ribbon. A good one is handed to your onSubmit; the card is pulled out of the machine, a fresh sheet feeds in and the typewriter types its own confirmation note back to you.\n\nUnder the craft it is a plain, labelled <input type=\"email\"> with autocomplete, so password managers, autofill, mobile keyboards and screen readers all work as usual. Name, tagline, button label, confirmation note, enamel, desk, ribbon and strike speed are controls.",
  controls,
  usage: `import { TypewriterSignup } from "./typewriter-signup";

export default function Footer() {
  return (
    <TypewriterSignup
      onSubmit={async (email) => {
        const res = await fetch("/api/subscribe", { method: "POST", body: JSON.stringify({ email }) });
        return res.ok; // false types "Not sent. Please try again." in red
      }}
    />
  );
}

// HTML version: listen for the bubbling "typewriter-signup:submit" event (event.detail is the email)
// and call event.preventDefault() to report a failure.`,
  accessibility:
    "The field is a native <input type=\"email\"> with a visible label, autocomplete=email and a help text, laid over the typing line of the sheet; it shows a dark focus ring on the paper and the red pointer blinks while it has focus. The submit control is a real button (Enter also submits); the return lever is a pointer shortcut for the same action. Validation errors set aria-invalid, are linked through aria-describedby and are announced in a polite live region as well as typed on the sheet, so they never rely on the red ink alone. After a successful signup focus moves to the 'Feed a new sheet' button. The typewriter illustration is aria-hidden. With prefers-reduced-motion letters appear without strikes, the carriage and paper jump to place and the confirmation note appears at once.",
  tags: ["newsletter", "signup", "email", "form", "input", "typewriter", "svg", "validation"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "dark",
  featured: true,
});
