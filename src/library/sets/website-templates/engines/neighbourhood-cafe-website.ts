/**
 * Neighbourhood café website: a playful landing page for a fictional Chennai
 * coffee bar. Cocoa and butter, chunky blob type, sticker labels and tilted
 * menu cards that straighten when you reach for them. The hero cup drops in
 * like a sticker; the cursor leaves a trail of steam.
 */
import { baseCss, boot, cursor, emph, esc, inkOn, marquee, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["3775126", "12620633", "62428", "5419235", "15029060", "40461783", "5018373", "29795391", "26730484", "35667656"];

const CHOC = "#33241a";
const COCOA = "#5a4030";
const BUTTER = "#fff6a3";
const CREAM = "#fdf8e6";
const SAGE = "#cfdc8f";

const MENU = [
  { name: "Flat white", text: "Double shot, silky milk.", price: "₹220", id: "12620633", tilt: -3 },
  { name: "Cappuccino", text: "Cocoa dust, thick foam.", price: "₹210", id: "62428", tilt: 2.5 },
  { name: "Mocha", text: "House chocolate, espresso.", price: "₹250", id: "5419235", tilt: -1.5 },
  { name: "Matcha latte", text: "Ceremonial grade, oat milk.", price: "₹270", id: "15029060", tilt: 3 },
  { name: "Iced latte", text: "House espresso, cold milk.", price: "₹240", id: "40461783", tilt: -2.5 },
  { name: "Butter croissant", text: "Baked at six, gone by ten.", price: "₹180", id: "5018373", tilt: 2 },
];

const R = ".wt-cf";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--tom:${accent};--tomInk:${readable(accent, CREAM, 4.6)};--tomOnButter:${readable(accent, BUTTER, 4.6)};--onTom:${inkOn(accent, CHOC, "#ffffff")};--focus:${readable(accent, CREAM, 3.2)};background:${CREAM};color:${CHOC};font:400 17px/1.55 "Familjen Grotesk",${STACK.sans}}
${R} .blob{font-family:"Modak","Arial Rounded MT Bold",${STACK.sans};font-weight:400;line-height:.78;letter-spacing:.005em}
${R} .hand{font-family:"Darumadrop One","Comic Sans MS","Chalkboard SE",${STACK.sans};font-weight:400}
${R} .wrap{width:min(1240px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
/* buttons: chunky pill, presses down like a sticker, label rolls */
${R} .btn{display:inline-flex;align-items:center;gap:12px;padding:16px 26px;border-radius:999px;background:${CHOC};color:${CREAM};font:600 16px/1 "Familjen Grotesk",${STACK.sans};box-shadow:0 5px 0 ${COCOA};transform:translate(var(--mx,0),var(--my,0));transition:transform .4s cubic-bezier(.34,1.6,.5,1),box-shadow .25s,background .3s}
${R} .btn:is(:hover,:focus-visible){background:var(--tom);color:var(--onTom);box-shadow:0 8px 0 ${CHOC};transform:translate(var(--mx,0),calc(var(--my,0px) - 3px)) rotate(-2deg)}
${R} .btn:active{transform:translate(var(--mx,0),calc(var(--my,0px) + 4px));box-shadow:0 1px 0 ${CHOC}}
${R} .btn.light{background:${BUTTER};color:${CHOC};box-shadow:0 5px 0 ${CHOC}}
${R} .btn i{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:${BUTTER};color:${CHOC};font-style:normal;transition:transform .5s cubic-bezier(.34,1.6,.5,1)}
${R} .btn:is(:hover,:focus-visible) i{transform:rotate(-45deg)}
${R} .btn i svg{width:14px;height:14px}
/* header */
${R} .hd{position:absolute;z-index:6;top:16px;left:50%;transform:translateX(-50%);width:min(1100px,calc(100% - 32px));display:flex;justify-content:space-between;align-items:center;gap:14px;padding:8px 8px 8px 22px;border-radius:999px;background:${CREAM};box-shadow:0 3px 0 ${CHOC},0 0 0 2px ${CHOC}}
${R} .logo{font-size:34px;line-height:1;color:${CHOC}}
${R} .hd nav{display:flex;gap:6px}
${R} .hd nav a{padding:9px 14px;border-radius:999px;font-weight:600;font-size:15px;transition:background .25s,transform .4s cubic-bezier(.34,1.6,.5,1)}
${R} .hd nav a:is(:hover,:focus-visible){background:${SAGE};transform:rotate(-3deg)}
${R} .hd .btn{padding:12px 18px;font-size:15px;box-shadow:none}
/* hero */
${R} .hero{position:relative;min-height:max(640px,var(--vh,100svh));background:${BUTTER};overflow:hidden;display:grid;grid-template-columns:1.1fr .9fr;align-items:center;gap:clamp(20px,4cqi,60px);padding:clamp(110px,12cqi,140px) clamp(18px,5cqi,72px) clamp(50px,6cqi,80px)}
${R} .hero h1{font-family:"Modak","Arial Rounded MT Bold",${STACK.sans};font-weight:400;font-size:clamp(76px,10.6cqi,168px);line-height:.78;color:${CHOC};text-wrap:balance}
${R} .hero h1 .em{color:var(--tomOnButter);display:inline-block}
${R} .hero h1 .w{overflow:visible}
${R}.anim .hero h1 .wi{transform:scale(0) rotate(-14deg);transition:transform .8s cubic-bezier(.34,1.7,.5,1);transition-delay:calc(.35s + var(--i) * 110ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hero p{margin-top:22px;max-width:40ch;font-size:19px;color:${COCOA}}
${R} .hero .acts{display:flex;flex-wrap:wrap;gap:14px;margin-top:30px}
${R} .late{transition:opacity .6s ease 1.1s,transform .8s cubic-bezier(.34,1.6,.5,1) 1.1s}
${R}.anim:not(.is-in) .late{opacity:0;transform:translateY(20px)}
${R} .cup{position:relative;justify-self:center;width:min(480px,100%);aspect-ratio:1}
${R} .cup .disc{position:absolute;inset:0;border-radius:46% 54% 50% 50% / 52% 46% 54% 48%;overflow:hidden;background:${COCOA};box-shadow:0 0 0 6px ${CHOC},14px 16px 0 ${CHOC}}
${R} .cup img{width:100%;height:100%;object-fit:cover}
${R}.anim .cup .disc{transform:translateY(-120%) rotate(-20deg) scale(.7);transition:transform 1.1s cubic-bezier(.34,1.45,.5,1) .2s}
${R}.anim.is-in .cup .disc{transform:none}
${R} .stk{position:absolute;z-index:2;padding:10px 16px;border-radius:14px;font-size:22px;line-height:1;box-shadow:0 0 0 2px ${CHOC},4px 5px 0 ${CHOC};white-space:nowrap}
${R} .stk.a{left:-6%;top:12%;background:${SAGE};transform:rotate(-8deg)}
${R} .stk.b{right:-4%;bottom:14%;background:var(--tom);color:var(--onTom);transform:rotate(6deg)}
${R} .stk.c{right:6%;top:-2%;width:96px;height:96px;padding:0;display:grid;place-items:center;text-align:center;border-radius:50%;background:${CREAM};font-size:17px;line-height:1.05;transform:rotate(12deg)}
${R}.anim .stk{scale:0;transition:scale .6s cubic-bezier(.34,1.8,.5,1)}
${R}.anim .stk.a{transition-delay:1.25s}${R}.anim .stk.b{transition-delay:1.4s}${R}.anim .stk.c{transition-delay:1.55s}
${R}.anim.is-in .stk{scale:1}
/* strip */
${R} .strip{background:${CHOC};color:${BUTTER};padding:18px 0}
${R} .strip span{display:inline-flex;align-items:center;gap:30px;padding-right:30px;font-size:30px;line-height:1;white-space:nowrap}
${R} .strip span::after{content:"";width:16px;height:16px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;background:${SAGE}}
/* menu */
${R} .menu{padding:clamp(80px,10cqi,130px) 0}
${R} .mh{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:clamp(30px,4cqi,50px)}
${R} .h2{font-family:"Modak","Arial Rounded MT Bold",${STACK.sans};font-weight:400;font-size:clamp(60px,7.6cqi,116px);line-height:.8;color:${CHOC}}
${R} .h2 em{font-style:normal;color:var(--tomInk)}
${R} .mh p{max-width:34ch;color:${COCOA}}
${R} .mgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(18px,2.6cqi,34px)}
${R} .mc{display:block;padding:14px 14px 20px;border-radius:24px;background:#fff;box-shadow:0 0 0 2px ${CHOC},6px 7px 0 ${CHOC};transform:rotate(var(--t)) translate(var(--mx,0),var(--my,0));transition:transform .6s cubic-bezier(.34,1.6,.5,1),box-shadow .3s}
${R} .mc .im{aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:${BUTTER}}
${R} .mc img{width:100%;height:100%;object-fit:cover;transition:transform .9s cubic-bezier(.2,.8,.2,1)}
${R} .mc .row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:14px}
${R} .mc h3{font-size:30px;line-height:1}
${R} .mc .price{padding:4px 10px;border-radius:999px;background:${BUTTER};font-weight:700;font-size:15px;box-shadow:0 0 0 2px ${CHOC};transition:background .3s,transform .5s cubic-bezier(.34,1.8,.5,1)}
${R} .mc p{margin-top:6px;color:${COCOA};font-size:15px}
${R} .mc:is(:hover,:focus-visible){transform:rotate(0deg) translateY(-8px) scale(1.02);box-shadow:0 0 0 2px ${CHOC},10px 14px 0 ${CHOC}}
${R} .mc:is(:hover,:focus-visible) img{transform:scale(1.08) rotate(1deg)}
${R} .mc:is(:hover,:focus-visible) .price{background:var(--tom);color:var(--onTom);transform:rotate(-8deg) scale(1.1)}
${R}.anim .mc{opacity:0;transform:rotate(calc(var(--t) * 4)) translateY(40px) scale(.9);transition:transform .9s cubic-bezier(.34,1.5,.5,1),opacity .4s,box-shadow .3s;transition-delay:calc(var(--d) * 80ms)}
${R}.anim .mc.in{opacity:1;transform:rotate(var(--t))}
${R}.anim .mc.in:is(:hover,:focus-visible){transform:rotate(0deg) translateY(-8px) scale(1.02);transition-delay:0s}
/* roastery */
${R} .roast{background:${CHOC};color:${CREAM};padding:clamp(80px,10cqi,130px) 0}
${R} .rgrid{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(28px,6cqi,90px);align-items:center}
${R} .roast .h2{color:${BUTTER}}
${R} .roast .h2 em{color:${SAGE}}
${R} .roast p{margin-top:20px;color:rgba(253,248,230,.82);max-width:46ch}
${R} .bag{position:relative;aspect-ratio:4/5;border-radius:28px;overflow:hidden;transform:rotate(-3deg);box-shadow:0 0 0 3px ${BUTTER}}
${R} .bag img{width:100%;height:100%;object-fit:cover}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:36px}
${R} .stats div{padding:18px;border-radius:20px;background:${COCOA}}
${R} .stats b{display:block;font-family:"Modak","Arial Rounded MT Bold",${STACK.sans};font-weight:400;font-size:clamp(46px,5cqi,70px);line-height:.85;color:${BUTTER}}
${R} .stats span{font-size:14px;color:rgba(253,248,230,.8)}
/* space + quote */
${R} .space{position:relative;padding:clamp(80px,10cqi,130px) 0}
${R} .sp{display:grid;grid-template-columns:1.2fr .8fr;gap:clamp(24px,4cqi,56px);align-items:center}
${R} .sp figure{border-radius:32px;overflow:hidden;aspect-ratio:16/11;box-shadow:0 0 0 2px ${CHOC},8px 9px 0 ${CHOC}}
${R} .sp figure img{width:100%;height:100%;object-fit:cover}
${R}.anim .sp figure{clip-path:circle(0% at 50% 50%);transition:clip-path 1.2s cubic-bezier(.7,0,.2,1)}
${R}.anim .sp figure.in{clip-path:circle(75% at 50% 50%)}
${R} blockquote p{font-size:clamp(34px,3.6cqi,52px);line-height:1.02}
${R} blockquote footer{margin-top:16px;color:${COCOA}}
/* visit */
${R} .visit{background:${SAGE};padding:clamp(70px,9cqi,120px) 0}
${R} .vgrid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px);align-items:start}
${R} .visit dl{display:grid;gap:16px;margin-top:26px}
${R} .visit dt{font-size:14px;color:${COCOA}}
${R} .visit dd{font-size:28px;line-height:1.1}
${R} form{padding:26px;border-radius:28px;background:${CREAM};box-shadow:0 0 0 2px ${CHOC},8px 9px 0 ${CHOC};display:grid;gap:14px}
${R} form h3{font-size:34px;line-height:1}
${R} label{display:grid;gap:6px;font-size:14px;font-weight:600}
${R} input{height:52px;padding:0 16px;border-radius:14px;border:2px solid ${CHOC};background:#fff}
${R} input:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
${R} form .btn{justify-self:start}
${R} .note{min-height:1.4em;font-size:14px;color:${COCOA}}
${R} .ft{background:${CHOC};color:rgba(253,248,230,.78);padding:30px 0}
${R} .ft .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;font-size:14px}
${R} .ft .logo{color:${BUTTER};font-size:44px}
${R} .ft nav{display:flex;gap:18px}
${R} .ft a:is(:hover,:focus-visible){color:${BUTTER}}
/* steam cursor */
${R} .st-c{width:100%;height:100%;inset:0}
${R} .st-bean{width:14px;height:18px;margin:-9px 0 0 -7px;border-radius:50%;background:${COCOA};box-shadow:inset -3px 0 0 ${CHOC}}
${R} .st-bean::after{content:"";position:absolute;left:6px;top:3px;width:2px;height:12px;border-radius:2px;background:${BUTTER};transform:rotate(12deg)}
${R} .st-tag{padding:6px 12px;border-radius:999px;background:var(--tom);color:var(--onTom);font:400 18px/1 "Darumadrop One","Comic Sans MS",${STACK.sans};box-shadow:0 0 0 2px ${CHOC};opacity:0;transform-origin:0 0;transition:opacity .2s}
${R} .wt-cur.sip .st-tag{opacity:1}
@container (max-width:900px){
  ${R} .hero{grid-template-columns:1fr;text-align:left}
  ${R} .cup{width:min(380px,86%)}
  ${R} .hd nav{display:none}
  ${R} .mgrid{grid-template-columns:1fr 1fr}
  ${R} .rgrid,${R} .sp,${R} .vgrid{grid-template-columns:1fr}
  ${R} .bag{max-width:380px}
  ${R} .mh{flex-direction:column;align-items:start}
}
@container (max-width:520px){
  ${R} .mgrid{grid-template-columns:1fr}
  ${R} .stats{grid-template-columns:1fr}
  ${R} .hd .btn{display:none}
  ${R} .stk.a{left:0}
  ${R} .stk.b{right:0}
}
`;

const arrow = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Koki Coffee & Co.";
  const short = name.split(/\s+/)[0];
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "See the menu";
  const body = `
<header class="hd">
<a class="logo blob" href="#cf-top" aria-label="${esc(name)}, back to top">${esc(short.toLowerCase())}</a>
<nav aria-label="Primary"><a href="#cf-menu">Menu</a><a href="#cf-roastery">Roastery</a><a href="#cf-space">The space</a><a href="#cf-visit">Visit</a></nav>
<a class="btn" href="#cf-visit" data-magnet data-cur="sip" data-tag="hello!">${roll("Find us")}</a>
</header>
<section class="hero" id="cf-top" aria-labelledby="cf-h1">
<div>
<h1 id="cf-h1">${split(o.headline || "Good coffee. *Slow* mornings.", 0)}</h1>
<p class="late">${esc(o.intro)}</p>
<div class="acts late"><a class="btn" href="#cf-menu" data-magnet data-cur="sip" data-tag="yum">${roll(cta)}<i>${arrow}</i></a><a class="btn light" href="#cf-visit" data-magnet data-cur="sip" data-tag="come by">${roll("Open 7 am to 10 pm")}</a></div>
</div>
<div class="cup">
<div class="disc"><img src="${img("3775126", 1200)}" alt="A cup of coffee with latte art on a wooden café table" fetchpriority="high"></div>
<span class="stk a hand" aria-hidden="true">fresh roast every monday</span>
<span class="stk b hand" aria-hidden="true">no laptops? kidding.</span>
<span class="stk c hand" aria-hidden="true">since<br>2019</span>
</div>
</section>
${marquee(["Single-origin pour-overs", "Cold brew", "Fresh croissants", "Free wi-fi", "Pet friendly", "Besant Nagar"].map((t) => `<span class="hand">${t}</span>`).join(""), "strip", 34)}
<section class="wrap menu" id="cf-menu" aria-labelledby="cf-menu-h">
<div class="mh"><h2 class="h2" id="cf-menu-h">${emph("Today's *menu*")}</h2><p>Pulled from beans roasted this week. Milk from a dairy two streets away, oat on request.</p></div>
<ul class="mgrid">${MENU.map((m, i) => `<li><a class="mc" href="#cf-visit" data-in data-cur="sip" data-tag="${esc(m.price)}" style="--t:${m.tilt}deg;--d:${i}" aria-label="${esc(m.name)}, ${esc(m.price)}"><div class="im"><img src="${img(m.id, 800)}" alt="" loading="lazy"></div><div class="row"><h3 class="hand">${esc(m.name)}</h3><span class="price">${esc(m.price)}</span></div><p>${esc(m.text)}</p></a></li>`).join("")}</ul>
</section>
<section class="roast" id="cf-roastery" aria-labelledby="cf-roast-h" data-cur="dark">
<div class="wrap rgrid">
<figure class="bag"><img src="${img("29795391", 900)}" alt="A bag of house-roasted coffee beans on the café counter" loading="lazy"></figure>
<div><h2 class="h2" id="cf-roast-h">${emph("From the estate to *your cup*")}</h2>
<p>We buy directly from three family farms in Chikmagalur and roast in small batches every Monday, so every cup tastes like it should. Bags to take home are on the counter.</p>
<dl class="stats"><div><dt class="sr">Partner farms</dt><dd><b data-count>3</b><span aria-hidden="true">partner farms</span></dd></div><div><dt class="sr">Roast day</dt><dd><b>Mon</b><span aria-hidden="true">fresh roast day</span></dd></div><div><dt class="sr">Doors open</dt><dd><b data-count="200">7am</b><span aria-hidden="true">doors open daily</span></dd></div></dl></div>
</div>
</section>
<section class="wrap space" id="cf-space" aria-labelledby="cf-space-h">
<h2 class="sr" id="cf-space-h">The space</h2>
<div class="sp"><figure data-in><img src="${img("26730484", 1400)}" alt="The café interior with wooden tables and a sunny window seat" loading="lazy"></figure>
<blockquote><p class="hand">“My favourite place to work from. Great coffee, kind people, and they never rush you out.”</p><footer>Rahul S., Besant Nagar regular</footer></blockquote></div>
</section>
<section class="visit" id="cf-visit" aria-labelledby="cf-visit-h">
<div class="wrap vgrid">
<div><h2 class="h2" id="cf-visit-h">${emph("Come *sit* a while")}</h2>
<dl><div><dt>Where</dt><dd class="hand">2nd Avenue, Besant Nagar, Chennai</dd></div><div><dt>When</dt><dd class="hand">Every day, 7 am to 10 pm</dd></div><div><dt>Call</dt><dd class="hand">+91 98765 43210</dd></div></dl></div>
<form aria-labelledby="cf-form-h"><h3 class="hand" id="cf-form-h">Get the Monday roast note</h3><label>Email<input type="email" name="email" autocomplete="email" required></label><button class="btn" type="submit" data-magnet data-cur="sip" data-tag="yay">${roll("Send me the note")}<i>${arrow}</i></button><p class="note" data-note role="status"></p></form>
</div>
</section>
<footer class="ft"><div class="wrap"><span class="logo blob" aria-hidden="true">${esc(short.toLowerCase())}</span><span>${esc(name)} is a sample café. Prices and reviews are placeholders.</span><nav aria-label="Footer"><a href="#cf-menu">Menu</a><a href="#cf-roastery">Roastery</a><a href="#cf-visit">Visit</a></nav></div></footer>`;
  return shell(o, "wt-cf", "", CSS(o.accent), "neighbourhood-cafe-website.css", body, `<canvas class="st-c"></canvas><div class="st-bean"></div><div class="st-tag"></div>`);
}

interface Wisp {
  x: number;
  y: number;
  age: number;
  life: number;
  seed: number;
  w: number;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const canvas = layer?.querySelector<HTMLCanvasElement>("canvas");
  const bean = layer?.querySelector<HTMLElement>(".st-bean");
  const tag = layer?.querySelector<HTMLElement>(".st-tag");
  const g = canvas?.getContext("2d");
  const wisps: Wisp[] = [];
  let emit = 0;
  let dark = false;
  let tx = -100;
  let ty = -100;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!canvas || !g || !bean || !tag || !layer) return;
      const w = layer.offsetWidth;
      const h = layer.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      bean.style.transform = `translate(${s.x}px,${s.y}px) rotate(${Math.max(-30, Math.min(30, s.vx / 40))}deg)`;
      const k = Math.min(1, dt * 10);
      tx += (s.x + 18 - tx) * k;
      ty += (s.y + 14 - ty) * k;
      tag.style.transform = `translate(${tx}px,${ty}px) rotate(${-6 + Math.sin(s.time * 3) * 3}deg)`;
      // Steam: wisps leave the pointer, faster when it moves, and curl upwards as they fade.
      const speed = Math.hypot(s.vx, s.vy);
      emit += dt * (2.5 + Math.min(16, speed / 70));
      while (emit > 1) {
        emit -= 1;
        if (wisps.length < 60) wisps.push({ x: s.x + (Math.random() - 0.5) * 8, y: s.y - 8, age: 0, life: 1.1 + Math.random() * 0.9, seed: Math.random() * 10, w: 2 + Math.random() * 3 });
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      const ink = dark ? "253,248,230" : "90,64,48";
      for (let i = wisps.length - 1; i >= 0; i--) {
        const p = wisps[i];
        p.age += dt;
        if (p.age > p.life) {
          wisps.splice(i, 1);
          continue;
        }
        const t = p.age / p.life;
        const rise = t * 70;
        const a = (1 - t) * (t < 0.15 ? t / 0.15 : 1) * 0.34;
        g.strokeStyle = `rgba(${ink},${a.toFixed(3)})`;
        g.lineWidth = p.w * (1 + t * 2.2);
        g.beginPath();
        for (let j = 0; j <= 6; j++) {
          const yy = p.y - rise - j * 4;
          const xx = p.x + Math.sin(p.seed + j * 0.6 + p.age * 3) * (4 + t * 12);
          if (j === 0) g.moveTo(xx, yy);
          else g.lineTo(xx, yy);
        }
        g.stroke();
      }
    },
    (s) => {
      if (!layer || !tag) return;
      dark = Boolean(s.target?.closest("[data-cur='dark']")) || s.kind === "dark";
      const label = s.kind === "sip" ? s.target?.dataset.tag ?? "" : "";
      if (label) tag.textContent = label;
      layer.classList.toggle("sip", Boolean(label));
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
