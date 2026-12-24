import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "cabinet", label: "Cabinet colour", type: "color", default: "#e2412f" },
  { name: "glow", label: "Display glow", type: "color", default: "#7dffc1" },
  { name: "heading", label: "Heading", type: "text", default: "Pick a plan straight from the machine.", maxLength: 70 },
  { name: "cta", label: "Plan card button", type: "text", default: "Start with this plan", maxLength: 28 },
  {
    name: "featured",
    label: "Best seller",
    type: "select",
    options: [
      { value: "0", label: "A1 Nibble" },
      { value: "1", label: "A2 Pro" },
      { value: "2", label: "A3 Team" },
    ],
    default: "1",
  },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "yearly", label: "Yearly billing first", type: "toggle", default: true },
];

const PLANS = [
  {
    code: "A1",
    name: "Nibble",
    m: "$0",
    y: "$0",
    foil: "#ffd23f",
    ink: "#3a2400",
    flavour: "Side projects",
    features: ["3 live dashboards", "7 days of history", "Community help desk"],
  },
  {
    code: "A2",
    name: "Pro",
    m: "$24",
    y: "$19",
    foil: "#ff5fa2",
    ink: "#3b0420",
    flavour: "Growing products",
    features: ["Unlimited dashboards", "One year of history", "Alerts by email and webhook", "Priority help desk"],
  },
  {
    code: "A3",
    name: "Team",
    m: "$79",
    y: "$64",
    foil: "#38d9c5",
    ink: "#03302b",
    flavour: "Whole companies",
    features: ["Everything in Pro", "10 seats with roles", "Single sign-on", "Audit log and exports"],
  },
];

/** Crimped bag silhouette: zig-zag seals top and bottom. */
function bagClip(): string {
  const teeth = 9;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= teeth * 2; i++) {
    const x = (i / (teeth * 2)) * 100;
    top.push(`${x.toFixed(2)}% ${i % 2 ? 0 : 2.6}%`);
    bottom.push(`${(100 - x).toFixed(2)}% ${i % 2 ? 100 : 97.4}%`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
}

const R = ".dl-vending";

const css = `
${R} {
  --cab: #e2412f;
  --glow: #7dffc1;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container: vp / inline-size;
  min-height: var(--dl-fill, auto);
  color: #eef0f7;
  background:
    radial-gradient(60% 55% at 72% 40%, color-mix(in oklab, var(--glow) 16%, transparent), transparent 70%),
    radial-gradient(70% 50% at 72% 100%, color-mix(in oklab, var(--cab) 28%, transparent), transparent 70%),
    linear-gradient(#11131d 0 78%, #0a0b11 78%);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::before {
  content: "";
  position: absolute;
  inset: 0 0 22% 0;
  z-index: -1;
  opacity: .5;
  background-image: linear-gradient(#ffffff08 1px, transparent 1px), linear-gradient(90deg, #ffffff08 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: linear-gradient(transparent, #000 30%, #000 80%, transparent);
}
${R} .in { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(28px, 5cqi, 80px); align-items: center; padding: clamp(36px, 6cqi, 96px) clamp(18px, 5cqi, 72px); max-width: 1320px; margin: 0 auto; }
${R} .kicker { margin: 0 0 16px; font-size: 14px; color: color-mix(in oklab, var(--glow) 70%, #fff); display: inline-flex; gap: 10px; align-items: center; }
${R} .kicker i { width: 22px; height: 2px; background: currentColor; box-shadow: 0 0 10px currentColor; }
${R} h2 { margin: 0; font: 700 clamp(34px, 4.6cqi, 64px)/.98 ${FONT.display}; font-stretch: 85%; letter-spacing: -.03em; text-wrap: balance; }
${R} .lede { margin: 20px 0 0; max-width: 42ch; font-size: clamp(15px, 1.3cqi, 17px); line-height: 1.6; color: #a7acc0; }
${R} .bill { display: inline-flex; margin-top: 28px; padding: 4px; border-radius: 999px; background: #ffffff0d; border: 1px solid #ffffff1a; }
${R} .bill button { font: 500 14px/1 ${FONT.sans}; color: #a7acc0; background: none; border: 0; padding: 11px 18px; border-radius: 999px; cursor: pointer; transition: color .2s, background .25s; }
${R} .bill button[aria-pressed="true"] { color: #10121a; background: #eef0f7; }
${R} .bill small { font-size: 11.5px; margin-left: 6px; padding: 3px 7px; border-radius: 999px; background: color-mix(in oklab, var(--glow) 30%, transparent); color: inherit; }
${R} .bill button[aria-pressed="true"] small { background: color-mix(in oklab, var(--glow) 60%, #fff); }
${R} .ticks { list-style: none; padding: 0; margin: 28px 0 0; display: grid; gap: 10px; font-size: 14.5px; color: #c9cde0; }
${R} .ticks li { display: flex; gap: 10px; align-items: center; }
${R} .ticks svg { width: 16px; height: 16px; flex: none; color: var(--glow); }
${R} .hint { margin: 26px 0 0; font-size: 13px; color: #7d8299; }
${R} .hint kbd { font: 600 12px/1 ${FONT.mono}; padding: 3px 6px; border-radius: 5px; border: 1px solid #ffffff2a; color: #dfe2ee; }

/* ---------- the machine ---------- */
${R} .stand { position: relative; width: min(100%, 560px); justify-self: center; padding-bottom: 18px; }
${R} .stand::after { content: ""; position: absolute; left: 4%; right: 4%; bottom: 0; height: 30px; border-radius: 50%; background: radial-gradient(closest-side, #000c, transparent); z-index: -1; }
${R} .machine {
  container: vm / inline-size;
  position: relative;
  aspect-ratio: 10 / 12.6;
  border-radius: 3.2cqi 3.2cqi 1.6cqi 1.6cqi;
  padding: 3cqi;
  display: grid;
  grid-template-rows: 13% 1fr 16%;
  grid-template-columns: 1fr 25%;
  gap: 2.4cqi;
  background:
    linear-gradient(90deg, #0000004d, #0000 6%, #ffffff26 9%, #0000 14%, #0000 86%, #0000004d 96%),
    linear-gradient(color-mix(in oklab, var(--cab) 88%, #fff), var(--cab) 18%, color-mix(in oklab, var(--cab) 72%, #000));
  box-shadow: 0 0 0 1px #0006, inset 0 2px 0 #ffffff55, inset 0 -6px 0 #0000004d, 0 40px 80px -30px #000, 0 0 120px -40px color-mix(in oklab, var(--glow) 60%, transparent);
}
${R} .sign { grid-column: 1 / -1; position: relative; display: flex; align-items: center; justify-content: space-between; padding: 0 4cqi; border-radius: 1.6cqi; background: linear-gradient(#0d0f16, #1b1e2a); box-shadow: inset 0 0 0 1px #ffffff14, inset 0 -10px 30px color-mix(in oklab, var(--glow) 14%, transparent); overflow: hidden; }
${R} .sign b { font: 800 7.4cqi/1 ${FONT.display}; font-stretch: 80%; letter-spacing: -.02em; color: color-mix(in oklab, var(--glow) 55%, #fff); text-shadow: 0 0 1.2cqi var(--glow), 0 0 4cqi color-mix(in oklab, var(--glow) 70%, transparent); animation: dl-vm-neon 6s steps(1) infinite; }
${R} .sign span { font-size: 2.4cqi; line-height: 1.3; color: #9aa0b8; text-align: right; }
${R} .win {
  position: relative;
  border-radius: 1.6cqi;
  overflow: hidden;
  background: radial-gradient(120% 60% at 50% 0%, #2a2f44, #0f111a 70%);
  box-shadow: inset 0 0 0 0.8cqi #1a1c24, inset 0 0 0 1cqi #ffffff1a, inset 0 2cqi 4cqi #0009;
  display: grid;
  grid-template-rows: auto auto 1fr;
  padding: 3cqi 2.6cqi 0;
}
${R} .win::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1.4cqi; background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--glow) 80%, #fff), transparent); filter: blur(.6cqi); opacity: .9; }
${R} .shelf { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 2cqi; padding-bottom: 5.4cqi; }
${R} .shelf::after { content: ""; position: absolute; z-index: 0; left: -2.6cqi; right: -2.6cqi; bottom: 0; height: 2.2cqi; background: linear-gradient(#b9bfcf, #6d7386 40%, #3a3e4c); box-shadow: 0 1cqi 2cqi #0008; }
${R} .slot { position: relative; z-index: 1; display: grid; justify-items: center; perspective: 60cqi; }
${R} .pk { position: relative; z-index: 2; width: 94%; aspect-ratio: 3 / 4; padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 50% 100%; transition: transform .35s cubic-bezier(.3,1.6,.5,1), opacity .4s; border-radius: 1cqi; }
${R} .pk:hover { transform: translateY(-.8cqi) rotate(-1.5deg); }
${R} .bag {
  position: absolute;
  inset: 0;
  clip-path: ${bagClip()};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .6cqi;
  padding: 2cqi 1cqi 5cqi;
  color: var(--ink);
  background:
    linear-gradient(100deg, #0000 20%, #ffffff8c 32%, #0000 42%, #0000 64%, #ffffff40 70%, #0000 76%),
    repeating-linear-gradient(90deg, #0000 0 .5cqi, #00000012 .5cqi .7cqi) top / 100% 7% no-repeat,
    repeating-linear-gradient(90deg, #0000 0 .5cqi, #00000012 .5cqi .7cqi) bottom / 100% 7% no-repeat,
    radial-gradient(120% 80% at 50% 40%, color-mix(in oklab, var(--foil) 80%, #fff), var(--foil) 55%, color-mix(in oklab, var(--foil) 70%, #000));
  box-shadow: inset 0 0 2cqi #0000004d;
}
${R} .bag em { font: 600 1.8cqi/1 ${FONT.sans}; font-style: normal; opacity: .75; }
${R} .bag strong { font: 800 5.2cqi/0.9 ${FONT.display}; font-stretch: 78%; letter-spacing: -.02em; }
${R} .bag .coin { display: grid; place-items: center; width: 9.4cqi; height: 9.4cqi; margin-top: .6cqi; border-radius: 50%; background: #fffffff0; color: #111; box-shadow: 0 .4cqi 0 #0003; font: 800 3.1cqi/1 ${FONT.display}; }
${R} .bag .coin small { display: block; font: 600 1.4cqi/1 ${FONT.sans}; opacity: .65; }
${R} .badge { position: absolute; z-index: 3; top: -1cqi; right: -2cqi; width: 9cqi; height: 9cqi; display: grid; place-items: center; text-align: center; font: 700 1.6cqi/1.05 ${FONT.sans}; color: #111; background: color-mix(in oklab, var(--glow) 60%, #fff); clip-path: polygon(50% 0, 61% 18%, 82% 10%, 80% 32%, 100% 40%, 85% 56%, 96% 76%, 74% 78%, 68% 100%, 50% 87%, 32% 100%, 26% 78%, 4% 76%, 15% 56%, 0 40%, 20% 32%, 18% 10%, 39% 18%); transform: rotate(12deg); pointer-events: none; }
${R} .badge { transition: opacity .3s; }
${R} .slot.empty .badge { opacity: 0; }
${R} .coil { position: absolute; z-index: 3; left: 1%; width: 98%; bottom: -2.4cqi; height: 8cqi; overflow: visible; pointer-events: none; }
${R} .coil ellipse { fill: none; stroke-linecap: round; }
${R} .coil .back { stroke: #6f768a; stroke-width: 1.4; stroke-dasharray: 30 6; }
${R} .coil .front { stroke: url(#vm-chrome); stroke-width: 2.6; stroke-dasharray: 60 8; }
${R} .slot.spin .coil ellipse { animation: dl-vm-turn .32s linear infinite; }
${R} .tag { position: absolute; z-index: 4; bottom: -4.9cqi; left: 50%; transform: translateX(-50%); display: flex; gap: 1cqi; align-items: center; padding: .5cqi 1.2cqi; border-radius: .5cqi; background: #f4f1e8; color: #1a1a1a; font: 700 1.9cqi/1 ${FONT.mono}; white-space: nowrap; box-shadow: 0 .3cqi .6cqi #0006; }
${R} .tag b { color: #b3261e; }
${R} .shelf2 { padding-top: 3.6cqi; }
${R} .can { position: relative; width: 52%; aspect-ratio: 1 / 1.75; border-radius: 1.6cqi / 1cqi; background: linear-gradient(90deg, #0005, #0000 30%, #fff6 42%, #0000 55%, #0004), var(--c); box-shadow: inset 0 1.2cqi 0 #ffffff55, inset 0 -1.2cqi 0 #00000040; display: grid; place-items: center; color: #fff; font: 800 2cqi/1 ${FONT.display}; writing-mode: vertical-rl; transform: rotate(180deg); letter-spacing: .02em; }
${R} .shelf2 .slot:nth-child(2) .can { --c: #5b6cff; }
${R} .shelf2 .slot:nth-child(1) .can { --c: #ff8a3d; }
${R} .shelf2 .slot:nth-child(3) .can { --c: #9b5bff; }
${R} .drop { position: relative; }
${R} .glare { position: absolute; inset: 0; z-index: 6; pointer-events: none; border-radius: inherit; background: linear-gradient(115deg, #ffffff1f 0 12%, #0000 12.5% 30%, #ffffff12 30.5% 36%, #0000 36.5%), linear-gradient(#0000 70%, #ffffff0a); }
${R} .panel { display: flex; flex-direction: column; gap: 2.2cqi; padding: 2.2cqi 1.8cqi; border-radius: 1.6cqi; background: linear-gradient(90deg, #1b1e28, #2a2e3b 50%, #1b1e28); box-shadow: inset 0 0 0 1px #ffffff12, inset 0 1cqi 2cqi #0006; }
${R} .lcd { border-radius: 1cqi; padding: 1.8cqi 1.4cqi; min-height: 13cqi; background: linear-gradient(#06140f, #0b1f18); box-shadow: inset 0 0 0 .3cqi #000, inset 0 0 3cqi color-mix(in oklab, var(--glow) 18%, transparent); font: 600 2.2cqi/1.35 ${FONT.mono}; color: var(--glow); text-shadow: 0 0 1cqi var(--glow); overflow: hidden; }
${R} .lcd .row { display: block; white-space: nowrap; }
${R} .lcd .row + .row { opacity: .7; }
${R} .slotc { height: 7cqi; border-radius: 1cqi; background: linear-gradient(#0c0d12, #22252f); box-shadow: inset 0 0 0 1px #ffffff12; display: grid; place-items: center; }
${R} .slotc i { width: 1cqi; height: 4.4cqi; border-radius: 1cqi; background: #000; box-shadow: 0 0 0 .4cqi #3b3f4d, 0 0 0 .55cqi #0008; }
${R} .keys { display: grid; gap: 1.6cqi; }
${R} .key { position: relative; font: 700 2.8cqi/1 ${FONT.mono}; color: #1b1d25; background: linear-gradient(#f3f4f7, #c7cad3); border: 0; border-radius: 1cqi; padding: 2.2cqi 0; cursor: pointer; box-shadow: 0 .7cqi 0 #7b7f8c, 0 1.2cqi 1.6cqi #0007, inset 0 1px 0 #fff; transition: transform .08s, box-shadow .08s; }
${R} .key::after { content: ""; position: absolute; right: 1.2cqi; top: 50%; width: 1cqi; height: 1cqi; margin-top: -.5cqi; border-radius: 50%; background: #444a; }
${R} .key:hover::after { background: color-mix(in oklab, var(--glow) 80%, #fff); box-shadow: 0 0 1cqi var(--glow); }
${R} .key:active, ${R} .key.hit { transform: translateY(.6cqi); box-shadow: 0 .1cqi 0 #7b7f8c, 0 .4cqi .8cqi #0007, inset 0 1px 0 #fff; }
${R} .key.hit::after { background: var(--glow); box-shadow: 0 0 1.2cqi var(--glow); }
${R} .reader { margin-top: auto; height: 10cqi; border-radius: 1cqi; background: #0d0f15; display: grid; place-items: center; box-shadow: inset 0 0 0 1px #ffffff14; }
${R} .reader svg { width: 5cqi; height: 5cqi; color: #6c7287; }
${R} .bottom { grid-column: 1 / -1; position: relative; display: grid; grid-template-columns: 1fr 25%; gap: 2.4cqi; }
${R} .flapbox { position: relative; border-radius: 1.4cqi; background: #07080c; box-shadow: inset 0 0 0 .6cqi #1a1c24, inset 0 2cqi 2cqi #000; perspective: 40cqi; overflow: hidden; }
${R} .flap { position: absolute; inset: 1cqi; border-radius: 1cqi; display: grid; place-items: center; background: linear-gradient(#3c4152, #1f222c); transform-origin: 50% 0; transition: transform .6s cubic-bezier(.3,1.4,.5,1); font: 600 2.2cqi/1 ${FONT.sans}; color: #8f95ab; box-shadow: inset 0 1px 0 #ffffff22; }
${R} .machine.open .flap { transform: rotateX(62deg); }
${R} .vent { border-radius: 1.4cqi; background: repeating-linear-gradient(#0000 0 1.2cqi, #0005 1.2cqi 2cqi), color-mix(in oklab, var(--cab) 70%, #000); box-shadow: inset 0 0 0 1px #0004; }
${R} .feet { display: flex; justify-content: space-between; padding: 0 6%; }
${R} .feet i { width: 12%; height: 10px; border-radius: 0 0 6px 6px; background: #17181d; }

/* ---------- the plan card that comes out of the flap ---------- */
${R} .ticket {
  position: absolute;
  z-index: 10;
  left: 4%;
  width: 70%;
  bottom: 8%;
  padding: 0 0 18px;
  border-radius: 16px;
  background: #fbf8f1;
  color: #16171c;
  box-shadow: 0 30px 60px -20px #000c, 0 0 0 1px #0002;
  transform-origin: 50% 100%;
  transform: translateY(22%) scale(.62) rotateX(50deg);
  opacity: 0;
  visibility: hidden;
  transition: transform .7s cubic-bezier(.2,1.3,.4,1), opacity .3s, visibility 0s .7s;
  overflow: hidden;
}
${R} .ticket.out { transform: translateY(0) rotate(-1.6deg); opacity: 1; visibility: visible; transition: transform .7s cubic-bezier(.2,1.3,.4,1), opacity .3s, visibility 0s; }
${R} .ticket header { padding: 16px 20px 14px; background: repeating-linear-gradient(-45deg, #0000 0 10px, #ffffff2e 10px 20px), var(--foil); color: var(--ink); display: flex; justify-content: space-between; align-items: end; gap: 12px; }
${R} .ticket h3 { margin: 0; font: 800 30px/1 ${FONT.display}; font-stretch: 80%; letter-spacing: -.02em; }
${R} .ticket header p { margin: 0; font: 600 12px/1.3 ${FONT.sans}; text-align: right; }
${R} .ticket .amt { display: flex; align-items: baseline; gap: 6px; padding: 16px 20px 4px; }
${R} .ticket .amt b { font: 800 40px/1 ${FONT.display}; letter-spacing: -.03em; }
${R} .ticket .amt span { font-size: 13px; color: #5b5e6b; }
${R} .ticket ul { list-style: none; margin: 8px 0 0; padding: 0 20px; display: grid; gap: 7px; font-size: 14px; }
${R} .ticket li { display: flex; gap: 9px; align-items: center; }
${R} .ticket li svg { width: 15px; height: 15px; color: color-mix(in oklab, var(--foil) 60%, #000); flex: none; }
${R} .ticket .acts { display: flex; gap: 10px; align-items: center; padding: 18px 20px 0; border-top: 1px dashed #0002; margin-top: 16px; }
${R} .ticket .go { flex: 1; text-align: center; text-decoration: none; padding: 13px 16px; border-radius: 10px; font: 600 14.5px/1 ${FONT.sans}; color: #fff; background: #16171c; box-shadow: 0 8px 20px -8px #000a; transition: transform .2s; }
${R} .ticket .go:hover { transform: translateY(-1px); background: #000; }
${R} .ticket .back { font: 500 13.5px/1 ${FONT.sans}; color: #3c3f4a; background: none; border: 1px solid #0002; border-radius: 10px; padding: 12px 14px; cursor: pointer; }
${R} .ticket .back:hover { border-color: #0005; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid color-mix(in oklab, var(--glow) 60%, #fff); outline-offset: 3px; }
@keyframes dl-vm-turn { to { stroke-dashoffset: -68; } }
@keyframes dl-vm-neon { 0%, 61%, 63%, 100% { opacity: 1; } 62% { opacity: .55; } }
@container vp (max-width: 860px) {
  ${R} .in { grid-template-columns: 1fr; }
  ${R} .stand { width: min(100%, 520px); }
}
@container vp (max-width: 480px) {
  ${R} .ticket { left: 3%; width: 94%; }
  ${R} .ticket h3 { font-size: 24px; }
  ${R} .ticket .amt b { font-size: 32px; }
  ${R} .ticket ul { font-size: 13px; }
  ${R} .hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .pk, ${R} .flap, ${R} .ticket, ${R} .ticket.out { transition: none; }
  ${R} .slot.spin .coil ellipse, ${R} .sign b { animation: none; }
}
`;

const check = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8.5l3 3 7-7", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }));

function coil() {
  return h(
    "svg",
    { class: "coil", viewBox: "0 0 100 30", preserveAspectRatio: "none", "aria-hidden": "true" },
    [8, 13, 18].map((cy, i) => h("ellipse", { class: "back", cx: 50, cy, rx: 44 - i, ry: 5.5, "stroke-dashoffset": i * 11 })),
    h("ellipse", { class: "front", cx: 50, cy: 23, rx: 47, ry: 6.5 }),
  );
}

export const piece: Piece = {
  key: "vending-pricing",
  component: "VendingPricing",
  root: "dl-vending",
  tag: "section",
  rootAttrs: (v) => ({ "aria-labelledby": "vending-title", "data-yearly": bool(v, "yearly", true) ? "1" : "0" }),
  css,
  vars: (v) => ({
    "--cab": color(v, "cabinet", "#e2412f"),
    "--glow": color(v, "glow", "#7dffc1"),
  }),
  markup: (v) => {
    const yearly = bool(v, "yearly", true);
    const featured = Number(str(v, "featured", "1"));
    const cta = str(v, "cta", "Start with this plan");
    const price = (p: (typeof PLANS)[number]) => (yearly ? p.y : p.m);
    return [
      h(
        "svg",
        { width: 0, height: 0, style: "position: absolute", "aria-hidden": "true" },
        h(
          "defs",
          null,
          h(
            "linearGradient",
            { id: "vm-chrome", x1: 0, x2: 1, y1: 0, y2: 0 },
            h("stop", { offset: "0", "stop-color": "#5d6476" }),
            h("stop", { offset: ".3", "stop-color": "#f4f6fb" }),
            h("stop", { offset: ".55", "stop-color": "#8a91a3" }),
            h("stop", { offset: ".8", "stop-color": "#e6e9f0" }),
            h("stop", { offset: "1", "stop-color": "#5d6476" }),
          ),
        ),
      ),
      h(
        "div",
        { class: "in" },
        h(
          "div",
          { class: "copy" },
          h("p", { class: "kicker" }, h("i", { "aria-hidden": "true" }), "Snackbar Analytics pricing"),
          h("h2", { id: "vending-title" }, str(v, "heading", "Pick a plan straight from the machine.")),
          h("p", { class: "lede" }, "Every plan is freshly stocked with the same fast dashboards. Choose the size that fits, change it whenever you like."),
          h(
            "div",
            { class: "bill", role: "group", "aria-label": "Billing period" },
            h("button", { type: "button", "data-y": "0", "aria-pressed": yearly ? "false" : "true" }, "Monthly"),
            h("button", { type: "button", "data-y": "1", "aria-pressed": yearly ? "true" : "false" }, "Yearly", h("small", null, "save 20%")),
          ),
          h(
            "ul",
            { class: "ticks" },
            ["Cancel or switch plans any time", "No card needed for Nibble", "Prices in USD, taxes shown at checkout"].map((t) => h("li", null, check, t)),
          ),
          h("p", { class: "hint" }, "Tap a packet or press ", h("kbd", null, "A1"), " ", h("kbd", null, "A2"), " ", h("kbd", null, "A3"), " on the keypad."),
        ),
        h(
          "div",
          { class: "stand" },
          h(
            "div",
            { class: "machine" },
            h("div", { class: "sign", "aria-hidden": "true" }, h("b", null, "Snackbar"), h("span", null, "Analytics plans", h("br"), "freshly stocked")),
            h(
              "div",
              { class: "win" },
              h(
                "div",
                { class: "shelf" },
                PLANS.map((p, i) =>
                  h(
                    "div",
                    { class: "slot", style: `--foil: ${p.foil}; --ink: ${p.ink}` },
                    h(
                      "button",
                      { class: "pk", type: "button", "data-i": i, "aria-label": `Choose the ${p.name} plan, slot ${p.code}` },
                      h(
                        "span",
                        { class: "bag", "aria-hidden": "true" },
                        h("em", null, "Snackbar"),
                        h("strong", null, p.name),
                        h("span", { class: "coin" }, h("span", null, h("span", { "data-m": p.m, "data-y": p.y }, price(p)), h("small", null, "/mo"))),
                      ),
                    ),
                    i === featured ? h("span", { class: "badge", "aria-hidden": "true" }, "Best", h("br"), "seller") : null,
                    coil(),
                    h("span", { class: "tag", "aria-hidden": "true" }, h("b", null, p.code), h("span", { "data-m": p.m, "data-y": p.y }, price(p))),
                  ),
                ),
              ),
              h(
                "div",
                { class: "shelf shelf2", "aria-hidden": "true" },
                ["Seats", "Export", "SSO"].map((t) => h("div", { class: "slot" }, h("span", { class: "can" }, t), coil())),
              ),
              h("div", { class: "drop" }),
              h("div", { class: "glare" }),
            ),
            h(
              "div",
              { class: "panel" },
              h("p", { class: "lcd", "aria-hidden": "true" }, h("span", { class: "row r1" }, "Make a"), h("span", { class: "row r2" }, "selection")),
              h("div", { class: "slotc", "aria-hidden": "true" }, h("i")),
              h(
                "div",
                { class: "keys", role: "group", "aria-label": "Keypad" },
                PLANS.map((p, i) => h("button", { class: "key", type: "button", "data-i": i, "aria-label": `${p.code}, ${p.name} plan` }, p.code)),
              ),
              h(
                "div",
                { class: "reader", "aria-hidden": "true" },
                h("svg", { viewBox: "0 0 24 24" }, h("path", { d: "M8 7a7 7 0 0 1 0 10M12 5a10 10 0 0 1 0 14M4 9.5a3.5 3.5 0 0 1 0 5", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round" })),
              ),
            ),
            h(
              "div",
              { class: "bottom" },
              h("div", { class: "flapbox" }, h("div", { class: "flap", "aria-hidden": "true" }, "Push")),
              h("div", { class: "vent", "aria-hidden": "true" }),
            ),
            PLANS.map((p, i) =>
              h(
                "div",
                { class: "ticket", role: "group", "aria-labelledby": `vending-plan-${i}`, "aria-hidden": "true", tabindex: -1, "data-i": i, style: `--foil: ${p.foil}; --ink: ${p.ink}` },
                h("header", null, h("h3", { id: `vending-plan-${i}` }, p.name), h("p", null, `Slot ${p.code}`, h("br"), p.flavour)),
                h(
                  "p",
                  { class: "amt" },
                  h("b", { "data-m": p.m, "data-y": p.y }, price(p)),
                  h("span", { "data-m": "a month, billed monthly", "data-y": "a month, billed yearly" }, yearly ? "a month, billed yearly" : "a month, billed monthly"),
                ),
                h("ul", null, p.features.map((f) => h("li", null, check, f))),
                h("div", { class: "acts" }, h("a", { class: "go", href: "#" }, cta), h("button", { class: "back", type: "button" }, "Put it back")),
              ),
            ),
          ),
          h("div", { class: "feet", "aria-hidden": "true" }, h("i"), h("i")),
        ),
      ),
      h("p", { class: "sr", "aria-live": "polite" }),
    ];
  },
  opts: (v) => ({ motion: num(v, "motion", 1), featured: Number(str(v, "featured", "1")) }),
  optsType: "{ motion: number; featured: number; demo?: boolean }",
  helpers: [],
  script: `
  const machine = $(".machine");
  const packs = $$(".pk");
  const keys = $$(".key");
  const slots = packs.map((p) => p.closest(".slot") «as HTMLElement»);
  const tickets = $$(".ticket");
  const priced = $$("[data-m]");
  const bills = $$(".bill button");
  const r1 = $(".lcd .r1"), r2 = $(".lcd .r2");
  const live = $(".sr");
  const drop = $(".drop");
  const names = ["Nibble", "Pro", "Team"];
  let yearly = root.dataset.yearly === "1";
  let busy = false, raf = 0, shown = -1;
  const timers«: number[]» = [];
  const later = (fn«: () => void», ms«: number») => { timers.push(window.setTimeout(fn, ms)); };
  cleanups.push(() => { timers.forEach((t) => clearTimeout(t)); cancelAnimationFrame(raf); });

  const priceOf = (i«: number») => {
    const el = slots[i].querySelector«<HTMLElement>»(".tag [data-m]")«!»;
    return (yearly ? el.dataset.y : el.dataset.m) || "";
  };
  const lcd = (a«: string», b«: string») => { r1.textContent = a; r2.textContent = b; };
  const idle = () => lcd("Make a", "selection");
  const setBilling = (y«: boolean») => {
    yearly = y;
    bills.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.y === "1") === y)));
    priced.forEach((el) => { el.textContent = (y ? el.dataset.y : el.dataset.m) || ""; });
    if (shown < 0) lcd(y ? "Yearly" : "Monthly", "prices on");
  };
  bills.forEach((b) => on(b, "click", () => setBilling(b.dataset.y === "1")));
  tickets.forEach((t) => { t.inert = true; });

  const reveal = (i«: number», user«: boolean») => {
    shown = i;
    machine.classList.add("open");
    const t = tickets[i];
    t.inert = false;
    t.setAttribute("aria-hidden", "false");
    t.classList.add("out");
    live.textContent = names[i] + " plan dispensed. " + priceOf(i) + " a month, billed " + (yearly ? "yearly." : "monthly.");
    if (user) t.focus({ preventScroll: true });
    busy = false;
  };

  const putBack = (user«: boolean») => {
    if (shown < 0) return;
    const i = shown;
    shown = -1;
    const t = tickets[i];
    t.classList.remove("out");
    t.inert = true;
    t.setAttribute("aria-hidden", "true");
    machine.classList.remove("open");
    keys[i].classList.remove("hit");
    const p = packs[i];
    slots[i].style.zIndex = "";
    slots[i].classList.remove("empty");
    p.style.transition = "none";
    p.style.transform = "translateY(-40%) scale(.9)";
    p.style.opacity = "0";
    void p.offsetWidth;
    p.style.transition = "";
    p.style.transform = "";
    p.style.opacity = "";
    idle();
    live.textContent = names[i] + " packet restocked.";
    if (user) p.focus({ preventScroll: true });
  };
  tickets.forEach((t) => on(t.querySelector(".back")«!», "click", () => putBack(true)));

  const dispense = (i«: number», user«: boolean») => {
    if (busy || shown === i) return;
    if (shown >= 0) putBack(false);
    busy = true;
    keys[i].classList.add("hit");
    lcd("A" + (i + 1) + " " + names[i], priceOf(i) + "/mo");
    const m = o.motion;
    if (reduce || m <= 0) {
      packs[i].style.opacity = "0";
      reveal(i, user);
      return;
    }
    const p = packs[i], slot = slots[i];
    slot.classList.add("spin");
    slot.style.zIndex = "8";
    slot.classList.add("empty");
    p.style.transition = "none";
    const scale = root.getBoundingClientRect().width / root.offsetWidth || 1;
    const fallTo = (drop.getBoundingClientRect().bottom - p.getBoundingClientRect().bottom) / scale - 4;
    const turn = 1000 / Math.max(0.5, m);
    const start = performance.now();
    let last = start, y = 0, v = 0, spin = 0, bounces = 0, settled = 0;
    const lean = (i - 1) * 0.6 + 0.4;
    const step = (now«: number») => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const e = now - start;
      if (e < turn) {
        const k = e / turn;
        p.style.transform = "translateY(" + (k * 6).toFixed(2) + "px) scale(" + (1 + k * 0.07).toFixed(3) + ") rotateX(" + (-k * 16).toFixed(1) + "deg)";
      } else {
        slot.classList.remove("spin");
        v += 2600 * dt;
        y += v * dt;
        spin += (v * dt) * 0.09 * lean * m;
        if (y >= fallTo) {
          y = fallTo;
          if (Math.abs(v) > 140 && bounces < 3) { v = -v * (0.22 + 0.14 * Math.min(1, m)); bounces++; }
          else { v = 0; settled += dt; }
        }
        p.style.transform = "translateY(" + y.toFixed(1) + "px) scale(1.07) rotateX(-16deg) rotate(" + Math.min(80, spin).toFixed(1) + "deg)";
        if (settled > 0.25) {
          p.style.transition = "opacity .35s";
          p.style.opacity = "0";
          later(() => reveal(i, user), 220);
          return;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  packs.forEach((p, i) => on(p, "click", () => dispense(i, true)));
  keys.forEach((k, i) => on(k, "click", () => dispense(i, true)));
  on(root, "keydown", (e«: KeyboardEvent») => {
    if (e.key === "Escape" && shown >= 0) putBack(true);
  });

  if (o.demo) {
    let n = o.featured;
    const cycle = () => {
      dispense(n, false);
      later(() => {
        putBack(false);
        n = (n + 1) % 3;
        later(cycle, 1400);
      }, 4600);
    };
    later(cycle, 700);
  } else if (reduce) {
    idle();
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200, offsetY: 120 },
};

export const entry = sectionEntry(piece, {
  name: "Vending machine pricing",
  group: "section",
  summary: "Pricing plans stocked as snack packets in a vending machine: pick one and the coil turns, the packet drops and the plan card slides out of the flap.",
  description:
    "Vending machine pricing turns a plan picker into something people actually want to press. Three plans sit behind the glass as foil packets, each in its own chrome spiral with a shelf price tag. Beside them, a keypad with real A1, A2 and A3 keys and a glowing display.\n\nChoose a plan by tapping a packet or pressing its code. The spiral turns, the packet creeps forward, tips and drops with gravity and a little bounce, then the flap swings open and the plan card slides out with the price, the features and your call to action. Put it back and the packet restocks.\n\nThe monthly and yearly toggle updates every price at once: packets, shelf tags, display and plan card. Cabinet colour, display glow and the best-seller sticker are all controls, so the machine can match any brand.",
  controls,
  accessibility:
    "Every packet and keypad key is a real button with a name such as \"Choose the Pro plan, slot A2\". The billing switch is a pair of pressed-state buttons. A polite live region announces each dispensed plan with its price, focus moves to the plan card (and back to the packet on Put it back), and Escape returns the plan. Hidden plan cards are inert. With reduced motion the card appears without the drop.",
  tags: ["pricing", "section", "vending machine", "plans", "interactive", "skeuomorphic"],
  tier: "premium",
  price: { amountMinor: 2400, currency: "USD" },
  tone: "dark",
});
