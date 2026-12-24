import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "wax", label: "Wax", type: "color", default: "#8c1c24" },
  { name: "monogram", label: "Monogram", type: "text", default: "Rd", maxLength: 2 },
  { name: "title", label: "Card title", type: "text", default: "The last letterpress on Rue Daval", maxLength: 70 },
  { name: "saveLabel", label: "Save label", type: "text", default: "Seal it", maxLength: 18 },
  { name: "savedLabel", label: "Saved label", type: "text", default: "Sealed", maxLength: 18 },
  { name: "paper", label: "Paper", type: "color", default: "#f1e8d6" },
  { name: "gloss", label: "Wax gloss", type: "range", min: 0.2, max: 1.6, step: 0.1, default: 0.9 },
];

/** An irregular wax puddle outline, deterministic. */
function blob(r: number): string {
  const pts: string[] = [];
  const N = 36;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = r * (1 + 0.06 * Math.sin(a * 3 + 0.4) + 0.04 * Math.sin(a * 5 + 1.7) + 0.025 * Math.sin(a * 9 + 2.2));
    pts.push(`${(Math.cos(a) * k).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`);
  }
  return `M${pts.join(" L")}Z`;
}

const stop = (offset: string, c: string): Kid => h("stop", { offset, "stop-color": c });

function lightFilter(id: string, gloss: number, azimuth: number, blur: number, scale: number): Kid {
  return h(
    "filter",
    { id, x: "-30%", y: "-30%", width: "160%", height: "160%" },
    h("feGaussianBlur", { in: "SourceAlpha", stdDeviation: blur, result: "b" }),
    h(
      "feSpecularLighting",
      { in: "b", surfaceScale: scale, specularConstant: gloss, specularExponent: 24, "lighting-color": "#ffffff", result: "s" },
      h("feDistantLight", { azimuth, elevation: 38 }),
    ),
    h("feComposite", { in: "s", in2: "SourceAlpha", operator: "in", result: "s2" }),
    h("feDiffuseLighting", { in: "b", surfaceScale: scale, diffuseConstant: 1.25, "lighting-color": "#ffffff", result: "d" }, h("feDistantLight", { azimuth, elevation: 55 })),
    h("feComposite", { in: "d", in2: "SourceGraphic", operator: "arithmetic", k1: 1, k2: 0, k3: 0, k4: 0, result: "lit" }),
    h("feComposite", { in: "s2", in2: "lit", operator: "arithmetic", k1: 0, k2: 1, k3: 1, k4: 0, result: "o" }),
    h("feComposite", { in: "o", in2: "SourceAlpha", operator: "in" }),
  );
}

function sealSvg(mono: string, gloss: number): Kid {
  const C = "4 -2";
  const shards = [
    `${C} 130 -108 130 130 -24 134`,
    `${C} -24 134 -130 130 -134 -44`,
    `${C} -134 -44 -130 -130 130 -130 130 -108`,
  ];
  return h(
    "svg",
    { class: "ws-svg", viewBox: "-70 -70 140 140", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("radialGradient", { id: "ws-wax-g", cx: "0.35", cy: "0.3", r: "0.85" }, stop("0", "var(--ws-wax-hi)"), stop("0.55", "var(--ws-wax)"), stop("1", "var(--ws-wax-lo)")),
      h("linearGradient", { id: "ws-brass", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "#7a5a22"), stop("0.35", "#e8c987"), stop("0.6", "#b48a3e"), stop("1", "#5d4216")),
      h("linearGradient", { id: "ws-wood", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "#3b2416"), stop("0.4", "#8a5a36"), stop("1", "#2a180e")),
      lightFilter("ws-lit", gloss, 225, 3.2, 5),
      lightFilter("ws-deboss", gloss * 0.8, 45, 1.1, 2.6),
      h(
        "g",
        { id: "ws-seal" },
        h("path", { d: blob(52), fill: "url(#ws-wax-g)", filter: "url(#ws-lit)" }),
        h(
          "g",
          { class: "ws-mark", filter: "url(#ws-deboss)" },
          h("circle", { r: 33, fill: "none", stroke: "var(--ws-wax-lo)", "stroke-width": 3 }),
          h("circle", { r: 27, fill: "none", stroke: "var(--ws-wax-lo)", "stroke-width": 1.4, "stroke-dasharray": "1.5 3.2" }),
          h("text", { class: "ws-mono", x: 0, y: 1, "text-anchor": "middle", "dominant-baseline": "central", fill: "var(--ws-wax-lo)" }, mono),
        ),
      ),
      shards.map((pts, i) => h("clipPath", { id: `ws-clip-${i}` }, h("polygon", { points: pts }))),
    ),
    h("circle", { class: "ws-ghost", r: 40, fill: "none", "stroke-width": 1.4, "stroke-dasharray": "3 5" }),
    h("ellipse", { class: "ws-shadow", cx: 3, cy: 6, rx: 54, ry: 52 }),
    h(
      "g",
      { class: "ws-puddle" },
      shards.map((_, i) => h("g", { class: `ws-shard ws-shard-${i}` }, h("use", { href: "#ws-seal", "clip-path": `url(#ws-clip-${i})` }))),
      h("path", { class: "ws-crack", d: "M4 -2 L58 -48 M4 -2 L-14 56 M4 -2 L-58 -20 M30 -24 l8 6 M-4 26 l-8 2", fill: "none", stroke: "#1a0507", "stroke-width": 1.6, "stroke-linecap": "round" }),
    ),
    h("path", { class: "ws-drop", d: "M0 -12 C6 -2 9 4 9 8 A9 9 0 0 1 -9 8 C-9 4 -6 -2 0 -12Z", fill: "url(#ws-wax-g)" }),
    h(
      "g",
      { class: "ws-stick" },
      h("rect", { x: -9, y: -150, width: 18, height: 96, rx: 4, fill: "url(#ws-wax-g)" }),
      h("path", { d: "M-9 -58 q9 10 18 0 v6 q-9 10 -18 0z", fill: "var(--ws-wax-lo)" }),
      h("rect", { x: -9, y: -150, width: 5, height: 92, rx: 2, fill: "rgba(255,255,255,.22)" }),
    ),
    h(
      "g",
      { class: "ws-stamp" },
      h("ellipse", { cx: 0, cy: -2, rx: 40, ry: 9, fill: "#5d4216" }),
      h("rect", { x: -40, y: -26, width: 80, height: 24, rx: 4, fill: "url(#ws-brass)" }),
      h("path", { d: "M-16 -26 C-16 -48 -10 -58 -10 -70 L10 -70 C10 -58 16 -48 16 -26Z", fill: "url(#ws-brass)" }),
      h("path", { d: "M-20 -70 C-26 -110 -18 -150 0 -158 C18 -150 26 -110 20 -70Z", fill: "url(#ws-wood)" }),
      h("path", { d: "M-12 -78 C-16 -108 -12 -138 -4 -148", stroke: "rgba(255,230,190,.35)", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }),
    ),
  );
}

function etching(): Kid {
  const hatch: Kid[] = [];
  for (let i = 0; i < 46; i++) hatch.push(h("line", { x1: i * 10 - 40, y1: 0, x2: i * 10 + 30, y2: 120, stroke: "var(--ws-ink)", "stroke-width": 0.6, opacity: 0.35 }));
  return h(
    "svg",
    { class: "ws-etch", viewBox: "0 0 420 120", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" },
    h("defs", null, h("clipPath", { id: "ws-hills" }, h("path", { d: "M0 120 L0 78 C60 54 110 60 160 72 C220 86 260 46 320 50 C370 54 400 70 420 66 L420 120Z" }))),
    h("rect", { width: 420, height: 120, fill: "var(--ws-paper-lo)" }),
    h("circle", { cx: 300, cy: 46, r: 24, fill: "none", stroke: "var(--ws-ink)", "stroke-width": 1.2 }),
    [0, 1, 2, 3, 4].map((i) => h("line", { x1: 280, y1: 38 + i * 4, x2: 320, y2: 38 + i * 4, stroke: "var(--ws-ink)", "stroke-width": 0.6, opacity: 0.5 })),
    h("g", { "clip-path": "url(#ws-hills)" }, h("rect", { width: 420, height: 120, fill: "var(--ws-paper)" }), hatch),
    h("path", { d: "M0 78 C60 54 110 60 160 72 C220 86 260 46 320 50 C370 54 400 70 420 66", fill: "none", stroke: "var(--ws-ink)", "stroke-width": 1.4 }),
    h("path", { d: "M0 100 C80 88 140 96 210 104 C280 112 350 92 420 98", fill: "none", stroke: "var(--ws-ink)", "stroke-width": 1, opacity: 0.6 }),
  );
}

export const piece: Piece = {
  key: "wax-seal-save",
  component: "WaxSealSave",
  root: "dl-wax-seal",
  tag: "div",
  hint: "Press the button: the card is sealed in wax. Press again to crack it",
  css: `
.dl-wax-seal { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; min-height: var(--dl-fill, 520px); display: grid; place-items: center; padding: 64px 24px 40px; font-family: ${FONT.sans}; color: var(--ws-ink);
  background:
    radial-gradient(70% 80% at 18% 12%, rgba(255,248,232,.75), transparent 60%),
    repeating-linear-gradient(0deg, rgba(90,70,40,.05) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgba(90,70,40,.045) 0 1px, transparent 1px 4px),
    linear-gradient(160deg, var(--ws-linen-hi), var(--ws-linen) 55%, var(--ws-linen-lo)); }
${grainCss("dl-wax-seal", 0.1, 0.22)}
.dl-wax-seal *, .dl-wax-seal *::before, .dl-wax-seal *::after { box-sizing: border-box; }
.dl-wax-seal .ws-card { position: relative; width: min(100%, 470px); padding: 0 0 22px; border-radius: 6px; background: linear-gradient(170deg, var(--ws-paper-hi), var(--ws-paper) 60%, var(--ws-paper-lo)); transform: rotate(-1.2deg); box-shadow: 0 1px 0 rgba(255,255,255,.7) inset, 0 0 0 1px rgba(90,70,40,.12), 0 2px 3px rgba(60,40,20,.18), 0 26px 40px -18px rgba(60,40,20,.45), 0 60px 80px -40px rgba(60,40,20,.35); }
.dl-wax-seal .ws-etch { display: block; width: 100%; height: 118px; border-radius: 6px 6px 0 0; border-bottom: 1px solid rgba(60,40,20,.25); }
.dl-wax-seal .ws-body { padding: 20px 26px 0; }
.dl-wax-seal .ws-meta { margin: 0 0 8px; font-size: 13px; color: var(--ws-muted); }
.dl-wax-seal .ws-title { margin: 0 0 10px; font: 600 26px/1.12 ${FONT.serif}; letter-spacing: -0.01em; color: var(--ws-ink); text-wrap: balance; max-width: 15em; }
.dl-wax-seal .ws-dek { margin: 0 0 20px; font-size: 15px; line-height: 1.55; color: var(--ws-muted); max-width: 36ch; }
.dl-wax-seal .ws-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dl-wax-seal .ws-by { font-size: 13px; color: var(--ws-muted); }
.dl-wax-seal .ws-btn { display: inline-flex; align-items: center; gap: 10px; padding: 11px 20px 11px 14px; border: 0; border-radius: 999px; cursor: pointer; font: 650 15px ${FONT.sans}; color: #fff8ee; background: linear-gradient(180deg, var(--ws-wax-hi), var(--ws-wax) 60%, var(--ws-wax-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.25), 0 10px 18px -10px var(--ws-wax-lo), 0 2px 4px rgba(60,20,20,.25); transition: transform .45s cubic-bezier(.3,1.7,.5,1); }
.dl-wax-seal .ws-btn:hover { transform: translateY(-1px); }
.dl-wax-seal .ws-btn:active { transform: translateY(1px) scale(.97); }
.dl-wax-seal .ws-btn:focus-visible { outline: 3px solid var(--ws-ink); outline-offset: 3px; }
.dl-wax-seal .ws-btn[aria-pressed="true"] { background: linear-gradient(180deg, #fffaf0, #efe3cc); color: var(--ws-wax-ink); box-shadow: inset 0 0 0 1.5px var(--ws-wax), 0 2px 4px rgba(60,20,20,.15); }
.dl-wax-seal .ws-btn svg { width: 20px; height: 20px; }
.dl-wax-seal .ws-zone { position: absolute; top: -46px; right: 26px; width: 128px; height: 128px; pointer-events: none; z-index: 3; }
.dl-wax-seal .ws-svg { width: 100%; height: 100%; overflow: visible; }
.dl-wax-seal .ws-mono { font: italic 700 30px ${FONT.serif}; letter-spacing: -0.02em; }
.dl-wax-seal .ws-ghost { stroke: rgba(60,40,20,.28); transition: opacity .4s; }
.dl-wax-seal .ws-shadow { fill: rgba(40,10,10,.35); filter: blur(5px); opacity: 0; transform-box: fill-box; transform-origin: center; }
.dl-wax-seal .ws-puddle, .dl-wax-seal .ws-drop, .dl-wax-seal .ws-stick, .dl-wax-seal .ws-stamp, .dl-wax-seal .ws-shard, .dl-wax-seal .ws-mark { transform-box: fill-box; transform-origin: center; }
.dl-wax-seal .ws-puddle { opacity: 0; transform: scale(.2); }
.dl-wax-seal .ws-mark { opacity: 0; }
.dl-wax-seal .ws-crack { opacity: 0; stroke-dasharray: 90; stroke-dashoffset: 90; }
.dl-wax-seal .ws-drop, .dl-wax-seal .ws-stick, .dl-wax-seal .ws-stamp { opacity: 0; }
.dl-wax-seal .ws-stick { transform-origin: 50% 100%; }
/* Sealing: stick tilts and drips, the drop falls under gravity, the puddle spreads, the stamp presses. */
.dl-wax-seal.is-sealed .ws-ghost { opacity: 0; }
.dl-wax-seal.is-sealed .ws-stick { animation: ws-stick 1.1s cubic-bezier(.3,.7,.3,1) both; }
.dl-wax-seal.is-sealed .ws-drop { animation: ws-drop .55s cubic-bezier(.55,0,1,.6) .32s both; }
.dl-wax-seal.is-sealed .ws-puddle { animation: ws-pool .7s cubic-bezier(.2,1.5,.4,1) .82s both; }
.dl-wax-seal.is-sealed .ws-shadow { opacity: 1; transition: opacity .5s .82s; }
.dl-wax-seal.is-sealed .ws-stamp { animation: ws-stamp 1.5s cubic-bezier(.45,0,.2,1) 1.2s both; }
.dl-wax-seal.is-sealed .ws-mark { opacity: 1; transition: opacity .12s 1.95s; }
.dl-wax-seal.is-sealed .ws-puddle .ws-shard { animation: ws-press .5s cubic-bezier(.2,1.6,.4,1) 1.88s both; }
@keyframes ws-stick { 0% { opacity: 0; transform: translate(40px,-30px) rotate(30deg); } 25% { opacity: 1; transform: translate(10px,-6px) rotate(18deg); } 60% { opacity: 1; transform: translate(4px,0) rotate(24deg); } 100% { opacity: 0; transform: translate(50px,-40px) rotate(40deg); } }
@keyframes ws-drop { 0% { opacity: 1; transform: translateY(-60px) scale(.8,1.1); } 85% { opacity: 1; transform: translateY(0) scale(.9,1.15); } 100% { opacity: 0; transform: translateY(2px) scale(1.6,.5); } }
@keyframes ws-pool { 0% { opacity: 1; transform: scale(.18); } 100% { opacity: 1; transform: scale(1); } }
@keyframes ws-stamp { 0% { opacity: 0; transform: translateY(-120px); } 22% { opacity: 1; transform: translateY(-110px); } 48% { opacity: 1; transform: translateY(-4px); } 54% { transform: translateY(0) scale(1.03,.95); } 66% { opacity: 1; transform: translateY(-6px); } 100% { opacity: 0; transform: translateY(-150px) rotate(-6deg); } }
@keyframes ws-press { 0% { transform: scale(1.06,.94); } 100% { transform: scale(1); } }
/* Breaking: hairline cracks race out, then the shards fall away under gravity. */
.dl-wax-seal.is-cracking .ws-puddle { opacity: 1; transform: none; }
.dl-wax-seal.is-cracking .ws-mark { opacity: 1; }
.dl-wax-seal.is-cracking .ws-crack { opacity: 1; animation: ws-crack .3s ease-out both, ws-fade .3s ease-in .45s both; }
.dl-wax-seal.is-cracking .ws-shard-0 { animation: ws-fall-a 1s cubic-bezier(.5,0,.9,.5) .32s both; }
.dl-wax-seal.is-cracking .ws-shard-1 { animation: ws-fall-b 1.05s cubic-bezier(.5,0,.9,.5) .38s both; }
.dl-wax-seal.is-cracking .ws-shard-2 { animation: ws-fall-c .95s cubic-bezier(.5,0,.9,.5) .34s both; }
@keyframes ws-crack { to { stroke-dashoffset: 0; } }
@keyframes ws-fade { to { opacity: 0; } }
@keyframes ws-fall-a { 0% { transform: none; } 15% { transform: translate(4px,-3px) rotate(4deg); } 100% { opacity: 0; transform: translate(34px,170px) rotate(48deg); } }
@keyframes ws-fall-b { 0% { transform: none; } 15% { transform: translate(-3px,2px) rotate(-3deg); } 100% { opacity: 0; transform: translate(-30px,190px) rotate(-62deg); } }
@keyframes ws-fall-c { 0% { transform: none; } 15% { transform: translate(-2px,-5px) rotate(-5deg); } 100% { opacity: 0; transform: translate(12px,160px) rotate(30deg); } }
.dl-wax-seal .ws-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  .dl-wax-seal .ws-stick, .dl-wax-seal .ws-drop, .dl-wax-seal .ws-stamp { animation: none !important; opacity: 0 !important; }
  .dl-wax-seal.is-sealed .ws-puddle { animation: none; opacity: 1; transform: none; }
  .dl-wax-seal.is-sealed .ws-puddle .ws-shard { animation: none; }
  .dl-wax-seal.is-sealed .ws-mark, .dl-wax-seal.is-sealed .ws-shadow { transition: none; }
  .dl-wax-seal.is-cracking .ws-puddle, .dl-wax-seal.is-cracking .ws-crack, .dl-wax-seal.is-cracking .ws-shard { animation: none; opacity: 0; }
}`,
  vars: (v) => {
    const wax = color(v, "wax", "#8c1c24");
    const paper = color(v, "paper", "#f1e8d6");
    return {
      "--ws-wax": wax,
      "--ws-wax-hi": shade(wax, 0.3),
      "--ws-wax-lo": shade(wax, -0.5),
      "--ws-wax-ink": shade(wax, -0.25),
      "--ws-paper": paper,
      "--ws-paper-hi": shade(paper, 0.45),
      "--ws-paper-lo": shade(paper, -0.06),
      "--ws-linen": shade(paper, -0.14),
      "--ws-linen-hi": shade(paper, -0.06),
      "--ws-linen-lo": shade(paper, -0.26),
      "--ws-ink": "#2a211a",
      "--ws-muted": "#5e5247",
      "--ws-glow": alpha(wax, 0.4),
    };
  },
  markup: (v) => {
    const mono = (str(v, "monogram", "Rd") || "R").slice(0, 2);
    const save = str(v, "saveLabel", "Seal it") || "Save";
    return [
      h(
        "article",
        { class: "ws-card" },
        etching(),
        h(
          "div",
          { class: "ws-body" },
          h("p", { class: "ws-meta" }, "Sample article, 6 min read"),
          h("h3", { class: "ws-title" }, str(v, "title", "") || "Untitled"),
          h("p", { class: "ws-dek" }, "A visit to a print shop that still sets every invitation by hand, one lead letter at a time."),
          h(
            "div",
            { class: "ws-foot" },
            h("span", { class: "ws-by" }, "By Ines Marlow"),
            h(
              "button",
              { class: "ws-btn", type: "button", "aria-pressed": "false" },
              h(
                "svg",
                { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "aria-hidden": "true" },
                h("circle", { cx: 12, cy: 13, r: 7 }),
                h("path", { d: "M12 3v3M9.5 13.5c1 1.2 4 1.2 5 0M10 11h.01M14 11h.01" }),
              ),
              h("span", { class: "ws-label" }, save),
            ),
          ),
        ),
        h("div", { class: "ws-zone" }, sealSvg(mono, num(v, "gloss", 0.9))),
      ),
      h("p", { class: "ws-sr", role: "status", "aria-live": "polite" }),
    ];
  },
  opts: (v) => ({
    saveLabel: str(v, "saveLabel", "Seal it") || "Save",
    savedLabel: str(v, "savedLabel", "Sealed") || "Saved",
  }),
  optsType: "{ saveLabel: string; savedLabel: string; demo?: boolean }",
  events: [{ name: "change", prop: "onChange", detail: "boolean", doc: "Called with true when the card is sealed (saved) and false when the seal is cracked (removed)." }],
  helpers: [],
  script: `
  const btn = $«<HTMLButtonElement>»(".ws-btn");
  const label = $(".ws-label");
  const sr = $(".ws-sr");
  let sealed = false;
  let crackTimer = 0;
  const set = (next«: boolean», announce«: boolean») => {
    sealed = next;
    btn.setAttribute("aria-pressed", String(next));
    label.textContent = next ? o.savedLabel : o.saveLabel;
    window.clearTimeout(crackTimer);
    root.classList.remove("is-cracking");
    if (next) {
      // Force a reflow so re-sealing straight after a crack replays the whole pour.
      root.classList.remove("is-sealed");
      void root.offsetWidth;
      root.classList.add("is-sealed");
    } else {
      root.classList.remove("is-sealed");
      root.classList.add("is-cracking");
      crackTimer = window.setTimeout(() => root.classList.remove("is-cracking"), reduce ? 0 : 1500);
    }
    if (announce) sr.textContent = next ? "Saved: sealed in wax." : "Removed from saved: seal broken.";
    emit("change", next);
  };
  on(btn, "click", () => set(!sealed, true));
  cleanups.push(() => window.clearTimeout(crackTimer));

  if (o.demo) {
    if (reduce) set(true, false);
    else {
      const cycle = () => {
        set(true, false);
        later(() => set(false, false), 4600);
        later(cycle, 6600);
      };
      later(cycle, 500);
    }
  }
  return () => cleanups.forEach((f) => f());`,
  card: { width: 720, height: 450 },
};

export const entry = widgetEntry(piece, {
  name: "Wax seal save button",
  group: "button",
  summary: "A save button that seals the card in wax: a drip falls, pools and is pressed with a brass stamp; unsaving cracks the seal and the shards fall away.",
  description:
    "A journal card rests on linen. Press 'Seal it' and a stick of sealing wax tips over the corner, a single drop falls under gravity, spreads into an irregular glossy puddle, and a brass-and-walnut stamp presses down with a squash, leaving your monogram debossed in the wax. Press again and hairline cracks race out from the centre before three shards tumble off the card.\n\nThe wax is lit with real SVG lighting filters (specular highlights and diffuse shading from a key light), so the rim catches light and the monogram reads as pressed in rather than printed. The colour, monogram, copy and gloss are all controls, and the component reports the saved state through onChange.",
  controls,
  usage: `import { WaxSealSave } from "./wax-seal-save";

export default function Article() {
  return <WaxSealSave onChange={(saved) => console.log(saved ? "saved" : "removed")} />;
}

// HTML version: listen for the bubbling "wax-seal-save:change" event (event.detail is true or false).`,
  accessibility:
    "The control is a native button with aria-pressed and a visible label that changes between the save and saved wording, so state never relies on the seal artwork or its colour. A polite live region announces 'Saved' and 'Removed from saved'. The seal, stamp and wax stick are aria-hidden SVG. With prefers-reduced-motion the seal simply appears or disappears with no drip, stamp or falling shards.",
  tags: ["save", "bookmark", "toggle", "button", "wax-seal", "svg-filter", "card", "stamp"],
  tier: "premium",
  price: { amountMinor: 700, currency: "USD" },
  tone: "light",
});
