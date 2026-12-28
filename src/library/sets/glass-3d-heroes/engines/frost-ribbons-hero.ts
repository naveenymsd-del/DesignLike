/**
 * Frost ribbons (light theme): a calm fintech hero over a Blender-rendered loop of
 * frosted glass ribbons drifting over a near-white sweep, refracting soft pastel
 * light. A frosted payment card floats over the ribbons: it blurs the film behind
 * it, tilts towards the pointer on a spring and carries a pastel sheen that
 * follows the cursor.
 */
import { alpha, ARROW, type ParallaxLayer, baseCss, esc, FONTS, magnetic, motionButton, motionToggle, onColor, pointerParallax, prefersReducedMotion, riseWords, spring, videoTag, wireMedia } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  body: string;
  cta: string;
  accent: string;
  showCard: boolean;
  parallax: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

const R = ".dl-fr";
const CSS = `${baseCss(R, "62% 50%", "62% 50%")}
${R}{--bg:#f3f2f0;--ink:#17161a;--mute:#4f4d57;--glass:rgba(255,255,255,.55);--glassLine:rgba(23,22,26,.14);--focus:#3d4bff;
  --paint:radial-gradient(26% 34% at 64% 30%,rgba(255,176,140,.5),transparent 70%),radial-gradient(28% 36% at 56% 62%,rgba(130,220,190,.45),transparent 70%),radial-gradient(26% 32% at 74% 74%,rgba(140,175,255,.45),transparent 70%),#f3f2f0;
  --scrim:linear-gradient(90deg,rgba(246,245,243,.94) 0%,rgba(246,245,243,.78) 30%,rgba(246,245,243,0) 54%),linear-gradient(180deg,rgba(246,245,243,.6),transparent 18%)}
${R} .fr-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4.4cqi,64px)}
${R} .fr-brand{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .fr-brand svg{width:24px;height:24px}
${R} .fr-links{display:flex;gap:26px;margin-left:auto;font:500 14px/1 ${FONTS.sans};color:var(--mute)}
${R} .fr-links a{position:relative;padding:8px 0;transition:color .3s}
${R} .fr-links a::after{content:"";position:absolute;left:50%;right:50%;bottom:2px;height:1.5px;border-radius:2px;background:var(--ink);transition:left .4s cubic-bezier(.2,.8,.2,1),right .4s cubic-bezier(.2,.8,.2,1)}
${R} .fr-links a:hover{color:var(--ink)}${R} .fr-links a:hover::after{left:0;right:0}
${R} .fr-nav .x-btn{min-height:40px;padding:0 16px;font-size:13.5px}
${R} .fr-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:50%;transform:translateY(-48%);width:min(48cqi,620px);will-change:transform}
${R} .fr-kick{display:inline-flex;align-items:center;gap:8px;margin:0 0 clamp(16px,2.6cqh,24px);padding:6px 12px 6px 6px;border-radius:999px;background:rgba(255,255,255,.7);border:1px solid var(--glassLine);font:500 13px/1 ${FONTS.sans};color:var(--mute)}
${R} .fr-kick b{padding:4px 8px;border-radius:999px;background:linear-gradient(100deg,#ffd9c7,#d4f3e6,#d9e4ff);color:var(--ink);font-weight:600}
${R} .fr-h{margin:0;font:600 clamp(44px,min(6.4cqi,11.6cqh),104px)/.98 ${FONTS.display};letter-spacing:-.05em;text-wrap:balance}
${R} .fr-p{margin:clamp(16px,2.6cqh,22px) 0 0;max-width:40ch;font:400 clamp(15px,1.22cqi,18px)/1.55 ${FONTS.sans};color:var(--mute)}
${R} .fr-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,3.4cqh,32px)}
${R} .fr-ctas .x-sec{background:rgba(255,255,255,.6)}
${R} .fr-trust{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);bottom:clamp(18px,3.4cqh,34px);margin:0;display:flex;align-items:center;gap:12px;font:450 13px/1.3 ${FONTS.sans};color:var(--mute)}
${R} .fr-stars{display:inline-flex;gap:2px;color:var(--ink)}
${R} .fr-stars svg{width:14px;height:14px}
${R} .fr-cardwrap{position:absolute;z-index:4;right:clamp(40px,9cqi,150px);bottom:clamp(60px,12cqh,130px);width:min(28cqi,340px);aspect-ratio:1.586;perspective:900px;will-change:transform}
${R} .fr-card{position:absolute;inset:0;border-radius:20px;padding:clamp(14px,1.6cqi,22px);display:flex;flex-direction:column;justify-content:space-between;color:var(--ink);background:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.18));border:1px solid rgba(255,255,255,.8);box-shadow:0 40px 70px -34px rgba(40,30,60,.35),inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(23,22,26,.06);backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);transform-style:preserve-3d;overflow:hidden}
${R} .fr-card::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 80% at var(--gx,30%) var(--gy,20%),rgba(255,255,255,.75),transparent 60%),linear-gradient(115deg,transparent 30%,rgba(255,200,170,.35) 45%,rgba(190,240,220,.35) 55%,rgba(190,210,255,.3) 65%,transparent 80%);background-size:100% 100%,240% 100%;background-position:0 0,var(--sh,50%) 0;mix-blend-mode:soft-light;pointer-events:none}
${R} .fr-card header{display:flex;justify-content:space-between;align-items:center;font:600 14px/1 ${FONTS.display};letter-spacing:-.01em;position:relative}
${R} .fr-chip{width:34px;height:26px;border-radius:6px;background:linear-gradient(135deg,#e9dcc4,#c9b48f);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
${R} .fr-card footer{position:relative;display:flex;justify-content:space-between;align-items:flex-end;font:500 12.5px/1.2 ${FONTS.sans};color:var(--mute)}
${R} .fr-card footer b{display:block;margin-top:4px;font:600 15px/1 ${FONTS.display};color:var(--ink);letter-spacing:.04em;font-variant-numeric:tabular-nums}
${R} .fr-card footer svg{width:38px;height:24px}
@container (max-width:960px){${R} .fr-cardwrap{display:none}}
@container (max-width:760px){
  ${R} .x-fb,${R} .x-scrim{--scrim:linear-gradient(180deg,rgba(246,245,243,.7) 0%,rgba(246,245,243,0) 16%,rgba(246,245,243,0) 34%,rgba(246,245,243,.9) 54%,rgba(246,245,243,.98) 100%)}
  ${R} .fr-links{display:none}
  ${R} .fr-nav .x-btn{margin-left:auto}
  ${R} .fr-copy{top:auto;bottom:clamp(72px,11cqh,104px);transform:none;right:clamp(20px,4.4cqi,64px);width:auto}
  ${R} .fr-h{font-size:min(12cqi,62px)}
  ${R} .fr-ctas .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .fr-trust{bottom:clamp(20px,3.4cqh,30px)}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px}
}
@container (max-width:420px){${R} .fr-trust{display:none}${R} .fr-copy{bottom:clamp(64px,10cqh,90px)}}
`;

const STAR = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.2l1.7 3.6 3.9.5-2.9 2.7.8 3.9L7 10l-3.5 1.9.8-3.9L1.4 5.3l3.9-.5z" fill="currentColor"/></svg>`;

export function markup(o: Opts): string {
  const acc = o.accent;
  return `<div class="dl-fr" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.35)}">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "frost-ribbons", false, "", "")}</div>
<div class="x-scrim" aria-hidden="true"></div>
<header class="fr-nav x-fade" style="--d:.1s">
<a class="fr-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15c3-6 6 2 9-4s5-3 7-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4 19c3-6 6 2 9-4s5-3 7-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".35"/></svg>${esc(o.brand)}</a>
<nav class="fr-links" aria-label="Primary"><a href="#">Accounts</a><a href="#">Savings</a><a href="#">Cards</a><a href="#">Help</a></nav>
<a class="x-btn x-sec" href="#">Log in</a>
</header>
<div class="fr-copy">
<p class="fr-kick x-fade" style="--d:.15s"><b>New</b>Round-ups that save themselves</p>
<h1 class="fr-h">${riseWords(o.headline, 0.25, 0.07)}</h1>
<p class="fr-p x-fade" style="--d:.8s">${esc(o.body)}</p>
<div class="fr-ctas x-fade" style="--d:.95s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">See how it works</a></div>
</div>
<p class="fr-trust x-fade" style="--d:1.1s"><span class="fr-stars">${STAR.repeat(5)}</span>Rated 4.9 by 38,000 members (sample)</p>
${
  o.showCard
    ? `<div class="fr-cardwrap x-fade" style="--d:1.2s" aria-hidden="true"><div class="fr-card"><header><span>${esc(o.brand)}</span><i class="fr-chip"></i></header><footer><span>Available<b>£2,480.16</b></span><svg viewBox="0 0 38 24"><circle cx="13" cy="12" r="10" fill="#17161a" opacity=".16"/><circle cx="25" cy="12" r="10" fill="#17161a" opacity=".28"/></svg></footer></div></div>`
    : ""
}
${motionButton("x-motion x-fade")}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-fr");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const offs: (() => void)[] = [wireMedia(el, reduced)];
  const stage = el.querySelector<HTMLElement>(".x-stage");
  const copy = el.querySelector<HTMLElement>(".fr-copy");
  const wrap = el.querySelector<HTMLElement>(".fr-cardwrap");
  const card = el.querySelector<HTMLElement>(".fr-card");
  let offPar: () => void = () => {};
  const startParallax = () => {
    offPar();
    offPar = () => {};
    if (reduced || o.parallax <= 0 || el.classList.contains("is-paused")) return;
    const layers: ParallaxLayer[] = [];
    if (stage) layers.push({ el: stage, depth: -12, tilt: 0.6 });
    if (copy && !o.card) layers.push({ el: copy, depth: 4 });
    if (wrap) layers.push({ el: wrap, depth: 12 });
    offPar = pointerParallax(el, layers, o.parallax, o.card);
  };
  startParallax();

  // Card tilt: springs towards the pointer, sheen and glare follow it.
  let raf = 0;
  if (card && !reduced) {
    const rx = spring(0, 90, 11);
    const ry = spring(0, 90, 11);
    let last = 0;
    let t = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (o.card) {
        t += dt;
        ry.target = Math.sin(t * 0.7) * 10;
        rx.target = Math.cos(t * 0.5) * 6;
      }
      rx.step(dt);
      ry.step(dt);
      card.style.transform = `rotateX(${rx.x.toFixed(2)}deg) rotateY(${ry.x.toFixed(2)}deg)`;
      card.style.setProperty("--gx", `${(50 + ry.x * 3).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(40 - rx.x * 3).toFixed(1)}%`);
      card.style.setProperty("--sh", `${(50 + ry.x * 4).toFixed(1)}%`);
      const moving = o.card || Math.abs(rx.v) + Math.abs(ry.v) + Math.abs(rx.target - rx.x) + Math.abs(ry.target - ry.x) > 0.01;
      raf = moving && !document.hidden && !el.classList.contains("is-paused") ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const er = el.getBoundingClientRect();
      ry.target = Math.max(-1, Math.min(1, (e.clientX - cx) / (er.width * 0.4))) * 14;
      rx.target = Math.max(-1, Math.min(1, (cy - e.clientY) / (er.height * 0.4))) * 10;
      kick();
    };
    const leave = () => {
      rx.target = 0;
      ry.target = 0;
      kick();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
    if (o.card) kick();
    offs.push(
      motionToggle(el, (paused) => {
        startParallax();
        if (!paused && o.card) kick();
      }),
    );
  } else {
    offs.push(motionToggle(el, startParallax));
  }
  const btn = el.querySelector<HTMLElement>("[data-magnet]");
  if (btn && !reduced) offs.push(magnetic(btn, 10));
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  return () => {
    cancelAnimationFrame(enter);
    cancelAnimationFrame(raf);
    offPar();
    offs.forEach((f) => f());
  };
}
