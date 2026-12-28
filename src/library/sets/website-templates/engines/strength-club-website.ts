/**
 * Strength club website: a black-and-ember landing page for a fictional coached
 * gym. A counting loader wipes up into giant condensed lines that slam into
 * place, a programme rail with ember fill sweeps, coaches, ticket-style passes,
 * FAQs and a closing call. The cursor is a snappy crosshair that stretches with
 * speed and locks onto cards.
 */
import { alpha, baseCss, boot, cursor, emph, esc, inkOn, marquee, px, readable, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["20439352", "23158705", "13534122", "39214331", "6514823", "14740913", "10795063", "11805574", "23939733", "32848110", "13278075", "17559313"];

const BG = "#0a0a0a";
const PANEL = "#141414";

const PROGRAMS = [
  { tag: "Coaching", title: "1:1 personal training", text: "A coach, a plan and every rep checked.", id: "23158705" },
  { tag: "12 weeks", title: "Body recomposition", text: "Lose fat, keep muscle, track it weekly.", id: "13534122" },
  { tag: "Barbell", title: "Strength foundations", text: "Squat, bench and deadlift done right.", id: "39214331" },
  { tag: "Conditioning", title: "Engine room", text: "Ropes, sleds and bikes, 45 minutes flat.", id: "6514823" },
  { tag: "Mobility", title: "Move better", text: "Mobility work for desk-bound backs.", id: "14740913" },
  { tag: "Bodyweight", title: "Calisthenics crew", text: "Push-ups to your first muscle-up.", id: "10795063" },
];

const COACHES = [
  { name: "Arjun Malhotra", role: "Head coach, strength", id: "11805574" },
  { name: "Kabir Sethi", role: "Hypertrophy and nutrition", id: "23939733" },
  { name: "Ishita Rao", role: "Mobility and yoga", id: "32848110" },
  { name: "Vikram Negi", role: "Conditioning", id: "13278075" },
];

const PASSES = [
  { n: "01", name: "Open gym", note: "Train on your own terms", price: "₹2,999", pts: ["Gym access, 5 am to 11 pm", "Locker and towel", "Monthly body scan"] },
  { n: "02", name: "Coached", note: "The full crew experience", price: "₹6,499", best: true, pts: ["Unlimited coached classes", "Written programme", "Monthly check-in"] },
  { n: "03", name: "1:1", note: "Your coach, your hour", price: "₹14,999", pts: ["12 private sessions a month", "Nutrition plan", "Weekly progress review"] },
];

const FAQ = [
  ["I've never lifted. Is this for me?", "Yes. Most members start as complete beginners. Your first two weeks are coached form sessions before you touch a heavy bar."],
  ["Can I try before I join?", "Your first class is free. Book it, bring water and shoes, and we handle the rest."],
  ["What are your timings?", "5 am to 11 pm on weekdays and 6 am to 8 pm on weekends. Coached classes run every hour at peak times."],
  ["Do you help with diet?", "Coached and 1:1 members get a simple nutrition plan built around what you already eat."],
];

const R = ".wt-fg";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--acc:${accent};--accInk:${readable(accent, BG, 4.6)};--onAcc:${inkOn(accent, "#0a0a0a", "#ffffff")};--focus:${readable(accent, BG, 3.2)};background:${BG};color:#fff;font:400 16px/1.6 "Manrope",${STACK.sans}}
${R} .d{font-family:"Anton",${STACK.condensed};font-weight:400;text-transform:uppercase;letter-spacing:.005em;line-height:.9}
${R} .wrap{width:min(1280px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
${R} .kick{display:inline-flex;align-items:center;gap:10px;font-size:13px;font-weight:600;letter-spacing:.06em;color:var(--accInk)}
${R} .kick::before{content:"";width:10px;height:10px;background:var(--acc);clip-path:polygon(0 0,100% 50%,0 100%)}
/* buttons: label rolls, ember slab slides in, magnet */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:14px;height:56px;padding:0 26px;font:600 15px/1 "Manrope",${STACK.sans};letter-spacing:.02em;text-transform:uppercase;clip-path:polygon(0 0,100% 0,100% 70%,calc(100% - 16px) 100%,0 100%);overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .4s cubic-bezier(.2,.9,.25,1.5),color .3s}
${R} .btn::before{content:"";position:absolute;inset:0;z-index:-1;background:#fff;transform:translateY(101%);transition:transform .45s cubic-bezier(.7,0,.2,1)}
${R} .btn:is(:hover,:focus-visible)::before{transform:none}
${R} .btn.acc{background:var(--acc);color:var(--onAcc)}
${R} .btn.acc:is(:hover,:focus-visible){color:#0a0a0a}
${R} .btn.ghost{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4);color:#fff;clip-path:none}
${R} .btn.ghost:is(:hover,:focus-visible){color:#0a0a0a}
${R} .btn svg{width:18px;height:18px}
${R} :focus-visible{outline-offset:4px}
/* loader */
${R} .loader{display:none}
${R}.anim .loader{display:flex;position:absolute;z-index:50;inset:0 0 auto;height:max(560px,var(--vh,100svh));align-items:flex-end;justify-content:space-between;padding:clamp(20px,4cqi,56px);background:var(--acc);color:var(--onAcc);transition:clip-path .9s cubic-bezier(.8,0,.2,1) 1.25s;clip-path:inset(0 0 0 0)}
${R}.anim.is-in .loader{clip-path:inset(0 0 100% 0)}
${R} .loader b{font:400 clamp(90px,16cqi,220px)/.8 "Anton",${STACK.condensed};font-variant-numeric:tabular-nums}
${R} .loader span{font-weight:700;letter-spacing:.08em}
/* header */
${R} .hd{position:absolute;z-index:6;inset:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:20px clamp(18px,4cqi,56px)}
${R} .logo{display:flex;align-items:center;gap:10px;font:400 26px/1 "Anton",${STACK.condensed};letter-spacing:.04em}
${R} .logo svg{width:26px;height:26px}
${R} .hd nav{display:flex;gap:28px;font-size:14px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
${R} .hd nav a{position:relative;padding:6px 0;color:rgba(255,255,255,.82)}
${R} .hd nav a::before{content:"";position:absolute;left:-14px;top:50%;width:6px;height:6px;margin-top:-3px;background:var(--acc);transform:scale(0);transition:transform .3s cubic-bezier(.2,.9,.25,1.6)}
${R} .hd nav a:is(:hover,:focus-visible){color:#fff}
${R} .hd nav a:is(:hover,:focus-visible)::before{transform:none}
${R} .hd .btn{height:46px;padding:0 20px;font-size:13px}
/* hero */
${R} .hero{position:relative;height:max(600px,var(--vh,100svh));overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:0 clamp(18px,4cqi,56px) clamp(28px,5cqi,64px)}
${R} .hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 40%;filter:grayscale(.35) contrast(1.1)}
${R} .hero::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,${BG} 4%,rgba(10,10,10,.55) 45%,rgba(10,10,10,.3) 75%,rgba(10,10,10,.75)),radial-gradient(60% 50% at 70% 40%,${alpha(accent, 0.28)},transparent 70%)}
${R}.anim .hero>img{transform:scale(1.18);transition:transform 2.2s cubic-bezier(.16,1,.3,1) 1.5s}
${R}.anim.is-in .hero>img{transform:none}
${R} .hero>*:not(img){position:relative;z-index:2}
${R} .hero h1{font:400 clamp(64px,13.4cqi,220px)/.86 "Anton",${STACK.condensed};text-transform:uppercase;letter-spacing:-.005em}
${R} .hero h1 .em{color:var(--acc);font-style:normal}
${R}.anim .hero h1 .wi{transform:translateY(105%) skewY(6deg);transition:transform .9s cubic-bezier(.2,1.25,.3,1);transition-delay:calc(1.6s + var(--i) * 90ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hrow{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:clamp(18px,2.4cqi,30px)}
${R} .hrow p{max-width:44ch;font-size:17px;color:rgba(255,255,255,.84)}
${R} .hrow .acts{display:flex;flex-wrap:wrap;gap:12px}
${R} .late{transition:opacity .8s ease 2.3s,transform .9s cubic-bezier(.2,.9,.25,1.3) 2.3s}
${R}.anim:not(.is-in) .late{opacity:0;transform:translateY(18px)}
${R} .rate{position:absolute;z-index:3;right:clamp(18px,4cqi,56px);top:clamp(96px,13cqi,150px);padding:14px 18px;background:rgba(20,20,20,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-left:3px solid var(--acc)}
${R} .rate b{display:block;font:400 34px/1 "Anton",${STACK.condensed}}
${R} .rate span{font-size:13px;color:rgba(255,255,255,.75)}
/* strip */
${R} .strip{background:var(--acc);color:var(--onAcc);padding:16px 0;transform:rotate(-1.4deg);margin:clamp(30px,4cqi,50px) -10px}
${R} .strip span{display:inline-flex;align-items:center;gap:26px;padding-right:26px;font:400 30px/1 "Anton",${STACK.condensed};text-transform:uppercase;white-space:nowrap}
${R} .strip span::after{content:"";width:12px;height:12px;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}
/* about */
${R} .about{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5cqi,80px);padding:clamp(60px,8cqi,110px) 0}
${R} .about h2,${R} .h2{font:400 clamp(48px,7cqi,108px)/.9 "Anton",${STACK.condensed};text-transform:uppercase}
${R} .h2 em,${R} .about h2 em{font-style:normal;color:var(--acc)}
${R} .about p{font-size:18px;color:rgba(255,255,255,.8);max-width:46ch}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;margin-top:34px}
${R} .stats div{padding:22px 18px;background:${PANEL}}
${R} .stats b{display:block;font:400 clamp(40px,4.6cqi,64px)/1 "Anton",${STACK.condensed};font-variant-numeric:tabular-nums}
${R} .stats span{font-size:13px;color:rgba(255,255,255,.7)}
/* programmes rail */
${R} .prog{padding:clamp(40px,6cqi,90px) 0}
${R} .phead{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:28px}
${R} .rail{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 clamp(18px,4cqi,56px) 14px;scrollbar-width:thin;scrollbar-color:var(--acc) transparent}
${R} .rail>li{flex:0 0 clamp(260px,26cqi,360px);scroll-snap-align:start}
${R} .pc{position:relative;aspect-ratio:3/4;overflow:hidden;background:${PANEL};display:flex;flex-direction:column;justify-content:flex-end}
${R} .pc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.1);transition:filter .5s,transform .9s cubic-bezier(.2,.8,.2,1)}
${R} .pc::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,rgba(10,10,10,.92),rgba(10,10,10,0) 60%)}
${R} .pc .info{position:relative;z-index:2;padding:22px;isolation:isolate}
${R} .pc .info::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--acc);clip-path:polygon(0 100%,100% 100%,100% 100%,0 100%);transition:clip-path .5s cubic-bezier(.7,0,.2,1)}
${R} .pc .tag{display:inline-block;padding:5px 9px;margin-bottom:12px;background:rgba(255,255,255,.12);font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
${R} .pc h3{font:400 34px/.95 "Anton",${STACK.condensed};text-transform:uppercase}
${R} .pc p{margin-top:8px;font-size:14px;color:rgba(255,255,255,.8)}
${R} .pc:is(:hover,:focus-visible) img{filter:none;transform:scale(1.06)}
${R} .pc:is(:hover,:focus-visible) .info{color:var(--onAcc)}
${R} .pc:is(:hover,:focus-visible) .info p{color:inherit}
${R} .pc:is(:hover,:focus-visible) .info::before{clip-path:polygon(0 0,100% 12%,100% 100%,0 100%)}
${R} .pc:is(:hover,:focus-visible) .tag{background:rgba(0,0,0,.16)}
/* coaches */
${R} .coach{padding:clamp(50px,7cqi,100px) 0}
${R} .cgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:30px}
${R} .cf{position:relative;overflow:hidden;background:${PANEL}}
${R} .cf .im{aspect-ratio:4/5;overflow:hidden}
${R} .cf img{width:100%;height:100%;object-fit:cover;filter:grayscale(1);transition:filter .5s,transform .8s cubic-bezier(.2,.8,.2,1)}
${R} .cf figcaption{padding:16px 18px;border-top:3px solid transparent;transition:border-color .3s}
${R} .cf b{display:block;font:400 24px/1 "Anton",${STACK.condensed};text-transform:uppercase}
${R} .cf span{font-size:13px;color:rgba(255,255,255,.7)}
${R} .cf:hover img{filter:none;transform:scale(1.05)}
${R} .cf:hover figcaption{border-color:var(--acc)}
${R}.anim .cf{clip-path:inset(0 0 100% 0);transition:clip-path .8s cubic-bezier(.7,0,.2,1);transition-delay:calc(var(--d) * 110ms)}
${R}.anim .cf.in{clip-path:inset(0)}
/* passes: tickets */
${R} .pass{padding:clamp(50px,7cqi,100px) 0}
${R} .tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:30px}
${R} .tk{position:relative;display:flex;flex-direction:column;background:#f4f1ea;color:#0a0a0a;padding:26px;transition:transform .5s cubic-bezier(.2,.9,.25,1.4);--cut:radial-gradient(circle at 0 70%,transparent 13px,#000 14px) left/51% 100% no-repeat,radial-gradient(circle at 100% 70%,transparent 13px,#000 14px) right/51% 100% no-repeat;-webkit-mask:var(--cut);mask:var(--cut)}
${R} .tk.best{background:var(--acc);color:var(--onAcc)}
${R} .tk:hover{transform:translateY(-8px) rotate(-1.2deg)}
${R} .tk .top{display:flex;justify-content:space-between;font-size:13px;font-weight:700;letter-spacing:.06em}
${R} .tk h3{margin-top:18px;font:400 46px/.9 "Anton",${STACK.condensed};text-transform:uppercase}
${R} .tk .note{font-size:14px;opacity:.8}
${R} .tk .price{margin-top:20px;font:400 40px/1 "Anton",${STACK.condensed}}
${R} .tk .price small{font:600 13px/1 "Manrope",${STACK.sans}}
${R} .tk ul{margin:20px 0 26px;padding-top:20px;border-top:2px dashed currentColor;display:grid;gap:8px;font-size:14px}
${R} .tk li::before{content:"+ ";font-weight:800}
${R} .tk .btn{margin-top:auto;justify-content:center;background:#0a0a0a;color:#fff}
${R} .tk .btn:is(:hover,:focus-visible){color:#0a0a0a}
${R} .tk .btn::before{background:#fff}
${R} .tk:not(.best) .btn::before{background:var(--acc)}
${R} .tk:not(.best) .btn:is(:hover,:focus-visible){color:var(--onAcc)}
/* quote */
${R} .quote{padding:clamp(60px,8cqi,110px) 0;text-align:center}
${R} .quote p{font:400 clamp(40px,6cqi,90px)/.95 "Anton",${STACK.condensed};text-transform:uppercase;max-width:18ch;margin:0 auto}
${R} .quote p em{font-style:normal;color:var(--acc)}
${R} .quote footer{margin-top:18px;color:rgba(255,255,255,.7)}
/* faq */
${R} .faq{display:grid;grid-template-columns:1fr 1.4fr;gap:clamp(24px,5cqi,80px);padding:clamp(40px,6cqi,90px) 0}
${R} details{border-top:1px solid rgba(255,255,255,.16)}
${R} details:last-child{border-bottom:1px solid rgba(255,255,255,.16)}
${R} summary{display:flex;justify-content:space-between;gap:20px;padding:22px 0;font-size:19px;font-weight:600;cursor:pointer;list-style:none}
${R} summary::-webkit-details-marker{display:none}
${R} summary::after{content:"+";font:400 30px/.8 "Anton",${STACK.condensed};color:var(--acc);transition:transform .35s cubic-bezier(.2,.9,.25,1.5)}
${R} details[open] summary::after{transform:rotate(45deg)}
${R} details p{padding:0 0 22px;color:rgba(255,255,255,.78);max-width:60ch}
/* cta */
${R} .cta{position:relative;overflow:hidden;margin-top:clamp(30px,4cqi,60px);padding:clamp(70px,10cqi,140px) 0;background:var(--acc);color:var(--onAcc);text-align:center}
${R} .cta h2{text-wrap:balance;font:400 clamp(56px,10.5cqi,170px)/.95 "Anton",${STACK.condensed};text-transform:uppercase}
${R} .cta p{margin:18px auto 30px;max-width:46ch;font-size:17px}
${R} .cta form{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
${R} .cta label{display:grid;text-align:left;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
${R} .cta input{height:56px;width:min(300px,80vw);padding:0 16px;border:2px solid currentColor;background:transparent;color:inherit}
${R} .cta input::placeholder{color:inherit;opacity:.65}
${R} .cta .btn{align-self:end;background:#0a0a0a;color:#fff}
${R} .cta .btn::before{background:#fff}
${R} .cta .btn:is(:hover,:focus-visible){color:#0a0a0a}
${R} .cta .note{min-height:1.4em;margin-top:14px;font-weight:600}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:28px clamp(18px,4cqi,56px);font-size:13px;color:rgba(255,255,255,.68)}
${R} .ft a:is(:hover,:focus-visible){color:#fff}
${R} .ft nav{display:flex;gap:20px}
/* crosshair cursor */
${R} .x-h,${R} .x-v{background:var(--acc)}
${R} .x-h{width:30px;height:2px;margin:-1px 0 0 -15px}
${R} .x-v{width:2px;height:30px;margin:-15px 0 0 -1px}
${R} .x-box{width:56px;height:56px;margin:-28px 0 0 -28px;border:2px solid var(--acc);transition:width .28s cubic-bezier(.2,.9,.25,1.6),height .28s cubic-bezier(.2,.9,.25,1.6),margin .28s cubic-bezier(.2,.9,.25,1.6),opacity .2s;opacity:0;clip-path:polygon(0 0,30% 0,30% 4px,4px 4px,4px 30%,0 30%,0 70%,4px 70%,4px calc(100% - 4px),30% calc(100% - 4px),30% 100%,70% 100%,70% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 70%,100% 70%,100% 30%,calc(100% - 4px) 30%,calc(100% - 4px) 4px,70% 4px,70% 0,100% 0,100% 100%,0 100%)}
${R} .x-lbl{margin:22px 0 0 22px;padding:4px 8px;background:var(--acc);color:var(--onAcc);font:700 11px/1 "Manrope",${STACK.sans};letter-spacing:.08em;text-transform:uppercase;opacity:0;transition:opacity .2s}
${R} .wt-cur.lock .x-box{opacity:1}
${R} .wt-cur.lock .x-lbl{opacity:1}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .about,${R} .faq{grid-template-columns:1fr}
  ${R} .cgrid{grid-template-columns:repeat(2,1fr)}
  ${R} .tgrid{grid-template-columns:1fr;max-width:440px}
  ${R} .rate{display:none}
}
@container (max-width:520px){
  ${R} .hd .btn{display:none}
  ${R} .stats{grid-template-columns:1fr}
  ${R} .hrow .acts{width:100%}
  ${R} .hrow .btn{flex:1 1 auto;justify-content:center}
  ${R} .phead{flex-direction:column;align-items:start}
}
`;

const arrow = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 4.5 14.5 9 10 13.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Forge";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Claim free class";
  const body = `
<div class="loader" aria-hidden="true"><span>${esc(name.toUpperCase())}, LOADING THE BAR</span><b>100</b></div>
<header class="hd">
<a class="logo" href="#fg-top" aria-label="${esc(name)}, back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16l-2.5 4H9v3h7l-2.5 4H9v7H4z" fill="${esc(o.accent)}"/></svg>${esc(name.toUpperCase())}</a>
<nav aria-label="Primary"><a href="#fg-programs">Programmes</a><a href="#fg-coaches">Coaches</a><a href="#fg-passes">Passes</a><a href="#fg-faq">FAQ</a></nav>
<a class="btn acc" href="#fg-join" data-magnet data-cur="go">${roll(cta)}</a>
</header>
<section class="hero" id="fg-top" aria-labelledby="fg-h1">
<img src="${img("20439352", 2000)}" alt="An athlete mid-lift under low gym light" fetchpriority="high">
<h1 id="fg-h1">${split(o.headline || "Stop guessing. *Start forging.*", 0)}</h1>
<div class="hrow late"><p>${esc(o.intro)}</p><div class="acts"><a class="btn acc" href="#fg-join" data-magnet data-cur="go">${roll(cta)}${arrow}</a><a class="btn ghost" href="#fg-programs" data-magnet data-cur="go">${roll("See programmes")}</a></div></div>
<div class="rate late" aria-label="Rated 4.9 out of 5 by members"><b>4.9 / 5</b><span>from 640 member reviews</span></div>
</section>
${marquee(["Strength", "Conditioning", "Mobility", "1:1 coaching", "Nutrition", "Community"].map((t) => `<span>${t}</span>`).join(""), "strip", 30)}
<section class="wrap about" aria-labelledby="fg-about">
<h2 id="fg-about">No mirrors. <em>No ego.</em></h2>
<div><p>Started in a basement by four friends who were tired of guessing. Nine years and 1,200 members later the rules are the same: coached sessions, written programmes and a crew that notices when you skip.</p>
<dl class="stats"><div><dt class="sr">Active members</dt><dd><b data-count>1,200+</b><span aria-hidden="true">active members</span></dd></div><div><dt class="sr">Certified coaches</dt><dd><b data-count="120">18</b><span aria-hidden="true">certified coaches</span></dd></div><div><dt class="sr">Member rating</dt><dd><b data-count="240">4.9</b><span aria-hidden="true">member rating out of 5</span></dd></div></dl></div>
</section>
<section class="prog" id="fg-programs" aria-labelledby="fg-prog">
<div class="wrap phead"><div><p class="kick">Programmes</p><h2 class="h2" id="fg-prog">Pick your <em>fight</em></h2></div><p style="max-width:36ch;color:rgba(255,255,255,.75)">Six ways in. Scroll the rail sideways, every programme starts with a free assessment.</p></div>
<ul class="rail" aria-label="Programmes, scroll sideways">${PROGRAMS.map((p) => `<li><a class="pc" href="#fg-join" data-cur="lock" data-label="Train"><img src="${img(p.id, 900)}" alt="" loading="lazy"><span class="info"><span class="tag">${esc(p.tag)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></span></a></li>`).join("")}</ul>
</section>
<section class="wrap coach" id="fg-coaches" aria-labelledby="fg-coach">
<p class="kick">The crew</p><h2 class="h2" id="fg-coach">Coaches who <em>count reps</em></h2>
<div class="cgrid">${COACHES.map((c, i) => `<figure class="cf" data-in style="--d:${i}" data-cur="lock" data-label="Coach"><div class="im"><img src="${img(c.id, 800)}" alt="${esc(c.name)}, ${esc(c.role.toLowerCase())}" loading="lazy"></div><figcaption><b>${esc(c.name)}</b><span>${esc(c.role)}</span></figcaption></figure>`).join("")}</div>
</section>
<section class="wrap pass" id="fg-passes" aria-labelledby="fg-pass">
<p class="kick">Passes</p><h2 class="h2" id="fg-pass">No contracts. <em>Just work.</em></h2>
<div class="tgrid">${PASSES.map((p) => `<article class="tk${p.best ? " best" : ""}" aria-label="${esc(p.name)} pass"><div class="top"><span>PASS ${p.n}</span><span>${p.best ? "MOST POPULAR" : "MONTHLY"}</span></div><h3>${esc(p.name)}</h3><p class="note">${esc(p.note)}</p><p class="price">${esc(p.price)} <small>/ month</small></p><ul>${p.pts.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><a class="btn" href="#fg-join" data-magnet data-cur="go">${roll(`Choose ${p.name}`)}</a></article>`).join("")}</div>
</section>
<section class="wrap quote" aria-label="A member review"><blockquote><p>Down 14 kg in 16 weeks and <em>my back pain is gone.</em></p><footer>Rohan G., coached member</footer></blockquote></section>
<section class="wrap faq" id="fg-faq" aria-labelledby="fg-faq-h">
<div><p class="kick">FAQ</p><h2 class="h2" id="fg-faq-h">Straight <em>answers</em></h2></div>
<div>${FAQ.map(([q, a]) => `<details><summary data-cur="go">${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</section>
<section class="cta" id="fg-join" aria-labelledby="fg-join-h">
<div class="wrap">
<h2 id="fg-join-h">${emph("First class is on us")}</h2>
<p>Leave your number and a coach calls you within a day to book your free session. Sector 29, Gurugram. Open 5 am to 11 pm.</p>
<form><label>Phone number<input type="tel" name="phone" autocomplete="tel" placeholder="+91 98765 43210" required></label><button class="btn" type="submit" data-magnet data-cur="go">${roll(cta)}${arrow}</button></form>
<p class="note" data-note role="status"></p>
</div>
</section>
<footer class="ft"><span>${esc(name)} is a sample business. Prices, figures and reviews are placeholders.</span><nav aria-label="Footer"><a href="#fg-programs">Programmes</a><a href="#fg-passes">Passes</a><a href="#fg-join">Free class</a></nav></footer>`;
  return shell(o, "wt-fg", "", CSS(o.accent), "strength-club-website.css", body, `<div class="x-box"></div><div class="x-h"></div><div class="x-v"></div><div class="x-lbl">Train</div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  // The loader counts 000 -> 100 while the hero waits behind it.
  const num = ctx.el.querySelector<HTMLElement>(".loader b");
  if (num && !ctx.reduced) {
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 1150);
      num.textContent = String(Math.round(100 * (1 - Math.pow(1 - t, 3)))).padStart(3, "0");
      if (t < 1) ctx.frame(step);
    };
    ctx.frame(step);
  }
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const h = layer?.querySelector<HTMLElement>(".x-h");
  const v = layer?.querySelector<HTMLElement>(".x-v");
  const box = layer?.querySelector<HTMLElement>(".x-box");
  const lbl = layer?.querySelector<HTMLElement>(".x-lbl");
  let bx = -100;
  let by = -100;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!h || !v || !box || !lbl) return;
      const speed = Math.hypot(s.vx, s.vy);
      const stretch = 1 + Math.min(2.2, speed / 900);
      const ang = Math.atan2(s.vy, s.vx);
      const pulse = s.down ? 0.7 : 1;
      // The crosshair snaps to the pointer and stretches along its direction of travel.
      h.style.transform = `translate(${s.x}px,${s.y}px) rotate(${ang}rad) scale(${stretch * pulse},1)`;
      v.style.transform = `translate(${s.x}px,${s.y}px) rotate(${ang}rad) scale(1,${pulse / Math.sqrt(stretch)})`;
      let tx = s.x;
      let ty = s.y;
      let size = 56;
      if (s.kind === "lock" && s.target) {
        const r = s.box(s.target.getBoundingClientRect());
        tx = r.x + r.w / 2;
        ty = r.y + r.h / 2;
        size = Math.min(r.w, r.h) * 0.42;
        tx += (s.x - tx) * 0.25;
        ty += (s.y - ty) * 0.25;
      }
      const k = Math.min(1, dt * 22);
      bx += (tx - bx) * k;
      by += (ty - by) * k;
      box.style.width = box.style.height = `${size}px`;
      box.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
      box.style.transform = `translate(${bx}px,${by}px)`;
      lbl.style.transform = `translate(${s.x}px,${s.y}px)`;
    },
    (s) => {
      if (!layer || !lbl) return;
      layer.classList.toggle("lock", s.kind === "lock" || s.kind === "go");
      lbl.textContent = s.target?.dataset.label || (s.kind === "go" ? "Go" : "");
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
