/**
 * Creator intro: a UGC-creator first screen. A giant gradient greeting
 * ("HI, I'M ZURI") runs edge to edge on near-black; a stylised 3D head
 * (rendered in Blender as a 25-frame head-turn sprite plus a blink frame)
 * floats in front of it and turns to follow the pointer, blinking now and
 * then. Two tilted tapes cross the bottom, scrolling the creator's formats in
 * opposite directions; a one-line pitch sits bottom left and a glowing
 * "Contact me" pill bottom right. A small custom cursor grows over anything
 * clickable.
 */
import { alpha, assetUrl, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, wireMedia } from "./_kit";

export interface Opts {
  greeting: string;
  name: string;
  pitch: string;
  formats: string;
  cta: string;
  accent: string;
  cursor: boolean;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

/** Number of head-turn frames in the sprite (creator-head-00 ... -24). */
export const HEAD_FRAMES = 25;

const R = ".dl-ci";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:#0a0706;color:#f6eee8;font-family:${FONTS.sans};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R}.has-cursor,${R}.has-cursor a{cursor:none}
${R} .ci-bg{position:absolute;inset:0;z-index:0;background:
  radial-gradient(44% 46% at 50% 44%,var(--glow),transparent 72%),
  repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 7.5cqi),
  linear-gradient(180deg,#120c0a 0%,#0a0706 60%,#070504 100%)}
${R} .ci-top{position:absolute;z-index:6;left:clamp(18px,3.4cqi,48px);right:clamp(18px,3.4cqi,48px);top:clamp(16px,3.2cqh,30px);display:flex;align-items:center;justify-content:space-between;opacity:0;transition:opacity 1s ease 1.1s}
${R}.is-in .ci-top{opacity:1}
${R} .ci-logo{font:400 22px/1 ${FONTS.poster};letter-spacing:.01em;text-transform:uppercase;color:#f6eee8}
${R} .ci-logo span{color:var(--acc)}
${R} .ci-nav{display:flex;gap:clamp(14px,2.4cqi,34px);font:500 14px/1 ${FONTS.sans};color:rgba(246,238,232,.72)}
${R} .ci-nav a{position:relative;padding:6px 0;transition:color .3s}
${R} .ci-nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;background:var(--acc);transform:scaleX(0);transform-origin:right;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
${R} .ci-nav a:hover{color:#fff}${R} .ci-nav a:hover::after{transform:scaleX(1);transform-origin:left}
${R} .ci-h{position:absolute;z-index:1;left:0;right:0;top:8cqh;margin:0;text-align:center;white-space:nowrap;font:400 min(30cqh,19.5cqi)/.86 ${FONTS.poster};letter-spacing:-.005em;text-transform:uppercase;will-change:transform}
${R} .ci-h .l{display:inline-block;background:linear-gradient(180deg,var(--t1) 8%,var(--t2) 48%,var(--t3) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;transform:translateY(.42em) scaleY(1.25);transform-origin:50% 100%;transition:opacity .7s ease,transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:var(--d)}
${R}.is-in .ci-h .l{opacity:1;transform:none}
${R} .ci-h .sp{display:inline-block;width:.24em}
${R} .ci-head{position:absolute;z-index:3;left:50%;top:-3cqh;width:min(82cqh,62cqi);aspect-ratio:1;translate:-50% 0;pointer-events:none;will-change:transform}
${R} .ci-head .in{position:relative;width:100%;height:100%;opacity:0;transform:translateY(9%) scale(.92);transition:opacity 1s ease .55s,transform 1.5s cubic-bezier(.16,1,.3,1) .55s}
${R}.is-in .ci-head .in{opacity:1;transform:none}
${R} .ci-head img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 40px 50px rgba(0,0,0,.55))}
${R} .ci-head svg{position:absolute;inset:14%;width:72%;height:72%;opacity:0}
${R} .ci-head.is-fb svg{opacity:1}
${R} .ci-pitch{position:absolute;z-index:5;left:clamp(18px,3.4cqi,48px);bottom:calc(var(--tapes) + 4cqh);max-width:240px;margin:0;font:450 clamp(13px,1.1cqi,15px)/1.38 ${FONTS.sans};color:rgba(246,238,232,.9);opacity:0;transform:translateY(10px);transition:opacity .9s ease 1.25s,transform 1.1s cubic-bezier(.16,1,.3,1) 1.25s}
${R} .ci-cta{position:absolute;z-index:5;right:clamp(18px,3.4cqi,48px);bottom:calc(var(--tapes) + 4cqh);display:inline-flex;align-items:center;gap:12px;padding:6px 6px 6px 20px;border-radius:999px;background:linear-gradient(180deg,var(--t2),var(--t3));color:#1a0c05;font:600 15px/1 ${FONTS.sans};box-shadow:0 0 0 1px rgba(255,210,170,.35) inset,0 14px 40px -12px var(--glowStrong);opacity:0;transform:translateY(10px);transition:opacity .9s ease 1.35s,transform 1.1s cubic-bezier(.16,1,.3,1) 1.35s,box-shadow .4s}
${R}.is-in .ci-pitch,${R}.is-in .ci-cta{opacity:1;transform:none}
${R} .ci-cta i{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#140905;color:var(--t1);transition:transform .5s cubic-bezier(.2,.9,.25,1.5)}
${R} .ci-cta svg{width:15px;height:15px}
${R} .ci-cta:hover{box-shadow:0 0 0 1px rgba(255,220,190,.6) inset,0 18px 54px -10px var(--glowStrong)}
${R} .ci-cta:hover i{transform:rotate(-45deg) scale(1.08)}
${R} .ci-tapes{position:absolute;z-index:4;left:-4cqi;right:-4cqi;bottom:0;height:var(--tapes)}
${R} .ci-tape{position:absolute;left:0;right:0;overflow:hidden;white-space:nowrap;padding:.5em 0;font:400 clamp(16px,2.1cqi,30px)/1 ${FONTS.poster};text-transform:uppercase;letter-spacing:.02em;box-shadow:0 10px 30px -12px rgba(0,0,0,.6)}
${R} .ci-tape.a{bottom:50%;background:#f3ece4;color:#16100c;transform:rotate(-2.6deg)}
${R} .ci-tape.b{bottom:6%;background:linear-gradient(90deg,var(--t3),var(--t2) 50%,var(--t3));color:#160a04;transform:rotate(1.9deg)}
${R} .ci-run{display:inline-flex;animation:ci-run var(--speed,38s) linear infinite}
${R} .ci-tape.b .ci-run{animation-direction:reverse;--speed:44s}
${R} .ci-tapes:hover .ci-run{animation-play-state:paused}
${R} .ci-run span{display:inline-flex;align-items:center;gap:.7em;padding-right:.7em}
${R} .ci-run span::after{content:"";width:.36em;height:.36em;border-radius:50%;background:currentColor;opacity:.85}
${R} .ci-tape.a .ci-run span::after{background:var(--acc);opacity:1}
@keyframes ci-run{to{transform:translateX(-50%)}}
${R} .ci-cur{position:absolute;z-index:50;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--acc);pointer-events:none;opacity:0;transition:width .35s cubic-bezier(.2,.9,.25,1.3),height .35s cubic-bezier(.2,.9,.25,1.3),margin .35s cubic-bezier(.2,.9,.25,1.3),opacity .3s,background .3s;mix-blend-mode:normal}
${R} .ci-cur::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:1px solid ${"rgba(255,180,120,.5)"};transition:inset .35s}
${R}.cur-on .ci-cur{opacity:1}
${R}.cur-big .ci-cur{width:54px;height:54px;margin:-27px 0 0 -27px;background:rgba(255,140,60,.16);backdrop-filter:blur(2px)}
${R}.cur-big .ci-cur::after{inset:0;border-color:var(--acc)}
${R} .ci-sample{position:absolute;z-index:5;left:50%;top:clamp(18px,3.4cqh,32px);translate:-50% 0;margin:0;font:450 11px/1 ${FONTS.sans};color:rgba(246,238,232,.5)}
${R}.still .ci-h .l,${R}.still .ci-head .in,${R}.still .ci-top,${R}.still .ci-pitch,${R}.still .ci-cta{transition:none;opacity:1;transform:none}
${R}.still .ci-run{animation:none}
${R} :focus-visible{outline:2px solid var(--t1);outline-offset:3px;border-radius:6px}
@container (max-width:860px){
  ${R} .ci-nav{display:none}
  ${R} .ci-sample{display:none}
}
@container (max-width:640px){
  ${R} .ci-h{top:16cqh;font-size:19cqi}
  ${R} .ci-head{top:14cqh;width:96cqi}
  ${R} .ci-pitch{bottom:calc(var(--tapes) + 76px);right:18px;max-width:none}
  ${R} .ci-cta{left:18px;right:auto;bottom:calc(var(--tapes) + 18px)}
  ${R} .ci-tape{font-size:18px}
}
`;

function palette(acc: string) {
  return {
    acc,
    t1: mixHex(acc, "#ffe6cf", 0.72),
    t2: mixHex(acc, "#ffb27a", 0.25),
    t3: mixHex(acc, "#8a2a00", 0.38),
    glow: alpha(mixHex(acc, "#5a1800", 0.3), 0.34),
    glowStrong: alpha(acc, 0.65),
  };
}

function letters(text: string, start: number): string {
  let i = 0;
  return Array.from(text.toUpperCase())
    .map((ch) => {
      if (ch === " ") return `<span class="sp"></span>`;
      const d = (start + i++ * 0.055).toFixed(3);
      return `<span class="l" style="--d:${d}s">${esc(ch)}</span>`;
    })
    .join("");
}

function tapeRun(words: string[]): string {
  const once = words.map((w) => `<span>${esc(w)}</span>`).join("");
  // two identical halves so translateX(-50%) loops seamlessly; repeated so short lists still fill wide screens
  const half = once.repeat(Math.max(2, Math.ceil(12 / Math.max(1, words.length))));
  return `<div class="ci-run" aria-hidden="true">${half}${half}</div>`;
}

/** A plain painted head, shown only when the rendered frames are missing. */
function fallbackHead(p: ReturnType<typeof palette>): string {
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="ci-fh" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${p.t2}"/><stop offset="1" stop-color="${p.t3}"/></radialGradient></defs><circle cx="100" cy="64" r="52" fill="#2a1710"/><ellipse cx="100" cy="112" rx="66" ry="72" fill="url(#ci-fh)"/><circle cx="76" cy="104" r="15" fill="none" stroke="#1a0c05" stroke-width="5"/><circle cx="124" cy="104" r="15" fill="none" stroke="#1a0c05" stroke-width="5"/><path d="M80 146q20 12 42-4" fill="none" stroke="#1a0c05" stroke-width="5" stroke-linecap="round"/></svg>`;
}

export function markup(o: Opts): string {
  const p = palette(o.accent);
  const greet = (o.greeting.trim() || "Hi, I'm").replace(/\s+/g, " ");
  const name = (o.name.trim() || "Zuri").replace(/\s+/g, " ");
  const words = o.formats
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 10);
  const list = words.length ? words : ["Hooks"];
  const half = Math.ceil(list.length / 2);
  const listB = [...list.slice(half), ...list.slice(0, half)];
  const mid = Math.floor(HEAD_FRAMES / 2);
  const src = esc(assetUrl(o.assetBase, `creator-head-${String(mid).padStart(2, "0")}.webp`));
  return `<div class="dl-ci" data-fb style="--acc:${p.acc};--t1:${p.t1};--t2:${p.t2};--t3:${p.t3};--glow:${p.glow};--glowStrong:${p.glowStrong};--tapes:clamp(120px,21cqh,180px)">
<style>${CSS}</style>
<div class="ci-bg" aria-hidden="true"></div>
<header class="ci-top"><a class="ci-logo" href="#" aria-label="${esc(name)}, home">${esc(name)}<span>.</span>ugc</a><nav class="ci-nav" aria-label="Primary"><a href="#work">Work</a><a href="#rates">Rates</a><a href="#brands">Brands</a><a href="#contact">Contact</a></nav></header>
<p class="ci-sample">Sample creator, fictional person</p>
<h1 class="ci-h" aria-label="${esc(`${greet} ${name}`)}"><span aria-hidden="true">${letters(greet, 0.1)}<span class="sp"></span>${letters(name, 0.1 + Array.from(greet.replace(/\s/g, "")).length * 0.055)}</span></h1>
<div class="ci-head" data-fb><div class="in">${fallbackHead(p)}<img data-media src="${src}" alt="${esc(name)}, a stylised 3D character with a curly puff, dark glasses and white earbuds, smiling sideways" decoding="async"></div></div>
<p class="ci-pitch">${esc(o.pitch)}</p>
<a class="ci-cta" href="#contact">${esc(o.cta)}<i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></i></a>
<div class="ci-tapes"><div class="ci-tape a" role="img" aria-label="Formats: ${esc(list.join(", "))}">${tapeRun(list)}</div><div class="ci-tape b" aria-hidden="true">${tapeRun(listB)}</div></div>
${o.cursor ? `<div class="ci-cur" aria-hidden="true"></div>` : ""}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-ci");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const head = el.querySelector<HTMLElement>(".ci-head");
  const img = el.querySelector<HTMLImageElement>(".ci-head img");
  const title = el.querySelector<HTMLElement>(".ci-h");
  const cur = el.querySelector<HTMLElement>(".ci-cur");
  const fine = typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches;
  const useCursor = !!cur && fine && !o.card;
  if (useCursor) el.classList.add("has-cursor");

  // Preload every frame so swapping src never flashes.
  const url = (i: number) => assetUrl(o.assetBase, `creator-head-${String(i).padStart(2, "0")}.webp`);
  const blinkUrl = assetUrl(o.assetBase, "creator-head-blink.webp");
  const cache: HTMLImageElement[] = [];
  if (!reduced && img) {
    for (let i = 0; i < HEAD_FRAMES; i++) {
      const im = new Image();
      im.decoding = "async";
      im.src = url(i);
      cache.push(im);
    }
    const b = new Image();
    b.src = blinkUrl;
    cache.push(b);
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0 };
  let active = false;
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    pointer.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    active = true;
    if (useCursor && cur) {
      const s = r.width / el.offsetWidth || 1;
      cur.style.transform = `translate(${(e.clientX - r.left) / s}px,${(e.clientY - r.top) / s}px)`;
      el.classList.add("cur-on");
      el.classList.toggle("cur-big", !!(e.target as Element).closest?.("a,button"));
    }
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
    active = false;
    el.classList.remove("cur-on", "cur-big");
  });
  L.on(el, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest?.("a[href^='#']")) e.preventDefault();
  });

  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  let shown = -1;
  let nextBlink = 2.6;
  let blinkUntil = 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card || !active) {
        // idle: a slow look around so the head is alive before anyone moves the mouse
        pointer.tx = Math.sin(time * 0.42) * 0.75;
        pointer.ty = Math.sin(time * 0.27) * 0.25;
      }
      const k = 1 - Math.exp(-dt * 4.2);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      const bob = Math.sin(time * 1.3) * 0.9;
      if (head) head.style.transform = `translate3d(${pointer.x * 1.4}cqi,${bob + pointer.y * 1.1}cqh,0) rotate(${pointer.x * -2.2}deg)`;
      if (title) title.style.transform = `translate3d(${pointer.x * -0.9}cqi,${pointer.y * -0.5}cqh,0)`;
      if (!img || !cache.length) return;
      if (time > nextBlink) {
        blinkUntil = time + 0.13;
        nextBlink = time + 2.8 + ((Math.sin(time * 7.3) + 1) / 2) * 3.2;
      }
      const blinking = time < blinkUntil && Math.abs(pointer.x) < 0.22;
      const f = blinking ? -2 : Math.round(((pointer.x + 1) / 2) * (HEAD_FRAMES - 1));
      if (f !== shown) {
        const c = blinking ? cache[HEAD_FRAMES] : cache[f];
        if (c && c.complete && c.naturalWidth > 0) {
          img.src = c.src;
          shown = f;
        }
      }
    },
    reduced,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    L.off();
    offMedia();
  };
}
