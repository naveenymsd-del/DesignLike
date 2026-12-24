/**
 * Amber portfolio: a personal portfolio hero. A warm orange gradient on the
 * left carries a big light headline, a pill tag, a white pill button and two
 * small stat cards; a photo cut-out stands in the middle with a soft sun glow
 * behind it that follows the pointer; a white rounded panel top right holds
 * the nav, an availability pill, a short intro with accent words and a mini
 * profile card with a client quote; a row of social links sits below it.
 */
import { alpha, assetUrl, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, wireMedia } from "./_kit";

export interface Opts {
  name: string;
  headline: string;
  tag: string;
  intro: string;
  accent: string;
  cta: string;
  available: boolean;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

const R = ".dl-ap";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;font-family:${FONTS.sans};color:#1c120b;background:var(--bg2);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .ap-bg{position:absolute;inset:0;z-index:0;background:
  radial-gradient(38% 52% at var(--gx,50%) var(--gy,58%),var(--sun),transparent 70%),
  linear-gradient(102deg,var(--deep) 0%,var(--mid) 38%,var(--bg2) 76%,var(--bg3) 100%)}
${R} .ap-bg::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 0% 100%,rgba(60,14,0,.32),transparent 55%)}
${R} .ap-arc{position:absolute;z-index:1;left:50%;bottom:-38cqh;width:96cqh;aspect-ratio:1;border-radius:50%;transform:translateX(-50%);border:1px solid rgba(255,246,236,.28);box-shadow:0 0 0 6.5cqh rgba(255,246,236,.05),0 0 0 13cqh rgba(255,246,236,.035)}
${R} .ap-portrait{position:absolute;z-index:2;left:46%;bottom:0;height:94%;aspect-ratio:.78;transform:translateX(-50%);will-change:transform}
${R} .ap-portrait .in{position:relative;width:100%;height:100%;opacity:0;transform:translateY(7%);transition:opacity 1.2s ease .2s,transform 1.6s cubic-bezier(.16,1,.3,1) .2s}
${R}.is-in .ap-portrait .in{opacity:1;transform:none}
${R} .ap-portrait img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 30px 40px rgba(70,20,0,.28))}
${R} .ap-portrait svg{position:absolute;inset:0;width:100%;height:100%;opacity:0}
${R} .ap-portrait.is-fb svg{opacity:1}
${R} .ap-left{position:absolute;z-index:3;left:clamp(22px,4.4cqi,64px);top:clamp(26px,5cqh,48px);bottom:clamp(22px,5cqh,48px);width:min(40cqi,560px);display:flex;flex-direction:column}
${R} .ap-name{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em;color:var(--light)}
${R} .ap-name i{width:28px;height:28px;border-radius:9px;background:var(--light);color:var(--deep);display:grid;place-items:center;font:700 13px/1 ${FONTS.display};font-style:normal}
${R} .ap-tag{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;margin:auto 0 18px;padding:8px 14px 8px 10px;border-radius:999px;background:rgba(255,246,236,.92);font:550 13px/1 ${FONTS.sans};color:#3a1a06}
${R} .ap-tag::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--acc)}
${R} .ap-h{margin:0;font:330 clamp(44px,5.6cqi,92px)/.98 ${FONTS.display};letter-spacing:-.045em;color:var(--light);text-wrap:balance}
${R} .ap-h em{font-style:normal;font-weight:560}
${R} .ap-h .w{display:inline-block;opacity:0;transform:translateY(.35em);transition:opacity .9s ease,transform 1.2s cubic-bezier(.16,1,.3,1);transition-delay:var(--d)}
${R}.is-in .ap-h .w{opacity:1;transform:none}
${R} .ap-cta{align-self:flex-start;display:inline-flex;align-items:center;gap:14px;margin-top:clamp(20px,3.4cqh,32px);padding:8px 8px 8px 24px;border-radius:999px;background:#fffaf4;color:#1c120b;font:600 15px/1 ${FONTS.sans};box-shadow:0 16px 40px -18px rgba(60,14,0,.6);transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .ap-cta i{width:38px;height:38px;border-radius:50%;background:#1c120b;display:grid;place-items:center}
${R} .ap-cta svg{width:16px;height:16px;transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .ap-cta:hover{transform:translateY(-2px)}${R} .ap-cta:hover svg{transform:rotate(-45deg)}
${R} .ap-stats{display:flex;gap:12px;margin-top:clamp(22px,4.6cqh,44px)}
${R} .ap-stat{width:clamp(140px,13cqi,180px);padding:14px 16px;border-radius:18px;background:rgba(255,248,240,.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 12px 30px -20px rgba(60,14,0,.6);opacity:0;transform:translateY(14px);transition:opacity .9s ease,transform 1.1s cubic-bezier(.2,.9,.25,1.2)}
${R} .ap-stat:nth-child(1){transition-delay:1s}${R} .ap-stat:nth-child(2){transition-delay:1.12s}
${R}.is-in .ap-stat{opacity:1;transform:none}
${R} .ap-stat b{display:block;font:560 30px/1 ${FONTS.display};letter-spacing:-.04em;color:#1c120b}
${R} .ap-stat span{display:block;margin-top:6px;font:450 12.5px/1.35 ${FONTS.sans};color:#5a3a24}
${R} .ap-panel{position:absolute;z-index:4;right:clamp(16px,2cqi,28px);top:clamp(16px,2.4cqh,28px);width:min(36cqi,470px);padding:clamp(18px,1.8cqi,26px);border-radius:28px;background:#fffaf5;box-shadow:0 30px 60px -36px rgba(60,14,0,.55);opacity:0;transform:translateX(24px);transition:opacity 1s ease .45s,transform 1.3s cubic-bezier(.16,1,.3,1) .45s}
${R}.is-in .ap-panel{opacity:1;transform:none}
${R} .ap-nav{display:flex;align-items:center;gap:4px;margin:-6px -6px 18px;padding:5px;border-radius:999px;background:#f3ebe2}
${R} .ap-nav a{flex:1;text-align:center;padding:9px 0;border-radius:999px;font:500 13.5px/1 ${FONTS.sans};color:#5a3a24;transition:background .3s,color .3s}
${R} .ap-nav a:hover{color:#1c120b}
${R} .ap-nav a[aria-current]{background:#1c120b;color:#fffaf5}
${R} .ap-avail{display:inline-flex;align-items:center;gap:9px;margin:0 0 14px;padding:7px 12px;border-radius:999px;font:550 12.5px/1 ${FONTS.sans};background:var(--availBg);color:var(--availInk)}
${R} .ap-avail::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 0 3px var(--availRing);animation:ap-pulse 2.6s ease-in-out infinite}
@keyframes ap-pulse{50%{box-shadow:0 0 0 6px transparent}}
${R} .ap-intro{margin:0 0 18px;font:420 clamp(15px,1.3cqi,18px)/1.5 ${FONTS.sans};color:#3b2617;text-wrap:pretty}
${R} .ap-intro em{font-style:normal;font-weight:600;color:var(--accInk)}
${R} .ap-card{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:start;padding:14px;border-radius:18px;background:#f6eee5}
${R} .ap-ava{width:48px;height:48px;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,var(--mid),var(--deep))}
${R} .ap-ava img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;transform:scale(1.9);transform-origin:50% 8%}
${R} .ap-card blockquote{margin:0;font:450 14px/1.45 ${FONTS.sans};color:#2b1a0e}
${R} .ap-card figcaption{margin-top:8px;font:450 12px/1.3 ${FONTS.sans};color:#6a4a34}
${R} .ap-social{position:absolute;z-index:4;right:clamp(16px,2cqi,28px);bottom:clamp(18px,3.4cqh,34px);display:flex;gap:10px;opacity:0;transition:opacity 1s ease 1.3s}
${R}.is-in .ap-social{opacity:1}
${R} .ap-social a{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(255,250,245,.9);color:#1c120b;box-shadow:0 10px 24px -16px rgba(60,14,0,.6);transition:transform .45s cubic-bezier(.2,.9,.25,1.5),background .3s,color .3s}
${R} .ap-social a:hover{transform:translateY(-3px);background:#1c120b;color:#fffaf5}
${R} .ap-social svg{width:19px;height:19px}
${R} .ap-sample{position:absolute;z-index:4;left:50%;bottom:12px;transform:translateX(-50%);margin:0;font:450 11px/1 ${FONTS.sans};color:rgba(255,246,236,.85)}
${R}.still .ap-portrait .in,${R}.still .ap-h .w,${R}.still .ap-stat,${R}.still .ap-panel,${R}.still .ap-social{transition:none;opacity:1;transform:none}
${R}.still .ap-avail::before{animation:none}
${R} :focus-visible{outline:2px solid #1c120b;outline-offset:3px}
${R} .ap-left :focus-visible{outline-color:#fffaf5}
@container (max-width:980px){
  ${R} .ap-panel{width:min(42cqi,420px)}
  ${R} .ap-card{display:none}
  ${R} .ap-portrait{left:54%}
}
@container (max-width:680px){
  ${R} .ap-bg{background:radial-gradient(60% 40% at var(--gx,50%) 78%,var(--sun),transparent 70%),linear-gradient(170deg,var(--deep) 0%,var(--mid) 46%,var(--bg2) 100%)}
  ${R} .ap-panel{left:14px;right:14px;top:14px;width:auto;padding:12px;border-radius:22px}
  ${R} .ap-nav{margin:0}
  ${R} .ap-avail,${R} .ap-intro{display:none}
  ${R} .ap-left{left:20px;right:20px;width:auto;top:96px;bottom:auto}
  ${R} .ap-name{display:none}
  ${R} .ap-tag{margin:0 0 14px}
  ${R} .ap-h{font-size:12.2cqi}
  ${R} .ap-cta{margin-top:18px}
  ${R} .ap-stats{display:none}
  ${R} .ap-portrait{left:50%;height:52%}
  ${R} .ap-arc{width:120cqi;bottom:-60cqi}
  ${R} .ap-social{left:50%;right:auto;transform:translateX(-50%);bottom:30px}
  ${R} .ap-sample{bottom:10px}
}
`;

function palette(acc: string) {
  return {
    acc,
    deep: mixHex(acc, "#5a1600", 0.42),
    mid: mixHex(acc, "#b83a00", 0.12),
    bg2: mixHex(acc, "#ffd2a6", 0.62),
    bg3: mixHex(acc, "#fff1e2", 0.8),
    sun: alpha(mixHex(acc, "#fff3c4", 0.6), 0.75),
    light: "#fff7ee",
    accInk: mixHex(acc, "#3a0c00", 0.42),
  };
}

/** A soft head-and-shoulders silhouette, shown only if the cut-out fails to load. */
function silhouette(p: ReturnType<typeof palette>): string {
  return `<svg viewBox="0 0 390 500" aria-hidden="true"><defs><linearGradient id="ap-sil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.deep}"/><stop offset="1" stop-color="${mixHex(p.deep, "#200800", 0.4)}"/></linearGradient></defs><ellipse cx="195" cy="150" rx="74" ry="92" fill="url(#ap-sil)"/><path d="M40 500c6-120 70-196 155-196s149 76 155 196z" fill="url(#ap-sil)"/><rect x="168" y="222" width="54" height="80" rx="20" fill="url(#ap-sil)"/></svg>`;
}

/** Splits a headline into words; words wrapped in *stars* are set in the heavier weight. */
function headline(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => {
      const strong = /^\*.*\*[.,;:!?]?$/.test(w);
      const t = esc(w.replace(/\*/g, ""));
      return `<span class="w" style="--d:${(0.35 + i * 0.07).toFixed(2)}s">${strong ? `<em>${t}</em>` : t}</span>`;
    })
    .join(" ");
}

function accentWords(text: string): string {
  return esc(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

const ICONS = {
  mail: '<path d="M3.5 6.5h17v11h-17z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  play: '<rect x="3.5" y="5.5" width="17" height="13" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 9.3v5.4l4.4-2.7z" fill="currentColor"/>',
  pen: '<path d="M14.5 5.5 18.5 9.5 9 19H5v-4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m12.5 7.5 4 4" stroke="currentColor" stroke-width="1.6"/>',
  globe: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17" fill="none" stroke="currentColor" stroke-width="1.4"/>',
};

export function markup(o: Opts): string {
  const p = palette(o.accent);
  const name = o.name.trim() || "Rowan Ilves";
  const first = name.split(/\s+/)[0];
  const initials = name
    .split(/\s+/)
    .map((s) => Array.from(s)[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const img = esc(assetUrl(o.assetBase, "portrait-amber.png"));
  const avail = o.available
    ? { text: "Available for new work from May", bg: "#e5f4e3", ink: "#1f5a26", ring: "rgba(47,140,58,.25)" }
    : { text: "Fully booked until September", bg: "#f6e6dc", ink: "#7a3410", ring: "rgba(160,70,20,.22)" };
  return `<div class="dl-ap" data-fb style="--acc:${p.acc};--deep:${p.deep};--mid:${p.mid};--bg2:${p.bg2};--bg3:${p.bg3};--sun:${p.sun};--light:${p.light};--accInk:${p.accInk};--availBg:${avail.bg};--availInk:${avail.ink};--availRing:${avail.ring}">
<style>${CSS}</style>
<div class="ap-bg" aria-hidden="true"></div>
<div class="ap-arc" aria-hidden="true"></div>
<div class="ap-portrait" data-fb><div class="in">${silhouette(p)}<img data-media src="${img}" alt="Portrait of ${esc(name)}: a sculpted bronze bust in a black hoodie and sunglasses, lit in amber" decoding="async"></div></div>
<div class="ap-left">
<a class="ap-name" href="#" aria-label="${esc(name)}, home"><i aria-hidden="true">${esc(initials)}</i>${esc(name)}</a>
<p class="ap-tag">${esc(o.tag)}</p>
<h1 class="ap-h">${headline(o.headline)}</h1>
<a class="ap-cta" href="#work">${esc(o.cta)}<i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="#fffaf4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i></a>
<div class="ap-stats">
<div class="ap-stat"><b>11 yrs</b><span>designing for health and finance</span></div>
<div class="ap-stat"><b>46</b><span>products shipped with small teams</span></div>
</div>
</div>
<aside class="ap-panel" aria-label="About ${esc(first)}">
<nav class="ap-nav" aria-label="Primary"><a href="#" aria-current="page">Home</a><a href="#work">Work</a><a href="#notes">Notes</a><a href="#contact">Contact</a></nav>
<p class="ap-avail">${esc(avail.text)}</p>
<p class="ap-intro">${accentWords(o.intro)}</p>
<figure class="ap-card" style="margin:0"><div class="ap-ava" data-fb aria-hidden="true"><img data-media src="${img}" alt=""></div><div><blockquote>“They turned forty tangled screens into four calm ones, and our support queue halved.”</blockquote><figcaption>Head of product, a sample client</figcaption></div></figure>
</aside>
<nav class="ap-social" aria-label="Elsewhere">
<a href="#contact" aria-label="Email ${esc(first)}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.mail}</svg></a>
<a href="#work" aria-label="Watch the showreel"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.play}</svg></a>
<a href="#notes" aria-label="Read design notes"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.pen}</svg></a>
<a href="#" aria-label="Personal site"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.globe}</svg></a>
</nav>
<p class="ap-sample">Sample portfolio, fictional person</p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-ap");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const portrait = el.querySelector<HTMLElement>(".ap-portrait");
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
  });
  // Sample anchors stay inside the piece instead of jumping the page.
  L.on(el, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest?.("a[href^='#']")) e.preventDefault();
  });
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        pointer.tx = Math.sin(time * 0.5) * 0.7;
        pointer.ty = Math.sin(time * 0.33) * 0.4;
      }
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      el.style.setProperty("--gx", `${50 + pointer.x * 9}%`);
      el.style.setProperty("--gy", `${58 + pointer.y * 6}%`);
      if (portrait) portrait.style.translate = `${pointer.x * 10}px ${pointer.y * 4}px`;
    },
    reduced,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    L.off();
    offMedia();
  };
}
