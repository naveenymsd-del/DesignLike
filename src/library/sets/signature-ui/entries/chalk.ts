import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, num } from "@/library/entries/_shared";
import { CURSOR_CSS, generateSig, type SigSpec } from "../shared/kit";
import { alpha, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "chalk", label: "Chalk", type: "color", default: "#f3efe4" },
  { name: "board", label: "Slate", type: "color", default: "#2e463a" },
  { name: "width", label: "Stick width", type: "range", min: 2, max: 12, step: 0.5, default: 6, unit: "px" },
  { name: "pressure", label: "Pressure", type: "range", min: 0.2, max: 1, step: 0.05, default: 0.6 },
  { name: "fade", label: "Fades after", type: "range", min: 3, max: 40, step: 1, default: 12, unit: "s" },
  { name: "dust", label: "Falling dust", type: "toggle", default: true },
];

const ENGINE = String.raw`function mountChalk(root/*@: HTMLElement*/, o/*@: ChalkCursorOptions*/)/*@: () => void*/ {
  /*@type Dust = { x: number; y: number; vx: number; vy: number; a: number };*/
  const reduced = sigReduced();
  const [cr, cg, cb] = sigRgb(o.chalk);
  const rand = sigRand(5);
  let px = -1;
  let py = -1;
  let lx = -1;
  let ly = -1;
  let touched = false;
  let drawing = false;
  let fadeAcc = 0;
  let quiet = 0;
  let tilt = -32;
  const dust/*@: Dust[]*/ = [];
  const cur = sigCursor(root, o.pageWide, (x, y) => {
    touched = true;
    drawing = true;
    px = x;
    py = y;
    loop.kick();
  }, () => {
    drawing = false;
    lx = -1;
    loop.kick();
  });
  cur.layer.style.zIndex = "1";
  // Board tooth: a fixed grain map decides where chalk catches and where it skips.
  const G = 128;
  const grain = new Float32Array(G * G);
  for (let i = 0; i < G * G; i++) grain[i] = rand();
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < G * G; i++) grain[i] = (grain[i] * 2 + grain[(i + 1) % (G * G)] + grain[(i + G) % (G * G)]) / 4;
  const tooth = (x/*@: number*/, y/*@: number*/) => grain[((Math.floor(y / 1.5) % G) + G) % G * G + ((Math.floor(x / 1.5) % G) + G) % G];

  const board = sigCanvas(cur.layer, "sig-chalk__strokes", o.maxDpr, () => loop.kick());
  board.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
  const fx = sigCanvas(cur.layer, "sig-chalk__dust", o.maxDpr, () => loop.kick());
  fx.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
  const stick = document.createElement("div");
  stick.className = "sig-chalk__stick";
  cur.layer.appendChild(stick);

  function deposit(x0/*@: number*/, y0/*@: number*/, x1/*@: number*/, y1/*@: number*/) {
    const { ctx, dpr } = board;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d / 1.2));
    const nx = d ? -(y1 - y0) / d : 0;
    const ny = d ? (x1 - x0) / d : 1;
    const half = o.width / 2;
    const thresh = 0.62 - o.pressure * 0.3;
    for (let s = 0; s < steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let q = 0; q < 7 + o.width; q++) {
        const off = (Math.random() + Math.random() - 1) * half;
        const x = cx + nx * off + (Math.random() - 0.5);
        const y = cy + ny * off + (Math.random() - 0.5);
        const tg = tooth(x, y);
        if (tg < thresh + Math.random() * 0.12) continue;
        const a = (0.35 + 0.5 * Math.random()) * Math.min(1, (tg - thresh) * 4);
        ctx.fillStyle = "rgba(" + cr + "," + cg + "," + cb + "," + a.toFixed(3) + ")";
        const sz = 0.7 + Math.random() * 0.9;
        ctx.fillRect(x, y, sz, sz);
      }
    }
    if (o.dust && d > 3 && Math.random() < Math.min(0.9, d / 18)) {
      dust.push({ x: x1, y: y1, vx: (Math.random() - 0.5) * 18, vy: 10 + Math.random() * 20, a: 0.5 + Math.random() * 0.4 });
    }
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    const w = board.w;
    const h = board.h;
    if (o.autoplay && !touched && !reduced) {
      // A looping flourish, written slowly.
      const c = t % 9;
      drawing = c < 7;
      const a = c * 1.15;
      px = w * (0.5 + 0.3 * Math.sin(a) * Math.cos(a * 0.5));
      py = h * (0.46 + 0.22 * Math.sin(a * 2));
      if (!drawing) lx = -1;
    }
    if (drawing && px >= 0 && !reduced) {
      if (lx >= 0) deposit(lx, ly, px, py);
      const vx = lx >= 0 ? (px - lx) / Math.max(dt, 0.001) : 0;
      tilt += (-32 + Math.max(-12, Math.min(12, vx / 90)) - tilt) * Math.min(1, dt * 10);
      lx = px;
      ly = py;
    }
    // Slow fade: chalk on slate never quite vanishes in one go.
    fadeAcc += dt;
    if (fadeAcc > 0.2 && !reduced) {
      const { ctx, dpr } = board;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0," + Math.min(0.5, (fadeAcc / o.fade) * 2.2).toFixed(3) + ")";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      fadeAcc = 0;
    }
    // Dust drifts down to the ledge.
    const f = fx.ctx;
    f.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
    f.clearRect(0, 0, w, h);
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.vy += 60 * dt;
      p.vx *= Math.pow(0.4, dt);
      p.x += (p.vx + Math.sin(t * 3 + i) * 6) * dt;
      p.y += p.vy * dt;
      if (p.y > h - 26) {
        dust.splice(i, 1);
        continue;
      }
      f.fillStyle = "rgba(" + cr + "," + cg + "," + cb + "," + (p.a * 0.6).toFixed(3) + ")";
      f.fillRect(p.x, p.y, 1.2, 1.2);
    }
    const show = drawing && px >= 0 && !reduced;
    stick.style.opacity = show ? "1" : "0";
    if (show) stick.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px) rotate(" + tilt.toFixed(1) + "deg)";
    if (reduced) return false;
    quiet = drawing || dust.length ? 0 : quiet + dt;
    // Keep ticking slowly while strokes are still fading.
    return quiet < o.fade + 1 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);
  return () => {
    loop.stop();
    board.destroy();
    fx.destroy();
    stick.remove();
    cur.destroy();
  };
}`;

const CSS = String.raw`.sig-chalk { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; min-height: 320px; background: radial-gradient(70% 60% at 22% 14%, var(--ck-board-hi), transparent 60%), radial-gradient(120% 90% at 50% 40%, var(--ck-board), var(--ck-board-lo)); color: var(--ck-chalk); box-shadow: inset 0 0 0 10px #6e4a2a, inset 0 0 0 12px #3f2814, inset 0 0 40px 12px rgba(0,0,0,.45); font-family: "Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Neue", cursive; }
.sig-chalk::before { content: ""; position: absolute; inset: 0; opacity: .55; pointer-events: none; mix-blend-mode: screen; background-image: radial-gradient(60% 30% at 30% 40%, var(--ck-smudge), transparent 70%), radial-gradient(40% 25% at 72% 62%, var(--ck-smudge), transparent 70%), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='2'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23s)'/%3E%3C/svg%3E"); }
.sig-chalk__note { position: absolute; z-index: 2; left: 9%; top: 12%; margin: 0; font-size: 22px; line-height: 1.25; text-shadow: 0 0 1px var(--ck-chalk), 0 0 6px var(--ck-glow); transform: rotate(-2deg); pointer-events: none; }
.sig-chalk__note span { display: block; font-size: 15px; opacity: .75; }
.sig-chalk__ledge { position: absolute; z-index: 2; left: 12px; right: 12px; bottom: 12px; height: 16px; background: linear-gradient(180deg, #8a5f36, #5a3a1c); box-shadow: 0 -2px 0 rgba(255,230,200,.18) inset, 0 -6px 12px rgba(0,0,0,.35); pointer-events: none; }
.sig-chalk__ledge::before { content: ""; position: absolute; left: 14%; bottom: 9px; width: 34px; height: 7px; border-radius: 3px; background: linear-gradient(180deg, #fffaf0, #d8d2c4); box-shadow: 46px 1px 0 -1px #e9b8b0, 0 2px 2px rgba(0,0,0,.35); }
.sig-chalk__ledge::after { content: ""; position: absolute; right: 16%; bottom: 8px; width: 62px; height: 16px; border-radius: 3px; background: linear-gradient(180deg, #a67d4f 0 45%, #3c3a40 45%); box-shadow: 0 3px 4px rgba(0,0,0,.4); }
.sig-chalk__stick { position: absolute; left: -3px; top: -4px; width: 30px; height: 8px; border-radius: 2px 4px 4px 2px; transform-origin: 3px 4px; background: linear-gradient(180deg, #fffdf6, var(--ck-chalk) 55%, #c9c3b6); box-shadow: 0 3px 5px rgba(0,0,0,.4); opacity: 0; transition: opacity .2s; pointer-events: none; }
.sig-chalk-stage { display: grid; overflow: hidden; }
.sig-chalk-stage > .sig-chalk { position: absolute; inset: 0; min-height: 0; }
${CURSOR_CSS}`;

export const spec: SigSpec = {
  key: "chalk",
  fn: "mountChalk",
  component: "ChalkCursor",
  title: "Chalk cursor",
  kind: "surface",
  cursor: true,
  hint: "Write on the slate; strokes fade like a wiped board",
  helpers: ["reduced", "loop", "canvas", "rgb", "rand", "cursor"],
  engine: ENGINE,
  optionsType: "chalk: string; width: number; pressure: number; fade: number; dust: boolean;",
  css: CSS,
  rootClass: "sig-chalk",
  stageClass: "sig-chalk-stage",
  vars: (v) => {
    const board = color(v, "board", "#2e463a");
    const chalk = color(v, "chalk", "#f3efe4");
    return {
      "--ck-board": board,
      "--ck-board-hi": mix(board, 0.12),
      "--ck-board-lo": mix(board, -0.4),
      "--ck-chalk": chalk,
      "--ck-glow": alpha(chalk, 0.35),
      "--ck-smudge": alpha(chalk, 0.09),
    };
  },
  options: (v) => ({
    chalk: color(v, "chalk", "#f3efe4"),
    width: num(v, "width", 6),
    pressure: num(v, "pressure", 0.6),
    fade: num(v, "fade", 12),
    dust: bool(v, "dust", true),
  }),
  inner: () =>
    `<p class="sig-chalk__note" aria-hidden="true">Today in the studio<span>sketch first, polish later</span></p><span class="sig-chalk__ledge" aria-hidden="true"></span>`,
};

export const entry: LibraryEntry = {
  key: "chalk",
  name: "Chalk cursor",
  group: "cursor",
  summary: "Your pointer becomes a stick of chalk that leaves broken, dusty strokes on a slate board, sheds dust onto the ledge and slowly fades.",
  description:
    "The container becomes an old slate blackboard with a wooden frame, eraser smudges and a ledge holding chalk and a felt eraser. Your pointer becomes a stick of chalk that tilts as you write.\n\nStrokes are deposited grain by grain against a fixed board-tooth map, so they skip and break exactly like chalk on slate: heavier pressure fills the gaps, light pressure leaves a dry, broken line. Fast strokes shed dust that drifts down to the ledge, and everything you write slowly fades like a half-wiped board.\n\nIt wraps any content and is scoped to its container by default; pass pageWide to write across the whole page.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy chalk.tsx into your components folder.", "Wrap a section: <ChalkCursor style={{ height: 480 }}>...</ChalkCursor>."],
  usage: `<ChalkCursor style={{ height: 480 }}>
  <YourMenuBoard />
</ChalkCursor>`,
  accessibility:
    "Decorative only: canvases and the chalk stick are aria-hidden and ignore pointer events. The native cursor is hidden only for a mouse with motion allowed; touch input and any key press restore it. With prefers-reduced-motion nothing is drawn and the native cursor stays.",
  browserNotes: "Canvas 2D. The loop sleeps once strokes have faded. Works in all evergreen browsers.",
  tags: ["cursor", "chalk", "blackboard", "drawing", "texture", "signature"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "dark",
};
