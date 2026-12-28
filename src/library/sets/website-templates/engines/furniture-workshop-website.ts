/**
 * Furniture workshop website: a warm, quiet landing page for a fictional
 * Bengaluru furniture maker. Espresso, taupe and sand on near-white, Inter
 * Tight throughout. The hero photo settles from full-bleed into a framed card;
 * giant category words open a photo inside the line on hover; the cursor is a
 * price tag on a string that swings with your motion.
 */
import { baseCss, boot, cursor, emph, esc, inkOn, marquee, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["8251544", "1866149", "32710106", "8251239", "14332475", "6748972", "1329711", "5974013", "5974021", "5974045", "4491472", "172289"];

const INK = "#392615";
const BODY = "#5a5047";
const SAND = "#d0b69f";
const BG = "#f6f5f2";

const CATS = [
  { n: "Sofas", id: "1866149", count: "14 pieces" },
  { n: "Chairs", id: "8251239", count: "22 pieces" },
  { n: "Tables", id: "6748972", count: "9 pieces" },
  { n: "Beds", id: "1329711", count: "6 pieces" },
];

const BEST = [
  { name: "Ember lounge chair", text: "Rust fabric, teak legs", price: "₹18,900", id: "32710106" },
  { name: "Kora dining chair", text: "Oiled ash, paper-cord seat", price: "₹12,400", id: "8251239" },
  { name: "Weave lounge pair", text: "Two cane-back lounge chairs", price: "₹32,500", id: "14332475" },
  { name: "Tide dining table", text: "Solid teak, seats six", price: "₹46,000", id: "6748972" },
];

const STEPS = [
  { n: "01", t: "Sketch", text: "Every piece starts as a pencil drawing at full size, pinned to the workshop wall.", id: "4491472" },
  { n: "02", t: "Join", text: "Seasoned teak and sheesham, cut and joined the old way. No veneer, no staples.", id: "5974013" },
  { n: "03", t: "Oil", text: "Three coats of natural oil by hand, then a week of rest before it leaves.", id: "5974021" },
];

const SERVICES = [
  ["Custom sizes", "Any piece in the collection can be made to your room's measurements, usually within four weeks."],
  ["Free delivery and assembly", "Across Bengaluru in five days. The team assembles everything and takes the packaging away."],
  ["Repairs for life", "Wobbles, scratches or a new seat cushion: bring it back and we fix it at cost."],
];

const R = ".wt-fw";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--acc:${accent};--accInk:${readable(accent, BG, 4.6)};--onAcc:${inkOn(accent, INK, "#ffffff")};--focus:${readable(accent, BG, 3.2)};background:${BG};color:${INK};font:400 16px/1.6 "Inter Tight",${STACK.sans}}
${R} .wrap{width:min(1280px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
${R} .tag{display:flex;justify-content:space-between;gap:16px;padding-bottom:14px;margin-bottom:clamp(24px,3cqi,40px);border-bottom:1px solid #e2ddd4;font-size:15px;color:${BODY}}
${R} .tag b{font-weight:500;color:var(--accInk)}
/* buttons: wood-ring fill grows from the arrow, label rolls */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:14px;padding:8px 8px 8px 24px;border-radius:999px;background:${INK};color:#fff;font:500 15px/1 "Inter Tight",${STACK.sans};overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .5s cubic-bezier(.2,.9,.25,1.4),color .3s}
${R} .btn i{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--acc);color:var(--onAcc);position:relative}
${R} .btn i::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:50%;background:var(--acc);transition:transform .6s cubic-bezier(.7,0,.2,1)}
${R} .btn i svg{width:16px;height:16px;transition:transform .5s cubic-bezier(.2,.9,.25,1.4)}
${R} .btn:is(:hover,:focus-visible){color:var(--onAcc)}
${R} .btn:is(:hover,:focus-visible) i::before{transform:scale(14)}
${R} .btn:is(:hover,:focus-visible) i svg{transform:rotate(-45deg)}
${R} .btn .roll{position:relative;z-index:1}
${R} .btn.light{background:#fff;color:${INK}}
/* header */
${R} .hd{position:relative;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:22px clamp(18px,4cqi,56px)}
${R} .logo{font:600 21px/1 "Inter Tight",${STACK.sans};letter-spacing:-.03em}
${R} .logo span{color:var(--accInk)}
${R} .hd nav{display:flex;gap:28px;font-size:15px;color:${BODY}}
${R} .hd nav a{transition:color .3s}
${R} .hd nav a:is(:hover,:focus-visible){color:${INK}}
/* hero */
${R} .hero{padding:0 clamp(18px,4cqi,56px)}
${R} .htop{display:grid;grid-template-columns:1.3fr .7fr;gap:clamp(20px,4cqi,60px);align-items:end;padding:clamp(20px,4cqi,50px) 0 clamp(24px,3cqi,40px)}
${R} .hero h1{font:400 clamp(48px,7.4cqi,124px)/.94 "Inter Tight",${STACK.sans};letter-spacing:-.055em;text-wrap:balance}
${R} .hero h1 .em{color:var(--accInk);font-style:normal}
${R}.anim .hero h1 .wi{transform:translateY(110%);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:calc(.5s + var(--i) * 65ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .htop p{color:${BODY};font-size:17px;max-width:38ch}
${R} .htop .btn{margin-top:22px}
${R} .frame{position:relative;height:clamp(360px,52cqi,720px);border-radius:24px;overflow:hidden;background:#e2ddd4}
${R} .frame img{width:100%;height:100%;object-fit:cover;object-position:50% 60%}
${R}.anim .frame{clip-path:inset(-20% -6% -20% -6% round 0);transition:clip-path 1.6s cubic-bezier(.7,0,.15,1) .2s}
${R}.anim .frame img{transform:scale(1.2);transition:transform 2.2s cubic-bezier(.2,.7,.1,1) .2s}
${R}.anim.is-in .frame{clip-path:inset(0 0 0 0 round 24px)}
${R}.anim.is-in .frame img{transform:none}
${R} .frame .chip{position:absolute;left:20px;bottom:20px;padding:12px 16px;border-radius:14px;background:rgba(255,255,255,.92);font-size:14px;color:${INK}}
${R} .frame .chip b{display:block;font-weight:600}
${R} .late{transition:opacity .8s ease 1.4s}
${R}.anim:not(.is-in) .late{opacity:0}
/* strip */
${R} .strip{padding:26px 0;color:${BODY}}
${R} .strip span{display:inline-flex;align-items:center;gap:30px;padding-right:30px;font-size:20px;white-space:nowrap}
${R} .strip span::after{content:"";width:9px;height:9px;border-radius:50%;border:2px solid ${SAND}}
/* category words with a photo opening inside the line */
${R} .cats{padding:clamp(60px,8cqi,110px) 0}
${R} .cw a{display:flex;align-items:center;gap:.18em;padding:6px 0;border-bottom:1px solid #e2ddd4;font:400 clamp(56px,10.5cqi,170px)/1 "Inter Tight",${STACK.sans};letter-spacing:-.06em;color:${INK};transition:color .4s}
${R} .cw .pic{flex:none;width:0;height:.72em;border-radius:999px;overflow:hidden;transition:width .7s cubic-bezier(.7,0,.2,1)}
${R} .cw .pic img{width:2.2em;height:100%;max-width:none;object-fit:cover}
${R} .cw small{margin-left:auto;font:400 15px/1 "Inter Tight",${STACK.sans};letter-spacing:0;color:${BODY}}
${R} .cw a:is(:hover,:focus-visible) .pic{width:2.2em}
${R} .cw a:is(:hover,:focus-visible){color:var(--accInk)}
/* bestsellers */
${R} .best{padding-bottom:clamp(70px,9cqi,120px)}
${R} .bgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,1.6cqi,20px)}
${R} .pc{display:block}
${R} .pc .im{position:relative;aspect-ratio:4/5;border-radius:18px;overflow:hidden;background:#ebe7df}
${R} .pc img{width:100%;height:100%;object-fit:cover;transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}
${R} .pc .bar{position:absolute;left:10px;right:10px;bottom:10px;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.94);font-size:14px;transform:translateY(130%);transition:transform .55s cubic-bezier(.2,.9,.25,1.2)}
${R} .pc .bar b{font-weight:600;color:var(--accInk)}
${R} .pc h3{margin-top:12px;font:500 17px/1.2 "Inter Tight",${STACK.sans}}
${R} .pc p{font-size:14px;color:${BODY}}
${R} .pc:is(:hover,:focus-visible) img{transform:scale(1.07)}
${R} .pc:is(:hover,:focus-visible) .bar{transform:none}
${R}.anim .pc .im{clip-path:inset(100% 0 0 0 round 18px);transition:clip-path 1s cubic-bezier(.7,0,.2,1);transition-delay:calc(var(--d) * 90ms)}
${R}.anim .pc.in .im{clip-path:inset(0 0 0 0 round 18px)}
/* workshop */
${R} .shop{background:${INK};color:#f1ebe3;padding:clamp(80px,10cqi,130px) 0}
${R} .shop .tag{border-color:rgba(241,235,227,.2);color:rgba(241,235,227,.74)}
${R} .shop .tag b{color:${SAND}}
${R} .h2{font:400 clamp(38px,5cqi,78px)/1 "Inter Tight",${STACK.sans};letter-spacing:-.05em;max-width:18ch;text-wrap:balance}
${R} .h2 em{font-style:normal;color:var(--accInk)}
${R} .shop .h2 em{color:${SAND}}
${R} .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:clamp(30px,4cqi,56px)}
${R} .step figure{aspect-ratio:4/3;border-radius:16px;overflow:hidden}
${R} .step img{width:100%;height:100%;object-fit:cover;filter:sepia(.25);transition:filter .6s,transform 1s cubic-bezier(.2,.8,.2,1)}
${R} .step:hover img{filter:none;transform:scale(1.04)}
${R} .step h3{display:flex;gap:12px;margin-top:16px;font:500 22px/1 "Inter Tight",${STACK.sans}}
${R} .step h3 span{color:${SAND}}
${R} .step p{margin-top:8px;color:rgba(241,235,227,.76);font-size:15px}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:clamp(40px,5cqi,70px);padding-top:28px;border-top:1px solid rgba(241,235,227,.2)}
${R} .stats b{display:block;font:300 clamp(46px,5.4cqi,84px)/1 "Inter Tight",${STACK.sans};letter-spacing:-.05em;font-variant-numeric:tabular-nums}
${R} .stats span{color:rgba(241,235,227,.72);font-size:14px}
/* services */
${R} .svc{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(24px,5cqi,80px);padding:clamp(80px,10cqi,130px) 0}
${R} details{border-bottom:1px solid #e2ddd4}
${R} summary{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:24px 0;font:400 clamp(22px,2.4cqi,32px)/1.1 "Inter Tight",${STACK.sans};letter-spacing:-.03em;cursor:pointer;list-style:none}
${R} summary::-webkit-details-marker{display:none}
${R} summary::after{content:"";flex:none;width:34px;height:34px;border-radius:50%;background:#ebe7df url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 34 34'%3E%3Cpath d='M11 17h12M17 11v12' stroke='%23392615' stroke-width='1.6'/%3E%3C/svg%3E");transition:transform .45s cubic-bezier(.2,.9,.25,1.5),background-color .3s}
${R} details[open] summary::after{transform:rotate(45deg);background-color:${SAND}}
${R} details p{padding-bottom:24px;color:${BODY};max-width:52ch}
${R} .quote{margin-top:34px;padding:24px;border-radius:18px;background:#fff}
${R} .quote p{font-size:19px}
${R} .quote footer{margin-top:10px;font-size:14px;color:${BODY}}
/* visit */
${R} .visit{padding-bottom:clamp(80px,10cqi,130px)}
${R} .vbox{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4cqi,56px);padding:clamp(24px,4cqi,50px);border-radius:28px;background:#ebe5db}
${R} .vbox dl{display:grid;gap:14px;margin-top:22px}
${R} .vbox dt{font-size:13px;color:${BODY}}
${R} .vbox dd{font-size:19px}
${R} form{display:grid;gap:14px}
${R} label{display:grid;gap:6px;font-size:14px;color:${BODY}}
${R} input,${R} select{height:52px;padding:0 16px;border-radius:12px;border:1px solid #d6cfc3;background:#fff}
${R} input:focus-visible,${R} select:focus-visible{outline:2px solid var(--focus);outline-offset:1px}
${R} form .btn{justify-self:start}
${R} .note{min-height:1.4em;font-size:14px;color:${BODY}}
${R} .ft{padding:24px clamp(18px,4cqi,56px) 30px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;font-size:14px;color:${BODY};border-top:1px solid #e2ddd4}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${INK}}
/* price-tag cursor */
${R} .pt-ring{width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:radial-gradient(circle,${INK} 0 2px,transparent 2.5px),repeating-radial-gradient(circle,${SAND} 0 1.2px,transparent 1.2px 3px);box-shadow:0 0 0 1px ${INK}}
${R} .pt-tag{width:0;height:0}
${R} .pt-tag .str{position:absolute;left:-.5px;top:0;width:1px;height:26px;background:${INK}}
${R} .pt-tag .card{position:absolute;left:-36px;top:24px;width:72px;padding:12px 6px 8px;border-radius:6px 6px 10px 10px;background:#fff8ee;box-shadow:0 0 0 1px ${INK},0 10px 20px -10px rgba(57,38,21,.6);font:600 13px/1 "Inter Tight",${STACK.sans};text-align:center;color:${INK};transform:scale(0);transform-origin:50% -24px;transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .pt-tag .card::before{content:"";position:absolute;left:50%;top:4px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;box-shadow:0 0 0 1px ${INK}}
${R} .pt-tag .str{transform:scaleY(0);transform-origin:50% 0;transition:transform .3s}
${R} .wt-cur.on .pt-tag .card{transform:scale(1)}
${R} .wt-cur.on .pt-tag .str{transform:none}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .htop,${R} .svc,${R} .vbox{grid-template-columns:1fr}
  ${R} .bgrid{grid-template-columns:1fr 1fr}
  ${R} .steps{grid-template-columns:1fr}
  ${R} .pc .bar{transform:none}
}
@container (max-width:520px){
  ${R} .stats{grid-template-columns:1fr}
  ${R} .cw small{display:none}
  ${R} .hd .btn{display:none}
}
`;

const arrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Oak & Ember";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Shop the collection";
  const parts = name.split(/\s+/);
  const logo = parts.length > 1 ? `${esc(parts.slice(0, -1).join(" "))} <span>${esc(parts[parts.length - 1])}</span>` : esc(name);
  const body = `
<header class="hd">
<a class="logo" href="#fw-top" aria-label="${esc(name)}, back to top">${logo}</a>
<nav aria-label="Primary"><a href="#fw-cats">Collection</a><a href="#fw-best">Bestsellers</a><a href="#fw-shop">Workshop</a><a href="#fw-visit">Visit</a></nav>
<a class="btn light" href="#fw-visit" data-magnet>${roll("Visit the studio")}<i>${arrow}</i></a>
</header>
<section class="hero" id="fw-top" aria-labelledby="fw-h1">
<div class="htop"><h1 id="fw-h1">${split(o.headline || "Furniture made to be *lived with.*", 0)}</h1>
<div class="late"><p>${esc(o.intro)}</p><a class="btn" href="#fw-best" data-magnet>${roll(cta)}<i>${arrow}</i></a></div></div>
<figure class="frame"><img src="${img("8251544", 2000)}" alt="A solid wood sofa and side table in a bright living room" fetchpriority="high"><figcaption class="chip late"><b>Made in Bengaluru</b>Solid teak, finished by hand</figcaption></figure>
</section>
${marquee(["Solid teak", "Free delivery", "Made in Bengaluru", "5-year warranty", "Custom sizes", "EMI available"].map((t) => `<span>${t}</span>`).join(""), "strip", 40)}
<section class="wrap cats" id="fw-cats" aria-labelledby="fw-cats-h">
<p class="tag"><b>01</b><span id="fw-cats-h">What we make</span></p>
<ul class="cw">${CATS.map((c) => `<li><a href="#fw-best"><span class="pic" aria-hidden="true"><img src="${img(c.id, 500)}" alt="" loading="lazy"></span>${esc(c.n)}<small>${esc(c.count)}</small></a></li>`).join("")}</ul>
</section>
<section class="wrap best" id="fw-best" aria-labelledby="fw-best-h">
<p class="tag"><b>02</b><span id="fw-best-h">Bestsellers</span></p>
<ul class="bgrid">${BEST.map((b, i) => `<li><a class="pc" href="#fw-visit" data-in data-cur="tag" data-price="${esc(b.price)}" style="--d:${i}" aria-label="${esc(b.name)}, ${esc(b.price)}"><div class="im"><img src="${img(b.id, 900)}" alt="${esc(b.name)}: ${esc(b.text.toLowerCase())}" loading="lazy"><span class="bar"><span>Free delivery</span><b>${esc(b.price)}</b></span></div><h3>${esc(b.name)}</h3><p>${esc(b.text)}</p></a></li>`).join("")}</ul>
</section>
<section class="shop" id="fw-shop" aria-labelledby="fw-shop-h">
<div class="wrap">
<p class="tag"><b>03</b><span>The workshop</span></p>
<h2 class="h2" id="fw-shop-h">${emph("Honest wood. *Slow craft.*")}</h2>
<ol class="steps">${STEPS.map((s) => `<li class="step"><figure><img src="${img(s.id, 900)}" alt="" loading="lazy"></figure><h3><span>${s.n}</span>${esc(s.t)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
<dl class="stats"><div><dt class="sr">Pieces delivered</dt><dd><b data-count>8,000+</b><span aria-hidden="true">pieces delivered</span></dd></div><div><dt class="sr">Average rating</dt><dd><b data-count="120">4.8</b><span aria-hidden="true">average rating out of 5</span></dd></div><div><dt class="sr">Warranty</dt><dd><b data-count="240">5 yr</b><span aria-hidden="true">warranty on every joint</span></dd></div></dl>
</div>
</section>
<section class="wrap svc" aria-labelledby="fw-svc-h">
<div><p class="tag"><b>04</b><span>Services</span></p><h2 class="h2" id="fw-svc-h">${emph("Made for *your* room")}</h2>
<blockquote class="quote"><p>“The sofa is even better in person. The delivery team assembled it and took the packaging away.”</p><footer>Ananya R., Indiranagar</footer></blockquote></div>
<div>${SERVICES.map(([t, d], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(t)}</summary><p>${esc(d)}</p></details>`).join("")}</div>
</section>
<section class="wrap visit" id="fw-visit" aria-labelledby="fw-visit-h">
<div class="vbox">
<div><h2 class="h2" id="fw-visit-h">${emph("Sit on it *first*")}</h2>
<dl><div><dt>Studio</dt><dd>80 Feet Road, Koramangala, Bengaluru</dd></div><div><dt>Hours</dt><dd>Every day, 11 am to 9 pm</dd></div><div><dt>Phone</dt><dd>+91 98765 43210</dd></div></dl></div>
<form aria-label="Book a studio visit"><label>Name<input name="name" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label>Looking for<select name="piece"><option>A sofa</option><option>Dining set</option><option>Chairs</option><option>Something custom</option></select></label><button class="btn" type="submit" data-magnet>${roll("Book a visit")}<i>${arrow}</i></button><p class="note" data-note role="status"></p></form>
</div>
</section>
<footer class="ft"><span>${esc(name)} is a sample business. Products, prices and reviews are placeholders.</span><nav aria-label="Footer"><a href="#fw-cats">Collection</a><a href="#fw-shop">Workshop</a><a href="#fw-visit">Visit</a></nav></footer>`;
  return shell(o, "wt-fw", "", CSS(o.accent), "furniture-workshop-website.css", body, `<div class="pt-tag"><span class="str"></span><span class="card"></span></div><div class="pt-ring"></div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const ring = layer?.querySelector<HTMLElement>(".pt-ring");
  const tagEl = layer?.querySelector<HTMLElement>(".pt-tag");
  const card = tagEl?.querySelector<HTMLElement>(".card");
  // A pendulum: the tag hangs from the pointer and swings against its acceleration.
  let ang = 0;
  let vel = 0;
  let lastVx = 0;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!ring || !tagEl) return;
      ring.style.transform = `translate(${s.x}px,${s.y}px)`;
      // Damped pendulum, pivot at the pointer: theta'' = -(g/L) sin(theta) - c theta' + (a/L) cos(theta).
      const ax = dt ? (s.vx - lastVx) / dt : 0;
      lastVx = s.vx;
      const L = 60;
      const acc = -(2400 / L) * Math.sin(ang) - 5 * vel + (Math.max(-30000, Math.min(30000, ax)) / L) * Math.cos(ang);
      vel += acc * dt;
      ang = Math.max(-1.1, Math.min(1.1, ang + vel * dt));
      tagEl.style.transform = `translate(${s.x}px,${s.y + 6}px) rotate(${ang}rad)`;
    },
    (s) => {
      if (!layer || !card) return;
      const price = s.kind === "tag" ? s.target?.dataset.price ?? "" : "";
      if (price) card.textContent = price;
      layer.classList.toggle("on", Boolean(price));
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
