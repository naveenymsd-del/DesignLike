import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "light", label: "Safelight colour", type: "color", default: "#ff3b1e" },
  { name: "room", label: "Room colour", type: "color", default: "#0c0303" },
  { name: "headline", label: "Headline", type: "text", default: "Develop ideas worth printing.", maxLength: 60 },
  { name: "cta", label: "Primary button", type: "text", default: "Start developing", maxLength: 26 },
  { name: "cta2", label: "Secondary link", type: "text", default: "See the contact sheet", maxLength: 30 },
  { name: "develop", label: "Develop time", type: "range", min: 3, max: 14, step: 0.5, default: 7, unit: "s" },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
];

const R = ".dl-darkroom";

const css = `
${R} {
  --light: #ff3b1e;
  --room: #0c0303;
  --ink: color-mix(in oklab, var(--light) 38%, #fff3ee);
  --dim: color-mix(in oklab, var(--light) 55%, #6b4b45);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  color: var(--ink);
  background:
    radial-gradient(120% 90% at 78% 8%, color-mix(in oklab, var(--light) 22%, transparent), transparent 60%),
    radial-gradient(80% 70% at 0% 100%, color-mix(in oklab, var(--light) 10%, transparent), transparent 70%),
    var(--room);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  opacity: .16;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}
${R} .in { position: relative; width: 100%; display: flex; flex-direction: column; padding: clamp(16px, 2.6cqi, 30px) clamp(18px, 4cqi, 56px) clamp(22px, 4cqi, 48px); }
${R} .nav { display: flex; align-items: center; gap: 28px; position: relative; z-index: 4; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font-family: ${FONT.display}; font-weight: 700; font-size: 17px; letter-spacing: -.01em; }
${R} .brand svg { width: 26px; height: 26px; }
${R} .links { display: flex; gap: 26px; margin-left: auto; list-style: none; padding: 0; margin-block: 0; }
${R} .links a { color: var(--dim); text-decoration: none; font-size: 14px; transition: color .2s; }
${R} .links a:hover { color: var(--ink); }
${R} .book { margin-left: 8px; font: 500 13.5px/1 ${FONT.sans}; color: var(--ink); background: transparent; border: 1px solid color-mix(in oklab, var(--light) 45%, transparent); border-radius: 999px; padding: 10px 16px; cursor: pointer; text-decoration: none; }
${R} .menu { display: none; margin-left: auto; font: 500 13.5px/1 ${FONT.sans}; color: var(--ink); background: none; border: 1px solid color-mix(in oklab, var(--light) 45%, transparent); border-radius: 999px; padding: 9px 14px; cursor: pointer; }
${R} .grid { flex: 1; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(20px, 4cqi, 64px); align-items: center; padding-top: clamp(18px, 3cqi, 40px); }
${R} .kicker { display: inline-flex; align-items: center; gap: 10px; font-size: 13.5px; color: var(--dim); margin: 0 0 18px; }
${R} .lamp { width: 8px; height: 8px; border-radius: 50%; background: var(--light); box-shadow: 0 0 0 4px color-mix(in oklab, var(--light) 20%, transparent), 0 0 18px var(--light); }
${R} h1 { margin: 0; font-family: ${FONT.display}; font-weight: 700; font-stretch: 78%; font-size: clamp(40px, 6.4cqi, 92px); line-height: .92; letter-spacing: -.03em; color: color-mix(in oklab, var(--light) 25%, #fff6f2); text-wrap: balance; }
${R} h1 .w { display: inline-block; will-change: filter, opacity; }
${R} .sub { margin: 22px 0 0; max-width: 44ch; font-size: clamp(15px, 1.35cqi, 17.5px); line-height: 1.6; color: var(--dim); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 30px; }
${R} .cta { position: relative; overflow: hidden; isolation: isolate; display: inline-flex; align-items: center; gap: 10px; padding: 16px 24px; border-radius: 12px; border: 0; cursor: pointer; font: 600 15px/1 ${FONT.sans}; color: #1a0503; background: color-mix(in oklab, var(--light) 80%, #ffd7c9); box-shadow: 0 0 0 1px color-mix(in oklab, var(--light) 60%, #000) inset, 0 12px 40px -10px var(--light), 0 0 80px -20px var(--light); text-decoration: none; transition: transform .25s cubic-bezier(.2,.8,.2,1); }
${R} .cta::before { content: ""; position: absolute; inset: auto -10% -120% -10%; height: 120%; z-index: -1; background: linear-gradient(#fff0, color-mix(in oklab, var(--light) 40%, #fff) 30%); border-radius: 45% 55% 0 0 / 22px 22px 0 0; transition: bottom .6s cubic-bezier(.2,.8,.2,1); }
${R} .cta:hover { transform: translateY(-2px); }
${R} .cta:hover::before { bottom: -10%; }
${R} .cta svg { width: 16px; height: 16px; }
${R} .ghost { position: relative; color: var(--ink); text-decoration: none; font-size: 15px; padding: 6px 0; }
${R} .ghost::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: currentColor; transform-origin: right; transform: scaleX(.35); transition: transform .5s cubic-bezier(.2,.8,.2,1); }
${R} .ghost:hover::after { transform-origin: left; transform: scaleX(1); }
${R} .meta { display: flex; gap: 22px; margin-top: 36px; font-size: 12.5px; color: var(--dim); }
${R} .meta b { display: block; color: var(--ink); font: 600 20px/1.1 ${FONT.display}; letter-spacing: -.01em; margin-bottom: 4px; }
${R} .scene { position: relative; aspect-ratio: 7 / 5.6; width: 100%; border-radius: 18px; }
${R} .scene canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
${R} .string { position: absolute; left: -4%; right: -4%; top: 3%; height: 18%; width: 108%; overflow: visible; pointer-events: none; }
${R} .prints { position: absolute; left: 6%; right: 6%; top: 3.5%; display: flex; justify-content: space-between; pointer-events: none; }
${R} .print { --rot: 0deg; isolation: isolate; position: relative; width: 22%; aspect-ratio: 4 / 5; transform-origin: 50% -6px; animation: dl-dr-sway calc(3.6s + var(--i) * .7s) ease-in-out infinite alternate; animation-delay: calc(var(--i) * -1.3s); }
${R} .print i { position: absolute; inset: 0; background: #a99d93; padding: 7%; box-shadow: 0 18px 30px -12px #000c; }
${R} .print i::before { content: ""; display: block; width: 100%; height: 82%; background: var(--img); filter: contrast(1.1); }
${R} .print i::after { content: ""; position: absolute; left: 7%; right: 7%; bottom: 6%; height: 3px; background: #0003; }
${R} .print s { position: absolute; left: 50%; top: -12px; width: 10px; height: 26px; margin-left: -5px; border-radius: 2px; background: linear-gradient(90deg, #8a7a6a, #d9c9b6 45%, #7a6a5b); box-shadow: 0 3px 4px #0008; text-decoration: none; }
${R} .print:nth-child(1) { --img: radial-gradient(60% 45% at 50% 36%, #fff 0 18%, #9a9a9a 19% 22%, transparent 23%), linear-gradient(#cfcfcf, #2a2a2a 62%, #111 63%, #3a3a3a); }
${R} .print:nth-child(2) { margin-top: 5%; --img: radial-gradient(40% 32% at 50% 38%, #e8e8e8 0 30%, transparent 31%), radial-gradient(70% 60% at 50% 105%, #d0d0d0 0 40%, transparent 41%), linear-gradient(160deg, #4a4a4a, #0c0c0c); }
${R} .print:nth-child(3) { --img: repeating-linear-gradient(90deg, #111 0 9%, #bdbdbd 9% 12%, #555 12% 21%), linear-gradient(#ddd, #222); }
${R} .print b { position: absolute; inset: 0; background: var(--light); mix-blend-mode: multiply; opacity: .92; }
${R} .glow { position: absolute; inset: -40%; pointer-events: none; z-index: 3; background: radial-gradient(22% 20% at 32% 30%, color-mix(in oklab, var(--light) 35%, transparent), transparent 70%); mix-blend-mode: screen; }
${R} .timer { position: absolute; right: 4%; bottom: 4%; z-index: 4; display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 10px; background: #0009; border: 1px solid color-mix(in oklab, var(--light) 30%, transparent); font: 500 12px/1 ${FONT.mono}; color: var(--light); text-shadow: 0 0 10px var(--light); }
${R} .agitate { position: absolute; left: 4%; bottom: 4%; z-index: 4; font: 500 12.5px/1 ${FONT.sans}; color: var(--ink); background: #0009; border: 1px solid color-mix(in oklab, var(--light) 30%, transparent); border-radius: 999px; padding: 9px 14px; cursor: pointer; }
${R} .agitate:hover { border-color: var(--light); }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid color-mix(in oklab, var(--light) 50%, #fff); outline-offset: 3px; }
@keyframes dl-dr-sway { from { transform: rotate(calc(-2.4deg * var(--motion, 1))); } to { transform: rotate(calc(2.4deg * var(--motion, 1))); } }
@container (max-width: 820px) {
  ${R} .grid { grid-template-columns: 1fr; }
  ${R} .links, ${R} .book { display: none; }
  ${R} .menu { display: inline-block; }
  ${R} .nav.open .links { display: flex; position: absolute; top: 100%; right: 0; margin-top: 10px; flex-direction: column; gap: 14px; padding: 16px 20px; border-radius: 14px; background: color-mix(in oklab, var(--room) 85%, #000); border: 1px solid color-mix(in oklab, var(--light) 25%, transparent); }
  ${R} .scene { aspect-ratio: 5 / 4.4; }
}
@container (max-width: 480px) {
  ${R} .meta { display: none; }
  ${R} .cta { padding: 14px 18px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .print { animation: none; }
  ${R} .cta, ${R} .cta::before, ${R} .ghost::after { transition: none; }
}
`;

const camera = h(
  "svg",
  { viewBox: "0 0 32 32", "aria-hidden": "true" },
  h("circle", { cx: 16, cy: 16, r: 13, fill: "none", stroke: "currentColor", "stroke-width": 2 }),
  h("path", { d: "M16 3 L21 14 M29 16 L17.5 21 M16 29 L11 18 M3 16 L14.5 11", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round" }),
);

const arrow = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));

export const piece: Piece = {
  key: "darkroom-hero",
  component: "DarkroomHero",
  root: "dl-darkroom",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "darkroom-title" }),
  css,
  vars: (v) => ({
    "--light": color(v, "light", "#ff3b1e"),
    "--room": color(v, "room", "#0c0303"),
    "--motion": String(num(v, "motion", 1)),
  }),
  markup: (v) => {
    const words = str(v, "headline", "Develop ideas worth printing.").trim().split(/\s+/).filter(Boolean);
    return [
      h(
        "div",
        { class: "in" },
        h(
          "nav",
          { class: "nav", "aria-label": "Main" },
          h("a", { class: "brand", href: "#" }, camera, "Halide Studio"),
          h(
            "ul",
            { class: "links", id: "darkroom-links" },
            ["Work", "Process", "Pricing", "Journal"].map((l) => h("li", null, h("a", { href: "#" }, l))),
          ),
          h("a", { class: "book", href: "#" }, "Book a session"),
          h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "darkroom-links" }, "Menu"),
        ),
        h(
          "div",
          { class: "grid" },
          h(
            "div",
            { class: "copy" },
            h("p", { class: "kicker" }, h("span", { class: "lamp", "aria-hidden": "true" }), "Analogue-grade product photography"),
            h(
              "h1",
              { id: "darkroom-title" },
              words.map((w, i) => [h("span", { class: "w", style: `--i: ${i}` }, w), i < words.length - 1 ? " " : null]),
            ),
            h(
              "p",
              { class: "sub" },
              "Halide shoots, develops and retouches product imagery for brands that still care about grain. Your first roll is on us.",
            ),
            h(
              "div",
              { class: "ctas" },
              h("a", { class: "cta", href: "#" }, str(v, "cta", "Start developing"), arrow),
              h("a", { class: "ghost", href: "#" }, str(v, "cta2", "See the contact sheet")),
            ),
            h(
              "div",
              { class: "meta" },
              h("p", null, h("b", null, "36 frames"), "per product roll"),
              h("p", null, h("b", null, "48 hours"), "from shoot to print"),
            ),
          ),
          h(
            "div",
            { class: "scene" },
            h("canvas", { "aria-hidden": "true" }),
            h(
              "svg",
              { class: "string", viewBox: "0 0 100 18", preserveAspectRatio: "none", "aria-hidden": "true" },
              h("path", { d: "M0 2 Q50 9 100 2", fill: "none", stroke: "#bfae9f", "stroke-width": 0.35 }),
            ),
            h(
              "div",
              { class: "prints", "aria-hidden": "true" },
              [0, 1, 2].map((i) => h("div", { class: "print", style: `--i: ${i}` }, h("i"), h("b"), h("s"))),
            ),
                        h("div", { class: "glow", "aria-hidden": "true" }),
            h("button", { class: "agitate", type: "button" }, "Agitate the tray"),
            h("p", { class: "timer", "aria-hidden": "true" }, h("span", { class: "lamp" }), h("span", { class: "clock" }, "DEV 0:00")),
            h("p", { class: "sr", "aria-live": "polite" }),
          ),
        ),
      ),
    ];
  },
  opts: (v) => ({ develop: num(v, "develop", 7), motion: num(v, "motion", 1), light: color(v, "light", "#ff3b1e") }),
  optsType: "{ develop: number; motion: number; light: string; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const clock = $(".clock");
  const live = $(".sr");
  const words = $$("h1 .w");
  const nav = $(".nav");
  const menu = $(".menu");
  on(menu, "click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  });

  /* Two monochrome prints, painted once as density maps (dark = more silver). */
  const paint = (kind«: number») => {
    const W = 420, H = 320;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")«!»;
    let grd = g.createRadialGradient(W * 0.5, H * 0.35, 10, W * 0.5, H * 0.4, W * 0.75);
    grd.addColorStop(0, "rgba(0,0,0,0.25)");
    grd.addColorStop(1, "rgba(0,0,0,0.92)");
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    // plinth
    g.fillStyle = "rgba(0,0,0,0.55)";
    g.fillRect(W * 0.2, H * 0.74, W * 0.6, H * 0.3);
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.beginPath();
    g.ellipse(W * 0.5, H * 0.74, W * 0.3, H * 0.05, 0, 0, Math.PI * 2);
    g.fill();
    if (kind === 0) {
      // perfume bottle
      g.fillStyle = "rgba(0,0,0,0.5)";
      g.beginPath();
      g.ellipse(W * 0.5, H * 0.74, W * 0.13, H * 0.025, 0, 0, Math.PI * 2);
      g.fill();
      grd = g.createLinearGradient(W * 0.38, 0, W * 0.62, 0);
      grd.addColorStop(0, "rgba(0,0,0,0.95)");
      grd.addColorStop(0.22, "rgba(0,0,0,0.35)");
      grd.addColorStop(0.3, "rgba(0,0,0,0.02)");
      grd.addColorStop(0.5, "rgba(0,0,0,0.6)");
      grd.addColorStop(0.85, "rgba(0,0,0,0.85)");
      grd.addColorStop(1, "rgba(0,0,0,0.98)");
      g.fillStyle = grd;
      g.beginPath();
      g.roundRect(W * 0.38, H * 0.36, W * 0.24, H * 0.38, 14);
      g.fill();
      g.fillStyle = "rgba(0,0,0,0.9)";
      g.fillRect(W * 0.465, H * 0.28, W * 0.07, H * 0.09);
      grd = g.createLinearGradient(W * 0.44, 0, W * 0.56, 0);
      grd.addColorStop(0, "rgba(0,0,0,0.98)");
      grd.addColorStop(0.35, "rgba(0,0,0,0.2)");
      grd.addColorStop(1, "rgba(0,0,0,0.98)");
      g.fillStyle = grd;
      g.beginPath();
      g.roundRect(W * 0.44, H * 0.17, W * 0.12, H * 0.12, 4);
      g.fill();
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(W * 0.41, H * 0.5, W * 0.18, H * 0.08);
    } else {
      // ceramic vase with a branch
      g.strokeStyle = "rgba(0,0,0,0.92)";
      g.lineCap = "round";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(W * 0.5, H * 0.42);
      g.bezierCurveTo(W * 0.52, H * 0.25, W * 0.6, H * 0.18, W * 0.7, H * 0.08);
      g.moveTo(W * 0.56, H * 0.24);
      g.quadraticCurveTo(W * 0.46, H * 0.16, W * 0.4, H * 0.12);
      g.stroke();
      g.fillStyle = "rgba(0,0,0,0.85)";
      for (const [x, y, r] of [[0.7, 0.08, 9], [0.64, 0.14, 7], [0.4, 0.12, 8], [0.47, 0.17, 6], [0.6, 0.2, 6]]) {
        g.beginPath();
        g.ellipse(W * x, H * y, r * 1.4, r, 0.6, 0, Math.PI * 2);
        g.fill();
      }
      grd = g.createLinearGradient(W * 0.36, 0, W * 0.64, 0);
      grd.addColorStop(0, "rgba(0,0,0,0.9)");
      grd.addColorStop(0.3, "rgba(0,0,0,0.08)");
      grd.addColorStop(0.7, "rgba(0,0,0,0.55)");
      grd.addColorStop(1, "rgba(0,0,0,0.95)");
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(W * 0.45, H * 0.4);
      g.bezierCurveTo(W * 0.3, H * 0.5, W * 0.32, H * 0.72, W * 0.42, H * 0.75);
      g.lineTo(W * 0.58, H * 0.75);
      g.bezierCurveTo(W * 0.68, H * 0.72, W * 0.7, H * 0.5, W * 0.55, H * 0.4);
      g.closePath();
      g.fill();
    }
    // grain
    const img = g.getImageData(0, 0, W, H);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = Math.max(0, Math.min(255, img.data[i] + (Math.random() - 0.5) * 34));
    g.putImageData(img, 0, 0);
    // a second layer holding only the deep shadows: they come up first in the developer
    const s = document.createElement("canvas");
    s.width = W;
    s.height = H;
    const sg = s.getContext("2d")«!»;
    sg.drawImage(c, 0, 0);
    const sd = sg.getImageData(0, 0, W, H);
    for (let i = 3; i < sd.data.length; i += 4) sd.data[i] = Math.max(0, (sd.data[i] - 150) * 2.4);
    sg.putImageData(sd, 0, 0);
    return { full: c, deep: s };
  };
  const prints = [paint(0), paint(1)];
  const comp = document.createElement("canvas");
  comp.width = 420;
  comp.height = 320;
  const cg = comp.getContext("2d")«!»;
  const pre = document.createElement("canvas");
  const pg = pre.getContext("2d")«!»;

  let W = 1, H = 1, K = 1;

  «type Ring = { x: number; y: number; age: number; amp: number };»
  const rings«: Ring[]» = [];
  let agitate = 0;
  const addRing = (u«: number», v«: number», amp«: number») => {
    rings.push({ x: u, y: v, age: 0, amp });
    if (rings.length > 9) rings.shift();
  };
  on($(".agitate"), "click", () => {
    agitate = 1;
    addRing(0.3, 0.5, 1);
    addRing(0.7, 0.4, 0.8);
  });
  let lastRing = 0;
  on(cv.parentElement«!», "pointermove", (e«: PointerEvent») => {
    if (reduce || o.demo) return;
    const r = cv.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    const now = performance.now();
    if (v > 0.35 && now - lastRing > 180) {
      lastRing = now;
      addRing(u, v, 0.55);
    }
  });

  const lerp = (a«: number», b«: number», t«: number») => a + (b - a) * t;
  const ease = (t«: number») => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  let T = 0, cycle = 0, announced = -1;

  /* tray corners in layout pixels */
  const quad = () => {
    const fy = H * 0.36, ny = H * 0.9;
    const fw = W * 0.64, nw = W * 0.9, cx = W * 0.5, shear = W * 0.04;
    return { fl: [cx - fw / 2 + shear, fy], fr: [cx + fw / 2 + shear, fy], nl: [cx - nw / 2, ny], nr: [cx + nw / 2, ny] };
  };

  function draw(t«: number») {
    const m = o.motion;
    const D = o.develop;
    const hold = 5, out = 1.2, period = 0.8 + D + hold + out;
    const local = reduce ? 0.8 + D + 1 : t % period;
    const n = reduce ? 0 : Math.floor(t / period);
    if (n !== cycle) cycle = n;
    const dev = ease((local - 0.8) / D);
    const inP = ease(local / 0.8);
    const outP = ease((local - (period - out)) / out);
    const print = prints[cycle % 2];

    /* headline develops alongside the print (first pass, or every pass in the gallery) */
    const hp = cycle === 0 || o.demo ? dev : 1;
    words.forEach((w, i) => {
      const p = reduce ? 1 : Math.min(1, Math.max(0, hp * 1.5 - i * 0.12));
      w.style.opacity = String(0.08 + 0.92 * p);
      w.style.filter = p >= 1 ? "none" : "blur(" + ((1 - p) * 9).toFixed(1) + "px)";
    });
    const secs = Math.max(0, Math.min(D, local - 0.8));
    clock.textContent = "DEV 0:" + String(Math.floor(secs)).padStart(2, "0") + (dev >= 1 ? "  fixed" : "");
    if (dev >= 1 && announced !== cycle) {
      announced = cycle;
      live.textContent = "Print developed.";
    }

    /* compose the print: paper, then deep shadows, then the full image */
    cg.globalAlpha = 1;
    cg.fillStyle = "#f2ece4";
    cg.fillRect(0, 0, 420, 320);
    cg.globalAlpha = Math.min(1, dev * 2.2);
    cg.drawImage(print.deep, 0, 0);
    cg.globalAlpha = Math.pow(dev, 1.6);
    cg.drawImage(print.full, 0, 0);
    cg.globalAlpha = 1;

    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const q = quad();
    const lip = H * 0.05;

    /* bench shadow and tray body */
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, q.nl[1] + lip * 1.2, W * 0.5, H * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1d1b1b";
    ctx.beginPath();
    ctx.moveTo(q.nl[0], q.nl[1]);
    ctx.lineTo(q.nr[0], q.nr[1]);
    ctx.lineTo(q.nr[0] - 6, q.nr[1] + lip);
    ctx.lineTo(q.nl[0] + 6, q.nl[1] + lip);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3a3636";
    ctx.beginPath();
    ctx.moveTo(q.fl[0], q.fl[1]);
    ctx.lineTo(q.fr[0], q.fr[1]);
    ctx.lineTo(q.nr[0], q.nr[1]);
    ctx.lineTo(q.nl[0], q.nl[1]);
    ctx.closePath();
    ctx.fill();

    /* liquid well */
    const inset = 0.035;
    const P = (u«: number», v«: number») => {
      const lx = lerp(q.fl[0], q.nl[0], v), rx = lerp(q.fr[0], q.nr[0], v), y = lerp(q.fl[1], q.nl[1], v);
      return [lerp(lx, rx, u), y];
    };
    const a = P(inset, inset * 1.6), b = P(1 - inset, inset * 1.6), c = P(1 - inset, 1 - inset), d = P(inset, 1 - inset);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.closePath();
    const lg = ctx.createLinearGradient(0, a[1], 0, d[1]);
    lg.addColorStop(0, "#151313");
    lg.addColorStop(1, "#2a2626");
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.clip();

    /* the print under the developer, drawn in strips so the liquid can bend it */
    const amp = (reduce ? 0 : 1) * (0.7 + agitate * 3) * m;
    const drift = reduce ? 0 : Math.sin(t * 0.6) * 0.012 * m + agitate * 0.02 * Math.sin(t * 9);
    const pu0 = 0.15 + drift, pu1 = 0.85 + drift, pv0 = 0.12 + lerp(-0.5, 0, inP) - outP * 0.9, pv1 = 0.88 + lerp(-0.5, 0, inP) - outP * 0.9;
    const N = 90;
    for (let j = 0; j < N; j++) {
      const v0 = lerp(pv0, pv1, j / N), v1 = lerp(pv0, pv1, (j + 1) / N);
      const L0 = P(pu0, v0), R0 = P(pu1, v0), L1 = P(pu0, v1);
      let dx = Math.sin(v0 * 26 - t * 2.4) * 1.4 * amp + Math.sin(v0 * 61 + t * 3.1) * 0.6 * amp;
      for (const r of rings) {
        const rr = r.age * 0.32;
        const dist = Math.abs(v0 - r.y) - rr;
        dx += Math.sin(dist * 60) * Math.exp(-dist * dist * 260) * 7 * r.amp * Math.exp(-r.age * 1.3) * m;
      }
      ctx.globalAlpha = 1 - outP;
      ctx.drawImage(comp, 0, (j / N) * 320, 420, 320 / N + 0.6, L0[0] + dx, L0[1], R0[0] - L0[0], L1[1] - L0[1] + 0.8);
    }
    ctx.globalAlpha = 1;

    /* developer: darkens and tints whatever sits under it */
    ctx.fillStyle = "rgba(30,20,20,0.18)";
    ctx.fillRect(0, 0, W, H);

    /* reflection of the safelight, broken up by the surface */
    const hx = lerp(a[0], b[0], 0.22), hy = lerp(a[1], d[1], 0.18);
    const hg = ctx.createRadialGradient(hx, hy, 2, hx, hy, W * 0.2);
    hg.addColorStop(0, "rgba(255,255,255,0.38)");
    hg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const v = 0.08 + i * 0.03;
      const pt = P(0.12 + Math.sin(i * 7.1) * 0.05, v);
      const wob = Math.sin(t * 2.2 + i * 1.7) * 6 * amp;
      const len = (22 - i) * 2.6;
      ctx.globalAlpha = 0.8 - i * 0.05;
      ctx.beginPath();
      ctx.moveTo(pt[0] + wob, pt[1]);
      ctx.lineTo(pt[0] + wob + len, pt[1]);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    /* ripple rings in perspective */
    for (const r of rings) {
      const p = P(r.x, r.y);
      const rad = r.age * W * 0.22;
      const al = Math.exp(-r.age * 1.2) * 0.5 * r.amp;
      if (al < 0.01) continue;
      ctx.strokeStyle = "rgba(255,255,255," + al.toFixed(3) + ")";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], rad, rad * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0," + (al * 0.6).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(p[0], p[1] + 2, rad * 0.94, rad * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    /* rim highlight */
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(q.fl[0], q.fl[1]);
    ctx.lineTo(q.fr[0], q.fr[1]);
    ctx.lineTo(q.nr[0], q.nr[1]);
    ctx.lineTo(q.nl[0], q.nl[1]);
    ctx.closePath();
    ctx.stroke();

    /* tongs, gripping the near edge of the print */
    const tip = P(0.78 + drift, Math.min(0.97, pv1 - 0.02));
    const sway = reduce ? 0 : Math.sin(t * 1.3) * 0.04 * m + agitate * 0.12 * Math.sin(t * 9);
    const ang = -0.62 + sway;
    const len = W * 0.42;
    for (const side of [-1, 1]) {
      const bx = tip[0] + side * 5, by = tip[1];
      const ex = bx + Math.cos(ang) * len, ey = by - Math.sin(ang) * len * 0.6 + H * 0.05;
      ctx.strokeStyle = side < 0 ? "#cfc7bd" : "#8e867c";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang) * 16, by - Math.sin(ang) * 10 + 3);
      ctx.stroke();
    }
    /* everything in the room is lit by the safelight alone */
    if (pre.width !== cv.width || pre.height !== cv.height) {
      pre.width = cv.width;
      pre.height = cv.height;
    }
    pg.clearRect(0, 0, pre.width, pre.height);
    pg.drawImage(cv, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = o.light;
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(pre, 0, 0);
    ctx.globalCompositeOperation = "source-over";
  }

  fit(cv, (w, h, k) => {
    W = w;
    H = h;
    K = k;
    draw(T);
  });
  if (!reduce) {
    loop((t, dt) => {
      T = t;
      agitate = Math.max(0, agitate - dt * 0.6);
      for (const r of rings) r.age += dt;
      if (o.demo && Math.floor(t * 0.5) !== Math.floor((t - dt) * 0.5)) addRing(0.3 + ((t * 7) % 0.4), 0.45 + ((t * 3) % 0.3), 0.6);
      draw(t);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Darkroom hero",
  group: "hero",
  summary: "Under a red safelight, the product print develops in a rippling tray while the headline comes up out of the grain.",
  description:
    "Darkroom is a complete hero for a studio, camera brand or anything that sells craft. The scene is lit only by a safelight: a developing tray sits on the bench, prints hang from a line above it, and a pair of tongs rocks the paper in the developer.\n\nThe product photograph develops the way real paper does. Deep shadows come up first, then the midtones, while the liquid bends the image and a timer counts the seconds. The headline develops in step with it, sharpening out of a soft blur. Move the pointer across the tray to send ripples through the developer, or press Agitate the tray.\n\nThe safelight colour tints the whole room, so the same hero can run amber, deep red or a brand colour. Navigation, headline, copy and both calls to action are real, responsive markup.",
  controls,
  accessibility:
    "The headline is a real h1 and the scene is decorative (aria-hidden), with an Agitate the tray button and a polite live region that announces when the print has developed. The navigation collapses into a Menu button with aria-expanded under 820px of container width. With reduced motion the print is shown fully developed and nothing moves.",
  tags: ["hero", "darkroom", "photography", "canvas", "safelight", "landing page"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
  featured: true,
});
