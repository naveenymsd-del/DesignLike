import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, inkOn, luminance, mix } from "../shared/color";
import { LOADERS, PRELUDE } from "./_loaders";

const controls: ControlDef[] = [
  {
    name: "loader",
    label: "Loader",
    type: "select",
    default: "cradle",
    options: LOADERS.map((l, i) => ({ value: l.id, label: `${String(i + 1).padStart(2, "0")} ${l.name}` })),
  },
  { name: "label", label: "Status text", type: "text", default: "Brewing your results", maxLength: 40 },
  { name: "ink", label: "Ink", type: "color", default: "#22324a" },
  { name: "accent", label: "Accent (brass, flame, yarn)", type: "color", default: "#d38a3c" },
  { name: "surface", label: "Plate surface", type: "color", default: "#eee6d8" },
  { name: "size", label: "Size", type: "range", min: 72, max: 240, step: 4, default: 168, unit: "px" },
  { name: "speed", label: "Speed", type: "range", min: 0.4, max: 2, step: 0.1, default: 1, unit: "x" },
  { name: "caption", label: "Show caption", type: "toggle", default: true },
];

function mountSource(): string {
  return String.raw`function mountLoaderKit(root/*@: HTMLElement*/, o/*@: LoaderKitOptions*/)/*@: () => void*/ {
  const reduced = ecReduced();
  const draw = LOADERS[o.loader] || LOADERS[Object.keys(LOADERS)[0]];
  const plate = root.querySelector(".ec-lk__plate")/*@ as HTMLElement*/;
  const P/*@: LkP*/ = { ink: ecRgb(o.ink), acc: ecRgb(o.accent), surf: ecRgb(o.surface) };
  const layer = ecCanvas(plate, "ec-lk__cv", o.maxDpr, () => loop.kick());
  const frame = (t/*@: number*/) => {
    const { ctx, w, h, dpr } = layer;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const s = (Math.min(w, h) / 200) * dpr;
    ctx.setTransform(s, 0, 0, s, (w * dpr) / 2, (h * dpr) / 2);
    ctx.save();
    draw(ctx, reduced ? o.still : t * o.speed, P);
    ctx.restore();
    return !reduced;
  };
  const loop = ecLoop(root, frame);
  return () => {
    loop.stop();
    layer.destroy();
  };
}`;
}

/** Engine with the given loaders only (the shipped file carries just the chosen one). */
function engineFor(ids: string[]): string {
  const chosen = LOADERS.filter((l) => ids.includes(l.id));
  const table = chosen.map((l) => `  ${l.id}: (c, t, P) => {${l.body}\n  },`).join("\n");
  return `${PRELUDE}\n\nconst LOADERS/*@: Record<string, LkFn>*/ = {\n${table}\n};\n\n${mountSource()}`;
}

const CSS = String.raw`.ec-lk { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: calc(var(--lk-size) * 0.1); color: var(--lk-cap); font: 600 15px/1.3 var(--font-display, ui-rounded, system-ui, sans-serif); letter-spacing: -0.01em; }
.ec-lk__plate { position: relative; width: var(--lk-size); height: var(--lk-size); border-radius: 26%; background: radial-gradient(120% 120% at 28% 18%, var(--lk-surf-hi), var(--lk-surf) 52%, var(--lk-surf-lo)); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -4px 10px rgba(0,0,0,.08), 0 0 0 1px var(--lk-edge), 0 2px 3px rgba(0,0,0,.1), 0 18px 28px -14px var(--lk-shadow), 0 44px 60px -34px var(--lk-shadow); }
.ec-lk__plate::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(160deg, rgba(255,255,255,.22), transparent 38%); }
.ec-lk__cv { position: absolute; left: 7%; top: 7%; width: 86%; height: 86%; }
.ec-lk__cap { display: inline-flex; align-items: baseline; gap: 1px; white-space: nowrap; text-shadow: 0 1px 0 var(--lk-cap-shadow); }
.ec-lk__dots { display: inline-flex; gap: 2px; margin-left: 2px; }
.ec-lk__dots i { width: 3.5px; height: 3.5px; border-radius: 50%; background: currentColor; opacity: .25; animation: ec-lk-dot 1.4s cubic-bezier(.4,0,.2,1) infinite; }
.ec-lk__dots i:nth-child(2) { animation-delay: .18s; }
.ec-lk__dots i:nth-child(3) { animation-delay: .36s; }
@keyframes ec-lk-dot { 0%, 60%, 100% { opacity: .25; transform: translateY(0); } 25% { opacity: 1; transform: translateY(-3px); } }
.ec-lk__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .ec-lk__dots i { animation: none; opacity: .6; } }
.ec-lk-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(58% 52% at 50% 40%, var(--lk-room-hi), transparent 72%), linear-gradient(180deg, var(--lk-room) 0%, var(--lk-room) 58%, var(--lk-room-lo) 100%); }
.ec-lk-stage::after { content: ""; position: absolute; left: 0; right: 0; top: 64%; bottom: 0; background: linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.06)); pointer-events: none; }`;

const loaderValue = (v: Record<string, unknown>) => {
  const id = typeof v.loader === "string" ? v.loader : "cradle";
  return LOADERS.find((l) => l.id === id) ?? LOADERS[0];
};

export const spec: EcSpec = {
  key: "loader-kit",
  fn: "mountLoaderKit",
  component: "LoaderKit",
  title: "Loader kit",
  hint: "Pick any of the 48 loaders from the Loader control. Colours and speed apply to all of them.",
  kind: "widget",
  helpers: ["reduced", "loop", "canvas", "rgb"],
  engine: engineFor(LOADERS.map((l) => l.id)),
  optionsType: "loader: string; ink: string; accent: string; surface: string; speed: number; still: number;",
  css: CSS,
  rootClass: "ec-lk",
  stageClass: "ec-lk-stage",
  fit: { card: 0.62, stage: 0.42 },
  rootAttrs: () => 'role="status" aria-live="polite"',
  vars: (v) => {
    const surf = color(v, "surface", "#eee6d8");
    const ink = color(v, "ink", "#22324a");
    const dark = luminance(surf) < 0.25;
    const room = dark ? mix(surf, -0.35) : blend(surf, "#ffffff", 0.25);
    const cap = luminance(room) > 0.35 && luminance(ink) < 0.2 ? ink : inkOn(room, "#1c1a18", "#f6f1e8");
    return {
      "--lk-size": `${num(v, "size", 168)}px`,
      "--lk-surf": surf,
      "--lk-surf-hi": mix(surf, 0.35),
      "--lk-surf-lo": mix(surf, -0.12),
      "--lk-edge": alpha(mix(surf, -0.5), 0.18),
      "--lk-shadow": dark ? "rgba(0,0,0,.7)" : alpha(mix(surf, -0.75), 0.55),
      "--lk-cap": cap,
      "--lk-cap-shadow": cap === "#f6f1e8" ? "rgba(0,0,0,.4)" : "rgba(255,255,255,.5)",
      "--lk-room": room,
      "--lk-room-lo": mix(room, -0.14),
      "--lk-room-hi": dark ? alpha(mix(surf, 0.3), 0.5) : "rgba(255,255,255,.85)",
    };
  },
  options: (v) => ({
    loader: loaderValue(v).id,
    ink: color(v, "ink", "#22324a"),
    accent: color(v, "accent", "#d38a3c"),
    surface: color(v, "surface", "#eee6d8"),
    speed: num(v, "speed", 1),
    still: loaderValue(v).still,
  }),
  label: (v) => str(v, "label", "Brewing your results") || "Brewing your results",
  inner: (v, label) =>
    `<span class="ec-lk__plate" aria-hidden="true"></span><span class="ec-lk__sr">${label}</span>` +
    (bool(v, "caption", true) ? `<span class="ec-lk__cap" aria-hidden="true">${label}<span class="ec-lk__dots"><i></i><i></i><i></i></span></span>` : ""),
};

export const entry: LibraryEntry = {
  key: "loader-kit",
  name: "Loader kit",
  group: "effect",
  summary: "Forty-eight hand-drawn loaders from the real world: a Newton's cradle, an ink drop blooming in water, a hourglass that flips, a compass needle settling.",
  description:
    "A drawer of 48 small, physical loading animations, each built around an everyday object with its own mechanism: Newton's cradle, an ink drop blooming in a tank, folding paper, meshing gears that step and settle, an hourglass that flips on a spring, a squashing rubber ball, a metronome, a dripping tap, a typewriter carriage, a film reel, a precessing spinning top, kettle steam, a candle flame, a soda glass, a yo-yo, a slinky, a domino run, an abacus counting, a sewing stitch, a wave sloshing in a jar, planetary gears, a clock, a compass, cassette spools, a drifting dune, a coffee pour, a signal lamp, knitting needles, a paper plane loop, an origami crane, an egg timer, a ferris wheel, a windmill in gusts, a lighthouse beam, a heartbeat monitor, a double helix, rain on a puddle, a falling leaf, a lava lamp, a pendulum wave, tally marks, a bead maze, a spirograph, braille dots, a rope knot, a parcel line and the phases of the moon.\n\nEvery loader is lit from the same key light, sits on a soft enamel plate with a contact shadow and moves with springs, gravity and pendulum physics instead of linear spinning. Ink, accent and surface colours, size, speed and the caption apply to all of them. The downloaded file contains only the loader you picked, drawn on one small canvas that pauses off-screen.",
  controls,
  generate: (values) => {
    const v = { ...defaultsOf(controls), ...values };
    return generateEc({ ...spec, engine: engineFor([loaderValue(v).id]) }, v);
  },
  dependencies: [],
  install: ["Copy loader-kit.tsx into your components folder.", "Render <LoaderKit label=\"Fetching your files\" /> wherever something is loading, and remove it when the work is done."],
  usage: `{loading ? <LoaderKit label="Brewing your results" /> : <Results />}`,
  accessibility:
    "The root is role=\"status\" with aria-live=\"polite\", and its accessible text is the status text (kept in a visually hidden span, so it is announced even with the caption hidden). The canvas and the visible caption are aria-hidden. With prefers-reduced-motion each loader shows one composed still frame and the caption dots stop.",
  browserNotes: "Canvas 2D (uses roundRect, supported in all evergreen browsers). One requestAnimationFrame loop per loader, paused off-screen and in hidden tabs, DPR capped at 2.",
  tags: ["loader", "spinner", "status", "canvas", "physics", "kit"],
  tier: "premium",
  price: { amountMinor: 2400, currency: "USD" },
  tone: "light",
};
