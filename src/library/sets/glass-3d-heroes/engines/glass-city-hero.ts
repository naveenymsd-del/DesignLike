/**
 * Glass city: a hero for a smart-city / proptech platform over a Blender-rendered
 * loop of a stylised night city of dark glass towers with lit window bays, fine
 * glowing edges and light trails running along the avenues, seen from a slow
 * aerial glide. A frosted rail of three telemetry tiles draws live sparklines.
 */
import { alpha, ARROW, type ParallaxLayer, baseCss, esc, FONTS, frameLoop, magnetic, motionButton, motionToggle, onColor, pointerParallax, prefersReducedMotion, riseWords, seeded, videoTag, wireMedia } from "./_kit";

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

/** Sample telemetry tiles: label, unit, base value, wobble, decimals. */
const TILES: [string, string, number, number, number][] = [
  ["Grid load", "MW", 412, 18, 0],
  ["Transit on time", "%", 96.4, 1.4, 1],
  ["Air quality", "AQI", 31, 4, 0],
];
const N = 28;

const R = ".dl-gc";
const CSS = `${baseCss(R, "50% 50%", "52% 50%")}
${R}{--bg:#05070d;--ink:#f3f0ea;--mute:rgba(240,236,228,.76);--glass:rgba(255,236,210,.07);--glassLine:rgba(255,236,210,.2);--focus:#ffd49a;
  --paint:repeating-linear-gradient(90deg,rgba(255,190,120,.0) 0 22px,rgba(255,190,120,.14) 22px 24px,transparent 24px 60px),linear-gradient(180deg,#05070d 0%,#0b1020 40%,#1c1712 100%);
  --scrim:linear-gradient(90deg,rgba(5,7,13,.92) 0%,rgba(5,7,13,.74) 36%,rgba(5,7,13,.16) 62%,rgba(5,7,13,0) 80%),linear-gradient(180deg,rgba(5,7,13,.84),rgba(5,7,13,.4) 14%,transparent 26%,transparent 66%,rgba(5,7,13,.85))}
${R} .gc-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4.4cqi,64px)}
${R} .gc-brand{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .gc-brand svg{width:24px;height:24px}
${R} .gc-links{display:flex;gap:26px;margin-left:auto;font:450 14px/1 ${FONTS.sans};color:var(--mute);text-shadow:0 1px 14px rgba(5,7,13,.95),0 0 2px rgba(5,7,13,.8)}
${R} .gc-links a{padding:8px 0;background:linear-gradient(var(--acc),var(--acc)) 100% 100%/0 1px no-repeat;transition:background-size .45s cubic-bezier(.2,.8,.2,1),color .3s}
${R} .gc-links a:hover{color:var(--ink);background-size:100% 1px;background-position:0 100%}
${R} .gc-nav .x-btn{min-height:40px;padding:0 16px;font-size:13.5px}
${R} .gc-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:clamp(110px,22cqh,210px);width:min(52cqi,700px);will-change:transform}
${R} .gc-kick{display:inline-flex;align-items:center;gap:10px;margin:0 0 clamp(16px,2.6cqh,24px);font:500 13.5px/1 ${FONTS.sans};color:var(--mute);text-shadow:0 1px 14px rgba(5,7,13,.95),0 0 2px rgba(5,7,13,.8)}
${R} .gc-kick time{padding:5px 9px;border-radius:8px;border:1px solid var(--glassLine);background:var(--glass);color:var(--ink);font-variant-numeric:tabular-nums}
${R} .gc-h{margin:0;font:600 clamp(44px,min(6.6cqi,12cqh),108px)/.98 ${FONTS.display};letter-spacing:-.05em;text-wrap:balance}
${R} .gc-p{margin:clamp(16px,2.6cqh,22px) 0 0;max-width:44ch;font:400 clamp(15px,1.22cqi,18px)/1.55 ${FONTS.sans};color:var(--mute);text-shadow:0 1px 14px rgba(5,7,13,.95),0 0 2px rgba(5,7,13,.8)}
${R} .gc-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,3.4cqh,32px)}
${R} .gc-rail{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);right:clamp(190px,19cqi,250px);bottom:clamp(18px,3.4cqh,34px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0;max-width:820px}
${R} .gc-tile{padding:12px 14px 10px;border-radius:14px;border:1px solid var(--glassLine);background:linear-gradient(160deg,rgba(255,236,210,.1),rgba(255,236,210,.02));backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);transition:transform .5s cubic-bezier(.2,1.5,.4,1),border-color .3s}
${R} .gc-tile:hover{transform:translateY(-3px);border-color:rgba(255,236,210,.4)}
${R} .gc-tile dt{font:450 12px/1 ${FONTS.sans};color:var(--mute)}
${R} .gc-tile dd{margin:6px 0 0;display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
${R} .gc-tile b{font:600 20px/1 ${FONTS.display};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
${R} .gc-tile b small{margin-left:4px;font:500 11.5px/1 ${FONTS.sans};color:var(--mute)}
${R} .gc-tile svg{width:46%;height:26px;overflow:visible}
${R} .gc-tile polyline{fill:none;stroke:var(--acc);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
${R} .gc-tile circle{fill:var(--acc)}
${R} .gc-sample{position:absolute;z-index:5;right:clamp(16px,3cqi,40px);top:calc(clamp(18px,2.6cqi,30px) + 58px);font:450 11.5px/1 ${FONTS.sans};color:rgba(240,236,228,.72);text-shadow:0 1px 14px rgba(5,7,13,.95),0 0 2px rgba(5,7,13,.8)}
@container (max-width:900px){${R} .gc-rail{grid-template-columns:repeat(2,minmax(0,1fr))}${R} .gc-tile:nth-child(3){display:none}}
@container (max-width:760px){
  ${R} .x-fb,${R} .x-scrim{--scrim:linear-gradient(180deg,rgba(5,7,13,.6) 0%,rgba(5,7,13,.2) 18%,rgba(5,7,13,.45) 40%,rgba(5,7,13,.92) 66%,rgba(5,7,13,.98) 100%)}
  ${R} .gc-links,${R} .gc-sample{display:none}
  ${R} .gc-nav .x-btn{margin-left:auto}
  ${R} .gc-copy{top:auto;bottom:clamp(150px,24cqh,190px);right:clamp(20px,4.4cqi,64px);width:auto}
  ${R} .gc-h{font-size:min(12cqi,62px)}
  ${R} .gc-ctas .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .gc-rail{right:clamp(20px,4.4cqi,64px);bottom:clamp(64px,10cqh,84px)}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px}
}
@container (max-width:420px){${R} .gc-rail{display:none}${R} .gc-copy{bottom:clamp(70px,11cqh,96px)}}
`;

function series(seed: number, base: number, wob: number): number[] {
  const r = seeded(seed);
  const out: number[] = [];
  let v = base;
  for (let i = 0; i < N; i++) {
    v += (r() - 0.5) * wob * 0.7 + (base - v) * 0.15;
    out.push(v);
  }
  return out;
}

function points(vals: number[], base: number, wob: number): string {
  const lo = base - wob * 1.4;
  const hi = base + wob * 1.4;
  return vals.map((v, i) => `${((i / (N - 1)) * 100).toFixed(2)},${(26 - ((v - lo) / (hi - lo)) * 26).toFixed(2)}`).join(" ");
}

export function markup(o: Opts): string {
  const acc = o.accent;
  const tiles = TILES.map(([label, unit, base, wob, dec], i) => {
    const vals = series(11 + i, base, wob);
    const last = vals[N - 1];
    const lastY = 26 - ((last - (base - wob * 1.4)) / (wob * 2.8)) * 26;
    return `<div class="gc-tile"><dt>${esc(label)}</dt><dd><b data-v>${last.toFixed(dec)}<small>${esc(unit)}</small></b><svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points(vals, base, wob)}"/><circle cx="100" cy="${lastY.toFixed(2)}" r="2.2"/></svg></dd></div>`;
  }).join("");
  return `<div class="dl-gc" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.5)}">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "glass-city", false, "", "")}</div>
<div class="x-scrim" aria-hidden="true"></div>
<header class="gc-nav x-fade" style="--d:.1s">
<a class="gc-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="5" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="9.5" y="3" width="5" height="18" rx="1" fill="none" stroke="${acc}" stroke-width="1.5"/><rect x="16" y="12" width="5" height="9" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>${esc(o.brand)}</a>
<nav class="gc-links" aria-label="Primary"><a href="#">Platform</a><a href="#">Cities</a><a href="#">Case studies</a><a href="#">Company</a></nav>
<a class="x-btn x-sec" href="#">Sign in</a>
</header>
<div class="gc-copy">
<p class="gc-kick x-fade" style="--d:.15s"><time>21:42</time>Every block, live</p>
<h1 class="gc-h">${riseWords(o.headline, 0.25, 0.07)}</h1>
<p class="gc-p x-fade" style="--d:.8s">${esc(o.body)}</p>
<div class="gc-ctas x-fade" style="--d:.95s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">See the live map</a></div>
</div>
<dl class="gc-rail x-fade" style="--d:1.15s">${tiles}</dl>
<p class="gc-sample x-fade" style="--d:1.2s">Sample city, sample telemetry</p>
${motionButton("x-motion x-fade")}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-gc");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const offs: (() => void)[] = [wireMedia(el, reduced)];
  const stage = el.querySelector<HTMLElement>(".x-stage");
  const copy = el.querySelector<HTMLElement>(".gc-copy");
  const rail = el.querySelector<HTMLElement>(".gc-rail");
  let offPar: () => void = () => {};
  const startParallax = () => {
    offPar();
    offPar = () => {};
    if (reduced || o.parallax <= 0 || el.classList.contains("is-paused")) return;
    const layers: ParallaxLayer[] = [];
    if (stage) layers.push({ el: stage, depth: -12, tilt: 0.6 });
    if (copy && !o.card) layers.push({ el: copy, depth: 4 });
    if (rail && !o.card) layers.push({ el: rail, depth: 7 });
    offPar = pointerParallax(el, layers, o.parallax, o.card);
  };
  startParallax();

  // Telemetry: every ~0.9 s each tile takes a new reading and its sparkline shifts left.
  const tiles = Array.from(el.querySelectorAll<HTMLElement>(".gc-tile"));
  const data = TILES.map(([, , base, wob], i) => series(11 + i, base, wob));
  const rnd = seeded(97);
  let clock = 0;
  let loop: { stop: () => void } | null = null;
  if (!reduced && tiles.length) {
    loop = frameLoop(
      el,
      (_t, dt) => {
        if (el.classList.contains("is-paused")) return;
        clock += dt;
        if (clock < 0.9) return;
        clock = 0;
        tiles.forEach((tile, i) => {
          const [, unit, base, wob, dec] = TILES[i];
          const vals = data[i];
          const prev = vals[N - 1];
          vals.shift();
          vals.push(prev + (rnd() - 0.5) * wob * 0.7 + (base - prev) * 0.15);
          const line = tile.querySelector("polyline");
          const dot = tile.querySelector("circle");
          const v = tile.querySelector<HTMLElement>("[data-v]");
          line?.setAttribute("points", points(vals, base, wob));
          const last = vals[N - 1];
          dot?.setAttribute("cy", (26 - ((last - (base - wob * 1.4)) / (wob * 2.8)) * 26).toFixed(2));
          if (v) v.innerHTML = `${last.toFixed(dec)}<small>${esc(unit)}</small>`;
        });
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
    offPar();
    loop?.stop();
    offs.forEach((f) => f());
  };
}
