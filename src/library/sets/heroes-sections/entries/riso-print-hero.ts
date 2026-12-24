import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "paper", label: "Paper stock", type: "color", default: "#f1e9da" },
  { name: "inkA", label: "First ink", type: "color", default: "#ee4d3b" },
  { name: "inkB", label: "Second ink", type: "color", default: "#1f6c8a" },
  { name: "headline", label: "Headline", type: "text", default: "Print it loud. Print it twice.", maxLength: 48 },
  { name: "cta", label: "Primary button", type: "text", default: "Order a test print", maxLength: 24 },
  { name: "cta2", label: "Secondary link", type: "text", default: "See the paper stocks", maxLength: 28 },
  { name: "drift", label: "Misregistration", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.5, step: 0.1, default: 1 },
];

const R = ".dl-riso";

/* Noise used as an ink mask: mostly solid, with tiny gaps where the ink skipped. */
const INK_MASK = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='2' seed='9' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.75'/></filter><rect width='100%' height='100%' filter='url(%23m)'/></svg>")`;

const css = `
${R} {
  --paper: #f1e9da;
  --a: #ee4d3b;
  --b: #1f6c8a;
  --mx: 0px;
  --my: 0px;
  --mr: 0deg;
  --ink: color-mix(in oklab, var(--b) 55%, #121212);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  color: var(--ink);
  font-family: ${FONT.sans};
  background: var(--paper);
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: .55;
  mix-blend-mode: multiply;
  background:
    radial-gradient(120% 90% at 30% 20%, transparent 55%, color-mix(in oklab, var(--paper) 80%, #8a7357) 100%),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.02 .6' numOctaves='3' seed='3'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .48  0 0 0 0 .38  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23f)'/></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='1' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .18 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>");
}
${R} .in { position: relative; width: 100%; display: flex; flex-direction: column; padding: clamp(16px, 2.6cqi, 30px) clamp(18px, 4.4cqi, 60px) clamp(24px, 4cqi, 52px); }
${R} .a, ${R} .b { mix-blend-mode: multiply; -webkit-mask-image: ${INK_MASK}; mask-image: ${INK_MASK}; }
${R} .b { transform: translate(var(--mx), var(--my)) rotate(var(--mr)); }
${R} .nav { display: flex; align-items: center; gap: 26px; position: relative; z-index: 3; }
${R} .brand { position: relative; display: inline-flex; align-items: center; gap: 10px; text-decoration: none; font: 800 19px/1 ${FONT.display}; letter-spacing: -.03em; color: var(--a); }
${R} .brand .dot { width: 22px; height: 22px; border-radius: 50%; background: var(--b); mix-blend-mode: multiply; transform: translate(var(--mx), var(--my)); }
${R} .brand .dot + .dot { position: absolute; left: 9px; background: var(--a); transform: none; }
${R} .links { display: flex; gap: 24px; margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a { color: var(--ink); text-decoration: none; font-size: 14px; background: linear-gradient(var(--a), var(--a)) 0 100% / 0 2px no-repeat; transition: background-size .35s cubic-bezier(.2,.8,.2,1); padding-bottom: 3px; }
${R} .links a:hover { background-size: 100% 2px; }
${R} .menu { display: none; margin-left: auto; font: 600 14px/1 ${FONT.sans}; color: var(--paper); background: var(--b); border: 0; padding: 10px 14px; cursor: pointer; }
${R} .grid { flex: 1; display: grid; grid-template-columns: minmax(0, 6.2fr) minmax(0, 4.8fr); gap: clamp(20px, 3.6cqi, 56px); align-items: center; padding-top: clamp(16px, 2.6cqi, 34px); }
${R} .tag { display: inline-flex; gap: 10px; align-items: center; margin: 0 0 18px; font-size: 13.5px; color: var(--ink); }
${R} .tag span { display: inline-block; padding: 5px 9px; background: var(--a); color: var(--paper); font-weight: 600; transform: rotate(-2deg); }
${R} .title { position: relative; margin: 0; font: 800 clamp(42px, 7.3cqi, 108px)/.88 ${FONT.display}; letter-spacing: -.045em; text-wrap: balance; }
${R} .title .a { position: relative; display: block; color: var(--a); }
${R} .title .b { position: absolute; inset: 0; display: block; color: transparent; background: radial-gradient(circle, var(--b) 38%, transparent 41%) 0 0 / 5px 5px; -webkit-background-clip: text; background-clip: text; translate: .07em .06em; }
${R} .sub { margin: 24px 0 0; max-width: 42ch; font-size: clamp(15px, 1.35cqi, 17.5px); line-height: 1.6; color: color-mix(in oklab, var(--ink) 82%, var(--paper)); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-top: 30px; }
${R} .cta { position: relative; display: inline-block; padding: 17px 24px; text-decoration: none; font: 700 15px/1 ${FONT.sans}; color: var(--paper); isolation: isolate; }
${R} .cta::before, ${R} .cta::after { content: ""; position: absolute; inset: 0; z-index: -1; mix-blend-mode: multiply; -webkit-mask-image: ${INK_MASK}; mask-image: ${INK_MASK}; transition: transform .55s cubic-bezier(.3,1.7,.45,1); }
${R} .cta::before { background: radial-gradient(circle, var(--b) 40%, transparent 44%) 0 0 / 4px 4px; transform: translate(6px, 6px); }
${R} .cta::after { background: var(--a); mix-blend-mode: normal; }
${R} .cta:hover::before { transform: translate(-4px, 8px) rotate(-1.5deg); }
${R} .cta:hover::after { transform: translate(2px, -2px); }
${R} .ghost { color: var(--ink); font-size: 15px; text-decoration: underline wavy color-mix(in oklab, var(--b) 60%, transparent); text-underline-offset: 6px; }
${R} .ghost:hover { text-decoration-color: var(--a); }
${R} .art { position: relative; aspect-ratio: 1; width: 100%; }
${R} .art canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
${R} .stamp { position: absolute; left: -2%; top: -4%; width: 22%; aspect-ratio: 1; display: grid; place-items: center; text-align: center; border-radius: 50%; color: var(--a); font: 800 clamp(10px, 1.1cqi, 13px)/1.15 ${FONT.display}; letter-spacing: .02em; border: 2px solid currentColor; transform: rotate(-12deg); mix-blend-mode: multiply; }
${R} .stamp span { display: block; font-size: 2.1em; letter-spacing: -.04em; }
${R} .reg { position: absolute; width: 22px; height: 22px; pointer-events: none; }
${R} .reg svg { position: absolute; inset: 0; }
${R} .reg .b { transform: translate(calc(var(--mx) * 1.4), calc(var(--my) * 1.4)); }
${R} .reg.tl { left: 12px; top: 12px; } ${R} .reg.tr { right: 12px; top: 12px; } ${R} .reg.bl { left: 12px; bottom: 12px; } ${R} .reg.br { right: 12px; bottom: 12px; }
${R} .again { position: absolute; right: clamp(18px, 4.4cqi, 60px); bottom: 14px; font: 600 12.5px/1 ${FONT.sans}; color: var(--ink); background: color-mix(in oklab, var(--paper) 70%, #fff); border: 1px solid color-mix(in oklab, var(--ink) 25%, transparent); padding: 9px 13px; cursor: pointer; z-index: 3; }
${R} .again:hover { border-color: var(--a); color: var(--a); }
${R} .hint { position: absolute; left: clamp(18px, 4.4cqi, 60px); bottom: 14px; margin: 0; font-size: 12px; color: color-mix(in oklab, var(--ink) 60%, var(--paper)); }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid var(--b); outline-offset: 3px; }
@container (max-width: 820px) {
  ${R} .grid { grid-template-columns: 1fr; }
  ${R} .art { max-width: 520px; width: 100%; justify-self: center; aspect-ratio: 1.25; }
  ${R} .links { display: none; }
  ${R} .menu { display: inline-block; }
  ${R} .nav.open .links { display: flex; position: absolute; top: 100%; right: 0; margin-top: 10px; flex-direction: column; gap: 14px; padding: 16px 20px; background: var(--paper); box-shadow: 6px 6px 0 var(--b); border: 1px solid var(--ink); }
  ${R} .hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .cta::before, ${R} .cta::after, ${R} .links a { transition: none; }
}
`;

const reg = (cls: string) =>
  h(
    "span",
    { class: `reg ${cls}`, "aria-hidden": "true" },
    ["a", "b"].map((ink) =>
      h(
        "svg",
        { class: ink, viewBox: "0 0 22 22" },
        h("circle", { cx: 11, cy: 11, r: 6, fill: "none", stroke: `var(--${ink})`, "stroke-width": 1.4 }),
        h("path", { d: "M11 0v22M0 11h22", stroke: `var(--${ink})`, "stroke-width": 1.4 }),
      ),
    ),
  );

export const piece: Piece = {
  key: "riso-print-hero",
  component: "RisoPrintHero",
  root: "dl-riso",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "riso-title" }),
  css,
  vars: (v) => ({
    "--paper": color(v, "paper", "#f1e9da"),
    "--a": color(v, "inkA", "#ee4d3b"),
    "--b": color(v, "inkB", "#1f6c8a"),
  }),
  markup: (v) => {
    const headline = str(v, "headline", "Print it loud. Print it twice.");
    return [
      reg("tl"),
      reg("tr"),
      reg("bl"),
      reg("br"),
      h(
        "div",
        { class: "in" },
        h(
          "nav",
          { class: "nav", "aria-label": "Main" },
          h("a", { class: "brand", href: "#" }, h("span", { class: "dot", "aria-hidden": "true" }), h("span", { class: "dot", "aria-hidden": "true" }), "Duplo Press"),
          h(
            "ul",
            { class: "links", id: "riso-links" },
            ["Inks", "Paper", "Studio", "Orders"].map((l) => h("li", null, h("a", { href: "#" }, l))),
          ),
          h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "riso-links" }, "Menu"),
        ),
        h(
          "div",
          { class: "grid" },
          h(
            "div",
            null,
            h("p", { class: "tag" }, h("span", null, "Two inks"), "Risograph studio, short runs from 50 copies"),
            h(
              "h1",
              { class: "title", id: "riso-title" },
              h("span", { class: "a" }, headline),
              h("span", { class: "b", "aria-hidden": "true" }, headline),
            ),
            h(
              "p",
              { class: "sub" },
              "Duplo Press prints zines, posters and packaging inserts on soy ink and recycled stock. Every sheet comes out a little different, and that is the point.",
            ),
            h(
              "div",
              { class: "ctas" },
              h("a", { class: "cta", href: "#" }, str(v, "cta", "Order a test print")),
              h("a", { class: "ghost", href: "#" }, str(v, "cta2", "See the paper stocks")),
            ),
          ),
          h(
            "div",
            { class: "art", "aria-hidden": "true" },
            h("canvas", { class: "a", "data-ink": "a" }),
            h("canvas", { class: "b", "data-ink": "b" }),
            h("p", { class: "stamp" }, "Printed in", h("span", null, "2"), "colours"),
          ),
        ),
      ),
      h("p", { class: "hint", "aria-hidden": "true" }, "Move the pointer to knock the drum out of register"),
      h("button", { class: "again", type: "button" }, "Print another pass"),
      h("p", { class: "sr", "aria-live": "polite" }),
    ];
  },
  opts: (v) => ({
    drift: num(v, "drift", 0.55),
    motion: num(v, "motion", 1),
    inkA: color(v, "inkA", "#ee4d3b"),
    inkB: color(v, "inkB", "#1f6c8a"),
  }),
  optsType: "{ drift: number; motion: number; inkA: string; inkB: string; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  const nav = $(".nav");
  const menu = $(".menu");
  const live = $("[aria-live]");
  on(menu, "click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  });

  /* ---- halftone artwork: each ink is a density field screened at its own angle */
  const clamp = (x«: number») => Math.max(0, Math.min(1, x));
  const sm = (a«: number», b«: number», x«: number») => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const hill = (u«: number», v«: number», base«: number», amp«: number», freq«: number», ph«: number») => v > base + amp * Math.sin(u * freq + ph) ? 1 : 0;
  /* the screen fades out towards the sheet edge instead of stopping at a hard crop */
  const edge = (u«: number», v«: number») => sm(0, 0.16, u) * sm(1, 0.84, u) * sm(1, 0.86, v);
  const density = (ink«: string», u«: number», v«: number») => {
    const dx = u - 0.58, dy = v - 0.36, r = Math.sqrt(dx * dx + dy * dy);
    if (ink === "a") {
      const sun = r < 0.25 ? 0.35 + 0.65 * (1 - r / 0.25) : 0;
      const field = hill(u, v, 0.74, 0.05, 7, 1.2) * (0.25 + 0.5 * sm(0.74, 1, v));
      const ray = r > 0.29 && r < 0.42 && Math.sin(Math.atan2(dy, dx) * 14) > 0.55 ? 0.85 : 0;
      return Math.max(sun, field * edge(u, v), ray * sm(0.42, 0.3, r));
    }
    const h1 = hill(u, v, 0.58, 0.07, 5.2, 0.3) * 0.55;
    const h2 = hill(u, v, 0.68, 0.06, 4, 2.4) * 0.85;
    const h3 = hill(u, v, 0.82, 0.04, 9, 0.8);
    const shade = r < 0.25 ? sm(0.05, 0.25, dx + dy * 0.5 + 0.12) * 0.55 : 0;
    return Math.max(h1, h2, h3, shade) * edge(u, v);
  };
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const paint = (cv«: HTMLCanvasElement», ink«: string») => {
    fit(cv, (w, h, k) => {
      const g = cv.getContext("2d")«!»;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = ink === "a" ? o.inkA : o.inkB;
      const cell = Math.max(4, Math.min(w, h) / 70);
      const ang = ((ink === "a" ? 15 : 75) * Math.PI) / 180;
      const cs = Math.cos(ang), sn = Math.sin(ang);
      const span = Math.hypot(w, h);
      for (let i = -span; i < span; i += cell) {
        for (let j = -span; j < span; j += cell) {
          const x = w / 2 + i * cs - j * sn, y = h / 2 + i * sn + j * cs;
          if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue;
          const d = density(ink, x / w, y / h);
          if (d <= 0.02) continue;
          const rr = cell * 0.56 * Math.sqrt(d) * (0.92 + rnd() * 0.16);
          g.beginPath();
          g.arc(x, y, rr, 0, Math.PI * 2);
          g.fill();
        }
      }
      /* ink starvation: a few pale streaks along the feed direction */
      g.globalCompositeOperation = "destination-out";
      for (let s = 0; s < 5; s++) {
        const x = rnd() * w;
        const grd = g.createLinearGradient(x - 6, 0, x + 6, 0);
        grd.addColorStop(0, "rgba(0,0,0,0)");
        grd.addColorStop(0.5, "rgba(0,0,0,0.35)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.fillRect(x - 6, 0, 12, h);
      }
      g.globalCompositeOperation = "source-over";
    });
  };
  $$("canvas").forEach((cv) => paint(cv «as HTMLCanvasElement», cv.dataset.ink || "a"));

  /* ---- registration: the second ink rides a spring towards a near-perfect fit */
  const st = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
  const residual = { x: 1.2, y: -0.8, r: 0.12 };
  const knock = () => {
    const m = 0.4 + o.drift * 1.6;
    st.x = (rnd() > 0.5 ? 1 : -1) * (18 + rnd() * 14) * m;
    st.y = (rnd() > 0.5 ? 1 : -1) * (8 + rnd() * 10) * m;
    st.r = (rnd() - 0.5) * 3 * m;
  };
  const apply = () => {
    root.style.setProperty("--mx", st.x.toFixed(2) + "px");
    root.style.setProperty("--my", st.y.toFixed(2) + "px");
    root.style.setProperty("--mr", st.r.toFixed(3) + "deg");
  };
  const ptr = { x: 0, y: 0, on: false };
  on(root, "pointermove", (e«: PointerEvent») => {
    const r = root.getBoundingClientRect();
    ptr.x = (e.clientX - r.left) / r.width - 0.5;
    ptr.y = (e.clientY - r.top) / r.height - 0.5;
    ptr.on = true;
  });
  on(root, "pointerleave", () => {
    ptr.on = false;
  });
  on($(".again"), "click", () => {
    knock();
    live.textContent = "New pass printed.";
    if (reduce) {
      st.x = residual.x;
      st.y = residual.y;
      st.r = residual.r;
      apply();
    }
  });

  if (reduce) {
    st.x = residual.x * (0.5 + o.drift);
    st.y = residual.y * (0.5 + o.drift);
    st.r = residual.r;
    apply();
    return () => cleanups.forEach((f) => f());
  }
  knock();
  apply();
  let wait = 0.35, next = 7;
  loop((t, dt) => {
    if (wait > 0) {
      wait -= dt;
      return;
    }
    const m = Math.max(0.05, o.motion);
    const drift = 0.5 + o.drift;
    const live = !o.demo && ptr.on;
    const tx = residual.x * drift + (live ? ptr.x * 14 * o.drift : 0);
    const ty = residual.y * drift + (live ? ptr.y * 10 * o.drift : 0);
    const tr = residual.r * drift + (live ? ptr.x * 0.8 * o.drift : 0);
    const k = 70 * m, c = 7 * Math.sqrt(m);
    st.vx += (k * (tx - st.x) - c * st.vx) * dt;
    st.vy += (k * (ty - st.y) - c * st.vy) * dt;
    st.vr += (k * (tr - st.r) - c * st.vr) * dt;
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.r += st.vr * dt;
    apply();
    if (o.demo && t > next) {
      next = t + 6.5;
      knock();
    }
  });
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Riso print hero",
  group: "hero",
  summary: "A two-ink risograph poster as a hero: halftone art and type print slightly out of register, then spring into place.",
  description:
    "Riso print turns a landing page hero into a sheet straight off a stencil duplicator. Two inks, a warm red and a deep teal, overprint on uncoated stock: the illustration is a real halftone screened at a different angle for each ink, with the slight ink starvation streaks you see on short runs, and the headline carries a dotted second-colour shadow.\n\nOn load the second drum is visibly out of register, as if the sheet had just come off the press, then it springs into place with a small overshoot and settles a hair off true, the way real riso prints do. Registration marks in all four corners show it happening. Move the pointer and the drum drifts with you; press Print another pass for a fresh misregistration.\n\nPaper and both inks are yours, so the same hero can print in fluorescent pink and yellow, or in a single brand colour over black.",
  controls,
  accessibility:
    "The headline is a real h1 (the dotted second-ink copy is aria-hidden) and the artwork canvases are decorative. Print another pass is a real button and announces the new pass in a polite live region. The navigation collapses into a Menu button with aria-expanded. With reduced motion the sheet shows its final, near-registered print with no movement.",
  tags: ["hero", "risograph", "halftone", "print", "editorial", "landing page"],
  tier: "free",
  tone: "light",
});
