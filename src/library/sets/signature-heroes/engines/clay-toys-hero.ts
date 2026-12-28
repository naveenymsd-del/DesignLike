/**
 * Clay toys: a playful product hero for a kids' music app. Five chunky
 * plasticine toys (a drum, a blob buddy, a star, a xylophone and a heart) sit
 * on a soft studio sweep, lit with a key light and squashy contact shadows,
 * all in SVG and CSS. Every toy is a real button: hover leans it toward you,
 * press squashes it flat and it springs back with a wobble and a little sound.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion } from "./_kit";

export interface Opts {
  headline: string;
  brand: string;
  cta: string;
  palette: string;
  sound: boolean;
  squish: number;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  top: string;
  low: string;
  ink: string;
  muted: string;
  btn: string;
  btnText: string;
  clays: [string, string, string, string, string];
}

const PALETTES: Record<string, Palette> = {
  peach: { top: "#ffeadd", low: "#f8cdb7", ink: "#2b2233", muted: "#55485d", btn: "#2b2233", btnText: "#fff6ee", clays: ["#f2694b", "#7fd1b9", "#ffd166", "#7cb8f2", "#f7a1c4"] },
  mint: { top: "#e5f5ec", low: "#bfe3cf", ink: "#173328", muted: "#3c5a4c", btn: "#173328", btnText: "#effaf4", clays: ["#ff8a5b", "#ffffff", "#ffcf4d", "#5aa9e6", "#ff9fb2"] },
  night: { top: "#2a2540", low: "#17142a", ink: "#fff4e8", muted: "#d9cfe0", btn: "#ffd166", btnText: "#1d1830", clays: ["#ff7a59", "#6fe0c0", "#ffd166", "#74b4ff", "#ff9cc8"] },
};

const DISPLAY = `"Baloo 2", "Arial Rounded MT Bold", "Segoe UI Black", system-ui, sans-serif`;
const SANS = `"Nunito", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-cy";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(120% 80% at 70% 20%,var(--top),var(--low));color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .cy-floor{position:absolute;left:-10%;right:-10%;bottom:-30cqh;height:62cqh;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.35),transparent);pointer-events:none}
${R} .cy-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:28px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .cy-brand{display:inline-flex;align-items:center;gap:10px;font:800 26px/1 ${DISPLAY};letter-spacing:-.02em}
${R} .cy-brand i{width:26px;height:26px;border-radius:50% 50% 46% 54%/55% 48% 52% 45%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),var(--c0);box-shadow:inset -3px -4px 6px rgba(0,0,0,.18)}
${R} .cy-links{display:flex;gap:8px;margin-left:auto;font:700 15px/1 ${SANS}}
${R} .cy-links a{padding:10px 14px;border-radius:999px;transition:background .3s,transform .4s cubic-bezier(.3,1.8,.5,1)}
${R} .cy-links a:hover{background:rgba(255,255,255,.55);transform:scale(1.06)}
${R} .cy-copy{position:absolute;z-index:5;left:clamp(20px,5cqi,80px);top:50%;transform:translateY(-54%);max-width:min(520px,40cqi)}
${R} h1{margin:0;font:800 clamp(44px,5.6cqi,92px)/.95 ${DISPLAY};letter-spacing:-.03em;text-wrap:balance;text-shadow:0 1px 0 rgba(255,255,255,.4),0 3px 0 rgba(0,0,0,.06)}
${R} .cy-sub{margin:20px 0 0;max-width:36ch;font:500 clamp(16px,1.25cqi,19px)/1.55 ${SANS};color:var(--muted);text-wrap:pretty}
${R} .cy-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:14px 16px;margin-top:30px}
${R} .cy-btn{display:inline-flex;align-items:center;gap:10px;padding:17px 26px;border-radius:22px;background:var(--btn);color:var(--btnText);font:800 17px/1 ${SANS};box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.18),0 10px 20px -10px rgba(0,0,0,.4);transition:transform .45s cubic-bezier(.3,1.8,.5,1),box-shadow .3s}
${R} .cy-btn:hover{transform:translateY(-3px) scale(1.03)}
${R} .cy-btn:active{transform:scale(1.08,.88);box-shadow:inset 0 -2px 0 rgba(0,0,0,.25),0 4px 10px -6px rgba(0,0,0,.4);transition-duration:.08s}
${R} .cy-ghost{display:inline-flex;align-items:center;gap:8px;padding:15px 20px;border-radius:22px;background:rgba(255,255,255,.6);color:var(--ink);font:800 16px/1 ${SANS};box-shadow:inset 0 -4px 0 rgba(0,0,0,.08);transition:transform .45s cubic-bezier(.3,1.8,.5,1)}
${R} .cy-ghost:hover{transform:translateY(-3px) rotate(-1.5deg)}
${R} .cy-ghost:active{transform:scale(1.06,.9)}
${R} .cy-stage{position:absolute;z-index:3;right:clamp(10px,3cqi,60px);top:50%;width:min(56cqi,100cqh);aspect-ratio:1.25;transform:translateY(-44%)}
${R} .cy-toy{position:absolute;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transform-origin:50% 92%;will-change:transform}
${R} .cy-toy svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
${R} .cy-toy:focus-visible{outline:none}
${R} .cy-toy:focus-visible .ring{opacity:1}
${R} .cy-toy .ring{opacity:0;transition:opacity .2s}
${R} .cy-shadow{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(60,20,10,.3),transparent);pointer-events:none;will-change:transform}
${R}.night .cy-shadow{background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent)}
${R} .cy-sound{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 16px;border:0;border-radius:999px;background:rgba(255,255,255,.55);color:var(--ink);font:700 14px/1 ${SANS};cursor:pointer;transition:transform .4s cubic-bezier(.3,1.8,.5,1)}
${R}.night .cy-sound,${R}.night .cy-ghost{background:rgba(255,255,255,.12)}
${R} .cy-sound:hover{transform:scale(1.05)}
${R} .cy-sound svg{width:18px;height:18px}
${R} .cy-sound .off{display:none}${R} .cy-sound[aria-pressed="false"] .on{display:none}${R} .cy-sound[aria-pressed="false"] .off{display:block}
${R} .cy-tools{position:absolute;z-index:6;right:clamp(20px,4cqi,56px);bottom:clamp(18px,3.6cqh,34px);display:flex;align-items:center;gap:14px}
${R} .cy-hint{margin:0;font:600 13px/1 ${SANS};color:var(--muted)}
${R} .cy-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:3px solid var(--ink);outline-offset:4px;border-radius:22px}
${R} .blink{animation:cy-blink 4.6s infinite}
@keyframes cy-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
${R}.still .blink{animation:none}
@container (max-width:760px){
  ${R} .cy-links{display:none}
  ${R} .cy-copy{top:78px;transform:none;right:20px;max-width:none}
  ${R} h1{font-size:clamp(40px,11.6cqi,56px)}
  ${R} .cy-sub{font-size:16px;margin-top:12px}
  ${R} .cy-ctas{margin-top:20px}
  ${R} .cy-stage{top:auto;bottom:70px;right:50%;width:min(104cqi,52cqh);transform:translateX(50%)}
  ${R} .cy-hint{display:none}
  ${R} .cy-tools{left:20px;right:20px;justify-content:center}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.peach;
}

/** Clay shading for any shape: a soft core shadow on the lower right and a broad highlight on the upper left, clipped inside the shape. */
function clay(id: string, shape: string, fill: string): string {
  return `<defs><clipPath id="${id}c">${shape}</clipPath><filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><filter id="${id}s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<g>${shape.replace("<path ", `<path fill="${fill}" `).replace("<ellipse ", `<ellipse fill="${fill}" `).replace("<rect ", `<rect fill="${fill}" `)}</g>
<g clip-path="url(#${id}c)"><g filter="url(#${id}b)" transform="translate(9 11)" opacity=".38">${shape.replace(/<(path|ellipse|rect) /, '<$1 fill="none" stroke="#000" stroke-width="16" ')}</g><g filter="url(#${id}b)" transform="translate(-10 -12)" opacity=".5">${shape.replace(/<(path|ellipse|rect) /, '<$1 fill="none" stroke="#fff" stroke-width="12" ')}</g><g filter="url(#${id}s)" opacity=".55">${shape.replace(/<(path|ellipse|rect) /, '<$1 fill="none" stroke="#fff" stroke-width="3" transform="translate(-4 -5)" ')}</g></g>`;
}

interface ToyDef {
  name: string;
  label: string;
  note: number;
  /** x, y (% of stage, bottom centre), width (% of stage width) */
  at: [number, number, number];
  svg: (c: string[], id: string) => string;
  vb: string;
}

const TOYS: ToyDef[] = [
  {
    name: "drum",
    label: "Squish the drum",
    note: 0,
    at: [24, 92, 30],
    vb: "0 0 200 190",
    svg: (c, id) =>
      `${clay(`${id}a`, `<path d="M20 70 C 20 40 180 40 180 70 L 176 150 C 176 186 24 186 24 150 Z"/>`, c[0])}${clay(`${id}b`, `<ellipse cx="100" cy="68" rx="80" ry="26"/>`, "#fff4ea")}<path d="M28 110 L52 140 L76 110 L100 140 L124 110 L148 140 L172 110" fill="none" stroke="#fff4ea" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><ellipse cx="74" cy="60" rx="22" ry="6" fill="#fff" opacity=".55"/>`,
  },
  {
    name: "blob",
    label: "Squish the blob buddy",
    note: 2,
    at: [56, 90, 34],
    vb: "0 0 200 200",
    svg: (c, id) =>
      `${clay(`${id}a`, `<path d="M100 18 C 160 16 190 70 186 120 C 182 168 146 190 100 190 C 52 190 14 168 14 118 C 14 66 44 20 100 18 Z"/>`, c[1])}<g class="blink" style="transform-origin:100px 96px"><ellipse cx="74" cy="96" rx="10" ry="14" fill="#2b2233"/><ellipse cx="126" cy="96" rx="10" ry="14" fill="#2b2233"/><circle cx="77" cy="90" r="3.5" fill="#fff"/><circle cx="129" cy="90" r="3.5" fill="#fff"/></g><path d="M84 128 Q100 142 116 128" fill="none" stroke="#2b2233" stroke-width="6" stroke-linecap="round"/><ellipse cx="56" cy="122" rx="11" ry="7" fill="${c[4]}" opacity=".7"/><ellipse cx="144" cy="122" rx="11" ry="7" fill="${c[4]}" opacity=".7"/>`,
  },
  {
    name: "star",
    label: "Squish the star",
    note: 4,
    at: [84, 58, 24],
    vb: "0 0 200 200",
    svg: (c, id) => `${clay(`${id}a`, `<path d="M100 14 C 110 14 116 62 128 70 C 140 78 186 70 190 80 C 194 92 154 116 150 130 C 146 144 168 184 158 190 C 148 196 116 164 100 164 C 84 164 52 196 42 190 C 32 184 54 144 50 130 C 46 116 6 92 10 80 C 14 70 60 78 72 70 C 84 62 90 14 100 14 Z"/>`, c[2])}`,
  },
  {
    name: "keys",
    label: "Squish the xylophone",
    note: 1,
    at: [80, 96, 34],
    vb: "0 0 220 150",
    svg: (c, id) =>
      [0, 1, 2, 3]
        .map((i) => {
          const h = 120 - i * 18;
          const x = 14 + i * 50;
          return clay(`${id}${i}`, `<rect x="${x}" y="${140 - h}" width="42" height="${h}" rx="18"/>`, [c[3], c[4], c[2], c[1]][i]) + `<circle cx="${x + 21}" cy="${150 - h}" r="5" fill="#fff" opacity=".7"/>`;
        })
        .join(""),
  },
  {
    name: "heart",
    label: "Squish the heart",
    note: 3,
    at: [34, 42, 20],
    vb: "0 0 200 190",
    svg: (c, id) => `${clay(`${id}a`, `<path d="M100 178 C 60 150 12 118 12 68 C 12 34 38 14 64 14 C 84 14 96 26 100 40 C 104 26 116 14 136 14 C 162 14 188 34 188 68 C 188 118 140 150 100 178 Z"/>`, c[4])}`,
  },
];

export function markup(o: Opts): string {
  const p = pal(o);
  const toys = TOYS.map((t, i) => {
    const id = `cy${i}`;
    const [, , vw, vh] = t.vb.split(" ").map(Number);
    return `<i class="cy-shadow" data-shadow="${i}" aria-hidden="true"></i><button class="cy-toy" type="button" data-toy="${i}" aria-label="${t.label}" style="left:${t.at[0] - t.at[2] / 2}%;bottom:${100 - t.at[1]}%;width:${t.at[2]}%;aspect-ratio:${vw}/${vh}"><svg viewBox="0 0 ${vw} ${vh}" aria-hidden="true" focusable="false">${t.svg(p.clays, id)}<rect class="ring" x="-6" y="-6" width="${vw + 12}" height="${vh + 12}" rx="28" fill="none" stroke="${p.ink}" stroke-width="5" stroke-dasharray="14 10"/></svg></button>`;
  }).join("");
  return `<div class="dl-cy${o.palette === "night" ? " night" : ""}" style="--top:${p.top};--low:${p.low};--ink:${p.ink};--muted:${p.muted};--btn:${p.btn};--btnText:${p.btnText};--c0:${p.clays[0]}">
<style>${CSS}</style>
<div class="cy-floor" aria-hidden="true"></div>
<header class="cy-nav">
<a class="cy-brand" href="#" aria-label="${esc(o.brand)} home"><i aria-hidden="true"></i>${esc(o.brand)}</a>
<nav class="cy-links" aria-label="Primary"><a href="#">How it works</a><a href="#">For parents</a><a href="#">Classrooms</a></nav>
</header>
<div class="cy-copy">
<h1>${esc(o.headline)}</h1>
<p class="cy-sub">${esc(o.brand)} turns taps, squeezes and silly noises into real little songs. Made with music teachers for ages four to nine, with no ads and no chat.</p>
<div class="cy-ctas"><a class="cy-btn" href="#">${esc(o.cta)}</a><a class="cy-ghost" href="#">For classrooms</a></div>
</div>
<div class="cy-stage">${toys}</div>
<div class="cy-tools"><p class="cy-hint">Squish a toy to hear it</p><button class="cy-sound" type="button" aria-pressed="${o.sound ? "true" : "false"}" data-sound><svg class="on" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 7h3l4-3v10l-4-3H3Z" fill="currentColor"/><path d="M12.5 6.5a3.5 3.5 0 0 1 0 5M14.5 4.5a6.4 6.4 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><svg class="off" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 7h3l4-3v10l-4-3H3Z" fill="currentColor"/><path d="M12.5 7l4 4M16.5 7l-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>Sound</button></div>
<p class="cy-sr" aria-live="polite" data-live></p>
</div>`;
}

/** Pentatonic notes (Hz) for the toys. */
const NOTES = [392, 440, 523.25, 587.33, 659.25];

interface ToyState {
  btn: HTMLButtonElement;
  shadow: HTMLElement | null;
  s: number;
  v: number;
  lean: number;
  leanT: number;
  hover: boolean;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-cy");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const L = listeners();
  const grain = addGrain(el, 0.05, 29);
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const soundBtn = el.querySelector<HTMLButtonElement>("[data-sound]");
  const stage = el.querySelector<HTMLElement>(".cy-stage");
  let soundOn = o.sound;
  const amount = Math.max(0.3, Math.min(1.6, o.squish));
  const toys: ToyState[] = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-toy]")).map((btn) => ({
    btn,
    shadow: el.querySelector<HTMLElement>(`[data-shadow="${btn.dataset.toy}"]`),
    s: 1,
    v: 0,
    lean: 0,
    leanT: 0,
    hover: false,
  }));

  let audio: AudioContext | null = null;
  const play = (i: number) => {
    if (!soundOn || o.card) return;
    const Ctor = window.AudioContext;
    if (!Ctor) return;
    audio = audio ?? new Ctor();
    const ac = audio;
    const t0 = ac.currentTime;
    const out = ac.createGain();
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(0.22, t0 + 0.012);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
    out.connect(ac.destination);
    const f = NOTES[TOYS[i].note];
    // A soft marimba-ish tone: a sine with a quick-decaying octave partial and a little pitch drop on the "squish".
    for (const [mult, gain] of [
      [1, 1],
      [4, 0.18],
    ] as const) {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * mult * 1.06, t0);
      osc.frequency.exponentialRampToValueAtTime(f * mult, t0 + 0.08);
      g.gain.setValueAtTime(gain, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (mult === 1 ? 0.7 : 0.18));
      osc.connect(g).connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.75);
    }
  };

  const squish = (i: number) => {
    const t = toys[i];
    if (!t) return;
    if (reduced) {
      t.btn.style.transform = "scale(1.04,.94)";
      window.setTimeout(() => (t.btn.style.transform = ""), 140);
    } else t.v -= 5.5 * amount;
    play(i);
    if (liveRegion) liveRegion.textContent = `${TOYS[i].name} squished${soundOn ? ", it plays a note" : ""}.`;
  };

  toys.forEach((t, i) => {
    L.on(t.btn, "click", () => squish(i));
    L.on(t.btn, "pointerenter", (e: PointerEvent) => {
      if (e.pointerType === "mouse") t.hover = true;
    });
    L.on(t.btn, "pointerleave", () => {
      t.hover = false;
      t.leanT = 0;
    });
    L.on(t.btn, "pointermove", (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = t.btn.getBoundingClientRect();
      t.leanT = ((e.clientX - r.left) / r.width - 0.5) * 2;
    });
  });

  if (soundBtn)
    L.on(soundBtn, "click", () => {
      soundOn = !soundOn;
      soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      if (liveRegion) liveRegion.textContent = soundOn ? "Sound on." : "Sound off.";
    });

  const placeShadows = () => {
    if (!stage) return;
    const sw = stage.offsetWidth;
    const sh = stage.offsetHeight;
    toys.forEach((t, i) => {
      if (!t.shadow) return;
      const [x, y, w] = TOYS[i].at;
      const pw = (w / 100) * sw;
      t.shadow.style.width = `${pw * 0.95}px`;
      t.shadow.style.height = `${pw * 0.2}px`;
      t.shadow.style.left = `${(x / 100) * sw - pw * 0.475 + pw * 0.06}px`;
      t.shadow.style.top = `${(y / 100) * sh - pw * 0.13}px`;
    });
  };
  placeShadows();
  const ro = new ResizeObserver(placeShadows);
  if (stage) ro.observe(stage);

  let cardT = 0;
  let cardI = 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        cardT += dt;
        if (cardT > 0.9) {
          cardT = 0;
          const t = toys[cardI % toys.length];
          if (t) t.v -= 5.5 * amount;
          cardI++;
        }
      }
      toys.forEach((t, i) => {
        // Squash-and-stretch spring: volume is roughly kept, so a flatter toy is a wider one.
        const target = t.hover ? 1 - 0.05 * amount : 1;
        t.v += ((target - t.s) * 260 - t.v * 11) * dt;
        t.s += t.v * dt;
        t.lean += (t.leanT * (t.hover ? 1 : 0) - t.lean) * (1 - Math.exp(-dt * 8));
        const breathe = 1 + Math.sin(time * 1.6 + i * 1.3) * 0.006;
        const sy = Math.max(0.55, t.s) * breathe;
        const sx = 1 / Math.sqrt(sy);
        t.btn.style.transform = `rotate(${(t.lean * 6).toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
        if (t.shadow) t.shadow.style.transform = `scale(${(sx * (1.15 - sy * 0.15)).toFixed(4)},1)`;
      });
    },
    reduced,
    0,
  );

  return () => {
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
    void audio?.close();
  };
}
