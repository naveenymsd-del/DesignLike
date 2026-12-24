/**
 * Lamp diorama: a poster-style event hero over a looping film of a miniature
 * night court lit by a single lamp. A huge two-line headline (second line in
 * the accent colour) sits upper-left; a canvas of dust motes drifts through the
 * lamp's beam, lit only where the light falls, and swirls away from the pointer.
 */
import { alpha, esc, FONTS, frameLoop, listeners, mixHex, onColor, prefersReducedMotion, seeded, sizeCanvas, videoTag, wireMedia } from "./_kit";

export interface Opts {
  kicker: string;
  line1: string;
  line2: string;
  details: string;
  accent: string;
  cta: string;
  dust: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

/**
 * The lamp's beam in normalised video coordinates: apex (the lamp head) and
 * the half-width of the cone where it meets the floor (y = 1).
 */
const BEAM = { x: 0.625, y: 0.228, spread: 0.26, aspect: 16 / 9 };

const R = ".dl-ld";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:#f6f2ea;font-family:${FONTS.sans};background:#07080b;-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .ld-fb{position:absolute;inset:0;z-index:0;background:radial-gradient(40% 30% at var(--bx,66%) 92%,rgba(255,224,150,.22),transparent 70%),radial-gradient(70% 60% at 50% 100%,#1b2a3a,#0a0f16 60%,#06070a)}
${R} .ld-fb::before{content:"";position:absolute;inset:0;background:conic-gradient(from 180deg at var(--bx,66%) var(--by,10%),transparent 0deg calc(180deg - var(--ba,20deg)),rgba(255,231,170,.26) 180deg,transparent calc(180deg + var(--ba,20deg)));filter:blur(14px);opacity:0;transition:opacity .6s}
${R} .ld-fb::after{content:"";position:absolute;left:calc(var(--bx,66%) - 22px);top:calc(var(--by,10%) - 10px);width:44px;height:16px;border-radius:44px 44px 6px 6px;background:linear-gradient(#2a2a2e,#111);box-shadow:0 10px 30px 6px rgba(255,226,160,.55);opacity:0;transition:opacity .6s}
${R}.is-fb .ld-fb::before,${R}.is-fb .ld-fb::after{opacity:1}
${R} .ld-media{position:absolute;inset:0;z-index:1}
${R} .ld-media video{width:100%;height:100%;object-fit:cover;object-position:62% 50%;display:block}
${R} canvas.ld-dust{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;mix-blend-mode:screen}
${R} .ld-scrim{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(100deg,rgba(5,6,9,.78) 0%,rgba(5,6,9,.45) 34%,rgba(5,6,9,0) 58%),linear-gradient(180deg,rgba(5,6,9,.5),transparent 18%,transparent 70%,rgba(5,6,9,.7))}
${R} .ld-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.8cqi,32px) clamp(20px,4.4cqi,64px)}
${R} .ld-brand{display:inline-flex;align-items:center;gap:10px;font:650 15px/1 ${FONTS.display};letter-spacing:-.01em}
${R} .ld-brand svg{width:26px;height:26px}
${R} .ld-links{display:flex;gap:28px;margin-left:auto;font:450 14px/1 ${FONTS.sans};color:rgba(246,242,234,.8)}
${R} .ld-links a{padding:6px 0;border-bottom:1px solid transparent;transition:border-color .3s,color .3s}
${R} .ld-links a:hover{color:#fff;border-color:var(--acc)}
${R} .ld-pass{padding:10px 16px;border-radius:999px;border:1px solid rgba(246,242,234,.35);font:500 13px/1 ${FONTS.sans};transition:background .3s,border-color .3s}
${R} .ld-pass:hover{background:rgba(246,242,234,.1);border-color:rgba(246,242,234,.7)}
${R} .ld-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:clamp(96px,17cqh,170px);max-width:min(62cqi,860px)}
${R} .ld-kicker{display:inline-flex;align-items:center;gap:12px;margin:0 0 clamp(14px,2.2cqh,26px);font:500 clamp(12px,1.05cqi,14px)/1 ${FONTS.sans};letter-spacing:.01em;color:rgba(246,242,234,.86)}
${R} .ld-kicker::before{content:"";width:34px;height:1px;background:var(--acc)}
${R} .ld-h{margin:0;font:760 clamp(52px,min(9.6cqi,17cqh),168px)/.86 ${FONTS.display};letter-spacing:-.055em;text-wrap:balance}
${R} .ld-h span{display:block}
${R} .ld-h .a{color:var(--acc);text-shadow:0 0 48px var(--accS)}
${R} .ld-h .w{display:inline-block;transform:translateY(40px);opacity:0;filter:blur(6px);transition:transform 1.2s cubic-bezier(.16,1,.3,1),opacity 1s ease,filter 1s ease;transition-delay:var(--d)}
${R}.is-in .ld-h .w{transform:none;opacity:1;filter:none}
${R} .ld-lines{margin:clamp(18px,3cqh,32px) 0 0;padding:0;list-style:none;font:400 clamp(15px,1.3cqi,18px)/1.5 ${FONTS.sans};color:rgba(246,242,234,.88);max-width:38ch}
${R} .ld-cta{display:inline-flex;align-items:center;gap:14px;margin-top:clamp(20px,3.4cqh,36px);padding:16px 18px 16px 24px;border-radius:999px;background:var(--acc);color:var(--onAcc);font:600 15px/1 ${FONTS.sans};box-shadow:0 18px 50px -18px var(--accG);transition:transform .5s cubic-bezier(.2,.9,.25,1.5),box-shadow .3s}
${R} .ld-cta svg{width:18px;height:18px;transition:transform .4s cubic-bezier(.2,.9,.25,1.5)}
${R} .ld-cta:hover{transform:translateY(-3px);box-shadow:0 24px 60px -18px var(--accG)}
${R} .ld-cta:hover svg{transform:translateX(3px)}
${R} .ld-facts{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);right:clamp(20px,4.4cqi,64px);bottom:clamp(18px,3.6cqh,36px);display:flex;gap:clamp(20px,4cqi,64px);margin:0;padding:16px 0 0;border-top:1px solid rgba(246,242,234,.18)}
${R} .ld-facts div{display:flex;flex-direction:column;gap:6px}
${R} .ld-facts dt{font:450 12px/1 ${FONTS.sans};color:rgba(246,242,234,.66)}
${R} .ld-facts dd{margin:0;font:550 15px/1.2 ${FONTS.sans}}
${R} .ld-facts .sample{margin-left:auto;text-align:right}
${R} .ld-fade{opacity:0;transition:opacity 1.2s ease}
${R}.is-in .ld-fade{opacity:1}
${R} .ld-nav.ld-fade{transition-delay:.2s}${R} .ld-lines.ld-fade{transition-delay:.9s}${R} .ld-cta.ld-fade{transition-delay:1.1s}${R} .ld-facts.ld-fade{transition-delay:1.4s}${R} .ld-kicker.ld-fade{transition-delay:.1s}
${R}.still .ld-fade,${R}.still .ld-h .w{transition:none;opacity:1;transform:none;filter:none}
${R} :focus-visible{outline:2px solid var(--acc);outline-offset:4px;border-radius:6px}
@container (max-width:760px){
  ${R} .ld-links{display:none}
  ${R} .ld-pass{margin-left:auto}
  ${R} .ld-scrim{background:linear-gradient(180deg,rgba(5,6,9,.72) 0%,rgba(5,6,9,.5) 45%,rgba(5,6,9,.1) 66%,rgba(5,6,9,.75) 100%)}
  ${R} .ld-copy{top:clamp(84px,13cqh,120px);right:clamp(20px,4.4cqi,64px);max-width:none}
  ${R} .ld-h{font-size:17.5cqi}
  ${R} .ld-cta{display:flex;justify-content:space-between}
  ${R} .ld-facts{flex-wrap:wrap;gap:14px 26px}
  ${R} .ld-facts .sample{display:none}
}
`;

function words(text: string, base: number): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => `<span class="w" style="--d:${(base + i * 0.09).toFixed(2)}s">${esc(w)}</span>`)
    .join(" ");
}

export function markup(o: Opts): string {
  const acc = o.accent;
  const lines = o.details
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
  return `<div class="dl-ld" data-fb style="--acc:${acc};--accG:${alpha(acc, 0.45)};--accS:${alpha(acc, 0.24)};--onAcc:${onColor(acc)};--bx:${BEAM.x * 100}%;--by:${BEAM.y * 100}%">
<style>${CSS}</style>
<div class="ld-fb" aria-hidden="true"></div>
<div class="ld-media">${videoTag(o.assetBase, "lamp-diorama", false, "ld-video", "")}</div>
<canvas class="ld-dust" aria-hidden="true"></canvas>
<div class="ld-scrim" aria-hidden="true"></div>
<header class="ld-nav ld-fade">
<a class="ld-brand" href="#" aria-label="Lampside home"><svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.5" fill="none" stroke="${acc}" stroke-width="1.5"/><path d="M4.5 8.5c5 2.6 12 2.6 17 0M4.5 17.5c5-2.6 12-2.6 17 0" fill="none" stroke="${acc}" stroke-width="1.5"/></svg>Lampside</a>
<nav class="ld-links" aria-label="Primary"><a href="#">Schedule</a><a href="#">Courts</a><a href="#">Coaching</a></nav>
<a class="ld-pass" href="#">Season pass</a>
</header>
<div class="ld-copy">
<p class="ld-kicker ld-fade">${esc(o.kicker)}</p>
<h1 class="ld-h"><span>${words(o.line1, 0.25)}</span><span class="a">${words(o.line2, 0.55)}</span></h1>
<ul class="ld-lines ld-fade">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
<a class="ld-cta ld-fade" href="#">${esc(o.cta)}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4.5L15.5 10 11 14.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
</div>
<dl class="ld-facts ld-fade">
<div><dt>Season</dt><dd>14 Mar to 30 May</dd></div>
<div><dt>Venue</dt><dd>Harbour Yard, Pier 4</dd></div>
<div><dt>First serve</dt><dd>21:00, Fridays</dd></div>
<div class="sample"><dt>Sample event</dt><dd>Fictional series</dd></div>
</dl>
</div>`;
}

interface Mote {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  ph: number;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-ld");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const video = el.querySelector<HTMLVideoElement>("video");
  const cv = el.querySelector<HTMLCanvasElement>(".ld-dust");
  const g = cv?.getContext("2d") ?? null;
  const maxDpr = o.card ? 1 : 1.5;
  const warm = mixHex("#ffe7b0", o.accent, 0.25);
  const [wr, wg, wb] = [parseInt(warm.slice(1, 3), 16), parseInt(warm.slice(3, 5), 16), parseInt(warm.slice(5, 7), 16)];

  // Beam geometry in CSS pixels, following the cover crop of the video.
  const beam = { ax: 0, ay: 0, half: 0, h: 1 };
  let size = { w: 1, h: 1, k: 1 };
  const layout = () => {
    if (!cv) return;
    size = sizeCanvas(cv, maxDpr);
    const { w, h } = size;
    const a = video && video.videoWidth ? video.videoWidth / video.videoHeight : BEAM.aspect;
    const s = Math.max(w / a, h);
    const W = s * a;
    const ox = (w - W) * 0.62;
    const oy = (h - s) / 2;
    beam.ax = ox + BEAM.x * W;
    beam.ay = oy + BEAM.y * s;
    beam.half = BEAM.spread * W;
    beam.h = Math.max(1, h - beam.ay);
    el.style.setProperty("--bx", `${beam.ax}px`);
    el.style.setProperty("--by", `${beam.ay}px`);
    el.style.setProperty("--ba", `${(Math.atan2(beam.half, beam.h) * 180) / Math.PI}deg`);
  };
  const ro = new ResizeObserver(layout);
  ro.observe(el);
  layout();
  L.on(video ?? el, "loadedmetadata", layout);

  const rnd = seeded(17);
  const count = Math.round((o.card ? 90 : 170) * Math.max(0, o.dust));
  const motes: Mote[] = [];
  for (let i = 0; i < count; i++) motes.push({ x: rnd(), y: rnd(), z: rnd(), vx: (rnd() - 0.5) * 0.004, vy: -0.002 - rnd() * 0.004, ph: rnd() * 6.28 });

  const pointer = { x: -9999, y: -9999, on: false };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const sc = r.width / (el.offsetWidth || 1);
    pointer.x = (e.clientX - r.left) / sc;
    pointer.y = (e.clientY - r.top) / sc;
    pointer.on = true;
  });
  L.on(el, "pointerleave", () => {
    pointer.on = false;
  });

  /** 0..1: how much of the beam light reaches this point. */
  const lit = (px: number, py: number) => {
    const t = (py - beam.ay) / beam.h;
    if (t <= 0) return 0;
    const half = beam.half * t + 8;
    const d = Math.abs(px - beam.ax) / half;
    if (d >= 1) return 0;
    const edge = 1 - d * d;
    return edge * Math.min(1, t * 3.2) * (1 - t * 0.45);
  };

  const draw = (time: number, dt: number) => {
    if (!g || !cv) return;
    const { w, h, k } = size;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    if (o.card && !reduced) {
      pointer.on = true;
      pointer.x = beam.ax + Math.sin(time * 0.6) * beam.half * 0.5;
      pointer.y = beam.ay + beam.h * (0.55 + Math.sin(time * 0.43) * 0.2);
    }
    for (const m of motes) {
      if (!reduced) {
        m.x += (m.vx + Math.sin(time * 0.4 + m.ph) * 0.0009) * dt * 6;
        m.y += (m.vy + Math.cos(time * 0.3 + m.ph) * 0.0007) * dt * 6 * (0.4 + m.z);
        if (pointer.on) {
          const dx = m.x * w - pointer.x;
          const dy = m.y * h - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14000) {
            const f = (1 - d2 / 14000) * dt * 0.35;
            m.x += (dx / w) * f - (dy / w) * f * 0.8;
            m.y += (dy / h) * f + (dx / h) * f * 0.8;
          }
        }
        if (m.y < -0.02) m.y = 1.02;
        if (m.y > 1.02) m.y = -0.02;
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
      const px = m.x * w;
      const py = m.y * h;
      const l = lit(px, py);
      if (l <= 0.02) continue;
      const tw = 0.65 + 0.35 * Math.sin(time * (1.3 + m.z) + m.ph * 3);
      const r = 0.6 + m.z * 2.4;
      const a = l * tw * (0.25 + m.z * 0.75);
      const grad = g.createRadialGradient(px, py, 0, px, py, r * 3.2);
      grad.addColorStop(0, `rgba(${wr},${wg},${wb},${a.toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(${wr},${wg},${wb},${(a * 0.35).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${wr},${wg},${wb},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(px, py, r * 3.2, 0, 6.2832);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
  };

  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const loop = frameLoop(el, draw, reduced, 4);

  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    ro.disconnect();
    L.off();
    offMedia();
  };
}

