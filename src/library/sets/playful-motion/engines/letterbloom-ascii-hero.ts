/**
 * Letterbloom: an anemone grown from letters on a calm blue field. The flower
 * is painted each frame into a tiny offscreen canvas, one pixel per character
 * cell; every lit pixel becomes a glyph whose weight follows the paint's
 * density and whose colour follows the paint. It grows stem first, leaves
 * unfurl, the bud swells and the petals open one by one on springs. Glyphs
 * scramble as they arrive, then keep shimmering, re-rolling a few at a time.
 * The stem leans towards the cursor and letters near it scatter like pollen.
 * Small HUD notes in the corners give the scene, the subject and the render
 * progress.
 */
import { addGrain, clamp01, esc, FONTS, frameLoop, hash2, hexRgb, listeners, mixHex, prefersReducedMotion, sizeCanvas, smooth, spring, springTo } from "./_kit";

export interface Opts {
  headline: string;
  subject: string;
  petals: number;
  petalColor: string;
  sky: string;
  charset: string;
  cell: number;
  card: boolean;
  embedded: boolean;
}

const NAME = ".dl-lb";
const CSS = `
${NAME}{position:absolute;inset:0;overflow:hidden;container-type:size;color:#f6f8fd;font-family:${FONTS.sans};background:linear-gradient(180deg,var(--top) 0%,var(--sky) 46%,var(--low) 100%);-webkit-font-smoothing:antialiased;isolation:isolate}
${NAME} *{box-sizing:border-box}
${NAME} .lb-glow{position:absolute;inset:0;background:radial-gradient(34% 40% at var(--gx,62%) var(--gy,38%),var(--glow),transparent 72%),radial-gradient(70% 30% at 50% 102%,rgba(8,14,40,.45),transparent 70%);pointer-events:none}
${NAME} .lb-art{position:absolute;inset:0;margin:0}
${NAME} canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
${NAME} .lb-hud{position:absolute;z-index:3;display:flex;flex-direction:column;gap:3px;font-size:12.5px;line-height:1.35;font-variant-numeric:tabular-nums;text-shadow:0 1px 8px rgba(10,20,50,.35)}
${NAME} .lb-hud span{color:rgba(246,248,253,.8)}
${NAME} .lb-hud b{font-weight:550;color:#fff}
${NAME} .lb-tl{left:clamp(18px,3.2cqi,44px);top:clamp(16px,3.4cqh,36px)}
${NAME} .lb-tr{right:clamp(18px,3.2cqi,44px);top:clamp(16px,3.4cqh,36px);text-align:right}
${NAME} .lb-num{display:inline-flex;align-items:baseline;gap:8px}
${NAME} .lb-num b{font:400 30px/1 ${FONTS.serif};letter-spacing:-.01em}
${NAME} .lb-copy{position:absolute;z-index:3;left:clamp(18px,3.2cqi,44px);bottom:clamp(20px,5cqh,56px);max-width:min(560px,44cqi)}
${NAME} h1{margin:0;font:400 clamp(44px,6.4cqi,96px)/.92 ${FONTS.serif};letter-spacing:-.02em;text-wrap:balance;text-shadow:0 2px 24px rgba(10,20,50,.3)}
${NAME} h1 em{font-style:italic;color:var(--petal-text)}
${NAME} .lb-copy p{margin:18px 0 0;max-width:38ch;font-size:clamp(15px,1.2cqi,17px);line-height:1.55;color:rgba(246,248,253,.86)}
${NAME} .lb-br{position:absolute;z-index:3;right:clamp(18px,3.2cqi,44px);bottom:clamp(20px,5cqh,56px);display:flex;flex-direction:column;align-items:flex-end;gap:12px}
${NAME} .lb-prog{display:flex;align-items:center;gap:10px;font-size:12.5px;font-variant-numeric:tabular-nums;color:rgba(246,248,253,.82)}
${NAME} .lb-prog b{color:#fff;font-weight:550;min-width:4ch;text-align:right}
${NAME} .lb-bar{position:relative;width:120px;height:2px;background:rgba(246,248,253,.25);border-radius:2px;overflow:hidden}
${NAME} .lb-bar i{position:absolute;inset:0;background:#fff;transform-origin:left;transform:scaleX(var(--p,0))}
${NAME} .lb-hint{font-size:12.5px;color:rgba(246,248,253,.74)}
${NAME} .lb-ctl{display:flex;gap:8px}
${NAME} .lb-btn{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(246,248,253,.42);background:rgba(246,248,253,.1);backdrop-filter:blur(10px);color:#fff;font:550 13.5px/1 ${FONTS.sans};cursor:pointer;transition:background .25s,border-color .25s,transform .5s cubic-bezier(.3,1.7,.5,1)}
${NAME} .lb-btn svg{width:16px;height:16px;transition:transform .7s cubic-bezier(.3,1.5,.5,1)}
${NAME} .lb-btn:hover{background:rgba(246,248,253,.22);border-color:rgba(246,248,253,.7);transform:translateY(-2px)}
${NAME} .lb-regrow:hover svg{transform:rotate(-200deg)}
${NAME} .lb-btn:active{transform:scale(.95)}
${NAME} [hidden]{display:none!important}
${NAME} :focus-visible{outline:2px solid #fff;outline-offset:3px;box-shadow:0 0 0 5px rgba(20,30,80,.55)}
${NAME} .lb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container (max-width:720px){
  ${NAME} .lb-copy{max-width:none;right:clamp(18px,3.2cqi,44px);bottom:96px}
  ${NAME} h1{font-size:clamp(40px,12cqi,60px)}
  ${NAME} .lb-copy p{margin-top:12px;font-size:14.5px}
  ${NAME} .lb-br{left:clamp(18px,3.2cqi,44px);bottom:24px;flex-direction:row;align-items:center;justify-content:space-between}
  ${NAME} .lb-hint{display:none}
  ${NAME} .lb-prog{flex-direction:column;align-items:flex-start;gap:6px}
  ${NAME} .lb-bar{width:72px}
  ${NAME} .lb-tl .lb-cap{display:none}
  ${NAME} canvas{-webkit-mask:linear-gradient(180deg,#000 58%,rgba(0,0,0,.22) 72%);mask:linear-gradient(180deg,#000 58%,rgba(0,0,0,.22) 72%)}
}
`;

function cleanCharset(c: string): string {
  const chars = Array.from(String(c).replace(/\s+/g, ""));
  return chars.length >= 2 ? chars.slice(0, 24).join("") : ".:-=+*#%@";
}

function vars(o: Opts): string {
  const [r, g, b] = hexRgb(mixHex(o.petalColor, "#ffffff", 0.55));
  return [
    `--top:${mixHex(o.sky, "#1d2f66", 0.12)}`,
    `--sky:${o.sky}`,
    `--low:${mixHex(o.sky, "#121d44", 0.5)}`,
    `--glow:rgba(${r},${g},${b},.2)`,
    `--petal-text:${mixHex(o.petalColor, "#ffffff", 0.35)}`,
  ].join(";");
}

export function markup(o: Opts): string {
  const n = Math.round(Math.max(5, Math.min(12, o.petals)));
  const cs = cleanCharset(o.charset);
  const subject = esc(o.subject.trim() || "Anemone, field study");
  const head = esc(o.headline.trim() || "Grown, not rendered.");
  const h = head.replace(/^(\S+)(.*)$/, (_m, a: string, b: string) => (b ? `${a}<em>${b}</em>` : a));
  return `<div class="dl-lb" style="${vars(o)}">
<style>${CSS}</style>
<div class="lb-glow" aria-hidden="true"></div>
<figure class="lb-art" role="img" aria-label="An anemone with ${n} petals drawn entirely in letters, growing from its stem on a calm blue field"><canvas aria-hidden="true"></canvas></figure>
<div class="lb-hud lb-tl" aria-hidden="true"><span class="lb-num"><b>03</b><span>Scene</span></span><span class="lb-cap">A bloom grown from type</span></div>
<div class="lb-hud lb-tr"><span>Subject</span><b>${subject}</b><span>${n} petals, ${Array.from(cs).length} glyphs</span></div>
<div class="lb-copy"><h1>${h}</h1><p>A living specimen set in ${Array.from(cs).length} glyphs. Come closer and it leans in; touch it and the letters scatter.</p></div>
<div class="lb-br">
<div class="lb-prog" aria-hidden="true"><span>Render</span><span class="lb-bar"><i></i></span><b class="lb-pct">0%</b></div>
<span class="lb-hint" aria-hidden="true">Move across the flower to scatter its letters</span>
<div class="lb-ctl"><button type="button" class="lb-btn lb-regrow"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V7m0 0c0-2.8 2-4.5 5-4.5 0 2.8-2 4.5-5 4.5Zm0 2C8 6.6 6.4 5 4 5c0 2.4 1.6 4 4 4Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Regrow</button><button type="button" class="lb-btn lb-pause"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="lb-ico" d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/></svg><span class="lb-pause-t">Pause</span></button></div>
</div>
<p class="lb-sr lb-live" aria-live="polite"></p>
</div>`;
}

interface Geo {
  w: number;
  h: number;
  R: number;
  bx: number;
  hy: number;
}

function geometry(w: number, h: number): Geo {
  const narrow = w < 720;
  const R = narrow ? Math.min(w * 0.33, h * 0.17) : Math.min(w * 0.2, h * 0.25);
  return { w, h, R, bx: narrow ? w * 0.6 : w * 0.64, hy: narrow ? h * 0.3 : h * 0.37 };
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-lb");
  const canvas = el?.querySelector<HTMLCanvasElement>("canvas");
  const ctx = canvas?.getContext("2d");
  if (!el || !canvas || !ctx) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const grain = addGrain(el, 0.03, 11);
  const chars = Array.from(cleanCharset(o.charset));
  const NP = Math.round(Math.max(5, Math.min(12, o.petals)));
  const cellH = Math.max(8, Math.min(20, o.cell || 12));
  const cellW = cellH * 0.64;
  const off = document.createElement("canvas");
  const g = off.getContext("2d", { willReadFrequently: true });
  if (!g) return () => {};
  const pctEl = el.querySelector<HTMLElement>(".lb-pct");
  const bar = el.querySelector<HTMLElement>(".lb-bar");
  const regrowBtn = el.querySelector<HTMLButtonElement>(".lb-regrow");
  const pauseBtn = el.querySelector<HTMLButtonElement>(".lb-pause");
  const pauseT = el.querySelector<HTMLElement>(".lb-pause-t");
  const ico = el.querySelector<SVGPathElement>(".lb-ico");
  const live = el.querySelector<HTMLElement>(".lb-live");

  const petal = o.petalColor;
  const C = {
    deep: mixHex(petal, "#a8325a", 0.5),
    mid: petal,
    tip: mixHex(petal, "#fff4ec", 0.4),
    stem: "#8fd3b0",
    stemHi: "#d4f5e0",
    leafD: "#3f9a78",
    leafL: "#b4e8c6",
    centre: "#241c48",
    stamen: "#ffe6a3",
  };
  const petalJitter = Array.from({ length: NP }, (_, i) => 0.9 + hash2(i, 3) * 0.2);

  let cols = 0;
  let rows = 0;
  let lit = new Float32Array(0);
  let geo = geometry(1, 1);
  // Glyph atlases: one strip of every glyph per (quantised) colour, drawn with drawImage, far cheaper than fillText.
  const atlases = new Map<number, HTMLCanvasElement>();
  let atlasK = 1;
  let gw = 1;
  let gh = 1;
  const atlasFor = (r: number, gg: number, b: number): HTMLCanvasElement | null => {
    const key = ((r >> 4) << 8) | ((gg >> 4) << 4) | (b >> 4);
    let a = atlases.get(key);
    if (!a) {
      if (atlases.size > 400) atlases.clear();
      a = document.createElement("canvas");
      a.width = gw * chars.length;
      a.height = gh;
      const ac = a.getContext("2d");
      if (!ac) return null;
      ac.font = `500 ${cellH * 1.02 * atlasK}px ${FONTS.mono}`;
      ac.textAlign = "center";
      ac.textBaseline = "middle";
      ac.fillStyle = `rgb(${(r >> 4) * 17},${(gg >> 4) * 17},${(b >> 4) * 17})`;
      chars.forEach((c, i) => ac.fillText(c, i * gw + gw / 2, gh / 2));
      atlases.set(key, a);
    }
    return a;
  };

  const resize = () => {
    const { w, h } = sizeCanvas(canvas, 2);
    geo = geometry(w, h);
    cols = Math.max(1, Math.ceil(w / cellW));
    rows = Math.max(1, Math.ceil(h / cellH));
    off.width = cols;
    off.height = rows;
    lit = new Float32Array(cols * rows).fill(-1);
    atlasK = canvas.width / Math.max(1, w);
    gw = Math.max(2, Math.ceil(cellW * atlasK * 1.5));
    gh = Math.max(2, Math.ceil(cellH * atlasK * 1.3));
    atlases.clear();
    el.style.setProperty("--gx", `${((geo.bx / w) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((geo.hy / h) * 100).toFixed(1)}%`);
  };

  const pointer = { x: -9999, y: -9999, on: spring(0, 60, 14), lean: spring(0, 18, 6) };
  let growStart = 0;
  let lastPct = -1;

  const bez = (p0: number, p1: number, p2: number, u: number) => (1 - u) * (1 - u) * p0 + 2 * (1 - u) * u * p1 + u * u * p2;

  /** Paints the flower into the offscreen cell canvas (in CSS px through a scaling transform). */
  const paint = (time: number, tg: number) => {
    const { h, R, bx, hy } = geo;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cols, rows);
    g.setTransform(1 / cellW, 0, 0, 1 / cellH, 0, 0);
    const sway = reduced ? 0 : (Math.sin(time * 0.8) * 0.6 + Math.sin(time * 1.37 + 1) * 0.3) * R * 0.07;
    const lean = pointer.lean.x * R * 0.45;
    const hx = bx + sway + lean;
    const hyy = hy + Math.abs(lean) * 0.06;
    const x0 = bx - R * 0.1;
    const y0 = h + 8;
    const cx = bx - R * 0.55 + (sway + lean) * 0.25;
    const cy = (y0 + hyy) / 2 + R * 0.35;
    const gs = 1 - Math.pow(1 - clamp01(tg / 2), 3);

    // Stem.
    if (gs > 0) {
      const steps = 40;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * gs;
        const px = bez(x0, cx, hx, u);
        const py = bez(y0, cy, hyy, u);
        if (i) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.strokeStyle = C.stem;
      g.globalAlpha = 0.95;
      g.lineWidth = Math.max(cellW * 1.7, R * 0.055);
      g.stroke();
      g.strokeStyle = C.stemHi;
      g.globalAlpha = 0.55;
      g.lineWidth = cellW * 0.55;
      g.stroke();
      g.globalAlpha = 1;
    }

    // Leaves unfurl from the stem.
    const leaves: [number, number, number][] = [
      [0.3, 1, 1.05],
      [0.52, -1, 0.82],
    ];
    leaves.forEach(([u, side, size], k) => {
      if (gs < u) return;
      const open = Math.max(0, springTo(tg - 0.9 - k * 0.4, 7, 3.2));
      if (open <= 0.01) return;
      const px = bez(x0, cx, hx, u);
      const py = bez(y0, cy, hyy, u);
      const tx = 2 * (1 - u) * (cx - x0) + 2 * u * (hx - cx);
      const ty = 2 * (1 - u) * (cy - y0) + 2 * u * (hyy - cy);
      const ang = Math.atan2(ty, tx) + side * (1.0 - 0.15 * open) + (reduced ? 0 : Math.sin(time * 1.1 + k) * 0.04);
      const len = R * size * open;
      const wid = len * 0.3;
      g.save();
      g.translate(px, py);
      g.rotate(ang);
      const grd = g.createLinearGradient(0, 0, len, 0);
      grd.addColorStop(0, C.leafD);
      grd.addColorStop(1, C.leafL);
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(len * 0.45, -wid * side, len, side * wid * 0.25);
      g.quadraticCurveTo(len * 0.5, wid * 0.55 * side, 0, 0);
      g.fill();
      g.strokeStyle = C.leafD;
      g.globalAlpha = 0.9;
      g.lineWidth = cellW * 0.5;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(len * 0.5, -wid * 0.2 * side, len * 0.9, side * wid * 0.18);
      g.stroke();
      g.globalAlpha = 1;
      g.restore();
    });

    // Bud, then petals opening one by one (drawn back to front on a tilted plane).
    const tilt = 0.74;
    const bud = smooth(1.5, 2.3, tg) * (1 - smooth(2.6, 3.6, tg));
    if (bud > 0.01) {
      g.fillStyle = C.deep;
      g.beginPath();
      g.ellipse(hx, hyy - R * 0.08 * bud, R * 0.15 * bud, R * 0.24 * bud, 0, 0, Math.PI * 2);
      g.fill();
    }
    const rot = -Math.PI / 2 + 0.35 + (reduced ? 0 : Math.sin(time * 0.5) * 0.04);
    const order: { a: number; open: number; i: number }[] = [];
    for (let i = 0; i < NP; i++) {
      const open = Math.max(0, springTo(tg - 2.3 - i * 0.12, 6, 3.3));
      if (open <= 0.01) continue;
      let target = rot + (i * Math.PI * 2) / NP;
      let rel = (((target + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      rel *= Math.min(1, open);
      target = -Math.PI / 2 + rel;
      order.push({ a: target, open, i });
    }
    order.sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
    for (const p of order) {
      const len = R * petalJitter[p.i] * Math.min(1.1, p.open);
      const wid = len * (5.2 / (NP + 6)) * 0.62 + R * 0.03;
      const back = Math.sin(p.a) < 0;
      g.save();
      g.translate(hx, hyy);
      g.scale(1, tilt);
      g.rotate(p.a);
      const grd = g.createLinearGradient(0, 0, len, 0);
      grd.addColorStop(0, C.deep);
      grd.addColorStop(0.32, C.mid);
      grd.addColorStop(1, C.tip);
      g.fillStyle = grd;
      g.globalAlpha = back ? 0.78 : 0.97;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(len * 0.18, -wid * 0.55, len * 0.62, -wid * 1.15, len * 0.96, -wid * 0.32);
      g.quadraticCurveTo(len * 1.04, 0, len * 0.96, wid * 0.32);
      g.bezierCurveTo(len * 0.62, wid * 1.15, len * 0.18, wid * 0.55, 0, 0);
      g.fill();
      g.globalAlpha = 0.55;
      g.strokeStyle = C.deep;
      g.lineWidth = cellW * 0.6;
      g.beginPath();
      g.moveTo(len * 0.12, 0);
      g.lineTo(len * 0.82, 0);
      g.stroke();
      g.restore();
    }
    g.globalAlpha = 1;

    // Dark centre and a ring of stamens.
    const core = smooth(2.4, 3.2, tg);
    if (core > 0.01) {
      g.fillStyle = C.centre;
      g.beginPath();
      g.ellipse(hx, hyy, R * 0.17 * core, R * 0.17 * core * tilt * 1.2, 0, 0, Math.PI * 2);
      g.fill();
    }
    const st = Math.max(0, springTo(tg - 3.6, 9, 4));
    if (st > 0.01) {
      g.fillStyle = C.stamen;
      const n = NP * 3;
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + 0.2;
        const rr = R * (0.2 + 0.08 * hash2(j, 9)) * st;
        g.beginPath();
        g.ellipse(hx + Math.cos(a) * rr, hyy + Math.sin(a) * rr * tilt, cellW * 0.6, cellH * 0.45, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  };

  const dust = Array.from({ length: 40 }, (_, i) => ({ x: hash2(i, 1), y: hash2(i, 2), s: 0.3 + hash2(i, 4) * 0.7, c: [".", "·", "+", "'"][i % 4] }));

  const draw = (time: number) => {
    const tg = reduced ? 30 : time - growStart;
    if (!cols) return;
    paint(time, tg);
    const img = g.getImageData(0, 0, cols, rows).data;
    const { w, h } = geo;
    const k = canvas.width / Math.max(1, w);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = `500 ${cellH * 1.02}px ${FONTS.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Drifting glyph dust in the air.
    ctx.fillStyle = "#ffffff";
    for (const d of dust) {
      const y = ((d.y - (reduced ? 0 : time * 0.012 * d.s)) % 1 + 1) % 1;
      ctx.globalAlpha = 0.18 + 0.2 * d.s;
      ctx.fillText(d.c, d.x * w, y * h);
    }

    const ps = pointer.on.x;
    const rad = 110;
    const last = chars.length - 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const a = img[i * 4 + 3];
        if (a < 20) continue;
        const R8 = img[i * 4];
        const G8 = img[i * 4 + 1];
        const B8 = img[i * 4 + 2];
        const luma = (0.3 * R8 + 0.59 * G8 + 0.11 * B8) / 255;
        let idx = Math.round(clamp01((a / 255) * (1.18 - 0.55 * luma)) * last);
        if (lit[i] < 0) lit[i] = tg;
        let x = (c + 0.5) * cellW;
        let y = (r + 0.5) * cellH;
        let ci: number;
        if (!reduced && tg - lit[i] < 0.42) {
          ci = Math.floor(hash2(i, Math.floor(time * 24)) * chars.length);
        } else {
          if (!reduced && hash2(i, Math.floor(time * 6 + hash2(i, 5) * 6)) < 0.07) idx = Math.max(0, Math.min(last, idx + (hash2(i, 77) < 0.5 ? -1 : 1)));
          ci = idx;
        }
        if (ps > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < rad && dist > 0.1) {
            const f = (1 - dist / rad) * (1 - dist / rad) * 30 * ps;
            x += (dx / dist) * f;
            y += (dy / dist) * f;
            if (f > 6) ci = Math.floor(hash2(i, Math.floor(time * 18)) * chars.length);
          }
        }
        const atlas = atlasFor(R8, G8, B8);
        if (!atlas) continue;
        ctx.globalAlpha = 0.62 + 0.38 * (a / 255);
        ctx.drawImage(atlas, ci * gw, 0, gw, gh, x - gw / (2 * atlasK), y - gh / (2 * atlasK), gw / atlasK, gh / atlasK);
      }
    }
    ctx.globalAlpha = 1;

    const pct = Math.round(clamp01(tg / 4.6) * 100);
    if (pct !== lastPct) {
      lastPct = pct;
      if (pctEl) pctEl.textContent = `${pct}%`;
      bar?.style.setProperty("--p", String(pct / 100));
    }
  };

  resize();
  const ro = new ResizeObserver(() => {
    resize();
    loop.wake();
  });
  ro.observe(el);

  L.on(el, "pointermove", (e: PointerEvent) => {
    if (reduced) return;
    const r = canvas.getBoundingClientRect();
    const s = r.width ? geo.w / r.width : 1;
    pointer.x = (e.clientX - r.left) * s;
    pointer.y = (e.clientY - r.top) * s;
    pointer.on.target = 1;
    pointer.lean.target = Math.max(-1, Math.min(1, ((pointer.x - geo.bx) / geo.w) * 2.2));
  });
  L.on(el, "pointerleave", () => {
    pointer.on.target = 0;
    pointer.lean.target = 0;
  });

  let now = 0;
  let cardAt = 11;
  const loop = frameLoop(
    el,
    (time, dt) => {
      now = time;
      if (o.card && !reduced) {
        if (time > cardAt) {
          cardAt = time + 11;
          growStart = time;
          lit.fill(-1);
        }
        pointer.lean.target = Math.sin(time * 0.6) * 0.5;
      }
      if (dt > 0) {
        pointer.on.step(dt);
        pointer.lean.step(dt);
      }
      draw(time);
    },
    reduced,
  );

  const setPlaying = (play: boolean) => {
    loop.setPaused(!play);
    if (pauseT) pauseT.textContent = play ? "Pause" : "Play";
    ico?.setAttribute("d", play ? "M4 3h3v10H4zM9 3h3v10H9z" : "M4.5 2.5 13 8l-8.5 5.5z");
  };
  if (reduced) {
    const hint = el.querySelector<HTMLElement>(".lb-hint");
    if (hint) hint.hidden = true;
    if (regrowBtn) regrowBtn.hidden = true;
    if (pauseBtn) pauseBtn.hidden = true;
  } else {
    if (pauseBtn) L.on(pauseBtn, "click", () => setPlaying(loop.paused()));
    if (regrowBtn)
      L.on(regrowBtn, "click", () => {
        growStart = now;
        lit.fill(-1);
        setPlaying(true);
        if (live) live.textContent = "Regrowing the flower";
      });
  }

  return () => {
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
  };
}
