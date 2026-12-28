/**
 * Thermal house: a home-retrofit hero. A calm winter street at dusk (two
 * brick houses, snow on the roofs, warm windows, a bare tree and a lamp) is
 * drawn in SVG. The pointer is a thermal camera: inside its lens the same
 * street appears in false colour, showing heat pouring out of the leaky
 * house on the left while its retrofitted neighbour stays cool, with a live
 * temperature readout under the crosshair.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion, sizeCanvas } from "./_kit";

export interface Opts {
  headline: string;
  brand: string;
  cta: string;
  camera: string;
  lens: number;
  unit: string;
  card: boolean;
  embedded: boolean;
}

const SANS = `"Hanken Grotesk", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

/** Colour ramps for the false-colour layer, low to high. */
const RAMPS: Record<string, string[]> = {
  ironbow: ["#05040f", "#22095a", "#6a0d83", "#b5245c", "#e7542a", "#f99b1f", "#fde05a", "#fffbe8"],
  arctic: ["#03122b", "#0a3d75", "#1b78b3", "#45b4d6", "#a5e3ea", "#f3d27a", "#f58b3b", "#fff4e4"],
  white: ["#050505", "#2a2a2a", "#555555", "#808080", "#aaaaaa", "#d2d2d2", "#eeeeee", "#ffffff"],
};

const TMIN = -6;
const TMAX = 26;
const VW = 1000;
const VH = 700;

const R = ".dl-th";
const CSS = `
${R}{--snowH:calc(min(66cqi,124cqh) * .0605);position:absolute;inset:0;overflow:hidden;container-type:size;background:linear-gradient(180deg,#0d1626 0%,#1b2a44 52%,#33476a 78%,#41557a 100%);color:#f2eee6;font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .th-stars{position:absolute;inset:0 0 40% 0;background-image:radial-gradient(1px 1px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 32% 8%,#fff,transparent),radial-gradient(1.5px 1.5px at 58% 22%,#fff,transparent),radial-gradient(1px 1px at 77% 12%,#fff,transparent),radial-gradient(1px 1px at 88% 30%,#fff,transparent),radial-gradient(1px 1px at 46% 34%,#fff,transparent);opacity:.55}
${R} .th-snow{position:absolute;left:0;right:0;bottom:0;height:var(--snowH);background:linear-gradient(180deg,#c9d6e6,#9fb1c9);border-top:2px solid #eef3f8}
${R} .th-box{position:absolute;z-index:2;right:0;bottom:0;width:min(66cqi,124cqh);aspect-ratio:10/7}
${R} .th-box svg,${R} .th-box canvas{position:absolute;inset:0;width:100%;height:100%}
${R} .th-box canvas{touch-action:pan-y;cursor:none}
${R} .th-read{position:absolute;z-index:4;left:0;top:0;pointer-events:none;font:700 13px/1 ${SANS};font-variant-numeric:tabular-nums;color:#fff;background:rgba(5,4,15,.72);padding:6px 8px;border-radius:6px;white-space:nowrap;opacity:0;transition:opacity .3s}
${R} .th-read.on{opacity:1}
${R} .th-legend{position:absolute;z-index:4;right:clamp(16px,2.4cqi,32px);bottom:calc(var(--snowH) + 16px);display:flex;align-items:center;gap:8px;font:600 11px/1 ${SANS};color:rgba(242,238,230,.86);pointer-events:none}
${R} .th-legend i{display:block;width:110px;height:8px;border-radius:4px;background:var(--ramp)}
${R} .th-nav{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .th-brand{display:inline-flex;align-items:center;gap:10px;font:700 19px/1 ${SANS};letter-spacing:-.02em}
${R} .th-brand svg{width:24px;height:24px}
${R} .th-links{display:flex;gap:26px;margin-left:auto;font:500 15px/1 ${SANS};color:rgba(242,238,230,.82)}
${R} .th-links a{padding:8px 0;position:relative}
${R} .th-links a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,#6a0d83,#e7542a,#fde05a);transform:scaleX(0);transform-origin:left;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
${R} .th-links a:hover{color:#fff}${R} .th-links a:hover::after{transform:none}
${R} .th-copy{position:absolute;z-index:5;left:clamp(20px,5cqi,80px);top:clamp(110px,22cqh,210px);max-width:min(500px,36cqi)}
${R} h1{margin:0;font:700 clamp(38px,4.6cqi,70px)/1.02 ${SANS};letter-spacing:-.035em;text-wrap:balance}
${R} .th-sub{margin:20px 0 0;max-width:38ch;font:400 clamp(15px,1.2cqi,18px)/1.55 ${SANS};color:rgba(242,238,230,.84);text-wrap:pretty}
${R} .th-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin-top:30px}
${R} .th-btn{position:relative;display:inline-flex;align-items:center;gap:10px;padding:15px 22px;border-radius:999px;background:#ff9a4d;color:#1a0e05;font:700 15px/1 ${SANS};overflow:hidden;isolation:isolate;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
${R} .th-btn::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(60% 120% at var(--bx,50%) 50%,#fde05a,#ff9a4d 60%,#e7542a);opacity:0;transition:opacity .3s}
${R} .th-btn:hover{transform:translateY(-2px)}${R} .th-btn:hover::before{opacity:1}
${R} .th-btn:active{transform:translateY(1px) scale(.98)}
${R} .th-tog{display:inline-flex;align-items:center;gap:10px;min-height:46px;padding:12px 18px;border-radius:999px;border:1.5px solid rgba(242,238,230,.5);background:rgba(13,22,38,.4);color:inherit;font:600 14px/1 ${SANS};cursor:pointer;transition:border-color .2s,background .2s}
${R} .th-tog:hover{border-color:#f2eee6}
${R} .th-tog[aria-pressed="true"]{background:#f2eee6;color:#0d1626;border-color:#f2eee6}
${R} .th-tog svg{width:18px;height:18px}
${R} .th-hint{position:absolute;z-index:5;left:clamp(20px,5cqi,80px);bottom:calc(var(--snowH) + 16px);margin:0;font:500 13px/1 ${SANS};color:rgba(242,238,230,.8)}
${R} .th-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:2.5px solid #ffb36b;outline-offset:4px;border-radius:999px}
@container (max-width:760px){
  ${R} .th-links{display:none}
  ${R} .th-copy{top:80px;right:20px;max-width:none}
  ${R} h1{font-size:clamp(34px,10cqi,48px)}
  ${R} .th-sub{font-size:15px;margin-top:12px}
  ${R} .th-ctas{margin-top:20px}
  ${R} .th-box{width:130cqi;right:-15cqi}
  ${R} .th-snow{height:calc(130cqi * .0605)}
  ${R} .th-hint{display:none}
  ${R} .th-legend{bottom:calc(130cqi * .0605 + 10px);right:16px}
}
`;

/** The street, in viewBox units. Shared by the SVG painting and the heat model so they line up exactly. */
const GEO = {
  ground: 640,
  houses: [
    { x0: 110, x1: 470, wall: 330, peak: 196, chim: [372, 412, 156], door: [384, 430], leaky: true },
    { x0: 470, x1: 830, wall: 330, peak: 196, chim: [528, 568, 156], door: [510, 556], leaky: false },
  ],
};

function houseSvg(h: (typeof GEO.houses)[number], i: number): string {
  const { x0, x1, wall, peak, chim, door } = h;
  const g = GEO.ground;
  const mid = (x0 + x1) / 2;
  const win = (x: number, y: number, w: number, hh: number, lit: number) =>
    `<g><rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${hh + 12}" fill="#e9e4da"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#th-win${lit})"/><path d="M${x + w / 2} ${y}V${y + hh}M${x} ${y + hh * 0.42}H${x + w}" stroke="#e9e4da" stroke-width="5"/><rect x="${x - 10}" y="${y + hh + 4}" width="${w + 20}" height="9" fill="#d8d2c6"/><rect x="${x - 10}" y="${y + hh + 2}" width="${w + 20}" height="5" fill="#f4f7fb"/></g>`;
  const upY = 372;
  const leftWin = i === 0 ? x0 + 52 : x0 + 140;
  return `<g>
<rect x="${chim[0]}" y="${chim[2]}" width="${chim[1] - chim[0]}" height="${wall - chim[2]}" fill="url(#th-brick)"/><rect x="${chim[0] - 6}" y="${chim[2] - 10}" width="${chim[1] - chim[0] + 12}" height="12" fill="#6c3a2d"/><rect x="${chim[0] - 6}" y="${chim[2] - 16}" width="${chim[1] - chim[0] + 12}" height="8" rx="3" fill="#eef3f8"/>
<path d="M${x0 - 14} ${wall} L${x0 + 40} ${peak} L${x1 - 40} ${peak} L${x1 + 14} ${wall} Z" fill="url(#th-roof)"/>
<path d="M${x0 + 28} ${peak + 26} L${x0 + 40} ${peak} L${x1 - 40} ${peak} L${x1 - 28} ${peak + 26} C ${mid + 60} ${peak + 40} ${mid - 60} ${peak + 18} ${x0 + 28} ${peak + 26} Z" fill="#eef3f8"/>
<rect x="${x0}" y="${wall}" width="${x1 - x0}" height="${g - wall}" fill="url(#th-brick)"/>
<rect x="${x0}" y="${wall}" width="${x1 - x0}" height="${g - wall}" fill="url(#th-shade)"/>
<rect x="${x0 - 14}" y="${wall - 6}" width="${x1 - x0 + 28}" height="12" fill="#4a2a22"/>
${win(leftWin, upY, 92, 86, i === 0 ? 0 : 1)}${win(i === 0 ? x1 - 150 : x1 - 120, upY, 92, 86, 1)}
${win(i === 0 ? x0 + 52 : x1 - 170, 498, 120, 96, 0)}
<rect x="${door[0] - 8}" y="486" width="${door[1] - door[0] + 16}" height="${g - 486}" fill="#e9e4da"/><rect x="${door[0]}" y="494" width="${door[1] - door[0]}" height="${g - 494}" fill="${i === 0 ? "#2f4a3f" : "#7a2f2b"}"/><circle cx="${door[1] - 10}" cy="570" r="3" fill="#d9b46a"/><rect x="${door[0] + 8}" y="502" width="${door[1] - door[0] - 16}" height="22" fill="url(#th-win0)"/>
</g>`;
}

function scene(): string {
  const tree = `<g stroke="#0b1220" stroke-linecap="round" fill="none"><path d="M60 640 C 62 560 54 500 66 420" stroke-width="16"/><path d="M64 470 C 30 430 22 390 8 360M66 430 C 96 390 120 360 150 340M62 520 C 96 500 126 470 150 470M64 400 C 54 350 70 300 60 260M60 300 C 30 280 20 250 4 236M62 330 C 90 300 98 270 120 250" stroke-width="5"/><path d="M8 360 C 0 350 -6 336 -10 330M150 340 C 166 330 172 316 186 308M150 470 C 166 470 178 462 190 452M60 260 C 66 240 60 220 64 200M120 250 C 128 236 140 228 146 214" stroke-width="2.5"/></g>`;
  const lamp = `<g><rect x="904" y="420" width="7" height="220" fill="#0b1220"/><path d="M890 420h35l-6-22h-23Z" fill="#0b1220"/><circle cx="907" cy="410" r="60" fill="url(#th-glow)"/><rect x="898" y="404" width="19" height="14" rx="3" fill="#ffe2a6"/></g>`;
  return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<defs>
<pattern id="th-brick" width="44" height="22" patternUnits="userSpaceOnUse"><rect width="44" height="22" fill="#7d4334"/><path d="M0 10.5h44M0 21.5h44M22 0v10.5M0 11v10.5M44 11v10.5" stroke="#5a2e24" stroke-width="1.6"/><rect x="2" y="2" width="18" height="7" fill="#8a4c3b" opacity=".6"/><rect x="25" y="13" width="16" height="7" fill="#6e3a2d" opacity=".5"/></pattern>
<linearGradient id="th-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1626" stop-opacity=".55"/><stop offset=".5" stop-color="#0d1626" stop-opacity=".25"/><stop offset="1" stop-color="#0d1626" stop-opacity=".5"/></linearGradient>
<linearGradient id="th-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4458"/><stop offset="1" stop-color="#232a3a"/></linearGradient>
<linearGradient id="th-win0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#f08a34"/></linearGradient>
<linearGradient id="th-win1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7b0"/><stop offset="1" stop-color="#f3a552"/></linearGradient>
<radialGradient id="th-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
</defs>
${GEO.houses.map(houseSvg).join("")}
<path d="M0 ${GEO.ground} H${VW} V${VH} H0Z" fill="#c9d6e6"/>
<path d="M0 ${GEO.ground} H${VW}" stroke="#eef3f8" stroke-width="6"/>
<ellipse cx="470" cy="${GEO.ground + 8}" rx="420" ry="14" fill="#8ea1bb" opacity=".45"/>
${tree}${lamp}
</svg>`;
}

/** Temperature (°C) at a viewBox point: the heat model behind the false-colour layer. */
function tempAt(x: number, y: number): number {
  const g = GEO.ground;
  let t = y > g ? -3 : -6 + (y / g) * 2;
  for (const h of GEO.houses) {
    const leak = h.leaky;
    if (x >= h.chim[0] && x <= h.chim[1] && y >= h.chim[2] - 16 && y <= h.wall) t = leak ? 24 : 9;
    const roofIn = y >= h.peak && y <= h.wall && x >= h.x0 - 14 + ((h.wall - y) / (h.wall - h.peak)) * 54 && x <= h.x1 + 14 - ((h.wall - y) / (h.wall - h.peak)) * 54;
    if (roofIn) {
      const f = 1 - (y - h.peak) / (h.wall - h.peak);
      // Rafters bridge the insulation, so they show as cooler stripes on the leaky roof.
      const rafter = Math.abs(((x - h.x0) % 46) - 23) < 4 ? -2.5 : 0;
      t = leak ? 9 + f * 7 + rafter : 0.5 + f * 0.6;
    }
    if (x >= h.x0 && x <= h.x1 && y >= h.wall && y <= g) {
      const brick = ((Math.floor(x / 22) * 7 + Math.floor(y / 11) * 13) % 5) * 0.18;
      t = leak ? 5.5 + (1 - (y - h.wall) / (g - h.wall)) * 2.5 + brick : 1.4 + brick * 0.5;
      // Thermal bridges: the floor line and the party wall glow on the leaky house.
      if (leak && Math.abs(y - 470) < 7) t = 10.5;
      if (leak && x > h.x1 - 8) t = 10;
      const wins: [number, number, number, number][] = [];
      const leftWin = leak ? h.x0 + 52 : h.x0 + 140;
      wins.push([leftWin, 372, 92, 86], [leak ? h.x1 - 150 : h.x1 - 120, 372, 92, 86], [leak ? h.x0 + 52 : h.x1 - 170, 498, 120, 96]);
      for (const [wx, wy, ww, wh] of wins) {
        if (x >= wx - 6 && x <= wx + ww + 6 && y >= wy - 6 && y <= wy + wh + 6) {
          const edge = x < wx + 2 || x > wx + ww - 2 || y < wy + 2 || y > wy + wh - 2;
          t = leak ? (edge ? 19 : 15) : edge ? 7 : 8.5;
        }
      }
      if (x >= h.door[0] - 8 && x <= h.door[1] + 8 && y >= 486) {
        const gap = x < h.door[0] + 3 || x > h.door[1] - 3 || y < 497;
        t = leak ? (gap ? 21 : 12) : gap ? 5 : 4;
      }
    }
  }
  if (Math.hypot(x - 907, y - 411) < 14) t = 26;
  return t;
}

function rampColour(stops: string[], f: number): [number, number, number] {
  const x = Math.min(0.9999, Math.max(0, f)) * (stops.length - 1);
  const i = Math.floor(x);
  const t = x - i;
  const a = parseInt(stops[i].slice(1), 16);
  const b = parseInt(stops[i + 1].slice(1), 16);
  return [((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t, ((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t, (a & 255) * (1 - t) + (b & 255) * t];
}

export function markup(o: Opts): string {
  const ramp = RAMPS[o.camera] ?? RAMPS.ironbow;
  const lo = o.unit === "f" ? `${Math.round(TMIN * 1.8 + 32)}°F` : `${TMIN}°C`;
  const hi = o.unit === "f" ? `${Math.round(TMAX * 1.8 + 32)}°F` : `${TMAX}°C`;
  return `<div class="dl-th" style="--ramp:linear-gradient(90deg,${ramp.join(",")})">
<style>${CSS}</style>
<div class="th-stars" aria-hidden="true"></div>
<div class="th-snow" aria-hidden="true"></div>
<div class="th-box" aria-hidden="true">${scene()}<canvas></canvas></div>
<div class="th-read" aria-hidden="true"></div>
<div class="th-legend" aria-hidden="true">${lo}<i></i>${hi}</div>
<header class="th-nav">
<a class="th-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7v9H3Z" fill="none" stroke="#ffb36b" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 20v-5a4 4 0 0 1 8 0v5" fill="none" stroke="#ffb36b" stroke-width="1.8"/></svg>${esc(o.brand)}</a>
<nav class="th-links" aria-label="Primary"><a href="#">Heat pumps</a><a href="#">Insulation</a><a href="#">Grants</a></nav>
</header>
<div class="th-copy">
<h1>${esc(o.headline)}</h1>
<p class="th-sub">We survey your home with a thermal camera, then insulate, draught-proof and fit a heat pump. One crew, one quote, a warmer house by spring.</p>
<div class="th-ctas"><a class="th-btn" href="#">${esc(o.cta)}</a><button class="th-tog" type="button" aria-pressed="false" data-full><svg viewBox="0 0 18 18" aria-hidden="true"><rect x="1.5" y="4" width="15" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9.5" r="3.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 4l1.2-2h4.6l1.2 2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Show the whole street</button></div>
</div>
<p class="th-hint">Point the camera at the houses</p>
<p class="th-sr" aria-live="polite" data-live></p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-th");
  const box = el?.querySelector<HTMLElement>(".th-box");
  const canvas = box?.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!el || !box || !canvas || !ctx) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const grain = addGrain(el, 0.05, 31);
  const read = el.querySelector<HTMLElement>(".th-read");
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const fullBtn = el.querySelector<HTMLButtonElement>("[data-full]");
  const ramp = RAMPS[o.camera] ?? RAMPS.ironbow;
  const thermal = document.createElement("canvas");
  const lensC = document.createElement("canvas");
  const tctx = thermal.getContext("2d");
  const lctx = lensC.getContext("2d");
  if (!tctx || !lctx) return () => {};

  // Heat grid in viewBox space, blurred so heat bleeds like it does through a real camera.
  const GW = 400;
  const GH = 280;
  const temps = new Float32Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) temps[y * GW + x] = tempAt(((x + 0.5) / GW) * VW, ((y + 0.5) / GH) * VH);
  const tmp = new Float32Array(GW * GH);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        let s = 0;
        let n = 0;
        for (let d = -1; d <= 1; d++) {
          const xx = x + d;
          if (xx < 0 || xx >= GW) continue;
          s += temps[y * GW + xx];
          n++;
        }
        tmp[y * GW + x] = s / n;
      }
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        let s = 0;
        let n = 0;
        for (let d = -1; d <= 1; d++) {
          const yy = y + d;
          if (yy < 0 || yy >= GH) continue;
          s += tmp[yy * GW + x];
          n++;
        }
        temps[y * GW + x] = s / n;
      }
  }
  const heat = document.createElement("canvas");
  heat.width = GW;
  heat.height = GH;
  const hctx = heat.getContext("2d");
  if (hctx) {
    const img = hctx.createImageData(GW, GH);
    for (let i = 0; i < GW * GH; i++) {
      const [r, g, b] = rampColour(ramp, (temps[i] - TMIN) / (TMAX - TMIN));
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    hctx.putImageData(img, 0, 0);
  }

  let BW = 1;
  let BH = 1;
  let k = 1;
  /** The viewBox is drawn with "xMidYMax slice": scale and offsets from viewBox to box pixels. */
  let vs = 1;
  let vx = 0;
  let vy = 0;
  let bx = 0;
  let by = 0;
  const layout = () => {
    bx = box.offsetLeft;
    by = box.offsetTop;
    BW = box.clientWidth;
    BH = box.clientHeight;
    if (!BW || !BH) return;
    k = sizeCanvas(canvas, 1.75).k;
    vs = Math.max(BW / VW, BH / VH);
    vx = (BW - VW * vs) / 2;
    vy = BH - VH * vs;
    thermal.width = Math.round(BW * k);
    thermal.height = Math.round(BH * k);
    tctx.setTransform(k, 0, 0, k, 0, 0);
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(heat, vx, vy, VW * vs, VH * vs);
    // Edge detail the way thermal cameras show it: faint outlines of the architecture.
    tctx.save();
    tctx.translate(vx, vy);
    tctx.scale(vs, vs);
    tctx.strokeStyle = "rgba(255,255,255,.22)";
    tctx.lineWidth = 1.4 / vs;
    for (const h of GEO.houses) {
      tctx.strokeRect(h.x0, h.wall, h.x1 - h.x0, GEO.ground - h.wall);
      tctx.beginPath();
      tctx.moveTo(h.x0 - 14, h.wall);
      tctx.lineTo(h.x0 + 40, h.peak);
      tctx.lineTo(h.x1 - 40, h.peak);
      tctx.lineTo(h.x1 + 14, h.wall);
      tctx.stroke();
    }
    tctx.restore();
  };

  const lens = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, on: false };
  let full = false;
  const baseR = () => Math.max(50, Math.min(o.lens, Math.min(BW, BH) * 0.42));

  const fmt = (t: number) => (o.unit === "f" ? `${(t * 1.8 + 32).toFixed(1)}°F` : `${t.toFixed(1)}°C`);
  const sample = (px: number, py: number) => {
    const x = Math.floor((((px - vx) / vs) / VW) * GW);
    const y = Math.floor((((py - vy) / vs) / VH) * GH);
    if (x < 0 || y < 0 || x >= GW || y >= GH) return null;
    return temps[y * GW + x];
  };

  const draw = () => {
    sizeCanvas(canvas, 1.75);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, BW, BH);
    if (lens.r < 1) {
      read?.classList.remove("on");
      return;
    }
    const r = lens.r;
    if (r > 320) {
      // Large lens (the whole-street view and its spring): a circular clip, with the box's top and
      // left edges feathered so the false-colour layer melts into the sky instead of ending in a seam.
      ctx.save();
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(thermal, 0, 0, BW, BH);
      ctx.restore();
      ctx.globalCompositeOperation = "destination-in";
      const top = ctx.createLinearGradient(0, 0, 0, BH * 0.3);
      top.addColorStop(0, "rgba(0,0,0,0)");
      top.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, BW, BH);
      const left = ctx.createLinearGradient(0, 0, BW * 0.2, 0);
      left.addColorStop(0, "rgba(0,0,0,0)");
      left.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = left;
      ctx.fillRect(0, 0, BW, BH);
      ctx.globalCompositeOperation = "source-over";
    } else {
      const d = Math.ceil(r * 2 * k);
      if (lensC.width !== d) lensC.width = lensC.height = d;
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.globalCompositeOperation = "source-over";
      lctx.clearRect(0, 0, d, d);
      lctx.drawImage(thermal, (lens.x - r) * k, (lens.y - r) * k, d, d, 0, 0, d, d);
      lctx.globalCompositeOperation = "destination-in";
      const g = lctx.createRadialGradient(d / 2, d / 2, d * 0.42, d / 2, d / 2, d / 2);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = g;
      lctx.fillRect(0, 0, d, d);
      ctx.drawImage(lensC, lens.x - r, lens.y - r, r * 2, r * 2);
      // Camera reticle: a thin ring and a crosshair.
      ctx.strokeStyle = "rgba(255,255,255,.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, r * 0.93, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lens.x - 10, lens.y);
    ctx.lineTo(lens.x - 3, lens.y);
    ctx.moveTo(lens.x + 3, lens.y);
    ctx.lineTo(lens.x + 10, lens.y);
    ctx.moveTo(lens.x, lens.y - 10);
    ctx.lineTo(lens.x, lens.y - 3);
    ctx.moveTo(lens.x, lens.y + 3);
    ctx.lineTo(lens.x, lens.y + 10);
    ctx.stroke();
    const t = sample(lens.x, lens.y);
    if (read && t !== null) {
      read.textContent = fmt(t);
      const rx = bx + lens.x + 14;
      const ry = by + lens.y + 14;
      read.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`;
      read.classList.add("on");
    }
  };

  const local = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    const s = BW / (r.width || 1);
    return [(e.clientX - r.left) * s, (e.clientY - r.top) * s];
  };
  if (!o.card) {
    L.on(canvas, "pointermove", (e: PointerEvent) => {
      const [x, y] = local(e);
      lens.tx = x;
      lens.ty = y;
      if (!lens.on) {
        lens.x = x;
        lens.y = y;
      }
      lens.on = true;
      if (!full) lens.tr = baseR();
      if (reduced) {
        lens.x = x;
        lens.y = y;
        lens.r = lens.tr;
        draw();
      }
    });
    L.on(canvas, "pointerdown", (e: PointerEvent) => {
      const [x, y] = local(e);
      lens.tx = lens.x = x;
      lens.ty = lens.y = y;
      lens.on = true;
      if (!full) lens.tr = baseR();
      if (reduced) {
        lens.r = lens.tr;
        draw();
      }
    });
    L.on(canvas, "pointerleave", (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lens.on = false;
      if (!full) lens.tr = 0;
      if (reduced) {
        lens.r = lens.tr;
        draw();
      }
    });
  }
  if (fullBtn)
    L.on(fullBtn, "click", () => {
      full = !full;
      fullBtn.setAttribute("aria-pressed", full ? "true" : "false");
      if (!lens.on && full) {
        lens.x = lens.tx = BW * 0.42;
        lens.y = lens.ty = BH * 0.62;
      }
      lens.tr = full ? Math.hypot(BW, BH) * 1.2 : lens.on ? baseR() : 0;
      if (reduced) {
        lens.r = lens.tr;
        draw();
      }
      if (liveRegion) liveRegion.textContent = full ? "Thermal view of the whole street: the left house leaks heat at the roof, windows and door; the retrofitted house on the right stays cool." : "Thermal view off.";
    });

  layout();
  draw();
  const ro = new ResizeObserver(() => {
    layout();
    if (full) lens.tr = Math.hypot(BW, BH) * 1.2;
    draw();
  });
  ro.observe(box);

  let vr = 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        lens.tx = BW * (0.45 + Math.sin(time * 0.5) * 0.3);
        lens.ty = BH * (0.62 + Math.sin(time * 0.8) * 0.12);
        lens.tr = baseR() * 1.2;
        if (!lens.on) {
          lens.x = lens.tx;
          lens.y = lens.ty;
          lens.on = true;
        }
      }
      const kk = 1 - Math.exp(-dt * 14);
      lens.x += (lens.tx - lens.x) * kk;
      lens.y += (lens.ty - lens.y) * kk;
      vr += ((lens.tr - lens.r) * 90 - vr * 13) * dt;
      lens.r = Math.max(0, lens.r + vr * dt);
      if (lens.r > 0.5 || Math.abs(vr) > 0.5) draw();
      else if (read?.classList.contains("on")) draw();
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
