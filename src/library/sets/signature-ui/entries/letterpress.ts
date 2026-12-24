import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Reserve a table", maxLength: 24 },
  { name: "paper", label: "Paper", type: "color", default: "#f1ebdf" },
  { name: "ink", label: "Ink", type: "color", default: "#7c1d2a" },
  { name: "depth", label: "Impression depth", type: "range", min: 0.4, max: 1.8, step: 0.1, default: 1 },
  { name: "fibres", label: "Cotton fibres", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
  {
    name: "face",
    label: "Typeface",
    type: "select",
    options: [
      { value: "serif", label: "Old-style serif" },
      { value: "grotesk", label: "Grotesk" },
    ],
    default: "serif",
  },
  { name: "frame", label: "Blind-debossed frame", type: "toggle", default: true },
];

const ENGINE = String.raw`function mountLetterpress(root/*@: HTMLElement*/, o/*@: LetterpressButtonOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  let p = 0;
  let v = 0;
  let target = 0;
  let hover = false;
  let down = false;
  let downAt = 0;
  let lx = 0.3;
  let ly = 0.2;
  let tlx = 0.3;
  let tly = 0.2;
  let touched = false;
  let now = 0;

  // Duplicate the label for the inner shadow and the ink squeeze-out layers.
  const label = root.querySelector(".sig-lp__ink")/*@ as HTMLElement | null*/;
  const text = label ? label.textContent || "" : "";
  const extras/*@: HTMLElement[]*/ = [];
  const layer = (cls/*@: string*/, before/*@: boolean*/) => {
    const el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    el.textContent = text;
    if (label && label.parentNode) label.parentNode.insertBefore(el, before ? label : label.nextSibling);
    extras.push(el);
  };
  layer("sig-lp__squeeze", true);
  layer("sig-lp__bite", false);

  // Cotton fibres, drawn once at device resolution.
  const fibres = sigCanvas(root, "sig-lp__fibres", o.maxDpr, () => paint());
  function paint() {
    const { ctx, w, h, dpr } = fibres;
    const r = sigRand(11);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const count = Math.round(w * h * 0.012 * o.fibres);
    for (let i = 0; i < count; i++) {
      const x = r() * w;
      const y = r() * h;
      const len = 3 + r() * 14;
      const a = r() * Math.PI * 2;
      const bend = (r() - 0.5) * 6;
      const dark = r() < 0.55;
      ctx.strokeStyle = dark ? "rgba(90,70,50," + (0.05 + r() * 0.07).toFixed(3) + ")" : "rgba(255,255,255," + (0.2 + r() * 0.3).toFixed(3) + ")";
      ctx.lineWidth = 0.4 + r() * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + bend, y + Math.sin(a) * len * 0.5 - bend, x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    // A few coloured inclusions, like rag paper.
    for (let i = 0; i < 6 * o.fibres; i++) {
      ctx.fillStyle = ["rgba(150,60,50,0.22)", "rgba(60,80,140,0.2)", "rgba(110,90,60,0.25)"][i % 3];
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 0.6 + r() * 1.2, 0.3 + r() * 0.5, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const apply = () => {
    root.style.setProperty("--p", p.toFixed(4));
    root.style.setProperty("--lx", (lx * 100).toFixed(2) + "%");
    root.style.setProperty("--ly", (ly * 100).toFixed(2) + "%");
  };

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced) {
      const c = t % 4.2;
      hover = c > 0.4 && c < 3.6;
      down = c > 1.3 && c < 2.5;
      if (down && downAt < 0) downAt = t;
      if (!down) downAt = -1;
      tlx = 0.2 + 0.6 * (0.5 - 0.5 * Math.cos((c / 4.2) * Math.PI * 2));
      tly = 0.25 + 0.2 * Math.sin(c * 1.3);
    }
    // Holding the press drives the type a little deeper.
    const hold = down ? Math.min(1, (t - downAt) / 0.7) : 0;
    target = down ? 0.72 + 0.28 * hold : hover ? 0.14 : 0;
    if (reduced || dt === 0) {
      p = target;
      v = 0;
    } else {
      // Under-damped spring: the paper rebounds slightly past flat on release.
      const k = down ? 260 : 170;
      const c = down ? 22 : 9;
      v += ((target - p) * k - v * c) * dt;
      p += v * dt;
    }
    lx += (tlx - lx) * Math.min(1, dt * 6);
    ly += (tly - ly) * Math.min(1, dt * 6);
    apply();
    if (reduced) return false;
    const moving = Math.abs(target - p) > 0.0005 || Math.abs(v) > 0.0005 || Math.abs(tlx - lx) > 0.001 || Math.abs(tly - ly) > 0.001;
    return moving || down || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    hover = true;
    const r = root.getBoundingClientRect();
    tlx = (e.clientX - r.left) / r.width;
    tly = (e.clientY - r.top) / r.height;
    loop.kick();
  };
  const press = () => {
    touched = true;
    down = true;
    downAt = now;
    loop.kick();
  };
  const release = () => {
    down = false;
    loop.kick();
  };
  const leave = () => {
    hover = false;
    down = false;
    tlx = 0.3;
    tly = 0.2;
    loop.kick();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    if (e.key === "Enter" || e.key === " ") {
      if (e.type === "keydown") press();
      else release();
    }
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", press);
  root.addEventListener("pointerup", release);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("keydown", key);
  root.addEventListener("keyup", key);
  root.addEventListener("blur", release);
  apply();
  return () => {
    loop.stop();
    fibres.destroy();
    extras.forEach((el) => el.remove());
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", press);
    root.removeEventListener("pointerup", release);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("keydown", key);
    root.removeEventListener("keyup", key);
    root.removeEventListener("blur", release);
  };
}`;

const CSS = String.raw`.sig-lp { --p: 0; --lx: 30%; --ly: 20%; position: relative; isolation: isolate; display: inline-grid; place-items: center; width: 340px; height: 100px; padding: 0 30px; border: 0; border-radius: 9px; cursor: pointer; color: var(--lp-ink); background-color: var(--lp-paper); background-image: radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.5), rgba(255,255,255,0) 60%), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"); box-shadow: 0 1px 0 var(--lp-edge-1), 0 2px 0 var(--lp-edge-2), 0 3px 0 var(--lp-edge-3), 0 4px 0 var(--lp-edge-4), 0 5px 1px var(--lp-edge-4), 0 18px 26px -12px rgba(40,24,10,.55), 0 4px 10px -4px rgba(40,24,10,.3); transform: translateY(calc(var(--p) * 1px)); -webkit-tap-highlight-color: transparent; }
.sig-lp:focus-visible { outline: 2px solid var(--lp-ink); outline-offset: 7px; }
.sig-lp__fibres { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; pointer-events: none; }
.sig-lp__sheen { position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(70% 120% at var(--lx) var(--ly), rgba(255,253,246,.55), rgba(255,253,246,0) 60%); mix-blend-mode: soft-light; pointer-events: none; }
.sig-lp__frame { position: absolute; inset: 9px; border-radius: 5px; pointer-events: none; box-shadow: inset 0 calc(1px + var(--p) * .5px) calc(1.5px + var(--p) * 1px) rgba(60,40,20,calc((.16 + var(--p) * .1) * var(--lp-depth))), inset 0 -1px 0 rgba(255,255,255,.7), 0 1px 0 rgba(255,255,255,.75), 0 -1px 0 rgba(80,60,40,calc(.08 * var(--lp-depth))); }
.sig-lp__dip { position: absolute; left: 14%; right: 14%; top: 22%; bottom: 22%; border-radius: 50%; background: radial-gradient(closest-side, rgba(70,45,25,calc(var(--p) * .16 * var(--lp-depth))), rgba(70,45,25,0)); pointer-events: none; }
.sig-lp__type { position: relative; z-index: 1; display: grid; font: var(--lp-font); letter-spacing: var(--lp-track); white-space: nowrap; }
.sig-lp__type > span { grid-area: 1 / 1; }
.sig-lp__ink { color: var(--lp-ink); text-shadow: 0 calc((.9px + var(--p) * .7px) * var(--lp-depth)) 0 rgba(255,255,255,calc(.85 - var(--p) * .15)), 0 calc(-.6px * var(--lp-depth)) .4px rgba(40,25,10,calc(.22 + var(--p) * .2)); }
.sig-lp__bite { color: transparent; background: linear-gradient(180deg, rgba(0,0,0,.7), rgba(0,0,0,0) 46%); -webkit-background-clip: text; background-clip: text; opacity: calc((.38 + var(--p) * .5) * var(--lp-depth)); pointer-events: none; }
.sig-lp__squeeze { color: var(--lp-ink); -webkit-text-stroke: calc(var(--p) * 1.5px * var(--lp-depth)) var(--lp-ink); filter: blur(calc(.35px + var(--p) * .45px)); opacity: calc(var(--p) * .5); pointer-events: none; }
.sig-lp[data-frame="off"] .sig-lp__frame { display: none; }
.sig-lp-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(46% 30% at 50% 58%, rgba(70,50,30,.16), transparent 70%), radial-gradient(80% 70% at 18% 12%, rgba(255,252,244,.9), transparent 62%), linear-gradient(180deg, var(--lp-sweep-hi) 0%, var(--lp-sweep) 55%, var(--lp-sweep-lo) 100%); }
.sig-lp-stage > .sig-lp { position: relative; }`;

const FONTS: Record<string, [string, string]> = {
  serif: ['600 27px/1 "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif', "0.01em"],
  grotesk: ["700 23px/1 var(--font-display, system-ui, sans-serif)", "-0.01em"],
};

export const spec: SigSpec = {
  key: "letterpress",
  fn: "mountLetterpress",
  component: "LetterpressButton",
  title: "Letterpress button",
  kind: "button",
  hint: "Press and hold to drive the type deeper",
  helpers: ["reduced", "loop", "canvas", "rand"],
  engine: ENGINE,
  optionsType: "fibres: number;",
  css: CSS,
  rootClass: "sig-lp",
  stageClass: "sig-lp-stage",
  vars: (v) => {
    const paper = color(v, "paper", "#f1ebdf");
    const [font, track] = FONTS[str(v, "face", "serif")] ?? FONTS.serif;
    return {
      "--lp-paper": paper,
      "--lp-ink": color(v, "ink", "#7c1d2a"),
      "--lp-depth": String(num(v, "depth", 1)),
      "--lp-edge-1": mix(paper, -0.06),
      "--lp-edge-2": mix(paper, -0.1),
      "--lp-edge-3": mix(paper, -0.14),
      "--lp-edge-4": mix(paper, -0.2),
      "--lp-font": font,
      "--lp-track": track,
      "--lp-sweep-hi": blend(paper, "#c9bfae", 0.35),
      "--lp-sweep": blend(paper, "#a99b86", 0.5),
      "--lp-sweep-lo": blend(paper, "#8c7d68", 0.62),
    };
  },
  options: (v) => ({ fibres: num(v, "fibres", 1) }),
  label: (v) => str(v, "label", "Reserve a table") || "Reserve a table",
  rootAttrs: (v) => `data-frame="${bool(v, "frame", true) ? "on" : "off"}"`,
  inner: (_v, label) =>
    `<span class="sig-lp__sheen" aria-hidden="true"></span><span class="sig-lp__frame" aria-hidden="true"></span><span class="sig-lp__dip" aria-hidden="true"></span><span class="sig-lp__type"><span class="sig-lp__ink">${label}</span></span>`,
};

export const entry: LibraryEntry = {
  key: "letterpress",
  name: "Letterpress button",
  group: "button",
  summary: "The label is pressed into thick cotton paper. Press it and the type bites deeper, squeezing ink at the edges, then the sheet springs back.",
  description:
    "A slab of heavy cotton stock with a visible edge, real fibres and a few coloured rag inclusions. The label is printed the old way: inked and debossed, with a lit lower wall, a shadowed upper wall and a blind-debossed frame around it. A soft raking light follows your pointer across the fibres.\n\nPress and hold and the plate drives the type deeper: the paper dips around the words, the inner shadow darkens and ink squeezes out at the edges of every letter, exactly the halo you see on a real letterpress card. Let go and the sheet rebounds on an under-damped spring, briefly overshooting flat.\n\nIt is a native <button>. The whole effect is CSS custom properties driven by one small spring; a canvas paints the fibres once and is never redrawn.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy letterpress.tsx into your components folder.", "Use <LetterpressButton label=\"Reserve a table\" onClick={...} /> like any button."],
  usage: `<LetterpressButtonStage>
  <LetterpressButton label="Reserve a table" onClick={reserve} />
</LetterpressButtonStage>`,
  accessibility:
    "A real <button>; the label stays selectable text and the extra shadow layers are aria-hidden duplicates. Keyboard Enter and Space press the paper exactly like a pointer. Focus shows a clear ink-coloured outline. With prefers-reduced-motion the impression changes instantly with no spring.",
  browserNotes: "Uses calc() inside text-shadow and rgba(), and background-clip: text. Works in current Chrome, Edge, Safari and Firefox.",
  tags: ["button", "letterpress", "paper", "print", "deboss", "signature"],
  tier: "free",
  tone: "light",
};
