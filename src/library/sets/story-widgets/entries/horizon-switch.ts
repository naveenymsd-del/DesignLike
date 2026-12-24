import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, mix, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Night mode", maxLength: 32 },
  { name: "daySky", label: "Day sky", type: "color", default: "#8cc8e6" },
  { name: "nightSky", label: "Night sky", type: "color", default: "#14244a" },
  { name: "sun", label: "Sun", type: "color", default: "#ffb04a" },
  { name: "beam", label: "Lighthouse beam", type: "toggle", default: true },
  { name: "speed", label: "Sunset speed", type: "range", min: 0.5, max: 2, step: 0.1, default: 1 },
  { name: "size", label: "Switch size", type: "range", min: 0.7, max: 1.3, step: 0.05, default: 1.1 },
];

const stop = (offset: string, v: string, op?: number): Kid =>
  h("stop", { offset, style: `stop-color: ${v}${op !== undefined ? `; stop-opacity: ${op}` : ""}` });

/** Fixed star field (deterministic). */
const STARS: [number, number, number][] = [
  [40, 22, 1.1], [62, 40, 0.7], [96, 16, 0.9], [118, 34, 0.6], [140, 12, 1.2], [158, 46, 0.7], [182, 24, 0.8],
  [214, 14, 0.6], [236, 38, 1], [262, 20, 0.7], [320, 30, 0.9], [338, 58, 0.6], [24, 58, 0.6], [86, 62, 0.5],
  [128, 70, 0.6], [200, 60, 0.5], [306, 74, 0.6], [228, 72, 0.5], [172, 8, 0.6], [74, 8, 0.5],
];

function scene(): Kid {
  const glitter: Kid[] = [];
  for (let i = 0; i < 7; i++) {
    const w = 30 - i * 3.6;
    glitter.push(h("rect", { class: "hs-glint", x: 92 - w / 2 + (i % 2 ? 3 : -3), y: 102 + i * 6.2, width: w, height: 1.6, rx: 0.8, style: `animation-delay: ${-i * 0.37}s` }));
  }
  const moonGlitter: Kid[] = [];
  for (let i = 0; i < 6; i++) {
    const w = 22 - i * 3;
    moonGlitter.push(h("rect", { class: "hs-glint", x: 288 - w / 2 + (i % 2 ? 2 : -2), y: 104 + i * 7, width: w, height: 1.4, rx: 0.7, style: `animation-delay: ${-i * 0.5}s` }));
  }
  return h(
    "svg",
    { class: "hs-art", viewBox: "0 0 360 150", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("linearGradient", { id: "hs-day", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--hs-day-hi)"), stop("1", "var(--hs-day-lo)")),
      h("linearGradient", { id: "hs-night", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--hs-night-hi)"), stop("1", "var(--hs-night-lo)")),
      h("linearGradient", { id: "hs-dusk", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--hs-sun)", 0), stop("0.55", "var(--hs-coral)", 0.55), stop("1", "var(--hs-sun)", 1)),
      h("linearGradient", { id: "hs-sea", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--hs-sea-hi)"), stop("1", "var(--hs-sea-lo)")),
      h("linearGradient", { id: "hs-sea-n", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--hs-nsea-hi)"), stop("1", "var(--hs-nsea-lo)")),
      h("radialGradient", { id: "hs-sunglow", cx: "0.5", cy: "0.5", r: "0.5" }, stop("0", "var(--hs-sun)", 0.75), stop("0.35", "var(--hs-sun)", 0.28), stop("1", "var(--hs-sun)", 0)),
      h("radialGradient", { id: "hs-sundisc", cx: "0.4", cy: "0.35", r: "0.7" }, stop("0", "#fffbe9"), stop("0.5", "var(--hs-sun-hi)"), stop("1", "var(--hs-sun)")),
      h("radialGradient", { id: "hs-moon", cx: "0.38", cy: "0.34", r: "0.75" }, stop("0", "#fffdf4"), stop("0.7", "#e9e4d2"), stop("1", "#bdb7a4")),
      h("radialGradient", { id: "hs-moonglow", cx: "0.5", cy: "0.5", r: "0.5" }, stop("0", "#f5f0dc", 0.45), stop("1", "#f5f0dc", 0)),
      h("linearGradient", { id: "hs-beam", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "#fff5cf", 0.95), stop("1", "#fff5cf", 0)),
      h("linearGradient", { id: "hs-cloud", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#ffffff", 0.95), stop("1", "var(--hs-cloud-lo)", 0.9)),
      h("linearGradient", { id: "hs-tower", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "#fbf7ee"), stop("0.6", "#e6dfd0"), stop("1", "#b9b2a4")),
    ),
    h("rect", { width: 360, height: 150, fill: "url(#hs-day)" }),
    h("rect", { class: "hs-n", width: 360, height: 150, fill: "url(#hs-night)" }),
    h("rect", { class: "hs-d", y: 20, width: 360, height: 80, fill: "url(#hs-dusk)" }),
    h(
      "g",
      { class: "hs-stars" },
      STARS.map(([x, y, r], i) => h("circle", { cx: x, cy: y, r, fill: "#fffaf0", style: `animation-delay: ${-(i * 0.71) % 3}s` })),
    ),
    h(
      "g",
      { class: "hs-sun" },
      h("circle", { class: "hs-afterglow", cx: 92, cy: 52, r: 50, fill: "url(#hs-sunglow)" }),
      h("circle", { cx: 92, cy: 52, r: 21, fill: "url(#hs-sundisc)" }),
    ),
    h(
      "g",
      { class: "hs-moon" },
      h("circle", { cx: 288, cy: 46, r: 34, fill: "url(#hs-moonglow)" }),
      h("circle", { cx: 288, cy: 46, r: 17, fill: "url(#hs-moon)" }),
      h("circle", { cx: 282, cy: 41, r: 3.2, fill: "#cfc8b4", opacity: 0.7 }),
      h("circle", { cx: 293, cy: 51, r: 2.2, fill: "#cfc8b4", opacity: 0.6 }),
      h("circle", { cx: 291, cy: 39, r: 1.4, fill: "#cfc8b4", opacity: 0.6 }),
    ),
    h(
      "g",
      { class: "hs-clouds" },
      h("path", { d: "M128 34 q6 -9 16 -6 q6 -8 16 -3 q10 -2 12 6 q8 1 6 7 h-52 q-4 -4 2 -4 z", fill: "url(#hs-cloud)" }),
      h("path", { d: "M246 24 q4 -6 11 -4 q5 -6 12 -2 q8 -1 9 5 q6 1 4 5 h-38 q-3 -4 2 -4 z", fill: "url(#hs-cloud)", opacity: 0.8 }),
      h("path", { d: "M18 78 q5 -6 12 -4 q4 -5 10 -2 q6 0 7 4 h-30 z", fill: "url(#hs-cloud)", opacity: 0.7 }),
    ),
    h("path", { class: "hs-headland", d: "M0 96 V86 C 14 83, 26 80, 40 82 C 54 76, 66 79, 78 84 C 92 86, 108 90, 124 96 Z", fill: "var(--hs-land)" }),
    h("path", { class: "hs-headland", d: "M292 96 C 304 90, 318 88, 330 89 C 342 86, 352 87, 360 88 V96 Z", fill: "var(--hs-land)", opacity: 0.8 }),
    h("rect", { y: 96, width: 360, height: 54, fill: "url(#hs-sea)" }),
    h("rect", { class: "hs-n", y: 96, width: 360, height: 54, fill: "url(#hs-sea-n)" }),
    h("rect", { class: "hs-d", y: 95.2, width: 360, height: 1.6, fill: "var(--hs-sun-hi)" }),
    h("path", { d: "M0 108 Q 40 105 80 108 T 160 108 T 240 108 T 360 108", stroke: "rgba(255,255,255,.16)", "stroke-width": 1, fill: "none" }),
    h("path", { d: "M0 124 Q 50 120 100 124 T 200 124 T 300 124 T 400 124", stroke: "rgba(255,255,255,.12)", "stroke-width": 1, fill: "none" }),
    h("g", { class: "hs-glitter-sun" }, glitter),
    h("g", { class: "hs-glitter-moon" }, moonGlitter),
    h(
      "g",
      { class: "hs-beams" },
      h("path", { class: "hs-beam-r", d: "M0 0 L150 -16 L150 16 Z", fill: "url(#hs-beam)" }),
      h("path", { class: "hs-beam-l", d: "M0 0 L150 -16 L150 16 Z", fill: "url(#hs-beam)" }),
    ),
    h(
      "g",
      { class: "hs-lighthouse" },
      h("path", { d: "M190 101 C 194 90, 204 88, 214 90 C 224 88, 238 92, 242 101 Z", fill: "#3b3a3f" }),
      h("path", { d: "M196 99 C 202 93, 214 92, 226 94", stroke: "rgba(255,255,255,.18)", "stroke-width": 1, fill: "none" }),
      h("path", { d: "M209 91 L212 62 L222 62 L225 91 Z", fill: "url(#hs-tower)" }),
      h("path", { d: "M210.2 80 L223.8 80 L224.6 86 L209.6 86 Z", fill: "#c4473a" }),
      h("path", { d: "M211.2 69 L222.8 69 L223.3 74 L210.7 74 Z", fill: "#c4473a" }),
      h("rect", { x: 209, y: 60, width: 16, height: 2.4, rx: 1, fill: "#2c2b30" }),
      h("rect", { class: "hs-lamp", x: 212, y: 53.5, width: 10, height: 6.5, rx: 1, fill: "#fff1b8" }),
      h("path", { d: "M210.5 54 L217 48 L223.5 54 Z", fill: "#2c2b30" }),
    ),
  );
}

export const piece: Piece = {
  key: "horizon-switch",
  component: "HorizonSwitch",
  root: "dl-horizon-switch",
  tag: "div",
  hint: "Click the switch, or focus it and press Space",
  css: `
.dl-horizon-switch { --hs-p: 0; --hs-d: 0; position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 440px); overflow: hidden; display: grid; place-items: center; font-family: ${FONT.sans};
  background: radial-gradient(70% 60% at 50% 46%, #f8f1e4 0%, transparent 70%), linear-gradient(180deg, #efe4d0 0%, #e7d8bf 58%, #dcc9aa 100%); }
${grainCss("dl-horizon-switch", 0.09, 0.22)}
.dl-horizon-switch *, .dl-horizon-switch *::before, .dl-horizon-switch *::after { box-sizing: border-box; }
.dl-horizon-switch .hs-light { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(40% 55% at 18% 8%, rgba(255,236,196,.75), transparent 70%); opacity: calc(1 - var(--hs-p)); }
.dl-horizon-switch .hs-dark { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(60% 55% at 50% 48%, var(--hs-night-glow), transparent 70%), linear-gradient(180deg, rgba(18,32,66,.95), rgba(8,14,32,.97)); opacity: calc(var(--hs-p) * .94); }
.dl-horizon-switch .hs-stack { position: relative; z-index: 2; display: grid; justify-items: center; gap: 22px; padding: 32px; }
.dl-horizon-switch .hs-mount { position: relative; padding: calc(10px * var(--hs-size)); border-radius: 999px; background: linear-gradient(180deg, #fffaf0, #d9cbb2); box-shadow: inset 0 1px 0 #fff, inset 0 -2px 3px rgba(80,58,30,.25), 0 2px 3px rgba(80,58,30,.25), 0 30px 40px -22px rgba(60,40,15,.55); }
.dl-horizon-switch .hs-mount::after { content: ""; position: absolute; left: 10%; right: 10%; bottom: -26px; height: 22px; border-radius: 50%; background: radial-gradient(closest-side, rgba(60,40,15,.32), transparent); z-index: -1; }
.dl-horizon-switch .hs-switch { position: relative; display: block; width: calc(360px * var(--hs-size)); max-width: 82vw; aspect-ratio: 360 / 150; padding: 0; border: 0; border-radius: 999px; overflow: hidden; cursor: pointer; background: var(--hs-day); box-shadow: 0 0 0 1px rgba(40,30,15,.35); -webkit-tap-highlight-color: transparent; }
.dl-horizon-switch .hs-switch::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: inset 0 6px 14px rgba(0,0,0,.32), inset 0 -2px 6px rgba(255,255,255,.18); background: linear-gradient(180deg, rgba(255,255,255,.28), rgba(255,255,255,0) 38%); }
.dl-horizon-switch .hs-switch:focus-visible { outline: 3px solid #1d2b4f; outline-offset: calc(12px * var(--hs-size)); }
.dl-horizon-switch .hs-art { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.dl-horizon-switch .hs-n { opacity: var(--hs-p); }
.dl-horizon-switch .hs-afterglow { opacity: calc(1 - var(--hs-p) * .9); }
.dl-horizon-switch .hs-clouds { opacity: calc(1 - var(--hs-p) * .85); filter: saturate(calc(1 + var(--hs-d) * 2)) brightness(calc(1 - var(--hs-p) * .5)); }
.dl-horizon-switch .hs-clouds path { fill: url(#hs-cloud); }
.dl-horizon-switch .hs-headland { filter: brightness(calc(1 - var(--hs-p) * .6)); }
.dl-horizon-switch .hs-d { opacity: var(--hs-d); }
.dl-horizon-switch .hs-stars { opacity: calc(var(--hs-p) * 1.2 - .2); }
.dl-horizon-switch .hs-stars circle { animation: hs-twinkle 3s ease-in-out infinite; }
.dl-horizon-switch .hs-glint { fill: #fff8e2; animation: hs-shimmer 2.6s ease-in-out infinite; }
.dl-horizon-switch .hs-glitter-sun { opacity: calc((1 - var(--hs-p)) * .9); }
.dl-horizon-switch .hs-glitter-moon { opacity: calc(var(--hs-p) * .7); }
.dl-horizon-switch .hs-beams { opacity: 0; }
.dl-horizon-switch .hs-lamp { opacity: calc(.35 + var(--hs-p) * .65); }
.dl-horizon-switch .hs-lighthouse { filter: brightness(calc(1 - var(--hs-p) * .55)); }
.dl-horizon-switch .hs-lamp { filter: brightness(calc(1 + var(--hs-p))) drop-shadow(0 0 3px #ffe9a0); }
.dl-horizon-switch .hs-caption { margin: 0; display: grid; justify-items: center; gap: 4px; text-align: center; }
.dl-horizon-switch .hs-label { font: 700 clamp(22px, 3.2vw, 28px)/1.1 ${FONT.display}; letter-spacing: -0.03em; color: var(--hs-ink); transition: color .6s; }
.dl-horizon-switch .hs-state { font-size: 15px; color: var(--hs-muted); transition: color .6s; }
.dl-horizon-switch.is-night .hs-label { color: #f6efdf; }
.dl-horizon-switch.is-night .hs-state { color: #c9c4b4; }
.dl-horizon-switch.is-night .hs-mount { background: linear-gradient(180deg, #3a3f52, #1d2232); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 30px 40px -22px rgba(0,0,0,.7), 0 0 60px -10px var(--hs-night-glow); }
.dl-horizon-switch.is-night .hs-switch:focus-visible { outline-color: #fff1c4; }
.dl-horizon-switch .hs-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@keyframes hs-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
@keyframes hs-shimmer { 0%, 100% { opacity: .9; transform: translateX(0); } 50% { opacity: .25; transform: translateX(2px); } }
@media (prefers-reduced-motion: reduce) {
  .dl-horizon-switch .hs-stars circle, .dl-horizon-switch .hs-glint { animation: none; }
}`,
  vars: (v) => {
    const day = color(v, "daySky", "#8cc8e6");
    const night = color(v, "nightSky", "#14244a");
    const sun = color(v, "sun", "#ffb04a");
    return {
      "--hs-size": String(num(v, "size", 1.1)),
      "--hs-day": day,
      "--hs-day-hi": shade(day, -0.12),
      "--hs-day-lo": shade(day, 0.55),
      "--hs-night-hi": shade(night, -0.45),
      "--hs-night-lo": mix(night, sun, 0.12),
      "--hs-night-glow": alpha(shade(night, 0.25), 0.9),
      "--hs-sun": sun,
      "--hs-sun-hi": shade(sun, 0.5),
      "--hs-coral": mix(sun, "#e2506a", 0.55),
      "--hs-sea-hi": mix(shade(day, -0.25), "#1c6f86", 0.5),
      "--hs-sea-lo": mix(shade(day, -0.55), "#0d3f5c", 0.6),
      "--hs-nsea-hi": shade(night, 0.08),
      "--hs-nsea-lo": shade(night, -0.6),
      "--hs-land": mix(shade(day, -0.35), "#5d7f86", 0.55),
      "--hs-cloud-lo": mix(day, sun, 0.35),
      "--hs-ink": "#2a2116",
      "--hs-muted": "#6a5a44",
    };
  },
  markup: (v) => {
    const label = str(v, "label", "Night mode") || "Night mode";
    return [
      h("div", { class: "hs-light", "aria-hidden": "true" }),
      h("div", { class: "hs-dark", "aria-hidden": "true" }),
      h(
        "div",
        { class: "hs-stack" },
        h("div", { class: "hs-mount" }, h("button", { class: "hs-switch", type: "button", role: "switch", "aria-checked": "false" }, scene(), h("span", { class: "hs-sr" }, label))),
        h("p", { class: "hs-caption", "aria-hidden": "true" }, h("span", { class: "hs-label" }, label), h("span", { class: "hs-state" }, "Sun's up over the harbour")),
      ),
    ];
  },
  opts: (v) => ({ speed: num(v, "speed", 1), beam: bool(v, "beam", true) }),
  optsType: "{ speed: number; beam: boolean; demo?: boolean }",
  events: [{ name: "change", prop: "onChange", detail: "boolean", doc: "Called with true when night is switched on, false for day." }],
  helpers: ["loop"],
  script: `
  const btn = $«<HTMLButtonElement>»(".hs-switch");
  const sun = $«<SVGGElement>»(".hs-sun");
  const moon = $«<SVGGElement>»(".hs-moon");
  const beams = $«<SVGGElement>»(".hs-beams");
  const beamR = $«<SVGPathElement>»(".hs-beam-r");
  const beamL = $«<SVGPathElement>»(".hs-beam-l");
  const state = $(".hs-state");
  let night = false, p = 0, vel = 0;

  const apply = (t«: number») => {
    const c = Math.max(0, Math.min(1, p));
    root.style.setProperty("--hs-p", c.toFixed(3));
    root.style.setProperty("--hs-d", Math.max(0, 1 - Math.abs(c * 2 - 0.9) * 1.25).toFixed(3));
    // The sun sets slightly to the right as it sinks; the moon rises with the spring's overshoot.
    sun.setAttribute("transform", "translate(" + (c * 22).toFixed(1) + " " + (p * 74).toFixed(1) + ")");
    moon.setAttribute("transform", "translate(0 " + ((1 - p) * 92).toFixed(1) + ")");
    const lit = o.beam ? Math.max(0, (c - 0.35) / 0.65) : 0;
    if (lit > 0) {
      const s = reduce ? 0.8 : Math.sin(t * 1.3 * o.speed);
      beams.style.opacity = (lit * (0.35 + 0.65 * Math.abs(s))).toFixed(3);
      beamR.setAttribute("transform", "translate(217 56.5) scale(" + Math.max(0.001, s).toFixed(3) + " 1)");
      beamL.setAttribute("transform", "translate(217 56.5) scale(" + (-Math.max(0.001, -s)).toFixed(3) + " 1)");
    } else beams.style.opacity = "0";
  };
  const set = (next«: boolean», announce«: boolean») => {
    night = next;
    btn.setAttribute("aria-checked", String(night));
    root.classList.toggle("is-night", night);
    state.textContent = night ? "Lamp's lit, sun's down" : "Sun's up over the harbour";
    if (announce) emit("change", night);
  };
  on(btn, "click", () => set(!night, true));

  loop((t, dt) => {
    const target = night ? 1 : 0;
    if (reduce || dt === 0) { if (reduce) { p = target; vel = 0; } apply(t); return; }
    const k = 11 * o.speed * o.speed;
    vel += ((target - p) * k - vel * 2 * Math.sqrt(k) * 0.72) * dt;
    p += vel * dt;
    apply(t);
  });

  if (o.demo) {
    if (reduce) { p = 0.62; set(true, false); apply(0); }
    else {
      const flip = () => { set(!night, false); later(flip, 3600); };
      later(flip, 1200);
    }
  }
  return () => cleanups.forEach((f) => f());`,
  card: { width: 760, height: 475 },
};

export const entry = widgetEntry(piece, {
  name: "Horizon switch",
  group: "button",
  summary: "A day/night toggle with a whole harbour inside: the sun sinks into the sea, dusk burns along the horizon, stars come out and the lighthouse starts to sweep.",
  description:
    "The switch is a porcelain-mounted window onto a small harbour. Turning it on sets the sun: it slides down into the sea on a soft spring, the horizon flushes coral and amber, the sky deepens to night, stars fade in and twinkle, the moon bobs up out of the water on the right, and the little striped lighthouse lights its lamp and sweeps its beam across the bay. The cream studio around it dims with the evening, so the toggle reads as a lighting change, not just a colour swap.\n\nIt is a real <button role=\"switch\"> with aria-checked and a visually hidden label, so Space and Enter work and screen readers hear 'Night mode, switch, on'. The caption under it says the state in words ('Lamp's lit, sun's down'), so state is never colour alone. onChange (React) or the bubbling horizon-switch:change event (HTML) tells your app to change theme.",
  controls,
  usage: `import { HorizonSwitch } from "./horizon-switch";

export default function ThemeToggle() {
  return <HorizonSwitch onChange={(night) => document.documentElement.classList.toggle("dark", night)} />;
}`,
  accessibility:
    "Native button with role=switch and aria-checked, named by the label text (visually hidden inside the button, repeated in the caption). Visible focus ring offset outside the porcelain mount. The caption states the mode in words. The seascape is aria-hidden. With prefers-reduced-motion the change snaps without the spring, stars and glitter stop twinkling, and the beam holds still.",
  tags: ["toggle", "switch", "dark-mode", "theme", "sunset", "lighthouse", "svg"],
  tier: "free",
  tone: "light",
});
