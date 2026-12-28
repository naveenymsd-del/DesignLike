/**
 * Interiors studio website: a calm, airy landing page for a fictional
 * Hyderabad interior design studio. Near-black ink on warm white, bracketed
 * labels and one coral dot. The hero opens like a window; project cards wipe
 * between two rooms as the pointer moves; the cursor is a material swatch
 * that shows the finish of whatever service you point at.
 */
import { baseCss, boot, cursor, emph, esc, inkOn, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["1571460", "7836571", "7166645", "4740488", "5998056", "1643383", "1571463", "2724749", "1648768", "7061334"];

const INK = "#121212";
const MUTED = "#63635e";
const SOFT = "#f4f4f1";
const LINE = "#e6e6e2";

const SWATCH: Record<string, { bg: string; name: string }> = {
  oak: { bg: "repeating-linear-gradient(100deg,#c79a63 0 3px,#b88a55 3px 5px,#d2a872 5px 9px,#bf9059 9px 11px)", name: "Oiled oak" },
  marble: { bg: "radial-gradient(120% 80% at 20% 30%,transparent 40%,rgba(120,120,120,.35) 41%,transparent 43%),radial-gradient(90% 60% at 80% 70%,transparent 50%,rgba(140,140,140,.3) 51%,transparent 53%),#f1efea", name: "Quartz white" },
  linen: { bg: "repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 1px,transparent 1px 3px),#ddd3c2", name: "Washed linen" },
  clay: { bg: "radial-gradient(circle at 30% 30%,#d98a5f,#b7613a 70%)", name: "Terracotta" },
};

const SERVICES = [
  { name: "Living rooms", text: "Warm, layered spaces for family evenings.", price: "From ₹2.4 L", id: "7836571", sw: "linen" },
  { name: "Modular kitchens", text: "Soft-close storage, quartz tops, task lighting.", price: "From ₹1.8 L", id: "7166645", sw: "marble" },
  { name: "Bedrooms", text: "Quiet palettes, wardrobes that fit everything.", price: "From ₹1.5 L", id: "4740488", sw: "oak" },
  { name: "Full home", text: "Turnkey design and build, one team, one bill.", price: "From ₹9 L", id: "5998056", sw: "clay" },
];

const STEPS = [
  ["Home visit", "We measure, listen and see how your family spends a day."],
  ["3D design", "Every room in 3D, with materials and prices, before anything is built."],
  ["Build", "Our own carpenters and site lead. Weekly photo updates on WhatsApp."],
  ["Handover", "Cleaned, styled and ready to live in, in about 45 days."],
];

const PROJECTS = [
  { name: "Jubilee Hills apartment", meta: "3 BHK, 1,850 sq ft", a: "1643383", b: "1571463", la: "Living and dining", lb: "Dining corner" },
  { name: "Gachibowli family home", meta: "4 BHK villa", a: "2724749", b: "1648768", la: "Kitchen island", lb: "Kids' room" },
];

const FAQ = [
  ["How much does a full home cost?", "Most 3 BHK homes land between ₹9 L and ₹16 L, depending on materials. You get a fixed quote with the 3D design."],
  ["How long does it take?", "About 45 days from design sign-off to handover for a typical apartment."],
  ["Do you work outside Hyderabad?", "We take a few projects a year in Bengaluru and Pune, with the same team."],
];

const R = ".wt-in";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--acc:${accent};--accInk:${readable(accent, "#ffffff", 4.6)};--onAcc:${inkOn(accent, INK, "#ffffff")};--focus:${readable(accent, "#ffffff", 3.2)};background:#fff;color:${INK};font:400 16px/1.6 "Inter",${STACK.sans}}
${R} .wrap{width:min(1240px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
${R} .lab{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
${R} .lab::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--acc)}
${R} .h2{font:500 clamp(36px,4.6cqi,66px)/1.02 "Inter",${STACK.sans};letter-spacing:-.045em;text-wrap:balance}
${R} .h2 em{font-style:normal;color:${MUTED}}
/* buttons: label rolls, coral dot slides across the pill */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:15px 22px 15px 30px;border-radius:999px;background:${INK};color:#fff;font:500 15px/1 "Inter",${STACK.sans};transform:translate(var(--mx,0),var(--my,0));transition:transform .5s cubic-bezier(.2,.9,.25,1.4),background .3s}
${R} .btn::before{content:"";position:absolute;left:15px;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:var(--acc);transition:left .55s cubic-bezier(.7,0,.2,1),transform .4s}
${R} .btn:is(:hover,:focus-visible){background:#2a2a28}
${R} .btn:is(:hover,:focus-visible)::before{left:calc(100% - 21px);transform:scale(1.5)}
${R} .btn .roll{transition:transform .55s cubic-bezier(.7,0,.2,1)}
${R} .btn:is(:hover,:focus-visible) .roll{transform:translateX(-12px)}
${R} .btn.out{background:#fff;color:${INK};box-shadow:inset 0 0 0 1px ${LINE}}
${R} .btn.out:is(:hover,:focus-visible){background:${SOFT}}
/* header */
${R} .hd{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:22px clamp(18px,4cqi,56px)}
${R} .logo{display:flex;align-items:center;gap:8px;font-weight:600;font-size:19px;letter-spacing:-.03em}
${R} .logo i{width:10px;height:10px;border-radius:50%;background:var(--acc)}
${R} .hd nav{display:flex;gap:4px;padding:4px;border-radius:999px;background:${SOFT}}
${R} .hd nav a{padding:9px 16px;border-radius:999px;font-size:14px;color:${MUTED};transition:background .3s,color .3s}
${R} .hd nav a:is(:hover,:focus-visible){background:#fff;color:${INK}}
/* hero */
${R} .hero{padding:clamp(30px,5cqi,70px) clamp(18px,4cqi,56px) 0;text-align:center}
${R} .hero .lab{justify-content:center}
${R} .hero h1{max-width:15ch;margin:18px auto 0;font:500 clamp(48px,7.6cqi,120px)/.96 "Inter",${STACK.sans};letter-spacing:-.055em;text-wrap:balance}
${R} .hero h1 .em{color:${MUTED};font-style:normal}
${R}.anim .hero h1 .wi{transform:translateY(105%);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:calc(.2s + var(--i) * 70ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hero p{max-width:50ch;margin:22px auto 0;color:${MUTED};font-size:17px}
${R} .hero .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:28px}
${R} .win{position:relative;height:clamp(340px,50cqi,700px);margin-top:clamp(36px,5cqi,60px);border-radius:28px;overflow:hidden;background:${SOFT}}
${R} .win img{width:100%;height:100%;object-fit:cover}
${R}.anim .win{clip-path:inset(18% 38% 30% 38% round 200px);transition:clip-path 1.6s cubic-bezier(.7,0,.15,1) .9s}
${R}.anim .win img{transform:scale(1.3);transition:transform 2.4s cubic-bezier(.2,.7,.1,1) .9s}
${R}.anim.is-in .win{clip-path:inset(0 0 0 0 round 28px)}
${R}.anim.is-in .win img{transform:none}
${R} .late{transition:opacity .8s ease .9s,transform .8s cubic-bezier(.2,.8,.2,1) .9s}
${R}.anim:not(.is-in) .late{opacity:0;transform:translateY(12px)}
/* stats */
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid ${LINE}}
${R} .stats div{padding:clamp(26px,3.4cqi,44px) clamp(14px,2cqi,28px);border-right:1px solid ${LINE}}
${R} .stats div:last-child{border-right:0}
${R} .stats b{display:block;font:500 clamp(44px,5.6cqi,84px)/1 "Inter",${STACK.sans};letter-spacing:-.05em;font-variant-numeric:tabular-nums}
${R} .stats span{color:${MUTED};font-size:15px}
/* services: swatch cards */
${R} .svc{padding:clamp(80px,10cqi,130px) 0}
${R} .sh{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:clamp(28px,4cqi,50px)}
${R} .sh p{max-width:36ch;color:${MUTED}}
${R} .sgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
${R} .sc{display:flex;flex-direction:column;height:100%;padding:10px;border-radius:22px;background:${SOFT};transition:background .4s,transform .6s cubic-bezier(.2,.9,.25,1.3)}
${R} .sc .im{aspect-ratio:1;border-radius:14px;overflow:hidden}
${R} .sc img{width:100%;height:100%;object-fit:cover;transition:transform 1s cubic-bezier(.2,.8,.2,1)}
${R} .sc .tx{padding:16px 8px 8px}
${R} .sc h3{font:500 20px/1.15 "Inter",${STACK.sans};letter-spacing:-.03em}
${R} .sc p{margin-top:6px;font-size:14px;color:${MUTED}}
${R} .sc .pr{display:inline-block;margin-top:14px;padding:6px 10px;border-radius:999px;background:#fff;font-size:13px;font-weight:500}
${R} .sc:is(:hover,:focus-visible){background:#ecebe6;transform:translateY(-6px)}
${R} .sc:is(:hover,:focus-visible) img{transform:scale(1.06)}
/* process */
${R} .proc{background:${INK};color:#fff;padding:clamp(80px,10cqi,130px) 0}
${R} .proc .h2 em{color:#a9a9a2}
${R} .pgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:clamp(30px,4cqi,50px);counter-reset:s}
${R} .pgrid li{position:relative;padding:24px;border-radius:20px;background:#1d1d1c;counter-increment:s;overflow:hidden}
${R} .pgrid li::before{content:"0" counter(s);display:block;margin-bottom:40px;font-size:13px;color:#a9a9a2}
${R} .pgrid li::after{content:"";position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--acc);transform:scaleX(0);transform-origin:0 50%;transition:transform 1s cubic-bezier(.7,0,.2,1);transition-delay:calc(var(--d) * 200ms)}
${R} .pgrid li.in::after{transform:none}
${R} .pgrid h3{font:500 22px/1.1 "Inter",${STACK.sans};letter-spacing:-.03em}
${R} .pgrid p{margin-top:8px;font-size:14px;color:#c4c4bd}
/* projects: wipe between two rooms */
${R} .proj{padding:clamp(80px,10cqi,130px) 0}
${R} .prgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:clamp(28px,4cqi,50px)}
${R} .pj .im{position:relative;aspect-ratio:4/3.2;border-radius:22px;overflow:hidden;background:${SOFT}}
${R} .pj img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
${R} .pj img.b{clip-path:inset(0 0 0 var(--wx,100%));transition:clip-path .12s linear}
${R} .pj .line{position:absolute;top:0;bottom:0;left:var(--wx,100%);width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.08);transition:left .12s linear}
${R} .pj .chips{position:absolute;left:14px;right:14px;bottom:14px;display:flex;justify-content:space-between;gap:10px;font-size:13px}
${R} .pj .chips span{padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.92)}
${R} .pj h3{margin-top:14px;font:500 22px/1.15 "Inter",${STACK.sans};letter-spacing:-.03em}
${R} .pj p{color:${MUTED};font-size:14px}
${R} .pj .im:not(:hover) img.b{transition:clip-path .7s cubic-bezier(.7,0,.2,1)}
${R} .pj .im:not(:hover) .line{transition:left .7s cubic-bezier(.7,0,.2,1)}
/* review + faq */
${R} .rev{padding:clamp(40px,6cqi,80px) 0;text-align:center}
${R} .rev p{max-width:24ch;margin:0 auto;font:500 clamp(28px,3.4cqi,48px)/1.15 "Inter",${STACK.sans};letter-spacing:-.04em}
${R} .rev footer{margin-top:16px;color:${MUTED}}
${R} .faq{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(24px,5cqi,80px);padding:clamp(60px,8cqi,110px) 0}
${R} details{border-bottom:1px solid ${LINE}}
${R} summary{display:flex;justify-content:space-between;gap:16px;padding:22px 0;font-weight:500;font-size:18px;cursor:pointer;list-style:none}
${R} summary::-webkit-details-marker{display:none}
${R} summary::after{content:"+";font-size:24px;line-height:1;color:var(--accInk);transition:transform .4s cubic-bezier(.2,.9,.25,1.5)}
${R} details[open] summary::after{transform:rotate(45deg)}
${R} details p{padding-bottom:22px;color:${MUTED};max-width:56ch}
/* contact */
${R} .contact{padding-bottom:clamp(70px,9cqi,120px)}
${R} .cbox{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4cqi,60px);padding:clamp(24px,4cqi,56px);border-radius:28px;background:${SOFT}}
${R} .cbox dl{display:grid;gap:12px;margin-top:24px}
${R} .cbox dt{font-size:13px;color:${MUTED}}
${R} form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
${R} label{display:grid;gap:6px;font-size:13px;color:${MUTED}}
${R} label.full{grid-column:1/-1}
${R} input,${R} select{height:52px;padding:0 16px;border-radius:14px;border:1px solid ${LINE};background:#fff}
${R} input:focus-visible,${R} select:focus-visible{outline:2px solid var(--focus);outline-offset:1px}
${R} form .btn{grid-column:1/-1;justify-self:start}
${R} .note{grid-column:1/-1;min-height:1.4em;font-size:13px;color:${MUTED}}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:24px clamp(18px,4cqi,56px);border-top:1px solid ${LINE};font-size:14px;color:${MUTED}}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${INK}}
/* swatch cursor */
${R} .sw-dot{width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:var(--acc)}
${R} .sw-ring{width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;box-shadow:0 0 0 1px rgba(18,18,18,.35);transition:width .45s cubic-bezier(.2,.9,.25,1.4),height .45s cubic-bezier(.2,.9,.25,1.4),margin .45s cubic-bezier(.2,.9,.25,1.4),box-shadow .3s}
${R} .sw-ring .chip{position:absolute;inset:0;border-radius:50%;opacity:0;transition:opacity .3s;background-size:cover}
${R} .sw-ring b{position:absolute;left:50%;top:calc(100% + 8px);transform:translateX(-50%);padding:4px 9px;border-radius:999px;background:${INK};color:#fff;font:500 11px/1.2 "Inter",${STACK.sans};white-space:nowrap;opacity:0;transition:opacity .25s}
${R} .wt-cur.sw .sw-ring{width:74px;height:74px;margin:-37px 0 0 -37px;box-shadow:0 0 0 3px #fff,0 0 0 4px rgba(18,18,18,.12),0 14px 30px -12px rgba(0,0,0,.4)}
${R} .wt-cur.sw .sw-ring .chip,${R} .wt-cur.sw .sw-ring b{opacity:1}
${R} .wt-cur.sw .sw-dot{opacity:0}
${R} .wt-cur.dark .sw-ring{box-shadow:0 0 0 1px rgba(255,255,255,.6)}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .sgrid,${R} .pgrid{grid-template-columns:1fr 1fr}
  ${R} .prgrid,${R} .faq,${R} .cbox{grid-template-columns:1fr}
  ${R} .sh{flex-direction:column;align-items:start}
}
@container (max-width:520px){
  ${R} .stats{grid-template-columns:1fr}
  ${R} .stats div{border-right:0;border-bottom:1px solid ${LINE}}
  ${R} .sgrid,${R} .pgrid{grid-template-columns:1fr}
  ${R} form{grid-template-columns:1fr}
  ${R} .hd .btn{display:none}
}
`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Nestwell Interiors";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Book a free home visit";
  const body = `
<header class="hd">
<a class="logo" href="#in-top" aria-label="${esc(name)}, back to top"><i aria-hidden="true"></i>${esc(name)}</a>
<nav aria-label="Primary"><a href="#in-services">Services</a><a href="#in-process">Process</a><a href="#in-projects">Projects</a><a href="#in-faq">FAQ</a></nav>
<a class="btn" href="#in-contact" data-magnet>${roll("Contact")}</a>
</header>
<section class="hero" id="in-top" aria-labelledby="in-h1">
<p class="lab late">[ Interior design and build, Hyderabad ]</p>
<h1 id="in-h1">${split(o.headline || "Homes that feel like a *deep breath.*", 0)}</h1>
<p class="late">${esc(o.intro)}</p>
<div class="acts late"><a class="btn" href="#in-contact" data-magnet>${roll(cta)}</a><a class="btn out" href="#in-projects" data-magnet>${roll("See projects")}</a></div>
<figure class="win"><img src="${img("1571460", 2000)}" alt="An open-plan living room with an oak staircase and soft daylight" fetchpriority="high"></figure>
</section>
<dl class="wrap stats" aria-label="Studio in numbers"><div><dt class="sr">Homes delivered</dt><dd><b data-count="300">120+</b><span aria-hidden="true">homes delivered</span></dd></div><div><dt class="sr">Average handover</dt><dd><b data-count="420">45 days</b><span aria-hidden="true">average handover</span></dd></div><div><dt class="sr">Warranty</dt><dd><b data-count="540">10 yr</b><span aria-hidden="true">warranty on our work</span></dd></div></dl>
<section class="wrap svc" id="in-services" aria-labelledby="in-svc-h">
<div class="sh"><div><p class="lab">[ Services ]</p><h2 class="h2" id="in-svc-h" style="margin-top:14px">${emph("What we design, *room by room*")}</h2></div><p>Point at a service to see the finish we usually start with. Every price includes design, materials and build.</p></div>
<ul class="sgrid">${SERVICES.map((s) => `<li><a class="sc" href="#in-contact" data-cur="sw" data-sw="${s.sw}" aria-label="${esc(s.name)}, ${esc(s.price)}"><div class="im"><img src="${img(s.id, 800)}" alt="" loading="lazy"></div><div class="tx"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><span class="pr">${esc(s.price)}</span></div></a></li>`).join("")}</ul>
</section>
<section class="proc" id="in-process" aria-labelledby="in-proc-h" data-cur="dark">
<div class="wrap"><p class="lab" style="color:#fff">[ How it works ]</p><h2 class="h2" id="in-proc-h" style="margin-top:14px">${emph("Four steps, *one team*")}</h2>
<ol class="pgrid">${STEPS.map(([t, d], i) => `<li data-in style="--d:${i}"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol></div>
</section>
<section class="wrap proj" id="in-projects" aria-labelledby="in-proj-h">
<p class="lab">[ Featured projects ]</p><h2 class="h2" id="in-proj-h" style="margin-top:14px">${emph("Move across a project to *walk through it*")}</h2>
<div class="prgrid">${PROJECTS.map((p) => `<article class="pj"><div class="im"><img src="${img(p.a, 1200)}" alt="${esc(p.name)}: ${esc(p.la.toLowerCase())}" loading="lazy"><img class="b" src="${img(p.b, 1200)}" alt="${esc(p.name)}: ${esc(p.lb.toLowerCase())}" loading="lazy"><span class="line" aria-hidden="true"></span><span class="chips" aria-hidden="true"><span>${esc(p.la)}</span><span>${esc(p.lb)}</span></span></div><h3>${esc(p.name)}</h3><p>${esc(p.meta)}</p></article>`).join("")}</div>
</section>
<section class="wrap rev" aria-label="A client review"><blockquote><p>“They listened more than they talked. Our home finally feels like us, and it was ready a week early.”</p><footer>Priya and Karthik, Gachibowli</footer></blockquote></section>
<section class="wrap faq" id="in-faq" aria-labelledby="in-faq-h">
<div><p class="lab">[ FAQ ]</p><h2 class="h2" id="in-faq-h" style="margin-top:14px">Good questions</h2></div>
<div>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</section>
<section class="wrap contact" id="in-contact" aria-labelledby="in-contact-h">
<div class="cbox"><div><p class="lab">[ Get started ]</p><h2 class="h2" id="in-contact-h" style="margin-top:14px">${emph("Tell us about *your home*")}</h2>
<dl><div><dt>Studio</dt><dd>Road No. 36, Jubilee Hills, Hyderabad</dd></div><div><dt>Hours</dt><dd>Monday to Saturday, 10 am to 7 pm</dd></div><div><dt>Phone</dt><dd>+91 98765 43210</dd></div></dl></div>
<form aria-label="Book a home visit"><label>Name<input name="name" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label class="full">Home type<select name="home"><option>2 BHK apartment</option><option>3 BHK apartment</option><option>Villa</option><option>Just one room</option></select></label><button class="btn" type="submit" data-magnet>${roll(cta)}</button><p class="note" data-note role="status"></p></form></div>
</section>
<footer class="ft"><span>${esc(name)} is a sample studio. Projects, prices and reviews are placeholders.</span><nav aria-label="Footer"><a href="#in-services">Services</a><a href="#in-projects">Projects</a><a href="#in-contact">Contact</a></nav></footer>`;
  return shell(o, "wt-in", "", CSS(o.accent), "interiors-studio-website.css", body, `<div class="sw-ring"><span class="chip"></span><b></b></div><div class="sw-dot"></div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  // Project cards: the second room wipes in up to the pointer (touch: drag across it); both rooms have alt text.
  for (const im of Array.from(ctx.el.querySelectorAll<HTMLElement>(".pj .im"))) {
    ctx.on(im, "pointermove", (e: PointerEvent) => {
      const r = im.getBoundingClientRect();
      im.style.setProperty("--wx", `${Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)).toFixed(1)}%`);
    });
    ctx.on(im, "pointerleave", () => im.style.setProperty("--wx", "100%"));
  }
  if (o.card && !ctx.reduced) {
    const first = ctx.el.querySelector<HTMLElement>(".pj .im");
    let t = 0;
    const tick = () => {
      t += 1;
      first?.style.setProperty("--wx", t % 2 ? "35%" : "100%");
      ctx.later(tick, 2600);
    };
    ctx.later(tick, 2600);
  }
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const ring = layer?.querySelector<HTMLElement>(".sw-ring");
  const chip = ring?.querySelector<HTMLElement>(".chip");
  const label = ring?.querySelector<HTMLElement>("b");
  const dot = layer?.querySelector<HTMLElement>(".sw-dot");
  let rx = -100;
  let ry = -100;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!ring || !dot) return;
      dot.style.transform = `translate(${s.x}px,${s.y}px)`;
      const k = Math.min(1, dt * 12);
      rx += (s.x - rx) * k;
      ry += (s.y - ry) * k;
      const sq = Math.min(0.18, Math.hypot(s.vx, s.vy) / 6000);
      ring.style.transform = `translate(${rx}px,${ry}px) scale(${(1 - sq).toFixed(3)})`;
    },
    (s) => {
      if (!layer || !chip || !label) return;
      const sw = s.kind === "sw" ? SWATCH[s.target?.dataset.sw ?? ""] : undefined;
      if (sw) {
        chip.style.background = sw.bg;
        label.textContent = sw.name;
      }
      layer.classList.toggle("sw", Boolean(sw));
      layer.classList.toggle("dark", Boolean(s.target?.closest("[data-cur='dark']")));
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
