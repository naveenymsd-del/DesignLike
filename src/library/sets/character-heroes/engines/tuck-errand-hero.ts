/**
 * Tuck errand hero: a product landing hero for a fictional errand-running app.
 * A giant black wordmark sits across a warm off-white page; Tuck, an original
 * pebble-shaped helper robot rendered in Blender, hovers in front of it. Its
 * face is drawn live on the glass screen from a per-frame screen track, so it
 * can blink, look at the pointer and change expression. Pick a suggested
 * errand (or type one): Tuck thinks while a dark status card logs each step,
 * then celebrates as the wordmark swaps to the result word in the accent.
 *
 * Media (stacked-alpha video: colour above, matte below) is read from
 * assetBase; without it a painted robot stands in and everything still works.
 */
import { alphaCanvas, assetUrl, esc, FONTS, listeners, mixHex, onColor, onVideoFrames, prefersReducedMotion, screenScale, type AlphaCanvas } from "./_kit";

export interface Opts {
  brand: string;
  accent: string;
  headline: string;
  introHop: boolean;
  followCursor: boolean;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

type Clip = "idle" | "think" | "wave" | "celebrate" | "hopin";
type Expr = "neutral" | "blink" | "think" | "wink" | "smile";
type Track = number[][];

interface Task {
  chip: string;
  steps: string[];
  word: string;
  result: string;
  hover: Expr;
}

const CLIPS: Clip[] = ["idle", "think", "wave", "celebrate", "hopin"];
const LOOPING: Record<Clip, boolean> = { idle: true, think: true, wave: false, celebrate: false, hopin: false };
const FPS = 24;
/** Screen centre, right-edge and top-edge points (0-1 of the 1280x800 frame) at the rest pose, used before the track loads. */
const REST: number[] = [0.493, 0.4407, 0.5777, 0.4393, 0.4943, 0.3462];

const TASKS: Task[] = [
  {
    chip: "Appeal my parking ticket",
    steps: ["Read the ticket photo", "Found the faded loading-bay sign", "Filed an appeal with the council", "Appeal accepted, nothing to pay"],
    word: "waived.",
    result: "Ticket waived",
    hover: "wink",
  },
  {
    chip: "Move my dentist to Friday",
    steps: ["Called the clinic", "Sat through 14 minutes of hold music", "Swapped you to Friday, 9:40", "Added it to your calendar"],
    word: "moved.",
    result: "Now Friday at 9:40",
    hover: "think",
  },
  {
    chip: "Cancel the gym, politely",
    steps: ["Found the notice terms", "Sent a 30-day cancellation", "Turned down two retention offers", "Got it confirmed in writing"],
    word: "cancelled.",
    result: "Membership ends 30 June",
    hover: "smile",
  },
];

/** Display font stack: Bricolage Grotesque from Google Fonts, then local look-alikes. */
const DISPLAY = `"Bricolage Grotesque", "Inter Tight", "Segoe UI Variable Display", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-tk";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;font-family:${FONTS.sans};color:#17140f;background:var(--page);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .tk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
${R}::before{content:"";position:absolute;inset:0;z-index:0;background:radial-gradient(60% 55% at 50% 62%,rgba(255,255,255,.75),transparent 70%),radial-gradient(120% 80% at 50% 120%,rgba(120,92,60,.12),transparent 60%)}
${R} .tk-nav{position:absolute;z-index:6;left:clamp(18px,3cqi,44px);right:clamp(18px,3cqi,44px);top:clamp(16px,3cqh,30px);display:flex;align-items:center;gap:28px}
${R} .tk-logo{display:inline-flex;align-items:center;gap:9px;font:780 21px/1 ${DISPLAY};letter-spacing:-.04em}
${R} .tk-logo svg{width:26px;height:26px}
${R} .tk-links{display:flex;gap:24px;margin-left:auto}
${R} .tk-links a{font:500 14.5px/1 ${FONTS.sans};color:#4a4339;position:relative;padding:6px 0}
${R} .tk-links a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
${R} .tk-links a:hover{color:#17140f}${R} .tk-links a:hover::after{transform:scaleX(1);transform-origin:left}
${R} .tk-get{display:inline-flex;align-items:center;gap:10px;padding:11px 18px;border-radius:999px;background:#17140f;color:#fbf8f3;font:600 14px/1 ${FONTS.sans};transition:transform .45s cubic-bezier(.2,.9,.25,1.4),background .3s}
${R} .tk-get i{width:8px;height:8px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 3px rgba(255,255,255,.12)}
${R} .tk-get:hover{transform:translateY(-2px)}
${R} .tk-word{position:absolute;z-index:1;left:0;right:0;top:14cqh;height:46cqh;display:grid;place-items:center;pointer-events:none;user-select:none}
${R} .tk-word span{grid-area:1/1;font:800 min(calc(150cqi / var(--len)),44cqh)/.8 ${DISPLAY};letter-spacing:-.065em;white-space:nowrap;transition:opacity .5s ease,transform .9s cubic-bezier(.2,1.4,.3,1),filter .6s ease}
${R} .tk-w0{color:#17140f}
${R} .tk-w1{color:var(--acc);opacity:0;transform:translateY(18%) scale(.92);filter:blur(10px)}
${R}.is-done .tk-w0{opacity:0;transform:translateY(-14%) scale(.96);filter:blur(10px)}
${R}.is-done .tk-w1{opacity:1;transform:none;filter:none}
${R} .tk-stage{position:absolute;z-index:2;left:50%;top:4cqh;height:86cqh;aspect-ratio:1280/800;transform:translateX(-50%);pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
${R} .tk-cv,${R} .tk-poster,${R} .tk-fb{position:absolute;inset:0;width:100%;height:100%}
${R} .tk-poster{object-fit:contain;opacity:0;transition:opacity .3s}
${R}.is-poster .tk-poster{opacity:1}
${R}.is-poster .tk-cv{opacity:0}
${R} .tk-fb{display:none}
${R}.is-fb .tk-fb{display:block}
${R}.is-fb .tk-cv,${R}.is-fb .tk-poster,${R}.is-fb .tk-face{display:none}
${R} .tk-fb .bob{animation:tk-bob 2s ease-in-out infinite}
@keyframes tk-bob{50%{transform:translateY(-12px)}}
${R} .tk-face{position:absolute;left:0;top:0;width:100px;height:63px;transform-origin:0 0;overflow:visible;opacity:0;transition:opacity .25s}
${R}.has-face .tk-face{opacity:1}
${R} .tk-eyes{fill:#fff;stroke:#fff;filter:drop-shadow(0 0 1.4px rgba(255,255,255,.95)) drop-shadow(0 0 5px rgba(255,255,255,.65)) drop-shadow(0 0 11px var(--glow));transition:transform .18s cubic-bezier(.3,.7,.3,1)}
${R} .tk-eyes .sq{transform-box:fill-box;transform-origin:50% 50%;transition:transform .09s ease-in}
${R} .tk-eyes.sw .sq{transform:scaleY(.08)}
${R} .tk-eyes .dot{animation:tk-dot 1.1s ease-in-out infinite}
${R} .tk-eyes .dot:nth-of-type(2){animation-delay:.18s}${R} .tk-eyes .dot:nth-of-type(3){animation-delay:.36s}
@keyframes tk-dot{0%,100%{opacity:.25}40%{opacity:1}}
${R} .tk-log{position:absolute;z-index:5;left:clamp(18px,3cqi,44px);bottom:clamp(18px,4cqh,40px);width:min(330px,30cqi);padding:16px 16px 12px;border-radius:22px;background:#17140f;color:#f3eee6;box-shadow:0 30px 60px -30px rgba(40,25,10,.55)}
${R} .tk-log header{display:flex;align-items:center;gap:10px;margin-bottom:12px}
${R} .tk-dot{width:9px;height:9px;border-radius:50%;background:#8a8277;box-shadow:0 0 0 0 rgba(255,255,255,0)}
${R} .tk-log[data-state=working] .tk-dot{background:var(--acc);animation:tk-ping 1.4s ease-out infinite}
${R} .tk-log[data-state=done] .tk-dot{background:#5bd08a}
@keyframes tk-ping{0%{box-shadow:0 0 0 0 var(--accA)}100%{box-shadow:0 0 0 9px transparent}}
${R} .tk-log h2{margin:0;font:600 14px/1.2 ${FONTS.sans}}
${R} .tk-time{margin-left:auto;font:500 13px/1 ${FONTS.sans};font-variant-numeric:tabular-nums;color:#b9b0a3}
${R} .tk-log ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}
${R} .tk-log:not([data-state=idle]) ol{min-height:120px}
${R} .tk-log li.tk-idle{display:block;color:#a39a8d}
${R} .tk-log li{display:grid;grid-template-columns:18px 1fr;gap:9px;align-items:start;font:450 13px/1.4 ${FONTS.sans};color:#d9d2c7;animation:tk-in .5s cubic-bezier(.2,.9,.3,1.2) both}
${R} .tk-log li svg{width:18px;height:18px;margin-top:-1px}
${R} .tk-log li.is-run{color:#fff}
${R} .tk-log li.is-final{margin-top:4px;padding-top:10px;border-top:1px solid rgba(255,255,255,.12);color:#fff;font-weight:600}
${R} .tk-log li.is-final span em{display:block;font-style:normal;font-weight:450;color:#b9b0a3}
${R} .tk-spin{transform-origin:50% 50%;animation:tk-spin .9s linear infinite}
@keyframes tk-spin{to{transform:rotate(360deg)}}
@keyframes tk-in{from{opacity:0;transform:translateY(6px)}}
${R} .tk-idle{color:#a39a8d}
${R} .tk-ask{position:absolute;z-index:5;right:clamp(18px,3cqi,44px);bottom:clamp(18px,4cqh,40px);width:min(400px,34cqi)}
${R} .tk-h{margin:0 0 14px;font:700 clamp(24px,2.5cqi,36px)/1.02 ${DISPLAY};letter-spacing:-.04em;text-wrap:balance}
${R} .tk-form{display:flex;align-items:center;gap:6px;padding:6px 6px 6px 18px;border-radius:999px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.04),0 18px 40px -24px rgba(60,40,20,.45);border:1px solid rgba(23,20,15,.08);transition:box-shadow .3s,border-color .3s}
${R} .tk-form:focus-within{border-color:rgba(23,20,15,.3)}
${R} .tk-form input{flex:1;min-width:0;border:0;background:none;font:450 15px/1.2 ${FONTS.sans};color:#17140f;padding:10px 0;outline:none}
${R} .tk-form input::placeholder{color:#857c70}
${R} .tk-send{flex:none;width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--acc);color:var(--accInk);cursor:pointer;transition:transform .45s cubic-bezier(.2,.9,.25,1.5)}
${R} .tk-send svg{width:18px;height:18px}
${R} .tk-send:hover{transform:scale(1.08) rotate(-8deg)}
${R} .tk-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
${R} .tk-chip{border:1px solid rgba(23,20,15,.14);background:rgba(255,255,255,.6);color:#2b261f;border-radius:999px;padding:9px 14px;font:500 13.5px/1 ${FONTS.sans};cursor:pointer;transition:background .25s,border-color .25s,transform .4s cubic-bezier(.2,.9,.25,1.5),color .25s}
${R} .tk-chip:hover{background:#17140f;color:#fbf8f3;border-color:#17140f;transform:translateY(-2px)}
${R} .tk-chip[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--accInk)}
${R} .tk-note{position:absolute;z-index:5;left:50%;bottom:10px;transform:translateX(-50%);margin:0;font:450 11px/1 ${FONTS.sans};color:#8b8276;white-space:nowrap}
${R} :focus-visible{outline:2px solid #17140f;outline-offset:3px}
${R} .tk-log :focus-visible{outline-color:#fff}
${R}.still .tk-word span,${R}.still .tk-log li,${R}.still .tk-eyes{transition:none;animation:none}
${R}.still .tk-dot,${R}.still .tk-spin,${R}.still .tk-fb .bob,${R}.still .tk-eyes .dot{animation:none}
@container (max-width:980px){
  ${R} .tk-links{display:none}
  ${R} .tk-get{margin-left:auto}
  ${R} .tk-log{width:min(300px,36cqi)}
  ${R} .tk-ask{width:min(360px,40cqi)}
}
@container (max-width:680px){
  ${R} .tk-get{padding:10px 14px;font-size:13px}
  ${R} .tk-word{top:9cqh;height:17cqh}
  ${R} .tk-word span{font-size:min(calc(150cqi / var(--len)),20cqh)}
  ${R} .tk-stage{top:15cqh;height:44cqh}
  ${R} .tk-log{left:16px;right:16px;bottom:auto;top:58cqh;width:auto;padding:12px 14px;border-radius:18px}
  ${R} .tk-log header{margin:0}
  ${R} .tk-log ol{min-height:0;margin-top:8px}
  ${R} .tk-log li:not(:last-child){display:none}
  ${R} .tk-ask{left:16px;right:16px;width:auto;bottom:28px}
  ${R} .tk-h{font-size:clamp(22px,7cqi,30px);margin-bottom:12px}
  ${R} .tk-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-16px;padding-right:16px}
  ${R} .tk-chip{flex:none}
  ${R} .tk-note{bottom:8px}
}
`;

const ICON_SEND = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M9.5 4.5 14 9l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="#5bd08a"/><path d="m5.5 9.2 2.3 2.3 4.7-4.8" fill="none" stroke="#10301c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_SPIN = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/><path class="tk-spin" d="M9 2a7 7 0 0 1 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/** Eye shapes in the 100 x 63 screen box. */
function eyes(e: Expr): string {
  const cap = (x: number) => `<rect class="sq" x="${x}" y="19" width="12" height="25" rx="6"/>`;
  const arc = (x: number) => `<path class="sq" d="M${x} 39 Q${x + 9} 19 ${x + 18} 39" fill="none" stroke-width="6.5" stroke-linecap="round"/>`;
  switch (e) {
    case "blink":
      return `<rect class="sq" x="25" y="30" width="16" height="4" rx="2"/><rect class="sq" x="59" y="30" width="16" height="4" rx="2"/>`;
    case "smile":
      return arc(22) + arc(60);
    case "wink":
      return cap(28) + `<path class="sq" d="M58 34 Q67 25 76 34" fill="none" stroke-width="6" stroke-linecap="round"/>`;
    case "think":
      return `<rect class="sq" x="26" y="22" width="15" height="8" rx="4"/><rect class="sq" x="60" y="18" width="14" height="12" rx="6"/><circle class="dot" cx="42" cy="46" r="2.6"/><circle class="dot" cx="50" cy="46" r="2.6"/><circle class="dot" cx="58" cy="46" r="2.6"/>`;
    default:
      return cap(28) + cap(60);
  }
}

/** The painted stand-in robot (shown only if the video or WebGL is unavailable). */
function painted(): string {
  return `<svg class="tk-fb" viewBox="0 0 1280 800" aria-hidden="true">
<defs><radialGradient id="tk-b" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf9"/><stop offset=".7" stop-color="#e9e3d9"/><stop offset="1" stop-color="#cfc6b8"/></radialGradient>
<radialGradient id="tk-s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(40,30,20,.32)"/><stop offset="1" stop-color="rgba(40,30,20,0)"/></radialGradient></defs>
<ellipse cx="640" cy="704" rx="230" ry="34" fill="url(#tk-s)"/>
<g class="bob">
<path d="M640 170c-140 0-208 96-208 214 0 128 84 222 208 222s208-94 208-222c0-118-68-214-208-214z" fill="url(#tk-b)"/>
<path d="M436 468c60 18 128 26 204 26s144-8 204-26" fill="none" stroke="#2a2722" stroke-width="3" opacity=".6"/>
<ellipse cx="428" cy="322" rx="22" ry="62" fill="var(--fin)"/><ellipse cx="852" cy="322" rx="22" ry="62" fill="var(--fin)"/>
<path d="M640 172v-60" stroke="#2a2722" stroke-width="6" stroke-linecap="round"/><circle cx="640" cy="104" r="15" fill="var(--fin)"/>
<rect x="490" y="236" width="300" height="190" rx="78" fill="#2a2722"/><rect x="498" y="244" width="284" height="174" rx="72" fill="#0d0c0b"/>
<g class="tk-fbface" transform="translate(490 236) scale(3 3)"><g class="tk-eyes">${eyes("neutral")}</g></g>
<ellipse cx="470" cy="520" rx="38" ry="44" fill="url(#tk-b)"/><ellipse cx="810" cy="520" rx="38" ry="44" fill="url(#tk-b)"/>
</g></svg>`;
}

function palette(accent: string) {
  return { acc: accent, accInk: onColor(accent), accA: `${accent}66`, glow: mixHex(accent, "#ffffff", 0.55), fin: mixHex(accent, "#c43c10", 0.35) };
}

export function markup(o: Opts): string {
  const p = palette(o.accent);
  const brand = (o.brand.trim() || "tuck").slice(0, 12);
  const poster = esc(assetUrl(o.assetBase, "tuck-poster.webp"));
  const chips = TASKS.map((t, i) => `<button type="button" class="tk-chip" data-task="${i}" aria-pressed="false">${esc(t.chip)}</button>`).join("");
  return `<div class="dl-tk" data-fb style="--page:#f2eee8;--acc:${p.acc};--accInk:${p.accInk};--accA:${p.accA};--glow:${p.glow};--fin:${p.fin}">
<style>${CSS}</style>
<header class="tk-nav">
<a class="tk-logo" href="#" aria-label="${esc(brand)}, home"><svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="3" width="24" height="21" rx="10.5" fill="#17140f"/><rect x="7" y="10" width="3" height="6" rx="1.5" fill="#fff"/><rect x="16" y="10" width="3" height="6" rx="1.5" fill="#fff"/><circle cx="13" cy="2.4" r="2.2" fill="${p.acc}"/></svg>${esc(brand)}</a>
<nav class="tk-links" aria-label="Primary"><a href="#how">How it works</a><a href="#errands">Errands</a><a href="#safety">Privacy</a><a href="#pricing">Pricing</a></nav>
<a class="tk-get" href="#start"><i aria-hidden="true"></i>Hand over an errand</a>
</header>
<div class="tk-word" aria-hidden="true"><span class="tk-w0" style="--len:${Math.max(3, Array.from(brand).length)}">${esc(brand)}</span><span class="tk-w1" style="--len:4">done.</span></div>
<div class="tk-stage" aria-hidden="true">
<img class="tk-poster" data-media src="${poster}" alt="" decoding="async">
<canvas class="tk-cv"></canvas>
<svg class="tk-face" viewBox="0 0 100 63"><g class="tk-eyes">${eyes("neutral")}</g></svg>
${painted()}
</div>
<section class="tk-log" data-state="idle" aria-label="Live task">
<header><span class="tk-dot" aria-hidden="true"></span><h2 class="tk-status">Ready when you are</h2><span class="tk-time" aria-hidden="true">0:00</span></header>
<ol aria-live="polite"><li class="tk-idle">Pick an errand to watch ${esc(brand)} handle it.</li></ol>
</section>
<div class="tk-ask">
<h1 class="tk-h">${esc(o.headline)}</h1>
<form class="tk-form"><label class="tk-sr" for="tk-q">Describe an errand</label><input id="tk-q" name="q" type="text" maxlength="80" autocomplete="off" placeholder="Hold the line with my bank for me"><button class="tk-send" type="submit" aria-label="Send the errand to ${esc(brand)}">${ICON_SEND}</button></form>
<div class="tk-chips" role="group" aria-label="Suggested errands">${chips}</div>
</div>
<p class="tk-note">Sample product, fictional brand</p>
</div>`;
}

/** Expression for a frame of a clip (before hover overrides and blinks). */
function exprFor(clip: Clip, f: number): Expr {
  if (clip === "think") return "think";
  if (clip === "celebrate") return "smile";
  if (clip === "wave") return f > 14 && f < 82 ? (f > 40 && f < 56 ? "wink" : "smile") : "neutral";
  if (clip === "hopin") return f > 50 ? "smile" : "neutral";
  return "neutral";
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-tk");
  if (!el) return () => {};
  const $ = <T extends Element>(s: string) => el.querySelector<T>(s);
  const stage = $<HTMLElement>(".tk-stage");
  const canvas = $<HTMLCanvasElement>(".tk-cv");
  const face = $<SVGSVGElement>(".tk-face");
  const eyesEl = face?.querySelector<SVGGElement>(".tk-eyes") ?? null;
  const fbEyes = $<SVGGElement>(".tk-fbface .tk-eyes");
  const poster = $<HTMLImageElement>(".tk-poster");
  const log = $<HTMLElement>(".tk-log");
  const list = log?.querySelector<HTMLOListElement>("ol") ?? null;
  const status = $<HTMLElement>(".tk-status");
  const time = $<HTMLElement>(".tk-time");
  const w1 = $<HTMLElement>(".tk-w1");
  const form = $<HTMLFormElement>(".tk-form");
  const input = $<HTMLInputElement>(".tk-form input");
  const chips = Array.from(el.querySelectorAll<HTMLButtonElement>(".tk-chip"));
  if (!stage || !canvas || !face || !eyesEl || !log || !list || !status || !time || !w1 || !form || !input) return () => {};

  const brand = (o.brand.trim() || "tuck").slice(0, 12);
  const reduced = prefersReducedMotion();
  const L = listeners();
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  if (reduced) el.classList.add("still");

  // ---------- face ----------
  let expr: Expr = "neutral";
  let hoverExpr: Expr | null = null;
  let blinkUntil = 0;
  let nextBlink = performance.now() + 2200;
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
  const setExpr = (e: Expr) => {
    if (e === expr) return;
    expr = e;
    const html = eyes(e);
    if (reduced) {
      eyesEl.innerHTML = html;
      if (fbEyes) fbEyes.innerHTML = html;
      return;
    }
    eyesEl.classList.add("sw");
    fbEyes?.classList.add("sw");
    later(() => {
      eyesEl.innerHTML = html;
      if (fbEyes) fbEyes.innerHTML = html;
      eyesEl.classList.remove("sw");
      fbEyes?.classList.remove("sw");
    }, 90);
  };
  const place = (t: number[]) => {
    const w = stage.offsetWidth;
    const h = stage.offsetHeight;
    const cx = t[0] * w, cy = t[1] * h;
    const ax = ((t[2] - t[0]) * w) / 50, ay = ((t[3] - t[1]) * h) / 50;
    const bx = ((t[0] - t[4]) * w) / 31.5, by = ((t[1] - t[5]) * h) / 31.5;
    face.style.transform = `matrix(${ax},${ay},${bx},${by},${cx - 50 * ax - 31.5 * bx},${cy - 50 * ay - 31.5 * by})`;
    el.classList.add("has-face");
  };
  const faceFrame = (clip: Clip, f: number, now: number) => {
    let e = exprFor(clip, f);
    if (clip === "idle" && hoverExpr) e = hoverExpr;
    if (!reduced && (e === "neutral" || e === "wink")) {
      if (now > nextBlink) {
        blinkUntil = now + 130;
        nextBlink = now + 2600 + Math.random() * 2600;
      }
      if (now < blinkUntil) e = "blink";
    }
    setExpr(e);
    if (o.followCursor && !reduced) {
      gaze.x += (gaze.tx - gaze.x) * 0.18;
      gaze.y += (gaze.ty - gaze.y) * 0.18;
      eyesEl.style.transform = `translate(${gaze.x * 5}px,${gaze.y * 3.5}px)`;
    }
  };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    gaze.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.45)));
    gaze.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.38)) / (r.height * 0.5)));
  });
  L.on(el, "pointerleave", () => {
    gaze.tx = gaze.ty = 0;
  });

  // ---------- tracks ----------
  let tracks: Partial<Record<Clip, Track>> = {};
  const trackAt = (clip: Clip, f: number): number[] => {
    const t = tracks[clip];
    return t && t.length ? t[Math.max(0, Math.min(t.length - 1, f))] : REST;
  };
  const trackUrl = assetUrl(o.assetBase, "tuck-tracks.json");
  let aborted = false;
  if (trackUrl) {
    fetch(trackUrl)
      .then((r) => (r.ok ? (r.json() as Promise<Partial<Record<Clip, Track>>>) : {}))
      .then((t) => {
        if (aborted) return;
        tracks = t;
        if (reduced || !player) place(trackAt("idle", 0));
      })
      .catch(() => {});
  }

  // ---------- player ----------
  const fail = () => {
    el.classList.add("is-fb");
  };
  poster?.addEventListener("error", () => {
    if (reduced) fail();
  });
  let player: AlphaCanvas | null = null;
  const vids: Partial<Record<Clip, HTMLVideoElement>> = {};
  let current: Clip = "idle";
  let queue: Clip[] = [];
  let stopFrames: (() => void) | null = null;
  let onScreen = true;
  let started = false;
  const holder = document.createElement("div");
  holder.setAttribute("aria-hidden", "true");
  holder.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";

  const onClipStart = (c: Clip) => {
    if (c === "celebrate") resolveWord();
  };
  const sizeCanvas = () => {
    if (!player) return;
    const k = Math.min(window.devicePixelRatio || 1, 2) * screenScale(stage);
    player.resize(Math.max(2, Math.round(stage.offsetWidth * k)), Math.max(2, Math.round(stage.offsetHeight * k)));
  };
  const start = (c: Clip) => {
    const v = vids[c];
    if (!v || !player) return;
    stopFrames?.();
    for (const other of Object.values(vids)) if (other !== v) other.pause();
    current = c;
    v.currentTime = 0;
    onClipStart(c);
    stopFrames = onVideoFrames(v, (mt) => {
      if (!player?.draw(v)) return;
      el.classList.remove("is-poster");
      const f = Math.round(mt * FPS);
      place(trackAt(c, f));
      faceFrame(c, f, performance.now());
    });
    if (onScreen && !document.hidden) void v.play().catch(() => {});
  };
  const next = () => {
    const n = queue.shift() ?? (LOOPING[current] ? current : "idle");
    start(n);
  };
  const enqueue = (...c: Clip[]) => {
    queue = c;
  };
  const sync = () => {
    const v = vids[current];
    if (!v) return;
    if (onScreen && !document.hidden) void v.play().catch(() => {});
    else v.pause();
  };

  if (!reduced) {
    player = alphaCanvas(canvas);
    if (!player) fail();
  }
  if (player) {
    el.appendChild(holder);
    let bad = false;
    for (const c of CLIPS) {
      const v = document.createElement("video");
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.preload = "auto";
      v.crossOrigin = "anonymous";
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.innerHTML = `<source src="${esc(assetUrl(o.assetBase, `tuck-${c}.webm`))}" type="video/webm"><source src="${esc(assetUrl(o.assetBase, `tuck-${c}.mp4`))}" type="video/mp4">`;
      const onErr = () => {
        if (bad) return;
        bad = true;
        fail();
      };
      v.querySelector("source:last-child")?.addEventListener("error", onErr);
      v.addEventListener("error", onErr);
      v.addEventListener("ended", () => {
        if (vids[current] === v) next();
      });
      holder.appendChild(v);
      vids[c] = v;
    }
    el.classList.toggle("is-poster", !o.introHop);
    sizeCanvas();
    const first: Clip = o.introHop ? "hopin" : "idle";
    if (o.introHop) enqueue("wave");
    const go = () => {
      if (started) return;
      started = true;
      start(first);
    };
    const v0 = vids[first];
    if (v0 && v0.readyState >= 2) go();
    else v0?.addEventListener("canplay", go, { once: true });
  } else {
    el.classList.add("is-poster");
    place(trackAt("idle", 0));
  }

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    sync();
  });
  io.observe(el);
  L.on(document, "visibilitychange", sync);
  const ro = new ResizeObserver(() => {
    sizeCanvas();
    if (!player || reduced) place(trackAt("idle", 0));
  });
  ro.observe(stage);

  // ---------- task flow ----------
  let busy = false;
  let t0 = 0;
  let clock = 0;
  let pending: Task | null = null;
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const setWord = (word: string) => {
    w1.textContent = word;
    w1.style.setProperty("--len", String(Math.max(3, Array.from(word).length)));
  };
  const resolveWord = () => {
    const t = pending;
    if (!t) return;
    pending = null;
    setWord(t.word);
    el.classList.add("is-done");
    window.clearInterval(clock);
    const secs = (performance.now() - t0) / 1000;
    time.textContent = fmt(secs);
    for (const li of Array.from(list.querySelectorAll("li.is-run"))) li.classList.remove("is-run");
    list.insertAdjacentHTML("beforeend", `<li class="is-final">${ICON_CHECK}<span>Resolved in ${fmt(secs)}<em>${esc(t.result)}</em></span></li>`);
    status.textContent = `${brand.charAt(0).toUpperCase()}${brand.slice(1)} sorted it`;
    log.dataset.state = "done";
    busy = false;
  };
  const step = (label: string) => {
    const run = list.querySelector("li.is-run");
    if (run) {
      run.classList.remove("is-run");
      const icon = run.querySelector("svg");
      if (icon) icon.outerHTML = ICON_CHECK;
    }
    list.insertAdjacentHTML("beforeend", `<li class="is-run">${ICON_SPIN}<span>${esc(label)}</span></li>`);
  };
  const runTask = (t: Task, chip: HTMLButtonElement | null) => {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    window.clearInterval(clock);
    for (const c of chips) c.setAttribute("aria-pressed", String(c === chip));
    el.classList.remove("is-done");
    list.innerHTML = "";
    log.dataset.state = "working";
    status.textContent = `${brand.charAt(0).toUpperCase()}${brand.slice(1)} is on it`;
    busy = true;
    pending = t;
    t0 = performance.now();
    time.textContent = "0:00";
    if (reduced || !player) {
      t.steps.forEach((s) => step(s));
      setExpr("smile");
      resolveWord();
      return;
    }
    clock = window.setInterval(() => {
      time.textContent = fmt((performance.now() - t0) / 1000);
    }, 250);
    enqueue("think");
    if (current === "wave" || current === "hopin") queue = ["think"];
    t.steps.forEach((s, i) => later(() => step(s), 250 + i * 1150));
    later(() => {
      const run = list.querySelector("li.is-run svg");
      if (run) run.outerHTML = ICON_CHECK;
      enqueue("celebrate", "idle");
    }, 250 + t.steps.length * 1150);
  };
  chips.forEach((c) => {
    const t = TASKS[Number(c.dataset.task)];
    if (!t) return;
    L.on(c, "click", () => runTask(t, c));
    const hov = () => {
      if (!busy) hoverExpr = t.hover;
      if (reduced || !player) setExpr(t.hover);
    };
    const out = () => {
      hoverExpr = null;
      if (reduced || !player) setExpr("neutral");
    };
    L.on(c, "pointerenter", hov);
    L.on(c, "focus", hov);
    L.on(c, "pointerleave", out);
    L.on(c, "blur", out);
  });
  L.on(input, "focus", () => {
    if (!busy && current === "idle" && !queue.length) enqueue("wave");
  });
  L.on(form, "submit", (e: Event) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) {
      input.focus();
      return;
    }
    const short = q.length > 38 ? `${q.slice(0, 36)}…` : q;
    runTask({ chip: q, steps: [`Read your request: "${short}"`, "Made the calls so you don't have to", "Confirmed every detail", "Sent you the receipt"], word: "sorted.", result: short, hover: "smile" }, null);
    input.value = "";
  });
  // Sample links stay inside the piece instead of jumping the page.
  L.on(el, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest?.("a[href^='#']")) e.preventDefault();
  });

  // Card thumbnails play the whole story on their own.
  let demo = 0;
  if (o.card) {
    let k = 0;
    const tick = () => {
      const c = chips[k % chips.length];
      const t = TASKS[k % TASKS.length];
      if (c && t) runTask(t, c);
      k++;
    };
    later(tick, reduced ? 300 : 4200);
    demo = window.setInterval(tick, 11000);
  }

  return () => {
    aborted = true;
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    window.clearInterval(clock);
    window.clearInterval(demo);
    stopFrames?.();
    io.disconnect();
    ro.disconnect();
    L.off();
    for (const v of Object.values(vids)) {
      v.pause();
      v.removeAttribute("src");
      v.innerHTML = "";
      v.load();
    }
    holder.remove();
    player?.dispose();
  };
}
