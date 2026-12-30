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
  { name: "accent", label: "Parasol colour", type: "color", default: "#d9532f" },
  { name: "headline", label: "Headline", type: "text", default: "Reserve the front row of the sea.", maxLength: 44 },
  { name: "brand", label: "Brand name", type: "text", default: "sundeck", maxLength: 18 },
  { name: "density", label: "Beach crowd", type: "range", min: 3, max: 14, step: 1, default: 8 },
  { name: "wind", label: "Wind and waves", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-lido";

const css = `
${R} {
  --ink: #182326;
  --muted: #34403f;
  --accent: #d9532f;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  flex-direction: column;
  color: var(--ink);
  background: #e9d6b0;
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after { ${grainCss(0.28, "multiply")} }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
${R} .sea { z-index: -3; background: linear-gradient(170deg, #0d4f72 0 34%, #2aa6ad 40%, #e9d6b0 46%); }
${R} .lido { z-index: -2; }
${R} .nav { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr minmax(0, 420px) 1fr; align-items: center; gap: 18px; padding: clamp(16px, 2.4cqi, 26px) clamp(18px, 4cqi, 56px); }
${R} .brand { justify-self: start; display: inline-flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; font: 650 21px/1 ${FONT.display}; letter-spacing: -.03em; text-shadow: 0 1px 14px rgba(0, 30, 45, .45); }
${R} .brand svg { width: 28px; height: 28px; color: var(--accent); filter: drop-shadow(0 2px 6px rgba(0, 30, 45, .35)); }
${R} .search { position: relative; display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 6px 0 18px; border-radius: 999px; background: rgba(252, 250, 244, .95); box-shadow: 0 14px 34px -16px rgba(0, 30, 45, .7), inset 0 0 0 1px rgba(255, 255, 255, .7); transition: box-shadow .3s, transform .45s cubic-bezier(.3, 1.5, .5, 1); }
${R} .search:focus-within { transform: translateY(-1px); box-shadow: 0 18px 38px -16px rgba(0, 30, 45, .75), 0 0 0 3px rgba(255, 255, 255, .7); }
${R} .search svg { width: 18px; height: 18px; flex: none; color: #4a5655; }
${R} .search input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; font: inherit; font-size: 15px; color: var(--ink); outline: none; }
${R} .search input::placeholder { color: #5a6564; }
${R} .search button { height: 36px; padding: 0 15px; border: 0; border-radius: 999px; background: var(--ink); color: #fff; font: 600 13.5px/1 ${FONT.sans}; cursor: pointer; transition: background .2s; }
${R} .search button:hover { background: #2c3a3d; }
${R} .side { justify-self: end; display: flex; gap: 22px; align-items: center; }
${R} .side a { white-space: nowrap; color: #fff; text-decoration: none; font-size: 15px; text-shadow: 0 1px 12px rgba(0, 30, 45, .55); }
${R} .side a:hover { text-decoration: underline; text-underline-offset: 5px; }
${R} .side a.pill { padding: 10px 16px; border-radius: 999px; background: rgba(8, 40, 58, .32); border: 1px solid rgba(255, 255, 255, .55); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); text-shadow: none; }
${R} .side a.pill:hover { text-decoration: none; background: rgba(8, 40, 58, .5); }
${R} .copy { position: relative; z-index: 2; margin-top: auto; max-width: min(600px, 100%); padding: 0 clamp(18px, 4cqi, 56px) clamp(28px, 4.6cqi, 64px); }
${R} .copy::before { content: ""; position: absolute; z-index: -1; inset: -50px -40px -10px -80px; background: radial-gradient(closest-side, rgba(244, 228, 196, .7), rgba(244, 228, 196, 0)); pointer-events: none; }
${R} h1 { margin: 0; font: 600 clamp(40px, 5.8cqi, 84px)/.96 ${FONT.display}; letter-spacing: -.045em; text-wrap: balance; }
${R} .sub { margin: 20px 0 0; max-width: 40ch; font-size: clamp(15px, 1.25cqi, 17px); line-height: 1.55; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; margin-top: 28px; }
${R} .primary { display: inline-flex; align-items: center; gap: 11px; padding: 14px 21px 14px 16px; border-radius: 999px; background: var(--ink); color: #fff; text-decoration: none; font-weight: 600; font-size: 15px; box-shadow: 0 14px 26px -16px rgba(24, 35, 38, .9); transition: transform .45s cubic-bezier(.3, 1.6, .5, 1), box-shadow .3s; }
${R} .primary:hover { transform: translateY(-2px); box-shadow: 0 18px 30px -16px rgba(24, 35, 38, .95); }
${R} .primary svg { width: 20px; height: 20px; }
${R} .ghost { color: var(--ink); font-size: 15px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }
${R} .ghost:hover { text-decoration-thickness: 2px; }
${R} .pin { position: absolute; z-index: 2; left: 0; top: 0; margin: 0; display: none; align-items: center; gap: 8px; padding: 7px 12px 7px 9px; border-radius: 999px; background: rgba(252, 250, 244, .96); color: var(--ink); font-size: 13px; line-height: 1.2; white-space: nowrap; box-shadow: 0 10px 24px -12px rgba(20, 30, 30, .6); transform: translate(-50%, calc(-100% - 14px)); pointer-events: none; }
${R} .pin.on { display: inline-flex; }
${R} .pin::after { content: ""; position: absolute; left: 50%; bottom: -6px; width: 12px; height: 12px; background: inherit; transform: translateX(-50%) rotate(45deg); border-radius: 2px; }
${R} .pin i { width: 10px; height: 10px; border-radius: 50%; background: #2f8f5b; box-shadow: 0 0 0 3px rgba(47, 143, 91, .22); }
${R} .pin.pop { animation: dl-lido-pop .7s cubic-bezier(.3, 1.7, .45, 1); }
@keyframes dl-lido-pop { 0% { transform: translate(-50%, calc(-100% - 14px)) scale(.86); } 100% { transform: translate(-50%, calc(-100% - 14px)) scale(1); } }
${R} :focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 8px; }
${R} .nav a:focus-visible, ${R} .nav button:focus-visible { outline-color: #fff; }
@container (max-width: 1040px) {
  ${R} .side a:not(.pill) { display: none; }
}
@container (max-width: 760px) {
  ${R} .nav { grid-template-columns: 1fr auto; }
  ${R} .search { grid-column: 1 / -1; grid-row: 2; }
  ${R} .copy::before { inset: -40px -30px -10px -40px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .search, ${R} .primary { transition: none; }
  ${R} .pin.pop { animation: none; }
}
`;

const logo = h(
  "svg",
  { viewBox: "0 0 28 28", "aria-hidden": "true" },
  h("circle", { cx: 14, cy: 14, r: 12, fill: "#fbf6ec" }),
  h("path", { d: "M14 2a12 12 0 0 1 12 12H14z M14 26A12 12 0 0 1 2 14h12z", fill: "currentColor" }),
  h("circle", { cx: 14, cy: 14, r: 1.6, fill: "#182326" }),
);
const lens = h("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, h("circle", { cx: 8.5, cy: 8.5, r: 5.5, fill: "none", stroke: "currentColor", "stroke-width": 1.8 }), h("path", { d: "M13 13l4 4", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round" }));
const shade = h(
  "svg",
  { viewBox: "0 0 20 20", "aria-hidden": "true" },
  h("circle", { cx: 10, cy: 10, r: 8.5, fill: "var(--accent)" }),
  h("path", { d: "M10 1.5v17M1.5 10h17M4 4l12 12M16 4L4 16", stroke: "rgba(255,255,255,.55)", "stroke-width": 1 }),
  h("circle", { cx: 10, cy: 10, r: 1.8, fill: "#fff" }),
);

export const piece: Piece = {
  key: "aerial-lawn-hero",
  component: "AerialBeachHero",
  root: "dl-lido",
  tag: "section",
  rootAttrs: () => ({ "aria-label": "Introduction" }),
  css,
  vars: (v) => ({ "--accent": color(v, "accent", "#d9532f") }),
  markup: (v) => [
    h("canvas", { class: "sea", "aria-hidden": "true" }),
    h("canvas", { class: "lido", "aria-hidden": "true" }),
    h(
      "header",
      { class: "nav" },
      h("a", { class: "brand", href: "#" }, logo, h("span", null, str(v, "brand", "sundeck"))),
      h(
        "form",
        { class: "search", role: "search", action: "#" },
        lens,
        h("label", { class: "sr", for: "lido-q", style: "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" }, "Search beaches"),
        h("input", { id: "lido-q", type: "search", name: "q", placeholder: "Search a cove or town", autocomplete: "off" }),
        h("button", { type: "submit" }, "Find a spot"),
      ),
      h("nav", { class: "side", "aria-label": "Account" }, h("a", { href: "#" }, "Map"), h("a", { href: "#" }, "Tide times"), h("a", { class: "pill", href: "#" }, "Sign in")),
    ),
    h(
      "div",
      { class: "copy" },
      h("h1", null, str(v, "headline", "Reserve the front row of the sea.")),
      h("p", { class: "sub" }, "Choose your parasol on a live plan of the lido, pay when you arrive, and walk straight down to the water."),
      h("div", { class: "ctas" }, h("a", { class: "primary", href: "#" }, shade, "Pick your parasol"), h("a", { class: "ghost", href: "#" }, "Read today's sea report")),
    ),
    h("p", { class: "pin", role: "status", "aria-live": "polite" }, h("i", { "aria-hidden": "true" }), h("span", null, "Front row, no. 6 is free")),
  ],
  opts: (v) => ({
    palette: str(v, "palette", "riviera"),
    accent: color(v, "accent", "#d9532f"),
    density: num(v, "density", 8),
    wind: num(v, "wind", 1),
  }),
  optsType: "{ palette: string; accent: string; density: number; wind: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  ${ART.rng}
  ${ART.color}
  const seaCv = $(".sea") «as HTMLCanvasElement»;
  const cv = $(".lido") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const stCv = document.createElement("canvas");
  const st = stCv.getContext("2d")«!»;
  const shCv = document.createElement("canvas");
  const sh = shCv.getContext("2d")«!»;
  const pin = $(".pin");

  «type Pal = { deep: string; mid: string; shal: string; sand: string; wet: string; grass: string; shade: string; frame: string; cushion: string; sun: number[]; len: number; warm: number };»
  const PALS«: Record<string, Pal>» = {
    riviera: { deep: "#0a4566", mid: "#0f7d97", shal: "#62d6c8", sand: "#ecd8b2", wet: "#b29270", grass: "#1d4a48", shade: "#2a2350", frame: "#f3f0e8", cushion: "#f7efe0", sun: [-0.66, 0.52], len: 0.55, warm: 0 },
    baltic: { deep: "#173d52", mid: "#2b6a7a", shal: "#8cc6bf", sand: "#e3dbc9", wet: "#a3967e", grass: "#24413c", shade: "#1e2a3e", frame: "#a98463", cushion: "#ece6d8", sun: [-0.8, 0.36], len: 0.95, warm: 0 },
    evening: { deep: "#12375c", mid: "#246991", shal: "#84c8c6", sand: "#efcd9c", wet: "#b0845a", grass: "#23423e", shade: "#3c2350", frame: "#f1e7d8", cushion: "#f6e6cc", sun: [-0.93, 0.2], len: 1.8, warm: 1 },
  };
  const pal = () => PALS[o.palette] || PALS.riviera;

  let W = 1, H = 1, K = 1, U = 1, GK = 1, now = 0;
  const shoreP = () => (W < 760 ? [0.335, 0.07, 0.02, 1.3] : [0.24, 0.27, 0.028, 0.9]);
  const shore = (x«: number») => {
    const s = shoreP(), n = x / W;
    return H * (s[0] + s[1] * n + s[2] * Math.sin(n * 3.1 + s[3]) + s[2] * 0.4 * Math.sin(n * 7.7 + s[3] * 2));
  };
  const shoreA = (x«: number») => Math.atan2(shore(x + 4) - shore(x - 4), 8);

  /* ---------------------------------------------------------------- sea and sand (WebGL) */
  const VS = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
  const FS = [
    "precision highp float;",
    "uniform vec2 uRes; uniform float uK; uniform float uT; uniform float uW; uniform float uU; uniform float uWarm;",
    "uniform vec4 uShore; uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uShal; uniform vec3 uSand; uniform vec3 uWet; uniform vec3 uGrass;",
    "float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }",
    "float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }",
    "float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }",
    "float shoreY(float x) { float n = x / uRes.x; return uRes.y * (uShore.x + uShore.y * n + uShore.z * sin(n * 3.1 + uShore.w) + uShore.z * 0.4 * sin(n * 7.7 + uShore.w * 2.0)); }",
    "vec3 sandAt(vec2 p, float U) {",
    "  float lo = fbm(p * 0.0035);",
    "  float rip = sin(dot(p, vec2(0.42, 0.91)) * 0.16 / U + fbm(p * 0.01) * 8.0);",
    "  vec3 c = uSand * (0.9 + 0.14 * lo);",
    "  c *= 1.0 + rip * 0.022 * smoothstep(0.35, 0.7, fbm(p * 0.004 + 5.0));",
    "  c *= 0.95 + 0.07 * hash(floor(p * uK * 0.9)) + 0.04 * noise(p * 0.6 / U);",
    "  float sp = step(0.9993, hash(floor(p * 0.5 / U) + 17.0)); return mix(c, c * 0.8, sp);",
    "}",
    "float caust(vec2 p, float t, float U) {",
    "  vec2 q = p * 0.045 / U;",
    "  vec2 w = q + vec2(noise(q * 0.8 + t * 0.25), noise(q * 0.8 - t * 0.22 + 5.2)) * 1.6;",
    "  float r = 1.0 - abs(noise(w * 1.9 + t * 0.1) * 2.0 - 1.0);",
    "  float r2 = 1.0 - abs(noise(w * 3.1 - t * 0.13 + 9.0) * 2.0 - 1.0);",
    "  return pow(r, 7.0) * 0.8 + pow(r2, 9.0) * 0.45;",
    "}",
    "void main() {",
    "  float U = uU; float t = uT; float w = uW;",
    "  vec2 p = vec2(gl_FragCoord.x, uRes.y * uK - gl_FragCoord.y) / uK;",
    "  float sy = shoreY(p.x); float sl = shoreY(p.x + 1.0) - sy;",
    "  float d = (sy - p.y) * inversesqrt(1.0 + sl * sl);",
    "  float P = 8.5 - w * 2.0;",
    "  float ph = t / P - p.x / uRes.x * 0.55 + (fbm(vec2(p.x * 0.0035, 1.7)) - 0.5) * 0.35;",
    "  float u = fract(ph);",
    "  float A = (14.0 + 20.0 * w) * U;",
    "  float e = u < 0.25 ? A * (1.0 - pow(1.0 - u / 0.25, 2.0)) : A * (1.0 - smoothstep(0.25, 1.0, u));",
    "  float en = (fbm(vec2(p.x * 0.035, t * 0.15)) - 0.5) * 7.0 * U;",
    "  float de = d + e + en;",
    "  vec3 col;",
    "  if (de <= 0.0) {",
    "    vec3 sand = sandAt(p, U);",
    "    float past = -de; float zone = -d;",
    "    float wetS = 1.0 - smoothstep(0.0, A * 1.5 + 22.0 * U, zone + en * 0.5 + (fbm(p * 0.02) - 0.5) * 10.0 * U);",
    "    float wetR = exp(-past / (9.0 * U)) * (u > 0.25 ? 1.0 : 0.55);",
    "    float wet = clamp(max(pow(wetS, 0.7) * 0.62, wetR), 0.0, 1.0);",
    "    col = mix(sand, sand * uWet / uSand, wet);",
    "    col += vec3(0.1, 0.13, 0.15) * wetR * 0.55;",
    "    float hw = exp(-pow((zone - A * 1.5 - 22.0 * U) / (2.6 * U), 2.0)) * smoothstep(0.42, 0.7, fbm(p * 0.08));",
    "    col *= 1.0 - hw * 0.2;",
    "    col *= 1.0 + 0.045 * smoothstep(40.0 * U, 320.0 * U, zone);",
    "  } else {",
    "    float dd = max(d + e, 0.0);",
    "    vec2 rip = vec2(fbm(p * 0.03 + vec2(t * 0.12 * (0.3 + w), t * 0.05)), fbm(p * 0.03 + 7.0 - vec2(t * 0.05, t * 0.1 * (0.3 + w)))) - 0.5;",
    "    vec3 fl = sandAt(p + rip * 8.0 * U, U) * 0.93;",
    "    float gr = smoothstep(0.56, 0.62, fbm(p * 0.0045 + 11.0)) * smoothstep(70.0 * U, 190.0 * U, d);",
    "    fl = mix(fl, uGrass, gr * 0.9);",
    "    vec3 wc = mix(uShal, uMid, smoothstep(10.0 * U, 170.0 * U, d));",
    "    wc = mix(wc, uDeep, smoothstep(150.0 * U, 470.0 * U, d));",
    "    wc *= 0.9 + 0.2 * fbm(p * 0.0025 + vec2(t * 0.01, 0.0));",
    "    float tr = exp(-dd / (62.0 * U));",
    "    col = mix(wc, fl * mix(vec3(1.0), uShal * 1.25, 0.55), tr * 0.9);",
    "    col += vec3(0.95, 1.0, 0.97) * caust(p + rip * 10.0 * U, t * (0.6 + 0.4 * w), U) * tr * 0.26 * (1.0 - gr);",
    "    float L = 125.0 * U;",
    "    float cp = fract(d / L + ph);",
    "    float cd = min(cp, 1.0 - cp) * L;",
    "    float amp = (0.35 + 0.65 * w) * (0.45 + 0.55 * smoothstep(520.0 * U, 50.0 * U, d));",
    "    col *= 1.0 + sin(cp * 6.2832) * 0.1 * amp;",
    "    col += exp(-cd * cd / (60.0 * U * U)) * amp * 0.08;",
    "    float bz = smoothstep(100.0 * U, 45.0 * U, d) * smoothstep(-4.0 * U, 16.0 * U, d) * (0.45 + 0.55 * min(w, 1.0));",
    "    float ft = fbm(vec2(p.x * 0.06 / U, d * 0.09 / U) + vec2(t * 0.4, 0.0));",
    "    float tail = exp(-cp * L / (18.0 * U));",
    "    float white = bz * tail * smoothstep(0.38, 0.62, ft + 0.3 * exp(-cp * L / (5.0 * U)));",
    "    float edge = exp(-de / (2.8 * U)) * (0.75 + 0.25 * noise(vec2(p.x * 0.2, t)));",
    "    float lace = 1.0 - abs(fbm(p * 0.055 / U * vec2(1.0, 1.6) + vec2(0.0, t * 0.05)) * 2.0 - 1.0);",
    "    lace = smoothstep(0.8, 0.97, lace) * exp(-de / (24.0 * U)) * (1.0 - smoothstep(0.15, 0.9, u) * 0.75);",
    "    float foam = clamp(edge * 0.95 + lace * 0.8 + white * 0.9, 0.0, 1.0);",
    "    float chop = fbm(p * vec2(0.05, 0.13) / U + vec2(t * 0.22, t * 0.07) * (0.3 + w));",
    "    vec2 hs = (p / uRes - vec2(0.74, 0.2)) * vec2(1.0, uRes.y / uRes.x * 1.6);",
    "    float hot = exp(-dot(hs, hs) * 9.0);",
    "    col *= 1.0 + (chop - 0.5) * 0.22 * (0.35 + 0.65 * w) * smoothstep(40.0 * U, 260.0 * U, d);",
    "    col += mix(vec3(0.05, 0.08, 0.09), vec3(0.16, 0.09, 0.02), uWarm) * hot * smoothstep(60.0 * U, 260.0 * U, d);",
    "    col *= 1.0 + rip.x * 0.16 * smoothstep(15.0 * U, 240.0 * U, d);",
    "    col = mix(col, vec3(0.96, 0.985, 0.98), foam);",
    "  }",
    "  vec2 uv = p / uRes;",
    "  col *= mix(0.72, 1.0, smoothstep(0.0, 200.0, p.y));",
    "  float vg = length((uv - 0.5) * vec2(1.0, 0.85)); col *= 1.0 - 0.22 * vg * vg;",
    "  col = mix(col, col * vec3(1.07, 0.96, 0.85) + vec3(0.03, 0.0, -0.01), uWarm * 0.6);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}",
  ].join("\\n");

  const gl = seaCv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  «type GlState = { prog: WebGLProgram; buf: WebGLBuffer; loc: Record<string, WebGLUniformLocation | null> };»
  let G«: GlState | null» = null;
  if (gl) {
    const mk = (type«: number», src«: string») => {
      const s = gl.createShader(type)«!»;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, FS);
    const prog = gl.createProgram();
    if (vs && fs && prog) {
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const buf = gl.createBuffer()«!»;
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.useProgram(prog);
        const at = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
        const loc«: Record<string, WebGLUniformLocation | null>» = {};
        ["uRes", "uK", "uT", "uW", "uU", "uWarm", "uShore", "uDeep", "uMid", "uShal", "uSand", "uWet", "uGrass"].forEach((n) => (loc[n] = gl.getUniformLocation(prog, n)));
        G = { prog, buf, loc };
      }
    }
    cleanups.push(() => {
      /* Free GPU objects but keep the context alive: a remount (React StrictMode, HMR)
         reuses this same canvas, and a lost context would leave the sea blank. */
      if (G) {
        gl.deleteBuffer(G.buf);
        gl.deleteProgram(G.prog);
      }
    });
  }
  const rgb = (c«: string») => hexRgb(c).map((v) => v / 255);

  /* Flat fallback when WebGL is unavailable: same coastline, painted gradients. */
  const paintFlat = () => {
    const g = seaCv.getContext("2d");
    if (!g) return;
    const p = pal();
    g.setTransform(GK, 0, 0, GK, 0, 0);
    g.fillStyle = p.sand;
    g.fillRect(0, 0, W, H);
    const sea = g.createLinearGradient(0, 0, 0, H * 0.6);
    sea.addColorStop(0, p.deep);
    sea.addColorStop(0.7, p.mid);
    sea.addColorStop(1, p.shal);
    g.fillStyle = sea;
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, shore(x));
    g.lineTo(W, 0);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 3 * U;
    g.beginPath();
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, shore(x));
    g.stroke();
  };

  const paintSea = () => {
    if (!gl || !G) return;
    const p = pal(), L = G.loc;
    gl.viewport(0, 0, seaCv.width, seaCv.height);
    gl.uniform2f(L.uRes, W, H);
    gl.uniform1f(L.uK, GK);
    gl.uniform1f(L.uT, now);
    gl.uniform1f(L.uW, o.wind);
    gl.uniform1f(L.uU, U);
    gl.uniform1f(L.uWarm, p.warm);
    const s = shoreP();
    gl.uniform4f(L.uShore, s[0], s[1], s[2], s[3]);
    ([["uDeep", p.deep], ["uMid", p.mid], ["uShal", p.shal], ["uSand", p.sand], ["uWet", p.wet], ["uGrass", p.grass]] «as [string, string][]»).forEach(([n, c]) => {
      const v = rgb(c);
      gl.uniform3f(L[n], v[0], v[1], v[2]);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /* ---------------------------------------------------------------- the lido (2D) */
  «type Folk = { pose: number; skin: string; suit: string; hair: string; top: boolean; towel: string };»
  «type Setup = { x: number; y: number; a: number; row: number; no: number; open: boolean; seats: (Folk | null)[] };»
  «type Free = { x: number; y: number; a: number; towel: string; stripe: string; folk: Folk | null; brolly: string; brollyB: string; tilt: number };»
  «type Walker = { u: number; speed: number; folk: Folk; ph: number };»
  «type Swimmer = { x: number; d: number; ph: number; folk: Folk };»
  let setups«: Setup[]» = [];
  let frees«: Free[]» = [];
  let walkers«: Walker[]» = [];
  let swimmers«: Swimmer[]» = [];
  let tower«: { x: number; y: number; a: number } | null» = null;
  let pinSpot«: Setup | null» = null;
  let builtFor = "";

  const SKINS = ["#e9c09b", "#c98f66", "#8a5636", "#f2d2b4", "#b4764f", "#6e432b"];
  const HAIRS = ["#2a1d15", "#6b4428", "#d8b27a", "#151515", "#9c4f28", "#bfb4a6"];
  const SUITS = ["#1f3047", "#c9533f", "#f1c04d", "#2f7d74", "#e48aa0", "#f4efe4", "#5a3d7a", "#0f6e8c"];
  const TOWELS = ["#f4efe4", "#2e5f8a", "#f2c14e", "#e7a1a0", "#6aa58f", "#c9533f", "#86b7d6"];

  const rect = (g«: CanvasRenderingContext2D», x«: number», y«: number», w«: number», hh«: number», r«: number», fill«: string») => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, hh, r);
    g.fill();
  };
  const ell = (g«: CanvasRenderingContext2D», x«: number», y«: number», rx«: number», ry«: number», rot«: number», fill«: string») => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
    g.fill();
  };
  const capsule = (g«: CanvasRenderingContext2D», x0«: number», y0«: number», x1«: number», y1«: number», w«: number», stroke«: string») => {
    g.strokeStyle = stroke;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  };

  const folkFrom = (r«: () => number»)«: Folk» => ({
    pose: Math.floor(r() * 3),
    skin: SKINS[Math.floor(r() * SKINS.length)],
    suit: SUITS[Math.floor(r() * SUITS.length)],
    hair: HAIRS[Math.floor(r() * HAIRS.length)],
    top: r() < 0.5,
    towel: TOWELS[Math.floor(r() * TOWELS.length)],
  });

  /* Areas the type and controls sit on: nothing is placed under them. */
  let blocks«: number[][]» = [];
  const measure = () => {
    const rb = root.getBoundingClientRect();
    const sc = rb.width / W || 1;
    blocks = [".nav", "h1", ".sub", ".ctas"].map((s) => {
      const b = $(s).getBoundingClientRect();
      return [(b.left - rb.left) / sc - 26 * U, (b.top - rb.top) / sc - 22 * U, (b.right - rb.left) / sc + 30 * U, (b.bottom - rb.top) / sc + 22 * U];
    });
  };
  const blocked = (x«: number», y«: number», pad«: number») => blocks.some((b) => x > b[0] - pad && x < b[2] + pad && y > b[1] - pad && y < b[3] + pad);

  const build = () => {
    const r = rng(4417);
    measure();
    const n = Math.round(o.density);
    const occ = clamp((n - 2) / 13, 0.08, 0.95);
    setups = [];
    const narrow = W < 760;
    const colGap = 72 * U;
    const x0 = narrow ? 30 * U : Math.max(W * 0.47, blocks[1][2] + 20 * U);
    let no = 1;
    for (let row = 0; row < 4; row++) {
      for (let x = x0; x < W - 14 * U; x += colGap) {
        const y = shore(x) + (78 + row * 88) * U;
        if (y > H - 26 * U || blocked(x, y, 22 * U)) continue;
        if (y < shore(x) + 60 * U) continue;
        const seats«: (Folk | null)[]» = [null, null];
        const open = r() < 0.35 + occ * 0.7 || (row === 0 && r() < 0.4);
        if (open) for (let k = 0; k < 2; k++) seats[k] = r() < 0.15 + occ * 0.75 ? folkFrom(r) : null;
        setups.push({ x, y, a: shoreA(x), row, no: 0, open, seats });
      }
    }
    setups.filter((s) => s.row === 0).forEach((s) => (s.no = no++));
    /* keep one front-row parasol closed and empty: the free spot the pin points at */
    const front = setups.filter((s) => s.row === 0);
    pinSpot = front.length ? front[Math.min(front.length - 1, Math.max(0, Math.round(front.length * 0.45)))] : null;
    if (pinSpot) {
      pinSpot.open = false;
      pinSpot.seats = [null, null];
    }
    tower = null;
    const tx = x0 - 48 * U, ty = shore(tx) + 70 * U;
    if (!narrow && !blocked(tx, ty, 30 * U)) tower = { x: tx, y: ty, a: shoreA(tx) };

    /* free beach on the left, between the waterline and the copy */
    frees = [];
    const nf = Math.round(2 + n * 0.45);
    let tries = 0;
    while (frees.length < nf && tries < 400) {
      tries++;
      const x = W * (0.03 + r() * (narrow ? 0.94 : 0.5));
      const y = shore(x) + (66 + r() * 120) * U;
      if (y > H - 20 * U || blocked(x, y, 24 * U)) continue;
      if (setups.some((s) => Math.hypot(s.x - x, s.y - y) < 54 * U) || frees.some((f) => Math.hypot(f.x - x, f.y - y) < 58 * U)) continue;
      if (tower && Math.hypot(tower.x - x, tower.y - y) < 50 * U) continue;
      frees.push({
        x, y, a: shoreA(x) + (r() - 0.5) * 0.9,
        towel: TOWELS[Math.floor(r() * TOWELS.length)], stripe: TOWELS[Math.floor(r() * TOWELS.length)],
        folk: r() < 0.85 ? folkFrom(r) : null,
        brolly: frees.length < 2 || r() < 0.35 ? ["#f2c14e", "#2e6d9a", "#3f8f7a"][Math.floor(r() * 3)] : "", brollyB: "#f6f0e4", tilt: r() * 6.28,
      });
    }
    walkers = [];
    const nw = narrow ? 1 : 2 + (n > 9 ? 1 : 0);
    for (let i = 0; i < nw; i++) walkers.push({ u: r(), speed: (0.006 + r() * 0.006) * (r() < 0.5 ? 1 : -1), folk: folkFrom(r), ph: r() * 6 });
    swimmers = [];
    const ns = 2 + Math.round(n / 3);
    for (let i = 0; i < ns; i++) {
      const x = W * (0.05 + r() * 0.9);
      swimmers.push({ x, d: (26 + r() * 110) * U, ph: r() * 6, folk: folkFrom(r) });
    }
    swimmers = swimmers.filter((s) => !blocked(s.x, shore(s.x) - s.d, 10 * U));
    builtFor = key();
    paintStatic();
    placePin();
  };
  const key = () => [W, H, o.palette, o.accent, Math.round(o.density)].join(":");

  const placePin = () => {
    if (!pinSpot) {
      pin.classList.remove("on");
      return;
    }
    pin.style.left = pinSpot.x + "px";
    pin.style.top = pinSpot.y - 8 * U + "px";
    (pin.querySelector("span") «as HTMLElement»).textContent = "Front row, no. " + pinSpot.no + " is free";
    pin.classList.add("on");
  };

  /* A person lying down, seen from straight above. q scales a 26-unit body. */
  const lying = (g«: CanvasRenderingContext2D», x«: number», y«: number», a«: number», L«: number», f«: Folk») => {
    const q = L / 26;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const line = "rgba(70,40,25,0.28)";
    if (f.pose === 2) {
      /* sitting up, knees raised: a short, foreshortened body */
      capsule(g, -2.2 * q, 0, -2.6 * q, 8 * q, 3.4 * q, f.skin);
      capsule(g, 2.2 * q, 0, 2.6 * q, 8 * q, 3.4 * q, f.skin);
      ell(g, 0, -2 * q, 4.6 * q, 3.6 * q, 0, f.skin);
      rect(g, -4.2 * q, -2.4 * q, 8.4 * q, 3.2 * q, 1.4 * q, f.suit);
      ell(g, 0, -4.6 * q, 2.9 * q, 2.8 * q, 0, f.hair);
      g.restore();
      return;
    }
    capsule(g, -1.9 * q, 3 * q, -2.3 * q, 14 * q, 3.3 * q, f.skin);
    capsule(g, 1.9 * q, 3 * q, f.pose === 1 ? 3.1 * q : 2.5 * q, 14 * q, 3.3 * q, f.skin);
    if (f.pose === 1) {
      capsule(g, -4 * q, -6.5 * q, -3.4 * q, -14 * q, 2.1 * q, f.skin);
      capsule(g, 4 * q, -6.5 * q, 3.4 * q, -14 * q, 2.1 * q, f.skin);
      rect(g, -3.6 * q, -18.5 * q, 7.2 * q, 4.6 * q, 0.4 * q, "#fbf7ee");
      g.fillStyle = "rgba(40,40,40,0.25)";
      g.fillRect(-0.15 * q, -18.5 * q, 0.3 * q, 4.6 * q);
    } else {
      capsule(g, -4.3 * q, -6 * q, -5.4 * q, 2 * q, 2.1 * q, f.skin);
      capsule(g, 4.3 * q, -6 * q, 6.4 * q, -12 * q, 2.1 * q, f.skin);
    }
    g.beginPath();
    g.roundRect(-4.3 * q, -8 * q, 8.6 * q, 12.5 * q, 3.6 * q);
    g.fillStyle = f.skin;
    g.fill();
    g.strokeStyle = line;
    g.lineWidth = 0.6 * q;
    g.stroke();
    rect(g, -4.1 * q, 0.6 * q, 8.2 * q, 3.8 * q, 1.8 * q, f.suit);
    if (f.top) rect(g, -4 * q, -6 * q, 8 * q, 2.6 * q, 1.2 * q, f.suit);
    ell(g, 0, -10.6 * q, 2.8 * q, 3 * q, 0, f.skin);
    ell(g, 0, f.pose === 1 ? -10.9 * q : -11.8 * q, 2.85 * q, f.pose === 1 ? 2.9 * q : 2.1 * q, 0, f.hair);
    /* soft body shading: the side turned away from the sun */
    const p = pal();
    g.globalAlpha = 0.16;
    ell(g, -1.4 * q * Math.sign(p.sun[0] || 1) * -1, 0, 3.2 * q, 9 * q, 0, "#3b2418");
    g.globalAlpha = 1;
    g.restore();
  };

  const towelAt = (g«: CanvasRenderingContext2D», x«: number», y«: number», a«: number», w«: number», hh«: number», base«: string», stripe«: string») => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    rect(g, -w / 2, -hh / 2, w, hh, 1.2 * U, base);
    g.fillStyle = stripe === base ? "rgba(0,0,0,0.1)" : stripe;
    for (let i = 0; i < 4; i++) g.fillRect(-w / 2, -hh / 2 + hh * (0.12 + i * 0.07), w, hh * 0.035);
    g.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 9; i++) {
      g.fillRect(-w / 2 + (i + 0.5) * (w / 9), -hh / 2 - 1.6 * U, 0.7 * U, 1.6 * U);
      g.fillRect(-w / 2 + (i + 0.5) * (w / 9), hh / 2, 0.7 * U, 1.6 * U);
    }
    g.restore();
  };

  const lounger = (g«: CanvasRenderingContext2D», p«: Pal», f«: Folk | null») => {
    const w = 11 * U, l = 30 * U;
    rect(g, -w / 2, 0, w, l, 1.6 * U, p.frame);
    g.fillStyle = "rgba(60,40,20,0.08)";
    for (let i = 1; i < 9; i++) g.fillRect(-w / 2 + 0.8 * U, i * (l / 9), w - 1.6 * U, 0.45 * U);
    rect(g, -w / 2 + 1 * U, 1 * U, w - 2 * U, 9.5 * U, 1.2 * U, mix(p.cushion, "#ffffff", 0.35));
    g.fillStyle = "rgba(60,40,20,0.18)";
    g.fillRect(-w / 2, 10.6 * U, w, 0.6 * U);
    if (f) {
      rect(g, -w / 2 + 0.6 * U, 2 * U, w - 1.2 * U, l - 3 * U, 1 * U, f.towel);
      g.fillStyle = "rgba(255,255,255,0.28)";
      g.fillRect(-w / 2 + 0.6 * U, 6 * U, w - 1.2 * U, 1 * U);
      lying(g, 0, l * 0.56, 0, 25 * U, f);
    }
  };

  /* Open parasol from above: eight gores, each folded along its middle, lit by the one sun. */
  const canopy = (g«: CanvasRenderingContext2D», x«: number», y«: number», rad«: number», a«: number», colA«: string», colB«: string», stripes«: boolean») => {
    const p = pal();
    const toSun = Math.atan2(-p.sun[1], -p.sun[0]);
    g.save();
    g.translate(x, y);
    const N = 8;
    for (let i = 0; i < N; i++) {
      const a0 = a + (i / N) * Math.PI * 2, a1 = a + ((i + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
      const base = stripes && i % 2 ? colB : colA;
      for (let half = 0; half < 2; half++) {
        const s0 = half ? am : a0, s1 = half ? a1 : am;
        const face = (s0 + s1) / 2 + (half ? 0.5 : -0.5);
        const lit = 0.5 + 0.5 * Math.cos(face - toSun);
        g.fillStyle = mix(mix(base, "#2a0c0c", 0.34), mix(base, "#fff4e4", 0.24), lit);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(s0) * rad, Math.sin(s0) * rad);
        const bulge = half ? 1.0 : 1.0;
        g.lineTo(Math.cos(s1) * rad * bulge, Math.sin(s1) * rad * bulge);
        g.closePath();
        g.fill();
      }
      /* scalloped valance between ribs */
      g.fillStyle = mix(stripes ? (i % 2 ? colA : colB) : colA, "#2a0c0c", 0.2);
      g.beginPath();
      g.moveTo(Math.cos(a0) * rad, Math.sin(a0) * rad);
      g.quadraticCurveTo(Math.cos(am) * rad * 1.1, Math.sin(am) * rad * 1.1, Math.cos(a1) * rad, Math.sin(a1) * rad);
      g.quadraticCurveTo(Math.cos(am) * rad * 1.02, Math.sin(am) * rad * 1.02, Math.cos(a0) * rad, Math.sin(a0) * rad);
      g.fill();
      g.strokeStyle = "rgba(40,20,20,0.22)";
      g.lineWidth = 0.6 * U;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a0) * rad, Math.sin(a0) * rad);
      g.stroke();
    }
    const hl = g.createRadialGradient(Math.cos(toSun) * rad * 0.35, Math.sin(toSun) * rad * 0.35, 0, 0, 0, rad * 1.05);
    hl.addColorStop(0, "rgba(255,250,235,0.22)");
    hl.addColorStop(1, "rgba(255,250,235,0)");
    g.fillStyle = hl;
    g.beginPath();
    g.arc(0, 0, rad * 1.05, 0, Math.PI * 2);
    g.fill();
    ell(g, 0, 0, 2.6 * U, 2.6 * U, 0, "#efe6d6");
    ell(g, Math.cos(toSun) * 0.7 * U, Math.sin(toSun) * 0.7 * U, 1.1 * U, 1.1 * U, 0, "#ffffff");
    g.restore();
  };

  const RAD = 25;
  /* A furled parasol from above: the gathered cloth makes a small, lobed rosette round the finial. */
  const furled = (g«: CanvasRenderingContext2D», x«: number», y«: number», a«: number») => {
    const p = pal();
    const toSun = Math.atan2(-p.sun[1], -p.sun[0]);
    for (let i = 0; i < 8; i++) {
      const an = a + (i / 8) * Math.PI * 2;
      const lit = 0.5 + 0.5 * Math.cos(an - toSun);
      ell(g, x + Math.cos(an) * 2.6 * U, y + Math.sin(an) * 2.6 * U, 2.7 * U, 1.7 * U, an, mix(mix(o.accent, "#2a0c0c", 0.35), mix(o.accent, "#fff4e4", 0.2), lit));
    }
    ell(g, x, y, 2.4 * U, 2.4 * U, 0, mix(o.accent, "#2a0c0c", 0.1));
    ell(g, x, y, 1 * U, 1 * U, 0, "#efe6d6");
  };
  const drawShadows = (p«: Pal», high«: boolean») => {
    const sxv = p.sun[0] * p.len, syv = p.sun[1] * p.len;
    sh.setTransform(1, 0, 0, 1, 0, 0);
    sh.clearRect(0, 0, shCv.width, shCv.height);
    sh.setTransform(K, 0, 0, K, 0, 0);
    const blk = "#000";
    for (const s of setups) {
      const hgt = 36 * U;
      if (!high) {
        sh.save();
        sh.translate(s.x + sxv * 4 * U, s.y + syv * 4 * U);
        sh.rotate(s.a);
        for (let k = 0; k < 2; k++) rect(sh, (k ? 3 : -14) * U, 5 * U, 11 * U, 30 * U, 1.6 * U, blk);
        sh.restore();
        continue;
      }
      if (s.open) {
        ell(sh, s.x + sxv * hgt, s.y + syv * hgt, RAD * U * (1 + p.len * 0.12), RAD * U * 0.92, Math.atan2(syv, sxv), blk);
        capsule(sh, s.x, s.y, s.x + sxv * hgt, s.y + syv * hgt, 1.4 * U, blk);
      } else {
        capsule(sh, s.x, s.y, s.x + sxv * hgt, s.y + syv * hgt, 1.4 * U, blk);
        capsule(sh, s.x + sxv * hgt * 0.45, s.y + syv * hgt * 0.45, s.x + sxv * hgt, s.y + syv * hgt, 6 * U, blk);
      }
    }
    for (const f of frees) {
      if (f.brolly && high) {
        const hgt = 30 * U;
        ell(sh, f.x + sxv * hgt - 10 * U, f.y + syv * hgt - 6 * U, 17 * U, 15 * U, 0, blk);
        capsule(sh, f.x - 10 * U, f.y - 6 * U, f.x + sxv * hgt - 10 * U, f.y + syv * hgt - 6 * U, 1.2 * U, blk);
      }
      if (!high) {
        sh.save();
        sh.translate(f.x + sxv * 2 * U, f.y + syv * 2 * U);
        sh.rotate(f.a);
        rect(sh, -7.5 * U, -16 * U, 15 * U, 32 * U, 1.2 * U, blk);
        sh.restore();
      }
      if (f.folk && !high) ell(sh, f.x + sxv * 4 * U, f.y + syv * 4 * U, 4.5 * U, 11 * U, f.a, blk);
    }
    if (tower && high) {
      const hgt = 58 * U;
      sh.save();
      sh.translate(tower.x, tower.y);
      const L = Math.hypot(sxv, syv) * hgt;
      sh.rotate(Math.atan2(syv, sxv));
      rect(sh, 0, -7 * U, L, 14 * U, 2 * U, blk);
      sh.restore();
    }
    sh.setTransform(1, 0, 0, 1, 0, 0);
    sh.globalCompositeOperation = "source-in";
    sh.fillStyle = p.shade;
    sh.fillRect(0, 0, shCv.width, shCv.height);
    sh.globalCompositeOperation = "source-over";
  };

  const castShadows = (p«: Pal», high«: boolean») => {
    drawShadows(p, high);
    st.save();
    st.setTransform(1, 0, 0, 1, 0, 0);
    st.globalAlpha = (p.warm ? 0.5 : 0.46) * (high ? 1 : 0.8);
    st.globalCompositeOperation = "multiply";
    st.filter = "blur(" + ((high ? 1.2 : 0.7) * K).toFixed(2) + "px)";
    st.drawImage(shCv, 0, 0);
    st.restore();
    st.setTransform(K, 0, 0, K, 0, 0);
  };
  const paintStatic = () => {
    const p = pal();
    st.setTransform(1, 0, 0, 1, 0, 0);
    st.clearRect(0, 0, stCv.width, stCv.height);
    st.setTransform(K, 0, 0, K, 0, 0);
    castShadows(p, false);
    st.setTransform(K, 0, 0, K, 0, 0);
    const r = rng(91);
    /* footpaths of trodden sand from the lido down to the water */
    st.fillStyle = rgba(p.wet, 0.22);
    for (const s of setups) {
      if (s.row !== 0 || r() < 0.4) continue;
      for (let k = 0; k < 14; k++) {
        const u = k / 14;
        const x = s.x + 26 * U + Math.sin(u * 3 + s.x) * 6 * U + (k % 2 ? 2 : -2) * U;
        const y = lerp(s.y - 6 * U, shore(s.x) + 22 * U, u);
        st.beginPath();
        st.ellipse(x, y, 1.6 * U, 2.4 * U, 0, 0, Math.PI * 2);
        st.fill();
      }
    }
    for (const f of frees) {
      towelAt(st, f.x, f.y, f.a, 15 * U, 32 * U, f.towel, f.stripe);
      if (f.folk) lying(st, f.x, f.y + 2 * U, f.a, 24 * U, f.folk);
      if (r() < 0.5) rect(st, f.x + 12 * U, f.y - 12 * U, 7 * U, 5 * U, 1.5 * U, r() < 0.5 ? "#e9dfc8" : "#355a74");
    }
    for (const s of setups) {
      st.save();
      st.translate(s.x, s.y);
      st.rotate(s.a);
      for (let k = 0; k < 2; k++) {
        st.save();
        st.translate((k ? 8.5 : -8.5) * U, 5 * U);
        lounger(st, p, s.seats[k]);
        st.restore();
      }
      st.restore();
    }
    if (tower) {
      st.save();
      st.translate(tower.x, tower.y);
      st.rotate(tower.a);
      rect(st, -10 * U, -9 * U, 20 * U, 18 * U, 2 * U, "#f4f0e8");
      rect(st, -10 * U, -9 * U, 20 * U, 5 * U, 2 * U, "#cf3b2a");
      st.fillStyle = "rgba(60,40,20,0.16)";
      for (let i = 0; i < 4; i++) st.fillRect(-8 * U, (-1 + i * 2.4) * U, 16 * U, 0.6 * U);
      rect(st, -3 * U, 9 * U, 6 * U, 9 * U, 1 * U, "#e7dfd0");
      st.fillStyle = "rgba(60,40,20,0.25)";
      for (let i = 0; i < 3; i++) st.fillRect(-3 * U, (11 + i * 2.6) * U, 6 * U, 0.6 * U);
      st.restore();
    }
    castShadows(p, true);
    for (const s of setups) {
      if (s.open) canopy(st, s.x, s.y, RAD * U, s.a + 0.2, o.accent, "#f6efe2", false);
      else {
        furled(st, s.x, s.y, s.a);
      }
    }
    for (const f of frees) if (f.brolly) canopy(st, f.x - 10 * U, f.y - 6 * U, 16 * U, f.tilt, f.brolly, f.brollyB, true);
  };

  /* ---------------------------------------------------------------- moving things */
  const standing = (x«: number», y«: number», dir«: number», f«: Folk», step«: number», p«: Pal») => {
    const sxv = p.sun[0] * p.len, syv = p.sun[1] * p.len, hgt = 28 * U;
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.38;
    capsule(ctx, x, y, x + sxv * hgt * 0.86, y + syv * hgt * 0.86, 4.4 * U, p.shade);
    ell(ctx, x + sxv * hgt, y + syv * hgt, 2.6 * U, 2.6 * U, 0, p.shade);
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(dir);
    const sw = Math.sin(step) * 2.4 * U;
    capsule(ctx, sw, -4 * U, sw * 0.6, -6.5 * U, 1.8 * U, f.skin);
    capsule(ctx, -sw, 4 * U, -sw * 0.6, 6.5 * U, 1.8 * U, f.skin);
    ell(ctx, 0, 0, 2.6 * U, 4.6 * U, 0, f.skin);
    rect(ctx, -2.4 * U, -3.6 * U, 4.8 * U, 7.2 * U, 2 * U, f.top ? f.suit : f.skin);
    ell(ctx, 0.4 * U, 0, 2.3 * U, 2.3 * U, 0, f.hair);
    ctx.restore();
  };

  const drawSwimmers = (p«: Pal», t«: number») => {
    for (const s of swimmers) {
      const y = shore(s.x) - s.d;
      const bob = reduce ? 0 : Math.sin(t * 1.7 + s.ph) * 0.8 * U;
      const cyc = reduce ? 0.6 : ((t * 0.45 + s.ph) % 2.2) / 2.2;
      for (let k = 0; k < 2; k++) {
        const c = (cyc + k * 0.5) % 1;
        ctx.strokeStyle = "rgba(255,255,255," + (0.55 * (1 - c)).toFixed(3) + ")";
        ctx.lineWidth = 1.1 * U;
        ctx.beginPath();
        ctx.ellipse(s.x, y + bob, (5 + c * 18) * U, (4 + c * 13) * U, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ell(ctx, s.x + p.sun[0] * 6 * U, y + p.sun[1] * 6 * U + bob, 6 * U, 4.5 * U, 0, "rgba(8,40,55,0.18)");
      ctx.globalAlpha = 0.45;
      ell(ctx, s.x, y + 3 * U + bob, 5 * U, 3.4 * U, 0, mix(s.folk.skin, p.shal, 0.5));
      ctx.globalAlpha = 1;
      ell(ctx, s.x, y + bob, 2.9 * U, 3.1 * U, 0, s.folk.skin);
      ell(ctx, s.x, y - 0.7 * U + bob, 2.9 * U, 2.3 * U, 0, s.folk.hair);
    }
  };

  const drawBoard = (p«: Pal», t«: number») => {
    const span = W + 200 * U;
    const x = ((reduce ? 0.62 : (0.62 + t * 0.006 * (0.6 + o.wind * 0.3)) % 1) * span) - 100 * U;
    const d = (W < 760 ? 120 : 170) * U;
    const y = shore(clamp(x, 0, W)) - d;
    if (blocked(x, y, 20 * U)) return;
    const a = shoreA(clamp(x, 0, W));
    /* shadow on the sea floor, softened by depth */
    ctx.save();
    ctx.filter = "blur(" + (3 * K).toFixed(1) + "px)";
    ctx.translate(x + p.sun[0] * 26 * U, y + p.sun[1] * 26 * U);
    ctx.rotate(a);
    rect(ctx, -22 * U, -5 * U, 44 * U, 10 * U, 5 * U, "rgba(8,40,55,0.2)");
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    rect(ctx, -22 * U, -5 * U, 44 * U, 10 * U, 5 * U, "#f7f4ee");
    rect(ctx, -22 * U, -1 * U, 44 * U, 2 * U, 1 * U, o.accent);
    rect(ctx, -6 * U, -3.6 * U, 12 * U, 7.2 * U, 2 * U, "rgba(30,40,45,0.16)");
    ctx.restore();
    const f = swimmers.length ? swimmers[0].folk : walkers[0] ? walkers[0].folk : null;
    if (f) standing(x, y, a + Math.PI / 2, f, 0, p);
    capsule(ctx, x - 3 * U, y - 9 * U, x + 4 * U, y + 8 * U, 0.8 * U, "rgba(30,30,30,0.8)");
  };

  const drawBoat = (p«: Pal», t«: number») => {
    const bx = W * (W < 760 ? 0.74 : 0.8);
    const by = shore(bx) - (W < 760 ? 170 : 215) * U;
    if (by < (blocks[0] ? blocks[0][3] : 100) + 12 * U) return;
    const sway = reduce ? 0 : Math.sin(t * 0.35) * 0.05 * (0.4 + o.wind);
    const a = -0.5 + sway;
    for (let k = 0; k < 3; k++) {
      const c = reduce ? 0.3 + k * 0.25 : ((t * 0.18 + k / 3) % 1);
      ctx.strokeStyle = "rgba(255,255,255," + (0.22 * (1 - c)).toFixed(3) + ")";
      ctx.lineWidth = 1 * U;
      ctx.beginPath();
      ctx.ellipse(bx, by, (36 + c * 30) * U, (14 + c * 16) * U, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    const hull = (g«: CanvasRenderingContext2D», s«: number») => {
      g.beginPath();
      g.moveTo(-34 * U * s, -10 * U * s);
      g.lineTo(16 * U * s, -10 * U * s);
      g.quadraticCurveTo(36 * U * s, -6 * U * s, 40 * U * s, 0);
      g.quadraticCurveTo(36 * U * s, 6 * U * s, 16 * U * s, 10 * U * s);
      g.lineTo(-34 * U * s, 10 * U * s);
      g.quadraticCurveTo(-37 * U * s, 0, -34 * U * s, -10 * U * s);
      g.closePath();
    };
    ctx.save();
    ctx.translate(bx + p.sun[0] * 10 * U, by + p.sun[1] * 10 * U);
    ctx.rotate(a);
    ctx.filter = "blur(" + (2.4 * K).toFixed(1) + "px)";
    hull(ctx, 1);
    ctx.fillStyle = "rgba(5,25,40,0.4)";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(a);
    hull(ctx, 1);
    const hg = ctx.createLinearGradient(0, -10 * U, 0, 10 * U);
    hg.addColorStop(0, "#ffffff");
    hg.addColorStop(1, "#d9dde0");
    ctx.fillStyle = hg;
    ctx.fill();
    hull(ctx, 0.82);
    ctx.fillStyle = "#c8a77c";
    ctx.fill();
    ctx.fillStyle = "rgba(90,60,30,0.25)";
    for (let i = -8; i <= 8; i += 2) ctx.fillRect(-28 * U, i * U * 0.9, 50 * U, 0.4 * U);
    rect(ctx, -6 * U, -7 * U, 18 * U, 14 * U, 3 * U, "#f4f2ee");
    rect(ctx, 8 * U, -6 * U, 3 * U, 12 * U, 1.5 * U, "#263844");
    rect(ctx, -26 * U, -6.5 * U, 14 * U, 13 * U, 2 * U, mix(o.accent, "#ffffff", 0.75));
    ctx.restore();
  };

  const drawFlag = (p«: Pal», t«: number») => {
    if (!tower) return;
    const px = tower.x + 6 * U, py = tower.y - 6 * U;
    const sxv = p.sun[0] * p.len, syv = p.sun[1] * p.len, hgt = 60 * U;
    const wind = Math.max(0.15, o.wind);
    const seg = 8, len = 16 * U, wid = 9 * U;
    const wave = (i«: number», side«: number») => {
      const u = i / seg;
      const flap = reduce ? Math.sin(u * 5) * 1.2 * U : Math.sin(u * 6 - t * (5 + wind * 5)) * (0.6 + wind * 1.4) * U * u;
      return [px + u * len * (0.55 + 0.45 * Math.min(1, wind)), py + side * wid * (1 - u * 0.08) + flap];
    };
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.3;
    ctx.translate(sxv * hgt, syv * hgt);
    ctx.fillStyle = p.shade;
    ctx.beginPath();
    for (let i = 0; i <= seg; i++) { const q = wave(i, 0); ctx.lineTo(q[0], q[1]); }
    for (let i = seg; i >= 0; i--) { const q = wave(i, 1); ctx.lineTo(q[0], q[1]); }
    ctx.fill();
    ctx.restore();
    capsule(ctx, px, py, px + sxv * hgt, py + syv * hgt, 0.9 * U, rgba(p.shade, 0.35));
    for (let band = 0; band < 2; band++) {
      ctx.fillStyle = band ? "#f2c230" : "#d63a2a";
      ctx.beginPath();
      for (let i = 0; i <= seg; i++) { const q = wave(i, band * 0.5); ctx.lineTo(q[0], q[1]); }
      for (let i = seg; i >= 0; i--) { const q = wave(i, band * 0.5 + 0.5); ctx.lineTo(q[0], q[1]); }
      ctx.fill();
    }
    ell(ctx, px, py, 1.3 * U, 1.3 * U, 0, "#ffffff");
  };

  const frame = (t«: number») => {
    if (builtFor !== key()) build();
    const p = pal();
    if (G) paintSea();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(stCv, 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    drawSwimmers(p, t);
    drawBoard(p, t);
    drawBoat(p, t);
    for (const w of walkers) {
      const u = reduce ? w.u : ((w.u + t * w.speed) % 1 + 1) % 1;
      const x = 20 * U + u * (W - 40 * U);
      const y = shore(x) + 9 * U;
      if (blocked(x, y, 8 * U)) continue;
      const dir = shoreA(x) + (w.speed > 0 ? 0 : Math.PI);
      standing(x, y, dir, w.folk, reduce ? 0.5 : t * 4 + w.ph, p);
    }
    drawFlag(p, t);
  };

  on($("form"), "submit", (e«: Event») => {
    e.preventDefault();
    if (!pinSpot) return;
    const q = ($("input") «as HTMLInputElement»).value.trim();
    (pin.querySelector("span") «as HTMLElement»).textContent = q ? "Sample: no. " + pinSpot.no + " is free near " + q.slice(0, 24) : "Front row, no. " + pinSpot.no + " is free";
    pin.classList.remove("pop");
    void pin.offsetWidth;
    pin.classList.add("pop");
  });

  const T0 = 3.1;
  const resize = () => {
    U = Math.max(0.62, Math.min(1.2, W / 1280));
    GK = Math.min(K, o.demo ? 1 : 1.5);
    seaCv.width = Math.round(W * GK);
    seaCv.height = Math.round(H * GK);
    stCv.width = shCv.width = cv.width;
    stCv.height = shCv.height = cv.height;
    if (!G) paintFlat();
    build();
    frame(reduce ? T0 : now);
  };
  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    resize();
  });
  /* web fonts can reflow the copy after the first layout: re-measure the clear areas once they land */
  let alive = true;
  cleanups.push(() => (alive = false));
  if (document.fonts) document.fonts.ready.then(() => {
    if (!alive) return;
    build();
    frame(reduce ? T0 : now);
  });
  if (!reduce) {
    loop((t) => {
      now = T0 + t;
      frame(now);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Aerial beach hero",
  group: "hero",
  summary: "A drone's-eye view of a Riviera lido: clear water over sand, waves that break, run up the beach and drain back, and rows of parasols under one sun.",
  description:
    "Aerial beach hero is a landing section for a beach-club booking brand, shot as if from a drone hovering over the coast. The sea is a live WebGL surface: deep blue water shelves up to turquoise over a sandy floor with dark seagrass beds, light caustics ripple across the shallows and the wind-roughened chop catches a soft sun sheen.\n\nThe signature is the surf. Each swell line rolls in, breaks into whitewater a few metres out, runs up the sand as a lace of foam and drains back, leaving a glossy band of wet sand that darkens and dries. Crests and swash are driven by the same clock, so the waves and the waterline always agree.\n\nOn the beach a lido sits in neat rows: parasols with folded, sun-lit gores, loungers with towels and sunbathers, closed parasols on the empty spots, a lifeguard tower whose flag streams in the wind. Every object casts its shadow from the same sun, short at noon and long on the late-swim palette. Swimmers bob inside spreading rings, a paddleboarder drifts past with a shadow on the sea floor, and a day boat swings at anchor.\n\nA pin marks a free front-row parasol, and the nav carries a working search field. Choose the coast (Riviera noon, a cooler northern shore or a late swim), the parasol colour, how busy the beach is, the wind, and your own brand and headline. The copy sits on clear dry sand, so it stays readable without a scrim.",
  controls,
  accessibility:
    "Both canvases are decorative (aria-hidden). The search is a labelled form with role search, the links are real anchors and the headline is an h1. Dark ink sits on pale sand at over 9:1, and the nav's white text sits on deep water darkened towards the top edge. The free-spot pin is a polite live region, so its update after a search is announced. With reduced motion the coast is painted as one still frame, mid-wave, with no loop running.",
  tags: ["hero", "illustration", "beach", "aerial", "drone", "summer", "webgl", "canvas", "search"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "light",
});
