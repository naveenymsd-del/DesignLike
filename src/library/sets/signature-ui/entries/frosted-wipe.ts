import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "caption", label: "Caption", type: "text", default: "Rua das Flores, 7:40 am", maxLength: 40 },
  { name: "fog", label: "Fog density", type: "range", min: 0.4, max: 1, step: 0.05, default: 0.82 },
  { name: "brush", label: "Finger size", type: "range", min: 14, max: 60, step: 2, default: 30, unit: "px" },
  { name: "refog", label: "Re-fog time", type: "range", min: 2, max: 14, step: 0.5, default: 6, unit: "s" },
  { name: "tint", label: "Fog tint", type: "color", default: "#eef2f2" },
  { name: "drops", label: "Running droplets", type: "toggle", default: true },
  { name: "src", label: "Image URL (empty = painted street)", type: "text", default: "", maxLength: 300 },
];

const ENGINE = String.raw`function mountFrostedWipe(root/*@: HTMLElement*/, o/*@: FrostedWipeOptions*/)/*@: () => void*/ {
  /*@type Drop = { x: number; y: number; r: number; vy: number; stick: number; life: number };*/
  const reduced = sigReduced();
  const [fr, fg, fb] = sigRgb(o.tint);
  const scene = document.createElement("canvas");
  const sctx = scene.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const blurred = document.createElement("canvas");
  const bctx = blurred.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const fog = document.createElement("canvas");
  const fctx = fog.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const MS = 4;
  let photo/*@: HTMLImageElement | null*/ = null;
  const drops/*@: Drop[]*/ = [];
  let lastX = -1;
  let lastY = -1;
  let px = -1;
  let py = -1;
  let wiping = false;
  let touched = false;
  let lastWipe = -100;
  let now = 0;
  let demoPrev = 0;

  const layer = sigCanvas(root, "sig-fw__glass", o.maxDpr, () => {
    paintScene();
    resetFog();
    loop.kick();
  });

  function paintScene() {
    const w = layer.w;
    const h = layer.h;
    scene.width = w;
    scene.height = h;
    const c = sctx;
    if (photo && photo.naturalWidth) {
      const s = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
      const iw = photo.naturalWidth * s;
      const ih = photo.naturalHeight * s;
      c.drawImage(photo, (w - iw) / 2, (h - ih) / 2, iw, ih);
    } else {
      const r = sigRand(21);
      // Morning sky with the sun low on the right.
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#9fc3d8");
      sky.addColorStop(0.55, "#e9e1cf");
      sky.addColorStop(1, "#f2d6b0");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      const sun = c.createRadialGradient(w * 0.8, h * 0.22, 0, w * 0.8, h * 0.22, w * 0.45);
      sun.addColorStop(0, "rgba(255,246,220,0.95)");
      sun.addColorStop(0.2, "rgba(255,226,170,0.5)");
      sun.addColorStop(1, "rgba(255,226,170,0)");
      c.fillStyle = sun;
      c.fillRect(0, 0, w, h);
      // Facades across the street: pastel plaster, tall windows, iron balconies.
      const cols = ["#d9876a", "#e8c27a", "#a9b89a", "#e6d3bd", "#c99a8a", "#9fb4bf", "#e2b08c"];
      let x = -10;
      while (x < w) {
        const bw = 70 + r() * 70;
        const top = h * (0.12 + r() * 0.2);
        const col = cols[Math.floor(r() * cols.length)];
        c.fillStyle = col;
        c.fillRect(x, top, bw, h);
        const shade = c.createLinearGradient(x, 0, x + bw, 0);
        shade.addColorStop(0, "rgba(255,240,220,0.18)");
        shade.addColorStop(1, "rgba(60,40,30,0.2)");
        c.fillStyle = shade;
        c.fillRect(x, top, bw, h);
        c.fillStyle = "rgba(70,45,35,0.35)";
        c.fillRect(x - 2, top - 6, bw + 4, 6);
        const ww = 12 + r() * 6;
        const n = Math.max(2, Math.floor(bw / (ww * 2)));
        for (let row = 0; row < 4; row++) {
          const wy = top + 20 + row * h * 0.17;
          for (let k = 0; k < n; k++) {
            const wx = x + (bw / n) * (k + 0.5) - ww / 2;
            const g = c.createLinearGradient(wx, wy, wx + ww, wy + 30);
            g.addColorStop(0, "rgba(40,50,60,0.85)");
            g.addColorStop(0.6, "rgba(120,150,170,0.75)");
            g.addColorStop(1, "rgba(230,220,200,0.6)");
            c.fillStyle = g;
            c.fillRect(wx, wy, ww, h * 0.1);
            c.fillStyle = "rgba(250,245,235,0.8)";
            c.fillRect(wx - 2, wy - 3, ww + 4, 3);
            if (row > 0 && r() < 0.6) {
              c.strokeStyle = "rgba(40,35,35,0.7)";
              c.lineWidth = 1;
              c.strokeRect(wx - 4, wy + h * 0.08, ww + 8, 8);
            }
          }
        }
        x += bw;
      }
      // Pavement, a tram rail and a leafy tree catching the sun.
      c.fillStyle = "#b9ab98";
      c.fillRect(0, h * 0.84, w, h);
      c.fillStyle = "rgba(90,80,70,0.5)";
      c.fillRect(0, h * 0.9, w, 2);
      c.strokeStyle = "rgba(40,40,40,0.5)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, h * 0.08);
      c.quadraticCurveTo(w * 0.5, h * 0.14, w, h * 0.06);
      c.stroke();
      for (let i = 0; i < 140; i++) {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * h * 0.26;
        c.fillStyle = r() < 0.5 ? "rgba(92,122,66,0.55)" : "rgba(150,170,90,0.5)";
        c.beginPath();
        c.arc(w * 0.2 + Math.cos(a) * d * 1.2, h * 0.36 + Math.sin(a) * d, 6 + r() * 10, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#5b4636";
      c.fillRect(w * 0.2 - 4, h * 0.5, 8, h * 0.4);
    }
    // Blur by downscale and upscale: cheap and identical in every browser.
    const sw = Math.max(1, Math.round(w / 14));
    const sh = Math.max(1, Math.round(h / 14));
    blurred.width = sw;
    blurred.height = sh;
    bctx.imageSmoothingEnabled = true;
    bctx.drawImage(scene, 0, 0, sw, sh);
  }

  function resetFog() {
    mask.width = Math.ceil(layer.w / MS);
    mask.height = Math.ceil(layer.h / MS);
    mctx.fillStyle = "#fff";
    mctx.fillRect(0, 0, mask.width, mask.height);
    fog.width = layer.w;
    fog.height = layer.h;
  }

  function wipe(x0/*@: number*/, y0/*@: number*/, x1/*@: number*/, y1/*@: number*/) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4));
    const R = o.brush / 2 / MS;
    mctx.globalCompositeOperation = "destination-out";
    for (let i = 1; i <= steps; i++) {
      const x = (x0 + ((x1 - x0) * i) / steps) / MS;
      const y = (y0 + ((y1 - y0) * i) / steps) / MS;
      const g = mctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, "rgba(0,0,0,0.9)");
      g.addColorStop(0.65, "rgba(0,0,0,0.6)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, R, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.globalCompositeOperation = "source-over";
    // Condensation gathers into beads along the edge of the stroke.
    if (o.drops && !reduced) {
      const len = Math.hypot(x1 - x0, y1 - y0);
      if (len > 0 && Math.random() < Math.min(0.9, len / 30)) {
        const nx = -(y1 - y0) / len;
        const ny = (x1 - x0) / len;
        const side = Math.random() < 0.5 ? -1 : 1;
        const rr = o.brush * 0.48;
        drops.push({ x: x1 + nx * rr * side, y: y1 + ny * rr * side, r: 1.6 + Math.random() * 2.6, vy: 0, stick: Math.random() * 0.8, life: 0 });
        if (drops.length > 70) drops.shift();
      }
    }
    lastWipe = now;
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    const { ctx, dpr, w, h } = layer;
    if (scene.width !== w) {
      paintScene();
      resetFog();
    }
    if (o.autoplay && !touched && !reduced) {
      // A finger writes a slow loop on the glass, then leaves it to fog over.
      const c = t % 9;
      if (c < demoPrev) {
        lastX = -1;
      }
      demoPrev = c;
      if (c > 0.3 && c < 3.3) {
        const k = (c - 0.3) / 3;
        const x = w * (0.18 + 0.64 * k);
        const y = h * (0.5 + 0.18 * Math.sin(k * Math.PI * 3));
        if (lastX >= 0) wipe(lastX, lastY, x, y);
        lastX = x;
        lastY = y;
      } else lastX = -1;
    }
    if (wiping && px >= 0) {
      if (lastX >= 0) wipe(lastX, lastY, px, py);
      lastX = px;
      lastY = py;
    }
    // Re-fog: breath condenses back over everything at a steady rate.
    if (!reduced && dt > 0) {
      mctx.fillStyle = "rgba(255,255,255," + Math.min(1, (dt / o.refog) * 1.2).toFixed(4) + ")";
      mctx.fillRect(0, 0, mask.width, mask.height);
    }
    // Droplets stick, then slip and run, carving clear trails.
    mctx.globalCompositeOperation = "destination-out";
    mctx.strokeStyle = "rgba(0,0,0,0.85)";
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life += dt;
      if (d.stick > 0) d.stick -= dt;
      else {
        d.vy += (d.r > 2.6 ? 60 : 30) * dt;
        if (Math.random() < dt * 2) d.stick = Math.random() * 0.5;
        const y0 = d.y;
        d.y += d.vy * dt;
        d.x += (Math.random() - 0.5) * 0.6;
        mctx.lineWidth = Math.max(0.6, (d.r * 0.9) / MS);
        mctx.beginPath();
        mctx.moveTo(d.x / MS, y0 / MS);
        mctx.lineTo(d.x / MS, d.y / MS);
        mctx.stroke();
        if (d.stick > 0) d.vy = 0;
      }
      if (d.y > h + 10 || d.life > 12) drops.splice(i, 1);
    }
    mctx.globalCompositeOperation = "source-over";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(scene, 0, 0, w, h);
    // Fog: the blurred street, lifted toward the tint, cut by the mask.
    fctx.globalCompositeOperation = "source-over";
    fctx.imageSmoothingEnabled = true;
    fctx.drawImage(blurred, 0, 0, w, h);
    fctx.fillStyle = "rgba(" + fr + "," + fg + "," + fb + "," + (0.5 * o.fog).toFixed(3) + ")";
    fctx.fillRect(0, 0, w, h);
    fctx.globalCompositeOperation = "destination-in";
    fctx.drawImage(mask, 0, 0, w, h);
    ctx.globalAlpha = Math.min(1, 0.55 + o.fog * 0.5);
    ctx.drawImage(fog, 0, 0, w, h);
    ctx.globalAlpha = 1;
    // Beads: dark lower rim, bright refraction of the sky above.
    for (const d of drops) {
      ctx.fillStyle = "rgba(40,40,45,0.28)";
      ctx.beginPath();
      ctx.ellipse(d.x, d.y + d.r * 0.25, d.r, d.r * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    // A faint window reflection across the glass.
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(255,255,255,0.12)");
    g.addColorStop(0.4, "rgba(255,255,255,0)");
    g.addColorStop(0.62, "rgba(255,255,255,0.07)");
    g.addColorStop(0.7, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (reduced) return false;
    return wiping || drops.length > 0 || now - lastWipe < o.refog * 1.3 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  if (o.src) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      photo = img;
      paintScene();
      loop.kick();
    };
    img.src = o.src;
  }

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
    wiping = true;
    loop.kick();
  };
  const leave = () => {
    wiping = false;
    lastX = -1;
    px = -1;
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  return () => {
    loop.stop();
    layer.destroy();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
  };
}`;

const CSS = String.raw`.sig-fw { position: relative; isolation: isolate; width: min(560px, 88%); aspect-ratio: 16 / 10; border-radius: 4px; overflow: hidden; touch-action: none; background: var(--fw-glass); box-shadow: 0 0 0 10px var(--fw-frame), 0 0 0 11px var(--fw-frame-hi), 0 1px 0 11px var(--fw-frame-lo), 0 34px 50px -14px rgba(40,34,28,.55); }
.sig-fw__glass { position: absolute; inset: 0; width: 100%; height: 100%; }
.sig-fw__caption { position: absolute; right: 12px; bottom: 10px; z-index: 1; padding: 4px 9px; border-radius: 999px; font: 500 12px/1.2 var(--font-sans, system-ui, sans-serif); color: #2b2a28; background: rgba(255,255,255,.62); backdrop-filter: blur(4px); pointer-events: none; }
.sig-fw::after { content: ""; position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 2px 6px rgba(0,0,0,.25), inset 0 0 0 1px rgba(255,255,255,.25); }
.sig-fw-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(40% 20% at 52% 84%, rgba(50,40,30,.22), transparent 70%), radial-gradient(80% 70% at 86% 6%, rgba(255,240,214,.9), transparent 55%), linear-gradient(180deg, var(--fw-wall-hi), var(--fw-wall) 70%, var(--fw-sill) 70.4%, var(--fw-sill-lo)); }
.sig-fw-stage[data-mode="card"] .sig-fw { width: 72%; box-shadow: 0 0 0 7px var(--fw-frame), 0 0 0 8px var(--fw-frame-hi), 0 22px 30px -10px rgba(40,34,28,.5); }
.sig-fw-stage > .sig-fw { position: relative; }`;

export const spec: SigSpec = {
  key: "frosted-wipe",
  fn: "mountFrostedWipe",
  component: "FrostedWipe",
  title: "Frosted wipe",
  kind: "surface",
  hint: "Drag across the glass to wipe it clear; it fogs over again",
  helpers: ["reduced", "loop", "canvas", "rgb", "rand"],
  engine: ENGINE,
  optionsType: "fog: number; brush: number; refog: number; tint: string; drops: boolean; src: string;",
  css: CSS,
  rootClass: "sig-fw",
  stageClass: "sig-fw-stage",
  vars: (v) => {
    const tint = color(v, "tint", "#eef2f2");
    return {
      "--fw-glass": tint,
      "--fw-frame": "#f3efe7",
      "--fw-frame-hi": "#fffdf8",
      "--fw-frame-lo": "#cfc7b8",
      "--fw-wall": blend(tint, "#cdbfa9", 0.7),
      "--fw-wall-hi": blend(tint, "#e4d9c6", 0.6),
      "--fw-sill": mix(blend(tint, "#d8cdb9", 0.6), 0.25),
      "--fw-sill-lo": blend(tint, "#b3a48d", 0.7),
    };
  },
  options: (v) => ({
    fog: num(v, "fog", 0.82),
    brush: num(v, "brush", 30),
    refog: num(v, "refog", 6),
    tint: color(v, "tint", "#eef2f2"),
    drops: bool(v, "drops", true),
    src: str(v, "src", ""),
  }),
  rootAttrs: (v) => `role="img" aria-label="${esc(`Fogged window: ${str(v, "caption", "Rua das Flores, 7:40 am")}`)}"`,
  inner: (v) => `<span class="sig-fw__caption">${esc(str(v, "caption", "Rua das Flores, 7:40 am"))}</span>`,
};

export const entry: LibraryEntry = {
  key: "frosted-wipe",
  name: "Frosted wipe",
  group: "hover",
  summary: "A fogged window over a morning street. Your finger wipes it clear, beads gather at the edges and run down, and the glass slowly mists over again.",
  description:
    "A cold window on a warm morning. Through the condensation you can just make out a street of pastel plaster facades, iron balconies and a tree catching low sun. Drag across the glass and a soft fingertip clears a path, with the true, sharp street behind it.\n\nAlong the edges of every wipe the water gathers into beads. They cling, slip, cling again and then run, each one carving its own clear trail through the fog, lit with a bright refraction on top and a dark rim below. Meanwhile your breath keeps condensing: the cleared glass mists back over in the time you choose, and the loop goes to sleep once it has.\n\nThe fog is the blurred street lifted toward your tint, cut by a low-resolution mask, all on one canvas. Pass your own image with the src option, or keep the painted street.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy frosted-wipe.tsx into your components folder.", "Render <FrostedWipe /> and size it with CSS. Set src in OPTIONS to use your own photo (it must allow cross-origin use)."],
  usage: `<FrostedWipeStage>
  <FrostedWipe />
</FrostedWipeStage>`,
  accessibility:
    "The window is role=\"img\" with an aria-label that includes the caption. The effect is decorative and pointer-driven, so nothing essential depends on it. With prefers-reduced-motion it shows a still fogged frame with no simulation.",
  browserNotes: "Canvas 2D with a downscaled fog mask. Works in all evergreen browsers. A custom src image must be same-origin or served with CORS.",
  tags: ["hover", "glass", "fog", "condensation", "canvas", "signature"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
};
