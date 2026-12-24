import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, mix, shade, widgetEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Portraits, printed in a single ink.", maxLength: 70 },
  { name: "subline", label: "Subline", type: "text", default: "Every sitter becomes a plate of dots, pulled by hand onto cotton rag. Lean in and the pixels step aside.", maxLength: 160 },
  { name: "cta", label: "Button label", type: "text", default: "Book a sitting", maxLength: 28 },
  { name: "href", label: "Button link", type: "text", default: "#sitting", maxLength: 120 },
  {
    name: "mode",
    label: "Render",
    type: "select",
    options: [
      { value: "dither", label: "Ordered dither (8 × 8 Bayer)" },
      { value: "ascii", label: "Typewriter ASCII" },
    ],
    default: "dither",
  },
  { name: "ink", label: "Ink", type: "color", default: "#1d1b18" },
  { name: "paper", label: "Paper", type: "color", default: "#ebe5d9" },
  { name: "cell", label: "Dot size", type: "range", min: 3, max: 10, step: 1, default: 5, unit: "px" },
];

const ACCENT = "#df4a2a";

/** Only http(s), relative and fragment links reach the output. */
function safeHref(raw: string): string {
  const v = raw.trim();
  if (/^(https?:\/\/|\/|#|\.\/)/i.test(v) && !/[\s"'<>]/.test(v)) return v;
  return "#";
}

export const piece: Piece = {
  key: "dither-portrait-hero",
  component: "DitherPortraitHero",
  root: "dl-dither-hero",
  tag: "section",
  hint: "Move over the print: the dots step aside and the key light follows you",
  css: `
.dl-dither-hero { position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 640px); overflow: hidden; container-type: inline-size; color: var(--dp-ink); font-family: ${FONT.sans};
  background: radial-gradient(70% 90% at 78% 40%, var(--dp-wall-hi), transparent 70%), linear-gradient(180deg, var(--dp-wall) 0%, var(--dp-wall-lo) 100%); }
${grainCss("dl-dither-hero", 0.1, 0.18)}
.dl-dither-hero *, .dl-dither-hero *::before, .dl-dither-hero *::after { box-sizing: border-box; }
.dl-dither-hero .dp-inner { position: relative; min-height: inherit; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.02fr); align-items: center; gap: clamp(28px, 5cqi, 72px); padding: clamp(28px, 5.5cqi, 72px); }
.dl-dither-hero .dp-kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 22px; font-size: 14px; font-weight: 600; color: var(--dp-ink); }
.dl-dither-hero .dp-mark { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid var(--dp-accent); position: relative; }
.dl-dither-hero .dp-mark::before, .dl-dither-hero .dp-mark::after { content: ""; position: absolute; background: var(--dp-accent); }
.dl-dither-hero .dp-mark::before { left: 50%; top: -5px; bottom: -5px; width: 1.5px; margin-left: -.75px; }
.dl-dither-hero .dp-mark::after { top: 50%; left: -5px; right: -5px; height: 1.5px; margin-top: -.75px; }
.dl-dither-hero .dp-title { margin: 0; font: 760 clamp(38px, 6.4cqi, 84px)/.96 ${FONT.display}; letter-spacing: -0.045em; text-wrap: balance; }
.dl-dither-hero .dp-sub { margin: 22px 0 0; max-width: 42ch; font-size: clamp(15px, 1.5cqi, 17px); line-height: 1.55; color: var(--dp-muted); }
.dl-dither-hero .dp-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; margin-top: 32px; }
.dl-dither-hero .dp-cta { display: inline-flex; align-items: center; gap: 12px; padding: 15px 22px 15px 24px; border-radius: 999px; background: var(--dp-ink); color: var(--dp-paper); font: 650 16px ${FONT.sans}; text-decoration: none; box-shadow: 0 14px 28px -14px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.12); transition: transform .4s cubic-bezier(.3,1.6,.5,1), box-shadow .3s; }
.dl-dither-hero .dp-cta:hover { transform: translateY(-2px); box-shadow: 0 20px 34px -14px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.12); }
.dl-dither-hero .dp-cta:focus-visible { outline: 2px solid var(--dp-ink); outline-offset: 4px; }
.dl-dither-hero .dp-cta-dots { display: grid; grid-template-columns: repeat(3, 4px); gap: 2px; }
.dl-dither-hero .dp-cta-dots i { width: 4px; height: 4px; background: currentColor; }
.dl-dither-hero .dp-cta-dots i:nth-child(2n) { opacity: .35; }
.dl-dither-hero .dp-cta-dots i:nth-child(5) { background: var(--dp-accent); opacity: 1; }
.dl-dither-hero .dp-note { font-size: 14px; color: var(--dp-muted); }
.dl-dither-hero .dp-print { position: relative; justify-self: center; width: min(100%, 520px); padding: clamp(12px, 1.8cqi, 20px) clamp(12px, 1.8cqi, 20px) 0; background: linear-gradient(160deg, var(--dp-sheet-hi), var(--dp-paper) 55%, var(--dp-sheet-lo)); border-radius: 3px; box-shadow: 0 1px 0 rgba(255,255,255,.6) inset, 0 2px 3px rgba(0,0,0,.12), 0 26px 40px -18px rgba(0,0,0,.45), 0 60px 80px -40px rgba(0,0,0,.35); transform: rotate(.8deg); }
.dl-dither-hero .dp-print::before { content: ""; position: absolute; left: 50%; top: -9px; width: 64px; height: 20px; margin-left: -32px; background: linear-gradient(180deg, rgba(255,253,245,.75), rgba(240,232,214,.6)); box-shadow: 0 1px 2px rgba(0,0,0,.12); transform: rotate(-2deg); }
.dl-dither-hero .dp-canvas { display: block; width: 100%; aspect-ratio: 4 / 4.6; cursor: crosshair; touch-action: none; }
.dl-dither-hero .dp-caption { display: flex; justify-content: space-between; gap: 12px; margin: 0; padding: 12px 2px 14px; font: italic 500 14px ${FONT.serif}; color: var(--dp-muted); }
@container (max-width: 720px) {
  .dl-dither-hero .dp-inner { grid-template-columns: 1fr; }
  .dl-dither-hero .dp-print { width: min(100%, 420px); }
}`,
  vars: (v) => {
    const ink = color(v, "ink", "#1d1b18");
    const paper = color(v, "paper", "#ebe5d9");
    const wall = shade(paper, -0.09);
    return {
      "--dp-ink": ink,
      "--dp-paper": paper,
      "--dp-sheet-hi": shade(paper, 0.4),
      "--dp-sheet-lo": shade(paper, -0.04),
      "--dp-wall": wall,
      "--dp-wall-hi": alpha(shade(paper, 0.3), 0.7),
      "--dp-wall-lo": shade(paper, -0.18),
      "--dp-muted": mix(ink, wall, 0.3),
      "--dp-accent": ACCENT,
    };
  },
  markup: (v) => {
    const mode = str(v, "mode", "dither");
    return [
      h(
        "div",
        { class: "dp-inner" },
        h(
          "div",
          { class: "dp-copy" },
          h("p", { class: "dp-kicker" }, h("span", { class: "dp-mark", "aria-hidden": "true" }), "One-ink portrait studio"),
          h("h1", { class: "dp-title" }, str(v, "headline", "Portraits, printed in a single ink.")),
          h("p", { class: "dp-sub" }, str(v, "subline", "")),
          h(
            "div",
            { class: "dp-actions" },
            h(
              "a",
              { class: "dp-cta", href: safeHref(str(v, "href", "#sitting")) },
              h("span", { class: "dp-cta-dots", "aria-hidden": "true" }, Array.from({ length: 9 }, () => h("i", null))),
              str(v, "cta", "Book a sitting") || "Book a sitting",
            ),
            h("span", { class: "dp-note" }, "Editions of forty, signed"),
          ),
        ),
        h(
          "figure",
          { class: "dp-print", style: "margin: 0" },
          h("canvas", { class: "dp-canvas", "aria-hidden": "true" }),
          h("figcaption", { class: "dp-caption" }, h("span", null, "Plate 07, a sitter who does not exist"), h("span", null, mode === "ascii" ? "Typewriter ramp" : "Bayer 8 × 8")),
        ),
      ),
    ];
  },
  opts: (v) => ({
    mode: str(v, "mode", "dither"),
    ink: color(v, "ink", "#1d1b18"),
    paper: color(v, "paper", "#ebe5d9"),
    accent: ACCENT,
    cell: Math.round(num(v, "cell", 5)),
  }),
  optsType: "{ mode: string; ink: string; paper: string; accent: string; cell: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  const cv = $«<HTMLCanvasElement>»(".dp-canvas");
  const ctx = cv.getContext("2d");
  if (!ctx) return () => cleanups.forEach((f) => f());
  const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const RAMP = "@%#&*+=-:. ";
  // The bust: overlapping ellipsoids (x, y, z, rx, ry, rz) in a unit space, y pointing down.
  // An abstract sitter, not a likeness of anyone.
  const BODY = [
    [0.03, -0.3, 0.02, 0.21, 0.27, 0.22],
    [-0.05, -0.36, -0.06, 0.22, 0.24, 0.22],
    [0.06, -0.13, 0.05, 0.14, 0.11, 0.14],
    [0.17, -0.27, 0.17, 0.035, 0.07, 0.06],
    [-0.15, -0.53, -0.05, 0.12, 0.11, 0.12],
    [0, 0.04, -0.03, 0.105, 0.2, 0.1],
    [0, 0.6, -0.06, 0.56, 0.38, 0.3],
  ];
  let W = 1, H = 1, K = 1, cell = 5, cols = 0, rows = 0, key = "";
  let hx = new Float32Array(0), hy = new Float32Array(0), ox = new Float32Array(0), oy = new Float32Array(0), vx = new Float32Array(0), vy = new Float32Array(0);
  let nx = new Float32Array(0), ny = new Float32Array(0), nz = new Float32Array(0), body = new Uint8Array(0), bg = new Float32Array(0);
  const light = { x: -0.55, y: -0.45, vx: 0, vy: 0 };
  const ptr = { x: -999, y: -999, active: false };
  let still = false;

  const build = () => {
    cell = Math.max(3, o.mode === "ascii" ? Math.round(o.cell * 1.6) : o.cell);
    cols = Math.ceil(W / cell);
    rows = Math.ceil(H / cell);
    const n = cols * rows;
    hx = new Float32Array(n); hy = new Float32Array(n); ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    nx = new Float32Array(n); ny = new Float32Array(n); nz = new Float32Array(n); body = new Uint8Array(n); bg = new Float32Array(n);
    const S = Math.min(H * 0.58, W * 0.8);
    const cx0 = W * 0.52, cy0 = H * 0.47;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
      hx[k] = x; hy[k] = y;
      const u = (x - cx0) / S, v = (y - cy0) / S;
      let bestZ = -9, bx = 0, by = 0, bz = 1;
      for (const e of BODY) {
        const a = (u - e[0]) / e[3], b = (v - e[1]) / e[4];
        const q = 1 - a * a - b * b;
        if (q <= 0) continue;
        const z = e[2] + e[5] * Math.sqrt(q);
        if (z > bestZ) {
          bestZ = z;
          bx = (u - e[0]) / (e[3] * e[3]); by = (v - e[1]) / (e[4] * e[4]); bz = (z - e[2]) / (e[5] * e[5]);
        }
      }
      if (bestZ > -9) {
        const l = Math.hypot(bx, by, bz) || 1;
        nx[k] = bx / l; ny[k] = by / l; nz[k] = bz / l; body[k] = 1;
      }
      // Studio sweep: brighter behind the head, falling off to the corners.
      const d = Math.hypot((x - W * 0.6) / W, (y - H * 0.3) / H);
      bg[k] = 0.995 - d * 0.3;
    }
  };

  fit(cv, (w, hh, k) => { W = w; H = hh; K = k; key = ""; });
  on«<PointerEvent>»(cv, "pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * W;
    ptr.y = ((e.clientY - r.top) / r.height) * H;
    ptr.active = true;
    still = false;
  });
  on(cv, "pointerleave", () => { ptr.active = false; });

  loop((t, dt) => {
    const nk = [o.mode, o.cell, W, H].join("|");
    if (nk !== key) { key = nk; build(); still = false; }
    if (reduce && still) return;
    // A slow orbiting key light; the pointer (or a wandering one in thumbnails) pulls it on a spring.
    let px = ptr.x, py = ptr.y, active = ptr.active;
    if (o.demo && !reduce) {
      px = W * (0.5 + Math.sin(t * 0.55) * 0.32);
      py = H * (0.42 + Math.sin(t * 0.9 + 1) * 0.22);
      active = true;
    }
    const tx = active ? Math.max(-0.9, Math.min(0.9, (px / W - 0.5) * 2.2)) : -0.55 + Math.sin(t * 0.25) * 0.25;
    const ty = active ? Math.max(-0.8, Math.min(0.5, (py / H - 0.5) * 1.6)) : -0.45;
    if (reduce || dt === 0) { light.x = tx; light.y = ty; }
    else {
      light.vx += ((tx - light.x) * 18 - light.vx * 6) * dt;
      light.vy += ((ty - light.y) * 18 - light.vy * 6) * dt;
      light.x += light.vx * dt;
      light.y += light.vy * dt;
    }
    const lz = 0.75;
    const ll = Math.hypot(light.x, light.y, lz);
    const Lx = light.x / ll, Ly = light.y / ll, Lz = lz / ll;
    const n = cols * rows;
    const R = Math.max(60, Math.min(W, H) * 0.17);
    if (!reduce && dt > 0) {
      const k = 160, c = 15;
      for (let i = 0; i < n; i++) {
        let fx = -ox[i] * k - vx[i] * c, fy = -oy[i] * k - vy[i] * c;
        if (active) {
          const dx = hx[i] + ox[i] - px, dy = hy[i] + oy[i] - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / R) * (1 - d / R) * 5200;
            fx += (dx / d) * f; fy += (dy / d) * f;
          }
        }
        vx[i] += fx * dt; vy[i] += fy * dt;
        ox[i] += vx[i] * dt; oy[i] += vy[i] * dt;
      }
    }
    // Cast shadow of the bust on the sweep, opposite the light.
    const sx = Math.round((-Lx * 0.09 * W) / cell), sy = Math.round((-Ly * 0.05 * H) / cell);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.fillStyle = o.paper;
    ctx.fillRect(0, 0, W, H);
    const size = cell * 0.86;
    const ascii = o.mode === "ascii";
    if (ascii) {
      ctx.font = "600 " + (cell * 1.12).toFixed(1) + "px ui-monospace, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    }
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass === 0 ? o.ink : o.accent;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        let lum, rim = 0;
        if (body[k]) {
          const dif = Math.max(0, nx[k] * Lx + ny[k] * Ly + nz[k] * Lz);
          rim = Math.pow(1 - nz[k], 2.2) * Math.max(0, -(nx[k] * Lx) * 1.3 + 0.15);
          // Kept below the paper tone so the lit side still reads as a form; edges fall off toward the silhouette.
          lum = (0.04 + dif * 0.7) * (0.6 + 0.4 * nz[k]) + Math.pow(dif, 14) * 0.3;
        } else {
          const si = i - sx, sj = j - sy;
          const shadowed = si >= 0 && sj >= 0 && si < cols && sj < rows && body[sj * cols + si] ? 1 : 0;
          lum = bg[k] - shadowed * 0.3;
        }
        const thr = (BAYER[(j & 7) * 8 + (i & 7)] + 0.5) / 64;
        const x = hx[k] + ox[k], y = hy[k] + oy[k];
        if (pass === 0) {
          if (ascii) {
            const ch = RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length)))];
            if (ch !== " ") ctx.fillText(ch, x, y);
          } else if (lum < thr) ctx.fillRect(x - size / 2, y - size / 2, size, size);
        } else if (rim > 0.08 && rim * 1.6 > thr && (ascii || lum >= thr)) {
          if (ascii) ctx.fillText("+", x, y);
          else ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
    }
    if (reduce) still = true;
  });
  return () => cleanups.forEach((f) => f());`,
  card: { width: 1000, height: 625 },
};

export const entry = widgetEntry(piece, {
  name: "Dither portrait hero",
  group: "hero",
  summary: "A one-ink print studio hero: a generated bust rendered live in ordered dither or typewriter ASCII, with dots that step aside from your cursor.",
  description:
    "A mounted print hangs on a warm studio wall beside confident, tightly set copy. On the print, an abstract sitter (built from lit ellipsoids, not a photo and not anyone real) is rendered every frame through an 8 × 8 Bayer ordered dither, or a typewriter character ramp. A key light orbits slowly and swings toward the pointer on a spring, so the dots migrate across the face; the bust throws a soft dithered shadow on the sweep, and a vermilion second ink picks out the rim light like a two-plate riso pull.\n\nMove over the print and the dots part around the cursor, each one sprung back to its home as you leave. Headline, subline, button label and link, render mode, ink, paper and dot size are all controls, and the call to action is a real link.",
  controls,
  usage: `import { DitherPortraitHero } from "./dither-portrait-hero";

export default function Home() {
  return <DitherPortraitHero />;
}`,
  accessibility:
    "The headline is a real h1, the subline real text, and the call to action a real link with a visible focus ring (only http(s), relative and # links are accepted). The canvas is aria-hidden and its figure has a text caption. With prefers-reduced-motion the light holds still and the dots do not move. Animation pauses off screen and in hidden tabs.",
  browserNotes: "Canvas 2D, evergreen browsers. Cost scales with dot count; the dot-size control trades detail for speed on low-end phones.",
  tags: ["hero", "dither", "ascii", "bayer", "portrait", "canvas", "print", "interactive"],
  tier: "premium",
  price: { amountMinor: 2400, currency: "USD" },
  tone: "light",
  featured: true,
});
