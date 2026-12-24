import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "paper", label: "Paper colour", type: "color", default: "#f1e9d8" },
  { name: "ink", label: "Ink colour", type: "color", default: "#1c2741" },
  { name: "trace", label: "Trace colour", type: "color", default: "#d23a2a" },
  { name: "headline", label: "Headline", type: "text", default: "Feel every tremor first", maxLength: 28 },
  { name: "cta", label: "Primary button", type: "text", default: "Start monitoring", maxLength: 24 },
  { name: "cta2", label: "Secondary link", type: "text", default: "Read a live chart", maxLength: 28 },
  { name: "tremor", label: "Tremor intensity", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
  { name: "speed", label: "Paper speed", type: "range", min: 0.2, max: 2.5, step: 0.1, default: 1 },
];

const R = ".dl-seismo";

const css = `
${R} {
  --paper: #f1e9d8;
  --ink: #1c2741;
  --trace: #d23a2a;
  --rule: color-mix(in oklab, var(--trace) 22%, var(--paper));
  --soft: color-mix(in oklab, var(--ink) 62%, var(--paper));
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  color: var(--ink);
  background:
    linear-gradient(90deg, transparent calc(clamp(18px, 4cqi, 56px) - 14px), color-mix(in oklab, var(--trace) 45%, transparent) 0 calc(clamp(18px, 4cqi, 56px) - 13px), transparent 0),
    repeating-linear-gradient(0deg, color-mix(in oklab, var(--trace) 14%, transparent) 0 1px, transparent 1px 40px),
    repeating-linear-gradient(90deg, color-mix(in oklab, var(--trace) 14%, transparent) 0 1px, transparent 1px 40px),
    repeating-linear-gradient(0deg, color-mix(in oklab, var(--trace) 6%, transparent) 0 1px, transparent 1px 8px),
    repeating-linear-gradient(90deg, color-mix(in oklab, var(--trace) 6%, transparent) 0 1px, transparent 1px 8px),
    radial-gradient(120% 90% at 50% 40%, var(--paper), color-mix(in oklab, var(--paper) 86%, #6b5233));
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  opacity: .35;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .28  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}
${R} .in { position: relative; z-index: 1; width: 100%; display: flex; flex-direction: column; padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4cqi, 56px) clamp(20px, 3cqi, 40px); }
${R} .nav { position: relative; z-index: 5; display: flex; align-items: center; gap: 28px; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 700 18px/1 ${FONT.display}; letter-spacing: -.02em; }
${R} .brand svg { width: 34px; height: 18px; color: var(--trace); }
${R} .links { display: flex; gap: 26px; margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a { color: var(--soft); text-decoration: none; font-size: 14px; }
${R} .links a:hover { color: var(--ink); text-decoration: underline; text-decoration-color: var(--trace); text-underline-offset: 5px; }
${R} .signin { font: 500 13.5px/1 ${FONT.sans}; color: var(--paper); background: var(--ink); border-radius: 8px; padding: 10px 15px; text-decoration: none; }
${R} .menu { display: none; margin-left: auto; font: 500 13.5px/1 ${FONT.sans}; color: var(--ink); background: transparent; border: 1.5px solid var(--ink); border-radius: 8px; padding: 9px 13px; cursor: pointer; }
${R} .head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-top: clamp(14px, 2.4cqi, 30px); font-size: 13.5px; color: var(--soft); }
${R} .head p { margin: 0; }
${R} .rec { display: inline-flex; align-items: center; gap: 9px; color: var(--ink); }
${R} .rec i { width: 9px; height: 9px; border-radius: 50%; background: var(--trace); box-shadow: 0 0 0 3px color-mix(in oklab, var(--trace) 22%, transparent); animation: dl-sm-rec 1.4s steps(2, jump-none) infinite; }
${R} .station { font: 500 11.5px/1.3 ${FONT.mono}; letter-spacing: .02em; text-align: right; }
${R} .sheet { position: relative; flex: 1; min-height: clamp(220px, 29cqi, 460px); margin: 10px calc(clamp(18px, 4cqi, 56px) * -1) 0; }
${R} .sheet canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }
${R} h1.sr, ${R} .sr { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} .foot { display: grid; grid-template-columns: minmax(0, 1.25fr) auto minmax(0, .8fr); align-items: center; gap: 18px clamp(20px, 3.5cqi, 56px); padding-top: clamp(10px, 1.6cqi, 20px); }
${R} .sub { margin: 0; max-width: 50ch; font-size: clamp(14.5px, 1.3cqi, 17px); line-height: 1.6; color: var(--soft); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; }
${R} .cta { position: relative; display: inline-flex; align-items: center; gap: 10px; padding: 15px 22px; border-radius: 10px; font: 600 15px/1 ${FONT.sans}; text-decoration: none; color: var(--paper); background: var(--ink); box-shadow: 0 1px 0 color-mix(in oklab, var(--ink) 60%, #000), 0 14px 30px -14px var(--ink); overflow: hidden; transition: transform .25s cubic-bezier(.2,.8,.2,1); }
${R} .cta svg { width: 34px; height: 14px; color: var(--trace); }
${R} .cta svg path { stroke-dasharray: 60; stroke-dashoffset: 0; }
${R} .cta:hover { transform: translateY(-2px); }
${R} .cta:hover svg path { animation: dl-sm-pen .9s linear; }
${R} .ghost { color: var(--ink); font-size: 15px; text-decoration: underline; text-decoration-thickness: 1.5px; text-decoration-color: var(--trace); text-underline-offset: 6px; text-decoration-style: wavy; }
${R} .ghost:hover { text-decoration-style: solid; }
${R} .readout { justify-self: end; display: grid; grid-template-columns: auto auto; gap: 4px 16px; padding: 12px 14px; border: 1.5px solid color-mix(in oklab, var(--ink) 75%, transparent); border-radius: 10px; background: color-mix(in oklab, var(--paper) 70%, #fff); font: 500 11.5px/1.35 ${FONT.mono}; color: var(--soft); box-shadow: 3px 3px 0 color-mix(in oklab, var(--ink) 80%, transparent); }
${R} .readout b { color: var(--ink); font-weight: 600; text-align: right; }
${R} .readout .mag { color: var(--trace); }
${R} .readout span:last-of-type { grid-column: 1 / -1; font-size: 10px; opacity: .8; }
${R} :focus-visible { outline: 2px solid var(--trace); outline-offset: 3px; }
@keyframes dl-sm-rec { 50% { opacity: .25; } }
@keyframes dl-sm-pen { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
@container (max-width: 980px) {
  ${R} .foot { grid-template-columns: minmax(0, 1fr) auto; }
  ${R} .readout { display: none; }
}
@container (max-width: 820px) {
  ${R} .links, ${R} .signin { display: none; }
  ${R} .menu { display: inline-block; }
  ${R} .nav.open .links { display: flex; position: absolute; top: 100%; right: 0; margin-top: 10px; flex-direction: column; gap: 14px; padding: 16px 20px; border-radius: 10px; background: var(--paper); border: 1.5px solid var(--ink); box-shadow: 4px 4px 0 var(--ink); }
  ${R} .foot { grid-template-columns: 1fr; }
  ${R} .sheet { min-height: clamp(330px, 95cqi, 460px); }
  ${R} .station { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .rec i { animation: none; }
  ${R} .cta, ${R} .cta:hover svg path { transition: none; animation: none; }
}
`;

const logo = h(
  "svg",
  { viewBox: "0 0 34 18", "aria-hidden": "true" },
  h("path", { d: "M1 9h7l2-6 3 13 3-15 3 16 2.5-11 2 5h9.5", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }),
);

const penIcon = h(
  "svg",
  { viewBox: "0 0 34 14", "aria-hidden": "true" },
  h("path", { d: "M1 7h6l2-4 3 8 3-10 3 11 2-5h13", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }),
);

export const piece: Piece = {
  key: "seismograph-hero",
  component: "SeismographHero",
  root: "dl-seismo",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "seismo-title" }),
  css,
  vars: (v) => ({
    "--paper": color(v, "paper", "#f1e9d8"),
    "--ink": color(v, "ink", "#1c2741"),
    "--trace": color(v, "trace", "#d23a2a"),
  }),
  markup: (v) => [
    h(
      "div",
      { class: "in" },
      h(
        "nav",
        { class: "nav", "aria-label": "Main" },
        h("a", { class: "brand", href: "#" }, logo, "Faultline"),
        h(
          "ul",
          { class: "links", id: "seismo-links" },
          ["Monitors", "Status pages", "Pricing", "Docs"].map((l) => h("li", null, h("a", { href: "#" }, l))),
        ),
        h("a", { class: "signin", href: "#" }, "Sign in"),
        h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "seismo-links" }, "Menu"),
      ),
      h(
        "div",
        { class: "head" },
        h("p", { class: "rec" }, h("i", { "aria-hidden": "true" }), "Uptime monitoring that feels the first tremor"),
        h("p", { class: "station", "aria-hidden": "true" }, "Station FLT-07", h("br"), "Drum 60 mm/min"),
      ),
      h(
        "div",
        { class: "sheet" },
        h("h1", { class: "sr", id: "seismo-title" }, str(v, "headline", "Feel every tremor first")),
        h("canvas", { "aria-hidden": "true" }),
      ),
      h(
        "div",
        { class: "foot" },
        h(
          "p",
          { class: "sub" },
          "Faultline listens to every endpoint, queue and cron job once a second, and writes it down before your customers notice a thing.",
        ),
        h(
          "div",
          { class: "ctas" },
          h("a", { class: "cta", href: "#" }, str(v, "cta", "Start monitoring"), penIcon),
          h("a", { class: "ghost", href: "#" }, str(v, "cta2", "Read a live chart")),
        ),
        h(
          "p",
          { class: "readout", "aria-hidden": "true" },
          "Magnitude",
          h("b", { class: "mag" }, "0.0"),
          "p95 latency",
          h("b", { class: "lat" }, "112 ms"),
          h("span", null, "Sample readings"),
        ),
      ),
    ),
  ],
  opts: (v) => ({
    headline: str(v, "headline", "Feel every tremor first"),
    paper: color(v, "paper", "#f1e9d8"),
    ink: color(v, "ink", "#1c2741"),
    trace: color(v, "trace", "#d23a2a"),
    tremor: num(v, "tremor", 1),
    speed: num(v, "speed", 1),
  }),
  optsType: "{ headline: string; paper: string; ink: string; trace: string; tremor: number; speed: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const sheet = $(".sheet");
  const magEl = $(".mag");
  const latEl = $(".lat");
  const nav = $(".nav");
  const menu = $(".menu");
  on(menu, "click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  });

  /* A single-stroke plotter alphabet on a 4 x 6 grid: pairs of digits are x,y points, | starts a new stroke. */
  const GLYPHS«: Record<string, string>» = {
    A: "062046|1333", B: "06003041423303|3344453606", C: "4130100105163645", D: "00304145360600",
    E: "40000646|0333", F: "400006|0333", G: "41301001051636454323", H: "0006|4046|0343",
    I: "1030|2026|1636", J: "204045361605", K: "0006|4004|1346", L: "000646",
    M: "0600234046", N: "06004640", O: "103041453616050110", P: "06003041423303",
    Q: "103041453616050110|2446", R: "06003041423303|2346", S: "413010010213334445361605", T: "0040|2026",
    U: "000516364540", V: "002640", W: "0016223640", X: "0046|4006", Y: "0023|4023|2326", Z: "00400646",
    "0": "103041453616050110|4105", "1": "112026|1636", "2": "01103041420646", "3": "01103041423313|334445361605",
    "4": "36300444", "5": "400003334445361605", "6": "30100105163645443303", "7": "004016",
    "8": "13020110304142331304051636454433", "9": "43130201103041453616",
    ".": "2526", ",": "2517", "!": "2024|2526", "?": "01103041422324|2526", "-": "1333", "'": "2021", ":": "2122|2526",
  };
  const strokes = (ch«: string») => (GLYPHS[ch] || "").split("|").filter(Boolean).map((s) => {
    const pts«: number[][]» = [];
    for (let i = 0; i + 1 < s.length; i += 2) pts.push([+s[i], +s[i + 1]]);
    return pts;
  });
  const hash = (n«: number») => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  let W = 1, H = 1, K = 1;
  /* path samples: x, y, kind (1 = letter ink, 0 = travel line) */
  let path«: number[]» = [];
  let count = 0;
  let scale = 10;
  const ink = document.createElement("canvas");
  const ig = ink.getContext("2d")«!»;
  let drawn = 0;

  const layout = () => {
    const text = (o.headline || "").toUpperCase().replace(/[^A-Z0-9.,!?' :-]/g, " ");
    const words = text.split(/\\s+/).filter(Boolean);
    const ww = (w«: string») => w.length * 5.6 - 1.6;
    const areaW = W * 0.9 - 40, areaH = H * 0.6;
    let best«: { s: number; lines: string[][] } | null» = null;
    for (let n = 1; n <= Math.min(4, words.length); n++) {
      const total = words.reduce((a, w) => a + ww(w), 0) + (words.length - 1) * 3;
      const target = total / n;
      const lines«: string[][]» = [];
      let cur«: string[]» = [], cw = 0;
      for (const w of words) {
        if (cur.length && cw + 3 + ww(w) > target * 1.12) {
          lines.push(cur);
          cur = [];
          cw = 0;
        }
        cw += (cur.length ? 3 : 0) + ww(w);
        cur.push(w);
      }
      if (cur.length) lines.push(cur);
      const lw = Math.max(...lines.map((l) => l.reduce((a, w) => a + ww(w), 0) + (l.length - 1) * 3));
      const s = Math.min(areaW / lw, areaH / (lines.length * 9.4 - 3.4), W * 0.03 + 6);
      if (!best || s > best.s * 1.04) best = { s, lines };
    }
    if (!best) best = { s: 10, lines: [] };
    const s = best.s;
    scale = s;
    const pts«: number[]» = [];
    let px = -1, py = -1;
    const seg = (x1«: number», y1«: number», kind«: number», wig«: number») => {
      if (px < 0) {
        px = x1;
        py = y1;
        pts.push(x1, y1, kind);
        return;
      }
      const d = Math.hypot(x1 - px, y1 - py);
      const n = Math.max(1, Math.ceil(d / 2.4));
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const k = pts.length / 3;
        let x = px + (x1 - px) * t, y = py + (y1 - py) * t;
        if (wig) {
          const env = Math.sin(t * Math.PI);
          const spike = hash(k) > 0.93 ? (hash(k + 9) - 0.5) * s * 2.2 : 0;
          y += env * (Math.sin(x * 0.5) * s * 0.12 + (hash(k) - 0.5) * s * 0.35 + spike) * wig;
        }
        pts.push(x, y, kind);
      }
      px = x1;
      py = y1;
    };
    const lineH = 9.4 * s;
    const blockH = best.lines.length * lineH - 3.4 * s;
    const top = Math.max(H * 0.06, (H * 0.68 - blockH) / 2);
    best.lines.forEach((line, li) => {
      const text = line.join(" ");
      const lw = (text.length * 5.6 - 1.6) * s;
      const ox = 28 + (W * 0.9 - 40 - lw) * 0.08;
      const oy = top + li * lineH;
      const base = oy + 6.9 * s;
      for (let c = 0; c < text.length; c++) {
        const gx = ox + c * 5.6 * s;
        const st = strokes(text[c]);
        if (!st.length) continue;
        st.forEach((stroke, si) => {
          const fx = gx + stroke[0][0] * s, fy = oy + stroke[0][1] * s;
          if (si === 0 && px >= 0) {
            /* ink stays down: drop to the baseline, run a seismic squiggle, climb into the next letter */
            seg(px, base, 0, 0);
            seg(fx, base, 0, o.tremor);
            seg(fx, fy, 0, 0);
          } else seg(fx, fy, 2, 0);
          for (const p of stroke.slice(1)) seg(gx + p[0] * s, oy + p[1] * s, 1, 0.12 * o.tremor);
        });
      }
    });
    path = pts;
    count = pts.length / 3;
    ink.width = Math.round(W * K);
    ink.height = Math.round(H * K);
    ig.setTransform(K, 0, 0, K, 0, 0);
    drawn = 0;
  };

  const inkTo = (upto«: number») => {
    const end = Math.min(count, Math.floor(upto));
    if (end <= drawn + 1) return;
    ig.lineCap = "round";
    ig.lineJoin = "round";
    for (let i = Math.max(1, drawn); i < end; i++) {
      const kind = path[i * 3 + 2];
      if (kind === 2) continue;
      ig.strokeStyle = kind ? o.ink : o.trace;
      ig.globalAlpha = kind ? 1 : 0.55;
      ig.lineWidth = kind ? Math.max(1.6, scale * 0.3) : Math.max(0.8, scale * 0.08);
      ig.beginPath();
      ig.moveTo(path[i * 3 - 3], path[i * 3 - 2]);
      ig.lineTo(path[i * 3], path[i * 3 + 1]);
      ig.stroke();
    }
    ig.globalAlpha = 1;
    drawn = end - 1;
  };

  /* the drum strip */
  const trace«: number[]» = [];
  let energy = 0, phase = 0, scroll = 0, nextQuake = 3;
  const sample = (t«: number») => {
    phase += 0.55 + energy * 0.4;
    const calm = (Math.sin(phase * 0.21) * 0.6 + (hash(phase) - 0.5) * 1.4) * 0.12;
    return calm + energy * (Math.sin(phase) * 0.7 + (hash(phase * 3.1) - 0.5) * 0.9) * Math.min(1, o.tremor + 0.1);
  };
  const quake = (amt«: number») => {
    energy = Math.min(1.25, energy + amt);
  };

  let lastX = 0, lastY = 0, lastT = 0;
  on(sheet, "pointermove", (e«: PointerEvent») => {
    if (reduce || o.demo) return;
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    const v = lastT ? Math.hypot(x - lastX, y - lastY) / Math.max(1, now - lastT) : 0;
    lastX = x;
    lastY = y;
    lastT = now;
    if (y > r.height * 0.62 && v > 0.8) quake(Math.min(0.5, v * 0.08) * Math.max(0.2, o.tremor));
  });

  const hexA = (hex«: string», a«: number») => {
    const n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).split("").map((c) => c + c).join("") : hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  };

  let T = 0, cycleStart = 0, magT = 0;
  const writeDur = () => 0.8 + count / 620;

  function draw(t«: number») {
    const local = t - cycleStart;
    const wd = writeDur();
    const writing = reduce ? 1 : Math.min(1, Math.max(0, local / wd));
    const eased = writing < 1 ? writing * writing * (3 - 2 * writing) : 1;
    inkTo(eased * count);

    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* strip band */
    const sy0 = H * 0.74, sy1 = H * 0.97, mid = (sy0 + sy1) / 2, half = (sy1 - sy0) / 2;
    ctx.fillStyle = hexA(o.paper, 1);
    ctx.fillRect(0, sy0, W, sy1 - sy0);
    ctx.fillStyle = "rgba(90,60,30,0.07)";
    ctx.fillRect(0, sy0, W, sy1 - sy0);
    ctx.fillStyle = "rgba(60,40,20,0.22)";
    ctx.fillRect(0, sy0 - 1, W, 1);
    ctx.fillRect(0, sy1, W, 1.5);
    ctx.fillStyle = "rgba(40,25,10,0.12)";
    ctx.fillRect(0, sy1 + 1.5, W, 5);
    const off = scroll % 40;
    ctx.lineWidth = 1;
    for (let x = -off; x < W; x += 8) {
      const major = Math.round((x + off + scroll) / 8) % 5 === 0;
      ctx.strokeStyle = hexA(o.trace, major ? 0.24 : 0.09);
      ctx.beginPath();
      ctx.moveTo(x, sy0 + 9);
      ctx.lineTo(x, sy1 - 9);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      const y = sy0 + 9 + ((sy1 - sy0 - 18) * i) / 6;
      ctx.strokeStyle = hexA(o.trace, i === 3 ? 0.3 : 0.1);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    /* sprocket holes and minute marks */
    ctx.fillStyle = "rgba(50,35,20,0.28)";
    const hoff = scroll % 24;
    for (let x = -hoff; x < W; x += 24) {
      ctx.beginPath();
      ctx.roundRect(x, sy0 + 3, 7, 3.5, 1.5);
      ctx.roundRect(x, sy1 - 6.5, 7, 3.5, 1.5);
      ctx.fill();
    }
    ctx.font = "500 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = hexA(o.ink, 0.5);
    const loff = scroll % 200;
    for (let x = -loff; x < W; x += 200) {
      const m = Math.floor((x + loff + scroll) / 200);
      ctx.fillText("14:" + String((m * 7) % 60).padStart(2, "0"), x + 4, sy0 + 18);
    }

    /* live trace, written by the needle at nx and carried away by the drum */
    const nx = W * 0.8;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, sy0 + 7, nx, sy1 - sy0 - 14);
    ctx.clip();
    ctx.strokeStyle = o.trace;
    ctx.lineWidth = 1.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = trace.length - 1, x = nx; i >= 0 && x > -2; i--, x -= 1) {
      const y = mid + trace[i] * half * 0.82;
      if (i === trace.length - 1) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    /* the written headline */
    ctx.globalAlpha = 1;
    ctx.drawImage(ink, 0, 0, W, H);

    /* pen position: on the lettering while writing, then down to the drum */
    let tx = nx, ty = mid + (trace.length ? trace[trace.length - 1] * half * 0.82 : 0);
    if (writing < 1 && count) {
      const i = Math.min(count - 1, Math.floor(eased * count));
      tx = path[i * 3];
      ty = path[i * 3 + 1];
    } else if (count && !reduce) {
      const d = Math.min(1, (local - wd) / 1.1);
      const e = d < 0.5 ? 2 * d * d : 1 - Math.pow(-2 * d + 2, 2) / 2;
      const lx = path[count * 3 - 3], ly = path[count * 3 - 2];
      tx = lx + (tx - lx) * e;
      ty = ly + (ty - ly) * e - Math.sin(e * Math.PI) * 30;
    }
    /* arm on a pivot at the top right */
    const pvx = W - 34, pvy = Math.max(26, H * 0.05);
    const ang = Math.atan2(ty - pvy, tx - pvx);
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(30,25,20,0.18)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(pvx + 8, pvy + 10);
    ctx.lineTo(tx + 8, ty + 10);
    ctx.stroke();
    const grd = ctx.createLinearGradient(pvx, pvy, tx, ty);
    grd.addColorStop(0, "#5d5a55");
    grd.addColorStop(0.5, "#c9c4bb");
    grd.addColorStop(1, "#77726a");
    ctx.strokeStyle = grd;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(pvx, pvy);
    ctx.lineTo(tx - Math.cos(ang) * 14, ty - Math.sin(ang) * 14);
    ctx.stroke();
    const hub = ctx.createRadialGradient(pvx - 3, pvy - 3, 1, pvx, pvy, 11);
    hub.addColorStop(0, "#f3e6c2");
    hub.addColorStop(0.6, "#b08a45");
    hub.addColorStop(1, "#5c4420");
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(pvx, pvy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2724";
    ctx.beginPath();
    ctx.arc(pvx, pvy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(tx, ty);
    ctx.rotate(ang);
    ctx.fillStyle = "#2a2724";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-16, -4.5);
    ctx.lineTo(-24, -4.5);
    ctx.lineTo(-24, 4.5);
    ctx.lineTo(-16, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = o.trace;
    ctx.fillRect(-22, -2.5, 5, 5);
    ctx.restore();
    ctx.fillStyle = hexA(o.ink, 0.9);
    ctx.beginPath();
    ctx.arc(tx, ty, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const reset = () => {
    layout();
    if (!trace.length && !reduce) {
      for (let i = 0; i < W; i++) {
        if (i % 260 === 120) energy = 0.5 + hash(i) * 0.5;
        energy *= 0.985;
        trace.push(sample(i));
      }
      energy = 0;
    }
    if (reduce) {
      inkTo(count);
      for (let i = 0; i < W; i++) {
        if (i === Math.floor(W * 0.45)) energy = 0.9;
        energy *= 0.985;
        trace.push(sample(i));
      }
    }
  };

  fit(cv, (w, h, k) => {
    W = w;
    H = h;
    K = k;
    reset();
    draw(T);
  });

  if (!reduce) {
    loop((t, dt) => {
      T = t;
      const px = 60 * o.speed * dt;
      scroll += px;
      const writing = t - cycleStart < writeDur() + 1.1;
      for (let i = 0; i < Math.max(1, Math.round(px)); i++) trace.push(writing ? sample(t) * 0.5 : sample(t));
      if (trace.length > W * 1.2) trace.splice(0, trace.length - Math.ceil(W));
      energy *= Math.pow(0.55, dt);
      if (!writing && t > nextQuake) {
        quake(0.45 + hash(t) * 0.6);
        nextQuake = t + 4 + hash(t * 2) * 6;
      }
      if (o.demo && t - cycleStart > writeDur() + 11) {
        cycleStart = t;
        layout();
      }
      magT += dt;
      if (magT > 0.25) {
        magT = 0;
        magEl.textContent = (energy * 4.2 * Math.max(0.2, o.tremor)).toFixed(1);
        latEl.textContent = Math.round(108 + energy * 260) + " ms";
      }
      draw(t);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Seismograph hero",
  group: "hero",
  summary: "A pen on a pivot arm writes the headline as one continuous seismic line, then drops to a scrolling drum and keeps recording tremors.",
  description:
    "Seismograph is a hero for monitoring, analytics and any product that listens closely. The whole section is chart paper. A stylus on a long pivot arm writes the headline in a plotter alphabet, and the ink never lifts: between letters the line drops to the baseline and runs on as a small seismic squiggle.\n\nWhen the headline is done the pen swings down to a drum strip and keeps recording. The paper scrolls with sprocket holes and minute marks, and every few seconds a tremor burst shakes the trace while a readout reports the magnitude. On the stage, sweep the pointer quickly across the drum to set off a tremor of your own.\n\nPaper, ink and trace colours are separate, so the same hero can run on cream lab paper, blueprint or night-shift black. The headline you type is redrawn in the plotter alphabet.",
  controls,
  accessibility:
    "The headline is a real h1 (visually hidden, so screen readers and search engines read it) while the plotter drawing is aria-hidden. Navigation collapses into a Menu button with aria-expanded under 820px of container width. The readout is labelled as sample readings. With reduced motion the headline and a recorded trace are shown complete and nothing moves.",
  tags: ["hero", "seismograph", "plotter", "canvas", "monitoring", "landing page"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "light",
});
