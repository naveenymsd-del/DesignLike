import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const ACCEPT: Record<string, string> = {
  any: "",
  images: "image/*",
  documents: ".pdf,.doc,.docx,.txt,.md,.rtf,.odt,.pages",
};
const ACCEPT_LABEL: Record<string, string> = {
  any: "Any file type",
  images: "Images only",
  documents: "Documents only (PDF, Word, text)",
};

const controls: ControlDef[] = [
  { name: "heading", label: "Heading", type: "text", default: "Send it up the tube", maxLength: 44 },
  {
    name: "accept",
    label: "Accepted files",
    type: "select",
    options: [
      { value: "any", label: "Any file" },
      { value: "images", label: "Images" },
      { value: "documents", label: "Documents" },
    ],
    default: "any",
  },
  { name: "multiple", label: "Several files per capsule", type: "toggle", default: true },
  { name: "maxMb", label: "Size limit", type: "range", min: 1, max: 100, step: 1, default: 25, unit: "MB" },
  { name: "brass", label: "Brass", type: "color", default: "#c49a4c" },
  { name: "wall", label: "Enamel wall", type: "color", default: "#c9d6cf" },
  { name: "glass", label: "Glass tint", type: "color", default: "#a9dccf" },
];

const stop = (offset: string, v: string): Kid => h("stop", { offset, style: `stop-color: ${v}` });

function gauge(): Kid {
  const ticks: Kid[] = [];
  for (let i = 0; i <= 20; i++) {
    const a = ((-120 + i * 12 - 90) * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 36 : 39;
    ticks.push(
      h("line", {
        x1: +(60 + r1 * Math.cos(a)).toFixed(2),
        y1: +(60 + r1 * Math.sin(a)).toFixed(2),
        x2: +(60 + 44 * Math.cos(a)).toFixed(2),
        y2: +(60 + 44 * Math.sin(a)).toFixed(2),
        stroke: "#2b2a26",
        "stroke-width": major ? 1.8 : 0.9,
      }),
    );
  }
  return h(
    "svg",
    { class: "tu-gauge", viewBox: "0 0 120 120", "aria-hidden": "true" },
    h(
      "defs",
      null,
      h("radialGradient", { id: "tu-bezel", cx: "0.35", cy: "0.3", r: "0.8" }, stop("0", "var(--tu-brass-hi)"), stop("0.6", "var(--tu-brass)"), stop("1", "var(--tu-brass-lo)")),
      h("radialGradient", { id: "tu-face", cx: "0.4", cy: "0.35", r: "0.75" }, stop("0", "#fbf7ec"), stop("1", "#ddd5c2")),
    ),
    h("circle", { cx: 62, cy: 64, r: 57, fill: "rgba(0,0,0,.18)" }),
    h("circle", { cx: 60, cy: 60, r: 57, fill: "url(#tu-bezel)" }),
    h("circle", { cx: 60, cy: 60, r: 50, fill: "url(#tu-face)", stroke: "rgba(0,0,0,.35)" }),
    h("path", { d: "M92.9 41a38 38 0 0 1 4.1 32.5", stroke: "#c2462f", "stroke-width": 5, fill: "none" }),
    ticks,
    h("text", { x: 60, y: 84, "text-anchor": "middle", class: "tu-gauge-label" }, "pressure"),
    h("g", { class: "tu-needle", transform: "rotate(-120 60 60)" }, h("path", { d: "M58.6 62 L60 20 L61.4 62 Z", fill: "#a8321f" }), h("circle", { cx: 60, cy: 60, r: 5, fill: "url(#tu-bezel)" })),
    h("path", { d: "M24 34 A44 44 0 0 1 70 17", stroke: "rgba(255,255,255,.7)", "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }),
  );
}

export const piece: Piece = {
  key: "tube-upload",
  component: "TubeUpload",
  root: "dl-tube-upload",
  tag: "div",
  hint: "Drop a file anywhere on the station, or press Choose files",
  css: `
.dl-tube-upload { --tu-pad: clamp(22px, 4.5cqi, 52px); position: relative; isolation: isolate; box-sizing: border-box; min-height: var(--dl-fill, 560px); overflow: hidden; container-type: inline-size; font-family: ${FONT.sans}; color: var(--tu-ink);
  background:
    radial-gradient(70% 80% at 18% 8%, rgba(255,255,255,.5), transparent 60%),
    linear-gradient(180deg, transparent 0 calc(100% - 46px), var(--tu-ledge-hi) calc(100% - 46px), var(--tu-ledge) calc(100% - 38px), var(--tu-ledge-lo) 100%),
    repeating-linear-gradient(180deg, transparent 0 138px, rgba(0,0,0,.07) 138px 139px, rgba(255,255,255,.4) 139px 140px),
    repeating-linear-gradient(90deg, transparent 0 238px, rgba(0,0,0,.05) 238px 239px, rgba(255,255,255,.35) 239px 240px),
    linear-gradient(180deg, var(--tu-wall-hi), var(--tu-wall) 55%, var(--tu-wall-lo)); }
${grainCss("dl-tube-upload", 0.1, 0.22)}
.dl-tube-upload *, .dl-tube-upload *::before, .dl-tube-upload *::after { box-sizing: border-box; }
.dl-tube-upload .tu-scene { position: relative; min-height: inherit; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: clamp(20px, 4cqi, 56px); padding: var(--tu-pad); padding-bottom: 0; }
.dl-tube-upload .tu-machine { position: relative; margin-top: calc(-1 * var(--tu-pad)); min-height: 420px; }
.dl-tube-upload.is-drag .tu-machine::before { content: ""; position: absolute; left: 50%; bottom: 0; width: 300px; height: 230px; transform: translateX(-50%); background: radial-gradient(closest-side, var(--tu-brass-glow), transparent); pointer-events: none; }
.dl-tube-upload .tu-tube { position: absolute; z-index: 1; left: 50%; top: 0; bottom: 140px; width: 72px; margin-left: -36px; border-radius: 0 0 6px 6px;
  background: linear-gradient(90deg, rgba(0,0,0,.12), var(--tu-glass-a) 10%, rgba(255,255,255,.45) 20%, var(--tu-glass-b) 34%, var(--tu-glass-a) 70%, rgba(255,255,255,.3) 84%, rgba(0,0,0,.14));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.35), 18px 6px 26px -6px rgba(20,40,34,.28); }
.dl-tube-upload .tu-tube-front { position: absolute; z-index: 3; left: 50%; top: 0; bottom: 150px; width: 72px; margin-left: -36px; pointer-events: none; background: linear-gradient(90deg, transparent 14%, rgba(255,255,255,.55) 17%, transparent 22%, transparent 78%, rgba(255,255,255,.25) 81%, transparent 85%); }
.dl-tube-upload .tu-collar { position: absolute; z-index: 4; left: 50%; width: 90px; height: 18px; margin-left: -45px; border-radius: 4px; background: linear-gradient(90deg, var(--tu-brass-lo), var(--tu-brass-hi) 28%, var(--tu-brass) 55%, var(--tu-brass-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,0,0,.25), 10px 6px 12px -4px rgba(20,40,34,.35); }
.dl-tube-upload .tu-collar::before { content: ""; position: absolute; right: 100%; top: 5px; width: 34px; height: 8px; border-radius: 2px 0 0 2px; background: linear-gradient(180deg, var(--tu-brass-hi), var(--tu-brass-lo)); }
.dl-tube-upload .tu-collar::after { content: ""; position: absolute; right: calc(100% + 30px); top: -6px; width: 10px; height: 30px; border-radius: 3px; background: linear-gradient(90deg, var(--tu-brass-lo), var(--tu-brass-hi), var(--tu-brass-lo)); box-shadow: 4px 4px 8px rgba(20,40,34,.3); }
.dl-tube-upload .tu-collar.c1 { top: 9%; } .dl-tube-upload .tu-collar.c2 { top: 58%; } .dl-tube-upload .tu-collar.c3 { bottom: 136px; }
.dl-tube-upload .tu-capsule { position: absolute; z-index: 2; left: 50%; bottom: 28px; width: 50px; height: 104px; margin-left: -25px; border-radius: 25px; opacity: 0; will-change: transform;
  background: linear-gradient(90deg, rgba(0,0,0,.2), rgba(255,255,255,.55) 22%, var(--tu-glass-b) 40%, rgba(255,255,255,.2) 70%, rgba(0,0,0,.25)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.5), 0 10px 18px -8px rgba(0,0,0,.5); }
.dl-tube-upload .tu-capsule.is-on { opacity: 1; }
.dl-tube-upload .tu-capsule::before, .dl-tube-upload .tu-capsule::after { content: ""; position: absolute; left: -2px; right: -2px; height: 22px; background: linear-gradient(90deg, var(--tu-brass-lo), var(--tu-brass-hi) 30%, var(--tu-brass) 60%, var(--tu-brass-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.5); }
.dl-tube-upload .tu-capsule::before { top: -2px; border-radius: 26px 26px 5px 5px; }
.dl-tube-upload .tu-capsule::after { bottom: -2px; border-radius: 5px 5px 26px 26px; }
.dl-tube-upload .tu-cap-label { position: absolute; left: 12px; right: 12px; top: 24px; bottom: 24px; display: grid; place-items: center; overflow: hidden; border-radius: 3px; background: #f5efdc; box-shadow: 0 0 0 1px rgba(0,0,0,.1); }
.dl-tube-upload .tu-cap-label span { writing-mode: vertical-rl; transform: rotate(180deg); font: 600 10px/1 ${FONT.sans}; color: #3b2f1a; white-space: nowrap; max-height: 54px; overflow: hidden; text-overflow: ellipsis; }
.dl-tube-upload .tu-hatch { position: absolute; z-index: 1; left: 50%; bottom: -4px; width: 236px; height: 152px; margin-left: -118px; border-radius: 20px 20px 8px 8px; cursor: pointer;
  background: linear-gradient(180deg, var(--tu-brass-hi), var(--tu-brass) 40%, var(--tu-brass-lo)); box-shadow: inset 0 2px 0 rgba(255,255,255,.55), inset 0 -3px 0 rgba(0,0,0,.25), 0 22px 30px -12px rgba(20,30,26,.6), 0 4px 8px rgba(20,30,26,.3); }
.dl-tube-upload .tu-window { position: absolute; left: 22px; right: 22px; top: 16px; height: 98px; border-radius: 12px; background: radial-gradient(80% 90% at 50% 20%, #3c4744, #121816 75%); box-shadow: inset 0 6px 14px rgba(0,0,0,.75), 0 1px 0 rgba(255,255,255,.45); }
.dl-tube-upload .tu-window::after { content: "Drop files here"; position: absolute; inset: 12px; display: grid; place-items: center; border: 1.5px dashed rgba(241,234,214,.45); border-radius: 8px; font: 600 13px ${FONT.sans}; color: rgba(241,234,214,.85); transition: opacity .3s; }
.dl-tube-upload.is-busy .tu-window::after { opacity: 0; }
.dl-tube-upload.is-drag .tu-window::after { border-color: #f1ead6; color: #fff; }
.dl-tube-upload .tu-shutter { position: absolute; z-index: 3; left: 50%; bottom: 34px; width: 192px; height: 98px; margin-left: -96px; border-radius: 12px; overflow: hidden; pointer-events: none; }
.dl-tube-upload .tu-shutter::before { content: ""; position: absolute; inset: 0; transform: translateY(-102%); transition: transform .55s cubic-bezier(.3,1.35,.5,1); background: repeating-linear-gradient(180deg, var(--tu-brass-hi) 0 3px, var(--tu-brass) 3px 11px, var(--tu-brass-lo) 11px 13px); box-shadow: inset 0 -4px 6px rgba(0,0,0,.3); }
.dl-tube-upload.is-sending .tu-shutter::before { transform: translateY(0); }
.dl-tube-upload .tu-hatch-glass { position: absolute; z-index: 3; left: 50%; bottom: 34px; width: 192px; height: 98px; margin-left: -96px; border-radius: 12px; pointer-events: none; background: linear-gradient(160deg, rgba(255,255,255,.28), transparent 30%, transparent 70%, rgba(255,255,255,.12)); box-shadow: inset 0 0 0 2px rgba(0,0,0,.25); }
.dl-tube-upload.is-drag .tu-hatch { box-shadow: inset 0 2px 0 rgba(255,255,255,.55), 0 0 0 4px var(--tu-ink), 0 0 0 9px rgba(255,255,255,.6), 0 22px 30px -12px rgba(20,30,26,.6); }
.dl-tube-upload .tu-plate { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; padding: 3px 10px; border-radius: 999px; background: #1f3a33; color: #f1ead6; font: 600 11px/1.4 ${FONT.sans}; white-space: nowrap; }
.dl-tube-upload .tu-lamp { width: 8px; height: 8px; border-radius: 50%; background: #50463a; box-shadow: inset 0 1px 1px rgba(0,0,0,.6); }
.dl-tube-upload.is-waiting .tu-lamp { background: #f0b443; box-shadow: 0 0 8px #f0b443; animation: tu-blink 1s steps(2, start) infinite; }
.dl-tube-upload.is-sending .tu-lamp { background: #7fe0a0; box-shadow: 0 0 8px #7fe0a0; }
.dl-tube-upload.is-failed .tu-lamp { background: #ff7a5c; box-shadow: 0 0 8px #ff7a5c; }
@keyframes tu-blink { to { visibility: hidden; } }
.dl-tube-upload .tu-gauge { position: absolute; z-index: 4; left: calc(50% - 168px); top: 24%; width: 112px; height: 112px; filter: drop-shadow(8px 10px 10px rgba(20,40,34,.35)); }
.dl-tube-upload .tu-pipe { position: absolute; z-index: 0; left: calc(50% - 64px); top: calc(24% + 50px); width: 34px; height: 12px; background: linear-gradient(180deg, var(--tu-brass-hi), var(--tu-brass-lo)); box-shadow: 6px 6px 10px rgba(20,40,34,.25); }
.dl-tube-upload .tu-gauge-label { font: 600 7px ${FONT.sans}; fill: #5a5447; }
.dl-tube-upload .tu-panel { position: relative; align-self: center; margin-bottom: 70px; padding: clamp(22px, 3.4cqi, 34px); border-radius: 18px; background: linear-gradient(180deg, #fbf8ef, #efe8d6); box-shadow: inset 0 1px 0 #fff, inset 0 -2px 0 rgba(0,0,0,.06), 0 30px 50px -24px rgba(20,40,34,.55), 0 4px 10px rgba(20,40,34,.12); }
.dl-tube-upload .tu-screw { position: absolute; width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #a59c86 60%, #6d6553); }
.dl-tube-upload .tu-screw::after { content: ""; position: absolute; left: 1px; right: 1px; top: 4px; height: 1px; background: rgba(0,0,0,.45); transform: rotate(35deg); }
.dl-tube-upload .s1 { left: 10px; top: 10px; } .dl-tube-upload .s2 { right: 10px; top: 10px; } .dl-tube-upload .s3 { left: 10px; bottom: 10px; } .dl-tube-upload .s4 { right: 10px; bottom: 10px; }
.dl-tube-upload .tu-title { margin: 0 0 8px; font: 700 clamp(26px, 4cqi, 36px)/1.02 ${FONT.display}; letter-spacing: -0.035em; color: var(--tu-ink); text-wrap: balance; }
.dl-tube-upload .tu-sub { margin: 0 0 20px; font-size: 15px; line-height: 1.55; color: #4a5a54; max-width: 38ch; }
.dl-tube-upload .tu-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; }
.dl-tube-upload .tu-pick { display: inline-flex; align-items: center; gap: 10px; padding: 12px 20px; border: 0; border-radius: 999px; cursor: pointer; font: 650 15px ${FONT.sans}; color: #f6f0de; background: linear-gradient(180deg, #2f5249, #1f3a33); box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 10px 20px -10px rgba(20,40,34,.8); transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
.dl-tube-upload .tu-pick:hover { transform: translateY(-2px); }
.dl-tube-upload .tu-pick:active { transform: translateY(1px) scale(.98); }
.dl-tube-upload .tu-pick:focus-visible { outline: 3px solid #1f3a33; outline-offset: 3px; }
.dl-tube-upload .tu-pick svg { width: 16px; height: 16px; }
.dl-tube-upload .tu-limits { margin: 0; font-size: 13px; color: #56655f; }
.dl-tube-upload .tu-input { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); border: 0; white-space: nowrap; }
.dl-tube-upload .tu-status { min-height: 1.4em; margin: 16px 0 0; font-size: 14px; color: #8a3221; }
.dl-tube-upload .tu-log { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 6px; }
.dl-tube-upload .tu-log li { display: flex; justify-content: space-between; gap: 12px; padding: 8px 12px; border-radius: 10px; background: rgba(31,58,51,.07); font-size: 13px; color: #24332e; }
.dl-tube-upload .tu-log b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dl-tube-upload .tu-log span { flex: none; color: #4a5a54; }
@container (max-width: 640px) {
  .dl-tube-upload .tu-scene { grid-template-columns: 1fr; }
  .dl-tube-upload .tu-machine { min-height: 340px; order: 2; margin-top: 0; }
  .dl-tube-upload .tu-panel { margin-bottom: 0; }
  .dl-tube-upload .tu-gauge { left: calc(50% - 160px); }
}
@media (prefers-reduced-motion: reduce) {
  .dl-tube-upload .tu-shutter::before { transition-duration: .01s; }
  .dl-tube-upload.is-waiting .tu-lamp { animation: none; }
}`,
  vars: (v) => {
    const brass = color(v, "brass", "#c49a4c");
    const wall = color(v, "wall", "#c9d6cf");
    const glass = color(v, "glass", "#a9dccf");
    return {
      "--tu-brass": brass,
      "--tu-brass-hi": shade(brass, 0.5),
      "--tu-brass-lo": shade(brass, -0.42),
      "--tu-brass-glow": alpha(shade(brass, 0.4), 0.55),
      "--tu-wall": wall,
      "--tu-wall-hi": shade(wall, 0.25),
      "--tu-wall-lo": shade(wall, -0.12),
      "--tu-ledge": shade(wall, -0.62),
      "--tu-ledge-hi": shade(wall, -0.4),
      "--tu-ledge-lo": shade(wall, -0.75),
      "--tu-glass-a": alpha(glass, 0.32),
      "--tu-glass-b": alpha(shade(glass, 0.3), 0.5),
      "--tu-ink": "#1f3a33",
    };
  },
  markup: (v) => {
    const accept = str(v, "accept", "any");
    const multiple = bool(v, "multiple", true);
    const maxMb = Math.round(num(v, "maxMb", 25));
    return [
      h(
        "div",
        { class: "tu-scene" },
        h(
          "div",
          { class: "tu-machine", "aria-hidden": "true" },
          h("div", { class: "tu-tube" }),
          h("div", { class: "tu-pipe" }),
          gauge(),
          h("div", { class: "tu-hatch" }, h("div", { class: "tu-window" }), h("div", { class: "tu-plate" }, h("span", { class: "tu-lamp" }), "Intake")),
          h("div", { class: "tu-capsule" }, h("div", { class: "tu-cap-label" }, h("span", null, "capsule"))),
          h("div", { class: "tu-shutter" }),
          h("div", { class: "tu-hatch-glass" }),
          h("div", { class: "tu-tube-front" }),
          h("div", { class: "tu-collar c1" }),
          h("div", { class: "tu-collar c2" }),
          h("div", { class: "tu-collar c3" }),
        ),
        h(
          "div",
          { class: "tu-panel" },
          h("span", { class: "tu-screw s1", "aria-hidden": "true" }),
          h("span", { class: "tu-screw s2", "aria-hidden": "true" }),
          h("span", { class: "tu-screw s3", "aria-hidden": "true" }),
          h("span", { class: "tu-screw s4", "aria-hidden": "true" }),
          h("h2", { class: "tu-title" }, str(v, "heading", "Send it up the tube") || "Send it up the tube"),
          h("p", { class: "tu-sub" }, multiple ? "Drop files into the intake hatch. Each batch rides up in its own capsule." : "Drop a file into the intake hatch. It rides up in its own capsule."),
          h(
            "div",
            { class: "tu-actions" },
            h(
              "button",
              { class: "tu-pick", type: "button" },
              h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M8 12V3M4 6.5 8 2.5l4 4M2.5 13.5h11", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" })),
              multiple ? "Choose files" : "Choose a file",
            ),
            h("p", { class: "tu-limits" }, `${ACCEPT_LABEL[accept] ?? ACCEPT_LABEL.any}, up to ${maxMb} MB each`),
            h("input", { class: "tu-input", type: "file", tabindex: -1, "aria-hidden": "true", accept: ACCEPT[accept] || null, multiple }),
          ),
          h("p", { class: "tu-status", role: "status", "aria-live": "polite" }),
          h("ul", { class: "tu-log", "aria-label": "Capsules sent" }),
        ),
      ),
    ];
  },
  opts: (v) => {
    const accept = str(v, "accept", "any");
    return {
      accept: ACCEPT[accept] ?? "",
      multiple: bool(v, "multiple", true),
      maxMb: Math.round(num(v, "maxMb", 25)),
    };
  },
  optsType: "{ accept: string; multiple: boolean; maxMb: number; demo?: boolean }",
  types: `/** Handed to onFiles. Report your real upload through it; the capsule follows. */
export interface TubeUploadJob {
  files: File[];
  /** 0..1 */
  progress: (fraction: number) => void;
  done: () => void;
  fail: (message: string) => void;
}`,
  events: [
    {
      name: "files",
      prop: "onFiles",
      detail: "TubeUploadJob",
      doc: "Called once per capsule with the accepted files. Upload them yourself and report progress, done or fail; until you do, the capsule waits at the hatch.",
    },
  ],
  helpers: ["loop"],
  script: `
  const input = $«<HTMLInputElement>»(".tu-input");
  const pick = $(".tu-pick");
  const hatch = $(".tu-hatch");
  const machine = $(".tu-machine");
  const capsule = $(".tu-capsule");
  const capLabel = $(".tu-cap-label span");
  const needle = $«<SVGGElement>»(".tu-needle");
  const status = $(".tu-status");
  const log = $«<HTMLUListElement>»(".tu-log");
  const queue«: { label: string; files: File[]; fake: boolean }[]» = [];
  let busy = false;
  let phase = "idle";
  let lift = 0, liftV = 0, liftT = 0, prog = 0, gaugeV = 0, gaugeA = 0, row«: HTMLLIElement | null» = null;

  const mb = (b«: number») => (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + " MB";
  const setState = (cls«: string») => {
    ["is-waiting", "is-sending", "is-failed"].forEach((c) => root.classList.toggle(c, c === cls));
  };
  const addRow = (name«: string», state«: string») => {
    const li = document.createElement("li");
    const b = document.createElement("b");
    const s = document.createElement("span");
    b.textContent = name;
    s.textContent = state;
    li.append(b, s);
    log.prepend(li);
    while (log.children.length > 3) log.lastElementChild«!».remove();
    return li;
  };
  const rowState = (text«: string») => { if (row) (row.lastElementChild «as HTMLElement»).textContent = text; };
  const travel = () => machine.offsetHeight + 40;

  const accepts = (f«: File») => {
    if (!o.accept) return true;
    const name = f.name.toLowerCase();
    return o.accept.split(",").some((raw) => {
      const a = raw.trim().toLowerCase();
      if (!a) return false;
      if (a.endsWith("/*")) return f.type.startsWith(a.slice(0, -1));
      if (a.startsWith(".")) return name.endsWith(a);
      return f.type === a;
    });
  };

  const take = (list«: File[]») => {
    if (!list.length) return;
    const notes«: string[]» = [];
    let files = list;
    if (!o.multiple && files.length > 1) {
      files = files.slice(0, 1);
      notes.push("One file per capsule, so only " + files[0].name + " was taken.");
    }
    const ok«: File[]» = [];
    for (const f of files) {
      if (!accepts(f)) notes.push(f.name + " is not a file type this station accepts.");
      else if (f.size > o.maxMb * 1048576) notes.push(f.name + " is " + mb(f.size) + "; the limit is " + o.maxMb + " MB.");
      else ok.push(f);
    }
    status.textContent = notes.join(" ");
    if (ok.length) {
      queue.push({ label: ok.length === 1 ? ok[0].name : ok.length + " files", files: ok, fake: false });
      next();
    }
  };

  const next = () => {
    if (busy || !queue.length) return;
    busy = true;
    root.classList.add("is-busy");
    const item = queue.shift()«!»;
    capLabel.textContent = item.label;
    capsule.classList.add("is-on");
    lift = reduce ? 0 : 70;
    liftV = 0;
    liftT = 0;
    prog = 0;
    phase = "load";
    setState("");
    row = addRow(item.label, "Loading the capsule");
    let settled = false;
    let heard = false;
    const job«: TubeUploadJob» = {
      files: item.files,
      progress: (f) => {
        if (settled) return;
        heard = true;
        prog = Math.max(prog, Math.min(1, Math.max(0, +f || 0)));
        if (phase !== "send") { phase = "send"; setState("is-sending"); }
        rowState(Math.round(prog * 100) + "%");
      },
      done: () => {
        if (settled) return;
        settled = true;
        heard = true;
        prog = 1;
        phase = "out";
        setState("is-sending");
        rowState("Delivered");
        later(finish, reduce ? 200 : 1100);
      },
      fail: (message) => {
        if (settled) return;
        settled = true;
        heard = true;
        phase = "back";
        setState("is-failed");
        rowState("Returned");
        status.textContent = message || "The upload failed. Try again.";
        later(finish, 1600);
      },
    };
    later(() => {
      if (item.fake) { demoJob(job); return; }
      try { emit("files", job); } catch { job.fail("The upload handler stopped with an error."); }
    }, reduce ? 0 : 650);
    later(() => {
      if (!heard && phase === "load") {
        phase = "wait";
        setState("is-waiting");
        rowState("Waiting for your upload handler");
      }
    }, 2200);
  };
  const finish = () => {
    capsule.classList.remove("is-on");
    phase = "idle";
    setState("");
    busy = false;
    root.classList.remove("is-busy");
    later(next, 250);
  };

  // Card demo: a sample capsule with simulated progress. Never used outside the thumbnail.
  const demoJob = (job«: TubeUploadJob») => {
    let p = 0;
    const step = () => {
      p = Math.min(1, p + 0.08);
      job.progress(p);
      if (p >= 1) later(job.done, 300);
      else later(step, 240);
    };
    step();
  };
  const demo = () => {
    if (!o.demo) return;
    queue.push({ label: "site-plans.pdf", files: [], fake: true });
    next();
    later(demo, 7200);
  };

  on(pick, "click", () => input.click());
  on(hatch, "click", () => input.click());
  on(input, "change", () => {
    take(Array.from(input.files || []));
    input.value = "";
  });
  const hasFiles = (e«: DragEvent») => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files");
  on«<DragEvent>»(root, "dragenter", (e) => { if (hasFiles(e)) { e.preventDefault(); root.classList.add("is-drag"); } });
  on«<DragEvent>»(root, "dragover", (e) => { if (hasFiles(e)) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = "copy"; } });
  on«<DragEvent>»(root, "dragleave", (e) => { if (!e.relatedTarget || !root.contains(e.relatedTarget «as Node»)) root.classList.remove("is-drag"); });
  on«<DragEvent>»(root, "drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    root.classList.remove("is-drag");
    take(Array.from(e.dataTransfer ? e.dataTransfer.files : []));
  });

  // Capsule rides a spring toward its target lift; the gauge needle is damped too.
  loop((t, dt) => {
    const top = travel();
    if (phase === "load" || phase === "wait") liftT = 0;
    else if (phase === "send") liftT = top * (0.1 + 0.62 * prog);
    else if (phase === "out") liftT = top + 160;
    else if (phase === "back") liftT = 0;
    const pressure = phase === "send" ? 0.2 + 0.75 * prog : phase === "out" ? 1 : phase === "wait" ? 0.08 : 0;
    if (reduce || dt === 0) {
      lift = liftT;
      gaugeA = pressure;
    } else {
      const k = phase === "out" ? 90 : 60;
      liftV += ((liftT - lift) * k - liftV * 2 * Math.sqrt(k) * 0.55) * dt;
      lift += liftV * dt;
      gaugeV += ((pressure - gaugeA) * 80 - gaugeV * 9) * dt;
      gaugeA += gaugeV * dt;
    }
    const flutter = phase === "send" && !reduce ? Math.sin(t * 31) * 0.012 + Math.sin(t * 7) * 0.01 : 0;
    capsule.style.transform = "translateY(" + (-lift).toFixed(1) + "px)";
    needle.setAttribute("transform", "rotate(" + (-120 + 240 * Math.max(0, Math.min(1.05, gaugeA + flutter))).toFixed(2) + " 60 60)");
  });

  if (o.demo && reduce) {
    capLabel.textContent = "site-plans.pdf";
    capsule.classList.add("is-on");
    phase = "send";
    prog = 0.55;
    setState("is-sending");
  } else demo();
  return () => cleanups.forEach((f) => f());`,
  card: { width: 820, height: 512 },
};

export const entry = widgetEntry(piece, {
  name: "Pneumatic tube upload",
  group: "interactive",
  summary: "A file dropzone built as a pneumatic-tube mail station: each file is sealed in a glass capsule and pulled up the tube as your upload progresses.",
  description:
    "An enamel-green workshop wall holds a brass intake hatch, a glass delivery tube that rises out of frame and a pressure gauge. Drop files anywhere on the station (or press Choose files) and they are sealed into a glass-and-brass capsule labelled with the file name. The shutter rolls down, the capsule rides up the tube on a spring as progress comes in, the gauge needle climbs with a little pressure flutter, and on delivery the capsule shoots out of the top.\n\nThere is no pretend network inside. The component hands you a job with the accepted files and three reporters, progress(fraction), done() and fail(message), and the capsule follows whatever you report. If nothing reports, it waits at the hatch with an amber lamp and says it is waiting for your upload handler. Batches queue up one capsule at a time, and type and size limits are checked for dropped files too, with plain-language messages.",
  controls,
  usage: `import { TubeUpload, type TubeUploadJob } from "./tube-upload";

async function send(job: TubeUploadJob) {
  const body = new FormData();
  job.files.forEach((f) => body.append("files", f));
  const xhr = new XMLHttpRequest();
  xhr.upload.onprogress = (e) => e.lengthComputable && job.progress(e.loaded / e.total);
  xhr.onload = () => (xhr.status < 300 ? job.done() : job.fail("The server refused the files."));
  xhr.onerror = () => job.fail("The connection dropped. Try again.");
  xhr.open("POST", "/api/upload");
  xhr.send(body);
}

export default function Page() {
  return <TubeUpload onFiles={send} />;
}

// HTML version: listen for the bubbling "tube-upload:files" event; event.detail is the job.`,
  accessibility:
    "The real file input is visually hidden and driven by a native 'Choose files' button, so keyboard and screen-reader users get the system file picker; drag-and-drop is an extra, not a requirement. Accepted types and the size limit are written next to the button. Rejections and handler errors are announced in a polite live region, and each capsule's state (loading, percentage, waiting, delivered, returned) is written as text in a labelled list, so the coloured lamp is never the only signal. The illustration is aria-hidden. With prefers-reduced-motion the capsule and needle move straight to their positions without springing.",
  tags: ["upload", "dropzone", "file-input", "drag-and-drop", "progress", "pneumatic", "brass"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
});
