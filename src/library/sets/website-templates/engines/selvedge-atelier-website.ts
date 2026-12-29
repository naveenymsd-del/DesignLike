/**
 * Selvedge atelier website: a made-to-order denim workshop in Ahmedabad
 * (fictional). The hero is a live bolt of raw selvedge denim drawn on canvas:
 * indigo warp, ecru weft, slubs and the red-lined self-edge. Rub it and the
 * indigo fades where you touched, the way jeans wear in; the cloth remembers.
 * Below: three cloths rendered at their real weights, a side-by-side fit guide,
 * a four-step made-to-order form, the workshop process and repairs.
 */
import { baseCss, boot, cursor, esc, roll, shell, split, STACK, type BaseOpts } from "./_kit";

export interface Opts extends BaseOpts {
  brand: string;
  headline: string;
  intro: string;
  cta: string;
}

/** No stock photos: every image on the page is drawn. */
export const PHOTOS: string[] = [];

const INDIGO = "#1c2a5a";
const DENIM = "#33457f";
const COTTON = "#efe9dc";
const RED = "#c8323c";
const THREAD = "#c98b4a";
const INK = "#16192a";
const MUTED = "#5d6074";

interface Cloth {
  id: string;
  name: string;
  oz: string;
  weave: string;
  mill: string;
  shrink: string;
  note: string;
  /** Generator settings: twill pitch (px), indigo depth 0-1, slub amount 0-1. */
  pitch: number;
  depth: number;
  slub: number;
}

const CLOTHS: Cloth[] = [
  { id: "daily", name: "Daily", oz: "13 oz", weave: "Right-hand twill", mill: "Kalupur mill, shuttle loom", shrink: "Sanforized, under 2%", note: "Soft from the first wear. Our year-round cloth.", pitch: 3, depth: 0.72, slub: 0.35 },
  { id: "house", name: "House", oz: "14.5 oz", weave: "Left-hand twill", mill: "Kalupur mill, shuttle loom", shrink: "Sanforized, under 2%", note: "Our signature. Fades high-contrast in about a year.", pitch: 3.6, depth: 0.86, slub: 0.6 },
  { id: "heavy", name: "Heavy", oz: "21 oz", weave: "Broken twill", mill: "Saraspur mill, shuttle loom", shrink: "Loomstate, wash before hemming", note: "Stiff for a month, then yours for twenty years.", pitch: 4.4, depth: 1, slub: 0.9 },
];

interface Cut {
  id: string;
  name: string;
  /** Half-widths in SVG units at waist, thigh, knee and hem; rise in cm. */
  w: [number, number, number, number];
  cm: [string, string, string, string];
}

const CUTS: Cut[] = [
  { id: "straight", name: "Straight", w: [34, 33, 27, 26], cm: ["27", "31", "22", "21"] },
  { id: "taper", name: "Tapered", w: [34, 33, 24, 18.5], cm: ["27", "31", "19.5", "16"] },
  { id: "wide", name: "Wide", w: [34, 36, 33, 34], cm: ["29", "33", "28", "28"] },
];

const STEPS = [
  { n: "01", t: "Fitting", d: "We measure you, ask how you wear your jeans and choose the cloth together, in the studio or on a video call." },
  { n: "02", t: "Cut by hand", d: "Your pattern is drafted from your measurements and cut with shears, one layer of cloth at a time." },
  { n: "03", t: "Chain-stitched", d: "Seams are felled and hems chain-stitched on a vintage machine, so they roll as the cloth fades." },
  { n: "04", t: "Riveted and pressed", d: "Copper rivets, bar-tacks at every stress point, a steam press and your name on the pocket bag." },
];

const R = ".wt-sv";
const DISPLAY = `"Cormorant Garamond",${STACK.serif}`;
const SANS = `"Jost",${STACK.sans}`;

const CSS = `
${baseCss(R)}
${R}{--focus:${RED};background:${COTTON};color:${INK};font:400 16px/1.6 ${SANS}}
${R} .wrap{width:min(1280px,100% - 2 * clamp(18px,4cqi,56px));margin-inline:auto}
${R} .kick{font:500 12px/1.2 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${MUTED}}
${R} .h2{font:500 clamp(38px,5.2cqi,76px)/1 ${DISPLAY};letter-spacing:-.015em;text-wrap:balance}
${R} .lead{max-width:52ch;color:${MUTED};font-size:17px}
/* the selvedge ID: ecru edge with a red line, used as a rule */
${R} .sid{height:7px;background:linear-gradient(180deg,${COTTON} 0 28%,${RED} 28% 60%,${COTTON} 60% 100%);box-shadow:0 0 0 1px rgba(22,25,42,.08)}
/* stitch line: dashed thread that draws in when its section arrives */
${R} .stitch{height:2px;background:repeating-linear-gradient(90deg,${THREAD} 0 9px,transparent 9px 15px);transform-origin:0 50%}
${R}.anim .stitch{transform:scaleX(0);transition:transform 1.6s cubic-bezier(.6,0,.2,1)}
${R}.anim .stitch.in{transform:none}
${R} .btn{position:relative;display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 24px;border-radius:2px;font:500 15px/1 ${SANS};letter-spacing:.02em;background:${INDIGO};color:${COTTON};outline-offset:4px;transform:translate(var(--mx,0),var(--my,0));transition:transform .5s cubic-bezier(.2,.9,.25,1.4),background .3s}
${R} .btn::after{content:"";position:absolute;inset:4px;border:1.5px dashed rgba(201,139,74,.75);border-radius:1px;pointer-events:none;opacity:.0;transition:opacity .3s}
${R} .btn:is(:hover,:focus-visible)::after{opacity:1}
${R} .btn[hidden]{display:none}
${R} .btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}
${R} .btn.light{background:${COTTON};color:${INDIGO}}
/* header */
${R} .hd{position:absolute;z-index:6;inset:0 0 auto;display:flex;align-items:center;gap:28px;padding:22px clamp(18px,4cqi,56px) 22px calc(clamp(18px,4cqi,56px) + 30px);color:${COTTON}}
${R} .mark{display:grid;gap:5px;font:600 22px/1 ${DISPLAY};letter-spacing:.32em;text-transform:uppercase}
${R} .mark .sid{width:100%;height:5px}
${R} .hd nav{display:flex;gap:26px;margin-left:auto;font-size:14px;letter-spacing:.04em}
${R} .hd nav a{opacity:.82;transition:opacity .25s}
${R} .hd nav a:is(:hover,:focus-visible){opacity:1}
/* hero: the bolt of cloth */
${R} .hero{position:relative;height:max(620px,var(--vh,100svh));overflow:hidden;background:${INDIGO};color:${COTTON}}
${R} .hero canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}
${R} .edge{position:absolute;z-index:2;left:0;top:0;bottom:0;width:30px;background:linear-gradient(90deg,#e9e2d2 0 34%,${RED} 34% 52%,#e9e2d2 52% 76%,transparent 76%),repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 2px,transparent 2px 5px);box-shadow:2px 0 6px rgba(0,0,0,.35)}
${R} .edge::after{content:"";position:absolute;right:-6px;top:0;bottom:0;width:8px;background:repeating-linear-gradient(0deg,rgba(233,226,210,.85) 0 1px,transparent 1px 7px);mask:linear-gradient(90deg,#000,transparent);-webkit-mask:linear-gradient(90deg,#000,transparent)}
${R} .shade{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,rgba(12,18,40,.82) 0%,rgba(12,18,40,.55) 38%,rgba(12,18,40,0) 68%),linear-gradient(0deg,rgba(12,18,40,.6),transparent 30%)}
${R} .hcopy{position:absolute;z-index:3;left:calc(clamp(18px,4cqi,56px) + 30px);bottom:clamp(56px,9cqh,110px);max-width:min(640px,60cqi);pointer-events:none}
${R} .hcopy .acts{pointer-events:auto}
${R} .hero h1{font:500 clamp(46px,6.6cqi,104px)/.96 ${DISPLAY};letter-spacing:-.02em;text-wrap:balance}
${R}.anim .hero h1 .wi{transform:translateY(105%);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:calc(.3s + var(--i) * 70ms)}
${R}.anim.is-in .hero h1 .wi{transform:none}
${R} .hero .intro{margin-top:22px;max-width:46ch;font-size:17px;color:rgba(239,233,220,.84)}
${R} .acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
${R} .tag{position:absolute;z-index:3;right:clamp(18px,4cqi,56px);top:50%;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;font:500 12px/1 ${SANS};letter-spacing:.24em;text-transform:uppercase;color:rgba(239,233,220,.75)}
${R} .rub{position:absolute;z-index:3;right:clamp(18px,4cqi,56px);bottom:clamp(24px,4cqh,40px);display:flex;align-items:center;gap:14px;font-size:13px;color:rgba(239,233,220,.78)}
${R} .rub button{min-height:40px;padding:0 14px;border:1.5px dashed rgba(201,139,74,.8);border-radius:2px;color:${COTTON};font-size:13px;letter-spacing:.04em}
${R} .rub button:is(:hover,:focus-visible){background:rgba(239,233,220,.08)}
${R}.anim .late{opacity:0;transition:opacity .9s ease 1s}
${R}.anim.is-in .late{opacity:1}
/* cloth */
${R} .cloth{padding:clamp(80px,10cqi,140px) 0}
${R} .sec-h{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,4cqi,64px);align-items:end;margin:22px 0 clamp(30px,4cqi,48px)}
${R} .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2cqi,24px)}
${R} .card{position:relative;display:flex;flex-direction:column;background:#f7f3ea;box-shadow:0 1px 0 rgba(22,25,42,.06),0 24px 40px -30px rgba(22,25,42,.45)}
${R} .sw{position:relative;aspect-ratio:5/4;overflow:hidden;background:${INDIGO}}
${R} .sw canvas{width:100%;height:100%;display:block;transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
${R} .card:hover .sw canvas{transform:scale(1.04)}
${R} .sw .sid{position:absolute;left:0;right:0;bottom:0;height:9px}
${R} .sw b{position:absolute;left:16px;top:14px;padding:6px 10px;background:${COTTON};color:${INDIGO};font:600 13px/1 ${SANS};letter-spacing:.06em}
${R} .card .body{display:grid;gap:14px;padding:22px 22px 24px;flex:1}
${R} .card h3{font:500 34px/1 ${DISPLAY}}
${R} .card p{color:${MUTED}}
${R} .spec{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:13.5px;padding-top:14px;border-top:1.5px dashed rgba(22,25,42,.18)}
${R} .spec dt{color:${MUTED}}
${R} .spec dd{font-variant-numeric:tabular-nums}
${R} .card .btn{justify-self:start;margin-top:auto}
${R} .card.picked{box-shadow:0 0 0 2px ${INDIGO},0 24px 40px -30px rgba(22,25,42,.45)}
/* fit guide */
${R} .fit{padding:clamp(80px,10cqi,140px) 0;background:${INDIGO};color:${COTTON}}
${R} .fit .kick,${R} .fit .lead{color:rgba(239,233,220,.7)}
${R} .compare{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,3cqi,40px)}
${R} .col{display:grid;gap:18px;padding:clamp(18px,2.4cqi,30px);background:rgba(239,233,220,.04);border:1.5px dashed rgba(201,139,74,.45)}
${R} .seg{display:flex;flex-wrap:wrap;gap:6px}
${R} .seg button{min-height:40px;padding:0 16px;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(239,233,220,.3);font-size:14px}
${R} .seg button[aria-pressed="true"]{background:${COTTON};color:${INDIGO};box-shadow:none}
${R} .leg{display:block;width:100%;height:clamp(260px,32cqi,380px)}
${R} .leg .cloth-f{fill:url(#sv-twill)}
${R} .leg .seam{fill:none;stroke:${THREAD};stroke-width:1.3;stroke-dasharray:4 3}
${R} .leg .out{fill:none;stroke:rgba(239,233,220,.55);stroke-width:1.2}
${R} .meas{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:13px}
${R} .meas div{display:grid;gap:2px;padding-top:10px;border-top:1px solid rgba(239,233,220,.2)}
${R} .meas span{color:rgba(239,233,220,.66)}
${R} .meas b{font:500 26px/1 ${DISPLAY};font-variant-numeric:tabular-nums}
/* made to order */
${R} .mto{padding:clamp(80px,10cqi,140px) 0}
${R} .mto-grid{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(24px,5cqi,80px);align-items:start}
${R} .steps{display:grid;gap:4px;counter-reset:s}
${R} .steps button{display:grid;grid-template-columns:44px 1fr;align-items:center;gap:8px;min-height:56px;padding:0 14px;text-align:left;border-left:3px solid transparent;font-size:16px;color:${MUTED};transition:background .25s,color .25s,border-color .25s}
${R} .steps button span{font:500 22px/1 ${DISPLAY};font-variant-numeric:tabular-nums}
${R} .steps button[aria-current="step"]{background:#f7f3ea;color:${INK};border-left-color:${RED}}
${R} .steps button.done span{color:${INDIGO}}
${R} form.order{display:grid;gap:22px;padding:clamp(20px,3cqi,36px);background:#f7f3ea;box-shadow:0 24px 40px -30px rgba(22,25,42,.45)}
${R} fieldset{display:grid;gap:16px;margin:0;padding:0;border:0;min-width:0}
${R} fieldset[hidden]{display:none}
${R} legend{padding:0;margin-bottom:6px;font:500 30px/1.1 ${DISPLAY}}
${R} .row3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
${R} label{display:grid;gap:6px;font-size:13.5px;color:${MUTED}}
${R} input[type="number"],${R} input[type="text"],${R} input[type="email"]{min-height:46px;padding:0 12px;border:0;border-bottom:1.5px solid rgba(22,25,42,.35);background:${COTTON};color:${INK};font-size:16px;font-variant-numeric:tabular-nums}
${R} input:focus-visible{outline:2px solid ${RED};outline-offset:2px}
${R} .opts{display:grid;gap:8px}
${R} .opt{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:52px;padding:0 14px;background:${COTTON};color:${INK};font-size:15px;cursor:pointer}
${R} .opt input{width:18px;height:18px;accent-color:${INDIGO}}
${R} .opt small{color:${MUTED};font-size:13px}
${R} .opt:has(input:checked){box-shadow:inset 0 0 0 1.5px ${INDIGO}}
${R} .nav{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center}
${R} .sum{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;font-size:15px}
${R} .sum dt{color:${MUTED}}
${R} .note{min-height:1.4em;font-size:13.5px;color:${MUTED}}
/* workshop */
${R} .shop{padding:clamp(80px,10cqi,140px) 0;background:#e6dfcf}
${R} .flow{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(14px,2cqi,28px);margin-top:clamp(30px,4cqi,48px)}
${R} .flow li{display:grid;gap:12px;align-content:start;padding-top:18px;border-top:2px dashed rgba(201,139,74,.8)}
${R} .flow span{font:500 44px/1 ${DISPLAY};color:${INDIGO};font-variant-numeric:tabular-nums}
${R} .flow h3{font:600 17px/1.2 ${SANS}}
${R} .flow p{color:${MUTED};font-size:15px}
/* care */
${R} .care{padding:clamp(80px,10cqi,140px) 0}
${R} .care-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(24px,5cqi,80px);align-items:start}
${R} .care ul{display:grid;gap:0}
${R} .care li{display:grid;grid-template-columns:120px 1fr;gap:16px;padding:18px 0;border-top:1.5px dashed rgba(22,25,42,.2)}
${R} .care li b{font:500 22px/1.1 ${DISPLAY}}
${R} .care li span{color:${MUTED}}
${R} .patch{position:relative;padding:clamp(24px,3cqi,36px);background:${INDIGO};color:${COTTON}}
${R} .patch::before{content:"";position:absolute;inset:8px;border:1.5px dashed rgba(201,139,74,.85);pointer-events:none}
${R} .patch h3{font:500 clamp(32px,3.6cqi,48px)/1 ${DISPLAY}}
${R} .patch p{margin:14px 0 22px;color:rgba(239,233,220,.8)}
${R} .ft{background:${INK};color:rgba(239,233,220,.72);font-size:13.5px}
${R} .ft .in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding:26px clamp(18px,4cqi,56px)}
${R} .ft nav{display:flex;gap:20px}
${R} .ft a:is(:hover,:focus-visible){color:${COTTON}}
/* cursor: a stitched ring that opens over the cloth */
${R} .sc{width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px dashed ${THREAD};transition:width .3s,height .3s,margin .3s,border-color .3s}
${R} .sc-dot{width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:${RED}}
${R} .wt-cur.over .sc{width:64px;height:64px;margin:-32px 0 0 -32px;border-color:${COTTON}}
@container (max-width:900px){
  ${R} .hd nav{display:none}
  ${R} .sec-h,${R} .mto-grid,${R} .care-grid{grid-template-columns:1fr}
  ${R} .cards,${R} .flow{grid-template-columns:1fr 1fr}
  ${R} .tag{display:none}
  ${R} .steps{grid-template-columns:repeat(4,1fr)}
  ${R} .steps button{grid-template-columns:1fr;justify-items:center;padding:8px 4px;border-left:0;border-bottom:3px solid transparent;font-size:12.5px;text-align:center}
  ${R} .steps button[aria-current="step"]{border-bottom-color:${RED}}
}
@container (max-width:600px){
  ${R} .cards,${R} .flow,${R} .compare{grid-template-columns:1fr}
  ${R} .row3{grid-template-columns:1fr 1fr}
  ${R} .hcopy{right:18px;max-width:none;bottom:86px}
  ${R} .rub span{display:none}
  ${R} .care li{grid-template-columns:1fr;gap:4px}
  ${R} .hd .btn{display:none}
}
`;

function legSvg(id: string): string {
  return `<svg class="leg" viewBox="0 0 200 300" role="img" aria-label="Front view of one leg" data-leg="${id}"><path class="cloth-f" d=""/><path class="out" d=""/><path class="seam" d=""/></svg>`;
}

export function markup(o: Opts): string {
  const brand = o.brand.trim() || "Selvedge";
  const cta = o.cta || "Start your pair";
  const body = `
<header class="hd">
<a class="mark" href="#sv-top" aria-label="${esc(brand)}, back to top">${esc(brand)}<span class="sid" aria-hidden="true"></span></a>
<nav aria-label="Primary"><a href="#sv-cloth">The cloth</a><a href="#sv-fit">Fit guide</a><a href="#sv-order">Made to order</a><a href="#sv-care">Repairs</a></nav>
<a class="btn light" href="#sv-order" data-magnet>${roll("Book a fitting")}</a>
</header>
<section class="hero" id="sv-top" aria-labelledby="sv-h1">
<canvas data-bolt data-cur="cloth" aria-hidden="true"></canvas>
<div class="shade" aria-hidden="true"></div>
<div class="edge" aria-hidden="true"></div>
<div class="hcopy">
<h1 id="sv-h1">${split(o.headline || "Jeans cut to your measurements, from denim woven slow.", 0)}</h1>
<p class="intro late">${esc(o.intro)}</p>
<div class="acts late"><a class="btn light" href="#sv-order" data-magnet>${roll(cta)}</a><a class="btn ghost" href="#sv-cloth">See the cloth</a></div>
</div>
<p class="tag late" aria-hidden="true">14.5 oz left-hand twill</p>
<div class="rub late"><span>Rub the cloth to wear it in</span><button type="button" data-wear>Wear it in</button><button type="button" data-fresh>Fresh bolt</button></div>
<p class="sr" aria-live="polite" data-live></p>
</section>
<div class="sid" aria-hidden="true"></div>
<section class="cloth" id="sv-cloth" aria-labelledby="sv-cloth-h">
<div class="wrap">
<div class="stitch" data-in aria-hidden="true"></div>
<div class="sec-h"><div><p class="kick">The cloth</p><h2 class="h2" id="sv-cloth-h">Three denims, all woven on shuttle looms</h2></div><p class="lead">Shuttle looms weave narrow cloth slowly and close each edge on itself. That clean edge, with its red line, is the selvedge you see when you turn up a cuff.</p></div>
<div class="cards">${CLOTHS.map((c) => `<article class="card" data-cloth="${c.id}"><div class="sw"><canvas data-swatch="${c.id}" aria-hidden="true"></canvas><b>${esc(c.oz)}</b><span class="sid" aria-hidden="true"></span></div><div class="body"><h3>${esc(c.name)}</h3><p>${esc(c.note)}</p><dl class="spec"><dt>Weight</dt><dd>${esc(c.oz)}</dd><dt>Weave</dt><dd>${esc(c.weave)}</dd><dt>Mill</dt><dd>${esc(c.mill)}</dd><dt>Shrinkage</dt><dd>${esc(c.shrink)}</dd></dl><a class="btn ghost" href="#sv-order" data-pick="${c.id}">Choose ${esc(c.name)}</a></div></article>`).join("")}</div>
</div>
</section>
<section class="fit" id="sv-fit" aria-labelledby="sv-fit-h">
<div class="wrap">
<div class="sec-h"><div><p class="kick">Fit guide</p><h2 class="h2" id="sv-fit-h">Compare two cuts side by side</h2></div><p class="lead">Every pair is drafted to your measurements, so these are starting shapes. Pick one on each side to see how the leg changes from thigh to hem.</p></div>
<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><pattern id="sv-twill" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="6" height="6" fill="${DENIM}"/><rect width="2.2" height="6" fill="${INDIGO}"/></pattern></defs></svg>
<div class="compare">${[0, 1].map((side) => `<div class="col" data-side="${side}"><div class="seg" role="group" aria-label="Cut for the ${side ? "right" : "left"} comparison">${CUTS.map((c, i) => `<button type="button" data-cut="${c.id}" aria-pressed="${i === side ? "true" : "false"}">${esc(c.name)}</button>`).join("")}</div>${legSvg(String(side))}<div class="meas" aria-live="polite">${["Rise", "Thigh", "Knee", "Leg opening"].map((m, k) => `<div><span>${m}</span><b data-m="${k}">${CUTS[side].cm[k]} cm</b></div>`).join("")}</div></div>`).join("")}</div>
</div>
</section>
<section class="mto" id="sv-order" aria-labelledby="sv-order-h">
<div class="wrap">
<div class="stitch" data-in aria-hidden="true"></div>
<div class="sec-h"><div><p class="kick">Made to order</p><h2 class="h2" id="sv-order-h">Four steps to your pair</h2></div><p class="lead">Tell us your measurements and choices. We confirm everything at a fitting before a single cut is made, and your pair is ready in about five weeks.</p></div>
<div class="mto-grid">
<div class="steps" role="list">${["Measurements", "Cloth", "Hardware", "Review"].map((t, i) => `<button type="button" role="listitem" data-step="${i}"${i ? "" : ' aria-current="step"'}><span>${String(i + 1).padStart(2, "0")}</span>${t}</button>`).join("")}</div>
<form class="order" aria-label="Made-to-order request" novalidate>
<fieldset data-panel="0"><legend>Your measurements</legend>
<div class="row3"><label>Waist (cm)<input type="number" name="waist" inputmode="decimal" min="56" max="140" value="82"></label><label>Inseam (cm)<input type="number" name="inseam" inputmode="decimal" min="60" max="100" value="79"></label><label>Thigh (cm)<input type="number" name="thigh" inputmode="decimal" min="40" max="90" value="58"></label></div>
<label>Cut<span class="opts">${CUTS.map((c, i) => `<span class="opt"><input type="radio" name="cut" value="${c.id}"${i ? "" : " checked"}><span>${esc(c.name)}</span><small>Leg opening ${c.cm[3]} cm</small></span>`).join("")}</span></label>
</fieldset>
<fieldset data-panel="1" hidden><legend>Choose the cloth</legend>
<div class="opts">${CLOTHS.map((c, i) => `<label class="opt"><input type="radio" name="cloth" value="${c.id}"${i === 1 ? " checked" : ""}><span>${esc(c.name)}, ${esc(c.oz)}</span><small>${esc(c.weave)}</small></label>`).join("")}</div>
</fieldset>
<fieldset data-panel="2" hidden><legend>Hardware</legend>
<div class="opts"><label class="opt"><input type="radio" name="rivets" value="Copper rivets" checked><span>Copper rivets</span><small>Darken with wear</small></label><label class="opt"><input type="radio" name="rivets" value="Hidden rivets"><span>Hidden rivets</span><small>Nothing to scratch furniture</small></label></div>
<div class="opts"><label class="opt"><input type="radio" name="fly" value="Button fly" checked><span>Button fly</span><small>Five tack buttons</small></label><label class="opt"><input type="radio" name="fly" value="Zip fly"><span>Zip fly</span><small>Brass zip</small></label></div>
</fieldset>
<fieldset data-panel="3" hidden><legend>Review and reserve</legend>
<dl class="sum" data-sum></dl>
<div class="row3"><label>Name<input type="text" name="name" autocomplete="name"></label><label style="grid-column:span 2">Email<input type="email" name="email" autocomplete="email"></label></div>
</fieldset>
<div class="nav"><button class="btn ghost" type="button" data-back hidden>Back</button><button class="btn" type="button" data-next>${roll("Next: cloth")}</button><button class="btn" type="submit" data-send hidden>${roll("Reserve a fitting")}</button></div>
<p class="note" data-note role="status"></p>
</form>
</div>
</div>
</section>
<section class="shop" id="sv-shop" aria-labelledby="sv-shop-h">
<div class="wrap">
<p class="kick">The workshop</p><h2 class="h2" id="sv-shop-h">One cutter, one pair, start to finish</h2>
<ol class="flow">${STEPS.map((s) => `<li data-in><span>${s.n}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("")}</ol>
</div>
</section>
<section class="care" id="sv-care" aria-labelledby="sv-care-h">
<div class="wrap care-grid">
<div><p class="kick">Care</p><h2 class="h2" id="sv-care-h">Wear them hard, wash them rarely</h2>
<ul style="margin-top:28px"><li><b>Wash</b><span>Inside out, cold, every couple of months. Less washing, sharper fades.</span></li><li><b>Dry</b><span>Hang to dry. Never tumble: raw cloth shrinks and the heat dulls the indigo.</span></li><li><b>Store</b><span>Folded or hung by the belt loops, out of direct sun.</span></li></ul></div>
<aside class="patch" aria-labelledby="sv-rep-h"><h3 id="sv-rep-h">Free repairs, for as long as you wear them</h3><p>Blown crotch, torn pocket bag, a loose belt loop: send them back and we darn them with matching thread, by hand.</p><a class="btn light" href="#sv-order" data-magnet>${roll("Ask about a repair")}</a></aside>
</div>
</section>
<footer class="ft"><div class="sid" aria-hidden="true"></div><div class="in"><span>${esc(brand)} is a sample atelier in Ahmedabad. Cloths, mills and prices are placeholders.</span><nav aria-label="Footer"><a href="#sv-cloth">The cloth</a><a href="#sv-fit">Fit guide</a><a href="#sv-order">Made to order</a></nav></div></footer>`;
  return shell(o, "wt-sv", "", CSS, "jewellery-house-website.css", body, `<div class="sc"></div><div class="sc-dot"></div>`);
}

/** Small seeded PRNG so the cloth looks the same on every load. */
function rand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smoothed random walk: slubs along a row, tone along the warp. */
function walk(n: number, r: () => number, smooth: number): Float32Array {
  const a = new Float32Array(n);
  let v = 0;
  for (let i = 0; i < n; i++) {
    v += (r() - 0.5) * 0.9;
    v *= smooth;
    a[i] = v;
  }
  return a;
}

/**
 * Paints denim into an ImageData. `fade` 0 is raw indigo; 1 is a worn-in fade
 * (the same weave with the indigo washed out of the warp yarns).
 */
function weave(w: number, h: number, c: Cloth, fade: number, seed: number): ImageData {
  const img = new ImageData(w, h);
  const d = img.data;
  const r = rand(seed);
  const warp = walk(w, r, 0.55);
  const slub = walk(h, r, 0.7);
  const grain = rand(seed ^ 0x9e37);
  const p = c.pitch;
  const lean = c.weave.startsWith("Left") ? -1 : 1;
  const deep = c.depth;
  for (let y = 0; y < h; y++) {
    const sy = slub[y] * c.slub;
    for (let x = 0; x < w; x++) {
      const broken = c.weave.startsWith("Broken") && Math.floor(x / (p * 3)) % 2 ? -1 : 1;
      const t = (x + y * lean * broken) / p;
      const tw = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
      // Slubs are short thick spots in a weft row, not whole bands.
      const spot = Math.max(0, Math.sin(x * 0.045 + y * 7.31) * Math.sin(x * 0.013 + y * 3.7) - 0.55) * 2.2;
      const tone = Math.max(-1, Math.min(1, warp[x] * 0.9 + sy * 0.15 + spot * c.slub * 0.6));
      const n = grain() - 0.5;
      const u = Math.max(0, Math.min(1, 0.5 + 0.5 * tone + 0.06 * n));
      const lit = 0.8 + 0.2 * tw;
      const dk = 1.12 - 0.3 * deep;
      // Raw indigo, and the same yarn with the dye washed out; fade blends between them.
      const r0 = (16 + 34 * u) * dk, g0 = (25 + 44 * u) * dk, b0 = (62 + 70 * u) * dk;
      const r1 = 96 + 80 * u, g1 = 124 + 72 * u, b1 = 172 + 56 * u;
      const weft = Math.pow(1 - tw, 3) * (0.18 + 0.25 * spot * c.slub) * (1 - 0.4 * fade);
      const i = (y * w + x) * 4;
      d[i] = ((r0 + (r1 - r0) * fade) * lit) * (1 - weft) + 226 * weft;
      d[i + 1] = ((g0 + (g1 - g0) * fade) * lit) * (1 - weft) + 218 * weft;
      d[i + 2] = ((b0 + (b1 - b0) * fade) * lit) * (1 - weft) + 198 * weft;
      d[i + 3] = 255;
    }
  }
  return img;
}

function cutPaths(w: [number, number, number, number]): { body: string; seam: string } {
  const cx = 100;
  const ys = [16, 92, 186, 288];
  const L = w.map((v, i) => [cx - v * 1.55 + (i === 0 ? 0 : 6), ys[i]]);
  const Rt = w.map((v, i) => [cx + v * 1.55 - (i === 0 ? 0 : 10), ys[i]]);
  const pt = (q: number[]) => `${q[0].toFixed(1)} ${q[1]}`;
  const body = `M${pt(L[0])}C${L[0][0] - 2} 50 ${pt([L[1][0], L[1][1] - 20])} ${pt(L[1])}L${pt(L[2])}L${pt(L[3])}L${pt(Rt[3])}L${pt(Rt[2])}L${pt(Rt[1])}C${Rt[1][0] + 4} 60 ${Rt[0][0] + 2} 40 ${pt(Rt[0])}Z`;
  const seam = `M${(L[1][0] + 7).toFixed(1)} ${L[1][1]}L${(L[2][0] + 6).toFixed(1)} ${L[2][1]}L${(L[3][0] + 6).toFixed(1)} ${L[3][1] - 8}M${(L[3][0] + 2).toFixed(1)} ${L[3][1] - 9}L${(Rt[3][0] - 2).toFixed(1)} ${Rt[3][1] - 9}`;
  return { body, seam };
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const ctx = boot(root, o);
  if (!ctx) return () => {};
  const { el } = ctx;
  const live = el.querySelector<HTMLElement>("[data-live]");

  /* ---------------------------------------------------------- hero: the bolt that wears in */
  const bolt = el.querySelector<HTMLCanvasElement>("[data-bolt]");
  const g = bolt?.getContext("2d");
  const house = CLOTHS[1];
  let W = 0;
  let H = 0;
  let k = 1;
  let raw: HTMLCanvasElement | null = null;
  let worn: HTMLCanvasElement | null = null;
  const mask = document.createElement("canvas");
  const mg = mask.getContext("2d");
  const tmp = document.createElement("canvas");
  const tg = tmp.getContext("2d");
  const MS = 6; // wear map: one cell per 6 css px
  let dirty = true;

  const paint = () => {
    if (!bolt || !g || !raw || !worn || !mg || !tg) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(raw, 0, 0);
    tg.globalCompositeOperation = "copy";
    tg.drawImage(worn, 0, 0);
    tg.globalCompositeOperation = "destination-in";
    tg.imageSmoothingEnabled = true;
    tg.drawImage(mask, 0, 0, tmp.width, tmp.height);
    g.drawImage(tmp, 0, 0);
    dirty = false;
  };
  const rubAt = (x: number, y: number, r: number, a: number) => {
    if (!mg) return;
    const grd = mg.createRadialGradient(x / MS, y / MS, 0, x / MS, y / MS, r / MS);
    grd.addColorStop(0, `rgba(0,0,0,${a})`);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    mg.globalCompositeOperation = "source-over";
    mg.fillStyle = grd;
    mg.beginPath();
    mg.arc(x / MS, y / MS, r / MS, 0, Math.PI * 2);
    mg.fill();
    dirty = true;
  };
  /** Pre-worn whiskers and honeycomb-ish fades, so the bolt already looks lived in. */
  const seedWear = () => {
    if (!mg) return;
    mg.clearRect(0, 0, mask.width, mask.height);
    const r = rand(77);
    for (let i = 0; i < 9; i++) {
      const y0 = H * (0.25 + r() * 0.5);
      const x0 = W * (0.55 + r() * 0.3);
      for (let s = 0; s < 16; s++) rubAt(x0 + s * 9, y0 - s * (2 + r() * 2), 9 + r() * 7, 0.13);
    }
    rubAt(W * 0.76, H * 0.48, Math.min(W, H) * 0.42, 0.32);
    rubAt(W * 0.9, H * 0.2, Math.min(W, H) * 0.25, 0.18);
  };
  const layout = () => {
    if (!bolt) return;
    const cw = bolt.clientWidth;
    const ch = bolt.clientHeight;
    if (!cw || !ch || (Math.abs(cw - W) < 2 && Math.abs(ch - H) < 2)) return;
    W = cw;
    H = ch;
    k = Math.min(window.devicePixelRatio || 1, 1.5);
    bolt.width = Math.round(W * k);
    bolt.height = Math.round(H * k);
    const make = (fade: number) => {
      const c = document.createElement("canvas");
      c.width = bolt.width;
      c.height = bolt.height;
      c.getContext("2d")?.putImageData(weave(c.width, c.height, { ...house, pitch: house.pitch * k }, fade, 11), 0, 0);
      return c;
    };
    raw = make(0);
    worn = make(1);
    tmp.width = bolt.width;
    tmp.height = bolt.height;
    mask.width = Math.ceil(W / MS);
    mask.height = Math.ceil(H / MS);
    seedWear();
    paint();
  };
  layout();
  const ro = new ResizeObserver(layout);
  if (bolt) ro.observe(bolt);
  ctx.add(() => ro.disconnect());

  let last: [number, number] | null = null;
  const local = (e: PointerEvent): [number, number] => {
    const r = bolt?.getBoundingClientRect();
    if (!r || !bolt) return [0, 0];
    const s = bolt.clientWidth / (r.width || 1);
    return [(e.clientX - r.left) * s, (e.clientY - r.top) * s];
  };
  const rubPath = (x: number, y: number) => {
    if (last) {
      const steps = Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1]) / 6));
      for (let s = 1; s <= steps; s++) rubAt(last[0] + ((x - last[0]) * s) / steps, last[1] + ((y - last[1]) * s) / steps, 26, 0.05);
    } else rubAt(x, y, 26, 0.05);
    last = [x, y];
    if (ctx.reduced) paint();
  };
  if (bolt && !o.card) {
    ctx.on(bolt, "pointermove", (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.buttons) rubPath(...local(e));
    });
    ctx.on(bolt, "pointerleave", () => (last = null));
    ctx.on(bolt, "pointerup", () => (last = null));
  }
  // Scripted rub for the button (and for keyboard and switch users).
  let script = -1;
  const wearBtn = el.querySelector<HTMLButtonElement>("[data-wear]");
  const freshBtn = el.querySelector<HTMLButtonElement>("[data-fresh]");
  const scripted = (t: number) => {
    const x = W * (0.45 + 0.4 * t);
    const y = H * (0.5 + 0.22 * Math.sin(t * Math.PI * 3));
    rubAt(x, y, 34, 0.09);
  };
  if (wearBtn)
    ctx.on(wearBtn, "click", () => {
      if (ctx.reduced) {
        for (let i = 0; i <= 40; i++) scripted(i / 40);
        paint();
      } else script = 0;
      if (live) live.textContent = "The indigo fades along a path across the cloth.";
    });
  if (freshBtn)
    ctx.on(freshBtn, "click", () => {
      if (mg) mg.clearRect(0, 0, mask.width, mask.height);
      dirty = true;
      paint();
      if (live) live.textContent = "A fresh bolt of raw denim, no wear.";
    });
  const tick = () => {
    if (script >= 0) {
      script += 1 / 60 / 1.4;
      scripted(Math.min(1, script));
      if (script >= 1) script = -1;
    }
    if (dirty) paint();
    ctx.frame(tick);
  };
  if (!ctx.reduced) ctx.frame(tick);

  /* ---------------------------------------------------------- cloth swatches */
  for (const cv of Array.from(el.querySelectorAll<HTMLCanvasElement>("[data-swatch]"))) {
    const cloth = CLOTHS.find((c) => c.id === cv.dataset.swatch);
    const sg = cv.getContext("2d");
    if (!cloth || !sg) continue;
    const draw = () => {
      const s = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(cv.clientWidth * s));
      const h = Math.max(1, Math.round(cv.clientHeight * s));
      if (cv.width === w && cv.height === h) return;
      cv.width = w;
      cv.height = h;
      sg.putImageData(weave(w, h, { ...cloth, pitch: cloth.pitch * s }, 0.12, cloth.id.length * 31), 0, 0);
    };
    draw();
    const r2 = new ResizeObserver(draw);
    r2.observe(cv);
    ctx.add(() => r2.disconnect());
  }

  /* ---------------------------------------------------------- fit guide */
  const shapes = new Map<string, [number, number, number, number]>();
  for (const col of Array.from(el.querySelectorAll<HTMLElement>(".col"))) {
    const side = col.dataset.side || "0";
    const svg = col.querySelector<SVGSVGElement>("svg.leg");
    const body = svg?.querySelector<SVGPathElement>(".cloth-f");
    const out = svg?.querySelector<SVGPathElement>(".out");
    const seam = svg?.querySelector<SVGPathElement>(".seam");
    const start = CUTS[Number(side)].w;
    shapes.set(side, [...start]);
    const set = (w: [number, number, number, number]) => {
      const p = cutPaths(w);
      body?.setAttribute("d", p.body);
      out?.setAttribute("d", p.body);
      seam?.setAttribute("d", p.seam);
    };
    set(start);
    for (const b of Array.from(col.querySelectorAll<HTMLButtonElement>("[data-cut]"))) {
      ctx.on(b, "click", () => {
        const cut = CUTS.find((c) => c.id === b.dataset.cut);
        if (!cut) return;
        col.querySelectorAll("[data-cut]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        col.querySelectorAll<HTMLElement>("[data-m]").forEach((m) => (m.textContent = `${cut.cm[Number(m.dataset.m)]} cm`));
        const from = shapes.get(side) ?? cut.w;
        const t0 = performance.now();
        const step = (now: number) => {
          const t = ctx.reduced ? 1 : Math.min(1, (now - t0) / 520);
          const e = 1 - Math.pow(1 - t, 3);
          const cur = from.map((v, i) => v + (cut.w[i] - v) * e) as [number, number, number, number];
          shapes.set(side, cur);
          set(cur);
          if (t < 1) ctx.frame(step);
        };
        ctx.frame(step);
      });
    }
  }

  /* ---------------------------------------------------------- made to order */
  const form = el.querySelector<HTMLFormElement>("form.order");
  const panels = Array.from(el.querySelectorAll<HTMLFieldSetElement>("[data-panel]"));
  const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-step]"));
  const back = el.querySelector<HTMLButtonElement>("[data-back]");
  const next = el.querySelector<HTMLButtonElement>("[data-next]");
  const send = el.querySelector<HTMLButtonElement>("[data-send]");
  const sum = el.querySelector<HTMLElement>("[data-sum]");
  const NEXT = ["Next: cloth", "Next: hardware", "Next: review"];
  let step = 0;
  const value = (name: string) => {
    const f = form?.elements.namedItem(name);
    if (f instanceof RadioNodeList) return f.value;
    return f instanceof HTMLInputElement ? f.value : "";
  };
  const go = (i: number, focus: boolean) => {
    step = Math.max(0, Math.min(3, i));
    panels.forEach((p, k2) => (p.hidden = k2 !== step));
    tabs.forEach((t, k2) => {
      if (k2 === step) t.setAttribute("aria-current", "step");
      else t.removeAttribute("aria-current");
      t.classList.toggle("done", k2 < step);
    });
    if (back) back.hidden = step === 0;
    if (next) {
      next.hidden = step === 3;
      next.innerHTML = roll(NEXT[Math.min(2, step)]);
    }
    if (send) send.hidden = step !== 3;
    if (step === 3 && sum) {
      const cut = CUTS.find((c) => c.id === value("cut"));
      const cloth = CLOTHS.find((c) => c.id === value("cloth"));
      const rows: [string, string][] = [
        ["Measurements", `Waist ${value("waist")} cm, inseam ${value("inseam")} cm, thigh ${value("thigh")} cm`],
        ["Cut", cut ? cut.name : ""],
        ["Cloth", cloth ? `${cloth.name}, ${cloth.oz} ${cloth.weave.toLowerCase()}` : ""],
        ["Hardware", `${value("rivets")}, ${value("fly").toLowerCase()}`],
      ];
      sum.innerHTML = rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
    }
    if (focus) panels[step]?.querySelector<HTMLElement>("legend, input")?.focus?.();
  };
  panels.forEach((p) => p.querySelector("legend")?.setAttribute("tabindex", "-1"));
  tabs.forEach((t, i) => ctx.on(t, "click", () => go(i, true)));
  if (back) ctx.on(back, "click", () => go(step - 1, true));
  if (next) ctx.on(next, "click", () => go(step + 1, true));
  for (const pick of Array.from(el.querySelectorAll<HTMLElement>("[data-pick]"))) {
    ctx.on(pick, "click", () => {
      const r = form?.querySelector<HTMLInputElement>(`input[name="cloth"][value="${pick.dataset.pick}"]`);
      if (r) r.checked = true;
      el.querySelectorAll(".card").forEach((c) => c.classList.toggle("picked", (c as HTMLElement).dataset.cloth === pick.dataset.pick));
      go(1, false);
    });
  }
  go(0, false);

  /* ---------------------------------------------------------- cursor */
  const layer = el.querySelector<HTMLElement>(".wt-cur");
  const ring = layer?.querySelector<HTMLElement>(".sc");
  const dot = layer?.querySelector<HTMLElement>(".sc-dot");
  const pos = { x: -100, y: -100 };
  const stop = cursor(
    ctx,
    o,
    (s, dt) => {
      if (!ring || !dot) return;
      const kk = Math.min(1, dt * 16);
      pos.x += (s.x - pos.x) * kk;
      pos.y += (s.y - pos.y) * kk;
      ring.style.transform = `translate(${pos.x}px,${pos.y}px)`;
      dot.style.transform = `translate(${s.x}px,${s.y}px)`;
    },
    (s) => layer?.classList.toggle("over", s.kind === "cloth"),
  );
  return () => {
    stop();
    ctx.done();
  };
}
