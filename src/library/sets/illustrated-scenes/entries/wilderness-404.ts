import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../../heroes-sections/_kit";
import { ART, grainCss } from "../_art";

const controls: ControlDef[] = [
  {
    name: "palette",
    label: "Light",
    type: "select",
    options: [
      { value: "golden", label: "Golden hour" },
      { value: "blue", label: "Blue hour" },
      { value: "haze", label: "Summer haze" },
    ],
    default: "golden",
  },
  { name: "phone", label: "Payphone enamel", type: "color", default: "#2f6b5a" },
  { name: "message", label: "Message", type: "text", default: "The line you dialled isn't connected to any page.", maxLength: 70 },
  { name: "home", label: "Home link", type: "text", default: "Walk back to the homepage", maxLength: 32 },
  { name: "brand", label: "Brand name", type: "text", default: "Fieldline", maxLength: 20 },
  { name: "wind", label: "Wind", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-lost";

const css = `
${R} {
  --ink: #2a2230;
  --muted: #54485a;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 820px));
  display: flex;
  flex-direction: column;
  color: var(--ink);
  background: #f0c48e;
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after { ${grainCss(0.6, "multiply")} }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: -2; }
${R} .top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4.4cqi, 60px); }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 700 19px/1 ${FONT.serif}; }
${R} .brand svg { width: 24px; height: 24px; }
${R} .code { margin: 0; padding: 7px 12px; border-radius: 999px; background: rgba(255, 246, 232, .62); font-size: 13px; color: var(--muted); }
${R} .copy { position: relative; z-index: 2; width: min(44%, 520px); margin: clamp(30px, 8cqi, 120px) 0 auto; padding: 0 0 0 clamp(18px, 4.4cqi, 60px); }
${R} h1 { margin: 0; font: 600 clamp(32px, 4.2cqi, 58px)/1.02 ${FONT.serif}; letter-spacing: -.02em; text-wrap: balance; }
${R} .msg { position: relative; min-height: 3.2em; margin: 18px 0 0; font: 500 clamp(14px, 1.2cqi, 16px)/1.6 ${FONT.mono}; color: var(--muted); }
${R} .msg::after { content: ""; display: inline-block; width: .55em; height: 1.1em; margin-left: 2px; vertical-align: -.2em; background: currentColor; animation: dl-lost-caret 1s steps(1) infinite; }
@keyframes dl-lost-caret { 50% { opacity: 0; } }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: 24px; }
${R} .home { display: inline-flex; align-items: center; gap: 10px; padding: 14px 20px; border-radius: 999px; background: var(--ink); color: #fff4e4; text-decoration: none; font-weight: 600; font-size: 15px; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); }
${R} .home:hover { transform: translateX(-3px); }
${R} .home svg { width: 16px; height: 16px; }
${R} .alt { color: var(--ink); font-size: 15px; text-decoration: underline; text-underline-offset: 5px; }
${R} .foot { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 26px; padding: 18px clamp(18px, 4.4cqi, 60px) 20px; background: linear-gradient(180deg, rgba(28, 24, 20, 0), rgba(28, 24, 20, .72) 45%); color: #f6ead6; font-size: 13.5px; }
${R} .foot p { margin: 0 auto 0 0; }
${R} .foot a { color: #f6ead6; text-decoration: none; }
${R} .foot a:hover { text-decoration: underline; text-underline-offset: 4px; }
${R} :focus-visible { outline: 2px solid #fff4e4; outline-offset: 3px; border-radius: 6px; box-shadow: 0 0 0 5px var(--ink); }
@container (max-width: 760px) {
  ${R} .copy { width: auto; margin: 12px 0 112cqi; padding-right: 18px; }
  ${R} .foot p { flex-basis: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .msg::after { animation: none; }
  ${R} .home { transition: none; }
}
`;

const mark = h(
  "svg",
  { viewBox: "0 0 24 24", "aria-hidden": "true" },
  h("path", { d: "M4 20c4-1 6-6 8-10s5-6 8-6", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round" }),
  h("circle", { cx: 20, cy: 4, r: 2.2, fill: "#d9643a" }),
);
const back = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M13 8H3M7 4L3 8l4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));

export const piece: Piece = {
  key: "wilderness-404",
  component: "Wilderness404",
  root: "dl-lost",
  tag: "section",
  rootAttrs: (v) => ({ "data-palette": str(v, "palette", "golden"), "aria-labelledby": "lost-title" }),
  css,
  vars: () => ({}),
  markup: (v) => {
    const brand = str(v, "brand", "Fieldline");
    const msg = str(v, "message", "The line you dialled isn't connected to any page.");
    return [
      h("canvas", { "aria-hidden": "true" }),
      h("div", { class: "top" }, h("a", { class: "brand", href: "/" }, mark, brand), h("p", { class: "code" }, "Error 404, page not found")),
      h(
        "div",
        { class: "copy" },
        h("h1", { id: "lost-title" }, "Nobody's picking up out here."),
        h("p", { class: "msg", "data-text": msg }, msg),
        h(
          "div",
          { class: "ctas" },
          h("a", { class: "home", href: "/" }, back, str(v, "home", "Walk back to the homepage")),
          h("a", { class: "alt", href: "#" }, "Search the site"),
        ),
      ),
      h(
        "footer",
        { class: "foot" },
        h("p", null, `© 2027 ${brand}. Lost signals are logged and fixed weekly.`),
        h("a", { href: "/" }, "Home"),
        h("a", { href: "#" }, "Report this broken link"),
        h("a", { href: "#" }, "Contact"),
      ),
    ];
  },
  opts: (v) => ({
    palette: str(v, "palette", "golden"),
    phone: color(v, "phone", "#2f6b5a"),
    wind: num(v, "wind", 1),
  }),
  optsType: "{ palette: string; phone: string; wind: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  ${ART.rng}
  ${ART.color}
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const msg = $(".msg");
  const full = msg.dataset.text || msg.textContent || "";
  msg.setAttribute("aria-label", full);

  «type Pal = { skyA: string; skyB: string; skyC: string; sun: string; far: string; rockLit: string; rockSh: string; field: string; field2: string; grass: string; grassLit: string; cloudLit: string; cloudSh: string; num: string };»
  const PALS«: Record<string, Pal>» = {
    golden: { skyA: "#86a9b4", skyB: "#efc39a", skyC: "#f6d48f", sun: "#fff0c2", far: "#b48a8f", rockLit: "#e0884f", rockSh: "#8a4f5a", field: "#b39a4c", field2: "#d6b45e", grass: "#7f7a36", grassLit: "#efce73", cloudLit: "#fff2dc", cloudSh: "#c79aa2", num: "#fff6e4" },
    blue: { skyA: "#3f5a86", skyB: "#9a8fb5", skyC: "#e9b28e", sun: "#ffe0b8", far: "#6f6890", rockLit: "#b8766a", rockSh: "#4f4266", field: "#5f6a56", field2: "#86865e", grass: "#44503f", grassLit: "#c9ad7a", cloudLit: "#f6dfe0", cloudSh: "#7f7aa4", num: "#f2e6ff" },
    haze: { skyA: "#a9c8d0", skyB: "#f1e2c6", skyC: "#f7e6b4", sun: "#fffbe8", far: "#bfae9e", rockLit: "#e7a36c", rockSh: "#a57068", field: "#b7ab5c", field2: "#dccb7a", grass: "#8f8a42", grassLit: "#f5e19a", cloudLit: "#ffffff", cloudSh: "#cdb8b8", num: "#ffffff" },
  };
  const pal = () => PALS[o.palette] || PALS.golden;
  let W = 1, H = 1, K = 1, F = 1, now = 0, narrow = false, bg«: HTMLCanvasElement | null» = null, bgKey = "";

  /* Narrow screens: the scene lives in the band below the copy. */
  let t0 = 0;
  const Y = (v«: number») => (narrow ? t0 + v * (1 - t0) : v);
  const geo = () => narrow
    ? { hz: Y(0.56), rock: [0.6, 0.94, Y(0.16)], phone: [0.3, Y(0.76)], cloud: [0.84, Y(0.42)], num: [0.42, Y(0.3)] }
    : { hz: 0.68, rock: [0.72, 0.88, 0.22], phone: [0.56, 0.86], cloud: [0.9, 0.54], num: [0.47, 0.5] };

  /* Static backdrop: sky, sun, distant mesas, the butte and the back field. */
  const paintBg = () => {
    const p = pal();
    const G = geo();
    const c = bg || (bg = document.createElement("canvas"));
    c.width = cv.width;
    c.height = cv.height;
    const g = c.getContext("2d")«!»;
    g.setTransform(K, 0, 0, K, 0, 0);
    const hz = H * G.hz;
    const sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, p.skyA);
    sky.addColorStop(0.6, p.skyB);
    sky.addColorStop(1, p.skyC);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    const sx = W * (narrow ? 0.9 : 0.94), sy = hz - 40 * F;
    const halo = g.createRadialGradient(sx, sy, 0, sx, sy, W * 0.55);
    halo.addColorStop(0, rgba(p.sun, 0.95));
    halo.addColorStop(0.18, rgba(p.sun, 0.4));
    halo.addColorStop(1, rgba(p.sun, 0));
    g.fillStyle = halo;
    g.fillRect(0, 0, W, H);
    /* distant mesas */
    const r = rng(404);
    g.fillStyle = rgba(p.far, 0.75);
    g.beginPath();
    g.moveTo(0, hz);
    let x = 0;
    while (x < W) {
      const w = (60 + r() * 140) * F, hgt = (6 + r() * 30) * F;
      g.lineTo(x + w * 0.15, hz - hgt);
      g.lineTo(x + w * 0.85, hz - hgt + r() * 4 * F);
      g.lineTo(x + w, hz);
      x += w;
    }
    g.lineTo(W, hz + 2);
    g.fill();
    /* back field */
    const fg = g.createLinearGradient(0, hz, 0, H);
    fg.addColorStop(0, p.field2);
    fg.addColorStop(1, p.field);
    g.fillStyle = fg;
    g.fillRect(0, hz - 1, W, H - hz + 1);
    for (let i = 0; i < 900; i++) {
      const yy = hz + Math.pow(r(), 1.6) * (H - hz);
      const xx = r() * W;
      const d = (yy - hz) / (H - hz);
      g.strokeStyle = rgba(r() < 0.5 ? p.grass : p.grassLit, 0.25 + r() * 0.3);
      g.lineWidth = (0.6 + d * 1.6) * F;
      g.beginPath();
      g.moveTo(xx, yy);
      g.lineTo(xx + (r() - 0.5) * 3 * F, yy - (2 + d * 10) * F);
      g.stroke();
    }
    built = o.palette;
    bgKey = o.palette + W + "x" + H;
  };
  let built = "";

  /* The butte, drawn live so the 404 can sit behind it. */
  const butte = (p«: Pal») => {
    const G = geo();
    const x0 = W * G.rock[0], x1 = W * G.rock[1], top = H * G.rock[2], hz = H * G.hz;
    const w = x1 - x0, hr = hz - top;
    const r = rng(77);
    /* silhouette: talus skirts, stepped cliffs and a broken cap */
    const sil«: number[][]» = [[x0 - w * 0.22, hz + 2 * F], [x0 - w * 0.02, hz - hr * 0.12], [x0 + w * 0.08, hz - hr * 0.22]];
    for (let i = 1; i <= 6; i++) sil.push([x0 + w * (0.08 + i * 0.012) + (i % 2 ? 6 : -4) * F, hz - hr * (0.22 + i * 0.12)]);
    sil.push([x0 + w * 0.2, top + hr * 0.04], [x0 + w * 0.34, top + hr * 0.01], [x0 + w * 0.42, top + hr * 0.05], [x0 + w * 0.47, top + hr * 0.02], [x0 + w * 0.66, top], [x0 + w * 0.8, top + hr * 0.03]);
    for (let i = 6; i >= 1; i--) sil.push([x1 - w * (0.12 + i * 0.01) + (i % 2 ? -5 : 5) * F, hz - hr * (0.2 + i * 0.125)]);
    sil.push([x1 - w * 0.06, hz - hr * 0.2], [x1 + w * 0.08, hz - hr * 0.08], [x1 + w * 0.3, hz + 2 * F]);
    g2.beginPath();
    sil.forEach((q, i) => (i ? g2.lineTo(q[0], q[1]) : g2.moveTo(q[0], q[1])));
    g2.closePath();
    const lg = g2.createLinearGradient(x0, 0, x1, 0);
    lg.addColorStop(0, p.rockSh);
    lg.addColorStop(0.45, mix(p.rockSh, p.rockLit, 0.5));
    lg.addColorStop(0.6, p.rockLit);
    lg.addColorStop(1, mix(p.rockLit, "#fff0d0", 0.2));
    g2.fillStyle = lg;
    g2.fill();
    g2.save();
    g2.clip();
    /* vertical fluting on the cliff: alternating lit and shaded columns */
    for (let i = 0; i < 22; i++) {
      const x = x0 + w * (0.08 + (i / 22) * 0.8) + (r() - 0.5) * 6 * F;
      const cw = (4 + r() * 10) * F;
      const lit = x > x0 + w * 0.52;
      g2.fillStyle = rgba(lit ? "#fff0d8" : p.rockSh, lit ? 0.12 + r() * 0.12 : 0.18 + r() * 0.2);
      g2.beginPath();
      g2.moveTo(x, top + r() * hr * 0.1);
      g2.lineTo(x + cw, top + r() * hr * 0.1);
      g2.lineTo(x + cw * 0.6, hz - hr * 0.2);
      g2.lineTo(x - cw * 0.2, hz - hr * 0.2);
      g2.fill();
    }
    /* strata bands */
    for (let i = 0; i < 7; i++) {
      const y = top + hr * (0.12 + i * 0.1 + r() * 0.03);
      g2.strokeStyle = rgba(p.rockSh, 0.22);
      g2.lineWidth = (1.5 + r() * 2) * F;
      g2.beginPath();
      g2.moveTo(x0 - w * 0.1, y);
      g2.quadraticCurveTo(x0 + w * 0.5, y + (r() - 0.5) * 8 * F, x1 + w * 0.1, y + (r() - 0.5) * 6 * F);
      g2.stroke();
    }
    /* talus: lighter rubble at the foot */
    const tg = g2.createLinearGradient(0, hz - hr * 0.24, 0, hz);
    tg.addColorStop(0, rgba(p.rockLit, 0));
    tg.addColorStop(1, rgba(mix(p.rockLit, p.field2, 0.5), 0.9));
    g2.fillStyle = tg;
    g2.fillRect(x0 - w * 0.3, hz - hr * 0.24, w * 1.7, hr * 0.24);
    for (let i = 0; i < 90; i++) {
      const x = x0 - w * 0.15 + r() * w * 1.35, y = hz - r() * hr * 0.2;
      g2.fillStyle = rgba(r() < 0.5 ? p.rockSh : "#fff2dc", 0.35);
      g2.beginPath();
      g2.arc(x, y, (1 + r() * 2.5) * F, 0, Math.PI * 2);
      g2.fill();
    }
    const hg = g2.createLinearGradient(0, hz - 70 * F, 0, hz);
    hg.addColorStop(0, rgba(p.skyC, 0));
    hg.addColorStop(1, rgba(p.skyC, 0.45));
    g2.fillStyle = hg;
    g2.fillRect(x0 - w * 0.3, hz - 70 * F, w * 1.7, 70 * F);
    g2.restore();
  };
  const g2 = ctx;

  /* Cumulus: puffs whose radii breathe on slow, offset cycles, so the cloud billows. */
  «type Puff = { x: number; y: number; r: number; ph: number };»
  const puffs«: Puff[]» = [];
  {
    const r = rng(9);
    for (let i = 0; i < 34; i++) {
      const a = r() * Math.PI;
      const tier = r();
      puffs.push({ x: Math.cos(a) * (0.5 + tier * 0.5), y: -Math.sin(a) * (0.25 + tier * 0.7), r: 0.16 + r() * 0.16, ph: r() * 6.28 });
    }
    puffs.sort((a, b) => b.y - a.y);
  }
  const cloud = (p«: Pal», t«: number») => {
    const G = geo();
    const cx = W * G.cloud[0], cy = H * G.cloud[1];
    const S = Math.min(W, H * 1.6) * (narrow ? 0.38 : 0.24);
    const m = reduce ? 0 : 1;
    const R2 = (q«: Puff») => q.r * S * (1 + 0.07 * Math.sin(t * 0.22 + q.ph) * m) * (1 + 0.03 * Math.sin(t * 0.07) * m);
    ctx.fillStyle = p.cloudSh;
    ctx.beginPath();
    for (const q of puffs) { const rr = R2(q); ctx.moveTo(cx + q.x * S + rr, cy + q.y * S); ctx.arc(cx + q.x * S, cy + q.y * S, rr, 0, Math.PI * 2); }
    ctx.fill();
    ctx.fillStyle = mix(p.cloudSh, p.cloudLit, 0.55);
    ctx.beginPath();
    for (const q of puffs) { const rr = R2(q) * 0.85; ctx.moveTo(cx + q.x * S + rr * 0.15 + rr, cy + q.y * S - rr * 0.18); ctx.arc(cx + q.x * S + rr * 0.15, cy + q.y * S - rr * 0.18, rr, 0, Math.PI * 2); }
    ctx.fill();
    ctx.fillStyle = p.cloudLit;
    ctx.beginPath();
    for (const q of puffs) { const rr = R2(q) * 0.58; ctx.moveTo(cx + q.x * S + rr * 0.55 + rr, cy + q.y * S - rr * 0.6); ctx.arc(cx + q.x * S + rr * 0.55, cy + q.y * S - rr * 0.6, rr, 0, Math.PI * 2); }
    ctx.fill();
    /* flat cloud base dissolving into haze */
    const bgr = ctx.createLinearGradient(0, cy - S * 0.05, 0, cy + S * 0.2);
    bgr.addColorStop(0, rgba(p.skyC, 0));
    bgr.addColorStop(1, rgba(p.skyC, 1));
    ctx.fillStyle = bgr;
    ctx.fillRect(cx - S * 1.4, cy - S * 0.05, S * 2.8, S * 0.3);
  };

  const bignum = (p«: Pal») => {
    const G = geo();
    const size = Math.min(W * (narrow ? 0.5 : 0.36), H * 0.5);
    ctx.save();
    ctx.font = "700 " + Math.round(size) + "px " + (getComputedStyle($("h1")).fontFamily || "Georgia, serif");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = rgba(p.num, 0.42);
    ctx.fillText("404", W * G.num[0], H * G.num[1] - size * 0.3);
    ctx.restore();
  };

  /* Payphone on a post, its receiver dangling on a coiled cord. */
  const phone = (p«: Pal», t«: number», wind«: number») => {
    const G = geo();
    const s = F * (narrow ? 0.85 : 1.05);
    const x = W * G.phone[0], y = H * G.phone[1];
    /* long shadow toward the left */
    ctx.fillStyle = "rgba(60,30,50,0.28)";
    ctx.beginPath();
    ctx.moveTo(x - 6 * s, y);
    ctx.lineTo(x - 330 * s, y + 18 * s);
    ctx.lineTo(x - 330 * s, y + 30 * s);
    ctx.lineTo(x + 6 * s, y + 4 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 250 * s, y + 22 * s, 46 * s, 10 * s, -0.05, 0, Math.PI * 2);
    ctx.fill();
    /* post */
    ctx.fillStyle = "#6a4630";
    ctx.fillRect(x - 6 * s, y - 150 * s, 12 * s, 150 * s);
    ctx.fillStyle = "#a87650";
    ctx.fillRect(x + 1 * s, y - 150 * s, 5 * s, 150 * s);
    /* hood */
    ctx.fillStyle = mix(o.phone, "#101010", 0.25);
    ctx.beginPath();
    ctx.roundRect(x - 34 * s, y - 232 * s, 68 * s, 16 * s, 6 * s);
    ctx.fill();
    /* body */
    ctx.fillStyle = o.phone;
    ctx.beginPath();
    ctx.roundRect(x - 28 * s, y - 218 * s, 56 * s, 84 * s, 8 * s);
    ctx.fill();
    const sh = ctx.createLinearGradient(x - 28 * s, 0, x + 28 * s, 0);
    sh.addColorStop(0, "rgba(20,10,30,0.35)");
    sh.addColorStop(0.55, "rgba(20,10,30,0)");
    sh.addColorStop(0.8, "rgba(255,220,160,0.25)");
    sh.addColorStop(1, "rgba(255,220,160,0.05)");
    ctx.fillStyle = sh;
    ctx.fill();
    /* keypad + coin slot + little sign */
    ctx.fillStyle = "#d9d2c2";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ctx.fillRect(x - 12 * s + j * 9 * s, y - 196 * s + i * 9 * s, 6 * s, 6 * s);
    ctx.fillStyle = "#1c1c1c";
    ctx.fillRect(x + 14 * s, y - 206 * s, 3 * s, 12 * s);
    ctx.fillStyle = "#f2e6cc";
    ctx.fillRect(x - 18 * s, y - 214 * s, 36 * s, 9 * s);
    ctx.fillStyle = mix(o.phone, "#101010", 0.4);
    ctx.font = "700 " + (6.5 * s).toFixed(1) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PHONE", x, y - 209.2 * s);
    /* empty hook */
    ctx.fillStyle = "#1c1c1c";
    ctx.fillRect(x - 36 * s, y - 194 * s, 10 * s, 4 * s);
    /* cord: pendulum with a coiled body */
    const ax = x - 24 * s, ay = y - 142 * s;
    const L = 92 * s;
    const ang = reduce ? 0.12 : 0.1 + Math.sin(t * 1.3) * 0.16 * wind + Math.sin(t * 0.47) * 0.08 * wind;
    const rx = ax + Math.sin(ang) * L, ry = ay + Math.cos(ang) * L;
    const sag = 18 * s;
    const mx = (ax + rx) / 2 - Math.cos(ang) * sag * 0.4, my = (ay + ry) / 2 + sag * 0.2;
    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    const N = 26;
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const bx = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * mx + u * u * rx;
      const by = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * my + u * u * ry;
      const tx = 2 * (1 - u) * (mx - ax) + 2 * u * (rx - mx), ty = 2 * (1 - u) * (my - ay) + 2 * u * (ry - my);
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const coil = Math.sin(u * N * Math.PI * 2) * 4.2 * s;
      const fwd = Math.cos(u * N * Math.PI * 2) * 1.4 * s;
      const px2 = bx + nx * coil + (tx / tl) * fwd, py2 = by + ny * coil + (ty / tl) * fwd;
      if (i) ctx.lineTo(px2, py2); else ctx.moveTo(px2, py2);
    }
    ctx.stroke();
    /* receiver */
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang * 1.4 + 0.2);
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.roundRect(-4 * s, 0, 8 * s, 40 * s, 4 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-9 * s, -4 * s, 15 * s, 12 * s, 5 * s);
    ctx.roundRect(-9 * s, 34 * s, 15 * s, 12 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = "rgba(255,220,170,0.35)";
    ctx.fillRect(2 * s, 4 * s, 2 * s, 30 * s);
    ctx.restore();
  };

  /* Foreground grass, swaying, batched by colour. */
  «type Blade = { x: number; y: number; h: number; c: number; ph: number };»
  let blades«: Blade[]» = [];
  const makeGrass = () => {
    const r = rng(31);
    blades = [];
    const n = Math.round(W * 0.55);
    for (let i = 0; i < n; i++) {
      const y = H * Y(0.72 + r() * 0.3);
      blades.push({ x: r() * W, y, h: (14 + r() * 38) * F * Math.max(0.35, 0.6 + (y / H - Y(0.8)) * 3), c: Math.floor(r() * 3), ph: r() * 6.28 });
    }
    blades.sort((a, b) => a.y - b.y);
  };
  const grass = (p«: Pal», t«: number», wind«: number») => {
    const cols = [p.grass, mix(p.grass, p.grassLit, 0.5), p.grassLit];
    ctx.lineCap = "round";
    for (let c = 0; c < 3; c++) {
      ctx.strokeStyle = cols[c];
      ctx.lineWidth = (1.1 + c * 0.2) * F;
      ctx.beginPath();
      for (const b of blades) {
        if (b.c !== c) continue;
        const gust = reduce ? 0.15 : (Math.sin(t * 1.4 - b.x * 0.008 + b.ph * 0.2) * 0.5 + Math.sin(t * 0.6 - b.x * 0.003) * 0.5) * wind;
        const bend = (0.25 + gust * 0.5) * b.h;
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x + bend * 0.2, b.y - b.h * 0.6, b.x + bend, b.y - b.h);
      }
      ctx.stroke();
    }
    /* wildflowers */
    const r = rng(5);
    for (let i = 0; i < 40; i++) {
      const x = r() * W, y = H * Y(0.74 + r() * 0.24);
      const sway = reduce ? 0 : Math.sin(t * 1.4 - x * 0.008) * 3 * F * wind;
      ctx.fillStyle = r() < 0.5 ? "#f6ecd8" : "#e0734d";
      ctx.beginPath();
      ctx.arc(x + sway, y - 20 * F * r(), 2.4 * F, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  /* Two birds circling the butte. */
  const birds = (t«: number») => {
    const G = geo();
    ctx.strokeStyle = "rgba(50,35,50,0.7)";
    ctx.lineWidth = 1.6 * F;
    for (let i = 0; i < 2; i++) {
      const a = t * 0.18 + i * 2.4;
      const x = W * (G.rock[0] + G.rock[1]) / 2 + Math.cos(a) * 110 * F, y = H * (G.rock[2] - 0.04) + Math.sin(a) * 26 * F;
      const f = Math.sin(t * 6 + i) * 4 * F;
      ctx.beginPath();
      ctx.moveTo(x - 9 * F, y - f);
      ctx.quadraticCurveTo(x - 4 * F, y - 4 * F, x, y);
      ctx.quadraticCurveTo(x + 4 * F, y - 4 * F, x + 9 * F, y - f);
      ctx.stroke();
    }
  };

  const draw = () => {
    const p = pal();
    if (bgKey !== o.palette + W + "x" + H) paintBg();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg«!», 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    const wind = o.wind;
    cloud(p, now);
    bignum(p);
    butte(p);
    if (!reduce) birds(now);
    phone(p, now, wind);
    grass(p, now, wind);
    /* low sun wash */
    ctx.globalCompositeOperation = "soft-light";
    const wg = ctx.createRadialGradient(W, H * 0.6, 0, W, H * 0.6, W);
    wg.addColorStop(0, "rgba(255,200,120,0.6)");
    wg.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  };

  /* Typewriter for the message. */
  let typed = reduce ? full.length : 0, typeT = 0, wait = 0;
  const type = (dt«: number») => {
    if (typed < full.length) {
      typeT += dt;
      const ch = full[typed];
      const pause = ch === "." || ch === "," ? 0.28 : 0.035 + ((typed * 7) % 5) * 0.008;
      if (typeT > pause) { typeT = 0; typed++; msg.textContent = full.slice(0, typed); }
    } else if (o.demo) {
      wait += dt;
      if (wait > 6) { wait = 0; typed = 0; msg.textContent = ""; }
    }
  };

  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    narrow = W < 760;
    if (narrow) { const c = $(".copy"); t0 = (c.offsetTop + c.offsetHeight) / H; }
    F = narrow ? clamp(W / 600, 0.5, 0.9) : clamp(Math.min(W / 1280, H / 800) * 1.05, 0.5, 1.3);
    makeGrass();
    paintBg();
    draw();
  });
  if (!reduce) {
    msg.textContent = "";
    cleanups.push(() => { msg.textContent = full; });
    loop((t, dt) => {
      now = t;
      if (t > 0.6) type(dt);
      draw();
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Wilderness 404",
  group: "section",
  summary: "A golden-hour 404: a lone payphone in a meadow, its receiver swinging on a coiled cord under a towering butte and a billowing cloud.",
  description:
    "Wilderness 404 turns the dead end into a small story. A payphone stands on a wooden post in an empty meadow at golden hour, its receiver off the hook and swinging on a coiled cord. Behind it rises a sandstone butte with its strata catching the low sun, and a cumulus cloud slowly billows over the horizon. A huge, translucent 404 sits in the sky behind the rock.\n\nEverything moves the way it would on a warm evening: the cloud breathes, the grass ripples in gusts, flowers nod, two birds circle the rock and the cord sways. The message types itself out in monospace, a clear button walks people home and a footer row keeps the usual links.\n\nPick the light (golden hour, blue hour or summer haze), the colour of the phone's enamel, the wind, the message and the link copy.",
  controls,
  accessibility:
    "The page title is a real h1 and the section is labelled by it. The typed message has its full text as an aria-label, so screen readers never hear it letter by letter. Links are real anchors with a high-contrast focus ring. The scene is a decorative canvas. With reduced motion the message is shown at once, the caret stops blinking and the meadow is drawn still.",
  tags: ["404", "error page", "illustration", "landscape", "golden hour", "canvas"],
  tier: "free",
  tone: "light",
});
