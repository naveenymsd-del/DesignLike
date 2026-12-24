import { addStyle, frameLoop, make, prefersReducedMotion, seeded, sizeCanvas, spring, fontStack, stageHint, grainImage } from "./_kit";

export interface Opts {
  title: string;
  scenes: string;
  pitch: number;
  sheen: number;
  edge: string;
  tilt: number;
  sway: boolean;
  card: boolean;
}

const CSS = `
.lnt{position:absolute;inset:0;display:grid;place-items:center;perspective:1100px;overflow:hidden;
  background:radial-gradient(120% 90% at 50% 18%,#3a3430 0%,#1d1a18 55%,#0f0d0c 100%);}
.lnt-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.45;}
.lnt-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(85% 80% at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%);}
.lnt-card{position:relative;transform-style:preserve-3d;border-radius:14px;padding:var(--lnt-pad);
  background:linear-gradient(160deg,color-mix(in srgb,var(--lnt-edge) 100%,#fff 18%),var(--lnt-edge) 45%,color-mix(in srgb,var(--lnt-edge) 100%,#000 14%));
  box-shadow:0 1px 0 rgba(255,255,255,.35) inset,0 -1px 0 rgba(0,0,0,.25) inset;outline:none;cursor:ew-resize;touch-action:pan-y;}
.lnt-card:focus-visible{box-shadow:0 0 0 3px #ffd27a,0 1px 0 rgba(255,255,255,.35) inset;}
.lnt-shadow{position:absolute;left:6%;right:6%;bottom:-9%;height:22%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.6),rgba(0,0,0,0));filter:blur(6px);transform:translateZ(-60px);pointer-events:none;}
.lnt-window{position:relative;overflow:hidden;border-radius:6px;background:#111;}
.lnt-window canvas{display:block;width:100%;height:100%;}
.lnt-ridges,.lnt-gloss,.lnt-iris{position:absolute;inset:0;pointer-events:none;}
.lnt-ridges{mix-blend-mode:soft-light;}
.lnt-gloss{mix-blend-mode:screen;}
.lnt-iris{mix-blend-mode:color-dodge;}
.lnt-caption{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding-top:var(--lnt-cap-pad);
  font-family:var(--lnt-font);color:color-mix(in srgb,var(--lnt-edge) 100%,#000 62%);}
.lnt-title{font-weight:700;letter-spacing:-.01em;font-size:var(--lnt-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.lnt-meta{font-size:calc(var(--lnt-title)*.62);opacity:.7;white-space:nowrap;}
`;

type Painter = (g: CanvasRenderingContext2D, w: number, h: number) => void;

function ridgeLine(rand: () => number, w: number, base: number, amp: number, rough: number): [number, number][] {
  const pts: [number, number][] = [];
  const p1 = rand() * 6;
  const p2 = rand() * 6;
  const p3 = rand() * 6;
  for (let x = -4; x <= w + 4; x += 4) {
    const u = x / w;
    const y = base - amp * (0.55 * Math.sin(u * 3.1 + p1) + 0.3 * Math.sin(u * 7.3 + p2) + rough * 0.15 * Math.sin(u * 23 + p3));
    pts.push([x, y]);
  }
  return pts;
}

function fillRidge(g: CanvasRenderingContext2D, pts: [number, number][], w: number, h: number, fill: string | CanvasGradient) {
  g.beginPath();
  g.moveTo(-4, h + 4);
  for (const [x, y] of pts) g.lineTo(x, y);
  g.lineTo(w + 4, h + 4);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

interface Palette {
  sky: [string, string, string];
  far: string;
  near: string;
  sea: [string, string];
  glint: string;
  orb: string;
  orbY: number;
  orbR: number;
  land: string;
  night: number;
}

const PALETTES: Palette[] = [
  { sky: ["#7fb7e6", "#bfe0f2", "#ffe2b8"], far: "#8eaecb", near: "#5f86a8", sea: ["#3f8fae", "#1e5e7d"], glint: "#fff4d6", orb: "#fff1c4", orbY: 0.3, orbR: 0.07, land: "#2f4a3c", night: 0 },
  { sky: ["#2a1b4d", "#b04a6b", "#ffb05c"], far: "#6a3c6e", near: "#40254f", sea: ["#7a3b62", "#2b1a3c"], glint: "#ffcf86", orb: "#ffcf7a", orbY: 0.56, orbR: 0.1, land: "#1c1428", night: 0.35 },
  { sky: ["#03081a", "#0d1b40", "#24386b"], far: "#1b2b52", near: "#121d3a", sea: ["#0f1f3f", "#060c1d"], glint: "#e8f0ff", orb: "#f3f1e4", orbY: 0.2, orbR: 0.05, land: "#070b16", night: 1 },
];

function scenePainter(p: Palette, seed: number): Painter {
  return (g, w, h) => {
    const rand = seeded(seed);
    const horizon = h * 0.62;
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, p.sky[0]);
    sky.addColorStop(0.62, p.sky[1]);
    sky.addColorStop(1, p.sky[2]);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    if (p.night > 0.5) {
      const sr = seeded(seed + 99);
      for (let i = 0; i < 260; i++) {
        const x = sr() * w;
        const y = sr() * horizon * 0.95;
        const s = sr();
        g.fillStyle = `rgba(255,255,245,${0.25 + s * 0.75})`;
        g.fillRect(x, y, s > 0.93 ? 2 : 1, s > 0.93 ? 2 : 1);
      }
    }

    // Sun or moon with a wide atmospheric glow.
    const ox = w * 0.3;
    const oy = h * p.orbY;
    const or = h * p.orbR;
    const glow = g.createRadialGradient(ox, oy, 0, ox, oy, or * 7);
    glow.addColorStop(0, p.orb);
    glow.addColorStop(0.12, p.orb + "aa");
    glow.addColorStop(1, p.orb + "00");
    g.fillStyle = glow;
    g.fillRect(0, 0, w, horizon);
    g.fillStyle = p.orb;
    g.beginPath();
    g.arc(ox, oy, or, 0, Math.PI * 2);
    g.fill();
    if (p.night > 0.5) {
      g.fillStyle = "rgba(20,30,60,.18)";
      g.beginPath();
      g.arc(ox - or * 0.3, oy + or * 0.2, or * 0.28, 0, Math.PI * 2);
      g.arc(ox + or * 0.35, oy - or * 0.3, or * 0.18, 0, Math.PI * 2);
      g.fill();
    }

    fillRidge(g, ridgeLine(rand, w, horizon - h * 0.04, h * 0.1, 1), w, horizon + 1, p.far);
    fillRidge(g, ridgeLine(rand, w, horizon - h * 0.005, h * 0.05, 1.4), w, horizon + 1, p.near);

    // Sea with a vertical glitter path under the sun or moon.
    const sea = g.createLinearGradient(0, horizon, 0, h);
    sea.addColorStop(0, p.sea[0]);
    sea.addColorStop(1, p.sea[1]);
    g.fillStyle = sea;
    g.fillRect(0, horizon, w, h - horizon);
    const gr = seeded(seed + 7);
    for (let y = horizon + 2; y < h; y += 2 + (y - horizon) * 0.03) {
      const d = (y - horizon) / (h - horizon);
      const spread = or * (1.2 + d * 3.5);
      const n = 2 + Math.floor(gr() * 3);
      for (let i = 0; i < n; i++) {
        const x = ox + (gr() * 2 - 1) * spread;
        const len = (4 + gr() * 16) * (0.6 + d);
        g.fillStyle = p.glint;
        g.globalAlpha = (1 - Math.abs(x - ox) / (spread * 1.2)) * (0.85 - d * 0.4);
        if (g.globalAlpha > 0) g.fillRect(x - len / 2, y, len, 1 + d * 1.5);
      }
    }
    g.globalAlpha = 1;
    // Long swell lines.
    g.strokeStyle = "rgba(255,255,255,.07)";
    g.lineWidth = 1;
    for (let y = horizon + 6; y < h; y += 7 + (y - horizon) * 0.08) {
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 12) g.lineTo(x, y + Math.sin(x * 0.03 + y) * 1.2);
      g.stroke();
    }

    // Headland with a lighthouse.
    const cliff = g.createLinearGradient(0, h * 0.5, 0, h);
    cliff.addColorStop(0, p.land);
    cliff.addColorStop(1, "#000000");
    g.fillStyle = cliff;
    g.beginPath();
    g.moveTo(w * 0.58, h + 2);
    g.bezierCurveTo(w * 0.64, h * 0.78, w * 0.7, h * 0.66, w * 0.8, h * 0.64);
    g.bezierCurveTo(w * 0.9, h * 0.62, w * 0.96, h * 0.66, w + 2, h * 0.63);
    g.lineTo(w + 2, h + 2);
    g.closePath();
    g.fill();

    const lx = w * 0.82;
    const base = h * 0.645;
    const top = h * 0.34;
    const bw = w * 0.034;
    const tw = w * 0.022;
    const bands = 5;
    for (let i = 0; i < bands; i++) {
      const y0 = base - ((base - top) * i) / bands;
      const y1 = base - ((base - top) * (i + 1)) / bands;
      const w0 = bw - ((bw - tw) * i) / bands;
      const w1 = bw - ((bw - tw) * (i + 1)) / bands;
      g.fillStyle = i % 2 ? "#e9e3d8" : "#c8423b";
      g.beginPath();
      g.moveTo(lx - w0 / 2, y0);
      g.lineTo(lx + w0 / 2, y0);
      g.lineTo(lx + w1 / 2, y1);
      g.lineTo(lx - w1 / 2, y1);
      g.closePath();
      g.fill();
    }
    // Shade the tower so it reads as round.
    const shade = g.createLinearGradient(lx - bw / 2, 0, lx + bw / 2, 0);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(0.55, "rgba(0,0,0,0)");
    shade.addColorStop(1, `rgba(0,0,0,${0.35 + p.night * 0.4})`);
    g.fillStyle = shade;
    g.fillRect(lx - bw / 2, top, bw, base - top);
    g.fillStyle = "#2b2b2f";
    g.fillRect(lx - tw * 0.85, top - h * 0.008, tw * 1.7, h * 0.012);
    const lampOn = p.night > 0.2;
    g.fillStyle = lampOn ? "#fff1b0" : "#9fc3d1";
    g.fillRect(lx - tw * 0.45, top - h * 0.045, tw * 0.9, h * 0.037);
    g.fillStyle = "#2b2b2f";
    g.beginPath();
    g.moveTo(lx - tw * 0.6, top - h * 0.045);
    g.lineTo(lx, top - h * 0.075);
    g.lineTo(lx + tw * 0.6, top - h * 0.045);
    g.fill();
    if (lampOn) {
      const ly = top - h * 0.027;
      const beam = g.createLinearGradient(lx, ly, lx - w * 0.55, ly);
      beam.addColorStop(0, `rgba(255,240,180,${0.55 * p.night + 0.1})`);
      beam.addColorStop(1, "rgba(255,240,180,0)");
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx - w * 0.6, ly - h * 0.13);
      g.lineTo(lx - w * 0.6, ly + h * 0.06);
      g.closePath();
      g.fill();
      const halo = g.createRadialGradient(lx, ly, 0, lx, ly, h * 0.09);
      halo.addColorStop(0, "rgba(255,245,200,.95)");
      halo.addColorStop(1, "rgba(255,245,200,0)");
      g.fillStyle = halo;
      g.fillRect(lx - h * 0.1, ly - h * 0.1, h * 0.2, h * 0.2);
    }

    // Foreground dune grass, silhouetted.
    const fr = seeded(seed + 3);
    g.fillStyle = p.night > 0.5 ? "#02040a" : p.night > 0.2 ? "#120b19" : "#22362b";
    g.beginPath();
    g.moveTo(-2, h + 2);
    g.bezierCurveTo(w * 0.1, h * 0.86, w * 0.26, h * 0.9, w * 0.42, h + 2);
    g.closePath();
    g.fill();
    g.strokeStyle = g.fillStyle;
    for (let i = 0; i < 70; i++) {
      const x = fr() * w * 0.38;
      const y = h * (0.9 + fr() * 0.08);
      const len = h * (0.05 + fr() * 0.09);
      g.lineWidth = 0.8 + fr() * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + len * 0.15, y - len * 0.6, x + len * (0.2 + fr() * 0.3), y - len);
      g.stroke();
    }

    // Print texture: faint halftone grain.
    const nr = seeded(seed + 11);
    for (let i = 0; i < (w * h) / 90; i++) {
      g.fillStyle = nr() > 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)";
      g.fillRect(nr() * w, nr() * h, 1, 1);
    }
  };
}

const LABELS = ["Morning", "Dusk", "Night"];

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-lenticular", CSS);
  const wrap = make("div", "lnt", root);
  const card = make("div", "lnt-card", wrap);
  make("div", "lnt-shadow", card);
  const win = make("div", "lnt-window", card);
  const canvas = make("canvas", "", win);
  const ridges = make("div", "lnt-ridges", win);
  const iris = make("div", "lnt-iris", win);
  const gloss = make("div", "lnt-gloss", win);
  const caption = make("div", "lnt-caption", card);
  const title = make("span", "lnt-title", caption);
  title.textContent = o.title;
  const meta = make("span", "lnt-meta", caption);
  const g = canvas.getContext("2d");
  make("div", "lnt-vig", wrap);
  const grainEl = make("div", "lnt-grain", wrap);
  grainEl.style.backgroundImage = grainImage(0.5, 5);
  if (!o.card) stageHint(wrap, "Move across the card or use the arrow keys to tilt it", "rgba(240,228,214,.5)");
  wrap.style.setProperty("--lnt-edge", o.edge);
  wrap.style.setProperty("--lnt-font", fontStack(root, "--font-display", '"Bricolage Grotesque", "Avenir Next", system-ui, sans-serif'));

  const count = o.scenes === "2" ? 2 : 3;
  const palettes = count === 2 ? [PALETTES[0], PALETTES[2]] : PALETTES;
  const labels = count === 2 ? [LABELS[0], LABELS[2]] : LABELS;
  meta.textContent = labels.join(" / ");

  card.tabIndex = 0;
  card.setAttribute("role", "slider");
  card.setAttribute("aria-label", `Lenticular print: ${o.title}. Tilt with the pointer or the arrow keys.`);
  card.setAttribute("aria-valuemin", "0");
  card.setAttribute("aria-valuemax", String(count - 1));

  const tilt = spring(reduced ? 0 : -0.6, 60, 11);
  const lift = spring(0, 60, 11);
  let scenes: HTMLCanvasElement[] = [];
  let size = { w: 1, h: 1, dpr: 1 };
  let hovering = false;
  let idle = 0;

  const layout = () => {
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    const cw = Math.min(W * 0.8, H * 0.78 * 1.38, 760);
    const pad = Math.max(8, cw * 0.035);
    card.style.width = `${cw}px`;
    card.style.setProperty("--lnt-pad", `${pad}px`);
    card.style.setProperty("--lnt-cap-pad", `${pad * 0.7}px`);
    card.style.setProperty("--lnt-title", `${Math.max(11, cw * 0.042)}px`);
    win.style.height = `${(cw - pad * 2) / 1.6}px`;
    size = sizeCanvas(canvas, o.card ? 1.25 : 2);
    const pw = canvas.width;
    const ph = canvas.height;
    scenes = palettes.map((p, i) => {
      const c = document.createElement("canvas");
      c.width = pw;
      c.height = ph;
      const sg = c.getContext("2d");
      if (sg) scenePainter(p, 17 + i * 31)(sg, pw, ph);
      return c;
    });
    const pitch = o.pitch * size.dpr;
    ridges.style.backgroundImage = `repeating-linear-gradient(90deg, rgba(0,0,0,.55) 0px, rgba(255,255,255,.0) ${pitch * 0.18}px, rgba(255,255,255,.75) ${pitch * 0.5}px, rgba(255,255,255,0) ${pitch * 0.82}px, rgba(0,0,0,.55) ${pitch}px)`;
    ridges.style.backgroundSize = `${o.pitch}px 100%`;
  };

  const draw = (time: number, dt: number) => {
    if (!g || !scenes.length) return;
    if (o.card || (o.sway && !hovering)) {
      idle += dt;
      if (!hovering && !reduced) {
        const s = Math.sin(idle * 0.85);
        tilt.target = Math.max(-1, Math.min(1, s * 1.35));
      }
    }
    const a = reduced ? tilt.target : tilt.step(dt);
    const ly = reduced ? lift.target : lift.step(dt);
    const deg = o.tilt;
    card.style.transform = `rotateY(${a * deg}deg) rotateX(${ly * deg * 0.35}deg)`;

    const W = canvas.width;
    const H = canvas.height;
    const pitch = Math.max(2, o.pitch * size.dpr);
    const cols = Math.ceil(W / pitch);
    const base = ((a + 1) / 2) * (count - 1);
    let blend = 0;
    for (let c = 0; c < cols; c++) {
      const x = c * pitch;
      // Each lens sees the card from a slightly different angle, so views switch in a sweep.
      const s = Math.max(0, Math.min(count - 1, base + (x / W - 0.5) * 0.55));
      const i0 = Math.floor(s);
      const i1 = Math.min(count - 1, i0 + 1);
      const f = s - i0;
      const k = f < 0.38 ? 0 : f > 0.62 ? 1 : (f - 0.38) / 0.24;
      blend = Math.max(blend, 1 - Math.abs(k - 0.5) * 2);
      const wCol = Math.min(pitch, W - x);
      g.globalAlpha = 1;
      g.drawImage(scenes[i0], x, 0, wCol, H, x, 0, wCol, H);
      if (k > 0.001 && i1 !== i0) {
        g.globalAlpha = k;
        g.drawImage(scenes[i1], x, 0, wCol, H, x, 0, wCol, H);
      }
    }
    g.globalAlpha = 1;
    const shown = Math.round(base);
    card.setAttribute("aria-valuenow", String(shown));
    card.setAttribute("aria-valuetext", `${labels[shown]} view`);

    // Ridge highlight slides across each lens; gloss sweeps across the plastic.
    ridges.style.backgroundPosition = `${a * o.pitch * 1.6}px 0`;
    ridges.style.opacity = String(0.25 + o.sheen * 0.55);
    gloss.style.background = `linear-gradient(${105 + a * 8}deg, rgba(255,255,255,0) ${18 + a * 30}%, rgba(255,255,255,${0.32 * o.sheen}) ${34 + a * 30}%, rgba(255,255,255,0) ${48 + a * 30}%)`;
    iris.style.background = `linear-gradient(90deg, rgba(255,80,160,0), rgba(255,90,160,.5) ${30 + a * 25}%, rgba(80,200,255,.5) ${45 + a * 25}%, rgba(120,255,170,.45) ${60 + a * 25}%, rgba(255,255,255,0))`;
    iris.style.opacity = String(o.sheen * (0.08 + blend * 0.22));
    void time;
  };

  layout();
  const loop = frameLoop(wrap, draw, reduced, 0);
  const ro = new ResizeObserver(() => {
    layout();
    loop.wake();
  });
  ro.observe(wrap);

  const onMove = (e: PointerEvent) => {
    if (o.card) return;
    const r = card.getBoundingClientRect();
    hovering = true;
    tilt.target = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    lift.target = Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1)));
    if (reduced) loop.wake();
  };
  const onLeave = () => {
    hovering = false;
    lift.target = 0;
    idle = Math.asin(Math.max(-1, Math.min(1, tilt.x / 1.35)));
    if (reduced) loop.wake();
  };
  const onKey = (e: KeyboardEvent) => {
    const step = 2 / Math.max(1, count - 1);
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") tilt.target = Math.max(-1, tilt.target - step);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") tilt.target = Math.min(1, tilt.target + step);
    else return;
    e.preventDefault();
    hovering = true;
    if (reduced) loop.wake();
  };
  const onBlur = () => (hovering = false);
  wrap.addEventListener("pointermove", onMove);
  wrap.addEventListener("pointerleave", onLeave);
  card.addEventListener("keydown", onKey);
  card.addEventListener("blur", onBlur);

  return () => {
    loop.stop();
    ro.disconnect();
    wrap.removeEventListener("pointermove", onMove);
    wrap.removeEventListener("pointerleave", onLeave);
    card.removeEventListener("keydown", onKey);
    card.removeEventListener("blur", onBlur);
    wrap.remove();
    removeStyle();
  };
}
