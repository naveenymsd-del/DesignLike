/**
 * Photographer portfolio website: a darkroom portfolio for a fictional Mumbai
 * photographer. Near-black, warm paper text and one safelight red. A frame
 * counter and shutter open the hero; a film strip, a project index whose
 * preview follows the cursor, an archive with zoom-and-caption tiles, rates and
 * a booking form. The cursor is a viewfinder that frames whatever photo it is over.
 */
import { baseCss, boot, cursor, emph, esc, inkOn, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["32815515", "2723623", "11988141", "36951188", "33048507", "7516554", "34921744", "27665348", "22724145", "31743090", "38922738", "19613670", "22034314", "12221672", "15649980", "32794666", "39283772"];

const BG = "#0b0b0a";
const INK = "#ece7df";
const MUTED = "#a39d93";

const STRIP = [
  { id: "2723623", t: "Plaid saree, Kala Ghoda", exif: "50mm f/2.8 1/250" },
  { id: "11988141", t: "Fedora, studio B", exif: "85mm f/2 1/160" },
  { id: "36951188", t: "Red saree, Worli sea face", exif: "35mm f/4 1/500" },
  { id: "33048507", t: "Forest saree, Aarey", exif: "50mm f/1.8 1/320" },
  { id: "7516554", t: "Red on yellow", exif: "85mm f/4 1/200" },
];

const INDEX = [
  { name: "Monsoon editorial", kind: "Fashion", year: "2026", id: "34921744" },
  { name: "Studio portraits", kind: "Portrait", year: "2026", id: "27665348" },
  { name: "Street stories", kind: "Personal", year: "2025", id: "22724145" },
  { name: "Brand campaign", kind: "Commercial", year: "2025", id: "31743090" },
];

const ARCHIVE = [
  { id: "38922738", t: "The embrace", kind: "Wedding" },
  { id: "19613670", t: "Mandap at dusk", kind: "Wedding" },
  { id: "22034314", t: "Lane, Dharavi", kind: "Street" },
  { id: "12221672", t: "First rain", kind: "Street" },
  { id: "15649980", t: "Neon, Bandra", kind: "Portrait" },
  { id: "32794666", t: "The stool", kind: "Studio" },
];

/** Hero frames: the slideshow cycles through these with a shutter blink. */
const HERO = [
  { id: "32815515", alt: "A model in a red outfit against a red studio backdrop", n: "01", lens: "50mm, f/4, 1/160, ISO 100", cap: "Skincare campaign, 2026", pos: "50% 40%" },
  { id: "33048507", alt: "A woman in a green saree among trees", n: "07", lens: "50mm, f/1.8, 1/320, ISO 200", cap: "Forest saree, Aarey", pos: "50% 30%" },
  { id: "11988141", alt: "A woman in a black fedora lit from the side", n: "14", lens: "85mm, f/2, 1/160, ISO 100", cap: "Fedora, studio B", pos: "50% 30%" },
  { id: "36951188", alt: "A woman in a red saree by the sea", n: "22", lens: "35mm, f/4, 1/500, ISO 100", cap: "Red saree, Worli sea face", pos: "50% 30%" },
];

const RATES = [
  { name: "Portrait session", price: "₹6,500", note: "1 hour in studio, 10 edited frames" },
  { name: "Editorial day", price: "₹45,000", note: "Up to 8 hours, crew and a shot list" },
  { name: "Wedding coverage", price: "From ₹1,80,000", note: "Two days, candid and portraits" },
];

const R = ".wt-pf";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--red:${accent};--redInk:${readable(accent, BG, 4.6)};--onRed:${inkOn(accent, "#0b0b0a", "#ffffff")};--focus:${readable(accent, BG, 3.2)};background:${BG};color:${INK};font:400 16px/1.6 "Inter Tight",${STACK.sans}}
${R} .wrap{width:min(1320px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
${R} .meta{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};font-variant-numeric:tabular-nums}
${R} .meta i{display:inline-block;width:7px;height:7px;margin-right:8px;border-radius:50%;background:var(--red);vertical-align:1px}
${R} .serif{font-family:"Newsreader",${STACK.serif};font-weight:300}
${R} em,${R} .state .em{font-family:"Newsreader",${STACK.serif};font-style:italic;font-weight:300;color:inherit;padding:0 .14em;margin:0 -.04em;background:linear-gradient(var(--red),var(--red)) 0 0/.34em 2px no-repeat,linear-gradient(var(--red),var(--red)) 0 0/2px .34em no-repeat,linear-gradient(var(--red),var(--red)) 0 100%/.34em 2px no-repeat,linear-gradient(var(--red),var(--red)) 0 100%/2px .34em no-repeat,linear-gradient(var(--red),var(--red)) 100% 0/.34em 2px no-repeat,linear-gradient(var(--red),var(--red)) 100% 0/2px .34em no-repeat,linear-gradient(var(--red),var(--red)) 100% 100%/.34em 2px no-repeat,linear-gradient(var(--red),var(--red)) 100% 100%/2px .34em no-repeat}
/* button: red fill grows from the left edge, label rolls */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:14px 22px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(236,231,223,.35);font:500 14px/1 "Inter Tight",${STACK.sans};overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .5s cubic-bezier(.2,.9,.25,1.4),color .35s,box-shadow .35s}
${R} .btn::before{content:"";position:absolute;left:0;top:0;bottom:0;width:100%;z-index:-1;background:var(--red);clip-path:circle(0 at 0 50%);transition:clip-path .6s cubic-bezier(.7,0,.2,1)}
${R} .btn:is(:hover,:focus-visible){color:var(--onRed);box-shadow:inset 0 0 0 1px var(--red)}
${R} .btn:is(:hover,:focus-visible)::before{clip-path:circle(150% at 0 50%)}
${R} .btn.solid{background:${INK};color:${BG};box-shadow:none}
/* curtain: frame counter */
${R} .shut{display:none}
${R}.anim .shut{display:block;position:absolute;inset:0 0 auto;height:max(560px,var(--vh,100svh));z-index:40;pointer-events:none}
${R} .shut i{position:absolute;top:0;bottom:0;width:20.2%;background:${BG};transition:transform 1s cubic-bezier(.8,0,.2,1);transition-delay:calc(1.1s + var(--k) * 70ms)}
${R} .shut b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:400 clamp(70px,12cqi,160px)/1 "Anton",${STACK.condensed};color:${INK};font-variant-numeric:tabular-nums;transition:opacity .3s ease 1s}
${R} .shut b small{display:block;text-align:center;font:500 12px/1 "Inter Tight",${STACK.sans};letter-spacing:.2em;color:var(--redInk);margin-top:10px}
${R}.is-in .shut i{transform:scaleY(0)}
${R}.is-in .shut b{opacity:0}
/* header */
${R} .hd{position:absolute;z-index:6;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:22px clamp(18px,4cqi,56px);mix-blend-mode:normal}
${R} .who{font:500 15px/1.1 "Inter Tight",${STACK.sans}}
${R} .who span{display:block;font-size:12px;color:${MUTED}}
${R} .hd nav{display:flex;gap:26px;font-size:14px}
${R} .hd nav a{color:rgba(236,231,223,.8);transition:color .3s}
${R} .hd nav a:is(:hover,:focus-visible){color:var(--redInk)}
/* hero */
${R} .hero{position:relative;height:max(560px,var(--vh,100svh));overflow:hidden}
${R} .frames{position:absolute;inset:0}
${R} .frames img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
${R} .frames img.on{opacity:1}
${R}.anim .frames img.on{animation:pf-drift 7s linear both}
${R}.anim:not(.is-in) .frames{transform:scale(1.08);filter:brightness(.4)}
${R}.anim .frames{transition:transform 2.6s cubic-bezier(.16,1,.3,1) 1.2s,filter 1.6s ease 1.2s}
@keyframes pf-drift{from{transform:scale(1.06)}to{transform:scale(1)}}
${R} .blink{position:absolute;inset:0;z-index:3;pointer-events:none}
${R} .blink i{position:absolute;left:0;right:0;height:50.5%;background:${BG};transform:scaleY(0);transition:transform .16s cubic-bezier(.7,0,.3,1)}
${R} .blink i:first-child{top:0;transform-origin:50% 0}
${R} .blink i:last-child{bottom:0;transform-origin:50% 100%}
${R} .blink.shut-now i{transform:scaleY(1)}
${R} .ticks{display:flex;justify-content:flex-end;gap:6px;margin-top:6px}
${R} .ticks b{width:22px;height:2px;background:rgba(236,231,223,.25);overflow:hidden}
${R} .ticks b.on::after{content:"";display:block;height:100%;background:var(--red);animation:pf-tick 5.6s linear both}
${R}:not(.anim) .ticks b.on::after,${R} .ticks b.hold::after{animation:none;width:100%}
${R} .play{position:absolute;z-index:4;right:clamp(18px,4cqi,56px);top:clamp(200px,17cqi,230px);padding:6px 0;background:none;border:0;color:${MUTED};cursor:pointer;border-bottom:1px solid currentColor}
${R} .play:is(:hover,:focus-visible){color:${INK}}
${R} .play[hidden]{display:none}
@keyframes pf-tick{from{width:0}to{width:100%}}
${R} .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(11,11,10,.92) 0%,rgba(11,11,10,.2) 42%,rgba(11,11,10,.35) 100%)}
${R} .hero .bot{position:absolute;z-index:2;left:clamp(18px,4cqi,56px);right:clamp(18px,4cqi,56px);bottom:clamp(22px,4cqi,48px)}
${R} .hero h1{font:400 clamp(72px,15.5cqi,250px)/.82 "Anton",${STACK.condensed};text-transform:uppercase;letter-spacing:-.01em}
${R}.anim .hero h1 .wi{transform:translateY(102%);transition:transform 1.2s cubic-bezier(.16,1,.3,1);transition-delay:calc(1.5s + var(--i) * 120ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hero .row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:18px;margin-top:20px}
${R} .hero .row p{max-width:42ch;color:rgba(236,231,223,.86)}
${R} .exif{text-shadow:0 1px 10px rgba(0,0,0,.6);position:absolute;z-index:2;right:clamp(18px,4cqi,56px);top:clamp(90px,10cqi,120px);text-align:right;display:grid;gap:6px}
${R} .late{transition:opacity .8s ease 2.2s}
${R}.anim:not(.is-in) .late{opacity:0}
/* statement */
${R} .state{display:grid;grid-template-columns:1.4fr 1fr;gap:clamp(20px,5cqi,80px);align-items:end;padding:clamp(80px,10cqi,140px) 0}
${R} .state>.meta{grid-column:1/-1}
${R} .state h2{font:300 clamp(40px,6.2cqi,96px)/1.02 "Newsreader",${STACK.serif};letter-spacing:-.03em;max-width:16ch;text-wrap:balance}
${R}.anim .state h2 .wi{transform:translateY(100%);transition:transform 1s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i) * 45ms)}
${R}.anim .state h2.in .wi{transform:none}
${R} .state p{max-width:40ch;color:${MUTED};font-size:17px;padding-bottom:.6em}
/* film strip */
${R} .strip{background:#141412;padding:22px 0;border-block:1px solid #24231f}
${R} .film{display:flex;gap:10px;overflow-x:auto;padding:0 clamp(18px,4cqi,56px) 10px;scroll-snap-type:x mandatory;scrollbar-width:thin;scrollbar-color:var(--red) transparent}
${R} .film li{flex:0 0 clamp(240px,30cqi,420px);scroll-snap-align:start}
${R} .film figure{position:relative;aspect-ratio:3/4;overflow:hidden;background:#1d1c19}
${R} .film img{width:100%;height:100%;object-fit:cover;transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}
${R} .film figure:hover img{transform:scale(1.05)}
${R} .film figcaption{display:flex;justify-content:space-between;gap:10px;padding-top:10px}
${R} .holes{height:12px;margin:10px clamp(18px,4cqi,56px) 0;background:radial-gradient(circle,#2b2a26 3px,transparent 3.5px) 0 50%/22px 12px repeat-x}
/* index */
${R} .index{padding:clamp(80px,10cqi,140px) 0}
${R} .ix-h{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:24px}
${R} .ix-h h2,${R} .h2{font:400 clamp(44px,6cqi,92px)/.9 "Anton",${STACK.condensed};text-transform:uppercase}
${R} .ix a{position:relative;display:grid;grid-template-columns:60px 1fr auto 80px;gap:20px;align-items:center;padding:26px 0;border-top:1px solid #2a2925;overflow:hidden}
${R} .ix li:last-child a{border-bottom:1px solid #2a2925}
${R} .ix a::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--red);transform:scaleY(0);transform-origin:50% 100%;transition:transform .45s cubic-bezier(.7,0,.2,1)}
${R} .ix h3{font:300 clamp(30px,4cqi,60px)/1 "Newsreader",${STACK.serif};letter-spacing:-.02em;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
${R} .ix .thumb{display:none;width:72px;height:72px;object-fit:cover}
${R} .ix a:is(:hover,:focus-visible){color:var(--onRed)}
${R} .ix a:is(:hover,:focus-visible) .meta{color:inherit}
${R} .ix a:is(:hover,:focus-visible)::before{transform:none}
${R} .ix a:is(:hover,:focus-visible) h3{transform:translateX(18px)}
${R}:not(.cur-on) .ix .thumb{display:block}
/* archive: zoom with caption */
${R} .arch{padding-bottom:clamp(80px,10cqi,140px)}
${R} .agrid{display:grid;grid-template-columns:repeat(12,1fr);gap:12px;margin-top:28px}
${R} .tile{position:relative;overflow:hidden;background:#1d1c19}
${R} .tile:nth-child(6n+1){grid-column:span 7;aspect-ratio:7/5}
${R} .tile:nth-child(6n+2){grid-column:span 5;aspect-ratio:5/5}
${R} .tile:nth-child(6n+3),${R} .tile:nth-child(6n+4),${R} .tile:nth-child(6n+5){grid-column:span 4;aspect-ratio:4/5}
${R} .tile:nth-child(6n){grid-column:span 12;aspect-ratio:12/5}
${R} .tile img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.8,.2,1),filter .6s}
${R} .tile figcaption{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;gap:12px;padding:16px 18px;background:linear-gradient(0deg,rgba(11,11,10,.85),transparent);transform:translateY(100%);transition:transform .55s cubic-bezier(.2,.8,.2,1)}
${R} .tile figcaption b{font:300 22px/1.1 "Newsreader",${STACK.serif}}
${R} .tile:hover img{transform:scale(1.06)}
${R} .tile:hover figcaption{transform:none}
${R}.anim .tile{clip-path:inset(50% 0 50% 0);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1)}
${R}.anim .tile.in{clip-path:inset(0)}
/* about */
${R} .about{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(28px,6cqi,96px);align-items:center;padding-bottom:clamp(80px,10cqi,140px)}
${R} .about figure{aspect-ratio:4/5;overflow:hidden;background:#1d1c19}
${R} .about figure img{width:100%;height:100%;object-fit:cover;filter:grayscale(1)}
${R} .about p.lead{margin-top:20px;font-size:18px;color:rgba(236,231,223,.84);max-width:48ch}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:36px;padding-top:24px;border-top:1px solid #2a2925}
${R} .stats b{display:block;font:400 clamp(44px,5cqi,72px)/1 "Anton",${STACK.condensed};font-variant-numeric:tabular-nums}
/* rates */
${R} .rates{padding-bottom:clamp(80px,10cqi,140px)}
${R} .rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;margin-top:28px;background:#2a2925;border:1px solid #2a2925}
${R} .rgrid article{background:${BG};padding:28px;transition:background .4s}
${R} .rgrid article:hover{background:#151513}
${R} .rgrid h3{font:300 28px/1.1 "Newsreader",${STACK.serif}}
${R} .rgrid .p{margin-top:16px;font:400 40px/1 "Anton",${STACK.condensed}}
${R} .rgrid p{margin-top:10px;color:${MUTED}}
/* quote + contact */
${R} .quote{padding-bottom:clamp(80px,10cqi,140px)}
${R} .quote p{font:300 clamp(30px,4cqi,58px)/1.12 "Newsreader",${STACK.serif};letter-spacing:-.02em;max-width:24ch}
${R} .quote footer{margin-top:18px}
${R} .contact{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px);padding:clamp(70px,9cqi,120px) 0;border-top:1px solid #2a2925}
${R} .contact .big{font:400 clamp(56px,9cqi,140px)/.86 "Anton",${STACK.condensed};text-transform:uppercase}
${R} form{display:grid;gap:16px}
${R} label{display:grid;gap:6px;font-size:13px;color:${MUTED}}
${R} input,${R} select,${R} textarea{padding:12px 0;border:0;border-bottom:1px solid #3a3833;background:transparent;color:${INK}}
${R} select option{background:${BG}}
${R} textarea{min-height:90px;resize:vertical}
${R} input:focus-visible,${R} select:focus-visible,${R} textarea:focus-visible{outline:none;border-bottom-color:var(--red)}
${R} form .btn{justify-self:start}
${R} .note{min-height:1.4em;font-size:13px;color:${MUTED}}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:26px clamp(18px,4cqi,56px);border-top:1px solid #2a2925;font-size:13px;color:${MUTED}}
${R} .ft a:is(:hover,:focus-visible){color:${INK}}
${R} .ft nav{display:flex;gap:20px}
/* viewfinder cursor */
${R} .vf{width:44px;height:44px;margin:0}
${R} .vf i{position:absolute;width:12px;height:12px;border-color:${INK};border-style:solid;border-width:0;transition:border-color .3s}
${R} .vf i:nth-child(1){left:0;top:0;border-left-width:1.5px;border-top-width:1.5px}
${R} .vf i:nth-child(2){right:0;top:0;border-right-width:1.5px;border-top-width:1.5px}
${R} .vf i:nth-child(3){left:0;bottom:0;border-left-width:1.5px;border-bottom-width:1.5px}
${R} .vf i:nth-child(4){right:0;bottom:0;border-right-width:1.5px;border-bottom-width:1.5px}
${R} .vf-dot{width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:var(--red)}
${R} .vf-read{padding:5px 8px;background:rgba(11,11,10,.82);font:500 11px/1 "Inter Tight",${STACK.sans};letter-spacing:.08em;text-transform:uppercase;color:${INK};white-space:nowrap;opacity:0;transition:opacity .25s}
${R} .wt-cur.frame .vf i{border-color:var(--red)}
${R} .wt-cur.frame .vf-read{opacity:1}
${R} .vf-prev{width:260px;height:320px;margin:-160px 0 0 -130px;overflow:hidden;opacity:0;transition:opacity .3s;box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}
${R} .vf-prev img{width:100%;height:100%;object-fit:cover}
${R} .wt-cur.prev .vf-prev{opacity:1}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .about,${R} .contact{grid-template-columns:1fr}
  ${R} .about figure{max-width:420px}
  ${R} .rgrid{grid-template-columns:1fr}
  ${R} .ix a{grid-template-columns:auto 1fr;row-gap:6px}
  ${R} .ix a .meta:first-child{display:none}
  ${R} .ix a .meta{grid-column:2}
  ${R} .ix .thumb{grid-row:span 2}
  ${R} .exif{display:none}
  ${R} .play{top:84px}
  ${R} .state{grid-template-columns:1fr}
}
@container (max-width:560px){
  ${R} .tile:nth-child(n){grid-column:span 12;aspect-ratio:4/3}
  ${R} .tile figcaption{transform:none}
  ${R} .stats{gap:10px}
  ${R} .hd .btn{display:none}
}
`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Aarav Mehta";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Check availability";
  const body = `
<div class="shut" aria-hidden="true">${[0, 1, 2, 3, 4].map((k) => `<i style="left:${k * 20}%;--k:${k}"></i>`).join("")}<b><span>36</span><small>FRAMES LOADED</small></b></div>
<header class="hd">
<a class="who" href="#pf-top" aria-label="${esc(name)}, back to top">${esc(name)}<span>Photographer, Mumbai</span></a>
<nav aria-label="Primary"><a href="#pf-work">Work</a><a href="#pf-archive">Archive</a><a href="#pf-about">About</a><a href="#pf-rates">Rates</a></nav>
<a class="btn" href="#pf-contact" data-magnet>${roll(cta)}</a>
</header>
<section class="hero" id="pf-top" aria-labelledby="pf-h1" data-cur="frame" data-exif="Frame 01, 50mm f/4">
<div class="frames">${HERO.map((f, i) => `<img${i ? "" : ' class="on"'} src="${img(f.id, 2000)}" alt="${esc(f.alt)}" style="object-position:${f.pos}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join("")}</div>
<div class="blink" aria-hidden="true"><i></i><i></i></div>
<button class="play late meta" type="button" data-play aria-pressed="false">Pause frames</button>
<div class="exif late meta" aria-hidden="true"><span><i></i>Frame <span data-fn>01</span> / 36</span><span data-lens>${HERO[0].lens}</span><span data-cap>${HERO[0].cap}</span><span class="ticks">${HERO.map((_, i) => `<b${i ? "" : ' class="on"'}></b>`).join("")}</span></div>
<div class="bot">
<h1 id="pf-h1">${split(name, 0)}</h1>
<div class="row late"><p>${esc(o.intro)}</p><a class="btn solid" href="#pf-contact" data-magnet>${roll(cta)}</a></div>
</div>
</section>
<section class="wrap state" aria-labelledby="pf-state">
<p class="meta"><i></i>Statement</p>
<h2 id="pf-state" data-in>${split(o.headline || "I photograph people as they *really* are.", 0)}</h2>
<p>I keep shoots calm and unhurried, so people stop posing and start being themselves. That is where the best pictures come from.</p>
</section>
<section class="strip" aria-label="Recent frames, scroll sideways">
<ul class="film">${STRIP.map((s, i) => `<li><figure data-cur="frame" data-exif="${esc(s.exif)}"><img src="${img(s.id, 900)}" alt="${esc(s.t)}" loading="lazy"></figure><figcaption class="meta"><span>${String(i + 2).padStart(2, "0")}A</span><span>${esc(s.t)}</span></figcaption></li>`).join("")}</ul>
<div class="holes" aria-hidden="true"></div>
</section>
<section class="wrap index" id="pf-work" aria-labelledby="pf-ix">
<div class="ix-h"><h2 id="pf-ix">Selected work</h2><p class="meta">Hover a project</p></div>
<ul class="ix">${INDEX.map((p, i) => `<li><a href="#pf-archive" data-cur="prev" data-img="${img(p.id, 700)}"><span class="meta">0${i + 1}</span><img class="thumb" src="${img(p.id, 300)}" alt="" loading="lazy"><h3>${esc(p.name)}</h3><span class="meta">${esc(p.kind)}</span><span class="meta" style="text-align:right">${esc(p.year)}</span></a></li>`).join("")}</ul>
</section>
<section class="wrap arch" id="pf-archive" aria-labelledby="pf-arch">
<h2 class="h2" id="pf-arch">Archive</h2>
<div class="agrid">${ARCHIVE.map((a) => `<figure class="tile" data-in data-cur="frame" data-exif="${esc(a.kind)}"><img src="${img(a.id, 1400)}" alt="${esc(a.t)}, ${esc(a.kind.toLowerCase())} photograph" loading="lazy"><figcaption><b>${esc(a.t)}</b><span class="meta">${esc(a.kind)}</span></figcaption></figure>`).join("")}</div>
</section>
<section class="wrap about" id="pf-about" aria-labelledby="pf-about-h">
<figure data-cur="frame" data-exif="Self portrait"><img src="${img("39283772", 900)}" alt="Portrait of the photographer" loading="lazy"></figure>
<div><p class="meta"><i></i>About</p><h2 class="h2" id="pf-about-h">${emph("Quiet direction, *honest frames*")}</h2>
<p class="lead">Portrait, fashion and brand photographer based in Bandra. I shoot for magazines, skincare and fashion labels, and a few weddings a year for people who hate posing.</p>
<dl class="stats"><div><dt class="meta">Behind the camera</dt><dd><b data-count>9 yrs</b></dd></div><div><dt class="meta">Brands shot</dt><dd><b data-count="120">60+</b></dd></div><div><dt class="meta">Magazine covers</dt><dd><b data-count="240">3</b></dd></div></dl></div>
</section>
<section class="wrap rates" id="pf-rates" aria-labelledby="pf-rates-h">
<h2 class="h2" id="pf-rates-h">Rates</h2>
<div class="rgrid">${RATES.map((r) => `<article><h3>${esc(r.name)}</h3><p class="p">${esc(r.price)}</p><p>${esc(r.note)}</p></article>`).join("")}</div>
</section>
<section class="wrap quote" aria-label="A client review"><blockquote><p>“He made our whole team relax in five minutes. The campaign images <em>outperformed everything</em> we've run.”</p><footer class="meta">Marketing lead, skincare brand</footer></blockquote></section>
<section class="wrap contact" id="pf-contact" aria-labelledby="pf-contact-h">
<div><p class="meta"><i></i>Bookings open for 2027</p><h2 class="big" id="pf-contact-h">Let's make<br>a frame</h2><p style="margin-top:18px;color:${MUTED}">Studio 4, Bandra West, Mumbai. By appointment.</p></div>
<form aria-label="Booking enquiry">
<label>Your name<input name="name" autocomplete="name" required></label>
<label>Email<input name="email" type="email" autocomplete="email" required></label>
<label>Kind of shoot<select name="kind"><option>Portrait</option><option>Editorial</option><option>Brand campaign</option><option>Wedding</option></select></label>
<label>A few words about it<textarea name="brief"></textarea></label>
<button class="btn solid" type="submit" data-magnet>${roll("Send the brief")}</button>
<p class="note" data-note role="status"></p>
</form>
</section>
<footer class="ft"><span>${esc(name)} is a sample portfolio. Clients, figures and quotes are placeholders.</span><nav aria-label="Footer"><a href="#pf-work">Work</a><a href="#pf-rates">Rates</a><a href="#pf-contact">Contact</a></nav></footer>`;
  return shell(o, "wt-pf", "", CSS(o.accent), "photographer-portfolio-website.css", body, `<div class="vf-prev"><img alt=""></div><div class="vf"><i></i><i></i><i></i><i></i></div><div class="vf-dot"></div><div class="vf-read"></div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  // The shutter counter runs 01 -> 36 before the blades open.
  const n = ctx.el.querySelector<HTMLElement>(".shut b span");
  if (n && !ctx.reduced) {
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 1000);
      n.textContent = String(Math.max(1, Math.round(36 * t))).padStart(2, "0");
      if (t < 1) ctx.frame(step);
    };
    ctx.frame(step);
  }
  // Hero slideshow: a shutter blink, then the next frame and its EXIF line.
  const frames = [...ctx.el.querySelectorAll<HTMLImageElement>(".frames img")];
  const ticks = [...ctx.el.querySelectorAll<HTMLElement>(".ticks b")];
  const blink = ctx.el.querySelector<HTMLElement>(".blink");
  const fn = ctx.el.querySelector<HTMLElement>("[data-fn]");
  const lens = ctx.el.querySelector<HTMLElement>("[data-lens]");
  const cap = ctx.el.querySelector<HTMLElement>("[data-cap]");
  let shown = 0;
  let paused = false;
  const timers: number[] = [];
  const show = (i: number) => {
    frames.forEach((f, k) => f.classList.toggle("on", k === i));
    ticks.forEach((t, k) => {
      t.classList.remove("on");
      if (k === i) {
        void t.offsetWidth;
        t.classList.add("on");
      }
    });
    if (fn) fn.textContent = HERO[i].n;
    if (lens) lens.textContent = HERO[i].lens;
    if (cap) cap.textContent = HERO[i].cap;
    if (frames[i]) frames[i].alt = HERO[i].alt;
    shown = i;
  };
  const next = () => {
    if (paused || document.hidden) return;
    blink?.classList.add("shut-now");
    timers.push(window.setTimeout(() => {
      show((shown + 1) % frames.length);
      blink?.classList.remove("shut-now");
    }, 190));
  };
  let cycle = 0;
  if (!ctx.reduced && frames.length > 1) {
    timers.push(window.setTimeout(() => {
      cycle = window.setInterval(next, 5600);
    }, 2400));
  }
  const play = ctx.el.querySelector<HTMLButtonElement>("[data-play]");
  const toggle = () => {
    paused = !paused;
    if (play) {
      play.setAttribute("aria-pressed", String(paused));
      play.textContent = paused ? "Play frames" : "Pause frames";
    }
    ticks.forEach((t) => t.classList.toggle("hold", paused));
  };
  if (play) {
    if (ctx.reduced || frames.length < 2) play.hidden = true;
    else play.addEventListener("click", toggle);
  }
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const vf = layer?.querySelector<HTMLElement>(".vf");
  const dot = layer?.querySelector<HTMLElement>(".vf-dot");
  const read = layer?.querySelector<HTMLElement>(".vf-read");
  const prev = layer?.querySelector<HTMLElement>(".vf-prev");
  const prevImg = prev?.querySelector("img");
  const cur = { x: -100, y: -100, w: 44, h: 44 };
  let px2 = -100;
  let py2 = -100;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!vf || !dot || !read || !prev) return;
      let tx = s.x - 22;
      let ty = s.y - 22;
      let tw = 44;
      let th = 44;
      if (s.kind === "frame" && s.target) {
        // Frame the photo itself, inset a little, with a slight pull towards the pointer.
        const r = s.box((s.target.querySelector("img") ?? s.target).getBoundingClientRect());
        const pad = Math.min(r.w, r.h) * 0.06;
        tx = r.x + pad + (s.x - (r.x + r.w / 2)) * 0.04;
        ty = r.y + pad + (s.y - (r.y + r.h / 2)) * 0.04;
        tw = r.w - pad * 2;
        th = r.h - pad * 2;
      }
      const k = Math.min(1, dt * 14);
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      cur.w += (tw - cur.w) * k;
      cur.h += (th - cur.h) * k;
      vf.style.transform = `translate(${cur.x}px,${cur.y}px)`;
      vf.style.width = `${cur.w}px`;
      vf.style.height = `${cur.h}px`;
      dot.style.transform = `translate(${s.x}px,${s.y}px)`;
      read.style.transform = `translate(${cur.x + 8}px,${cur.y + cur.h - 30}px)`;
      const kp = Math.min(1, dt * 9);
      px2 += (s.x - px2) * kp;
      py2 += (s.y - py2) * kp;
      prev.style.transform = `translate(${px2 + 170}px,${py2}px) rotate(${Math.max(-8, Math.min(8, s.vx / 260))}deg)`;
    },
    (s) => {
      if (!layer || !read || !prevImg) return;
      layer.classList.toggle("frame", s.kind === "frame");
      layer.classList.toggle("prev", s.kind === "prev");
      read.textContent = s.target?.dataset.exif ?? "";
      const src = s.kind === "prev" ? s.target?.dataset.img : "";
      if (src) prevImg.src = src;
    },
  );
  return () => {
    window.clearInterval(cycle);
    timers.forEach((t) => window.clearTimeout(t));
    play?.removeEventListener("click", toggle);
    stop();
    ctx.done();
  };
}
