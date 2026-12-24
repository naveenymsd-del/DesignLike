import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "digits", label: "Code length", type: "range", min: 4, max: 8, step: 1, default: 6 },
  { name: "prompt", label: "Heading", type: "text", default: "Enter your access code", maxLength: 48 },
  { name: "hint", label: "Hint", type: "text", default: "We sent the digits to your phone. Paste them or type them in.", maxLength: 110 },
  { name: "success", label: "Success message", type: "text", default: "Vault open. Welcome back.", maxLength: 60 },
  { name: "steel", label: "Steel", type: "color", default: "#59626b" },
  { name: "brass", label: "Brass", type: "color", default: "#d4a95a" },
  { name: "backdrop", label: "Banking hall", type: "color", default: "#173a33" },
  { name: "spin", label: "Dial weight", type: "range", min: 0.5, max: 2, step: 0.1, default: 1 },
];

const C = 200;
const polar = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(C + r * Math.cos(a)).toFixed(2), +(C + r * Math.sin(a)).toFixed(2)];
};
const stop = (offset: string, v: string, op?: number): Kid =>
  h("stop", { offset, style: `stop-color: ${v}${op !== undefined ? `; stop-opacity: ${op}` : ""}` });

function housing(): Kid {
  const bars: Kid[] = [];
  const rows: [number, number, number][] = [
    [3, 252, 0],
    [2, 232, 19],
    [1, 212, 38],
  ];
  for (const [count, y, inset] of rows) {
    for (let i = 0; i < count; i++) {
      const x = 143 + inset + i * 38;
      bars.push(h("path", { d: `M${x} ${y + 20}h36l-7 -20h-22z`, fill: "url(#vd-gold)", stroke: "rgba(0,0,0,.35)", "stroke-width": 0.8 }));
      bars.push(h("path", { d: `M${x + 8} ${y + 2}h18`, stroke: "rgba(255,255,255,.55)", "stroke-width": 1.2 }));
    }
  }
  return h(
    "svg",
    { class: "vd-housing", viewBox: "0 0 400 400", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("linearGradient", { id: "vd-plate", x1: "0", y1: "0", x2: "1", y2: "1" }, stop("0", "var(--vd-steel-hi)"), stop("0.5", "var(--vd-steel)"), stop("1", "var(--vd-steel-lo)")),
      h("radialGradient", { id: "vd-glow", cx: "0.5", cy: "0.42", r: "0.62" }, stop("0", "var(--vd-brass-hi)", 0.95), stop("0.45", "var(--vd-brass)", 0.45), stop("1", "#060606", 1)),
      h("linearGradient", { id: "vd-gold", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--vd-brass-hi)"), stop("0.6", "var(--vd-brass)"), stop("1", "var(--vd-brass-lo)")),
      h("radialGradient", { id: "vd-rivet", cx: "0.35", cy: "0.3", r: "0.7" }, stop("0", "var(--vd-steel-hi)"), stop("1", "var(--vd-steel-lo)")),
      h("clipPath", { id: "vd-hole" }, h("circle", { cx: C, cy: C, r: 160 })),
    ),
    h("rect", { x: 6, y: 6, width: 388, height: 388, rx: 30, fill: "url(#vd-plate)" }),
    h("rect", { x: 6.5, y: 6.5, width: 387, height: 387, rx: 30, fill: "none", stroke: "rgba(255,255,255,.18)" }),
    h("rect", { x: 18, y: 18, width: 364, height: 364, rx: 22, fill: "none", stroke: "rgba(0,0,0,.25)" }),
    [
      [34, 34],
      [366, 34],
      [34, 366],
      [366, 366],
    ].map(([x, y]) => h("circle", { cx: x, cy: y, r: 7, fill: "url(#vd-rivet)", stroke: "rgba(0,0,0,.45)" })),
    h("circle", { cx: C, cy: C, r: 170, fill: "var(--vd-steel-lo)" }),
    h("circle", { cx: C, cy: C, r: 170, fill: "none", stroke: "rgba(255,255,255,.12)" }),
    h(
      "g",
      { "clip-path": "url(#vd-hole)" },
      h("rect", { x: 30, y: 30, width: 340, height: 340, fill: "url(#vd-glow)", class: "vd-interior" }),
      h("rect", { x: 40, y: 272, width: 320, height: 6, fill: "rgba(0,0,0,.45)" }),
      bars,
      h("rect", { x: 40, y: 150, width: 320, height: 4, fill: "rgba(0,0,0,.35)" }),
      h("circle", { cx: C, cy: C, r: 160, fill: "none", stroke: "rgba(0,0,0,.8)", "stroke-width": 26 }),
    ),
  );
}

function door(): Kid {
  const bolts: Kid[] = [];
  for (let i = 0; i < 8; i++) {
    const a = i * 45 + 22.5;
    bolts.push(
      h("g", { transform: `rotate(${a} ${C} ${C})` }, h("rect", { class: "vd-bolt", x: 187, y: 28, width: 26, height: 36, rx: 4, fill: "url(#vd-bolt)", stroke: "rgba(0,0,0,.45)" })),
    );
  }
  const ticks: Kid[] = [];
  for (let i = 0; i < 50; i++) {
    const major = i % 5 === 0;
    const [x1, y1] = polar(major ? 83 : 87, i * 7.2);
    const [x2, y2] = polar(94, i * 7.2);
    ticks.push(h("line", { x1, y1, x2, y2, stroke: major ? "#24211c" : "#6b665c", "stroke-width": major ? 2 : 1 }));
  }
  const numbers: Kid[] = [];
  for (let d = 0; d < 10; d++) {
    numbers.push(
      h("text", { x: C, y: C - 66, transform: `rotate(${d * 36} ${C} ${C})`, "text-anchor": "middle", "dominant-baseline": "central", class: "vd-num" }, String(d)),
    );
  }
  const spokes: Kid[] = [];
  for (const a of [30, 150, 270]) {
    const [x1, y1] = polar(104, a);
    const [x2, y2] = polar(134, a);
    spokes.push(h("line", { x1, y1, x2, y2, stroke: "url(#vd-gold)", "stroke-width": 9, "stroke-linecap": "round" }));
    spokes.push(h("circle", { cx: x2, cy: y2, r: 10, fill: "url(#vd-knob)", stroke: "rgba(0,0,0,.4)" }));
    spokes.push(h("circle", { cx: x2 - 3, cy: y2 - 3, r: 3, fill: "rgba(255,255,255,.6)" }));
  }
  return h(
    "svg",
    { viewBox: "0 0 400 400", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("radialGradient", { id: "vd-door", cx: "0.34", cy: "0.28", r: "0.9" }, stop("0", "var(--vd-steel-hi)"), stop("0.5", "var(--vd-steel)"), stop("1", "var(--vd-steel-lo)")),
      h("radialGradient", { id: "vd-face", cx: "0.4", cy: "0.32", r: "0.8" }, stop("0", "#f6f2ea"), stop("0.7", "#d3cdc1"), stop("1", "#9d978c")),
      h("radialGradient", { id: "vd-knob", cx: "0.35", cy: "0.3", r: "0.75" }, stop("0", "var(--vd-brass-hi)"), stop("1", "var(--vd-brass-lo)")),
      h("linearGradient", { id: "vd-bolt", x1: "0", y1: "0", x2: "1", y2: "0" }, stop("0", "var(--vd-steel-lo)"), stop("0.5", "var(--vd-steel-hi)"), stop("1", "var(--vd-steel-lo)")),
    ),
    h("g", { class: "vd-bolts" }, bolts),
    h("circle", { cx: C, cy: C, r: 152, fill: "url(#vd-door)", stroke: "var(--vd-steel-lo)", "stroke-width": 3 }),
    h("circle", { cx: C, cy: C, r: 150, fill: "none", stroke: "rgba(255,255,255,.22)", "stroke-width": 1, "stroke-dasharray": "220 740", transform: `rotate(-150 ${C} ${C})` }),
    h("circle", { cx: C, cy: C, r: 141, fill: "none", stroke: "rgba(255,255,255,.1)", "stroke-width": 1.5 }),
    h("circle", { cx: C, cy: C, r: 137, fill: "none", stroke: "rgba(0,0,0,.35)", "stroke-width": 2 }),
    h("circle", { cx: C, cy: C, r: 118, fill: "none", stroke: "rgba(0,0,0,.25)", "stroke-width": 1 }),
    h("rect", { x: 36, y: 128, width: 22, height: 40, rx: 6, fill: "url(#vd-gold)", stroke: "rgba(0,0,0,.4)" }),
    h("rect", { x: 36, y: 232, width: 22, height: 40, rx: 6, fill: "url(#vd-gold)", stroke: "rgba(0,0,0,.4)" }),
    h("g", { class: "vd-wheel" }, spokes),
    h(
      "g",
      { class: "vd-dial", transform: `rotate(0 ${C} ${C})` },
      h("circle", { cx: C + 3, cy: C + 6, r: 106, fill: "rgba(0,0,0,.45)" }),
      h("circle", { cx: C, cy: C, r: 104, fill: "url(#vd-door)" }),
      h("circle", { cx: C, cy: C, r: 101, fill: "none", stroke: "var(--vd-steel-lo)", "stroke-width": 6, "stroke-dasharray": "2.2 2.2" }),
      h("circle", { cx: C, cy: C, r: 96, fill: "url(#vd-face)" }),
      ticks,
      numbers,
      h("circle", { cx: C, cy: C, r: 34, fill: "url(#vd-door)", stroke: "rgba(0,0,0,.35)" }),
      h("circle", { cx: C, cy: C, r: 26, fill: "none", stroke: "rgba(255,255,255,.16)", "stroke-width": 1 }),
      h("rect", { x: C - 5, y: C - 30, width: 10, height: 60, rx: 5, fill: "url(#vd-knob)" }),
    ),
    h("path", { d: `M${C - 72} ${C - 62}a96 96 0 0 1 70 -33`, stroke: "rgba(255,255,255,.55)", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }),
    h("path", { class: "vd-marker", d: `M${C - 8} 86h16l-8 12z`, fill: "url(#vd-gold)", stroke: "rgba(0,0,0,.5)", "stroke-width": 0.8 }),
  );
}

export const piece: Piece = {
  key: "vault-dial-otp",
  component: "VaultDialOtp",
  root: "dl-vault-otp",
  tag: "div",
  hint: "Type or paste a code: each digit turns the dial",
  css: `
.dl-vault-otp { position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 560px); overflow: hidden; container-type: inline-size; color: #f3ead8; font-family: ${FONT.sans};
  background:
    radial-gradient(55% 75% at 22% 30%, var(--vd-key), transparent 70%),
    linear-gradient(180deg, transparent 0 74%, rgba(0,0,0,.28) 74%, rgba(0,0,0,.5) 100%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.028) 0 1px, transparent 1px 120px, rgba(0,0,0,.12) 120px 122px, transparent 122px 240px),
    linear-gradient(180deg, var(--vd-bg-hi) 0%, var(--vd-bg) 60%, var(--vd-bg-lo) 100%); }
${grainCss("dl-vault-otp", 0.08, 0.45)}
.dl-vault-otp *, .dl-vault-otp *::before, .dl-vault-otp *::after { box-sizing: border-box; }
.dl-vault-otp .vd-scene { position: relative; min-height: inherit; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); align-items: center; gap: clamp(24px, 6cqi, 72px); padding: clamp(24px, 5cqi, 56px); }
.dl-vault-otp .vd-vault { position: relative; justify-self: end; width: min(100%, 380px); aspect-ratio: 1; perspective: 1100px; }
.dl-vault-otp .vd-vault::before { content: ""; position: absolute; left: 2%; right: 2%; bottom: -10%; height: 16%; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.7), transparent); }
.dl-vault-otp .vd-vault::after { content: ""; position: absolute; inset: 10%; border-radius: 50%; background: radial-gradient(closest-side, var(--vd-glow), transparent 75%); opacity: 0; transform: translateX(-4%) scale(1.6); transition: opacity 1.2s ease .5s; pointer-events: none; mix-blend-mode: screen; }
.dl-vault-otp .vd-housing, .dl-vault-otp .vd-door, .dl-vault-otp .vd-door svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
.dl-vault-otp .vd-housing { filter: drop-shadow(0 26px 30px rgba(0,0,0,.55)) drop-shadow(0 4px 6px rgba(0,0,0,.4)); }
.dl-vault-otp .vd-interior { opacity: .2; transition: opacity 1s ease .4s; }
.dl-vault-otp .vd-door { transform-origin: 12% 50%; transition: transform 1.6s cubic-bezier(.5,0,.15,1.08) .45s, filter 1.5s ease .45s; filter: drop-shadow(0 12px 14px rgba(0,0,0,.6)); }
.dl-vault-otp .vd-door::after { content: ""; position: absolute; inset: 12%; border-radius: 50%; pointer-events: none; background: conic-gradient(from 210deg, transparent 0 8%, rgba(255,255,255,.18) 14%, transparent 22% 52%, rgba(255,255,255,.1) 60%, transparent 68%), repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.04) 0 1px, transparent 1px 3px); mix-blend-mode: overlay; }
.dl-vault-otp .vd-bolt { transition: transform .5s cubic-bezier(.6,0,.3,1); }
.dl-vault-otp .vd-bolts g:nth-child(2n) .vd-bolt { transition-delay: .06s; }
.dl-vault-otp .vd-wheel { transform-box: view-box; transform-origin: 50% 50%; transition: transform .8s cubic-bezier(.4,0,.2,1.25); }
.dl-vault-otp .vd-num { font: 700 17px ${FONT.display}; fill: #24211c; }
.dl-vault-otp .vd-marker { filter: drop-shadow(0 1px 1px rgba(0,0,0,.6)); }
.dl-vault-otp.is-unlocking .vd-bolt { transform: translateY(26px); }
.dl-vault-otp.is-unlocking .vd-wheel { transform: rotate(-120deg); }
.dl-vault-otp.is-open .vd-door { transform: rotateY(-76deg); filter: drop-shadow(-18px 12px 18px rgba(0,0,0,.7)) brightness(.78); }
.dl-vault-otp.is-open .vd-interior { opacity: 1; }
.dl-vault-otp.is-open .vd-vault::after { opacity: .9; }
.dl-vault-otp.is-denied .vd-door, .dl-vault-otp.is-denied .vd-code { animation: vd-shake .45s cubic-bezier(.36,.07,.19,.97); }
@keyframes vd-shake { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
.dl-vault-otp .vd-panel { position: relative; max-width: 480px; }
.dl-vault-otp .vd-kicker { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 14px; font-size: 13px; color: var(--vd-muted); }
.dl-vault-otp .vd-kicker::before { content: ""; width: 22px; height: 1px; background: var(--vd-brass); }
.dl-vault-otp .vd-title { margin: 0 0 10px; font: 700 clamp(28px, 4.4cqi, 40px)/1.02 ${FONT.display}; letter-spacing: -0.035em; color: #f8f1e2; text-wrap: balance; text-shadow: 0 2px 18px rgba(0,0,0,.35); }
.dl-vault-otp .vd-hint { margin: 0 0 26px; font-size: 15px; line-height: 1.55; color: var(--vd-muted); max-width: 40ch; }
.dl-vault-otp .vd-code { display: grid; grid-template-columns: repeat(var(--vd-n), minmax(0, 54px)); gap: clamp(6px, 1.2cqi, 10px); padding: 12px; border-radius: 18px; background: linear-gradient(180deg, var(--vd-brass-hi), var(--vd-brass) 45%, var(--vd-brass-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,0,0,.25), 0 22px 34px -14px rgba(0,0,0,.8), 0 3px 6px rgba(0,0,0,.35); width: max-content; max-width: 100%; }
.dl-vault-otp .vd-cell { position: relative; display: block; }
.dl-vault-otp .vd-led { position: absolute; top: 6px; left: 50%; width: 6px; height: 6px; margin-left: -3px; border-radius: 50%; background: #3a2a1a; box-shadow: inset 0 1px 1px rgba(0,0,0,.6); transition: background .25s, box-shadow .25s; pointer-events: none; }
.dl-vault-otp .vd-cell.is-set .vd-led { background: #9af3b9; box-shadow: 0 0 8px #5be08f, inset 0 -1px 1px rgba(0,0,0,.3); }
.dl-vault-otp .vd-digit { width: 100%; height: 70px; padding: 10px 0 0; border: 0; border-radius: 10px; text-align: center; font: 700 32px/1 ${FONT.display}; color: #fbf3e2; caret-color: var(--vd-brass-hi); background: linear-gradient(180deg, #050506, #17181b 55%, #0d0e10); box-shadow: inset 0 3px 8px rgba(0,0,0,.9), inset 0 -1px 0 rgba(255,255,255,.08), 0 1px 0 rgba(255,255,255,.4); outline: none; transition: box-shadow .2s; }
.dl-vault-otp .vd-digit:focus-visible { box-shadow: inset 0 3px 8px rgba(0,0,0,.9), 0 0 0 3px #fff6df, 0 0 0 5px rgba(0,0,0,.6); }
.dl-vault-otp .vd-digit[readonly] { color: #b4f5cb; }
.dl-vault-otp .vd-status { min-height: 1.5em; margin: 18px 0 0; font-size: 15px; color: var(--vd-muted); }
.dl-vault-otp.is-open .vd-status { color: #f8f1e2; font-weight: 600; }
.dl-vault-otp .vd-reset { margin-top: 14px; padding: 11px 20px; border-radius: 999px; border: 0; background: linear-gradient(180deg, var(--vd-brass-hi), var(--vd-brass)); color: #2a1f0e; font: 650 14px ${FONT.sans}; cursor: pointer; box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 8px 18px -8px rgba(0,0,0,.7); transition: transform .3s cubic-bezier(.3,1.6,.5,1); }
.dl-vault-otp .vd-reset:hover { transform: translateY(-1px); }
.dl-vault-otp .vd-reset:focus-visible { outline: 2px solid #fff6df; outline-offset: 3px; }
.dl-vault-otp .vd-reset[hidden] { display: none; }
@container (max-width: 640px) {
  .dl-vault-otp .vd-scene { grid-template-columns: 1fr; justify-items: center; text-align: center; }
  .dl-vault-otp .vd-vault { justify-self: center; width: min(78%, 300px); }
  .dl-vault-otp .vd-hint, .dl-vault-otp .vd-code { margin-inline: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .dl-vault-otp .vd-door, .dl-vault-otp .vd-bolt, .dl-vault-otp .vd-wheel, .dl-vault-otp .vd-interior, .dl-vault-otp .vd-vault::after { transition-duration: .01s; transition-delay: 0s; }
  .dl-vault-otp.is-denied .vd-door, .dl-vault-otp.is-denied .vd-code { animation: none; }
}`,
  vars: (v) => {
    const steel = color(v, "steel", "#59626b");
    const brass = color(v, "brass", "#d4a95a");
    const bg = color(v, "backdrop", "#173a33");
    return {
      "--vd-n": String(Math.round(num(v, "digits", 6))),
      "--vd-steel": steel,
      "--vd-steel-hi": shade(steel, 0.48),
      "--vd-steel-lo": shade(steel, -0.58),
      "--vd-brass": brass,
      "--vd-brass-hi": shade(brass, 0.45),
      "--vd-brass-lo": shade(brass, -0.45),
      "--vd-glow": alpha(shade(brass, 0.3), 0.6),
      "--vd-key": alpha(shade(brass, 0.55), 0.16),
      "--vd-bg": bg,
      "--vd-bg-hi": shade(bg, 0.1),
      "--vd-bg-lo": shade(bg, -0.55),
      "--vd-muted": "#cfc6b2",
    };
  },
  markup: (v) => {
    const n = Math.round(num(v, "digits", 6));
    const prompt = str(v, "prompt", "Enter your access code") || "Enter your access code";
    return [
      h(
        "div",
        { class: "vd-scene" },
        h("div", { class: "vd-vault", "aria-hidden": "true" }, housing(), h("div", { class: "vd-door" }, door())),
        h(
          "div",
          { class: "vd-panel" },
          h("p", { class: "vd-kicker" }, "Two-step check"),
          h("h2", { class: "vd-title" }, prompt),
          h("p", { class: "vd-hint" }, str(v, "hint", "")),
          h(
            "div",
            { class: "vd-code", role: "group", "aria-label": prompt },
            Array.from({ length: n }, (_, i) =>
              h(
                "span",
                { class: "vd-cell" },
                h("input", {
                  class: "vd-digit",
                  type: "text",
                  inputmode: "numeric",
                  pattern: "[0-9]*",
                  autocomplete: i === 0 ? "one-time-code" : "off",
                  spellcheck: "false",
                  "aria-label": `Digit ${i + 1} of ${n}`,
                }),
                h("span", { class: "vd-led", "aria-hidden": "true" }),
              ),
            ),
          ),
          h("p", { class: "vd-status", role: "status", "aria-live": "polite" }, `Waiting for ${n} digits`),
          h("button", { class: "vd-reset", type: "button", hidden: true }, "Lock the vault again"),
        ),
      ),
    ];
  },
  opts: (v) => ({
    success: str(v, "success", "Vault open. Welcome back.") || "Vault open.",
    spin: num(v, "spin", 1),
  }),
  optsType: "{ success: string; spin: number; demo?: boolean }",
  events: [
    {
      name: "complete",
      prop: "onComplete",
      detail: "string",
      returns: "boolean | void | Promise<boolean | void>",
      doc: "Called with the full code. Return (or resolve) false to reject it: the dial shakes and the tumblers clear.",
    },
  ],
  helpers: ["loop"],
  script: `
  const inputs = $$«<HTMLInputElement>»(".vd-digit");
  const cells = $$(".vd-cell");
  const dial = $«<SVGGElement>»(".vd-dial");
  const status = $(".vd-status");
  const reset = $«<HTMLButtonElement>»(".vd-reset");
  const n = inputs.length;
  let rot = 0, vel = 0, target = 0, turns = 0;
  let busy = false, open = false, nextAt = 0;
  const queue«: number[]» = [];

  const draw = () => dial.setAttribute("transform", "rotate(" + rot.toFixed(2) + " 200 200)");
  const spinTo = (d«: number») => {
    // Combination-lock style: alternate clockwise and counter-clockwise turns.
    const a = -d * 36;
    let delta;
    if (turns % 2 === 0) {
      delta = (((a - target) % 360) + 360) % 360;
      if (delta < 40) delta += 360;
      target += delta;
    } else {
      delta = (((target - a) % 360) + 360) % 360;
      if (delta < 40) delta += 360;
      target -= delta;
    }
    turns++;
  };
  const focusAt = (i«: number») => {
    const el = inputs[Math.max(0, Math.min(n - 1, i))];
    if (!o.demo && el && root.contains(document.activeElement)) el.focus({ preventScroll: true });
  };
  const code = () => inputs.map((i) => i.value).join("");
  const sync = () => {
    inputs.forEach((inp, i) => { cells[i].classList.toggle("is-set", inp.value !== ""); inp.dataset.v = inp.value; });
    if (open || busy) return;
    const filled = inputs.filter((i) => i.value).length;
    status.textContent = filled === 0 ? "Waiting for " + n + " digits" : filled + " of " + n + " digits entered";
    if (filled === n) check();
  };
  const set = (i«: number», d«: string») => {
    inputs[i].value = d;
    queue.push(+d);
  };
  const fillFrom = (i«: number», digits«: string») => {
    const chars = digits.slice(0, n - i).split("");
    chars.forEach((d, j) => set(i + j, d));
    sync();
    focusAt(i + chars.length);
  };

  const check = () => {
    busy = true;
    status.textContent = "Turning the tumblers…";
    const wait = () => {
      if (queue.length || Math.abs(target - rot) > 1.5) { later(wait, 120); return; }
      let verdict«: unknown»;
      try { verdict = emit("complete", code()); } catch { verdict = undefined; }
      Promise.resolve(verdict).then((ok) => (ok === false ? deny() : unlock()), () => deny());
    };
    later(wait, reduce ? 0 : 250);
  };
  const unlock = () => {
    open = true;
    busy = false;
    inputs.forEach((i) => (i.readOnly = true));
    root.classList.add("is-unlocking");
    later(() => root.classList.add("is-open"), reduce ? 0 : 520);
    status.textContent = o.success;
    reset.hidden = false;
    if (!o.demo && root.contains(document.activeElement)) reset.focus({ preventScroll: true });
  };
  const deny = () => {
    busy = false;
    root.classList.add("is-denied");
    status.textContent = "That code did not open the vault. Check it and try again.";
    later(() => {
      root.classList.remove("is-denied");
      inputs.forEach((i) => (i.value = ""));
      sync();
      status.textContent = "That code did not open the vault. Check it and try again.";
      focusAt(0);
    }, reduce ? 50 : 520);
  };
  const lock = () => {
    root.classList.remove("is-open");
    later(() => root.classList.remove("is-unlocking"), reduce ? 0 : 1300);
    open = false;
    busy = false;
    queue.length = 0;
    inputs.forEach((i) => { i.value = ""; i.readOnly = false; });
    reset.hidden = true;
    turns = 0;
    spinTo(0);
    sync();
    if (!o.demo) inputs[0].focus({ preventScroll: true });
  };

  inputs.forEach((inp, i) => {
    on(inp, "focus", () => inp.select());
    on(inp, "input", () => {
      if (inp.readOnly) return;
      let digits = inp.value.replace(/\\D/g, "");
      const prev = inp.dataset.v || "";
      if (digits.length === 2 && prev) digits = digits.startsWith(prev) ? digits.slice(1) : digits.slice(0, 1);
      if (!digits) { inp.value = ""; sync(); return; }
      if (digits.length > 1) { fillFrom(i, digits); return; }
      set(i, digits);
      sync();
      focusAt(i + 1);
    });
    on«<KeyboardEvent>»(inp, "keydown", (e) => {
      if (e.key === "Backspace" && !inp.value && i > 0 && !inp.readOnly) {
        e.preventDefault();
        inputs[i - 1].value = "";
        sync();
        focusAt(i - 1);
      } else if (e.key === "ArrowLeft") { e.preventDefault(); focusAt(i - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); focusAt(i + 1); }
      else if (e.key === "Home") { e.preventDefault(); focusAt(0); }
      else if (e.key === "End") { e.preventDefault(); focusAt(n - 1); }
    });
    on«<ClipboardEvent>»(inp, "paste", (e) => {
      if (inp.readOnly) return;
      const digits = (e.clipboardData ? e.clipboardData.getData("text") : "").replace(/\\D/g, "");
      e.preventDefault();
      if (digits) fillFrom(i, digits);
    });
  });
  on(reset, "click", lock);

  // The dial: an under-damped spring, so it overshoots a hair and settles like a heavy wheel.
  loop((t, dt) => {
    if (queue.length && t >= nextAt) {
      spinTo(queue.shift() «as number»);
      nextAt = t + 0.42 / o.spin;
    }
    if (reduce || dt === 0) { if (reduce) { rot = target; vel = 0; } draw(); return; }
    const k = 70 * o.spin * o.spin;
    const c = 2 * Math.sqrt(k) * 0.62;
    vel += ((target - rot) * k - vel * c) * dt;
    rot += vel * dt;
    if (Math.abs(target - rot) < 0.02 && Math.abs(vel) < 0.02) { rot = target; vel = 0; }
    draw();
  });
  // Card thumbnails play the whole story on a loop.
  const demo = () => {
    if (!o.demo) return;
    const digits = "4071936258".slice(0, n);
    if (reduce) { fillFrom(0, digits.slice(0, Math.ceil(n / 2))); return; }
    digits.split("").forEach((d, i) => later(() => { set(i, d); sync(); }, 700 + i * 560));
    const end = 700 + n * 560 + 4200;
    later(lock, end);
    later(demo, end + 1400);
  };
  sync();
  demo();
  return () => cleanups.forEach((f) => f());`,
  card: { width: 820, height: 512 },
};

export const entry = widgetEntry(piece, {
  name: "Vault dial code input",
  group: "interactive",
  summary: "A one-time-code input built into a bank vault: every digit spins the combination dial, and the door swings open when the code is complete.",
  description:
    "A machined steel vault door with a numbered combination dial sits in a bottle-green banking hall beside a row of brass-bezelled tumbler windows. Each digit you type (or paste, or receive through SMS autofill) turns the dial to that number, alternating clockwise and counter-clockwise like a real combination lock, on a heavy, slightly overshooting spring. When the last digit lands, the bolts draw back, the spoke wheel turns, and the door swings open on its hinge to a warm glow and stacked bullion.\n\nUnder the craft it is a proper code field: real text inputs with numeric keyboards, one-time-code autocomplete, paste anywhere to fill, Backspace and arrow-key navigation, and a polite live region that reports progress. Your app decides whether the code is right: onComplete receives the code and can return false (or a promise of false) to make the dial shake and the tumblers clear.",
  controls,
  usage: `import { VaultDialOtp } from "./vault-dial-otp";

export default function Verify() {
  return (
    <VaultDialOtp
      onComplete={async (code) => {
        const res = await fetch("/api/verify", { method: "POST", body: JSON.stringify({ code }) });
        return res.ok; // false shakes the dial and clears the tumblers
      }}
    />
  );
}

// HTML version: listen for the bubbling "vault-dial-otp:complete" event and call
// event.preventDefault() to reject the code.`,
  accessibility:
    "Each tumbler is a labelled text input (Digit 1 of 6...) with inputmode=numeric and one-time-code autocomplete on the first, grouped under the heading's name. Paste fills from the focused box; Backspace on an empty box steps back; arrows, Home and End move between boxes. Progress, success and rejection are announced through a polite live region, and filled boxes show a lit indicator plus the digit itself, so state never relies on colour. After unlocking, focus moves to the real 'Lock the vault again' button. The vault illustration is aria-hidden. With prefers-reduced-motion the dial snaps to each number and the door opens without the swing.",
  tags: ["otp", "one-time-code", "input", "verification", "vault", "dial", "svg", "auth"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "dark",
  featured: true,
});
