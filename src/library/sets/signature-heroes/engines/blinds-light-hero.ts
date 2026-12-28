/**
 * Blinds light: a boutique-hotel hero that is mostly a sunlit plaster wall.
 * Afternoon sun comes through venetian blinds and lays soft diagonal bars of
 * light across the wall and the headline, while an olive branch's shadow
 * sways in a breeze. Drag up or down anywhere (or use the blind's wand) to
 * tilt the slats: the bars widen, narrow and shift, and the room brightens or
 * dims with them, on a spring.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion } from "./_kit";

export interface Opts {
  headline: string;
  brand: string;
  cta: string;
  palette: string;
  open: number;
  breeze: boolean;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  wall: string;
  wallLo: string;
  ink: string;
  muted: string;
  light: [number, number, number];
  dim: string;
  accent: string;
  onAccent: string;
  plate: string;
}

const PALETTES: Record<string, Palette> = {
  terracotta: { wall: "#e6cdb0", wallLo: "#cfae8c", ink: "#2b160e", muted: "#4e3326", light: [255, 224, 168], dim: "#3a2116", accent: "#8f3b22", onAccent: "#fff4e8", plate: "#2f5d8a" },
  whitewash: { wall: "#ece8e1", wallLo: "#d5cfc5", ink: "#16233a", muted: "#36435a", light: [255, 241, 214], dim: "#1d2840", accent: "#1f4f8f", onAccent: "#ffffff", plate: "#d0662d" },
  ochre: { wall: "#d9a95f", wallLo: "#b9843f", ink: "#241307", muted: "#3f2812", light: [255, 214, 140], dim: "#2c1606", accent: "#241307", onAccent: "#f7e6c6", plate: "#2c5f5a" },
};

const SERIF = `"Bodoni Moda", "Didot", "Bodoni MT", "Iowan Old Style", Georgia, serif`;
const SANS = `"Jost", "Futura", "Century Gothic", "Segoe UI", system-ui, sans-serif`;

const R = ".dl-bl";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(120% 90% at 30% 30%,var(--wall),var(--wallLo));color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate;touch-action:pan-y}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R}.is-drag{user-select:none;cursor:ns-resize}
${R} a{color:inherit;text-decoration:none}
${R} .bl-plaster{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.55}
${R} .bl-plate{position:absolute;z-index:1;right:14cqi;top:22cqh;width:min(13cqi,22cqh);aspect-ratio:1;border-radius:50%;background:radial-gradient(14% 10% at 47% 54%,#f2c94c 92%,transparent 100%),radial-gradient(9% 5% at 60% 44%,#6e8b3d 90%,transparent 100%),radial-gradient(9% 5% at 37% 45%,#7f9b48 90%,transparent 100%),radial-gradient(circle at 38% 34%,#fffdf8,#f3ece0 55%,#d9cfbf 100%);box-shadow:6px 10px 18px -6px rgba(40,20,10,.35),inset -4px -6px 10px rgba(80,50,30,.18)}
${R} .bl-plate::before{content:"";position:absolute;inset:14%;border-radius:50%;border:3px solid var(--plate);box-shadow:inset 0 0 0 9px #f6f0e6,inset 0 0 0 11px var(--plate)}
${R} .bl-leaf{position:absolute;z-index:3;right:-6cqi;top:-8cqh;width:min(58cqi,90cqh);pointer-events:none;mix-blend-mode:multiply;transform-origin:92% 6%;filter:blur(3px)}
${R} .bl-leaf svg{display:block;width:100%;height:auto}
${R}.sway .bl-leaf{animation:bl-sway 7s cubic-bezier(.45,.05,.55,.95) infinite alternate}
@keyframes bl-sway{0%{transform:rotate(-2.2deg)}40%{transform:rotate(1.4deg)}70%{transform:rotate(-.6deg)}100%{transform:rotate(2.4deg)}}
${R} .bl-light,${R} .bl-glow{position:absolute;inset:-20%;z-index:4;pointer-events:none;-webkit-mask:radial-gradient(52% 62% at 46% 46%,#000 30%,rgba(0,0,0,.55) 62%,transparent 92%);mask:radial-gradient(52% 62% at 46% 46%,#000 30%,rgba(0,0,0,.55) 62%,transparent 92%)}
${R} .bl-light{mix-blend-mode:overlay}
${R} .bl-glow{mix-blend-mode:screen;opacity:.22}
${R} .bl-dim{position:absolute;inset:0;z-index:5;pointer-events:none;background:var(--dim);mix-blend-mode:multiply;opacity:0}
${R} .bl-win{position:absolute;z-index:6;left:0;top:0;bottom:0;width:clamp(22px,3cqi,44px);background:linear-gradient(90deg,#f4ede3,#d9cdbd);box-shadow:4px 0 18px rgba(40,20,10,.25);overflow:hidden}
${R} .bl-win i{position:absolute;left:0;right:0;height:3px;background:linear-gradient(180deg,#fffaf2,#cbbca8);transform-origin:0 50%}
${R} .bl-nav{position:absolute;z-index:8;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px) clamp(18px,2.6cqi,30px) calc(clamp(22px,3cqi,44px) + clamp(20px,4cqi,56px))}
${R} .bl-brand{font:500 italic 22px/1 ${SERIF};letter-spacing:.01em}
${R} .bl-links{display:flex;gap:28px;margin-left:auto;font:500 13px/1 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
${R} .bl-links a{padding:8px 0;transition:color .3s,letter-spacing .5s cubic-bezier(.2,.8,.2,1)}
${R} .bl-links a:hover{color:var(--ink);letter-spacing:.2em}
${R} .bl-copy{position:absolute;z-index:7;left:calc(clamp(22px,3cqi,44px) + clamp(20px,6cqi,96px));top:50%;transform:translateY(-50%);max-width:min(640px,54cqi)}
${R} h1{margin:0;font:400 clamp(46px,6.6cqi,112px)/.96 ${SERIF};letter-spacing:-.025em;text-wrap:balance}
${R} .bl-sub{margin:24px 0 0;max-width:38ch;font:400 clamp(15px,1.2cqi,18px)/1.6 ${SANS};color:var(--muted);text-wrap:pretty}
${R} .bl-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px;margin-top:32px}
${R} .bl-btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:17px 28px;background:var(--accent);color:var(--onAccent);font:500 14px/1 ${SANS};letter-spacing:.12em;text-transform:uppercase;overflow:hidden;isolation:isolate;transition:transform .5s cubic-bezier(.2,1.4,.4,1)}
${R} .bl-btn::before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(105deg,transparent 0 10px,rgba(255,236,200,.22) 10px 18px);transform:translateX(-30%);opacity:0;transition:opacity .4s,transform .9s cubic-bezier(.2,.8,.2,1)}
${R} .bl-btn:hover{transform:translateY(-2px)}${R} .bl-btn:hover::before{opacity:1;transform:none}
${R} .bl-btn:active{transform:scale(.98)}
${R} .bl-link{font:500 14px/1 ${SANS};letter-spacing:.12em;text-transform:uppercase;padding:10px 0;border-bottom:1px solid currentColor;transition:padding .4s cubic-bezier(.2,.8,.2,1)}
${R} .bl-link:hover{padding-left:8px}
${R} .bl-wand{position:absolute;z-index:8;right:clamp(16px,3cqi,40px);top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;font:500 11px/1.2 ${SANS};letter-spacing:.12em;text-transform:uppercase;color:var(--muted);text-align:center}
${R} .bl-wand input{-webkit-appearance:none;appearance:none;writing-mode:vertical-lr;direction:rtl;width:30px;height:min(240px,34cqh);background:transparent;cursor:ns-resize;margin:0}
${R} .bl-wand input::-webkit-slider-runnable-track{width:4px;border-radius:2px;background:linear-gradient(180deg,#fffaf2,#bfae97);box-shadow:2px 0 4px rgba(40,20,10,.25)}
${R} .bl-wand input::-moz-range-track{width:4px;border-radius:2px;background:linear-gradient(180deg,#fffaf2,#bfae97)}
${R} .bl-wand input::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:34px;margin-left:-7px;border-radius:9px;background:linear-gradient(90deg,#fffaf2,#cdbfa9);box-shadow:2px 3px 6px rgba(40,20,10,.35)}
${R} .bl-wand input::-moz-range-thumb{width:18px;height:34px;border:0;border-radius:9px;background:linear-gradient(90deg,#fffaf2,#cdbfa9);box-shadow:2px 3px 6px rgba(40,20,10,.35)}
${R} .bl-wand input:focus-visible{outline:2px solid var(--ink);outline-offset:6px;border-radius:12px}
${R} .bl-hint{position:absolute;z-index:8;left:calc(clamp(22px,3cqi,44px) + clamp(20px,6cqi,96px));bottom:clamp(18px,3.4cqh,32px);margin:0;font:500 13px/1 ${SANS};color:var(--muted)}
${R} :focus-visible{outline:2px solid var(--ink);outline-offset:5px}
@container (max-width:760px){
  ${R} .bl-links{display:none}
  ${R} .bl-win{width:14px}
  ${R} .bl-nav{padding-left:34px}
  ${R} .bl-copy{left:34px;right:20px;top:96px;transform:none;max-width:none}
  ${R} h1{font-size:clamp(44px,12.4cqi,60px)}
  ${R} .bl-sub{font-size:15px;margin-top:16px}
  ${R} .bl-plate{right:8cqi;top:auto;bottom:22cqh;width:26cqi}
  ${R} .bl-wand{top:auto;bottom:22px;right:auto;left:34px;transform:none;flex-direction:row;gap:14px}
  ${R} .bl-wand input{writing-mode:horizontal-tb;direction:ltr;width:min(220px,56cqi);height:30px}
  ${R} .bl-wand input::-webkit-slider-runnable-track{width:auto;height:4px}
  ${R} .bl-wand input::-moz-range-track{width:auto;height:4px}
  ${R} .bl-wand input::-webkit-slider-thumb{width:34px;height:18px;margin-left:0;margin-top:-7px}
  ${R} .bl-hint{display:none}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.terracotta;
}

/** Width of one bar of light at tilt t for a section of height h. */
function lit0(t: number, h: number): number {
  return (0.1 + 0.62 * t) * Math.max(54, Math.min(110, h / 9));
}

/** An olive sprig silhouette for the swaying shadow, in a 600x700 box. */
function sprig(): string {
  const leaves: string[] = [];
  const stem = "M560 20 C 520 120 470 220 400 300 C 330 380 250 440 150 520 C 110 552 70 600 40 680";
  const along: [number, number, number][] = [
    [520, 110, -40], [500, 150, 50], [470, 200, -30], [440, 240, 60], [410, 285, -50], [380, 320, 40], [340, 355, -60], [310, 390, 30], [270, 420, -40], [230, 450, 55], [190, 485, -35], [150, 520, 60], [120, 560, -50], [90, 600, 40],
    [455, 210, 140], [360, 340, 150], [260, 430, 160], [170, 500, 145],
  ];
  for (const [x, y, a] of along) leaves.push(`<path d="M0 0 C 20 -14 70 -16 104 0 C 70 16 20 14 0 0 Z" transform="translate(${x} ${y}) rotate(${a})"/>`);
  return `<svg viewBox="0 0 600 700" aria-hidden="true" focusable="false"><g fill="rgba(60,40,25,.5)"><path d="${stem}" fill="none" stroke="rgba(60,40,25,.5)" stroke-width="7"/>${leaves.join("")}</g></svg>`;
}

export function markup(o: Opts): string {
  const p = pal(o);
  const val = Math.round(Math.max(0, Math.min(1, o.open)) * 100);
  const slats = Array.from({ length: 40 }, (_, i) => `<i style="top:${(i * 2.5 + 0.6).toFixed(1)}%"></i>`).join("");
  return `<div class="dl-bl${o.breeze ? " sway" : ""}" style="--wall:${p.wall};--wallLo:${p.wallLo};--ink:${p.ink};--muted:${p.muted};--dim:${p.dim};--accent:${p.accent};--onAccent:${p.onAccent};--plate:${p.plate}">
<style>${CSS}</style>
<svg class="bl-plaster" aria-hidden="true" focusable="false" width="100%" height="100%"><filter id="bl-tex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="8" result="n"/><feDiffuseLighting in="n" surfaceScale="2.2" lighting-color="#fff4e6" result="l"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting><feColorMatrix in="l" values=".9 0 0 0 .08  0 .88 0 0 .08  0 0 .86 0 .08  0 0 0 1 0"/></filter><rect width="100%" height="100%" filter="url(#bl-tex)"/></svg>
<div class="bl-plate" aria-hidden="true"></div>
<div class="bl-leaf" aria-hidden="true">${sprig()}</div>
<div class="bl-light" aria-hidden="true"></div><div class="bl-glow" aria-hidden="true"></div>
<div class="bl-dim" aria-hidden="true"></div>
<div class="bl-win" aria-hidden="true">${slats}</div>
<header class="bl-nav">
<a class="bl-brand" href="#" aria-label="${esc(o.brand)} home">${esc(o.brand)}</a>
<nav class="bl-links" aria-label="Primary"><a href="#">Rooms</a><a href="#">Courtyard</a><a href="#">Journal</a></nav>
</header>
<div class="bl-copy">
<h1>${esc(o.headline)}</h1>
<p class="bl-sub">Twelve rooms around a lemon-tree courtyard, two streets from the sea. Shutters drawn at noon, opened again at five.</p>
<div class="bl-ctas"><a class="bl-btn" href="#">${esc(o.cta)}</a><a class="bl-link" href="#">See the rooms</a></div>
</div>
<label class="bl-wand"><span>Tilt the<br>blinds</span><input type="range" min="0" max="100" value="${val}" aria-label="Blind slats: closed to open" data-wand></label>
<p class="bl-hint">Drag up or down to tilt the blinds</p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-bl");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.remove("sway");
  const p = pal(o);
  const L = listeners();
  const grain = addGrain(el, 0.05, 17);
  const light = el.querySelector<HTMLElement>(".bl-light");
  const glow = el.querySelector<HTMLElement>(".bl-glow");
  const dim = el.querySelector<HTMLElement>(".bl-dim");
  const slats = Array.from(el.querySelectorAll<HTMLElement>(".bl-win i"));
  const wand = el.querySelector<HTMLInputElement>("[data-wand]");
  const start = Math.max(0, Math.min(1, o.open));
  // Entrance: the blinds open from nearly shut to the chosen tilt.
  const tilt = { x: reduced || o.card ? start : 0.04, v: 0, target: start };
  let lastDrawn = -1;
  const [lr, lg, lb] = p.light;

  const paint = () => {
    const t = Math.max(0, Math.min(1, tilt.x));
    if (Math.abs(t - lastDrawn) < 0.0015) return;
    lastDrawn = t;
    const period = Math.max(54, Math.min(110, el.clientHeight / 9));
    const frac = 0.1 + 0.62 * t;
    const soft = Math.min(lit0(t, el.clientHeight) * 0.45, 9 + (1 - t) * 12);
    const a = 0.22 + 0.5 * t;
    const shift = t * period * 0.35;
    const lit = frac * period;
    const c = (al: number) => `rgba(${lr},${lg},${lb},${al.toFixed(3)})`;
    const g = `repeating-linear-gradient(-62deg,${c(0)} ${shift.toFixed(1)}px,${c(a)} ${(shift + soft).toFixed(1)}px,${c(a)} ${(shift + lit - soft).toFixed(1)}px,${c(0)} ${(shift + lit).toFixed(1)}px,${c(0)} ${(shift + period).toFixed(1)}px)`;
    if (light) light.style.background = g;
    if (glow) {
      glow.style.background = g;
      glow.style.opacity = (0.08 + t * 0.22).toFixed(3);
    }
    if (dim) dim.style.opacity = ((1 - t) * 0.34).toFixed(3);
    // The visible slats on the window edge turn with the tilt.
    const sy = 0.25 + (1 - t) * 1.6;
    for (const s of slats) s.style.transform = `scaleY(${sy.toFixed(3)})`;
  };

  const setTarget = (v: number) => {
    tilt.target = Math.max(0, Math.min(1, v));
    if (wand) wand.value = String(Math.round(tilt.target * 100));
    if (reduced) {
      tilt.x = tilt.target;
      paint();
    }
  };

  if (wand)
    L.on(wand, "input", () => {
      tilt.target = Number(wand.value) / 100;
      if (reduced) {
        tilt.x = tilt.target;
        paint();
      }
    });

  // Drag anywhere on the wall: up opens, down closes (like turning the wand).
  let drag: { y: number; v: number } | null = null;
  if (!o.card) {
    L.on(el, "pointerdown", (e: PointerEvent) => {
      const t = e.target as Element;
      if (t.closest("a,button,input,label")) return;
      drag = { y: e.clientY, v: tilt.target };
      el.classList.add("is-drag");
    });
    L.on(el, "pointermove", (e: PointerEvent) => {
      if (!drag) return;
      setTarget(drag.v + (drag.y - e.clientY) / Math.max(200, el.clientHeight * 0.6));
    });
    const end = () => {
      drag = null;
      el.classList.remove("is-drag");
    };
    L.on(window, "pointerup", end);
    L.on(el, "pointercancel", end);
  }

  paint();
  const ro = new ResizeObserver(() => {
    lastDrawn = -1;
    paint();
  });
  ro.observe(el);

  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) tilt.target = 0.5 + Math.sin(time * 0.7) * 0.45;
      tilt.v += ((tilt.target - tilt.x) * 55 - tilt.v * 9) * dt;
      tilt.x += tilt.v * dt;
      paint();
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
