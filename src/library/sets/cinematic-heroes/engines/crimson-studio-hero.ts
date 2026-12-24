/**
 * Crimson studio: a creative-studio hero. A photo cut-out stands in the
 * middle of a deep, saturated backdrop; a giant word runs across it and its
 * middle letters pass BEHIND the head while the outer ones stay in front (the
 * word is drawn twice, once under and once over the cut-out). The letters
 * slide in one by one, and a palette switch animates the whole scene between
 * crimson, amber and moss.
 */
import { assetUrl, esc, FONTS, frameLoop, listeners, prefersReducedMotion, wireMedia } from "./_kit";

export interface Opts {
  word: string;
  theme: string;
  brand: string;
  headline: string;
  cta: string;
  parallax: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

/** The head inside portrait-crimson.png, in normalised image coordinates (centre x, half width, top, bottom). */
const HEAD = { cx: 0.54, half: 0.16, top: 0.06, bottom: 0.42 };

const THEMES: Record<string, { label: string; c1: string; c2: string; c3: string; ink: string; word: string; dot: string }> = {
  crimson: { label: "Crimson", c1: "#3d040b", c2: "#a90f24", c3: "#ff4d4d", ink: "#fff1ee", word: "#ffd7cf", dot: "#d3142e" },
  amber: { label: "Amber", c1: "#3f1a02", c2: "#c55a06", c3: "#ffb03b", ink: "#fff6ea", word: "#ffe3bd", dot: "#f08a12" },
  moss: { label: "Moss", c1: "#0b1f14", c2: "#24593a", c3: "#8fd18a", ink: "#f0f7ef", word: "#d6ecd2", dot: "#3d8a55" },
};

const R = ".dl-cs";
const CSS = `
@property --cs1{syntax:"<color>";inherits:true;initial-value:#3d040b}
@property --cs2{syntax:"<color>";inherits:true;initial-value:#a90f24}
@property --cs3{syntax:"<color>";inherits:true;initial-value:#ff4d4d}
@property --csw{syntax:"<color>";inherits:true;initial-value:#ffd7cf}
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;font-family:${FONTS.sans};color:var(--ink);background:var(--cs1);-webkit-font-smoothing:antialiased;isolation:isolate;transition:--cs1 1.3s cubic-bezier(.4,0,.2,1),--cs2 1.3s cubic-bezier(.4,0,.2,1),--cs3 1.3s cubic-bezier(.4,0,.2,1),--csw 1.3s cubic-bezier(.4,0,.2,1)}
${Object.entries(THEMES)
  .map(([k, t]) => `${R}[data-theme=${k}]{--cs1:${t.c1};--cs2:${t.c2};--cs3:${t.c3};--csw:${t.word};--ink:${t.ink}}`)
  .join("\n")}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} button{font:inherit;color:inherit;cursor:pointer}
${R} .cs-bg{position:absolute;inset:0;z-index:0;background:radial-gradient(46% 60% at 50% 62%,var(--cs3),transparent 72%),radial-gradient(120% 90% at 50% 120%,var(--cs2),var(--cs1) 70%)}
${R} .cs-bg::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 100% at 50% 40%,transparent 50%,rgba(0,0,0,.42));}
${R} .cs-word{position:absolute;left:0;right:0;top:var(--wy,44%);margin:0;transform:translateY(-50%);text-align:center;white-space:nowrap;font:800 var(--wfs,18cqi)/.8 ${FONTS.display};letter-spacing:-.06em;color:var(--csw);text-transform:uppercase;pointer-events:none;user-select:none}
${R} .cs-word .l{display:inline-block;overflow:hidden;vertical-align:top;padding:.04em .005em .02em}
${R} .cs-word .l>span{display:inline-block;transform:translateY(105%) rotate(6deg);transform-origin:0 100%;transition:transform 1.25s cubic-bezier(.16,1,.3,1);transition-delay:var(--d)}
${R}.is-in .cs-word .l>span{transform:none}
${R} .cs-back{z-index:1}
${R} .cs-front{z-index:3}
${R} .cs-front .l.h{visibility:hidden}

${R} .cs-portrait{position:absolute;z-index:2;left:50%;bottom:0;height:min(var(--ph,90%),125cqi);aspect-ratio:.8;transform:translateX(-50%);will-change:transform}
${R} .cs-portrait .in{position:relative;width:100%;height:100%;opacity:0;transform:translateY(5%) scale(.98);transition:opacity 1.2s ease .1s,transform 1.6s cubic-bezier(.16,1,.3,1) .1s}
${R}.is-in .cs-portrait .in{opacity:1;transform:none}
${R} .cs-portrait img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 30px 50px rgba(0,0,0,.35))}
${R} .cs-portrait svg{position:absolute;inset:0;width:100%;height:100%;opacity:0}
${R} .cs-portrait.is-fb svg{opacity:1}
${R} .cs-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:clamp(18px,2.6cqi,30px) clamp(20px,3.6cqi,52px)}
${R} .cs-brand{justify-self:start;font:700 19px/1 ${FONTS.display};letter-spacing:-.04em}
${R} .cs-brand span{color:var(--csw);opacity:.75}
${R} .cs-links{display:flex;gap:6px;padding:5px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
${R} .cs-links a{padding:9px 16px;border-radius:999px;font:500 13.5px/1 ${FONTS.sans};color:var(--ink);opacity:.82;transition:background .3s,opacity .3s}
${R} .cs-links a:hover{opacity:1;background:rgba(255,255,255,.12)}
${R} .cs-cta{justify-self:end;display:inline-flex;align-items:center;gap:12px;padding:7px 7px 7px 20px;border-radius:999px;background:var(--ink);color:var(--cs1);font:600 14px/1 ${FONTS.sans};transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .cs-cta i{width:32px;height:32px;border-radius:50%;background:var(--cs2);display:grid;place-items:center}
${R} .cs-cta svg{width:14px;height:14px;transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .cs-cta:hover{transform:translateY(-2px)}${R} .cs-cta:hover svg{transform:rotate(-45deg)}
${R} .cs-head{position:absolute;z-index:5;left:clamp(20px,3.6cqi,52px);top:clamp(96px,15cqh,136px);width:min(30cqi,380px)}
${R} .cs-head h1{margin:0 0 14px;font:600 clamp(24px,2.4cqi,36px)/1.05 ${FONTS.display};letter-spacing:-.035em;text-wrap:balance}
${R} .cs-head p{margin:0;font:400 14.5px/1.55 ${FONTS.sans};opacity:.86;max-width:34ch}
${R} .cs-studio{position:absolute;z-index:5;right:clamp(20px,3.6cqi,52px);top:clamp(96px,15cqh,136px);text-align:right}
${R} .cs-studio small{display:block;margin-bottom:8px;font:500 13px/1 ${FONTS.sans};opacity:.78}
${R} .cs-studio b{display:block;font:300 clamp(30px,3.6cqi,54px)/.95 ${FONTS.display};letter-spacing:-.045em}
${R} .cs-studio b em{font-style:normal;font-weight:700}
${R} .cs-theme{display:inline-flex;gap:6px;margin-top:16px;padding:5px;border-radius:999px;background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.14)}
${R} .cs-theme button{width:30px;height:30px;padding:0;border-radius:50%;border:0;background:transparent;display:grid;place-items:center;transition:background .3s}
${R} .cs-theme button i{width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55);transition:transform .45s cubic-bezier(.2,.9,.25,1.6)}
${R} .cs-theme button[aria-pressed=true]{background:rgba(255,255,255,.18)}
${R} .cs-theme button[aria-pressed=true] i{transform:scale(1.15)}
${R} .cs-chips{position:absolute;z-index:5;left:clamp(20px,3.6cqi,52px);bottom:clamp(20px,4cqh,40px);display:flex;flex-direction:column;align-items:flex-start;gap:10px}
${R} .cs-chip{display:inline-flex;align-items:baseline;gap:10px;padding:11px 16px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 14px 30px -20px rgba(0,0,0,.5)}
${R} .cs-chip b{font:650 22px/1 ${FONTS.display};letter-spacing:-.03em}
${R} .cs-chip span{font:450 13px/1 ${FONTS.sans};opacity:.85}
${R} .cs-partner{position:absolute;z-index:5;right:clamp(20px,3.6cqi,52px);bottom:clamp(20px,4cqh,40px);width:min(25cqi,300px);padding:16px;border-radius:22px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
${R} .cs-faces{display:flex;margin-bottom:12px}
${R} .cs-faces i{width:34px;height:34px;margin-right:-9px;border-radius:50%;border:2px solid var(--cs2);display:grid;place-items:center;font:650 12px/1 ${FONTS.sans};font-style:normal;color:var(--cs1);background:var(--csw)}
${R} .cs-faces i:nth-child(2){background:var(--ink)}${R} .cs-faces i:nth-child(3){background:var(--cs3)}
${R} .cs-partner p{margin:0 0 12px;font:450 14px/1.45 ${FONTS.sans}}
${R} .cs-partner a{display:flex;justify-content:space-between;align-items:center;padding:10px 10px 10px 14px;border-radius:14px;background:var(--ink);color:var(--cs1);font:600 13.5px/1 ${FONTS.sans};transition:transform .4s cubic-bezier(.2,.9,.25,1.5)}
${R} .cs-partner a:hover{transform:translateY(-2px)}
${R} .cs-partner a svg{width:14px;height:14px}
${R} .cs-fade{opacity:0;transform:translateY(10px);transition:opacity 1s ease,transform 1.2s cubic-bezier(.2,.8,.2,1)}
${R}.is-in .cs-fade{opacity:1;transform:none}
${R} .cs-nav.cs-fade{transition-delay:.15s}${R} .cs-head.cs-fade{transition-delay:.9s}${R} .cs-studio.cs-fade{transition-delay:1s}${R} .cs-chips.cs-fade{transition-delay:1.3s}${R} .cs-partner.cs-fade{transition-delay:1.4s}
${R}.still,${R}.still .cs-fade,${R}.still .cs-word .l>span,${R}.still .cs-portrait .in{transition:none;opacity:1;transform:none}
${R} :focus-visible{outline:2px solid var(--ink);outline-offset:3px}
@container (max-width:900px){
  ${R} .cs-links{display:none}
  ${R} .cs-nav{grid-template-columns:1fr auto}
  ${R} .cs-partner{width:240px}
}
@container (max-width:640px){
  ${R} .cs-head{left:20px;right:20px;top:84px;width:auto}
  ${R} .cs-head h1{font-size:26px}
  ${R} .cs-head p{display:none}
  ${R} .cs-studio{top:auto;right:20px;bottom:24px}
  ${R} .cs-studio small,${R} .cs-studio b{display:none}
  ${R} .cs-theme{margin-top:0}
  ${R} .cs-partner{display:none}
  ${R} .cs-chips{bottom:24px;left:20px}
  ${R} .cs-chip:nth-child(n+2){display:none}
}
`;

function letters(word: string, hidden: Set<number>): string {
  return Array.from(word)
    .map((ch, i) => `<span class="l${hidden.has(i) ? " h" : ""}" data-i="${i}"><span style="--d:${(0.15 + i * 0.075).toFixed(3)}s">${ch === " " ? "&nbsp;" : esc(ch)}</span></span>`)
    .join("");
}

/** A painted head-and-shoulders silhouette matching HEAD, shown only if the cut-out fails to load. */
function silhouette(): string {
  return `<svg viewBox="0 0 400 500" aria-hidden="true"><defs><linearGradient id="cs-sil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0b0b"/><stop offset="1" stop-color="#050202"/></linearGradient></defs><ellipse cx="200" cy="112" rx="70" ry="92" fill="url(#cs-sil)"/><rect x="170" y="180" width="60" height="80" rx="22" fill="url(#cs-sil)"/><path d="M20 500c8-150 80-250 180-250s172 100 180 250z" fill="url(#cs-sil)"/></svg>`;
}

export function markup(o: Opts): string {
  const word = (o.word.trim() || "Creative").slice(0, 12);
  const n = Array.from(word).length;
  // Server default: the middle third goes behind the head; mount() refines it from the real layout.
  const hidden = new Set<number>();
  for (let i = Math.floor(n * 0.34); i < Math.ceil(n * 0.66); i++) hidden.add(i);
  const brand = o.brand.trim() || "Ardent";
  const img = esc(assetUrl(o.assetBase, "portrait-crimson.png"));
  const arrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<div class="dl-cs" data-theme="${o.theme in THEMES ? o.theme : "crimson"}">
<style>${CSS}</style>
<div class="cs-bg" aria-hidden="true"></div>
<p class="cs-word cs-back" aria-hidden="true">${letters(word, new Set())}</p>
<div class="cs-portrait" data-fb><div class="in">${silhouette()}<img data-media src="${img}" alt="A white marble bust with sculpted curls under red gel light" decoding="async"></div></div>
<p class="cs-word cs-front" aria-hidden="true">${letters(word, hidden)}</p>
<header class="cs-nav cs-fade">
<a class="cs-brand" href="#" aria-label="${esc(brand)} studio home">${esc(brand)}<span>/</span></a>
<nav class="cs-links" aria-label="Primary"><a href="#">Work</a><a href="#">Services</a><a href="#">Studio</a><a href="#">Journal</a></nav>
<a class="cs-cta" href="#">${esc(o.cta)}<i aria-hidden="true">${arrow}</i></a>
</header>
<div class="cs-head cs-fade">
<h1>${esc(o.headline)}</h1>
<p>Identity, motion and spatial design for founders who would rather be remembered than liked.</p>
</div>
<div class="cs-studio cs-fade">
<small>Independent studio, est. 2014</small>
<b>Studio <em>${esc(brand)}</em></b>
<div class="cs-theme" role="group" aria-label="Palette">${Object.entries(THEMES)
    .map(([k, th]) => `<button type="button" data-theme="${k}" aria-pressed="${k === (o.theme in THEMES ? o.theme : "crimson")}" aria-label="${th.label} palette"><i style="background:${th.dot}"></i></button>`)
    .join("")}</div>
</div>
<div class="cs-chips cs-fade">
<p class="cs-chip" style="margin:0"><b>240+</b><span>launches shipped</span></p>
<p class="cs-chip" style="margin:0"><b>18</b><span>design awards</span></p>
<p class="cs-chip" style="margin:0"><b>9</b><span>countries, one team</span></p>
</div>
<aside class="cs-partner cs-fade" aria-label="Work with us">
<div class="cs-faces" aria-hidden="true"><i>JL</i><i>AO</i><i>RK</i></div>
<p>Booking two new founders for spring. Sample studio, invented clients.</p>
<a href="#">See how we work${arrow}</a>
</aside>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-cs");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const back = el.querySelector<HTMLElement>(".cs-back");
  const front = el.querySelector<HTMLElement>(".cs-front");
  const portrait = el.querySelector<HTMLElement>(".cs-portrait");
  const m = reduced ? 0 : o.parallax;

  // Fit the word to the width, sit it at head height, and send the letters that cross the head behind it.
  const layout = () => {
    if (!back || !front || !portrait) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    back.style.fontSize = front.style.fontSize = "100px";
    const ls = back.querySelectorAll<HTMLElement>(".l");
    const lastL = ls[ls.length - 1];
    const natural = ls.length ? lastL.offsetLeft + lastL.offsetWidth - ls[0].offsetLeft || 1 : 1;
    // Keep the word in the band between the headline block and the bottom chips.
    const headBlock = el.querySelector<HTMLElement>(".cs-head");
    const chips = el.querySelector<HTMLElement>(".cs-chips");
    const bandTop = headBlock ? headBlock.offsetTop + headBlock.offsetHeight + 12 : h * 0.3;
    const bandBot = chips ? chips.offsetTop - 12 : h * 0.85;
    const fs = Math.max(40, Math.min((w * 0.96 * 100) / natural, h * 0.3, ((bandBot - bandTop) / 0.86) * 1));
    el.style.setProperty("--wfs", `${fs}px`);
    back.style.fontSize = front.style.fontSize = "";
    const ph = portrait.offsetHeight;
    const pw = portrait.offsetWidth;
    const pl = (w - pw) / 2;
    const pt = h - ph;
    const headMid = pt + ph * (HEAD.top + (HEAD.bottom - HEAD.top) * 0.62);
    const half = fs * 0.42;
    el.style.setProperty("--wy", `${Math.min(bandBot - half, Math.max(bandTop + half, headMid))}px`);
    const hx0 = pl + pw * (HEAD.cx - HEAD.half);
    const hx1 = pl + pw * (HEAD.cx + HEAD.half);
    const spans = front.querySelectorAll<HTMLElement>(".l");
    spans.forEach((s) => {
      const x0 = s.offsetLeft + front.offsetLeft;
      const x1 = x0 + s.offsetWidth;
      const overlap = Math.max(0, Math.min(x1, hx1) - Math.max(x0, hx0));
      s.classList.toggle("h", overlap > s.offsetWidth * 0.15);
    });
  };
  const ro = new ResizeObserver(layout);
  ro.observe(el);
  layout();
  if (document.fonts?.ready) void document.fonts.ready.then(layout);
  const img = portrait?.querySelector("img");
  if (img) L.on(img, "load", layout);

  // Palette switch: the custom properties are registered with @property, so the whole scene cross-fades.
  const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>(".cs-theme button"));
  buttons.forEach((b) =>
    L.on(b, "click", () => {
      el.dataset.theme = b.dataset.theme ?? "crimson";
      const t = el.dataset.theme;
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.theme === t)));
    }),
  );
  L.on(el, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest?.("a[href='#']")) e.preventDefault();
  });
  // The thumbnail demos the palette switch on a slow loop.
  const timers: number[] = [];
  if (o.card && !reduced) {
    const order = Object.keys(THEMES);
    let i = Math.max(0, order.indexOf(el.dataset.theme ?? "crimson"));
    const cycle = () => {
      i = (i + 1) % order.length;
      el.dataset.theme = order[i];
      timers.push(window.setTimeout(cycle, 4200));
    };
    timers.push(window.setTimeout(cycle, 4200));
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
  });
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        pointer.tx = Math.sin(time * 0.45) * 0.6;
        pointer.ty = Math.sin(time * 0.3) * 0.3;
      }
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      const wx = pointer.x * -14 * m;
      const wy = pointer.y * -6 * m;
      if (back) back.style.translate = `${wx}px ${wy}px`;
      if (front) front.style.translate = `${wx}px ${wy}px`;
      if (portrait) portrait.style.translate = `${pointer.x * 8 * m}px ${pointer.y * 3 * m}px`;
    },
    reduced || m <= 0,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    timers.forEach((t) => window.clearTimeout(t));
    loop.stop();
    ro.disconnect();
    L.off();
    offMedia();
  };
}
