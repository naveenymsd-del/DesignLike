import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, readableOn, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "label", label: "Cassette label", type: "text", default: "Kitchen sessions, side A", maxLength: 32 },
  { name: "deck", label: "Deck enamel", type: "color", default: "#ecdfc4" },
  { name: "labelColor", label: "Label colour", type: "color", default: "#f0b545" },
  { name: "accent", label: "Accent stripe", type: "color", default: "#c4521f" },
  { name: "damping", label: "Needle ballistics", type: "range", min: 0.3, max: 1.5, step: 0.1, default: 0.7 },
  { name: "minutes", label: "Tape length", type: "range", min: 30, max: 120, step: 15, default: 60, unit: "min" },
];

const stop = (offset: string, v: string, op?: number): Kid =>
  h("stop", { offset, style: `stop-color: ${v}${op !== undefined ? `; stop-opacity: ${op}` : ""}` });

function reel(cx: number, side: string): Kid {
  const teeth: Kid[] = [];
  for (let i = 0; i < 6; i++) {
    teeth.push(h("rect", { x: cx - 2.2, y: 112 - 17, width: 4.4, height: 7, rx: 1, fill: "#f3ece0", transform: `rotate(${i * 60} ${cx} 112)` }));
  }
  const spokes: Kid[] = [];
  for (let i = 0; i < 3; i++) {
    spokes.push(h("path", { d: `M${cx} 112 L${cx - 5} ${112 - 26} A26 26 0 0 1 ${cx + 5} ${112 - 26} Z`, fill: "rgba(255,255,255,.08)", transform: `rotate(${i * 120} ${cx} 112)` }));
  }
  return h(
    "g",
    null,
    h("circle", { class: `cr-pack cr-pack-${side}`, cx, cy: 112, r: 36, fill: "url(#cr-tape)" }),
    h("circle", { cx, cy: 112, r: 54, fill: "none", stroke: "rgba(255,255,255,.12)", "stroke-width": 1 }),
    h(
      "g",
      { class: `cr-reel cr-reel-${side}`, transform: `rotate(0 ${cx} 112)` },
      spokes,
      h("circle", { cx, cy: 112, r: 19, fill: "url(#cr-hub)", stroke: "rgba(0,0,0,.3)" }),
      h("circle", { cx, cy: 112, r: 11, fill: "#2a211b" }),
      teeth,
      h("circle", { cx: cx + 13, cy: 112, r: 2.2, fill: "#2a211b" }),
    ),
  );
}

function cassette(label: string): Kid {
  return h(
    "svg",
    { class: "cr-cassette", viewBox: "0 0 360 210", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("linearGradient", { id: "cr-shell", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "#f6efe2"), stop("1", "#d7cbb5")),
      h("radialGradient", { id: "cr-tape", cx: "0.4", cy: "0.35", r: "0.7" }, stop("0", "#6a4428"), stop("0.7", "#3a2414"), stop("1", "#24160c")),
      h("radialGradient", { id: "cr-hub", cx: "0.35", cy: "0.3", r: "0.8" }, stop("0", "#ffffff"), stop("1", "#cfc5b4")),
      h("linearGradient", { id: "cr-label", x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", "var(--cr-label-hi)"), stop("1", "var(--cr-label)")),
      h("clipPath", { id: "cr-win" }, h("rect", { x: 70, y: 82, width: 220, height: 60, rx: 30 })),
    ),
    h("rect", { x: 4, y: 6, width: 352, height: 200, rx: 12, fill: "rgba(0,0,0,.35)" }),
    h("rect", { x: 2, y: 2, width: 352, height: 200, rx: 12, fill: "url(#cr-shell)" }),
    h("rect", { x: 22, y: 16, width: 316, height: 140, rx: 8, fill: "url(#cr-label)" }),
    h("rect", { x: 22, y: 16, width: 316, height: 18, rx: 8, fill: "var(--cr-accent)" }),
    h("rect", { x: 22, y: 28, width: 316, height: 6, fill: "var(--cr-accent)" }),
    h("text", { x: 34, y: 62, class: "cr-label-text" }, label),
    h("line", { x1: 34, y1: 70, x2: 326, y2: 70, stroke: "rgba(60,30,10,.3)", "stroke-width": 1 }),
    h("rect", { x: 64, y: 76, width: 232, height: 72, rx: 36, fill: "#1d1612" }),
    h("g", { "clip-path": "url(#cr-win)" }, reel(120, "l"), reel(240, "r"), h("rect", { x: 70, y: 82, width: 220, height: 60, fill: "url(#cr-glare)" })),
    h("linearGradient", { id: "cr-glare", x1: "0", y1: "0", x2: "1", y2: "1" }, stop("0", "#ffffff", 0.25), stop("0.4", "#ffffff", 0), stop("1", "#ffffff", 0.08)),
    h("rect", { x: 64, y: 76, width: 232, height: 72, rx: 36, fill: "none", stroke: "rgba(0,0,0,.45)", "stroke-width": 2 }),
    h("text", { x: 300, y: 140, class: "cr-side-text" }, "A"),
    h("path", { d: "M70 206 L92 166 H268 L290 206 Z", fill: "#cbbfa8", stroke: "rgba(0,0,0,.15)" }),
    [110, 150, 210, 250].map((x) => h("circle", { cx: x, cy: 188, r: 5, fill: "#2a211b" })),
    [
      [14, 14],
      [346, 14],
      [14, 192],
      [346, 192],
      [180, 192],
    ].map(([x, y]) => h("circle", { cx: x, cy: y, r: 3.2, fill: "#a99d88", stroke: "rgba(0,0,0,.3)" })),
  );
}

function meter(): Kid {
  const marks: [string, number][] = [
    ["20", 0],
    ["10", 0.3],
    ["7", 0.45],
    ["5", 0.56],
    ["3", 0.68],
    ["0", 0.82],
    ["+3", 1],
  ];
  const P = { x: 100, y: 150 };
  const R = 104;
  const ang = (f: number) => ((-46 + f * 92 - 90) * Math.PI) / 180;
  const pt = (f: number, r: number) => [+(P.x + r * Math.cos(ang(f))).toFixed(2), +(P.y + r * Math.sin(ang(f))).toFixed(2)];
  const ticks: Kid[] = [];
  for (let i = 0; i <= 20; i++) {
    const f = i / 20;
    const [x1, y1] = pt(f, R - (i % 5 === 0 ? 10 : 6));
    const [x2, y2] = pt(f, R);
    ticks.push(h("line", { x1, y1, x2, y2, stroke: f > 0.82 ? "#b8321c" : "#2b2117", "stroke-width": i % 5 === 0 ? 1.6 : 1 }));
  }
  const [ax, ay] = pt(0.82, R);
  const [bx, by] = pt(1, R);
  return h(
    "svg",
    { class: "cr-meter-svg", viewBox: "0 0 200 120", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("radialGradient", { id: "cr-face", cx: "0.5", cy: "0.7", r: "0.8" }, stop("0", "#fff3d2"), stop("0.7", "#f1dca8"), stop("1", "#d8b979")),
    ),
    h("rect", { x: 0, y: 0, width: 200, height: 120, rx: 6, fill: "url(#cr-face)" }),
    h("path", { d: `M${ax} ${ay} A${R} ${R} 0 0 1 ${bx} ${by}`, stroke: "#b8321c", "stroke-width": 5, fill: "none" }),
    ticks,
    marks.map(([t, f]) => {
      const [x, y] = pt(f, R - 20);
      return h("text", { x, y, "text-anchor": "middle", class: f > 0.82 ? "cr-mk cr-mk-red" : "cr-mk" }, t);
    }),
    h("text", { x: 100, y: 92, "text-anchor": "middle", class: "cr-vu" }, "VU"),
    h("g", { class: "cr-needle", transform: `rotate(-46 ${P.x} ${P.y})` }, h("line", { x1: P.x, y1: P.y, x2: P.x, y2: P.y - 108, stroke: "#1e1712", "stroke-width": 1.6 })),
    h("rect", { x: 0, y: 100, width: 200, height: 20, fill: "#2a211b" }),
    h("rect", { x: 0, y: 0, width: 200, height: 120, rx: 6, fill: "url(#cr-meterglass)" }),
    h("linearGradient", { id: "cr-meterglass", x1: "0", y1: "0", x2: "0.6", y2: "1" }, stop("0", "#ffffff", 0.35), stop("0.35", "#ffffff", 0), stop("1", "#000000", 0.1)),
  );
}

function key(cls: string, labelText: string, icon: Kid, pressed: boolean | null): Kid {
  return h(
    "button",
    { class: `cr-key ${cls}`, type: "button", "aria-pressed": pressed === null ? null : String(pressed) },
    h("span", { class: "cr-cap", "aria-hidden": "true" }, h("svg", { viewBox: "0 0 20 20" }, icon)),
    h("span", { class: "cr-key-label" }, labelText),
  );
}

export const piece: Piece = {
  key: "cassette-recorder",
  component: "CassetteRecorder",
  root: "dl-cassette-rec",
  tag: "div",
  hint: "Press Record: the microphone is only requested after you press it",
  css: `
.dl-cassette-rec { position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 560px); overflow: hidden; container-type: inline-size; display: grid; place-items: center; padding: clamp(18px, 4cqi, 44px); font-family: ${FONT.sans}; color: #2b1d12;
  background: radial-gradient(70% 60% at 25% 20%, rgba(255,247,230,.9), transparent 70%), radial-gradient(80% 50% at 50% 100%, #b98f62, transparent 70%), linear-gradient(180deg, #e9d6b6 0%, #dcc29c 60%, #c9a67a 100%); }
${grainCss("dl-cassette-rec", 0.11, 0.3)}
.dl-cassette-rec *, .dl-cassette-rec *::before, .dl-cassette-rec *::after { box-sizing: border-box; }
.dl-cassette-rec .cr-deck { position: relative; width: min(100%, 760px); display: grid; grid-template-columns: 26px minmax(0, 1fr) 26px; }
.dl-cassette-rec .cr-deck::before { content: ""; position: absolute; left: 4%; right: 4%; bottom: -26px; height: 40px; border-radius: 50%; background: radial-gradient(closest-side, rgba(60,30,10,.55), transparent); z-index: -1; }
.dl-cassette-rec .cr-cheek { border-radius: 14px 4px 4px 14px; background: repeating-linear-gradient(176deg, rgba(0,0,0,.08) 0 2px, transparent 2px 7px, rgba(255,255,255,.05) 7px 8px, transparent 8px 13px), linear-gradient(90deg, #4a2c17, #7a4a28 45%, #5a361d); box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 30px 40px -20px rgba(60,30,10,.7); }
.dl-cassette-rec .cr-cheek.r { border-radius: 4px 14px 14px 4px; }
.dl-cassette-rec .cr-body { position: relative; padding: 20px 22px 16px; border-radius: 6px; background: linear-gradient(180deg, var(--cr-deck-hi), var(--cr-deck) 40%, var(--cr-deck-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.8), inset 0 -3px 0 rgba(0,0,0,.12), 0 34px 44px -22px rgba(60,30,10,.75), 0 6px 10px rgba(60,30,10,.2); }
.dl-cassette-rec .cr-top { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 18px; align-items: stretch; }
.dl-cassette-rec .cr-window { position: relative; padding: 14px; border-radius: 12px; background: radial-gradient(90% 80% at 30% 20%, #4a3a30, #1d1512 70%); box-shadow: inset 0 4px 12px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.7); }
.dl-cassette-rec .cr-window::after { content: ""; position: absolute; inset: 0; border-radius: 12px; background: linear-gradient(125deg, rgba(255,255,255,.22), transparent 32%, transparent 70%, rgba(255,255,255,.07)); pointer-events: none; }
.dl-cassette-rec .cr-cassette { display: block; width: 100%; height: auto; }
.dl-cassette-rec .cr-label-text { font: 500 21px "Segoe Print", "Bradley Hand", "Marker Felt", "Comic Neue", cursive; fill: #3a210f; }
.dl-cassette-rec .cr-side-text { font: 700 18px ${FONT.display}; fill: rgba(40,20,8,.6); }
.dl-cassette-rec .cr-side { display: grid; grid-template-rows: auto auto; gap: 12px; align-content: start; }
.dl-cassette-rec .cr-meter { position: relative; padding: 8px; border-radius: 10px; background: linear-gradient(180deg, #3a2c22, #1e1611); box-shadow: inset 0 2px 6px rgba(0,0,0,.7), 0 1px 0 rgba(255,255,255,.7); }
.dl-cassette-rec .cr-meter::before { content: ""; position: absolute; inset: 8px; border-radius: 6px; box-shadow: 0 0 26px rgba(255,190,90,.0); transition: box-shadow .6s; pointer-events: none; }
.dl-cassette-rec.is-live .cr-meter::before { box-shadow: 0 0 30px rgba(255,190,90,.45); }
.dl-cassette-rec .cr-meter-svg { display: block; width: 100%; height: auto; border-radius: 6px; }
.dl-cassette-rec .cr-mk { font: 600 9px ${FONT.sans}; fill: #2b2117; }
.dl-cassette-rec .cr-mk-red { fill: #b8321c; }
.dl-cassette-rec .cr-vu { font: 700 15px ${FONT.display}; fill: rgba(43,33,23,.8); letter-spacing: .04em; }
.dl-cassette-rec .cr-demo-tag { position: absolute; right: 14px; top: 13px; padding: 2px 7px; border-radius: 999px; background: #2b1d12; color: #ffe4b0; font: 600 10px ${FONT.sans}; }
.dl-cassette-rec .cr-demo-tag[hidden] { display: none; }
.dl-cassette-rec .cr-readout { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dl-cassette-rec .cr-counter { display: flex; gap: 2px; padding: 4px; border-radius: 6px; background: #1d1512; box-shadow: inset 0 2px 4px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.7); }
.dl-cassette-rec .cr-drum { position: relative; width: 18px; height: 26px; overflow: hidden; border-radius: 3px; background: linear-gradient(180deg, #bdb3a2, #f8f3ea 35%, #f8f3ea 65%, #bdb3a2); }
.dl-cassette-rec .cr-strip { position: absolute; left: 0; right: 0; top: 0; display: grid; will-change: transform; }
.dl-cassette-rec .cr-strip span { height: 26px; display: grid; place-items: center; font: 700 15px ${FONT.display}; color: #241a12; }
.dl-cassette-rec .cr-remain { margin: 0; font-size: 13px; color: var(--cr-muted); text-align: right; }
.dl-cassette-rec .cr-stripe { display: flex; align-items: center; justify-content: space-between; margin: 16px -22px 14px; padding: 6px 22px; background: linear-gradient(180deg, var(--cr-accent-hi), var(--cr-accent)); color: var(--cr-on-accent); font: 650 13px ${FONT.display}; letter-spacing: .01em; box-shadow: inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.2); }
.dl-cassette-rec .cr-stripe i { font-style: normal; font-weight: 500; opacity: .85; }
.dl-cassette-rec .cr-controls { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; }
.dl-cassette-rec .cr-keys { display: flex; gap: 8px; padding: 6px; border-radius: 10px; background: #2b2119; box-shadow: inset 0 3px 6px rgba(0,0,0,.6), 0 1px 0 rgba(255,255,255,.7); }
.dl-cassette-rec .cr-key { position: relative; display: grid; justify-items: center; gap: 6px; width: 84px; padding: 0 0 8px; border: 0; background: none; cursor: pointer; font: inherit; color: inherit; }
.dl-cassette-rec .cr-cap { display: grid; place-items: center; width: 100%; height: 46px; border-radius: 6px 6px 4px 4px; background: linear-gradient(180deg, #fffaf0, #e6dac3); box-shadow: inset 0 1px 0 #fff, 0 7px 0 #b3a58c, 0 9px 10px rgba(0,0,0,.5); transform: translateY(0); transition: transform .14s cubic-bezier(.3,1.6,.5,1), box-shadow .14s; }
.dl-cassette-rec .cr-cap svg { width: 18px; height: 18px; }
.dl-cassette-rec .cr-key:hover .cr-cap { background: linear-gradient(180deg, #ffffff, #ece1cb); }
.dl-cassette-rec .cr-key:active .cr-cap, .dl-cassette-rec .cr-key[aria-pressed="true"] .cr-cap { transform: translateY(5px); box-shadow: inset 0 1px 0 #fff, 0 2px 0 #b3a58c, 0 3px 4px rgba(0,0,0,.5); }
.dl-cassette-rec .cr-key-label { font: 600 11px ${FONT.sans}; color: #f1e6d2; }
.dl-cassette-rec .cr-key:focus-visible { outline: none; }
.dl-cassette-rec .cr-key:focus-visible .cr-cap { outline: 3px solid var(--cr-accent-hi); outline-offset: 2px; }
.dl-cassette-rec .cr-rec .cr-cap svg circle { fill: var(--cr-accent); }
.dl-cassette-rec .cr-rec[aria-pressed="true"] .cr-cap svg circle { fill: #e2381d; filter: drop-shadow(0 0 4px #ff6a3d); }
.dl-cassette-rec .cr-status { flex: 1; margin: 0 0 10px; font-size: 14px; line-height: 1.45; color: var(--cr-muted); }
.dl-cassette-rec .cr-status b { color: #2b1d12; }
@container (max-width: 620px) {
  .dl-cassette-rec .cr-top { grid-template-columns: 1fr; }
  .dl-cassette-rec .cr-controls { flex-direction: column; align-items: stretch; }
  .dl-cassette-rec .cr-key { width: auto; flex: 1; }
}
@media (prefers-reduced-motion: reduce) { .dl-cassette-rec .cr-cap { transition: none; } }`,
  vars: (v) => {
    const deck = color(v, "deck", "#ecdfc4");
    const lab = color(v, "labelColor", "#f0b545");
    const acc = color(v, "accent", "#c4521f");
    return {
      "--cr-deck": deck,
      "--cr-deck-hi": shade(deck, 0.45),
      "--cr-deck-lo": shade(deck, -0.1),
      "--cr-label": lab,
      "--cr-label-hi": shade(lab, 0.35),
      "--cr-accent": acc,
      "--cr-accent-hi": shade(acc, 0.18),
      "--cr-on-accent": readableOn(acc, "#2a1306", "#fff4e6"),
      "--cr-muted": readableOn(deck, "#5b4632", "#e9dccb"),
      "--cr-glow": alpha(lab, 0.4),
    };
  },
  markup: (v) => {
    const label = str(v, "label", "Kitchen sessions, side A");
    const minutes = Math.round(num(v, "minutes", 60));
    return [
      h(
        "div",
        { class: "cr-deck" },
        h("div", { class: "cr-cheek l", "aria-hidden": "true" }),
        h(
          "div",
          { class: "cr-body" },
          h(
            "div",
            { class: "cr-top" },
            h("div", { class: "cr-window" }, cassette(label)),
            h(
              "div",
              { class: "cr-side" },
              h("div", { class: "cr-meter" }, meter(), h("span", { class: "cr-demo-tag", hidden: true }, "Demo level")),
              h(
                "div",
                { class: "cr-readout" },
                h(
                  "div",
                  { class: "cr-counter", "aria-hidden": "true" },
                  [0, 1, 2].map(() => h("span", { class: "cr-drum" }, h("span", { class: "cr-strip" }, ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => h("span", null, d))))),
                ),
                h("p", { class: "cr-remain" }, `${minutes} min left on side A`),
              ),
            ),
          ),
          h("div", { class: "cr-stripe", "aria-hidden": "true" }, "Fieldnote 74", h("i", null, "Stereo cassette recorder")),
          h(
            "div",
            { class: "cr-controls" },
            h(
              "div",
              { class: "cr-keys", role: "group", "aria-label": "Transport" },
              key("cr-rec", "Record", h("circle", { cx: 10, cy: 10, r: 6 }), false),
              key("cr-play", "Play", h("path", { d: "M6 4l10 6-10 6z", fill: "#2b1d12" }), false),
              key("cr-stop", "Stop", h("rect", { x: 5, y: 5, width: 10, height: 10, rx: 1.5, fill: "#2b1d12" }), null),
            ),
            h("p", { class: "cr-status", role: "status", "aria-live": "polite" }, "Ready. Press Record to use your microphone."),
          ),
        ),
        h("div", { class: "cr-cheek r", "aria-hidden": "true" }),
      ),
    ];
  },
  opts: (v) => ({
    damping: num(v, "damping", 0.7),
    minutes: Math.round(num(v, "minutes", 60)),
  }),
  optsType: "{ damping: number; minutes: number; demo?: boolean }",
  events: [
    {
      name: "recording",
      prop: "onRecording",
      detail: "Blob",
      doc: "Called with the recorded audio (usually audio/webm or audio/mp4) each time a real microphone take stops.",
    },
  ],
  helpers: ["loop"],
  script: `
  const recB = $«<HTMLButtonElement>»(".cr-rec");
  const playB = $«<HTMLButtonElement>»(".cr-play");
  const stopB = $«<HTMLButtonElement>»(".cr-stop");
  const status = $(".cr-status");
  const tag = $(".cr-demo-tag");
  const remain = $(".cr-remain");
  const needle = $«<SVGGElement>»(".cr-needle");
  const reels = $$«<SVGGElement>»(".cr-reel");
  const packs = $$«<SVGCircleElement>»(".cr-pack");
  const strips = $$(".cr-strip");
  let mode = "stop";
  let synthetic = false, demoTake = 0, dead = false, takeStart = 0, clock = 0;
  let pos = 0, speed = 0, angL = 0, angR = 0, nA = 0, nV = 0, after«: (() => void) | null» = null, shownLeft = -1;
  let stream«: MediaStream | null» = null;
  let ctx«: AudioContext | null» = null;
  let analyser«: AnalyserNode | null» = null;
  let recorder«: MediaRecorder | null» = null;
  let audio«: HTMLAudioElement | null» = null;
  let url = "";
  let blob«: Blob | null» = null;
  let chunks«: Blob[]» = [];
  let buf«: Uint8Array<ArrayBuffer> | null» = null;

  const say = (t«: string») => { status.textContent = t; };
  const setMode = (m«: string») => {
    mode = m;
    recB.setAttribute("aria-pressed", String(m === "rec"));
    playB.setAttribute("aria-pressed", String(m === "play"));
    root.classList.toggle("is-live", m === "rec" || m === "play");
  };
  const fmt = (s«: number») => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  const release = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
  };
  const rewindThen = (fn«: () => void») => {
    if (pos < 0.002 || reduce) { pos = 0; fn(); return; }
    after = fn;
    setMode("rew");
    say("Rewinding…");
  };

  const fallback = (why«: string») => {
    synthetic = true;
    tag.hidden = false;
    say(why + " Showing a demo level instead; nothing is being recorded.");
    takeStart = clock;
    setMode("rec");
  };
  const beginRecording = async () => {
    if (o.demo) { synthetic = true; takeStart = clock; setMode("rec"); return; }
    const md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) { fallback("This page cannot reach a microphone."); return; }
    say("Asking for your microphone. Your browser will show a permission prompt.");
    try {
      stream = await md.getUserMedia({ audio: true });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      fallback(name === "NotAllowedError" || name === "SecurityError" ? "Microphone is blocked here (permission denied or turned off for this page)." : name === "NotFoundError" ? "No microphone was found." : "The microphone could not start.");
      return;
    }
    if (dead) { release(); return; }
    synthetic = false;
    tag.hidden = true;
    ctx = ctx || new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    src.connect(analyser);
    chunks = [];
    if (typeof MediaRecorder !== "undefined") {
      const r = new MediaRecorder(stream);
      recorder = r;
      r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      r.onstop = () => {
        blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
        say("Recorded " + fmt(clock - takeStart) + ". Press Play to listen back.");
        emit("recording", blob);
      };
      r.start();
    }
    takeStart = clock;
    say("Recording from your microphone. Press Stop when you are done.");
    setMode("rec");
  };

  const stopAll = (msg«?: string») => {
    const was = mode;
    if (was === "rec") {
      if (recorder && recorder.state !== "inactive") recorder.stop();
      recorder = null;
      release();
      if (synthetic) { demoTake = clock - takeStart; if (!o.demo) say(msg || "Demo take stopped. Nothing was recorded. Press Play to run the demo tape."); }
      else if (msg) say(msg);
    } else if (was === "play") {
      if (audio) audio.pause();
      if (!o.demo) say(msg || "Stopped.");
    }
    after = null;
    setMode("stop");
  };

  const startPlay = () => {
    if (blob) {
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      const a = new Audio(url);
      audio = a;
      synthetic = false;
      try {
        ctx = ctx || new AudioContext();
        const s = ctx.createMediaElementSource(a);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        s.connect(analyser);
        analyser.connect(ctx.destination);
      } catch { analyser = null; }
      a.onended = () => stopAll("End of the take.");
      a.play().then(() => { say("Playing your take."); setMode("play"); }, () => say("The browser blocked playback. Press Play again."));
      return;
    }
    if (demoTake > 0 || o.demo) {
      synthetic = true;
      takeStart = clock;
      setMode("play");
      if (!o.demo) say("Running the demo tape. There is no audio; the level is simulated.");
      return;
    }
    say("Nothing on the tape yet. Press Record first.");
  };

  on(recB, "click", () => {
    if (mode === "rec") { stopAll(); return; }
    stopAll();
    rewindThen(() => { void beginRecording(); });
  });
  on(playB, "click", () => {
    if (mode === "play") { stopAll(); return; }
    if (mode === "rec") stopAll();
    rewindThen(startPlay);
  });
  on(stopB, "click", () => stopAll());

  // Synthetic level: a speech-like envelope (deterministic, no randomness).
  const synth = (t«: number») => {
    const env = 0.55 + 0.45 * Math.sin(t * 1.7) * Math.sin(t * 0.63 + 1);
    const syl = Math.abs(Math.sin(t * 8.7 + Math.sin(t * 2.3) * 2));
    return Math.min(1, 0.12 + 0.78 * env * syl + 0.05 * Math.sin(t * 41));
  };
  const measure = (t«: number») => {
    if (mode !== "rec" && mode !== "play") return 0;
    if (synthetic || !analyser) return synth(t);
    if (!buf || buf.length !== analyser.fftSize) buf = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) { const x = (buf[i] - 128) / 128; sum += x * x; }
    return Math.min(1, Math.sqrt(sum / buf.length) * 4.2);
  };

  const R0 = 22, R1 = 50;
  loop((t, dt) => {
    clock = t;
    const running = mode === "rec" || mode === "play";
    const target = running ? 1 : mode === "rew" ? -7 : 0;
    if (reduce) speed = 0;
    else speed += (target - speed) * Math.min(1, dt * (mode === "stop" ? 2.6 : 4.5));
    const rate = o.demo ? 12 : 1;
    if (mode === "rew") pos = Math.max(0, pos - dt * Math.max(0.35, (-speed / 7) * 1.1));
    else pos = Math.max(0, Math.min(1, pos + (Math.max(0, speed) * dt * rate) / (o.minutes * 60)));
    if (reduce && running) pos = Math.min(1, pos + (dt * rate) / (o.minutes * 60));
    if (mode === "rew" && pos <= 0) { pos = 0; const fn = after; after = null; setMode("stop"); if (fn) fn(); }
    if (running && pos >= 1) stopAll("End of side A. Press Record to start over from the beginning.");
    const rL = R0 + (R1 - R0) * (1 - pos);
    const rR = R0 + (R1 - R0) * pos;
    // Constant tape speed: the small reel spins faster than the full one.
    angL -= (speed * 70) / rL * 57.3 * dt;
    angR -= (speed * 70) / rR * 57.3 * dt;
    packs[0].setAttribute("r", rL.toFixed(2));
    packs[1].setAttribute("r", rR.toFixed(2));
    reels[0].setAttribute("transform", "rotate(" + (angL % 360).toFixed(2) + " 120 112)");
    reels[1].setAttribute("transform", "rotate(" + (angR % 360).toFixed(2) + " 240 112)");
    // VU needle: a damped spring; lower damping overshoots like a lively meter.
    const lvl = measure(t);
    if (reduce || dt === 0) { nA = lvl; nV = 0; }
    else {
      const k = 160;
      nV += ((lvl - nA) * k - nV * 2 * Math.sqrt(k) * o.damping) * dt;
      nA += nV * dt;
    }
    needle.setAttribute("transform", "rotate(" + (-46 + 92 * Math.max(-0.04, Math.min(1.06, nA))).toFixed(2) + " 100 150)");
    // Mechanical counter: odometer drums that roll into each other.
    const c = pos * 600;
    strips.forEach((s, i) => {
      const unit = Math.pow(10, 2 - i);
      let d = Math.floor(c / unit) % 10;
      const rest = c % unit;
      if (rest > unit - 1) d += rest - (unit - 1);
      s.style.transform = "translateY(" + (-d * 26).toFixed(2) + "px)";
    });
    const left = Math.max(0, Math.ceil((1 - pos) * o.minutes));
    if (left !== shownLeft) { shownLeft = left; remain.textContent = left + " min left on side A"; }
  });

  // Card loop: record, stop, play back, stop.
  const demo = () => {
    if (!o.demo) return;
    if (reduce) { pos = 0.38; synthetic = true; setMode("rec"); return; }
    rewindThen(() => { synthetic = true; takeStart = clock; setMode("rec"); });
    later(() => stopAll(), 6500);
    later(() => rewindThen(startPlay), 7800);
    later(() => stopAll(), 13500);
    later(demo, 14800);
  };
  demo();

  return () => {
    dead = true;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    release();
    if (audio) audio.pause();
    if (url) URL.revokeObjectURL(url);
    if (ctx) void ctx.close();
    cleanups.forEach((f) => f());
  };`,
  card: { width: 820, height: 512 },
};

export const entry = widgetEntry(piece, {
  name: "Cassette deck recorder",
  group: "interactive",
  summary: "An audio recorder built as a 1970s cassette deck: reels spin up with inertia, tape packs move from one hub to the other and a backlit VU needle swings with your voice.",
  description:
    "A cream enamel deck with walnut cheeks and a burnt-orange stripe holds a cassette behind smoked glass. Press the chunky Record key and the reels spin up with real inertia; because tape runs at a constant speed, the nearly empty hub spins faster than the full one, and the brown tape pack slowly migrates from left to right as the take goes on. A backlit VU meter with a cream face and red zone swings on a damped spring, and a three-drum mechanical counter rolls digit into digit like an odometer.\n\nIt is a working recorder. The microphone is requested only after Record is pressed, the status line explains the permission prompt, and the level comes from a live AnalyserNode. MediaRecorder captures the take, Play listens back with the meter following the playback, and onRecording hands you the audio Blob. If the microphone is unavailable or blocked, the deck says so plainly, labels the meter 'Demo level' and runs a simulated level without recording anything.",
  controls,
  usage: `import { CassetteRecorder } from "./cassette-recorder";

export default function VoiceNote() {
  return <CassetteRecorder onRecording={(blob) => upload(blob)} />;
}

// HTML version: listen for the bubbling "cassette-recorder:recording" event; event.detail is the Blob.`,
  accessibility:
    "Record, Play and Stop are real buttons in a labelled group; Record and Play expose aria-pressed and stay visibly depressed while active, with a visible focus ring on the key cap. Every state change (permission request, recording, blocked microphone, demo level, playback, end of tape) is written to a polite live region in plain words, and the meter shows a 'Demo level' tag whenever the level is simulated. The cassette, meter and counter are decorative and aria-hidden. With prefers-reduced-motion the reels do not spin and the needle jumps to the level without swinging.",
  browserNotes:
    "Recording needs getUserMedia and MediaRecorder (Chrome, Edge, Firefox, Safari 14.1+) on HTTPS, and a page whose Permissions-Policy allows the microphone. Pages that block it (including this preview) fall back to a labelled demo level. Playback of the take uses a blob: URL, so a strict media-src CSP must allow blob:.",
  tags: ["audio", "recorder", "microphone", "cassette", "vu-meter", "retro", "media"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "light",
});
