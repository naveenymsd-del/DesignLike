/**
 * Family clinic website: a calm "care network" landing page for a fictional
 * Pune clinic. Light grey page, rounded dark panels, a slowly drifting liquid
 * blue hero, bracketed headlines, mono labels and dot-matrix numerals that roll
 * up. Department photos are duotone until you hover them. The cursor is a
 * heartbeat pulse that turns into a medical cross over anything you can press.
 */
import { alpha, baseCss, boot, cursor, emph, esc, inkOn, mixHex, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["37695696", "18870282", "7108334", "3735786", "4506112", "32160036"];

const PAGE = "#e3e4e6";
const CARD = "#f2f3f5";
const INK = "#16181c";
const PANEL = "#1d2025";
const MUTED = "#555a62";
const SKY = "#8fc4f2";

const DEPTS = [
  { name: "General medicine", text: "Fevers, infections, BP, diabetes and follow-ups.", price: "₹500", id: "18870282" },
  { name: "Heart and BP clinic", text: "ECG, BP tracking and cardiac risk checks.", price: "₹700", id: "7108334" },
  { name: "Full body check-up", text: "60+ tests with a doctor review included.", price: "₹2,499", id: "3735786" },
  { name: "Elder and physio care", text: "Home visits, mobility and pain care.", price: "From ₹800", id: "4506112" },
];

const PACKS = [
  { name: "Essential", price: "₹1,499", pts: ["35 tests", "Doctor review", "Report in 24 h"] },
  { name: "Complete", price: "₹2,499", pts: ["60+ tests", "ECG and doctor review", "Diet advice"], best: true },
  { name: "Senior", price: "₹3,999", pts: ["75 tests", "Bone and heart panel", "Home sample pickup"] },
];

const STEPS = [
  ["Pick a time", "Same-day slots from 8 am. Choose a doctor or the first available."],
  ["See your doctor", "Thirty minutes, not five. The same doctor every visit, with your history open."],
  ["Results on WhatsApp", "Reports in 24 hours, and a call back if anything needs a second look."],
];

const R = ".wt-cl";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--blue:${accent};--blueInk:${readable(accent, CARD, 4.8)};--onBlue:${inkOn(accent, INK, "#ffffff")};--deep:${mixHex(accent, "#06121f", 0.55)};--focus:${readable(accent, PAGE, 3.4)};background:${PAGE};color:${INK};font:400 16px/1.6 "Inter",${STACK.sans}}
${R} .mono{font:500 11.5px/1.3 "Geist Mono",${STACK.mono};letter-spacing:.08em;text-transform:uppercase}
${R} .sq{display:inline-block;width:6px;height:6px;margin-right:9px;background:var(--blue);vertical-align:1px}
${R} .dot{font-family:"Doto",${STACK.mono};font-weight:800}
${R} .wrap{width:min(1280px,100% - 2 * clamp(14px,3cqi,40px));margin-inline:auto}
${R} .h2{font:350 clamp(36px,4.2cqi,60px)/1.04 "Inter",${STACK.sans};letter-spacing:-.045em;text-wrap:balance}
${R} .h2 em{font-style:normal;color:var(--blueInk)}
${R} .h2 .br{color:#8d939c;font-weight:300}
/* buttons: ink pill turns blue from the centre out, label rolls; arrow square nudges */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:14px;padding:6px 6px 6px 20px;border-radius:10px;background:${INK};color:#f2f4f7;font:500 15px/1 "Inter",${STACK.sans};overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .45s cubic-bezier(.2,.9,.25,1.4),color .3s}
${R} .btn::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--blue);clip-path:inset(50% 50% round 10px);transition:clip-path .5s cubic-bezier(.7,0,.2,1)}
${R} .btn:is(:hover,:focus-visible){color:var(--onBlue)}
${R} .btn:is(:hover,:focus-visible)::before{clip-path:inset(0 round 10px)}
${R} .btn i{display:grid;place-items:center;width:36px;height:36px;border-radius:7px;background:rgba(255,255,255,.12)}
${R} .btn i svg{width:15px;height:15px;transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .btn:is(:hover,:focus-visible) i svg{transform:translate(2px,-2px)}
${R} .btn.light{background:#f2f4f7;color:${INK}}
${R} .btn.light i{background:rgba(22,24,28,.08)}
/* header */
${R} .hd{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:16px clamp(14px,3cqi,40px)}
${R} .logo{display:flex;align-items:center;gap:10px;font-weight:600;font-size:17px;letter-spacing:-.02em}
${R} .logo svg{width:30px;height:20px}
${R} .hd nav{display:flex;gap:24px;font-size:14px;color:${MUTED}}
${R} .hd nav a{position:relative;padding:4px 0}
${R} .hd nav a::before{content:"[";position:absolute;left:-10px;opacity:0;transition:opacity .25s,transform .35s;transform:translateX(4px)}
${R} .hd nav a::after{content:"]";position:absolute;right:-10px;opacity:0;transition:opacity .25s,transform .35s;transform:translateX(-4px)}
${R} .hd nav a:is(:hover,:focus-visible){color:${INK}}
${R} .hd nav a:is(:hover,:focus-visible)::before,${R} .hd nav a:is(:hover,:focus-visible)::after{opacity:1;transform:none}
/* hero: drifting liquid blue panel */
${R} .hero{position:relative;margin:0 clamp(8px,1.4cqi,20px);min-height:max(560px,calc(var(--vh,100svh) - 80px));border-radius:24px;overflow:hidden;color:#f2f4f7;background:var(--deep);display:grid;grid-template-columns:1.2fr .8fr;gap:clamp(20px,4cqi,60px);align-items:end;padding:clamp(28px,4cqi,56px)}
${R} .liquid{position:absolute;inset:-30%;background:radial-gradient(40% 32% at 30% 40%,${alpha(accent, 0.95)},transparent 70%),radial-gradient(36% 30% at 70% 60%,${alpha(SKY, 0.75)},transparent 70%),radial-gradient(30% 26% at 55% 25%,rgba(211,231,248,.6),transparent 70%),radial-gradient(50% 40% at 20% 85%,${alpha(accent, 0.7)},transparent 70%);filter:blur(30px) saturate(1.1);animation:cl-drift 24s ease-in-out infinite alternate;animation-play-state:paused}
${R} .liquid.run{animation-play-state:running}
@keyframes cl-drift{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(4%,-3%) rotate(8deg) scale(1.06)}100%{transform:translate(-3%,4%) rotate(-6deg) scale(.98)}}
${R} .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,18,31,.78),rgba(6,18,31,.15) 60%),radial-gradient(rgba(255,255,255,.08) 1px,transparent 1.2px) 0 0/6px 6px}
${R} .hero>*:not(.liquid){position:relative;z-index:2}
${R} .hero h1{font:300 clamp(46px,6.6cqi,108px)/.98 "Inter",${STACK.sans};letter-spacing:-.055em;text-wrap:balance}
${R} .hero h1 .em{color:${SKY}}
${R}.anim .hero h1 .wi{transform:translateY(105%);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:calc(.3s + var(--i) * 70ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hero p{max-width:44ch;margin-top:20px;color:rgba(242,244,247,.86);font-size:17px}
${R} .hero .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
${R} .hero .mono.tag{color:rgba(242,244,247,.8);margin-bottom:22px}
${R} .hero .mono.tag .sq{background:${SKY}}
${R} .hstats{display:grid;gap:10px}
${R} .hstats div{padding:16px 18px;border-radius:14px;background:rgba(255,255,255,.08);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
${R} .hstats b{display:block;font-family:"Doto",${STACK.mono};font-weight:800;font-size:clamp(40px,4.6cqi,64px);line-height:1;color:#fff}
${R} .hstats .mono{color:rgba(242,244,247,.78)}
${R} .late{transition:opacity .8s ease 1s,transform .9s cubic-bezier(.2,.8,.2,1) 1s}
${R}.anim:not(.is-in) .late{opacity:0;transform:translateY(14px)}
/* approach */
${R} .appr{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,4cqi,60px);align-items:center;padding:clamp(70px,9cqi,120px) 0}
${R} .appr figure{position:relative;aspect-ratio:5/4;border-radius:20px;overflow:hidden}
${R} .appr img{width:100%;height:100%;object-fit:cover}
${R} .appr figcaption{position:absolute;left:14px;bottom:14px;padding:8px 12px;border-radius:6px;background:rgba(22,24,28,.9);color:#f2f4f7}
${R} .appr p.lead{margin-top:18px;color:${MUTED};font-size:17px;max-width:46ch}
${R} .corners{position:relative;padding:20px}
${R} .corners::before,${R} .corners::after{content:"";position:absolute;width:18px;height:18px;border:1.5px solid ${INK}}
${R} .corners::before{left:0;top:0;border-right:0;border-bottom:0}
${R} .corners::after{right:0;bottom:0;border-left:0;border-top:0}
/* departments: duotone until hover */
${R} .dept{padding-bottom:clamp(70px,9cqi,120px)}
${R} .dgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:clamp(26px,3cqi,40px)}
${R} .dc{position:relative;display:block;aspect-ratio:3/4;border-radius:18px;overflow:hidden;background:var(--deep);color:#fff}
${R} .dc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.1);mix-blend-mode:luminosity;opacity:.75;transition:filter .6s,opacity .6s,transform 1s cubic-bezier(.2,.8,.2,1),mix-blend-mode 0s .3s}
${R} .dc::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,rgba(6,18,31,.88),rgba(6,18,31,0) 55%)}
${R} .dc .tx{position:absolute;z-index:2;left:16px;right:16px;bottom:16px}
${R} .dc .mono{color:${SKY}}
${R} .dc h3{margin-top:8px;font:400 22px/1.1 "Inter",${STACK.sans};letter-spacing:-.03em}
${R} .dc p{max-height:0;opacity:0;overflow:hidden;margin-top:6px;font-size:14px;color:rgba(242,244,247,.86);transition:max-height .5s,opacity .5s}
${R} .dc:is(:hover,:focus-visible) img{filter:none;opacity:1;mix-blend-mode:normal;transform:scale(1.06)}
${R} .dc:is(:hover,:focus-visible) p{max-height:4em;opacity:1}
/* packages */
${R} .pk{background:${PANEL};color:#f2f4f7;border-radius:24px;margin:0 clamp(8px,1.4cqi,20px);padding:clamp(60px,8cqi,110px) 0}
${R} .pk .h2 em{color:${SKY}}
${R} .pk .mono{color:rgba(242,244,247,.7)}
${R} .pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:clamp(26px,3cqi,40px)}
${R} .pc{display:flex;flex-direction:column;gap:14px;padding:24px;border-radius:16px;background:#262a31;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:transform .5s cubic-bezier(.2,.9,.25,1.4),box-shadow .3s}
${R} .pc.best{box-shadow:inset 0 0 0 1.5px ${SKY}}
${R} .pc:hover{transform:translateY(-6px)}
${R} .pc h3{font:400 24px/1 "Inter",${STACK.sans}}
${R} .pc .pr{font-family:"Doto",${STACK.mono};font-weight:800;font-size:44px;line-height:1}
${R} .pc ul{display:grid;gap:6px;font-size:14px;color:rgba(242,244,247,.82)}
${R} .pc li::before{content:"";display:inline-block;width:5px;height:5px;margin-right:9px;background:${SKY};vertical-align:2px}
${R} .pc .btn{margin-top:auto;align-self:flex-start}
/* steps */
${R} .steps{padding:clamp(70px,9cqi,120px) 0}
${R} .sgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:clamp(26px,3cqi,40px)}
${R} .sgrid li{padding:24px;border-radius:18px;background:${CARD}}
${R} .sgrid .dot{display:block;font-size:56px;line-height:1;color:var(--blueInk)}
${R} .sgrid h3{margin-top:18px;font:500 20px/1.1 "Inter",${STACK.sans}}
${R} .sgrid p{margin-top:6px;font-size:15px;color:${MUTED}}
${R}.anim .sgrid li{clip-path:inset(0 100% 0 0 round 18px);transition:clip-path .9s cubic-bezier(.7,0,.2,1);transition-delay:calc(var(--d) * 140ms)}
${R}.anim .sgrid.in li{clip-path:inset(0 0 0 0 round 18px)}
/* review + book */
${R} .rev{padding-bottom:clamp(60px,8cqi,100px)}
${R} .rev blockquote{padding:clamp(24px,4cqi,50px);border-radius:20px;background:${CARD}}
${R} .rev p{font:300 clamp(26px,3.2cqi,44px)/1.18 "Inter",${STACK.sans};letter-spacing:-.035em;max-width:30ch}
${R} .rev footer{margin-top:16px}
${R} .book{background:var(--deep);color:#f2f4f7;border-radius:24px;margin:0 clamp(8px,1.4cqi,20px) clamp(8px,1.4cqi,20px);padding:clamp(60px,8cqi,110px) 0}
${R} .book .wrap{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px)}
${R} .book .h2 em{color:${SKY}}
${R} .book dl{display:grid;gap:12px;margin-top:24px}
${R} .book dt{color:rgba(242,244,247,.7)}
${R} form{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:22px;border-radius:18px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
${R} label{display:grid;gap:6px;color:rgba(242,244,247,.8)}
${R} label.full{grid-column:1/-1}
${R} input,${R} select{height:50px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(6,18,31,.35);color:#f2f4f7;font:400 15px/1 "Inter",${STACK.sans}}
${R} select option{background:${PANEL}}
${R} input:focus-visible,${R} select:focus-visible{outline:2px solid ${SKY};outline-offset:1px}
${R} form .btn{grid-column:1/-1;justify-self:start}
${R} .note{grid-column:1/-1;min-height:1.4em;font-size:14px;color:rgba(242,244,247,.82)}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:20px clamp(14px,3cqi,40px) 28px;color:${MUTED};font-size:14px}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${INK}}
/* pulse cursor */
${R} .pl-dot{width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:var(--blue);transition:opacity .2s}
${R} .pl-ring{width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:1.5px solid var(--blue);opacity:0}
${R} .pl-cross{width:26px;height:26px;margin:-13px 0 0 -13px;opacity:0;transition:opacity .2s}
${R} .pl-cross::before,${R} .pl-cross::after{content:"";position:absolute;left:50%;top:50%;background:var(--blue);border-radius:2px}
${R} .pl-cross::before{width:26px;height:8px;margin:-4px 0 0 -13px}
${R} .pl-cross::after{width:8px;height:26px;margin:-13px 0 0 -4px}
${R} .pl-lbl{margin:18px 0 0 18px;padding:4px 8px;border-radius:5px;background:${INK};color:#f2f4f7;opacity:0;transition:opacity .2s}
${R} .wt-cur.press .pl-cross{opacity:1}
${R} .wt-cur.press .pl-dot{opacity:0}
${R} .wt-cur.book .pl-lbl{opacity:1}
${R} .wt-cur.dark .pl-dot,${R} .wt-cur.dark .pl-cross::before,${R} .wt-cur.dark .pl-cross::after{background:${SKY}}
${R} .wt-cur.dark .pl-ring{border-color:${SKY}}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .hero,${R} .appr,${R} .book .wrap{grid-template-columns:1fr}
  ${R} .hstats{grid-template-columns:repeat(3,1fr)}
  ${R} .dgrid{grid-template-columns:1fr 1fr}
  ${R} .pgrid,${R} .sgrid{grid-template-columns:1fr}
  ${R} .dc p{max-height:4em;opacity:1}
}
@container (max-width:520px){
  ${R} .hstats{grid-template-columns:1fr}
  ${R} form{grid-template-columns:1fr}
  ${R} .dgrid{grid-template-columns:1fr}
  ${R} .dc{aspect-ratio:4/3}
  ${R} .hd .btn{display:none}
}
`;

const arrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Sunrise Family Clinic";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Book an appointment";
  const sun = `<svg viewBox="0 0 30 20" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (i / 6); return `<circle cx="${(15 - Math.cos(a) * 11).toFixed(1)}" cy="${(16 - Math.sin(a) * 11).toFixed(1)}" r="1.6" fill="${esc(o.accent)}"/>`; }).join("")}<circle cx="15" cy="16" r="5" fill="${INK}"/><path d="M1 19h28" stroke="${INK}" stroke-width="1.6"/></svg>`;
  const body = `
<header class="hd">
<a class="logo" href="#cl-top" aria-label="${esc(name)}, back to top">${sun}${esc(name)}</a>
<nav aria-label="Primary"><a href="#cl-care">Care</a><a href="#cl-depts">Departments</a><a href="#cl-packs">Check-ups</a><a href="#cl-book">Visit</a></nav>
<a class="btn" href="#cl-book" data-magnet data-cur="press">${roll(cta)}<i>${arrow}</i></a>
</header>
<section class="hero" id="cl-top" aria-labelledby="cl-h1" data-cur="dark">
<div class="liquid" data-run aria-hidden="true"></div>
<div>
<p class="mono tag late"><span class="sq"></span>Family doctors, Shivajinagar, Pune</p>
<h1 id="cl-h1">${split(o.headline || "Care that starts with *listening.*", 0)}</h1>
<p class="late">${esc(o.intro)}</p>
<div class="acts late"><a class="btn light" href="#cl-book" data-magnet data-cur="press">${roll(cta)}<i>${arrow}</i></a><a class="btn" href="#cl-depts" data-magnet data-cur="press" style="background:rgba(255,255,255,.1)">${roll("Our departments")}<i>${arrow}</i></a></div>
</div>
<dl class="hstats"><div><dt class="sr">Years caring for Pune</dt><dd><b data-count="900">15 yrs</b><span class="mono" aria-hidden="true">caring for Pune</span></dd></div><div><dt class="sr">Average wait</dt><dd><b data-count="1050">30 min</b><span class="mono" aria-hidden="true">average wait</span></dd></div><div><dt class="sr">Report turnaround</dt><dd><b data-count="1200">24 h</b><span class="mono" aria-hidden="true">report turnaround</span></dd></div></dl>
</section>
<section class="wrap appr" id="cl-care" aria-labelledby="cl-care-h">
<figure><img src="${img("32160036", 1200)}" alt="A smiling family doctor in a white coat with a stethoscope" loading="lazy"><figcaption class="mono"><span class="sq" style="background:${SKY}"></span>01 // Our approach</figcaption></figure>
<div class="corners"><p class="mono"><span class="sq"></span>A clinic that knows your family</p><h2 class="h2" id="cl-care-h" style="margin-top:14px"><span class="br">[</span>${emph("The same doctor, *every visit*")}<span class="br">]</span></h2><p class="lead">Your doctor keeps your history, calls back with results and explains things in the language you are most comfortable in. Clear advice, fair prices and no rushing.</p></div>
</section>
<section class="wrap dept" id="cl-depts" aria-labelledby="cl-dept-h">
<p class="mono"><span class="sq"></span>Departments</p><h2 class="h2" id="cl-dept-h" style="margin-top:12px">${emph("Everything a family needs, *under one roof*")}</h2>
<ul class="dgrid">${DEPTS.map((d, i) => `<li><a class="dc" href="#cl-book" data-cur="book"><img src="${img(d.id, 800)}" alt="" loading="lazy"><div class="tx"><span class="mono">0${i + 1} // ${esc(d.price)}</span><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p></div></a></li>`).join("")}</ul>
</section>
<section class="pk" id="cl-packs" aria-labelledby="cl-pk-h" data-cur="dark">
<div class="wrap"><p class="mono"><span class="sq" style="background:${SKY}"></span>Health check-ups</p><h2 class="h2" id="cl-pk-h" style="margin-top:12px">${emph("Know your numbers, *once a year*")}</h2>
<div class="pgrid">${PACKS.map((p) => `<article class="pc${p.best ? " best" : ""}"><p class="mono">${p.best ? "Most booked" : "Package"}</p><h3>${esc(p.name)}</h3><p class="pr">${esc(p.price)}</p><ul>${p.pts.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><a class="btn light" href="#cl-book" data-magnet data-cur="press">${roll(`Book ${p.name.toLowerCase()}`)}<i>${arrow}</i></a></article>`).join("")}</div></div>
</section>
<section class="wrap steps" aria-labelledby="cl-steps-h">
<p class="mono"><span class="sq"></span>How a visit works</p><h2 class="h2" id="cl-steps-h" style="margin-top:12px">Three steps, no queues</h2>
<ol class="sgrid" data-in>${STEPS.map(([t, d], i) => `<li style="--d:${i}"><span class="dot" aria-hidden="true">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>
</section>
<section class="wrap rev" aria-label="A patient review"><blockquote><p>“Dr. Mehta explained everything to my mother in Marathi and followed up the next day. That is rare.”</p><footer class="mono"><span class="sq"></span>Sneha K., Kothrud</footer></blockquote></section>
<section class="book" id="cl-book" aria-labelledby="cl-book-h" data-cur="dark">
<div class="wrap"><div><p class="mono" style="color:rgba(242,244,247,.75)"><span class="sq" style="background:${SKY}"></span>Visit us</p><h2 class="h2" id="cl-book-h" style="margin-top:12px">${emph("Book a visit, *today if you need it*")}</h2>
<dl><div><dt class="mono">Address</dt><dd>FC Road, Shivajinagar, Pune</dd></div><div><dt class="mono">Hours</dt><dd>Mon to Sat 8 am to 9 pm, Sun 9 am to 1 pm</dd></div><div><dt class="mono">Phone</dt><dd>+91 98765 43210</dd></div></dl></div>
<form aria-label="Appointment request"><label class="full">Patient name<input name="name" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label>Department<select name="dept">${DEPTS.map((d) => `<option>${esc(d.name)}</option>`).join("")}</select></label><button class="btn light" type="submit" data-magnet data-cur="press">${roll("Request a slot")}<i>${arrow}</i></button><p class="note" data-note role="status"></p></form></div>
</section>
<footer class="ft"><span>${esc(name)} is a sample clinic. Doctors, prices and reviews are placeholders, not medical advice.</span><nav aria-label="Footer"><a href="#cl-depts">Departments</a><a href="#cl-packs">Check-ups</a><a href="#cl-book">Visit</a></nav></footer>`;
  return shell(o, "wt-cl", "", CSS(o.accent), "family-clinic-website.css", body, `<div class="pl-ring"></div><div class="pl-ring"></div><div class="pl-dot"></div><div class="pl-cross"></div><div class="pl-lbl mono">Book</div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const rings = Array.from(layer?.querySelectorAll<HTMLElement>(".pl-ring") ?? []);
  const dot = layer?.querySelector<HTMLElement>(".pl-dot");
  const cross = layer?.querySelector<HTMLElement>(".pl-cross");
  const lbl = layer?.querySelector<HTMLElement>(".pl-lbl");
  let cx = -100;
  let cy = -100;
  let spin = 0;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!dot || !cross || !lbl) return;
      dot.style.transform = `translate(${s.x}px,${s.y}px)`;
      const k = Math.min(1, dt * 18);
      cx += (s.x - cx) * k;
      cy += (s.y - cy) * k;
      // Heartbeat: two quick rings, then a rest (about 72 bpm).
      const beat = (s.time % 0.84) / 0.84;
      rings.forEach((r, i) => {
        const t = (beat - i * 0.16) / 0.55;
        const on = t > 0 && t < 1;
        r.style.opacity = on ? String((1 - t) * 0.8) : "0";
        r.style.transform = `translate(${cx}px,${cy}px) scale(${on ? 1 + t * 2.6 : 1})`;
      });
      spin += (0 - spin) * Math.min(1, dt * 10);
      cross.style.transform = `translate(${cx}px,${cy}px) rotate(${spin}deg) scale(${s.down ? 0.8 : 1})`;
      lbl.style.transform = `translate(${s.x}px,${s.y}px)`;
    },
    (s) => {
      if (!layer) return;
      const press = s.kind === "press" || s.kind === "book";
      if (press && !layer.classList.contains("press")) spin = -90;
      layer.classList.toggle("press", press);
      layer.classList.toggle("book", s.kind === "book");
      layer.classList.toggle("dark", Boolean(s.target?.closest("[data-cur='dark']")) && !press);
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
