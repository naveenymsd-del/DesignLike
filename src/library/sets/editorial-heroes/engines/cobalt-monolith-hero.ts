/**
 * Cobalt monolith: a monochrome cobalt editorial hero. One huge ultra-thin
 * lowercase word sits in a dune horizon; a cast-glass ring and a tall glass
 * monolith with a dawn sky sealed inside float in front of it and refract the
 * word. Sparse micro-type: coordinates, a chaptered index with a progress rail,
 * a working sound toggle and a scroll cue.
 */
import type * as T from "three";
import { alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, safeUrl, seeded, spring, addGrain } from "./_kit";
import { createView, disposeTree, paintTexture, skyEnvironment, type ThreeNS } from "./_kit3d";

export interface Opts {
  word: string;
  subline: string;
  brand: string;
  cobalt: string;
  accent: string;
  imageUrl: string;
  imageAlt: string;
  motion: number;
  card: boolean;
}

const CHAPTERS = [
  { n: "01", name: "Halo", note: "Cast glass ring, 1.9 m across. It holds the horizon upside down." },
  { n: "02", name: "Monolith", note: "Laminated glass, 4.2 m tall. A dawn sky is sealed inside." },
  { n: "03", name: "Horizon", note: "Twelve kilometres of dune, open to walkers from dusk." },
];

/** Palette derived from the two picked colours. */
function palette(o: Opts) {
  const c = o.cobalt;
  return {
    deep: mixHex(c, "#02030a", 0.62),
    top: mixHex(c, "#02030a", 0.38),
    mid: c,
    haze: mixHex(c, "#e9eeff", 0.5),
    pale: mixHex(c, "#ffffff", 0.78),
    duneLit: mixHex(c, "#dfe6ff", 0.34),
    duneDark: mixHex(c, "#02030a", 0.5),
    accent: o.accent,
  };
}

/** Height of dune layer `i` at x in [0, 1], as a fraction of the frame height. */
function duneY(i: number, x: number): number {
  const base = [0.66, 0.71, 0.78, 0.88][i];
  const a = [0.018, 0.03, 0.045, 0.05][i];
  const f = [2.1, 1.6, 1.15, 0.8][i];
  const p = [0.4, 2.2, 4.1, 1.3][i];
  return base - a * Math.sin(x * Math.PI * f + p) - a * 0.45 * Math.sin(x * Math.PI * f * 2.7 + p * 1.7) - a * 0.18 * Math.sin(x * 23 + p);
}

function dunePath(i: number, w: number, h: number): string {
  let d = `M0 ${h}`;
  for (let s = 0; s <= 48; s++) {
    const x = s / 48;
    d += ` L${(x * w).toFixed(1)} ${(duneY(i, x) * h).toFixed(1)}`;
  }
  return `${d} L${w} ${h} Z`;
}

function sparkle(x: number, y: number, s: number, d: number): string {
  return `<svg class="cm-spark" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;animation-delay:${d.toFixed(2)}s" viewBox="-10 -10 20 20"><path d="M0-10C.8-2.6 2.6-.8 10 0 2.6.8.8 2.6 0 10-.8 2.6-2.6.8-10 0-2.6-.8-.8-2.6 0-10Z"/></svg>`;
}

const R = ".dl-cm";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:#f3f5ff;font-family:${FONTS.sans};background:var(--deep);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} .cm-poster,${R} .cm-gl{position:absolute;inset:0}
${R} .cm-poster svg{width:100%;height:100%;display:block}
${R} .cm-gl{z-index:1}
${R} .cm-sparks{position:absolute;inset:0;z-index:2;pointer-events:none;transform:translate3d(calc(var(--px,0)*-6px),calc(var(--py,0)*-4px),0)}
${R} .cm-spark{position:absolute;fill:#fff;filter:drop-shadow(0 0 4px rgba(255,255,255,.8));animation:cm-tw 4.8s ease-in-out infinite;opacity:.0;transform:scale(.3)}
@keyframes cm-tw{0%,100%{opacity:0;transform:scale(.3) rotate(0)}42%{opacity:.95;transform:scale(1) rotate(45deg)}60%{opacity:.4;transform:scale(.7) rotate(60deg)}}
${R} .cm-ui{position:absolute;inset:0;z-index:3;pointer-events:none;padding:clamp(18px,3.2cqi,40px) clamp(18px,3.4cqi,44px)}
${R} .cm-ui a,${R} .cm-ui button{pointer-events:auto}
${R} .cm-micro{font:500 11px/1.35 ${FONTS.mono};letter-spacing:.02em;color:rgba(243,245,255,.78)}
${R} .cm-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:start;gap:16px}
${R} .cm-brand{display:flex;align-items:baseline;gap:10px;color:#fff;text-decoration:none;font:300 22px/1 ${FONTS.thin};letter-spacing:-.02em}
${R} .cm-brand small{font:500 10.5px/1 ${FONTS.mono};letter-spacing:.02em;color:rgba(243,245,255,.7)}
${R} .cm-coord{text-align:center;display:flex;gap:18px}
${R} .cm-coord span{display:block}
${R} .cm-coord b{font-weight:500;color:#fff}
${R} .cm-right{justify-self:end;display:flex;align-items:center;gap:22px}
${R} .cm-right a{color:rgba(243,245,255,.8);text-decoration:none;font:400 13px/1 ${FONTS.sans};transition:color .2s}
${R} .cm-right a:hover{color:#fff}
${R} .cm-sound{display:inline-flex;align-items:center;gap:9px;background:none;border:1px solid rgba(243,245,255,.28);border-radius:999px;padding:7px 12px 7px 10px;color:rgba(243,245,255,.86);font:500 11px/1 ${FONTS.mono};cursor:pointer;transition:border-color .25s,background .25s}
${R} .cm-sound:hover{border-color:rgba(243,245,255,.6);background:rgba(255,255,255,.06)}
${R} .cm-bars{display:inline-flex;align-items:flex-end;gap:2px;height:11px}
${R} .cm-bars i{width:2px;height:3px;background:currentColor;border-radius:1px;transition:height .3s}
${R} .cm-sound[aria-pressed="true"] .cm-bars i{animation:cm-eq 1.1s ease-in-out infinite}
${R} .cm-sound[aria-pressed="true"] .cm-bars i:nth-child(2){animation-delay:-.4s}
${R} .cm-sound[aria-pressed="true"] .cm-bars i:nth-child(3){animation-delay:-.7s}
${R} .cm-sound[aria-pressed="true"] .cm-bars i:nth-child(4){animation-delay:-.2s}
@keyframes cm-eq{0%,100%{height:3px}50%{height:11px}}
${R} .cm-index{position:absolute;left:clamp(18px,3.4cqi,44px);top:50%;transform:translateY(-58%);display:flex;gap:14px}
${R} .cm-rail{position:relative;width:1px;background:rgba(243,245,255,.22)}
${R} .cm-rail i{position:absolute;left:-1px;top:0;width:3px;height:calc((var(--ch,0) + 1) * 33.333%);background:var(--accent);border-radius:2px;transition:height .9s cubic-bezier(.2,.9,.2,1.15)}
${R} .cm-index ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:20px}
${R} .cm-index button{display:flex;gap:10px;align-items:baseline;background:none;border:0;padding:2px 0;cursor:pointer;color:rgba(243,245,255,.55);font:500 11px/1 ${FONTS.mono};transition:color .3s}
${R} .cm-index button span{font:400 13px/1 ${FONTS.sans};letter-spacing:0;opacity:0;transform:translateX(-6px);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.2,1.2)}
${R} .cm-index button:hover,${R} .cm-index button[aria-current="true"]{color:#fff}
${R} .cm-index button[aria-current="true"] span,${R} .cm-index button:hover span{opacity:1;transform:none}
${R} .cm-title{position:absolute;left:0;right:0;bottom:31%;text-align:center;pointer-events:none}
${R} .cm-subwrap{position:absolute;left:0;right:0;top:73%;text-align:center;pointer-events:none}
${R} .cm-word{margin:0;font:100 clamp(90px,19cqi,340px)/.8 ${FONTS.thin};letter-spacing:-.055em;color:#f6f7ff;white-space:nowrap;transform:translateX(-.02em)}
${R} .cm-word .cm-dot{color:var(--accent);letter-spacing:0}
${R}.gl-on .cm-word{color:transparent}
${R}.gl-on .cm-word .cm-dot{color:transparent}
${R} .cm-sub{margin:0;font:italic 400 clamp(19px,2.3cqi,34px)/1.1 ${FONTS.serif};letter-spacing:-.01em;color:#fff;text-shadow:0 2px 24px rgba(0,0,30,.35)}
${R} .cm-foot{position:absolute;left:clamp(18px,3.4cqi,44px);right:clamp(18px,3.4cqi,44px);bottom:clamp(18px,3.2cqi,40px);display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:16px}
${R} .cm-note{max-width:30ch;margin:0;min-height:2.7em}
${R} .cm-note b{display:block;font:500 11px/1 ${FONTS.mono};color:var(--accent);margin-bottom:6px;letter-spacing:.02em}
${R} .cm-scroll{display:flex;flex-direction:column;align-items:center;gap:8px;background:none;border:0;cursor:pointer;color:rgba(243,245,255,.8);font:500 11px/1 ${FONTS.mono}}
${R} .cm-scroll i{position:relative;display:block;width:1px;height:38px;background:rgba(243,245,255,.25);overflow:hidden}
${R} .cm-scroll i::after{content:"";position:absolute;left:0;top:-40%;width:1px;height:40%;background:#fff;animation:cm-drop 2.4s cubic-bezier(.6,0,.3,1) infinite}
@keyframes cm-drop{0%{top:-40%}70%,100%{top:100%}}
${R} .cm-cta{justify-self:end;display:inline-flex;align-items:center;gap:12px;color:#fff;text-decoration:none;font:400 14px/1 ${FONTS.sans};padding:12px 8px 12px 18px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.24);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:background .3s,border-color .3s}
${R} .cm-cta svg{width:26px;height:26px;padding:7px;border-radius:50%;background:var(--accent);color:var(--deep);transition:transform .45s cubic-bezier(.2,.9,.2,1.3)}
${R} .cm-cta:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.5)}
${R} .cm-cta:hover svg{transform:rotate(-45deg)}
${R} :focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:6px}
${R} .cm-photo{position:absolute;left:50%;top:22%;width:min(18cqi,240px);aspect-ratio:1/2.6;transform:translateX(30%);margin:0;border-radius:14px;overflow:hidden;z-index:0;box-shadow:0 30px 80px -20px rgba(0,0,20,.6)}
${R} .cm-photo img{width:100%;height:100%;object-fit:cover;display:block}
${R}.gl-on .cm-photo{visibility:hidden}
${R} .cm-in{opacity:0;transform:translateY(10px);transition:opacity .9s ease,transform 1.1s cubic-bezier(.2,.9,.2,1)}
${R}.is-in .cm-in{opacity:1;transform:none}
${R}.is-in .cm-d1{transition-delay:.9s}${R}.is-in .cm-d2{transition-delay:1.05s}${R}.is-in .cm-d3{transition-delay:1.2s}${R}.is-in .cm-d4{transition-delay:1.6s}${R}.is-in .cm-d5{transition-delay:1.8s}
${R}.still .cm-in{opacity:1;transform:none;transition:none}
${R}.still .cm-spark{animation:none;opacity:.8;transform:scale(.8) rotate(45deg)}
${R}.still .cm-scroll i::after{animation:none;top:30%}
@container (max-width:760px){
  ${R} .cm-top{grid-template-columns:1fr auto}
  ${R} .cm-coord,${R} .cm-right a{display:none}
  ${R} .cm-index{top:auto;bottom:118px;transform:none}
  ${R} .cm-index ol{gap:14px}
  ${R} .cm-title{bottom:56%}
  ${R} .cm-subwrap{top:47%}
  ${R} .cm-word{font-size:30cqi}
  ${R} .cm-sub{font-size:20px;padding:0 24px}
  ${R} .cm-foot{grid-template-columns:1fr auto}
  ${R} .cm-note,${R} .cm-scroll{display:none}
  ${R} .cm-foot{grid-template-columns:1fr}
  ${R} .cm-cta{justify-self:stretch;justify-content:space-between}
  ${R} .cm-photo{top:44%;left:50%;width:34cqi;transform:translateX(-10%)}
}
@media (prefers-reduced-motion: reduce){${R} .cm-spark,${R} .cm-scroll i::after,${R} .cm-sound .cm-bars i{animation:none!important}}
`;

export function markup(o: Opts): string {
  const p = palette(o);
  const rnd = seeded(7);
  let sparks = "";
  for (let i = 0; i < 16; i++) {
    const x = 6 + rnd() * 88;
    const y = 8 + rnd() * 50;
    sparks += sparkle(x, y, 6 + rnd() * (i % 5 === 0 ? 14 : 7), rnd() * 4.8);
  }
  const W = 1600;
  const H = 1000;
  const dunes = [0, 1, 2, 3]
    .map((i) => `<path d="${dunePath(i, W, H)}" fill="url(#cmd${i})"/>`)
    .join("");
  const duneGrads = [0, 1, 2, 3]
    .map((i) => `<linearGradient id="cmd${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mixHex(p.duneLit, p.mid, i * 0.22)}"/><stop offset=".55" stop-color="${mixHex(p.mid, p.duneDark, 0.35 + i * 0.15)}"/></linearGradient>`)
    .join("");
  const img = safeUrl(o.imageUrl);
  const word = esc(o.word || " ");
  const chapters = CHAPTERS.map(
    (c, i) => `<li><button type="button" data-ch="${i}" aria-current="${i === 1}">${c.n}<span>${c.name}</span></button></li>`,
  ).join("");
  return `<div class="dl-cm" style="--deep:${p.deep};--accent:${p.accent};--ch:1">
<style>${CSS}</style>
<div class="cm-poster" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="cmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.deep}"/><stop offset=".45" stop-color="${p.mid}"/><stop offset=".68" stop-color="${p.haze}"/></linearGradient><radialGradient id="cmsun" cx=".66" cy=".62" r=".35"><stop offset="0" stop-color="${alpha(p.pale, 0.75)}"/><stop offset="1" stop-color="${alpha(p.pale, 0)}"/></radialGradient>${duneGrads}</defs><rect width="${W}" height="${H}" fill="url(#cmsky)"/><rect width="${W}" height="${H}" fill="url(#cmsun)"/>${dunes}</svg></div>
<div class="cm-gl"${img ? ` role="img" aria-label="${esc(o.imageAlt)}"` : ""}></div>
${img ? `<figure class="cm-photo"><img src="${esc(img)}" alt="${esc(o.imageAlt)}" loading="eager" decoding="async"/></figure>` : ""}
<div class="cm-sparks" aria-hidden="true">${sparks}</div>
<div class="cm-ui">
<header class="cm-top">
<a class="cm-brand cm-in cm-d1" href="#">${esc(o.brand)}<small>pavilion of light</small></a>
<p class="cm-coord cm-micro cm-in cm-d2" style="margin:0"><span><b>25°13′N</b> 112°58′W</span><span>alt. 41 m</span><span>blue hour 18:52</span></p>
<div class="cm-right cm-in cm-d3"><a href="#">Works</a><a href="#">Visit</a><button type="button" class="cm-sound" aria-pressed="false"><span class="cm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="cm-sound-label">Sound off</span></button></div>
</header>
<nav class="cm-index cm-in cm-d4" aria-label="Chapters"><div class="cm-rail" aria-hidden="true"><i></i></div><ol>${chapters}</ol></nav>
<div class="cm-title"><h1 class="cm-word">${word}<span class="cm-dot">.</span></h1></div><div class="cm-subwrap"><p class="cm-sub cm-in cm-d2">${esc(o.subline)}</p></div>
<div class="cm-foot">
<p class="cm-note cm-micro cm-in cm-d5" aria-live="polite"><b>${CHAPTERS[1].n} ${CHAPTERS[1].name}</b><span>${CHAPTERS[1].note}</span></p>
<button type="button" class="cm-scroll cm-in cm-d5" aria-label="Scroll to the next section"><span>scroll</span><i></i></button>
<a class="cm-cta cm-in cm-d5" href="#">Plan a dusk visit<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
</div>
</div>
</div>`;
}

/** Soft wind-and-drone pad synthesised with Web Audio; started only by the sound button. */
function makeSound(): { set: (on: boolean) => void; dispose: () => void } {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  const build = () => {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    for (const [f, g] of [[55, 0.5], [82.4, 0.32], [110.3, 0.22], [164.6, 0.1]] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      const gain = ctx.createGain();
      gain.gain.value = g;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + f / 4000;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = g * 0.5;
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(master);
      osc.start();
      lfo.start();
    }
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.7;
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.07;
    const sweepGain = ctx.createGain();
    sweepGain.gain.value = 260;
    sweep.connect(sweepGain).connect(filter.frequency);
    const ng = ctx.createGain();
    ng.gain.value = 0.55;
    noise.connect(filter).connect(ng).connect(master);
    noise.start();
    sweep.start();
  };
  return {
    set(on) {
      if (on && !ctx) build();
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      if (on) {
        void ctx.resume();
        master.gain.linearRampToValueAtTime(0.09, now + 1.6);
      } else {
        master.gain.linearRampToValueAtTime(0, now + 0.6);
      }
    },
    dispose() {
      if (ctx) void ctx.close();
      ctx = null;
    },
  };
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const el = root.querySelector<HTMLElement>(".dl-cm");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const motion = reduced ? 0 : o.motion;
  const p = palette(o);
  const L = listeners();
  const disposers: (() => void)[] = [];
  let wake = () => {};
  addGrain(el, 0.09, 11);
  if (reduced) el.classList.add("still");

  // ---- chapters and micro-interactions (work with or without WebGL)
  let chapter = 1;
  const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>(".cm-index button"));
  const note = el.querySelector<HTMLElement>(".cm-note");
  const setChapter = (i: number) => {
    chapter = (i + CHAPTERS.length) % CHAPTERS.length;
    el.style.setProperty("--ch", String(chapter));
    buttons.forEach((b, j) => b.setAttribute("aria-current", String(j === chapter)));
    if (note) {
      const c = CHAPTERS[chapter];
      note.innerHTML = `<b>${c.n} ${c.name}</b><span>${c.note}</span>`;
    }
  };
  buttons.forEach((b, j) => L.on(b, "click", () => setChapter(j)));

  const sound = makeSound();
  disposers.push(() => sound.dispose());
  const soundBtn = el.querySelector<HTMLButtonElement>(".cm-sound");
  const soundLabel = el.querySelector<HTMLElement>(".cm-sound-label");
  if (soundBtn && !o.card) {
    L.on(soundBtn, "click", () => {
      const on = soundBtn.getAttribute("aria-pressed") !== "true";
      soundBtn.setAttribute("aria-pressed", String(on));
      if (soundLabel) soundLabel.textContent = on ? "Sound on" : "Sound off";
      sound.set(on);
    });
  }
  const scrollBtn = el.querySelector<HTMLButtonElement>(".cm-scroll");
  if (scrollBtn) L.on(scrollBtn, "click", () => window.scrollBy({ top: el.offsetHeight * 0.92, behavior: reduced ? "auto" : "smooth" }));

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = 0;
    pointer.ty = 0;
  });

  const enter = requestAnimationFrame(() => el.classList.add("is-in"));

  // ---- WebGL scene
  const host = el.querySelector<HTMLElement>(".cm-gl");
  const view = host ? createView(THREE, host, o.card, 1) : null;
  if (!view) {
    return () => {
      cancelAnimationFrame(enter);
      L.off();
      disposers.forEach((d) => d());
    };
  }
  el.classList.add("gl-on");
  const { renderer } = view;
  const scene = new THREE.Scene();
  const env = skyEnvironment(THREE, renderer, p.top, p.haze, p.duneDark, p.pale);
  scene.environment = env.texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0.2, 9);

  // Backdrop: sky, dunes and the word, painted into one texture so the glass refracts them.
  const DIST = 14;
  const OVER = 1.14;
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }));
  backdrop.position.z = 9 - DIST;
  scene.add(backdrop);
  const word = el.querySelector<HTMLElement>(".cm-word");
  const dot = el.querySelector<HTMLElement>(".cm-dot");
  let backTex: T.CanvasTexture | null = null;
  let reveal = reduced ? 1 : 0;

  const paintBackdrop = () => {
    const w = view.size.w;
    const h = view.size.h;
    const pr = Math.min(2, renderer.getPixelRatio() * 1.1);
    const TW = Math.min(2400, Math.round(w * OVER * pr));
    const TH = Math.round((TW * h) / w);
    const draw = (g: CanvasRenderingContext2D, cw: number, ch: number) => {
      // Sky
      const sky = g.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, p.deep);
      sky.addColorStop(0.42, p.mid);
      sky.addColorStop(0.64, p.haze);
      sky.addColorStop(0.7, p.pale);
      g.fillStyle = sky;
      g.fillRect(0, 0, cw, ch);
      const sun = g.createRadialGradient(cw * 0.64, ch * 0.63, 0, cw * 0.64, ch * 0.63, cw * 0.34);
      sun.addColorStop(0, alpha(p.pale, 0.7));
      sun.addColorStop(0.4, alpha(p.haze, 0.25));
      sun.addColorStop(1, alpha(p.haze, 0));
      g.fillStyle = sun;
      g.fillRect(0, 0, cw, ch);
      // Map a layout point (px in the element) to the texture.
      const tx = (x: number) => (0.5 + (x / w - 0.5) / OVER) * cw;
      const ty = (y: number) => (0.5 + (y / h - 0.5) / OVER) * ch;
      // The word, drawn letter by letter where the DOM laid it out.
      if (word && reveal > 0) {
        const cs = getComputedStyle(word);
        const size = parseFloat(cs.fontSize);
        const k = cw / (w * OVER);
        g.font = `${cs.fontWeight} ${size * k}px ${cs.fontFamily}`;
        g.textBaseline = "alphabetic";
        const ascent = g.measureText("Hlumen").fontBoundingBoxAscent || size * k * 0.92;
        const er = el.getBoundingClientRect();
        const sx = el.offsetWidth ? er.width / el.offsetWidth : 1;
        const walker = document.createTreeWalker(word, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let idx = 0;
        const total = Math.max(1, (word.textContent || "").length);
        while (walker.nextNode()) {
          const node = walker.currentNode as Text;
          const isDot = !!dot && dot.contains(node);
          for (let i = 0; i < node.length; i++) {
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const r = range.getClientRects()[0];
            if (!r) continue;
            const x = (r.left - er.left) / sx;
            const y = (r.top - er.top) / sx;
            const local = Math.max(0, Math.min(1, reveal * (total + 3) - idx * 0.9 - 0.5));
            idx++;
            if (local <= 0) continue;
            const e = 1 - Math.pow(1 - local, 3);
            g.save();
            g.globalAlpha = e;
            g.fillStyle = isDot ? p.accent : "#f6f8ff";
            if (isDot) {
              g.shadowColor = alpha(p.accent, 0.6);
              g.shadowBlur = 30 * k;
            }
            const by = ty(y) + ascent + (1 - e) * size * k * 0.18;
            if (isDot) {
              g.beginPath();
              g.arc(tx(x) + r.width * k * 0.5 / sx, by - size * k * 0.05, size * k * 0.05, 0, Math.PI * 2);
              g.fill();
            } else g.fillText(node.data[i], tx(x), by);
            g.restore();
          }
        }
      }
      // Dunes in front of the word's foot.
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(0, ch);
        for (let s = 0; s <= 96; s++) {
          const x = s / 96;
          g.lineTo(tx(x * w), ty(duneY(i, x) * h));
        }
        g.lineTo(cw, ch);
        g.closePath();
        const top = ty(duneY(i, 0.5) * h) - ch * 0.04;
        const grad = g.createLinearGradient(0, top, 0, top + ch * 0.22);
        grad.addColorStop(0, mixHex(p.duneLit, p.mid, i * 0.2));
        grad.addColorStop(1, mixHex(p.mid, p.duneDark, 0.3 + i * 0.17));
        g.fillStyle = grad;
        g.globalAlpha = i === 0 ? 0.92 : 1;
        g.fill();
        g.globalAlpha = 1;
        // Wind-polished crest light.
        g.strokeStyle = alpha(p.pale, 0.22 - i * 0.04);
        g.lineWidth = 1.2 * pr;
        g.stroke();
      }
      // Soft pool of light under the monolith.
      const pool = g.createRadialGradient(cw * 0.63, ch * 0.73, 0, cw * 0.63, ch * 0.73, cw * 0.12);
      pool.addColorStop(0, alpha(p.pale, 0.28));
      pool.addColorStop(1, alpha(p.pale, 0));
      g.fillStyle = pool;
      g.fillRect(0, 0, cw, ch);
    };
    if (!backTex || backTex.image.width !== TW || backTex.image.height !== TH) {
      backTex?.dispose();
      backTex = paintTexture(THREE, TW, TH, draw);
      (backdrop.material as T.MeshBasicMaterial).map = backTex;
      (backdrop.material as T.MeshBasicMaterial).needsUpdate = true;
    } else {
      const g = (backTex.image as HTMLCanvasElement).getContext("2d");
      if (g) draw(g, TW, TH);
      backTex.needsUpdate = true;
    }
  };

  // Glass material: clear, slightly blue, with a touch of dispersion at the edges.
  const glass = (tint: string, thickness: number) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(mixHex(tint, "#ffffff", 0.93)),
      metalness: 0,
      roughness: 0.04,
      transmission: 1,
      thickness,
      ior: 1.5,
      dispersion: 0.6,
      attenuationColor: new THREE.Color(mixHex(tint, "#ffffff", 0.7)),
      attenuationDistance: 5,
      specularIntensity: 1,
      envMapIntensity: 1.25,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });

  // Monolith: rounded slab extruded with a bevel.
  const mono = new THREE.Group();
  const MW = 1.05;
  const MH = 3.1;
  const shape = new THREE.Shape();
  const rr = 0.18;
  shape.moveTo(-MW / 2 + rr, -MH / 2);
  shape.lineTo(MW / 2 - rr, -MH / 2);
  shape.quadraticCurveTo(MW / 2, -MH / 2, MW / 2, -MH / 2 + rr);
  shape.lineTo(MW / 2, MH / 2 - rr);
  shape.quadraticCurveTo(MW / 2, MH / 2, MW / 2 - rr, MH / 2);
  shape.lineTo(-MW / 2 + rr, MH / 2);
  shape.quadraticCurveTo(-MW / 2, MH / 2, -MW / 2, MH / 2 - rr);
  shape.lineTo(-MW / 2, -MH / 2 + rr);
  shape.quadraticCurveTo(-MW / 2, -MH / 2, -MW / 2 + rr, -MH / 2);
  const slabGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 6, curveSegments: 10 });
  slabGeo.center();
  const slab = new THREE.Mesh(slabGeo, glass(p.mid, 0.7));
  mono.add(slab);

  // The sky sealed inside: either the buyer's photo or a painted dawn.
  const skyMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const dawn = paintTexture(THREE, 256, 720, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, p.top);
    s.addColorStop(0.5, p.haze);
    s.addColorStop(0.72, mixHex(p.accent, "#ffffff", 0.45));
    s.addColorStop(0.78, mixHex(p.accent, p.mid, 0.2));
    s.addColorStop(1, p.duneDark);
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
    const sunG = g.createRadialGradient(w * 0.5, h * 0.7, 0, w * 0.5, h * 0.7, w * 0.5);
    sunG.addColorStop(0, "rgba(255,255,255,.95)");
    sunG.addColorStop(0.16, alpha(mixHex(p.accent, "#ffffff", 0.5), 0.9));
    sunG.addColorStop(1, alpha(p.accent, 0));
    g.fillStyle = sunG;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,.35)";
    const r = seeded(3);
    for (let i = 0; i < 5; i++) {
      const y = h * (0.22 + r() * 0.4);
      g.beginPath();
      g.ellipse(w * r(), y, w * (0.2 + r() * 0.3), 3 + r() * 5, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
  skyMat.map = dawn;
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(MW * 0.78, MH * 0.9), skyMat);
  mono.add(inner);
  const img = safeUrl(o.imageUrl);
  if (img) {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(img, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      // object-fit: cover inside the slab.
      const ia = (t.image as HTMLImageElement).width / (t.image as HTMLImageElement).height;
      const pa = (MW * 0.78) / (MH * 0.9);
      if (ia > pa) {
        t.repeat.set(pa / ia, 1);
        t.offset.set((1 - pa / ia) / 2, 0);
      } else {
        t.repeat.set(1, ia / pa);
        t.offset.set(0, (1 - ia / pa) / 2);
      }
      skyMat.map = t;
      skyMat.needsUpdate = true;
      wake();
    });
  }
  scene.add(mono);

  // Ring.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 64, 180), glass("#ffffff", 0.22));
  scene.add(ring);

  // Pebble: a small matte plaster sphere for scale.
  const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 32), new THREE.MeshStandardMaterial({ color: new THREE.Color(p.pale), roughness: 0.85 }));
  const key = new THREE.DirectionalLight(new THREE.Color("#ffffff"), 2.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  scene.add(new THREE.HemisphereLight(new THREE.Color(p.haze), new THREE.Color(p.duneDark), 0.8));

  // Layout in world units, recomputed on resize.
  const layout = { halfW: 3, halfH: 2, portrait: false };
  view.onResize((w, h) => {
    camera.aspect = w / h;
    layout.portrait = w / h < 0.9;
    camera.fov = layout.portrait ? 42 : 30;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * DIST;
    backdrop.scale.set(vh * camera.aspect * OVER, vh * OVER, 1);
    layout.halfH = Math.tan((camera.fov * Math.PI) / 360) * 9;
    layout.halfW = layout.halfH * camera.aspect;
    paintBackdrop();
    wake();
  });

  const monoRise = spring(reduced ? 0 : -4.2, 30, 7.5);
  monoRise.target = 0;
  const ringDrop = spring(reduced ? 0 : 3.6, 26, 5.2);
  ringDrop.target = 0;
  const camX = spring(0, 14, 7);
  const camZ = spring(9, 14, 7);
  const tiltX = spring(0, 22, 6);
  const tiltY = spring(0, 22, 6);
  const exposure = spring(reduced ? 1 : 0.35, 6, 4.5);
  exposure.target = 1;
  let started = reduced ? 10 : 0;
  let lastChapterSwap = 0;

  const loop = frameLoop(
    el,
    (time, dt) => {
      started += dt;
      if (o.card && !reduced) {
        pointer.tx = Math.sin(time * 0.45) * 0.7;
        pointer.ty = Math.sin(time * 0.31) * 0.35;
        if (time - lastChapterSwap > 4.2 && time > 3) {
          lastChapterSwap = time;
          setChapter(chapter + 1);
        }
      }
      const k = 1 - Math.exp(-dt * 4);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      el.style.setProperty("--px", pointer.x.toFixed(3));
      el.style.setProperty("--py", pointer.y.toFixed(3));

      if (!reduced && reveal < 1) {
        reveal = Math.min(1, Math.max(0, (started - 0.25) / 1.5));
        paintBackdrop();
      }
      if (started > 0.45) monoRise.step(dt);
      if (started > 0.75) ringDrop.step(dt);
      exposure.step(dt);
      renderer.toneMappingExposure = exposure.x;

      const { halfW, halfH, portrait } = layout;
      // Chapter framing: lean towards the ring, the monolith, or pull back for the horizon.
      const focus = [
        { x: portrait ? -0.5 : -halfW * 0.22, z: 8.1 },
        { x: portrait ? 0.2 : halfW * 0.12, z: 8.6 },
        { x: 0, z: 9.8 },
      ][chapter];
      camX.target = focus.x * 0.35 + pointer.x * 0.28 * motion;
      camZ.target = focus.z;
      camX.step(dt);
      camZ.step(dt);
      camera.position.set(camX.x, 0.2 - pointer.y * 0.12 * motion, camZ.x);
      camera.lookAt(camX.x * 0.6, 0.05, 0);

      const bob = Math.sin(time * 0.6) * 0.06 * motion;
      const mx = portrait ? halfW * 0.3 : halfW * 0.6;
      const my = portrait ? -halfH * 0.18 : -0.2;
      const ms = portrait ? 0.7 : 0.9;
      mono.scale.setScalar(ms);
      mono.position.set(mx, my + monoRise.x + bob, -0.4);
      tiltY.target = -0.38 + pointer.x * 0.35 * motion;
      tiltX.target = pointer.y * 0.12 * motion;
      tiltX.step(dt);
      tiltY.step(dt);
      mono.rotation.set(tiltX.x, tiltY.x + Math.sin(time * 0.25) * 0.05 * motion, 0.02);

      const rx = portrait ? -halfW * 0.42 : -halfW * 0.5;
      const ry = portrait ? halfH * 0.3 : halfH * 0.42;
      const rs = portrait ? 0.55 : 0.78;
      ring.scale.setScalar(rs);
      ring.position.set(rx, ry + ringDrop.x + Math.sin(time * 0.5 + 1.3) * 0.08 * motion, 0.6);
      ring.rotation.set(0.32 + tiltX.x * 1.4 + ringDrop.x * 0.3, 0.55 + pointer.x * 0.5 * motion + time * 0.08 * motion, 0.25);

      pebble.position.set(mx - 0.95 * ms, my - 1.38 * ms + monoRise.x * 0.4, 0.4);
      renderer.render(scene, camera);
    },
    reduced,
    0,
  );
  wake = loop.wake;

  // Repaint the word once the display font has arrived.
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (backTex) {
        paintBackdrop();
        loop.wake();
      }
    });
  }

  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    L.off();
    disposers.forEach((d) => d());
    disposeTree(scene);
    env.dispose();
    backTex?.dispose();
    view.dispose();
  };
}
