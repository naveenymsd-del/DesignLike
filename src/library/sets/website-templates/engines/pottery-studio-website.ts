/**
 * Pottery studio website: Marl Studio, a two-wheel stoneware studio in a
 * former dye house (fictional). The hero is a thrown pot turning slowly on a
 * potter's wheel, built in code with three.js: a lathe profile with throwing
 * rings, a slightly uneven rim and wall, a trimmed foot, and a glaze shader
 * that pools in the grooves, breaks pale or rusty over the rim and stops in a
 * dripping line above the raw clay foot. Pick a test tile and the pot is
 * dipped: the glaze bath climbs the wall, drains, and the new glaze runs and
 * settles as it dries. Below: the making process with a sample firing curve, a
 * shop of pieces rendered by the same scene, classes, and a visit section.
 */
import type * as T from "three";
import { baseCss, boot, esc, roll, shell, split, STACK } from "./_kit";

export type ThreeNS = typeof T;

export interface Opts {
  brand: string;
  headline: string;
  glaze: string;
  form: string;
  spin: boolean;
  /** Gallery thumbnail: no input, the pot dips through the glazes on its own. */
  card: boolean;
  /** The page scrolls inside its own box (live preview) instead of the window. */
  embedded: boolean;
  /** Local mirror folder used by the DesignLike preview ("" = Google Fonts and the jsDelivr build of three). */
  media: string;
}

/** No photos: every pot on the page is rendered in code. */
export const PHOTOS: string[] = [];

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js";

interface Glaze {
  name: string;
  line: string;
  cone: string;
  /** Mid thickness, pooled (thick) and broken (thin) colours. */
  base: string;
  pool: string;
  brk: string;
  rough: number;
  /** Mottling 0-1, iron speckle 0-1, glassy clearcoat 0-1. */
  mottle: number;
  speck: number;
  coat: number;
}

export const GLAZES: Record<string, Glaze> = {
  celadon: {
    name: "Celadon",
    line: "Iron-blue green, clear as pond ice. It pools deep in the throwing lines and thins pale over the rim.",
    cone: "Cone 10, reduction",
    base: "#86A592",
    pool: "#3A6D5D",
    brk: "#A9BBA8",
    rough: 0.07,
    mottle: 0.25,
    speck: 0.12,
    coat: 0.9,
  },
  tenmoku: {
    name: "Tenmoku",
    line: "Black-brown iron glaze that breaks to rust wherever it runs thin: on the rim, the ridges and the shoulder.",
    cone: "Cone 10, reduction",
    base: "#38221A",
    pool: "#150C09",
    brk: "#A35A2B",
    rough: 0.09,
    mottle: 0.35,
    speck: 0.04,
    coat: 0.8,
  },
  shino: {
    name: "Shino",
    line: "Thick and buttery, white where it lies deep, orange where the flame licked it thin, flecked with trapped carbon.",
    cone: "Cone 10, reduction",
    base: "#DCCBB2",
    pool: "#EDE4D6",
    brk: "#C0662F",
    rough: 0.42,
    mottle: 0.6,
    speck: 0.55,
    coat: 0.12,
  },
  ash: {
    name: "Wood ash",
    line: "Ash from the studio stove, sieved into our own clay. Olive where it's thin, glassy green where it runs.",
    cone: "Cone 11, reduction",
    base: "#6F6A3E",
    pool: "#2E5838",
    brk: "#6E4A2C",
    rough: 0.12,
    mottle: 0.85,
    speck: 0.3,
    coat: 0.6,
  },
};

const GLAZE_KEYS = ["celadon", "tenmoku", "shino", "ash"];

interface Form {
  name: string;
  /** Outer wall control points [radius, height] in metres x 3.5, foot to rim. */
  pts: [number, number][];
}

export const FORMS: Record<string, Form> = {
  vase: { name: "Tall vase", pts: [[0.165, 0], [0.205, 0.06], [0.29, 0.25], [0.305, 0.37], [0.27, 0.57], [0.175, 0.75], [0.118, 0.86], [0.12, 0.94], [0.152, 1]] },
  bottle: { name: "Bottle", pts: [[0.18, 0], [0.26, 0.07], [0.32, 0.22], [0.315, 0.34], [0.24, 0.49], [0.11, 0.64], [0.072, 0.76], [0.074, 0.89], [0.092, 0.95]] },
  jar: { name: "Moon jar", pts: [[0.16, 0], [0.25, 0.07], [0.37, 0.24], [0.41, 0.43], [0.38, 0.6], [0.28, 0.75], [0.19, 0.84], [0.192, 0.88], [0.205, 0.9]] },
  bowl: { name: "Tea bowl", pts: [[0.12, 0], [0.15, 0.03], [0.24, 0.12], [0.29, 0.24], [0.31, 0.34]] },
  cup: { name: "Yunomi", pts: [[0.11, 0], [0.13, 0.035], [0.15, 0.2], [0.162, 0.38], [0.17, 0.44]] },
  bud: { name: "Bud vase", pts: [[0.1, 0], [0.135, 0.05], [0.16, 0.13], [0.13, 0.24], [0.06, 0.34], [0.048, 0.4], [0.058, 0.45]] },
};

interface Item {
  id: string;
  name: string;
  form: string;
  glaze: string;
  size: string;
  price: string;
}

const SHOP: Item[] = [
  { id: "v1", name: "Tall vase", form: "vase", glaze: "celadon", size: "28 cm", price: "£140" },
  { id: "j1", name: "Moon jar", form: "jar", glaze: "shino", size: "24 cm", price: "£210" },
  { id: "b1", name: "Bottle", form: "bottle", glaze: "tenmoku", size: "26 cm", price: "£120" },
  { id: "t1", name: "Tea bowl", form: "bowl", glaze: "ash", size: "11 cm across", price: "£68" },
  { id: "y1", name: "Yunomi", form: "cup", glaze: "celadon", size: "9 cm", price: "£36" },
  { id: "s1", name: "Bud vase", form: "bud", glaze: "shino", size: "14 cm", price: "£42" },
];

const STEPS = [
  { day: "Day 1", t: "Wedge", d: "Clay from the bag is kneaded on a canvas bench until the air is out and the grain runs one way." },
  { day: "Day 1", t: "Throw", d: "Centred, opened and pulled up in three passes. The rings you see are fingertips, left on purpose." },
  { day: "Day 2", t: "Trim", d: "Leather-hard, it goes back on the wheel upside down and a loop tool cuts the foot ring." },
  { day: "Day 4", t: "Bisque and glaze", d: "A first firing to 1,000 °C, then a three-second dip in the bucket, held by the foot." },
  { day: "Day 6", t: "Fire", d: "Fourteen hours in the gas kiln, starved of air from 1,000 °C so the iron in the glaze turns." },
];

const CLASSES = [
  { id: "first", t: "First pots", when: "Four Thursday evenings, 6.30 to 9 pm", size: "6 people", price: "£180", d: "Centre, open and pull your first cylinders. Clay, glaze and two firings are included; you keep everything you make." },
  { id: "lab", t: "Glaze lab", when: "One Saturday, 10 am to 4 pm", size: "8 people", price: "£95", d: "Weigh out three glazes from raw feldspar, ash and iron, and dip a set of test tiles you take home after the firing." },
  { id: "open", t: "Open studio", when: "Tuesday to Sunday, any time", size: "10 members", price: "£120 a month", d: "A shelf, wheel time, our clay at cost and a place in every firing. For anyone who has thrown before." },
];

const R = ".wt-po";
const SERIF = `"Newsreader",${STACK.serif}`;
const SANS = `"Inter Tight",${STACK.sans}`;
const CHAR = "#1C1A18";
const SLIP = "#E8E5DF";
const STONE = "#DAD6CE";
const INK = "#1E1C1A";
const MUTED = "#5A554F";
const PALE = "#ECE8E1";
const PALE_MUTED = "#ABA49A";
const LINK = "#33594A";

const CSS = `
${baseCss(R)}
${R}{--focus:#7FA394;background:${SLIP};color:${INK};font:400 16px/1.6 ${SANS}}
${R} .wrap{width:min(1240px,100% - 2 * clamp(20px,5cqi,72px));margin-inline:auto}
${R} .h2{font:300 clamp(36px,4.6cqi,68px)/1.04 ${SERIF};letter-spacing:-.025em;text-wrap:balance;max-width:18ch}
${R} .lead{max-width:50ch;color:${MUTED};font-size:17px}
${R} .btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 24px;border-radius:999px;font:500 15px/1 ${SANS};background:${INK};color:${SLIP};transition:background .3s,color .3s,box-shadow .3s}
${R} .btn:hover{background:#3a3631}
${R} .btn.pale{background:${PALE};color:${INK}}
${R} .btn.pale:hover{background:#fff}
${R} .btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1px currentColor}
${R} .btn.ghost:hover{box-shadow:inset 0 0 0 2px currentColor}
${R} .dark{--focus:#A9C7B9;background:${CHAR};color:${PALE}}
${R} .dark .lead{color:${PALE_MUTED}}
/* header */
${R} .hd{position:absolute;z-index:5;inset:0 0 auto;display:flex;align-items:center;gap:32px;padding:24px clamp(20px,5cqi,72px);color:${PALE}}
${R} .mark{font:400 26px/1 ${SERIF};letter-spacing:-.01em}
${R} .mark i{font-style:italic;color:#C9D6CB}
${R} .hd nav{display:flex;gap:28px;margin-left:auto;font-size:14.5px}
${R} .hd nav a{padding:6px 0;background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .35s}
${R} .hd nav a:is(:hover,:focus-visible){background-size:100% 1px}
${R} .bag{font-variant-numeric:tabular-nums}
${R} .hd .btn{min-height:42px;padding:0 20px;font-size:14px}
/* hero */
${R} .hero{position:relative;display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);min-height:max(600px,var(--vh,100svh));overflow:hidden;background:radial-gradient(70% 80% at 70% 44%,#3d3833 0%,#2a2622 42%,#191715 78%,#141211 100%);color:${PALE}}
${R} .hero::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.45) 100%);z-index:1}
${R} .grain{position:absolute;inset:0;width:100%;height:100%;opacity:.07;mix-blend-mode:overlay;pointer-events:none;z-index:1}
${R} .pot{position:absolute;inset:0;z-index:0}
${R} .pot canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .9s ease}
${R} .pot.ready canvas{opacity:1}
${R} .poster{position:absolute;left:70%;bottom:37%;height:46%;transform:translateX(-50%);transition:opacity .9s ease}
${R} .pot.ready .poster{opacity:0}
${R} .hcopy{position:relative;z-index:2;grid-column:1;grid-row:1;display:flex;flex-direction:column;justify-content:center;gap:24px;padding:112px 0 56px clamp(20px,5cqi,72px)}
${R} .hero h1{font:300 clamp(44px,4.9cqi,76px)/1 ${SERIF};letter-spacing:-.03em;text-wrap:balance;max-width:13ch}
${R}.anim .hero h1 .wi{transform:translateY(108%);transition:transform 1.2s cubic-bezier(.16,1,.3,1);transition-delay:calc(.25s + var(--i) * 60ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .intro{max-width:44ch;color:#C8C1B6;font-size:17px}
${R}.anim .late{opacity:0;transition:opacity 1s ease .9s}
${R}.anim.is-in .late{opacity:1}
${R} .pick{display:grid;gap:14px}
${R} .pick-h{font-size:14px;color:${PALE_MUTED}}
${R} .tiles{display:flex;flex-wrap:wrap;gap:14px}
${R} .tile{display:grid;justify-items:center;gap:8px;padding:6px 6px 4px;border-radius:6px;font-size:13px;color:#CFC8BD;transition:color .3s,background .3s}
${R} .tile:hover{background:rgba(236,232,225,.05);color:${PALE}}
${R} .chip{position:relative;width:52px;height:64px;border-radius:3px 3px 4px 4px;overflow:hidden;box-shadow:0 10px 16px -8px rgba(0,0,0,.7),0 1px 0 rgba(255,255,255,.08) inset;background:linear-gradient(180deg,var(--k) 0%,var(--b) 18%,var(--b) 40%,var(--p) 50%,var(--b) 60%,var(--b) 70%,var(--p) 76%,transparent 76.5%),#9C8F7E;transition:transform .5s cubic-bezier(.2,.9,.25,1.3)}
${R} .chip::before{content:"";position:absolute;left:0;right:0;top:76%;bottom:0;background:repeating-linear-gradient(90deg,rgba(60,40,25,.18) 0 1px,transparent 1px 5px),linear-gradient(180deg,#8E8170,#A59886)}
${R} .chip::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.06) 28%,transparent 46%);mix-blend-mode:screen}
${R} .tile:hover .chip{transform:translateY(-3px)}
${R} .tile[aria-pressed="true"]{color:${PALE};font-weight:500}
${R} .tile[aria-pressed="true"] .chip{transform:translateY(-5px);box-shadow:0 0 0 2px ${CHAR},0 0 0 3.5px ${PALE},0 14px 18px -8px rgba(0,0,0,.75)}
${R} .plate{display:grid;gap:4px;max-width:46ch;min-height:5.6em}
${R} .plate b{font:italic 300 24px/1.1 ${SERIF}}
${R} .plate span{color:#C8C1B6;font-size:15px}
${R} .plate small{color:${PALE_MUTED};font-size:13px}
${R} .acts{display:flex;flex-wrap:wrap;gap:12px}
${R} .nogl .pot canvas{display:none}
${R} .nogl .pot .poster{opacity:1}
/* process */
${R} .proc{padding:clamp(88px,10cqi,150px) 0}
${R} .sec-h{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(20px,4cqi,64px);align-items:end;margin-bottom:clamp(40px,5cqi,72px)}
${R} .proc-grid{display:grid;grid-template-columns:.95fr 1.05fr;gap:clamp(28px,5cqi,80px);align-items:start}
${R} .steps{display:grid}
${R} .steps li{display:grid;grid-template-columns:76px 1fr;gap:6px 18px;padding:20px 0;border-top:1px solid rgba(30,28,26,.16)}
${R} .steps li:last-child{border-bottom:1px solid rgba(30,28,26,.16)}
${R} .steps .day{grid-row:span 2;font:italic 300 19px/1.3 ${SERIF};color:${LINK}}
${R} .steps h3{font:500 18px/1.3 ${SANS}}
${R} .steps p{color:${MUTED};font-size:15.5px}
${R} .curve{position:relative;padding:clamp(20px,2.6cqi,34px);background:${CHAR};color:${PALE};border-radius:4px;box-shadow:0 40px 60px -40px rgba(30,28,26,.6)}
${R} .curve h3{font:300 28px/1.15 ${SERIF};letter-spacing:-.01em}
${R} .curve p.cap{margin-top:6px;color:${PALE_MUTED};font-size:14px}
${R} .curve svg{display:block;width:100%;height:auto;margin-top:18px;overflow:visible}
${R} .curve .ax{stroke:rgba(236,232,225,.16);stroke-width:1}
${R} .curve .tk{fill:${PALE_MUTED};font:400 11px ${SANS}}
${R} .curve .ln{fill:none;stroke:url(#po-heat);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
${R} .curve .area{fill:url(#po-glow);opacity:.5}
${R} .curve .mk circle{fill:${CHAR};stroke:${PALE};stroke-width:1.5}
${R} .curve .mk text{fill:${PALE};font:500 12px ${SANS}}
${R} .curve .mk text.s{fill:${PALE_MUTED};font-weight:400}
${R}.anim .curve .ln{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 2.6s cubic-bezier(.45,0,.2,1) .2s}
${R}.anim .curve .area,${R}.anim .curve .mk{opacity:0;transition:opacity .8s ease 2.2s}
${R}.anim .curve.in .ln{stroke-dashoffset:0}
${R}.anim .curve.in .area{opacity:.5}
${R}.anim .curve.in .mk{opacity:1}
/* shop */
${R} .shop{padding:clamp(88px,10cqi,150px) 0;background:${STONE}}
${R} .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2.2cqi,30px)}
${R} .item{display:grid;gap:14px}
${R} .ph{position:relative;aspect-ratio:5/6;overflow:hidden;border-radius:3px;background:radial-gradient(80% 60% at 50% 38%,#F4F2EE 0%,#E6E3DD 60%,#D3CFC7 100%)}
${R} .ph::after{content:"";position:absolute;left:0;right:0;bottom:0;height:26%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(60,52,44,.06));pointer-events:none}
${R} .ph svg{position:absolute;left:50%;bottom:17%;height:60%;transform:translateX(-50%);transition:opacity .6s}
${R} .ph canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .8s ease,transform 1.2s cubic-bezier(.2,.8,.2,1)}
${R} .ph.ready canvas{opacity:1}
${R} .ph.ready svg{opacity:0}
${R} .item:hover .ph canvas{transform:scale(1.03)}
${R} .meta{display:grid;grid-template-columns:1fr auto;gap:2px 16px;align-items:baseline}
${R} .meta h3{font:400 24px/1.15 ${SERIF};letter-spacing:-.01em}
${R} .meta .pr{font-size:16px;font-variant-numeric:tabular-nums}
${R} .meta p{grid-column:1/-1;color:${MUTED};font-size:14.5px}
${R} .add{justify-self:start;min-height:40px;padding:0 18px;border-radius:999px;box-shadow:inset 0 0 0 1px rgba(30,28,26,.45);font-size:14px;transition:background .3s,color .3s,box-shadow .3s}
${R} .add:hover{box-shadow:inset 0 0 0 1.5px ${INK}}
${R} .add[aria-pressed="true"]{background:${INK};color:${SLIP};box-shadow:none}
${R} .note{min-height:1.5em;margin-top:26px;color:${MUTED};font-size:14px}
/* classes */
${R} .cls{padding:clamp(88px,10cqi,150px) 0}
${R} .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2.2cqi,30px)}
${R} .card{display:flex;flex-direction:column;gap:16px;padding:clamp(22px,2.6cqi,34px);border-radius:4px;background:linear-gradient(180deg,#2A2724,#221F1C);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
${R} .card h3{font:300 34px/1.05 ${SERIF};letter-spacing:-.02em}
${R} .card p{color:${PALE_MUTED};font-size:15.5px}
${R} .card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;padding-top:16px;border-top:1px solid rgba(236,232,225,.14);font-size:14.5px}
${R} .card dt{color:${PALE_MUTED}}
${R} .card .btn{margin-top:auto;align-self:flex-start}
/* visit */
${R} .visit{padding:clamp(88px,10cqi,150px) 0}
${R} .v-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5cqi,80px);align-items:start}
${R} .addr{margin-top:28px;font:300 26px/1.3 ${SERIF}}
${R} .hours{display:grid;grid-template-columns:auto 1fr;gap:10px 28px;margin-top:28px;padding-top:22px;border-top:1px solid rgba(30,28,26,.16);font-size:15.5px}
${R} .hours dt{color:${MUTED}}
${R} .kiln{margin-top:26px;color:${MUTED};max-width:44ch}
${R} .kiln a{color:${LINK};text-decoration:underline;text-underline-offset:3px}
${R} form.hold{display:grid;gap:18px;padding:clamp(22px,3cqi,40px);background:#F2F0EC;border-radius:4px;box-shadow:0 30px 50px -36px rgba(30,28,26,.5)}
${R} form.hold h3{font:300 30px/1.1 ${SERIF}}
${R} label{display:grid;gap:6px;font-size:14px;color:${MUTED}}
${R} input,${R} select{min-height:48px;padding:0 14px;border:1px solid rgba(30,28,26,.28);border-radius:4px;background:#fff;color:${INK};font-size:16px}
${R} input:focus-visible,${R} select:focus-visible{outline:2px solid ${LINK};outline-offset:1px}
${R} .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
${R} form .note{margin-top:0}
${R} .ft{padding:40px 0;background:#141211;color:${PALE_MUTED};font-size:14px}
${R} .ft .wrap{display:flex;flex-wrap:wrap;gap:16px 32px;justify-content:space-between;align-items:center}
${R} .ft .mark{color:${PALE};font-size:22px}
${R} .ft nav{display:flex;flex-wrap:wrap;gap:22px}
${R} .ft a:is(:hover,:focus-visible){color:${PALE}}
@container (max-width:980px){
  ${R} .hd nav .nl{display:none}
  ${R} .hd nav{gap:20px}
  ${R} .sec-h,${R} .proc-grid,${R} .v-grid{grid-template-columns:1fr}
  ${R} .cards{grid-template-columns:1fr}
  ${R} .grid{grid-template-columns:1fr 1fr}
}
@container (max-width:760px){
  ${R} .hero{grid-template-columns:1fr;grid-template-rows:auto auto}
  ${R} .pot{position:relative;inset:auto;grid-column:1;grid-row:1;height:min(54svh,470px);min-height:340px}
  ${R} .poster{left:50%;bottom:30%;height:52%}
  ${R} .hcopy{grid-column:1;grid-row:2;padding:0 20px 72px;gap:22px}
  ${R} .hero h1{font-size:clamp(38px,10cqi,54px)}
  ${R} .hd .btn{display:none}
  ${R} .hd{padding:20px}
  ${R} .tiles{gap:8px}
  }
@container (max-width:520px){
  ${R} .grid{grid-template-columns:1fr}
  ${R} .two{grid-template-columns:1fr}
  ${R} .steps li{grid-template-columns:1fr}
  ${R} .steps .day{grid-row:auto}
}
`;

/* ------------------------------------------------------------------ profile maths (server safe) */

/** Catmull-Rom through the points, resampled to `n` points evenly spaced by arc length. */
function spline(pts: [number, number][], n: number): [number, number][] {
  const dense: [number, number][] = [];
  const P = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < 60; k++) {
      const t = k / 60;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      dense.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  dense.push(pts[pts.length - 1]);
  const len = [0];
  for (let i = 1; i < dense.length; i++) len.push(len[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = len[len.length - 1];
  const out: [number, number][] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * total;
    while (j < len.length - 1 && len[j] < s) j++;
    const t = (s - len[j - 1]) / (len[j] - len[j - 1] || 1);
    out.push([dense[j - 1][0] + (dense[j][0] - dense[j - 1][0]) * t, dense[j - 1][1] + (dense[j][1] - dense[j - 1][1]) * t]);
  }
  return out;
}

/** A shaded SVG silhouette of a form: the poster before WebGL is ready, and the fallback without it. */
function silhouette(formKey: string, glazeKey: string, id: string): string {
  const f = FORMS[formKey] ?? FORMS.vase;
  const g = GLAZES[glazeKey] ?? GLAZES.celadon;
  const o = spline(f.pts, 48);
  const H = o[o.length - 1][1];
  const W = Math.max(...o.map((p) => p[0]));
  const s = 100 / Math.max(H, W * 2);
  const cx = W * s;
  const right = o.map(([r, y]) => `${(cx + r * s).toFixed(1)} ${((H - y) * s).toFixed(1)}`);
  const left = o.slice().reverse().map(([r, y]) => `${(cx - r * s).toFixed(1)} ${((H - y) * s).toFixed(1)}`);
  const foot = (H - 0.08) * s;
  return `<svg viewBox="0 0 ${(cx * 2).toFixed(1)} ${(H * s).toFixed(1)}" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}-g" x1="0" x2="1"><stop offset="0" stop-color="${g.pool}"/><stop offset=".38" stop-color="${g.base}"/><stop offset=".55" stop-color="${g.brk}"/><stop offset="1" stop-color="${g.pool}"/></linearGradient><clipPath id="${id}-c"><path d="M${right.join("L")}L${left.join("L")}Z"/></clipPath></defs><g clip-path="url(#${id}-c)"><rect width="100%" height="100%" fill="url(#${id}-g)"/><rect y="${foot.toFixed(1)}" width="100%" height="${(H * s - foot).toFixed(1)}" fill="#9C8F7E"/></g></svg>`;
}

function tileStyle(k: string): string {
  const g = GLAZES[k];
  return `--b:${g.base};--p:${g.pool};--k:${g.brk}`;
}

/** Sample firing log: [hour, °C]. */
const FIRING: [number, number][] = [
  [0, 20], [1, 95], [2, 180], [3, 290], [4, 420], [5, 560], [6, 690], [7, 810], [8, 920], [8.8, 1000], [10, 1090], [11.2, 1180], [12.4, 1250], [13.4, 1285], [13.8, 1285], [14.4, 1120], [15.6, 960], [17, 820], [19, 640], [21, 480], [24, 300],
];

function firingSvg(): string {
  const W = 560;
  const Hh = 280;
  const x = (h: number) => 36 + (h / 24) * (W - 48);
  const y = (c: number) => Hh - 28 - (c / 1350) * (Hh - 50);
  const pts = FIRING.map(([h, c]) => `${x(h).toFixed(1)} ${y(c).toFixed(1)}`);
  const line = `M${pts.join("L")}`;
  const area = `${line}L${x(24).toFixed(1)} ${y(0).toFixed(1)}L${x(0).toFixed(1)} ${y(0).toFixed(1)}Z`;
  const ticksY = [0, 400, 800, 1200].map((c) => `<line class="ax" x1="36" x2="${W - 12}" y1="${y(c).toFixed(1)}" y2="${y(c).toFixed(1)}"/><text class="tk" x="0" y="${(y(c) + 4).toFixed(1)}">${c.toLocaleString("en-GB")}°</text>`).join("");
  const ticksX = [0, 6, 12, 18, 24].map((h) => `<text class="tk" x="${x(h).toFixed(1)}" y="${Hh - 6}" text-anchor="middle">${h} h</text>`).join("");
  const mk = (h: number, c: number, a: string, b: string, dx: number, dy: number, anchor: string) =>
    `<g class="mk"><circle cx="${x(h).toFixed(1)}" cy="${y(c).toFixed(1)}" r="4.5"/><text x="${(x(h) + dx).toFixed(1)}" y="${(y(c) + dy).toFixed(1)}" text-anchor="${anchor}">${esc(a)}</text><text class="s" x="${(x(h) + dx).toFixed(1)}" y="${(y(c) + dy + 15).toFixed(1)}" text-anchor="${anchor}">${esc(b)}</text></g>`;
  return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Sample firing curve: the kiln climbs from room temperature to 1,000 °C in about nine hours, reduction starts there, it peaks at 1,285 °C at hour 13 and then cools for ten hours.">
<defs><linearGradient id="po-heat" x1="0" x2="1"><stop offset="0" stop-color="#6F7F86"/><stop offset=".45" stop-color="#D98A3D"/><stop offset=".58" stop-color="#F6D7A0"/><stop offset=".72" stop-color="#E7A458"/><stop offset="1" stop-color="#7C5A44"/></linearGradient>
<linearGradient id="po-glow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E7A458" stop-opacity=".45"/><stop offset="1" stop-color="#E7A458" stop-opacity="0"/></linearGradient></defs>
${ticksY}${ticksX}<path class="area" d="${area}"/><path class="ln" d="${line}" pathLength="1"/>
${mk(4, 420, "Water smoke", "Steam leaves the clay", 14, 14, "start")}${mk(8.8, 1000, "Reduction", "Damper in, 1,000 °C", -16, -30, "end")}${mk(13.4, 1285, "Cone 10 down", "1,285 °C", 14, -12, "start")}
</svg>`;
}

const GRAIN = `<svg class="grain" aria-hidden="true"><filter id="po-n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1 0"/></filter><rect width="100%" height="100%" filter="url(#po-n)"/></svg>`;

export function markup(o: Opts): string {
  const brand = o.brand.trim() || "Marl Studio";
  const words = brand.split(/\s+/);
  const mark = words.length > 1 ? `${esc(words.slice(0, -1).join(" "))} <i>${esc(words[words.length - 1])}</i>` : esc(brand);
  const gk = GLAZES[o.glaze] ? o.glaze : "celadon";
  const fk = FORMS[o.form] ? o.form : "vase";
  const g = GLAZES[gk];
  const tiles = GLAZE_KEYS.map((k) => `<button type="button" class="tile" data-glaze="${k}" aria-pressed="${k === gk}" style="${tileStyle(k)}"><span class="chip" aria-hidden="true"></span>${esc(GLAZES[k].name)}</button>`).join("");
  const shop = SHOP.map(
    (it, i) => `<article class="item" data-item="${it.id}"><div class="ph" data-ph="${i}">${silhouette(it.form, it.glaze, `po-s${i}`)}<canvas aria-hidden="true"></canvas></div>
<div class="meta"><h3>${esc(it.name)}</h3><span class="pr">${esc(it.price)}</span><p>${esc(GLAZES[it.glaze].name)} glaze, ${esc(it.size)}. One of one.</p></div>
<button type="button" class="add" data-add="${it.id}" aria-pressed="false" aria-label="Add the ${esc(GLAZES[it.glaze].name.toLowerCase())} ${esc(it.name.toLowerCase())} to the bag">Add to bag</button></article>`,
  ).join("");
  const classes = CLASSES.map(
    (c) => `<article class="card"><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><dl><dt>When</dt><dd>${esc(c.when)}</dd><dt>Group</dt><dd>${esc(c.size)}</dd><dt>Price</dt><dd>${esc(c.price)}</dd></dl><a class="btn pale" href="#po-visit" data-class="${c.id}">${roll(`Hold a place on ${c.t.toLowerCase()}`)}</a></article>`,
  ).join("");
  const body = `
<header class="hd">
<a class="mark" href="#po-top" aria-label="${esc(brand)}, back to top">${mark}</a>
<nav aria-label="Primary"><a class="nl" href="#po-process">Process</a><a href="#po-shop">Shop</a><a class="nl" href="#po-classes">Classes</a><a class="nl" href="#po-visit">Visit</a><a class="bag" href="#po-shop">Bag (<span data-bag>0</span>)</a></nav>
<a class="btn pale" href="#po-classes">${roll("Book a wheel class")}</a>
</header>
<section class="hero" id="po-top" aria-labelledby="po-h1">
${GRAIN}
<div class="pot" data-pot>${silhouette(fk, gk, "po-hero").replace("<svg ", '<svg class="poster" ')}</div>
<div class="hcopy">
<h1 id="po-h1">${split(o.headline || "Thrown on the wheel, dipped by hand, fired for fourteen hours.", 0)}</h1>
<p class="intro late">A two-wheel stoneware studio in an old dye house. We throw from local clay, mix our glazes from ash and iron, and open the gas kiln once a fortnight.</p>
<div class="pick late" role="group" aria-labelledby="po-pick-h"><p class="pick-h" id="po-pick-h">Pick a test tile to dip the pot</p><div class="tiles">${tiles}</div>
<p class="plate" data-plate><b>${esc(g.name)}</b><span>${esc(g.line)}</span><small>${esc(g.cone)}</small></p></div>
<div class="acts late"><a class="btn pale" href="#po-shop">${roll("Shop the last firing")}</a><a class="btn ghost" href="#po-classes">Book a wheel class</a></div>
</div>
<p class="sr" aria-live="polite" data-live></p>
</section>
<section class="proc" id="po-process" aria-labelledby="po-proc-h">
<div class="wrap">
<div class="sec-h"><h2 class="h2" id="po-proc-h">Six days from a bag of clay to a pot you can use</h2><p class="lead">Every piece is thrown, trimmed, glazed and fired here by the two of us. Nothing is cast or bought in, and nothing is rushed through the kiln.</p></div>
<div class="proc-grid">
<ol class="steps">${STEPS.map((s) => `<li><span class="day">${esc(s.day)}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("")}</ol>
<figure class="curve" data-in><h3>A glaze firing, hour by hour</h3><p class="cap">Sample log from one fourteen-hour reduction firing and its cool-down.</p>${firingSvg()}</figure>
</div>
</div>
</section>
<section class="shop" id="po-shop" aria-labelledby="po-shop-h">
<div class="wrap">
<div class="sec-h"><h2 class="h2" id="po-shop-h">From the last kiln opening</h2><p class="lead">Each piece is one of one. When it has gone, the next firing brings different ones, never quite the same twice.</p></div>
<div class="grid">${shop}</div>
<p class="note" role="status" data-bagnote></p>
</div>
</section>
<section class="cls dark" id="po-classes" aria-labelledby="po-cls-h">
<div class="wrap">
<div class="sec-h"><h2 class="h2" id="po-cls-h">Learn at the wheel, with clay on your sleeves</h2><p class="lead">Small groups, two teachers and an apron each. Book a course, or come back as a member once you can centre.</p></div>
<div class="cards">${classes}</div>
</div>
</section>
<section class="visit" id="po-visit" aria-labelledby="po-visit-h">
<div class="wrap v-grid">
<div><h2 class="h2" id="po-visit-h">Come and see the kiln open</h2>
<p class="addr">The Old Dye House, Unit 3<br>Fennick Yard, Millbrook</p>
<dl class="hours"><dt>Studio shop</dt><dd>Thursday to Sunday, 11 am to 5 pm</dd><dt>Classes</dt><dd>Evenings and Saturdays, by booking</dd><dt>Kiln openings</dt><dd>Every other Saturday at 10 am</dd></dl>
<p class="kiln">The kiln is still warm when we unload it, and the first pick of each firing goes to whoever is here. <a href="#po-shop">See what came out last time</a>.</p></div>
<form class="hold" aria-labelledby="po-form-h" novalidate>
<h3 id="po-form-h">Hold a place</h3>
<div class="two"><label>Name<input type="text" name="name" autocomplete="name"></label><label>Email<input type="email" name="email" autocomplete="email"></label></div>
<label>Class<select name="class" data-classpick>${CLASSES.map((c) => `<option value="${c.id}">${esc(c.t)}, ${esc(c.price)}</option>`).join("")}</select></label>
<label>Start<select name="start"><option>Next available</option><option>In a month</option><option>Later in the year</option></select></label>
<button class="btn" type="submit">${roll("Hold my place")}</button>
<p class="note" data-note role="status"></p>
</form>
</div>
</section>
<footer class="ft"><div class="wrap"><a class="mark" href="#po-top">${mark}</a><span>${esc(brand)} is a sample studio. Pots, prices, classes and the address are placeholders.</span><nav aria-label="Footer"><a href="#po-process">Process</a><a href="#po-shop">Shop</a><a href="#po-classes">Classes</a><a href="#po-visit">Visit</a></nav></div></footer>`;
  return shell({ cursor: false, card: o.card, embedded: o.embedded, media: o.media }, "wt-po", "", CSS, "photographer-portfolio-website.css", body, "");
}

/* ------------------------------------------------------------------ 3D */

interface PotGeo {
  geo: T.BufferGeometry;
  /** Outer wall profile [radius, height], foot to rim. */
  prof: [number, number][];
  H: number;
  maxR: number;
  footR: number;
}

/**
 * Builds a thrown pot: base with trimmed foot, outer wall with spiral throwing
 * rings, rounded rim, inner wall and floor, revolved with a slightly uneven
 * wall and rim. Attributes for the glaze shader: aRing (groove phase -1..1,
 * already scaled by where rings exist), aCurv (+ convex edges where glaze
 * breaks, - hollows where it pools), aIn (1 inside and on the rim).
 */
function buildPot(THREE: ThreeNS, formKey: string, seg: number, nOuter: number, seed: number): PotGeo {
  const f = FORMS[formKey] ?? FORMS.vase;
  const outer = spline(f.pts, nOuter);
  const H = outer[outer.length - 1][1];
  const footR = outer[0][0];
  const wall = 0.022;
  const floorY = Math.min(0.06, H * 0.14);
  // Outward normals of the outer wall.
  const nrm = outer.map((_, i) => {
    const a = outer[Math.max(0, i - 1)];
    const b = outer[Math.min(outer.length - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    return [ty / l, -tx / l] as [number, number];
  });
  // Signed curvature along the wall: + convex (breaks), - concave (pools).
  const ang = nrm.map(([x, y]) => Math.atan2(y, x));
  const ds = Math.hypot(outer[1][0] - outer[0][0], outer[1][1] - outer[0][1]) || 1e-3;
  let curv = ang.map((_, i) => {
    const a = ang[Math.max(0, i - 2)];
    const b = ang[Math.min(ang.length - 1, i + 2)];
    let d = b - a;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return Math.max(-1, Math.min(1, d / (4 * ds) / 10));
  });
  for (let pass = 0; pass < 3; pass++) curv = curv.map((c, i) => (curv[Math.max(0, i - 1)] + c * 2 + curv[Math.min(curv.length - 1, i + 1)]) / 4);

  interface PP {
    r: number;
    y: number;
    ring: number;
    curv: number;
    inside: number;
  }
  const path: PP[] = [];
  const env = (y: number) => {
    const h = y / H;
    return Math.min(1, Math.max(0, (h - 0.1) / 0.12)) * Math.min(1, Math.max(0, (0.985 - h) / 0.06));
  };
  // Base: recessed underside, trimmed foot ring.
  for (const [r, y] of [[0, 0.016], [footR * 0.45, 0.016], [footR - 0.034, 0.014], [footR - 0.026, 0.004], [footR - 0.014, 0]] as [number, number][]) path.push({ r, y, ring: 0, curv: 0.6, inside: 0 });
  outer.forEach(([r, y], i) => path.push({ r, y, ring: env(y), curv: curv[i], inside: 0 }));
  // Rim: half round over the top of the wall.
  const top = outer[outer.length - 1];
  const tn = nrm[nrm.length - 1];
  const cx = top[0] - (tn[0] * wall) / 2;
  const cy = top[1] - (tn[1] * wall) / 2;
  const a0 = Math.atan2(tn[1], tn[0]);
  for (let k = 1; k < 10; k++) {
    const a = a0 + (k / 10) * Math.PI;
    path.push({ r: cx + (Math.cos(a) * wall) / 2, y: cy + (Math.sin(a) * wall) / 2, ring: 0, curv: 1, inside: 1 });
  }
  // Inner wall, top down, offset by the wall thickness; then the floor.
  const inner: PP[] = [];
  for (let i = outer.length - 1; i >= 0; i -= 2) {
    const r = outer[i][0] - nrm[i][0] * wall;
    const y = outer[i][1] - nrm[i][1] * wall;
    if (y < floorY + 0.02 || r < 0.01) break;
    inner.push({ r, y, ring: env(y) * 1.25, curv: -0.1, inside: 1 });
  }
  path.push(...inner);
  const last = inner[inner.length - 1] ?? { r: footR, y: floorY + 0.02 };
  for (let k = 1; k <= 8; k++) {
    const t = k / 8;
    path.push({ r: last.r * (1 - t), y: floorY + (last.y - floorY) * Math.pow(1 - t, 3), ring: 0, curv: -0.7, inside: 1 });
  }

  const P = path.length;
  const pos = new Float32Array(P * seg * 3);
  const aRing = new Float32Array(P * seg);
  const aCurv = new Float32Array(P * seg);
  const aIn = new Float32Array(P * seg);
  const rnd = (n: number) => {
    const s = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  const ph = [rnd(1), rnd(2), rnd(3), rnd(4), rnd(5)].map((v) => v * Math.PI * 2);
  const A = 0.0009;
  const F = 24;
  let maxR = 0;
  for (let k = 0; k < P; k++) {
    const p = path[k];
    const h = p.y / H;
    for (let j = 0; j < seg; j++) {
      const th = (j / seg) * Math.PI * 2;
      const phase = Math.PI * 2 * F * p.y + th;
      const ringV = Math.sin(phase) * p.ring * (0.65 + 0.35 * Math.sin(p.y * 9 + ph[4]));
      const wob = 1 + 0.011 * h * Math.sin(th + ph[0]) + 0.007 * Math.sin(2 * th + ph[1]) * Math.sin(Math.PI * Math.min(1, h)) + 0.003 * Math.sin(3 * th + ph[2]) * h * h;
      let r = p.r > 0 ? (p.r + A * ringV) * wob : 0;
      if (r < 0) r = 0;
      const rimW = p.y > H - 0.05 ? Math.min(1, (p.y - (H - 0.05)) / 0.05) : 0;
      const y = p.y + rimW * (0.007 * Math.sin(2 * th + ph[3]) + 0.003 * Math.sin(5 * th + ph[4]));
      const lean = 0.006 * h * h;
      const i = k * seg + j;
      pos[i * 3] = r * Math.cos(th) + lean;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = r * Math.sin(th);
      aRing[i] = ringV;
      aCurv[i] = p.curv;
      aIn[i] = p.inside;
      if (r > maxR) maxR = r;
    }
  }
  const idx: number[] = [];
  for (let k = 0; k < P - 1; k++) {
    for (let j = 0; j < seg; j++) {
      const a = k * seg + j;
      const b = k * seg + ((j + 1) % seg);
      const c = (k + 1) * seg + j;
      const d = (k + 1) * seg + ((j + 1) % seg);
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aRing", new THREE.BufferAttribute(aRing, 1));
  geo.setAttribute("aCurv", new THREE.BufferAttribute(aCurv, 1));
  geo.setAttribute("aIn", new THREE.BufferAttribute(aIn, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { geo, prof: outer, H, maxR, footR };
}

const GLSL_NOISE = `
float poHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float poNoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(poHash(i), poHash(i + vec3(1,0,0)), f.x), mix(poHash(i + vec3(0,1,0)), poHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(poHash(i + vec3(0,0,1)), poHash(i + vec3(1,0,1)), f.x), mix(poHash(i + vec3(0,1,1)), poHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float poFbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * poNoise(p); p *= 2.03; a *= 0.5; } return s; }
vec3 poGlaze(vec3 B, vec3 P, vec3 K, float t){ vec3 c = mix(K, B, smoothstep(-0.15, 0.5, t)); return mix(c, P, smoothstep(0.6, 1.2, t)); }
`;

interface GlazeUniforms {
  [k: string]: { value: unknown };
}

/** The glaze and clay material: MeshPhysicalMaterial with the glaze worked out per pixel. */
function potMaterial(THREE: ThreeNS): { mat: T.MeshPhysicalMaterial; u: GlazeUniforms } {
  const u: GlazeUniforms = {
    uOB: { value: new THREE.Color() },
    uOP: { value: new THREE.Color() },
    uOK: { value: new THREE.Color() },
    uNB: { value: new THREE.Color() },
    uNP: { value: new THREE.Color() },
    uNK: { value: new THREE.Color() },
    uOX: { value: new THREE.Vector4() },
    uNX: { value: new THREE.Vector4() },
    uLevel: { value: -1 },
    uCover: { value: -1 },
    uDrainT: { value: -100 },
    uDrainV: { value: 1 },
    uT: { value: 0 },
    uH: { value: 1 },
    uGL: { value: 0.08 },
    uDip: { value: 0 },
  };
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aRing;\nattribute float aCurv;\nattribute float aIn;\nvarying vec3 vObj;\nvarying float vRing;\nvarying float vCurv;\nvarying float vIn;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;\nvRing = aRing;\nvCurv = aCurv;\nvIn = aIn;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uOB; uniform vec3 uOP; uniform vec3 uOK; uniform vec3 uNB; uniform vec3 uNP; uniform vec3 uNK;
uniform vec4 uOX; uniform vec4 uNX;
uniform float uLevel; uniform float uCover; uniform float uDrainT; uniform float uDrainV; uniform float uT; uniform float uH; uniform float uGL; uniform float uDip;
varying vec3 vObj; varying float vRing; varying float vCurv; varying float vIn;
${GLSL_NOISE}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float th = atan(vObj.z, vObj.x);
float y = vObj.y;
float n = poFbm(vObj * 7.0);
float nf = poNoise(vObj * 46.0);
// Rivulets: noise stretched down the wall, for glazes that run.
float streak = poFbm(vec3(cos(th) * 8.0, sin(th) * 8.0, y * 2.2) + vec3(0.0, 0.0, 4.0));
// Runs: a few columns where the glaze slid further down before it set.
float runs = pow(max(0.0, sin(th * 9.0 + 1.3) * sin(th * 4.0 + 0.2)), 5.0);
float gl = uGL + 0.007 * sin(th * 3.0 + 1.7) + 0.004 * sin(th * 7.0 + 0.4) - runs * 0.03;
float glazed = max(vIn, smoothstep(gl - 0.0012, gl + 0.0012, y));
// The bath surface while dipping, with a little slosh.
float front = uLevel + (0.004 * sin(th * 5.0 + uT * 3.1) + 0.003 * sin(th * 11.0 - uT * 2.3)) * uDip;
float sub = step(y, front) * step(0.0, uLevel);
float isNew = max(sub, step(y, uCover));
vec3 B = mix(uOB, uNB, isNew); vec3 Pc = mix(uOP, uNP, isNew); vec3 K = mix(uOK, uNK, isNew); vec4 X = mix(uOX, uNX, isNew);
// Glaze thickness: grooves pool, edges break, the glaze line rolls thick, runs gather low.
float t = 0.54 + 0.26 * (-vRing) - 1.5 * max(vCurv - 0.4, 0.0) + 0.7 * max(-vCurv - 0.15, 0.0);
t += (mix(n, streak, X.y) - 0.5) * 0.9 * X.y;
t += 0.45 * (1.0 - smoothstep(0.0, 0.022, y - gl)) * (1.0 - vIn);
t += 0.16 * (1.0 - clamp(y / uH, 0.0, 1.0));
t += runs * 0.35 * (1.0 - smoothstep(gl, gl + 0.3, y));
// Wet sheen: under the bath, and for a moment after it drains past, slower down the runs.
float tPass = uDrainT + max(0.0, uCover - y) / uDrainV;
float wet = max(sub, clamp(1.0 - (uT - tPass) / (1.5 + runs * 1.2), 0.0, 1.0) * step(y, uCover) * step(0.0, uDrainT));
t += wet * 0.25;
vec3 gc = poGlaze(B, Pc, K, t);
gc *= 0.92 + 0.16 * mix(0.5, mix(n, streak, X.y), X.y);
float sp = smoothstep(0.82, 0.9, poNoise(vObj * 120.0 + 3.0)) * X.z;
// Flame flashing: high-mottle glazes blush toward their break colour on one side.
gc = mix(gc, K, smoothstep(0.38, 0.72, poFbm(vObj * 2.6 + 9.0)) * X.y * 0.6 * (1.0 - smoothstep(0.75, 1.15, t)));
gc = mix(gc, vec3(0.09, 0.055, 0.035), sp * 0.75);
// Raw stoneware below the line: buff, toasted where the flame reached, iron specks.
vec3 clay = mix(vec3(0.2, 0.15, 0.11), vec3(0.32, 0.25, 0.18), n);
clay = mix(clay, vec3(0.3, 0.15, 0.08), (1.0 - smoothstep(0.0, 0.035, gl - y)) * 0.45);
clay = mix(clay, vec3(0.04, 0.025, 0.02), smoothstep(0.86, 0.94, nf) * 0.6);
vec3 col = mix(clay, gc, glazed);
col = mix(col, col * 0.86, wet * glazed);
// Bright meniscus line where the bath meets the wall.
col += vec3(0.5) * exp(-pow((y - front) / 0.0035, 2.0)) * uDip * step(0.0, uLevel) * glazed;
diffuseColor.rgb = col;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
roughnessFactor = mix(0.78 + 0.15 * nf, clamp(X.x + 0.1 * (n - 0.5) + 0.25 * sp, 0.03, 1.0), glazed);
roughnessFactor = mix(roughnessFactor, 0.035, wet * glazed);`,
      )
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat = glazed * max(X.w, wet);");
  };
  return { mat, u };
}

function setGlaze(u: GlazeUniforms, which: "O" | "N", key: string): void {
  const g = GLAZES[key] ?? GLAZES.celadon;
  (u[`u${which}B`].value as T.Color).set(g.base);
  (u[`u${which}P`].value as T.Color).set(g.pool);
  (u[`u${which}K`].value as T.Color).set(g.brk);
  (u[`u${which}X`].value as T.Vector4).set(g.rough, g.mottle, g.speck, g.coat);
}

/** A softbox studio, baked into an environment map so the glaze reflects real light shapes. */
function studioEnv(THREE: ThreeNS, renderer: T.WebGLRenderer): { tex: T.Texture; dispose: () => void } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#141210");
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: "#1d1a17", side: THREE.BackSide }));
  box.position.y = 4;
  scene.add(box);
  const panel = (w: number, h: number, c: string, k: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 1, 0);
    scene.add(m);
  };
  panel(4.5, 3.2, "#fff3e4", 5, -5.5, 4.5, 4.5); // key softbox, front left
  panel(0.9, 6, "#e6eeff", 4, 6, 3, -4); // strip, back right
  panel(3, 1.4, "#ffe2c2", 1.2, 4, 1.2, 6); // warm bounce card, front right
  panel(10, 10, "#3a332c", 1, 0, -3, 0); // floor bounce
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(scene, 0.03);
  pm.dispose();
  scene.traverse((ob) => {
    const m = ob as T.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as T.Material).dispose();
    }
  });
  return { tex: rt.texture, dispose: () => rt.dispose() };
}

/** Cast aluminium wheel head with machining rings and dried slip, as a canvas texture. */
function wheelTexture(THREE: ThreeNS): T.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#6d6964";
    g.fillRect(0, 0, 512, 512);
    for (let r = 4; r < 256; r += 2) {
      g.strokeStyle = `rgba(${r % 6 ? 255 : 0},${r % 6 ? 255 : 0},${r % 6 ? 255 : 0},${0.03 + (Math.sin(r * 1.7) + 1) * 0.02})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(256, 256, r, 0, Math.PI * 2);
      g.stroke();
    }
    // Dried slip: thin buff arcs left by the last throw.
    for (let i = 0; i < 26; i++) {
      const r = 120 + ((i * 37) % 120);
      const a = (i * 2.3) % (Math.PI * 2);
      g.strokeStyle = `rgba(176,160,138,${0.12 + ((i * 13) % 10) / 60})`;
      g.lineWidth = 2 + ((i * 7) % 9);
      g.beginPath();
      g.arc(256, 256, r, a, a + 0.4 + ((i * 11) % 10) / 8);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function radialTexture(THREE: ThreeNS, inner: number): T.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "#fff");
    gr.addColorStop(inner, "#fff");
    gr.addColorStop(1, "#000");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function loadThree(o: Opts): Promise<ThreeNS> {
  // The DesignLike preview serves a local copy (its CSP blocks CDNs); a buyer's HTML file loads it from jsDelivr.
  const url = o.media ? "/vendor/three/three.module.js" : THREE_URL;
  return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<ThreeNS>;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Wires the page (glaze tiles, bag, class links) and builds the wheel scene
 * once three.js has loaded. `load` lets a bundled app pass its own three
 * (for example `() => import("three")`).
 */
export function mount(root: HTMLElement, o: Opts, load?: () => Promise<ThreeNS>): () => void {
  const ctx = boot(root, { ...o, cursor: false });
  if (!ctx) return () => {};
  const { el, reduced } = ctx;
  const live = el.querySelector<HTMLElement>("[data-live]");
  const plate = el.querySelector<HTMLElement>("[data-plate]");
  const potBox = el.querySelector<HTMLElement>("[data-pot]");
  const tiles = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-glaze]"));
  let disposed = false;
  let current = GLAZES[o.glaze] ? o.glaze : "celadon";
  let dipTo: ((key: string) => void) | null = null;

  const choose = (key: string, announce: boolean) => {
    if (!GLAZES[key]) return;
    const g = GLAZES[key];
    tiles.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.glaze === key)));
    if (plate) plate.innerHTML = `<b>${esc(g.name)}</b><span>${esc(g.line)}</span><small>${esc(g.cone)}</small>`;
    if (announce && live) live.textContent = `Dipped in ${g.name}.`;
    if (key === current) return;
    current = key;
    dipTo?.(key);
  };
  for (const b of tiles) ctx.on(b, "click", () => choose(b.dataset.glaze || "celadon", true));

  /* bag (sample) */
  const bag = new Set<string>();
  const bagCount = el.querySelector<HTMLElement>("[data-bag]");
  const bagNote = el.querySelector<HTMLElement>("[data-bagnote]");
  for (const b of Array.from(el.querySelectorAll<HTMLButtonElement>("[data-add]"))) {
    ctx.on(b, "click", () => {
      const id = b.dataset.add || "";
      const it = SHOP.find((s) => s.id === id);
      if (!it) return;
      const on = !bag.has(id);
      if (on) bag.add(id);
      else bag.delete(id);
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "In the bag" : "Add to bag";
      if (bagCount) bagCount.textContent = String(bag.size);
      if (bagNote) bagNote.textContent = `${on ? "Added" : "Removed"} the ${it.name.toLowerCase()}. ${bag.size} in the bag. Sample shop: there is no checkout; connect your own before launch.`;
    });
  }
  /* class links preselect the form */
  const pickSel = el.querySelector<HTMLSelectElement>("[data-classpick]");
  for (const a of Array.from(el.querySelectorAll<HTMLElement>("[data-class]"))) {
    ctx.on(a, "click", () => {
      if (pickSel) pickSel.value = a.dataset.class || pickSel.value;
    });
  }

  /* ---------------------------------------------------------------- the wheel */
  let cleanupGL: (() => void) | null = null;
  if (potBox) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    potBox.prepend(canvas);
    (load ? load() : loadThree(o))
      .then((THREE) => {
        if (disposed) return;
        cleanupGL = build(THREE, canvas, potBox);
      })
      .catch(() => el.classList.add("nogl"));
  }

  function build(THREE: ThreeNS, canvas: HTMLCanvasElement, box: HTMLElement): () => void {
    let renderer: T.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      el.classList.add("nogl");
      return () => {};
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x000000, 0);
    const dpr = Math.min(window.devicePixelRatio || 1, o.card ? 1.25 : 2);
    renderer.setPixelRatio(dpr);

    const disposables: { dispose: () => void }[] = [];
    const keep = <D extends { dispose: () => void }>(d: D): D => {
      disposables.push(d);
      return d;
    };
    const scene = new THREE.Scene();
    const env = studioEnv(THREE, renderer);
    disposables.push(env);
    scene.environment = env.tex;
    const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 50);

    /* lights */
    const key = new THREE.DirectionalLight("#fff1e0", 2.4);
    key.position.set(-2.6, 3.4, 2.6);
    key.castShadow = true;
    key.shadow.mapSize.set(o.card ? 1024 : 2048, o.card ? 1024 : 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -1.3;
    key.shadow.camera.right = key.shadow.camera.top = 1.3;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 10;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.012;
    key.shadow.radius = 6;
    scene.add(key);
    const rim = new THREE.DirectionalLight("#dfe7ff", 1.5);
    rim.position.set(2.6, 2, -2.8);
    scene.add(rim);
    const fill = new THREE.DirectionalLight("#ffe9d6", 0.55);
    fill.position.set(2.4, 0.8, 3);
    scene.add(fill);
    scene.add(new THREE.HemisphereLight("#f2e8dc", "#2a2420", 0.45));

    /* wheel: rotating head, static splash pan */
    const spinner = new THREE.Group();
    scene.add(spinner);
    const wtex = keep(wheelTexture(THREE));
    const headTop = keep(new THREE.MeshStandardMaterial({ map: wtex, metalness: 0.55, roughness: 0.48 }));
    const headSide = keep(new THREE.MeshStandardMaterial({ color: "#5b5752", metalness: 0.6, roughness: 0.38 }));
    const head = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.66, 0.65, 0.07, 128)), [headSide, headTop, headSide]);
    head.position.y = -0.035;
    head.receiveShadow = true;
    spinner.add(head);
    const panProfile = [
      [0.62, -0.13], [0.9, -0.13], [0.97, -0.11], [1.0, -0.04], [1.015, -0.025], [1.03, -0.035], [1.02, -0.14], [0.98, -0.16],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const pan = new THREE.Mesh(keep(new THREE.LatheGeometry(panProfile, 128)), keep(new THREE.MeshStandardMaterial({ color: "#2c2926", roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide })));
    pan.receiveShadow = true;
    scene.add(pan);
    const shaft = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 24)), headSide);
    shaft.position.y = -0.11;
    scene.add(shaft);
    // Soft contact shadow under the foot.
    const ctex = keep(radialTexture(THREE, 0.15));
    const contact = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.MeshBasicMaterial({ color: "#000", alphaMap: ctex, transparent: true, opacity: 0.55, depthWrite: false })));
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.001;
    spinner.add(contact);
    // Ground catcher for the shop renders.
    const groundMat = keep(new THREE.ShadowMaterial({ opacity: 0.22 }));
    const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(6, 6)), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.visible = false;
    scene.add(ground);

    /* the pot */
    const { mat, u } = potMaterial(THREE);
    keep(mat);
    setGlaze(u, "O", current);
    setGlaze(u, "N", current);
    const seg = o.card ? 160 : 200;
    const res = o.card ? 240 : 320;
    let pg = buildPot(THREE, FORMS[o.form] ? o.form : "vase", seg, res, 7);
    const pot = new THREE.Mesh(pg.geo, mat);
    pot.castShadow = true;
    pot.receiveShadow = true;
    spinner.add(pot);
    const fitPot = () => {
      u.uH.value = pg.H;
      u.uGL.value = Math.min(0.085, pg.H * 0.17);
      contact.scale.setScalar(pg.footR * 3.2);
    };
    fitPot();

    // The glaze bath while dipping: a collar of liquid clinging to the wall at the bath level.
    const btex = keep(radialTexture(THREE, 0.7));
    const bathMat = keep(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.14, metalness: 0, envMapIntensity: 0.8, alphaMap: btex, transparent: true, depthWrite: false, opacity: 0 }));
    const bath = new THREE.Mesh(keep(new THREE.RingGeometry(1, 1.45, 160, 1)), bathMat);
    const radiusAt = (y: number) => {
      const pr = pg.prof;
      for (let i = 1; i < pr.length; i++) {
        if (pr[i][1] >= y) {
          const t = (y - pr[i - 1][1]) / (pr[i][1] - pr[i - 1][1] || 1);
          return pr[i - 1][0] + (pr[i][0] - pr[i - 1][0]) * t;
        }
      }
      return pr[pr.length - 1][0];
    };
    bath.rotation.x = -Math.PI / 2;
    bath.visible = false;
    scene.add(bath);

    /* sizing and framing */
    let W = 1;
    let Hc = 1;
    const frameHero = () => {
      const aspect = W / Hc;
      camera.aspect = aspect;
      camera.fov = 22;
      const tall = Math.max(pg.H, 0.8);
      const wide = box.clientWidth > 760;
      const needV = tall * (wide ? 1.95 : 1.3);
      const needH = wide ? 0 : 1.7;
      const ext = Math.max(needV, needH / aspect);
      const dist = ext / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const elev = 0.2;
      const ty = tall * 0.4;
      camera.position.set(0, ty + Math.sin(elev) * dist, Math.cos(elev) * dist);
      camera.lookAt(0, ty, 0);
      // Wide layouts put the wheel at 70 % across the hero, beside the copy.
      const cx = box.clientWidth > 760 && getComputedStyle(box).position === "absolute" ? 0.7 : 0.5;
      camera.setViewOffset(W, Hc, (0.5 - cx) * W, 0, W, Hc);
      camera.updateProjectionMatrix();
    };
    const resize = () => {
      W = Math.max(1, box.clientWidth);
      Hc = Math.max(1, box.clientHeight);
      renderer.setSize(W, Hc, false);
      frameHero();
      kick();
    };

    /* state */
    let raf = 0;
    let visible = true;
    let spinV = o.spin && !reduced ? 1 : 0;
    let last = 0;
    let dip: { to: string; t0: number } | null = null;
    const RISE = 1.15;
    const HOLD = 0.25;
    const DRAIN = 0.95;
    const SETTLE = 2.4;
    const now = () => performance.now() / 1000;

    const finishDip = () => {
      if (!dip) return;
      setGlaze(u, "O", dip.to);
      u.uCover.value = -1;
      u.uLevel.value = -1;
      u.uDrainT.value = -100;
      u.uDip.value = 0;
      bath.visible = false;
      dip = null;
    };
    dipTo = (keyName: string) => {
      finishDip();
      setGlaze(u, "N", keyName);
      if (reduced) {
        setGlaze(u, "O", keyName);
        kick();
        return;
      }
      dip = { to: keyName, t0: now() };
      const g = GLAZES[keyName];
      bathMat.color.set(g.base);
      kick();
    };

    const stepDip = (t: number) => {
      if (!dip) return;
      const e = t - dip.t0;
      const lo = (u.uGL.value as number) - 0.01;
      const hi = pg.H + 0.05;
      let level = -1;
      if (e < RISE) level = lo + (hi - lo) * ease(e / RISE);
      else if (e < RISE + HOLD) level = hi;
      else if (e < RISE + HOLD + DRAIN) {
        u.uDrainT.value = dip.t0 + RISE + HOLD;
        level = hi - (hi - lo - 0.02) * ((e - RISE - HOLD) / DRAIN);
      }
      u.uDrainV.value = (hi - lo) / DRAIN;
      u.uLevel.value = level;
      u.uDip.value = level >= 0 ? 1 : 0;
      if (level >= 0) u.uCover.value = Math.max(u.uCover.value as number, Math.min(level, hi));
      bath.visible = level >= 0 && level < pg.H - 0.01;
      if (bath.visible) {
        bath.position.y = level;
        bath.scale.setScalar(radiusAt(level) * 1.025 + 0.004);
        const fadeIn = Math.min(1, e / 0.25);
        const fadeOut = e > RISE + HOLD ? 1 - (e - RISE - HOLD) / DRAIN : 1;
        bathMat.opacity = 0.92 * fadeIn * Math.max(0, fadeOut);
      }
      if (e > RISE + HOLD + DRAIN + SETTLE) finishDip();
    };

    const render = () => renderer.render(scene, camera);
    const tick = (ms: number) => {
      raf = 0;
      const t = ms / 1000;
      const dt = last ? Math.min(0.05, t - last) : 1 / 60;
      last = t;
      u.uT.value = t;
      const dipping = !!dip && t - dip.t0 < RISE + HOLD + DRAIN;
      const target = o.spin && !reduced ? (dipping ? 0.18 : 1) : 0;
      spinV += (target - spinV) * Math.min(1, dt * 2.2);
      spinner.rotation.y += spinV * 0.5 * dt;
      stepDip(t);
      render();
      const moving = !!dip || Math.abs(spinV) > 0.001 || (o.spin && !reduced);
      if (moving) kick();
    };
    function kick() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(tick);
    }

    /* shop renders: the same scene, one still per piece */
    const shopRender = () => {
      if (o.card) return;
      const phs = Array.from(el.querySelectorAll<HTMLElement>("[data-ph]"));
      if (!phs.length) return;
      const heroGeo = pg;
      head.visible = pan.visible = shaft.visible = false;
      ground.visible = true;
      const keepRot = spinner.rotation.y;
      phs.forEach((ph, i) => {
        const it = SHOP[i];
        const c2 = ph.querySelector("canvas");
        const g2 = c2?.getContext("2d");
        if (!it || !c2 || !g2) return;
        const w = Math.max(200, Math.round(ph.clientWidth || 380));
        const h = Math.round(w * 1.2);
        const k = Math.min(window.devicePixelRatio || 1, 2);
        const geo = buildPot(THREE, it.form, 140, 220, 11 + i * 5);
        pot.geometry = geo.geo;
        pg = geo;
        fitPot();
        setGlaze(u, "O", it.glaze);
        u.uCover.value = -1;
        spinner.rotation.y = i * 1.3 + 0.4;
        renderer.setSize(w, h, false);
        renderer.setPixelRatio(k);
        camera.aspect = w / h;
        camera.fov = 24;
        const tall = Math.max(geo.H, geo.maxR * 1.6);
        const dist = (tall * 1.75) / 2 / Math.tan(THREE.MathUtils.degToRad(12));
        const ty = geo.H * 0.47;
        camera.position.set(0, ty + Math.sin(0.24) * dist, Math.cos(0.24) * dist);
        camera.lookAt(0, ty, 0);
        camera.clearViewOffset();
        camera.updateProjectionMatrix();
        render();
        c2.width = w * k;
        c2.height = h * k;
        g2.drawImage(renderer.domElement, 0, 0);
        ph.classList.add("ready");
        geo.geo.dispose();
      });
      pg = heroGeo;
      pot.geometry = heroGeo.geo;
      fitPot();
      setGlaze(u, "O", current);
      spinner.rotation.y = keepRot;
      head.visible = pan.visible = shaft.visible = true;
      ground.visible = false;
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, Hc, false);
      frameHero();
      render();
    };

    resize();
    render();
    box.classList.add("ready");
    // Shop stills right after the first frame, while the hero canvas is already showing.
    const idle = window.setTimeout(() => {
      if (!disposed) shopRender();
    }, 60);

    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver((es) => {
      visible = es.some((e) => e.isIntersecting) && !document.hidden;
      kick();
    });
    io.observe(box);
    const onVis = () => {
      visible = !document.hidden;
      kick();
    };
    document.addEventListener("visibilitychange", onVis);

    // Thumbnail: dip through the glazes on a slow loop.
    let auto = 0;
    if (o.card && !reduced) {
      let i = GLAZE_KEYS.indexOf(current);
      const next = () => {
        i = (i + 1) % GLAZE_KEYS.length;
        choose(GLAZE_KEYS[i], false);
        auto = window.setTimeout(next, 5200);
      };
      auto = window.setTimeout(next, 1600);
    }
    kick();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.clearTimeout(auto);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      pot.geometry.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }

  return () => {
    disposed = true;
    dipTo = null;
    cleanupGL?.();
    ctx.done();
  };
}
