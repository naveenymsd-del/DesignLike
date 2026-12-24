import type { ControlDef, ControlValues } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "accent", label: "Starting accent colour", type: "color", default: "#ff6a3d" },
  { name: "desk", label: "Desk colour", type: "color", default: "#2a2b30" },
  { name: "headline", label: "Headline", type: "text", default: "Mix your brand live.", maxLength: 48 },
  { name: "cta", label: "Primary button", type: "text", default: "Open the console", maxLength: 24 },
  { name: "cta2", label: "Secondary link", type: "text", default: "Hear a demo mix", maxLength: 28 },
  { name: "weight", label: "Starting type weight", type: "range", min: 300, max: 800, step: 10, default: 720 },
  { name: "tempo", label: "Tempo", type: "range", min: 60, max: 160, step: 1, default: 112, unit: "bpm" },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.5, step: 0.1, default: 1 },
];

/** Hue and saturation of a hex colour, so the desk starts from the chosen accent. */
function hueSat(hex: string): [number, number] {
  let s = hex.replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  const n = parseInt(s, 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let hue = 0;
  if (d) {
    if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) hue = ((b - r) / d + 2) * 60;
    else hue = ((r - g) / d + 4) * 60;
  }
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [Math.round(hue), Math.max(20, Math.round(sat * 100))];
}

interface Channel {
  id: string;
  fader: { k: string; label: string; min: number; max: number; unit: string };
  knob: { k: string; label: string; min: number; max: number; unit: string };
}
const CHANNELS: Channel[] = [
  { id: "colour", fader: { k: "hue", label: "Hue", min: 0, max: 360, unit: "°" }, knob: { k: "sat", label: "Sat", min: 20, max: 100, unit: "%" } },
  { id: "type", fader: { k: "wght", label: "Weight", min: 200, max: 800, unit: "" }, knob: { k: "wdth", label: "Width", min: 75, max: 100, unit: "%" } },
  { id: "motion", fader: { k: "bpm", label: "Tempo", min: 60, max: 160, unit: " bpm" }, knob: { k: "swing", label: "Swing", min: 0, max: 100, unit: "%" } },
  { id: "tone", fader: { k: "con", label: "Contrast", min: 0, max: 100, unit: "%" }, knob: { k: "warm", label: "Warmth", min: -50, max: 50, unit: "" } },
  { id: "master", fader: { k: "glow", label: "Master", min: 0, max: 100, unit: "%" }, knob: { k: "grain", label: "Grain", min: 0, max: 100, unit: "%" } },
];

function startValues(v: ControlValues): Record<string, number> {
  const [hue, sat] = hueSat(color(v, "accent", "#ff6a3d"));
  return { hue, sat, wght: num(v, "weight", 720), wdth: 88, bpm: num(v, "tempo", 112), swing: 30, con: 62, warm: 12, glow: 70, grain: 35 };
}

const R = ".dl-desk";

const css = `
${R} {
  --hue: 15; --sat: 100; --wght: 720; --wdth: 88; --con: 62; --warm: 12; --glow: 70; --grain: 35; --beat: 0;
  --desk: #2a2b30;
  --accent: hsl(var(--hue) calc(var(--sat) * 1%) 60%);
  --accent-2: hsl(calc(var(--hue) + 40) calc(var(--sat) * .9%) 66%);
  --bg: hsl(var(--hue) 24% calc(10% - var(--con) * .05%));
  --text: hsl(var(--hue) 30% calc(74% + var(--con) * .25%));
  --muted: hsl(var(--hue) 12% calc(52% + var(--con) * .12%));
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 860px));
  display: flex;
  color: var(--text);
  background:
    radial-gradient(70% 60% at 82% 30%, hsl(var(--hue) calc(var(--sat) * 1%) 50% / calc(.12 + var(--beat) * var(--glow) * .0018)), transparent 70%),
    radial-gradient(60% 70% at 0% 0%, rgb(255 150 70 / calc(max(0, var(--warm)) / 300)), transparent 70%),
    radial-gradient(60% 70% at 100% 100%, rgb(80 140 255 / calc(max(0, var(--warm) * -1) / 260)), transparent 70%),
    var(--bg);
  font-family: ${FONT.sans};
  transition: background-color .3s;
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  opacity: calc(var(--grain) / 320);
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}
${R} .in { position: relative; width: 100%; display: flex; flex-direction: column; padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4cqi, 56px) clamp(20px, 3cqi, 44px); }
${R} .nav { position: relative; z-index: 5; display: flex; align-items: center; gap: 28px; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; font: 700 18px/1 ${FONT.display}; letter-spacing: -.02em; }
${R} .brand svg { width: 22px; height: 22px; color: var(--accent); }
${R} .links { display: flex; gap: 26px; margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a { color: var(--muted); text-decoration: none; font-size: 14px; transition: color .2s; }
${R} .links a:hover { color: var(--text); }
${R} .signin { font: 500 13.5px/1 ${FONT.sans}; color: var(--text); border: 1px solid hsl(var(--hue) 20% 60% / .3); border-radius: 999px; padding: 10px 16px; text-decoration: none; }
${R} .menu { display: none; margin-left: auto; font: 500 13.5px/1 ${FONT.sans}; color: var(--text); background: none; border: 1px solid hsl(var(--hue) 20% 60% / .35); border-radius: 999px; padding: 9px 14px; cursor: pointer; }
${R} .grid { flex: 1; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6.4fr); gap: clamp(20px, 3.5cqi, 56px); align-items: center; padding-top: clamp(16px, 2.6cqi, 36px); }
${R} .kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 18px; font-size: 13.5px; color: var(--muted); }
${R} .kicker i { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 calc(6px + var(--beat) * 14px) var(--accent); }
${R} h1 { margin: 0; font-family: ${FONT.display}; font-weight: var(--wght); font-stretch: calc(var(--wdth) * 1%); font-size: clamp(42px, 6.6cqi, 96px); line-height: .94; letter-spacing: -.035em; color: var(--text); text-wrap: balance; text-shadow: 0 0 calc(var(--glow) * .5px * var(--beat)) hsl(var(--hue) calc(var(--sat) * 1%) 60% / .55); transition: font-weight .12s, font-stretch .12s; }
${R} h1 em { font-style: normal; color: var(--accent); }
${R} .sub { margin: 20px 0 0; max-width: 44ch; font-size: clamp(15px, 1.3cqi, 17px); line-height: 1.6; color: var(--muted); }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; margin-top: 28px; }
${R} .cta { display: inline-flex; align-items: center; gap: 12px; padding: 15px 22px 15px 18px; border-radius: 12px; font: 600 15px/1 ${FONT.sans}; text-decoration: none; color: hsl(var(--hue) 40% 10%); background: linear-gradient(180deg, hsl(var(--hue) calc(var(--sat) * 1%) 68%), var(--accent)); box-shadow: inset 0 1px 0 #fff6, 0 0 0 1px hsl(var(--hue) 50% 30%), 0 10px 30px -8px hsl(var(--hue) calc(var(--sat) * 1%) 50% / .7); transition: transform .2s cubic-bezier(.2,.8,.2,1); }
${R} .cta:hover { transform: translateY(-2px); }
${R} .cta .led { width: 9px; height: 9px; border-radius: 50%; background: #1b0f08; box-shadow: inset 0 1px 1px #0008; }
${R} .cta:hover .led { background: #fff; box-shadow: 0 0 10px #fff, 0 0 18px var(--accent); }
${R} .ghost { color: var(--text); text-decoration: none; font-size: 15px; border-bottom: 1px solid hsl(var(--hue) 30% 70% / .4); padding-bottom: 4px; }
${R} .ghost:hover { border-color: var(--accent); }
${R} .hint { margin: 26px 0 0; font-size: 12.5px; color: var(--muted); }

${R} .desk { position: relative; transform: perspective(1400px) rotateX(16deg); transform-origin: 50% 100%; }
${R} .desk::after { content: ""; position: absolute; left: 4%; right: 4%; bottom: -26px; height: 40px; background: radial-gradient(50% 50% at 50% 50%, #000c, transparent); z-index: -1; filter: blur(8px); }
${R} .panel { position: relative; border-radius: 16px; padding: 12px 12px 14px; background:
    repeating-linear-gradient(90deg, #ffffff07 0 1px, transparent 1px 3px),
    linear-gradient(180deg, color-mix(in oklab, var(--desk) 78%, #fff), var(--desk) 14%, color-mix(in oklab, var(--desk) 82%, #000));
  box-shadow: inset 0 1px 0 #ffffff30, inset 0 -2px 0 #0006, 0 1px 0 #000, 0 30px 60px -20px #000; }
${R} .head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 2px 6px 10px; font: 600 10.5px/1 ${FONT.sans}; color: color-mix(in oklab, var(--desk) 30%, #ddd); letter-spacing: .02em; }
${R} .head .pwr { display: inline-flex; align-items: center; gap: 7px; }
${R} .head .pwr i { width: 7px; height: 7px; border-radius: 50%; background: #48ff8a; box-shadow: 0 0 8px #48ff8a; }
${R} .screw { width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #ddd, #555 70%); box-shadow: 0 1px 0 #0008; position: relative; }
${R} .screw::after { content: ""; position: absolute; left: 1px; right: 1px; top: 4px; height: 1px; background: #222; transform: rotate(35deg); }
${R} .strips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0; border-radius: 10px; background: #0003; box-shadow: inset 0 1px 3px #0009, 0 1px 0 #ffffff14; }
${R} .strip { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 10px 4px 10px; border-right: 1px solid #0007; box-shadow: 1px 0 0 #ffffff0d; }
${R} .strip:last-child { border-right: 0; box-shadow: none; background: #ffffff05; }
${R} .scribble { width: 100%; max-width: 86px; padding: 6px 4px; border-radius: 4px; background: #070808; box-shadow: inset 0 1px 3px #000, 0 1px 0 #ffffff12; text-align: center; font: 500 10px/1.25 ${FONT.mono}; color: hsl(var(--hue) calc(var(--sat) * 1%) 70%); text-shadow: 0 0 6px hsl(var(--hue) calc(var(--sat) * 1%) 55% / .8); white-space: nowrap; overflow: hidden; }
${R} .scribble b { display: block; font-weight: 600; color: #f3f3f3; text-shadow: none; }
${R} .knob { position: relative; width: 40px; height: 40px; border-radius: 50%; cursor: ns-resize; touch-action: none; }
${R} .knob::before { content: ""; position: absolute; inset: -5px; border-radius: 50%; background: conic-gradient(from 225deg, hsl(var(--hue) calc(var(--sat) * 1%) 60%) calc(var(--p, .5) * 270deg), #0000 0 270deg, transparent 0); -webkit-mask: radial-gradient(circle, #0000 22px, #000 23px); mask: radial-gradient(circle, #0000 22px, #000 23px); opacity: .85; }
${R} .knob input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
${R} .cap { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 40% 30%, #5a5c63, #1a1b1f 70%); box-shadow: 0 4px 8px #000a, inset 0 1px 0 #ffffff30, 0 0 0 3px #111, 0 0 0 4px #ffffff10; transform: rotate(calc(-135deg + var(--p, .5) * 270deg)); }
${R} .cap::before { content: ""; position: absolute; inset: 8px; border-radius: 50%; background: repeating-conic-gradient(#ffffff10 0 4deg, #0000 4deg 8deg), radial-gradient(circle at 40% 30%, #6a6d74, #2a2b30); }
${R} .cap::after { content: ""; position: absolute; left: 50%; top: 3px; width: 3px; height: 11px; margin-left: -1.5px; border-radius: 2px; background: #fff; box-shadow: 0 0 6px #fff8; }
${R} .knob input:focus-visible + .cap { outline: 2px solid var(--accent); outline-offset: 5px; }
${R} .lab { font: 600 10px/1 ${FONT.sans}; color: color-mix(in oklab, var(--desk) 25%, #ccc); }
${R} .body { display: flex; align-items: stretch; gap: 8px; height: clamp(120px, 14cqi, 172px); }
${R} .meter { display: flex; flex-direction: column-reverse; gap: 2px; width: 7px; padding: 2px 0; }
${R} .meter.pair { flex-direction: row; gap: 3px; width: auto; }
${R} .meter.pair > span { display: flex; flex-direction: column-reverse; gap: 2px; width: 7px; }
${R} .meter i { flex: 1; border-radius: 1.5px; background: #0f2a18; }
${R} .meter i.y { background: #2f2a10; }
${R} .meter i.r { background: #301210; }
${R} .meter i.on { background: #3ef08a; box-shadow: 0 0 6px #3ef08a; }
${R} .meter i.y.on { background: #ffc23d; box-shadow: 0 0 6px #ffc23d; }
${R} .meter i.r.on { background: #ff4a3d; box-shadow: 0 0 6px #ff4a3d; }
${R} .fader { position: relative; width: 38px; }
${R} .fader::before { content: ""; position: absolute; left: 50%; top: 10px; bottom: 10px; width: 6px; margin-left: -3px; border-radius: 3px; background: #050506; box-shadow: inset 0 1px 2px #000, 0 1px 0 #ffffff14; }
${R} .fader::after { content: ""; position: absolute; inset: 10px 0; pointer-events: none; background: repeating-linear-gradient(180deg, #ffffff30 0 1px, transparent 1px 10%); -webkit-mask: linear-gradient(90deg, #000 0 7px, #0000 7px 31px, #000 31px); mask: linear-gradient(90deg, #000 0 7px, #0000 7px 31px, #000 31px); }
${R} .fader input { position: relative; z-index: 1; writing-mode: vertical-lr; direction: rtl; -webkit-appearance: none; appearance: none; width: 38px; height: 100%; margin: 0; padding: 0; background: transparent; cursor: grab; }
${R} .fader input:active { cursor: grabbing; }
${R} .fader input::-webkit-slider-runnable-track { background: transparent; }
${R} .fader input::-moz-range-track { background: transparent; }
${R} .fader input::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 36px; height: 22px; border-radius: 4px; border: 0; background: linear-gradient(180deg, #8d9098, #3b3d43 46%, #1b1c20 50%, #4a4c53 54%, #2b2c31); box-shadow: 0 6px 10px #000c, inset 0 1px 0 #ffffff50, inset 0 -1px 0 #0008; }
${R} .fader input::-moz-range-thumb { width: 36px; height: 22px; border-radius: 4px; border: 0; background: linear-gradient(180deg, #8d9098, #3b3d43 46%, #1b1c20 50%, #4a4c53 54%, #2b2c31); box-shadow: 0 6px 10px #000c, inset 0 1px 0 #ffffff50; }
${R} .fader input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
${R} .fader .stripe { position: absolute; z-index: 2; left: 4px; right: 4px; height: 2px; border-radius: 1px; background: var(--accent); box-shadow: 0 0 6px var(--accent); pointer-events: none; bottom: calc(10px + var(--p, .5) * (100% - 22px)); margin-bottom: 0; }
${R} :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
@container (max-width: 820px) {
  ${R} .grid { grid-template-columns: 1fr; }
  ${R} .links, ${R} .signin { display: none; }
  ${R} .menu { display: inline-block; }
  ${R} .nav.open .links { display: flex; position: absolute; top: 100%; right: 0; margin-top: 10px; flex-direction: column; gap: 14px; padding: 16px 20px; border-radius: 14px; background: var(--bg); border: 1px solid hsl(var(--hue) 20% 60% / .3); }
  ${R} .desk { transform: none; }
  ${R} .hint { display: none; }
}
@container (max-width: 460px) {
  ${R} .panel { padding: 8px; }
  ${R} .strip { padding: 8px 2px; gap: 6px; }
  ${R} .scribble { font-size: 8.5px; padding: 4px 2px; }
  ${R} .knob { width: 32px; height: 32px; }
  ${R} .knob::before { -webkit-mask: radial-gradient(circle, #0000 18px, #000 19px); mask: radial-gradient(circle, #0000 18px, #000 19px); }
  ${R} .meter { display: none; }
  ${R} .fader, ${R} .fader input { width: 32px; }
  ${R} .head .model { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} h1, ${R} .cta { transition: none; }
}
`;

const logo = h(
  "svg",
  { viewBox: "0 0 22 22", "aria-hidden": "true" },
  h("path", { d: "M5 2v18M11 2v18M17 2v18", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0.45 }),
  h("rect", { x: 2, y: 12, width: 6, height: 4, rx: 1, fill: "currentColor" }),
  h("rect", { x: 8, y: 5, width: 6, height: 4, rx: 1, fill: "currentColor" }),
  h("rect", { x: 14, y: 9, width: 6, height: 4, rx: 1, fill: "currentColor" }),
);

function fmt(k: string, v: number, unit: string): string {
  return k === "warm" ? (v > 0 ? "+" : "") + v : `${v}${unit}`;
}

export const piece: Piece = {
  key: "mixing-desk-hero",
  component: "MixingDeskHero",
  root: "dl-desk",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "desk-title" }),
  css,
  vars: (v) => {
    const s = startValues(v);
    return {
      "--desk": color(v, "desk", "#2a2b30"),
      "--hue": String(s.hue),
      "--sat": String(s.sat),
      "--wght": String(s.wght),
      "--wdth": String(s.wdth),
      "--con": String(s.con),
      "--warm": String(s.warm),
      "--glow": String(s.glow),
      "--grain": String(s.grain),
    };
  },
  markup: (v) => {
    const s = startValues(v);
    const words = str(v, "headline", "Mix your brand live.").trim().split(/\s+/).filter(Boolean);
    const last = words.pop();
    return [
      h(
        "div",
        { class: "in" },
        h(
          "nav",
          { class: "nav", "aria-label": "Main" },
          h("a", { class: "brand", href: "#" }, logo, "Faderhaus"),
          h(
            "ul",
            { class: "links", id: "desk-links" },
            ["Features", "Sessions", "Pricing", "Changelog"].map((l) => h("li", null, h("a", { href: "#" }, l))),
          ),
          h("a", { class: "signin", href: "#" }, "Sign in"),
          h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "desk-links" }, "Menu"),
        ),
        h(
          "div",
          { class: "grid" },
          h(
            "div",
            { class: "copy" },
            h("p", { class: "kicker" }, h("i", { "aria-hidden": "true" }), "Brand systems you can play"),
            h("h1", { id: "desk-title" }, words.length ? words.join(" ") + " " : null, last ? h("em", null, last) : null),
            h(
              "p",
              { class: "sub" },
              "Faderhaus turns colour, type and motion into channels on a desk. Push a fader and every page, deck and app screen follows the mix.",
            ),
            h(
              "div",
              { class: "ctas" },
              h("a", { class: "cta", href: "#" }, h("span", { class: "led", "aria-hidden": "true" }), str(v, "cta", "Open the console")),
              h("a", { class: "ghost", href: "#" }, str(v, "cta2", "Hear a demo mix")),
            ),
            h("p", { class: "hint" }, "Every control on the desk is live. Pull a fader and watch this page change."),
          ),
          h(
            "div",
            { class: "desk" },
            h(
              "div",
              { class: "panel", role: "group", "aria-label": "Brand mixing desk" },
              h(
                "div",
                { class: "head", "aria-hidden": "true" },
                h("span", { class: "screw" }),
                h("span", { class: "model" }, "FH-5 brand console"),
                h("span", { class: "pwr" }, h("i"), "Live"),
                h("span", { class: "screw" }),
              ),
              h(
                "div",
                { class: "strips" },
                CHANNELS.map((c) =>
                  h(
                    "div",
                    { class: "strip", "data-ch": c.id },
                    h("span", { class: "scribble", "aria-hidden": "true" }, c.fader.label, h("b", { "data-out": c.fader.k }, fmt(c.fader.k, s[c.fader.k], c.fader.unit))),
                    h(
                      "div",
                      { class: "knob" },
                      h("input", {
                        type: "range",
                        "data-k": c.knob.k,
                        "data-unit": c.knob.unit,
                        min: c.knob.min,
                        max: c.knob.max,
                        step: 1,
                        value: s[c.knob.k],
                        "aria-label": c.knob.label,
                      }),
                      h("span", { class: "cap", "aria-hidden": "true" }),
                    ),
                    h("span", { class: "lab", "aria-hidden": "true" }, c.knob.label),
                    h(
                      "div",
                      { class: "body" },
                      h("div", { class: c.id === "master" ? "meter pair" : "meter", "aria-hidden": "true" }),
                      h(
                        "div",
                        { class: "fader" },
                        h("input", {
                          type: "range",
                          "data-k": c.fader.k,
                          "data-unit": c.fader.unit,
                          min: c.fader.min,
                          max: c.fader.max,
                          step: 1,
                          value: s[c.fader.k],
                          "aria-label": c.fader.label,
                        }),
                        h("span", { class: "stripe", "aria-hidden": "true" }),
                      ),
                    ),
                    h("span", { class: "lab", "aria-hidden": "true" }, c.fader.label),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ];
  },
  opts: (v) => ({ motion: num(v, "motion", 1), tempo: num(v, "tempo", 112) }),
  optsType: "{ motion: number; tempo: number; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const nav = $(".nav");
  const menu = $(".menu");
  on(menu, "click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  });

  const inputs = $$("input[data-k]") «as HTMLInputElement[]»;
  const val«: Record<string, number>» = {};
  const target«: Record<string, number>» = {};
  let touched = false;
  const unitOf = (inp«: HTMLInputElement») => inp.dataset.unit || "";
  const text = (k«: string», v«: number», u«: string») => (k === "warm" ? (v > 0 ? "+" : "") + v : v + u);

  /* Everything on the page reads these custom properties. */
  const apply = (inp«: HTMLInputElement») => {
    const k = inp.dataset.k || "";
    const v = +inp.value;
    val[k] = v;
    root.style.setProperty("--" + k, String(v));
    const p = (v - +inp.min) / (+inp.max - +inp.min);
    (inp.parentElement «as HTMLElement»).style.setProperty("--p", p.toFixed(4));
    const t = text(k, v, unitOf(inp));
    inp.setAttribute("aria-valuetext", t.trim());
    const out = root.querySelector("[data-out='" + k + "']");
    if (out) out.textContent = t;
  };
  inputs.forEach((inp) => {
    /* the value attribute holds the saved scene, even if a previous run moved the fader */
    inp.value = inp.getAttribute("value") || inp.value;
    target[inp.dataset.k || ""] = +inp.value;
    apply(inp);
    on(inp, "input", () => {
      touched = true;
      apply(inp);
    });
  });
  if (!val.bpm) val.bpm = o.tempo;

  /* Knobs turn with a vertical drag (and arrow keys via the hidden range input). */
  $$(".knob").forEach((knob) => {
    const inp = knob.querySelector("input") «as HTMLInputElement»;
    let startY = 0, startV = 0, id = -1;
    on(knob, "pointerdown", (e«: PointerEvent») => {
      id = e.pointerId;
      knob.setPointerCapture(id);
      startY = e.clientY;
      startV = +inp.value;
      inp.focus({ preventScroll: true });
      e.preventDefault();
    });
    on(knob, "pointermove", (e«: PointerEvent») => {
      if (e.pointerId !== id) return;
      const span = +inp.max - +inp.min;
      inp.value = String(Math.round(Math.min(+inp.max, Math.max(+inp.min, startV + ((startY - e.clientY) / 140) * span))));
      touched = true;
      apply(inp);
    });
    const end = () => {
      id = -1;
    };
    on(knob, "pointerup", end);
    on(knob, "pointercancel", end);
  });

  /* LED meters */
  const meters«: HTMLElement[][]» = [];
  $$(".meter").forEach((m) => {
    const cols = m.classList.contains("pair") ? 2 : 1;
    for (let c = 0; c < cols; c++) {
      const host = cols === 2 ? m.appendChild(document.createElement("span")) : m;
      const leds«: HTMLElement[]» = [];
      for (let i = 0; i < 14; i++) {
        const led = document.createElement("i");
        if (i >= 12) led.className = "r";
        else if (i >= 9) led.className = "y";
        host.appendChild(led);
        leds.push(led);
      }
      meters.push(leds);
    }
  });
  const lit = meters.map(() => -1);
  const peaks = meters.map(() => 0);
  const setMeter = (i«: number», level«: number») => {
    const n = Math.max(0, Math.min(14, Math.round(level * 14)));
    if (n === lit[i]) return;
    lit[i] = n;
    meters[i].forEach((led, j) => led.classList.toggle("on", j < n));
  };
  const rnd = (n«: number») => {
    const x = Math.sin(n * 91.7 + 3.1) * 43758.5453;
    return x - Math.floor(x);
  };

  /* Motorised faders: on load they travel from the bottom to the saved scene. */
  const faders = inputs.filter((i) => i.closest(".fader"));
  if (!reduce) {
    faders.forEach((f) => {
      f.value = f.min;
      apply(f);
    });
  }

  let beatN = -1;
  if (reduce) {
    meters.forEach((_, i) => setMeter(i, 0.45 + 0.1 * (i % 3)));
    root.style.setProperty("--beat", "0.4");
  } else {
    loop((t, dt) => {
      const m = o.motion;
      /* recall */
      if (t < 2.2) {
        faders.forEach((f, i) => {
          const k = f.dataset.k || "";
          const p = Math.min(1, Math.max(0, (t - 0.25 - i * 0.12) / 1.1));
          const e = 1 - Math.pow(1 - p, 3);
          f.value = String(Math.round(+f.min + (target[k] - +f.min) * e));
          apply(f);
        });
      } else if (o.demo && !touched) {
        const set = (k«: string», v«: number») => {
          const inp = inputs.find((i) => i.dataset.k === k);
          if (!inp) return;
          inp.value = String(Math.round(v));
          apply(inp);
        };
        const s = t - 2.2;
        set("hue", (target.hue + 70 * Math.sin(s * 0.35) + 360) % 360);
        set("wght", 520 + 260 * Math.sin(s * 0.5));
        set("wdth", 87 + 12 * Math.sin(s * 0.42 + 1));
        set("con", 60 + 25 * Math.sin(s * 0.3 + 2));
        set("glow", 70 + 25 * Math.sin(s * 0.6));
      }
      /* the beat */
      const bpm = val.bpm || o.tempo;
      const beats = (t * bpm) / 60;
      const n = Math.floor(beats);
      const swing = (val.swing || 0) / 100;
      const ph = beats - n - (n % 2 ? swing * 0.18 : 0);
      const env = ph < 0 ? 0 : Math.exp(-ph * 5.5);
      if (n !== beatN) beatN = n;
      const master = (val.glow == null ? 70 : val.glow) / 100;
      root.style.setProperty("--beat", (env * Math.min(1, m)).toFixed(3));
      meters.forEach((_, i) => {
        const jitter = 0.55 + 0.45 * rnd(n * 13 + i * 7);
        const level = (0.12 + env * jitter * (0.55 + 0.45 * master)) * (0.4 + 0.6 * Math.min(1, m)) + Math.sin(t * 7 + i) * 0.03;
        peaks[i] = Math.max(level, peaks[i] - dt * 0.6);
        setMeter(i, level);
      });
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Mixing desk hero",
  group: "hero",
  summary: "A studio console where real faders and knobs mix the page live: colour, type weight, width, tempo and grain, with LED meters on the beat.",
  description:
    "Mixing desk is a hero for design tools, brand platforms and music products. Beside the headline sits a brushed-metal console with five channel strips. Each strip has a knob, a long-throw fader, a scribble-strip readout and an LED meter bouncing to a synthetic beat.\n\nThe desk is not decoration. Hue and saturation repaint the whole section, weight and width reshape the headline through the variable font, tempo and swing drive the meters and the glow, contrast and warmth relight the room, and master and grain set the finish. On load the motorised faders travel up to the saved scene.\n\nFaders and knobs are real range inputs with labels and spoken values, so the desk works with a keyboard and a screen reader. Starting accent colour, weight and tempo are controls, so you can ship it already mixed for your brand.",
  controls,
  accessibility:
    "Every fader and knob is a native range input with an accessible name and aria-valuetext (for example 72 percent or 112 bpm); arrow keys move them and the focus ring sits on the knob cap or fader. Knobs also turn with a vertical drag. Meters and readouts are aria-hidden. With reduced motion the faders do not travel, the meters hold still and the beat glow stops.",
  tags: ["hero", "mixing desk", "faders", "variable font", "interactive", "music", "landing page"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
});
