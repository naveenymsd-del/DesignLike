import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Pour mercury", maxLength: 22 },
  { name: "tint", label: "Metal tint", type: "color", default: "#dfe6ee" },
  {
    name: "env",
    label: "Reflected room",
    type: "select",
    options: [
      { value: "studio", label: "Photo studio" },
      { value: "sunset", label: "Sunset window" },
      { value: "night", label: "Lamplit study" },
    ],
    default: "studio",
  },
  { name: "reach", label: "Reach toward pointer", type: "range", min: 0, max: 40, step: 1, default: 24, unit: "px" },
  { name: "viscosity", label: "Viscosity", type: "range", min: 0.4, max: 2, step: 0.1, default: 1 },
  { name: "droplets", label: "Droplets on click", type: "range", min: 3, max: 12, step: 1, default: 8 },
  { name: "text", label: "Engraving colour", type: "color", default: "#1a1f26" },
];

const ENGINE = String.raw`function mountMercury(root/*@: HTMLElement*/, o/*@: MercuryButtonOptions*/)/*@: () => void*/ {
  /*@type Drop = { x: number; y: number; vx: number; vy: number; r: number; ax: number; ay: number; age: number };*/
  const PAD = 70;
  const reduced = sigReduced();
  const [tr, tg, tb] = sigRgb(o.tint);
  // Environment: vertical bands of the reflected room, sampled by the reflection vector.
  const ENVS/*@: Record<string, number[][]>*/ = {
    studio: [[-1, 255, 255, 255], [-0.55, 238, 242, 247], [-0.2, 198, 206, 216], [0.14, 150, 158, 170], [0.32, 34, 38, 46], [0.48, 70, 76, 84], [0.78, 156, 162, 170], [1, 226, 230, 236]],
    sunset: [[-1, 255, 248, 232], [-0.55, 255, 222, 182], [-0.2, 244, 172, 128], [0.14, 196, 112, 104], [0.32, 40, 24, 36], [0.48, 76, 50, 62], [0.78, 176, 126, 114], [1, 246, 214, 184]],
    night: [[-1, 240, 236, 226], [-0.55, 214, 196, 160], [-0.2, 120, 128, 150], [0.14, 70, 78, 100], [0.32, 14, 16, 22], [0.48, 40, 44, 56], [0.78, 190, 150, 96], [1, 236, 206, 150]],
  };
  const env = ENVS[o.env] || ENVS.studio;
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const y = (i / 255) * 2 - 1;
    let k = 0;
    while (k < env.length - 2 && y > env[k + 1][0]) k++;
    const a = env[k];
    const b = env[k + 1];
    const f = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
    const s = f * f * (3 - 2 * f);
    lut[i * 3] = ((a[1] + (b[1] - a[1]) * s) * tr) / 255;
    lut[i * 3 + 1] = ((a[2] + (b[2] - a[2]) * s) * tg) / 255;
    lut[i * 3 + 2] = ((a[3] + (b[3] - a[3]) * s) * tb) / 255;
  }

  let w = 0;
  let h = 0;
  let cell = 2;
  let gw = 0;
  let gh = 0;
  let field = new Float32Array(0);
  let img/*@: ImageData | null*/ = null;
  const off = document.createElement("canvas");
  const octx = off.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const layer = sigCanvas(root, "sig-hg__metal", o.maxDpr, () => {
    size();
    loop.kick();
  });
  function size() {
    w = root.clientWidth;
    h = root.clientHeight;
    cell = layer.w * layer.h > 200000 ? 2.5 : 2;
    gw = Math.ceil(layer.w / cell);
    gh = Math.ceil(layer.h / cell);
    field = new Float32Array(gw * gh);
    off.width = gw;
    off.height = gh;
    img = octx.createImageData(gw, gh);
  }

  // Liquid state.
  const blob = { x: 0, y: 0, vx: 0, vy: 0, r: 0 };
  const inner = [0, 1, 2].map((i) => ({ phase: i * 2.1, x: 0, y: 0 }));
  const drops/*@: Drop[]*/ = [];
  let mass = 1;
  let hot = false;
  let tx = 0;
  let ty = 0;
  let lightX = 0.3;
  let lightY = 0.1;
  let touched = false;
  let demoPrev = 0;

  function split() {
    if (reduced) return;
    const cx = PAD + w / 2;
    const cy = PAD + h / 2;
    const n = Math.round(o.droplets);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const sp = 220 + Math.random() * 200;
      const r = h * (0.1 + Math.random() * 0.09);
      const ax = cx + (Math.random() - 0.5) * (w - h) * 0.9;
      drops.push({ x: blob.x || cx, y: blob.y || cy, vx: Math.cos(a) * sp * 1.4, vy: Math.sin(a) * sp, r, ax, ay: cy, age: 0 });
    }
    mass = 0.78;
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    const { ctx, dpr } = layer;
    if (!gw || root.clientWidth !== w || root.clientHeight !== h) size();
    if (!img) return true;
    const cx = PAD + w / 2;
    const cy = PAD + h / 2;
    const R = h / 2;
    const x0 = PAD + R;
    const x1 = PAD + w - R;

    if (o.autoplay && !touched && !reduced) {
      const c = t % 6;
      hot = c > 0.5 && c < 5.4;
      const k = Math.min(1, Math.max(0, (c - 0.5) / 3.2));
      tx = PAD + w * (0.08 + 0.84 * (0.5 - 0.5 * Math.cos(k * Math.PI)));
      ty = PAD + h * (0.5 + 0.75 * Math.sin(c * 2.1));
      if (demoPrev < 3.9 && c >= 3.9) split();
      demoPrev = c;
    }

    // The pointer blob: clamp the target so the metal reaches out but never tears.
    const along = Math.max(x0, Math.min(x1, tx));
    let dx = tx - along;
    let dy = ty - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const lim = R * 0.62 + o.reach;
    if (dist > lim) {
      dx = (dx / dist) * lim;
      dy = (dy / dist) * lim;
    }
    const gx = hot ? along + dx : cx;
    const gy = hot ? cy + dy : cy;
    const gr = hot ? R * 0.5 : R * 0.3;
    const stiff = 120 / o.viscosity;
    const damp = Math.pow(0.004 * o.viscosity, dt);
    if (reduced || dt === 0 || blob.r === 0) {
      blob.x = gx;
      blob.y = gy;
      blob.r = gr;
    } else {
      blob.vx = (blob.vx + (gx - blob.x) * stiff * dt) * damp;
      blob.vy = (blob.vy + (gy - blob.y) * stiff * dt) * damp;
      blob.x += blob.vx * dt;
      blob.y += blob.vy * dt;
      blob.r += (gr - blob.r) * Math.min(1, dt * 5);
    }
    lightX += ((hot ? (tx - PAD) / w : 0.3) - lightX) * Math.min(1, dt * 4);
    lightY += ((hot ? (ty - PAD) / h : 0.1) - lightY) * Math.min(1, dt * 4);
    mass += (1 - mass) * Math.min(1, dt * (drops.length ? 0.6 : 3));
    const tt = reduced ? 0 : t;
    for (const b of inner) {
      b.x = cx + Math.sin(tt * 0.7 + b.phase) * (w / 2 - R) * 0.9;
      b.y = cy + Math.sin(tt * 1.3 + b.phase * 1.7) * R * 0.32;
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.age += dt;
      const pull = d.age < 0.35 ? 0 : 60 / o.viscosity;
      d.vx = (d.vx + (d.ax - d.x) * pull * dt) * Math.pow(0.02, dt);
      d.vy = (d.vy + (d.ay - d.y) * pull * dt) * Math.pow(0.02, dt);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.age > 0.6 && Math.hypot(d.x - d.ax, d.y - d.ay) < R * 0.4) drops.splice(i, 1);
    }

    // Field: capsule body + pointer blob + inner currents + droplets.
    const Rb = R * (0.93 + 0.07 * mass) * (1 + (reduced ? 0 : Math.sin(tt * 2.3) * 0.012));
    const R2 = Rb * Rb;
    const br2 = blob.r * blob.r * 0.9;
    const ir2 = (R * 0.42) * (R * 0.42);
    for (let j = 0; j < gh; j++) {
      const y = (j + 0.5) * cell;
      for (let i = 0; i < gw; i++) {
        const x = (i + 0.5) * cell;
        const ax = Math.max(x0, Math.min(x1, x));
        let d2 = (x - ax) * (x - ax) + (y - cy) * (y - cy);
        let f = R2 / Math.max(d2, 1);
        d2 = (x - blob.x) * (x - blob.x) + (y - blob.y) * (y - blob.y);
        f += br2 / Math.max(d2, 1);
        for (let k = 0; k < 3; k++) {
          const b = inner[k];
          d2 = (x - b.x) * (x - b.x) + (y - b.y) * (y - b.y);
          f += (ir2 / Math.max(d2, 1)) * 0.35;
        }
        for (let k = 0; k < drops.length; k++) {
          const d = drops[k];
          d2 = (x - d.x) * (x - d.x) + (y - d.y) * (y - d.y);
          f += (d.r * d.r) / Math.max(d2, 1);
        }
        field[j * gw + i] = f;
      }
    }

    // Shade: normal from the field gradient, reflect into the room, add a pointer key light.
    const data = img.data;
    const lx = (lightX - 0.5) * 1.4;
    const ly = (lightY - 0.5) * 1.4 - 0.5;
    const ll = Math.hypot(lx, ly, 1);
    const Lx = lx / ll;
    const Ly = ly / ll;
    const Lz = 1 / ll;
    const TH = 1.25;
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const idx = j * gw + i;
        const f = field[idx];
        const p = idx * 4;
        if (f < 0.9) {
          data[p + 3] = 0;
          continue;
        }
        const fl = field[j * gw + Math.max(0, i - 1)];
        const fr = field[j * gw + Math.min(gw - 1, i + 1)];
        const fu = field[Math.max(0, j - 1) * gw + i];
        const fd = field[Math.min(gh - 1, j + 1) * gw + i];
        let gxv = fl - fr;
        let gyv = fu - fd;
        const gl = Math.hypot(gxv, gyv) || 1;
        gxv /= gl;
        gyv /= gl;
        // 1/sqrt(f) is the normalised distance to the surface axis: a cylinder profile, flattened a little like a pooled liquid.
        const q = Math.min(1, 1 / Math.sqrt(f));
        const tilt = Math.pow(q, TH);
        const s = Math.sqrt(Math.max(0, 1 - tilt * tilt));
        const nx = gxv * tilt;
        const ny = gyv * tilt;
        const nz = s;
        // Reflection of a straight-on view ray.
        const ry = 2 * nz * ny;
        const rx = 2 * nz * nx;
        let k = Math.round(((Math.max(-1, Math.min(1, ry + rx * 0.08)) + 1) / 2) * 255);
        k = k < 0 ? 0 : k > 255 ? 255 : k;
        let r = lut[k * 3];
        let g = lut[k * 3 + 1];
        let b = lut[k * 3 + 2];
        // Softbox windows in the upper reflection.
        if (ry < -0.35 && rx > -0.55 && rx < -0.15) {
          r += 40;
          g += 40;
          b += 40;
        }
        // Key light (Blinn-Phong with the view straight on).
        const hx = Lx;
        const hy = Ly;
        const hz = Lz + 1;
        const hl = Math.hypot(hx, hy, hz);
        const spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 60) * 255;
        r += spec;
        g += spec;
        b += spec;
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
        data[p + 3] = Math.min(1, (f - 0.9) / 0.2) * 255;
      }
    }
    octx.putImageData(img, 0, 0);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, layer.w, layer.h);
    // Contact shadow on the floor.
    const sh = ctx.createRadialGradient(cx, cy + R * 1.05, 0, cx, cy + R * 1.05, w * 0.55);
    sh.addColorStop(0, "rgba(0,0,0,0.5)");
    sh.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.translate(cx, cy + R * 1.05);
    ctx.scale(1, 0.16);
    ctx.translate(-cx, -(cy + R * 1.05));
    ctx.fillStyle = sh;
    ctx.fillRect(0, 0, layer.w, layer.h);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, gw * cell, gh * cell);

    root.style.setProperty("--hg-split", (1 - mass).toFixed(3));
    if (reduced) return false;
    return true;
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    tx = e.clientX - r.left + PAD;
    ty = e.clientY - r.top + PAD;
    hot = true;
    loop.kick();
  };
  const leave = () => {
    hot = false;
    loop.kick();
  };
  const click = () => {
    touched = true;
    split();
  };
  const focus = () => {
    if (!root.matches(":focus-visible")) return;
    touched = true;
    hot = true;
    tx = PAD + w / 2;
    ty = PAD + h * 0.2;
    loop.kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerenter", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", leave);
  return () => {
    loop.stop();
    layer.destroy();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerenter", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
  };
}`;

const CSS = String.raw`.sig-hg { --hg-split: 0; position: relative; isolation: isolate; display: inline-grid; place-items: center; width: 300px; height: 86px; padding: 0 34px; border: 0; border-radius: 43px; background: transparent; cursor: pointer; color: var(--hg-text); font: 700 20px/1 var(--font-display, system-ui, sans-serif); letter-spacing: -0.01em; -webkit-tap-highlight-color: transparent; }
.sig-hg:focus-visible { outline: 2px solid var(--hg-ring); outline-offset: 8px; }
.sig-hg__metal { position: absolute; z-index: 0; left: -70px; top: -70px; width: calc(100% + 140px); height: calc(100% + 140px); pointer-events: none; }
.sig-hg__label { position: relative; z-index: 1; white-space: nowrap; text-shadow: 0 1px 0 rgba(255,255,255,.55), 0 -1px 0 rgba(0,0,0,.25); opacity: calc(1 - var(--hg-split) * 2.4); transform: scale(calc(1 - var(--hg-split) * .3)); }
.sig-hg-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(80% 70% at 20% 8%, var(--hg-room-hi), transparent 60%), linear-gradient(180deg, var(--hg-room) 0%, var(--hg-room-lo) 100%); }`;

const ROOMS: Record<string, [string, string, string, string]> = {
  studio: ["#d9dbde", "#a9adb3", "#b9bdc2", "rgba(255,255,255,0.75)"],
  sunset: ["#e9d5c4", "#b7917b", "#c9a58e", "rgba(255,236,214,0.8)"],
  night: ["#2b3140", "#12151d", "#1c212c", "rgba(150,170,210,0.25)"],
};

export const spec: SigSpec = {
  key: "mercury",
  fn: "mountMercury",
  component: "MercuryButton",
  title: "Mercury button",
  kind: "button",
  hint: "Move across the metal, click to scatter it into droplets",
  helpers: ["reduced", "loop", "canvas", "rgb"],
  engine: ENGINE,
  optionsType: "tint: string; env: string; reach: number; viscosity: number; droplets: number;",
  css: CSS,
  rootClass: "sig-hg",
  stageClass: "sig-hg-stage",
  vars: (v) => {
    const room = ROOMS[str(v, "env", "studio")] ?? ROOMS.studio;
    const text = color(v, "text", "#1a1f26");
    return {
      "--hg-text": text,
      "--hg-ring": mix(text, 0.1),
      "--hg-room": room[0],
      "--hg-room-lo": room[1],
      "--hg-floor": blend(room[2], text, 0.1),
      "--hg-room-hi": room[3],
      "--hg-shadow": alpha(text, 0.4),
    };
  },
  options: (v) => ({
    tint: color(v, "tint", "#dfe6ee"),
    env: str(v, "env", "studio"),
    reach: num(v, "reach", 24),
    viscosity: num(v, "viscosity", 1),
    droplets: num(v, "droplets", 8),
  }),
  label: (v) => str(v, "label", "Pour mercury") || "Pour mercury",
  inner: (_v, label) => `<span class="sig-hg__label">${label}</span>`,
};

export const entry: LibraryEntry = {
  key: "mercury",
  name: "Mercury button",
  group: "button",
  summary: "A pill of liquid metal that pools toward your pointer, reflects a real room, and bursts into droplets that roll back together when clicked.",
  description:
    "The button is a puddle of mercury held in a pill shape by surface tension. It is not a gradient: every pixel is shaded from a metaball field, its normal reflected into a small environment (a photo studio, a sunset window or a lamplit study) and lit by a key light that follows your pointer. You get the dark horizon line, bright softbox windows and hard specular glints of real chrome.\n\nMove near it and the metal reaches toward the pointer, stretching up to a set distance before it would tear. Click and it splits into droplets that fly apart, slow down and are pulled back by surface tension until they merge into the pool again. The label is an engraving that fades while the metal is scattered.\n\nThe field is evaluated on a coarse grid and upscaled with smoothing, so it costs very little even on phones. It is a native <button>.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy mercury.tsx into your components folder.", "Use <MercuryButton label=\"Pour mercury\" onClick={...} /> like any button. Leave about 70px of room around it for droplets."],
  usage: `<MercuryButtonStage>
  <MercuryButton label="Pour mercury" onClick={submit} />
</MercuryButtonStage>`,
  accessibility:
    "A real <button> with a text label and a visible focus ring. Keyboard focus makes the metal reach toward the label and Enter or Space splits it through the normal click event. The canvas is aria-hidden. With prefers-reduced-motion the metal is drawn once, without wobble or droplets.",
  browserNotes: "Canvas 2D with per-pixel shading on a coarse grid (about 20k cells). Works in all evergreen browsers.",
  tags: ["button", "liquid-metal", "chrome", "metaball", "canvas", "signature"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
  featured: true,
};
