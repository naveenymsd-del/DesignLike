import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, num } from "@/library/entries/_shared";
import { CURSOR_CSS, generateSig, type SigSpec } from "../shared/kit";
import { alpha, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "beam", label: "Bulb colour", type: "color", default: "#ffd49a" },
  { name: "dark", label: "Darkness", type: "range", min: 0.7, max: 0.99, step: 0.01, default: 0.94 },
  { name: "size", label: "Beam size", type: "range", min: 70, max: 220, step: 5, default: 130, unit: "px" },
  { name: "dust", label: "Dust in the beam", type: "range", min: 0, max: 2, step: 0.1, default: 1 },
  { name: "lag", label: "Hand weight", type: "range", min: 0, max: 1, step: 0.05, default: 0.45 },
  { name: "flicker", label: "Old battery flicker", type: "toggle", default: true },
];

const ENGINE = String.raw`function mountTorch(root/*@: HTMLElement*/, o/*@: TorchCursorOptions*/)/*@: () => void*/ {
  /*@type Mote = { x: number; y: number; vx: number; vy: number; s: number; p: number };*/
  const reduced = sigReduced();
  const [br, bg, bb] = sigRgb(o.beam);
  const rand = sigRand(21);
  let tx = 0;
  let ty = 0;
  let x = -1;
  let y = -1;
  let vx = 0;
  let vy = 0;
  let power = 0.55;
  let touched = false;
  const cur = sigCursor(root, o.pageWide, (px, py) => {
    touched = true;
    tx = px;
    ty = py;
    loop.kick();
  }, () => loop.kick());
  const layer = sigCanvas(cur.layer, "sig-torch__fx", o.maxDpr, () => loop.kick());
  layer.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
  const motes/*@: Mote[]*/ = [];
  for (let i = 0; i < Math.round(90 * o.dust); i++) motes.push({ x: rand(), y: rand(), vx: (rand() - 0.5) * 0.01, vy: (rand() - 0.5) * 0.01, s: 0.4 + rand() * 1.4, p: rand() * 6.28 });

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    const { ctx, w, h, dpr } = layer;
    if (o.autoplay && !touched && !reduced) {
      tx = w * (0.5 + 0.32 * Math.sin(t * 0.45));
      ty = h * (0.48 + 0.22 * Math.sin(t * 0.7 + 1));
    }
    const lit = cur.showing() || (o.autoplay && !touched);
    if (!lit) {
      // Parked: the torch rests on the plaque, dimmed, so the scene is never a black hole.
      tx = w * 0.5;
      ty = h * 0.62;
    }
    if (x < 0 || reduced || dt === 0) {
      x = tx;
      y = ty;
    } else {
      // A hand-held torch: a soft spring with a little weight.
      const k = 260 - o.lag * 210;
      const c = 2 * Math.sqrt(k) * 0.8;
      vx += ((tx - x) * k - vx * c) * dt;
      vy += ((ty - y) * k - vy * c) * dt;
      x += vx * dt;
      y += vy * dt;
    }
    power += ((lit ? 1 : 0.5) - power) * Math.min(1, dt * 4);
    let flick = 1;
    if (o.flicker && !reduced) flick = 0.97 + 0.03 * Math.sin(t * 13) * Math.sin(t * 7.3) - (Math.sin(t * 0.9) > 0.995 ? 0.25 : 0);
    const R = o.size * (0.85 + 0.15 * power);
    // The beam stretches into an ellipse while the torch is swung.
    const speed = Math.hypot(vx, vy);
    const stretch = 1 + Math.min(0.35, speed / 2400);
    const ang = Math.atan2(vy, vx);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(7,5,4," + o.dark + ")";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(stretch, 1 / stretch);
    ctx.globalCompositeOperation = "destination-out";
    const e = power * flick;
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 2.4);
    g.addColorStop(0, "rgba(0,0,0," + (0.25 * e).toFixed(3) + ")");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-R * 2.5, -R * 2.5, R * 5, R * 5);
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, "rgba(0,0,0," + (0.96 * e).toFixed(3) + ")");
    g.addColorStop(0.5, "rgba(0,0,0," + (0.86 * e).toFixed(3) + ")");
    g.addColorStop(0.7, "rgba(0,0,0," + (0.95 * e).toFixed(3) + ")");
    g.addColorStop(0.86, "rgba(0,0,0," + (0.5 * e).toFixed(3) + ")");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    // Warm bulb colour and the bright reflector ring.
    ctx.globalCompositeOperation = "lighter";
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, "rgba(" + br + "," + bg + "," + bb + "," + (0.12 * e).toFixed(3) + ")");
    g.addColorStop(0.62, "rgba(" + br + "," + bg + "," + bb + "," + (0.06 * e).toFixed(3) + ")");
    g.addColorStop(0.7, "rgba(" + br + "," + bg + "," + bb + "," + (0.16 * e).toFixed(3) + ")");
    g.addColorStop(0.8, "rgba(" + br + "," + bg + "," + bb + ",0.02)");
    g.addColorStop(1, "rgba(" + br + "," + bg + "," + bb + ",0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Dust motes: always drifting, only visible where the beam catches them.
    ctx.globalCompositeOperation = "lighter";
    for (const m of motes) {
      if (!reduced) {
        m.vx += (Math.random() - 0.5) * 0.004 * dt;
        m.vy += ((Math.random() - 0.5) * 0.004 - 0.0004) * dt;
        m.vx *= 0.995;
        m.vy *= 0.995;
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y = (m.y + m.vy * dt + 1) % 1;
      }
      const mx = m.x * w;
      const my = m.y * h;
      const d = Math.hypot(mx - x, my - y) / R;
      if (d > 1) continue;
      const tw = 0.55 + 0.45 * Math.sin(t * 2 + m.p);
      const a = (1 - d * d) * tw * e * 0.85;
      ctx.fillStyle = "rgba(" + br + "," + bg + "," + bb + "," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(mx, my, m.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    if (reduced) return false;
    const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 || speed > 2;
    return moving || o.dust > 0 || o.flicker || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);
  return () => {
    loop.stop();
    layer.destroy();
    cur.destroy();
  };
}`;

const CSS = String.raw`.sig-torch { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; min-height: 320px; display: grid; place-items: center; background: radial-gradient(90% 70% at 30% 20%, var(--tc-wall-hi), var(--tc-wall) 70%); font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; color: var(--tc-ink); }
.sig-torch::before { content: ""; position: absolute; inset: 0; opacity: .55; mix-blend-mode: multiply; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='4' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .36 0 0 0 0 .28 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23p)'/%3E%3C/svg%3E"); pointer-events: none; }
.sig-torch__scene { position: relative; display: grid; justify-items: center; gap: 14px; }
.sig-torch__frame { margin: 0; padding: 12px; background: linear-gradient(135deg, #8a6a3a, #4a3216 40%, #9c7a44 60%, #3a2610); box-shadow: inset 0 0 0 2px rgba(0,0,0,.35), 0 18px 30px -12px rgba(0,0,0,.7), 0 4px 6px rgba(0,0,0,.4); }
.sig-torch__frame svg { display: block; width: min(300px, 52vw); height: auto; background: radial-gradient(circle at 50% 50%, #1d2a3f, #0d1422); box-shadow: inset 0 0 0 6px #efe3c8, inset 0 0 0 7px #b9a27a; }
.sig-torch__plaque { margin: 0; padding: 7px 16px 8px; text-align: center; border-radius: 3px; background: linear-gradient(180deg, #d9b871, #a7843f); color: #2a1d0c; box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 3px 6px rgba(0,0,0,.45); font-size: 13px; line-height: 1.35; }
.sig-torch__plaque strong { display: block; font-size: 15px; }
.sig-torch-stage { display: grid; overflow: hidden; }
.sig-torch-stage > .sig-torch { position: absolute; inset: 0; min-height: 0; }
${CURSOR_CSS}`;

/** Deterministic star chart for the demo painting. */
function starChart(): string {
  let s = 99;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const stars: string[] = [];
  for (let i = 0; i < 70; i++) {
    const x = (10 + r() * 180).toFixed(1);
    const y = (8 + r() * 124).toFixed(1);
    stars.push(`<circle cx="${x}" cy="${y}" r="${(0.3 + r() * 0.9).toFixed(2)}" fill="#f6ead0"/>`);
  }
  const lines = [
    [40, 30, 62, 44, 80, 38, 96, 58, 84, 76],
    [120, 90, 138, 72, 160, 80, 172, 104],
    [30, 100, 52, 112, 70, 98],
  ]
    .map((p) => `<polyline points="${p.join(" ")}" fill="none" stroke="#d8b878" stroke-width=".6" stroke-opacity=".8"/>`)
    .join("");
  const rings = [22, 44, 66]
    .map((rad) => `<circle cx="100" cy="70" r="${rad}" fill="none" stroke="#d8b878" stroke-width=".4" stroke-opacity=".35"/>`)
    .join("");
  return `<svg viewBox="0 0 200 140" role="img" aria-label="Hand-coloured star chart">${rings}<line x1="0" y1="70" x2="200" y2="70" stroke="#d8b878" stroke-width=".35" stroke-opacity=".35"/><line x1="100" y1="0" x2="100" y2="140" stroke="#d8b878" stroke-width=".35" stroke-opacity=".35"/>${lines}${stars.join("")}</svg>`;
}
const CHART = starChart();

export const spec: SigSpec = {
  key: "torch",
  fn: "mountTorch",
  component: "TorchCursor",
  title: "Torch cursor",
  kind: "surface",
  cursor: true,
  hint: "Move to sweep the torch across the dark cabinet",
  helpers: ["reduced", "loop", "canvas", "rgb", "rand", "cursor"],
  engine: ENGINE,
  optionsType: "beam: string; dark: number; size: number; dust: number; lag: number; flicker: boolean;",
  css: CSS,
  rootClass: "sig-torch",
  stageClass: "sig-torch-stage",
  vars: (v) => {
    const beam = color(v, "beam", "#ffd49a");
    return {
      "--tc-wall": "#4b3f33",
      "--tc-wall-hi": mix(beam, -0.5),
      "--tc-ink": "#2a1d0c",
      "--tc-glow": alpha(beam, 0.2),
    };
  },
  options: (v) => ({
    beam: color(v, "beam", "#ffd49a"),
    dark: num(v, "dark", 0.94),
    size: num(v, "size", 130),
    dust: num(v, "dust", 1),
    lag: num(v, "lag", 0.45),
    flicker: bool(v, "flicker", true),
  }),
  inner: () =>
    `<div class="sig-torch__scene"><figure class="sig-torch__frame">${CHART}</figure><p class="sig-torch__plaque"><strong>Cabinet no. 4</strong>Celestial chart, 1781. Bring the light closer.</p></div>`,
};

export const entry: LibraryEntry = {
  key: "torch",
  name: "Torch cursor",
  group: "cursor",
  summary: "Your pointer becomes a warm hand torch in a dark cabinet, with a reflector ring, swing stretch and dust motes caught in the beam.",
  description:
    "The container goes dark and your pointer becomes an old hand torch. The beam has the profile of a real reflector bulb: a warm core, a slightly brighter ring, a soft fall-off and a faint spill that lifts the shadows around it. It follows on a weighted spring, and when you swing it the pool stretches in the direction of travel.\n\nDust hangs in the air the whole time, but you only see it where the beam catches it, twinkling as it drifts. An optional tired-battery flicker dips the light now and then. When the pointer leaves, the torch is set down on the plaque at a lower power, so the scene never turns into a black hole.\n\nIt wraps any content you give it. By default it is scoped to its container; pass pageWide to light the whole page.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy torch.tsx into your components folder.", "Wrap any content: <TorchCursor>{children}</TorchCursor>. Give it a height. Add pageWide to light the whole page."],
  usage: `<TorchCursor style={{ height: 480 }}>
  <YourGallery />
</TorchCursor>`,
  accessibility:
    "The darkness is a visual layer only; all content stays in the DOM, selectable and readable by assistive tech. The native cursor is hidden only for a mouse with motion allowed; touch input and any key press restore it and hide the beam. With prefers-reduced-motion the beam does not lag or flicker and the native cursor stays visible.",
  browserNotes: "Canvas 2D compositing (destination-out, lighter). Works in all evergreen browsers.",
  tags: ["cursor", "torch", "flashlight", "spotlight", "dust", "signature"],
  tier: "free",
  tone: "dark",
};
