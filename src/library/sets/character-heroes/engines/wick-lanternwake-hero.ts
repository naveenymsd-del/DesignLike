/**
 * Lanternwake: a launch hero for a fictional cosy dark-fantasy game. A Blender
 * film loops behind the page: Wick, a chibi lantern spirit with a mended
 * porcelain mask, floats over a frozen field while its cloak hem breaks into
 * drifting shards. In front: a canvas of near snow with depth and parallax,
 * and a lantern-light that follows the pointer. The copy sits on the pale
 * side of the frame; "Meet Wick" opens a small character card.
 */
import { addGrain, alpha, esc, frameLoop, listeners, mixHex, onColor, prefersReducedMotion, seeded, sizeCanvas, spring, videoTag, wireMedia } from "./_kit";

export interface Opts {
  title: string;
  tagline: string;
  studio: string;
  glow: string;
  cta: string;
  snow: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

const SERIF = `"Cormorant Garamond", "Cormorant", "Iowan Old Style", "Palatino Linotype", Georgia, serif`;
const SANS = `"Inter Tight", var(--font-geist, "Helvetica Neue"), "Segoe UI", system-ui, sans-serif`;

const R = ".dl-lw";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;font-family:${SANS};color:#14222a;background:#dfe6ec;-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .lw-film{position:absolute;inset:0;z-index:0;background:radial-gradient(40% 55% at 64% 48%,#f4f7f9,transparent 70%),linear-gradient(180deg,#cfd8e0 0%,#e7ecf0 52%,#f6f8f9 70%,#e9eef1 100%)}
${R} .lw-film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 50%}
${R} .lw-film svg{position:absolute;left:58%;bottom:12%;height:66%;opacity:0}
${R} .lw-film.is-fb svg{opacity:1}
${R} .lw-scrim{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,rgba(236,241,245,.92) 0%,rgba(236,241,245,.72) 30%,rgba(236,241,245,0) 54%)}
${R} .lw-snow{position:absolute;inset:0;z-index:2;width:100%;height:100%;pointer-events:none}
${R} .lw-light{position:absolute;z-index:2;left:0;top:0;width:44cqmax;height:44cqmax;margin:-22cqmax 0 0 -22cqmax;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,var(--glowA),transparent);mix-blend-mode:soft-light;opacity:0;transition:opacity .6s}
${R}.lit .lw-light{opacity:1}
${R} .lw-nav{position:absolute;z-index:5;left:clamp(18px,4cqi,60px);right:clamp(18px,4cqi,60px);top:clamp(16px,3.4cqh,34px);display:flex;align-items:center;gap:30px}
${R} .lw-studio{display:inline-flex;align-items:center;gap:10px;font:600 15px/1 ${SANS};letter-spacing:-.01em}
${R} .lw-studio svg{width:28px;height:28px}
${R} .lw-links{display:flex;gap:26px;margin-left:auto}
${R} .lw-links a{font:500 14px/1 ${SANS};color:#36474f;padding:6px 0;background:linear-gradient(currentColor,currentColor) 0 100%/0 1.5px no-repeat;transition:background-size .45s cubic-bezier(.2,.8,.2,1),color .3s}
${R} .lw-links a:hover{color:#0d181d;background-size:100% 1.5px}
${R} .lw-play{padding:10px 16px;border-radius:999px;border:1px solid rgba(20,34,42,.22);font:550 13.5px/1 ${SANS};transition:background .3s,color .3s,border-color .3s}
${R} .lw-play:hover{background:#14222a;color:#eef3f6;border-color:#14222a}
${R} .lw-copy{position:absolute;z-index:4;left:clamp(20px,6cqi,96px);top:50%;transform:translateY(-46%);width:min(520px,44cqi)}
${R} .lw-kicker{display:inline-flex;align-items:center;gap:10px;margin:0 0 18px;font:550 13.5px/1 ${SANS};color:#3c4e57}
${R} .lw-kicker i{width:22px;height:1px;background:currentColor}
${R} .lw-title{margin:0;font:600 clamp(58px,8.6cqi,140px)/.86 ${SERIF};letter-spacing:-.03em;color:#101c22}
${R} .lw-title span{display:inline-block;opacity:0;transform:translateY(.25em) rotate(2deg);filter:blur(8px);transition:opacity 1s ease,transform 1.4s cubic-bezier(.16,1,.3,1),filter 1.2s ease;transition-delay:var(--d)}
${R}.is-in .lw-title span{opacity:1;transform:none;filter:none}
${R} .lw-title em{font-style:italic;font-weight:500;color:var(--glowInk)}
${R} .lw-tag{margin:22px 0 0;max-width:34ch;font:420 clamp(16px,1.35cqi,19px)/1.55 ${SANS};color:#2b3b43;text-wrap:pretty;opacity:0;transition:opacity 1s ease .9s}
${R}.is-in .lw-tag{opacity:1}
${R} .lw-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px;opacity:0;transform:translateY(10px);transition:opacity .9s ease 1.1s,transform 1.1s cubic-bezier(.2,.9,.25,1.2) 1.1s}
${R}.is-in .lw-actions{opacity:1;transform:none}
${R} .lw-btn{position:relative;display:inline-flex;align-items:center;gap:10px;height:50px;padding:0 24px;border-radius:999px;border:0;cursor:pointer;font:600 15px/1 ${SANS};overflow:hidden;transition:transform .45s cubic-bezier(.2,.9,.25,1.5),box-shadow .4s}
${R} .lw-btn svg{width:17px;height:17px;flex:none}
${R} .lw-wish{background:#101c22;color:#f1f5f7;box-shadow:0 18px 40px -20px rgba(10,24,30,.7)}
${R} .lw-wish::before{content:"";position:absolute;inset:0;background:radial-gradient(120px 60px at var(--mx,50%) 120%,var(--glowA),transparent 70%);opacity:0;transition:opacity .4s}
${R} .lw-wish:hover::before{opacity:1}
${R} .lw-wish>*{position:relative}
${R} .lw-wish[aria-pressed=true]{background:var(--glow);color:var(--glowOn)}
${R} .lw-btn:hover{transform:translateY(-2px)}
${R} .lw-meet{background:rgba(255,255,255,.55);color:#101c22;border:1px solid rgba(16,28,34,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
${R} .lw-meet:hover{background:#fff}
${R} .lw-meta{display:flex;gap:22px;margin:34px 0 0;padding:0;list-style:none;font:500 13px/1.3 ${SANS};color:#43555e;opacity:0;transition:opacity 1s ease 1.4s}
${R}.is-in .lw-meta{opacity:1}
${R} .lw-meta b{display:block;font:600 15px/1.2 ${SANS};color:#101c22}
${R} .lw-card{position:absolute;z-index:6;right:clamp(16px,4cqi,64px);top:50%;width:min(330px,30cqi);padding:22px;border-radius:24px;background:rgba(16,28,34,.9);color:#e8eff2;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 40px 80px -40px rgba(6,16,20,.8);transform:translate(16px,-50%) scale(.97);opacity:0;visibility:hidden;transition:opacity .35s ease,transform .6s cubic-bezier(.2,1.2,.3,1),visibility 0s .35s}
${R}.card-open .lw-card{opacity:1;visibility:visible;transform:translate(0,-50%);transition:opacity .35s ease,transform .6s cubic-bezier(.2,1.2,.3,1),visibility 0s}
${R} .lw-card h2{margin:0;font:600 34px/1 ${SERIF};letter-spacing:-.02em}
${R} .lw-card .role{margin:6px 0 16px;font:500 13px/1.3 ${SANS};color:var(--glow)}
${R} .lw-card p{margin:0 0 16px;font:420 14px/1.55 ${SANS};color:#c3d0d6}
${R} .lw-card dl{display:grid;gap:10px;margin:0}
${R} .lw-card dl div{display:grid;grid-template-columns:76px 1fr 28px;align-items:center;gap:10px;font:500 12.5px/1 ${SANS};color:#c3d0d6}
${R} .lw-card dd{margin:0;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
${R} .lw-card dd i{display:block;height:100%;width:var(--v);border-radius:3px;background:linear-gradient(90deg,var(--glowDeep),var(--glow));transform-origin:left;transform:scaleX(0);transition:transform 1s cubic-bezier(.2,.9,.2,1) .2s}
${R}.card-open .lw-card dd i{transform:none}
${R} .lw-card .n{text-align:right;color:#fff}
${R} .lw-close{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .3s,transform .4s cubic-bezier(.2,.9,.25,1.5)}
${R} .lw-close:hover{background:rgba(255,255,255,.18);transform:rotate(90deg)}
${R} .lw-close svg{width:14px;height:14px}
${R} .lw-sample{position:absolute;z-index:4;right:clamp(16px,3cqi,40px);bottom:12px;margin:0;padding:5px 9px;border-radius:999px;background:rgba(240,244,247,.82);font:450 11px/1 ${SANS};color:#3d4d55}
${R} :focus-visible{outline:2px solid #101c22;outline-offset:3px}
${R} .lw-card :focus-visible{outline-color:var(--glow)}
${R}.still .lw-title span,${R}.still .lw-tag,${R}.still .lw-actions,${R}.still .lw-meta,${R}.still .lw-card,${R}.still .lw-card dd i{transition:none}
${R}.still .lw-title span{opacity:1;transform:none;filter:none}
${R}.still .lw-tag,${R}.still .lw-actions,${R}.still .lw-meta{opacity:1;transform:none}
@container (max-width:900px){
  ${R} .lw-links{display:none}
  ${R} .lw-play{margin-left:auto}
  ${R} .lw-copy{width:min(460px,52cqi)}
}
@container (max-width:640px){
  ${R} .lw-film video{inset:0 0 auto 0;height:66cqh;object-position:64% 50%;-webkit-mask-image:linear-gradient(180deg,#000 70%,transparent);mask-image:linear-gradient(180deg,#000 70%,transparent)}
  ${R} .lw-film svg{left:50%;bottom:auto;top:13%;height:44%;transform:translateX(-50%)}
  ${R} .lw-scrim{background:linear-gradient(0deg,rgba(236,241,245,.97) 0%,rgba(236,241,245,.9) 40%,rgba(236,241,245,0) 62%)}
  ${R} .lw-copy{left:20px;right:20px;top:auto;bottom:34px;transform:none;width:auto}
  ${R} .lw-title{font-size:17cqi}
  ${R} .lw-tag{margin-top:14px;font-size:15px}
  ${R} .lw-actions{margin-top:20px}
  ${R} .lw-btn{height:46px;padding:0 18px;font-size:14px}
  ${R} .lw-meta{display:none}
  ${R} .lw-card{left:16px;right:16px;top:auto;bottom:16px;width:auto;transform:translateY(16px)}
  ${R}.card-open .lw-card{transform:none}
  ${R} .lw-sample{bottom:8px}
}
`;

/** A soft hooded silhouette, shown only if the film fails to load. */
function silhouette(): string {
  return `<svg viewBox="0 0 300 380" aria-hidden="true"><defs><radialGradient id="lw-e" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bff8e0"/><stop offset="1" stop-color="#bff8e0" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="150" cy="362" rx="96" ry="12" fill="rgba(30,50,60,.16)"/>
<path d="M96 52 70 6M204 52l26-46M78 22l-20 2M222 22l20 2" stroke="#d9cfbf" stroke-width="10" stroke-linecap="round"/>
<path d="M150 30c-74 0-112 52-112 112 0 34 14 60 34 76l-30 112 28-14 22 18 24-16 34 18 34-18 24 16 22-18 28 14-30-112c20-16 34-42 34-76 0-60-38-112-112-112z" fill="#1b2d34"/>
<ellipse cx="150" cy="148" rx="62" ry="66" fill="#0a1216"/><path d="M150 96c-34 0-50 26-50 54 0 34 24 60 50 72 26-12 50-38 50-72 0-28-16-54-50-54z" fill="#e8e1d5"/>
<circle cx="128" cy="150" r="16" fill="url(#lw-e)"/><circle cx="172" cy="150" r="16" fill="url(#lw-e)"/><ellipse cx="128" cy="150" rx="8" ry="5" fill="#7cf2c8"/><ellipse cx="172" cy="150" rx="8" ry="5" fill="#7cf2c8"/>
<path d="M156 100l-6 22 10 16-8 22 14 18" fill="none" stroke="#d9a04b" stroke-width="3"/></svg>`;
}

function palette(glow: string) {
  return { glow, glowA: alpha(glow, 0.55), glowInk: mixHex(glow, "#0a2a22", 0.62), glowDeep: mixHex(glow, "#0b3a30", 0.5), glowOn: onColor(glow) };
}

/** Title words fade in one by one; any part wrapped in *stars* is set in italic. */
function title(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => {
      const t = esc(w).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\*/g, "");
      return `<span style="--d:${(0.2 + i * 0.12).toFixed(2)}s">${t}</span>`;
    })
    .join(" ");
}

const HEART = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 15.2S2.5 11.3 2.5 6.6A3.3 3.3 0 0 1 9 5.4a3.3 3.3 0 0 1 6.5 1.2C15.5 11.3 9 15.2 9 15.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const HEART_ON = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 15.2S2.5 11.3 2.5 6.6A3.3 3.3 0 0 1 9 5.4a3.3 3.3 0 0 1 6.5 1.2C15.5 11.3 9 15.2 9 15.2z" fill="currentColor"/></svg>';
const SPARK = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.5c.6 3.4 2.6 5.4 6 6-3.4.6-5.4 2.6-6 6-.6-3.4-2.6-5.4-6-6 3.4-.6 5.4-2.6 6-6z" fill="currentColor"/></svg>';

export function markup(o: Opts): string {
  const p = palette(o.glow);
  const studio = o.studio.trim() || "Quietfall";
  return `<div class="dl-lw" style="--glow:${p.glow};--glowA:${p.glowA};--glowInk:${p.glowInk};--glowDeep:${p.glowDeep};--glowOn:${p.glowOn}">
<style>${CSS}</style>
<div class="lw-film" data-fb>${silhouette()}${videoTag(o.assetBase, "wick", false, "", "")}</div>
<div class="lw-scrim" aria-hidden="true"></div>
<canvas class="lw-snow" aria-hidden="true"></canvas>
<div class="lw-light" aria-hidden="true"></div>
<header class="lw-nav">
<a class="lw-studio" href="#" aria-label="${esc(studio)}, home"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 2c5 6 9 9 9 14a9 9 0 0 1-18 0c0-5 4-8 9-14z" fill="#101c22"/><path d="M14 12c2 2.6 3.6 4 3.6 6a3.6 3.6 0 0 1-7.2 0c0-2 1.6-3.4 3.6-6z" fill="${p.glow}"/></svg>${esc(studio)}</a>
<nav class="lw-links" aria-label="Primary"><a href="#game">The game</a><a href="#world">The world</a><a href="#journal">Dev journal</a><a href="#press">Press kit</a></nav>
<a class="lw-play" href="#playtest">Join the playtest</a>
</header>
<div class="lw-copy">
<p class="lw-kicker"><i aria-hidden="true"></i>A ${esc(studio)} game, early access this winter</p>
<h1 class="lw-title">${title(o.title)}</h1>
<p class="lw-tag">${esc(o.tagline)}</p>
<div class="lw-actions">
<button class="lw-btn lw-wish" type="button" aria-pressed="false">${HEART}<span>${esc(o.cta)}</span></button>
<button class="lw-btn lw-meet" type="button" aria-expanded="false" aria-controls="lw-card">${SPARK}<span>Meet Wick</span></button>
</div>
<ul class="lw-meta"><li><b>Winter 2027</b>PC and consoles</li><li><b>12 to 15 hours</b>hand-drawn routes</li><li><b>Solo or co-op</b>couch friendly</li></ul>
</div>
<aside class="lw-card" id="lw-card" aria-label="Wick, character card">
<button class="lw-close" type="button" aria-label="Close the character card"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
<h2>Wick</h2>
<p class="role">Lantern spirit, keeper of the last ember</p>
<p>Wick wore a porcelain mask until the cold cracked it, then mended the seam with gold. Its cloak sheds a little of itself with every step, so it walks quickly.</p>
<dl>
<div><dt>Warmth</dt><dd style="--v:88%"><i></i></dd><span class="n">88</span></div>
<div><dt>Courage</dt><dd style="--v:61%"><i></i></dd><span class="n">61</span></div>
<div><dt>Patience</dt><dd style="--v:94%"><i></i></dd><span class="n">94</span></div>
</dl>
</aside>
<p class="lw-sample">Sample game, fictional studio</p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-lw");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const offMedia = wireMedia(el, reduced);
  const grain = addGrain(el, 0.025, 19);
  const canvas = el.querySelector<HTMLCanvasElement>(".lw-snow");
  const light = el.querySelector<HTMLElement>(".lw-light");
  const wish = el.querySelector<HTMLButtonElement>(".lw-wish");
  const meet = el.querySelector<HTMLButtonElement>(".lw-meet");
  const close = el.querySelector<HTMLButtonElement>(".lw-close");
  const ctx = canvas?.getContext("2d") ?? null;

  // Wishlist toggles for real (state + label), the character card opens and closes.
  if (wish) {
    L.on(wish, "click", () => {
      const on = wish.getAttribute("aria-pressed") !== "true";
      wish.setAttribute("aria-pressed", String(on));
      wish.innerHTML = `${on ? HEART_ON : HEART}<span>${on ? "On your wishlist" : esc(o.cta)}</span>`;
    });
    L.on(wish, "pointermove", (e: PointerEvent) => {
      const r = wish.getBoundingClientRect();
      wish.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    });
  }
  const setCard = (open: boolean, focus: boolean) => {
    el.classList.toggle("card-open", open);
    meet?.setAttribute("aria-expanded", String(open));
    if (focus) (open ? close : meet)?.focus();
  };
  if (meet) L.on(meet, "click", () => setCard(!el.classList.contains("card-open"), true));
  if (close) L.on(close, "click", () => setCard(false, true));
  L.on(el, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape" && el.classList.contains("card-open")) setCard(false, true);
  });
  L.on(el, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest?.("a[href^='#']")) e.preventDefault();
  });

  // Snow in three depth layers; nearer flakes are bigger, blurrier and move more with the pointer.
  const rnd = seeded(41);
  const count = Math.round(140 * Math.max(0, o.snow));
  const flakes = Array.from({ length: count }, () => {
    const z = rnd();
    return { x: rnd(), y: rnd(), z, r: 0.6 + z * z * 3.6, s: 0.02 + z * 0.06, w: rnd() * 6.28, a: 0.35 + z * 0.5 };
  });
  const px = spring(0, 40, 11);
  const py = spring(0, 40, 11);
  const lx = spring(0.62, 60, 13);
  const ly = spring(0.42, 60, 13);
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    px.target = nx * 2 - 1;
    py.target = ny * 2 - 1;
    lx.target = nx;
    ly.target = ny;
    el.classList.add("lit");
  });
  L.on(el, "pointerleave", () => {
    px.target = py.target = 0;
    el.classList.remove("lit");
  });
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        px.target = Math.sin(time * 0.4) * 0.6;
        lx.target = 0.6 + Math.sin(time * 0.5) * 0.12;
        ly.target = 0.45 + Math.cos(time * 0.4) * 0.08;
        el.classList.add("lit");
      }
      px.step(dt);
      py.step(dt);
      lx.step(dt);
      ly.step(dt);
      if (light) light.style.transform = `translate(${lx.x * el.offsetWidth}px,${ly.x * el.offsetHeight}px)`;
      if (!ctx || !canvas) return;
      const { w, h, k } = sizeCanvas(canvas, 1.5);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        if (!reduced) {
          f.y += f.s * dt * (0.6 + f.z);
          f.w += dt * (0.6 + f.z);
          if (f.y > 1.05) {
            f.y -= 1.1;
            f.x = rnd();
          }
        }
        const x = (((f.x + Math.sin(f.w) * 0.01 - px.x * f.z * 0.03) % 1) + 1) % 1;
        const y = f.y - py.x * f.z * 0.02;
        ctx.globalAlpha = f.a;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x * w, y * h, f.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    reduced,
    0,
  );
  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    L.off();
    offMedia();
    grain.remove();
  };
}
