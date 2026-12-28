/**
 * Flow watch: a product hero for a fictional dive watch. A Blender-rendered slow-motion
 * film (a real fluid simulation: liquid fired at the watch splashes and wraps around it)
 * fills the page under a pale band that carries a giant split wordmark. The wordmark
 * letters scramble into place, a row of spec cards sits across the top of the film,
 * and the middle card is a clear glass pill the liquid shows through, with a depth
 * figure that counts up.
 */
import { ARROW, alpha, baseCss, esc, FONTS, magnetic, motionButton, motionToggle, onColor, prefersReducedMotion, assetUrl, videoTag, wireMedia } from "./_kit";

export interface Opts {
  brand: string;
  model: string;
  tagline: string;
  figure: string;
  cta: string;
  accent: string;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

const R = ".dl-fw";
const WIDE = `"Ovra", "Unbounded", "Michroma", ${FONTS.display}`;
const CSS = `@font-face{font-family:"Ovra";src:url("/fonts/designlike/ovra/Ovra-Bold.woff2") format("woff2");font-weight:700;font-display:swap}
${baseCss(R, "50% 62%", "50% 60%")}
${R}{--bg:#edf1ef;--ink:#0d1412;--mute:rgba(13,20,18,.66);--line:rgba(13,20,18,.12);--glass:rgba(255,255,255,.16);--glassLine:rgba(255,255,255,.5);--card:rgba(246,249,248,.95);
  --top:clamp(118px,21cqh,200px);--row:clamp(150px,22cqh,210px);
  --paint:linear-gradient(180deg,#edf1ef 0%,#dfeee8 34%,#4fb08a 62%,#0b5a3e 82%,#02160f 100%)}
${R} .x-stage{inset:var(--top) 0 0;transform:none}
${R} .x-fb{top:var(--top)}
${R} .x-stage video{object-position:50% 58%}
${R} .fw-band{position:absolute;z-index:4;left:0;right:0;top:0;height:var(--top);background:var(--bg)}
${R} .fw-h{position:absolute;z-index:5;left:clamp(14px,1.6cqi,28px);right:clamp(14px,1.6cqi,28px);top:clamp(10px,2cqh,22px);margin:0;display:flex;justify-content:space-between;align-items:flex-start;font:700 clamp(40px,min(8.6cqi,15cqh),150px)/.9 ${WIDE};letter-spacing:-.02em;text-transform:uppercase}
${R} .fw-h span{display:inline-flex;align-items:flex-start;white-space:nowrap}
${R} .fw-h i{font-style:normal;display:inline-block;min-width:.2em;text-align:center}
${R} .fw-h sup{font-size:.5em;line-height:1;margin:.08em 0 0 .06em;font-family:${FONTS.sans};font-weight:600}
${R} .fw-nav{position:absolute;z-index:7;left:clamp(14px,1.6cqi,28px);right:clamp(14px,1.6cqi,28px);top:calc(var(--top) - 40px);height:32px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font:600 12px/1 ${FONTS.sans};letter-spacing:.02em;text-transform:uppercase}
${R} .fw-links{display:flex;gap:clamp(20px,4.5cqi,72px)}
${R} .fw-links a{position:relative;padding:8px 0}
${R} .fw-links a[aria-current]::after,${R} .fw-links a:hover::after{content:"";position:absolute;left:0;right:0;bottom:3px;height:1.5px;background:currentColor}
${R} .fw-menu{justify-self:end;display:none;place-items:center;width:40px;height:32px;border:0;background:none;color:inherit;cursor:pointer}
${R} .fw-menu svg{width:30px;height:12px}
${R} .fw-row{position:absolute;z-index:5;left:clamp(8px,.8cqi,14px);right:clamp(8px,.8cqi,14px);top:var(--top);height:var(--row);display:grid;grid-template-columns:1fr 1fr 2.1fr 1fr;gap:clamp(4px,.4cqi,8px)}
${R} .fw-card{position:relative;background:var(--card);padding:clamp(14px,2cqi,30px);display:flex;flex-direction:column;justify-content:space-between;font:600 clamp(13px,1.1cqi,16px)/1.25 ${FONTS.sans};letter-spacing:-.01em}
${R} .fw-card svg{width:clamp(30px,3cqi,46px);height:clamp(30px,3cqi,46px);color:var(--acc)}
${R} .fw-sizes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:clamp(6px,1.1cqh,12px);font:600 clamp(11px,.85cqi,13px)/1 ${FONTS.sans}}
${R} .fw-sizes button{all:unset;cursor:pointer;padding:2px 0;border-bottom:1.5px solid transparent;transition:border-color .3s}
${R} .fw-sizes button[aria-pressed="true"],${R} .fw-sizes button:hover{border-color:currentColor}
${R} .fw-sizes button:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
${R} .fw-pill{position:relative;margin-left:calc(-1 * clamp(40px,6cqi,110px));border-radius:clamp(40px,6cqi,110px);border:1px solid var(--glassLine);background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.06));box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 30px 60px -40px rgba(0,40,26,.6);backdrop-filter:blur(1.5px) saturate(130%);-webkit-backdrop-filter:blur(1.5px) saturate(130%);display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 clamp(20px,3cqi,56px) 0 clamp(14px,1.6cqi,26px);color:#fff;overflow:hidden}
${R} .fw-thumb{flex:none;width:clamp(56px,7cqi,104px);aspect-ratio:1;border-radius:50%;overflow:hidden;box-shadow:0 10px 30px -12px rgba(0,0,0,.6);background:#06261a}
${R} .fw-thumb img{width:100%;height:100%;object-fit:cover;object-position:49% 56%;transform:scale(2.3)}
${R} .fw-fig{text-align:right;color:var(--ink);text-shadow:0 1px 18px rgba(255,255,255,.5)}
${R} .fw-fig small{display:block;font:700 clamp(10px,.8cqi,12px)/1 ${FONTS.sans};letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px;color:var(--mute)}
${R} .fw-fig strong{display:block;font:700 clamp(44px,min(6.2cqi,11cqh),110px)/.9 ${WIDE};letter-spacing:-.02em;font-variant-numeric:tabular-nums}
${R} .fw-foot{position:absolute;z-index:5;left:clamp(14px,1.6cqi,28px);bottom:clamp(16px,3.4cqh,36px);display:flex;flex-wrap:wrap;align-items:center;gap:12px}
${R} .fw-foot .x-sec{--glass:rgba(255,255,255,.14);--glassLine:rgba(255,255,255,.42);color:#fff}
${R} .fw-note{position:absolute;z-index:5;right:clamp(16px,3cqi,40px);bottom:calc(clamp(14px,3cqh,32px) + 48px);font:500 11.5px/1 ${FONTS.sans};color:rgba(255,255,255,.72)}
${R} .x-motion{--glass:rgba(255,255,255,.14);--glassLine:rgba(255,255,255,.42);--ink:#fff}
@container (max-width:900px){
  ${R} .fw-row{grid-template-columns:1fr 2fr 1fr}
  ${R} .fw-row .fw-c1{display:none}
  ${R} .fw-links{gap:20px}
}
@container (max-width:640px){
  ${R}{--top:clamp(96px,14cqh,120px);--row:auto}
  ${R} .fw-h{font-size:min(10.5cqi,58px)}
  ${R} .fw-nav{grid-template-columns:1fr auto}
  ${R} .fw-links{display:none}
  ${R} .fw-menu{display:grid}
  ${R}.is-menu .fw-links{display:flex;flex-direction:column;gap:2px;position:absolute;top:calc(100% + 6px);right:0;padding:10px 16px;background:var(--card);border-radius:14px;box-shadow:0 20px 40px -20px rgba(0,0,0,.4)}
  ${R} .fw-row{grid-template-columns:1fr 1fr;grid-template-rows:auto auto;height:auto}
  ${R} .fw-row .fw-c2,${R} .fw-row .fw-c4{min-height:96px}
  ${R} .fw-pill{grid-column:1 / -1;grid-row:1;margin-left:0;min-height:104px;border-radius:60px}
  ${R} .x-stage,${R} .x-fb{inset:var(--top) 0 0;height:auto;-webkit-mask-image:none;mask-image:none}
  ${R} .fw-foot{right:clamp(14px,1.6cqi,28px)}
  ${R} .fw-foot .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .fw-note{display:none}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px;bottom:calc(clamp(16px,3.4cqh,36px) + 124px)}
}
`;

const LINES = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 6v28M20 6v28M32 6v28" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3" fill="none"/><path d="M8 6v12M32 22v12" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`;
const WAVE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 16c4-5 8-5 12 0s8 5 12 0 6-4 8-2M4 26c4-5 8-5 12 0s8 5 12 0 6-4 8-2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`;
const MENU = `<svg viewBox="0 0 30 12" aria-hidden="true"><path d="M0 3h30M0 9h30" stroke="currentColor" stroke-width="1.6"/></svg>`;

/** Each letter in its own <i> so it can scramble; the real word stays in the h1's label. */
function letters(word: string): string {
  return Array.from(String(word))
    .map((ch) => `<i>${esc(ch)}</i>`)
    .join("");
}

/** The depth figure: digits count up, any unit after them stays. */
function splitFigure(figure: string): { num: number; unit: string } {
  const m = /^(\d{1,5})(.*)$/.exec(String(figure).trim());
  return m ? { num: Number(m[1]), unit: m[2] } : { num: 0, unit: String(figure) };
}

export function markup(o: Opts): string {
  const acc = o.accent;
  const poster = esc(assetUrl(o.assetBase, "flow-watch.jpg"));
  return `<div class="dl-fw" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.5)};--focus:${acc}">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "flow-watch", false, "", "")}</div>
<div class="fw-band" aria-hidden="true"></div>
<h1 class="fw-h" aria-label="${esc(`${o.brand} ${o.model}`)}"><span aria-hidden="true" data-scramble>${letters(o.brand)}<sup>©</sup></span><span aria-hidden="true" data-scramble>${letters(o.model)}</span></h1>
<nav class="fw-nav x-fade" style="--d:.5s" aria-label="Primary">
<span>${esc(o.tagline)}</span>
<span class="fw-links"><a href="#" aria-current="page">Home</a><a href="#">Collection</a><a href="#">Sizes</a><a href="#">Journal</a></span>
<button class="fw-menu" type="button" aria-label="Menu" aria-expanded="false">${MENU}</button>
</nav>
<div class="fw-row">
<div class="fw-card fw-c1 x-fade" style="--d:.7s">${LINES}<p style="margin:0">Ceramic bezel,<br>sapphire crystal</p></div>
<div class="fw-card fw-c2 x-fade" style="--d:.78s"><ul class="fw-sizes" aria-label="Case size">${["38 mm", "40 mm", "42 mm", "44 mm"].map((s, i) => `<li><button type="button" aria-pressed="${i === 1}">${s}</button></li>`).join("")}</ul></div>
<div class="fw-pill x-fade" style="--d:.86s"><span class="fw-thumb"><img data-media src="${poster}" alt="" loading="lazy"></span><p class="fw-fig" style="margin:0"><small>Water resistant to</small><strong data-count="${esc(o.figure)}">${esc(o.figure)}</strong></p></div>
<div class="fw-card fw-c4 x-fade" style="--d:.94s">${WAVE}<p style="margin:0">70-hour reserve,<br>built for the deep</p></div>
</div>
<div class="fw-foot x-fade" style="--d:1.1s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">Find a retailer</a></div>
<p class="fw-note x-fade" style="--d:1.2s">Sample brand and product</p>
${motionButton("x-motion x-fade")}
</div>`;
}

const GLYPHS = "ABCDEFGHJKMNOPRSTVWXYZ0123456789";

/** Letters cycle through random glyphs, settling left to right. */
function scramble(el: HTMLElement, delay: number): () => void {
  const cells = Array.from(el.querySelectorAll<HTMLElement>("i"));
  const finals = cells.map((c) => c.textContent ?? "");
  let raf = 0;
  const t0 = performance.now() + delay;
  const step = (now: number) => {
    const t = now - t0;
    let done = true;
    cells.forEach((c, i) => {
      const settle = 260 + i * 90;
      if (t < 0) {
        c.style.opacity = "0";
        done = false;
      } else if (t < settle && finals[i].trim()) {
        c.style.opacity = "1";
        c.textContent = GLYPHS[Math.floor((now / 45 + i * 7) % GLYPHS.length)];
        done = false;
      } else {
        c.style.opacity = "1";
        c.textContent = finals[i];
      }
    });
    if (!done) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(raf);
    cells.forEach((c, i) => {
      c.textContent = finals[i];
      c.style.opacity = "1";
    });
  };
}

/** Counts the figure's leading number up from zero. */
function countUp(el: HTMLElement, delay: number): () => void {
  const { num, unit } = splitFigure(el.dataset.count ?? "");
  if (!num) return () => {};
  let raf = 0;
  const t0 = performance.now() + delay;
  const step = (now: number) => {
    const k = Math.min(1, Math.max(0, (now - t0) / 1400));
    const e = 1 - Math.pow(1 - k, 3);
    el.textContent = `${Math.round(num * e)}${unit}`;
    if (k < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = `${num}${unit}`;
  };
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-fw");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const offs: (() => void)[] = [wireMedia(el, reduced)];
  offs.push(motionToggle(el, () => {}));
  if (!reduced) {
    el.querySelectorAll<HTMLElement>("[data-scramble]").forEach((w, i) => offs.push(scramble(w, 120 + i * 260)));
    const fig = el.querySelector<HTMLElement>("[data-count]");
    if (fig) offs.push(countUp(fig, 1100));
    const btn = el.querySelector<HTMLElement>("[data-magnet]");
    if (btn && !o.card) offs.push(magnetic(btn, 10));
  }
  // case-size chooser: one pressed at a time
  const sizes = Array.from(el.querySelectorAll<HTMLButtonElement>(".fw-sizes button"));
  const pick = (e: Event) => sizes.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
  sizes.forEach((b) => b.addEventListener("click", pick));
  offs.push(() => sizes.forEach((b) => b.removeEventListener("click", pick)));
  const menu = el.querySelector<HTMLButtonElement>(".fw-menu");
  const toggleMenu = () => menu?.setAttribute("aria-expanded", String(el.classList.toggle("is-menu")));
  menu?.addEventListener("click", toggleMenu);
  offs.push(() => menu?.removeEventListener("click", toggleMenu));
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  return () => {
    cancelAnimationFrame(enter);
    offs.forEach((f) => f());
  };
}
