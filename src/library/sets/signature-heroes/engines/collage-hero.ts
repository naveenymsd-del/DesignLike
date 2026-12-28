/**
 * Stop-motion collage: a festival hero made of cut paper. The headline is cut
 * letter by letter from different papers and typefaces; a torn sun, a halftone
 * mountain clipping, a record in its sleeve, foil stars and a ticket stub are
 * taped around it. Everything "boils" at 8 to 12 frames per second like
 * hand-animated stop motion: edges re-cut, pieces nudge and twist a hair each
 * frame. Pick a piece up and it follows your hand in the same choppy steps.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion, seeded } from "./_kit";

export interface Opts {
  headline: string;
  brand: string;
  cta: string;
  palette: string;
  fps: number;
  jitter: number;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  bg: string;
  ink: string;
  muted: string;
  papers: [string, string][];
  sun: string;
  sleeve: string;
  label: string;
  note: string;
  noteInk: string;
}

const PALETTES: Record<string, Palette> = {
  kraft: {
    bg: "#d6bf99",
    ink: "#1a1714",
    muted: "#3e352b",
    papers: [["#f3ecdc", "#1a1714"], ["#1a1714", "#f3ecdc"], ["#e2442f", "#fff6ea"], ["#2b4c9b", "#fff6ea"], ["#e9b23a", "#1a1714"], ["#f2a7b8", "#1a1714"], ["#ffffff", "#e2442f"]],
    sun: "#f08a24",
    sleeve: "#2b4c9b",
    label: "#e2442f",
    note: "#fbf8f1",
    noteInk: "#1a1714",
  },
  newsprint: {
    bg: "#e7e3d9",
    ink: "#161616",
    muted: "#3b3b3b",
    papers: [["#161616", "#f5f2ea"], ["#f5f2ea", "#161616"], ["#ff5a36", "#161616"], ["#c9c4b6", "#161616"], ["#161616", "#ff5a36"], ["#ffffff", "#161616"]],
    sun: "#ff5a36",
    sleeve: "#161616",
    label: "#ff5a36",
    note: "#ffffff",
    noteInk: "#161616",
  },
  night: {
    bg: "#1d1b19",
    ink: "#f4eee2",
    muted: "#d6cfc1",
    papers: [["#f4eee2", "#1d1b19"], ["#ffcf3f", "#1d1b19"], ["#ff6f91", "#1d1b19"], ["#58c4b5", "#1d1b19"], ["#ff7a3d", "#1d1b19"], ["#ffffff", "#2b4c9b"]],
    sun: "#ffcf3f",
    sleeve: "#58c4b5",
    label: "#ff6f91",
    note: "#f4eee2",
    noteInk: "#1d1b19",
  },
};

const FACES = [
  `"Abril Fatface", "Didot", "Bodoni MT", Georgia, serif`,
  `"Bowlby One", "Arial Black", Impact, sans-serif`,
  `"Special Elite", "Courier New", monospace`,
  `"Archivo Black", "Arial Black", sans-serif`,
  `"DM Serif Display", Georgia, serif`,
];
const SANS = `"Darker Grotesque", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-cl";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:var(--bg);color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .cl-fibre{position:absolute;inset:0;pointer-events:none;opacity:.55;mix-blend-mode:multiply}
${R} .cl-nav{position:absolute;z-index:8;left:0;right:0;top:0;display:flex;align-items:center;gap:26px;padding:clamp(16px,2.4cqi,28px) clamp(20px,4cqi,56px)}
${R} .cl-brand{display:inline-flex;align-items:center;gap:8px;font:800 22px/1 ${SANS};letter-spacing:-.01em}
${R} .cl-brand i{display:inline-block;padding:4px 7px 5px;background:var(--ink);color:var(--bg);font:400 16px/1 ${FACES[1]};transform:rotate(-4deg)}
${R} .cl-links{display:flex;gap:22px;margin-left:auto;font:700 18px/1 ${SANS}}
${R} .cl-links a{padding:6px 4px;transition:transform .24s steps(3,end)}
${R} .cl-links a:hover{transform:rotate(-3deg) translateY(-2px);text-decoration:underline wavy;text-underline-offset:6px}
${R} .cl-h1{position:absolute;z-index:5;left:clamp(16px,4cqi,56px);top:clamp(84px,14cqh,140px);width:min(820px,60cqi);margin:0;font-size:clamp(44px,6.2cqi,100px);line-height:1;font-weight:400}
${R} .cl-word{display:inline-block;white-space:nowrap;margin-right:.28em;margin-bottom:.12em}
${R} .cl-chip{display:inline-block;padding:.05em .1em .02em;margin-right:.04em;background:var(--pb);color:var(--pf);clip-path:var(--c0);will-change:transform;filter:none}
${R}.f1 .cl-chip{clip-path:var(--c1)}${R}.f2 .cl-chip{clip-path:var(--c2)}
${R} .cl-shadow{filter:drop-shadow(2px 4px 0 rgba(0,0,0,.22))}
${R} .cl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} .cl-note{position:absolute;z-index:6;left:clamp(16px,4cqi,56px);bottom:clamp(20px,6cqh,64px);width:min(440px,40cqi);padding:22px 26px 24px;background:var(--note);color:var(--noteInk);background-image:repeating-linear-gradient(180deg,transparent 0 27px,rgba(43,76,155,.18) 27px 28px);clip-path:var(--nc0);transform:rotate(-1.4deg);filter:drop-shadow(3px 5px 0 rgba(0,0,0,.2))}
${R}.f1 .cl-note{clip-path:var(--nc1)}${R}.f2 .cl-note{clip-path:var(--nc2)}
${R} .cl-sub{margin:0 0 18px;font:600 clamp(17px,1.45cqi,21px)/1.35 ${SANS};text-wrap:pretty}
${R} .cl-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px}
${R} .cl-btn{position:relative;display:inline-flex;align-items:center;gap:10px;padding:14px 22px 14px 26px;background:var(--ink);color:var(--note);font:800 18px/1 ${SANS};clip-path:polygon(0 0,100% 0,100% 30%,96% 38%,100% 46%,96% 54%,100% 62%,96% 70%,100% 78%,100% 100%,0 100%);transition:transform .3s steps(3,end)}
${R} .cl-btn:hover{transform:rotate(-2.5deg) scale(1.05)}
${R} .cl-btn:active{transform:rotate(1deg) scale(.97);transition-duration:.1s}
${R} .cl-link{font:800 18px/1 ${SANS};padding:8px 0;border-bottom:3px solid currentColor;transition:transform .3s steps(3,end)}
${R} .cl-link:hover{transform:rotate(2deg) translateY(-2px)}
${R} .cl-tool{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 16px;border:2.5px solid var(--ink);background:var(--bg);color:var(--ink);font:800 16px/1 ${SANS};cursor:pointer;transform:rotate(1.5deg);transition:transform .3s steps(3,end)}
${R} .cl-tool:hover{transform:rotate(-2deg) translateY(-2px)}
${R} .cl-tool svg{width:18px;height:18px}
${R} .cl-tools{position:absolute;z-index:8;right:clamp(16px,4cqi,56px);bottom:clamp(20px,5cqh,48px)}
${R} .cl-piece{position:absolute;left:0;top:0;z-index:3;will-change:transform;touch-action:none;cursor:grab}
${R} .cl-piece.is-held{z-index:7;cursor:grabbing}
${R} .cl-piece svg{display:block;width:100%;height:100%;overflow:visible}
${R} .cl-piece .v1,${R} .cl-piece .v2{display:none}
${R}.f1 .cl-piece .v0,${R}.f2 .cl-piece .v0{display:none}
${R}.f1 .cl-piece .v1{display:inline}${R}.f2 .cl-piece .v2{display:inline}
${R} .cl-tape{position:absolute;z-index:6;pointer-events:none;background:rgba(240,228,196,.72);clip-path:polygon(0 8%,4% 0,8% 10%,12% 0,100% 0,96% 12%,100% 22%,96% 34%,100% 46%,96% 58%,100% 70%,96% 82%,100% 92%,96% 100%,0 100%,4% 88%,0 76%,4% 64%,0 52%,4% 40%,0 28%,4% 18%)}
${R} :focus-visible{outline:3px dashed var(--ink);outline-offset:5px}
@container (max-width:760px){
  ${R} .cl-links{display:none}
  ${R} .cl-h1{top:76px;width:auto;right:16px;font-size:clamp(38px,11.5cqi,56px)}
  ${R} .cl-note{left:14px;right:14px;width:auto;bottom:86px;padding:18px 18px 20px}
  ${R} .cl-sub{font-size:17px}
  ${R} .cl-tools{left:16px;right:auto;bottom:22px}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.kraft;
}

/** A torn/scissor-cut rectangle as a clip-path polygon in percentages. */
function cutRect(r: () => number, amp: number): string {
  const pts: string[] = [];
  const n = 7;
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(1)}% ${(r() * amp).toFixed(1)}%`);
  for (let i = 1; i <= n; i++) pts.push(`${(100 - r() * amp * 0.6).toFixed(1)}% ${((i / n) * 100).toFixed(1)}%`);
  for (let i = n - 1; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(1)}% ${(100 - r() * amp).toFixed(1)}%`);
  for (let i = n - 1; i >= 1; i--) pts.push(`${(r() * amp * 0.6).toFixed(1)}% ${((i / n) * 100).toFixed(1)}%`);
  return `polygon(${pts.join(",")})`;
}

/** A jagged closed path around a circle (torn paper), in a 100x100 box. */
function tornCircle(r: () => number, cx: number, cy: number, rad: number, teeth: number): string {
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const rr = rad * (0.94 + r() * 0.08);
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }
  return `${d}Z`;
}

function tornRect(r: () => number, x0: number, y0: number, x1: number, y1: number, amp: number): string {
  const pts: string[] = [];
  const step = 5;
  for (let x = x0; x < x1; x += step) pts.push(`${x.toFixed(1)} ${(y0 + r() * amp).toFixed(1)}`);
  for (let y = y0; y < y1; y += step) pts.push(`${(x1 - r() * amp).toFixed(1)} ${y.toFixed(1)}`);
  for (let x = x1; x > x0; x -= step) pts.push(`${x.toFixed(1)} ${(y1 - r() * amp).toFixed(1)}`);
  for (let y = y1; y > y0; y -= step) pts.push(`${(x0 + r() * amp).toFixed(1)} ${y.toFixed(1)}`);
  return `M${pts.join("L")}Z`;
}

const SHADOW = `<defs><filter id="cl-sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="2" dy="3" stdDeviation="0.6" flood-color="#000" flood-opacity=".28"/></filter></defs>`;

/** Three boil variants of a piece: the same art, re-cut slightly differently each time. */
function variants(make: (r: () => number) => string, seed: number): string {
  return [0, 1, 2].map((v) => `<g class="v${v}" filter="url(#cl-sh)">${make(seeded(seed * 10 + v))}</g>`).join("");
}

interface PieceDef {
  name: string;
  svg: string;
  vb: string;
  /** left, top (% of section), width (% of min side), rotation (deg) */
  wide: [number, number, number, number];
  narrow: [number, number, number, number];
}

function pieces(p: Palette): PieceDef[] {
  const sun = variants((r) => `<path d="${tornCircle(r, 50, 50, 34, 46)}" fill="${p.sun}"/>${Array.from({ length: 10 }, (_, i) => `<path d="M-4 -38 L0 ${-48 - r() * 4} L4 -38Z" transform="translate(50 50) rotate(${i * 36 + r() * 6})" fill="${p.sun}"/>`).join("")}<path d="M38 52 q12 8 24 0" stroke="${p.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="44" r="2.4" fill="${p.ink}"/><circle cx="60" cy="44" r="2.4" fill="${p.ink}"/>`, 1);
  const dots = (() => {
    let out = "";
    for (let y = 8; y < 92; y += 4)
      for (let x = 8; x < 132; x += 4) {
        const ridge = 20 + Math.abs((x - 70) / 62) * 52 - Math.sin(x * 0.21) * 5;
        if (y < ridge) continue;
        const rr = Math.min(1.9, 0.5 + ((y - ridge) / 40) * 1.5);
        out += `<circle cx="${x}" cy="${y}" r="${rr.toFixed(2)}"/>`;
      }
    return out;
  })();
  const photo = variants((r) => `<path d="${tornRect(r, 2, 2, 138, 98, 3.2)}" fill="#ece7da"/><g fill="#1d1d1d">${dots}</g><circle cx="104" cy="26" r="9" fill="none" stroke="#1d1d1d" stroke-width="1.4"/>`, 2);
  const record = variants((r) => `<circle cx="96" cy="60" r="${44 + r() * 0.6}" fill="#151515"/>${[38, 33, 28, 23].map((g) => `<circle cx="96" cy="60" r="${g}" fill="none" stroke="#2c2c2c" stroke-width=".8"/>`).join("")}<circle cx="96" cy="60" r="13" fill="${p.label}"/><circle cx="96" cy="60" r="2" fill="#151515"/><path d="${tornRect(r, 4, 14, 96, 106, 2)}" fill="${p.sleeve}"/><circle cx="50" cy="60" r="20" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="50" cy="60" r="8" fill="#fff" opacity=".8"/>`, 3);
  const star = (seed: number) => variants((r) => `<path d="M50 ${4 + r() * 2} L61 37 L96 38 L68 59 L79 94 L50 73 L21 94 L32 59 L4 38 L39 37Z" fill="url(#cl-foil)"/>`, seed);
  const foil = `<defs><linearGradient id="cl-foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#d9a92e"/><stop offset=".7" stop-color="#fff0a0"/><stop offset="1" stop-color="#a87916"/></linearGradient></defs>`;
  const ticket = variants((r) => `<path d="${tornRect(r, 2, 2, 118, 52, 1.4)}" fill="#f6efd9"/><path d="M84 6V48" stroke="#b9ad8e" stroke-width="1.6" stroke-dasharray="3 3"/><text x="10" y="24" font-family='${FACES[2]}' font-size="11" fill="#1a1714">ADMIT ONE</text><text x="10" y="40" font-family='${FACES[3]}' font-size="12" fill="${p.label}">14-15 JUNE</text><text x="90" y="32" font-family='${FACES[1]}' font-size="14" fill="#1a1714">№7</text>`, 6);
  const arrow = variants((r) => `<path d="M6 ${60 + r() * 3} C 30 ${20 + r() * 6} 70 ${14 + r() * 6} 94 ${44 + r() * 3} M84 ${30 + r() * 2} L95 45 L80 ${52 + r() * 2}" fill="none" stroke="${p.ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`, 7);
  return [
    { name: "sun", svg: sun, vb: "0 0 100 100", wide: [72, 12, 22, -8], narrow: [66, 51, 30, -8] },
    { name: "photo", svg: photo, vb: "0 0 140 100", wide: [60, 38, 34, 5], narrow: [4, 50, 46, 5] },
    { name: "record", svg: record, vb: "0 0 142 120", wide: [77, 52, 30, -6], narrow: [48, 64, 40, -6] },
    { name: "star", svg: foil + star(4), vb: "0 0 100 100", wide: [89, 40, 9, 12], narrow: [86, 44, 12, 12] },
    { name: "star", svg: foil + star(5), vb: "0 0 100 100", wide: [56, 74, 7, -14], narrow: [8, 41, 9, -14] },
    { name: "ticket", svg: ticket, vb: "0 0 120 54", wide: [58, 82, 17, 4], narrow: [54, 82, 30, 4] },
    { name: "arrow", svg: arrow, vb: "0 0 100 70", wide: [37, 66, 12, 168], narrow: [70, 89, 16, 200] },
  ];
}

export function markup(o: Opts): string {
  const p = pal(o);
  const r = seeded(o.headline.length * 7 + 3);
  const words = (o.headline.trim() || "Loud music, quiet fields").split(/\s+/).slice(0, 8);
  let ci = 0;
  const chips = words
    .map((w) => {
      const letters = Array.from(w)
        .map((ch) => {
          const [bg, fg] = p.papers[Math.floor(r() * p.papers.length)];
          const face = FACES[(ci * 3 + Math.floor(r() * 5)) % FACES.length];
          const up = /[a-z]/.test(ch) && r() > 0.45 ? ch.toUpperCase() : ch;
          const c = [cutRect(r, 7), cutRect(r, 7), cutRect(r, 7)];
          const rot = (r() - 0.5) * 9;
          const dy = (r() - 0.5) * 0.08;
          const size = 0.86 + r() * 0.22;
          ci++;
          return `<span class="cl-chip" data-rot="${rot.toFixed(2)}" data-dy="${dy.toFixed(3)}" style="--pb:${bg};--pf:${fg};--c0:${c[0]};--c1:${c[1]};--c2:${c[2]};font-family:${face.replace(/"/g, "'")};font-size:${size.toFixed(2)}em;transform:translateY(${dy.toFixed(3)}em) rotate(${rot.toFixed(2)}deg)">${esc(up)}</span>`;
        })
        .join("");
      return `<span class="cl-word">${letters}</span>`;
    })
    .join(" ");
  const nr = seeded(99);
  const nc = [cutRect(nr, 2.2), cutRect(nr, 2.2), cutRect(nr, 2.2)];
  const ps = pieces(p)
    .map((pc, i) => `<div class="cl-piece" data-piece="${i}" aria-hidden="true"><svg viewBox="${pc.vb}" focusable="false">${SHADOW}${pc.svg}</svg></div>`)
    .join("");
  return `<div class="dl-cl f0" style="--bg:${p.bg};--ink:${p.ink};--muted:${p.muted};--note:${p.note};--noteInk:${p.noteInk};--nc0:${nc[0]};--nc1:${nc[1]};--nc2:${nc[2]}">
<style>${CSS}</style>
<svg class="cl-fibre" aria-hidden="true" focusable="false" width="100%" height="100%"><filter id="cl-fib"><feTurbulence type="fractalNoise" baseFrequency=".8 .5" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .25  0 0 0 .3 0"/></filter><rect width="100%" height="100%" filter="url(#cl-fib)"/></svg>
${ps}
<header class="cl-nav">
<a class="cl-brand" href="#" aria-label="${esc(o.brand)} home"><i aria-hidden="true">PM</i>${esc(o.brand)}</a>
<nav class="cl-links" aria-label="Primary"><a href="#">Line-up</a><a href="#">Camping</a><a href="#">Zine tent</a></nav>
</header>
<h1 class="cl-h1"><span class="cl-sr">${esc(words.join(" "))}</span><span class="cl-shadow" aria-hidden="true">${chips}</span></h1>
<div class="cl-tape" aria-hidden="true" data-tape="0"></div><div class="cl-tape" aria-hidden="true" data-tape="1"></div>
<div class="cl-note">
<p class="cl-sub">Two days of guitars, choirs and dance tents in an old paper mill by the river. Bring a blanket, a pen pal and something to swap at the zine tent.</p>
<div class="cl-ctas"><a class="cl-btn" href="#">${esc(o.cta)}</a><a class="cl-link" href="#">See the line-up</a></div>
</div>
<div class="cl-tools"><button class="cl-tool" type="button" data-shuffle><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h3l7 8h4M2 13h3l2-2.3M10.5 7.3 12 5h4M14 3l2 2-2 2M14 11l2 2-2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Shuffle the collage</button></div>
<p class="cl-sr" aria-live="polite" data-live></p>
</div>`;
}

interface Piece {
  el: HTMLElement;
  def: PieceDef;
  x: number;
  y: number;
  tx: number;
  ty: number;
  rot: number;
  held: boolean;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-cl");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const grain = addGrain(el, 0.06, 41);
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const defs = pieces(pal(o));
  const chips = Array.from(el.querySelectorAll<HTMLElement>(".cl-chip"));
  const tapes = Array.from(el.querySelectorAll<HTMLElement>(".cl-tape"));
  const list: Piece[] = Array.from(el.querySelectorAll<HTMLElement>(".cl-piece")).map((pe, i) => ({ el: pe, def: defs[i], x: 0, y: 0, tx: 0, ty: 0, rot: defs[i].wide[3], held: false }));
  const fps = Math.max(8, Math.min(12, o.fps));
  const amt = Math.max(0, o.jitter);
  let W = 1;
  let H = 1;

  const layout = () => {
    W = el.clientWidth;
    H = el.clientHeight;
    const narrow = W < 760;
    const m = Math.min(W, H * 1.5);
    for (const pc of list) {
      const [lx, ly, size, rot] = narrow ? pc.def.narrow : pc.def.wide;
      const [, , vw, vh] = pc.def.vb.split(" ").map(Number);
      const w = (size / 100) * m * (narrow ? 1.25 : 1);
      pc.el.style.width = `${w}px`;
      pc.el.style.height = `${(w * vh) / vw}px`;
      pc.x = pc.tx = (lx / 100) * W;
      pc.y = pc.ty = (ly / 100) * H;
      pc.rot = rot;
    }
    // Tape strips across the corners of the photo and the ticket.
    const anchor = (i: number, t: HTMLElement, dx: number, dy: number, rot: number) => {
      const pc = list[i];
      if (!pc) return;
      t.style.width = `${Math.max(60, parseFloat(pc.el.style.width) * 0.32)}px`;
      t.style.height = "26px";
      t.style.left = `${pc.x + dx * parseFloat(pc.el.style.width)}px`;
      t.style.top = `${pc.y + dy * parseFloat(pc.el.style.height)}px`;
      t.style.transform = `rotate(${rot}deg)`;
    };
    if (tapes[0]) anchor(1, tapes[0], -0.08, -0.06, -24);
    if (tapes[1]) anchor(5, tapes[1], 0.7, -0.18, 18);
  };

  let frame = 0;
  const stepFrame = () => {
    frame++;
    const v = frame % 3;
    el.classList.remove("f0", "f1", "f2");
    el.classList.add(`f${v}`);
    const r = seeded(frame * 131);
    for (const c of chips) {
      const rot = Number(c.dataset.rot) + (r() - 0.5) * 1.4 * amt;
      const dy = Number(c.dataset.dy);
      c.style.transform = `translate(${((r() - 0.5) * 1.6 * amt).toFixed(2)}px, calc(${dy}em + ${((r() - 0.5) * 1.6 * amt).toFixed(2)}px)) rotate(${rot.toFixed(2)}deg)`;
    }
    for (const pc of list) {
      // Held pieces follow the hand, but only on animation frames: a choppy, hand-animated drag.
      pc.x += (pc.tx - pc.x) * (pc.held ? 0.85 : 0.5);
      pc.y += (pc.ty - pc.y) * (pc.held ? 0.85 : 0.5);
      const jr = pc.held ? (r() - 0.5) * 6 : (r() - 0.5) * 1.6 * amt;
      const jx = (r() - 0.5) * 2 * amt;
      const jy = (r() - 0.5) * 2 * amt;
      const lift = pc.held ? " scale(1.08)" : "";
      pc.el.style.transform = `translate(${(pc.x + jx).toFixed(1)}px,${(pc.y + jy).toFixed(1)}px) rotate(${(pc.rot + jr).toFixed(2)}deg)${lift}`;
    }
  };
  const still = () => {
    el.classList.remove("f1", "f2");
    el.classList.add("f0");
    for (const pc of list) {
      pc.x = pc.tx;
      pc.y = pc.ty;
      pc.el.style.transform = `translate(${pc.x.toFixed(1)}px,${pc.y.toFixed(1)}px) rotate(${pc.rot.toFixed(2)}deg)`;
    }
  };

  layout();
  if (reduced) still();
  else stepFrame();

  // Drag a piece: it lifts (bigger, wobbling) and follows the pointer in stop-motion steps.
  let held: Piece | null = null;
  let grab = { dx: 0, dy: 0 };
  const sx = () => W / (el.getBoundingClientRect().width || 1);
  if (!o.card)
    for (const pc of list) {
      L.on(pc.el, "pointerdown", (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        const s = sx();
        held = pc;
        pc.held = true;
        pc.el.classList.add("is-held");
        pc.el.setPointerCapture(e.pointerId);
        grab = { dx: (e.clientX - b.left) * s - pc.x, dy: (e.clientY - b.top) * s - pc.y };
      });
      L.on(pc.el, "pointermove", (e: PointerEvent) => {
        if (held !== pc) return;
        const b = el.getBoundingClientRect();
        const s = sx();
        pc.tx = (e.clientX - b.left) * s - grab.dx;
        pc.ty = (e.clientY - b.top) * s - grab.dy;
        if (reduced) still();
      });
      const drop = () => {
        if (held !== pc) return;
        held = null;
        pc.held = false;
        pc.el.classList.remove("is-held");
        if (reduced) still();
      };
      L.on(pc.el, "pointerup", drop);
      L.on(pc.el, "pointercancel", drop);
    }

  const shuffle = () => {
    const r = seeded(Math.floor(performance.now()));
    const narrow = W < 760;
    for (const pc of list) {
      if (pc.def.name === "arrow") continue;
      const x0 = narrow ? 0.02 : 0.5;
      pc.tx = (x0 + r() * (0.94 - x0 - 0.1)) * W;
      pc.ty = (narrow ? 0.42 + r() * 0.32 : 0.1 + r() * 0.72) * H;
      pc.rot = (r() - 0.5) * 30;
    }
    if (reduced) still();
    if (liveRegion) liveRegion.textContent = "The collage pieces are rearranged.";
  };
  const shuffleBtn = el.querySelector<HTMLButtonElement>("[data-shuffle]");
  if (shuffleBtn) L.on(shuffleBtn, "click", shuffle);

  const ro = new ResizeObserver(() => {
    if (Math.abs(el.clientWidth - W) < 2 && Math.abs(el.clientHeight - H) < 2) return;
    layout();
    if (reduced) still();
  });
  ro.observe(el);

  let acc = 0;
  let cardT = 0;
  const loop = frameLoop(
    el,
    (_t, dt) => {
      acc += dt;
      if (o.card) {
        cardT += dt;
        if (cardT > 4) {
          cardT = 0;
          shuffle();
        }
      }
      if (acc >= 1 / fps) {
        acc = 0;
        stepFrame();
      }
    },
    reduced,
    0,
  );

  return () => {
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
  };
}
