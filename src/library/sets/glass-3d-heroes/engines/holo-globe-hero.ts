/**
 * Holographic globe: a hero for a global logistics platform over a Blender-
 * rendered loop of a dark glass globe dusted with points of light, a fine
 * graticule and warm data arcs carrying pulses between cities, inside a soft
 * atmosphere halo. A counter of parcels in motion ticks upward, and a frosted
 * route card cycles through lanes with a progress line that fills as it goes.
 */
import { alpha, ARROW, type ParallaxLayer, baseCss, esc, FONTS, frameLoop, magnetic, motionButton, motionToggle, onColor, pointerParallax, prefersReducedMotion, riseWords, videoTag, wireMedia } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  body: string;
  cta: string;
  accent: string;
  parallax: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

/** Sample lanes for the route card: from, to, mode, ETA. */
const LANES: [string, string, string, string][] = [
  ["Rotterdam", "Singapore", "Ocean", "18 days"],
  ["Shenzhen", "Los Angeles", "Air", "2 days"],
  ["Mumbai", "Hamburg", "Ocean", "21 days"],
  ["São Paulo", "Lagos", "Ocean", "14 days"],
];

const R = ".dl-hg";
const CSS = `${baseCss(R, "28% 50%", "67% 50%")}
${R}{--bg:#03050b;--ink:#eef2f8;--mute:rgba(228,236,248,.74);--glass:rgba(160,190,255,.07);--glassLine:rgba(180,205,255,.2);--focus:#ffcf8f;
  --gx:66%;--gy:50%;
  --scrim:linear-gradient(90deg,rgba(3,5,11,.88) 0%,rgba(3,5,11,.58) 32%,rgba(3,5,11,0) 56%),linear-gradient(180deg,rgba(3,5,11,.5),transparent 22%,transparent 74%,rgba(3,5,11,.78))}
${R} .x-fb{--paint:radial-gradient(circle 34cqmin at var(--gx) var(--gy),rgba(40,70,130,.9),rgba(10,20,45,.6) 94%,transparent 97%),radial-gradient(circle 42cqmin at var(--gx) var(--gy),rgba(120,170,255,.28),transparent 100%),radial-gradient(90% 90% at var(--gx) var(--gy),#0b1428,#03050b 72%)}
${R} .hg-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4.4cqi,64px)}
${R} .hg-brand{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .hg-brand svg{width:24px;height:24px}
${R} .hg-links{display:flex;gap:26px;font:450 14px/1 ${FONTS.sans};color:var(--mute)}
${R} .hg-links a{padding:8px 0;background:linear-gradient(var(--acc),var(--acc)) 0 100%/0 1px no-repeat;transition:background-size .45s cubic-bezier(.2,.8,.2,1),color .3s}
${R} .hg-links a:hover{color:var(--ink);background-size:100% 1px}
${R} .hg-nav .x-btn{margin-left:auto;min-height:40px;padding:0 16px;font-size:13.5px}
${R} .hg-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:47%;transform:translateY(-50%);width:min(48cqi,640px);will-change:transform}
${R} .hg-kick{margin:0 0 clamp(16px,2.6cqh,24px);font:500 13.5px/1 ${FONTS.sans};color:var(--acc);letter-spacing:.01em;text-shadow:0 1px 12px rgba(3,5,11,.95),0 0 2px rgba(3,5,11,.85)}
${R} .hg-h{margin:0;font:600 clamp(42px,min(6cqi,11cqh),96px)/1 ${FONTS.display};letter-spacing:-.045em;text-wrap:balance}
${R} .hg-p{margin:clamp(16px,2.6cqh,22px) 0 0;max-width:42ch;font:400 clamp(15px,1.22cqi,18px)/1.55 ${FONTS.sans};color:var(--mute)}
${R} .hg-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,3.4cqh,32px)}
${R} .hg-count{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);bottom:clamp(18px,3.4cqh,34px);margin:0;display:flex;align-items:baseline;gap:12px}
${R} .hg-count strong{font:600 clamp(24px,2.4cqi,34px)/1 ${FONTS.display};letter-spacing:-.03em;font-variant-numeric:tabular-nums}
${R} .hg-count span{font:450 13px/1.3 ${FONTS.sans};color:var(--mute)}
${R} .hg-route{position:absolute;z-index:5;right:clamp(20px,4.4cqi,64px);bottom:clamp(66px,10cqh,96px);width:min(28cqi,320px);padding:16px 18px;border-radius:18px;border:1px solid var(--glassLine);background:linear-gradient(160deg,rgba(170,200,255,.12),rgba(170,200,255,.03));backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);box-shadow:0 30px 60px -30px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.12)}
${R} .hg-route header{display:flex;justify-content:space-between;font:500 12px/1 ${FONTS.sans};color:var(--mute)}
${R} .hg-lane{display:flex;align-items:center;gap:10px;margin:12px 0 10px;font:600 16px/1.2 ${FONTS.display};letter-spacing:-.01em;transition:opacity .45s,transform .6s cubic-bezier(.2,1.3,.4,1)}
${R} .hg-lane svg{width:18px;height:18px;flex:none;color:var(--acc)}
${R} .hg-lane.out{opacity:0;transform:translateY(6px)}
${R} .hg-bar{position:relative;height:3px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
${R} .hg-bar i{position:absolute;inset:0;transform-origin:left;transform:scaleX(var(--p,0));background:linear-gradient(90deg,transparent,var(--acc));border-radius:3px}
${R} .hg-meta{display:flex;justify-content:space-between;margin-top:10px;font:450 12.5px/1 ${FONTS.sans};color:var(--mute)}
${R} .hg-meta b{color:var(--ink);font-weight:600}
${R} .hg-route footer{margin-top:10px;font:450 11.5px/1 ${FONTS.sans};color:rgba(228,236,248,.6)}
@container (max-width:960px){${R} .hg-route{display:none}}
@container (max-width:760px){
  ${R} .x-fb,${R} .x-scrim{--gx:70%;--gy:30%;--scrim:linear-gradient(180deg,rgba(3,5,11,.5) 0%,rgba(3,5,11,0) 16%,rgba(3,5,11,.3) 24%,rgba(3,5,11,.84) 38%,rgba(3,5,11,.94) 54%,rgba(3,5,11,.97) 100%)}
  ${R} .hg-links{display:none}
  ${R} .hg-copy{top:auto;bottom:clamp(92px,14cqh,124px);transform:none;right:clamp(20px,4.4cqi,64px);width:auto}
  ${R} .hg-h{font-size:min(11.5cqi,60px)}
  ${R} .hg-ctas .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .hg-count{bottom:clamp(20px,3.4cqh,30px);flex-direction:column;gap:4px}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px}
}
`;

const PLANE = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 9h14M11.5 4.5 16 9l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BASE_COUNT = 1284602;

function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function laneHtml(i: number): string {
  const l = LANES[i % LANES.length];
  return `${esc(l[0])}${PLANE}${esc(l[1])}`;
}

export function markup(o: Opts): string {
  const acc = o.accent;
  const l = LANES[0];
  return `<div class="dl-hg" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.5)}">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "holo-globe", false, "", "")}</div>
<div class="x-scrim" aria-hidden="true"></div>
<header class="hg-nav x-fade" style="--d:.1s">
<a class="hg-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".6"/><path d="M5 16c4-7 10-9 14-8" fill="none" stroke="${acc}" stroke-width="1.6" stroke-linecap="round"/></svg>${esc(o.brand)}</a>
<nav class="hg-links" aria-label="Primary"><a href="#">Freight</a><a href="#">Customs</a><a href="#">Tracking</a><a href="#">Developers</a></nav>
<a class="x-btn x-sec" href="#">Sign in</a>
</header>
<div class="hg-copy">
<p class="hg-kick x-fade" style="--d:.15s">Ocean, air and road in one platform</p>
<h1 class="hg-h">${riseWords(o.headline, 0.25, 0.07)}</h1>
<p class="hg-p x-fade" style="--d:.8s">${esc(o.body)}</p>
<div class="hg-ctas x-fade" style="--d:.95s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">Track a shipment</a></div>
</div>
<p class="hg-count x-fade" style="--d:1.1s"><strong data-count>${fmt(BASE_COUNT)}</strong><span>parcels moving right now (sample)</span></p>
<section class="hg-route x-fade" style="--d:1.25s" aria-label="Sample shipment lane">
<header><span>Live lane</span><span data-mode>${esc(l[2])}</span></header>
<p class="hg-lane" data-lane>${laneHtml(0)}</p>
<div class="hg-bar" aria-hidden="true"><i></i></div>
<div class="hg-meta"><span>ETA <b data-eta>${esc(l[3])}</b></span><span>On schedule</span></div>
<footer>Fictional routes and figures</footer>
</section>
${motionButton("x-motion x-fade")}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-hg");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const offs: (() => void)[] = [wireMedia(el, reduced)];
  const stage = el.querySelector<HTMLElement>(".x-stage");
  const copy = el.querySelector<HTMLElement>(".hg-copy");
  const route = el.querySelector<HTMLElement>(".hg-route");
  let offPar: () => void = () => {};
  const startParallax = () => {
    offPar();
    offPar = () => {};
    if (reduced || o.parallax <= 0 || el.classList.contains("is-paused")) return;
    const layers: ParallaxLayer[] = [];
    if (stage) layers.push({ el: stage, depth: -14, tilt: 0.7 });
    if (copy && !o.card) layers.push({ el: copy, depth: 4 });
    if (route && !o.card) layers.push({ el: route, depth: 9 });
    offPar = pointerParallax(el, layers, o.parallax, o.card);
  };
  startParallax();

  const count = el.querySelector<HTMLElement>("[data-count]");
  const lane = el.querySelector<HTMLElement>("[data-lane]");
  const mode = el.querySelector<HTMLElement>("[data-mode]");
  const eta = el.querySelector<HTMLElement>("[data-eta]");
  const bar = el.querySelector<HTMLElement>(".hg-bar");
  const LANE_T = 4.2;
  let laneIdx = 0;
  let laneClock = 0;
  let total = BASE_COUNT;
  let shown = "";
  let swapTimer = 0;
  const swap = () => {
    if (!lane) return;
    lane.classList.add("out");
    window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(() => {
      laneIdx = (laneIdx + 1) % LANES.length;
      const l = LANES[laneIdx];
      lane.innerHTML = laneHtml(laneIdx);
      if (mode) mode.textContent = l[2];
      if (eta) eta.textContent = l[3];
      lane.classList.remove("out");
    }, 380);
  };
  let loop: { stop: () => void } | null = null;
  if (reduced) {
    bar?.style.setProperty("--p", "0.62");
  } else {
    loop = frameLoop(
      el,
      (_t, dt) => {
        if (el.classList.contains("is-paused")) return;
        total += dt * 3.4;
        const s = fmt(total);
        if (count && s !== shown) {
          shown = s;
          count.textContent = s;
        }
        laneClock += dt;
        const p = Math.min(1, laneClock / LANE_T);
        bar?.style.setProperty("--p", (1 - Math.pow(1 - p, 2.2)).toFixed(4));
        if (laneClock >= LANE_T + 0.6) {
          laneClock = 0;
          swap();
        }
      },
      false,
      0,
    );
  }
  offs.push(motionToggle(el, startParallax));
  const btn = el.querySelector<HTMLElement>("[data-magnet]");
  if (btn && !reduced) offs.push(magnetic(btn, 10));
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  return () => {
    cancelAnimationFrame(enter);
    window.clearTimeout(swapTimer);
    offPar();
    loop?.stop();
    offs.forEach((f) => f());
  };
}
