import type { ControlDef } from "@/types/catalog";
import { bool, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../../heroes-sections/_kit";

const controls: ControlDef[] = [
  {
    name: "palette",
    label: "Hills",
    type: "select",
    options: [
      { value: "apricot", label: "Apricot to rust" },
      { value: "sage", label: "Mint to forest" },
      { value: "tide", label: "Powder to deep tide" },
    ],
    default: "apricot",
  },
  { name: "brand", label: "Brand name", type: "text", default: "Hollowfield", maxLength: 20 },
  { name: "tagline", label: "Tagline", type: "text", default: "Slow software for people who plant things.", maxLength: 60 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 0.3, step: 0.02, default: 0.14 },
  { name: "motion", label: "Undulation", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
  { name: "dither", label: "Ordered dither", type: "toggle", default: true },
];

const PALETTES: Record<string, string[]> = {
  apricot: ["#fbeedd", "#f8d3b0", "#f2a477", "#dd6f46", "#a8432c", "#5e2418"],
  sage: ["#eef4e6", "#cfe3c4", "#9cc79a", "#5f9e6e", "#336b4b", "#16352a"],
  tide: ["#eef3f6", "#c8dfe8", "#8fc0cf", "#4b93a8", "#22627a", "#0f3346"],
};

const R = ".dl-hills";

const css = `
${R} {
  --ink: #2a1a14;
  --muted: rgba(42, 26, 20, .74);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, auto);
  display: flex;
  flex-direction: column;
  color: var(--ink);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .fallback { position: absolute; inset: 0; z-index: -2; }
${R} .gl { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
${R} .gl canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
${R} .top { display: grid; grid-template-columns: minmax(0, 1.4fr) repeat(4, minmax(0, 1fr)); gap: clamp(20px, 3cqi, 48px); padding: clamp(40px, 5.5cqi, 80px) clamp(18px, 4.4cqi, 64px) 0; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 650 22px/1 ${FONT.display}; letter-spacing: -.03em; }
${R} .brand svg { width: 30px; height: 30px; }
${R} .tag { margin: 14px 0 0; max-width: 28ch; font-size: 15px; line-height: 1.55; color: var(--muted); }
${R} .col h3 { margin: 6px 0 14px; font: 600 13.5px/1.2 ${FONT.sans}; }
${R} .col ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
${R} .col a { color: var(--muted); text-decoration: none; font-size: 14.5px; transition: color .2s; }
${R} .col a:hover, ${R} .col a:focus-visible { color: var(--ink); }
${R} .word { margin: auto 0 0; padding: clamp(120px, 16cqi, 240px) clamp(18px, 4.4cqi, 64px) 0; font: 700 clamp(64px, 15cqi, 230px)/.8 ${FONT.display}; letter-spacing: -.06em; color: rgba(255, 248, 238, .2); mix-blend-mode: soft-light; white-space: nowrap; user-select: none; }
${R} .legal { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 26px; padding: 18px clamp(18px, 4.4cqi, 64px) 22px; color: #fff6ec; font-size: 13.5px; }
${R} .legal p { margin: 0 auto 0 0; }
${R} .legal a { color: #fff6ec; text-decoration: none; opacity: .92; }
${R} .legal a:hover { opacity: 1; text-decoration: underline; text-underline-offset: 4px; }
${R} :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 6px; }
@container (max-width: 900px) {
  ${R} .top { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${R} .about { grid-column: 1 / -1; }
  ${R} .legal p { flex-basis: 100%; }
}
`;

const mark = h(
  "svg",
  { viewBox: "0 0 30 30", "aria-hidden": "true" },
  h("path", { d: "M3 22c4-6 7-6 11-2s7 4 13-4", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round" }),
  h("path", { d: "M3 27c5-4 8-4 12-1s7 2 12-2", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", opacity: 0.55 }),
  h("circle", { cx: 21, cy: 8, r: 3.5, fill: "currentColor" }),
);

const COLS: [string, string[]][] = [
  ["Product", ["Planner", "Seed library", "Weather sync", "Pricing"]],
  ["Company", ["About", "Field notes", "Careers", "Press kit"]],
  ["Support", ["Help centre", "Guides", "Status", "Contact"]],
  ["Elsewhere", ["Newsletter", "Community", "Instagram", "RSS"]],
];

const pal = (v: Record<string, string | number | boolean>) => PALETTES[str(v, "palette", "apricot")] ?? PALETTES.apricot;

export const piece: Piece = {
  key: "grain-hills-footer",
  component: "GrainHillsFooter",
  root: "dl-hills",
  tag: "footer",
  css,
  vars: () => ({}),
  markup: (v) => {
    const p = pal(v);
    const brand = str(v, "brand", "Hollowfield");
    return [
      h("div", { class: "fallback", "aria-hidden": "true", style: `background: linear-gradient(180deg, ${p[0]} 0%, ${p[1]} 38%, ${p[2]} 55%, ${p[3]} 70%, ${p[4]} 84%, ${p[5]} 100%)` }),
      h("div", { class: "gl", "aria-hidden": "true" }),
      h(
        "div",
        { class: "top" },
        h("div", { class: "about" }, h("a", { class: "brand", href: "#" }, mark, brand), h("p", { class: "tag" }, str(v, "tagline", "Slow software for people who plant things."))),
        COLS.map(([title, links]) => h("nav", { class: "col", "aria-label": title }, h("h3", null, title), h("ul", null, links.map((l) => h("li", null, h("a", { href: "#" }, l)))))),
      ),
      h("p", { class: "word", "aria-hidden": "true" }, brand),
      h(
        "div",
        { class: "legal" },
        h("p", null, `© 2027 ${brand}. Grown in small batches.`),
        h("a", { href: "#" }, "Privacy"),
        h("a", { href: "#" }, "Terms"),
        h("a", { href: "#" }, "Cookie settings"),
      ),
    ];
  },
  opts: (v) => ({
    colors: pal(v).join(","),
    grain: num(v, "grain", 0.14),
    motion: num(v, "motion", 1),
    dither: bool(v, "dither", true),
  }),
  optsType: "{ colors: string; grain: number; motion: number; dither: boolean; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  /* A fresh canvas per mount, so a lost context is never reused. */
  const cv = document.createElement("canvas");
  $(".gl").appendChild(cv);
  cleanups.push(() => cv.remove());
  const gl = (cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false }) «as WebGLRenderingContext | null»);
  if (!gl) {
    cv.style.display = "none";
    return () => cleanups.forEach((f) => f());
  }
  const VS = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
  const FS = [
    "precision highp float;",
    "uniform vec2 res; uniform float t; uniform float gt; uniform float grain; uniform float dith;",
    "uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4; uniform vec3 c5;",
    "float hash(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }",
    "float n1(float x) { float i = floor(x); float f = fract(x); float a = fract(sin(i * 12.9898) * 43758.5453); float b = fract(sin((i + 1.0) * 12.9898) * 43758.5453); return mix(a, b, f * f * (3.0 - 2.0 * f)); }",
    "float b2(vec2 q) { q = mod(q, 2.0); return mod(2.0 * q.x + 3.0 * q.y, 4.0); }",
    "float bayer(vec2 q) { q = floor(q); return (4.0 * b2(q) + b2(floor(q / 2.0))) / 16.0; }",
    "vec3 ramp(float k) { k = clamp(k, 0.0, 1.0) * 5.0;",
    "  if (k < 1.0) return mix(c0, c1, k); if (k < 2.0) return mix(c1, c2, k - 1.0); if (k < 3.0) return mix(c2, c3, k - 2.0);",
    "  if (k < 4.0) return mix(c3, c4, k - 3.0); return mix(c4, c5, k - 4.0); }",
    "void main() {",
    "  vec2 uv = gl_FragCoord.xy / res;",
    "  float asp = res.x / res.y;",
    "  float x = uv.x * asp;",
    "  vec3 col = mix(c1, c0, smoothstep(0.35, 1.0, uv.y));",
    "  float sun = smoothstep(0.32, 0.0, length((uv - vec2(0.78, 0.6)) * vec2(asp, 1.0)));",
    "  col = mix(col, mix(c0, vec3(1.0), 0.5), sun * 0.55);",
    "  for (int i = 0; i < 6; i++) {",
    "    float fi = float(i);",
    "    float base = 0.44 - fi * 0.072;",
    "    float sp = 1.0 + fi * 0.25;",
    "    float y = base + 0.045 * sin(x * (1.1 + fi * 0.31) + fi * 1.9 + t * 0.11 * sp) + 0.028 * sin(x * (2.7 + fi * 0.2) - t * 0.07 * sp + fi) + 0.03 * (n1(x * 1.6 + fi * 7.0 + t * 0.04) - 0.5);",
    "    if (uv.y < y) {",
    "      float d = y - uv.y;",
    "      vec3 lc = ramp((fi + 1.0) / 6.0 + 0.04);",
    "      lc = mix(lc * 1.12, lc * 0.86, smoothstep(0.0, 0.16, d));",
    "      lc += 0.05 * (1.0 - smoothstep(0.0, 0.008, d));",
    "      col = lc;",
    "    }",
    "  }",
    "  col *= 1.0 - 0.18 * pow(length((uv - 0.5) * vec2(1.0, 1.3)), 2.0);",
    "  float g = hash(gl_FragCoord.xy + vec2(gt * 17.0, gt * 31.0)) - 0.5;",
    "  col += g * grain;",
    "  if (dith > 0.5) col = floor(col * 18.0 + bayer(gl_FragCoord.xy / 2.0)) / 18.0;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}",
  ].join("\\n");
  const sh = (type«: number», src«: string») => {
    const s = gl.createShader(type)«!»;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()«!»;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    cv.style.display = "none";
    return () => cleanups.forEach((f) => f());
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n«: string») => gl.getUniformLocation(prog, n);
  const uRes = U("res"), uT = U("t"), uGt = U("gt"), uGrain = U("grain"), uDith = U("dith");
  const uC = [0, 1, 2, 3, 4, 5].map((i) => U("c" + i));
  const rgb = (hex«: string») => {
    const n = parseInt(hex.replace("#", ""), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };
  let tt = 3.0, gtime = 0;
  const render = () => {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uRes, cv.width, cv.height);
    gl.uniform1f(uT, tt);
    gl.uniform1f(uGt, gtime);
    gl.uniform1f(uGrain, o.grain);
    gl.uniform1f(uDith, o.dither ? 1 : 0);
    o.colors.split(",").forEach((c, i) => {
      const v = rgb(c);
      gl.uniform3f(uC[i], v[0], v[1], v[2]);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  fit(cv, () => render());
  cleanups.push(() => {
    gl.deleteProgram(prog);
    gl.deleteBuffer(buf);
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
  });
  if (reduce) render();
  else {
    let acc = 0;
    loop((t, dt) => {
      tt += dt * o.motion;
      acc += dt;
      /* the grain changes at film rate, not every frame */
      if (acc > 1 / 12) { acc = 0; gtime = (gtime + 1) % 97; }
      render();
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Grain hills footer",
  group: "section",
  summary: "A clean footer over rolling hills rendered in WebGL with heavy film grain and ordered dither, slowly breathing from pastel to deep tones.",
  description:
    "Grain hills footer sets plain, well-spaced link columns over a landscape of six rolling ridges that step from a pale sky to a deep valley floor. The hills are drawn by a small WebGL shader: each ridge undulates on its own slow rhythm, catches a thin rim of light on its crest and darkens as it falls away, under a soft sun glow and vignette.\n\nThe texture is the point. Film grain flickers at 12 frames a second like real stock, and an ordered dither quantises the gradients into the fine, print-like banding of a risograph poster. Both can be dialled up, down or off.\n\nPick one of three palettes (apricot to rust, mint to forest, powder to deep tide), the undulation speed, grain amount, brand and tagline. Without WebGL the same palette shows as a CSS gradient, so the footer never renders blank.",
  controls,
  accessibility:
    "A footer landmark with a labelled navigation per column and a legal row. Dark text sits on the palest band of the landscape and light text on the deepest one, both above 4.5:1. The giant wordmark and the canvas are decorative (aria-hidden). With reduced motion the shader renders a single still frame.",
  tags: ["footer", "webgl", "grain", "dither", "hills", "gradient", "shader"],
  tier: "free",
  tone: "light",
});
