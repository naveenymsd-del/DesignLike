import type { ControlDef, ControlValues } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, grainCss, h, shade, widgetEntry, readableOn, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  {
    name: "scene",
    label: "Scene",
    type: "select",
    options: [
      { value: "orbit", label: "Astronaut adrift" },
      { value: "chart", label: "Paper boat at sea" },
    ],
    default: "orbit",
  },
  { name: "headline", label: "Headline", type: "text", default: "This page drifted out of range", maxLength: 60 },
  { name: "body", label: "Body", type: "text", default: "The link you followed points somewhere that no longer exists. Error 404, nothing broken on your side.", maxLength: 160 },
  { name: "linkLabel", label: "Link label", type: "text", default: "Steer back home", maxLength: 30 },
  { name: "href", label: "Home link", type: "text", default: "/", maxLength: 120 },
  { name: "accent", label: "Accent", type: "color", default: "#f2a541" },
  { name: "drift", label: "Drift", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
];

/** Deterministic star field, computed at build time so markup is stable. */
function stars(count: number, seed: number, rMax: number): Kid[] {
  let s = seed;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: count }, () =>
    h("circle", { cx: +(r() * 1400 - 100).toFixed(1), cy: +(r() * 800 - 50).toFixed(1), r: +(0.4 + r() * rMax).toFixed(2), fill: "#fff", opacity: +(0.25 + r() * 0.7).toFixed(2) }),
  );
}

const stop = (offset: string, c: string, op = 1): Kid => h("stop", { offset, "stop-color": c, "stop-opacity": op });

function orbitScene(): Kid {
  const panel = (x: number, y: number, w: number, hh: number, extra: Record<string, string> = {}) =>
    h(
      "g",
      extra,
      h("rect", { x, y, width: w, height: hh, rx: 2, fill: "url(#l4-panel)", stroke: "#1c2b3c", "stroke-width": 2 }),
      Array.from({ length: Math.floor(w / 22) }, (_, i) => h("line", { x1: x + (i + 1) * 22, y1: y, x2: x + (i + 1) * 22, y2: y + hh, stroke: "rgba(10,20,32,.55)" })),
      h("line", { x1: x, y1: y + hh / 2, x2: x + w, y2: y + hh / 2, stroke: "rgba(10,20,32,.55)" }),
      h("rect", { x, y, width: w, height: hh / 3, fill: "rgba(255,255,255,.12)" }),
    );
  return h(
    "svg",
    { class: "l4-art", viewBox: "0 0 1200 700", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("linearGradient", { id: "l4-sky", x1: "0", y1: "0", x2: "0.3", y2: "1" }, stop("0", "#0b1626"), stop("0.6", "#12243a"), stop("1", "#1b3049")),
      h("radialGradient", { id: "l4-planet", cx: "0.3", cy: "0.25", r: "0.8" }, stop("0", "#3f7b86"), stop("0.55", "#1d4a57"), stop("1", "#0b2230")),
      h("radialGradient", { id: "l4-rim", cx: "0.5", cy: "0.5", r: "0.5" }, stop("0.86", "#7fd3d6", 0), stop("0.95", "#9fe6e2", 0.55), stop("1", "#9fe6e2", 0)),
      h("linearGradient", { id: "l4-foil", x1: "0", y1: "0", x2: "1", y2: "1" }, stop("0", "#f6d78a"), stop("0.35", "#c8922e"), stop("0.6", "#f2c766"), stop("1", "#8a5a16")),
      h("linearGradient", { id: "l4-panel", x1: "0", y1: "0", x2: "1", y2: "1" }, stop("0", "#3b6e9a"), stop("1", "#1b3554")),
      h("linearGradient", { id: "l4-suit", x1: "0", y1: "0", x2: "1", y2: "1" }, stop("0", "#ffffff"), stop("0.55", "#e3e6ea"), stop("1", "#9aa3ae")),
      h("radialGradient", { id: "l4-visor", cx: "0.35", cy: "0.3", r: "0.85" }, stop("0", "#ffe7a8"), stop("0.35", "#d49a3a"), stop("0.75", "#5a3410"), stop("1", "#22140a")),
      h("filter", { id: "l4-blur", x: "-50%", y: "-50%", width: "200%", height: "200%" }, h("feGaussianBlur", { stdDeviation: 70 })),
    ),
    h("rect", { width: 1200, height: 700, fill: "url(#l4-sky)" }),
    h(
      "g",
      { filter: "url(#l4-blur)", opacity: 0.55 },
      h("ellipse", { cx: 300, cy: 180, rx: 320, ry: 160, fill: "#2b6f78" }),
      h("ellipse", { cx: 950, cy: 120, rx: 220, ry: 120, fill: "var(--l4-accent)", opacity: 0.45 }),
    ),
    h("g", { class: "l4-far" }, stars(110, 7, 0.9)),
    h("g", { class: "l4-near" }, stars(36, 91, 1.7)),
    h("text", { class: "l4-big", x: 1150, y: 470, "text-anchor": "end" }, "404"),
    h(
      "g",
      { class: "l4-planet-g" },
      h("circle", { cx: 1180, cy: 900, r: 420, fill: "url(#l4-planet)" }),
      h("path", { d: "M800 760c120-60 260-80 420-40M840 830c140-50 260-60 380-30", stroke: "rgba(255,255,255,.08)", "stroke-width": 14, fill: "none", "stroke-linecap": "round" }),
      h("circle", { cx: 1180, cy: 900, r: 440, fill: "url(#l4-rim)" }),
    ),
    h("path", { class: "l4-tether", d: "M900 230 Q 820 330 760 400", fill: "none", stroke: "#e9e4d6", "stroke-width": 2.5, "stroke-linecap": "round" }),
    h(
      "g",
      { class: "l4-sat", transform: "translate(900 210)" },
      h("ellipse", { cx: 0, cy: 70, rx: 1, ry: 1, fill: "none" }),
      panel(-196, -22, 154, 46),
      h("g", { class: "l4-broken" }, panel(46, -22, 110, 46, { transform: "rotate(24 46 0)" }), h("path", { d: "M156 -22l10 8-8 10 12 8-10 10 8 10", stroke: "#1c2b3c", "stroke-width": 2, fill: "none" })),
      h("rect", { x: -44, y: -6, width: 8, height: 14, fill: "#8d98a5" }),
      h("rect", { x: 36, y: -6, width: 10, height: 14, fill: "#8d98a5" }),
      h("rect", { x: -36, y: -38, width: 72, height: 78, rx: 6, fill: "url(#l4-foil)", stroke: "#5c3d10", "stroke-width": 1.5 }),
      h("path", { d: "M-30 -20l18 10 14-14 20 16 12-8M-30 10l16-8 18 14 16-12 14 10", stroke: "rgba(255,240,200,.55)", "stroke-width": 1.2, fill: "none" }),
      h("path", { d: "M-8 -38v-22M-8 -60a22 22 0 0 0 24 -18", stroke: "#c9ced6", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }),
      h("ellipse", { cx: 8, cy: -76, rx: 20, ry: 8, fill: "#d9dee5", stroke: "#8d98a5", transform: "rotate(-30 8 -76)" }),
      h("circle", { class: "l4-spark", cx: 52, cy: 2, r: 5, fill: "var(--l4-accent)" }),
    ),
    h(
      "g",
      { class: "l4-astro", transform: "translate(760 420)" },
      h("rect", { x: -44, y: -40, width: 88, height: 96, rx: 18, fill: "#c3c9d1", stroke: "#6e7783", "stroke-width": 2 }),
      h("path", { d: "M-34 40 C-80 60 -96 100 -86 128", stroke: "url(#l4-suit)", "stroke-width": 30, fill: "none", "stroke-linecap": "round" }),
      h("path", { d: "M30 46 C60 84 92 96 112 128", stroke: "url(#l4-suit)", "stroke-width": 30, fill: "none", "stroke-linecap": "round" }),
      h("ellipse", { cx: -88, cy: 138, rx: 22, ry: 14, fill: "#d8dce2", stroke: "#7a838f", "stroke-width": 2 }),
      h("ellipse", { cx: 116, cy: 138, rx: 22, ry: 14, fill: "#d8dce2", stroke: "#7a838f", "stroke-width": 2, transform: "rotate(30 116 138)" }),
      h("rect", { x: -54, y: -8, width: 108, height: 74, rx: 30, fill: "url(#l4-suit)", stroke: "#7a838f", "stroke-width": 2 }),
      h("path", { d: "M-46 10 C-96 0 -118 -30 -126 -62", stroke: "url(#l4-suit)", "stroke-width": 26, fill: "none", "stroke-linecap": "round" }),
      h("path", { d: "M46 10 C92 22 120 4 136 -24", stroke: "url(#l4-suit)", "stroke-width": 26, fill: "none", "stroke-linecap": "round" }),
      h("circle", { cx: -128, cy: -68, r: 15, fill: "#e6e9ed", stroke: "#7a838f", "stroke-width": 2 }),
      h("circle", { cx: 140, cy: -30, r: 15, fill: "#e6e9ed", stroke: "#7a838f", "stroke-width": 2 }),
      h("rect", { x: -20, y: 14, width: 40, height: 24, rx: 4, fill: "#5d6774" }),
      h("circle", { cx: -10, cy: 26, r: 3.5, fill: "var(--l4-accent)" }),
      h("circle", { cx: 2, cy: 26, r: 3.5, fill: "#7fd3d6" }),
      h("rect", { x: 10, y: 22, width: 6, height: 8, rx: 1, fill: "#e8ecf1" }),
      h("circle", { cx: 0, cy: -48, r: 50, fill: "url(#l4-suit)", stroke: "#7a838f", "stroke-width": 2 }),
      h("ellipse", { cx: 4, cy: -46, rx: 36, ry: 30, fill: "url(#l4-visor)", stroke: "#3b2a14", "stroke-width": 3 }),
      h("path", { d: "M-20 -62 C-12 -72 4 -74 14 -70", stroke: "rgba(255,255,255,.85)", "stroke-width": 5, fill: "none", "stroke-linecap": "round" }),
      h("circle", { cx: 22, cy: -36, r: 4, fill: "rgba(255,255,255,.6)" }),
      h("path", { d: "M-44 -22 a50 50 0 0 0 30 22", stroke: "rgba(0,0,0,.12)", "stroke-width": 6, fill: "none" }),
    ),
  );
}

function chartScene(): Kid {
  const contour = (d: string, op: number) => h("path", { d, fill: "none", stroke: "#4f6f86", "stroke-width": 1.2, opacity: op });
  const grid: Kid[] = [];
  for (let x = 100; x < 1200; x += 100) grid.push(h("line", { x1: x, y1: 0, x2: x, y2: 700, stroke: "#6c8aa0", "stroke-width": 0.6, opacity: 0.35 }));
  for (let y = 100; y < 700; y += 100) grid.push(h("line", { x1: 0, y1: y, x2: 1200, y2: y, stroke: "#6c8aa0", "stroke-width": 0.6, opacity: 0.35 }));
  const labels = [12, 13, 14, 15, 16, 17].map((d, i) => h("text", { x: 108 + i * 200, y: 692, class: "l4-lab" }, `${d}°W`));
  const roseTicks: Kid[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    const r1 = i % 4 === 0 ? 62 : 70;
    roseTicks.push(h("line", { x1: +(Math.cos(a) * r1).toFixed(1), y1: +(Math.sin(a) * r1).toFixed(1), x2: +(Math.cos(a) * 76).toFixed(1), y2: +(Math.sin(a) * 76).toFixed(1), stroke: "#3c5468", "stroke-width": 1 }));
  }
  return h(
    "svg",
    { class: "l4-art", viewBox: "0 0 1200 700", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("radialGradient", { id: "l4-paper", cx: "0.45", cy: "0.4", r: "0.9" }, stop("0", "#f3ecd9"), stop("0.7", "#e7dcc2"), stop("1", "#d3c4a2")),
      h("linearGradient", { id: "l4-beam", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "#fff3c4", 0.95), stop("1", "#fff3c4", 0)),
      h("linearGradient", { id: "l4-sea", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#9fbccb", 0)  , stop("1", "#7fa3b8", 0.35)),
      h("pattern", { id: "l4-hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(35)" }, h("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "#8a7a52", "stroke-width": 1.2 })),
      h("filter", { id: "l4-soft" }, h("feGaussianBlur", { stdDeviation: 6 })),
      h("filter", { id: "l4-beamblur", x: "-20%", y: "-60%", width: "140%", height: "220%" }, h("feGaussianBlur", { stdDeviation: 14 })),
    ),
    h("rect", { width: 1200, height: 700, fill: "url(#l4-paper)" }),
    h("rect", { width: 1200, height: 700, fill: "url(#l4-sea)" }),
    grid,
    labels,
    h(
      "g",
      { transform: "translate(0 46)" },
    contour("M760 0 C820 70 940 90 1040 150 C1120 200 1200 210 1200 210", 0.5),
      contour("M700 0 C760 110 900 140 1010 200 C1100 250 1200 260 1200 260", 0.4),
      contour("M630 0 C700 150 860 190 990 260 C1080 310 1200 320 1200 320", 0.3),
      contour("M550 0 C640 190 820 250 960 330 C1060 380 1200 400 1200 400", 0.22),
      h("path", { d: "M840 -60 L840 0 C880 40 960 50 1030 90 C1100 130 1150 120 1200 140 L1200 -60Z", fill: "#cdbf8f" }),
      h("path", { d: "M840 -60 L840 0 C880 40 960 50 1030 90 C1100 130 1150 120 1200 140 L1200 -60Z", fill: "url(#l4-hatch)", opacity: 0.45 }),
      h("path", { d: "M840 0 C880 40 960 50 1030 90 C1100 130 1150 120 1200 140", fill: "none", stroke: "#5b4a24", "stroke-width": 2 }),
    ),
    h("text", { class: "l4-depth", x: 640, y: 250 }, "18"),
    h("text", { class: "l4-depth", x: 500, y: 420 }, "42"),
    h("text", { class: "l4-depth", x: 1010, y: 470 }, "63"),
    h("text", { class: "l4-big l4-big-ink", x: 1150, y: 640, "text-anchor": "end" }, "404"),
    h("g", { class: "l4-beam-g", transform: "translate(1046 122)" }, h("path", { class: "l4-beam", d: "M0 0 L-820 -110 L-820 120 Z", fill: "url(#l4-beam)", filter: "url(#l4-beamblur)" })),
    h(
      "g",
      { transform: "translate(1046 122)" },
      h("path", { d: "M-12 40 L-8 -10 L8 -10 L12 40Z", fill: "#f4efe3", stroke: "#3c3122", "stroke-width": 1.5 }),
      h("path", { d: "M-11 28 L11 28 L10.4 18 L-10.4 18Z M-9.6 6 L9.6 6 L9 -4 L-9 -4Z", fill: "var(--l4-accent)" }),
      h("rect", { x: -9, y: -22, width: 18, height: 12, fill: "#fff3c4", stroke: "#3c3122", "stroke-width": 1.5 }),
      h("path", { d: "M-12 -22 L0 -32 L12 -22Z", fill: "#3c3122" }),
      h("circle", { class: "l4-lamp", cx: 0, cy: -16, r: 18, fill: "#fff3c4", opacity: 0.5 }),
    ),
    h("path", { class: "l4-route", d: "M-20 640 C120 600 180 520 300 540 S470 600 560 520 S650 440 700 455", fill: "none", stroke: "var(--l4-accent-ink)", "stroke-width": 2.5, "stroke-dasharray": "2 9", "stroke-linecap": "round" }),
    h("text", { class: "l4-q", x: 580, y: 470 }, "?"),
    h("g", { transform: "translate(1060 560)" }, h("circle", { r: 78, fill: "none", stroke: "#3c5468", "stroke-width": 1.2 }), h("circle", { r: 58, fill: "none", stroke: "#3c5468", "stroke-width": 0.8 }), roseTicks, h("path", { d: "M0 -74 L10 0 L0 74 L-10 0Z", fill: "#3c5468" }), h("path", { d: "M-74 0 L0 -10 L74 0 L0 10Z", fill: "#3c5468", opacity: 0.6 }), h("path", { d: "M0 -74 L10 0 L-10 0Z", fill: "var(--l4-accent-ink)" }), h("text", { x: 0, y: -86, class: "l4-lab", "text-anchor": "middle" }, "N")),
    h(
      "g",
      { class: "l4-boat-wrap", transform: "translate(760 470)" },
      h("ellipse", { class: "l4-ripple", cx: 0, cy: 34, rx: 120, ry: 18, fill: "none", stroke: "#4f6f86", "stroke-width": 1.4 }),
      h("ellipse", { class: "l4-ripple l4-ripple-2", cx: 0, cy: 34, rx: 120, ry: 18, fill: "none", stroke: "#4f6f86", "stroke-width": 1.4 }),
      h("ellipse", { cx: 8, cy: 40, rx: 120, ry: 16, fill: "#2f4658", opacity: 0.28, filter: "url(#l4-soft)" }),
      h(
        "g",
        { class: "l4-boat" },
        h("path", { d: "M-120 -6 L120 -6 L86 34 L-86 34Z", fill: "#fbf8f0", stroke: "#8b8574", "stroke-width": 1.2 }),
        h("path", { d: "M-120 -6 L-86 34 L-40 -6Z", fill: "#e4dfd2" }),
        h("path", { d: "M120 -6 L86 34 L40 -6Z", fill: "#d6d0c0" }),
        h("path", { d: "M-70 -6 L0 -120 L70 -6Z", fill: "#ffffff", stroke: "#8b8574", "stroke-width": 1.2 }),
        h("path", { d: "M0 -120 L70 -6 L0 -6Z", fill: "#e8e3d6" }),
        h("path", { d: "M0 -120 L0 -6", stroke: "#a39d8b", "stroke-width": 1 }),
        h("path", { d: "M-40 14 L40 14", stroke: "#c9c2b0", "stroke-width": 1 }),
        h("path", { d: "M-52 -40 c10 -4 22 0 26 8", stroke: "#6c8aa0", "stroke-width": 1.2, fill: "none", opacity: 0.6 }),
      ),
    ),
  );
}

function safeHref(v: ControlValues): string {
  const raw = (str(v, "href", "/") || "/").trim();
  return /^(\/(?!\/)|https?:\/\/|#)/i.test(raw) ? raw : "/";
}

export const piece: Piece = {
  key: "lost-404",
  component: "Lost404",
  root: "dl-lost-404",
  tag: "section",
  hint: "Move the pointer: the scene drifts with you",
  rootAttrs: (v) => ({ "data-scene": str(v, "scene", "orbit") === "chart" ? "chart" : "orbit", "aria-labelledby": "l4-title" }),
  css: `
.dl-lost-404 { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; min-height: var(--dl-fill, 600px); container-type: inline-size; font-family: ${FONT.sans}; display: grid; align-items: center; }
${grainCss("dl-lost-404", 0.09, 0.4)}
.dl-lost-404[data-scene="orbit"] { background: #0b1626; color: #f1ece1; --l4-muted: #c2cad3; }
.dl-lost-404[data-scene="chart"] { background: #e7dcc2; color: #1f2b36; --l4-muted: #3f4f5c; }
.dl-lost-404[data-scene="chart"]::after { background: radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(80,60,20,.28) 100%); }
.dl-lost-404 .l4-art { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 0; }
.dl-lost-404 .l4-big { font: 800 330px/1 ${FONT.display}; letter-spacing: -0.06em; fill: none; stroke: rgba(255,255,255,.13); stroke-width: 2; }
.dl-lost-404 .l4-big-ink { font: italic 700 300px/1 ${FONT.serif}; fill: rgba(31,43,54,.07); stroke: rgba(31,43,54,.28); stroke-width: 1.2; }
.dl-lost-404 .l4-lab { font: 500 13px ${FONT.sans}; fill: #3c5468; }
.dl-lost-404 .l4-depth { font: italic 400 16px ${FONT.serif}; fill: #4f6f86; }
.dl-lost-404 .l4-q { font: italic 700 64px ${FONT.serif}; fill: var(--l4-accent-ink); }
.dl-lost-404 .l4-beam { mix-blend-mode: screen; }
.dl-lost-404 .l4-lamp { animation: l4-pulse 3.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.dl-lost-404 .l4-spark { animation: l4-spark 2.4s steps(1) infinite; }
.dl-lost-404 .l4-ripple { transform-box: fill-box; transform-origin: center; animation: l4-ripple 4.8s cubic-bezier(.2,.6,.3,1) infinite; }
.dl-lost-404 .l4-ripple-2 { animation-delay: 2.4s; }
@keyframes l4-pulse { 50% { opacity: .85; transform: scale(1.25); } }
@keyframes l4-spark { 0%, 70% { opacity: 0; } 72% { opacity: 1; } 76% { opacity: .2; } 80% { opacity: 1; } 84% { opacity: 0; } }
@keyframes l4-ripple { 0% { transform: scale(.7); opacity: .7; } 100% { transform: scale(1.5); opacity: 0; } }
.dl-lost-404 .l4-copy { position: relative; z-index: 2; max-width: min(520px, 52cqi); margin: 0 0 0 clamp(24px, 7cqi, 96px); padding: 40px 0; }
.dl-lost-404 .l4-code { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 18px; font-size: 14px; color: var(--l4-muted); }
.dl-lost-404 .l4-code::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: var(--l4-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--l4-accent) 25%, transparent); animation: l4-blink 1.6s ease-in-out infinite; }
@keyframes l4-blink { 50% { opacity: .35; } }
.dl-lost-404 .l4-title { margin: 0 0 16px; font: 700 clamp(34px, 5.6cqi, 62px)/1 ${FONT.display}; letter-spacing: -0.035em; text-wrap: balance; }
.dl-lost-404[data-scene="orbit"] .l4-title { text-shadow: 0 2px 24px rgba(0,0,0,.5); }
.dl-lost-404 .l4-body { margin: 0 0 30px; font-size: 16px; line-height: 1.55; color: var(--l4-muted); max-width: 42ch; }
.dl-lost-404 .l4-home { display: inline-flex; align-items: center; gap: 12px; padding: 14px 22px 14px 18px; border-radius: 999px; text-decoration: none; font: 650 16px ${FONT.sans}; color: var(--l4-on-accent); background: linear-gradient(180deg, var(--l4-accent-hi), var(--l4-accent)); box-shadow: inset 0 1px 0 rgba(255,255,255,.45), 0 14px 30px -12px var(--l4-accent-glow), 0 3px 6px rgba(0,0,0,.25); transition: transform .45s cubic-bezier(.3,1.6,.5,1), box-shadow .3s; }
.dl-lost-404 .l4-home svg { width: 20px; height: 20px; transition: transform .6s cubic-bezier(.3,1.6,.5,1); }
.dl-lost-404 .l4-home:hover { transform: translateY(-2px); }
.dl-lost-404 .l4-home:hover svg { transform: rotate(-35deg); }
.dl-lost-404 .l4-home:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
.dl-lost-404[data-scene="orbit"] .l4-home:focus-visible { outline-color: #fff; }
.dl-lost-404[data-scene="chart"] .l4-home:focus-visible { outline-color: #1f2b36; }
@container (max-width: 680px) {
  .dl-lost-404 { align-items: end; }
  .dl-lost-404 .l4-copy { max-width: none; margin: 0; padding: 32px 24px; background: linear-gradient(180deg, transparent, var(--l4-scrim) 30%); }
}
.dl-lost-404[data-scene="orbit"] { --l4-scrim: rgba(11,22,38,.92); }
.dl-lost-404[data-scene="chart"] { --l4-scrim: rgba(231,220,194,.94); }
@media (prefers-reduced-motion: reduce) {
  .dl-lost-404 .l4-lamp, .dl-lost-404 .l4-spark, .dl-lost-404 .l4-ripple, .dl-lost-404 .l4-code::before { animation: none; }
}`,
  vars: (v) => {
    const accent = color(v, "accent", "#f2a541");
    return {
      "--l4-accent": accent,
      "--l4-accent-hi": shade(accent, 0.3),
      "--l4-accent-ink": shade(accent, -0.35),
      "--l4-accent-glow": shade(accent, -0.2),
      "--l4-on-accent": readableOn(accent, "#1d1406", "#fffaf2"),
    };
  },
  markup: (v) => {
    const scene = str(v, "scene", "orbit") === "chart" ? "chart" : "orbit";
    return [
      scene === "chart" ? chartScene() : orbitScene(),
      h(
        "div",
        { class: "l4-copy" },
        h("p", { class: "l4-code" }, scene === "chart" ? "Error 404: off the chart" : "Error 404: signal lost"),
        h("h1", { class: "l4-title", id: "l4-title" }, str(v, "headline", "This page drifted out of range") || "Page not found"),
        h("p", { class: "l4-body" }, str(v, "body", "")),
        h(
          "a",
          { class: "l4-home", href: safeHref(v) },
          h(
            "svg",
            { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" },
            h("circle", { cx: 12, cy: 12, r: 9 }),
            h("path", { d: "M12 3v3M12 18v3M3 12h3M18 12h3M12 8l2.2 6.2L12 13l-2.2 1.2Z" }),
          ),
          str(v, "linkLabel", "Steer back home") || "Go home",
        ),
      ),
    ];
  },
  opts: (v) => ({ drift: num(v, "drift", 1) }),
  optsType: "{ drift: number; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const scene = root.dataset.scene;
  const art = $«<SVGSVGElement>»(".l4-art");
  const p = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  on«<PointerEvent>»(root, "pointermove", (e) => {
    const r = root.getBoundingClientRect();
    p.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    p.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  on(root, "pointerleave", () => { p.tx = 0; p.ty = 0; });
  const layer = (sel«: string», depth«: number») => ({ el: art.querySelector«<SVGGElement>»(sel), depth });
  const tr = (el«: Element | null», s«: string») => { if (el) el.setAttribute("transform", s); };

  // Springy pointer follow (slight overshoot) so the parallax feels like floating, not tracking.
  const springTo = (dt«: number») => {
    const k = 22, c = 6.5;
    p.vx += ((p.tx - p.x) * k - p.vx * c) * dt;
    p.vy += ((p.ty - p.y) * k - p.vy * c) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  };

  if (scene === "orbit") {
    const far = layer(".l4-far", 6), near = layer(".l4-near", 16), planet = layer(".l4-planet-g", 26);
    const astro = art.querySelector(".l4-astro"), sat = art.querySelector(".l4-sat"), tether = art.querySelector(".l4-tether");
    const frame = (t«: number», dt«: number») => {
      if (o.demo) { p.tx = Math.sin(t * 0.35) * 0.7; p.ty = Math.cos(t * 0.27) * 0.5; }
      springTo(dt);
      const d = o.drift;
      for (const l of [far, near, planet]) tr(l.el, "translate(" + (-p.x * l.depth).toFixed(2) + " " + (-p.y * l.depth).toFixed(2) + ")");
      const ax = 760 + Math.sin(t * 0.31) * 46 * d - p.x * 34, ay = 420 + Math.sin(t * 0.47 + 1) * 28 * d - p.y * 22;
      const ar = Math.sin(t * 0.22) * 14 * d - 8;
      tr(astro, "translate(" + ax.toFixed(1) + " " + ay.toFixed(1) + ") rotate(" + ar.toFixed(2) + ")");
      const sx = 900 - p.x * 20, sy = 210 + Math.sin(t * 0.5) * 6 * d - p.y * 14;
      const sr = Math.sin(t * 0.18) * 8 * d;
      tr(sat, "translate(" + sx.toFixed(1) + " " + sy.toFixed(1) + ") rotate(" + sr.toFixed(2) + ")");
      // Tether: from the satellite to the backpack, sagging as the distance shrinks.
      const bx = ax + Math.sin((ar * Math.PI) / 180) * 40, by = ay - 10;
      const slack = Math.max(0, 260 - Math.hypot(bx - sx, by - sy)) * 0.9;
      const mx = (sx + bx) / 2 - 30, my = (sy + 30 + by) / 2 + 40 + slack * 0.6;
      if (tether) tether.setAttribute("d", "M" + sx.toFixed(1) + " " + (sy + 30).toFixed(1) + " Q " + mx.toFixed(1) + " " + my.toFixed(1) + " " + bx.toFixed(1) + " " + by.toFixed(1));
    };
    if (reduce) frame(2, 0); else loop(frame);
  } else {
    const beam = art.querySelector(".l4-beam"), boat = art.querySelector(".l4-boat"), wrap = art.querySelector(".l4-boat-wrap");
    const frame = (t«: number», dt«: number») => {
      if (o.demo) { p.tx = Math.sin(t * 0.3) * 0.6; p.ty = Math.cos(t * 0.24) * 0.4; }
      springTo(dt);
      const d = o.drift;
      tr(beam, "rotate(" + (-22 + Math.sin(t * 0.45) * 14).toFixed(2) + ")");
      tr(wrap, "translate(" + (760 + Math.sin(t * 0.2) * 24 * d - p.x * 18).toFixed(1) + " " + (470 - p.y * 10).toFixed(1) + ")");
      tr(boat, "translate(0 " + (Math.sin(t * 1.3) * 5 * d).toFixed(2) + ") rotate(" + (Math.sin(t * 1.05 + 0.6) * 4.5 * d + p.x * 2).toFixed(2) + ")");
      art.style.transform = "translate(" + (-p.x * 8).toFixed(2) + "px," + (-p.y * 6).toFixed(2) + "px) scale(1.03)";
    };
    if (reduce) frame(1.4, 0); else loop(frame);
  }
  return () => cleanups.forEach((f) => f());`,
  card: { width: 960, height: 600 },
};

export const entry = widgetEntry(piece, {
  name: "Lost signal 404",
  group: "section",
  summary: "A 404 section with two illustrated scenes: an astronaut drifting on a tether from a broken satellite, or a paper boat adrift on a nautical chart.",
  description:
    "Pick the story your error page tells. In orbit, an astronaut floats at the end of a sagging tether past a gold-foil satellite with a snapped solar panel, while stars and a teal planet rim drift in parallax with the pointer. At sea, a folded paper boat bobs and rocks on an old nautical chart, ripples spreading beneath it, while a lighthouse beam sweeps across depth soundings and a dashed course that ends in a question mark.\n\nThe copy, the link label and the destination are yours, and the link is a real anchor, so the way home works without JavaScript. The illustration is drawn in SVG and moves on gentle springs; with reduced motion it rests on a single composed frame.",
  controls,
  usage: `import { Lost404 } from "./lost-404";

// app/not-found.tsx
export default function NotFound() {
  return <Lost404 />;
}`,
  accessibility:
    "The section is labelled by its real h1 heading, and the way home is a plain link with visible focus and AA-contrast text on the accent (dark or light text is picked from the accent's luminance). The SVG scene is aria-hidden. The home link only accepts relative paths, #anchors or http(s) URLs; anything else falls back to '/'. With prefers-reduced-motion the scene is a still frame and the small pulse animations stop.",
  tags: ["404", "error-page", "not-found", "illustration", "svg", "parallax", "section"],
  tier: "free",
  tone: "both",
});
