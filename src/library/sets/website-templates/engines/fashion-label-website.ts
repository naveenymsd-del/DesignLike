/**
 * Fashion label website: a "pick a colour" store for a fictional Delhi label.
 * A sherbet palette named after Indian flavours, a hero whose mood (colour and
 * look) you switch, stretched display type that widens on hover, product cards
 * that swap to the styled look, woven-label promises and a till-receipt review.
 * The cursor is a tailor's chalk that leaves a dashed line.
 */
import { baseCss, boot, cursor, emph, esc, inkOn, marquee, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["37851044", "8152090", "39317604", "30365643", "22432983", "22432980", "39316280", "36581188", "8151760", "6543905", "1036623", "8183939"];

const INK = "#17140f";
const CREAM = "#f7f3ec";

const MOODS = [
  { n: "Kesar", bg: "#f5e7a6", id: "37851044", line: "A sindoor chiffon saree, black velvet and a red heel. Loud in the best way." },
  { n: "Gulab", bg: "#f6c9cf", id: "8152090", line: "A cream ruffle blouse, a butter skirt and a blush bag. Soft, never sugary." },
  { n: "Pista", bg: "#d5e5be", id: "39317604", line: "Jamuni silk with temple gold. For the wedding you actually want to dance at." },
  { n: "Aam", bg: "#f7d2b8", id: "30365643", line: "A plum lehenga skirt that spins and a mango-bright mood." },
];

const CATS = [
  { n: "Sarees", bg: "#f6c9cf" },
  { n: "Co-ords", bg: "#c9d2f2" },
  { n: "Kurtas", bg: "#d5e5be" },
  { n: "Bags", bg: "#f5e7a6" },
];

const NEW = [
  { name: "Blush frame bag", price: "₹2,900", a: "22432983", b: "8152090", alt: "A blush pink frame bag", altB: "The blush bag styled with a cream ruffle blouse" },
  { name: "Pista mini tote", price: "₹2,600", a: "22432980", b: "39317604", alt: "A pistachio green mini tote", altB: "The tote styled with a jamuni silk saree" },
  { name: "Red mesh heels", price: "₹3,400", a: "39316280", b: "37851044", alt: "Red mesh heels", altB: "The heels styled with a sindoor chiffon saree" },
  { name: "Tan sling", price: "₹3,100", a: "36581188", b: "30365643", alt: "A tan leather sling bag", altB: "The sling styled with a plum lehenga skirt" },
];

const R = ".wt-fs";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--acc:${accent};--accInk:${readable(accent, CREAM, 4.6)};--onAcc:${inkOn(accent, INK, "#ffffff")};--mood:#f5e7a6;--focus:${readable(accent, CREAM, 3.2)};background:${CREAM};color:${INK};font:400 16px/1.55 "Figtree",${STACK.sans}}
${R} .disp{font-family:"Archivo",${STACK.sans};font-weight:800;font-stretch:122%;letter-spacing:-.035em;line-height:.9;text-transform:uppercase}
${R} .wrap{width:min(1280px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
/* buttons: ink pill, accent block slides diagonally in, label rolls */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:10px;padding:16px 26px;border-radius:999px;background:${INK};color:${CREAM};font:600 15px/1 "Figtree",${STACK.sans};overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .5s cubic-bezier(.2,.9,.25,1.4),color .3s}
${R} .btn::before{content:"";position:absolute;inset:-2px;z-index:-1;background:var(--acc);transform:translate(-135%,0) skewX(-20deg);transition:transform .5s cubic-bezier(.7,0,.2,1)}
${R} .btn:is(:hover,:focus-visible){color:var(--onAcc)}
${R} .btn:is(:hover,:focus-visible)::before{transform:translate(0,0) skewX(-20deg) scaleX(1.3)}
${R} .btn.out{background:transparent;color:${INK};box-shadow:inset 0 0 0 1.5px ${INK}}
/* header */
${R} .hd{position:absolute;z-index:6;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px clamp(18px,4cqi,56px)}
${R} .logo{font-size:28px}
${R} .hd nav{display:flex;gap:24px;font-weight:600;font-size:15px}
${R} .hd nav a{position:relative}
${R} .hd nav a::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:2px;background:${INK};clip-path:inset(0 100% 0 0);transition:clip-path .4s cubic-bezier(.7,0,.2,1)}
${R} .hd nav a:is(:hover,:focus-visible)::after{clip-path:inset(0)}
/* hero: pick a mood */
${R} .hero{position:relative;min-height:max(640px,var(--vh,100svh));background:var(--mood);transition:background .8s cubic-bezier(.7,0,.2,1);display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(20px,4cqi,60px);align-items:end;padding:clamp(100px,11cqi,130px) clamp(18px,4cqi,56px) 0;overflow:hidden}
${R} .bands{display:none}
${R}.anim .bands{display:flex;position:absolute;z-index:30;inset:0;pointer-events:none}
${R} .bands i{flex:1;transition:transform .9s cubic-bezier(.8,0,.2,1);transition-delay:calc(.25s + var(--k) * 90ms)}
${R}.anim.is-in .bands i{transform:translateY(-101%)}
${R} .hero h1{font-family:"Archivo",${STACK.sans};font-weight:800;font-stretch:125%;letter-spacing:-.04em;line-height:.86;text-transform:uppercase;font-size:clamp(56px,8.6cqi,140px)}
${R} .hero h1 .em{color:var(--accInk)}
${R}.anim .hero h1 .wi{transform:translateY(110%) rotate(4deg);transition:transform 1s cubic-bezier(.16,1,.3,1);transition-delay:calc(.9s + var(--i) * 80ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hcopy{align-self:center;padding-bottom:clamp(30px,5cqi,70px)}
${R} .hcopy p{margin-top:20px;max-width:42ch;font-size:18px}
${R} .moods{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}
${R} .mood{display:inline-flex;align-items:center;gap:8px;padding:9px 14px 9px 9px;border-radius:999px;background:rgba(255,255,255,.55);font-weight:600;font-size:14px;transition:background .3s,transform .4s cubic-bezier(.2,.9,.25,1.6)}
${R} .mood i{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1.5px ${INK}}
${R} .mood:hover{transform:translateY(-2px)}
${R} .mood[aria-pressed="true"]{background:${INK};color:${CREAM}}
${R} .mood[aria-pressed="true"] i{box-shadow:inset 0 0 0 1.5px ${CREAM}}
${R} .acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
${R} .look{position:relative;justify-self:center;width:min(500px,100%);aspect-ratio:4/5.2;border-radius:260px 260px 0 0;overflow:hidden;background:rgba(255,255,255,.35)}
${R} .look img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%;transition:clip-path .9s cubic-bezier(.7,0,.2,1)}
${R} .look img.out{clip-path:inset(0 0 100% 0)}
${R} .look figcaption{position:absolute;left:16px;right:16px;bottom:16px;padding:12px 14px;border-radius:14px;background:rgba(247,243,236,.92);font-size:14px}
${R}.anim .look{transform:translateY(30%);transition:transform 1.3s cubic-bezier(.16,1,.3,1) .7s}
${R}.anim.is-in .look{transform:none}
${R} .late{transition:opacity .8s ease 1.5s}
${R}.anim:not(.is-in) .late{opacity:0}
/* categories: words widen on hover */
${R} .cats{display:grid;grid-template-columns:repeat(4,1fr)}
${R} .cat{display:flex;align-items:flex-end;justify-content:space-between;min-height:clamp(180px,20cqi,280px);padding:22px;font-size:clamp(28px,3.4cqi,52px);transition:font-stretch .6s cubic-bezier(.2,.9,.25,1.2),letter-spacing .6s,filter .3s}
${R} .cat{font-family:"Archivo",${STACK.sans};font-weight:800;font-stretch:75%;letter-spacing:-.02em;text-transform:uppercase;line-height:.9}
${R} .cat span{font:600 14px/1 "Figtree",${STACK.sans};text-transform:none;letter-spacing:0;transition:transform .5s cubic-bezier(.2,.9,.25,1.6)}
${R} .cat:is(:hover,:focus-visible){font-stretch:125%;letter-spacing:-.045em}
${R} .cat:is(:hover,:focus-visible) span{transform:rotate(-45deg)}
/* new in: image swap */
${R} .newin{padding:clamp(80px,10cqi,130px) 0}
${R} .nh{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:30px}
${R} .h2{font-family:"Archivo",${STACK.sans};font-weight:800;font-stretch:122%;letter-spacing:-.04em;text-transform:uppercase;font-size:clamp(42px,5.6cqi,88px);line-height:.88}
${R} .h2 em{font-style:normal;color:var(--accInk)}
${R} .ngrid{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,1.8cqi,22px)}
${R} .pc{display:block}
${R} .pc .im{position:relative;aspect-ratio:3/4;border-radius:18px;overflow:hidden;background:#ece5d9}
${R} .pc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
${R} .pc img.b{clip-path:circle(0% at var(--cx,50%) var(--cy,50%));transition:clip-path .7s cubic-bezier(.7,0,.2,1);object-position:50% 25%}
${R} .pc:is(:hover,:focus-visible) img.b{clip-path:circle(150% at var(--cx,50%) var(--cy,50%))}
${R} .pc .row{display:flex;justify-content:space-between;gap:10px;margin-top:12px;font-weight:600}
${R} .pc .row span:last-child{color:#5b544b;font-weight:500}
${R} .pc .flag{position:absolute;z-index:2;left:12px;top:12px;padding:6px 10px;border-radius:999px;background:${CREAM};font-size:12px;font-weight:700;transition:transform .5s cubic-bezier(.2,.9,.25,1.6)}
${R} .pc:is(:hover,:focus-visible) .flag{transform:rotate(-8deg) scale(1.06)}
/* promises as woven labels */
${R} .labels{padding:22px 0;background:${INK};color:${CREAM}}
${R} .labels span{display:inline-flex;align-items:center;margin-right:16px;padding:10px 18px;border:1.5px dashed rgba(247,243,236,.5);border-radius:4px;font:700 14px/1 "Figtree",${STACK.sans};letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
/* about + receipt */
${R} .about{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(28px,6cqi,90px);align-items:center;padding:clamp(80px,10cqi,130px) 0}
${R} .about p.lead{margin-top:20px;font-size:18px;max-width:46ch}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:30px}
${R} .stats div{padding:18px;border-radius:18px;background:#fff}
${R} .stats b{display:block;font-family:"Archivo",${STACK.sans};font-weight:800;font-stretch:122%;font-size:clamp(30px,3cqi,44px);line-height:1;letter-spacing:-.04em;white-space:nowrap}
${R} .stats span{font-size:14px;color:#5b544b}
${R} .receipt{justify-self:center;width:min(360px,100%);padding:26px 24px 34px;background:#fff;font:500 14px/1.6 "Courier New",${STACK.mono};transform:rotate(2deg);box-shadow:0 30px 50px -30px rgba(23,20,15,.5);--zz:linear-gradient(135deg,transparent 8px,#000 0) 0 100%/16px 10px repeat-x,linear-gradient(225deg,transparent 8px,#000 0) 8px 100%/16px 10px repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 9px) no-repeat;-webkit-mask:var(--zz);mask:var(--zz);transition:transform .6s cubic-bezier(.2,.9,.25,1.4)}
${R} .receipt:hover{transform:rotate(-1deg) translateY(-6px)}
${R} .receipt hr{border:0;border-top:1.5px dashed ${INK};margin:14px 0}
${R} .receipt .r{display:flex;justify-content:space-between}
${R} .receipt blockquote{font-size:16px}
/* join */
${R} .join{padding:clamp(70px,9cqi,120px) 0;background:var(--acc);color:var(--onAcc)}
${R} .join .wrap{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px);align-items:end}
${R} .join .h2 em{color:inherit;font-style:italic}
${R} form{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
${R} label{display:grid;gap:6px;font-weight:600;font-size:14px;flex:1 1 220px}
${R} input{height:56px;padding:0 18px;border-radius:999px;border:0;background:${CREAM};color:${INK}}
${R} input:focus-visible{outline:3px solid ${INK};outline-offset:2px}
${R} .join .btn::before{background:${CREAM}}
${R} .join .btn:is(:hover,:focus-visible){color:${INK}}
${R} .note{flex-basis:100%;min-height:1.4em;font-size:14px}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:26px clamp(18px,4cqi,56px);font-size:13px;color:#5b544b}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${INK}}
${R} .stripes{height:14px;background:linear-gradient(90deg,#f5e7a6 0 20%,#f6c9cf 0 40%,#d5e5be 0 60%,#c9d2f2 0 80%,#f7d2b8 0)}
/* chalk cursor */
${R} .ch-c{inset:0;width:100%;height:100%}
${R} .ch-tip{width:20px;height:20px;margin:-1px 0 0 -1px}
${R} .ch-tip svg{display:block;width:100%;height:100%}
${R} .ch-tag{margin:20px 0 0 18px;padding:7px 12px;border-radius:4px;background:${INK};color:${CREAM};font:700 12px/1 "Figtree",${STACK.sans};letter-spacing:.06em;text-transform:uppercase;opacity:0;transition:opacity .2s}
${R} .wt-cur.tag .ch-tag{opacity:1}
@container (max-width:900px){
  ${R} .hero{grid-template-columns:1fr;align-items:start}
  ${R} .look{width:min(380px,90%)}
  ${R} .hd nav{display:none}
  ${R} .cats{grid-template-columns:1fr 1fr}
  ${R} .ngrid{grid-template-columns:1fr 1fr}
  ${R} .about,${R} .join .wrap{grid-template-columns:1fr}
}
@container (max-width:520px){
  ${R} .stats{grid-template-columns:1fr}
  ${R} .nh{flex-direction:column;align-items:start}
  ${R} .cat{min-height:140px}
}
`;

const bag = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 5h10l-1 9H4zM6 5V4a2 2 0 0 1 4 0v1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Vastra Studio";
  const short = name.split(/\s+/)[0];
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Shop new arrivals";
  const m0 = MOODS[0];
  const body = `
<header class="hd">
<a class="logo disp" href="#fs-top" aria-label="${esc(name)}, back to top">${esc(short)}</a>
<nav aria-label="Primary"><a href="#fs-cats">Shop</a><a href="#fs-new">New in</a><a href="#fs-about">Studio</a><a href="#fs-join">Club</a></nav>
<a class="btn" href="#fs-new" data-magnet data-cur="tag" data-tag="Shop">${bag}${roll("Bag (0)")}</a>
</header>
<section class="hero" id="fs-top" aria-labelledby="fs-h1" style="--mood:${m0.bg}">
<div class="bands" aria-hidden="true">${MOODS.map((m, k) => `<i style="background:${m.bg};--k:${k}"></i>`).join("")}</div>
<div class="hcopy">
<h1 id="fs-h1">${split(o.headline || "Wear it *like you mean it.*", 0)}</h1>
<p class="late">${esc(o.intro)}</p>
<div class="moods late" role="group" aria-label="Pick a colour mood">${MOODS.map((m, i) => `<button class="mood" type="button" aria-pressed="${i === 0}" data-i="${i}" data-cur="tag" data-tag="${esc(m.n)}"><i style="background:${m.bg}"></i>${esc(m.n)}</button>`).join("")}</div>
<div class="acts late"><a class="btn" href="#fs-new" data-magnet data-cur="tag" data-tag="Go">${roll(cta)}</a><a class="btn out" href="#fs-about" data-magnet data-cur="tag" data-tag="Read">${roll("Our studio")}</a></div>
</div>
<figure class="look">${MOODS.map((m, i) => `<img class="${i ? "out" : ""}" src="${img(m.id, 1200)}" alt="${i ? "" : esc(`${m.n} look: ${m.line}`)}" ${i ? `aria-hidden="true" loading="lazy"` : `fetchpriority="high"`} data-i="${i}">`).join("")}<figcaption aria-live="polite"><b>${esc(m0.n)}.</b> ${esc(m0.line)}</figcaption></figure>
</section>
<nav class="cats" id="fs-cats" aria-label="Shop by category">${CATS.map((c) => `<a class="cat" href="#fs-new" style="background:${c.bg}" data-cur="tag" data-tag="Browse">${esc(c.n)}<span aria-hidden="true">↗</span></a>`).join("")}</nav>
<section class="wrap newin" id="fs-new" aria-labelledby="fs-new-h">
<div class="nh"><h2 class="h2" id="fs-new-h">${emph("New *in*")}</h2><p style="max-width:34ch;color:#5b544b">Hover a piece to see it styled. Small batches, stitched in our own studio.</p></div>
<ul class="ngrid">${NEW.map((p, i) => `<li><a class="pc" href="#fs-join" data-cur="tag" data-tag="${esc(p.price)}" aria-label="${esc(p.name)}, ${esc(p.price)}"><div class="im">${i === 0 ? `<span class="flag">Just in</span>` : ""}<img src="${img(p.a, 800)}" alt="${esc(p.alt)}" loading="lazy"><img class="b" src="${img(p.b, 800)}" alt="${esc(p.altB)}" loading="lazy"></div><div class="row"><span>${esc(p.name)}</span><span>${esc(p.price)}</span></div></a></li>`).join("")}</ul>
</section>
${marquee(["Small batches", "Made in Delhi", "Free returns", "Custom fits", "Cash on delivery", "Two drops a year"].map((t) => `<span>${t}</span>`).join(""), "labels", 36)}
<section class="wrap about" id="fs-about" aria-labelledby="fs-about-h">
<div><h2 class="h2" id="fs-about-h">${emph("Fewer pieces, *better made*")}</h2>
<p class="lead">We design two small collections a year and stitch them in our own Okhla studio, so every seam is checked and nothing ends up in landfill.</p>
<dl class="stats"><div><dt class="sr">Drops a year</dt><dd><b data-count>2</b><span aria-hidden="true">drops a year</span></dd></div><div><dt class="sr">Made in-house</dt><dd><b data-count="120">100%</b><span aria-hidden="true">made in-house</span></dd></div><div><dt class="sr">Returns</dt><dd><b data-count="240">7 days</b><span aria-hidden="true">free returns</span></dd></div></dl></div>
<figure class="receipt" aria-label="A customer review, printed as a till receipt"><p class="r"><span>${esc(short.toUpperCase())} STUDIO</span><span>#0482</span></p><p class="r"><span>Crimson power suit</span><span>₹8,900</span></p><hr><blockquote>“The fit is unreal and the fabric feels expensive. Got compliments all night.”</blockquote><hr><p class="r"><span>Meher A.</span><span>South Delhi</span></p></figure>
</section>
<section class="join" id="fs-join" aria-labelledby="fs-join-h">
<div class="wrap"><h2 class="h2" id="fs-join-h">${emph("Early access to *the next drop*")}</h2>
<form aria-label="Join the club"><label>Email<input type="email" name="email" autocomplete="email" required></label><button class="btn" type="submit" data-magnet data-cur="tag" data-tag="Join">${roll("Join the club")}</button><p class="note" data-note role="status"></p></form></div>
</section>
<div class="stripes" aria-hidden="true"></div>
<footer class="ft"><span>${esc(name)} is a sample label. Products, prices and reviews are placeholders.</span><nav aria-label="Footer"><a href="#fs-cats">Shop</a><a href="#fs-new">New in</a><a href="#fs-join">Club</a></nav></footer>`;
  return shell(o, "wt-fs", "", CSS(o.accent), "fashion-label-website.css", body, `<canvas class="ch-c"></canvas><div class="ch-tip"><svg viewBox="0 0 20 20"><path d="M1.5 1.5 18.5 8 8 18.5Z" fill="${CREAM}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></svg></div><div class="ch-tag"></div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const el = ctx.el;
  // Mood switch: background, look photo (wipe) and caption.
  const hero = el.querySelector<HTMLElement>(".hero");
  const looks = Array.from(el.querySelectorAll<HTMLImageElement>(".look img"));
  const cap = el.querySelector<HTMLElement>(".look figcaption");
  const moods = Array.from(el.querySelectorAll<HTMLButtonElement>(".mood"));
  let cur = 0;
  const pick = (i: number) => {
    if (i === cur) return;
    const m = MOODS[i];
    hero?.style.setProperty("--mood", m.bg);
    looks.forEach((im, j) => {
      im.classList.toggle("out", j !== i);
      im.style.zIndex = j === i ? "2" : "1";
      im.alt = j === i ? `${m.n} look: ${m.line}` : "";
      if (j === i) im.removeAttribute("aria-hidden");
      else im.setAttribute("aria-hidden", "true");
    });
    moods.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    if (cap) cap.innerHTML = `<b>${esc(m.n)}.</b> ${esc(m.line)}`;
    cur = i;
  };
  moods.forEach((b, i) => ctx.on(b, "click", () => pick(i)));
  // The thumbnail cycles the moods slowly.
  if (o.card && !ctx.reduced) {
    const next = () => {
      pick((cur + 1) % MOODS.length);
      ctx.later(next, 3200);
    };
    ctx.later(next, 3400);
  }
  // Styled look opens from where the pointer entered the card.
  for (const pc of Array.from(el.querySelectorAll<HTMLElement>(".pc"))) {
    ctx.on(pc, "pointerenter", (e: PointerEvent) => {
      const r = pc.getBoundingClientRect();
      pc.style.setProperty("--cx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      pc.style.setProperty("--cy", `${(((e.clientY - r.top) / r.height) * 75).toFixed(1)}%`);
    });
  }
  // Tailor's chalk: a dashed line behind the tip that fades.
  const layer = el.querySelector<HTMLElement>(".wt-cur");
  const canvas = layer?.querySelector<HTMLCanvasElement>("canvas");
  const tip = layer?.querySelector<HTMLElement>(".ch-tip");
  const tag = layer?.querySelector<HTMLElement>(".ch-tag");
  const g = canvas?.getContext("2d");
  const pts: { x: number; y: number; t: number }[] = [];
  const stop = cursor(
    ctx,
    o,
    (s) => {
      if (!canvas || !g || !tip || !tag || !layer) return;
      const w = layer.offsetWidth;
      const h = layer.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      tip.style.transform = `translate(${s.x}px,${s.y}px)`;
      tag.style.transform = `translate(${s.x}px,${s.y}px)`;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(last.x - s.x, last.y - s.y) > 3) pts.push({ x: s.x, y: s.y, t: s.time });
      while (pts.length && s.time - pts[0].t > 0.9) pts.shift();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      g.lineWidth = 2;
      g.setLineDash([7, 7]);
      for (let i = 1; i < pts.length; i++) {
        const a = Math.max(0, 1 - (s.time - pts[i].t) / 0.9);
        g.strokeStyle = `rgba(23,20,15,${(a * 0.55).toFixed(3)})`;
        g.lineDashOffset = -i * 4;
        g.beginPath();
        g.moveTo(pts[i - 1].x, pts[i - 1].y);
        g.lineTo(pts[i].x, pts[i].y);
        g.stroke();
      }
    },
    (s) => {
      if (!layer || !tag) return;
      const label = s.kind === "tag" ? s.target?.dataset.tag ?? "" : "";
      if (label) tag.textContent = label;
      layer.classList.toggle("tag", Boolean(label));
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
