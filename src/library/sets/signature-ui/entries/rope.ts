import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { CURSOR_CSS, generateSig, type SigSpec } from "../shared/kit";
import { mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "rope", label: "Rope", type: "color", default: "#c8a676" },
  {
    name: "weight",
    label: "Weight",
    type: "select",
    options: [
      { value: "plumb", label: "Brass plumb bob" },
      { value: "ball", label: "Cast-iron ball" },
    ],
    default: "plumb",
  },
  { name: "length", label: "Rope length", type: "range", min: 60, max: 260, step: 5, default: 150, unit: "px" },
  { name: "heft", label: "Heft", type: "range", min: 1, max: 12, step: 0.5, default: 6 },
  { name: "air", label: "Air drag", type: "range", min: 0, max: 1, step: 0.05, default: 0.2 },
  { name: "board", label: "Pegboard", type: "color", default: "#d6b98c" },
];

const ENGINE = String.raw`function mountRope(root/*@: HTMLElement*/, o/*@: RopeCursorOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const N = 22;
  const seg = o.length / (N - 1);
  const xs = new Float32Array(N);
  const ys = new Float32Array(N);
  const ox = new Float32Array(N);
  const oy = new Float32Array(N);
  let tx = 0;
  let ty = 0;
  let ax = -1;
  let ay = -1;
  let touched = false;
  let still = 0;
  const [cr, cg, cb] = sigRgb(o.rope);
  const cur = sigCursor(root, o.pageWide, (x, y) => {
    touched = true;
    tx = x;
    ty = y;
    still = 0;
    loop.kick();
  }, () => {
    still = 0;
    loop.kick();
  });
  const layer = sigCanvas(cur.layer, "sig-rope__fx", o.maxDpr, () => loop.kick());
  layer.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";

  function reset(x/*@: number*/, y/*@: number*/) {
    for (let i = 0; i < N; i++) {
      xs[i] = ox[i] = x;
      ys[i] = oy[i] = y + i * seg;
    }
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    const { ctx, w, h, dpr } = layer;
    const peg = [w * 0.24, h * 0.16];
    if (o.autoplay && !touched && !reduced) {
      // Carry the rope across, stop, and let the weight swing out.
      const c = t % 6;
      const k = c < 2.2 ? 0.5 - 0.5 * Math.cos((c / 2.2) * Math.PI) : 1;
      const back = c > 3.4 && c < 5.2 ? 0.5 - 0.5 * Math.cos(((c - 3.4) / 1.8) * Math.PI) : c >= 5.2 ? 1 : 0;
      tx = w * (0.25 + 0.5 * k - 0.5 * back);
      ty = h * (0.18 + 0.06 * Math.sin(k * Math.PI));
    } else if (!cur.showing()) {
      // Put down: hang it back on its peg.
      tx = peg[0];
      ty = peg[1];
    }
    // Wait for a real layout before simulating; a 1px canvas would clamp the rope into knots.
    if (w < 40 || h < 40) return true;
    if (ax < 0 || !Number.isFinite(xs[N - 1] + ys[N - 1])) {
      ax = tx;
      ay = ty;
      reset(ax, ay);
    }
    const sdt = reduced ? 0 : Math.min(dt, 1 / 40);
    ax += (tx - ax) * (reduced ? 1 : Math.min(1, sdt * 30));
    ay += (ty - ay) * (reduced ? 1 : Math.min(1, sdt * 30));
    if (reduced) {
      reset(ax, ay);
    } else if (sdt > 0) {
      const drag = 1 - o.air * 0.02;
      const g = 1500 * sdt * sdt;
      for (let i = 1; i < N; i++) {
        const vx = (xs[i] - ox[i]) * drag;
        const vy = (ys[i] - oy[i]) * drag;
        ox[i] = xs[i];
        oy[i] = ys[i];
        xs[i] += vx;
        ys[i] += vy + g;
      }
      xs[0] = ax;
      ys[0] = ay;
      const heavy = o.heft;
      for (let it = 0; it < 24; it++) {
        for (let i = 0; i < N - 1; i++) {
          const dx = xs[i + 1] - xs[i];
          const dy = ys[i + 1] - ys[i];
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (d - seg) / d;
          // Inverse masses: the pinned end never moves, the weight barely does.
          const wa = i === 0 ? 0 : 1;
          const wb = i + 1 === N - 1 ? 1 / heavy : 1;
          const s = wa + wb;
          xs[i] += dx * diff * (wa / s);
          ys[i] += dy * diff * (wa / s);
          xs[i + 1] -= dx * diff * (wb / s);
          ys[i + 1] -= dy * diff * (wb / s);
        }
        for (let i = 1; i < N; i++) {
          if (ys[i] > h - 14) ys[i] = h - 14;
          if (xs[i] < 6) xs[i] = 6;
          if (xs[i] > w - 6) xs[i] = w - 6;
        }
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(xs[0], ys[0]);
      for (let i = 1; i < N - 1; i++) ctx.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[i + 1]) / 2, (ys[i] + ys[i + 1]) / 2);
      ctx.lineTo(xs[N - 1], ys[N - 1]);
    };
    const bx = xs[N - 1];
    const by = ys[N - 1];
    const ang = Math.atan2(xs[N - 1] - xs[N - 2], ys[N - 1] - ys[N - 2]);
    // Soft cast shadows on the board (key light top-left).
    ctx.save();
    ctx.translate(9, 13);
    ctx.filter = "blur(3px)";
    ctx.strokeStyle = "rgba(40,24,8,0.28)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    path();
    ctx.stroke();
    ctx.fillStyle = "rgba(40,24,8,0.3)";
    ctx.beginPath();
    ctx.arc(bx, by + 18, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.filter = "none";

    // Hemp rope: dark core, fibre colour, twisted strands, top highlight.
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    path();
    ctx.strokeStyle = "rgba(" + Math.round(cr * 0.45) + "," + Math.round(cg * 0.4) + "," + Math.round(cb * 0.35) + ",1)";
    ctx.lineWidth = 6;
    ctx.stroke();
    path();
    ctx.strokeStyle = o.rope;
    ctx.lineWidth = 4.4;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < N - 1; i++) {
      const dx = xs[i + 1] - xs[i];
      const dy = ys[i + 1] - ys[i];
      const d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d;
      const ny = dx / d;
      for (let s = 0; s < Math.min(d, 60); s += 3.6) {
        const px = xs[i] + (dx / d) * s;
        const py = ys[i] + (dy / d) * s;
        ctx.moveTo(px + nx * 2 - (dx / d) * 1.6, py + ny * 2 - (dy / d) * 1.6);
        ctx.lineTo(px - nx * 2 + (dx / d) * 1.6, py - ny * 2 + (dy / d) * 1.6);
      }
    }
    ctx.strokeStyle = "rgba(" + Math.round(cr * 0.5) + "," + Math.round(cg * 0.42) + "," + Math.round(cb * 0.34) + ",0.75)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.save();
    ctx.translate(-0.8, -0.8);
    path();
    ctx.strokeStyle = "rgba(255,246,226,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // The weight.
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-ang);
    if (o.weight === "ball") {
      const g = ctx.createRadialGradient(-6, 4, 1, 0, 12, 16);
      g.addColorStop(0, "#8c8f94");
      g.addColorStop(0.35, "#3d4045");
      g.addColorStop(1, "#141518");
      ctx.fillStyle = "#2a2b2e";
      ctx.fillRect(-2.5, -1, 5, 5);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 15, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.ellipse(-5, 9, 4, 2.4, -0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const g = ctx.createLinearGradient(-10, 0, 10, 0);
      g.addColorStop(0, "#6b4a14");
      g.addColorStop(0.28, "#f3d38a");
      g.addColorStop(0.45, "#c99b40");
      g.addColorStop(1, "#4d3208");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.lineTo(4, 5);
      ctx.lineTo(10, 9);
      ctx.lineTo(10, 18);
      ctx.lineTo(0.8, 38);
      ctx.lineTo(-0.8, 38);
      ctx.lineTo(-10, 18);
      ctx.lineTo(-10, 9);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(60,36,4,0.55)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,240,200,0.6)";
      ctx.beginPath();
      ctx.moveTo(-10, 9.5);
      ctx.lineTo(10, 9.5);
      ctx.moveTo(-10, 17.5);
      ctx.lineTo(10, 17.5);
      ctx.stroke();
    }
    ctx.restore();
    // The hook ring at the pointer.
    ctx.strokeStyle = "#5d6168";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(xs[0], ys[0] - 4, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(xs[0], ys[0] - 4, 5, Math.PI * 1.1, Math.PI * 1.6);
    ctx.stroke();

    if (reduced) return false;
    let energy = 0;
    for (let i = 1; i < N; i++) energy += Math.abs(xs[i] - ox[i]) + Math.abs(ys[i] - oy[i]);
    still = energy < 0.4 && Math.abs(tx - ax) + Math.abs(ty - ay) < 0.4 ? still + dt : 0;
    return still < 0.6 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);
  return () => {
    loop.stop();
    layer.destroy();
    cur.destroy();
  };
}`;

const CSS = String.raw`.sig-rope { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; min-height: 320px; background-color: var(--rp-board); background-image: radial-gradient(circle at 50% 50%, var(--rp-hole) 0 2.6px, var(--rp-hole-rim) 3.2px, transparent 3.8px), radial-gradient(90% 80% at 15% 10%, rgba(255,250,236,.55), transparent 60%), linear-gradient(180deg, rgba(0,0,0,0), rgba(60,36,10,.22)); background-size: 26px 26px, 100% 100%, 100% 100%; background-position: 13px 13px, 0 0, 0 0; color: #2b1d0d; font-family: var(--font-sans, system-ui, sans-serif); }
.sig-rope::before { content: ""; position: absolute; inset: 0; opacity: .45; mix-blend-mode: multiply; pointer-events: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .12' numOctaves='3' seed='8'/%3E%3CfeColorMatrix values='0 0 0 0 .6 0 0 0 0 .45 0 0 0 0 .28 0 0 0 .45 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23w)'/%3E%3C/svg%3E"); }
.sig-rope__tag { position: absolute; right: 9%; bottom: 12%; padding: 10px 14px 11px; border-radius: 4px; background: linear-gradient(180deg, #f8f1e2, #eadfc8); box-shadow: 0 1px 0 rgba(255,255,255,.6) inset, 0 10px 18px -8px rgba(60,36,10,.55), 0 2px 3px rgba(60,36,10,.25); transform: rotate(2deg); font-size: 13px; line-height: 1.35; }
.sig-rope__tag strong { display: block; font-size: 15px; letter-spacing: -0.01em; }
.sig-rope__peg { position: absolute; left: calc(24% - 5px); top: calc(16% - 9px); width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #e9edf2, #7c828b 60%, #3c4047); box-shadow: 2px 4px 4px rgba(40,24,8,.4); }
.sig-rope-stage { display: grid; overflow: hidden; }
.sig-rope-stage > .sig-rope { position: absolute; inset: 0; min-height: 0; }
${CURSOR_CSS}`;

export const spec: SigSpec = {
  key: "rope",
  fn: "mountRope",
  component: "RopeCursor",
  title: "Rope cursor",
  kind: "surface",
  cursor: true,
  hint: "Swing the pointer and stop: the weight keeps going",
  helpers: ["reduced", "loop", "canvas", "rgb", "cursor"],
  engine: ENGINE,
  optionsType: "rope: string; weight: string; length: number; heft: number; air: number;",
  css: CSS,
  rootClass: "sig-rope",
  stageClass: "sig-rope-stage",
  vars: (v) => {
    const board = color(v, "board", "#d6b98c");
    return { "--rp-board": board, "--rp-hole": mix(board, -0.72), "--rp-hole-rim": mix(board, -0.25) };
  },
  options: (v) => ({
    rope: color(v, "rope", "#c8a676"),
    weight: str(v, "weight", "plumb"),
    length: num(v, "length", 150),
    heft: num(v, "heft", 6),
    air: num(v, "air", 0.2),
  }),
  inner: () =>
    `<span class="sig-rope__peg" aria-hidden="true"></span><p class="sig-rope__tag"><strong>Bench 3, wall rack</strong>Plumb line, hemp, 1.5 m. Return to the peg.</p>`,
};

export const entry: LibraryEntry = {
  key: "rope",
  name: "Rope cursor",
  group: "cursor",
  summary: "A hemp rope hangs from your pointer with a brass plumb bob that swings, overshoots and settles with real momentum.",
  description:
    "Your pointer becomes a small steel ring with a length of twisted hemp rope hanging from it, and a weight at the end: a turned brass plumb bob or a cast-iron ball. The rope is a Verlet chain with a heavy last link, so it lags behind fast moves, whips round corners and keeps swinging after you stop, slowly settling under air drag.\n\nIt casts a soft shadow on the pegboard behind it, the strands twist along its length and the bob is shaded like turned metal. The weight rests on the floor of the container instead of falling through it. When your pointer leaves, the rope is hung back on its peg.\n\nIt wraps any content. Scoped to the container by default; pass pageWide to hang it from the page cursor.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy rope.tsx into your components folder.", "Wrap a section: <RopeCursor style={{ height: 480 }}>...</RopeCursor>, or add pageWide for the whole page."],
  usage: `<RopeCursor style={{ height: 480 }}>
  <YourWorkshopPage />
</RopeCursor>`,
  accessibility:
    "Decorative only: the canvas is aria-hidden and ignores pointer events. The native cursor is hidden only for a mouse with motion allowed; touch input and any key press restore it. With prefers-reduced-motion the rope hangs straight with no simulation and the native cursor stays.",
  browserNotes: "Canvas 2D; shadows use the canvas filter property (Safari draws them without blur). The loop sleeps once the rope is at rest.",
  tags: ["cursor", "rope", "physics", "verlet", "pendulum", "signature"],
  tier: "premium",
  price: { amountMinor: 1100, currency: "USD" },
  tone: "light",
};
