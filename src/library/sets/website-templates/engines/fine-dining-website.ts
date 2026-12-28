/**
 * Fine dining website: a calm editorial landing page for a fictional modern
 * Indian restaurant. Bone paper, ink, sage and a saffron accent, Aboreto caps
 * over warm candle-lit photography. The hero opens like a door; menu rows reveal
 * their dish inside a round plate that follows a candle-flame cursor.
 */
import { alpha, baseCss, boot, cursor, emph, esc, inkOn, marquee, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["941861", "776538", "696218", "958545", "1395967", "24245839", "24186303", "20150680", "31815435", "7625056", "15014918"];

const INK = "#140b09";
const BONE = "#efece2";
const SAGE = "#5f7565";
const MUTED = "#6f625d";

const ROOMS = [
  { title: "Dinner", text: "Seven to eleven-thirty, Tuesday to Sunday. Plates to share, a long wine list and candles on every table.", id: "776538", alt: "Pendant lamps glowing over the dining room" },
  { title: "Weekend brunch", text: "Live counters, bottomless chai and the dishes our chef grew up eating on Sunday mornings in Lucknow.", id: "958545", alt: "Indian dishes shared across a table" },
  { title: "Chef's table", text: "Eight courses, eight seats, every Friday. You sit at the pass and the chef cooks, explains and pours.", id: "696218", alt: "Guests raising their glasses at dinner" },
];

const MENU = [
  { name: "Saffron prawns", text: "Kokum butter, curry leaf crumb", price: "₹780", id: "24245839" },
  { name: "Galouti on toast", text: "Smoked lamb, mint, onion pickle", price: "₹690", id: "24186303" },
  { name: "Lamb shank nihari", text: "Twelve-hour braise, sheermal", price: "₹950", id: "20150680" },
  { name: "Garden thali", text: "Seasonal greens, dal, pickles", price: "₹620", id: "31815435" },
  { name: "Old Delhi butter chicken", text: "Charred tikka, tomato makhani", price: "₹720", id: "7625056" },
  { name: "Warm gulab jamun", text: "Rose syrup, pistachio, kulfi", price: "₹380", id: "15014918" },
];

const R = ".wt-fd";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--saf:${accent};--safInk:${readable(accent, BONE, 4.6)};--safDk:${readable(accent, INK, 4.6)};--onSaf:${inkOn(accent, INK, "#ffffff")};--focus:${readable(accent, BONE, 3.2)};background:${BONE};color:${INK};font:400 16px/1.65 "Manrope",${STACK.sans}}
${R} .cap{font-family:"Aboreto","Copperplate","Trajan Pro",${STACK.serif};font-weight:400;text-transform:uppercase;letter-spacing:.06em}
${R} .wrap{width:min(1240px,100% - 2 * clamp(20px,4cqi,56px));margin-inline:auto}
${R} .lbl{display:inline-flex;align-items:center;gap:10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${MUTED}}
${R} .lbl svg{width:14px;height:22px;color:var(--safInk)}
/* buttons: pill with a label roll and a saffron dot that grows into the fill */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:15px 24px 15px 20px;border-radius:999px;background:${INK};color:${BONE};font:500 13px/1 "Manrope",${STACK.sans};letter-spacing:.14em;text-transform:uppercase;overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .55s cubic-bezier(.2,.9,.25,1.3),color .35s}
${R} .btn::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--saf);transition:transform .7s cubic-bezier(.7,0,.2,1);transform-origin:center}
${R} .btn:is(:hover,:focus-visible){color:var(--onSaf)}
${R} .btn:is(:hover,:focus-visible)::before{transform:scale(60)}
${R} .btn .roll{position:relative;z-index:1}
${R} .btn::before{position:relative;z-index:0}
${R} .btn.light{background:${BONE};color:${INK}}
/* header */
${R} .hd{position:absolute;z-index:6;inset:0 0 auto;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding:24px clamp(20px,4cqi,56px);color:${BONE}}
${R} .hd nav{display:flex;gap:26px;font-size:12px;letter-spacing:.14em;text-transform:uppercase}
${R} .hd nav a{position:relative;padding:4px 0;opacity:.86}
${R} .hd nav a:is(:hover,:focus-visible){opacity:1}
${R} .hd nav a::after{content:"";position:absolute;left:50%;bottom:-4px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--saf);transform:scale(0);transition:transform .35s cubic-bezier(.2,.9,.25,1.6)}
${R} .hd nav a:is(:hover,:focus-visible)::after{transform:none}
${R} .logo{display:flex;align-items:center;gap:10px;font-size:18px}
${R} .logo svg{width:16px;height:26px}
${R} .hd .btn{justify-self:end;background:rgba(239,236,226,.14);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:inset 0 0 0 1px rgba(239,236,226,.4)}
/* hero: opens like a door */
${R} .hero{position:relative;height:max(580px,var(--vh,100svh));background:${INK};color:${BONE};overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;padding:0 20px clamp(40px,6cqi,80px)}
${R} .hero .door{position:absolute;inset:0}
${R} .hero .door img{width:100%;height:100%;object-fit:cover}
${R} .hero .door::after{content:"";position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 40%,rgba(20,11,9,.15),rgba(20,11,9,.7)),linear-gradient(0deg,rgba(20,11,9,.85),transparent 50%)}
${R}.anim .hero .door{clip-path:inset(0 47% 0 47%);transition:clip-path 1.8s cubic-bezier(.7,0,.15,1) .3s}
${R}.anim .hero .door img{transform:scale(1.25);transition:transform 2.6s cubic-bezier(.2,.7,.1,1) .3s}
${R}.anim.is-in .hero .door{clip-path:inset(0 0 0 0)}
${R}.anim.is-in .hero .door img{transform:none}
${R} .hero>*:not(.door){position:relative;z-index:2}
${R} .hero h1{font:400 clamp(40px,6.4cqi,100px)/1.02 "Aboreto",${STACK.serif};text-transform:uppercase;letter-spacing:.04em;max-width:16ch}
${R} .hero h1 .em{color:#f2c58a}
${R} .hero h1 .w{overflow:visible}
${R}.anim .hero h1 .wi{opacity:0;letter-spacing:.5em;filter:blur(8px);transition:opacity 1.2s ease,letter-spacing 1.8s cubic-bezier(.16,1,.3,1),filter 1.2s ease;transition-delay:calc(1.4s + var(--i) * 110ms)}
${R}.anim.is-in .hero h1 .wi{opacity:1;letter-spacing:0;filter:none}
${R} .hero p{max-width:46ch;margin-top:20px;color:rgba(239,236,226,.84)}
${R} .hero .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:28px}
${R} .late{transition:opacity 1s ease 2.2s}
${R}.anim:not(.is-in) .late{opacity:0}
/* statement */
${R} .state{background:${SAGE};color:${BONE};padding:clamp(80px,11cqi,150px) 0;text-align:center}
${R} .state p{max-width:30ch;margin:0 auto;font:400 clamp(26px,3.3cqi,46px)/1.25 "Aboreto",${STACK.serif};text-transform:uppercase;letter-spacing:.03em;text-wrap:balance}
${R} .state .lbl{color:rgba(239,236,226,.86);margin-bottom:24px}
${R} .state .lbl svg{color:${BONE}}
/* rooms */
${R} .rooms{padding:clamp(80px,10cqi,140px) 0;display:grid;gap:clamp(60px,8cqi,120px)}
${R} .room{display:grid;grid-template-columns:1.2fr .8fr;gap:clamp(24px,5cqi,80px);align-items:center}
${R} .room:nth-child(even){grid-template-columns:.8fr 1.2fr}
${R} .room:nth-child(even) figure{order:2}
${R} .room figure{aspect-ratio:5/4;overflow:hidden;border-radius:4px;background:#d9d4c6}
${R} .room img{width:100%;height:100%;object-fit:cover;transition:transform 1.6s cubic-bezier(.2,.8,.2,1)}
${R} .room:hover img{transform:scale(1.04)}
${R}.anim .room figure{clip-path:inset(0 50% 0 50%);transition:clip-path 1.4s cubic-bezier(.7,0,.15,1)}
${R}.anim .room figure.in{clip-path:inset(0)}
${R} .room h2{font:400 clamp(32px,3.8cqi,56px)/1.05 "Aboreto",${STACK.serif};text-transform:uppercase;letter-spacing:.03em}
${R} .room p{margin-top:16px;color:${MUTED};max-width:40ch}
${R} .room a{display:inline-flex;margin-top:22px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid var(--safInk);padding-bottom:4px;color:var(--safInk)}
/* menu marquee + list */
${R} .mq-menu{padding:20px 0;border-block:1px solid #d9d4c6}
${R} .mq-menu span{padding-right:60px;font:400 clamp(60px,9cqi,140px)/1 "Aboreto",${STACK.serif};text-transform:uppercase;color:transparent;-webkit-text-stroke:1px ${INK};white-space:nowrap}
${R} .mq-menu span:nth-child(even){color:${INK};-webkit-text-stroke:0}
${R} .menu{padding:clamp(70px,9cqi,120px) 0}
${R} .mlist{display:grid;grid-template-columns:1fr 1fr;column-gap:clamp(30px,6cqi,90px)}
${R} .mi{position:relative;display:grid;grid-template-columns:1fr auto;gap:4px 20px;padding:24px 0;border-bottom:1px solid #d9d4c6;transition:padding .5s cubic-bezier(.2,.8,.2,1)}
${R} .mi h3{font:400 clamp(20px,2cqi,26px)/1.2 "Aboreto",${STACK.serif};text-transform:uppercase;letter-spacing:.03em}
${R} .mi b{font-weight:500;color:var(--safInk)}
${R} .mi p{grid-column:1/-1;color:${MUTED};font-size:15px}
${R} .mi .th{display:none}
${R} .mi:hover{padding-left:14px}
${R}:not(.cur-on) .mi{grid-template-columns:64px 1fr auto}
${R}:not(.cur-on) .mi .th{display:block;grid-row:span 2;width:64px;height:64px;border-radius:50%;object-fit:cover}
${R}:not(.cur-on) .mi p{grid-column:2/-1}
${R} .menu .acts{margin-top:34px;text-align:center}
/* full-bleed */
${R} .bleed{position:relative;min-height:clamp(420px,52cqi,720px);display:grid;place-items:center;overflow:hidden;color:${BONE};text-align:center;padding:60px 20px}
${R} .bleed img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
${R} .bleed::after{content:"";position:absolute;inset:0;background:rgba(20,11,9,.55)}
${R} .bleed blockquote{position:relative;z-index:1;width:min(900px,100%)}
${R} .bleed p{text-wrap:balance}
${R} .bleed p{font:400 clamp(28px,3.4cqi,48px)/1.2 "Aboreto",${STACK.serif};text-transform:uppercase;letter-spacing:.02em}
${R} .bleed footer{margin-top:18px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;opacity:.86}
/* about stats */
${R} .about{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px);padding:clamp(80px,10cqi,140px) 0}
${R} .about h2,${R} .h2{font:400 clamp(34px,4.2cqi,62px)/1.05 "Aboreto",${STACK.serif};text-transform:uppercase;letter-spacing:.03em}
${R} .h2 em,${R} .about h2 em{font-style:normal;color:var(--safInk)}
${R} .about p{color:${MUTED};max-width:46ch}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:34px}
${R} .stats b{display:block;font:400 clamp(34px,4cqi,56px)/1 "Aboreto",${STACK.serif};font-variant-numeric:tabular-nums}
${R} .stats span{font-size:13px;color:${MUTED}}
/* reserve */
${R} .res{background:${INK};color:${BONE};padding:clamp(80px,10cqi,130px) 0}
${R} .res .wrap{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px)}
${R} .res .h2 em{color:var(--safDk)}
${R} .res dl{display:grid;gap:14px;margin-top:26px;color:rgba(239,236,226,.82)}
${R} .res dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:rgba(239,236,226,.62)}
${R} form{display:grid;grid-template-columns:1fr 1fr;gap:16px}
${R} label{display:grid;gap:6px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:rgba(239,236,226,.7)}
${R} label.full{grid-column:1/-1}
${R} input,${R} select{height:50px;padding:0 2px;border:0;border-bottom:1px solid rgba(239,236,226,.3);background:transparent;color:${BONE};font-size:16px;letter-spacing:0;text-transform:none}
${R} select option{background:${INK}}
${R} input:focus-visible,${R} select:focus-visible{outline:none;border-bottom-color:var(--saf)}
${R} form .btn{grid-column:1/-1;justify-self:start;margin-top:8px}
${R} .note{grid-column:1/-1;min-height:1.4em;font-size:13px;color:rgba(239,236,226,.75)}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:26px clamp(20px,4cqi,56px);background:${INK};color:rgba(239,236,226,.66);font-size:13px;border-top:1px solid rgba(239,236,226,.12)}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${BONE}}
/* candle cursor */
${R} .cd-glow{width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,${alpha(accent, 0.32)},${alpha(accent, 0.1)} 40%,transparent 70%);mix-blend-mode:multiply}
${R} .wt-cur.dark .cd-glow{mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,196,120,.22),rgba(255,170,90,.07) 40%,transparent 70%)}
${R} .cd-flame{width:12px;height:20px;margin:-18px 0 0 -6px;border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:radial-gradient(circle at 50% 70%,#fff6d8 0 22%,#ffc35a 45%,${accent} 85%);box-shadow:0 0 14px 3px rgba(255,180,80,.45);transform-origin:50% 90%}
${R} .cd-plate{width:210px;height:210px;margin:-105px 0 0 -105px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 8px ${BONE},0 0 0 9px #d9d4c6,0 30px 50px -18px rgba(20,11,9,.55);transform:scale(0);transition:transform .55s cubic-bezier(.2,.9,.25,1.25)}
${R} .cd-plate img{width:100%;height:100%;object-fit:cover}
${R} .wt-cur.plate .cd-plate{transform:scale(1)}
${R} .wt-cur.plate .cd-flame{opacity:0}
@container (max-width:900px){
  ${R} .hd{grid-template-columns:1fr auto}
  ${R} .hd nav{display:none}
  ${R} .room,${R} .room:nth-child(even){grid-template-columns:1fr}
  ${R} .room:nth-child(even) figure{order:0}
  ${R} .mlist,${R} .about,${R} .res .wrap{grid-template-columns:1fr}
}
@container (max-width:520px){
  ${R} .hd .btn{display:none}
  ${R} form{grid-template-columns:1fr}
  ${R} .stats{gap:10px}
}
`;

const sprig = `<svg viewBox="0 0 60 100" aria-hidden="true" fill="currentColor"><path d="M30 98C31 72 30 42 30 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>${[[-1, 22], [1, 34], [-1, 46], [1, 58], [-1, 70]].map(([s, y]) => `<ellipse cx="${30 + s * 12}" cy="${y}" rx="12.5" ry="5.6" transform="rotate(${s * -34} ${30 + s * 12} ${y})"/>`).join("")}<ellipse cx="30" cy="10" rx="5.5" ry="10"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Saffron Table";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Reserve a table";
  const body = `
<header class="hd">
<nav aria-label="Primary"><a href="#fd-rooms">Dining</a><a href="#fd-menu">Menu</a><a href="#fd-story">Story</a></nav>
<a class="logo cap" href="#fd-top" aria-label="${esc(name)}, back to top">${sprig}${esc(name)}</a>
<a class="btn" href="#fd-reserve" data-magnet data-cur="link">${roll(cta)}</a>
</header>
<section class="hero" id="fd-top" aria-labelledby="fd-h1" data-cur="dark">
<div class="door"><img src="${img("941861", 2000)}" alt="A candle-lit dining room with warm bokeh" fetchpriority="high"></div>
<p class="lbl late" style="color:rgba(239,236,226,.8)">${esc(name)}, Jubilee Hills</p>
<h1 id="fd-h1">${split(o.headline || "Slow food, *bold* flavours.", 0)}</h1>
<p class="late">${esc(o.intro)}</p>
<div class="acts late"><a class="btn light" href="#fd-reserve" data-magnet data-cur="link">${roll(cta)}</a><a class="btn" href="#fd-menu" data-magnet data-cur="link" style="background:transparent;box-shadow:inset 0 0 0 1px rgba(239,236,226,.5)">${roll("See the menu")}</a></div>
</section>
<section class="state" aria-label="Our approach" data-cur="dark">
<p class="lbl">${sprig}Since 2019</p>
<p>Modern Indian plates built on recipes from three generations, with spices ground fresh every morning.</p>
</section>
<section class="wrap rooms" id="fd-rooms" aria-label="Ways to dine">${ROOMS.map((r) => `<article class="room"><figure data-in><img src="${img(r.id, 1400)}" alt="${esc(r.alt)}" loading="lazy"></figure><div><h2>${esc(r.title)}</h2><p>${esc(r.text)}</p><a href="#fd-reserve">Book ${esc(r.title.toLowerCase())}</a></div></article>`).join("")}</section>
${marquee(["Our menu", "Our menu", "Our menu", "Our menu"].map((t) => `<span>${t}</span>`).join(""), "mq-menu", 40)}
<section class="wrap menu" id="fd-menu" aria-labelledby="fd-menu-h">
<h2 class="sr" id="fd-menu-h">Menu</h2>
<ul class="mlist">${MENU.map((m) => `<li class="mi" data-cur="plate" data-img="${img(m.id, 600)}"><img class="th" src="${img(m.id, 300)}" alt="" loading="lazy"><h3>${esc(m.name)}</h3><b>${esc(m.price)}</b><p>${esc(m.text)}</p></li>`).join("")}</ul>
<div class="acts"><a class="btn" href="#fd-reserve" data-magnet data-cur="link">${roll("Book the tasting menu")}</a></div>
</section>
<section class="bleed" aria-label="A guest review" data-cur="dark"><img src="${img("1395967", 2000)}" alt="" loading="lazy"><blockquote><p>The nihari alone is worth the drive across town. Service was warm without hovering.</p><footer>Food critic, Deccan Weekly</footer></blockquote></section>
<section class="wrap about" id="fd-story" aria-labelledby="fd-story-h">
<h2 id="fd-story-h">${emph("Recipes from *three generations*")}</h2>
<div><p>Our chef cooks the dishes her grandmother made in Lucknow, plated for today. Spices are ground every morning, breads are baked to order and nothing comes out of a packet.</p>
<dl class="stats"><div><dt class="sr">Opened</dt><dd><b>2019</b><span aria-hidden="true">opened our doors</span></dd></div><div><dt class="sr">Rating</dt><dd><b data-count>4.7</b><span aria-hidden="true">guest rating out of 5</span></dd></div><div><dt class="sr">Chef's table</dt><dd><b data-count="160">8</b><span aria-hidden="true">seats at the chef's table</span></dd></div></dl></div>
</section>
<section class="res" id="fd-reserve" aria-labelledby="fd-res-h" data-cur="dark">
<div class="wrap">
<div><h2 class="h2" id="fd-res-h">${emph("Reserve *your evening*")}</h2>
<dl><div><dt>Address</dt><dd>Road No. 10, Jubilee Hills, Hyderabad</dd></div><div><dt>Hours</dt><dd>Tuesday to Sunday, 12 to 3:30 pm and 7 to 11:30 pm</dd></div><div><dt>Phone</dt><dd>+91 98765 43210</dd></div></dl></div>
<form aria-label="Table reservation">
<label class="full">Name<input name="name" autocomplete="name" required></label>
<label>Date<input name="date" type="date" required></label>
<label>Guests<select name="guests"><option>2 guests</option><option>4 guests</option><option>6 guests</option><option>Chef's table (8)</option></select></label>
<button class="btn light" type="submit" data-magnet data-cur="link">${roll("Request the table")}</button>
<p class="note" data-note role="status"></p>
</form>
</div>
</section>
<footer class="ft"><span>${esc(name)} is a sample restaurant. Dishes, prices and reviews are placeholders.</span><nav aria-label="Footer"><a href="#fd-menu">Menu</a><a href="#fd-rooms">Dining</a><a href="#fd-reserve">Reserve</a></nav></footer>`;
  return shell(o, "wt-fd", "", CSS(o.accent), "fine-dining-website.css", body, `<div class="cd-glow"></div><div class="cd-plate"><img alt=""></div><div class="cd-flame"></div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const glow = layer?.querySelector<HTMLElement>(".cd-glow");
  const flame = layer?.querySelector<HTMLElement>(".cd-flame");
  const plate = layer?.querySelector<HTMLElement>(".cd-plate");
  const plateImg = plate?.querySelector("img");
  let gx = -200;
  let gy = -200;
  let px2 = -200;
  let py2 = -200;
  let lean = 0;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!glow || !flame || !plate) return;
      const kg = Math.min(1, dt * 5);
      gx += (s.x - gx) * kg;
      gy += (s.y - gy) * kg;
      // A candle: the glow trails slowly; the flame flickers and leans against the motion.
      const flick = 1 + Math.sin(s.time * 23) * 0.04 + Math.sin(s.time * 37 + 1) * 0.03;
      glow.style.transform = `translate(${gx}px,${gy}px) scale(${flick.toFixed(3)})`;
      lean += (Math.max(-35, Math.min(35, -s.vx / 30)) - lean) * Math.min(1, dt * 8);
      flame.style.transform = `translate(${s.x}px,${s.y}px) rotate(${lean.toFixed(1)}deg) scale(${(1 + Math.sin(s.time * 19) * 0.08).toFixed(3)},${flick.toFixed(3)})`;
      const kp = Math.min(1, dt * 11);
      px2 += (s.x - px2) * kp;
      py2 += (s.y - py2) * kp;
      plate.style.translate = `${px2 + 150}px ${py2}px`;
    },
    (s) => {
      if (!layer || !plateImg) return;
      const isPlate = s.kind === "plate";
      if (isPlate && s.target?.dataset.img) plateImg.src = s.target.dataset.img;
      layer.classList.toggle("plate", isPlate);
      layer.classList.toggle("dark", Boolean(s.target?.closest("[data-cur='dark']")));
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
