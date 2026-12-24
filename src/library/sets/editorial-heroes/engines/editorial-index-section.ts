/**
 * Editorial index: a magazine feature index. Numbered stories in a large
 * serif list; hovering (or focusing) a story reveals its cover art, a
 * procedural print that follows the pointer on a spring and leans with its
 * speed. A marquee band runs along the foot.
 */
import { addGrain, alpha, esc, FONTS, frameLoop, type FrameLoop, listeners, mixHex, prefersReducedMotion, seeded, spring } from "./_kit";

export interface Opts {
  title: string;
  issue: string;
  marquee: string;
  paper: string;
  ink: string;
  accent: string;
  motion: number;
  card: boolean;
}

const STORIES = [
  ["The last lighthouse keepers", "Reportage", "14 min"],
  ["A kitchen made of one stone", "Interiors", "8 min"],
  ["Notes on walking slowly", "Essay", "6 min"],
  ["Ferries at the edge of the map", "Travel", "11 min"],
  ["Weaving with the night shift", "Craft", "9 min"],
  ["What the tide leaves behind", "Photo essay", "5 min"],
];

const R = ".dl-ei";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:var(--ink);font-family:${FONTS.sans};background:var(--paper);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} .ei-wrap{position:absolute;inset:0;bottom:clamp(52px,7.5cqh,72px);display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.6fr);gap:clamp(20px,4cqi,64px);padding:clamp(22px,3.4cqi,48px) clamp(20px,3.6cqi,52px) clamp(16px,2.4cqi,28px)}
${R} .ei-head{display:flex;flex-direction:column;justify-content:space-between;border-top:1.5px solid var(--ink);padding-top:14px}
${R} .ei-meta{display:flex;justify-content:space-between;font:500 11px/1.4 ${FONTS.mono};color:var(--ink2);margin:0}
${R} .ei-title{margin:0;font:italic 400 clamp(84px,13cqi,210px)/.82 ${FONTS.didone};letter-spacing:-.04em;color:var(--ink)}
${R} .ei-title span{display:inline-block;transform:translateY(30%);opacity:0;transition:transform 1.3s cubic-bezier(.19,1,.22,1),opacity 1s ease}
${R}.is-in .ei-title span{transform:none;opacity:1}
${R} .ei-lede{margin:0;max-width:34ch;font-size:clamp(14px,1.15cqi,16px);line-height:1.6;color:var(--ink2)}
${R} .ei-lede b{color:var(--ink);font-weight:600}
${R} .ei-list{list-style:none;margin:0;padding:0;border-top:1.5px solid var(--ink);display:flex;flex-direction:column;justify-content:space-between;counter-reset:n}
${R} .ei-list li{border-bottom:1px solid var(--rule);flex:1;display:flex}
${R} .ei-row{position:relative;flex:1;display:grid;grid-template-columns:3.2em 1fr auto auto;align-items:center;gap:18px;color:var(--ink);text-decoration:none;padding:0 4px;overflow:hidden}
${R} .ei-row::before{content:"";position:absolute;inset:0;background:var(--ink);transform:scaleY(0);transform-origin:bottom;transition:transform .55s cubic-bezier(.2,.9,.2,1);z-index:-1}
${R} .ei-n{font:500 12px/1 ${FONTS.mono};color:var(--accent)}
${R} .ei-t{font:400 clamp(22px,2.9cqi,44px)/1.02 ${FONTS.serif};letter-spacing:-.02em;transition:transform .55s cubic-bezier(.2,.9,.2,1.2),color .35s}
${R} .ei-c,${R} .ei-r{font:500 11.5px/1 ${FONTS.mono};color:var(--ink2);transition:color .35s}
${R} .ei-r{min-width:4.5em;text-align:right}
${R} .ei-row:hover::before,${R} .ei-row:focus-visible::before,${R} .ei-row.on::before{transform:scaleY(1)}
${R} .ei-row:hover .ei-t,${R} .ei-row:focus-visible .ei-t,${R} .ei-row.on .ei-t{color:var(--paper);transform:translateX(14px)}
${R} .ei-row:hover .ei-c,${R} .ei-row:hover .ei-r,${R} .ei-row.on .ei-c,${R} .ei-row.on .ei-r,${R} .ei-row:focus-visible .ei-c,${R} .ei-row:focus-visible .ei-r{color:${"var(--paper2)"}}
${R} .ei-row:focus-visible{outline:none}
${R} .ei-list li{opacity:0;transform:translateY(12px);transition:opacity .8s ease,transform 1s cubic-bezier(.2,.9,.2,1)}
${R}.is-in .ei-list li{opacity:1;transform:none}
${R} .ei-fig{position:absolute;left:0;top:0;z-index:5;width:clamp(150px,17cqi,250px);aspect-ratio:4/5;margin:0;pointer-events:none;clip-path:inset(50% 50% 50% 50% round 4px);transition:clip-path .55s cubic-bezier(.2,.9,.2,1);box-shadow:0 30px 60px -24px rgba(0,0,0,.45)}
${R} .ei-fig.show{clip-path:inset(0 0 0 0 round 4px)}
${R} .ei-fig svg{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .25s}
${R} .ei-fig svg.cur{opacity:1}
${R} .ei-fig figcaption{position:absolute;left:10px;bottom:10px;font:500 10.5px/1 ${FONTS.mono};color:#fff;mix-blend-mode:difference}
${R} .ei-marq{position:absolute;left:0;right:0;bottom:0;height:clamp(52px,7.5cqh,72px);display:flex;align-items:center;overflow:hidden;background:var(--accent);color:var(--onAccent)}
${R} .ei-track{display:flex;flex:none;white-space:nowrap;will-change:transform}
${R} .ei-track span{display:inline-flex;align-items:center;gap:28px;padding-right:28px;font:400 clamp(22px,2.6cqi,36px)/1 ${FONTS.serif};letter-spacing:-.01em}
${R} .ei-track i{width:10px;height:10px;border-radius:50%;border:1.5px solid currentColor}
${R}.still .ei-title span,${R}.still .ei-list li{transition:none!important;transform:none;opacity:1}
@container (max-width:760px){
  ${R} .ei-wrap{grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:18px}
  ${R} .ei-head{gap:14px}
  ${R} .ei-title{font-size:26cqi}
  ${R} .ei-lede{display:none}
  ${R} .ei-row{grid-template-columns:2.4em 1fr auto;gap:10px}
  ${R} .ei-c{display:none}
  ${R} .ei-t{font-size:clamp(19px,5.4cqi,26px)}
  ${R} .ei-fig{width:42cqi}
}
`;

function palette(o: Opts) {
  const lum = (h: string) => {
    const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
  };
  return {
    paper: o.paper,
    paper2: alpha(o.paper, 0.72),
    ink: o.ink,
    ink2: mixHex(o.ink, o.paper, 0.32),
    rule: alpha(o.ink, 0.2),
    accent: o.accent,
    onAccent: lum(o.accent) > 150 ? o.ink : o.paper,
  };
}

/** Six original cover prints, one per story, in the piece's palette plus two print inks. */
function art(i: number, p: ReturnType<typeof palette>): string {
  const r = seeded(100 + i);
  const A = p.accent;
  const I = p.ink;
  const P = mixHex(p.paper, "#ffffff", 0.3);
  const T = mixHex(A, "#2a5c8a", 0.65);
  const S = mixHex(p.paper, A, 0.25);
  let body = "";
  switch (i % 6) {
    case 0: // lighthouse beam over sea bands
      body = `<rect width="200" height="250" fill="${I}"/><path d="M100 60 L200 20 L200 100Z" fill="${S}" opacity=".55"/><rect x="92" y="60" width="16" height="110" fill="${P}"/><rect x="92" y="84" width="16" height="10" fill="${A}"/><rect x="92" y="118" width="16" height="10" fill="${A}"/>${[0, 1, 2, 3, 4].map((k) => `<rect y="${170 + k * 16}" width="200" height="9" fill="${T}" opacity="${(0.9 - k * 0.12).toFixed(2)}"/>`).join("")}<circle cx="100" cy="60" r="7" fill="${S}"/>`;
      break;
    case 1: // stone slab and bowl
      body = `<rect width="200" height="250" fill="${S}"/><rect x="24" y="150" width="152" height="60" fill="${I}"/><path d="M62 150a38 30 0 0 1 76 0Z" fill="${A}"/><circle cx="150" cy="56" r="26" fill="${P}"/>`;
      break;
    case 2: // footpath of dots
      body = `<rect width="200" height="250" fill="${P}"/>${Array.from({ length: 16 }, (_, k) => `<circle cx="${(100 + Math.sin(k * 0.6) * 46).toFixed(1)}" cy="${232 - k * 13.5}" r="${(9 - k * 0.42).toFixed(1)}" fill="${k % 4 ? I : A}"/>`).join("")}`;
      break;
    case 3: // ferry on a horizon
      body = `<rect width="200" height="250" fill="${T}"/><circle cx="140" cy="96" r="34" fill="${A}"/><rect y="132" width="200" height="118" fill="${I}"/><path d="M40 130 h72 l-10 14 h-54z" fill="${P}"/><rect x="58" y="116" width="28" height="14" fill="${P}"/>${[0, 1, 2].map((k) => `<rect x="${20 + r() * 120}" y="${160 + k * 26}" width="${40 + r() * 40}" height="2" fill="${S}" opacity=".6"/>`).join("")}`;
      break;
    case 4: // loom threads
      body = `<rect width="200" height="250" fill="${I}"/>${Array.from({ length: 13 }, (_, k) => `<rect x="${12 + k * 14.5}" y="20" width="5" height="210" fill="${k % 3 ? S : A}" opacity=".9"/>`).join("")}${Array.from({ length: 9 }, (_, k) => `<rect x="10" y="${40 + k * 20}" width="180" height="6" fill="${P}" opacity="${(0.2 + (k % 3) * 0.25).toFixed(2)}"/>`).join("")}`;
      break;
    default: // tideline shells
      body = `<rect width="200" height="250" fill="${S}"/><path d="M0 120 C50 100 80 140 130 120 S200 110 200 110 V250 H0Z" fill="${T}"/><path d="M0 150 C50 132 90 168 140 148 S200 140 200 140 V250 H0Z" fill="${I}"/>${Array.from({ length: 7 }, () => `<circle cx="${(20 + r() * 160).toFixed(1)}" cy="${(180 + r() * 50).toFixed(1)}" r="${(3 + r() * 5).toFixed(1)}" fill="${P}"/>`).join("")}`;
  }
  return `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" data-i="${i}" aria-hidden="true"><defs><filter id="eig${i}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${i + 3}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .28 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>${body}<rect width="200" height="250" filter="url(#eig${i})"/></svg>`;
}

export function markup(o: Opts): string {
  const p = palette(o);
  const rows = STORIES.map(
    ([t, c, m], i) => `<li style="transition-delay:${(0.3 + i * 0.07).toFixed(2)}s"><a class="ei-row" href="#" data-i="${i}"><span class="ei-n">${String(i + 1).padStart(2, "0")}</span><span class="ei-t">${esc(t)}</span><span class="ei-c">${esc(c)}</span><span class="ei-r">${esc(m)}</span></a></li>`,
  ).join("");
  const words = esc(o.marquee);
  const unit = `<span>${words}<i aria-hidden="true"></i></span>`;
  return `<div class="dl-ei" style="--paper:${p.paper};--paper2:${p.paper2};--ink:${p.ink};--ink2:${p.ink2};--rule:${p.rule};--accent:${p.accent};--onAccent:${p.onAccent}">
<style>${CSS}</style>
<div class="ei-wrap">
<header class="ei-head"><p class="ei-meta"><span>${esc(o.issue)}</span><span>Six stories</span></p><h2 class="ei-title"><span>${esc(o.title)}</span></h2><p class="ei-lede"><b>This issue walks the coast.</b> Keepers, ferrymen, weavers and one very old stone, told slowly and printed on uncoated paper.</p></header>
<ol class="ei-list" aria-label="Stories in this issue">${rows}</ol>
</div>
<figure class="ei-fig" aria-hidden="true">${STORIES.map((_, i) => art(i, p)).join("")}<figcaption>Cover print</figcaption></figure>
<div class="ei-marq" aria-label="${words}"><div class="ei-track" aria-hidden="true">${unit.repeat(6)}</div></div>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-ei");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const motion = reduced ? 0 : o.motion;
  const L = listeners();
  addGrain(el, 0.06, 31);
  if (reduced) el.classList.add("still");
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const fig = el.querySelector<HTMLElement>(".ei-fig");
  const arts = Array.from(el.querySelectorAll<SVGElement>(".ei-fig svg"));
  const rows = Array.from(el.querySelectorAll<HTMLAnchorElement>(".ei-row"));
  const track = el.querySelector<HTMLElement>(".ei-track");
  const fx = spring(0, 120, 16);
  const fy = spring(0, 120, 16);
  let active = -1;
  let wakeRef = () => {};
  let tx = 0;
  let ty = 0;
  const show = (i: number) => {
    active = i;
    arts.forEach((a, j) => a.classList.toggle("cur", j === i));
    rows.forEach((r, j) => r.classList.toggle("on", j === i && o.card));
    fig?.classList.toggle("show", i >= 0);
    wakeRef();
  };
  const toPoint = (x: number, y: number) => {
    const r = el.getBoundingClientRect();
    const s = el.offsetWidth ? r.width / el.offsetWidth : 1;
    tx = (x - r.left) / s;
    ty = (y - r.top) / s;
  };
  rows.forEach((row, i) => {
    L.on(row, "pointerenter", (e: PointerEvent) => {
      if (active < 0) {
        toPoint(e.clientX, e.clientY);
        fx.x = tx;
        fy.x = ty;
      }
      show(i);
    });
    L.on(row, "focus", () => {
      const r = row.getBoundingClientRect();
      toPoint(r.left + r.width * 0.62, r.top + r.height / 2);
      show(i);
    });
    L.on(row, "blur", () => show(-1));
  });
  L.on(el, "pointermove", (e: PointerEvent) => toPoint(e.clientX, e.clientY));
  const list = el.querySelector<HTMLElement>(".ei-list");
  if (list) L.on(list, "pointerleave", () => show(-1));

  let off = 0;
  let unitW = 0;
  const measure = () => {
    const first = track?.firstElementChild as HTMLElement | null;
    unitW = first ? first.offsetWidth : 0;
  };
  const ro = new ResizeObserver(measure);
  ro.observe(el);
  measure();
  let demoAt = 0;
  let demoI = 0;
  const loop: FrameLoop = frameLoop(
    el,
    (time, dt) => {
      if (o.card && !reduced && time - demoAt > 1.6 && time > 1.5) {
        demoAt = time;
        const row = rows[demoI % rows.length];
        demoI++;
        const rr = row.getBoundingClientRect();
        toPoint(rr.left + rr.width * 0.55, rr.top + rr.height / 2);
        show((demoI - 1) % rows.length);
      }
      const w = fig ? fig.offsetWidth : 200;
      const h = fig ? fig.offsetHeight : 250;
      fx.target = tx - w * 0.5;
      fy.target = ty - h * 0.55;
      if (reduced || dt === 0) {
        fx.x = fx.target;
        fy.x = fy.target;
      } else {
        fx.step(dt);
        fy.step(dt);
      }
      if (fig) {
        const lean = Math.max(-12, Math.min(12, fx.v * 0.012 * (motion || 0)));
        fig.style.transform = `translate3d(${fx.x.toFixed(1)}px, ${fy.x.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
      }
      if (track && unitW) {
        off = (off + dt * 48 * motion) % unitW;
        track.style.transform = `translate3d(${(-off).toFixed(1)}px,0,0)`;
      }
    },
    reduced,
    0,
  );
  wakeRef = loop.wake;
  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    ro.disconnect();
    L.off();
  };
}
