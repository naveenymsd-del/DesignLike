import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num } from "@/library/entries/_shared";
import { CURSOR_CSS, generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "ink", label: "Ink", type: "color", default: "#1c2233" },
  { name: "bloom", label: "Thin-ink bloom", type: "color", default: "#3f5a9e" },
  { name: "paper", label: "Paper", type: "color", default: "#efe8da" },
  { name: "swirl", label: "Swirl", type: "range", min: 0, max: 3, step: 0.1, default: 1.4 },
  { name: "load", label: "Ink load", type: "range", min: 0.3, max: 2, step: 0.1, default: 1 },
  { name: "fade", label: "Drying time", type: "range", min: 2, max: 20, step: 1, default: 8, unit: "s" },
];

const ENGINE = String.raw`function mountCometInk(root/*@: HTMLElement*/, o/*@: CometInkCursorOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const [ir, ig, ib] = sigRgb(o.ink);
  const [lr, lg, lb] = sigRgb(o.bloom);
  let px = -1;
  let py = -1;
  let lx = -1;
  let ly = -1;
  let touched = false;
  let active = false;
  let idle = 0;
  const cur = sigCursor(root, o.pageWide, (x, y) => {
    touched = true;
    active = true;
    px = x;
    py = y;
    loop.kick();
  }, () => {
    active = false;
    lx = -1;
    loop.kick();
  });
  cur.layer.style.zIndex = "0";
  const layer = sigCanvas(cur.layer, "sig-ink__fluid", o.maxDpr, () => {
    setup();
    loop.kick();
  });
  layer.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
  const nib = document.createElement("div");
  nib.className = "sig-ink__nib";
  cur.layer.appendChild(nib);

  // Stable-fluids grid (Stam 1999) at a coarse resolution, upscaled with smoothing.
  let gw = 0;
  let gh = 0;
  let W = 0;
  let cell = 8;
  let u = new Float32Array(0);
  let v = new Float32Array(0);
  let u0 = new Float32Array(0);
  let v0 = new Float32Array(0);
  let d = new Float32Array(0);
  let d0 = new Float32Array(0);
  let p = new Float32Array(0);
  let dv = new Float32Array(0);
  let cw = new Float32Array(0);
  const off = document.createElement("canvas");
  const octx = off.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  let img/*@: ImageData | null*/ = null;
  function setup() {
    cell = Math.max(5, Math.sqrt((layer.w * layer.h) / 11000));
    gw = Math.max(8, Math.round(layer.w / cell));
    gh = Math.max(8, Math.round(layer.h / cell));
    W = gw + 2;
    const n = W * (gh + 2);
    u = new Float32Array(n);
    v = new Float32Array(n);
    u0 = new Float32Array(n);
    v0 = new Float32Array(n);
    d = new Float32Array(n);
    d0 = new Float32Array(n);
    p = new Float32Array(n);
    dv = new Float32Array(n);
    cw = new Float32Array(n);
    off.width = gw;
    off.height = gh;
    img = octx.createImageData(gw, gh);
  }
  function bounds(x/*@: Float32Array*/, mode/*@: number*/) {
    for (let i = 1; i <= gw; i++) {
      x[i] = mode === 2 ? -x[i + W] : x[i + W];
      x[i + W * (gh + 1)] = mode === 2 ? -x[i + W * gh] : x[i + W * gh];
    }
    for (let j = 1; j <= gh; j++) {
      x[W * j] = mode === 1 ? -x[1 + W * j] : x[1 + W * j];
      x[gw + 1 + W * j] = mode === 1 ? -x[gw + W * j] : x[gw + W * j];
    }
  }
  function advect(dst/*@: Float32Array*/, src/*@: Float32Array*/, uu/*@: Float32Array*/, vv/*@: Float32Array*/, dt/*@: number*/, mode/*@: number*/) {
    for (let j = 1; j <= gh; j++) {
      for (let i = 1; i <= gw; i++) {
        const k = i + W * j;
        let x = i - dt * uu[k];
        let y = j - dt * vv[k];
        x = x < 0.5 ? 0.5 : x > gw + 0.5 ? gw + 0.5 : x;
        y = y < 0.5 ? 0.5 : y > gh + 0.5 ? gh + 0.5 : y;
        const i0 = Math.floor(x);
        const j0 = Math.floor(y);
        const s1 = x - i0;
        const t1 = y - j0;
        const a = i0 + W * j0;
        dst[k] = (1 - s1) * ((1 - t1) * src[a] + t1 * src[a + W]) + s1 * ((1 - t1) * src[a + 1] + t1 * src[a + 1 + W]);
      }
    }
    bounds(dst, mode);
  }
  function project() {
    for (let j = 1; j <= gh; j++) {
      for (let i = 1; i <= gw; i++) {
        const k = i + W * j;
        dv[k] = -0.5 * (u[k + 1] - u[k - 1] + v[k + W] - v[k - W]);
        p[k] = 0;
      }
    }
    bounds(dv, 0);
    bounds(p, 0);
    for (let it = 0; it < 16; it++) {
      for (let j = 1; j <= gh; j++) {
        for (let i = 1; i <= gw; i++) {
          const k = i + W * j;
          p[k] = (dv[k] + p[k - 1] + p[k + 1] + p[k - W] + p[k + W]) / 4;
        }
      }
      bounds(p, 0);
    }
    for (let j = 1; j <= gh; j++) {
      for (let i = 1; i <= gw; i++) {
        const k = i + W * j;
        u[k] -= 0.5 * (p[k + 1] - p[k - 1]);
        v[k] -= 0.5 * (p[k + W] - p[k - W]);
      }
    }
    bounds(u, 1);
    bounds(v, 2);
  }
  function vorticity(dt/*@: number*/) {
    if (o.swirl <= 0) return;
    for (let j = 1; j <= gh; j++) for (let i = 1; i <= gw; i++) {
      const k = i + W * j;
      cw[k] = 0.5 * (v[k + 1] - v[k - 1] - (u[k + W] - u[k - W]));
    }
    for (let j = 2; j < gh; j++) for (let i = 2; i < gw; i++) {
      const k = i + W * j;
      let nx = 0.5 * (Math.abs(cw[k + 1]) - Math.abs(cw[k - 1]));
      let ny = 0.5 * (Math.abs(cw[k + W]) - Math.abs(cw[k - W]));
      const l = Math.hypot(nx, ny) + 1e-5;
      nx /= l;
      ny /= l;
      u[k] += ny * cw[k] * o.swirl * dt * 6;
      v[k] -= nx * cw[k] * o.swirl * dt * 6;
    }
  }
  function splat(x/*@: number*/, y/*@: number*/, fx/*@: number*/, fy/*@: number*/, amount/*@: number*/) {
    const ci = x / cell + 0.5;
    const cj = y / cell + 0.5;
    const rad = 2.6;
    for (let j = Math.max(1, Math.floor(cj - rad * 2)); j <= Math.min(gh, Math.ceil(cj + rad * 2)); j++) {
      for (let i = Math.max(1, Math.floor(ci - rad * 2)); i <= Math.min(gw, Math.ceil(ci + rad * 2)); i++) {
        const k = i + W * j;
        const wgt = Math.exp(-((i - ci) * (i - ci) + (j - cj) * (j - cj)) / (rad * rad));
        u[k] += fx * wgt;
        v[k] += fy * wgt;
        d[k] = Math.min(3, d[k] + amount * wgt);
      }
    }
  }

  let mass = 0;
  let demoX = 0;
  let demoY = 0;
  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (!img || gw === 0) setup();
    if (!img) return true;
    const w = layer.w;
    const h = layer.h;
    if (o.autoplay && !touched && !reduced) {
      // A calligrapher's loop: a slow figure-eight with a lift every few seconds.
      const c = t % 7;
      active = c < 5.6;
      demoX = w * (0.5 + 0.34 * Math.sin(t * 0.9));
      demoY = h * (0.5 + 0.26 * Math.sin(t * 1.8));
      px = demoX;
      py = demoY;
      if (!active) lx = -1;
    }
    const step = Math.min(dt, 1 / 30);
    if (active && px >= 0 && step > 0) {
      if (lx < 0) {
        lx = px;
        ly = py;
      }
      const dx = px - lx;
      const dy = py - ly;
      const dist = Math.hypot(dx, dy);
      const n = Math.max(1, Math.ceil(dist / (cell * 1.2)));
      for (let s = 1; s <= n; s++) {
        const k = s / n;
        splat(lx + dx * k, ly + dy * k, (dx / cell / step / n) * 0.9, (dy / cell / step / n) * 0.9, (0.1 + Math.min(0.5, dist / 60)) * o.load / n + 0.04 * o.load);
      }
      lx = px;
      ly = py;
    }
    if (!reduced && step > 0) {
      vorticity(step);
      u0.set(u);
      v0.set(v);
      advect(u, u0, u0, v0, step, 1);
      advect(v, v0, u0, v0, step, 2);
      project();
      d0.set(d);
      advect(d, d0, u, v, step, 0);
      const keepV = Math.pow(0.35, step);
      const keepD = Math.pow(0.02, step / o.fade);
      mass = 0;
      for (let k = 0; k < d.length; k++) {
        u[k] *= keepV;
        v[k] *= keepV;
        d[k] *= keepD;
        mass += d[k];
      }
    }
    // Shade: dense ink is the ink colour, thin washes bloom toward the second hue.
    const data = img.data;
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const k = i + 1 + W * (j + 1);
        const q = d[k];
        const a = q <= 0 ? 0 : 1 - Math.exp(-q * 1.6);
        const thin = Math.min(1, q * 1.4);
        const o4 = (i + j * gw) * 4;
        data[o4] = lr + (ir - lr) * thin;
        data[o4 + 1] = lg + (ig - lg) * thin;
        data[o4 + 2] = lb + (ib - lb) * thin;
        data[o4 + 3] = Math.min(235, a * 255);
      }
    }
    octx.putImageData(img, 0, 0);
    const { ctx, dpr } = layer;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, w, h);

    const show = active && px >= 0 && !reduced;
    nib.style.opacity = show ? "1" : "0";
    if (show) nib.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)";
    if (reduced) return false;
    idle = active ? 0 : idle + dt;
    return mass > 0.5 || active || idle < 0.5 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);
  return () => {
    loop.stop();
    layer.destroy();
    nib.remove();
    cur.destroy();
  };
}`;

const CSS = String.raw`.sig-ink { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; min-height: 320px; background: radial-gradient(90% 80% at 25% 15%, var(--ik-paper-hi), var(--ik-paper) 60%, var(--ik-paper-lo)); color: var(--ik-ink); font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
.sig-ink::before { content: ""; position: absolute; inset: 0; z-index: 1; opacity: .5; mix-blend-mode: multiply; pointer-events: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02 .9' numOctaves='2' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .48 0 0 0 0 .38 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23f)'/%3E%3C/svg%3E"); }
.sig-ink__fluid { pointer-events: none; }
.sig-ink__nib { position: absolute; left: -7px; top: -7px; width: 14px; height: 14px; border-radius: 50% 50% 50% 8%; transform-origin: 7px 7px; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.65), transparent 32%), var(--ik-ink); box-shadow: 0 2px 4px rgba(0,0,0,.25); opacity: 0; transition: opacity .25s; pointer-events: none; }
.sig-ink__copy { position: absolute; z-index: 2; left: 8%; bottom: 10%; max-width: 280px; pointer-events: none; }
.sig-ink__copy p { margin: 0; font-size: 22px; line-height: 1.2; letter-spacing: -0.01em; }
.sig-ink__copy small { display: block; margin-top: 8px; font-size: 13px; opacity: .7; }
.sig-ink__seal { position: absolute; z-index: 2; right: 8%; top: 12%; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 6px; background: var(--ik-seal); color: var(--ik-paper); font-size: 13px; line-height: 1.05; text-align: center; transform: rotate(-4deg); box-shadow: inset 0 0 0 2px var(--ik-paper), inset 0 0 0 3px var(--ik-seal); opacity: .9; }
.sig-ink-stage { display: grid; overflow: hidden; }
.sig-ink-stage > .sig-ink { position: absolute; inset: 0; min-height: 0; }
${CURSOR_CSS}`;

export const spec: SigSpec = {
  key: "comet-ink",
  fn: "mountCometInk",
  component: "CometInkCursor",
  title: "Comet ink cursor",
  kind: "surface",
  cursor: true,
  hint: "Draw slowly and watch the ink curl and spread in the water",
  helpers: ["reduced", "loop", "canvas", "rgb", "cursor"],
  engine: ENGINE,
  optionsType: "ink: string; bloom: string; swirl: number; load: number; fade: number;",
  css: CSS,
  rootClass: "sig-ink",
  stageClass: "sig-ink-stage",
  vars: (v) => {
    const paper = color(v, "paper", "#efe8da");
    return {
      "--ik-paper": paper,
      "--ik-paper-hi": mix(paper, 0.45),
      "--ik-paper-lo": mix(paper, -0.1),
      "--ik-ink": color(v, "ink", "#1c2233"),
      "--ik-seal": blend("#b5362b", paper, 0.05),
    };
  },
  options: (v) => ({
    ink: color(v, "ink", "#1c2233"),
    bloom: color(v, "bloom", "#3f5a9e"),
    swirl: num(v, "swirl", 1.4),
    load: num(v, "load", 1),
    fade: num(v, "fade", 8),
  }),
  inner: () =>
    `<div class="sig-ink__copy" aria-hidden="true"><p>One drop of ink, a bowl of still water.</p><small>Move slowly. Ink remembers.</small></div><span class="sig-ink__seal" aria-hidden="true">墨</span>`,
};

export const entry: LibraryEntry = {
  key: "comet-ink",
  name: "Comet ink cursor",
  group: "cursor",
  summary: "A drop of ink trails your pointer through still water: it curls into eddies, blooms into a pale wash and slowly dries away.",
  description:
    "Your pointer becomes a loaded nib dragged through a bowl of water. Behind it a comet of ink spreads the way real ink does: a dense dark head, then feathered eddies that curl off the trail and thin out into a pale, bluish wash before they dry away.\n\nUnder the hood is a small stable-fluids solver (semi-Lagrangian advection, pressure projection and vorticity confinement) running on a coarse grid and upscaled with smoothing, so it costs very little. Fast strokes push the water harder and throw wider curls; slow strokes leave a tight, dense line.\n\nThe ink sits beneath your content, so text stays crisp on top. It is scoped to its container by default; pass pageWide to ink the whole page.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy comet-ink.tsx into your components folder.", "Wrap a section: <CometInkCursor style={{ height: 520 }}>...</CometInkCursor>. Add pageWide to ink the whole page."],
  usage: `<CometInkCursor style={{ height: 520 }}>
  <YourHeroCopy />
</CometInkCursor>`,
  accessibility:
    "Purely decorative: the canvas and nib are aria-hidden and ignore pointer events, so content stays fully usable. The native cursor is hidden only for a mouse with motion allowed; touch input and any key press restore it. With prefers-reduced-motion the simulation does not run and the native cursor stays.",
  browserNotes: "Canvas 2D; the fluid runs on roughly 11k cells per frame and sleeps once the ink has dried. Works in all evergreen browsers.",
  tags: ["cursor", "ink", "fluid", "trail", "canvas", "signature"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "light",
  featured: true,
};
