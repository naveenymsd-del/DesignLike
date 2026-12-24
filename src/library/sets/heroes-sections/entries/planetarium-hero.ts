import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "sky", label: "Sky colour", type: "color", default: "#0b1636" },
  { name: "star", label: "Star tint", type: "color", default: "#fff2d8" },
  { name: "line", label: "Constellation colour", type: "color", default: "#8fd3ff" },
  { name: "headline", label: "Headline", type: "text", default: "Plan your quarter by the stars.", maxLength: 56 },
  { name: "cta", label: "Primary button", type: "text", default: "Start charting", maxLength: 24 },
  { name: "cta2", label: "Secondary link", type: "text", default: "Take the tour", maxLength: 28 },
  { name: "motion", label: "Sky rotation", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
];

const R = ".dl-planet";

const css = `
${R} {
  --sky: #0b1636;
  --star: #fff2d8;
  --line: #8fd3ff;
  --text: color-mix(in oklab, var(--star) 88%, #fff);
  --muted: color-mix(in oklab, var(--star) 55%, var(--sky));
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  color: var(--text);
  background: color-mix(in oklab, var(--sky) 30%, #020309);
  font-family: ${FONT.sans};
  cursor: none;
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} a, ${R} button { cursor: pointer; }
${R} > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 0; }
${R} .in { position: relative; z-index: 1; width: 100%; display: flex; flex-direction: column; padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4cqi, 56px) clamp(24px, 4cqi, 56px); pointer-events: none; }
${R} .in a, ${R} .in button, ${R} .in p, ${R} .in h1 { pointer-events: auto; }
${R} .nav { position: relative; z-index: 5; display: flex; align-items: center; gap: 28px; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; font: 700 18px/1 ${FONT.display}; letter-spacing: -.02em; }
${R} .brand svg { width: 26px; height: 26px; color: var(--line); }
${R} .links { display: flex; gap: 26px; margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a { color: var(--muted); text-decoration: none; font-size: 14px; transition: color .2s; }
${R} .links a:hover { color: var(--text); }
${R} .signin { font: 500 13.5px/1 ${FONT.sans}; color: var(--text); border: 1px solid color-mix(in oklab, var(--line) 35%, transparent); background: color-mix(in oklab, var(--sky) 60%, transparent); backdrop-filter: blur(6px); border-radius: 999px; padding: 10px 16px; text-decoration: none; }
${R} .menu { display: none; margin-left: auto; font: 500 13.5px/1 ${FONT.sans}; color: var(--text); background: color-mix(in oklab, var(--sky) 60%, transparent); border: 1px solid color-mix(in oklab, var(--line) 35%, transparent); border-radius: 999px; padding: 9px 14px; }
${R} .copy { margin-top: auto; margin-bottom: auto; padding-block: clamp(24px, 5cqi, 72px) clamp(40px, 8cqi, 120px); max-width: min(560px, 52%); }
${R} .kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 18px; font-size: 13.5px; color: var(--muted); }
${R} .kicker svg { width: 14px; height: 14px; color: var(--line); }
${R} h1 { margin: 0; font-family: ${FONT.serif}; font-weight: 400; font-size: clamp(40px, 6cqi, 88px); line-height: .98; letter-spacing: -.025em; color: var(--text); text-wrap: balance; text-shadow: 0 0 40px color-mix(in oklab, var(--sky) 80%, transparent); }
${R} h1 em { font-style: italic; color: color-mix(in oklab, var(--line) 70%, #fff); }
${R} .sub { margin: 20px 0 0; max-width: 42ch; font-size: clamp(15px, 1.3cqi, 17px); line-height: 1.6; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; margin-top: 30px; }
${R} .cta { position: relative; display: inline-flex; align-items: center; gap: 10px; padding: 15px 24px; border-radius: 999px; font: 600 15px/1 ${FONT.sans}; text-decoration: none; color: #06101f; background: radial-gradient(120% 160% at 30% 0%, #fff, color-mix(in oklab, var(--line) 75%, #fff) 45%, var(--line)); box-shadow: 0 0 0 1px color-mix(in oklab, var(--line) 60%, #fff) inset, 0 0 30px -4px color-mix(in oklab, var(--line) 70%, transparent), 0 10px 30px -10px #000; transition: transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s; }
${R} .cta:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px #fff inset, 0 0 46px 0 color-mix(in oklab, var(--line) 80%, transparent), 0 10px 30px -10px #000; }
${R} .cta svg { width: 16px; height: 16px; }
${R} .ghost { display: inline-flex; align-items: center; gap: 8px; color: var(--text); text-decoration: none; font-size: 15px; }
${R} .ghost i { width: 22px; height: 22px; border-radius: 50%; border: 1px solid color-mix(in oklab, var(--line) 50%, transparent); display: grid; place-items: center; font-style: normal; }
${R} .ghost i::after { content: ""; border-left: 7px solid currentColor; border-top: 4.5px solid transparent; border-bottom: 4.5px solid transparent; margin-left: 2px; }
${R} .ghost:hover i { border-color: var(--line); box-shadow: 0 0 14px color-mix(in oklab, var(--line) 60%, transparent); }
${R} .program { position: absolute; right: clamp(18px, 4cqi, 56px); bottom: clamp(18px, 3cqi, 40px); z-index: 2; margin: 0; padding: 10px 14px 10px 12px; display: flex; align-items: center; gap: 10px; border-radius: 12px; background: color-mix(in oklab, #000 55%, transparent); border: 1px solid color-mix(in oklab, var(--line) 22%, transparent); backdrop-filter: blur(6px); font-size: 12.5px; color: var(--muted); }
${R} .program b { display: block; font: italic 400 15px/1.2 ${FONT.serif}; color: var(--text); }
${R} .program svg { width: 22px; height: 22px; color: var(--line); flex: none; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid var(--line); outline-offset: 3px; }
@container (max-width: 820px) {
  ${R} .links, ${R} .signin { display: none; }
  ${R} .menu { display: inline-block; }
  ${R} .nav.open .links { display: flex; position: absolute; top: 100%; right: 0; margin-top: 10px; flex-direction: column; gap: 14px; padding: 16px 20px; border-radius: 14px; background: color-mix(in oklab, var(--sky) 85%, #000); border: 1px solid color-mix(in oklab, var(--line) 30%, transparent); }
  ${R} .copy { max-width: none; margin-top: 8px; padding-bottom: clamp(220px, 70cqi, 340px); }
  ${R} .program { left: clamp(18px, 4cqi, 56px); right: auto; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .cta { transition: none; }
}
`;

const logo = h(
  "svg",
  { viewBox: "0 0 26 26", "aria-hidden": "true" },
  h("circle", { cx: 13, cy: 13, r: 3.2, fill: "currentColor" }),
  h("ellipse", { cx: 13, cy: 13, rx: 11, ry: 5, fill: "none", stroke: "currentColor", "stroke-width": 1.4, transform: "rotate(-25 13 13)" }),
  h("circle", { cx: 22.4, cy: 8.6, r: 1.8, fill: "currentColor" }),
);
const sparkle = h("svg", { viewBox: "0 0 14 14", "aria-hidden": "true" }, h("path", { d: "M7 0l1.6 5.4L14 7l-5.4 1.6L7 14l-1.6-5.4L0 7l5.4-1.6z", fill: "currentColor" }));
const arrow = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));
const scope = h(
  "svg",
  { viewBox: "0 0 22 22", "aria-hidden": "true" },
  h("path", { d: "M3 3l4 1 2 5-4 2zM8 6l10-3 1 4-10 3", fill: "none", stroke: "currentColor", "stroke-width": 1.4, "stroke-linejoin": "round" }),
  h("path", { d: "M10 11l-3 8M11 11l3 8", stroke: "currentColor", "stroke-width": 1.4, "stroke-linecap": "round" }),
);

export const piece: Piece = {
  key: "planetarium-hero",
  component: "PlanetariumHero",
  root: "dl-planet",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "planet-title" }),
  css,
  vars: (v) => ({
    "--sky": color(v, "sky", "#0b1636"),
    "--star": color(v, "star", "#fff2d8"),
    "--line": color(v, "line", "#8fd3ff"),
  }),
  markup: (v) => {
    const words = str(v, "headline", "Plan your quarter by the stars.").trim().split(/\s+/).filter(Boolean);
    const tail = words.length > 2 ? words.splice(words.length - 2, 2) : [];
    return [
      h("canvas", { "aria-hidden": "true" }),
      h(
        "div",
        { class: "in" },
        h(
          "nav",
          { class: "nav", "aria-label": "Main" },
          h("a", { class: "brand", href: "#" }, logo, "Orrery"),
          h(
            "ul",
            { class: "links", id: "planet-links" },
            ["Product", "Teams", "Pricing", "Star charts"].map((l) => h("li", null, h("a", { href: "#" }, l))),
          ),
          h("a", { class: "signin", href: "#" }, "Sign in"),
          h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "planet-links" }, "Menu"),
        ),
        h(
          "div",
          { class: "copy" },
          h("p", { class: "kicker" }, sparkle, "Team calendars, mapped like the night sky"),
          h("h1", { id: "planet-title" }, words.join(" "), tail.length ? [" ", h("em", null, tail.join(" "))] : null),
          h(
            "p",
            { class: "sub" },
            "Orrery lays every deadline, launch and day off across one shared sky, so the whole team can see what is rising next.",
          ),
          h(
            "div",
            { class: "ctas" },
            h("a", { class: "cta", href: "#" }, str(v, "cta", "Start charting"), arrow),
            h("a", { class: "ghost", href: "#" }, h("i", { "aria-hidden": "true" }), str(v, "cta2", "Take the tour")),
          ),
        ),
      ),
      h("p", { class: "program", "aria-hidden": "true" }, scope, h("span", null, "Now projecting", h("b", { class: "now" }, "The Shared Calendar"))),
    ];
  },
  opts: (v) => ({
    sky: color(v, "sky", "#0b1636"),
    star: color(v, "star", "#fff2d8"),
    line: color(v, "line", "#8fd3ff"),
    motion: num(v, "motion", 1),
  }),
  optsType: "{ sky: string; star: string; line: string; motion: number; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  const cv = root.querySelector(":scope > canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const now = $(".now");
  const nav = $(".nav");
  const menu = $(".menu");
  on(menu, "click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  });

  const rgb = (hex«: string») => {
    let s = hex.slice(1);
    if (s.length === 3) s = s.split("").map((c) => c + c).join("");
    const n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgba = (hex«: string», a«: number») => {
    const c = rgb(hex);
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")";
  };
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  /* Star catalogue in polar coordinates around the celestial pole, in units of dome radius. */
  const N = 1400;
  const stars«: number[]» = [];
  for (let i = 0; i < N; i++) {
    const r = 1.9 * Math.sqrt(rand());
    const a = rand() * Math.PI * 2;
    const m = Math.pow(rand(), 6);
    stars.push(r, a, m, rand() * 6.28, 0.6 + rand() * 2.4);
  }
  /* the Milky Way: a dense band of faint stars */
  const band«: number[]» = [];
  for (let i = 0; i < 1600; i++) {
    const u = rand() * Math.PI * 2;
    const off = (rand() + rand() + rand() - 1.5) * 0.12;
    const r = 0.95 + Math.sin(u * 2) * 0.25 + off;
    band.push(r, u, Math.pow(rand(), 3) * 0.5);
  }

  /* Product constellations: points in a unit box and the lines between them. */
  «type Shape = { name: string; pts: number[][]; edges: number[][] };»
  const SHAPES«: Shape[]» = [
    { name: "The Shared Calendar", pts: [[0, 0.12], [1, 0.12], [1, 0.9], [0, 0.9], [0, 0.34], [1, 0.34], [0.26, 0], [0.26, 0.22], [0.74, 0], [0.74, 0.22], [0.5, 0.74], [0.6, 0.84], [0.8, 0.52], [0.22, 0.52], [0.22, 0.72]],
      edges: [[6, 7], [8, 9], [0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [10, 11], [11, 12]] },
    { name: "The Message", pts: [[0.1, 0], [0.9, 0], [1, 0.12], [1, 0.58], [0.9, 0.7], [0.42, 0.7], [0.16, 0.94], [0.24, 0.7], [0.1, 0.7], [0, 0.58], [0, 0.12], [0.28, 0.35], [0.5, 0.35], [0.72, 0.35]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0]] },
    { name: "The Launch", pts: [[0.5, 0], [0.66, 0.2], [0.66, 0.64], [0.84, 0.86], [0.62, 0.78], [0.5, 0.9], [0.38, 0.78], [0.16, 0.86], [0.34, 0.64], [0.34, 0.2], [0.5, 0.38], [0.5, 1.02], [0.44, 1.1]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [5, 11]] },
  ];

  let W = 1, H = 1, K = 1;
  let cx = 0, cy = 0, Rd = 1, px = 0, py = 0;
  const geom = () => {
    Rd = Math.max(W * 0.62, H * 1.02);
    cx = W * 0.56;
    cy = H + Rd * 0.12;
    px = cx + Rd * 0.12;
    py = cy - Rd * 0.86;
  };

  /* pointer: a presenter's laser */
  const laser = { x: 0, y: 0, on: false, trail: [] «as number[][]» };
  let parX = 0, parY = 0;
  on(root, "pointermove", (e«: PointerEvent») => {
    if (o.demo) return;
    const r = root.getBoundingClientRect();
    const sx = root.offsetWidth / (r.width || 1);
    laser.x = (e.clientX - r.left) * sx;
    laser.y = (e.clientY - r.top) * sx;
    laser.on = true;
  });
  on(root, "pointerleave", () => {
    laser.on = false;
  });

  let rot = 0, T = 0;
  let cur = -1, curStart = 0;
  let placed«: number[][]» = [];
  const SHOW = 10;

  const toSky = (x«: number», y«: number») => {
    const dx = x - px, dy = (y - py) / 0.9;
    return [Math.hypot(dx, dy) / Rd, Math.atan2(dy, dx) - rot];
  };
  const toScreen = (r«: number», a«: number») => [px + parX + Math.cos(a + rot) * r * Rd, py + parY + Math.sin(a + rot) * r * Rd * 0.9];

  const place = (i«: number») => {
    cur = i;
    const narrow = W < 820;
    const size = narrow ? Math.min(W * 0.46, H * 0.3) : Math.min(W * 0.2, H * 0.4);
    const ax = narrow ? W * 0.62 : W * 0.74, ay = narrow ? H * 0.76 : H * 0.42;
    placed = SHAPES[i].pts.map((p) => toSky(ax + (p[0] - 0.5) * size, ay + (p[1] - 0.5) * size));
    now.textContent = SHAPES[i].name;
  };

  function draw(t«: number», dt«: number») {
    const star = o.star, line = o.line;
    ctx.setTransform(K, 0, 0, K, 0, 0);
    /* auditorium wall */
    ctx.fillStyle = "#020309";
    ctx.fillRect(0, 0, W, H);
    /* dome */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, Rd, 0, Math.PI * 2);
    ctx.clip();
    const g = ctx.createRadialGradient(cx, cy - Rd * 0.2, Rd * 0.1, cx, cy, Rd);
    g.addColorStop(0, rgba(o.sky, 1));
    g.addColorStop(0.75, rgba(o.sky, 1));
    g.addColorStop(1, "rgba(2,3,9,1)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const hz = ctx.createLinearGradient(0, H * 0.55, 0, H);
    hz.addColorStop(0, "rgba(255,170,110,0)");
    hz.addColorStop(1, "rgba(255,170,110,0.08)");
    ctx.fillStyle = hz;
    ctx.fillRect(0, 0, W, H);
    /* dome panel seams */
    ctx.strokeStyle = "rgba(255,255,255,0.025)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, Rd * (i / 6), Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 1; i < 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * Rd, cy + Math.sin(a) * Rd);
      ctx.stroke();
    }

    /* Milky Way glow and dust */
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 26; i++) {
      const u = (i / 26) * Math.PI * 2;
      const p = toScreen(0.95 + Math.sin(u * 2) * 0.25, u);
      const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], Rd * 0.22);
      gr.addColorStop(0, rgba(star, 0.05));
      gr.addColorStop(1, rgba(star, 0));
      ctx.fillStyle = gr;
      ctx.fillRect(p[0] - Rd * 0.22, p[1] - Rd * 0.22, Rd * 0.44, Rd * 0.44);
    }
    ctx.fillStyle = rgba(star, 0.5);
    for (let i = 0; i < band.length; i += 3) {
      const p = toScreen(band[i], band[i + 1]);
      if (p[1] > H || p[0] < -2 || p[0] > W + 2 || p[1] < -2) continue;
      ctx.globalAlpha = band[i + 2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    /* stars */
    for (let i = 0; i < stars.length; i += 5) {
      const p = toScreen(stars[i], stars[i + 1]);
      if (p[1] > H || p[0] < -4 || p[0] > W + 4 || p[1] < -4) continue;
      const m = stars[i + 2];
      const tw = reduce ? 1 : 0.7 + 0.3 * Math.sin(t * stars[i + 4] + stars[i + 3]);
      ctx.globalAlpha = Math.min(1, (0.25 + m * 0.9) * tw);
      ctx.fillStyle = star;
      const s = 0.7 + m * 2.2;
      if (m > 0.35) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], s, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha *= 0.25;
        ctx.beginPath();
        ctx.arc(p[0], p[1], s * 3, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
    }
    ctx.globalAlpha = 1;

    /* the current constellation */
    if (cur >= 0) {
      const sh = SHAPES[cur];
      const age = reduce ? 6 : t - curStart;
      const fade = reduce ? 1 : Math.min(1, age / 0.8) * (1 - Math.min(1, Math.max(0, (age - (SHOW - 1.6)) / 1.4)));
      const pts = placed.map((p) => toScreen(p[0], p[1]));
      const per = 3.2 / sh.edges.length;
      let tip«: number[] | null» = null;
      ctx.lineCap = "round";
      sh.edges.forEach((e, i) => {
        const p = Math.min(1, Math.max(0, (age - 0.8 - i * per) / per));
        if (p <= 0) return;
        const a = pts[e[0]], b = pts[e[1]];
        const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p;
        if (p < 1) tip = [x, y];
        ctx.strokeStyle = rgba(line, 0.16 * fade);
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.strokeStyle = rgba(line, 0.85 * fade);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
      pts.forEach((p, i) => {
        const b = Math.min(1, age * 1.5 - i * 0.05);
        if (b <= 0) return;
        ctx.globalAlpha = fade * b;
        ctx.fillStyle = star;
        ctx.beginPath();
        ctx.arc(p[0], p[1], 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(star, 0.5);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p[0] - 7, p[1]);
        ctx.lineTo(p[0] + 7, p[1]);
        ctx.moveTo(p[0], p[1] - 7);
        ctx.lineTo(p[0], p[1] + 7);
        ctx.stroke();
        const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 12);
        gr.addColorStop(0, rgba(line, 0.35));
        gr.addColorStop(1, rgba(line, 0));
        ctx.fillStyle = gr;
        ctx.fillRect(p[0] - 12, p[1] - 12, 24, 24);
      });
      ctx.globalAlpha = 1;
      /* label, set like a star atlas */
      const la = fade * Math.min(1, Math.max(0, (age - 3.6) / 1));
      if (la > 0) {
        let minX = 1e9, maxY = -1e9;
        pts.forEach((p) => {
          minX = Math.min(minX, p[0]);
          maxY = Math.max(maxY, p[1]);
        });
        ctx.globalAlpha = la;
        ctx.fillStyle = rgba(line, 0.95);
        ctx.font = "italic 400 " + Math.round(Math.max(14, W * 0.014)) + "px Iowan Old Style, Palatino, Georgia, serif";
        ctx.fillText(sh.name, minX, maxY + 30);
        ctx.globalAlpha = 1;
      }
      if (o.demo && tip) {
        const tp = tip «as unknown as number[]»;
        laser.x = tp[0];
        laser.y = tp[1];
        laser.on = true;
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();

    /* light from the star ball */
    const bx = cx - W * 0.06, by = H - Math.min(H * 0.17, 120);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(rot * 3 + i) * 0.05;
      const len = H * 0.9;
      const gr = ctx.createLinearGradient(bx, by, bx + Math.cos(a) * len, by + Math.sin(a) * len);
      gr.addColorStop(0, rgba(star, 0.06));
      gr.addColorStop(1, rgba(star, 0));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.05) * len, by + Math.sin(a - 0.05) * len);
      ctx.lineTo(bx + Math.cos(a + 0.05) * len, by + Math.sin(a + 0.05) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    /* the audience: rows of seats with a few heads, rim-lit by the dome */
    const unit = Math.max(0.7, Math.min(1.3, W / 1200));
    for (let row = 0; row < 3; row++) {
      const yb = H - row * 34 * unit + 6;
      const rr = W * 2.2;
      const ccy = yb + rr - 40 * unit;
      const n = Math.ceil(W / (34 * unit)) + 4;
      for (let i = -2; i < n; i++) {
        const x = i * 34 * unit + (row % 2) * 17 * unit;
        const dx = x - cx;
        const y = ccy - Math.sqrt(Math.max(0, rr * rr - dx * dx));
        const sw = 28 * unit, shh = (30 + row * 4) * unit;
        ctx.fillStyle = "#030308";
        ctx.beginPath();
        ctx.roundRect(x - sw / 2, y - shh * 0.4, sw, shh + 40, 8 * unit);
        ctx.fill();
        ctx.strokeStyle = rgba(o.sky, 0.9);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - sw / 2 + 5, y - shh * 0.4);
        ctx.lineTo(x + sw / 2 - 5, y - shh * 0.4);
        ctx.stroke();
        const hsh = Math.sin(i * 12.9 + row * 78.2) * 43758.5;
        if (hsh - Math.floor(hsh) > 0.62) {
          ctx.fillStyle = "#04050b";
          ctx.beginPath();
          ctx.ellipse(x, y - shh * 0.62, 8.5 * unit, 10.5 * unit, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    /* star ball projector */
    ctx.fillStyle = "#05060c";
    ctx.beginPath();
    ctx.moveTo(bx - 14, H);
    ctx.lineTo(bx - 6, by + 10);
    ctx.lineTo(bx + 6, by + 10);
    ctx.lineTo(bx + 14, H);
    ctx.fill();
    const br = 15 * unit;
    const sg = ctx.createRadialGradient(bx - br * 0.4, by - br * 0.4, 1, bx, by, br);
    sg.addColorStop(0, "#3a3f52");
    sg.addColorStop(1, "#07080e");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(star, 0.9);
    for (let i = 0; i < 9; i++) {
      const a = rot * 4 + i * 0.7;
      const lx = bx + Math.cos(a) * br * 0.7, ly = by + Math.sin(a * 1.3) * br * 0.55;
      if (Math.cos(a) > -0.2) ctx.fillRect(lx - 0.8, ly - 0.8, 1.6, 1.6);
    }

    /* laser pointer with a short trail */
    if (laser.on && !reduce) {
      laser.trail.push([laser.x, laser.y]);
      if (laser.trail.length > 14) laser.trail.shift();
      ctx.globalCompositeOperation = "lighter";
      laser.trail.forEach((p, i) => {
        ctx.fillStyle = "rgba(80,255,120," + ((i / laser.trail.length) * 0.18).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p[0], p[1], 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      const lg = ctx.createRadialGradient(laser.x, laser.y, 0, laser.x, laser.y, 16);
      lg.addColorStop(0, "rgba(220,255,225,1)");
      lg.addColorStop(0.18, "rgba(90,255,130,0.9)");
      lg.addColorStop(1, "rgba(40,255,90,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(laser.x - 16, laser.y - 16, 32, 32);
      ctx.globalCompositeOperation = "source-over";
    } else laser.trail.length = 0;
    void dt;
  }

  fit(cv, (w, h, k) => {
    W = w;
    H = h;
    K = k;
    geom();
    place(cur < 0 ? 0 : cur);
    draw(T, 0);
  });

  if (!reduce) {
    curStart = 0;
    loop((t, dt) => {
      T = t;
      rot += dt * 0.012 * o.motion;
      const tx = laser.on && !o.demo ? (laser.x - W / 2) * -0.012 : 0, ty = laser.on && !o.demo ? (laser.y - H / 2) * -0.012 : 0;
      parX += (tx - parX) * Math.min(1, dt * 3);
      parY += (ty - parY) * Math.min(1, dt * 3);
      if (t - curStart > SHOW) {
        curStart = t;
        place((cur + 1) % SHAPES.length);
      }
      draw(t, dt);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Planetarium hero",
  group: "hero",
  summary: "A dome star projection turns slowly overhead while constellations join, line by line, into the shapes of your product.",
  description:
    "Planetarium puts your landing page under a dome. A star ball projector glows between rows of seats, the Milky Way and a thousand twinkling stars turn slowly around the pole, and faint panel seams give the dome its curve.\n\nEvery ten seconds a new constellation is traced across the sky, star by star and line by line, into one of your product's shapes: a shared calendar, a message, a launch. A star-atlas label names it, and a caption reports what is being projected. On the stage your pointer becomes a presenter's green laser, and the sky leans gently away from it.\n\nSky, star tint and constellation colour are separate controls, and the sky rotation speed can be slowed to stillness.",
  controls,
  accessibility:
    "The headline is a real h1 and all copy, navigation and buttons are live markup above an aria-hidden canvas. Navigation collapses into a Menu button with aria-expanded under 820px of container width. The cursor is hidden only over the sky; links and buttons keep the pointer cursor and visible focus rings. With reduced motion the sky holds still with one constellation fully drawn.",
  tags: ["hero", "planetarium", "stars", "constellation", "canvas", "space", "landing page"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "dark",
});
