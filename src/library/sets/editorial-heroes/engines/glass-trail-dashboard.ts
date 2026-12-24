/**
 * Glass trail dashboard: a frosted-glass trail detail view floating over a
 * painted dusk coast. Media card with a carousel, a stat trio that counts up,
 * actions with a favourite toggle, an elevation chart whose line draws in with
 * hoverable points, and a profile card. All figures are sample data.
 */
import { addGrain, alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, seeded, sizeCanvas } from "./_kit";

export interface Opts {
  trail: string;
  region: string;
  accent: string;
  sky: string;
  glass: number;
  units: string;
  motion: number;
  card: boolean;
}

const SKIES: Record<string, { top: string; mid: string; low: string; sun: string; hills: string[]; sea: string }> = {
  dusk: { top: "#1d2b4a", mid: "#5a6f99", low: "#f2b38a", sun: "#ffe1b8", hills: ["#7c86a8", "#5b6688", "#3d4767", "#262f4a", "#151c31"], sea: "#344569" },
  blue: { top: "#0f1d3a", mid: "#2c4a7d", low: "#8fb0d9", sun: "#e8f2ff", hills: ["#5f7aa6", "#466189", "#32496c", "#213451", "#121f36"], sea: "#22395f" },
  golden: { top: "#3a3550", mid: "#a1798a", low: "#ffcf8a", sun: "#fff1c9", hills: ["#a48a96", "#7f6a7c", "#5b4c60", "#3b3246", "#231d2e"], sea: "#5a4a63" },
};

/** Sample elevation profile, metres every 0.5 km. */
const ELEV = [12, 18, 34, 61, 88, 102, 96, 120, 148, 171, 163, 140, 118, 126, 154, 188, 214, 236, 229, 201, 176, 150, 131, 104, 92, 77, 58, 41, 30, 22, 26, 38, 44, 36, 21, 9, 6];

const ICON = {
  dist: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c3-1 3-6 7-7s4-6 7-7"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="5" r="1.6"/></svg>`,
  time: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 3h4"/></svg>`,
  gain: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 19 6-9 4 5 3-4 5 8z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>`,
};

const R = ".dl-gt";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:#f6f7fb;font-family:${FONTS.sans};background:linear-gradient(180deg,var(--top),var(--low));-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} canvas.gt-bg{position:absolute;inset:0;width:100%;height:100%;display:block}
${R} .gt-scroll{position:absolute;inset:0;z-index:2;overflow:auto;scrollbar-width:none}
${R} .gt-grid{min-height:100%;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,.62fr);grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(12px,1.4cqi,18px);padding:clamp(16px,2.4cqi,32px)}
${R} .gt-glass{position:relative;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,calc(var(--g) + .06)),rgba(255,255,255,calc(var(--g) * .4))),rgba(12,18,40,.4);border:1px solid rgba(255,255,255,.26);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 24px 60px -28px rgba(5,10,30,.65);backdrop-filter:blur(22px) saturate(1.25);-webkit-backdrop-filter:blur(22px) saturate(1.25)}
${R} .gt-top{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:10px 12px 10px 18px;border-radius:999px}
${R} .gt-mark{display:flex;align-items:center;gap:10px;font:600 15px/1 ${FONTS.sans};letter-spacing:-.01em}
${R} .gt-mark i{width:22px;height:22px;border-radius:50%;background:conic-gradient(from 200deg,var(--accent),#fff,var(--accent))}
${R} .gt-tabs{display:flex;gap:4px}
${R} .gt-tabs a{padding:8px 14px;border-radius:999px;color:rgba(246,247,251,.78);text-decoration:none;font-size:13px}
${R} .gt-tabs a[aria-current="page"]{background:rgba(255,255,255,.18);color:#fff}
${R} .gt-sample{font:500 11px/1 ${FONTS.mono};padding:7px 10px;border-radius:999px;background:rgba(0,0,0,.22);color:rgba(246,247,251,.86)}
${R} .gt-info{grid-column:2;grid-row:2}
${R} .gt-chart{grid-column:2;grid-row:3}
${R} .gt-media{grid-column:1;grid-row:2/4;padding:12px;display:flex;flex-direction:column;gap:12px;min-height:320px}
${R} .gt-photo{position:relative;flex:1;border-radius:14px;overflow:hidden;min-height:200px}
${R} .gt-photo canvas{position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity .7s ease}
${R} .gt-photo .cap{position:absolute;left:14px;bottom:14px;font:500 11px/1.3 ${FONTS.mono};padding:6px 9px;border-radius:8px;background:rgba(6,10,24,.45);backdrop-filter:blur(8px)}
${R} .gt-car{display:flex;align-items:center;justify-content:space-between;padding:0 4px}
${R} .gt-dots{display:flex;gap:8px}
${R} .gt-dots button{width:8px;height:8px;border-radius:99px;border:0;padding:0;background:rgba(255,255,255,.38);cursor:pointer;transition:width .45s cubic-bezier(.2,.9,.2,1.3),background .3s}
${R} .gt-dots button[aria-current="true"]{width:26px;background:#fff}
${R} .gt-arrows{display:flex;gap:6px}
${R} .gt-arrows button,${R} .gt-fav{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .25s,transform .35s cubic-bezier(.2,.9,.2,1.6)}
${R} .gt-arrows button:hover{background:rgba(255,255,255,.22)}
${R} .gt-arrows svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
${R} .gt-info{padding:clamp(16px,2cqi,26px);display:flex;flex-direction:column;gap:16px}
${R} .gt-kick{margin:0;font:500 11.5px/1 ${FONTS.mono};color:rgba(246,247,251,.74)}
${R} .gt-info h2{margin:0;font:500 clamp(26px,2.8cqi,40px)/1.02 ${FONTS.sans};letter-spacing:-.035em}
${R} .gt-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0}
${R} .gt-stats div{padding:12px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
${R} .gt-stats svg,${R} .gt-fav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
${R} .gt-stats svg{color:var(--accent)}
${R} .gt-stats dt{margin:8px 0 2px;font:500 11px/1 ${FONTS.mono};color:rgba(246,247,251,.72)}
${R} .gt-stats dd{margin:0;font:500 clamp(18px,1.7cqi,24px)/1 ${FONTS.sans};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
${R} .gt-stats dd small{font-size:.55em;margin-left:3px;color:rgba(246,247,251,.75)}
${R} .gt-desc{margin:0;font-size:14px;line-height:1.6;color:rgba(246,247,251,.86)}
${R} .gt-acts{display:flex;align-items:center;gap:8px;margin-top:auto}
${R} .gt-btn{display:inline-flex;align-items:center;justify-content:center;height:42px;padding:0 16px;white-space:nowrap;border-radius:999px;font:600 14px/1 ${FONTS.sans};text-decoration:none;cursor:pointer;border:0;transition:transform .35s cubic-bezier(.2,.9,.2,1.5),background .25s}
${R} .gt-btn.pri{background:#fff;color:#141a2c}
${R} .gt-btn.sec{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3)}
${R} .gt-btn:hover{transform:translateY(-2px)}
${R} .gt-fav{width:42px;height:42px;margin-left:auto}
${R} .gt-fav[aria-pressed="true"]{color:var(--accent);background:#fff;transform:scale(1.06)}
${R} .gt-fav[aria-pressed="true"] svg{fill:currentColor}
${R} .gt-prof{grid-column:3;grid-row:2/4;padding:18px;display:flex;flex-direction:column;gap:16px}
${R} .gt-who{display:flex;align-items:center;gap:12px}
${R} .gt-av{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font:600 15px/1 ${FONTS.sans};color:#141a2c;background:radial-gradient(circle at 30% 30%,#fff,var(--accent))}
${R} .gt-who b{display:block;font-size:15px;font-weight:600}
${R} .gt-who span{font:500 11px/1.3 ${FONTS.mono};color:rgba(246,247,251,.72)}
${R} .gt-pstats{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0}
${R} .gt-pstats dt{font:500 11px/1 ${FONTS.mono};color:rgba(246,247,251,.72)}
${R} .gt-pstats dd{margin:5px 0 0;font:500 20px/1 ${FONTS.sans};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
${R} .gt-week{margin-top:auto}
${R} .gt-recent{list-style:none;margin:0;padding:0;border-top:1px solid rgba(255,255,255,.16)}
${R} .gt-recent li{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.12);font-size:13.5px}
${R} .gt-recent li span{font:500 11px/1.6 ${FONTS.mono};color:rgba(246,247,251,.72);white-space:nowrap}
${R} .gt-recent-h{margin:0;font:500 11px/1 ${FONTS.mono};color:rgba(246,247,251,.72)}
${R} .gt-week p{margin:0 0 8px;font:500 11px/1 ${FONTS.mono};color:rgba(246,247,251,.72)}
${R} .gt-bars{display:flex;align-items:flex-end;gap:6px;height:70px}
${R} .gt-bars i{flex:1;height:100%;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,.25));transform-origin:bottom;transform:scaleY(.05);transition:transform 1s cubic-bezier(.2,.9,.2,1.2)}
${R} .gt-bars i.hi{background:linear-gradient(180deg,var(--accent),${"var(--accentA)"})}
${R}.is-in .gt-bars i{transform:scaleY(var(--h))}
${R} .gt-chart{padding:16px 18px 12px;display:flex;flex-direction:column;gap:6px}
${R} .gt-chart header{display:flex;justify-content:space-between;align-items:baseline}
${R} .gt-chart h3{margin:0;font:500 15px/1 ${FONTS.sans}}
${R} .gt-chart header span{font:500 11px/1 ${FONTS.mono};color:rgba(246,247,251,.74)}
${R} .gt-chart svg{width:100%;height:clamp(110px,18cqh,170px);display:block;overflow:visible;outline:none}
${R} .gt-chart svg:focus-visible{outline:2px solid #fff;outline-offset:4px;border-radius:8px}
${R} .gt-line{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
${R} .gt-pt{fill:#fff;opacity:0;transition:opacity .2s}
${R} .gt-pt.on{opacity:1}
${R} .gt-tip{font:500 11px ${FONTS.mono};fill:#fff}
${R} .gt-in{opacity:0;transform:translateY(14px) scale(.985);transition:opacity .8s ease,transform 1s cubic-bezier(.2,.9,.2,1)}
${R}.is-in .gt-in{opacity:1;transform:none}
${R}.is-in .gt-d1{transition-delay:.1s}${R}.is-in .gt-d2{transition-delay:.22s}${R}.is-in .gt-d3{transition-delay:.34s}${R}.is-in .gt-d4{transition-delay:.46s}${R}.is-in .gt-d5{transition-delay:.58s}
${R}.still .gt-in,${R}.still .gt-bars i{transition:none!important}
${R} :focus-visible{outline:2px solid #fff;outline-offset:3px}
@container (max-width:980px){
  ${R} .gt-grid{grid-template-columns:1fr 1fr;grid-template-rows:auto}
  ${R} .gt-media,${R} .gt-info,${R} .gt-prof{grid-row:auto;grid-column:auto}
  ${R} .gt-chart{grid-column:1/-1;grid-row:auto}
}
@container (max-width:640px){
  ${R} .gt-grid{grid-template-columns:1fr}
  ${R} .gt-tabs{display:none}
  ${R} .gt-media{min-height:300px}
  ${R} .gt-chart{grid-column:auto}
}
`;

function palette(o: Opts) {
  const s = SKIES[o.sky] ?? SKIES.dusk;
  return { ...s, accent: o.accent, accentA: alpha(o.accent, 0.35) };
}

export function markup(o: Opts): string {
  const p = palette(o);
  const mi = o.units === "mi";
  const dist = mi ? 11.4 : 18.4;
  const gain = mi ? 1640 : 501;
  const tabs = ["Overview", "Route", "Tides", "Reviews"].map((t, i) => `<a href="#"${i === 0 ? ` aria-current="page"` : ""}>${t}</a>`).join("");
  const bars = [0.35, 0.6, 0.25, 0.8, 0.5, 1, 0.42].map((h, i) => `<i style="--h:${h};transition-delay:${(0.5 + i * 0.06).toFixed(2)}s"${i === 5 ? ` class="hi"` : ""}></i>`).join("");
  return `<div class="dl-gt" style="--top:${p.top};--low:${p.low};--accent:${p.accent};--accentA:${p.accentA};--g:${(0.04 + o.glass * 0.16).toFixed(3)}">
<style>${CSS}</style>
<canvas class="gt-bg" aria-hidden="true"></canvas>
<div class="gt-scroll"><div class="gt-grid">
<header class="gt-top gt-glass gt-in gt-d1"><span class="gt-mark"><i aria-hidden="true"></i>Wayfarer</span><nav class="gt-tabs" aria-label="Trail sections">${tabs}</nav><span class="gt-sample">Sample data</span></header>
<section class="gt-media gt-glass gt-in gt-d2" aria-label="Route photos"><div class="gt-photo" role="img" aria-label="Painted view of the coast along the route"><canvas class="gt-ph"></canvas><span class="cap">Stop 1 of 3 · Gull Point</span></div><div class="gt-car"><div class="gt-dots" role="group" aria-label="Choose a view">${[0, 1, 2].map((i) => `<button type="button" aria-label="View ${i + 1}" aria-current="${i === 0}" data-i="${i}"></button>`).join("")}</div><div class="gt-arrows"><button type="button" class="gt-prev" aria-label="Previous view"><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg></button><button type="button" class="gt-next" aria-label="Next view"><svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5"/></svg></button></div></div></section>
<section class="gt-info gt-glass gt-in gt-d3" aria-label="Trail details"><p class="gt-kick">${esc(o.region)}</p><h2>${esc(o.trail)}</h2>
<dl class="gt-stats"><div>${ICON.dist}<dt>Distance</dt><dd><span data-count="${dist}" data-dec="1">${dist}</span><small>${mi ? "mi" : "km"}</small></dd></div><div>${ICON.time}<dt>Moving</dt><dd><span data-count="5.5" data-dec="1">5.5</span><small>h</small></dd></div><div>${ICON.gain}<dt>Ascent</dt><dd><span data-count="${gain}" data-dec="0">${gain}</span><small>${mi ? "ft" : "m"}</small></dd></div></dl>
<p class="gt-desc">A cliff-top loop above three coves, dropping to a shingle beach at low tide and climbing back past the old signal station. Best started two hours before sunset.</p>
<div class="gt-acts"><a class="gt-btn pri" href="#">Plan this walk</a><a class="gt-btn sec" href="#">Download GPX</a><button type="button" class="gt-fav" aria-pressed="false" aria-label="Save to favourites">${ICON.heart}</button></div></section>
<aside class="gt-prof gt-glass gt-in gt-d4" aria-label="Walker profile (sample)"><div class="gt-who"><span class="gt-av" aria-hidden="true">IR</span><div><b>Ines Rowe</b><span>Sample walker · since 2021</span></div></div>
<dl class="gt-pstats"><div><dt>Trails</dt><dd data-count="42" data-dec="0">42</dd></div><div><dt>${mi ? "Miles" : "Kilometres"}</dt><dd data-count="${mi ? 384 : 618}" data-dec="0">${mi ? 384 : 618}</dd></div><div><dt>Summits</dt><dd data-count="17" data-dec="0">17</dd></div><div><dt>Streak</dt><dd>9 wk</dd></div></dl>
<p class="gt-recent-h">Recent (sample)</p><ul class="gt-recent"><li>Heron Ridge<span>${mi ? "6.2 mi" : "9.9 km"}</span></li><li>Saltmarsh Edge<span>${mi ? "4.0 mi" : "6.4 km"}</span></li><li>Old Quarry Steps<span>${mi ? "3.1 mi" : "5.0 km"}</span></li></ul>
<div class="gt-week"><p>This week</p><div class="gt-bars" aria-hidden="true">${bars}</div></div></aside>
<section class="gt-chart gt-glass gt-in gt-d5" aria-label="Elevation profile"><header><h3>Elevation</h3><span class="gt-read" aria-live="polite">Hover or use the arrow keys</span></header><svg class="gt-svg" viewBox="0 0 600 150" preserveAspectRatio="none" tabindex="0" role="img" aria-label="Elevation profile chart, sample data"></svg></section>
</div></div>
</div>`;
}

function paintLand(cv: HTMLCanvasElement, o: Opts, t: number, px: number, py: number, maxDpr: number, seed: number, crop: number): void {
  const { w, h, k } = sizeCanvas(cv, maxDpr);
  const g = cv.getContext("2d");
  if (!g) return;
  const p = palette(o);
  g.setTransform(k, 0, 0, k, 0, 0);
  const horizon = h * (0.6 - crop * 0.06);
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, p.top);
  sky.addColorStop(0.6, p.mid);
  sky.addColorStop(1, p.low);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const sx = w * (0.62 + crop * 0.1) + px * 6;
  const sun = g.createRadialGradient(sx, horizon - h * 0.04, 0, sx, horizon - h * 0.04, h * 0.5);
  sun.addColorStop(0, alpha(p.sun, 0.95));
  sun.addColorStop(0.05, alpha(p.sun, 0.7));
  sun.addColorStop(0.3, alpha(p.low, 0.4));
  sun.addColorStop(1, alpha(p.low, 0));
  g.fillStyle = sun;
  g.fillRect(0, 0, w, h);
  // Sea with glints.
  const sea = g.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, mixHex(p.sea, p.low, 0.45));
  sea.addColorStop(1, p.sea);
  g.fillStyle = sea;
  g.fillRect(0, horizon, w, h - horizon);
  const r = seeded(seed);
  g.fillStyle = alpha(p.sun, 0.55);
  for (let i = 0; i < 90; i++) {
    const y = horizon + Math.pow(r(), 1.6) * (h - horizon);
    const spread = 0.04 + ((y - horizon) / (h - horizon)) * 0.22;
    const x = sx + (r() - 0.5) * w * spread + Math.sin(t * 0.8 + i) * 3;
    g.fillRect(x, y, 2 + r() * 10, 1);
  }
  // Ridges: far to near, atmospheric perspective, each with its own parallax.
  p.hills.forEach((col, i) => {
    const depth = (i + 1) / p.hills.length;
    const base = horizon + (i - 0.6) * h * 0.06;
    const off = px * 18 * depth + t * 2 * depth;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) {
      const u = (x + off + seed * 97) / w;
      const y = base - (Math.sin(u * (2.2 + i) + i * 1.7) * 0.5 + 0.5) * h * (0.1 - i * 0.012) * (i === 0 ? 1.5 : 1) - Math.abs(Math.sin(u * 9 + i)) * h * 0.02 + py * 6 * depth;
      const coast = i >= 1 ? Math.max(0, (x / w - (0.36 + crop * 0.12)) * (2 + i)) : 0;
      g.lineTo(x, Math.min(h, y + coast * h * 0.25));
    }
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = col;
    g.fill();
  });
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-gt");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const motion = reduced ? 0 : o.motion;
  const L = listeners();
  addGrain(el, 0.07, 41);
  if (reduced) el.classList.add("still");
  const bg = el.querySelector<HTMLCanvasElement>(".gt-bg");
  const ph = el.querySelector<HTMLCanvasElement>(".gt-ph");
  const cap = el.querySelector<HTMLElement>(".gt-photo .cap");
  const maxDpr = o.card ? 1 : 1.5;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  // Carousel.
  const STOPS = ["Gull Point", "Signal station", "Shingle cove"];
  let view = 0;
  const dots = Array.from(el.querySelectorAll<HTMLButtonElement>(".gt-dots button"));
  const setView = (i: number) => {
    view = (i + 3) % 3;
    dots.forEach((d, j) => d.setAttribute("aria-current", String(j === view)));
    if (cap) cap.textContent = `Stop ${view + 1} of 3 · ${STOPS[view]}`;
    if (ph) paintLand(ph, o, 0, 0, 0, maxDpr, 7 + view * 13, view);
  };
  dots.forEach((d, j) => L.on(d, "click", () => setView(j)));
  const prev = el.querySelector<HTMLButtonElement>(".gt-prev");
  const next = el.querySelector<HTMLButtonElement>(".gt-next");
  if (prev) L.on(prev, "click", () => setView(view - 1));
  if (next) L.on(next, "click", () => setView(view + 1));

  const fav = el.querySelector<HTMLButtonElement>(".gt-fav");
  if (fav) L.on(fav, "click", () => fav.setAttribute("aria-pressed", String(fav.getAttribute("aria-pressed") !== "true")));

  // Chart.
  const svg = el.querySelector<SVGSVGElement>(".gt-svg");
  const read = el.querySelector<HTMLElement>(".gt-read");
  const mi = o.units === "mi";
  const W = 600;
  const H = 150;
  const max = Math.max(...ELEV);
  const pts = ELEV.map((m, i) => [(i / (ELEV.length - 1)) * W, H - 14 - (m / max) * (H - 34)] as const);
  let path = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    path += ` C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  let hot = -1;
  let lineEl: SVGPathElement | null = null;
  let len = 1;
  if (svg) {
    const grid = [0.25, 0.5, 0.75].map((f) => `<line x1="0" x2="${W}" y1="${(H - 14 - f * (H - 34)).toFixed(1)}" y2="${(H - 14 - f * (H - 34)).toFixed(1)}" stroke="rgba(255,255,255,.14)" stroke-dasharray="2 5"/>`).join("");
    svg.innerHTML = `<defs><linearGradient id="gtfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${alpha(o.accent, 0.55)}"/><stop offset="1" stop-color="${alpha(o.accent, 0)}"/></linearGradient><clipPath id="gtclip"><rect class="gt-clip" x="0" y="0" width="0" height="${H}"/></clipPath></defs>${grid}<path d="${path} L${W} ${H} L0 ${H}Z" fill="url(#gtfill)" clip-path="url(#gtclip)"/><path class="gt-line" d="${path}"/><line class="gt-cursor" x1="0" x2="0" y1="6" y2="${H}" stroke="rgba(255,255,255,.4)" opacity="0"/><circle class="gt-pt" r="5"/><g class="gt-tipg" opacity="0"><rect x="-44" y="-34" width="88" height="24" rx="8" fill="rgba(8,12,28,.72)"/><text class="gt-tip" text-anchor="middle" y="-18"></text></g>`;
    lineEl = svg.querySelector<SVGPathElement>(".gt-line");
    len = lineEl ? lineEl.getTotalLength() : 1;
    if (lineEl) {
      lineEl.style.strokeDasharray = `${len}`;
      lineEl.style.strokeDashoffset = reduced ? "0" : `${len}`;
    }
    const setHot = (i: number) => {
      hot = Math.max(0, Math.min(ELEV.length - 1, i));
      const [x, y] = pts[hot];
      const km = hot * 0.5 * (mi ? 0.621 : 1);
      const elev = Math.round(ELEV[hot] * (mi ? 3.281 : 1));
      const label = `${km.toFixed(1)} ${mi ? "mi" : "km"} · ${elev} ${mi ? "ft" : "m"}`;
      const pt = svg.querySelector<SVGCircleElement>(".gt-pt");
      const cur = svg.querySelector<SVGLineElement>(".gt-cursor");
      const tip = svg.querySelector<SVGGElement>(".gt-tipg");
      pt?.setAttribute("cx", String(x));
      pt?.setAttribute("cy", String(y));
      pt?.classList.add("on");
      cur?.setAttribute("x1", String(x));
      cur?.setAttribute("x2", String(x));
      cur?.setAttribute("opacity", "1");
      tip?.setAttribute("transform", `translate(${Math.max(46, Math.min(W - 46, x))} ${Math.max(40, y)})`);
      tip?.setAttribute("opacity", "1");
      const t = tip?.querySelector("text");
      if (t) t.textContent = label;
      if (read) read.textContent = label;
    };
    L.on(svg, "pointermove", (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      setHot(Math.round(((e.clientX - r.left) / r.width) * (ELEV.length - 1)));
    });
    L.on(svg, "pointerleave", () => {
      svg.querySelector(".gt-pt")?.classList.remove("on");
      svg.querySelector(".gt-cursor")?.setAttribute("opacity", "0");
      svg.querySelector(".gt-tipg")?.setAttribute("opacity", "0");
    });
    L.on(svg, "keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        setHot((hot < 0 ? 0 : hot) + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    L.on(svg, "focus", () => setHot(hot < 0 ? 0 : hot));
    (svg as unknown as { __hot: (i: number) => void }).__hot = setHot;
  }
  const clip = svg?.querySelector<SVGRectElement>(".gt-clip");
  if (clip && reduced) clip.setAttribute("width", String(W));

  // Count-ups.
  const counters = Array.from(el.querySelectorAll<HTMLElement>("[data-count]")).map((n) => ({ n, to: Number(n.dataset.count), dec: Number(n.dataset.dec) }));
  const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);

  const ro = new ResizeObserver(() => setView(view));
  ro.observe(el);
  setView(0);
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  let elapsed = reduced ? 10 : 0;
  let demo = 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      elapsed += dt;
      if (o.card && !reduced) {
        pointer.tx = Math.sin(time * 0.4) * 0.8;
        const i = Math.floor(((Math.sin(time * 0.5) + 1) / 2) * (ELEV.length - 1));
        if (svg && elapsed > 2.5 && i !== demo) {
          demo = i;
          (svg as unknown as { __hot: (i: number) => void }).__hot(i);
        }
      }
      const k = 1 - Math.exp(-dt * 2.5);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      if (bg) paintLand(bg, o, time * motion, pointer.x * motion, pointer.y * motion, o.card ? 0.75 : 1, 3, -0.4);
      if (elapsed < 3.2) {
        const d = ease((elapsed - 0.7) / 1.6);
        if (lineEl) lineEl.style.strokeDashoffset = String(len * (1 - d));
        clip?.setAttribute("width", String(W * d));
        for (const c of counters) c.n.textContent = (c.to * ease((elapsed - 0.4) / 1.4)).toFixed(c.dec);
      }
    },
    reduced,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    ro.disconnect();
    L.off();
  };
}
