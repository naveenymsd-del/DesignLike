import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type El, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "face", label: "Dial face", type: "color", default: "#121419" },
  { name: "needle", label: "Needle colour", type: "color", default: "#ff3b2f" },
  { name: "accent", label: "Backlight colour", type: "color", default: "#ffb547" },
  { name: "heading", label: "Heading", type: "text", default: "The numbers, read off the dial", maxLength: 56 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "glow", label: "Backlit instruments", type: "toggle", default: true },
];

const R = ".dl-gauges";

interface Dial {
  label: string;
  caption: string;
  min: number;
  max: number;
  value: number;
  unit: string;
  step: number;
  zone: [number, number];
  digits: number;
}
const DIALS: Dial[] = [
  { label: "On-time deliveries", caption: "Parcels delivered inside their window", min: 90, max: 100, value: 99.97, unit: "%", step: 2, zone: [90, 92], digits: 2 },
  { label: "Median dispatch time", caption: "From order placed to van assigned", min: 0, max: 120, value: 38, unit: "ms", step: 20, zone: [100, 120], digits: 0 },
];

const css = `
${R} {
  --face: #121419;
  --needle: #ff3b2f;
  --accent: #ffb547;
  --glow: 1;
  --motion: 1;
  --fg: #eef0f4;
  --muted: #9aa0ab;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, auto);
  color: var(--fg);
  background:
    radial-gradient(70% 50% at 50% 0%, color-mix(in oklab, var(--accent) calc(var(--glow) * 14%), transparent), transparent 70%),
    repeating-conic-gradient(from 45deg, #ffffff05 0 25%, #00000010 0 50%) 0 0 / 6px 6px,
    linear-gradient(#0f1014, #08090b);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .in { max-width: 1280px; margin: 0 auto; padding: clamp(36px, 6cqi, 88px) clamp(16px, 4.5cqi, 64px); }
${R} .head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 20px 40px; margin-bottom: clamp(24px, 4cqi, 48px); }
${R} h2 { margin: 0; max-width: 16ch; font-family: ${FONT.display}; font-weight: 700; font-size: clamp(32px, 4.6cqi, 60px); line-height: .98; letter-spacing: -.03em; text-wrap: balance; }
${R} .lede { margin: 16px 0 0; max-width: 46ch; font-size: 16px; line-height: 1.6; color: var(--muted); }
${R} .tools { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
${R} .note { display: inline-flex; align-items: center; gap: 8px; margin: 0; padding: 8px 12px; border-radius: 999px; font-size: 12.5px; color: var(--muted); background: #ffffff08; border: 1px solid #ffffff14; }
${R} .note svg { width: 14px; height: 14px; }
${R} .again { display: inline-flex; align-items: center; gap: 8px; padding: 11px 16px; border-radius: 12px; border: 1px solid #ffffff26; background: linear-gradient(#2a2d35, #17191e); color: var(--fg); font: 500 14px/1 ${FONT.sans}; cursor: pointer; box-shadow: inset 0 1px 0 #ffffff1a, 0 6px 16px -8px #000; transition: transform .2s, border-color .2s; }
${R} .again:hover { border-color: color-mix(in oklab, var(--accent) 60%, transparent); }
${R} .again:active { transform: translateY(1px); }
${R} .again svg { width: 15px; height: 15px; }
${R} .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(12px, 1.8cqi, 22px); }
${R} .pod { position: relative; display: flex; flex-direction: column; align-items: center; padding: 22px 18px 20px; border-radius: 22px; background: radial-gradient(120% 80% at 50% 0%, #22252c, #121318 70%); box-shadow: inset 0 1px 0 #ffffff12, inset 0 -18px 30px -18px #000, 0 24px 40px -24px #000; }
${R} .pod::before { content: ""; position: absolute; inset: 7px; border-radius: 16px; border: 1px dashed #ffffff12; pointer-events: none; }
${R} .pod h3 { margin: 0 0 16px; align-self: stretch; font: 500 13.5px/1.3 ${FONT.sans}; color: var(--muted); text-align: center; }
${R} .pod .cap { margin: 12px 0 0; font-size: 12.5px; line-height: 1.45; color: #727884; text-align: center; max-width: 24ch; }

${R} .dial { position: relative; width: min(100%, 230px); aspect-ratio: 1; }
${R} .bezel { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 210deg, #f4f4f6, #6e717a 12%, #d9dbe0 25%, #4a4d55 40%, #c9ccd2 55%, #5c5f68 70%, #eceef1 85%, #f4f4f6); box-shadow: 0 14px 30px -10px #000, 0 0 0 1px #000; }
${R} .bezel::after { content: ""; position: absolute; inset: 4%; border-radius: 50%; background: linear-gradient(#0b0c0f, #2b2e35); }
${R} .face { position: absolute; inset: 7%; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 42%, color-mix(in oklab, var(--face) 80%, #fff) 0%, var(--face) 55%, color-mix(in oklab, var(--face) 70%, #000) 100%); box-shadow: inset 0 6px 16px #000c; }
${R} .face::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 50% 60%, color-mix(in oklab, var(--accent) 40%, transparent), transparent 62%); opacity: calc(var(--glow) * .55); }
${R} .marks { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
${R} .tick { stroke: color-mix(in oklab, var(--fg) calc(100% - var(--glow) * 30%), var(--accent)); stroke-width: 1; }
${R} .tick.major { stroke-width: 2.4; }
${R} .num { fill: color-mix(in oklab, var(--fg) calc(100% - var(--glow) * 25%), var(--accent)); font: 600 13px ${FONT.sans}; }
${R} .lit { filter: drop-shadow(0 0 calc(var(--glow) * 3px) color-mix(in oklab, var(--accent) 80%, transparent)); }
${R} .zone { fill: none; stroke: var(--needle); stroke-width: 5; opacity: .85; }
${R} .unit { fill: var(--muted); font: 500 11px ${FONT.sans}; }
${R} .needle path { fill: var(--needle); }
${R} .needle { filter: drop-shadow(0 0 calc(var(--glow) * 5px) color-mix(in oklab, var(--needle) 70%, transparent)); }
${R} .shadow path { fill: #000; opacity: .45; }
${R} .hub { fill: url(#dl-gauges-hub); }
${R} .glass { position: absolute; inset: 7%; border-radius: 50%; pointer-events: none; background: linear-gradient(160deg, #ffffff2e 0%, #ffffff08 34%, transparent 35%), radial-gradient(100% 60% at 50% 100%, #ffffff0c, transparent 60%); box-shadow: inset 0 0 0 1px #ffffff14; }
${R} .read { margin: 14px 0 0; padding: 6px 12px; min-width: 9ch; border-radius: 8px; text-align: center; background: #050607; box-shadow: inset 0 1px 4px #000, 0 1px 0 #ffffff12; font: 600 17px/1.2 ${FONT.mono}; color: color-mix(in oklab, var(--accent) 85%, #fff); text-shadow: 0 0 calc(var(--glow) * 8px) color-mix(in oklab, var(--accent) 70%, transparent); font-variant-numeric: tabular-nums; }

${R} .odo-wrap { flex: 1; display: grid; place-items: center; width: 100%; min-height: 180px; }
${R} .odo { display: flex; align-items: center; padding: 10px; border-radius: 12px; background: linear-gradient(#3a3d45, #15161a); box-shadow: inset 0 1px 0 #ffffff26, 0 10px 24px -10px #000, 0 0 0 1px #000; }
${R} .window { display: flex; align-items: center; padding: 4px; gap: 3px; border-radius: 6px; background: #050506; box-shadow: inset 0 3px 8px #000; }
${R} .drum { position: relative; width: clamp(22px, 2.5cqi, 30px); height: clamp(36px, 4cqi, 46px); overflow: hidden; border-radius: 3px; background: linear-gradient(#0d0e11, #24262c 50%, #0d0e11); font: 700 clamp(22px, 2.6cqi, 30px)/1 ${FONT.mono}; color: #f2f2ee; }
${R} .drum.red { background: linear-gradient(#5e0d0a, #b3221a 50%, #5e0d0a); }
${R} .drum::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(#000d, #0000 30%, #ffffff12 50%, #0000 70%, #000d); }
${R} .strip { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; will-change: transform; }
${R} .strip b { display: grid; place-items: center; height: clamp(36px, 4cqi, 46px); font-weight: inherit; }
${R} .sep { color: #c9ccd2; font: 700 clamp(20px, 2.4cqi, 26px)/1 ${FONT.mono}; padding: 0 1px; align-self: flex-end; }
${R} .of { margin-left: 8px; color: var(--muted); font: 600 16px/1 ${FONT.sans}; }
${R} .odo-read { margin: 14px 0 0; font: 500 13px/1.4 ${FONT.sans}; color: var(--fg); text-align: center; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
@container (max-width: 1000px) {
  ${R} .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (max-width: 520px) {
  ${R} .grid { gap: 10px; }
  ${R} .pod { padding: 18px 10px 16px; border-radius: 18px; }
  ${R} .pod h3 { font-size: 12.5px; margin-bottom: 12px; }
  ${R} .pod .cap { display: none; }
  ${R} .read { font-size: 14px; }
  ${R} .num { font-size: 15px; }
  ${R} .drum { width: 17px; height: 30px; font-size: 18px; }
  ${R} .strip b { height: 30px; }
  ${R} .sep { font-size: 16px; }
  ${R} .odo { padding: 6px; }
  ${R} .odo-wrap { min-height: 120px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .again { transition: none; }
}
`;

const f1 = (x: number) => Math.round(x * 10) / 10;

function dial(d: Dial, i: number): El {
  const a0 = 135, sweep = 270;
  const ang = (v: number) => a0 + ((v - d.min) / (d.max - d.min)) * sweep;
  const pt = (deg: number, r: number) => [f1(100 + Math.cos((deg * Math.PI) / 180) * r), f1(100 + Math.sin((deg * Math.PI) / 180) * r)];
  const ticks: El[] = [];
  const minor = 25;
  for (let k = 0; k <= minor; k++) {
    const v = d.min + ((d.max - d.min) * k) / minor;
    const major = k % 5 === 0;
    const [x1, y1] = pt(ang(v), 82);
    const [x2, y2] = pt(ang(v), major ? 70 : 76);
    ticks.push(h("line", { class: major ? "tick major" : "tick", x1, y1, x2, y2 }));
  }
  const nums: El[] = [];
  for (let v = d.min; v <= d.max + 1e-9; v += d.step) {
    const [x, y] = pt(ang(v), 57);
    nums.push(h("text", { class: "num", x, y, "text-anchor": "middle", "dominant-baseline": "central" }, String(f1(v))));
  }
  const [zx1, zy1] = pt(ang(d.zone[0]), 88);
  const [zx2, zy2] = pt(ang(d.zone[1]), 88);
  const large = ang(d.zone[1]) - ang(d.zone[0]) > 180 ? 1 : 0;
  const needle = "M -16 -4.5 L 74 -1.2 L 80 0 L 74 1.2 L -16 4.5 Z";
  return h(
    "div",
    { class: "dial", "data-min": d.min, "data-max": d.max, "data-value": d.value, "data-digits": d.digits, "aria-hidden": "true" },
    h("div", { class: "bezel" }),
    h("div", { class: "face" }),
    h(
      "svg",
      { class: "marks", viewBox: "0 0 200 200" },
      i === 0
        ? h(
            "defs",
            null,
            h(
              "radialGradient",
              { id: "dl-gauges-hub", cx: "40%", cy: "35%", r: "70%" },
              h("stop", { offset: "0", "stop-color": "#ffffff" }),
              h("stop", { offset: ".5", "stop-color": "#8d9099" }),
              h("stop", { offset: "1", "stop-color": "#2a2c31" }),
            ),
          )
        : null,
      h("path", { class: "zone", d: `M ${zx1} ${zy1} A 88 88 0 ${large} 1 ${zx2} ${zy2}` }),
      h("g", { class: "lit" }, ticks, nums),
      h("text", { class: "unit", x: 100, y: 142, "text-anchor": "middle" }, d.unit),
      h("g", { class: "shadow", transform: `translate(3 5) rotate(${a0} 100 100)` }, h("path", { d: needle, transform: "translate(100 100)" })),
      h("g", { class: "needle", transform: `rotate(${a0} 100 100)` }, h("path", { d: needle, transform: "translate(100 100)" })),
      h("circle", { class: "hub", cx: 100, cy: 100, r: 11 }),
    ),
    h("i", { class: "glass" }),
  );
}

function strip(): El {
  return h("span", { class: "strip" }, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => h("b", null, n)));
}

function odometer(value: number, digits: number, opts: { decimals: number; commas: boolean; suffix?: string }): El {
  const kids: El[] = [];
  for (let k = digits - 1; k >= 0; k--) {
    const red = opts.decimals > 0 && k < opts.decimals;
    kids.push(h("span", { class: red ? "drum red" : "drum", "data-k": k }, strip()));
    if (opts.decimals > 0 && k === opts.decimals) kids.push(h("span", { class: "sep" }, "."));
    if (opts.commas && k > 0 && k % 3 === 0) kids.push(h("span", { class: "sep" }, ","));
  }
  return h(
    "div",
    { class: "odo-wrap" },
    h(
      "div",
      { class: "odo", "data-value": Math.round(value * Math.pow(10, opts.decimals)), "aria-hidden": "true" },
      h("div", { class: "window" }, kids),
      opts.suffix ? h("span", { class: "of" }, opts.suffix) : null,
    ),
  );
}

const info = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("circle", { cx: 8, cy: 8, r: 6.5, fill: "none", stroke: "currentColor", "stroke-width": 1.4 }), h("path", { d: "M8 7v4M8 5v.01", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round" }));
const replay = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8a5 5 0 1 0 1.5-3.6M3 2.5v2.5h2.5", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));

export const piece: Piece = {
  key: "gauges-stats",
  component: "GaugesStats",
  root: "dl-gauges",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "gauges-title" }),
  css,
  vars: (v) => ({
    "--face": color(v, "face", "#121419"),
    "--needle": color(v, "needle", "#ff3b2f"),
    "--accent": color(v, "accent", "#ffb547"),
    "--glow": bool(v, "glow", true) ? "1" : "0",
    "--motion": String(num(v, "motion", 1)),
  }),
  markup: (v) => [
    h(
      "div",
      { class: "in" },
      h(
        "div",
        { class: "head" },
        h(
          "div",
          null,
          h("h2", { id: "gauges-title" }, str(v, "heading", "The numbers, read off the dial")),
          h("p", { class: "lede" }, "How Kestrel Logistics moved last quarter, straight from the instrument panel."),
        ),
        h(
          "div",
          { class: "tools" },
          h("p", { class: "note" }, info, "Sample figures for a fictional company"),
          h("button", { class: "again", type: "button" }, replay, "Run again"),
        ),
      ),
      h(
        "div",
        { class: "grid" },
        h(
          "article",
          { class: "pod" },
          h("h3", null, DIALS[0].label),
          dial(DIALS[0], 0),
          h("p", { class: "read" }, h("span", { class: "live", "aria-hidden": "true" }, "99.97%"), h("span", { class: "sr" }, "99.97 percent")),
          h("p", { class: "cap" }, DIALS[0].caption),
        ),
        h(
          "article",
          { class: "pod" },
          h("h3", null, "Parcels routed this quarter"),
          odometer(2418906, 7, { decimals: 0, commas: true }),
          h("p", { class: "odo-read" }, "2,418,906 parcels"),
          h("p", { class: "cap" }, "Across 41 depots and 1,284 vans"),
        ),
        h(
          "article",
          { class: "pod" },
          h("h3", null, DIALS[1].label),
          dial(DIALS[1], 1),
          h("p", { class: "read" }, h("span", { class: "live", "aria-hidden": "true" }, "38 ms"), h("span", { class: "sr" }, "38 milliseconds")),
          h("p", { class: "cap" }, DIALS[1].caption),
        ),
        h(
          "article",
          { class: "pod" },
          h("h3", null, "Average driver rating"),
          odometer(4.9, 2, { decimals: 1, commas: false, suffix: "/ 5" }),
          h("p", { class: "odo-read" }, "4.9 out of 5"),
          h("p", { class: "cap" }, "From 18,240 delivery reviews"),
        ),
      ),
    ),
  ],
  opts: (v) => ({ motion: num(v, "motion", 1) }),
  optsType: "{ motion: number; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const dials = $$(".dial").map((el, i) => {
    const min = Number(el.dataset.min), max = Number(el.dataset.max), value = Number(el.dataset.value);
    return {
      min, max, value,
      digits: Number(el.dataset.digits),
      needle: el.querySelector(".needle") «as SVGGElement»,
      shadow: el.querySelector(".shadow") «as SVGGElement»,
      read: el.parentElement«!».querySelector(".live") «as HTMLElement»,
      unit: i === 0 ? "%" : " ms",
      a: 0, w: 0, target: 0,
    };
  });
  const odos = $$(".odo").map((el) => ({
    value: Number(el.dataset.value),
    drums: Array.from(el.querySelectorAll«<HTMLElement>»(".drum")).map((d) => ({ k: Number(d.dataset.k), strip: d.firstElementChild «as HTMLElement», last: 0, el: d })),
    shown: 0,
  }));
  const A0 = 135, SWEEP = 270;
  const frac = (d«: { min: number; max: number }», v«: number») => (v - d.min) / (d.max - d.min);

  let t0 = -1, clock = 0;
  const start = () => {
    t0 = clock;
    dials.forEach((d) => {
      d.a = 0;
      d.w = 0;
    });
  };

  const setNeedle = (d«: (typeof dials)[number]») => {
    const deg = (A0 + Math.max(-0.02, Math.min(1.04, d.a)) * SWEEP).toFixed(2);
    d.needle.setAttribute("transform", "rotate(" + deg + " 100 100)");
    d.shadow.setAttribute("transform", "translate(3 5) rotate(" + deg + " 100 100)");
    const v = d.min + Math.max(0, Math.min(1, d.a)) * (d.max - d.min);
    d.read.textContent = v.toFixed(d.digits) + d.unit;
  };
  const setOdo = (od«: (typeof odos)[number]», v«: number», dt«: number») => {
    for (const dr of od.drums) {
      const p = v / Math.pow(10, dr.k);
      const whole = Math.floor(p);
      const f = p - whole;
      const unit = Math.pow(10, dr.k);
      /* lower drums roll continuously; higher ones only turn while everything below passes 9 */
      const roll = dr.k === 0 ? f : Math.max(0, f * unit - (unit - 1));
      const pos = (whole % 10) + roll;
      dr.strip.style.transform = "translateY(" + (-pos * (100 / 11)).toFixed(3) + "%)";
      const speed = dt > 0 ? Math.abs(pos - dr.last) / dt : 0;
      dr.last = pos;
      const blur = Math.min(3, speed * 0.12);
      dr.strip.style.filter = blur > 0.3 ? "blur(" + blur.toFixed(2) + "px)" : "";
    }
  };
  const settle = () => {
    dials.forEach((d) => {
      d.a = frac(d, d.value);
      setNeedle(d);
    });
    odos.forEach((od) => setOdo(od, od.value, 0));
  };

  const ease = (x«: number») => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 4);
  const step = (t«: number», dt«: number») => {
    clock = t;
    if (t0 < 0) return;
    const m = Math.max(0.2, o.motion);
    const e = t - t0;
    for (const d of dials) {
      /* instrument self-test: sweep to full scale, then fall back to the reading */
      d.target = e < 0.75 / m ? 1 : frac(d, d.value) + (e > 3 ? Math.sin(t * 7 + d.min) * 0.0025 * o.motion : 0);
      const k = 70 * m, c = 2 * Math.sqrt(k) * 0.32;
      const acc = k * (d.target - d.a) - c * d.w;
      d.w += acc * dt;
      d.a += d.w * dt;
      setNeedle(d);
    }
    for (const od of odos) {
      const v = od.value * ease((e - 0.3) / (2.6 / m));
      setOdo(od, v, dt);
    }
  };

  on($(".again"), "click", () => {
    if (reduce) settle();
    else start();
  });

  if (reduce) {
    settle();
  } else {
    dials.forEach((d) => setNeedle(d));
    odos.forEach((od) => setOdo(od, 0, 0));
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting && t0 < 0) start();
    }, { threshold: 0.35 });
    io.observe(root);
    cleanups.push(() => io.disconnect());
    loop((t, dt) => {
      step(t, dt);
      if (o.demo && t0 >= 0 && t - t0 > 7) start();
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1240, offsetY: 30 },
};

export const entry = sectionEntry(piece, {
  name: "Gauges stats",
  group: "section",
  summary: "Stats as analogue instruments: chrome-bezel dials self-test and settle on their readings while odometer drums roll up to the totals.",
  description:
    "Gauges stats replaces the usual row of big numbers with an instrument panel. Two dials sit in chrome bezels behind glass, and when the section scrolls into view their needles run the self-test every car does at ignition, sweeping to full scale before falling back onto the reading with a little spring and overshoot.\n\nBeside them, two odometers roll their drums up to the totals. Lower drums spin fast enough to blur, higher drums only turn as the ones below pass nine, and the tenths drum is red, just like the real thing. A digital readout under each dial counts along with the needle.\n\nTurn the backlight off for a daylight look, or recolour the face, needle and glow. The figures inside are sample content for a fictional company, and are labelled that way on the panel.",
  controls,
  accessibility:
    "Each instrument is an article with a heading and its value as real text, so the figures can be read without the animation; the dials and drums themselves are hidden from assistive technology. Run again is a real button. A visible note marks the figures as sample content. With reduced motion every instrument shows its final reading immediately.",
  tags: ["stats", "gauges", "odometer", "dashboard", "numbers", "section"],
  tier: "premium",
  price: { amountMinor: 1600, currency: "USD" },
  tone: "dark",
});
