/**
 * Paper diorama: a children's-book publisher hero built as a pop-up book.
 * Seven layers of cut paper (sky, mountains, clouds, hills with tiny trees, a
 * hot-air balloon, meadow, foreground) each cast a real soft shadow onto the
 * layer behind. On load the layers fold up from the gutter like a pop-up
 * spread; afterwards they part in depth as the pointer moves.
 */
import { esc, frameLoop, listeners, prefersReducedMotion, seeded, spring, type Spring } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  cta: string;
  palette: string;
  depth: number;
  popup: boolean;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  skyTop: string;
  skyLow: string;
  sun: string;
  far: string;
  snow: string;
  cloud: string;
  mid: string;
  tree: string;
  trunk: string;
  near: string;
  front: string;
  frontLeaf: string;
  balloonA: string;
  balloonB: string;
  ink: string;
  muted: string;
  btn: string;
  btnText: string;
  shadow: string;
}

const PALETTES: Record<string, Palette> = {
  spring: { skyTop: "#f6e7d3", skyLow: "#fbd7bc", sun: "#f39a55", far: "#b5c4c6", snow: "#fbf6ee", cloud: "#fff8ee", mid: "#a3c290", tree: "#5f8f62", trunk: "#8a5a3c", near: "#6f9f75", front: "#2e5c56", frontLeaf: "#3f7a69", balloonA: "#df6c4a", balloonB: "#fff3e3", ink: "#1e2d33", muted: "#4a5a5e", btn: "#c9532f", btnText: "#fffaf3", shadow: "48,34,20" },
  dusk: { skyTop: "#22324a", skyLow: "#e79a74", sun: "#ffd7a1", far: "#4b5d7a", snow: "#c8d2e2", cloud: "#f3c3a5", mid: "#3e6b6a", tree: "#21474a", trunk: "#2b2a33", near: "#2f5658", front: "#142b33", frontLeaf: "#1d3d43", balloonA: "#f2b04b", balloonB: "#ffe9cc", ink: "#fff6ea", muted: "#e8dccd", btn: "#f2b04b", btnText: "#1b2433", shadow: "8,10,22" },
  snow: { skyTop: "#e9eff4", skyLow: "#f6efe6", sun: "#f2c14e", far: "#9fb4c7", snow: "#ffffff", cloud: "#ffffff", mid: "#d9e4ec", tree: "#3f6b6a", trunk: "#6b4b3a", near: "#c4d4df", front: "#5d7f95", frontLeaf: "#7b98ab", balloonA: "#d8473a", balloonB: "#ffffff", ink: "#1b2f42", muted: "#465b6c", btn: "#1b2f42", btnText: "#ffffff", shadow: "30,45,64" },
};

const SERIF = `"Fraunces", "Iowan Old Style", "Palatino Linotype", Georgia, serif`;
const SANS = `"Outfit", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-pd";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:linear-gradient(180deg,var(--skyTop) 0%,var(--skyLow) 78%);color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate;perspective:1400px;perspective-origin:50% 100%}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .pd-layer{position:absolute;left:50%;bottom:-2px;width:max(104cqi,150cqh);aspect-ratio:16/9;margin-left:calc(max(104cqi,150cqh) / -2);transform-origin:50% 100%;will-change:transform;pointer-events:none}
${R} .pd-layer svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
${R} .pd-paper{position:absolute;inset:0;z-index:20;pointer-events:none;mix-blend-mode:multiply;opacity:.5}
${R} .pd-nav{position:absolute;z-index:30;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .pd-brand{display:inline-flex;align-items:center;gap:10px;font:600 19px/1 ${SERIF};letter-spacing:-.01em}
${R} .pd-brand svg{width:26px;height:26px}
${R} .pd-links{display:flex;gap:26px;margin-left:auto;font:500 15px/1 ${SANS};color:var(--muted)}
${R} .pd-links a{padding:8px 0;position:relative;transition:color .2s}
${R} .pd-links a::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:2px;border-radius:2px;background:var(--btn);transform:scaleX(0);transform-origin:right;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
${R} .pd-links a:hover{color:var(--ink)}${R} .pd-links a:hover::after{transform:scaleX(1);transform-origin:left}
${R} .pd-copy{position:absolute;z-index:30;left:clamp(20px,5cqi,80px);top:clamp(96px,17cqh,170px);max-width:min(600px,48cqi)}
${R} h1{margin:0;font:500 clamp(38px,5cqi,78px)/1 ${SERIF};letter-spacing:-.03em;font-variation-settings:"SOFT" 100,"WONK" 1;text-wrap:balance}
${R} h1 em{font-style:italic;color:var(--btn)}
${R} .pd-sub{margin:20px 0 0;max-width:38ch;font:400 clamp(15px,1.25cqi,18px)/1.55 ${SANS};color:var(--muted);text-wrap:pretty}
${R} .pd-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin-top:28px}
${R} .pd-btn{display:inline-flex;align-items:center;gap:10px;padding:15px 24px;border-radius:14px 16px 13px 17px;background:var(--btn);color:var(--btnText);font:600 15px/1 ${SANS};box-shadow:0 2px 0 rgba(var(--sh),.25),0 8px 16px -8px rgba(var(--sh),.5);transform:rotate(-.6deg);transition:transform .45s cubic-bezier(.3,1.7,.5,1),box-shadow .45s cubic-bezier(.3,1.7,.5,1)}
${R} .pd-btn:hover{transform:translateY(-4px) rotate(.8deg);box-shadow:0 3px 0 rgba(var(--sh),.2),0 18px 26px -10px rgba(var(--sh),.55)}
${R} .pd-btn:active{transform:translateY(1px) rotate(0);box-shadow:0 1px 0 rgba(var(--sh),.3),0 3px 6px -3px rgba(var(--sh),.5);transition-duration:.08s}
${R} .pd-ghost{display:inline-flex;align-items:center;gap:8px;padding:10px 0;border:0;background:none;color:var(--ink);font:600 15px/1 ${SANS};cursor:pointer}
${R} .pd-ghost svg{width:18px;height:18px;transition:transform .45s cubic-bezier(.3,1.7,.5,1)}
${R} .pd-ghost:hover svg{transform:rotate(-14deg) scale(1.1)}
${R} .pd-ghost span{border-bottom:2px dotted currentColor;padding-bottom:3px}
${R} .pd-hint{position:absolute;z-index:30;left:clamp(20px,5cqi,80px);bottom:clamp(16px,3cqh,28px);margin:0;font:500 13px/1 ${SANS};color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
${R} :focus-visible{outline:3px solid var(--ink);outline-offset:4px;border-radius:12px}
${R} .pd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container (max-width:760px){
  ${R} .pd-links{display:none}
  ${R} .pd-layer{width:max(104cqi,125cqh);margin-left:calc(max(104cqi,125cqh) / -2)}
  ${R} .pd-copy{max-width:none;right:20px;top:86px}
  ${R} h1{font-size:clamp(34px,10.4cqi,50px)}
  ${R} .pd-sub{font-size:15px;margin-top:14px}
  ${R} .pd-ctas{margin-top:20px}
  ${R} .pd-hint{display:none}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.spring;
}

const W = 1600;
const H = 900;

/** A smooth ridge as a closed path: y(x) is a sum of sines; returns the path and the sampler. */
function ridge(base: number, amps: [number, number][], phase: number): { d: string; y: (x: number) => number } {
  const y = (x: number) => base + amps.reduce((s, [a, f], i) => s + a * Math.sin((x / W) * Math.PI * 2 * f + phase * (i + 1)), 0);
  let d = `M-60 ${H + 40} L-60 ${y(-60).toFixed(1)}`;
  for (let x = -40; x <= W + 60; x += 20) d += ` L${x} ${y(x).toFixed(1)}`;
  d += ` L${W + 60} ${H + 40} Z`;
  return { d, y };
}

function trees(r: () => number, y: (x: number) => number, from: number, to: number, count: number, scale: number, p: Palette): string {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = from + ((to - from) * (i + r() * 0.8)) / count;
    const h = (34 + r() * 26) * scale;
    const base = y(x) + 6 * scale;
    if (r() > 0.45) {
      out += `<path d="M${x - h * 0.32} ${base - h * 0.28} L${x} ${base - h * 1.15} L${x + h * 0.32} ${base - h * 0.28} Z" fill="${p.tree}"/>`;
      out += `<rect x="${x - 2.5 * scale}" y="${base - h * 0.3}" width="${5 * scale}" height="${h * 0.32}" fill="${p.trunk}"/>`;
    } else {
      out += `<rect x="${x - 2.5 * scale}" y="${base - h * 0.5}" width="${5 * scale}" height="${h * 0.52}" fill="${p.trunk}"/>`;
      out += `<circle cx="${x}" cy="${base - h * 0.72}" r="${h * 0.3}" fill="${p.tree}"/>`;
    }
  }
  return out;
}

function cloud(x: number, y: number, s: number, fill: string): string {
  return `<path d="M${x} ${y} c${-6 * s} ${-26 * s} ${26 * s} ${-36 * s} ${40 * s} ${-18 * s} c${8 * s} ${-28 * s} ${52 * s} ${-30 * s} ${58 * s} ${-2 * s} c${22 * s} ${-12 * s} ${46 * s} ${4 * s} ${38 * s} ${20 * s} Z" fill="${fill}"/>`;
}

/**
 * One paper sheet. The cast shadow is an SVG filter inside the sheet, so it is painted once with the
 * layer and the layer can then move on the compositor without re-rendering the blur.
 */
function svg(inner: string, shadow: string, i: number): string {
  const f = shadow
    ? `<defs><filter id="pd-sh${i}" x="-5%" y="-10%" width="110%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="2.5" flood-color="rgb(${shadow})" flood-opacity=".22"/><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="rgb(${shadow})" flood-opacity=".2"/></filter></defs><g filter="url(#pd-sh${i})">${inner}</g>`
    : inner;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${f}</svg>`;
}

function layers(p: Palette): string[] {
  const r = seeded(42);
  const far = ridge(470, [[60, 1.3], [34, 3.1], [16, 7]], 0.6);
  const mid = ridge(600, [[38, 1.1], [22, 2.6], [8, 6]], 2.1);
  const near = ridge(712, [[30, 0.9], [18, 2.2], [6, 5]], 4.2);
  const front = ridge(822, [[22, 1.4], [14, 3.4]], 1.3);
  // Snow caps: the top band of the far ridge, clipped.
  const caps = `<clipPath id="pd-cap"><rect x="0" y="0" width="${W}" height="430"/></clipPath><path d="${far.d}" fill="${p.snow}" clip-path="url(#pd-cap)"/>`;
  const sun = `<g transform="translate(1110 200)"><circle r="74" fill="${p.sun}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-7 -96 L0 -124 L7 -96 Z" fill="${p.sun}" transform="rotate(${i * 30})"/>`).join("")}</g>`;
  const house = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})"><rect x="-22" y="-30" width="44" height="30" fill="${p.balloonB}"/><path d="M-28 -28 L0 -52 L28 -28 Z" fill="${p.balloonA}"/><rect x="-6" y="-16" width="12" height="16" fill="${p.trunk}"/><rect x="8" y="-24" width="8" height="8" fill="${p.sun}"/></g>`;
  const balloon = `<g class="pd-balloon" transform="translate(1000 330)"><path d="M0 -120 C 70 -120 92 -60 74 -20 C 60 12 22 34 12 56 L -12 56 C -22 34 -60 12 -74 -20 C -92 -60 -70 -120 0 -120 Z" fill="${p.balloonA}"/><path d="M0 -120 C 26 -120 34 -60 28 -20 C 24 12 10 34 6 56 L -6 56 C -10 34 -24 12 -28 -20 C -34 -60 -26 -120 0 -120 Z" fill="${p.balloonB}"/><path d="M-12 56 L-14 80 M12 56 L14 80" stroke="${p.trunk}" stroke-width="2"/><rect x="-16" y="80" width="32" height="24" rx="4" fill="${p.trunk}"/></g>`;
  const leaves = Array.from({ length: 16 }, (_, i) => {
    const x = 20 + i * 104 + r() * 40;
    const y = front.y(x) + 8;
    const h = 60 + r() * 70;
    const lean = (r() - 0.5) * 30;
    return `<path d="M${x} ${y} C ${x - 22 + lean} ${y - h * 0.5} ${x - 4 + lean} ${y - h} ${x + lean} ${y - h} C ${x + 6 + lean} ${y - h * 0.6} ${x + 18} ${y - h * 0.3} ${x} ${y} Z" fill="${p.frontLeaf}"/>`;
  }).join("");
  const flowers = Array.from({ length: 7 }, (_, i) => {
    const x = 90 + i * 230 + r() * 60;
    const y = front.y(x) - 30 - r() * 30;
    return `<g transform="translate(${x} ${y})"><path d="M0 0 L0 50" stroke="${p.frontLeaf}" stroke-width="4"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="12" cy="-11" fill="${p.balloonB}" transform="rotate(${a})"/>`).join("")}<circle r="6" fill="${p.sun}"/></g>`;
  }).join("");
  return [
    svg(sun, "", 0),
    svg(`<path d="${far.d}" fill="${p.far}"/>${caps}`, p.shadow, 1),
    svg(cloud(760, 372, 1.2, p.cloud) + cloud(1330, 300, 0.95, p.cloud) + cloud(1210, 120, 0.7, p.cloud), p.shadow, 2),
    svg(`<path d="${mid.d}" fill="${p.mid}"/>${trees(r, mid.y, 40, 640, 9, 0.9, p)}${house(760, mid.y(760) + 6)}${trees(r, mid.y, 880, 1560, 9, 0.9, p)}`, p.shadow, 3),
    svg(balloon, p.shadow, 4),
    svg(`<path d="${near.d}" fill="${p.near}"/>${trees(r, near.y, 1040, 1580, 6, 1.35, p)}${trees(r, near.y, -20, 300, 3, 1.35, p)}`, p.shadow, 5),
    svg(`<path d="${front.d}" fill="${p.front}"/>${leaves}${flowers}`, p.shadow, 6),
  ];
}

/** Parallax depth of each layer (0 = sky, 1 = foreground). */
const DEPTHS = [0.06, 0.16, 0.3, 0.46, 0.62, 0.78, 1];

export function markup(o: Opts): string {
  const p = pal(o);
  const ls = layers(p)
    .map((s, i) => `<div class="pd-layer l${i}" data-i="${i}">${s}</div>`)
    .join("");
  return `<div class="dl-pd" style="--skyTop:${p.skyTop};--skyLow:${p.skyLow};--ink:${p.ink};--muted:${p.muted};--btn:${p.btn};--btnText:${p.btnText};--sh:${p.shadow}">
<style>${CSS}</style>
${ls}
<svg class="pd-paper" aria-hidden="true" focusable="false" width="100%" height="100%"><filter id="pd-fibre"><feTurbulence type="fractalNoise" baseFrequency=".9 .6" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .5  0 0 0 0 .44  0 0 0 .22 0"/></filter><rect width="100%" height="100%" filter="url(#pd-fibre)"/></svg>
<header class="pd-nav">
<a class="pd-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3c3 3 5 6 5 10a5 5 0 0 1-10 0c0-4 2-7 5-10Z" fill="var(--btn)"/><path d="M9 21h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${esc(o.brand)}</a>
<nav class="pd-links" aria-label="Primary"><a href="#">Picture books</a><a href="#">First chapters</a><a href="#">For schools</a></nav>
</header>
<div class="pd-copy">
<h1>${esc(o.headline)}</h1>
<p class="pd-sub">Picture books and first chapter books, printed on heavy paper, made to be read aloud and then read again by torchlight.</p>
<div class="pd-ctas"><a class="pd-btn" href="#">${esc(o.cta)}</a><button class="pd-ghost" type="button" data-replay><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4.5c2.4-1 4.6-1 7 .5 2.4-1.5 4.6-1.5 7-.5v9.5c-2.4-1-4.6-1-7 .5-2.4-1.5-4.6-1.5-7-.5Z M9 5v9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Open the book again</span></button></div>
</div>
<p class="pd-hint">Move across the page to look between the layers</p>
<p class="pd-sr" aria-live="polite" data-live></p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-pd");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const layerEls = Array.from(el.querySelectorAll<HTMLElement>(".pd-layer"));
  const balloon = el.querySelector<SVGGElement>(".pd-balloon");
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const amp = Math.max(0, o.depth);
  const fold: Spring[] = layerEls.map(() => spring(o.popup && !reduced ? 1 : 0, 120, 11));
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let clock = 0;
  let foldStart = 0;
  let idle = true;
  const coarse = window.matchMedia("(hover: none)").matches;

  const openBook = () => {
    foldStart = clock;
    fold.forEach((s) => {
      s.x = 1;
      s.v = 0;
      s.target = 1;
    });
  };

  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    idle = false;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
    idle = true;
  });

  const apply = () => {
    layerEls.forEach((layer, i) => {
      const d = DEPTHS[i] ?? 1;
      const f = fold[i].x;
      const tx = pointer.x * d * amp * -38;
      const ty = pointer.y * d * amp * -12 + f * 30 * d;
      layer.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) rotateX(${(f * 88).toFixed(2)}deg)`;
      layer.style.opacity = f > 0.97 ? "0" : "1";
    });
  };

  const loop = frameLoop(
    el,
    (time, dt) => {
      clock = time;
      // Pop-up: layers fold up from the gutter one after another, back to front.
      fold.forEach((s, i) => {
        if (clock - foldStart > 0.35 + i * 0.11) s.target = 0;
        s.step(dt);
      });
      if (o.card || (coarse && idle)) {
        pointer.tx = Math.sin(time * 0.5) * 0.7;
        pointer.ty = Math.sin(time * 0.33) * 0.3;
      }
      const k = 1 - Math.exp(-dt * 4);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      if (balloon) balloon.setAttribute("transform", `translate(1000 ${(330 + Math.sin(time * 0.9) * 10).toFixed(1)}) rotate(${(Math.sin(time * 0.7) * 2).toFixed(2)})`);
      if (o.card && clock - foldStart > 9) openBook();
      apply();
    },
    reduced,
    0,
  );
  apply();

  const replay = el.querySelector<HTMLButtonElement>("[data-replay]");
  // With reduced motion there is nothing to replay, so the control is removed rather than left dead.
  if (replay && reduced) replay.hidden = true;
  else if (replay)
    L.on(replay, "click", () => {
      openBook();
      if (liveRegion) liveRegion.textContent = "The pop-up book folds open again.";
    });

  return () => {
    loop.stop();
    L.off();
  };
}
