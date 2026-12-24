/**
 * Concept car landing: a multi-section product page for a fictional electric
 * grand tourer. A film hero with a centred logo mark and a curved notch that
 * holds the scroll button; an intro row; model tabs over a studio-grey
 * carousel where the car slides in in front of its giant outlined name; specs
 * that count up; a statement that lights word by word as you scroll; and a
 * bento of cockpit and cabin images.
 */
import { alpha, assetUrl, esc, FONTS, listeners, mixHex, onColor, prefersReducedMotion, videoTag, wireMedia } from "./_kit";

export interface Opts {
  brand: string;
  model: string;
  headline: string;
  statement: string;
  accent: string;
  units: string;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

interface Trim {
  suffix: string;
  tag: string;
  /** range km, 0-100 s, 10-80 % charge min, power kW */
  specs: [number, number, number, number];
}

const TRIMS: Trim[] = [
  { suffix: "", tag: "Long range, rear-wheel drive", specs: [612, 4.6, 18, 360] },
  { suffix: "GT", tag: "Dual motor, adaptive air", specs: [548, 2.9, 18, 640] },
  { suffix: "Tour", tag: "Estate roof, tow ready", specs: [705, 4.9, 21, 390] },
];

const COLOURS = [
  { id: "silver", name: "Lunar silver", chip: "linear-gradient(135deg,#f4f5f7,#a9adb4 60%,#e3e5e8)" },
  { id: "graphite", name: "Graphite", chip: "linear-gradient(135deg,#6b6f76,#24262a 60%,#55585e)" },
  { id: "sand", name: "Dune sand", chip: "linear-gradient(135deg,#efe2cc,#b99c74 60%,#e3d2b6)" },
];

const R = ".dl-cc";
const CSS = `
${R}{--page:#f3f3f1;--ink:#111214;--ink2:#5d6066;--card:#e4e5e7;position:relative;container-type:inline-size;color:var(--ink);background:var(--page);font-family:${FONTS.sans};-webkit-font-smoothing:antialiased;isolation:isolate}
${R}.emb{position:absolute;inset:0;overflow-x:hidden;overflow-y:auto;scroll-behavior:smooth;overscroll-behavior:contain}
${R}.still.emb{scroll-behavior:auto}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} button{font:inherit;color:inherit;cursor:pointer}
${R} img{display:block;max-width:100%}
${R} .wrap{width:min(1240px,100% - 2 * clamp(20px,4cqi,56px));margin-inline:auto}
/* hero */
${R} .cc-hero{position:relative;height:max(440px,var(--vh,100svh));overflow:hidden;color:#f5f5f3;background:#0b0c0e;border-radius:0 0 clamp(18px,2.6cqi,36px) clamp(18px,2.6cqi,36px)}
${R} .cc-hero[data-fb]::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 40% at 50% 78%,rgba(255,255,255,.16),transparent 70%),radial-gradient(90% 60% at 50% 110%,#2a2d33,#0b0c0e 70%)}
${R} .cc-hero video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:62% 50%;transform:scale(1.04);transition:transform 2.4s cubic-bezier(.2,.8,.2,1)}
${R}.is-in .cc-hero video{transform:none}
${R} .cc-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,7,9,.72) 0%,rgba(6,7,9,.4) 26%,rgba(6,7,9,0) 46%,rgba(6,7,9,0) 70%,rgba(6,7,9,.5) 100%);pointer-events:none}
${R} .cc-nav{position:absolute;z-index:3;left:0;right:0;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .cc-nav nav{display:flex;gap:clamp(18px,2.6cqi,36px);font:450 14px/1 ${FONTS.sans};color:rgba(245,245,243,.84)}
${R} .cc-nav nav:last-child{justify-content:flex-end}
${R} .cc-nav nav a{padding:6px 0;position:relative}
${R} .cc-nav nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:currentColor;transform:scaleX(0);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
${R} .cc-nav nav a:hover{color:#fff}${R} .cc-nav nav a:hover::after{transform:none}
${R} .cc-logo{display:flex;align-items:center;gap:10px;font:600 15px/1 ${FONTS.display};letter-spacing:.28em;text-indent:.28em}
${R} .cc-logo svg{width:30px;height:30px}
${R} .cc-hcopy{position:absolute;z-index:2;left:0;right:0;top:clamp(92px,calc(var(--vh,100svh) * .13),150px);text-align:center;padding:0 20px}
${R} .cc-eyebrow{margin:0 0 18px;font:500 14px/1 ${FONTS.sans};color:rgba(245,245,243,.78)}
${R} .cc-h1{margin:0 auto;max-width:22ch;font:520 clamp(40px,min(6.4cqi,calc(var(--vh,100svh) * .11)),104px)/.95 ${FONTS.display};letter-spacing:-.045em;text-wrap:balance}
${R} .cc-h1 .w{display:inline-block;opacity:0;transform:translateY(.4em);transition:opacity 1s ease,transform 1.3s cubic-bezier(.16,1,.3,1);transition-delay:var(--d)}
${R}.is-in .cc-h1 .w{opacity:1;transform:none}
${R} .cc-notch{position:absolute;z-index:3;left:50%;bottom:-1px;width:236px;height:58px;transform:translateX(-50%);color:var(--page);pointer-events:none}
${R} .cc-notch svg{width:100%;height:100%;display:block}
${R} .cc-down{position:absolute;z-index:4;left:50%;bottom:7px;width:50px;height:50px;margin-left:-25px;border-radius:50%;border:0;background:var(--ink);color:#fff;display:grid;place-items:center;box-shadow:0 8px 20px -10px rgba(0,0,0,.5);transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .cc-down svg{width:18px;height:18px;animation:cc-bob 2.4s cubic-bezier(.45,0,.55,1) infinite}
${R} .cc-down:hover{transform:translateY(3px)}
@keyframes cc-bob{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}
/* intro */
${R} .cc-intro{display:grid;grid-template-columns:1.1fr 1fr auto;gap:clamp(20px,4cqi,64px);align-items:end;padding:clamp(72px,9cqi,128px) 0 clamp(40px,5cqi,64px)}
${R} .cc-h2{margin:0;font:540 clamp(32px,3.9cqi,56px)/1 ${FONTS.display};letter-spacing:-.04em;text-wrap:balance}
${R} .cc-blurb{margin:0;max-width:44ch;font:400 16px/1.6 ${FONTS.sans};color:var(--ink2);text-wrap:pretty}
${R} .cc-pill{display:inline-flex;align-items:center;gap:12px;padding:15px 16px 15px 24px;border-radius:999px;background:var(--ink);color:#fff;font:550 15px/1 ${FONTS.sans};white-space:nowrap;transition:transform .45s cubic-bezier(.2,.9,.25,1.5),background .3s}
${R} .cc-pill i{width:24px;height:24px;border-radius:50%;background:var(--acc);display:grid;place-items:center}
${R} .cc-pill i::after{content:"";width:6px;height:6px;border-top:1.6px solid var(--onAcc);border-right:1.6px solid var(--onAcc);transform:translateX(-1px) rotate(45deg)}
${R} .cc-pill:hover{transform:translateY(-2px)}
/* tabs */
${R} .cc-tabs{display:flex;gap:6px;width:max-content;max-width:100%;overflow-x:auto;padding:5px;margin:0 0 18px;border-radius:999px;background:#e8e8e6}
${R} .cc-tab{border:0;padding:11px 20px;border-radius:999px;background:transparent;font:500 14px/1 ${FONTS.sans};color:var(--ink2);white-space:nowrap;transition:background .35s,color .35s,box-shadow .35s}
${R} .cc-tab[aria-selected=true]{background:#fff;color:var(--ink);box-shadow:0 2px 10px -4px rgba(0,0,0,.25)}
${R} .cc-tab:hover{color:var(--ink)}
/* carousel */
${R} .cc-car{position:relative;height:clamp(380px,46cqi,600px);border-radius:clamp(20px,2.4cqi,32px);background:radial-gradient(80% 70% at 50% 62%,#f1f2f3,var(--card) 70%);overflow:hidden;touch-action:pan-y;outline-offset:4px}
${R} .cc-ghost{position:absolute;left:0;right:0;top:12%;margin:0;text-align:center;white-space:nowrap;font:700 clamp(96px,19cqi,270px)/.9 ${FONTS.display};letter-spacing:-.05em;color:transparent;-webkit-text-stroke:1.5px rgba(17,18,20,.16);text-transform:uppercase;transition:transform 1s cubic-bezier(.16,1,.3,1),opacity .6s;pointer-events:none;user-select:none}
${R} .cc-stagecar{position:absolute;left:50%;bottom:16%;width:min(76%,880px);aspect-ratio:2.35;transform:translateX(-50%);perspective:1400px;mix-blend-mode:multiply}
${R} .cc-slide{position:absolute;inset:0;opacity:0;transform:translateX(0);transition:transform 1.05s cubic-bezier(.2,.9,.22,1.06),opacity .7s ease,filter .9s ease}
${R} .cc-slide.cur{opacity:1}
${R} .cc-slide img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;position:relative;z-index:1}
${R} .cc-slide .sil{position:absolute;inset:0;width:100%;height:100%;opacity:0}
${R} .cc-slide.is-fb .sil{opacity:1}
${R} .cc-slide:not(.is-fb) .cc-shadow{display:none}
${R} .cc-shadow{position:absolute;left:8%;right:8%;bottom:-5%;height:12%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.34),rgba(0,0,0,.12) 60%,transparent);filter:blur(5px)}
${R} .cc-arrow{position:absolute;z-index:3;top:50%;width:52px;height:52px;margin-top:-26px;border-radius:50%;border:0;background:#fff;color:var(--ink);display:grid;place-items:center;box-shadow:0 10px 24px -14px rgba(0,0,0,.45);transition:transform .4s cubic-bezier(.2,.9,.25,1.5),background .3s}
${R} .cc-arrow svg{width:18px;height:18px}
${R} .cc-arrow:hover{transform:scale(1.07)}
${R} .cc-prev{left:clamp(14px,2cqi,28px)}${R} .cc-next{right:clamp(14px,2cqi,28px)}
${R} .cc-cbar{position:absolute;z-index:3;left:clamp(18px,2.4cqi,32px);right:clamp(18px,2.4cqi,32px);bottom:clamp(16px,2cqi,26px);display:flex;align-items:center;justify-content:space-between;gap:16px;font:500 13px/1.3 ${FONTS.sans};color:var(--ink2)}
${R} .cc-cbar strong{display:block;font:600 15px/1.2 ${FONTS.sans};color:var(--ink)}
${R} .cc-chips{display:flex;gap:10px;padding:6px;border-radius:999px;background:rgba(255,255,255,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
${R} .cc-chip{width:30px;height:30px;border-radius:50%;border:0;padding:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);transition:transform .4s cubic-bezier(.2,.9,.25,1.5),box-shadow .3s}
${R} .cc-chip[aria-pressed=true]{box-shadow:inset 0 0 0 1px rgba(0,0,0,.12),0 0 0 2px #fff,0 0 0 4px var(--ink)}
${R} .cc-chip:hover{transform:scale(1.1)}
${R} .cc-count{font-variant-numeric:tabular-nums;text-align:right}
/* specs */
${R} .cc-specs{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:clamp(28px,3cqi,44px) 0 0;padding:0}
${R} .cc-specs div{display:flex;flex-direction:column-reverse;justify-content:flex-end;padding:6px clamp(14px,2cqi,28px);border-left:1px solid rgba(17,18,20,.12)}
${R} .cc-specs div:first-child{border-left:0;padding-left:0}
${R} .cc-specs dd{margin:0;font:520 clamp(34px,4.2cqi,60px)/1 ${FONTS.display};letter-spacing:-.04em;font-variant-numeric:tabular-nums}
${R} .cc-specs dd small{margin-left:4px;font:500 15px/1 ${FONTS.sans};letter-spacing:0;color:var(--ink2)}
${R} .cc-specs dt{margin-top:10px;font:450 14px/1.3 ${FONTS.sans};color:var(--ink2)}
/* statement */
${R} .cc-state{padding:clamp(100px,13cqi,190px) 0}
${R} .cc-state p{margin:0 auto;max-width:24ch;text-align:center;font:500 clamp(28px,3.9cqi,56px)/1.14 ${FONTS.display};letter-spacing:-.035em;text-wrap:balance}
${R} .cc-state .w{opacity:.14;transition:opacity .5s ease}
${R} .cc-state .w.on{opacity:1}
${R} .cc-state .w.acc.on{color:var(--accInk)}
/* bento */
${R} .cc-bento{display:grid;grid-template-columns:1.35fr 1fr;grid-template-rows:auto auto;gap:clamp(12px,1.4cqi,18px);padding-bottom:clamp(64px,8cqi,110px)}
${R} .cc-tile{position:relative;overflow:hidden;border-radius:clamp(18px,2cqi,28px);background:#1b1c1f;color:#f5f5f3;min-height:260px}
${R} .cc-tile[data-fb]{background:radial-gradient(80% 70% at 30% 30%,#3a3e46,#121316)}
${R} .cc-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.6s cubic-bezier(.2,.8,.2,1)}
${R} .cc-tile:hover img{transform:scale(1.035)}
${R} .cc-tile.big{grid-row:span 2;min-height:clamp(420px,46cqi,640px)}
${R} .cc-tile .cap{position:absolute;left:0;right:0;bottom:0;padding:clamp(18px,2.4cqi,32px);background:linear-gradient(0deg,rgba(6,7,9,.78),rgba(6,7,9,0))}
${R} .cc-tile h3{margin:0 0 6px;font:540 clamp(20px,2cqi,28px)/1.1 ${FONTS.display};letter-spacing:-.03em}
${R} .cc-tile p{margin:0;max-width:40ch;font:400 14px/1.5 ${FONTS.sans};color:rgba(245,245,243,.82)}
${R} .cc-tile.txt{background:#fff;color:var(--ink);padding:clamp(22px,2.6cqi,36px);display:flex;flex-direction:column;justify-content:space-between;gap:22px;min-height:220px}
${R} .cc-tile.txt p{color:var(--ink2);font-size:15px}
${R} .cc-tile.txt ul{display:flex;gap:28px;margin:0;padding:0;list-style:none}
${R} .cc-tile.txt li b{display:block;font:540 28px/1 ${FONTS.display};letter-spacing:-.03em}
${R} .cc-tile.txt li span{font:450 13px/1.3 ${FONTS.sans};color:var(--ink2)}
${R} .cc-tile.txt a{align-self:flex-start;display:inline-flex;gap:8px;align-items:center;font:550 14px/1 ${FONTS.sans};border-bottom:1.5px solid var(--acc);padding-bottom:5px}
${R} .cc-foot{display:flex;justify-content:space-between;gap:20px;padding:26px 0 34px;border-top:1px solid rgba(17,18,20,.1);font:450 13px/1.4 ${FONTS.sans};color:var(--ink2)}
${R} .cc-foot a:hover{color:var(--ink)}
${R} .cc-foot nav{display:flex;gap:22px}
${R} .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} .cc-fade{opacity:0;transition:opacity 1.2s ease .5s}
${R}.is-in .cc-fade{opacity:1}
${R}.still .cc-fade,${R}.still .cc-h1 .w{transition:none;opacity:1;transform:none}
${R}.still .cc-slide,${R}.still .cc-ghost{transition:none}
${R}.still .cc-down svg{animation:none}
${R} :focus-visible{outline:2px solid var(--acc);outline-offset:3px}
@container (max-width:820px){
  ${R} .cc-nav{grid-template-columns:1fr auto}
  ${R} .cc-nav nav:first-child{display:none}
  ${R} .cc-nav nav:last-child a:not(:last-child){display:none}
  ${R} .cc-intro{grid-template-columns:1fr;align-items:start}
  ${R} .cc-specs{grid-template-columns:1fr 1fr;row-gap:26px}
  ${R} .cc-specs div:nth-child(3){border-left:0;padding-left:0}
  ${R} .cc-bento{grid-template-columns:1fr}
  ${R} .cc-tile.big{grid-row:auto;min-height:420px}
}
@container (max-width:560px){
  ${R} .cc-car{height:440px}
  ${R} .cc-ghost{top:16%;font-size:25cqi}
  ${R} .cc-stagecar{width:96%;bottom:30%}
  ${R} .cc-arrow{top:auto;bottom:84px;width:44px;height:44px;margin-top:0}
  ${R} .cc-cbar{flex-wrap:wrap}
  ${R} .cc-cbar>div:first-child{order:1;flex:1 1 100%;text-align:center}
  ${R} .cc-chips{order:2;margin:0 auto}
  ${R} .cc-count{display:none}
  ${R} .cc-foot{flex-direction:column}
}
`;

/** A painted side-profile silhouette, shown only if the photo fails to load. */
function silhouette(fill: string): string {
  return `<svg class="sil" viewBox="0 0 940 400" aria-hidden="true"><defs><linearGradient id="ccg-${fill.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mixHex(fill, "#ffffff", 0.35)}"/><stop offset=".55" stop-color="${fill}"/><stop offset="1" stop-color="${mixHex(fill, "#000000", 0.45)}"/></linearGradient></defs><path d="M40 300c0-40 20-62 70-70l150-24c60-50 130-88 230-92 120-4 200 30 270 86l90 18c40 8 50 30 50 66v20c0 10-8 16-18 16H58c-10 0-18-6-18-16z" fill="url(#ccg-${fill.slice(1)})"/><path d="M300 202c50-44 110-70 190-72 90-2 150 20 200 64z" fill="rgba(20,24,30,.78)"/><g fill="#17181b"><circle cx="230" cy="322" r="62"/><circle cx="720" cy="322" r="62"/></g><g fill="#8d9096"><circle cx="230" cy="322" r="34"/><circle cx="720" cy="322" r="34"/></g></svg>`;
}

const fmt = (v: number, d: number) => v.toFixed(d);

function specRows(o: Opts, t: Trim): { v: number; d: number; unit: string; label: string }[] {
  const mi = o.units === "mi";
  return [
    { v: mi ? Math.round(t.specs[0] * 0.621) : t.specs[0], d: 0, unit: mi ? "mi" : "km", label: "Range, sample WLTP figure" },
    { v: mi ? +(t.specs[1] * 0.96).toFixed(1) : t.specs[1], d: 1, unit: "s", label: mi ? "0 to 60 mph" : "0 to 100 km/h" },
    { v: t.specs[2], d: 0, unit: "min", label: "10 to 80 % on a fast charger" },
    { v: mi ? Math.round(t.specs[3] * 1.341) : t.specs[3], d: 0, unit: mi ? "hp" : "kW", label: "Peak power" },
  ];
}

export function markup(o: Opts): string {
  const acc = o.accent;
  const brand = o.brand.trim() || "Veyra";
  const model = o.model.trim() || "Halo";
  const url = (f: string) => esc(assetUrl(o.assetBase, f));
  const words = (o.headline || "").split(/\s+/).filter(Boolean);
  const h1 = words.map((w, i) => `<span class="w" style="--d:${(0.3 + i * 0.08).toFixed(2)}s">${esc(w)}</span>`).join(" ");
  const sWords = (o.statement || "").split(/\s+/).filter(Boolean);
  const statement = sWords.map((w) => `<span class="w${/^\*.*\*[.,;:!?]?$/.test(w) ? " acc" : ""}">${esc(w.replace(/\*/g, ""))}</span>`).join(" ");
  const rows = specRows(o, TRIMS[0]);
  const trimName = (t: Trim) => `${model}${t.suffix ? ` ${t.suffix}` : ""}`;
  const mark = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M3 9.5 15 24 27 9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 9.5h12" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  return `<div class="dl-cc${o.embedded ? " emb" : ""}" style="--acc:${acc};--onAcc:${onColor(acc)};--accInk:${mixHex(acc, "#111214", 0.35)};--accA:${alpha(acc, 0.4)}">
<style>${CSS}</style>
<section class="cc-hero" data-fb aria-label="${esc(trimName(TRIMS[0]))} introduction">
${videoTag(o.assetBase, "concept-car-front", false, "cc-video", "")}
<header class="cc-nav cc-fade">
<nav aria-label="Models and technology"><a href="#cc-models">Models</a><a href="#cc-tech">Technology</a></nav>
<a class="cc-logo" href="#" aria-label="${esc(brand)} home">${mark}<span>${esc(brand.toUpperCase())}</span></a>
<nav aria-label="Ownership"><a href="#cc-specs">Charging</a><a href="#cc-models">Test drive</a></nav>
</header>
<div class="cc-hcopy">
<p class="cc-eyebrow cc-fade">${esc(trimName(TRIMS[0]))}, an electric grand tourer</p>
<h1 class="cc-h1">${h1}</h1>
</div>
<div class="cc-notch" aria-hidden="true"><svg viewBox="0 0 236 58" preserveAspectRatio="none"><path d="M0 58C34 58 46 56 58 40 72 20 88 4 118 4s46 16 60 36c12 16 24 18 58 18z" fill="currentColor"/></svg></div>
<button class="cc-down" type="button" aria-label="Scroll to the ${esc(model)} overview"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v12m-5-5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</section>
<div class="wrap">
<section class="cc-intro" id="cc-intro" aria-labelledby="cc-intro-h">
<h2 class="cc-h2" id="cc-intro-h">Built for the long way home.</h2>
<p class="cc-blurb">${esc(model)} is a low, wide grand tourer with a single job: make six hundred kilometres feel like a short drive across town. Quiet, quick and very hard to tire of.</p>
<a class="cc-pill" href="#cc-models">Book a test drive<i aria-hidden="true"></i></a>
</section>
<section id="cc-models" aria-label="Models">
<div class="cc-tabs" role="tablist" aria-label="${esc(model)} versions">${TRIMS.map((t, i) => `<button class="cc-tab" type="button" role="tab" id="cc-tab-${i}" aria-controls="cc-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(trimName(t))}</button>`).join("")}</div>
<div id="cc-panel" role="tabpanel" aria-labelledby="cc-tab-0">
<div class="cc-car" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${esc(model)} colours, use the arrow keys or swipe">
<p class="cc-ghost" aria-hidden="true">${esc(trimName(TRIMS[0]))}</p>
<div class="cc-stagecar">${COLOURS.map((c, i) => `<div class="cc-slide${i === 0 ? " cur" : ""}" data-fb data-i="${i}" aria-hidden="${i !== 0}"><div class="cc-shadow"></div>${silhouette(c.id === "silver" ? "#c4c7cc" : c.id === "graphite" ? "#3b3e44" : "#cdb08a")}<img data-media src="${url(`concept-car-side-${c.id}.png`)}" alt="${esc(model)} in ${esc(c.name)}, side view" decoding="async"${i === 0 ? "" : ` loading="lazy"`}></div>`).join("")}</div>
<button class="cc-arrow cc-prev" type="button" aria-label="Previous colour"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button class="cc-arrow cc-next" type="button" aria-label="Next colour"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<div class="cc-cbar">
<div><strong class="cc-cname">${esc(COLOURS[0].name)}</strong><span class="cc-tag">${esc(TRIMS[0].tag)}</span></div>
<div class="cc-chips" role="group" aria-label="Paint">${COLOURS.map((c, i) => `<button class="cc-chip" type="button" style="background:${c.chip}" aria-pressed="${i === 0}" aria-label="${esc(c.name)}" data-i="${i}"></button>`).join("")}</div>
<div class="cc-count" aria-hidden="true">01 / 03</div>
</div>
<p class="sr" aria-live="polite"></p>
</div>
<dl class="cc-specs" id="cc-specs">${rows.map((r, i) => `<div><dt>${esc(r.label)}</dt><dd><span class="cc-num" data-i="${i}">${fmt(r.v, r.d)}</span><small>${esc(r.unit)}</small></dd></div>`).join("")}</dl>
</div>
</section>
<section class="cc-state" aria-label="Design statement"><p>${statement}</p></section>
<section class="cc-bento" id="cc-tech" aria-label="Technology">
<figure class="cc-tile big" data-fb style="margin:0"><img data-media src="${url("concept-car-hud.jpg")}" alt="The ${esc(model)} cockpit at night, with the head-up display projected on the windscreen" loading="lazy" decoding="async"><figcaption class="cap"><h3>Head-up, eyes forward</h3><p>Speed, the next turn and the charge you will arrive with, painted on the road ahead. Nothing else.</p></figcaption></figure>
<figure class="cc-tile" data-fb style="margin:0"><img data-media src="${url("concept-car-cabin.jpg")}" alt="The ${esc(model)} cabin in wool and pale oak" loading="lazy" decoding="async"><figcaption class="cap"><h3>Wool, oak and quiet</h3><p>Recycled wool, unlacquered oak and a cabin 4 dB quieter than it has any right to be.</p></figcaption></figure>
<div class="cc-tile txt"><div><h3>One screen, used gently</h3><p>A single 14-inch display that dims itself when you drive and wakes when you park.</p></div><ul><li><b>14"</b><span>centre display</span></li><li><b>31 dB</b><span>cabin at 100 km/h</span></li></ul><a href="#cc-models">Configure your ${esc(model)}</a></div>
</section>
<footer class="cc-foot"><span>${esc(brand)} is a fictional brand. Sample landing page, sample figures.</span><nav aria-label="Footer"><a href="#cc-models">Models</a><a href="#cc-tech">Technology</a><a href="#cc-intro">Overview</a></nav></footer>
</div>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-cc");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const model = o.model.trim() || "Halo";
  const $ = <T extends Element>(s: string) => el.querySelector<T>(s);
  const $$ = <T extends Element>(s: string) => Array.from(el.querySelectorAll<T>(s));
  const timers: number[] = [];
  const rafs = new Set<number>();

  // Hero height: the stage box when embedded, the viewport otherwise.
  const sizeHero = () => {
    if (o.embedded) el.style.setProperty("--vh", `${el.clientHeight}px`);
  };
  const ro = new ResizeObserver(sizeHero);
  ro.observe(el);
  sizeHero();
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));

  // Same-page anchors scroll inside the piece (and never change the URL).
  L.on(el, "click", (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a[href^='#']");
    if (!a) return;
    const id = a.getAttribute("href")!.slice(1);
    const target = id ? el.querySelector<HTMLElement>(`#${cssEscape(id)}`) : null;
    e.preventDefault();
    if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  });
  const down = $<HTMLButtonElement>(".cc-down");
  if (down) L.on(down, "click", () => $<HTMLElement>("#cc-intro")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }));

  // ---- carousel ----
  const slides = $$<HTMLElement>(".cc-slide");
  const chips = $$<HTMLButtonElement>(".cc-chip");
  const car = $<HTMLElement>(".cc-car");
  const ghost = $<HTMLElement>(".cc-ghost");
  const cname = $<HTMLElement>(".cc-cname");
  const count = $<HTMLElement>(".cc-count");
  const live = $<HTMLElement>(".cc-car .sr");
  const names = ["Lunar silver", "Graphite", "Dune sand"];
  let cur = 0;
  const go = (next: number, dir: number, announce = true) => {
    const n = slides.length;
    next = ((next % n) + n) % n;
    if (next === cur) return;
    const a = slides[cur];
    const b = slides[next];
    if (!reduced) {
      b.style.transition = "none";
      b.style.transform = `translateX(${dir * 46}%) rotateY(${dir * -16}deg) scale(.92)`;
      b.style.filter = "blur(6px)";
      void b.offsetWidth;
      b.style.transition = "";
      a.style.transform = `translateX(${dir * -38}%) rotateY(${dir * 12}deg) scale(.94)`;
      a.style.filter = "blur(4px)";
    }
    a.classList.remove("cur");
    a.setAttribute("aria-hidden", "true");
    b.classList.add("cur");
    b.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      b.style.transform = "";
      b.style.filter = "";
    });
    if (ghost && !reduced) {
      ghost.style.transform = `translateX(${dir * -2}%)`;
      timers.push(window.setTimeout(() => (ghost.style.transform = ""), 60));
    }
    cur = next;
    chips.forEach((c, i) => c.setAttribute("aria-pressed", String(i === cur)));
    if (cname) cname.textContent = names[cur];
    if (count) count.textContent = `0${cur + 1} / 0${n}`;
    if (live && announce) live.textContent = `${names[cur]}, ${cur + 1} of ${n}`;
  };
  const prev = $<HTMLButtonElement>(".cc-prev");
  const next = $<HTMLButtonElement>(".cc-next");
  if (prev) L.on(prev, "click", () => go(cur - 1, -1));
  if (next) L.on(next, "click", () => go(cur + 1, 1));
  chips.forEach((c, i) => L.on(c, "click", () => go(i, i > cur ? 1 : -1)));
  if (car) {
    L.on(car, "keydown", (e: KeyboardEvent) => {
      if (e.target !== car) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(cur + 1, 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(cur - 1, -1);
      }
    });
    let sx = 0;
    let sy = 0;
    let down = false;
    L.on(car, "pointerdown", (e: PointerEvent) => {
      if ((e.target as Element).closest("button")) return;
      down = true;
      sx = e.clientX;
      sy = e.clientY;
    });
    L.on(car, "pointerup", (e: PointerEvent) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - sy)) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    L.on(car, "pointercancel", () => (down = false));
  }
  // The thumbnail demos the carousel on a slow loop.
  if (o.card && !reduced) {
    const auto = () => {
      go(cur + 1, 1, false);
      timers.push(window.setTimeout(auto, 3800));
    };
    timers.push(window.setTimeout(auto, 3800));
  }

  // ---- tabs + specs ----
  const tabs = $$<HTMLButtonElement>(".cc-tab");
  const panel = $<HTMLElement>("#cc-panel");
  const tag = $<HTMLElement>(".cc-tag");
  const nums = $$<HTMLElement>(".cc-num");
  const shown = specRows(o, TRIMS[0]).map((r) => r.v);
  let counted = false;
  const countTo = (target: { v: number; d: number }[], from: number[]) => {
    const t0 = performance.now();
    const dur = 1400;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 4);
      nums.forEach((n, i) => {
        const v = from[i] + (target[i].v - from[i]) * e;
        shown[i] = v;
        n.textContent = fmt(v, target[i].d);
      });
      if (t < 1) rafs.add(requestAnimationFrame(step));
    };
    if (reduced) {
      nums.forEach((n, i) => {
        shown[i] = target[i].v;
        n.textContent = fmt(target[i].v, target[i].d);
      });
    } else rafs.add(requestAnimationFrame(step));
  };
  let trim = 0;
  const selectTab = (i: number, focus: boolean) => {
    if (i === trim && counted) return;
    const t = TRIMS[i];
    trim = i;
    tabs.forEach((b, j) => {
      b.setAttribute("aria-selected", String(j === i));
      b.tabIndex = j === i ? 0 : -1;
    });
    if (focus) tabs[i]?.focus();
    panel?.setAttribute("aria-labelledby", `cc-tab-${i}`);
    if (ghost) {
      ghost.style.opacity = "0";
      timers.push(
        window.setTimeout(() => {
          ghost.textContent = `${model}${t.suffix ? ` ${t.suffix}` : ""}`;
          ghost.style.opacity = "";
        }, reduced ? 0 : 280),
      );
    }
    if (tag) tag.textContent = t.tag;
    countTo(specRows(o, t), shown.slice());
  };
  tabs.forEach((b, i) => {
    L.on(b, "click", () => selectTab(i, false));
    L.on(b, "keydown", (e: KeyboardEvent) => {
      const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!k) return;
      e.preventDefault();
      selectTab((i + k + tabs.length) % tabs.length, true);
    });
  });
  // Count up the first time the specs scroll into view.
  const specs = $<HTMLElement>(".cc-specs");
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting || counted) return;
      counted = true;
      countTo(specRows(o, TRIMS[trim]), [0, 0, 0, 0]);
      io.disconnect();
    },
    { threshold: 0.4 },
  );
  if (specs && !reduced) {
    nums.forEach((n, i) => (n.textContent = fmt(0, specRows(o, TRIMS[0])[i].d)));
    io.observe(specs);
  } else counted = true;

  // ---- statement: words light up with scroll ----
  const state = $<HTMLElement>(".cc-state p");
  const sw = $$<HTMLElement>(".cc-state .w");
  let lastLit = -1;
  const onScroll = () => {
    if (!state) return;
    const r = state.getBoundingClientRect();
    const box = o.embedded ? el.getBoundingClientRect() : { top: 0, height: window.innerHeight };
    const vh = box.height;
    const top = r.top - box.top;
    const p = Math.min(1, Math.max(0, (vh * 0.82 - top) / (r.height + vh * 0.35)));
    const litN = reduced ? sw.length : Math.round(p * sw.length);
    if (litN === lastLit) return;
    lastLit = litN;
    sw.forEach((w, i) => w.classList.toggle("on", i < litN));
  };
  L.on(document, "scroll", onScroll, { capture: true, passive: true });
  L.on(window, "resize", onScroll);
  onScroll();

  return () => {
    cancelAnimationFrame(enter);
    rafs.forEach((r) => cancelAnimationFrame(r));
    timers.forEach((t) => window.clearTimeout(t));
    io.disconnect();
    ro.disconnect();
    L.off();
    offMedia();
  };
}

/** Escapes an id for querySelector (ids here are plain, but be safe). */
function cssEscape(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}
