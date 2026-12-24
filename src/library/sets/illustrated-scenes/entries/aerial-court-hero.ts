import type { ControlDef } from "@/types/catalog";
import { bool, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../../heroes-sections/_kit";
import { ART, grainCss } from "../_art";

const controls: ControlDef[] = [
  {
    name: "surface",
    label: "Court surface",
    type: "select",
    options: [
      { value: "clay", label: "Red clay" },
      { value: "hard", label: "Blue hard court" },
      { value: "grass", label: "Lawn" },
    ],
    default: "clay",
  },
  { name: "hour", label: "Time of day", type: "range", min: 14, max: 19.5, step: 0.25, default: 17.5, unit: "h" },
  { name: "headline", label: "Headline", type: "text", default: "play the long shadows.", maxLength: 40 },
  { name: "brand", label: "Club name", type: "text", default: "longrally", maxLength: 20 },
  { name: "motion", label: "Rally pace", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "scrollSun", label: "Scrolling moves the sun", type: "toggle", default: true },
];

const R = ".dl-court";

const css = `
${R} {
  --ink: #fbf4e8;
  --muted: rgba(251, 244, 232, .78);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 880px));
  display: flex;
  flex-direction: column;
  color: var(--ink);
  background: #55703f;
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after { ${grainCss(0.5, "overlay")} }
${R} canvas.art { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: -2; }
${R} .scrim { position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    linear-gradient(180deg, rgba(20, 24, 16, .42), rgba(20, 24, 16, 0) 22%),
    radial-gradient(70% 80% at 0% 100%, rgba(16, 22, 13, .88) 0%, rgba(16, 22, 13, .7) 42%, rgba(16, 22, 13, 0) 75%); }
${R} .nav { position: relative; z-index: 2; display: flex; align-items: center; gap: clamp(14px, 2.4cqi, 34px); padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4cqi, 56px); text-transform: lowercase; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 650 20px/1 ${FONT.display}; letter-spacing: -.03em; }
${R} .brand svg { width: 26px; height: 26px; }
${R} .links { display: flex; gap: clamp(14px, 2.2cqi, 30px); list-style: none; margin: 0 0 0 auto; padding: 0; }
${R} .links a { color: var(--ink); text-decoration: none; font-size: 15px; opacity: .88; position: relative; }
${R} .links a::after { content: ""; position: absolute; left: 0; right: 0; bottom: -4px; height: 1.5px; background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.2, .9, .25, 1.15); }
${R} .links a:hover::after, ${R} .links a:focus-visible::after { transform: scaleX(1); }
${R} .book { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px; background: var(--ink); color: #1d2417; text-decoration: none; font-size: 14.5px; font-weight: 600; transition: transform .35s cubic-bezier(.3, 1.6, .5, 1); }
${R} .book:hover { transform: translateY(-2px); }
${R} .menu { display: none; margin-left: auto; padding: 9px 14px; border-radius: 999px; border: 1px solid rgba(251, 244, 232, .5); background: rgba(20, 26, 16, .35); color: var(--ink); font: inherit; font-size: 14px; cursor: pointer; }
${R} .label { position: absolute; z-index: 2; font-size: 12.5px; letter-spacing: .01em; color: var(--ink); text-transform: lowercase; display: flex; align-items: center; gap: 8px; text-shadow: 0 1px 8px rgba(0, 0, 0, .35); }
${R} .label i { width: 7px; height: 7px; border-radius: 50%; background: #f4c766; box-shadow: 0 0 0 3px rgba(244, 199, 102, .25); }
${R} .tr { top: clamp(68px, 7.5cqi, 92px); right: clamp(18px, 4cqi, 56px); }
${R} .copy { position: relative; z-index: 2; margin-top: auto; padding: 0 clamp(18px, 4cqi, 56px) clamp(26px, 4.4cqi, 60px); max-width: min(640px, 100%); }
${R} .kicker { margin: 0 0 14px; font-size: 14px; color: var(--muted); text-transform: lowercase; }
${R} h1 { margin: 0; font: 600 clamp(42px, 6.6cqi, 96px)/.94 ${FONT.display}; letter-spacing: -.045em; text-wrap: balance; }
${R} .sub { margin: 18px 0 0; max-width: 40ch; font-size: clamp(15px, 1.3cqi, 17px); line-height: 1.55; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; gap: 12px 18px; align-items: center; margin-top: 26px; }
${R} .primary { display: inline-flex; align-items: center; gap: 10px; padding: 14px 20px; border-radius: 999px; background: #f4c766; color: #241a08; font-weight: 650; font-size: 15px; text-decoration: none; box-shadow: 0 10px 30px -12px rgba(244, 199, 102, .9); transition: transform .4s cubic-bezier(.3, 1.6, .5, 1), box-shadow .3s; }
${R} .primary:hover { transform: translateY(-2px); box-shadow: 0 16px 34px -12px rgba(244, 199, 102, 1); }
${R} .primary svg { width: 16px; height: 16px; }
${R} .ghost { color: var(--ink); font-size: 15px; text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 1px; }
${R} .sun { position: absolute; z-index: 2; right: clamp(18px, 4cqi, 56px); bottom: clamp(26px, 4.4cqi, 60px); display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; align-items: center; width: min(300px, 40cqi); padding: 14px 16px; border-radius: 16px; background: rgba(24, 22, 14, .46); border: 1px solid rgba(251, 244, 232, .18); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
${R} .sun label { font-size: 12.5px; color: var(--muted); text-transform: lowercase; }
${R} .sun output { justify-self: end; font: 600 15px/1 ${FONT.sans}; font-variant-numeric: tabular-nums; }
${R} .sun input { grid-column: 1 / -1; width: 100%; margin: 4px 0 0; accent-color: #f4c766; height: 18px; cursor: ew-resize; }
${R} .sun small { grid-column: 1 / -1; font-size: 12px; color: var(--muted); }
${R} :focus-visible { outline: 2px solid #f4c766; outline-offset: 3px; border-radius: 6px; }
${R} .drop { display: none; }
@container (max-width: 760px) {
  ${R} .links, ${R} .nav > .book { display: none; }
  ${R} .menu { display: inline-flex; }
  ${R} .drop[data-open="true"] { display: grid; position: absolute; z-index: 4; top: 64px; right: 18px; gap: 4px; padding: 10px; list-style: none; margin: 0; border-radius: 14px; background: rgba(24, 26, 16, .9); backdrop-filter: blur(10px); }
  ${R} .drop a { display: block; padding: 8px 14px; color: var(--ink); text-decoration: none; }
  ${R} .scrim { background: linear-gradient(180deg, rgba(20, 24, 16, .4), rgba(20, 24, 16, 0) 90px); }
  ${R} .tr { display: none; }
  ${R} .copy { margin-top: 0; padding-top: 96cqi; background: linear-gradient(180deg, rgba(16, 22, 13, 0) calc(96cqi - 70px), rgba(16, 22, 13, .9) calc(96cqi + 10px), rgba(16, 22, 13, .94)); }
  ${R} .sun { margin: 0; padding: 4px 18px 26px; border-radius: 0; border: 0; background: rgba(16, 22, 13, .94); backdrop-filter: none; -webkit-backdrop-filter: none; }
  ${R} .sun { position: relative; right: auto; bottom: auto; margin: 0 18px 22px; width: auto; }
  ${R} .copy { padding-bottom: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .primary, ${R} .book, ${R} .links a::after { transition: none; }
}
`;

const mark = h(
  "svg",
  { viewBox: "0 0 26 26", "aria-hidden": "true" },
  h("rect", { x: 3, y: 6, width: 20, height: 14, rx: 2, fill: "none", stroke: "currentColor", "stroke-width": 1.6 }),
  h("path", { d: "M13 6v14M3 13h20", stroke: "currentColor", "stroke-width": 1.2 }),
  h("circle", { cx: 19.5, cy: 4.5, r: 2.6, fill: "#f4c766" }),
);
const arrow = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));

const LINKS = ["courts", "coaching", "ladder", "journal"];

function clock(hour: number): string {
  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);
  return `${hh}:${String(mm).padStart(2, "0")}`;
}

export const piece: Piece = {
  key: "aerial-court-hero",
  component: "AerialCourtHero",
  root: "dl-court",
  tag: "section",
  rootAttrs: (v) => ({ "data-surface": str(v, "surface", "clay"), "aria-label": "Introduction" }),
  css,
  vars: () => ({}),
  markup: (v) => {
    const brand = str(v, "brand", "longrally");
    const hour = num(v, "hour", 17.5);
    return [
      h("canvas", { class: "art", "aria-hidden": "true" }),
      h("div", { class: "scrim", "aria-hidden": "true" }),
      h(
        "header",
        { class: "nav" },
        h("a", { class: "brand", href: "#" }, mark, brand),
        h("ul", { class: "links" }, LINKS.map((l) => h("li", null, h("a", { href: "#" }, l)))),
        h("a", { class: "book", href: "#" }, "book tonight"),
        h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "court-drop" }, "menu"),
        h("ul", { class: "drop", id: "court-drop", "data-open": "false" }, [...LINKS, "book tonight"].map((l) => h("li", null, h("a", { href: "#" }, l)))),
      ),
      h("p", { class: "label tr" }, h("i", { "aria-hidden": "true" }), "court no. 3 is free from 18:30"),
      h(
        "div",
        { class: "copy" },
        h("p", { class: "kicker" }, "evening tennis on the park side, since 1987"),
        h("h1", null, str(v, "headline", "play the long shadows.")),
        h("p", { class: "sub" }, "Floodlit clay, patient coaches and a friendly ladder league. Book an hour after work and stay until the lines go gold."),
        h(
          "div",
          { class: "ctas" },
          h("a", { class: "primary", href: "#" }, "Book a court for tonight", arrow),
          h("a", { class: "ghost", href: "#" }, "See this week's ladder"),
        ),
      ),
      h(
        "div",
        { class: "sun" },
        h("label", { for: "court-hour" }, "light on court"),
        h("output", { for: "court-hour" }, clock(hour)),
        h("input", { id: "court-hour", type: "range", min: 14, max: 19.5, step: 0.05, value: hour, "aria-label": "Time of day" }),
        h("small", null, "drag to move the sun"),
      ),
    ];
  },
  opts: (v) => ({
    surface: str(v, "surface", "clay"),
    hour: num(v, "hour", 17.5),
    motion: num(v, "motion", 1),
    scrollSun: bool(v, "scrollSun", true),
  }),
  optsType: "{ surface: string; hour: number; motion: number; scrollSun: boolean; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  ${ART.rng}
  ${ART.color}
  const cv = $("canvas.art") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const shadeCv = document.createElement("canvas");
  const sx = shadeCv.getContext("2d")«!»;
  const range = $(".sun input") «as HTMLInputElement»;
  const out = $(".sun output");
  const menu = $(".menu");
  const drop = $(".drop");
  on(menu, "click", () => {
    const open = drop.dataset.open !== "true";
    drop.dataset.open = String(open);
    menu.setAttribute("aria-expanded", String(open));
  });

  «type Pal = { lawn: string; lawn2: string; run: string; court: string; line: string; tree: string; leaf: string; path: string; shade: string; stripe: number };»
  const PALS«: Record<string, Pal>» = {
    clay: { lawn: "#6d8a4b", lawn2: "#64824a", run: "#c9714a", court: "#c4653f", line: "#f7ecdc", tree: "#2f4d2c", leaf: "#6f9448", path: "#e3cfa3", shade: "#24173a", stripe: 0 },
    hard: { lawn: "#6a8a52", lawn2: "#62824d", run: "#5b8a68", court: "#3b6a99", line: "#f4f1e6", tree: "#2c4a30", leaf: "#6d9450", path: "#e0cfa8", shade: "#16183a", stripe: 0 },
    grass: { lawn: "#5b7a40", lawn2: "#54733c", run: "#86ab5c", court: "#7ea456", line: "#fbf8ee", tree: "#28452a", leaf: "#6b9146", path: "#e6d3a6", shade: "#1a2032", stripe: 1 },
  };
  const pal = () => PALS[o.surface] || PALS.clay;

  /* World is in metres, in the court's own frame: centre (0,0), length along x. */
  const HL = 11.885, HW = 5.485, HS = 4.115, SV = 6.4, RX = 18.3, RY = 9.6;
  let W = 1, H = 1, K = 1, S = 20, CX = 0, CY = 0, TH = 0, now = 0, hour = o.hour, scrollAdd = 0, userHour = -1;
  const pathY = (x«: number») => RY + 5.6 + 2.2 * Math.sin(x / 8.5 + 0.6);

  /* Scenery from a fixed seed. */
  «type Tree = { x: number; y: number; r: number; hgt: number; blobs: number[][]; tone: number; ph: number };»
  const trees«: Tree[]» = [];
  {
    const r = rng(1987);
    const spots«: number[][]» = [];
    for (let i = 0; i < 9; i++) spots.push([-30 + i * 7.6 + (r() - 0.5) * 3, -RY - 5.5 - r() * 3.5]);
    for (let i = 0; i < 5; i++) spots.push([RX + 5 + r() * 6, -10 + i * 6 + (r() - 0.5) * 2]);
    for (let i = 0; i < 4; i++) spots.push([-RX - 6 - r() * 5, -6 + i * 6.5 + (r() - 0.5) * 2]);
    for (let i = 0; i < 7; i++) spots.push([-34 + i * 11 + r() * 3, RY + 12 + r() * 4]);
    for (const [x, y] of spots) {
      const rad = 2.3 + r() * 1.6;
      const blobs«: number[][]» = [];
      const n = 5 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + r();
        const d = rad * (0.35 + r() * 0.35);
        blobs.push([Math.cos(a) * d, Math.sin(a) * d, rad * (0.48 + r() * 0.3)]);
      }
      blobs.push([0, 0, rad * 0.7]);
      trees.push({ x, y, r: rad, hgt: 7 + r() * 5, blobs, tone: r(), ph: r() * 6 });
    }
  }

  «type Person = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; face: number; phase: number; swing: number; shirt: string; shorts: string; hair: string; skin: string; side: number; hgt: number };»
  const mk = (side«: number», shirt«: string», shorts«: string», hair«: string», skin«: string»)«: Person» => ({
    x: side * 12.6, y: 0, tx: side * 12.6, ty: 0, vx: 0, vy: 0, face: side > 0 ? Math.PI : 0, phase: 0, swing: 0, shirt, shorts, hair, skin, side, hgt: 1.8,
  });
  const A = mk(-1, "#f6f0e2", "#26324d", "#3b2618", "#e3b48e");
  const B = mk(1, "#e9b23c", "#f3ede1", "#d9b37a", "#c98f66");
  const players = [A, B];
  const ball = { x: -12, y: 0, z: 1, vis: true };
  «type Shot = { hitter: Person; recv: Person; p0: number[]; b: number[]; p1: number[]; t: number; T1: number; T2: number; peak: number };»
  let shot«: Shot | null» = null;
  const rr = rng(42);
  const serve = (hitter«: Person», from«: number[]»)«: Shot» => {
    const recv = hitter === A ? B : A;
    const sg = recv.side;
    const b = [sg * (6 + rr() * 5.2), (rr() - 0.5) * 2 * (HS - 0.5)];
    const dx = b[0] - from[0], dy = b[1] - from[1];
    const d = Math.hypot(dx, dy);
    let p1 = [b[0] + (dx / d) * 3.6, b[1] + (dy / d) * 3.6];
    p1 = [clamp(p1[0], -14.5, 14.5), clamp(p1[1], -6.8, 6.8)];
    recv.tx = p1[0] - 0.2 * sg;
    recv.ty = p1[1] - 0.55 * (recv === A ? 1 : -1);
    hitter.tx = hitter.side * 12.4;
    hitter.ty = from[1] * 0.35;
    return { hitter, recv, p0: from, b, p1, t: 0, T1: d / 17, T2: 3.6 / 12.5, peak: 1.4 + rr() * 1.4 };
  };

  /* A walker and a dog on the park path. */
  const walker = { s: -20, phase: 0 };
  const watchers = [
    { x: -1.6, y: RY + 1.15, shirt: "#9c4a3a", hair: "#2a1d15", skin: "#d6a57d" },
    { x: 0.2, y: RY + 1.15, shirt: "#3f5e8a", hair: "#7a5533", skin: "#e7bf98" },
  ];
  const umpire = { x: 0, y: -HW - 1.25, shirt: "#22304a", hair: "#5a4532", skin: "#dfb08a" };

  const sun = () => {
    const t = clamp((hour - 14) / 5.5, 0, 1);
    const az = lerp(0.45, -0.52, t);
    const elev = lerp(0.82, 0.13, t);
    return { t, az, cot: Math.min(6.5, 1 / Math.tan(elev)) };
  };

  const layout = () => {
    const narrow = W < 760;
    TH = narrow ? -1.35 : -0.3;
    const bw = (2 * RX) * Math.abs(Math.cos(TH)) + (2 * RY) * Math.abs(Math.sin(TH));
    const bh = (2 * RX) * Math.abs(Math.sin(TH)) + (2 * RY) * Math.abs(Math.cos(TH));
    if (narrow) {
      /* the art gets the band between the nav and the copy */
      const nav = $(".nav"), copy = $(".copy"), kick = $(".kicker");
      const top = nav.offsetTop + nav.offsetHeight;
      const bottom = copy.offsetTop + kick.offsetTop - 10;
      S = Math.min((W * 1.02) / bw, Math.max(120, bottom - top) / bh);
      CX = W * 0.5;
      CY = (top + bottom) / 2;
    } else {
      S = Math.min((W * 0.6) / bw, (H * 0.92) / bh);
      CX = W * 0.67;
      CY = H * 0.47;
    }
  };

  const toWorld = () => {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.translate(CX, CY);
    ctx.rotate(TH);
    ctx.scale(S, S);
  };
  const ell = (g«: CanvasRenderingContext2D», x«: number», y«: number», rx«: number», ry«: number», rot«: number», fill«: string») => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    g.fill();
  };

  /* Ground: lawn stripes, the park path, run-off and court surface, lines. */
  const ground = (p«: Pal») => {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.fillStyle = p.lawn;
    ctx.fillRect(0, 0, W, H);
    toWorld();
    ctx.fillStyle = p.lawn2;
    for (let x = -120; x < 120; x += 8) ctx.fillRect(x, -90, 4, 180);
    ctx.fillStyle = p.path;
    ctx.beginPath();
    for (let x = -120; x <= 120; x += 2) ctx.lineTo(x, pathY(x) - 1.3);
    for (let x = 120; x >= -120; x -= 2) ctx.lineTo(x, pathY(x) + 1.3);
    ctx.fill();
    ctx.strokeStyle = rgba(p.shade, 0.12);
    ctx.lineWidth = 0.18;
    ctx.beginPath();
    for (let x = -120; x <= 120; x += 2) ctx.lineTo(x, pathY(x) + 1.3);
    ctx.stroke();
    ctx.fillStyle = p.run;
    ctx.fillRect(-RX, -RY, RX * 2, RY * 2);
    ctx.fillStyle = p.court;
    ctx.fillRect(-HL, -HW, HL * 2, HW * 2);
    if (p.stripe) {
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let x = -HL; x < HL; x += 3.2) ctx.fillRect(x, -HW, 1.6, HW * 2);
    } else {
      /* brushed clay / acrylic sweep marks */
      const r = rng(7);
      ctx.strokeStyle = "rgba(255,240,220,0.07)";
      ctx.lineWidth = 0.08;
      for (let i = 0; i < 40; i++) {
        const y = -RY + r() * RY * 2;
        ctx.beginPath();
        ctx.moveTo(-RX, y);
        ctx.bezierCurveTo(-6, y + (r() - 0.5) * 1.2, 6, y + (r() - 0.5) * 1.2, RX, y + (r() - 0.5));
        ctx.stroke();
      }
    }
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 0.075;
    ctx.strokeRect(-HL, -HW, HL * 2, HW * 2);
    ctx.beginPath();
    ctx.moveTo(-HL, -HS); ctx.lineTo(HL, -HS);
    ctx.moveTo(-HL, HS); ctx.lineTo(HL, HS);
    ctx.moveTo(-SV, -HS); ctx.lineTo(-SV, HS);
    ctx.moveTo(SV, -HS); ctx.lineTo(SV, HS);
    ctx.moveTo(-SV, 0); ctx.lineTo(SV, 0);
    ctx.moveTo(-HL, 0); ctx.lineTo(-HL + 0.25, 0);
    ctx.moveTo(HL, 0); ctx.lineTo(HL - 0.25, 0);
    ctx.stroke();
    /* scuffed footwork behind each baseline */
    ctx.fillStyle = "rgba(0,0,0,0.05)";
    ell(ctx, -HL - 1.2, 0, 1.8, 3.4, 0, "rgba(0,0,0,0.05)");
    ell(ctx, HL + 1.2, 0, 1.8, 3.4, 0, "rgba(0,0,0,0.05)");
  };

  /* Everything that casts a shadow draws its shadow into one layer first,
     so overlapping shadows never double up. */
  const shadows = (sn«: { az: number; cot: number }», p«: Pal») => {
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.clearRect(0, 0, shadeCv.width, shadeCv.height);
    sx.setTransform(K, 0, 0, K, 0, 0);
    sx.translate(CX, CY);
    sx.rotate(TH);
    sx.scale(S, S);
    const ang = sn.az - TH;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const off = (z«: number») => [ux * z * sn.cot, uy * z * sn.cot];
    sx.fillStyle = "#000";
    sx.strokeStyle = "#000";
    sx.lineCap = "round";
    /* fence: top rail and posts */
    const [fx, fy] = off(3.2);
    sx.lineWidth = 0.09;
    sx.beginPath();
    sx.rect(-RX + fx, -RY + fy, RX * 2, RY * 2);
    for (let x = -RX; x <= RX + 0.01; x += 3.05) {
      sx.moveTo(x, -RY); sx.lineTo(x + fx, -RY + fy);
      sx.moveTo(x, RY); sx.lineTo(x + fx, RY + fy);
    }
    for (let y = -RY; y <= RY + 0.01; y += 3.2) {
      sx.moveTo(-RX, y); sx.lineTo(-RX + fx, y + fy);
      sx.moveTo(RX, y); sx.lineTo(RX + fx, y + fy);
    }
    sx.stroke();
    /* chain-link mesh, faint */
    sx.globalAlpha = 0.28;
    sx.beginPath();
    sx.moveTo(-RX, -RY); sx.lineTo(RX, -RY); sx.lineTo(RX + fx, -RY + fy); sx.lineTo(-RX + fx, -RY + fy); sx.closePath();
    sx.moveTo(-RX, RY); sx.lineTo(RX, RY); sx.lineTo(RX + fx, RY + fy); sx.lineTo(-RX + fx, RY + fy); sx.closePath();
    sx.moveTo(-RX, -RY); sx.lineTo(-RX, RY); sx.lineTo(-RX + fx, RY + fy); sx.lineTo(-RX + fx, -RY + fy); sx.closePath();
    sx.moveTo(RX, -RY); sx.lineTo(RX, RY); sx.lineTo(RX + fx, RY + fy); sx.lineTo(RX + fx, -RY + fy); sx.closePath();
    sx.fill();
    /* net: mesh band and tape */
    const [nx, ny] = off(0.95);
    sx.beginPath();
    sx.moveTo(0, -HW - 0.9); sx.lineTo(0, HW + 0.9); sx.lineTo(nx, HW + 0.9 + ny); sx.lineTo(nx, -HW - 0.9 + ny); sx.closePath();
    sx.fill();
    sx.globalAlpha = 1;
    sx.lineWidth = 0.08;
    sx.beginPath();
    sx.moveTo(nx, -HW - 0.9 + ny); sx.lineTo(nx, HW + 0.9 + ny);
    sx.moveTo(0, -HW - 0.9); sx.lineTo(nx, -HW - 0.9 + ny);
    sx.moveTo(0, HW + 0.9); sx.lineTo(nx, HW + 0.9 + ny);
    sx.stroke();
    /* umpire chair: legs and seat */
    const [cx2, cy2] = off(2.1);
    sx.lineWidth = 0.1;
    sx.beginPath();
    sx.moveTo(umpire.x - 0.35, umpire.y - 0.3); sx.lineTo(umpire.x + cx2, umpire.y + cy2);
    sx.moveTo(umpire.x + 0.35, umpire.y - 0.3); sx.lineTo(umpire.x + cx2, umpire.y + cy2);
    sx.stroke();
    ell(sx, umpire.x + cx2, umpire.y + cy2, 0.5, 0.42, ang, "#000");
    const [ux2, uy2] = off(2.9);
    ell(sx, umpire.x + ux2, umpire.y + uy2, 0.22, 0.2, 0, "#000");
    /* benches and watchers */
    for (const w of watchers) {
      const [a, b] = off(1.25);
      ell(sx, w.x + a * 0.6, w.y + b * 0.6, 0.45, 0.3, ang, "#000");
      ell(sx, w.x + a, w.y + b, 0.15, 0.13, 0, "#000");
    }
    const [bx, by] = off(0.45);
    sx.fillRect(-2.6 + bx, RY + 1.3 + by, 4, 0.5);
    /* ball basket */
    const [kx, ky] = off(0.8);
    ell(sx, -15.2 + kx * 0.6, 7.6 + ky * 0.6, 0.5, 0.5, 0, "#000");
    /* people */
    for (const pl of players) personShadow(pl, sn.cot, ang);
    walkerShadow(sn.cot, ang);
    if (ball.vis) ell(sx, ball.x + ux * ball.z * sn.cot, ball.y + uy * ball.z * sn.cot, 0.06 + ball.z * 0.012, 0.05, 0, "#000");
    /* trees: trunk + canopy, stretched along the light */
    const stretch = Math.min(2.6, 1 + sn.cot * 0.3);
    for (const t of trees) {
      const tc = Math.min(sn.cot, 2.4);
      const tx = ux * t.hgt * tc, ty = uy * t.hgt * tc;
      const sway = reduce ? 0 : Math.sin(now * 0.7 + t.ph) * 0.12 * o.motion;
      sx.lineWidth = 0.38;
      sx.beginPath();
      sx.moveTo(t.x, t.y);
      sx.lineTo(t.x + tx * 0.55, t.y + ty * 0.55);
      sx.stroke();
      sx.save();
      sx.translate(t.x + tx * 0.62 + sway, t.y + ty * 0.62 + sway);
      sx.rotate(ang);
      sx.scale(stretch, 1);
      for (const bl of t.blobs) {
        sx.beginPath();
        sx.arc(bl[0] * 0.9, bl[1], bl[2], 0, Math.PI * 2);
        sx.fill();
      }
      sx.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    /* tint the shadow layer with the palette's shadow colour */
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.globalCompositeOperation = "source-in";
    sx.fillStyle = p.shade;
    sx.fillRect(0, 0, shadeCv.width, shadeCv.height);
    sx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = lerp(0.36, 0.46, sun().t);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(shadeCv, 0, 0);
    ctx.restore();
  };

  /* A standing figure seen from the sun: legs, body, head and racket, laid flat. */
  function personShadow(pl«: Person», cot«: number», ang«: number») {
    const L = pl.hgt * cot;
    const spread = Math.abs(Math.sin(pl.phase)) * 0.22;
    sx.save();
    sx.translate(pl.x, pl.y);
    sx.rotate(ang);
    sx.lineCap = "round";
    sx.lineWidth = 0.17;
    sx.beginPath();
    sx.moveTo(0, -0.08 - spread * 0.5); sx.lineTo(L * 0.47, -0.08);
    sx.moveTo(0, 0.08 + spread * 0.5); sx.lineTo(L * 0.47, 0.08);
    sx.stroke();
    sx.beginPath();
    sx.moveTo(L * 0.44, -0.2);
    sx.lineTo(L * 0.82, -0.23);
    sx.quadraticCurveTo(L * 0.86, 0, L * 0.82, 0.23);
    sx.lineTo(L * 0.44, 0.2);
    sx.closePath();
    sx.fill();
    sx.beginPath();
    sx.ellipse(L * 0.92, 0, L * 0.065, 0.13, 0, 0, Math.PI * 2);
    sx.fill();
    const sw = Math.sin(pl.swing * Math.PI) * 0.9;
    const hx = L * (0.68 - sw * 0.08), hy = 0.5 + sw * 0.3;
    sx.lineWidth = 0.09;
    sx.beginPath();
    sx.moveTo(L * 0.78, 0.2); sx.lineTo(hx, hy); sx.lineTo(hx - L * 0.05, hy + 0.35);
    sx.stroke();
    sx.beginPath();
    sx.ellipse(hx - L * 0.08, hy + 0.6, L * 0.05, 0.16, 0, 0, Math.PI * 2);
    sx.fill();
    sx.restore();
  }

  const walkerPos = () => {
    const x = walker.s;
    return { x, y: pathY(x) - 0.4, a: Math.atan2(pathY(x + 0.5) - pathY(x), 0.5) };
  };
  function walkerShadow(cot«: number», ang«: number») {
    const w = walkerPos();
    const L = 1.75 * cot;
    sx.save();
    sx.translate(w.x, w.y);
    sx.rotate(ang);
    sx.lineWidth = 0.16;
    sx.beginPath();
    const sp = Math.abs(Math.sin(walker.phase)) * 0.25;
    sx.moveTo(0, -0.08 - sp * 0.5); sx.lineTo(L * 0.47, -0.08);
    sx.moveTo(0, 0.08 + sp * 0.5); sx.lineTo(L * 0.47, 0.08);
    sx.stroke();
    sx.fillRect(L * 0.44, -0.21, L * 0.38, 0.42);
    sx.beginPath();
    sx.ellipse(L * 0.92, 0, L * 0.065, 0.13, 0, 0, Math.PI * 2);
    sx.fill();
    sx.restore();
    const d = dogPos();
    sx.save();
    sx.translate(d.x, d.y);
    sx.rotate(ang);
    sx.fillRect(0, -0.12, 0.55 * cot, 0.24);
    sx.restore();
  }
  const dogPos = () => {
    const x = walker.s + 1.6;
    return { x, y: pathY(x) + 0.35 + Math.sin(walker.phase * 0.5) * 0.12 };
  };

  /* Top-down figure: feet, shorts, shoulders with a lit and a shaded side, arms, head and hair. */
  const figure = (x«: number», y«: number», face«: number», shirt«: string», shorts«: string», hair«: string», skin«: string», phase«: number», swing«: number», racket«: boolean», ang«: number») => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(face);
    const st = Math.sin(phase) * 0.28;
    ell(ctx, st, -0.11, 0.13, 0.06, 0, "#f2efe8");
    ell(ctx, -st, 0.11, 0.13, 0.06, 0, "#f2efe8");
    ell(ctx, 0, 0, 0.13, 0.19, 0, shorts);
    if (racket) {
      const sw = Math.sin(swing * Math.PI);
      ctx.save();
      ctx.translate(0, 0.21);
      ctx.rotate(-0.4 - sw * 1.7);
      ctx.strokeStyle = skin;
      ctx.lineWidth = 0.08;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0.34, 0.16);
      ctx.stroke();
      ctx.strokeStyle = "#202226";
      ctx.lineWidth = 0.035;
      ctx.beginPath();
      ctx.moveTo(0.34, 0.16); ctx.lineTo(0.56, 0.24);
      ctx.stroke();
      ell(ctx, 0.75, 0.31, 0.19, 0.15, 0.36, "#202226");
      ell(ctx, 0.75, 0.31, 0.155, 0.115, 0.36, "#f1eadb");
      ctx.restore();
    }
    ctx.strokeStyle = skin;
    ctx.lineWidth = 0.075;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0.02, -0.22); ctx.lineTo(0.2, racket ? -0.33 : -0.28);
    if (!racket) { ctx.moveTo(0.02, 0.22); ctx.lineTo(0.2, 0.28); }
    ctx.stroke();
    ell(ctx, 0, 0, 0.14, 0.255, 0, shirt);
    /* shaded side of the shoulders, away from the sun */
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.14, 0.255, 0, 0, Math.PI * 2);
    ctx.clip();
    const la = ang - face;
    ell(ctx, Math.cos(la) * 0.12, Math.sin(la) * 0.2, 0.15, 0.27, 0, "rgba(30,20,50,0.28)");
    ctx.restore();
    ell(ctx, 0.02, 0, 0.105, 0.105, 0, skin);
    ell(ctx, -0.025, 0, 0.098, 0.1, 0, hair);
    ctx.restore();
  };

  const seated = (x«: number», y«: number», look«: number», shirt«: string», hair«: string», skin«: string», ang«: number») => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ell(ctx, 0.28, -0.1, 0.2, 0.07, 0, "#2b2d33");
    ell(ctx, 0.28, 0.1, 0.2, 0.07, 0, "#2b2d33");
    ell(ctx, 0, 0, 0.14, 0.25, 0, shirt);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 0.14, 0.25, 0, 0, Math.PI * 2); ctx.clip();
    const la = ang + Math.PI / 2;
    ell(ctx, Math.cos(la) * 0.12, Math.sin(la) * 0.2, 0.15, 0.27, 0, "rgba(30,20,50,0.28)");
    ctx.restore();
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(look);
    ell(ctx, 0.03, 0, 0.1, 0.1, 0, skin);
    ell(ctx, -0.02, 0, 0.095, 0.098, 0, hair);
    ctx.restore();
  };

  const objects = (sn«: { az: number; t: number }», p«: Pal») => {
    toWorld();
    const ang = sn.az - TH;
    /* fence posts and rail seen from above */
    ctx.strokeStyle = "rgba(40,44,40,0.55)";
    ctx.lineWidth = 0.07;
    ctx.strokeRect(-RX, -RY, RX * 2, RY * 2);
    ctx.fillStyle = "#3a3f3a";
    for (let x = -RX; x <= RX + 0.01; x += 3.05) { ctx.fillRect(x - 0.07, -RY - 0.07, 0.14, 0.14); ctx.fillRect(x - 0.07, RY - 0.07, 0.14, 0.14); }
    for (let y = -RY; y <= RY + 0.01; y += 3.2) { ctx.fillRect(-RX - 0.07, y - 0.07, 0.14, 0.14); ctx.fillRect(RX - 0.07, y - 0.07, 0.14, 0.14); }
    /* net */
    ctx.fillStyle = "rgba(20,22,26,0.35)";
    ctx.fillRect(-0.05, -HW - 0.9, 0.1, HW * 2 + 1.8);
    ctx.fillStyle = "#f8f4ea";
    ctx.fillRect(-0.04, -HW - 0.9, 0.08, HW * 2 + 1.8);
    ctx.fillStyle = "#2c2f36";
    ctx.fillRect(-0.09, -HW - 0.98, 0.18, 0.18);
    ctx.fillRect(-0.09, HW + 0.8, 0.18, 0.18);
    /* umpire chair and umpire, head following the ball */
    ctx.fillStyle = "#e9e1cf";
    ctx.fillRect(umpire.x - 0.42, umpire.y - 0.4, 0.84, 0.8);
    ctx.fillStyle = "#2f5b45";
    ctx.fillRect(umpire.x - 0.45, umpire.y - 0.05, 0.9, 0.12);
    seated(umpire.x, umpire.y, Math.atan2(ball.y - umpire.y, ball.x - umpire.x), umpire.shirt, umpire.hair, umpire.skin, ang);
    /* bench, towel, bottle */
    ctx.fillStyle = "#9a6a43";
    ctx.fillRect(-2.6, RY + 1.3, 4, 0.5);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-2.6, RY + 1.36 + i * 0.12, 4, 0.03);
    ctx.fillStyle = "#e8dfcf";
    ctx.fillRect(1.6, RY + 1.2, 0.7, 0.6);
    ell(ctx, 2.0, RY + 0.55, 0.09, 0.09, 0, "#5aa7c9");
    for (const w of watchers) seated(w.x, w.y + 0.25, Math.atan2(ball.y - w.y, ball.x - w.x), w.shirt, w.hair, w.skin, ang);
    /* ball basket with balls */
    ell(ctx, -15.2, 7.6, 0.45, 0.45, 0, "#2a2d31");
    const r = rng(3);
    for (let i = 0; i < 14; i++) ell(ctx, -15.2 + (r() - 0.5) * 0.6, 7.6 + (r() - 0.5) * 0.6, 0.055, 0.055, 0, i % 3 ? "#e1f05a" : "#c9db47");
    for (let i = 0; i < 6; i++) ell(ctx, -RX + 0.4 + r() * 1.2, -RY + 0.3 + r() * 6, 0.055, 0.055, 0, "#d9e957");
    /* walker and dog */
    const w = walkerPos();
    const d = dogPos();
    ctx.strokeStyle = "rgba(30,30,30,0.6)";
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.moveTo(w.x + 0.1, w.y + 0.25);
    ctx.quadraticCurveTo((w.x + d.x) / 2, (w.y + d.y) / 2 + 0.4, d.x - 0.25, d.y);
    ctx.stroke();
    ctx.save();
    ctx.translate(d.x, d.y);
    ell(ctx, 0, 0, 0.32, 0.13, 0, "#c88a4a");
    ell(ctx, 0.33, 0, 0.11, 0.1, 0, "#b77a3d");
    ell(ctx, 0.36, -0.08, 0.06, 0.03, 0.4, "#8a5526");
    ell(ctx, 0.36, 0.08, 0.06, 0.03, -0.4, "#8a5526");
    ctx.strokeStyle = "#c88a4a";
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.moveTo(-0.3, 0);
    ctx.lineTo(-0.48, Math.sin(now * 9) * 0.12);
    ctx.stroke();
    ctx.restore();
    figure(w.x, w.y, w.a, "#5f7f9e", "#2d2a26", "#bfb5a6", "#e0b896", walker.phase, 0, false, ang);
    /* players and the ball */
    for (const pl of players) figure(pl.x, pl.y, pl.face, pl.shirt, pl.shorts, pl.hair, pl.skin, pl.phase, pl.swing, true, ang);
    if (ball.vis) {
      const rad = 0.075 * (1 + ball.z * 0.09);
      ell(ctx, ball.x, ball.y, rad * 1.8, rad * 1.8, 0, "rgba(240,255,150,0.18)");
      ell(ctx, ball.x, ball.y, rad, rad, 0, "#e4f35b");
    }
    /* canopies, lit on the sun side */
    for (const t of trees) {
      const sway = reduce ? 0 : Math.sin(now * 0.7 + t.ph) * 0.12 * o.motion;
      const base = mix(p.tree, "#1c2a1a", t.tone * 0.3);
      const lit = mix(p.leaf, "#f4d48a", sn.t * 0.35);
      ctx.save();
      ctx.translate(t.x + sway * 0.5, t.y + sway * 0.5);
      ctx.fillStyle = base;
      ctx.beginPath();
      for (const b of t.blobs) { ctx.moveTo(b[0] + b[2], b[1]); ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2); }
      ctx.fill();
      ctx.save();
      ctx.clip();
      const lx = -Math.cos(ang) * 0.45, ly = -Math.sin(ang) * 0.45;
      ctx.fillStyle = mix(base, lit, 0.55);
      ctx.beginPath();
      for (const b of t.blobs) { ctx.moveTo(b[0] + lx * b[2] + b[2] * 0.78, b[1] + ly * b[2]); ctx.arc(b[0] + lx * b[2], b[1] + ly * b[2], b[2] * 0.78, 0, Math.PI * 2); }
      ctx.fill();
      ctx.fillStyle = lit;
      ctx.beginPath();
      for (const b of t.blobs) { ctx.moveTo(b[0] + lx * b[2] * 1.5 + b[2] * 0.42, b[1] + ly * b[2] * 1.5); ctx.arc(b[0] + lx * b[2] * 1.5, b[1] + ly * b[2] * 1.5, b[2] * 0.42, 0, Math.PI * 2); }
      ctx.fill();
      ctx.restore();
      /* leaf flecks */
      const r2 = rng(Math.floor(t.ph * 1000));
      ctx.fillStyle = rgba(lit, 0.55);
      for (let i = 0; i < 14; i++) {
        const b = t.blobs[i % t.blobs.length];
        const a = r2() * 6.28, dd = r2() * b[2] * 0.8;
        ctx.beginPath();
        ctx.arc(b[0] + Math.cos(a) * dd + lx * 0.6, b[1] + Math.sin(a) * dd + ly * 0.6, 0.12 + r2() * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  /* Golden light: a warm wash from the sun side, deepening as the hour gets late. */
  const grade = (sn«: { az: number; t: number }») => {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    const dx = -Math.cos(sn.az), dy = -Math.sin(sn.az);
    const g = ctx.createLinearGradient(W / 2 + dx * W * 0.6, H / 2 + dy * H * 0.6, W / 2 - dx * W * 0.6, H / 2 - dy * H * 0.6);
    g.addColorStop(0, "rgba(255,214,150," + (0.18 + sn.t * 0.22).toFixed(3) + ")");
    g.addColorStop(1, "rgba(255,214,150,0)");
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(255," + Math.round(190 - sn.t * 40) + "," + Math.round(150 - sn.t * 50) + "," + (sn.t * 0.26).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  };

  const draw = () => {
    const p = pal();
    const sn = sun();
    ground(p);
    shadows(sn, p);
    objects(sn, p);
    grade(sn);
  };

  /* Simulation step. */
  const springTo = (pl«: Person», dt«: number») => {
    const k = 26, c = 2 * Math.sqrt(k);
    const ax = k * (pl.tx - pl.x) - c * pl.vx;
    const ay = k * (pl.ty - pl.y) - c * pl.vy;
    pl.vx += ax * dt; pl.vy += ay * dt;
    const sp = Math.hypot(pl.vx, pl.vy);
    if (sp > 6.2) { pl.vx *= 6.2 / sp; pl.vy *= 6.2 / sp; }
    pl.x += pl.vx * dt; pl.y += pl.vy * dt;
    pl.phase += sp * dt * 4.2;
    const want = Math.atan2(ball.y - pl.y, ball.x - pl.x);
    let d = want - pl.face;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    pl.face += d * Math.min(1, dt * 6);
    pl.swing = Math.max(0, pl.swing - dt * 2.6);
  };
  const step = (dt«: number») => {
    if (!shot) shot = serve(A, [A.x + 0.4, A.y + 0.6]);
    const s = shot;
    s.t += dt;
    if (s.t < s.T1) {
      const u = s.t / s.T1;
      ball.x = lerp(s.p0[0], s.b[0], u); ball.y = lerp(s.p0[1], s.b[1], u);
      ball.z = lerp(1.0, 0, u) + 4 * s.peak * u * (1 - u);
    } else if (s.t < s.T1 + s.T2) {
      const u = (s.t - s.T1) / s.T2;
      ball.x = lerp(s.b[0], s.p1[0], u); ball.y = lerp(s.b[1], s.p1[1], u);
      ball.z = lerp(0, 0.95, u) + 4 * 0.7 * u * (1 - u);
    } else {
      s.recv.swing = 1;
      shot = serve(s.recv, s.p1);
    }
    for (const pl of players) springTo(pl, dt);
    walker.s += dt * 1.25;
    walker.phase += dt * 6.5;
    if (walker.s > 46) walker.s = -46;
  };

  /* Hour: control default, the in-scene slider, and (optionally) page scroll. */
  const clock = (hv«: number») => {
    const hh = Math.floor(hv), mm = Math.round((hv - hh) * 60);
    return hh + ":" + String(mm).padStart(2, "0");
  };
  let lastOpt = o.hour;
  const syncHour = () => {
    if (o.hour !== lastOpt) { lastOpt = o.hour; userHour = -1; }
    const baseH = userHour >= 0 ? userHour : o.hour;
    hour = clamp(baseH + (o.scrollSun ? scrollAdd : 0), 14, 19.5);
    out.textContent = clock(hour);
    if (document.activeElement !== range) range.value = String(baseH);
  };
  on(range, "input", () => {
    userHour = parseFloat(range.value);
    syncHour();
    if (reduce) draw();
  });
  const onScroll = () => {
    const r = root.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height), 0, 1);
    scrollAdd = p * 2;
    syncHour();
    if (reduce) draw();
  };
  on(document, "scroll", onScroll, { capture: true, passive: true });

  fit(cv, (w, hh, k) => {
    W = w; H = hh; K = k;
    shadeCv.width = cv.width;
    shadeCv.height = cv.height;
    layout();
    draw();
  });

  /* Lay out a believable mid-rally still for reduced motion. */
  for (let i = 0; i < 160; i++) step(1 / 60);
  syncHour();
  draw();
  if (!reduce) {
    let demoT = 0;
    loop((t, dt) => {
      now = t;
      const m = o.motion;
      if (m > 0) step(dt * m);
      if (o.demo) {
        demoT += dt;
        userHour = 16.6 + Math.sin(demoT * 0.35) * 2.2;
      }
      syncHour();
      draw();
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Aerial court hero",
  group: "hero",
  summary: "A late-afternoon tennis court seen from above: tiny players rally while their long shadows swing round with the sun.",
  description:
    "Aerial court hero is a landing section drawn as an editorial illustration: a clay court in a park, seen straight down at the end of the day. Two players rally for real (the ball arcs, bounces and its shadow separates from it as it rises), the umpire and two people on the bench turn their heads to follow it, and someone walks a dog along the path.\n\nEvery shadow is cast from one sun. Drag the small light-on-court slider (or just scroll the page) and the sun swings lower: shadows of players, fence, net and trees rotate and stretch, and the light warms. All shadows are painted into one layer so overlaps never double up, the way an illustrator would do it.\n\nSwitch the surface between red clay, a blue hard court and lawn, set the starting hour, rally pace, club name and headline. The nav is minimal and lowercase; on narrow screens the court turns upright above the copy and the links fold into a menu.",
  controls,
  accessibility:
    "The illustration is one decorative canvas (aria-hidden); all text, links and the time-of-day slider are real HTML. The slider is a native range input with a label and a live clock readout. A scrim keeps the headline and links above 4.5:1 over the art. With reduced motion the rally is drawn as a single still frame, and the slider and scroll still move the sun.",
  tags: ["hero", "illustration", "tennis", "aerial", "shadows", "sport", "canvas"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "both",
  featured: true,
});
