import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Cast on", maxLength: 20 },
  { name: "yarn", label: "Yarn colour", type: "color", default: "#b4472c" },
  { name: "tag", label: "Woven tag", type: "color", default: "#f2e6cf" },
  { name: "stitch", label: "Stitch size", type: "range", min: 8, max: 16, step: 1, default: 11, unit: "px" },
  { name: "fuzz", label: "Wool fuzz", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "stretch", label: "Stretch on press", type: "range", min: 0.02, max: 0.12, step: 0.01, default: 0.06 },
];

const ENGINE = String.raw`function mountKnit(root/*@: HTMLElement*/, o/*@: KnitButtonOptions*/)/*@: () => void*/ {
  const reduced = ecReduced();
  const NS = "http://www.w3.org/2000/svg";
  const fabric = root.querySelector(".ec-kn__fabric")/*@ as HTMLElement*/;
  const yarnPaths = Array.from(root.querySelectorAll(".ec-kn__strand path"))/*@ as SVGPathElement[]*/;
  const uid = "kn" + Math.random().toString(36).slice(2, 8);
  const [yr, yg, yb] = ecRgb(o.yarn);
  const shade = (k/*@: number*/) => {
    const f = (c/*@: number*/) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k));
    return "rgb(" + f(yr) + "," + f(yg) + "," + f(yb) + ")";
  };
  let W = 0;
  let H = 0;
  let uses/*@: SVGUseElement[]*/ = [];
  let bx = new Float32Array(0);
  let by = new Float32Array(0);
  let rib = new Uint8Array(0);
  let svg/*@: SVGSVGElement | null*/ = null;
  const bulge/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const st/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const tug/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let touched = false;
  let pressed = false;
  let demoAt = 1.2;
  let demoUp = -1;

  function build() {
    W = root.offsetWidth || 320;
    H = root.offsetHeight || 112;
    const s = o.stitch;
    const hw = s * 0.5;
    const h = s * 1.1;
    const R = parseFloat(getComputedStyle(root).borderTopLeftRadius) || 28;
    const leaf = "M0 " + (h * 0.42).toFixed(2) + " C" + (-hw * 0.15).toFixed(2) + " " + (h * 0.05).toFixed(2) + " " + (-hw * 1.05).toFixed(2) + " " + (-h * 0.2).toFixed(2) + " " + (-hw * 0.95).toFixed(2) + " " + (-h * 0.55).toFixed(2) + " C" + (-hw * 0.45).toFixed(2) + " " + (-h * 0.62).toFixed(2) + " " + (-hw * 0.05).toFixed(2) + " " + (-h * 0.15).toFixed(2) + " 0 " + (h * 0.42).toFixed(2) + "Z";
    const ridge = "M" + (-hw * 0.12).toFixed(2) + " " + (h * 0.25).toFixed(2) + " C" + (-hw * 0.35).toFixed(2) + " " + (-h * 0.05).toFixed(2) + " " + (-hw * 0.7).toFixed(2) + " " + (-h * 0.3).toFixed(2) + " " + (-hw * 0.78).toFixed(2) + " " + (-h * 0.45).toFixed(2);
    let twist = "";
    for (let k = 0; k < 3; k++) {
      const f = 0.2 + k * 0.25;
      const cx = -hw * (0.12 + f * 0.75);
      const cy = h * (0.3 - f * 0.75);
      twist += "M" + (cx - hw * 0.2).toFixed(2) + " " + (cy - h * 0.02).toFixed(2) + " L" + (cx + hw * 0.16).toFixed(2) + " " + (cy - h * 0.16).toFixed(2) + " ";
    }
    const fz = o.fuzz;
    const defs =
      '<defs>' +
      '<linearGradient id="' + uid + '-g" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="' + shade(0.3) + '"/><stop offset="0.5" stop-color="' + o.yarn + '"/><stop offset="1" stop-color="' + shade(-0.38) + '"/></linearGradient>' +
      '<linearGradient id="' + uid + '-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(0.12) + '"/><stop offset="1" stop-color="' + shade(-0.48) + '"/></linearGradient>' +
      '<filter id="' + uid + '-f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="' + (0.6 + fz * 2.2).toFixed(2) + '" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="' + (0.5 + fz * 0.9).toFixed(2) + '" result="b"/><feComponentTransfer in="b" result="halo"><feFuncA type="linear" slope="' + (fz * 0.9).toFixed(2) + '"/></feComponentTransfer><feMerge><feMergeNode in="halo"/><feMergeNode in="d"/></feMerge></filter>' +
      '<symbol id="' + uid + '-s" overflow="visible"><g><path d="' + leaf + '" fill="url(#' + uid + '-g)"/><path d="' + ridge + '" fill="none" stroke="' + shade(0.5) + '" stroke-opacity="0.4" stroke-width="0.7" stroke-linecap="round"/><path d="' + twist + '" stroke="' + shade(-0.55) + '" stroke-opacity="0.45" stroke-width="0.6" stroke-linecap="round"/></g><g transform="scale(-1,1)"><path d="' + leaf + '" fill="url(#' + uid + '-g)"/><path d="' + ridge + '" fill="none" stroke="' + shade(0.5) + '" stroke-opacity="0.25" stroke-width="0.7" stroke-linecap="round"/><path d="' + twist + '" stroke="' + shade(-0.55) + '" stroke-opacity="0.45" stroke-width="0.6" stroke-linecap="round"/></g></symbol>' +
      '<symbol id="' + uid + '-k" overflow="visible"><path d="' + leaf + '" fill="url(#' + uid + '-r)"/><path d="' + leaf + '" transform="scale(-1,1)" fill="url(#' + uid + '-r)"/></symbol>' +
      '<clipPath id="' + uid + '-c"><rect width="' + W + '" height="' + H + '" rx="' + R + '"/></clipPath>' +
      '</defs>';
    if (svg) svg.remove();
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = defs + '<g clip-path="url(#' + uid + '-c)"><rect width="' + W + '" height="' + H + '" fill="' + shade(-0.62) + '"/><g class="ec-kn__stitches" filter="url(#' + uid + '-f)"></g></g>';
    fabric.prepend(svg);
    const g = svg.querySelector(".ec-kn__stitches")/*@ as SVGGElement*/;
    const rowStep = h * 0.6;
    const rows = Math.ceil(H / rowStep) + 2;
    const cols = Math.ceil(W / s) + 2;
    const list/*@: SVGUseElement[]*/ = [];
    const xs/*@: number[]*/ = [];
    const ys/*@: number[]*/ = [];
    const ribs/*@: number[]*/ = [];
    const cuff = Math.max(2, Math.round(16 / rowStep));
    for (let r = 0; r < rows; r++) {
      const isRib = r < cuff || r >= rows - cuff ? 1 : 0;
      for (let c = 0; c < cols; c++) {
        const u = document.createElementNS(NS, "use");
        u.setAttribute("href", "#" + uid + (isRib && c % 2 ? "-k" : "-s"));
        g.appendChild(u);
        list.push(u);
        xs.push(c * s - s * 0.5 + ((W - (cols - 2) * s) % s) * 0.5);
        ys.push(r * rowStep - h * 0.35);
        ribs.push(isRib);
      }
    }
    uses = list;
    bx = Float32Array.from(xs);
    by = Float32Array.from(ys);
    rib = Uint8Array.from(ribs);
    paint();
  }

  function paint() {
    const cx = W / 2;
    const cy = H / 2;
    const b = bulge.x;
    const k = st.x;
    const sig2 = 2 * 34 * 34;
    for (let i = 0; i < uses.length; i++) {
      let x = bx[i];
      let y = by[i];
      let sc = 1;
      if (Math.abs(b) > 0.002) {
        const dx = x - px;
        const dy = y - py;
        const d2 = dx * dx + dy * dy;
        const f = Math.exp(-d2 / sig2);
        const d = Math.sqrt(d2) || 1;
        x += (dx / d) * f * b * 5;
        y += (dy / d) * f * b * 5;
        sc = 1 + f * b * 0.32;
      }
      x = cx + (x - cx) * (1 + k);
      y = cy + (y - cy) * (1 - k * 0.7);
      const sx = sc * (1 + k * 1.4) * (rib[i] ? 0.82 : 1);
      const sy = sc * (1 - k) * (rib[i] ? 1.22 : 1);
      uses[i].setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ") scale(" + sx.toFixed(3) + " " + sy.toFixed(3) + ")");
    }
    root.style.setProperty("--kn-tx", (1 + k * 0.7).toFixed(4));
    root.style.setProperty("--kn-ty", (1 - k * 0.5).toFixed(4));
    const t = tug.x;
    const d = "M8 4 C" + (40 - t * 14).toFixed(1) + " " + (30 - t * 10).toFixed(1) + " " + (26 - t * 8).toFixed(1) + " " + (64 - t * 14).toFixed(1) + " " + (70 - t * 22).toFixed(1) + " " + (58 - t * 12).toFixed(1) + " S" + (124 - t * 30).toFixed(1) + " " + (40 - t * 8).toFixed(1) + " " + (118 - t * 34).toFixed(1) + " " + (70 - t * 14).toFixed(1);
    for (const p of yarnPaths) p.setAttribute("d", d);
  }

  const settled = () => Math.abs(bulge.x - bulge.to) < 0.002 && Math.abs(bulge.v) < 0.01 && Math.abs(st.x - st.to) < 0.0005 && Math.abs(st.v) < 0.005 && Math.abs(tug.x - tug.to) < 0.002 && Math.abs(tug.v) < 0.01;

  function press(x/*@: number*/, y/*@: number*/) {
    px = x;
    py = y;
    pressed = true;
    bulge.to = 1;
    st.to = o.stretch;
    tug.to = 1;
    loop.kick();
  }
  function release() {
    if (!pressed) return;
    pressed = false;
    bulge.to = root.matches(":hover") ? 0.3 : 0;
    st.to = 0;
    tug.to = 0;
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (W !== root.offsetWidth || H !== root.offsetHeight) build();
    if (reduced) return false;
    if (o.autoplay && !touched) {
      if (t >= demoAt) {
        const k = Math.floor(demoAt);
        press(W * (0.3 + ((k * 37) % 40) / 100), H * (0.35 + ((k * 13) % 30) / 100));
        demoUp = t + 0.42;
        demoAt = t + 3.4;
      }
      if (demoUp > 0 && t >= demoUp) {
        demoUp = -1;
        release();
      }
    }
    if (!pressed && !root.matches(":hover")) {
      px += (tx - px) * Math.min(1, dt * 10);
      py += (ty - py) * Math.min(1, dt * 10);
    } else if (!pressed) {
      px += (tx - px) * Math.min(1, dt * 14);
      py += (ty - py) * Math.min(1, dt * 14);
    }
    ecSpring(bulge, dt, 220, 15);
    ecSpring(st, dt, 320, 9);
    ecSpring(tug, dt, 160, 8);
    paint();
    return !settled() || (o.autoplay && !touched) || pressed;
  };

  build();
  const loop = ecLoop(root, frame);

  const local = (e/*@: PointerEvent*/) => {
    const r = root.getBoundingClientRect();
    const k = r.width / (root.offsetWidth || 1) || 1;
    return [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
  };
  const down = (e/*@: PointerEvent*/) => {
    touched = true;
    const [x, y] = local(e);
    press(x, y);
  };
  const move = (e/*@: PointerEvent*/) => {
    const [x, y] = local(e);
    tx = x;
    ty = y;
    if (!pressed && !reduced) {
      touched = true;
      bulge.to = 0.3;
      loop.kick();
    }
  };
  const leave = () => {
    release();
    bulge.to = 0;
    loop.kick();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    if (e.key !== " " && e.key !== "Enter") return;
    touched = true;
    if (e.type === "keydown" && !pressed) press(W / 2, H / 2);
    if (e.type === "keyup") release();
  };
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", release);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("keydown", key);
  root.addEventListener("keyup", key);
  root.addEventListener("blur", release);
  return () => {
    loop.stop();
    if (svg) svg.remove();
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerup", release);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("keydown", key);
    root.removeEventListener("keyup", key);
    root.removeEventListener("blur", release);
  };
}`;

const CSS = String.raw`.ec-kn { position: relative; isolation: isolate; display: block; width: 320px; height: 112px; padding: 0; border: 0; border-radius: 30px; background: transparent; cursor: pointer; color: var(--kn-ink); font: 700 20px/1 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.01em; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.ec-kn:focus-visible { outline: 3px solid var(--kn-focus); outline-offset: 7px; }
.ec-kn__strand { position: absolute; z-index: 0; left: calc(100% - 46px); top: calc(100% - 26px); width: 140px; height: 86px; overflow: visible; pointer-events: none; }
.ec-kn__strand .ec-kn__shadow { stroke: rgba(70,45,20,.32); stroke-width: 4; fill: none; stroke-linecap: round; transform: translate(2px, 4px); filter: blur(2.5px); }
.ec-kn__strand .ec-kn__yarn { stroke: var(--kn-yarn); stroke-width: 3.6; fill: none; stroke-linecap: round; }
.ec-kn__strand .ec-kn__ply { stroke: var(--kn-yarn-lo); stroke-width: 3.6; fill: none; stroke-dasharray: 1.4 2.4; stroke-linecap: butt; opacity: .7; }
.ec-kn__strand .ec-kn__sheen { stroke: var(--kn-yarn-hi); stroke-width: 1; fill: none; stroke-linecap: round; opacity: .55; transform: translate(-.6px, -.8px); }
.ec-kn__fabric { position: absolute; z-index: 1; inset: 0; border-radius: inherit; box-shadow: 0 2px 3px rgba(70,40,15,.28), 0 14px 20px -10px rgba(70,40,15,.5), 0 34px 44px -26px rgba(70,40,15,.55); transition: box-shadow .3s ease; }
.ec-kn__fabric svg { display: block; width: 100%; height: 100%; border-radius: inherit; }
.ec-kn__fabric::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: radial-gradient(110% 150% at 20% -10%, rgba(255,240,215,.26), transparent 55%), linear-gradient(180deg, transparent 55%, rgba(40,15,5,.26)); box-shadow: inset 0 0 0 1.5px rgba(40,15,5,.22), inset 0 7px 10px -6px rgba(255,235,210,.35), inset 0 -12px 16px -8px rgba(30,10,0,.5), inset 10px 0 14px -10px rgba(30,10,0,.3), inset -10px 0 14px -10px rgba(30,10,0,.3); }
.ec-kn:hover .ec-kn__fabric { box-shadow: 0 2px 3px rgba(70,40,15,.28), 0 18px 24px -10px rgba(70,40,15,.5), 0 40px 50px -26px rgba(70,40,15,.55); }
.ec-kn__tag { position: absolute; z-index: 2; left: 50%; top: 50%; display: inline-block; padding: 12px 24px 11px; border-radius: 3px; white-space: nowrap; transform: translate(-50%,-50%) rotate(-1.4deg) scale(var(--kn-tx, 1), var(--kn-ty, 1)); background: repeating-linear-gradient(0deg, rgba(60,40,20,.05) 0 1px, transparent 1px 2px), repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 1px, transparent 1px 2px), linear-gradient(180deg, var(--kn-tag-hi), var(--kn-tag) 55%, var(--kn-tag-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.65), inset 0 -1px 0 rgba(80,50,20,.18), 0 1px 1px rgba(50,20,5,.35), 0 5px 9px -3px rgba(50,20,5,.45); pointer-events: none; }
.ec-kn__tag::before, .ec-kn__tag::after { content: ""; position: absolute; top: 5px; bottom: 5px; width: 2.5px; border-radius: 2px; background: repeating-linear-gradient(180deg, var(--kn-yarn) 0 4px, transparent 4px 7px); opacity: .9; }
.ec-kn__tag::before { left: 7px; }
.ec-kn__tag::after { right: 7px; }
.ec-kn__text { display: inline-block; color: var(--kn-ink); background: repeating-linear-gradient(105deg, var(--kn-ink) 0 1.1px, var(--kn-ink-hi) 1.1px 2px); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 1px 0 rgba(255,255,255,.5)); }
@media (forced-colors: active) { .ec-kn__text { -webkit-text-fill-color: currentColor; } }
.ec-kn-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(70% 70% at 28% 18%, rgba(255,251,242,.75), transparent 62%), radial-gradient(60% 40% at 50% 64%, rgba(90,60,30,.14), transparent 70%), repeating-linear-gradient(0deg, rgba(110,85,50,.075) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(110,85,50,.06) 0 1px, rgba(255,255,255,.05) 1px 2px, transparent 2px 4px), linear-gradient(160deg, var(--kn-linen-hi), var(--kn-linen) 55%, var(--kn-linen-lo)); }`;

export const spec: EcSpec = {
  key: "knit-button",
  fn: "mountKnit",
  component: "KnitButton",
  title: "Knit button",
  hint: "Press anywhere on the wool: the stitches stretch and bulge under your finger.",
  kind: "button",
  helpers: ["reduced", "loop", "rgb", "spring"],
  engine: ENGINE,
  optionsType: "yarn: string; stitch: number; fuzz: number; stretch: number;",
  css: CSS,
  fit: { card: 0.7, stage: 0.5 },
  rootClass: "ec-kn",
  stageClass: "ec-kn-stage",
  vars: (v) => {
    const yarn = color(v, "yarn", "#b4472c");
    const tag = color(v, "tag", "#f2e6cf");
    const ink = blend(mix(yarn, -0.55), "#2a160c", 0.35);
    return {
      "--kn-yarn": yarn,
      "--kn-yarn-hi": mix(yarn, 0.45),
      "--kn-yarn-lo": mix(yarn, -0.45),
      "--kn-tag": tag,
      "--kn-tag-hi": mix(tag, 0.35),
      "--kn-tag-lo": mix(tag, -0.08),
      "--kn-ink": ink,
      "--kn-ink-hi": mix(ink, 0.28),
      "--kn-focus": mix(yarn, -0.2),
      "--kn-linen": blend("#e4d7bf", tag, 0.15),
      "--kn-linen-hi": blend("#f1e8d8", tag, 0.15),
      "--kn-linen-lo": alpha("#c9b796", 1),
    };
  },
  options: (v) => ({
    yarn: color(v, "yarn", "#b4472c"),
    stitch: num(v, "stitch", 11),
    fuzz: num(v, "fuzz", 0.6),
    stretch: num(v, "stretch", 0.06),
  }),
  label: (v) => str(v, "label", "Cast on") || "Cast on",
  inner: (_v, label) =>
    `<svg class="ec-kn__strand" viewBox="0 0 140 86" aria-hidden="true" focusable="false"><path class="ec-kn__shadow" d="M8 4" /><path class="ec-kn__yarn" d="M8 4" /><path class="ec-kn__ply" d="M8 4" /><path class="ec-kn__sheen" d="M8 4" /></svg><span class="ec-kn__fabric" aria-hidden="true"></span><span class="ec-kn__tag"><span class="ec-kn__text">${label}</span></span>`,
};

export const entry: LibraryEntry = {
  key: "knit-button",
  name: "Knit button",
  group: "button",
  summary: "A hand-knitted wool button with a woven label tag. Press it and the stitches stretch and bulge under your finger.",
  description:
    "This button is knitted, not drawn. Every stitch is a pair of twisted yarn loops built procedurally in SVG, shaded with a key light from the top left, with a soft halo of wool fuzz and a ribbed cuff along the top and bottom edges. A cream woven label is sewn on with running stitches, and its text is satin-stitched. A loose end of yarn trails off the corner onto the linen.\n\nTouch the wool and the stitches under your pointer swell slightly. Press and the whole piece stretches sideways on a springy wobble, the stitches near your finger bulge outward and the loose strand gives a little tug. Yarn colour, tag colour, stitch size, fuzz and stretch are all controls, and the stitches rebuild when the button resizes.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy knit-button.tsx into your components folder.", "Use <KnitButton label=\"Cast on\" onClick={...} /> like any button."],
  usage: `<KnitButtonStage>
  <KnitButton label="Cast on" onClick={() => startProject()} />
</KnitButtonStage>`,
  accessibility:
    "A native <button> whose accessible name is the tag text. The knitted texture and strand are aria-hidden SVG. Keyboard focus shows a yarn-coloured outline, and Enter or Space play the same stretch as a press. The tag ink keeps at least 4.5:1 contrast on the tag. With prefers-reduced-motion the stitches are drawn once and nothing moves.",
  browserNotes: "Pure SVG and CSS with an SVG turbulence filter for the wool fuzz. Works in all evergreen browsers. The loose strand overflows the bottom-right corner by about 90px, so leave some room there.",
  tags: ["button", "knit", "wool", "textile", "svg", "craft"],
  tier: "free",
  tone: "light",
};
