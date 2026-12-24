/**
 * Daydream: a fashion-editorial hero. Soft sky-blue backdrop with drifting
 * painted clouds, an enormous high-contrast didone word across the full width,
 * and a still life (or your cut-out photo) standing BETWEEN the letters: part
 * of the word is behind it, one letter passes in front.
 */
import { addGrain, alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, safeUrl, seeded, sizeCanvas } from "./_kit";

export interface Opts {
  word: string;
  brand: string;
  sky: string;
  coral: string;
  ink: string;
  imageUrl: string;
  imageAlt: string;
  motion: number;
  card: boolean;
}

const R = ".dl-dd";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:var(--ink);font-family:${FONTS.sans};background:linear-gradient(180deg,var(--sky0) 0%,var(--sky) 55%,var(--sky2) 100%);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} canvas.dd-cl{position:absolute;inset:-6% -10%;width:120%;height:112%;display:block;pointer-events:none}
${R} .dd-c1{z-index:0}${R} .dd-c2{z-index:4;opacity:.55}
${R} .dd-grid{position:absolute;inset:clamp(16px,2.6cqi,32px);z-index:5;pointer-events:none;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
${R} .dd-grid::before,${R} .dd-grid::after{content:"";position:absolute;top:0;bottom:0;width:1px;background:var(--rule)}
${R} .dd-grid::before{left:33.333%}${R} .dd-grid::after{left:66.666%}
${R} .dd-micro{position:absolute;z-index:6;margin:0;font:500 11px/1.45 ${FONTS.mono};letter-spacing:.01em;color:var(--ink)}
${R} .dd-micro b{font-weight:500;color:var(--ink2)}
${R} .dd-tl{left:clamp(16px,2.6cqi,32px);top:calc(clamp(16px,2.6cqi,32px) + 12px)}
${R} .dd-tm{left:calc(33.333% + 14px);top:calc(clamp(16px,2.6cqi,32px) + 12px)}
${R} .dd-tr{right:clamp(16px,2.6cqi,32px);top:calc(clamp(16px,2.6cqi,32px) + 12px);text-align:right}
${R} .dd-bl{left:clamp(16px,2.6cqi,32px);bottom:calc(clamp(16px,2.6cqi,32px) + 12px)}
${R} .dd-br{right:clamp(16px,2.6cqi,32px);bottom:calc(clamp(16px,2.6cqi,32px) + 12px);text-align:right}
${R} .dd-brand{position:absolute;z-index:6;left:50%;top:calc(clamp(16px,2.6cqi,32px) + 8px);transform:translateX(-50%);font:400 22px/1 ${FONTS.didone};letter-spacing:.02em;color:var(--ink);text-decoration:none}
${R} .dd-brand em{font-style:italic}
${R} .dd-word{position:absolute;left:0;right:0;top:50%;margin:0;transform:translateY(-46%);text-align:center;white-space:nowrap;font:400 clamp(110px,23.5cqi,420px)/.82 ${FONTS.didone};letter-spacing:-.045em;color:var(--ink);pointer-events:none}
${R} .dd-word .l{display:inline-block;overflow:hidden;vertical-align:top;padding:0 .01em .04em}
${R} .dd-word .l>span{display:inline-block;transform:translateY(102%);transition:transform 1.3s cubic-bezier(.19,1,.22,1)}
${R}.is-in .dd-word .l>span{transform:none}
${R} .dd-back{z-index:2}
${R} .dd-front{z-index:4}
${R} .dd-front .l{visibility:hidden}
${R} .dd-front .l.f{visibility:visible}
${R} .dd-subject{position:absolute;z-index:3;left:var(--vx,58%);bottom:9%;height:78%;aspect-ratio:.62;transform:translateX(-50%);pointer-events:none}
${R} .dd-subject svg,${R} .dd-subject img{width:100%;height:100%;display:block;object-fit:contain;object-position:50% 100%}
${R} .dd-subject .in{width:100%;height:100%;opacity:0;transform:translateY(8%) scale(.97);transition:opacity 1.4s ease .5s,transform 1.8s cubic-bezier(.19,1,.22,1) .5s}
${R}.is-in .dd-subject .in{opacity:1;transform:none}
${R} .dd-shadow{position:absolute;left:50%;bottom:-1.5%;width:70%;height:5%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(30,40,70,.35),transparent);filter:blur(4px)}
${R} .dd-badge{position:absolute;z-index:6;left:clamp(24px,7cqi,110px);bottom:clamp(60px,12cqh,120px);width:clamp(92px,9.5cqi,132px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;color:var(--ink);text-decoration:none;background:rgba(255,255,255,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:transform .5s cubic-bezier(.2,.9,.2,1.4),background .3s}
${R} .dd-badge:hover{transform:scale(1.06);background:rgba(255,255,255,.4)}
${R} .dd-badge svg.ring{position:absolute;inset:0;width:100%;height:100%;animation:dd-rot 22s linear infinite}
${R} .dd-badge:hover svg.ring{animation-duration:8s}
${R} .dd-badge text{font:500 8.6px ${FONTS.mono};letter-spacing:.14em;fill:currentColor}
${R} .dd-badge .arr{width:26%;height:26%}
@keyframes dd-rot{to{transform:rotate(360deg)}}
${R} .dd-cta{position:absolute;z-index:6;right:clamp(24px,7cqi,110px);bottom:clamp(64px,13cqh,128px);display:inline-flex;align-items:center;gap:14px;padding:16px 16px 16px 26px;border-radius:999px;background:var(--coral);color:var(--onCoral);text-decoration:none;font:500 15px/1 ${FONTS.sans};box-shadow:0 18px 40px -16px var(--coralA);transition:transform .45s cubic-bezier(.2,.9,.2,1.5),box-shadow .3s}
${R} .dd-cta i{width:26px;height:26px;border-radius:50%;background:var(--onCoral);display:grid;place-items:center}
${R} .dd-cta i::after{content:"";width:6px;height:6px;border-top:1.6px solid var(--coral);border-right:1.6px solid var(--coral);transform:translateX(-1px) rotate(45deg)}
${R} .dd-cta:hover{transform:translateY(-3px)}
${R} .dd-fade{opacity:0;transition:opacity 1.2s ease 1.2s}
${R}.is-in .dd-fade{opacity:1}
${R}.still .dd-word .l>span,${R}.still .dd-subject .in,${R}.still .dd-fade{transition:none!important;transform:none;opacity:1}
${R}.still .dd-badge svg.ring{animation:none}
${R} :focus-visible{outline:2px solid var(--ink);outline-offset:4px}
@container (max-width:760px){
  ${R} .dd-grid::before,${R} .dd-grid::after,${R} .dd-tm{display:none}
  ${R} .dd-brand{left:clamp(16px,2.6cqi,32px);transform:none;top:calc(clamp(16px,2.6cqi,32px) + 14px)}
  ${R} .dd-tr,${R} .dd-tl{display:none}
  ${R} .dd-word{font-size:25cqi;top:31%}
  ${R} .dd-subject{height:50%;bottom:19%}
  ${R} .dd-c2{opacity:.35}
  ${R} .dd-badge{left:auto;right:20px;bottom:auto;top:16%;width:86px}
  ${R} .dd-cta{left:20px;right:20px;bottom:64px;justify-content:space-between}
}
@media (prefers-reduced-motion: reduce){${R} .dd-badge svg.ring{animation:none}}
`;

function palette(o: Opts) {
  const lum = (h: string) => {
    const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
  };
  return {
    sky0: mixHex(o.sky, "#ffffff", 0.35),
    sky: o.sky,
    sky2: mixHex(o.sky, "#f6efe6", 0.45),
    ink: o.ink,
    ink2: mixHex(o.ink, o.sky, 0.25),
    rule: alpha(o.ink, 0.22),
    coral: o.coral,
    coralA: alpha(o.coral, 0.7),
    onCoral: lum(o.coral) > 150 ? "#1a1410" : "#fffaf6",
  };
}

/** The default subject: a matte ceramic vase with dried pampas, bunny-tail grass and seed heads. */
function stillLife(p: ReturnType<typeof palette>): string {
  const rnd = seeded(41);
  let stems = "";
  const plumes: string[] = [];
  const tops = [
    [-70, 40, -0.32],
    [-30, 10, -0.12],
    [18, 0, 0.08],
    [60, 30, 0.28],
    [-48, 90, -0.45],
    [92, 95, 0.42],
  ];
  for (const [dx, dy, ang] of tops) {
    const x2 = 155 + dx * 1.2;
    const y2 = 60 + dy;
    stems += `<path d="M155 370 Q${(155 + dx * 0.3).toFixed(1)} ${(220 + dy * 0.4).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#a48a63" stroke-width="2.2" fill="none"/>`;
    let fluff = "";
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const fx = x2 + Math.sin(ang) * -t * 70 + (rnd() - 0.5) * 10;
      const fy = y2 + t * 80 * Math.cos(ang) * 0.9 - 20;
      fluff += `<ellipse cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="${(5 + rnd() * 9).toFixed(1)}" ry="${(14 + rnd() * 14).toFixed(1)}" transform="rotate(${((ang * 180) / Math.PI + (rnd() - 0.5) * 30).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)})"/>`;
    }
    plumes.push(fluff);
  }
  let heads = "";
  for (let i = 0; i < 9; i++) {
    const a = -1.1 + i * 0.27 + (rnd() - 0.5) * 0.1;
    const len = 190 + rnd() * 90;
    const x = 155 + Math.sin(a) * len;
    const y = 370 - Math.cos(a) * len;
    heads += `<path d="M155 372 Q${(155 + Math.sin(a) * len * 0.5 + (rnd() - 0.5) * 20).toFixed(1)} ${(370 - Math.cos(a) * len * 0.55).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#7c6a4d" stroke-width="1.3" fill="none"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4 + rnd() * 3).toFixed(1)}" ry="${(7 + rnd() * 4).toFixed(1)}" fill="${i % 3 ? "#e9dcc2" : "#c8a77a"}" transform="rotate(${((a * 180) / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return `<svg viewBox="0 0 310 500" aria-hidden="true"><defs>
<radialGradient id="ddv" cx=".36" cy=".38" r=".75"><stop offset="0" stop-color="#fbf6ee"/><stop offset=".55" stop-color="#e8ddcd"/><stop offset="1" stop-color="#b9a990"/></radialGradient>
<linearGradient id="ddrim" x1="0" x2="1"><stop offset="0" stop-color="${alpha(p.sky, 0)}"/><stop offset=".88" stop-color="${alpha(p.sky, 0)}"/><stop offset="1" stop-color="${alpha(p.sky0, 0.55)}"/></linearGradient>
<filter id="ddgrain"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .25  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="ddsoft"><feGaussianBlur stdDeviation="1.4"/></filter>
</defs>
<g filter="url(#ddsoft)" fill="#f3ead8" opacity=".92">${plumes.join("")}</g>
${stems}${heads}
<path id="ddvase" d="M128 352 C126 336 132 326 140 322 L170 322 C178 326 184 336 182 352 C226 372 246 410 236 446 C228 476 196 492 155 492 C114 492 82 476 74 446 C64 410 84 372 128 352Z" fill="url(#ddv)"/>
<path d="M128 352 C126 336 132 326 140 322 L170 322 C178 326 184 336 182 352 C226 372 246 410 236 446 C228 476 196 492 155 492 C114 492 82 476 74 446 C64 410 84 372 128 352Z" fill="url(#ddrim)"/>
<path d="M128 352 C126 336 132 326 140 322 L170 322 C178 326 184 336 182 352 C226 372 246 410 236 446 C228 476 196 492 155 492 C114 492 82 476 74 446 C64 410 84 372 128 352Z" filter="url(#ddgrain)" fill="#000"/>
<ellipse cx="155" cy="323" rx="15" ry="3.2" fill="#8d7c63"/>
<path d="M100 398 C108 380 122 372 134 368" stroke="#fffdf8" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7" filter="url(#ddsoft)"/>
</svg>`;
}

function letters(word: string, cls: string, front: number): string {
  return Array.from(word)
    .map((ch, i) => `<span class="l${i === front ? " f" : ""}" style="--i:${i}"><span style="transition-delay:${(0.08 + i * 0.07).toFixed(2)}s">${ch === " " ? "&nbsp;" : esc(ch)}</span></span>`)
    .join("")
    .replace(/^/, "")
    .concat(cls ? "" : "");
}

export function markup(o: Opts): string {
  const p = palette(o);
  const word = o.word || " ";
  const n = Array.from(word).length;
  const front = Math.min(n - 1, Math.max(1, Math.round(n * 0.62)));
  const img = safeUrl(o.imageUrl);
  const subject = img ? `<img src="${esc(img)}" alt="${esc(o.imageAlt)}" decoding="async"/>` : stillLife(p);
  return `<div class="dl-dd" style="--sky0:${p.sky0};--sky:${p.sky};--sky2:${p.sky2};--ink:${p.ink};--ink2:${p.ink2};--rule:${p.rule};--coral:${p.coral};--coralA:${p.coralA};--onCoral:${p.onCoral}" data-front="${front}">
<style>${CSS}</style>
<canvas class="dd-cl dd-c1" aria-hidden="true"></canvas>
<div class="dd-grid" aria-hidden="true"></div>
<h1 class="dd-word dd-back">${letters(word, "", -1)}</h1>
<div class="dd-subject"${img ? "" : ` role="img" aria-label="A still life: a matte ceramic vase holding dried pampas plumes and seed heads"`}><div class="in"><div class="dd-shadow"></div>${subject}</div></div>
<div class="dd-word dd-front" aria-hidden="true">${letters(word, "", front)}</div>
<canvas class="dd-cl dd-c2" aria-hidden="true"></canvas>
<a class="dd-brand dd-fade" href="#">${esc(o.brand)}</a>
<p class="dd-micro dd-tl dd-fade"><b>Issue 07</b><br>Spring / Summer 2027</p>
<p class="dd-micro dd-tm dd-fade"><b>The soft season</b><br>Twelve looks, one long afternoon</p>
<p class="dd-micro dd-tr dd-fade"><b>Lookbook</b><br>Shot on a rooftop, no wind</p>
<p class="dd-micro dd-bl dd-fade">38°42′N 9°08′W<br><b>Fictional sample brand</b></p>
<p class="dd-micro dd-br dd-fade">01 / 12<br><b>Scroll for the edit</b></p>
<a class="dd-badge dd-fade" href="#" aria-label="View the lookbook"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="ddcirc" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0"/></defs><text><textPath href="#ddcirc">VIEW THE LOOKBOOK · SOFT SEASON · 2027 ·</textPath></text></svg><svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>
<a class="dd-cta dd-fade" href="#">Shop the edit<i aria-hidden="true"></i></a>
</div>`;
}

/** Paints a layer of soft, textured cumulus. */
function paintClouds(cv: HTMLCanvasElement, seed: number, count: number, tint: string, maxDpr: number): void {
  const { w, h, k } = sizeCanvas(cv, maxDpr);
  const g = cv.getContext("2d");
  if (!g) return;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  const rnd = seeded(seed);
  for (let c = 0; c < count; c++) {
    const cx = rnd() * w;
    const cy = h * (0.08 + rnd() * 0.75);
    const scale = (0.6 + rnd() * 0.9) * Math.min(w, 1600) / 1600;
    const puffs = 22 + Math.floor(rnd() * 18);
    for (let i = 0; i < puffs; i++) {
      const px = cx + (rnd() - 0.5) * 420 * scale;
      const py = cy + (rnd() - 0.65) * 90 * scale;
      const r = (36 + rnd() * 70) * scale;
      const gr = g.createRadialGradient(px - r * 0.2, py - r * 0.35, 0, px, py, r);
      gr.addColorStop(0, "rgba(255,255,255,.7)");
      gr.addColorStop(0.45, alpha(tint, 0.38));
      gr.addColorStop(1, alpha(tint, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
  }
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-dd");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const motion = reduced ? 0 : o.motion;
  const p = palette(o);
  const L = listeners();
  addGrain(el, 0.07, 23);
  if (reduced) el.classList.add("still");
  const back = el.querySelector<HTMLElement>(".dd-back");
  const front = el.querySelector<HTMLElement>(".dd-front");
  const subject = el.querySelector<HTMLElement>(".dd-subject");
  const c1 = el.querySelector<HTMLCanvasElement>(".dd-c1");
  const c2 = el.querySelector<HTMLCanvasElement>(".dd-c2");
  const maxDpr = o.card ? 1 : 1.5;

  // Stand the subject in the gap before the front letter.
  const place = () => {
    if (!back || !subject) return;
    const idx = Number(el.dataset.front || "1");
    const spans = back.querySelectorAll<HTMLElement>(".l");
    const a = spans[idx - 1];
    const b = spans[idx];
    if (!a || !b) return;
    const x = (a.offsetLeft + a.offsetWidth * 0.55 + b.offsetLeft + b.offsetWidth * 0.15) / 2;
    subject.style.setProperty("--vx", `${x + back.offsetLeft}px`);
  };
  const paint = () => {
    if (c1) paintClouds(c1, 3, 7, mixHex(p.sky0, "#ffffff", 0.4), maxDpr);
    if (c2) paintClouds(c2, 8, 3, "#ffffff", maxDpr);
    place();
  };
  const ro = new ResizeObserver(paint);
  ro.observe(el);
  paint();
  if (document.fonts?.ready) void document.fonts.ready.then(place);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
  });
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        pointer.tx = Math.sin(time * 0.5) * 0.8;
        pointer.ty = Math.sin(time * 0.37) * 0.4;
      }
      const k = 1 - Math.exp(-dt * 3.2);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      const m = motion;
      const drift = (time * 6 * m) % 200;
      if (c1) c1.style.transform = `translate3d(${(Math.sin(time * 0.02) * 40 + pointer.x * -6) * m}px, ${pointer.y * -4 * m}px, 0)`;
      if (c2) c2.style.transform = `translate3d(${(drift - 100 + pointer.x * -30) * m}px, ${pointer.y * -10 * m}px, 0)`;
      if (back) back.style.translate = `${pointer.x * -8 * m}px ${pointer.y * -5 * m}px`;
      if (subject) subject.style.translate = `${pointer.x * 10 * m}px ${pointer.y * 6 * m}px`;
      if (front) front.style.translate = `${pointer.x * -8 * m}px ${pointer.y * -5 * m}px`;
    },
    reduced,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    ro.disconnect();
    L.off();
  };
}
