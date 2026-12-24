import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, mix, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "name", label: "Name", type: "text", default: "Lumi", maxLength: 24 },
  { name: "bio", label: "Bio", type: "text", default: "Night-market regular. Collects moths, warms cold hands, and has never once blown out in the rain.", maxLength: 140 },
  { name: "lantern", label: "Paper colour", type: "color", default: "#c8402c" },
  { name: "glow", label: "Candle glow", type: "color", default: "#ffbf5e" },
  { name: "backdrop", label: "Night sky", type: "color", default: "#121b2e" },
  { name: "blink", label: "Blinks per 10 s", type: "range", min: 1, max: 6, step: 0.5, default: 3 },
  { name: "flicker", label: "Flicker", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
];

const CX = 110;
const CY = 150;
const RX = 76;
const RY = 82;
const stop = (offset: string, v: string, op?: number): Kid =>
  h("stop", { offset, style: `stop-color: ${v}${op !== undefined ? `; stop-opacity: ${op}` : ""}` });

function ribs(): Kid[] {
  const out: Kid[] = [];
  for (let i = -4; i <= 4; i++) {
    const th = (i / 5) * (Math.PI / 2);
    const y = +(CY + RY * Math.sin(th)).toFixed(1);
    const hw = +(RX * Math.cos(th)).toFixed(1);
    const bulge = +(6 * Math.cos(th)).toFixed(1);
    out.push(h("path", { d: `M${CX - hw} ${y} Q ${CX} ${y + bulge} ${CX + hw} ${y}`, class: "lb-rib" }));
  }
  return out;
}

function lantern(): Kid {
  const fringe: Kid[] = [];
  for (let i = 0; i < 9; i++) {
    const x = 102 + i * 2;
    fringe.push(h("path", { d: `M${x} 258 Q ${x + (i - 4) * 0.6} 278 ${x + (i - 4) * 1.4} 298`, stroke: i % 3 === 0 ? "var(--lb-gold)" : "var(--lb-paper-lo)", "stroke-width": 1.6, fill: "none", "stroke-linecap": "round" }));
  }
  return h(
    "svg",
    { class: "lb-svg", viewBox: "0 0 220 310", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("radialGradient", { id: "lb-body", cx: "0.48", cy: "0.62", r: "0.62" }, stop("0", "var(--lb-core)"), stop("0.38", "var(--lb-paper-hi)"), stop("0.8", "var(--lb-paper)"), stop("1", "var(--lb-paper-lo)")),
      h("radialGradient", { id: "lb-aura", cx: "0.5", cy: "0.5", r: "0.5" }, stop("0", "var(--lb-glow)", 0.55), stop("0.45", "var(--lb-glow)", 0.16), stop("1", "var(--lb-glow)", 0)),
      h("linearGradient", { id: "lb-lacquer", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#4a3226"), stop("0.5", "#24160f"), stop("1", "#120b07")),
      h("linearGradient", { id: "lb-rim", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "var(--lb-paper-lo)", 0.9), stop("0.35", "#000", 0), stop("0.75", "#000", 0), stop("1", "var(--lb-paper-lo)", 0.95)),
      h("clipPath", { id: "lb-clip" }, h("ellipse", { cx: CX, cy: CY, rx: RX, ry: RY })),
      h("filter", { id: "lb-soft", x: "-50%", y: "-50%", width: "200%", height: "200%" }, h("feGaussianBlur", { stdDeviation: 9 })),
      h(
        "filter",
        { id: "lb-fibre", x: "0", y: "0", width: "100%", height: "100%" },
        h("feTurbulence", { type: "fractalNoise", baseFrequency: "0.9 0.08", numOctaves: 2, seed: 7 }),
        h("feColorMatrix", { values: "0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .85  0 0 0 .55 -.18" }),
      ),
    ),
    h("circle", { class: "lb-aura", cx: CX, cy: CY, r: 150, fill: "url(#lb-aura)" }),
    h(
      "g",
      { class: "lb-sway" },
      h("path", { d: `M${CX} -20 V 52`, stroke: "#0b0806", "stroke-width": 2 }),
      h("ellipse", { cx: CX, cy: 244, rx: 30, ry: 6, fill: "rgba(0,0,0,.3)" }),
      h(
        "g",
        { class: "lb-tassel" },
        h("path", { d: `M${CX} 244 V 256`, stroke: "var(--lb-gold)", "stroke-width": 2 }),
        h("circle", { cx: CX, cy: 257, r: 4.5, fill: "var(--lb-paper-lo)" }),
        fringe,
      ),
      h("ellipse", { cx: CX, cy: CY, rx: RX, ry: RY, fill: "url(#lb-body)" }),
      h(
        "g",
        { "clip-path": "url(#lb-clip)" },
        h("ellipse", { class: "lb-flame", cx: CX, cy: CY + 28, rx: 30, ry: 40, fill: "var(--lb-core)", filter: "url(#lb-soft)" }),
        h("rect", { x: CX - RX, y: CY - RY, width: RX * 2, height: RY * 2, filter: "url(#lb-fibre)", opacity: 0.5 }),
        h("g", { class: "lb-ribs" }, ribs()),
        h("ellipse", { cx: CX, cy: CY, rx: RX, ry: RY, fill: "url(#lb-rim)" }),
        h("ellipse", { cx: CX - 34, cy: CY - 44, rx: 18, ry: 30, fill: "#fff", opacity: 0.12, transform: `rotate(24 ${CX - 34} ${CY - 44})` }),
      ),
      h(
        "g",
        { class: "lb-face" },
        h("ellipse", { cx: 84, cy: 168, rx: 10, ry: 6, fill: "var(--lb-blush)" }),
        h("ellipse", { cx: 136, cy: 168, rx: 10, ry: 6, fill: "var(--lb-blush)" }),
        h(
          "g",
          { class: "lb-eyes" },
          h("g", { class: "lb-eye" }, h("ellipse", { cx: 92, cy: 150, rx: 6.5, ry: 8.5, fill: "#2b120c" }), h("circle", { class: "lb-shine", cx: 94.5, cy: 146.5, r: 2.2, fill: "#fff7e8" })),
          h("g", { class: "lb-eye" }, h("ellipse", { cx: 128, cy: 150, rx: 6.5, ry: 8.5, fill: "#2b120c" }), h("circle", { class: "lb-shine", cx: 130.5, cy: 146.5, r: 2.2, fill: "#fff7e8" })),
        ),
        h(
          "g",
          { class: "lb-happy" },
          h("path", { d: "M85 152 Q92 142 99 152", stroke: "#2b120c", "stroke-width": 3.2, fill: "none", "stroke-linecap": "round" }),
          h("path", { d: "M121 152 Q128 142 135 152", stroke: "#2b120c", "stroke-width": 3.2, fill: "none", "stroke-linecap": "round" }),
        ),
        h("path", { class: "lb-smile", d: "M103 168 Q110 175 117 168", stroke: "#2b120c", "stroke-width": 2.6, fill: "none", "stroke-linecap": "round" }),
        h("ellipse", { class: "lb-mouth", cx: 110, cy: 171, rx: 6, ry: 5, fill: "#3a140c" }),
      ),
      h("rect", { x: 76, y: 52, width: 68, height: 18, rx: 6, fill: "url(#lb-lacquer)" }),
      h("rect", { x: 76, y: 66, width: 68, height: 2, fill: "var(--lb-gold)", opacity: 0.85 }),
      h("rect", { x: 86, y: 44, width: 48, height: 10, rx: 4, fill: "url(#lb-lacquer)" }),
      h("rect", { x: 80, y: 228, width: 60, height: 16, rx: 6, fill: "url(#lb-lacquer)" }),
      h("rect", { x: 80, y: 229, width: 60, height: 2, fill: "var(--lb-gold)", opacity: 0.85 }),
    ),
  );
}

export const piece: Piece = {
  key: "lantern-buddy-card",
  component: "LanternBuddyCard",
  root: "dl-lantern-buddy",
  tag: "div",
  hint: "Hover the card to cheer Lumi up, then light the lantern",
  css: `
.dl-lantern-buddy { position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 500px); overflow: hidden; display: grid; place-items: center; padding: 32px; font-family: ${FONT.sans}; container-type: inline-size;
  background:
    radial-gradient(5% 7% at 12% 22%, var(--lb-bokeh), transparent 70%),
    radial-gradient(3.5% 5% at 84% 16%, var(--lb-bokeh), transparent 70%),
    radial-gradient(6% 9% at 92% 68%, var(--lb-bokeh-soft), transparent 70%),
    radial-gradient(4% 6% at 6% 78%, var(--lb-bokeh-soft), transparent 70%),
    radial-gradient(2.5% 4% at 30% 10%, var(--lb-bokeh-soft), transparent 70%),
    radial-gradient(55% 60% at 38% 55%, var(--lb-warm), transparent 70%),
    linear-gradient(180deg, var(--lb-bg-hi), var(--lb-bg) 55%, var(--lb-bg-lo)); }
${grainCss("dl-lantern-buddy", 0.09, 0.45)}
.dl-lantern-buddy *, .dl-lantern-buddy *::before, .dl-lantern-buddy *::after { box-sizing: border-box; }
.dl-lantern-buddy .lb-card { position: relative; display: grid; grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr); width: min(680px, 100%); border-radius: 22px; overflow: hidden; background: linear-gradient(160deg, #fbf4e6, #efe2c9); color: #2a1d16; box-shadow: 0 1px 0 rgba(255,255,255,.7) inset, 0 40px 70px -30px rgba(0,0,0,.75), 0 12px 24px -12px rgba(0,0,0,.5), 0 0 0 1px rgba(0,0,0,.25); transition: transform .5s cubic-bezier(.3,1.5,.5,1); }
.dl-lantern-buddy .lb-card::after { content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; background: repeating-linear-gradient(97deg, rgba(120,90,50,.035) 0 1px, transparent 1px 5px); }
.dl-lantern-buddy.is-hot .lb-card { transform: translateY(-3px); }
.dl-lantern-buddy .lb-window { position: relative; min-height: 330px; overflow: hidden; background: radial-gradient(70% 60% at 50% 48%, var(--lb-warm-strong), transparent 72%), linear-gradient(180deg, var(--lb-bg-lo), var(--lb-bg) 70%, var(--lb-bg-hi)); }
.dl-lantern-buddy .lb-window::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: linear-gradient(180deg, transparent, rgba(0,0,0,.35)); }
.dl-lantern-buddy .lb-svg { position: absolute; left: 50%; top: 0; width: 82%; height: auto; transform: translateX(-50%); overflow: visible; }
.dl-lantern-buddy .lb-aura { opacity: calc(var(--lb-f, 1) * var(--lb-bright, .8)); }
.dl-lantern-buddy .lb-flame { opacity: calc(var(--lb-f, 1) * var(--lb-bright, .8)); }
.dl-lantern-buddy .lb-rib { stroke: var(--lb-paper-lo); stroke-width: 1.4; fill: none; opacity: .55; }
.dl-lantern-buddy .lb-eye { transform-box: fill-box; transform-origin: 50% 50%; }
.dl-lantern-buddy .lb-happy, .dl-lantern-buddy .lb-mouth { opacity: 0; transition: opacity .2s; }
.dl-lantern-buddy .lb-eyes, .dl-lantern-buddy .lb-smile { transition: opacity .2s; }
.dl-lantern-buddy.is-hot .lb-happy { opacity: 1; }
.dl-lantern-buddy.is-hot .lb-eyes { opacity: 0; }
.dl-lantern-buddy.is-lit .lb-mouth { opacity: 1; }
.dl-lantern-buddy.is-lit .lb-smile { opacity: 0; }
.dl-lantern-buddy .lb-bubble { position: absolute; right: 8%; top: 9%; max-width: 62%; margin: 0; padding: 9px 13px; border-radius: 14px 14px 14px 4px; background: #fff8ea; color: #2a1d16; font: 600 14px/1.35 ${FONT.sans}; box-shadow: 0 10px 20px -8px rgba(0,0,0,.6); opacity: 0; transform: translateY(6px) scale(.9); transform-origin: 0 100%; transition: opacity .25s, transform .45s cubic-bezier(.3,1.7,.5,1); }
.dl-lantern-buddy.is-lit .lb-bubble { opacity: 1; transform: none; }
.dl-lantern-buddy .lb-bubble:empty { display: none; }
.dl-lantern-buddy .lb-info { padding: 30px 30px 28px; display: flex; flex-direction: column; gap: 12px; }
.dl-lantern-buddy .lb-kind { margin: 0; font-size: 13px; color: #6e5a48; display: flex; align-items: center; gap: 8px; }
.dl-lantern-buddy .lb-kind::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--lb-paper); box-shadow: 0 0 0 3px var(--lb-glow-wash); }
.dl-lantern-buddy .lb-name { margin: 0; font: 750 clamp(30px, 6cqi, 42px)/1 ${FONT.display}; letter-spacing: -0.035em; }
.dl-lantern-buddy .lb-bio { margin: 0; font-size: 15px; line-height: 1.55; color: #4a3a2e; }
.dl-lantern-buddy .lb-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 4px 0 0; padding: 12px 0 0; border-top: 1px solid rgba(60,40,20,.15); }
.dl-lantern-buddy .lb-stats div { display: grid; gap: 2px; }
.dl-lantern-buddy .lb-stats dt { font-size: 12px; color: #6e5a48; order: 2; }
.dl-lantern-buddy .lb-stats dd { margin: 0; font: 700 20px/1.1 ${FONT.display}; letter-spacing: -0.02em; }
.dl-lantern-buddy .lb-sample { margin: -4px 0 0; font-size: 12px; color: #7a6654; }
.dl-lantern-buddy .lb-light { align-self: flex-start; margin-top: auto; display: inline-flex; align-items: center; gap: 10px; padding: 11px 18px 11px 14px; border: 0; border-radius: 999px; cursor: pointer; font: 650 14px ${FONT.sans}; color: #fff8ea; background: linear-gradient(180deg, #3a2a20, #1e140e); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 10px 20px -10px rgba(0,0,0,.6); transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
.dl-lantern-buddy .lb-light:hover { transform: translateY(-1px); }
.dl-lantern-buddy .lb-light:active { transform: scale(.97); }
.dl-lantern-buddy .lb-light:focus-visible { outline: 3px solid var(--lb-paper); outline-offset: 3px; }
.dl-lantern-buddy .lb-wick { width: 10px; height: 14px; border-radius: 50% 50% 45% 45% / 65% 65% 35% 35%; background: radial-gradient(circle at 50% 70%, #fff3c4, var(--lb-glow) 55%, var(--lb-paper) 100%); box-shadow: 0 0 10px var(--lb-glow); opacity: .45; transition: opacity .3s; }
.dl-lantern-buddy.is-lit .lb-wick { opacity: 1; }
@container (max-width: 560px) {
  .dl-lantern-buddy .lb-card { grid-template-columns: 1fr; }
  .dl-lantern-buddy .lb-window { min-height: 260px; }
  .dl-lantern-buddy .lb-svg { width: 58%; }
}`,
  vars: (v) => {
    const paper = color(v, "lantern", "#c8402c");
    const glow = color(v, "glow", "#ffbf5e");
    const bg = color(v, "backdrop", "#121b2e");
    return {
      "--lb-paper": paper,
      "--lb-paper-hi": mix(paper, glow, 0.45),
      "--lb-paper-lo": shade(paper, -0.45),
      "--lb-core": shade(glow, 0.55),
      "--lb-glow": glow,
      "--lb-glow-wash": alpha(glow, 0.35),
      "--lb-gold": mix(glow, "#b8862f", 0.5),
      "--lb-blush": alpha(mix(paper, "#ff8a7a", 0.6), 0.55),
      "--lb-bg": bg,
      "--lb-bg-hi": shade(bg, 0.12),
      "--lb-bg-lo": shade(bg, -0.45),
      "--lb-warm": alpha(glow, 0.12),
      "--lb-warm-strong": alpha(glow, 0.32),
      "--lb-bokeh": alpha(glow, 0.5),
      "--lb-bokeh-soft": alpha(mix(glow, paper, 0.5), 0.3),
    };
  },
  markup: (v) => {
    const name = str(v, "name", "Lumi") || "Lumi";
    return [
      h(
        "article",
        { class: "lb-card", tabindex: 0, role: "group", "aria-label": `${name}, paper lantern profile` },
        h("div", { class: "lb-window" }, lantern(), h("p", { class: "lb-bubble", role: "status", "aria-live": "polite" })),
        h(
          "div",
          { class: "lb-info" },
          h("p", { class: "lb-kind" }, "Paper lantern, night market"),
          h("h2", { class: "lb-name" }, name),
          h("p", { class: "lb-bio" }, str(v, "bio", "")),
          h(
            "dl",
            { class: "lb-stats" },
            h("div", null, h("dt", null, "Moths befriended"), h("dd", null, "214")),
            h("div", null, h("dt", null, "Wishes carried"), h("dd", null, "1,032")),
            h("div", null, h("dt", null, "Rain delays"), h("dd", null, "3")),
          ),
          h("p", { class: "lb-sample" }, "Sample stats for a fictional mascot."),
          h("button", { class: "lb-light", type: "button", "aria-pressed": "false" }, h("span", { class: "lb-wick", "aria-hidden": "true" }), h("span", { class: "lb-light-text" }, "Light the lantern")),
        ),
      ),
    ];
  },
  opts: (v) => ({
    name: str(v, "name", "Lumi") || "Lumi",
    blink: num(v, "blink", 3),
    flicker: num(v, "flicker", 0.5),
  }),
  optsType: "{ name: string; blink: number; flicker: number; demo?: boolean }",
  events: [{ name: "light", prop: "onLight", detail: "boolean", doc: "Called when the lantern is lit (true) or put to rest (false)." }],
  helpers: ["loop"],
  script: `
  const card = $(".lb-card");
  const svg = $«<SVGSVGElement>»(".lb-svg");
  const sway = $«<SVGGElement>»(".lb-sway");
  const tassel = $«<SVGGElement>»(".lb-tassel");
  const eyesG = $«<SVGGElement>»(".lb-eyes");
  const eyes = $$«<SVGGElement>»(".lb-eye");
  const bubble = $(".lb-bubble");
  const btn = $«<HTMLButtonElement>»(".lb-light");
  const btnText = $(".lb-light-text");
  const lines = ["Oh! Hello there.", "Warm hands? Come closer.", "I saw a moth this big.", "Rain can't catch me tonight."];
  let lit = false, hot = false, said = 0;
  let a = 0, va = 0, b = 0, vb = 0, ex = 0, ey = 0;
  let blinkAt = 1.5, blinkT = -1, noise = 0;
  const ptr = { x: 0, y: 0, on: false };

  const setHot = (v«: boolean») => {
    if (v && !hot) va += 70;
    hot = v;
    root.classList.toggle("is-hot", v);
  };
  const setLit = (v«: boolean», announce«: boolean») => {
    lit = v;
    root.classList.toggle("is-lit", v);
    btn.setAttribute("aria-pressed", String(v));
    btnText.textContent = v ? "Let it rest" : "Light the lantern";
    bubble.textContent = v ? lines[said++ % lines.length] : "";
    if (v) va -= 50;
    if (announce) emit("light", v);
  };
  on(btn, "click", () => setLit(!lit, true));
  on(card, "pointerenter", () => setHot(true));
  on(card, "pointerleave", () => { setHot(false); ptr.on = false; });
  on(card, "focusin", () => setHot(true));
  on(card, "focusout", () => { if (!card.contains(document.activeElement)) setHot(false); });
  on«<PointerEvent>»(root, "pointermove", (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; });

  const frame = (t«: number», dt«: number») => {
    // Candle flicker: layered sines plus smoothed noise, scaled by the flicker control.
    noise += ((Math.random() - 0.5) - noise) * Math.min(1, dt * 9);
    const f = reduce ? 1 : 1 + o.flicker * (0.07 * Math.sin(t * 11.3) + 0.045 * Math.sin(t * 23.9 + 1.7) + 0.18 * noise);
    root.style.setProperty("--lb-f", f.toFixed(3));
    root.style.setProperty("--lb-bright", (lit ? 1.15 : hot ? 0.95 : 0.78).toFixed(2));
    if (reduce || dt === 0) {
      sway.setAttribute("transform", "rotate(0 110 -20)");
      return;
    }
    const r = svg.getBoundingClientRect();
    const sx = r.width / 220;
    const cx = r.left + 110 * sx, cy = r.top + 150 * sx;
    const px = ptr.on ? ptr.x : cx + Math.sin(t * 0.5) * 30, py = ptr.on ? ptr.y : cy;
    // Sway: a hanging pendulum spring, leaning gently toward the pointer, with a slow breeze at rest.
    const target = Math.max(-6, Math.min(6, (px - cx) / 40)) + Math.sin(t * 0.8) * 1.2;
    va += ((target - a) * 16 - va * 2.2) * dt;
    a += va * dt;
    vb += ((a - b) * 30 - vb * 3) * dt - va * dt * 0.6;
    b += vb * dt;
    sway.setAttribute("transform", "rotate(" + a.toFixed(2) + " 110 -20)");
    tassel.setAttribute("transform", "rotate(" + (b - a).toFixed(2) + " 110 244)");
    // Eyes follow the pointer, within the lantern's face.
    const dx = Math.max(-1, Math.min(1, (px - cx) / 160)), dy = Math.max(-1, Math.min(1, (py - cy) / 160));
    ex += (dx * 3.2 - ex) * Math.min(1, dt * 10);
    ey += (dy * 2.6 - ey) * Math.min(1, dt * 10);
    eyesG.setAttribute("transform", "translate(" + ex.toFixed(2) + " " + ey.toFixed(2) + ")");
    // Blinks at the chosen rate, never metronomic.
    if (t > blinkAt && blinkT < 0) { blinkT = 0; blinkAt = t + (10 / o.blink) * (0.55 + Math.random() * 0.9); }
    let s = 1;
    if (blinkT >= 0) { blinkT += dt; s = Math.abs(1 - Math.min(2, blinkT / 0.07)); if (blinkT > 0.14) { blinkT = -1; s = 1; } }
    eyes.forEach((e) => (e.style.transform = "scaleY(" + Math.max(0.08, s).toFixed(2) + ")"));
  };
  loop(frame);

  if (o.demo && !reduce) {
    const cycle = () => {
      setHot(true);
      later(() => setLit(true, false), 1400);
      later(() => { setLit(false, false); setHot(false); }, 5200);
      later(cycle, 7000);
    };
    later(cycle, 600);
  } else if (o.demo) {
    setHot(true);
    setLit(true, false);
  }
  return () => cleanups.forEach((f) => f());`,
  card: { width: 820, height: 512 },
};

export const entry = widgetEntry(piece, {
  name: "Lantern buddy card",
  group: "card",
  summary: "A mascot profile card starring a ribbed paper lantern who sways on its string, blinks, follows your pointer and glows brighter when you light it.",
  description:
    "Lumi is a red paper lantern hanging in a little night-market window on a cream rice-paper card. The candle inside flickers with layered noise, lighting the bamboo ribs and paper fibres from within and throwing a warm aura onto the night behind. The lantern hangs on a real pendulum spring: it leans toward your pointer, swings when you arrive, and its tassel follows a beat behind. Its eyes track you and blink at an irregular, lifelike rhythm; hover or focus the card and they squeeze into happy arcs.\n\n'Light the lantern' is a real toggle button: the candle flares, Lumi opens its mouth and says something into a speech bubble that is also a polite live region. The stats are clearly labelled as sample content. Rename it, rewrite the bio and recolour the paper and the candle to make it your own mascot.",
  controls,
  usage: `import { LanternBuddyCard } from "./lantern-buddy-card";

export default function Team() {
  return <LanternBuddyCard onLight={(lit) => console.info("lantern lit:", lit)} />;
}`,
  accessibility:
    "The card is a focusable article named after the mascot; focus has the same happy reaction as hover. 'Light the lantern' is a native button with aria-pressed and its label changes to 'Let it rest'. The speech bubble is a polite status region. Stats are a description list labelled as sample content. The lantern illustration is aria-hidden. With prefers-reduced-motion the lantern hangs still with a steady glow; hover and light states still change instantly.",
  tags: ["card", "profile", "mascot", "character", "lantern", "svg", "glow"],
  tier: "free",
  tone: "dark",
});
