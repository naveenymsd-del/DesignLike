/**
 * Glade sign: a full-bleed video of an empty, glowing frame standing in a
 * clearing at dusk. Your word is lit inside it as a neon-glass sign (a
 * white-hot core, a coloured halo and a glass highlight), with a mirrored,
 * rippling reflection beneath. The tubes stutter to life on load, then the
 * whole scene leans gently towards the pointer.
 */
import { alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, videoTag, wireMedia } from "./_kit";

export interface Opts {
  word: string;
  glow: string;
  brand: string;
  tagline: string;
  cta: string;
  flicker: boolean;
  ripple: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

/**
 * Where the empty frame sits inside each video, in normalised video
 * coordinates (x, y = centre; w, h = inner size; refl = centre of the
 * word's reflection, inside the frame's own reflection in the water). Used to lock the sign onto
 * the frame at any aspect ratio, since the video is cropped with object-fit: cover.
 */
const FRAME = {
  land: { x: 0.5, y: 0.444, w: 0.34, h: 0.31, refl: 0.885, aspect: 16 / 9 },
  port: { x: 0.5, y: 0.48, w: 0.36, h: 0.26, refl: 0.845, aspect: 9 / 16 },
};

const R = ".dl-gs";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:#f4f1ea;font-family:${FONTS.sans};background:#050807;-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .gs-fb{position:absolute;inset:0;z-index:0;background:
  radial-gradient(60% 46% at var(--sx,50%) var(--sy,47%),var(--glowA3),transparent 70%),
  radial-gradient(120% 70% at 50% 108%,#13251c 0%,#08110d 46%,transparent 72%),
  radial-gradient(90% 80% at 50% 30%,#0c1613,#050807 80%)}
${R} .gs-fb::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(92deg,transparent 0 46px,rgba(0,0,0,.28) 46px 58px,transparent 58px 130px);mask:linear-gradient(180deg,transparent 5%,#000 40%,#000 70%,transparent 96%);opacity:.7}
${R} .gs-fb::after{content:"";position:absolute;left:var(--sx,50%);top:var(--sy,47%);width:var(--fw,30cqi);height:var(--fh,40cqh);transform:translate(-50%,-50%);border-radius:14px;border:2px solid var(--glow);box-shadow:0 0 18px var(--glowA),inset 0 0 18px var(--glowA),0 0 90px var(--glowA2);opacity:0;transition:opacity .6s}
${R}.is-fb .gs-fb::after{opacity:.9}
${R} .gs-media{position:absolute;inset:-3%;z-index:1;will-change:transform}
${R} .gs-media video{width:100%;height:100%;object-fit:cover;display:block}
${R} .gs-scrim{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(3,6,5,.62) 0%,rgba(3,6,5,0) 22%,rgba(3,6,5,0) 62%,rgba(3,6,5,.72) 100%),radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.45))}
${R} .gs-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:28px;padding:clamp(18px,3cqi,34px) clamp(20px,4cqi,56px)}
${R} .gs-brand{display:inline-flex;align-items:center;gap:10px;font:600 17px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .gs-brand svg{width:22px;height:22px}
${R} .gs-links{display:flex;gap:26px;margin-left:auto;font:450 14px/1 ${FONTS.sans};color:rgba(244,241,234,.82)}
${R} .gs-links a{position:relative;padding:6px 0}
${R} .gs-links a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
${R} .gs-links a:hover{color:#fff}${R} .gs-links a:hover::after{transform:none}
${R} .gs-cta{display:inline-flex;align-items:center;gap:10px;padding:12px 14px 12px 20px;border-radius:999px;background:rgba(244,241,234,.94);color:#0d1310;font:550 14px/1 ${FONTS.sans};box-shadow:0 10px 30px -12px var(--glowA);transition:transform .45s cubic-bezier(.2,.9,.25,1.4),background .3s}
${R} .gs-cta i{width:22px;height:22px;border-radius:50%;background:#0d1310;display:grid;place-items:center}
${R} .gs-cta i::after{content:"";width:5px;height:5px;border-top:1.5px solid #f4f1ea;border-right:1.5px solid #f4f1ea;transform:translateX(-1px) rotate(45deg)}
${R} .gs-cta:hover{transform:translateY(-2px);background:#fff}
${R} .gs-sign{position:absolute;z-index:4;left:var(--sx,50%);top:var(--sy,47%);width:0;height:0;margin:0;font-weight:inherit;will-change:transform}
${R} .gs-word,${R} .gs-refl{position:absolute;left:0;white-space:nowrap;font:360 var(--fs,120px)/1 ${FONTS.display};letter-spacing:-.025em;transform:translate(-50%,-50%)}
${R} .gs-word{top:0}
${R} .l{display:inline-block;color:var(--core);text-shadow:0 0 .015em #fff,0 0 .05em var(--glow),0 0 .14em var(--glow),0 0 .34em var(--glowA),0 0 .8em var(--glowA2);-webkit-text-stroke:.008em rgba(255,255,255,.9)}
${R} .gs-word .l{position:relative}
${R} .gs-word .l::after{content:attr(data-c);position:absolute;inset:0;color:transparent;-webkit-text-stroke:0;text-shadow:none;background:linear-gradient(180deg,rgba(255,255,255,.85) 0 18%,rgba(255,255,255,0) 34%,rgba(255,255,255,0) 72%,rgba(255,255,255,.35) 86%,rgba(255,255,255,0));-webkit-background-clip:text;background-clip:text;mix-blend-mode:screen;pointer-events:none}
${R} .gs-halo{position:absolute;left:0;top:0;width:calc(var(--tw,4em) * 1.25);height:calc(var(--fs,120px) * 1.6);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,var(--glowA2),transparent);filter:blur(10px);pointer-events:none;opacity:.8}
${R} .gs-refl{top:var(--ry,1.1em);transform:translate(-50%,-50%) scaleY(-1);opacity:var(--ro,.42);filter:var(--rf,opacity(1)) blur(.6px);mask:linear-gradient(0deg,#000 0%,rgba(0,0,0,.55) 30%,transparent 78%);-webkit-mask:linear-gradient(0deg,#000 0%,rgba(0,0,0,.55) 30%,transparent 78%);pointer-events:none}
${R} .gs-filter{position:absolute;width:0;height:0}
${R} .gs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R}.on-flick .gs-word .l,${R}.on-flick .gs-refl .l{animation:gs-flick 2.4s steps(1,end) both;animation-delay:var(--d,0s)}
${R}.on-flick .gs-halo{animation:gs-halo 2.4s steps(1,end) both}
${R}.on-flick .l.bad{animation:gs-bad 3.2s steps(1,end) both;animation-delay:var(--d,0s)}
@keyframes gs-flick{0%{opacity:.06}14%{opacity:.9}28%{opacity:.2}42%,100%{opacity:1}}
@keyframes gs-bad{0%{opacity:.06}12%{opacity:.8}24%{opacity:.08}48%{opacity:1}60%{opacity:.3}72%,100%{opacity:1}}
@keyframes gs-halo{0%{opacity:0}14%{opacity:.6}28%{opacity:.15}42%,100%{opacity:.8}}
${R}.buzz .l.bad{animation:gs-buzz .7s steps(1,end) 1}
@keyframes gs-buzz{0%{opacity:1}40%{opacity:.45}80%,100%{opacity:1}}
${R} .gs-foot{position:absolute;z-index:6;left:clamp(20px,4cqi,56px);right:clamp(20px,4cqi,56px);bottom:clamp(20px,4.4cqh,44px);display:flex;align-items:flex-end;justify-content:space-between;gap:24px;pointer-events:none}
${R} .gs-tag{margin:0;max-width:34ch;font:400 clamp(14px,1.25cqi,17px)/1.5 ${FONTS.sans};color:rgba(244,241,234,.86);text-wrap:pretty}
${R} .gs-tag b{display:block;margin-bottom:6px;font:550 12px/1 ${FONTS.sans};letter-spacing:.02em;color:var(--glowText)}
${R} .gs-meta{margin:0;text-align:right;font:450 12px/1.6 ${FONTS.sans};color:rgba(244,241,234,.7)}
${R} .gs-fade{opacity:0;transform:translateY(8px);transition:opacity 1.1s ease,transform 1.3s cubic-bezier(.2,.8,.2,1)}
${R}.is-in .gs-fade{opacity:1;transform:none}
${R} .gs-nav.gs-fade{transition-delay:.3s}${R} .gs-foot.gs-fade{transition-delay:1.4s}
${R}.still .gs-fade{transition:none;opacity:1;transform:none}
${R} :focus-visible{outline:2px solid var(--glow);outline-offset:4px;border-radius:6px}
@container (max-width:720px){
  ${R} .gs-links{display:none}
  ${R} .gs-cta{margin-left:auto;padding:10px 12px 10px 16px;font-size:13px}
  ${R} .gs-foot{flex-direction:column;align-items:flex-start;gap:10px}
  ${R} .gs-meta{text-align:left}
}
`;

function palette(o: Opts) {
  return {
    glow: o.glow,
    core: mixHex(o.glow, "#ffffff", 0.82),
    glowA: alpha(o.glow, 0.75),
    glowA2: alpha(o.glow, 0.32),
    glowA3: alpha(o.glow, 0.22),
    glowText: mixHex(o.glow, "#ffffff", 0.45),
  };
}

function letters(word: string, flicker: boolean): string {
  const chars = Array.from(word || " ");
  const bad = chars.length > 2 ? chars.length - 2 : -1;
  return chars
    .map((ch, i) => {
      const d = flicker ? ((i * 0.13 + ((i * 7) % 3) * 0.09) % 0.6).toFixed(2) : "0";
      const c = ch === " " ? "&nbsp;" : esc(ch);
      return `<span class="l${i === bad ? " bad" : ""}" data-c="${ch === " " ? "&nbsp;" : esc(ch)}" style="--d:${d}s">${c}</span>`;
    })
    .join("");
}

export function markup(o: Opts): string {
  const p = palette(o);
  const word = o.word.trim() || "Hello.";
  const ls = letters(word, o.flicker);
  return `<div class="dl-gs" data-fb style="--glow:${p.glow};--core:${p.core};--glowA:${p.glowA};--glowA2:${p.glowA2};--glowA3:${p.glowA3};--glowText:${p.glowText}">
<style>${CSS}</style>
<div class="gs-fb" aria-hidden="true"></div>
<div class="gs-media">${videoTag(o.assetBase, "glade-sign", true, "gs-video", "")}</div>
<div class="gs-scrim" aria-hidden="true"></div>
<svg class="gs-filter" aria-hidden="true" focusable="false"><filter id="gs-ripple" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves="2" seed="7" result="n"/><feOffset in="n" dx="0" dy="0" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
<header class="gs-nav gs-fade">
<a class="gs-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="${p.glowText}" stroke-width="1.6"/><path d="M9 16c1.2-3.4 4.8-3.4 6 0" fill="none" stroke="${p.glowText}" stroke-width="1.6" stroke-linecap="round"/></svg>${esc(o.brand)}</a>
<nav class="gs-links" aria-label="Primary"><a href="#">Installations</a><a href="#">Studio</a><a href="#">Field notes</a></nav>
<a class="gs-cta" href="#">${esc(o.cta)}<i aria-hidden="true"></i></a>
</header>
<h1 class="gs-sign"><span class="gs-halo" aria-hidden="true"></span><span class="gs-sr">${esc(word)}</span><span class="gs-word" aria-hidden="true">${ls}</span><span class="gs-refl" aria-hidden="true">${ls}</span></h1>
<div class="gs-foot gs-fade">
<p class="gs-tag"><b>Installation 04, the clearing</b>${esc(o.tagline)}</p>
<p class="gs-meta">Lit nightly from dusk<br>Sample studio, fictional brand</p>
</div>
</div>`;
}

let uid = 0;

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-gs");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const media = el.querySelector<HTMLElement>(".gs-media");
  const video = el.querySelector<HTMLVideoElement>("video");
  const sign = el.querySelector<HTMLElement>(".gs-sign");
  const word = el.querySelector<HTMLElement>(".gs-word");
  const refl = el.querySelector<HTMLElement>(".gs-refl");

  // Unique filter id per instance (several pieces can share a page).
  const filter = el.querySelector("filter");
  const turb = el.querySelector("feTurbulence");
  const off = el.querySelector("feOffset");
  const disp = el.querySelector("feDisplacementMap");
  const fid = `gs-ripple-${++uid}`;
  filter?.setAttribute("id", fid);
  const ripple = Math.max(0, o.ripple);
  if (refl) refl.style.setProperty("--rf", ripple > 0 ? `url(#${fid})` : "");
  disp?.setAttribute("scale", String((reduced ? 0.5 : 1) * ripple * 9));
  if (refl) refl.style.setProperty("--ro", String(0.28 + Math.min(1, ripple) * 0.16));

  // Lock the sign onto the frame inside the (cover-cropped) video.
  const layout = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h || !word) return;
    const portraitSrc = !!video?.currentSrc && video.currentSrc.includes("-portrait");
    const f = portraitSrc || (!video?.currentSrc && w / h < 0.8) ? FRAME.port : FRAME.land;
    const a = video && video.videoWidth ? video.videoWidth / video.videoHeight : f.aspect;
    // The media box is inset -3% on every side.
    const bw = w * 1.06;
    const bh = h * 1.06;
    const s = Math.max(bw / a, bh);
    const W = s * a;
    const H = s;
    const x = (w - bw) / 2 + (bw - W) / 2 + f.x * W;
    const y = (h - bh) / 2 + (bh - H) / 2 + f.y * H;
    const fw = f.w * W;
    const fh = f.h * H;
    word.style.fontSize = "100px";
    const tw = word.offsetWidth || 300;
    const fs = Math.max(28, Math.min((fw * 0.8 * 100) / tw, (w * 0.86 * 100) / tw, fh * 0.62));
    el.style.setProperty("--sx", `${x}px`);
    el.style.setProperty("--sy", `${y}px`);
    el.style.setProperty("--fw", `${fw}px`);
    el.style.setProperty("--fh", `${fh}px`);
    el.style.setProperty("--fs", `${fs}px`);
    el.style.setProperty("--tw", `${(tw * fs) / 100}px`);
    el.style.setProperty("--ry", `${Math.max(fs * 0.95, (h - bh) / 2 + (bh - H) / 2 + f.refl * H - y)}px`);
    word.style.fontSize = "";
  };
  const ro = new ResizeObserver(layout);
  ro.observe(el);
  layout();
  L.on(video ?? el, "loadedmetadata", layout);
  if (document.fonts?.ready) void document.fonts.ready.then(layout);

  // Neon start-up: the tubes stutter on, then one letter buzzes now and then.
  const timers: number[] = [];
  const enter = requestAnimationFrame(() => {
    el.classList.add("is-in");
    if (o.flicker && !reduced) el.classList.add("on-flick");
  });
  if (o.flicker && !reduced) {
    const buzz = () => {
      el.classList.remove("on-flick");
      el.classList.add("buzz");
      timers.push(window.setTimeout(() => el.classList.remove("buzz"), 700));
      timers.push(window.setTimeout(buzz, 7000 + ((timers.length * 977) % 5000)));
    };
    timers.push(window.setTimeout(buzz, 6500));
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
  });

  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        pointer.tx = Math.sin(time * 0.45) * 0.7;
        pointer.ty = Math.sin(time * 0.31) * 0.35;
      }
      const k = 1 - Math.exp(-dt * 2.6);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      if (media) media.style.transform = `translate3d(${pointer.x * -12}px,${pointer.y * -8}px,0)`;
      if (sign) sign.style.transform = `translate3d(${pointer.x * -15}px,${pointer.y * -10}px,0) perspective(900px) rotateY(${pointer.x * 5}deg) rotateX(${pointer.y * -3}deg)`;
      if (ripple > 0) {
        off?.setAttribute("dy", (time * 14).toFixed(2));
        turb?.setAttribute("baseFrequency", `${(0.006 + Math.sin(time * 0.7) * 0.0012).toFixed(4)} ${(0.11 + Math.sin(time * 0.5) * 0.01).toFixed(4)}`);
      }
    },
    reduced,
    0,
  );

  return () => {
    cancelAnimationFrame(enter);
    timers.forEach((t) => window.clearTimeout(t));
    loop.stop();
    ro.disconnect();
    L.off();
    offMedia();
  };
}
