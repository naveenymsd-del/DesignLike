/**
 * Jewellery house website: a quiet-luxury landing page for a fictional Jaipur
 * goldsmith. Ivory, espresso and soft gold; a curtain that parts on load, a
 * photo hero, tilting collection cards with a gold sheen, a product grid you
 * inspect with a gold loupe cursor, a dark services list, a review and a
 * viewing form.
 */
import { boot, cursor, emph, esc, inkOn, marquee, px, readable, roll, shell, split, STACK, tilt, baseCss, alpha, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["5043048", "37601639", "37485307", "12427696", "28347073", "7093769", "32700179", "33154729", "8031399", "10976653", "2735981", "33023960", "29038003"];

const IVORY = "#fbf8f3";
const INK = "#1f1a16";
const BROWN = "#33251c";
const SAND = "#efe7db";

const COLLECTIONS = [
  { name: "Necklaces", id: "5043048", note: "Kundan, polki and temple gold" },
  { name: "Jhumkas", id: "37601639", note: "Bells that catch the light" },
  { name: "Bangles", id: "37485307", note: "Stacked, never matched" },
  { name: "Rings", id: "12427696", note: "Solitaires and heirloom bands" },
  { name: "Bridal sets", id: "28347073", note: "Planned over three visits" },
];

const PRODUCTS = [
  { name: "Kesari kundan pendant", meta: "22K gold, kundan, pearl drop", price: "₹48,500", id: "7093769" },
  { name: "Noor solitaire pendant", meta: "18K gold, natural sapphire", price: "₹36,900", id: "32700179" },
  { name: "Firoza bridal set", meta: "Kundan choker, earrings, maang tikka", price: "₹1,86,000", id: "33154729" },
  { name: "Mor peacock studs", meta: "22K gold, ruby and emerald enamel", price: "₹27,400", id: "8031399" },
  { name: "Gulab twin rings", meta: "18K rose gold, diamonds", price: "₹64,800", id: "10976653" },
  { name: "Ansu pear diamond ring", meta: "18K white gold, 0.6 ct diamond", price: "₹1,12,000", id: "2735981" },
];

const SERVICES = [
  { title: "Personal styling", text: "One-to-one sessions at the store, pieces matched to your outfit and a trousseau planned with you." },
  { title: "Craft and care", text: "Free cleaning and polishing for life, pearl re-stringing and stone checks before every wedding season." },
  { title: "Lifetime promise", text: "BIS hallmarked 22K and 18K gold, exchange at the day's rate, resizing in our own workshop." },
];

const R = ".wt-jw";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--gold:${accent};--goldInk:${readable(accent, IVORY, 4.6)};--goldDk:${readable(accent, BROWN, 4.6)};--onGold:${inkOn(accent, INK, "#ffffff")};--focus:${readable(accent, IVORY, 3.2)};background:${IVORY};color:${INK};font:300 16px/1.6 "Jost",${STACK.sans}}
${R} .serif{font-family:"Cormorant Garamond",${STACK.serif};font-weight:400;letter-spacing:-.01em}
${R} em{font-style:italic;color:var(--goldInk)}
${R} .wrap{width:min(1240px,100% - 2 * clamp(20px,4cqi,56px));margin-inline:auto}
${R} .eyebrow{display:flex;align-items:center;gap:12px;font-size:13px;letter-spacing:.04em;color:#6b5d50}
${R} .eyebrow::before{content:"";width:28px;height:1px;background:var(--gold)}
/* buttons: a gold fill sweeps in from the left; magnet lean on hover */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:15px 26px;border-radius:999px;font:400 15px/1 "Jost",${STACK.sans};letter-spacing:.02em;overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .6s cubic-bezier(.2,.9,.25,1.4),color .4s,box-shadow .4s}
${R} .btn::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--gold);transform:scaleX(0);transform-origin:0 50%;transition:transform .55s cubic-bezier(.7,0,.2,1)}
${R} .btn:is(:hover,:focus-visible)::before{transform:none}
${R} .btn.dark{background:${INK};color:${IVORY}}
${R} .btn.dark:is(:hover,:focus-visible){color:var(--onGold)}
${R} .btn.line{box-shadow:inset 0 0 0 1px currentColor}
${R} .btn.line:is(:hover,:focus-visible){color:var(--onGold);box-shadow:inset 0 0 0 1px var(--gold)}
${R} .btn svg{width:16px;height:16px;transition:transform .5s cubic-bezier(.2,.9,.25,1.4)}
${R} .btn:is(:hover,:focus-visible) svg{transform:translateX(4px)}
/* curtain */
${R} .curtain{display:none}
${R}.anim .curtain{display:block;position:absolute;inset:0 0 auto;height:max(560px,var(--vh,100svh));z-index:40;pointer-events:none}
${R} .curtain i{position:absolute;top:0;bottom:0;width:50.5%;background:${IVORY};transition:transform 1.5s cubic-bezier(.76,0,.18,1) .55s}
${R} .curtain i:first-of-type{left:0}${R} .curtain i:last-of-type{right:0}
${R} .curtain b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:400 22px/1 "Cormorant Garamond",${STACK.serif};letter-spacing:.5em;text-indent:.5em;color:var(--goldInk);transition:opacity .5s ease .35s}
${R}.is-in .curtain i:first-of-type{transform:translateX(-101%)}
${R}.is-in .curtain i:last-of-type{transform:translateX(101%)}
${R}.is-in .curtain b{opacity:0}
/* header */
${R} .hd{position:absolute;z-index:5;inset:0 0 auto;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;padding:22px clamp(20px,4cqi,56px);color:${IVORY}}
${R} .hd nav{display:flex;gap:clamp(16px,2.4cqi,34px);font-size:14px}
${R} .hd nav a{position:relative;padding:6px 0}
${R} .hd nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--gold);transform:scaleX(0);transform-origin:100% 50%;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
${R} .hd nav a:is(:hover,:focus-visible)::after{transform:none;transform-origin:0 50%}
${R} .logo{font:500 24px/1 "Cormorant Garamond",${STACK.serif};letter-spacing:.42em;text-indent:.42em;text-transform:uppercase}
${R} .hd .btn{justify-self:end;padding:12px 20px;font-size:14px;background:rgba(251,248,243,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(251,248,243,.4)}
${R} .hd .btn:is(:hover,:focus-visible){color:var(--onGold)}
/* hero */
${R} .hero{position:relative;height:max(560px,var(--vh,100svh));overflow:hidden;color:${IVORY};background:${BROWN}}
${R} .hero>img{position:absolute;top:0;right:0;width:60%;height:100%;object-fit:cover;object-position:50% 38%}
${R}.anim .hero>img{transform:scale(1.14);transition:transform 2.8s cubic-bezier(.2,.7,.1,1) .7s}
${R}.anim.is-in .hero>img{transform:none}
${R} .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,${BROWN} 0%,${BROWN} 40%,rgba(51,37,28,.55) 52%,rgba(51,37,28,0) 70%),linear-gradient(0deg,rgba(24,16,10,.55),transparent 35%)}
${R} .hcopy{position:absolute;z-index:2;left:clamp(20px,4cqi,56px);bottom:clamp(40px,8cqi,96px);max-width:min(620px,52%)}
${R} .hcopy h1{font:300 clamp(46px,6.4cqi,96px)/.98 "Cormorant Garamond",${STACK.serif};letter-spacing:-.02em;text-wrap:balance}
${R} .hcopy h1 .em{font-style:italic;color:#e9cf9f}
${R}.anim .hcopy h1 .wi{transform:translateY(110%);transition:transform 1.3s cubic-bezier(.16,1,.3,1);transition-delay:calc(1.1s + var(--i) * 70ms)}
${R}.anim.is-in .hcopy h1 .wi{transform:none}
${R} .hcopy p{margin-top:22px;max-width:46ch;font-size:17px;color:rgba(251,248,243,.86)}
${R} .hcta{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
${R} .hcta .btn.light{background:${IVORY};color:${INK}}
${R} .hcta .btn.light:is(:hover,:focus-visible){color:var(--onGold)}
${R} .hcta .btn.line{color:${IVORY}}
${R} .fadein{transition:opacity 1s ease 1.8s}
${R}.anim:not(.is-in) .fadein{opacity:0}
${R} .hall{position:absolute;z-index:2;right:clamp(20px,4cqi,56px);bottom:clamp(40px,8cqi,96px);width:250px;padding:16px;border-radius:14px;background:rgba(251,248,243,.94);color:${INK};display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}
${R} .hall img{width:64px;height:64px;border-radius:10px;object-fit:cover}
${R} .hall b{display:block;font:500 19px/1.1 "Cormorant Garamond",${STACK.serif}}
${R} .hall span{font-size:13px;color:#5f5246}
/* promise strip */
${R} .strip{border-block:1px solid #e6dccd;padding:18px 0;font:italic 400 22px/1 "Cormorant Garamond",${STACK.serif};color:#5f5246}
${R} .strip span{display:inline-flex;align-items:center;gap:28px;padding-right:28px;white-space:nowrap}
${R} .strip span::after{content:"";width:6px;height:6px;transform:rotate(45deg);background:var(--gold)}
/* about */
${R} .about{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(28px,6cqi,96px);align-items:center;padding:clamp(80px,10cqi,140px) 0}
${R} .about h2,${R} .sec-h{font:300 clamp(38px,4.6cqi,68px)/1.02 "Cormorant Garamond",${STACK.serif};letter-spacing:-.015em;text-wrap:balance}
${R} .about p.lead{margin-top:22px;max-width:48ch;color:#54483d;font-size:17px}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:40px;padding-top:28px;border-top:1px solid #e6dccd}
${R} .stats b{display:block;font:400 clamp(34px,3.6cqi,50px)/1 "Cormorant Garamond",${STACK.serif};font-variant-numeric:tabular-nums}
${R} .stats span{font-size:14px;color:#6b5d50}
${R} .portrait{position:relative;aspect-ratio:4/5;border-radius:999px 999px 18px 18px;overflow:hidden;background:${SAND}}
${R} .portrait img{width:100%;height:100%;object-fit:cover}
${R}.anim .portrait{clip-path:inset(100% 0 0 0 round 999px 999px 18px 18px);transition:clip-path 1.4s cubic-bezier(.7,0,.2,1)}
${R}.anim .portrait.in{clip-path:inset(0 0 0 0 round 999px 999px 18px 18px)}
/* collections: tilting cards with a gold sheen */
${R} .cols{padding:clamp(70px,9cqi,120px) 0;background:${SAND}}
${R} .cols-head{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:clamp(30px,4cqi,54px)}
${R} .cols-head p{max-width:40ch;color:#54483d}
${R} .cgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(10px,1.4cqi,18px);perspective:1100px}
${R} .card{position:relative;display:block;aspect-ratio:3/4.4;border-radius:16px;overflow:hidden;background:${BROWN};color:${IVORY};transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.9,.25,1.2),box-shadow .5s}
${R} .card:nth-child(even){margin-top:clamp(18px,3cqi,46px)}
${R} .card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
${R} .card::before{content:"";position:absolute;inset:0;z-index:1;background:radial-gradient(circle at var(--gx,50%) var(--gy,30%),${alpha(accent, 0.45)},transparent 46%);mix-blend-mode:soft-light;opacity:0;transition:opacity .5s}
${R} .card::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(20,12,6,.78),rgba(20,12,6,0) 55%)}
${R} .card .cap{position:absolute;z-index:2;left:18px;right:18px;bottom:18px;transform:translateZ(40px)}
${R} .card h3{font:400 clamp(22px,2.1cqi,30px)/1 "Cormorant Garamond",${STACK.serif}}
${R} .card .cap span{display:block;margin-top:8px;font-size:13px;color:rgba(251,248,243,.86);max-height:0;opacity:0;overflow:hidden;transition:max-height .5s,opacity .5s}
${R} .card:is(:hover,:focus-visible){box-shadow:0 40px 60px -30px rgba(40,24,10,.7)}
${R} .card:is(:hover,:focus-visible)::before{opacity:1}
${R} .card:is(:hover,:focus-visible) img{transform:scale(1.06)}
${R} .card:is(:hover,:focus-visible) .cap span{max-height:3em;opacity:1}
/* products: inspect with the loupe */
${R} .shop{padding:clamp(80px,10cqi,140px) 0}
${R} .pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(18px,2.4cqi,34px) clamp(14px,2cqi,26px);margin-top:clamp(30px,4cqi,54px)}
${R} .prod a{display:block}
${R} .ph{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:${SAND}}
${R} .ph img{width:100%;height:100%;object-fit:cover;transition:transform 1s cubic-bezier(.2,.8,.2,1)}
${R}:not(.cur-on) .prod a:is(:hover,:focus-visible) .ph img{transform:scale(1.07)}
${R} .ph .tag{position:absolute;left:12px;top:12px;padding:6px 10px;border-radius:999px;background:rgba(251,248,243,.92);font-size:12px;color:#4b3f35}
${R} .prod h3{margin-top:16px;font:400 23px/1.15 "Cormorant Garamond",${STACK.serif}}
${R} .prod p{display:flex;justify-content:space-between;gap:12px;margin-top:4px;font-size:14px;color:#6b5d50}
${R} .prod p b{font-weight:400;color:${INK}}
${R}.anim .prod .ph{clip-path:inset(0 0 100% 0 round 14px);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1);transition-delay:calc(var(--d,0) * 90ms)}
${R}.anim .prod.in .ph{clip-path:inset(0 0 0 0 round 14px)}
/* services */
${R} .svc{background:${BROWN};color:${IVORY};padding:clamp(80px,10cqi,130px) 0}
${R} .svc .eyebrow{color:#d8cbb8}
${R} .svc .sec-h em{color:#e9cf9f}
${R} .rows{margin-top:clamp(30px,4cqi,50px);border-top:1px solid rgba(251,248,243,.18)}
${R} .row{position:relative;display:grid;grid-template-columns:60px 1fr 1.2fr;gap:24px;align-items:baseline;padding:28px 0;border-bottom:1px solid rgba(251,248,243,.18)}
${R} .row::after{content:"";position:absolute;left:0;bottom:-1px;height:1px;width:100%;background:var(--gold);transform:scaleX(0);transform-origin:0 50%;transition:transform .8s cubic-bezier(.7,0,.2,1)}
${R} .row:hover::after{transform:none}
${R} .row span{font:italic 400 20px/1 "Cormorant Garamond",${STACK.serif};color:var(--goldDk)}
${R} .row h3{font:400 clamp(26px,2.8cqi,40px)/1.05 "Cormorant Garamond",${STACK.serif};transition:transform .6s cubic-bezier(.2,.8,.2,1)}
${R} .row:hover h3{transform:translateX(12px)}
${R} .row p{color:rgba(251,248,243,.78)}
/* review */
${R} .quote{padding:clamp(80px,10cqi,140px) 0;text-align:center}
${R} .quote blockquote p{max-width:26ch;margin:0 auto;font:300 clamp(30px,3.8cqi,54px)/1.12 "Cormorant Garamond",${STACK.serif};text-wrap:balance}
${R} .quote footer{margin-top:22px;font-size:14px;color:#6b5d50}
/* visit */
${R} .visit{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,80px);padding-bottom:clamp(80px,10cqi,130px)}
${R} .visit dl{display:grid;gap:18px;margin-top:28px}
${R} .visit dt{font-size:13px;color:#6b5d50}
${R} .visit dd{font:400 22px/1.25 "Cormorant Garamond",${STACK.serif}}
${R} form{display:grid;gap:14px;padding:clamp(22px,3cqi,36px);border-radius:20px;background:${SAND}}
${R} label{display:grid;gap:6px;font-size:13px;color:#54483d}
${R} input,${R} select{height:48px;padding:0 14px;border-radius:10px;border:1px solid #d8cbb8;background:${IVORY}}
${R} input:focus-visible,${R} select:focus-visible{outline:2px solid var(--focus);outline-offset:1px}
${R} form .btn{justify-self:start;margin-top:6px}
${R} .note{min-height:1.4em;font-size:13px;color:#54483d}
/* footer */
${R} .ft{background:${INK};color:#d8cbb8;padding:60px 0 0;overflow:hidden}
${R} .ft .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:20px;font-size:14px}
${R} .ft nav{display:flex;gap:22px}
${R} .ft nav a:is(:hover,:focus-visible){color:${IVORY}}
${R} .ft .big{margin-top:40px;text-align:center;font:300 clamp(80px,21cqi,320px)/.78 "Cormorant Garamond",${STACK.serif};letter-spacing:.06em;color:transparent;-webkit-text-stroke:1px ${alpha(accent, 0.55)};white-space:nowrap;user-select:none}
/* loupe cursor */
${R} .c-ring{width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;border:1px solid var(--gold);transition:width .45s cubic-bezier(.2,.9,.25,1.3),height .45s cubic-bezier(.2,.9,.25,1.3),margin .45s cubic-bezier(.2,.9,.25,1.3),background .3s,border-color .3s}
${R} .c-dot{width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:var(--gold)}
${R} .c-lens{width:170px;height:170px;margin:-85px 0 0 -85px;border-radius:50%;background-color:${SAND};background-repeat:no-repeat;box-shadow:0 0 0 1px var(--gold),0 0 0 5px rgba(251,248,243,.65),0 0 0 6px ${alpha(accent, 0.5)},0 24px 50px -16px rgba(30,18,8,.6);transform:scale(0);opacity:0;transition:transform .45s cubic-bezier(.2,.9,.25,1.3),opacity .25s}
${R} .wt-cur.lens .c-lens{opacity:1}
${R} .wt-cur.lens .c-ring{width:0;height:0;margin:0;border-color:transparent}
${R} .wt-cur.link .c-ring{width:62px;height:62px;margin:-31px 0 0 -31px;background:${alpha(accent, 0.18)}}
${R} .wt-cur.dark .c-ring{border-color:#e9cf9f}
@container (max-width:980px){
  ${R} .cgrid{grid-template-columns:repeat(3,1fr)}
  ${R} .card:nth-child(n+4){display:none}
  ${R} .hall{display:none}
}
@container (max-width:760px){
  ${R} .hd{grid-template-columns:1fr auto}
  ${R} .hd nav{display:none}
  ${R} .logo{justify-self:start;font-size:20px}
  ${R} .hero>img{width:100%}
  ${R} .hero::after{background:linear-gradient(0deg,rgba(40,28,20,.94) 0%,rgba(40,28,20,.78) 45%,rgba(40,28,20,.1) 80%)}
  ${R} .hcopy{max-width:none;right:clamp(20px,4cqi,56px)}
  ${R} .about,${R} .visit{grid-template-columns:1fr}
  ${R} .portrait{max-width:420px}
  ${R} .cols-head{flex-direction:column;align-items:start}
  ${R} .cgrid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}
  ${R} .card{flex:0 0 66%;scroll-snap-align:start;display:block!important;margin-top:0!important}
  ${R} .card .cap span{max-height:3em;opacity:1}
  ${R} .pgrid{grid-template-columns:1fr 1fr}
  ${R} .row{grid-template-columns:40px 1fr}
  ${R} .row p{grid-column:2}
  ${R} .stats{gap:10px}
}
@container (max-width:460px){
  ${R} .pgrid{grid-template-columns:1fr}
  ${R} .stats b{font-size:28px}
  ${R} .hcopy p{font-size:16px}
  ${R} .hd .btn{display:none}
}
`;

const arrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function markup(o: Opts): string {
  const name = o.name.trim() || "Kanak Jewels";
  const short = name.split(/\s+/)[0];
  const img = (id: string, w: number) => esc(px(o, id, w));
  const body = `
<div class="curtain" aria-hidden="true"><i></i><i></i><b>${esc(short)}</b></div>
<header class="hd">
<nav aria-label="Primary"><a href="#jw-collections">Collections</a><a href="#jw-shop">New pieces</a><a href="#jw-care">Care</a></nav>
<a class="logo" href="#jw-top" aria-label="${esc(name)}, back to top">${esc(short)}</a>
<a class="btn" href="#jw-visit" data-magnet data-cur="link">${roll(o.cta || "Book a viewing")}</a>
</header>
<section class="hero" id="jw-top" aria-labelledby="jw-h1">
<img src="${img("33023960", 1600)}" alt="A bride in a red dupatta wearing a gold choker, chandbali earrings and a maang tikka" fetchpriority="high">
<div class="hcopy">
<h1 id="jw-h1">${split(o.headline || "Jewellery that speaks in *quiet gold.*", 0)}</h1>
<p class="fadein">${esc(o.intro)}</p>
<div class="hcta fadein"><a class="btn light" href="#jw-visit" data-magnet data-cur="link">${roll(o.cta || "Book a viewing")}${arrow}</a><a class="btn line" href="#jw-collections" data-magnet data-cur="link">${roll("Explore collections")}</a></div>
</div>
<aside class="hall fadein" aria-label="Featured piece"><img src="${img("7093769", 300)}" alt="The Kesari kundan pendant"><div><b>Kesari pendant</b><span>22K, BIS hallmarked. From ₹48,500</span></div></aside>
</section>
${marquee(["22K hallmarked gold", "Kundan and polki", "Bridal trousseau", "Lifetime polishing", "Gold exchange", "Insured delivery"].map((t) => `<span>${t}</span>`).join(""), "strip", 46)}
<section class="wrap about" aria-labelledby="jw-about">
<div>
<p class="eyebrow">Since 1979, Johari Bazaar</p>
<h2 id="jw-about">Crafted with purpose, <em>designed to last</em></h2>
<p class="lead">Three generations of goldsmiths setting kundan and meenakari by hand in the same small workshop. Every piece is weighed in front of you, hallmarked and made to be handed down.</p>
<dl class="stats"><div><dt class="sr">Years of craft</dt><dd><b data-count>45+</b><span aria-hidden="true">years of craft</span></dd></div><div><dt class="sr">Families served</dt><dd><b data-count="150">12,000+</b><span aria-hidden="true">families served</span></dd></div><div><dt class="sr">Hallmarked</dt><dd><b data-count="300">100%</b><span aria-hidden="true">hallmarked gold</span></dd></div></dl>
</div>
<figure class="portrait" data-in data-cur="loupe"><img src="${img("29038003", 1100)}" alt="A woman in a festive saree wearing layered gold necklaces" loading="lazy"></figure>
</section>
<section class="cols" id="jw-collections" aria-labelledby="jw-cols">
<div class="wrap">
<div class="cols-head"><div><p class="eyebrow">Collections</p><h2 class="sec-h" id="jw-cols">Shop by <em>occasion</em></h2></div><p>Five families of pieces, each made in small runs. Hover a card to tilt it into the light.</p></div>
<div class="cgrid">${COLLECTIONS.map((c) => `<a class="card" href="#jw-shop" data-cur="link"><img src="${img(c.id, 800)}" alt="" loading="lazy"><span class="cap"><h3>${esc(c.name)}</h3><span>${esc(c.note)}</span></span></a>`).join("")}</div>
</div>
</section>
<section class="wrap shop" id="jw-shop" aria-labelledby="jw-shop-h">
<p class="eyebrow">New this season</p>
<h2 class="sec-h" id="jw-shop-h">Look closer. <em>Every setting is by hand.</em></h2>
<ul class="pgrid">${PRODUCTS.map((p, i) => `<li class="prod" data-in style="--d:${i % 3}"><a href="#jw-visit" data-cur="loupe" aria-label="${esc(p.name)}, ${esc(p.price)}: book a viewing"><div class="ph"><img src="${img(p.id, 1000)}" alt="${esc(p.name)}: ${esc(p.meta)}" loading="lazy">${i === 2 ? `<span class="tag">Bridal</span>` : ""}</div><h3>${esc(p.name)}</h3><p><span>${esc(p.meta)}</span><b>${esc(p.price)}</b></p></a></li>`).join("")}</ul>
</section>
<section class="svc" id="jw-care" aria-labelledby="jw-care-h" data-cur="dark">
<div class="wrap">
<p class="eyebrow">Signature services</p>
<h2 class="sec-h" id="jw-care-h">Care that lasts <em>longer than the shine</em></h2>
<div class="rows">${SERVICES.map((s, i) => `<div class="row"><span>0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("")}</div>
</div>
</section>
<section class="wrap quote" aria-label="A customer review">
<blockquote><p>“They remade my grandmother's necklace for my wedding and kept <em>every old stone</em>.”</p><footer>Ritika S., Jaipur</footer></blockquote>
</section>
<section class="wrap visit" id="jw-visit" aria-labelledby="jw-visit-h">
<div>
<p class="eyebrow">Visit the store</p>
<h2 class="sec-h" id="jw-visit-h">${emph("Sit with us over *chai and gold.*")}</h2>
<dl><div><dt>Address</dt><dd>Johari Bazaar Road, Jaipur 302003</dd></div><div><dt>Hours</dt><dd>Monday to Saturday, 11 am to 8 pm</dd></div><div><dt>Phone</dt><dd>+91 98765 43210</dd></div></dl>
</div>
<form aria-labelledby="jw-form-h">
<h3 id="jw-form-h" class="serif" style="font-size:28px">Book a private viewing</h3>
<label>Your name<input name="name" autocomplete="name" required></label>
<label>Phone<input name="phone" type="tel" autocomplete="tel" required></label>
<label>Interested in<select name="interest"><option>Bridal sets</option><option>Festive gold</option><option>Everyday pieces</option><option>Remaking an heirloom</option></select></label>
<button class="btn dark" type="submit" data-magnet data-cur="link">${roll("Request a viewing")}${arrow}</button>
<p class="note" data-note role="status"></p>
</form>
</section>
<footer class="ft">
<div class="wrap"><span>${esc(name)} is a sample business. Prices and reviews are placeholders.</span><nav aria-label="Footer"><a href="#jw-collections">Collections</a><a href="#jw-shop">New pieces</a><a href="#jw-visit">Visit</a></nav></div>
<p class="big" aria-hidden="true">${esc(short)}</p>
</footer>`;
  return shell(o, "wt-jw", "", CSS(o.accent), "jewellery-house-website.css", body, `<div class="c-lens"></div><div class="c-ring"></div><div class="c-dot"></div>`);
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  tilt(ctx, Array.from(ctx.el.querySelectorAll<HTMLElement>(".card")), 7);
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const ring = layer?.querySelector<HTMLElement>(".c-ring");
  const dot = layer?.querySelector<HTMLElement>(".c-dot");
  const lens = layer?.querySelector<HTMLElement>(".c-lens");
  let rx = -100;
  let ry = -100;
  let lensScale = 0;
  const ZOOM = 2.4;
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!ring || !dot || !lens || !layer) return;
      const k = Math.min(1, dt * 16);
      rx += (s.x - rx) * k;
      ry += (s.y - ry) * k;
      dot.style.transform = `translate(${s.x}px,${s.y}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      const pic = s.kind === "loupe" ? s.target?.querySelector("img") : null;
      lensScale += ((pic ? 1 : 0) - lensScale) * Math.min(1, dt * 12);
      lens.style.transform = `translate(${rx}px,${ry}px) scale(${lensScale.toFixed(3)})`;
      if (pic && pic.naturalWidth) {
        const b = s.box(pic.getBoundingClientRect());
        const sc = Math.max(b.w / pic.naturalWidth, b.h / pic.naturalHeight);
        const dw = pic.naturalWidth * sc;
        const dh = pic.naturalHeight * sc;
        const ix = rx - b.x - (b.w - dw) / 2;
        const iy = ry - b.y - (b.h - dh) / 2;
        lens.style.backgroundSize = `${dw * ZOOM}px ${dh * ZOOM}px`;
        lens.style.backgroundPosition = `${85 - ix * ZOOM}px ${85 - iy * ZOOM}px`;
      }
    },
    (s) => {
      if (!layer || !lens) return;
      const pic = s.kind === "loupe" ? s.target?.querySelector("img") : null;
      if (pic) lens.style.backgroundImage = `url("${(pic.currentSrc || pic.src).replace(/"/g, "%22")}")`;
      layer.classList.toggle("lens", Boolean(pic));
      layer.classList.toggle("link", s.kind === "link");
      layer.classList.toggle("dark", s.kind === "dark");
    },
  );
  return () => {
    stop();
    ctx.done();
  };
}
