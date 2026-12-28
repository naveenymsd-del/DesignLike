/**
 * Liquid glass: a product hero for an AI model. A Blender-rendered loop of an
 * iridescent glass ring slowly melting and re-forming on a charcoal sweep sits
 * on the right; the headline rises in on the left. The film leans away from the
 * pointer while the copy leans towards it, so the glass feels like it floats
 * behind the page. The primary button is magnetic and catches a light sweep.
 */
import { alpha, ARROW, type ParallaxLayer, baseCss, esc, FONTS, magnetic, motionButton, motionToggle, onColor, pointerParallax, prefersReducedMotion, riseWords, videoTag, wireMedia } from "./_kit";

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

const R = ".dl-lq";
const CSS = `${baseCss(R, "64% 50%", "66% 50%")}
${R}{--bg:#0b0b0c;--ink:#f3f1ec;--mute:rgba(243,241,236,.74);--glass:rgba(255,255,255,.06);--glassLine:rgba(255,255,255,.16);
  --paint:radial-gradient(38% 46% at 70% 48%,rgba(116,214,206,.28),transparent 70%),radial-gradient(30% 36% at 78% 40%,rgba(255,170,96,.26),transparent 70%),radial-gradient(90% 90% at 70% 50%,#1b1b1e,#0b0b0c 70%);
  --scrim:linear-gradient(90deg,rgba(9,9,10,.86) 0%,rgba(9,9,10,.62) 30%,rgba(9,9,10,0) 56%),linear-gradient(180deg,rgba(9,9,10,.55),transparent 20%,transparent 78%,rgba(9,9,10,.7))}
${R} .lq-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:28px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4.4cqi,64px)}
${R} .lq-brand{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .lq-brand svg{width:24px;height:24px}
${R} .lq-links{display:flex;gap:26px;margin-left:auto;font:450 14px/1 ${FONTS.sans};color:var(--mute)}
${R} .lq-links a{position:relative;padding:8px 0;transition:color .3s}
${R} .lq-links a::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:1px;background:var(--acc);transform:scaleX(0);transform-origin:right;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
${R} .lq-links a:hover{color:var(--ink)}${R} .lq-links a:hover::after{transform:none;transform-origin:left}
${R} .lq-nav .x-btn{min-height:40px;padding:0 16px;font-size:13.5px}
${R} .lq-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:50%;transform:translateY(-46%);width:min(50cqi,640px);will-change:transform}
${R} .lq-chip{display:inline-flex;align-items:center;gap:10px;margin:0 0 clamp(18px,3cqh,28px);padding:7px 14px 7px 10px;border-radius:999px;border:1px solid var(--glassLine);background:var(--glass);font:500 13px/1 ${FONTS.sans};color:var(--mute);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
${R} .lq-chip i{width:8px;height:8px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 4px var(--accS);animation:lq-pulse 2.4s ease-in-out infinite}
@keyframes lq-pulse{50%{box-shadow:0 0 0 7px transparent}}
${R}.is-paused .lq-chip i{animation:none}
${R} .lq-h{margin:0;font:640 clamp(44px,min(6.4cqi,11.5cqh),104px)/.98 ${FONTS.display};letter-spacing:-.045em;text-wrap:balance}
${R} .lq-h em{font-style:normal;background:linear-gradient(100deg,#fff 10%,#ffd2a8 40%,#9fe6dc 70%,#fff 95%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lq-sheen 7s ease-in-out infinite}
@keyframes lq-sheen{50%{background-position:100% 0}}
${R}.is-paused .lq-h em,${R}.still .lq-h em{animation:none}
${R} .lq-p{margin:clamp(16px,2.6cqh,24px) 0 0;max-width:44ch;font:400 clamp(15px,1.25cqi,18px)/1.55 ${FONTS.sans};color:var(--mute)}
${R} .lq-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,3.6cqh,34px)}
${R} .lq-specs{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);bottom:clamp(18px,3.4cqh,34px);display:flex;gap:clamp(22px,3.6cqi,52px);margin:0;padding:0}
${R} .lq-specs div{display:flex;flex-direction:column;gap:6px;padding-left:14px;border-left:1px solid var(--glassLine)}
${R} .lq-specs dt{font:450 12px/1 ${FONTS.sans};color:var(--mute)}
${R} .lq-specs dd{margin:0;font:600 17px/1.1 ${FONTS.display};letter-spacing:-.01em}
${R} .lq-note{position:absolute;z-index:5;right:clamp(16px,3cqi,40px);top:calc(clamp(18px,2.6cqi,30px) + 58px);font:450 11.5px/1 ${FONTS.sans};color:rgba(243,241,236,.6)}
@container (max-width:760px){
  ${R} .x-fb,${R} .x-scrim{--scrim:linear-gradient(180deg,rgba(9,9,10,.5) 0%,rgba(9,9,10,0) 16%,rgba(9,9,10,0) 34%,rgba(9,9,10,.8) 56%,rgba(9,9,10,.96) 100%)}
  ${R} .lq-links,${R} .lq-note{display:none}
  ${R} .lq-nav .x-btn{margin-left:auto}
  ${R} .lq-copy{top:auto;bottom:clamp(84px,13cqh,120px);transform:none;right:clamp(20px,4.4cqi,64px);width:auto}
  ${R} .lq-h{font-size:min(12cqi,64px)}
  ${R} .lq-ctas .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .lq-specs{gap:18px;right:auto;bottom:clamp(16px,3cqh,28px)}
  ${R} .lq-specs div:nth-child(3){display:none}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px}
}
@container (max-width:420px){${R} .lq-specs{display:none}${R} .lq-copy{bottom:clamp(70px,10cqh,96px)}}
`;

function headline(text: string): string {
  // The last two words get the iridescent sheen.
  const words = String(text).split(/\s+/).filter(Boolean);
  const cut = Math.max(0, words.length - 2);
  const a = words.slice(0, cut).join(" ");
  const b = words.slice(cut).join(" ");
  return `${a ? riseWords(a, 0.25, 0.07) + " " : ""}<em>${riseWords(b, 0.25 + cut * 0.07, 0.07)}</em>`;
}

export function markup(o: Opts): string {
  const acc = o.accent;
  return `<div class="dl-lq" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.5)};--accS:${alpha(acc, 0.22)};--focus:#9fe6dc">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "liquid-glass", false, "", "")}</div>
<div class="x-scrim" aria-hidden="true"></div>
<header class="lq-nav x-fade" style="--d:.1s">
<a class="lq-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9.5" ry="6.2" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="4.2" ry="2.4" transform="rotate(-24 12 12)" fill="none" stroke="${acc}" stroke-width="1.6"/></svg>${esc(o.brand)}</a>
<nav class="lq-links" aria-label="Primary"><a href="#">Model</a><a href="#">Research</a><a href="#">Pricing</a><a href="#">Docs</a></nav>
<a class="x-btn x-sec" href="#">Sign in</a>
</header>
<div class="lq-copy">
<p class="lq-chip x-fade" style="--d:.15s"><i aria-hidden="true"></i>Private beta, version 2</p>
<h1 class="lq-h">${headline(o.headline)}</h1>
<p class="lq-p x-fade" style="--d:.75s">${esc(o.body)}</p>
<div class="lq-ctas x-fade" style="--d:.9s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">Read the model card</a></div>
</div>
<dl class="lq-specs x-fade" style="--d:1.1s">
<div><dt>First token</dt><dd>38 ms</dd></div>
<div><dt>Context</dt><dd>1M tokens</dd></div>
<div><dt>Runs on</dt><dd>Laptop or cloud</dd></div>
</dl>
<p class="lq-note x-fade" style="--d:1.2s">Sample product, sample figures</p>
${motionButton("x-motion x-fade")}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-lq");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const offs: (() => void)[] = [offMedia];
  const stage = el.querySelector<HTMLElement>(".x-stage");
  const copy = el.querySelector<HTMLElement>(".lq-copy");
  let offPar: () => void = () => {};
  const startParallax = () => {
    offPar();
    offPar = () => {};
    if (reduced || o.parallax <= 0 || el.classList.contains("is-paused")) return;
    const layers: ParallaxLayer[] = [];
    if (stage) layers.push({ el: stage, depth: -16, tilt: 0.8 });
    if (copy && !o.card) layers.push({ el: copy, depth: 5 });
    offPar = pointerParallax(el, layers, o.parallax, o.card);
  };
  startParallax();
  offs.push(motionToggle(el, startParallax));
  const btn = el.querySelector<HTMLElement>("[data-magnet]");
  if (btn && !reduced) offs.push(magnetic(btn, 10));
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  return () => {
    cancelAnimationFrame(enter);
    offPar();
    offs.forEach((f) => f());
  };
}
