/**
 * AI core: a hero for an agent platform over a Blender-rendered loop of a glass
 * sphere holding a lattice of neural filaments, with pulses of light running
 * along them, a breathing warm spark at the centre and rings of orbiting
 * particles. Beside the headline, a frosted "live trace" card types out the
 * agent's steps one by one and ticks them off, then starts a new run.
 */
import { alpha, ARROW, type ParallaxLayer, baseCss, esc, FONTS, frameLoop, magnetic, motionButton, motionToggle, onColor, pointerParallax, prefersReducedMotion, riseWords, videoTag, wireMedia } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  body: string;
  cta: string;
  accent: string;
  trace: boolean;
  parallax: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

/** Sample agent steps shown in the trace card. */
const STEPS = ["Reading 14 new support tickets", "Grouping by root cause: 3 clusters", "Checking refund policy, version 4", "Drafting replies, confidence 0.93", "Queued for your review"];

const R = ".dl-ac";
const CSS = `${baseCss(R, "36% 50%", "67% 50%")}
${R}{--bg:#050913;--ink:#eef3fb;--mute:rgba(226,236,250,.74);--glass:rgba(150,200,255,.07);--glassLine:rgba(170,210,255,.2);--focus:#9fd8ff;
  --gx:67%;--gy:50%;
  --scrim:linear-gradient(90deg,rgba(4,8,18,.88) 0%,rgba(4,8,18,.6) 32%,rgba(4,8,18,0) 58%),linear-gradient(180deg,rgba(4,8,18,.5),transparent 22%,transparent 76%,rgba(4,8,18,.75))}
${R} .x-fb{--paint:radial-gradient(circle 16cqmin at var(--gx) var(--gy),rgba(255,206,140,.5),transparent 100%),radial-gradient(circle 36cqmin at var(--gx) var(--gy),rgba(110,190,255,.25),transparent 100%),radial-gradient(90% 90% at var(--gx) var(--gy),#0c1a33,#050913 70%)}
${R} .ac-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:26px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4.4cqi,64px)}
${R} .ac-brand{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .ac-brand svg{width:24px;height:24px}
${R} .ac-links{display:flex;gap:4px;margin-left:auto;padding:4px;border-radius:999px;border:1px solid var(--glassLine);background:var(--glass);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font:500 13.5px/1 ${FONTS.sans}}
${R} .ac-links a{padding:9px 14px;border-radius:999px;color:var(--mute);transition:background .3s,color .3s}
${R} .ac-links a:hover{background:rgba(255,255,255,.08);color:var(--ink)}
${R} .ac-nav .x-btn{min-height:40px;padding:0 16px;font-size:13.5px}
${R} .ac-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:50%;transform:translateY(-50%);width:min(48cqi,620px);will-change:transform}
${R} .ac-kick{display:flex;align-items:center;gap:10px;margin:0 0 clamp(16px,2.6cqh,24px);font:500 13.5px/1 ${FONTS.sans};color:var(--mute);text-shadow:0 1px 12px rgba(3,5,11,.95),0 0 2px rgba(3,5,11,.85)}
${R} .ac-kick b{font-weight:600;color:var(--acc)}
${R} .ac-kick::before{content:"";width:28px;height:1px;background:linear-gradient(90deg,transparent,var(--acc))}
${R} .ac-h{margin:0;font:620 clamp(42px,min(6.1cqi,11cqh),98px)/1 ${FONTS.display};letter-spacing:-.045em;text-wrap:balance}
${R} .ac-p{margin:clamp(16px,2.6cqh,22px) 0 0;max-width:42ch;font:400 clamp(15px,1.22cqi,18px)/1.55 ${FONTS.sans};color:var(--mute)}
${R} .ac-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,3.4cqh,32px)}
${R} .ac-trace{position:absolute;z-index:5;right:clamp(20px,4.4cqi,64px);bottom:clamp(66px,10cqh,96px);width:min(30cqi,340px);padding:16px 18px 14px;border-radius:18px;border:1px solid var(--glassLine);background:linear-gradient(160deg,rgba(160,205,255,.12),rgba(160,205,255,.03));backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);box-shadow:0 30px 60px -30px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.12)}
${R} .ac-trace header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font:600 13px/1 ${FONTS.sans}}
${R} .ac-trace header span{display:inline-flex;align-items:center;gap:7px;font-weight:500;color:var(--mute)}
${R} .ac-trace header span::before{content:"";width:7px;height:7px;border-radius:50%;background:#7ee2a8;box-shadow:0 0 10px #7ee2a8}
${R} .ac-trace ol{margin:0;padding:0;list-style:none;display:grid;gap:7px}
${R} .ac-trace li{display:grid;grid-template-columns:16px 1fr;gap:9px;align-items:start;font:450 13px/1.35 ${FONTS.sans};color:var(--mute);opacity:0;transform:translateY(4px);transition:opacity .4s,transform .5s cubic-bezier(.2,1.4,.4,1)}
${R} .ac-trace li.on{opacity:1;transform:none}
${R} .ac-trace li.done{color:var(--ink)}
${R} .ac-trace li i{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--glassLine);margin-top:1px;position:relative}
${R} .ac-trace li.on:not(.done) i{border-color:var(--acc);border-top-color:transparent;animation:ac-spin .9s linear infinite}
${R} .ac-trace li.done i{border-color:transparent;background:var(--acc)}
${R} .ac-trace li.done i::after{content:"";position:absolute;left:5px;top:2.5px;width:3.5px;height:7px;border:solid var(--onAcc);border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}
${R} .ac-trace li .caret{display:inline-block;width:1px;height:1em;margin-left:1px;vertical-align:-2px;background:currentColor;animation:ac-blink 1s steps(1) infinite}
${R} .ac-trace footer{margin-top:10px;padding-top:9px;border-top:1px solid var(--glassLine);font:450 11.5px/1.3 ${FONTS.sans};color:rgba(226,236,250,.62)}
@keyframes ac-spin{to{transform:rotate(360deg)}}
@keyframes ac-blink{50%{opacity:0}}
${R}.is-paused .ac-trace li i,${R}.is-paused .caret{animation:none}
@container (max-width:960px){${R} .ac-trace{display:none}}
@container (max-width:760px){
  ${R} .x-fb,${R} .x-scrim{--gx:72%;--gy:30%;--scrim:linear-gradient(180deg,rgba(4,8,18,.5) 0%,rgba(4,8,18,0) 16%,rgba(4,8,18,.3) 24%,rgba(4,8,18,.82) 38%,rgba(4,8,18,.94) 54%,rgba(4,8,18,.97) 100%)}
  ${R} .ac-links{display:none}
  ${R} .ac-nav .x-btn{margin-left:auto}
  ${R} .ac-copy{top:auto;bottom:clamp(72px,11cqh,104px);transform:none;right:clamp(20px,4.4cqi,64px);width:auto}
  ${R} .ac-h{font-size:min(11.5cqi,60px)}
  ${R} .ac-ctas .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px}
}
`;

export function markup(o: Opts): string {
  const acc = o.accent;
  return `<div class="dl-ac" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.5)}">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "ai-core", false, "", "")}</div>
<div class="x-scrim" aria-hidden="true"></div>
<header class="ac-nav x-fade" style="--d:.1s">
<a class="ac-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 5.5 17.6 15H6.4z" fill="none" stroke="${acc}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.6" fill="${acc}"/></svg>${esc(o.brand)}</a>
<nav class="ac-links" aria-label="Primary"><a href="#">Agents</a><a href="#">Traces</a><a href="#">Security</a><a href="#">Pricing</a></nav>
<a class="x-btn x-sec" href="#">Log in</a>
</header>
<div class="ac-copy">
<p class="ac-kick x-fade" style="--d:.15s"><b>New</b> Agents that show their work</p>
<h1 class="ac-h">${riseWords(o.headline, 0.25, 0.07)}</h1>
<p class="ac-p x-fade" style="--d:.8s">${esc(o.body)}</p>
<div class="ac-ctas x-fade" style="--d:.95s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">Watch a live trace</a></div>
</div>
${
  o.trace
    ? `<section class="ac-trace x-fade" style="--d:1.2s" aria-label="Sample agent trace">
<header>Support triage agent<span>Running</span></header>
<ol>${STEPS.map((s) => `<li data-text="${esc(s)}"><i aria-hidden="true"></i><span>${esc(s)}</span></li>`).join("")}</ol>
<footer>Sample run with fictional data</footer>
</section>`
    : ""
}
${motionButton("x-motion x-fade")}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-ac");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const offs: (() => void)[] = [wireMedia(el, reduced)];
  const stage = el.querySelector<HTMLElement>(".x-stage");
  const copy = el.querySelector<HTMLElement>(".ac-copy");
  const trace = el.querySelector<HTMLElement>(".ac-trace");
  let offPar: () => void = () => {};
  const startParallax = () => {
    offPar();
    offPar = () => {};
    if (reduced || o.parallax <= 0 || el.classList.contains("is-paused")) return;
    const layers: ParallaxLayer[] = [];
    if (stage) layers.push({ el: stage, depth: -14, tilt: 0.7 });
    if (copy && !o.card) layers.push({ el: copy, depth: 4 });
    if (trace && !o.card) layers.push({ el: trace, depth: 9 });
    offPar = pointerParallax(el, layers, o.parallax, o.card);
  };
  startParallax();

  // Trace typing: each step types in (~28 chars/s), spins briefly, then ticks; the run restarts after a pause.
  const items = trace ? Array.from(trace.querySelectorAll<HTMLLIElement>("li")) : [];
  const texts = items.map((li) => li.dataset.text ?? "");
  const spans = items.map((li) => li.querySelector<HTMLElement>("span"));
  const STEP_T = texts.map((t) => 0.5 + t.length / 28 + 0.7);
  const RUN = STEP_T.reduce((a, b) => a + b, 0) + 2.6;
  const render = (t: number) => {
    let acc = 0;
    items.forEach((li, i) => {
      const local = t - acc;
      acc += STEP_T[i];
      const sp = spans[i];
      if (!sp) return;
      if (local < 0) {
        li.classList.remove("on", "done");
        return;
      }
      li.classList.add("on");
      const typed = Math.min(texts[i].length, Math.floor(Math.max(0, local - 0.15) * 28));
      const done = local >= STEP_T[i] - 0.05;
      li.classList.toggle("done", done);
      if (sp.dataset.n !== String(typed)) {
        sp.dataset.n = String(typed);
        sp.innerHTML = esc(texts[i].slice(0, typed)) + (typed < texts[i].length ? '<b class="caret" aria-hidden="true"></b>' : "");
      }
    });
  };
  let loop: { stop: () => void } | null = null;
  if (items.length) {
    if (reduced) {
      items.forEach((li, i) => {
        li.classList.add("on", "done");
        const sp = spans[i];
        if (sp) sp.textContent = texts[i];
      });
    } else {
      let clock = 0;
      loop = frameLoop(
        el,
        (_time, dt) => {
          if (el.classList.contains("is-paused")) return;
          clock = (clock + dt) % RUN;
          render(clock);
        },
        false,
        0,
      );
    }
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
