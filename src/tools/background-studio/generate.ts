import { hexToRgb, rgba } from "../_kit/color";

export type BackgroundMode = "gradient" | "particles" | "mesh" | "grid" | "noise" | "light";

export interface BackgroundState {
  mode: BackgroundMode;
  colors: [string, string, string, string];
  background: string;
  // animated gradient
  angle: number;
  duration: number; // seconds per sweep
  // particles
  count: number;
  particleSize: number;
  particleSpeed: number; // px per second
  linkDistance: number; // px, 0 = no links
  // mesh
  seed: number;
  softness: number; // % radius of each blob
  // grid
  cellSize: number;
  lineWidth: number;
  lineAlpha: number;
  fade: boolean;
  // noise
  frequency: number;
  octaves: number;
  noiseOpacity: number;
  // light field
  radius: number;
  intensity: number;
  smoothing: number; // 0 = instant, 0.95 = very lazy
}

export const DEFAULT_BACKGROUND: BackgroundState = {
  mode: "gradient",
  colors: ["#2433ff", "#c8166a", "#ff9f43", "#12b5a5"],
  background: "#0d0f1e",
  angle: 120,
  duration: 12,
  count: 80,
  particleSize: 2,
  particleSpeed: 18,
  linkDistance: 110,
  seed: 7,
  softness: 55,
  cellSize: 32,
  lineWidth: 1,
  lineAlpha: 0.18,
  fade: true,
  frequency: 0.8,
  octaves: 3,
  noiseOpacity: 0.35,
  radius: 260,
  intensity: 0.55,
  smoothing: 0.85,
};

export const CSS_MODES: ReadonlySet<BackgroundMode> = new Set(["gradient", "mesh", "grid", "noise"]);

/* ---------- seeded PRNG ---------- */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/* ---------- CSS modes ---------- */

export function gradientCss(s: BackgroundState, selector = ".animated-gradient", keyframes = "gradient-shift"): string {
  const [a, b, c, d] = s.colors;
  return `${selector} {
  background: linear-gradient(${s.angle}deg, ${a}, ${b}, ${c}, ${d}, ${a});
  background-size: 300% 300%;
  animation: ${keyframes} ${s.duration}s ease-in-out infinite alternate;
}

@keyframes ${keyframes} {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  ${selector} { animation: none; }
}`;
}

/** Deterministic blob positions for the mesh mode. */
export function meshPoints(seed: number, count = 4): Array<{ x: number; y: number }> {
  const rand = mulberry32(seed);
  // One point per quadrant (jittered) keeps colours spread out.
  const quads = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ];
  return Array.from({ length: count }, (_, i) => {
    const [qx, qy] = quads[i % 4];
    return { x: Math.round(qx * 50 + 5 + rand() * 40), y: Math.round(qy * 50 + 5 + rand() * 40) };
  });
}

export function meshBackgroundImage(s: BackgroundState): string {
  const pts = meshPoints(s.seed, s.colors.length);
  return pts.map((p, i) => `radial-gradient(at ${p.x}% ${p.y}%, ${s.colors[i]} 0, transparent ${s.softness}%)`).join(",\n    ");
}

export function meshCss(s: BackgroundState, selector = ".mesh-background"): string {
  return `${selector} {
  background-color: ${s.background};
  background-image:
    ${meshBackgroundImage(s)};
}`;
}

export function gridCss(s: BackgroundState, selector = ".grid-background"): string {
  const line = rgba(s.colors[0], s.lineAlpha);
  const w = s.lineWidth;
  const fade = s.fade
    ? `
  -webkit-mask-image: radial-gradient(ellipse at center, #000 35%, transparent 80%);
  mask-image: radial-gradient(ellipse at center, #000 35%, transparent 80%);`
    : "";
  return `${selector} {
  background-color: ${s.background};
  background-image:
    linear-gradient(to right, ${line} ${w}px, transparent ${w}px),
    linear-gradient(to bottom, ${line} ${w}px, transparent ${w}px);
  background-size: ${s.cellSize}px ${s.cellSize}px;
  background-position: center center;${fade}
}`;
}

/** Monochrome fractal noise as an SVG string. */
export function noiseSvg(frequency: number, octaves: number, opacity: number): string {
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>` +
    `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='${octaves}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='saturate' values='0'/></filter>` +
    `<rect width='100%' height='100%' filter='url(#n)' opacity='${opacity}'/></svg>`
  );
}

export function svgDataUri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function noiseBackground(s: BackgroundState): string {
  return `${svgDataUri(noiseSvg(s.frequency, s.octaves, s.noiseOpacity))}, linear-gradient(${s.angle}deg, ${s.colors[0]}, ${s.colors[1]})`;
}

export function noiseCss(s: BackgroundState, selector = ".noise-background"): string {
  return `${selector} {
  background-image:
    ${svgDataUri(noiseSvg(s.frequency, s.octaves, s.noiseOpacity))},
    linear-gradient(${s.angle}deg, ${s.colors[0]}, ${s.colors[1]});
}`;
}

/* ---------- particles ---------- */

export interface Particle {
  x: number; // 0-1
  y: number; // 0-1
  vx: number; // unit direction * speed factor
  vy: number;
}

export function createParticles(count: number, seed = 1): Particle[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const a = rand() * Math.PI * 2;
    const f = 0.5 + rand();
    return { x: rand(), y: rand(), vx: Math.cos(a) * f, vy: Math.sin(a) * f };
  });
}

const wrap = (v: number) => ((v % 1) + 1) % 1;

/** Advance particles in place: `speed` px/s inside a w×h box, wrapping at the edges. */
export function stepParticles(ps: Particle[], dt: number, speed: number, w: number, h: number): void {
  for (const p of ps) {
    p.x = wrap(p.x + (p.vx * speed * dt) / Math.max(1, w));
    p.y = wrap(p.y + (p.vy * speed * dt) / Math.max(1, h));
  }
}

export function particleSnippet(s: BackgroundState): string {
  const { r, g, b } = hexToRgb(s.colors[0]);
  return `<div class="particle-field" style="position:relative;min-height:320px;background:${s.background}">
  <canvas aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>
</div>
<script>
(() => {
  const canvas = document.currentScript.previousElementSibling.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const COUNT = ${s.count}, SIZE = ${s.particleSize}, SPEED = ${s.particleSpeed}, LINK = ${s.linkDistance};
  const RGB = "${r}, ${g}, ${b}";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0, h = 0, raf = 0, last = 0, visible = true;
  const ps = Array.from({ length: COUNT }, () => {
    const a = Math.random() * Math.PI * 2, f = 0.5 + Math.random();
    return { x: Math.random(), y: Math.random(), vx: Math.cos(a) * f, vy: Math.sin(a) * f };
  });
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i], px = p.x * w, py = p.y * h;
      if (LINK > 0) for (let j = i + 1; j < ps.length; j++) {
        const dx = px - ps[j].x * w, dy = py - ps[j].y * h, d = Math.hypot(dx, dy);
        if (d < LINK) {
          ctx.strokeStyle = "rgba(" + RGB + "," + (1 - d / LINK) * 0.5 + ")";
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ps[j].x * w, ps[j].y * h); ctx.stroke();
        }
      }
      ctx.fillStyle = "rgb(" + RGB + ")";
      ctx.beginPath(); ctx.arc(px, py, SIZE, 0, Math.PI * 2); ctx.fill();
    }
  }
  function tick(t) {
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    for (const p of ps) {
      p.x = (((p.x + (p.vx * SPEED * dt) / w) % 1) + 1) % 1;
      p.y = (((p.y + (p.vy * SPEED * dt) / h) % 1) + 1) % 1;
    }
    draw();
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf); raf = 0;
    if (visible && !document.hidden && !reduce.matches) { last = performance.now(); raf = requestAnimationFrame(tick); }
    else draw();
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1), rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width); h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; sync(); }).observe(canvas);
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener("change", sync);
  resize(); sync();
})();
</script>`;
}

/* ---------- interactive light field ---------- */

/** background-image for the light field at fractional position (fx, fy). */
export function lightBackgroundImage(s: BackgroundState, fx: number, fy: number): string {
  const glow = rgba(s.colors[0], s.intensity);
  const dots = rgba(s.colors[1], 0.18);
  return `radial-gradient(circle ${s.radius}px at ${r1(fx * 100)}% ${r1(fy * 100)}%, ${glow}, transparent 70%), radial-gradient(${dots} 1px, transparent 1px)`;
}

export function lightSnippet(s: BackgroundState): string {
  const glow = rgba(s.colors[0], s.intensity);
  const dots = rgba(s.colors[1], 0.18);
  return `<div class="light-field" style="position:relative;min-height:320px;background-color:${s.background};background-size:auto,24px 24px"></div>
<script>
(() => {
  const el = document.currentScript.previousElementSibling;
  const SMOOTHING = ${s.smoothing};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0.5, y = 0.5, tx = 0.5, ty = 0.5, raf = 0;
  function paint() {
    el.style.backgroundImage =
      "radial-gradient(circle ${s.radius}px at " + (x * 100).toFixed(1) + "% " + (y * 100).toFixed(1) + "%, ${glow}, transparent 70%), " +
      "radial-gradient(${dots} 1px, transparent 1px)";
  }
  function tick() {
    const k = reduce.matches ? 1 : 1 - SMOOTHING;
    x += (tx - x) * k; y += (ty - y) * k;
    paint();
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0;
  }
  function aim(nx, ny) { tx = nx; ty = ny; if (!raf) raf = requestAnimationFrame(tick); }
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });
  el.addEventListener("pointerleave", () => aim(0.5, 0.5));
  paint();
})();
</script>`;
}

/* ---------- output ---------- */

export interface BackgroundOutput {
  kind: "css" | "html";
  code: string;
}

export function backgroundOutput(s: BackgroundState): BackgroundOutput {
  switch (s.mode) {
    case "gradient":
      return { kind: "css", code: gradientCss(s) };
    case "mesh":
      return { kind: "css", code: meshCss(s) };
    case "grid":
      return { kind: "css", code: gridCss(s) };
    case "noise":
      return { kind: "css", code: noiseCss(s) };
    case "particles":
      return { kind: "html", code: particleSnippet(s) };
    case "light":
      return { kind: "html", code: lightSnippet(s) };
  }
}

export const BACKGROUND_PRESETS: ReadonlyArray<{ name: string; value: Partial<BackgroundState> }> = [
  { name: "Aurora", value: { mode: "gradient", colors: ["#12b5a5", "#2433ff", "#8a2be2", "#c8166a"], angle: 135, duration: 14 } },
  { name: "Sunset", value: { mode: "gradient", colors: ["#ff9f43", "#ff5c8a", "#c8166a", "#5b2a86"], angle: 160, duration: 10 } },
  { name: "Constellation", value: { mode: "particles", colors: ["#e9ebff", "#8f99ff", "#c8166a", "#ff9f43"], background: "#0d0f1e", count: 90, linkDistance: 120 } },
  { name: "Pastel mesh", value: { mode: "mesh", colors: ["#ffd1dc", "#c3e8ff", "#fff2c2", "#d7c8ff"], background: "#ffffff", softness: 60, seed: 3 } },
  { name: "Blueprint grid", value: { mode: "grid", colors: ["#9fb4ff", "#2433ff", "#ffffff", "#ffffff"], background: "#16217a", cellSize: 28, lineAlpha: 0.35, fade: false } },
  { name: "Grain", value: { mode: "noise", colors: ["#2433ff", "#c8166a", "#ff9f43", "#12b5a5"], frequency: 0.85, octaves: 3, noiseOpacity: 0.4, angle: 135 } },
  { name: "Spotlight", value: { mode: "light", colors: ["#8f99ff", "#ffffff", "#ff9f43", "#12b5a5"], background: "#0d0f1e", radius: 280, intensity: 0.5, smoothing: 0.88 } },
];
