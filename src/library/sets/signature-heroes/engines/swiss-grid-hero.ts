/**
 * Swiss grid: a design-biennale hero set on a strict 12-column grid with huge
 * numerals, hairlines, crop crosses and two marquee bands. The grid itself is
 * the interaction: columns and rows near the pointer swell (a separable
 * fisheye on springs) and everything set on the grid, numerals included,
 * stretches with its cells, then settles back square when you leave.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion } from "./_kit";

export interface Opts {
  headline: string;
  numerals: string;
  brand: string;
  cta: string;
  palette: string;
  magnify: number;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  paper: string;
  ink: string;
  accent: string;
  onAccent: string;
  rule: string;
  bar: string;
  onBar: string;
}

const PALETTES: Record<string, Palette> = {
  basel: { paper: "#f0eee8", ink: "#111111", accent: "#d92d16", onAccent: "#ffffff", rule: "rgba(17,17,17,.16)", bar: "#111111", onBar: "#f0eee8" },
  zurich: { paper: "#eceeed", ink: "#0e1a2b", accent: "#2340c8", onAccent: "#ffffff", rule: "rgba(14,26,43,.16)", bar: "#0e1a2b", onBar: "#eceeed" },
  night: { paper: "#141414", ink: "#edebe5", accent: "#f2c230", onAccent: "#141414", rule: "rgba(237,235,229,.16)", bar: "#edebe5", onBar: "#141414" },
};

const FONT = `"Archivo", "Helvetica Neue", "Arial", system-ui, sans-serif`;

const R = ".dl-sw";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:var(--paper);color:var(--ink);font-family:${FONT};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .sw-nav{position:absolute;z-index:6;left:0;right:0;top:0;height:64px;display:flex;align-items:center;gap:28px;padding:0 clamp(16px,2.4cqi,32px);background:var(--paper);border-bottom:1.5px solid var(--ink)}
${R} .sw-brand{font:800 18px/1 ${FONT};letter-spacing:-.02em;font-stretch:110%}
${R} .sw-brand b{color:var(--accent)}
${R} .sw-links{display:flex;gap:0;margin-left:auto;font:600 14px/1 ${FONT}}
${R} .sw-links a{padding:10px 14px;border-left:1.5px solid var(--rule);transition:background .15s,color .15s}
${R} .sw-links a:hover{background:var(--ink);color:var(--paper)}
${R} .sw-mq{position:absolute;z-index:6;left:0;right:0;top:64px;height:38px;overflow:hidden;background:var(--accent);color:var(--onAccent);border-bottom:1.5px solid var(--ink);display:flex;align-items:center}
${R} .sw-mq-track{display:flex;flex:none;white-space:nowrap;font:700 15px/1 ${FONT};letter-spacing:.01em;animation:sw-mq 38s linear infinite}
${R} .sw-mq-track span{padding-right:48px}
${R}.paused .sw-mq-track,${R}.still .sw-mq-track{animation-play-state:paused}
@keyframes sw-mq{to{transform:translateX(-50%)}}
${R} .sw-pause{position:absolute;right:8px;top:50%;transform:translateY(-50%);z-index:2;width:28px;height:28px;border-radius:50%;border:1.5px solid currentColor;background:var(--accent);color:inherit;display:grid;place-items:center;cursor:pointer;box-shadow:-18px 0 14px 6px var(--accent)}
${R} .sw-pause svg{width:12px;height:12px}
${R} .sw-pause .play{display:none}${R}.paused .sw-pause .play{display:block}${R}.paused .sw-pause .pz{display:none}
${R} .sw-field{position:absolute;z-index:2;left:0;right:0;top:102px;bottom:var(--footH,128px);touch-action:pan-y}
${R} .sw-v,${R} .sw-h{position:absolute;left:0;top:0;background:var(--rule);will-change:transform}
${R} .sw-v{width:1px;height:100%}${R} .sw-h{height:1px;width:100%}
${R} .sw-it{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;overflow:hidden}
${R} .sw-num{display:flex;align-items:flex-end;justify-content:flex-start;color:var(--accent);font-weight:900;font-stretch:62.5%;letter-spacing:-.04em;line-height:.74}
${R} .sw-h1{margin:0;font-weight:800;letter-spacing:-.045em;line-height:.92;padding:.12em .1em 0 .12em;text-wrap:balance}
${R} .sw-lab{padding:10px 12px;font:600 13px/1.25 ${FONT}}
${R} .sw-lab b{display:block;font-weight:800;font-size:22px;letter-spacing:-.03em;margin-bottom:4px}
${R} .sw-blk{background:var(--ink);color:var(--paper);padding:12px 14px;font:700 14px/1.2 ${FONT}}
${R} .sw-blk b{display:block;font-size:30px;letter-spacing:-.04em;line-height:1}
${R} .sw-dot{display:grid;place-items:center}${R} .sw-dot i{width:72%;aspect-ratio:1;border-radius:50%;background:var(--ink)}
${R} .sw-x{position:absolute;left:0;top:0;width:13px;height:13px;margin:-6px 0 0 -6px;will-change:transform}
${R} .sw-x::before,${R} .sw-x::after{content:"";position:absolute;background:var(--ink)}
${R} .sw-x::before{left:6px;top:0;width:1px;height:13px}${R} .sw-x::after{top:6px;left:0;height:1px;width:13px}
${R} .sw-foot{position:absolute;z-index:6;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(12,1fr);align-items:stretch;background:var(--bar);color:var(--onBar);min-height:128px}
${R} .sw-sub{grid-column:1 / span 5;margin:0;padding:22px clamp(16px,2.4cqi,32px);font:500 clamp(15px,1.15cqi,17px)/1.5 ${FONT};max-width:52ch;align-self:center}
${R} .sw-ctas{grid-column:7 / span 6;display:flex;align-items:stretch;justify-content:flex-end}
${R} .sw-btn{display:flex;align-items:center;gap:14px;padding:0 clamp(18px,2.4cqi,34px);font:800 clamp(17px,1.5cqi,22px)/1 ${FONT};letter-spacing:-.02em;transition:background .18s,color .18s}
${R} .sw-btn.p{background:var(--accent);color:var(--onAccent)}
${R} .sw-btn.s{border-left:1.5px solid color-mix(in srgb,var(--onBar) 30%,transparent)}
${R} .sw-btn svg{width:26px;height:26px;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
${R} .sw-btn:hover svg{transform:translate(4px,-4px)}
${R} .sw-btn.p:hover{background:var(--onBar);color:var(--bar)}
${R} .sw-btn.s:hover{background:color-mix(in srgb,var(--onBar) 12%,transparent)}
${R} .sw-btn:active{transform:translateY(1px)}
${R} .sw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:3px solid var(--accent);outline-offset:-3px}
${R} .sw-foot :focus-visible{outline-color:var(--onBar)}
@container (max-width:760px){
  ${R} .sw-links{display:none}
  ${R} .sw-foot{grid-template-columns:1fr;min-height:0}
  ${R} .sw-sub{grid-column:1;padding:16px 16px 12px;font-size:15px}
  ${R} .sw-ctas{grid-column:1;justify-content:stretch;border-top:1.5px solid color-mix(in srgb,var(--onBar) 25%,transparent)}
  ${R} .sw-btn{flex:1;justify-content:space-between;min-height:58px;padding:0 14px;font-size:15.5px;white-space:nowrap}
  ${R} .sw-btn svg{width:20px;height:20px}
  ${R} .sw-lab,${R} .sw-blk{display:none}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.basel;
}

interface Placement {
  cls: string;
  html: string;
  wide: [number, number, number, number];
  narrow: [number, number, number, number] | null;
}

function items(o: Opts): Placement[] {
  const nums = Array.from((o.numerals.trim() || "27").slice(0, 3));
  const out: Placement[] = [{ cls: "sw-h1", html: esc(o.headline), wide: [0, 0, 7, 3], narrow: [0, 0, 4, 3] }];
  const span = nums.length === 1 ? 5 : nums.length === 2 ? 2.5 : 5 / 3;
  nums.forEach((n, i) => {
    const c0 = 7 + Math.round(i * span * 100) / 100;
    out.push({ cls: "sw-num", html: esc(n), wide: [c0, 0, c0 + span, 6], narrow: [(i * 4) / nums.length, 3, ((i + 1) * 4) / nums.length, 9] });
  });
  out.push(
    { cls: "sw-lab", html: "<b>01</b>Typography", wide: [0, 4, 1, 5], narrow: null },
    { cls: "sw-lab", html: "<b>02</b>Wayfinding", wide: [1, 4, 2, 5], narrow: null },
    { cls: "sw-lab", html: "<b>03</b>Software", wide: [2, 4, 3, 5], narrow: null },
    { cls: "sw-lab", html: "<b>04</b>Maps", wide: [3, 4, 4, 5], narrow: null },
    { cls: "sw-blk", html: "<b>12.09</b>to 30.11.2027", wide: [5, 4, 7, 5], narrow: null },
    { cls: "sw-dot", html: "<i></i>", wide: [4, 5, 5, 6], narrow: null },
  );
  return out;
}

export function markup(o: Opts): string {
  const p = pal(o);
  const words = ["Raster 27", "Biennale for systematic design", "Werkhalle Nord", "12 September to 30 November 2027", "Type, maps, wayfinding and software", "Free on Thursdays after six"];
  const run = words.map((w) => `<span>${esc(w)}</span>`).join("");
  const its = items(o)
    .map((it, i) => (it.cls === "sw-h1" ? `<h1 class="sw-it sw-h1" data-i="${i}">${it.html}</h1>` : `<div class="sw-it ${it.cls}" data-i="${i}" aria-hidden="true">${it.html}</div>`))
    .join("");
  return `<div class="dl-sw" style="--paper:${p.paper};--ink:${p.ink};--accent:${p.accent};--onAccent:${p.onAccent};--rule:${p.rule};--bar:${p.bar};--onBar:${p.onBar}">
<style>${CSS}</style>
<header class="sw-nav">
<a class="sw-brand" href="#" aria-label="${esc(o.brand)} home">${esc(o.brand)}<b>.</b></a>
<nav class="sw-links" aria-label="Primary"><a href="#">Programme</a><a href="#">Exhibitors</a><a href="#">Visit</a><a href="#">Archive</a></nav>
</header>
<div class="sw-mq"><div class="sw-mq-track" aria-hidden="true">${run}${run}</div><span class="sw-sr">${esc(words.join(". "))}</span><button class="sw-pause" type="button" aria-pressed="false" aria-label="Pause the moving banner" data-pause><svg class="pz" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2v8M8.5 2v8" stroke="currentColor" stroke-width="2"/></svg><svg class="play" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2l7 4-7 4Z" fill="currentColor"/></svg></button></div>
<div class="sw-field" data-field>${its}</div>
<div class="sw-foot">
<p class="sw-sub">Ten weeks of grids, signs, maps and interfaces from 140 studios, in a former locomotive hall. Free on Thursdays after six.</p>
<div class="sw-ctas"><a class="sw-btn p" href="#">${esc(o.cta)}<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M7 19 19 7M9 7h10v10" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></a><a class="sw-btn s" href="#">Read the programme</a></div>
</div>
<p class="sw-sr" aria-live="polite" data-live></p>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-sw");
  const field = el?.querySelector<HTMLElement>("[data-field]");
  if (!el || !field) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const L = listeners();
  const grain = addGrain(el, 0.04, 3);
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const foot = el.querySelector<HTMLElement>(".sw-foot");
  const placements = items(o);
  const nodes = Array.from(field.querySelectorAll<HTMLElement>(".sw-it"));

  let cols = 12;
  let rows = 6;
  let FW = 1;
  let FH = 1;
  let narrow = false;
  let vLines: HTMLElement[] = [];
  let hLines: HTMLElement[] = [];
  let crosses: { el: HTMLElement; c: number; r: number }[] = [];
  const X = new Float32Array(16);
  const Y = new Float32Array(16);
  const lens = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, a: 0, ta: 0 };

  const build = () => {
    narrow = el.clientWidth < 760;
    if (foot) el.style.setProperty("--footH", `${foot.offsetHeight}px`);
    FW = field.clientWidth;
    FH = field.clientHeight;
    cols = narrow ? 4 : 12;
    rows = narrow ? 9 : 6;
    vLines.forEach((n) => n.remove());
    hLines.forEach((n) => n.remove());
    crosses.forEach((c) => c.el.remove());
    vLines = [];
    hLines = [];
    crosses = [];
    for (let i = 1; i < cols; i++) {
      const v = document.createElement("i");
      v.className = "sw-v";
      v.setAttribute("aria-hidden", "true");
      field.prepend(v);
      vLines.push(v);
    }
    for (let j = 1; j < rows; j++) {
      const h = document.createElement("i");
      h.className = "sw-h";
      h.setAttribute("aria-hidden", "true");
      field.prepend(h);
      hLines.push(h);
    }
    for (let i = 2; i < cols; i += 2)
      for (let j = 1; j < rows; j += 2) {
        const x = document.createElement("i");
        x.className = "sw-x";
        x.setAttribute("aria-hidden", "true");
        field.appendChild(x);
        crosses.push({ el: x, c: i, r: j });
      }
    const cw = FW / cols;
    const ch = FH / rows;
    nodes.forEach((n, i) => {
      const pl = placements[i];
      const box = narrow ? pl.narrow : pl.wide;
      if (!box) {
        n.hidden = true;
        return;
      }
      n.hidden = false;
      const w = (box[2] - box[0]) * cw;
      const h = (box[3] - box[1]) * ch;
      n.style.width = `${w}px`;
      n.style.height = `${h}px`;
      if (pl.cls === "sw-num") n.style.fontSize = `${Math.min(h * 1.3, w / 0.5)}px`;
      if (pl.cls === "sw-h1") n.style.fontSize = `${Math.min(h / 3.05, w / (narrow ? 6.2 : 7.4))}px`;
    });
  };

  /** Cumulative boundaries of `n` bands with a gaussian swell of strength a centred on fraction p. */
  const bands = (out: Float32Array, n: number, total: number, p: number, a: number) => {
    let sum = 0;
    const sigma = n < 6 ? 0.9 : 1.6;
    const w: number[] = [];
    for (let i = 0; i < n; i++) {
      const d = (i + 0.5 - p * n) / sigma;
      const v = 1 + a * Math.exp(-d * d);
      w.push(v);
      sum += v;
    }
    out[0] = 0;
    for (let i = 0; i < n; i++) out[i + 1] = out[i] + (w[i] / sum) * total;
  };
  const at = (arr: Float32Array, f: number) => {
    const i = Math.min(Math.floor(f), arr.length - 2);
    const t = f - i;
    return arr[i] + (arr[i + 1] - arr[i]) * t;
  };

  const apply = () => {
    bands(X, cols, FW, lens.x, lens.a);
    bands(Y, rows, FH, lens.y, lens.a * 0.8);
    vLines.forEach((v, i) => (v.style.transform = `translateX(${X[i + 1].toFixed(1)}px)`));
    hLines.forEach((h, j) => (h.style.transform = `translateY(${Y[j + 1].toFixed(1)}px)`));
    crosses.forEach((c) => (c.el.style.transform = `translate(${X[c.c].toFixed(1)}px,${Y[c.r].toFixed(1)}px)`));
    const cw = FW / cols;
    const ch = FH / rows;
    nodes.forEach((n, i) => {
      const box = narrow ? placements[i].narrow : placements[i].wide;
      if (!box) return;
      const x0 = at(X, box[0]);
      const x1 = at(X, box[2]);
      const y0 = at(Y, box[1]);
      const y1 = at(Y, box[3]);
      const sx = (x1 - x0) / ((box[2] - box[0]) * cw);
      const sy = (y1 - y0) / ((box[3] - box[1]) * ch);
      n.style.transform = `translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    });
  };

  build();
  apply();

  L.on(field, "pointermove", (e: PointerEvent) => {
    const r = field.getBoundingClientRect();
    lens.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    lens.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    lens.ta = Math.max(0, o.magnify);
    if (reduced) {
      lens.x = lens.tx;
      lens.y = lens.ty;
      lens.a = lens.ta * 0.5;
      apply();
    }
  });
  L.on(field, "pointerleave", () => {
    lens.ta = 0;
    if (reduced) {
      lens.a = 0;
      apply();
    }
  });

  const pause = el.querySelector<HTMLButtonElement>("[data-pause]");
  if (reduced && pause) pause.hidden = true;
  else if (pause)
    L.on(pause, "click", () => {
      const paused = !el.classList.contains("paused");
      el.classList.toggle("paused", paused);
      pause.setAttribute("aria-pressed", paused ? "true" : "false");
      pause.setAttribute("aria-label", paused ? "Play the moving banner" : "Pause the moving banner");
      if (liveRegion) liveRegion.textContent = paused ? "Banner paused." : "Banner playing.";
    });

  const ro = new ResizeObserver(() => {
    build();
    apply();
  });
  ro.observe(el);
  let disposed = false;
  if (document.fonts?.ready)
    void document.fonts.ready.then(() => {
      if (!disposed) apply();
    });

  // Springs: lens position and strength, with a little overshoot so the grid snaps like a sprung rule.
  const vel = { x: 0, y: 0, a: 0 };
  const loop = frameLoop(
    el,
    (time, dt) => {
      if (o.card) {
        lens.tx = 0.5 + Math.sin(time * 0.6) * 0.38;
        lens.ty = 0.5 + Math.sin(time * 0.9) * 0.32;
        lens.ta = Math.max(0.6, o.magnify);
      }
      const k = 70;
      const d = 11;
      vel.x += ((lens.tx - lens.x) * k - vel.x * d) * dt;
      vel.y += ((lens.ty - lens.y) * k - vel.y * d) * dt;
      vel.a += ((lens.ta - lens.a) * 60 - vel.a * 9) * dt;
      lens.x += vel.x * dt;
      lens.y += vel.y * dt;
      lens.a = Math.max(0, lens.a + vel.a * dt);
      if (Math.abs(vel.x) + Math.abs(vel.y) + Math.abs(vel.a) > 0.0005 || o.card) apply();
    },
    reduced,
    0,
  );

  return () => {
    disposed = true;
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
    vLines.forEach((n) => n.remove());
    hLines.forEach((n) => n.remove());
    crosses.forEach((c) => c.el.remove());
  };
}
