import { addStyle, frameLoop, make, prefersReducedMotion, seeded, stageHint, grainImage } from "./_kit";

export interface Opts {
  caption: string;
  scene: string;
  develop: number;
  grain: number;
  warmth: number;
  frame: string;
  angle: number;
  card: boolean;
}

const CSS = `
.pld{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;
  background:radial-gradient(80% 90% at 30% 20%,#f3ece0 0%,#e2d6c3 50%,#c9b9a1 100%);}
.pld::before{content:"";position:absolute;inset:0;opacity:.55;pointer-events:none;
  background:repeating-linear-gradient(0deg,rgba(120,95,60,.06) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 1px,transparent 1px 3px);}
.pld-window{position:absolute;inset:-20%;pointer-events:none;opacity:.5;mix-blend-mode:multiply;filter:blur(14px);transform:rotate(-18deg);
  background:linear-gradient(90deg,transparent 0 30%,rgba(110,80,50,.35) 30% 33%,transparent 33% 62%,rgba(110,80,50,.35) 62% 65%,transparent 65%),
  linear-gradient(0deg,transparent 0 45%,rgba(110,80,50,.3) 45% 48%,transparent 48%);}
.pld-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.35;}
.pld-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 80% at 45% 40%,rgba(0,0,0,0) 55%,rgba(60,40,20,.28) 100%);}
.pld-card{position:relative;border:0;padding:0;margin:0;cursor:pointer;outline:none;background:none;
  transition:transform .6s cubic-bezier(.2,.9,.25,1.15);will-change:transform;}
.pld-card:focus-visible .pld-frame{box-shadow:0 0 0 3px #ffcf70,0 30px 50px -20px rgba(0,0,0,.7);}
.pld-frame{position:relative;padding:var(--pld-side) var(--pld-side) var(--pld-bottom);border-radius:3px;
  background:linear-gradient(170deg,color-mix(in srgb,var(--pld-paper) 100%,#fff 30%),var(--pld-paper) 40%,color-mix(in srgb,var(--pld-paper) 100%,#8a7a60 12%));
  box-shadow:0 1px 1px rgba(60,40,20,.25),0 6px 10px -4px rgba(60,40,20,.35),18px 30px 40px -18px rgba(60,40,20,.55);}
.pld-photo{position:relative;width:var(--pld-img);height:var(--pld-img);overflow:hidden;background:#24333b;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.18),inset 0 2px 4px rgba(0,0,0,.35);}
.pld-photo canvas{display:block;width:100%;height:100%;image-rendering:auto;}
.pld-gloss{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;transition:opacity .4s;}
.pld-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;}
.pld-cap{position:absolute;left:var(--pld-side);right:var(--pld-side);bottom:0;height:var(--pld-bottom);display:flex;align-items:center;justify-content:center;
  font-family:"Segoe Print","Bradley Hand","Noteworthy","Marker Felt","Chalkboard SE",cursive;font-size:var(--pld-font);color:#26306b;
  transform:rotate(-2.2deg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.88;letter-spacing:.01em;}
.pld-tape{position:absolute;top:calc(var(--pld-side) * -1.2);left:50%;width:34%;height:calc(var(--pld-side) * 2.6);transform:translateX(-50%) rotate(-4deg);
  background:linear-gradient(90deg,rgba(255,250,230,.55),rgba(255,248,225,.7),rgba(255,250,230,.55));box-shadow:0 1px 2px rgba(0,0,0,.15);
  clip-path:polygon(2% 8%,10% 0,22% 9%,35% 1%,48% 8%,62% 0,76% 9%,90% 1%,99% 7%,98% 92%,88% 100%,74% 91%,60% 99%,45% 92%,30% 100%,16% 91%,3% 99%);}
`;

type Painter = (g: CanvasRenderingContext2D, s: number) => void;

const paintPool: Painter = (g, s) => {
  // Sun-bleached deck with a palm shadow, then a turquoise pool corner.
  g.fillStyle = "#efe2cf";
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? "rgba(200,180,150,.12)" : "rgba(255,255,255,.1)";
    g.fillRect(0, i * s * 0.08, s, 1.5);
  }
  const pool = new Path2D();
  pool.moveTo(s * 0.18, s * 0.46);
  pool.lineTo(s + 2, s * 0.36);
  pool.lineTo(s + 2, s + 2);
  pool.lineTo(-2, s + 2);
  pool.lineTo(-2, s * 0.62);
  pool.closePath();
  const wg = g.createLinearGradient(0, s * 0.4, s * 0.4, s);
  wg.addColorStop(0, "#5fd4dc");
  wg.addColorStop(0.5, "#1fb0c6");
  wg.addColorStop(1, "#0c7f9c");
  g.fillStyle = wg;
  g.fill(pool);
  g.save();
  g.clip(pool);
  // Caustic net on the pool floor.
  const r = seeded(5);
  g.strokeStyle = "rgba(255,255,255,.4)";
  for (let i = 0; i < 70; i++) {
    const x = r() * s;
    const y = s * 0.4 + r() * s * 0.65;
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + 10 + r() * 20, y - 8, x + 20, y + 10, x + 30 + r() * 25, y + r() * 6);
    g.stroke();
  }
  // Coping edge.
  g.restore();
  g.strokeStyle = "#fbf6ee";
  g.lineWidth = s * 0.035;
  g.beginPath();
  g.moveTo(-2, s * 0.62);
  g.lineTo(s * 0.18, s * 0.46);
  g.lineTo(s + 2, s * 0.36);
  g.stroke();
  // Chrome ladder.
  for (const dx of [0, s * 0.09]) {
    g.strokeStyle = "#c7d3d8";
    g.lineWidth = s * 0.012;
    g.beginPath();
    g.moveTo(s * 0.58 + dx, s * 0.3);
    g.quadraticCurveTo(s * 0.6 + dx, s * 0.24, s * 0.63 + dx, s * 0.33);
    g.lineTo(s * 0.63 + dx, s * 0.6);
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.8)";
    g.lineWidth = s * 0.004;
    g.stroke();
  }
  // Palm frond shadow.
  g.fillStyle = "rgba(40,70,80,.28)";
  g.save();
  g.translate(s * 0.05, s * 0.05);
  g.rotate(0.5);
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    g.beginPath();
    g.ellipse(t * s * 0.6, Math.sin(t * 3) * s * 0.02, s * 0.12, s * 0.018, 0.9 - (i % 2) * 1.8, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // Inflatable ring.
  g.lineWidth = s * 0.05;
  g.strokeStyle = "#ff6b5a";
  g.beginPath();
  g.ellipse(s * 0.4, s * 0.75, s * 0.11, s * 0.06, -0.2, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = "#fff3e8";
  g.setLineDash([s * 0.05, s * 0.07]);
  g.stroke();
  g.setLineDash([]);
};

const paintRoad: Painter = (g, s) => {
  const sky = g.createLinearGradient(0, 0, 0, s * 0.55);
  sky.addColorStop(0, "#6aa2d0");
  sky.addColorStop(0.6, "#f2c79a");
  sky.addColorStop(1, "#ff9a62");
  g.fillStyle = sky;
  g.fillRect(0, 0, s, s);
  const sun = g.createRadialGradient(s * 0.68, s * 0.47, 0, s * 0.68, s * 0.47, s * 0.3);
  sun.addColorStop(0, "rgba(255,245,210,1)");
  sun.addColorStop(0.15, "rgba(255,220,160,.8)");
  sun.addColorStop(1, "rgba(255,200,140,0)");
  g.fillStyle = sun;
  g.fillRect(0, 0, s, s);
  g.fillStyle = "#a0563f";
  g.beginPath();
  g.moveTo(0, s * 0.52);
  g.lineTo(s * 0.06, s * 0.42);
  g.lineTo(s * 0.22, s * 0.42);
  g.lineTo(s * 0.26, s * 0.5);
  g.lineTo(s * 0.74, s * 0.52);
  g.lineTo(s * 0.8, s * 0.38);
  g.lineTo(s * 0.92, s * 0.38);
  g.lineTo(s * 0.97, s * 0.5);
  g.lineTo(s, s * 0.52);
  g.lineTo(s, s * 0.56);
  g.lineTo(0, s * 0.56);
  g.fill();
  const ground = g.createLinearGradient(0, s * 0.54, 0, s);
  ground.addColorStop(0, "#d79a62");
  ground.addColorStop(1, "#8a4f2e");
  g.fillStyle = ground;
  g.fillRect(0, s * 0.54, s, s);
  g.fillStyle = "#3b3a40";
  g.beginPath();
  g.moveTo(s * 0.48, s * 0.54);
  g.lineTo(s * 0.52, s * 0.54);
  g.lineTo(s * 0.95, s + 2);
  g.lineTo(s * 0.05, s + 2);
  g.fill();
  g.fillStyle = "#f6d36b";
  for (let i = 0; i < 9; i++) {
    const t0 = Math.pow(i / 9, 2);
    const t1 = Math.pow((i + 0.5) / 9, 2);
    const y0 = s * 0.54 + t0 * s * 0.46;
    const y1 = s * 0.54 + t1 * s * 0.46;
    const w0 = 0.004 * s + t0 * s * 0.02;
    const w1 = 0.004 * s + t1 * s * 0.02;
    g.beginPath();
    g.moveTo(s * 0.5 - w0 / 2, y0);
    g.lineTo(s * 0.5 + w0 / 2, y0);
    g.lineTo(s * 0.5 + w1 / 2, y1);
    g.lineTo(s * 0.5 - w1 / 2, y1);
    g.fill();
  }
  // Saguaro silhouette.
  g.fillStyle = "#2c3a2a";
  const cx = s * 0.17;
  g.fillRect(cx - s * 0.025, s * 0.48, s * 0.05, s * 0.34);
  g.fillRect(cx - s * 0.09, s * 0.6, s * 0.04, s * 0.1);
  g.fillRect(cx - s * 0.09, s * 0.66, s * 0.09, s * 0.035);
  g.fillRect(cx + s * 0.05, s * 0.53, s * 0.035, s * 0.12);
  g.fillRect(cx, s * 0.62, s * 0.08, s * 0.035);
  g.beginPath();
  g.arc(cx, s * 0.48, s * 0.025, 0, Math.PI * 2);
  g.arc(cx - s * 0.07, s * 0.6, s * 0.02, 0, Math.PI * 2);
  g.arc(cx + s * 0.0675, s * 0.53, s * 0.0175, 0, Math.PI * 2);
  g.fill();
};

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-polaroid-develop", CSS);
  const wrap = make("div", "pld", root);
  make("div", "pld-window", wrap);
  const card = make("button", "pld-card", wrap);
  card.type = "button";
  const frame = make("div", "pld-frame", card);
  make("div", "pld-tape", frame);
  const photo = make("div", "pld-photo", frame);
  const canvas = make("canvas", "", photo);
  const gloss = make("div", "pld-gloss", photo);
  const flash = make("div", "pld-flash", photo);
  const cap = make("div", "pld-cap", frame);
  cap.textContent = o.caption;
  make("div", "pld-vig", wrap);
  const grainEl = make("div", "pld-grain", wrap);
  grainEl.style.backgroundImage = grainImage(0.6, 3);
  if (!o.card) stageHint(wrap, "Hover the photo to develop it; click to take another", "rgba(70,55,40,.6)");
  wrap.style.setProperty("--pld-paper", o.frame);
  card.setAttribute("aria-label", `Instant photo, ${o.caption}. Hover or press to develop; press again to retake.`);

  const S = o.card ? 220 : 380;
  canvas.width = canvas.height = S;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const src = document.createElement("canvas");
  src.width = src.height = S;
  const sg = src.getContext("2d");
  if (sg) {
    (o.scene === "road" ? paintRoad : paintPool)(sg, S);
    // Lens vignette and slight bloom, as instant film renders it.
    const v = sg.createRadialGradient(S / 2, S / 2, S * 0.25, S / 2, S / 2, S * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(30,10,0,.45)");
    sg.fillStyle = v;
    sg.fillRect(0, 0, S, S);
  }
  const photoPx = sg ? sg.getImageData(0, 0, S, S).data : new Uint8ClampedArray(S * S * 4);
  // Low-frequency chemical fog field + per-pixel grain.
  const fog = new Float32Array(S * S);
  const grainField = new Float32Array(S * S);
  {
    const r = seeded(o.scene === "road" ? 41 : 13);
    const g0 = 6;
    const coarse: number[] = [];
    for (let i = 0; i < (g0 + 1) * (g0 + 1); i++) coarse.push(r());
    const mid: number[] = [];
    const g1 = 18;
    for (let i = 0; i < (g1 + 1) * (g1 + 1); i++) mid.push(r());
    const sample = (arr: number[], n: number, x: number, y: number) => {
      const fx = x * n;
      const fy = y * n;
      const ix = Math.min(n - 1, Math.floor(fx));
      const iy = Math.min(n - 1, Math.floor(fy));
      const tx = fx - ix;
      const ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const a = arr[iy * (n + 1) + ix];
      const b = arr[iy * (n + 1) + ix + 1];
      const c = arr[(iy + 1) * (n + 1) + ix];
      const d = arr[(iy + 1) * (n + 1) + ix + 1];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const u = x / S;
        const v = y / S;
        // Developer spreads from the bottom edge (where the pod bursts), unevenly.
        fog[y * S + x] = sample(coarse, g0, u, v) * 0.55 + sample(mid, g1, u, v) * 0.25 + (1 - v) * 0.2;
        grainField[y * S + x] = r() - 0.5;
      }
  }
  const out = g ? g.createImageData(S, S) : null;

  let progress = reduced ? 1 : 0;
  let developing = false;
  let shake = 0;
  let flashA = 0;
  let cycle = 0;
  const warm = o.warmth;

  const render = () => {
    if (!g || !out) return;
    const d = out.data;
    const p = progress;
    const gr = o.grain * 46;
    for (let i = 0, j = 0; i < S * S; i++, j += 4) {
      const q = Math.max(0, Math.min(1, p * 1.45 - fog[i] * 0.45));
      const r0 = photoPx[j];
      const g0 = photoPx[j + 1];
      const b0 = photoPx[j + 2];
      const lum = r0 * 0.3 + g0 * 0.55 + b0 * 0.15;
      // Early: faint cyan negative-ish ghost; mid: low contrast, desaturated; late: full colour + warmth.
      const sat = q < 0.35 ? 0 : Math.min(1, (q - 0.35) / 0.55);
      const con = 0.35 + 0.65 * Math.min(1, q * 1.2);
      let r = lum + (r0 - lum) * sat;
      let gg = lum + (g0 - lum) * sat;
      let b = lum + (b0 - lum) * sat;
      r = 128 + (r - 128) * con;
      gg = 128 + (gg - 128) * con;
      b = 128 + (b - 128) * con;
      const cyan = (1 - q) * 0.6;
      r *= 1 - cyan * 0.35;
      b *= 1 + cyan * 0.12;
      r += warm * 14 * q;
      b -= warm * 16 * q;
      const reveal = Math.min(1, q * 1.6);
      const fogR = 36 + fog[i] * 22;
      const fogG = 50 + fog[i] * 20;
      const fogB = 58 + fog[i] * 16;
      const n = grainField[(i * 7 + Math.floor(p * 40) * 131) % (S * S)] * gr * (1.4 - q * 0.6);
      d[j] = fogR + (r - fogR) * reveal + n;
      d[j + 1] = fogG + (gg - fogG) * reveal + n;
      d[j + 2] = fogB + (b - fogB) * reveal + n;
      d[j + 3] = 255;
    }
    g.putImageData(out, 0, 0);
  };

  let lastP = -1;
  let px = 0.5;
  let py = 0.3;
  const draw = (time: number, dt: number) => {
    if (o.card && !reduced) {
      cycle += dt;
      const total = o.develop + 2.6;
      if (cycle > total) {
        cycle = 0;
        progress = 0;
        flashA = 1;
        shake = 1;
      }
      developing = cycle < o.develop + 0.1;
    }
    if (developing && progress < 1) progress = Math.min(1, progress + dt / o.develop);
    if (Math.abs(progress - lastP) > 0.002 || lastP < 0) {
      render();
      lastP = progress;
    }
    flashA = Math.max(0, flashA - dt * 2.8);
    flash.style.opacity = String(flashA);
    shake = Math.max(0, shake - dt * 1.6);
    const wob = Math.sin(time * 26) * shake * 3;
    const lift = card.matches(":hover") || card.matches(":focus-visible") ? 1 : 0;
    if (o.card) {
      px = 0.5 + Math.sin(time * 0.6) * 0.35;
      py = 0.3 + Math.cos(time * 0.5) * 0.15;
    }
    card.style.transform = `rotate(${o.angle * (1 - lift * 0.6) + wob}deg) translateY(${-lift * 6}px) scale(${1 + lift * 0.02})`;
    gloss.style.background = `radial-gradient(70% 50% at ${px * 100}% ${py * 100}%, rgba(255,255,255,${0.18 + progress * 0.1}), rgba(255,255,255,0) 70%), linear-gradient(${120 + px * 40}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.12) 45%, rgba(255,255,255,0) 60%)`;
  };

  const layout = () => {
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    const fw = Math.max(120, Math.min(W * 0.5, H * 0.84 * 0.835, 440));
    const side = fw * 0.055;
    const img = fw - side * 2;
    wrap.style.setProperty("--pld-side", `${side}px`);
    wrap.style.setProperty("--pld-img", `${img}px`);
    wrap.style.setProperty("--pld-bottom", `${fw * 0.26}px`);
    wrap.style.setProperty("--pld-font", `${Math.max(12, fw * 0.075)}px`);
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(wrap);
  const loop = frameLoop(wrap, draw, reduced, 1);

  const start = () => {
    if (reduced) {
      progress = 1;
      loop.wake();
      return;
    }
    developing = true;
  };
  const retake = () => {
    if (progress < 1 && progress > 0) return;
    if (progress >= 1) {
      if (reduced) return;
      progress = 0;
      flashA = 1;
      shake = 1;
      lastP = -1;
    }
    start();
  };
  const onEnter = () => {
    if (!o.card && progress === 0) start();
  };
  const onMove = (e: PointerEvent) => {
    const r = photo.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width;
    py = (e.clientY - r.top) / r.height;
  };
  card.addEventListener("pointerenter", onEnter);
  card.addEventListener("focus", onEnter);
  card.addEventListener("pointermove", onMove);
  card.addEventListener("click", retake);

  return () => {
    loop.stop();
    ro.disconnect();
    card.removeEventListener("pointerenter", onEnter);
    card.removeEventListener("focus", onEnter);
    card.removeEventListener("pointermove", onMove);
    card.removeEventListener("click", retake);
    wrap.remove();
    removeStyle();
  };
}
