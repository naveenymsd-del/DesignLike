/**
 * Play school website: a warm, bouncy landing page for a fictional Bengaluru
 * play school. Cream page, deep green ink, mint and peach tiles and one sunny
 * accent, set in Outfit. On load the sun's rays spin open behind the hero photo,
 * the photo pops into its blob, the headline words bounce in and three balloons
 * float up. The cursor is a crayon that scribbles a waxy trail and throws stars
 * when you click.
 */
import { alpha, baseCss, boot, cursor, emph, esc, inkOn, px, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  name: string;
  headline: string;
  intro: string;
  cta: string;
  accent: string;
}

export const PHOTOS = ["8612983", "30279471", "8613055", "31864418", "29279438", "8612926", "8613069", "40282972", "8535234"];

const CREAM = "#f6f2ea";
const GREEN = "#1f3a2e";
const MINT = "#dcebd9";
const PEACH = "#fde3d3";
const LILAC = "#ebe5fb";
const BUTTER = "#fff1c9";
const MUTED = "#4a5c53";

const TILES = [
  { bg: PEACH, title: "Fresh meals", text: "Simple home-cooked food made in our kitchen each morning.", icon: `<path d="M6 20h20a10 10 0 0 1-20 0Z" /><path d="M11 14c0-3 3-3 3-6M17 14c0-3 3-3 3-6" />` },
  { bg: MINT, title: "Play-based learning", text: "Curiosity leads the way, and our teachers follow with care.", icon: `<path d="M8 26 24 6" /><path d="M24 6c-6 0-10 2-12 6l8 4c3-2 4-5 4-10Z" />` },
  { bg: LILAC, title: "Safe and caring", text: "CCTV for parents, trained staff and a nurse on call.", icon: `<path d="M16 4 6 8v7c0 6 4 10 10 13 6-3 10-7 10-13V8Z" /><path d="m11 16 4 4 6-7" />` },
];

const DAY = [
  ["8:30 am", "Hello and free play", "Warm welcomes, open shelves and time to settle in at their own pace."],
  ["9:30 am", "Circle time", "Songs, rhymes in English and Kannada, and a little chat about the day."],
  ["10:30 am", "Snack and garden", "Fresh fruit, then digging, watering and racing in our garden."],
  ["11:30 am", "Studio time", "Painting, clay, building blocks and music until lunch."],
  ["12:30 pm", "Home-cooked lunch", "Dal, rice, sabzi and curd from our own kitchen, then a quiet rest."],
];

const PROGRAMMES = [
  { age: "Ages 1.5 to 3", name: "Little Sprouts", text: "Gentle first steps with soft play, songs and plenty of cuddles.", id: "30279471", bg: PEACH, pts: ["1 teacher for 5 children", "Sensory play every day", "Nap room and feeding help"] },
  { age: "Ages 3 to 4", name: "Curious Minds", text: "Messy art, first words and friendships that grow day by day.", id: "8613055", bg: MINT, pts: ["Phonics through stories", "Art and music studio", "Weekly nature walks"] },
  { age: "Ages 4 to 6", name: "Ready for School", text: "Letters, numbers and confident little voices, all learned through play.", id: "31864418", bg: LILAC, pts: ["Montessori maths", "Show and tell", "Big-school readiness report"] },
];

const PLANS = [
  { name: "Half day", note: "Mornings, 8:30 am to 12:30 pm", price: "₹9,500", pts: ["Breakfast and fruit snack", "Morning play and garden time", "Daily photo updates"] },
  { name: "Full day", note: "8:30 am to 5:30 pm, Monday to Friday", price: "₹15,900", best: true, pts: ["All meals and two snacks", "Full daily rhythm and nap time", "After-school clubs included"] },
  { name: "Flexible", note: "Two or three full days a week", price: "₹7,800", pts: ["Choose the days that suit you", "Same care and daily rhythm", "Change your days each term"] },
];

const GALLERY = [
  { id: "29279438", alt: "Children painting together at a low table" },
  { id: "8612926", alt: "A teacher reading a picture book to a small group" },
  { id: "8613069", alt: "A child stacking colourful wooden blocks" },
  { id: "40282972", alt: "Children playing outdoors in a garden" },
  { id: "8535234", alt: "A toddler smiling during a craft activity" },
];

const EVENTS = [
  ["14", "Jan", "Sankranti kite morning", "Kites, sugarcane and ellu-bella with families in the garden.", BUTTER],
  ["07", "Feb", "Open house", "Walk the rooms, meet teachers and see a real morning in action.", MINT],
  ["28", "Feb", "Little scientists fair", "Volcanoes, magnets and seed jars, presented by our four-year-olds.", LILAC],
  ["21", "Mar", "Spring concert", "Songs in three languages and a very enthusiastic drum section.", PEACH],
];

const FAQ = [
  ["What ages do you welcome?", "Children from 1.5 to 6 years old, in three small groups: Little Sprouts, Curious Minds and Ready for School."],
  ["What are your timings?", "We are open 8:30 am to 5:30 pm, Monday to Friday. Half-day children go home at 12:30 pm."],
  ["What will my child eat?", "Fresh vegetarian meals cooked in our kitchen every morning. We plan around allergies and share the weekly menu with parents."],
  ["How do you settle in new children?", "A gentle first week: one hour on day one, growing a little each day, with a parent nearby until your child feels at home."],
];

const R = ".wt-ps";
const CSS = (accent: string) => `
${baseCss(R)}
${R}{--sun:${accent};--onSun:${inkOn(accent, GREEN, "#ffffff")};--focus:${GREEN};background:${CREAM};color:${GREEN};font:400 17px/1.55 "Outfit",${STACK.sans}}
${R} .wrap{width:min(1200px,100% - 2 * clamp(16px,4cqi,48px));margin-inline:auto}
${R} .pill{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:#fff;font-weight:600;font-size:14px;box-shadow:0 6px 18px -12px ${alpha(GREEN, 0.5)}}
${R} .pill::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:var(--sun)}
${R} .h2{font:600 clamp(34px,4.4cqi,60px)/1.02 "Outfit",${STACK.sans};letter-spacing:-.04em;text-wrap:balance;margin-top:16px}
${R} .h2 em{font-style:normal;position:relative;white-space:nowrap}
${R} .h2 em::after{content:"";position:absolute;left:-2%;right:-2%;bottom:.02em;height:.32em;z-index:-1;border-radius:99px;background:var(--sun);opacity:.55}
${R} .lead{margin-top:14px;color:${MUTED};max-width:52ch}
${R} section{position:relative;z-index:0}
/* buttons: jelly squish on hover, sun fill pours from below, label rolls */
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:10px;padding:15px 24px;border-radius:16px;background:${GREEN};color:#fff;font:600 16px/1 "Outfit",${STACK.sans};overflow:hidden;isolation:isolate;transform:translate(var(--mx,0),var(--my,0));transition:transform .4s cubic-bezier(.34,1.56,.64,1),color .25s}
${R} .btn::before{content:"";position:absolute;left:-10%;right:-10%;top:100%;height:160%;z-index:-1;border-radius:45% 55% 0 0/30% 30% 0 0;background:var(--sun);transition:top .55s cubic-bezier(.34,1.3,.64,1)}
${R} .btn:is(:hover,:focus-visible){color:var(--onSun);animation:ps-jelly .6s}
${R} .btn:is(:hover,:focus-visible)::before{top:-30%}
${R} .btn:active{transform:translate(var(--mx,0),var(--my,0)) scale(.95)}
${R} .btn.sun{background:var(--sun);color:var(--onSun)}
${R} .btn.sun::before{background:#fff}
${R} .btn.sun:is(:hover,:focus-visible){color:${GREEN}}
${R} .btn.ghost{background:#fff;color:${GREEN};box-shadow:inset 0 0 0 1.5px ${alpha(GREEN, 0.18)}}
${R} .btn svg{width:16px;height:16px}
@keyframes ps-jelly{0%{scale:1 1}30%{scale:1.08 .92}50%{scale:.95 1.06}70%{scale:1.03 .97}100%{scale:1 1}}
/* header */
${R} .hd{position:relative;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:16px;margin:12px auto 0;width:min(940px,100% - 24px);padding:8px 8px 8px 20px;border-radius:18px;background:#fff;box-shadow:0 14px 40px -18px ${alpha(GREEN, 0.45)}}
${R} .logo{display:flex;align-items:center;gap:8px;font-weight:700;font-size:24px;letter-spacing:-.04em}
${R} .logo svg{width:30px;height:30px}
${R} .hd nav{display:flex;gap:26px;font-weight:500;font-size:15px}
${R} .hd nav a{position:relative}
${R} .hd nav a::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:6px;background:no-repeat center/100% 100% url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 6'%3E%3Cpath d='M1 4c8-3 12 1 20-1s12-2 18 0 12 1 20-1' fill='none' stroke='%23${accent.replace("#", "")}' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E");clip-path:inset(0 100% 0 0);transition:clip-path .45s cubic-bezier(.2,.8,.2,1)}
${R} .hd nav a:is(:hover,:focus-visible)::after{clip-path:inset(0)}
${R} .hd .btn{padding:12px 18px}
/* hero */
${R} .hero{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,4cqi,64px);align-items:center;min-height:max(560px,calc(var(--vh,100svh) - 70px));padding:clamp(30px,4cqi,60px) 0 clamp(40px,5cqi,70px)}
${R} .hero h1{font:600 clamp(46px,6.6cqi,96px)/.98 "Outfit",${STACK.sans};letter-spacing:-.045em}
${R} .hero h1 .em{background:linear-gradient(transparent 60%,${alpha(accent, 0.7)} 60% 86%,transparent 86%);border-radius:4px}
${R} .hero p{margin-top:22px;max-width:44ch;font-size:clamp(17px,1.4cqi,20px);color:${MUTED}}
${R} .hero .acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
${R} .hero .w{overflow:visible}
${R}.anim .hero h1 .wi{opacity:0;transform:translateY(60%) rotate(calc(var(--i) * 7deg - 10deg)) scale(.6);transition:transform .8s cubic-bezier(.34,1.7,.5,1),opacity .3s;transition-delay:calc(.75s + var(--i) * 90ms)}
${R}.anim.is-in .hero h1 .wi{opacity:1;transform:none}
${R} .late{transition:opacity .6s ease 1.5s,transform .8s cubic-bezier(.34,1.56,.64,1) 1.5s}
${R}.anim:not(.is-in) .late{opacity:0;transform:translateY(18px)}
${R} .art{position:relative;aspect-ratio:1;max-width:560px;justify-self:center;width:100%}
${R} .rays{position:absolute;inset:-12%;color:var(--sun);transition:transform 1.4s cubic-bezier(.2,.9,.3,1.2),opacity .6s}
${R} .rays svg{width:100%;height:100%;animation:ps-spin 60s linear infinite;animation-play-state:paused}
${R} .rays.run svg{animation-play-state:running}
${R}.anim:not(.is-in) .rays{transform:scale(.2) rotate(-120deg);opacity:0}
@keyframes ps-spin{to{transform:rotate(360deg)}}
${R} .blob{position:absolute;inset:8%;border-radius:58% 42% 54% 46%/48% 56% 44% 52%;overflow:hidden;background:${MINT};box-shadow:0 30px 60px -30px ${alpha(GREEN, 0.6)};transition:transform .9s cubic-bezier(.34,1.56,.64,1) .35s,border-radius 6s ease}
${R}.anim:not(.is-in) .blob{transform:scale(.4)}
${R} .blob img{width:100%;height:100%;object-fit:cover}
${R} .art:hover .blob{border-radius:46% 54% 42% 58%/56% 44% 56% 44%}
${R} .badge{position:absolute;z-index:2;padding:10px 16px;border-radius:16px;background:#fff;font-weight:600;font-size:15px;box-shadow:0 14px 30px -16px ${alpha(GREEN, 0.5)};transition:transform .7s cubic-bezier(.34,1.8,.5,1),opacity .3s}
${R} .badge b{display:block;font-size:26px;line-height:1;letter-spacing:-.04em}
${R} .badge.a{left:-2%;bottom:14%;rotate:-6deg;transition-delay:1.6s}
${R} .badge.b{right:0;top:10%;rotate:5deg;background:${PEACH};transition-delay:1.75s}
${R}.anim:not(.is-in) .badge{transform:scale(0);opacity:0}
${R} .balloon{position:absolute;bottom:-4%;width:clamp(34px,4cqi,56px);transition:transform 2.6s cubic-bezier(.2,.8,.3,1),opacity .4s;transition-delay:calc(1.1s + var(--b) * 200ms)}
${R} .balloon svg{width:100%;overflow:visible;animation:ps-bob 4.5s ease-in-out infinite alternate;animation-delay:calc(var(--b) * -1.3s);animation-play-state:paused}
${R} .art.run .balloon svg{animation-play-state:running}
${R}.anim:not(.is-in) .balloon{transform:translateY(60vh);opacity:0}
@keyframes ps-bob{0%{transform:translateY(0) rotate(-5deg)}100%{transform:translateY(-18px) rotate(6deg)}}
/* tiles: they hop and their icon wiggles */
${R} .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
${R} .tile{padding:26px;border-radius:26px;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
${R} .tile:hover{transform:translateY(-8px) rotate(-1.2deg)}
${R} .tile i{display:grid;place-items:center;width:58px;height:58px;border-radius:18px;background:#fff}
${R} .tile svg{width:30px;height:30px;fill:none;stroke:${GREEN};stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
${R} .tile:hover svg{animation:ps-wig .5s}
@keyframes ps-wig{25%{transform:rotate(-14deg)}50%{transform:rotate(10deg)}75%{transform:rotate(-6deg)}}
${R} .tile h3{margin-top:20px;font-weight:600;font-size:22px;letter-spacing:-.03em}
${R} .tile p{margin-top:6px;color:${MUTED};font-size:16px}
${R}.anim .tile{opacity:0;transform:translateY(40px) scale(.94);transition:transform .7s cubic-bezier(.34,1.56,.64,1),opacity .4s;transition-delay:calc(var(--d) * 110ms)}
${R}.anim .tile.in{opacity:1;transform:none}
${R}.anim .tile.in:hover{transform:translateY(-8px) rotate(-1.2deg);transition-delay:0s}
/* about */
${R} .about{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(24px,5cqi,80px);align-items:end;padding:clamp(70px,9cqi,120px) 0}
${R} .about .big{margin-top:20px;font:600 clamp(26px,2.9cqi,40px)/1.12 "Outfit",${STACK.sans};letter-spacing:-.03em}
${R} .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
${R} .stats div{padding:20px 16px;border-radius:22px;background:#fff;text-align:center}
${R} .stats b{display:block;font-size:clamp(30px,3cqi,42px);font-weight:700;letter-spacing:-.04em;line-height:1}
${R} .stats span{display:block;margin-top:6px;font-size:14px;color:${MUTED}}
/* day: dark green band with a dotted path */
${R} .day{background:${GREEN};color:#fff;border-radius:36px;margin:0 clamp(8px,1.4cqi,20px);padding:clamp(60px,8cqi,110px) 0}
${R} .day .pill{background:rgba(255,255,255,.12);color:#fff;box-shadow:none}
${R} .day ol{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-top:40px;position:relative}
${R} .day ol::before{content:"";position:absolute;left:0;right:0;top:22px;border-top:3px dotted ${alpha("#ffffff", 0.35)}}
${R} .day li{position:relative}
${R} .day time{position:relative;display:inline-block;padding:8px 14px;border-radius:99px;background:var(--sun);color:var(--onSun);font-weight:700;font-size:15px;transition:transform .5s cubic-bezier(.34,1.8,.5,1)}
${R} .day li:hover time{transform:translateY(-6px) rotate(-4deg)}
${R} .day h3{margin-top:18px;font-weight:600;font-size:20px;letter-spacing:-.02em}
${R} .day p{margin-top:6px;font-size:15px;color:rgba(255,255,255,.82)}
${R}.anim .day li{opacity:0;transform:translateY(24px);transition:opacity .5s,transform .7s cubic-bezier(.34,1.56,.64,1);transition-delay:calc(var(--d) * 120ms)}
${R}.anim .day li.in{opacity:1;transform:none}
/* programmes: wobble and a scribbled underline */
${R} .prog{padding:clamp(70px,9cqi,120px) 0}
${R} .pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:36px}
${R} .pc{display:flex;flex-direction:column;border-radius:30px;padding:12px;transition:transform .5s cubic-bezier(.34,1.56,.64,1)}
${R} .pc:hover{animation:ps-wobble .8s cubic-bezier(.34,1.56,.64,1)}
@keyframes ps-wobble{0%{transform:none}25%{transform:rotate(-2deg) translateY(-6px)}50%{transform:rotate(1.6deg) translateY(-8px)}75%{transform:rotate(-.8deg) translateY(-6px)}100%{transform:translateY(-6px)}}
${R} .pc:hover{transform:translateY(-6px)}
${R} .pc figure{aspect-ratio:4/3;border-radius:22px;overflow:hidden}
${R} .pc img{width:100%;height:100%;object-fit:cover;transition:transform 1s cubic-bezier(.2,.8,.2,1)}
${R} .pc:hover img{transform:scale(1.07) rotate(1deg)}
${R} .pc .body{display:flex;flex-direction:column;gap:12px;flex:1;padding:18px 12px 12px}
${R} .pc .age{align-self:flex-start;padding:4px 12px;border-radius:99px;background:#fff;font-weight:600;font-size:14px}
${R} .pc h3{position:relative;align-self:flex-start;font-weight:700;font-size:28px;letter-spacing:-.04em}
${R} .pc h3 svg{position:absolute;left:-4%;bottom:-10px;width:108%;height:12px;overflow:visible}
${R} .pc h3 path{fill:none;stroke:${GREEN};stroke-width:2.6;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1)}
${R} .pc:is(:hover,:focus-within) h3 path{stroke-dashoffset:0}
${R} .pc p{color:${MUTED};font-size:16px}
${R} .pc ul{display:grid;gap:6px;font-size:15px}
${R} .pc li{display:flex;gap:10px;align-items:center}
${R} .pc li::before{content:"";flex:none;width:18px;height:18px;border-radius:50%;background:#fff no-repeat center/12px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='m2.5 6.2 2.3 2.3 4.7-5' fill='none' stroke='%231f3a2e' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
${R} .pc .btn{margin-top:auto;align-self:flex-start}
/* gallery strip */
${R} .gal{padding-bottom:clamp(70px,9cqi,120px)}
${R} .ggrid{display:grid;grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:repeat(2,minmax(150px,14cqi));gap:12px;margin-top:30px}
${R} .ggrid figure{position:relative;border-radius:24px;overflow:hidden;transition:transform .5s cubic-bezier(.34,1.56,.64,1),border-radius .5s}
${R} .ggrid figure:first-child{grid-row:span 2}
${R} .ggrid figure:hover{transform:rotate(var(--r)) scale(1.03);border-radius:40px;z-index:1}
${R} .ggrid img{width:100%;height:100%;object-fit:cover}
/* plans */
${R} .plans{padding-bottom:clamp(70px,9cqi,120px)}
${R} .plgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:36px;align-items:stretch}
${R} .pl{display:flex;flex-direction:column;gap:14px;padding:28px;border-radius:28px;background:#fff;transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .3s}
${R} .pl:hover{transform:translateY(-8px);box-shadow:0 26px 50px -30px ${alpha(GREEN, 0.55)}}
${R} .pl.best{background:${GREEN};color:#fff}
${R} .pl h3{font-weight:700;font-size:24px;letter-spacing:-.03em}
${R} .pl .note{font-size:15px;color:${MUTED}}
${R} .pl.best .note,${R} .pl.best li{color:rgba(255,255,255,.85)}
${R} .pl .pr{padding-bottom:16px;border-bottom:2px dashed ${alpha(GREEN, 0.18)};font-size:44px;font-weight:700;letter-spacing:-.05em;line-height:1}
${R} .pl.best .pr{border-color:rgba(255,255,255,.25)}
${R} .pl .pr small{font-size:15px;font-weight:500;letter-spacing:0;opacity:.75}
${R} .pl ul{display:grid;gap:8px;font-size:15px;color:${MUTED}}
${R} .pl li::before{content:"";display:inline-block;width:8px;height:8px;margin-right:10px;border-radius:50%;background:var(--sun)}
${R} .pl .tag{align-self:flex-start;padding:4px 12px;border-radius:99px;background:var(--sun);color:var(--onSun);font-weight:700;font-size:13px}
${R} .pl .btn{margin-top:auto;align-self:flex-start}
/* events */
${R} .ev{padding-bottom:clamp(70px,9cqi,120px)}
${R} .evgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:30px}
${R} .evc{display:flex;align-items:center;gap:20px;padding:20px;border-radius:26px;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
${R} .evc:hover{transform:translateY(-4px) rotate(.6deg)}
${R} .evc .dt{flex:none;display:grid;place-items:center;width:78px;height:78px;border-radius:20px;background:#fff;text-align:center;line-height:1}
${R} .evc .dt b{display:block;font-size:30px;letter-spacing:-.04em}
${R} .evc .dt span{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.08em}
${R} .evc h3{font-weight:600;font-size:20px;letter-spacing:-.02em}
${R} .evc p{margin-top:4px;font-size:15px;color:${MUTED}}
/* faq + visit */
${R} .visit{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5cqi,70px);padding-bottom:clamp(70px,9cqi,120px)}
${R} details{border-bottom:2px dashed ${alpha(GREEN, 0.16)}}
${R} summary{display:flex;justify-content:space-between;gap:16px;padding:18px 0;font-weight:600;font-size:18px;cursor:pointer;list-style:none}
${R} summary::-webkit-details-marker{display:none}
${R} summary::after{content:"+";flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#fff;font-size:20px;line-height:1;transition:transform .4s cubic-bezier(.34,1.8,.5,1),background .3s}
${R} details[open] summary::after{transform:rotate(135deg);background:var(--sun)}
${R} details p{padding-bottom:18px;color:${MUTED};font-size:16px}
${R} form{display:grid;gap:14px;padding:clamp(22px,3cqi,34px);border-radius:30px;background:${BUTTER}}
${R} form h3{font-weight:700;font-size:26px;letter-spacing:-.03em}
${R} label{display:grid;gap:6px;font-weight:500;font-size:15px}
${R} input,${R} select{height:52px;padding:0 16px;border-radius:14px;border:1.5px solid ${alpha(GREEN, 0.2)};background:#fff;color:${GREEN};font:400 16px/1 "Outfit",${STACK.sans}}
${R} input:focus-visible,${R} select:focus-visible{outline:2.5px solid ${GREEN};outline-offset:1px}
${R} form .btn{justify-self:start}
${R} .note-out{min-height:1.4em;font-size:14px;color:${MUTED}}
${R} .cta{background:${GREEN};color:#fff;border-radius:36px;margin:0 clamp(8px,1.4cqi,20px);padding:clamp(50px,7cqi,90px) 0}
${R} .cta .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:24px}
${R} .cta p{max-width:640px;font:600 clamp(32px,4.4cqi,60px)/1 "Outfit",${STACK.sans};letter-spacing:-.045em}
${R} .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:24px clamp(16px,4cqi,48px) 30px;font-size:14px;color:${MUTED}}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${GREEN}}
/* crayon cursor */
${R} .cr-c{width:100%;height:100%}
${R} .cr-tip{width:46px;height:46px;margin:-44px 0 0 -2px;transform-origin:2px 44px}
${R} .cr-tip svg{width:100%;height:100%;overflow:visible;transition:transform .35s cubic-bezier(.34,1.8,.5,1);transform-origin:2px 44px}
${R} .wt-cur.go .cr-tip svg{transform:scale(1.25) rotate(-12deg)}
${R} .cr-say{margin:12px 0 0 14px;padding:6px 12px;border-radius:12px 12px 12px 3px;background:#fff;color:${GREEN};font:600 14px/1 "Outfit",${STACK.sans};box-shadow:0 10px 24px -14px ${alpha(GREEN, 0.6)};opacity:0;scale:.6;transition:opacity .2s,scale .35s cubic-bezier(.34,1.8,.5,1)}
${R} .wt-cur.say .cr-say{opacity:1;scale:1}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .hero,${R} .about,${R} .visit{grid-template-columns:1fr}
  ${R} .art{max-width:440px}
  ${R} .tiles,${R} .pgrid,${R} .plgrid{grid-template-columns:1fr}
  ${R} .day ol{grid-template-columns:1fr;gap:22px}
  ${R} .day ol::before{left:22px;right:auto;top:0;bottom:0;border-top:0;border-left:3px dotted ${alpha("#ffffff", 0.35)}}
  ${R} .day li{padding-left:0}
  ${R} .ggrid{grid-template-columns:1fr 1fr;grid-template-rows:none;grid-auto-rows:160px}
  ${R} .ggrid figure:first-child{grid-column:span 2;grid-row:auto}
  ${R} .evgrid{grid-template-columns:1fr}
}
@container (max-width:520px){
  ${R} .hd .btn{display:none}
  ${R} .stats b{font-size:28px}
  ${R} .stats div{padding:16px 8px}
}
`;

const doodle = `<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 7c10-5 18 3 28-1s16-4 26 0 18 3 26-1 10-2 16 0"/></svg>`;
const arrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function rays(): string {
  const n = 16;
  const parts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const w = 0.065;
    const p = (r: number, d: number) => `${(50 + Math.cos(a + d) * r).toFixed(2)},${(50 + Math.sin(a + d) * r).toFixed(2)}`;
    return `<path d="M${p(30, -w)} L${p(50, -w * 0.55)} L${p(50, w * 0.55)} L${p(30, w)}Z" />`;
  });
  return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor" opacity=".8">${parts.join("")}</svg>`;
}

function balloon(color: string): string {
  return `<svg viewBox="0 0 40 90" aria-hidden="true"><path d="M20 46c3 8-4 14 0 22s-4 14 0 20" fill="none" stroke="${GREEN}" stroke-width="1.4" opacity=".5"/><path d="M20 2C9 2 2 11 2 21c0 12 10 22 18 24 8-2 18-12 18-24C38 11 31 2 20 2Z" fill="${color}"/><path d="m17 45 3 4 3-4Z" fill="${color}"/><ellipse cx="13" cy="14" rx="3.5" ry="6" fill="#fff" opacity=".45" transform="rotate(20 13 14)"/></svg>`;
}

export function markup(o: Opts): string {
  const name = o.name.trim() || "Tinytoes";
  const img = (id: string, w: number) => esc(px(o, id, w));
  const cta = o.cta || "Book a visit";
  const logo = `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="${esc(o.accent)}"/><circle cx="10.5" cy="13" r="1.8" fill="${GREEN}"/><circle cx="19.5" cy="13" r="1.8" fill="${GREEN}"/><path d="M9.5 18.5c3 3 8 3 11 0" fill="none" stroke="${GREEN}" stroke-width="2" stroke-linecap="round"/></svg>`;
  const body = `
<header class="hd">
<a class="logo" href="#ps-top" aria-label="${esc(name)}, back to top">${logo}${esc(name)}</a>
<nav aria-label="Primary"><a href="#ps-day">A day here</a><a href="#ps-prog">Programmes</a><a href="#ps-plans">Fees</a><a href="#ps-visit">Visit</a></nav>
<a class="btn" href="#ps-visit" data-magnet data-cur="go">${roll(cta)}</a>
</header>
<section class="wrap hero" id="ps-top" aria-labelledby="ps-h1">
<div>
<p class="pill late">Play school in Indiranagar, Bengaluru · ages 1.5 to 6</p>
<h1 id="ps-h1" style="margin-top:22px">${split(o.headline || "Where tiny toes take *big steps*", 0)}</h1>
<p class="late">${esc(o.intro)}</p>
<div class="acts late"><a class="btn sun" href="#ps-visit" data-magnet data-cur="go">${roll(cta)}${arrow}</a><a class="btn ghost" href="#ps-prog" data-magnet data-cur="go">${roll("See programmes")}</a></div>
</div>
<div class="art" data-run data-cur="hi">
<div class="rays" data-run>${rays()}</div>
<div class="blob"><img src="${img("8612983", 1200)}" alt="A smiling child at play in a bright classroom" fetchpriority="high"></div>
<p class="badge a"><b>1:5</b>teacher to child</p>
<p class="badge b"><b>12 yrs</b>in Indiranagar</p>
<span class="balloon" style="left:4%;--b:0" aria-hidden="true">${balloon("#e86f51")}</span>
<span class="balloon" style="left:78%;--b:1" aria-hidden="true">${balloon(esc(o.accent))}</span>
<span class="balloon" style="left:88%;--b:2" aria-hidden="true">${balloon("#8bb89a")}</span>
</div>
</section>
<section class="wrap" aria-label="Why families choose us"><ul class="tiles">${TILES.map((t, i) => `<li class="tile" data-in style="background:${t.bg};--d:${i}"><i><svg viewBox="0 0 32 32" aria-hidden="true">${t.icon}</svg></i><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}</ul></section>
<section class="wrap about" aria-labelledby="ps-about-h">
<div><p class="pill">About ${esc(name)}</p><h2 class="sr" id="ps-about-h">About ${esc(name)}</h2><p class="big">A warm second home where little ones learn to think, share and grow.</p></div>
<dl class="stats"><div><dt class="sr">Years in Indiranagar</dt><dd><b data-count="0">12</b><span aria-hidden="true">years in Indiranagar</span></dd></div><div><dt class="sr">Teacher to child</dt><dd><b>1:5</b><span aria-hidden="true">teacher to child</span></dd></div><div><dt class="sr">Happy graduates</dt><dd><b data-count="150">400+</b><span aria-hidden="true">happy graduates</span></dd></div></dl>
</section>
<section class="day" id="ps-day" aria-labelledby="ps-day-h">
<div class="wrap"><p class="pill">A day at ${esc(name)}</p><h2 class="h2" id="ps-day-h">${emph("Little routines, *big smiles*")}</h2>
<ol>${DAY.map(([t, h, d], i) => `<li data-in style="--d:${i}"><time>${esc(t)}</time><h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join("")}</ol></div>
</section>
<section class="wrap prog" id="ps-prog" aria-labelledby="ps-prog-h">
<p class="pill">Programmes</p><h2 class="h2" id="ps-prog-h">${emph("Three small groups, *one big family*")}</h2>
<div class="pgrid">${PROGRAMMES.map((p) => `<article class="pc" style="background:${p.bg}" data-cur="hi"><figure><img src="${img(p.id, 900)}" alt="Children in the ${esc(p.name)} group" loading="lazy"></figure><div class="body"><span class="age">${esc(p.age)}</span><h3>${esc(p.name)}${doodle}</h3><p>${esc(p.text)}</p><ul>${p.pts.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><a class="btn" href="#ps-visit" data-magnet data-cur="go">${roll(`Visit ${p.name}`)}</a></div></article>`).join("")}</div>
</section>
<section class="wrap gal" aria-labelledby="ps-gal-h">
<p class="pill">Inside ${esc(name)}</p><h2 class="h2" id="ps-gal-h">Take a look around</h2>
<div class="ggrid">${GALLERY.map((g, i) => `<figure style="--r:${[-1.5, 1.5, -1, 2, -2][i]}deg"><img src="${img(g.id, 900)}" alt="${esc(g.alt)}" loading="lazy"></figure>`).join("")}</div>
</section>
<section class="wrap plans" id="ps-plans" aria-labelledby="ps-plans-h">
<p class="pill">Fees</p><h2 class="h2" id="ps-plans-h">${emph("Simple monthly fees, *no surprises*")}</h2>
<div class="plgrid">${PLANS.map((p) => `<article class="pl${p.best ? " best" : ""}">${p.best ? `<span class="tag">Most loved</span>` : ""}<h3>${esc(p.name)}</h3><p class="note">${esc(p.note)}</p><p class="pr">${esc(p.price)} <small>per month</small></p><ul>${p.pts.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><a class="btn${p.best ? " sun" : ""}" href="#ps-visit" data-magnet data-cur="go">${roll("Book a visit")}</a></article>`).join("")}</div>
</section>
<section class="wrap ev" aria-labelledby="ps-ev-h">
<p class="pill">Calendar</p><h2 class="h2" id="ps-ev-h">What's coming up</h2>
<ul class="evgrid">${EVENTS.map(([d, m, t, x, bg]) => `<li class="evc" style="background:${bg}"><p class="dt"><span><b>${esc(d)}</b><span>${esc(m)}</span></span></p><div><h3>${esc(t)}</h3><p>${esc(x)}</p></div></li>`).join("")}</ul>
</section>
<section class="wrap visit" id="ps-visit" aria-labelledby="ps-faq-h">
<div><p class="pill">Questions</p><h2 class="h2" id="ps-faq-h">Parents often ask</h2><div style="margin-top:20px">${FAQ.map(([q, a]) => `<details><summary data-cur="go">${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div>
<form aria-labelledby="ps-form-h"><h3 id="ps-form-h">Book a 30-minute visit</h3><label>Your name<input name="parent" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label>Age group<select name="group">${PROGRAMMES.map((p) => `<option>${esc(p.name)} (${esc(p.age.toLowerCase())})</option>`).join("")}</select></label><button class="btn" type="submit" data-magnet data-cur="go">${roll("Request a visit")}${arrow}</button><p class="note-out" data-note role="status"></p></form>
</section>
<section class="cta" aria-label="Book a visit"><div class="wrap"><p>Come and see a real day at ${esc(name)}.</p><a class="btn sun" href="#ps-visit" data-magnet data-cur="go">${roll(cta)}${arrow}</a></div></section>
<footer class="ft"><span>${esc(name)} is a sample play school. Teachers, fees and events are placeholders.</span><nav aria-label="Footer"><a href="#ps-prog">Programmes</a><a href="#ps-plans">Fees</a><a href="#ps-visit">Visit</a></nav></footer>`;
  const crayon = `<svg viewBox="0 0 46 46" aria-hidden="true"><g transform="rotate(-45 2 44)"><path d="M2 44 10 40h0V48h0Z" transform="translate(0 0)" fill="${GREEN}"/><rect x="10" y="38.5" width="7" height="11" rx="1" fill="${esc(o.accent)}"/><rect x="17" y="38.5" width="28" height="11" rx="2.5" fill="${esc(o.accent)}"/><rect x="22" y="38.5" width="3" height="11" fill="${GREEN}" opacity=".35"/><rect x="36" y="38.5" width="3" height="11" fill="${GREEN}" opacity=".35"/></g></svg>`;
  return shell(o, "wt-ps", "", CSS(o.accent), "play-school-website.css", body, `<canvas class="cr-c"></canvas><div class="cr-tip">${crayon}</div><div class="cr-say">Hello!</div>`);
}

interface Dot {
  x: number;
  y: number;
  t: number;
}

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  spin: number;
  size: number;
  color: string;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  const canvas = layer?.querySelector<HTMLCanvasElement>("canvas");
  const tip = layer?.querySelector<HTMLElement>(".cr-tip");
  const say = layer?.querySelector<HTMLElement>(".cr-say");
  const g = canvas?.getContext("2d");
  const trail: Dot[] = [];
  const stars: Star[] = [];
  const colors = [o.accent, "#e86f51", "#6fae86", "#8b6fd6"];
  let sx = -100;
  let sy = -100;
  let px0 = -100;
  let py0 = -100;
  let want = 0;
  const star = (c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  };
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!canvas || !g || !tip || !say || !layer) return;
      const w = layer.offsetWidth;
      const h = layer.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      tip.style.transform = `translate(${s.x}px,${s.y}px) rotate(${Math.max(-18, Math.min(18, s.vx / 60))}deg)`;
      const k = Math.min(1, dt * 12);
      sx += (s.x - sx) * k;
      sy += (s.y - sy) * k;
      say.style.transform = `translate(${sx}px,${sy}px)`;
      // Crayon: a little jitter makes the line waxy, and it fades after about a second.
      if (Math.hypot(s.x - px0, s.y - py0) > 3) {
        trail.push({ x: s.x + (Math.random() - 0.5) * 1.6, y: s.y + (Math.random() - 0.5) * 1.6, t: s.time });
        px0 = s.x;
        py0 = s.y;
        if (trail.length > 90) trail.shift();
      }
      while (trail.length && s.time - trail[0].t > 1.1) trail.shift();
      for (; want > 0; want--) {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
          const v = 160 + Math.random() * 160;
          stars.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, age: 0, spin: (Math.random() - 0.5) * 8, size: 5 + Math.random() * 5, color: colors[i % colors.length] });
        }
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      g.lineJoin = "round";
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        const life = 1 - (s.time - b.t) / 1.1;
        g.strokeStyle = alpha(o.accent, Math.max(0, life) * 0.75);
        g.lineWidth = 3 + life * 4;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
      for (let i = stars.length - 1; i >= 0; i--) {
        const p = stars[i];
        p.age += dt;
        if (p.age > 0.9) {
          stars.splice(i, 1);
          continue;
        }
        p.vy += 520 * dt;
        p.vx *= 1 - dt * 2;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        g.fillStyle = alpha(p.color, 1 - p.age / 0.9);
        star(g, p.x, p.y, p.size * (1 - p.age * 0.5), p.spin * p.age);
      }
    },
    (s) => {
      if (!layer) return;
      layer.classList.toggle("go", s.kind === "go");
      layer.classList.toggle("say", s.kind === "hi");
    },
  );
  ctx.on(ctx.el, "pointerdown", (e: PointerEvent) => {
    if (e.pointerType === "mouse" && ctx.el.classList.contains("cur-on")) want++;
  });
  return () => {
    stop();
    ctx.done();
  };
}
