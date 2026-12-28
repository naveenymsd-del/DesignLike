/**
 * Sand garden: a meditation-app hero set in a raked dry garden. The sand is a
 * live heightfield, lit from the upper left, with concentric rings around
 * three stones. Your pointer becomes a wooden rake that draws fresh grooves
 * wherever it goes; a button sweeps the whole garden smooth again.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion, seeded, sizeCanvas } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  cta: string;
  palette: string;
  spacing: number;
  tines: number;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  sandLo: [number, number, number];
  sandHi: [number, number, number];
  bg: string;
  ink: string;
  muted: string;
  btn: string;
  btnText: string;
  rock: [string, string, string];
  moss: string;
  wood: string;
}

const PALETTES: Record<string, Palette> = {
  morning: { sandLo: [178, 162, 136], sandHi: [246, 239, 226], bg: "#e6dccb", ink: "#2a2621", muted: "#57504a", btn: "#2a2621", btnText: "#f5efe4", rock: ["#5b5650", "#34302c", "#1f1c1a"], moss: "#6e7b4e", wood: "#8b6a4a" },
  charcoal: { sandLo: [36, 35, 34], sandHi: [104, 101, 96], bg: "#3b3935", ink: "#f1ece3", muted: "#cfc8bc", btn: "#e9dcc4", btnText: "#24221f", rock: ["#d9d2c6", "#a59d90", "#6e675e"], moss: "#8a9a5b", wood: "#b48a5e" },
  rose: { sandLo: [186, 150, 138], sandHi: [250, 233, 224], bg: "#ecd8cd", ink: "#33231f", muted: "#634a43", btn: "#33231f", btnText: "#fbeee6", rock: ["#6f6460", "#433a37", "#29221f"], moss: "#7d8a57", wood: "#8f6448" },
};

const SERIF = `"Gloock", "Cormorant Garamond", "Iowan Old Style", Georgia, serif`;
const SANS = `"Manrope", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-sg";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:var(--bg);color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} canvas{position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:pan-y;cursor:none}
${R} .sg-vig{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(130% 100% at 30% 40%,transparent 55%,rgba(0,0,0,.16))}
${R} .sg-nav{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .sg-brand{display:inline-flex;align-items:center;gap:10px;font:400 21px/1 ${SERIF}}
${R} .sg-brand svg{width:24px;height:24px}
${R} .sg-links{display:flex;gap:28px;margin-left:auto;font:500 14px/1 ${SANS};color:var(--muted)}
${R} .sg-links a{padding:8px 0;transition:color .25s,letter-spacing .4s cubic-bezier(.2,.8,.2,1)}
${R} .sg-links a:hover{color:var(--ink);letter-spacing:.02em}
${R} .sg-copy{position:absolute;z-index:5;left:clamp(20px,6cqi,96px);top:50%;transform:translateY(-54%);max-width:min(540px,44cqi);pointer-events:none}
${R} .sg-copy>*{pointer-events:auto}
${R} .sg-copy::before{content:"";position:absolute;inset:-70px -90px -70px -110px;z-index:-1;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--bg) 92%,transparent),color-mix(in srgb,var(--bg) 70%,transparent) 62%,transparent)}
${R} h1{margin:0;font:400 clamp(42px,5.6cqi,88px)/.98 ${SERIF};letter-spacing:-.025em;text-wrap:balance}
${R} .sg-sub{margin:22px 0 0;max-width:36ch;font:400 clamp(15px,1.2cqi,18px)/1.6 ${SANS};color:var(--muted);text-wrap:pretty}
${R} .sg-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin-top:30px}
${R} .sg-btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:16px 26px;border-radius:999px;background:var(--btn);color:var(--btnText);font:600 15px/1 ${SANS};overflow:hidden;transition:transform .5s cubic-bezier(.2,1.4,.4,1)}
${R} .sg-btn::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 5px,rgba(255,255,255,.14) 5px 7px);transform:translateX(-101%);transition:transform .7s cubic-bezier(.2,.8,.2,1)}
${R} .sg-btn:hover{transform:translateY(-2px)}${R} .sg-btn:hover::before{transform:none}
${R} .sg-btn:active{transform:scale(.97)}
${R} .sg-btn span{position:relative}
${R} .sg-tool{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:12px 18px;border-radius:999px;border:1.5px solid color-mix(in srgb,var(--ink) 35%,transparent);background:color-mix(in srgb,var(--bg) 55%,transparent);color:var(--ink);font:600 14px/1 ${SANS};cursor:pointer;backdrop-filter:blur(6px);transition:border-color .25s,transform .4s cubic-bezier(.2,1.4,.4,1)}
${R} .sg-tool:hover{border-color:var(--ink);transform:translateY(-2px)}
${R} .sg-tool:active{transform:translateY(1px)}
${R} .sg-tool svg{width:18px;height:18px}
${R} .sg-hint{position:absolute;z-index:5;left:clamp(20px,6cqi,96px);bottom:clamp(18px,3.4cqh,32px);margin:0;font:500 13px/1 ${SANS};color:var(--muted)}
${R} .sg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:2.5px solid var(--ink);outline-offset:4px;border-radius:999px}
@container (max-width:760px){
  ${R} .sg-links{display:none}
  ${R} .sg-copy{top:84px;transform:none;right:20px;max-width:none}
  ${R} h1{font-size:clamp(38px,11cqi,54px)}
  ${R} .sg-sub{font-size:15px;margin-top:14px}
  ${R} .sg-ctas{margin-top:22px}
  ${R} .sg-hint{display:none}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.morning;
}

export function markup(o: Opts): string {
  const p = pal(o);
  return `<div class="dl-sg" style="--bg:${p.bg};--ink:${p.ink};--muted:${p.muted};--btn:${p.btn};--btnText:${p.btnText}">
<style>${CSS}</style>
<canvas aria-hidden="true"></canvas>
<div class="sg-vig" aria-hidden="true"></div>
<header class="sg-nav">
<a class="sg-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="10.6" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".6"/></svg>${esc(o.brand)}</a>
<nav class="sg-links" aria-label="Primary"><a href="#">Sessions</a><a href="#">Sleep</a><a href="#">Teachers</a></nav>
</header>
<div class="sg-copy">
<h1>${esc(o.headline)}</h1>
<p class="sg-sub">Ten-minute sessions for busy heads: no streaks, no chimes, no lotus position. Just somewhere quiet to put your attention.</p>
<div class="sg-ctas"><a class="sg-btn" href="#"><span>${esc(o.cta)}</span></a><button class="sg-tool" type="button" data-sweep><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 5h12M4 5v4M7 5v4M10 5v4M13 5v4M9 5V1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 13c2.3-1.3 4.7-1.3 7 0s4.7 1.3 7 0M2 16c2.3-1.3 4.7-1.3 7 0s4.7 1.3 7 0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>Rake a new pattern</button></div>
</div>
<p class="sg-hint">Your pointer is a rake. Draw in the sand.</p>
<p class="sg-sr" aria-live="polite" data-live></p>
</div>`;
}

interface Stone {
  x: number;
  y: number;
  r: number;
  shape: number[];
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-sg");
  const canvas = el?.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!el || !canvas || !ctx) return () => {};
  const reduced = prefersReducedMotion();
  const p = pal(o);
  const L = listeners();
  const grain = addGrain(el, 0.06, 5);
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const sand = document.createElement("canvas");
  const sctx = sand.getContext("2d");
  const rocks = document.createElement("canvas");
  const rctx = rocks.getContext("2d");
  if (!sctx || !rctx) return () => {};

  let W = 1;
  let H = 1;
  let cell = 3;
  let gw = 1;
  let gh = 1;
  let hgt = new Float32Array(1);
  let mask = new Uint8Array(1);
  let noise = new Uint8Array(1);
  let img: ImageData | null = null;
  let stones: Stone[] = [];
  let sp = 4;
  let pattern = 0;
  let dirty = { x0: 0, y0: 0, x1: 0, y1: 0, any: false };
  let needsDraw = true;
  let sweepX = -1;

  const markDirty = (x0: number, y0: number, x1: number, y1: number) => {
    x0 = Math.max(1, Math.floor(x0));
    y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(gw - 2, Math.ceil(x1));
    y1 = Math.min(gh - 2, Math.ceil(y1));
    if (!dirty.any) dirty = { x0, y0, x1, y1, any: true };
    else dirty = { x0: Math.min(dirty.x0, x0), y0: Math.min(dirty.y0, y0), x1: Math.max(dirty.x1, x1), y1: Math.max(dirty.y1, y1), any: true };
  };

  /** The resting pattern at a cell: straight or wavy lines, with rings around each stone. */
  const rest = (x: number, y: number, pat: number): number => {
    const tau = Math.PI * 2;
    let h = pat === 0 ? Math.cos((tau * y) / sp) : Math.cos((tau * (y + Math.sin((x * tau) / (sp * 16)) * sp * 1.3)) / sp);
    for (const s of stones) {
      const d = Math.hypot(x - s.x, y - s.y);
      const band = s.r + sp * 4.2;
      if (d < band + sp) {
        const w = Math.min(1, Math.max(0, (band + sp - d) / sp));
        const ring = Math.cos((tau * (d - s.r)) / sp);
        h = h * (1 - w) + ring * w;
      }
    }
    return h;
  };

  const layout = () => {
    W = el.clientWidth;
    H = el.clientHeight;
    if (!W || !H) return;
    cell = Math.max(2, Math.round(Math.max(W, H) / 560));
    gw = Math.ceil(W / cell) + 2;
    gh = Math.ceil(H / cell) + 2;
    sp = Math.max(3, o.spacing / cell);
    hgt = new Float32Array(gw * gh);
    mask = new Uint8Array(gw * gh);
    noise = new Uint8Array(gw * gh);
    const rnd = seeded(9);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.floor(rnd() * 255);
    const narrow = W < 760;
    const S = (fx: number, fy: number, fr: number, seed: number): Stone => {
      const r2 = seeded(seed);
      return { x: (fx * W) / cell, y: (fy * H) / cell, r: (fr * Math.min(W, H * 1.6)) / cell, shape: Array.from({ length: 9 }, () => 0.82 + r2() * 0.3) };
    };
    stones = narrow
      ? [S(0.7, 0.72, 0.19, 3), S(0.2, 0.88, 0.08, 7), S(0.9, 0.95, 0.06, 11)]
      : [S(0.7, 0.56, 0.085, 3), S(0.88, 0.3, 0.04, 7), S(0.58, 0.85, 0.045, 11)];
    for (let y = 0; y < gh; y++)
      for (let x = 0; x < gw; x++) {
        const i = y * gw + x;
        hgt[i] = rest(x, y, pattern);
        for (const s of stones) if (Math.hypot(x - s.x, y - s.y) < s.r * 1.08) mask[i] = 1;
      }
    sand.width = gw;
    sand.height = gh;
    img = sctx.createImageData(gw, gh);
    dirty = { x0: 1, y0: 1, x1: gw - 2, y1: gh - 2, any: true };
    shade();
    paintRocks();
    needsDraw = true;
  };

  /** Lights the dirty part of the heightfield into the sand image (key light from the upper left). */
  const shade = () => {
    if (!img || !dirty.any) return;
    const d = img.data;
    const gain = sp * 0.085;
    const [lr, lg, lb] = p.sandLo;
    const [hr, hg, hb] = p.sandHi;
    for (let y = dirty.y0; y <= dirty.y1; y++)
      for (let x = dirty.x0; x <= dirty.x1; x++) {
        const i = y * gw + x;
        const dx = hgt[i + 1] - hgt[i - 1];
        const dy = hgt[i + gw] - hgt[i - gw];
        let s = 0.62 - (dx * 0.62 + dy * 0.78) * gain;
        s += (noise[i] - 128) / 2600;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const j = i * 4;
        d[j] = lr + (hr - lr) * s;
        d[j + 1] = lg + (hg - lg) * s;
        d[j + 2] = lb + (hb - lb) * s;
        d[j + 3] = 255;
      }
    sctx.putImageData(img, 0, 0, dirty.x0, dirty.y0, dirty.x1 - dirty.x0 + 1, dirty.y1 - dirty.y0 + 1);
    dirty.any = false;
    needsDraw = true;
  };

  /** Stones are painted once at full resolution: contact shadow, body with key and rim light, moss. */
  const paintRocks = () => {
    const k = Math.min(window.devicePixelRatio || 1, 1.75);
    rocks.width = Math.round(W * k);
    rocks.height = Math.round(H * k);
    rctx.setTransform(k, 0, 0, k, 0, 0);
    rctx.clearRect(0, 0, W, H);
    for (const s of stones) {
      const cx = s.x * cell;
      const cy = s.y * cell;
      const r = s.r * cell;
      const path = new Path2D();
      s.shape.forEach((m, i) => {
        const a = (i / s.shape.length) * Math.PI * 2;
        const nx = cx + Math.cos(a) * r * m;
        const ny = cy + Math.sin(a) * r * m * 0.82;
        if (i === 0) path.moveTo(nx, ny);
        else {
          const pa = ((i - 0.5) / s.shape.length) * Math.PI * 2;
          const pm = (m + s.shape[i - 1]) / 2 + 0.08;
          path.quadraticCurveTo(cx + Math.cos(pa) * r * pm, cy + Math.sin(pa) * r * pm * 0.82, nx, ny);
        }
      });
      path.closePath();
      const g = rctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1);
      g.addColorStop(0, p.rock[0]);
      g.addColorStop(0.55, p.rock[1]);
      g.addColorStop(1, p.rock[2]);
      // Contact shadow cast down-right onto the sand (canvas shadows are in device pixels).
      rctx.shadowColor = "rgba(20,14,8,.45)";
      rctx.shadowBlur = Math.max(4, r * 0.28) * k;
      rctx.shadowOffsetX = r * 0.14 * k;
      rctx.shadowOffsetY = r * 0.2 * k;
      rctx.fillStyle = g;
      rctx.fill(path);
      rctx.shadowColor = "transparent";
      rctx.save();
      rctx.clip(path);
      const moss = rctx.createRadialGradient(cx + r * 0.2, cy + r * 0.75, 0, cx + r * 0.2, cy + r * 0.75, r * 0.8);
      moss.addColorStop(0, p.moss);
      moss.addColorStop(1, "rgba(0,0,0,0)");
      rctx.globalAlpha = 0.45;
      rctx.fillStyle = moss;
      rctx.fillRect(cx - r * 1.2, cy - r, r * 2.4, r * 2);
      rctx.globalAlpha = 0.35;
      rctx.strokeStyle = "#fff";
      rctx.lineWidth = Math.max(1, r * 0.05);
      rctx.translate(r * 0.04, r * 0.05);
      rctx.stroke(path);
      rctx.restore();
    }
  };

  /* ------------------------------------------------------------------ rake */
  const rake = { x: -1, y: -1, ang: 0, on: false, seen: false };
  const halfWidth = () => (Math.max(3, Math.min(7, Math.round(o.tines))) * sp) / 2;

  const stamp = (x: number, y: number, dx: number, dy: number, len: number) => {
    const hw = halfWidth();
    const nx = -dy;
    const ny = dx;
    const reach = hw + len + 2;
    const x0 = Math.max(1, Math.floor(x - reach));
    const x1 = Math.min(gw - 2, Math.ceil(x + reach));
    const y0 = Math.max(1, Math.floor(y - reach));
    const y1 = Math.min(gh - 2, Math.ceil(y + reach));
    const tau = Math.PI * 2;
    for (let yy = y0; yy <= y1; yy++)
      for (let xx = x0; xx <= x1; xx++) {
        const i = yy * gw + xx;
        if (mask[i]) continue;
        const rx = xx - x;
        const ry = yy - y;
        const along = rx * dx + ry * dy;
        if (along < -len - 1 || along > 1) continue;
        const across = rx * nx + ry * ny;
        const a = Math.abs(across);
        if (a > hw) continue;
        const w = Math.min(1, (hw - a) / (sp * 0.6)) * 0.85;
        hgt[i] = hgt[i] * (1 - w) + Math.cos((tau * (across + sp / 2)) / sp) * w;
      }
    markDirty(x0, y0, x1, y1);
  };

  const rakeTo = (cx: number, cy: number) => {
    const x = cx / cell;
    const y = cy / cell;
    if (rake.x < 0) {
      rake.x = x;
      rake.y = y;
      return;
    }
    const mx = x - rake.x;
    const my = y - rake.y;
    const dist = Math.hypot(mx, my);
    if (dist < 0.6) return;
    const target = Math.atan2(my, mx);
    let da = target - rake.ang;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    rake.ang += da * Math.min(1, 0.25 + dist / 30);
    const dx = Math.cos(rake.ang);
    const dy = Math.sin(rake.ang);
    const steps = Math.ceil(dist / 1.2);
    for (let s = 1; s <= steps; s++) stamp(rake.x + (mx * s) / steps, rake.y + (my * s) / steps, dx, dy, dist / steps + 0.5);
    rake.x = x;
    rake.y = y;
  };

  const local = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    const s = W / (r.width || 1);
    return [(e.clientX - r.left) * s, (e.clientY - r.top) * s];
  };

  if (!o.card) {
    let down = false;
    L.on(canvas, "pointerdown", (e: PointerEvent) => {
      down = true;
      rake.x = -1;
      const [x, y] = local(e);
      rakeTo(x, y);
    });
    L.on(window, "pointerup", () => {
      down = false;
    });
    L.on(canvas, "pointermove", (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !down) return;
      const [x, y] = local(e);
      rake.on = true;
      rake.seen = true;
      rakeTo(x, y);
      if (reduced) {
        shade();
        draw();
      }
    });
    L.on(canvas, "pointerleave", () => {
      rake.on = false;
      rake.x = -1;
      needsDraw = true;
      if (reduced) draw();
    });
  }

  const draw = () => {
    const { k } = sizeCanvas(canvas, 1.75);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sand, cell * 0.5, cell * 0.5, gw - 1, gh - 1, 0, 0, (gw - 1) * cell, (gh - 1) * cell);
    ctx.drawImage(rocks, 0, 0, W, H);
    if (rake.on && rake.x >= 0) {
      // The rake head: a wooden bar with tines, drawn across the direction of travel, with a soft shadow.
      const hw = halfWidth() * cell;
      ctx.save();
      ctx.translate(rake.x * cell, rake.y * cell);
      ctx.rotate(rake.ang + Math.PI / 2);
      ctx.fillStyle = "rgba(20,12,6,.22)";
      ctx.fillRect(-hw + 4, 6, hw * 2, 9);
      const tines = Math.max(3, Math.min(7, Math.round(o.tines)));
      ctx.fillStyle = p.wood;
      for (let t = 0; t < tines; t++) {
        const tx = -hw + sp * cell * (t + 0.5);
        ctx.fillRect(tx - 1.5, -2, 3, 10);
      }
      const g = ctx.createLinearGradient(0, -9, 0, 1);
      g.addColorStop(0, "#c9a57c");
      g.addColorStop(1, p.wood);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-hw - 4, -9, hw * 2 + 8, 9, 4);
      ctx.fill();
      ctx.fillStyle = p.wood;
      ctx.fillRect(-2.5, -60, 5, 52);
      ctx.restore();
    }
    needsDraw = false;
  };

  /* ----------------------------------------------------------------- sweep */
  const sweep = () => {
    pattern = (pattern + 1) % 2;
    const name = pattern === 0 ? "straight lines" : "slow waves";
    if (liveRegion) liveRegion.textContent = `The garden is raked into ${name}.`;
    if (reduced) {
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) hgt[y * gw + x] = rest(x, y, pattern);
      dirty = { x0: 1, y0: 1, x1: gw - 2, y1: gh - 2, any: true };
      shade();
      draw();
      return;
    }
    sweepX = 0;
  };
  const sweepBtn = el.querySelector<HTMLButtonElement>("[data-sweep]");
  if (sweepBtn) L.on(sweepBtn, "click", sweep);

  const advanceSweep = (dt: number) => {
    if (sweepX < 0) return;
    const from = Math.floor(sweepX);
    sweepX += (gw / 1.6) * dt;
    const to = Math.min(gw - 1, Math.floor(sweepX));
    for (let x = from; x <= to; x++) for (let y = 0; y < gh; y++) hgt[y * gw + x] = rest(x, y, pattern);
    markDirty(from - 1, 1, to + 1, gh - 2);
    if (sweepX >= gw) sweepX = -1;
  };

  layout();
  draw();
  const ro = new ResizeObserver(() => {
    if (Math.abs(el.clientWidth - W) < 2 && Math.abs(el.clientHeight - H) < 2) return;
    layout();
    draw();
  });
  ro.observe(el);

  let cardT = 0;
  const loop = frameLoop(
    el,
    (_time, dt) => {
      if (o.card) {
        // Card loop: a rake traces a slow figure-eight around the large stone, then the garden resets.
        cardT += dt;
        const s = stones[0];
        if (s) {
          const t = cardT * 0.55;
          const cx = (s.x + Math.sin(t) * s.r * 3.2) * cell;
          const cy = (s.y + Math.sin(t * 2) * s.r * 1.3) * cell;
          rake.on = true;
          rakeTo(cx, cy);
        }
        if (cardT > 12) {
          cardT = 0;
          rake.x = -1;
          sweep();
        }
      }
      advanceSweep(dt);
      shade();
      if (needsDraw || rake.on) draw();
    },
    reduced,
    0,
  );

  return () => {
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
  };
}
