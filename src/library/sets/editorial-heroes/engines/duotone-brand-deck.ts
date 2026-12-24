/**
 * Duotone brand deck: a brand-introduction section composed like a premium
 * presentation slide. Duotone gradient, a large sculptural bust in soft focus,
 * very condensed display titles, structured micro-labels and a slash divider.
 * Three slides (concept / about / profile) switch with a type scramble and a
 * blur pass.
 */
import { addGrain, alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, safeUrl } from "./_kit";

export interface Opts {
  brand: string;
  title: string;
  body: string;
  toneA: string;
  toneB: string;
  imageUrl: string;
  imageAlt: string;
  motion: number;
  card: boolean;
}

function slides(o: Opts) {
  return [
    { key: "Concept", title: o.title || "Concept", body: o.body, facts: [["Founded", "2019, Oslo"], ["Practice", "Identity, space, objects"], ["Stance", "Quiet, exact, warm"]] },
    { key: "About", title: "About", body: "A studio of nine designers and one stonemason. We draw slowly, cut prototypes by hand and keep every brand we build small enough to hold in one sentence.", facts: [["People", "9 + 1 mason"], ["Clients", "Hotels, makers, museums"], ["Rule", "One idea per brand"]] },
    { key: "Profile", title: "Profile", body: "Selected work for a ferry line, a ceramics school and a mountain hotel. Each began as a single object on a plinth, like the one beside this text.", facts: [["Projects", "41 shipped"], ["Recognition", "Sample award, 2026"], ["Contact", "hello@sample.studio"]] },
  ];
}

const R = ".dl-db";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:var(--ink);font-family:${FONTS.sans};background:radial-gradient(90% 120% at 78% 40%,var(--a2) 0%,var(--a) 38%,var(--b) 100%);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} .db-bust{position:absolute;z-index:1;right:-2%;bottom:-4%;height:104%;aspect-ratio:.82;pointer-events:none;transition:transform 1.4s cubic-bezier(.2,.9,.15,1),filter 1.2s ease}
${R} .db-bust svg,${R} .db-bust img{width:100%;height:100%;display:block;object-fit:contain;object-position:100% 100%}
${R}[data-s="1"] .db-bust{transform:translateX(-6%) scale(1.08)}
${R}[data-s="2"] .db-bust{transform:translateX(4%) scale(.94)}
${R} .db-frame{position:absolute;inset:clamp(16px,2.6cqi,34px);z-index:2;display:grid;grid-template-rows:auto 1fr auto;pointer-events:none}
${R} .db-frame a,${R} .db-frame button{pointer-events:auto}
${R} .db-top{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:start;border-top:1px solid var(--rule);padding-top:10px}
${R} .db-lab{font:500 11px/1.4 ${FONTS.mono};color:var(--ink2);margin:0}
${R} .db-lab b{font-weight:500;color:var(--ink)}
${R} .db-brand{font:700 15px/1 ${FONTS.sans};letter-spacing:-.01em;color:var(--ink);text-decoration:none}
${R} .db-mid{display:flex;flex-direction:column;justify-content:center;max-width:min(560px,50cqi)}
${R} .db-idx{display:flex;align-items:center;gap:14px;margin:0 0 8px;font:500 12px/1 ${FONTS.mono};color:var(--ink2)}
${R} .db-idx .slash{font:200 40px/1 ${FONTS.thin};color:var(--ink);transform:skewX(-8deg)}
${R} .db-title{margin:0;font:800 clamp(80px,15.5cqi,250px)/.8 ${FONTS.condensed};letter-spacing:-.01em;text-transform:uppercase;color:var(--ink);font-stretch:62.5%;white-space:nowrap}
${R} .db-body{margin:22px 0 0;max-width:42ch;font-size:clamp(14px,1.2cqi,16px);line-height:1.6;color:var(--ink)}
${R} .db-facts{display:grid;grid-template-columns:repeat(3,auto);gap:10px 28px;margin:26px 0 0;padding:14px 0 0;border-top:1px solid var(--rule);justify-content:start}
${R} .db-facts dt{font:500 10.5px/1.3 ${FONTS.mono};color:var(--ink2)}
${R} .db-facts dd{margin:4px 0 0;font:500 13.5px/1.3 ${FONTS.sans};color:var(--ink)}
${R} .db-swap{transition:filter .5s ease,opacity .5s ease,transform .6s cubic-bezier(.2,.9,.2,1)}
${R}.leaving .db-swap{filter:blur(10px);opacity:0;transform:translateY(-6px)}
${R}.entering .db-swap{filter:blur(10px);opacity:0;transform:translateY(8px);transition:none}
${R} .db-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--rule);padding-bottom:10px}
${R} .db-tabs{display:flex;gap:6px}
${R} .db-tabs button{position:relative;display:grid;gap:7px;min-width:96px;padding:6px 0;background:none;border:0;text-align:left;cursor:pointer;font:500 11px/1 ${FONTS.mono};color:var(--ink2)}
${R} .db-tabs button i{display:block;height:2px;background:var(--rule);overflow:hidden}
${R} .db-tabs button i::after{content:"";display:block;height:100%;width:100%;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .7s cubic-bezier(.2,.9,.2,1)}
${R} .db-tabs button[aria-selected="true"]{color:var(--ink)}
${R} .db-tabs button[aria-selected="true"] i::after{transform:scaleX(1)}
${R} .db-nav{display:flex;gap:8px}
${R} .db-nav button{width:42px;height:42px;border-radius:50%;border:1px solid var(--rule);background:var(--glass);color:var(--ink);display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:background .3s,transform .4s cubic-bezier(.2,.9,.2,1.5)}
${R} .db-nav button:hover{background:var(--ink);color:var(--a2)}
${R} .db-nav button:active{transform:scale(.92)}
${R} .db-nav svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
${R} .db-in{opacity:0;transform:translateY(10px);transition:opacity .9s ease,transform 1s cubic-bezier(.2,.9,.2,1)}
${R}.is-in .db-in{opacity:1;transform:none}
${R}.is-in .db-d1{transition-delay:.2s}${R}.is-in .db-d2{transition-delay:.45s}${R}.is-in .db-d3{transition-delay:.7s}
${R} .db-bust .in{width:100%;height:100%;opacity:0;filter:blur(24px);transform:scale(1.04);transition:opacity 1.6s ease,filter 1.8s ease,transform 2.2s cubic-bezier(.2,.9,.15,1)}
${R}.is-in .db-bust .in{opacity:1;filter:none;transform:none}
${R}.still .db-in,${R}.still .db-bust .in,${R}.still .db-swap,${R}.still .db-bust{transition:none!important;opacity:1;transform:none;filter:none}
${R} :focus-visible{outline:2px solid var(--ink);outline-offset:3px}
@container (max-width:760px){
  ${R} .db-top{grid-template-columns:1fr 1fr}
  ${R} .db-top .db-lab:nth-child(2){display:none}
  ${R} .db-mid{max-width:none;justify-content:flex-end;padding-bottom:18px}
  ${R} .db-title{font-size:25cqi}
  ${R} .db-bust{height:62%;right:-14%;bottom:auto;top:6%;opacity:.95}
  ${R} .db-facts{grid-template-columns:1fr 1fr}
  ${R} .db-tabs button{min-width:64px}
}
`;

function palette(o: Opts) {
  const lum = (h: string) => {
    const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
  };
  const dark = lum(mixHex(o.toneA, o.toneB, 0.4)) < 120;
  const ink = dark ? "#f3f5f8" : mixHex(o.toneB, "#05070c", 0.82);
  return {
    a: o.toneA,
    a2: mixHex(o.toneA, "#ffffff", 0.35),
    b: o.toneB,
    ink,
    ink2: alpha(ink, 0.72),
    rule: alpha(ink, 0.28),
    glass: alpha(dark ? "#000000" : "#ffffff", 0.16),
  };
}

/** A classical bust in profile, lit from the front-right, dissolving into soft focus at the base. */
function bust(p: ReturnType<typeof palette>): string {
  const d =
    "M40 620 C60 560 120 540 168 528 C182 500 186 470 180 444 C150 430 128 400 120 360 C100 330 92 290 96 250 C100 170 160 104 240 98 C318 92 372 140 386 200 C392 226 390 246 394 262 C404 280 420 300 428 318 C432 328 424 334 412 336 C414 346 416 354 412 360 C418 366 418 374 410 380 C414 392 412 404 402 410 C390 418 370 418 352 420 C346 440 346 462 352 484 C400 498 450 520 470 560 C482 584 486 604 486 620 Z";
  return `<svg viewBox="0 0 500 620" aria-hidden="true"><defs>
<linearGradient id="dbfill" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${mixHex(p.a2, "#ffffff", 0.55)}"/><stop offset=".45" stop-color="${p.a2}"/><stop offset="1" stop-color="${mixHex(p.b, "#000000", 0.35)}"/></linearGradient>
<radialGradient id="dbkey" cx=".7" cy=".36" r=".42"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<linearGradient id="dbfade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="dbsharp"><rect width="500" height="620" fill="url(#dbfade)"/></mask>
<filter id="dbsoft" filterUnits="userSpaceOnUse" x="-60" y="-60" width="620" height="740"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="dbgrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<clipPath id="dbclip"><path d="${d}"/></clipPath>
</defs>
<g filter="url(#dbsoft)" opacity=".9"><path d="${d}" fill="url(#dbfill)"/></g>
<g mask="url(#dbsharp)"><path d="${d}" fill="url(#dbfill)"/><g clip-path="url(#dbclip)"><rect width="500" height="620" fill="url(#dbkey)"/>
<path d="M392 262 C380 250 362 246 350 252" stroke="${alpha(p.b, 0.35)}" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#dbsoft)"/>
<path d="M250 100 C200 120 170 170 168 240 C166 300 190 360 230 400" stroke="${alpha("#ffffff", 0.25)}" stroke-width="30" fill="none" filter="url(#dbsoft)"/>
<path d="M110 250 C100 330 140 400 220 440 C260 456 300 452 340 440" stroke="${alpha(p.b, 0.55)}" stroke-width="54" fill="none" filter="url(#dbsoft)"/>
<rect width="500" height="620" filter="url(#dbgrain)"/></g></g>
</svg>`;
}

export function markup(o: Opts): string {
  const p = palette(o);
  const s = slides(o)[0];
  const img = safeUrl(o.imageUrl);
  const subject = img ? `<img src="${esc(img)}" alt="${esc(o.imageAlt)}" decoding="async"/>` : bust(p);
  const tabs = slides(o)
    .map((x, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">0${i + 1} ${x.key}<i></i></button>`)
    .join("");
  return `<div class="dl-db" data-s="0" style="--a:${p.a};--a2:${p.a2};--b:${p.b};--ink:${p.ink};--ink2:${p.ink2};--rule:${p.rule};--glass:${p.glass}">
<style>${CSS}</style>
<div class="db-bust"${img ? "" : ` role="img" aria-label="A classical plaster bust in profile, in soft focus"`}><div class="in">${subject}</div></div>
<div class="db-frame">
<div class="db-top db-in db-d1"><a class="db-brand" href="#">${esc(o.brand)}</a><p class="db-lab"><b>Brand introduction</b><br>Edition 2027 · sample deck</p><p class="db-lab" style="text-align:right"><span class="db-page">Page 02 / 14</span><br>For internal review</p></div>
<div class="db-mid" role="tabpanel" aria-live="polite">
<p class="db-idx db-in db-d2"><span class="db-swap db-num">(01)</span><span class="slash" aria-hidden="true">/</span><span class="db-swap db-key">${esc(s.key)}</span></p>
<h2 class="db-title db-in db-d2" data-text="${esc(s.title)}">${esc(s.title)}</h2>
<p class="db-body db-swap db-in db-d3">${esc(s.body)}</p>
<dl class="db-facts db-swap db-in db-d3">${s.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
</div>
<div class="db-foot db-in db-d3"><div class="db-tabs" role="tablist" aria-label="Slides">${tabs}</div><div class="db-nav"><button type="button" class="db-prev" aria-label="Previous slide"><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg></button><button type="button" class="db-next" aria-label="Next slide"><svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5"/></svg></button></div></div>
</div>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-db");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const L = listeners();
  addGrain(el, 0.09, 29);
  if (reduced) el.classList.add("still");
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const data = slides(o);
  const title = el.querySelector<HTMLElement>(".db-title");
  const body = el.querySelector<HTMLElement>(".db-body");
  const facts = el.querySelector<HTMLElement>(".db-facts");
  const num = el.querySelector<HTMLElement>(".db-num");
  const key = el.querySelector<HTMLElement>(".db-key");
  const page = el.querySelector<HTMLElement>(".db-page");
  const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>(".db-tabs button"));
  let current = 0;
  let scramble: { from: string; to: string; t: number } | null = null;
  const timers: number[] = [];
  const GLYPHS = "ABCDEFGHJKLMNOPRSTUVWXYZ/0123456789";

  const go = (i: number) => {
    const next = (i + data.length) % data.length;
    if (next === current) return;
    current = next;
    const s = data[next];
    tabs.forEach((t, j) => t.setAttribute("aria-selected", String(j === next)));
    el.dataset.s = String(next);
    if (title) scramble = { from: title.textContent || "", to: s.title, t: reduced ? 1 : 0 };
    const swap = () => {
      if (body) body.textContent = s.body;
      if (facts) facts.innerHTML = s.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
      if (num) num.textContent = `(0${next + 1})`;
      if (key) key.textContent = s.key;
      if (page) page.textContent = `Page 0${next + 2} / 14`;
    };
    if (reduced) {
      swap();
      if (title) title.textContent = s.title;
      return;
    }
    el.classList.add("leaving");
    timers.push(
      window.setTimeout(() => {
        swap();
        el.classList.remove("leaving");
        el.classList.add("entering");
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("entering")));
      }, 420),
    );
    loop.wake();
  };
  tabs.forEach((t, j) => L.on(t, "click", () => go(j)));
  const prev = el.querySelector<HTMLButtonElement>(".db-prev");
  const nextBtn = el.querySelector<HTMLButtonElement>(".db-next");
  if (prev) L.on(prev, "click", () => go(current - 1));
  if (nextBtn) L.on(nextBtn, "click", () => go(current + 1));
  L.on(el, "keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(current + 1);
    if (e.key === "ArrowLeft") go(current - 1);
  });

  let lastAuto = 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card && !reduced && time - lastAuto > 4 && time > 2.5) {
        lastAuto = time;
        go(current + 1);
      }
      if (scramble && title) {
        scramble.t = Math.min(1, scramble.t + dt / (0.9 / Math.max(0.4, o.motion)));
        const { from, to, t } = scramble;
        const len = Math.round(from.length + (to.length - from.length) * Math.min(1, t * 1.6));
        let out = "";
        for (let i = 0; i < len; i++) {
          const settle = (i + 1) / Math.max(1, len);
          if (t > settle * 0.85) out += to[i] ?? "";
          else if (t < 0.12) out += from[i] ?? "";
          else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        title.textContent = t >= 1 ? to : out;
        if (t >= 1) scramble = null;
      }
    },
    reduced,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    timers.forEach((t) => window.clearTimeout(t));
    loop.stop();
    L.off();
  };
}
