/**
 * Mascot builder studio: a working character maker inside a product-shot
 * browser window. A glossy blob stands on a studio sweep; the panel on the
 * right picks its body shape, its face and its colour. Shapes morph point by
 * point on a spring (the blob hops and squashes as it changes), the face pops
 * in, blinks on its own and follows the cursor, and the export pill writes a
 * real SVG file or a 1024 px transparent PNG of exactly what is on screen.
 */
import { downloadBlob, esc, FONTS, frameLoop, hash2, listeners, luminance, mixHex, onColor, prefersReducedMotion, slug, spring } from "./_kit";

export interface Opts {
  product: string;
  name: string;
  shape: string;
  face: string;
  color: string;
  backdrop: string;
  wobble: number;
  follow: boolean;
  card: boolean;
  embedded: boolean;
}

export const SHAPES: { id: string; label: string }[] = [
  { id: "pebble", label: "Pebble" },
  { id: "toast", label: "Toast" },
  { id: "bean", label: "Bean" },
  { id: "drop", label: "Drop" },
  { id: "star", label: "Star" },
  { id: "cloud", label: "Cloud" },
];

export const FACES: { id: string; label: string }[] = [
  { id: "content", label: "Content" },
  { id: "beaming", label: "Beaming" },
  { id: "dozy", label: "Dozy" },
  { id: "smug", label: "Smug" },
  { id: "shook", label: "Shook" },
  { id: "cheeky", label: "Cheeky" },
  { id: "grumpy", label: "Grumpy" },
  { id: "starstruck", label: "Starstruck" },
];

const SWATCHES: { label: string; hex: string }[] = [
  { label: "Liquorice", hex: "#1d1a22" },
  { label: "Tomato", hex: "#e5533c" },
  { label: "Marigold", hex: "#f2b13a" },
  { label: "Sage", hex: "#94b49a" },
  { label: "Lagoon", hex: "#2f7f8a" },
  { label: "Bubblegum", hex: "#f2a0b8" },
  { label: "Oat milk", hex: "#efe6d6" },
];

/** Face height inside the body (0 = top, 1 = floor) per shape. */
const FACE_Y: Record<string, number> = { pebble: 0.47, toast: 0.5, bean: 0.4, drop: 0.62, star: 0.53, cloud: 0.5 };
/** Faces that blink (open eyes). */
const BLINKS = new Set(["content", "smug", "shook", "cheeky", "grumpy"]);

const N = 64;
const R = 118;
const CX = 200;
const FLOOR = 322;

/** The outline of a body shape: N points in unit space, starting at the top and running clockwise. */
export function shapePoints(id: string): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const th = -Math.PI / 2 + u * Math.PI * 2;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const phi = u * Math.PI * 2;
    let x: number;
    let y: number;
    switch (id) {
      case "toast": {
        // A bread slice: squared body with a crown that bulges past the sides.
        const e = 2 / 4.4;
        x = 0.8 * Math.sign(c) * Math.pow(Math.abs(c), e);
        y = 0.86 * Math.sign(s) * Math.pow(Math.abs(s), e);
        const crown = Math.min(1, Math.max(0, (-y - 0.28) / 0.5));
        x *= 1 + 0.2 * Math.sin(crown * Math.PI * 0.85);
        if (y < 0) y -= 0.1 * crown * crown;
        break;
      }
      case "bean": {
        x = 0.68 * c + 0.05 * Math.sin(2 * th);
        y = 1.06 * s;
        break;
      }
      case "drop": {
        const t = phi;
        x = 1.12 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.2);
        y = -1.04 * Math.cos(t) + 0.06;
        break;
      }
      case "star": {
        const r = 0.72 + 0.32 * Math.pow((Math.cos(5 * phi) + 1) / 2, 1.7);
        x = r * c;
        y = r * s;
        break;
      }
      case "cloud": {
        const r = 0.84 + 0.13 * Math.pow(Math.abs(Math.cos(3.5 * phi)), 0.7);
        x = r * c * 1.1;
        y = r * s * 0.9;
        if (y > 0.58) y = 0.58 + (y - 0.58) * 0.3;
        break;
      }
      default: {
        // A river pebble: almost elliptical, a little fuller at the bottom.
        const e = 2 / 2.25;
        x = Math.sign(c) * Math.pow(Math.abs(c), e) * (1 + 0.05 * s);
        y = 0.84 * Math.sign(s) * Math.pow(Math.abs(s), e);
      }
    }
    out.push([x, y]);
  }
  return out;
}

/** Closed Catmull-Rom spline through the points, as an SVG path. */
function smoothPath(p: [number, number][]): string {
  const n = p.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n];
    const p1 = p[i];
    const p2 = p[(i + 1) % n];
    const p3 = p[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + "Z";
}

function starPath(cx: number, cy: number, ro: number, ri: number): string {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? ri : ro;
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
  }
  return d + "Z";
}

/**
 * The face, centred on 0,0 (eyes at y -6, mouth around y 26). Eyes sit in
 * `.mb-eyes` so they can look around and blink; `ink` draws the features,
 * `catchlight` the small reflection in open eyes.
 */
export function faceSvg(id: string, ink: string, catchlight: string): string {
  const st = `fill="none" stroke="${ink}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"`;
  const cheeks = `<ellipse cx="-50" cy="14" rx="10" ry="6" fill="#ff8b95" opacity=".55"/><ellipse cx="50" cy="14" rx="10" ry="6" fill="#ff8b95" opacity=".55"/>`;
  const oval = (x: number, ry = 11.5) => `<ellipse cx="${x}" cy="-6" rx="8.5" ry="${ry}" fill="${ink}"/><circle cx="${x + 3}" cy="-10" r="2.7" fill="${catchlight}"/>`;
  const arcUp = (x: number) => `<path d="M${x - 10} -1 Q${x} -16 ${x + 10} -1" ${st}/>`;
  const tongue = "#ff6f86";
  switch (id) {
    case "beaming":
      return `<g class="mb-eyes">${arcUp(-32)}${arcUp(32)}</g><g class="mb-mouth"><path d="M-19 15 Q0 17 19 15 Q18 41 0 41 Q-18 41 -19 15Z" fill="${ink}"/><path d="M-10 35 Q0 26 10 35 Q6 41 0 41 Q-6 41 -10 35Z" fill="${tongue}"/></g>${cheeks}`;
    case "dozy":
      return `<g class="mb-eyes"><path d="M-42 -5 Q-32 4 -22 -5" ${st}/><path d="M22 -5 Q32 4 42 -5" ${st}/></g><g class="mb-mouth"><ellipse cx="0" cy="26" rx="5.5" ry="6.5" fill="${ink}"/><path d="M48 -44 h11 l-11 11 h11" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></g>`;
    case "smug": {
      const lid = (x: number) => `<path d="M${x - 9} -7 L${x + 9} -7 Q${x + 9} 6 ${x} 6 Q${x - 9} 6 ${x - 9} -7Z" fill="${ink}"/><path d="M${x - 12} -9 L${x + 12} -8" ${st}/>`;
      return `<g class="mb-eyes">${lid(-32)}${lid(32)}</g><g class="mb-mouth"><path d="M-12 26 Q6 31 17 18" ${st}/></g>`;
    }
    case "shook": {
      const ring = (x: number) => `<circle cx="${x}" cy="-8" r="14" fill="none" stroke="${ink}" stroke-width="4.5"/><circle class="mb-pupil" cx="${x}" cy="-6" r="5" fill="${ink}"/>`;
      return `<g class="mb-eyes">${ring(-32)}${ring(32)}</g><g class="mb-mouth"><ellipse cx="0" cy="31" rx="9" ry="12" fill="${ink}"/></g>`;
    }
    case "cheeky":
      return `<g class="mb-eyes">${oval(-32)}${arcUp(32)}</g><g class="mb-mouth"><path d="M-17 19 Q0 34 17 19" ${st}/><path d="M2 27 Q3 40 10 38 Q15 35 12 25" fill="${tongue}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/></g>${cheeks}`;
    case "grumpy":
      return `<g class="mb-eyes">${oval(-32, 9)}${oval(32, 9)}<path d="M-46 -25 L-20 -17" ${st}/><path d="M46 -25 L20 -17" ${st}/></g><g class="mb-mouth"><path d="M-14 33 Q0 21 14 33" ${st}/></g>`;
    case "starstruck":
      return `<g class="mb-eyes"><path d="${starPath(-32, -6, 14, 6)}" fill="${ink}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="${starPath(32, -6, 14, 6)}" fill="${ink}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/></g><g class="mb-mouth"><path d="M-21 15 Q0 18 21 15 Q17 41 0 41 Q-17 41 -21 15Z" fill="${ink}"/></g>${cheeks}`;
    default:
      return `<g class="mb-eyes">${oval(-32)}${oval(32)}</g><g class="mb-mouth"><path d="M-14 21 Q0 35 14 21" ${st}/></g>`;
  }
}

function bodyColors(color: string, backdrop: string) {
  const dark = luminance(color) < 0.12;
  return {
    light: mixHex(color, "#ffffff", dark ? 0.34 : 0.3),
    base: color,
    deep: mixHex(color, "#000000", dark ? 0.5 : 0.42),
    rim: mixHex(backdrop, "#ffffff", 0.45),
    ink: onColor(color),
    catchlight: luminance(color) > 0.36 ? "#ffffff" : mixHex(color, "#000000", 0.2),
    shadow: mixHex(backdrop, "#1a1208", 0.7),
    spec: dark ? 0.5 : 0.62,
  };
}

const NAME = ".dl-mb";
const CSS = `
${NAME}{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;container-type:inline-size;color:#17141c;font-family:${FONTS.sans};background:radial-gradient(120% 90% at 50% 0%,var(--page-hi),var(--page) 60%,var(--page-lo));-webkit-font-smoothing:antialiased}
${NAME} *{box-sizing:border-box}
${NAME} .mb-wrap{min-height:100%;display:grid;place-items:center;padding:clamp(16px,4cqi,56px) clamp(12px,4cqi,56px)}
${NAME} .mb-win{width:min(1120px,100%);background:#fbf9f5;border-radius:18px;box-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 0 0 1px rgba(40,30,20,.08),0 30px 60px -28px rgba(50,35,20,.45),0 12px 24px -16px rgba(50,35,20,.3);overflow:hidden}
${NAME} .mb-bar{display:flex;align-items:center;gap:14px;height:44px;padding:0 16px;border-bottom:1px solid #ebe6de;background:#f4f1eb}
${NAME} .mb-dots{display:flex;gap:7px}${NAME} .mb-dots i{width:11px;height:11px;border-radius:50%;background:#d9d3ca}
${NAME} .mb-dots i:nth-child(1){background:#ee8a75}${NAME} .mb-dots i:nth-child(2){background:#f1c46a}${NAME} .mb-dots i:nth-child(3){background:#9cc49a}
${NAME} .mb-url{flex:0 1 340px;margin:0 auto;height:26px;border-radius:8px;background:#fbf9f5;border:1px solid #e6e0d7;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;color:#5f5a62}
${NAME} .mb-url svg{width:11px;height:11px}
${NAME} .mb-logo{display:flex;align-items:center;gap:8px;font:600 16px/1 ${FONTS.round};letter-spacing:-.01em}
${NAME} .mb-logo svg{width:20px;height:20px}
${NAME} .mb-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px}
${NAME} .mb-stage{position:relative;min-height:560px;background:radial-gradient(64% 58% at 50% 44%,var(--sweep-hi),var(--sweep) 62%,var(--sweep-lo) 100%);overflow:hidden;touch-action:pan-y}
${NAME} .mb-stage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(180deg,transparent,rgba(60,40,20,.06));pointer-events:none}
${NAME} .mb-char{position:absolute;left:50%;top:50%;width:min(86%,520px);aspect-ratio:1;transform:translate(-50%,-46%);overflow:visible}
${NAME} .mb-meet{position:absolute;left:28px;top:24px;margin:0;z-index:2}
${NAME} .mb-meet span{display:block;font-size:13px;color:#5d5650}
${NAME} .mb-meet b{display:block;font:600 clamp(28px,3.4cqi,40px)/1.05 ${FONTS.round};letter-spacing:-.02em}
${NAME} .mb-hint{position:absolute;left:28px;bottom:20px;margin:0;max-width:44ch;font-size:13px;line-height:1.45;color:#5d5650;z-index:2}
${NAME} .mb-shuffle{position:absolute;right:20px;top:20px;z-index:2;display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(23,20,28,.14);background:rgba(255,255,255,.7);backdrop-filter:blur(8px);font:550 13.5px/1 ${FONTS.sans};color:#17141c;cursor:pointer;transition:transform .5s cubic-bezier(.3,1.7,.5,1),background .2s}
${NAME} .mb-shuffle svg{width:18px;height:18px;transition:transform .6s cubic-bezier(.3,1.6,.5,1)}
${NAME} .mb-shuffle:hover{background:#fff;transform:translateY(-2px)}${NAME} .mb-shuffle:hover svg{transform:rotate(180deg)}
${NAME} .mb-shuffle:active{transform:scale(.96)}
${NAME} .mb-panel{border-left:1px solid #ebe6de;padding:22px 22px 20px;display:flex;flex-direction:column;gap:20px;background:#fbf9f5}
${NAME} fieldset{border:0;margin:0;padding:0;min-width:0}
${NAME} legend{padding:0;margin-bottom:10px;font:600 14px/1 ${FONTS.sans};display:flex;justify-content:space-between;width:100%}
${NAME} legend small{font-weight:450;color:#6e6a72;font-size:12.5px}
${NAME} .mb-opts{display:grid;gap:8px}
${NAME} .mb-shapes{grid-template-columns:repeat(3,1fr)}
${NAME} .mb-faces{grid-template-columns:repeat(4,1fr)}
${NAME} .mb-opt{position:relative;display:block}
${NAME} .mb-opt input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}
${NAME} .mb-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:100%;min-height:58px;padding:9px 4px 8px;border-radius:12px;background:#f1ede6;border:1px solid transparent;font-size:12px;color:#4e4954;transition:transform .45s cubic-bezier(.3,1.7,.5,1),background .2s,border-color .2s,box-shadow .3s}
${NAME} .mb-tile svg{width:36px;height:36px;overflow:visible}
${NAME} .mb-faces .mb-tile svg{width:42px;height:34px}
${NAME} .mb-opt:hover .mb-tile{transform:translateY(-2px);background:#ebe5dc}
${NAME} .mb-opt:hover .mb-tile svg{animation:mb-wig .7s cubic-bezier(.3,1.5,.5,1)}
@keyframes mb-wig{0%{transform:rotate(0)}30%{transform:rotate(-9deg) scale(1.06)}60%{transform:rotate(6deg)}100%{transform:rotate(0)}}
${NAME} .mb-opt input:checked+.mb-tile{background:#fff;border-color:#17141c;color:#17141c;box-shadow:0 6px 14px -8px rgba(30,20,10,.35)}
${NAME} .mb-opt input:focus-visible+.mb-tile,${NAME} .mb-sw input:focus-visible+i{outline:2px solid #3d4bff;outline-offset:2px}
${NAME} .mb-sws{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
${NAME} .mb-sw{position:relative;width:29px;height:29px}
${NAME} .mb-sw input{position:absolute;inset:0;margin:0;opacity:0;cursor:pointer;z-index:1;width:100%;height:100%}
${NAME} .mb-sw i{display:block;width:100%;height:100%;border-radius:50%;background:var(--c);box-shadow:inset 0 -3px 6px rgba(0,0,0,.18),inset 0 2px 3px rgba(255,255,255,.35),0 0 0 1px rgba(23,20,28,.12);transition:transform .45s cubic-bezier(.3,1.7,.5,1)}
${NAME} .mb-sw:hover i{transform:scale(1.12)}
${NAME} .mb-sw input:checked+i{box-shadow:inset 0 -3px 6px rgba(0,0,0,.18),0 0 0 2px #fbf9f5,0 0 0 4px #17141c}
${NAME} .mb-custom i{background:conic-gradient(from 200deg,#e5533c,#f2b13a,#94b49a,#2f7f8a,#f2a0b8,#e5533c)}
${NAME} .mb-custom input[type=color]{cursor:pointer;border:0;padding:0}
${NAME} .mb-export{margin-top:auto;display:flex;align-items:center;gap:4px;padding:5px 5px 5px 18px;border-radius:999px;background:#17141c;color:#fbf9f5}
${NAME} .mb-export span{font-size:13.5px;font-weight:550;margin-right:auto}
${NAME} .mb-export button{position:relative;height:36px;padding:0 16px;border:0;border-radius:999px;background:transparent;color:#fbf9f5;font:600 13px/1 ${FONTS.sans};cursor:pointer;transition:background .2s,color .2s,transform .4s cubic-bezier(.3,1.7,.5,1)}
${NAME} .mb-export button:hover{background:#fbf9f5;color:#17141c}
${NAME} .mb-export button:active{transform:scale(.94)}
${NAME} .mb-export button:focus-visible{outline:2px solid #8f99ff;outline-offset:2px}
${NAME} .mb-status{min-height:18px;margin:-10px 0 0;font-size:12.5px;color:#4e4954}
${NAME} .mb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${NAME} :focus-visible{outline:2px solid #3d4bff;outline-offset:2px}
@container (max-width:860px){
  ${NAME} .mb-grid{grid-template-columns:1fr}
  ${NAME} .mb-stage{min-height:0;aspect-ratio:1/0.92}
  ${NAME} .mb-char{width:min(92%,440px);transform:translate(-50%,-44%)}
  ${NAME} .mb-panel{border-left:0;border-top:1px solid #ebe6de;padding:18px 16px}
  ${NAME} .mb-shapes{grid-template-columns:repeat(6,minmax(52px,1fr))}
  ${NAME} .mb-shapes .mb-tile{font-size:11px;padding:8px 2px 6px}
  ${NAME} .mb-shapes .mb-tile svg{width:28px;height:28px}
  ${NAME} .mb-meet{left:18px;top:16px}
  ${NAME} .mb-shuffle{right:14px;top:14px}
  ${NAME} .mb-hint{left:18px;right:18px;bottom:12px;font-size:12px}
  ${NAME} .mb-url{display:none}
  ${NAME} .mb-bar{justify-content:space-between}
}
@container (max-width:420px){
  ${NAME} .mb-wrap{padding:10px 8px}
  ${NAME} .mb-shapes{grid-template-columns:repeat(3,1fr)}
  ${NAME} .mb-stage{aspect-ratio:1/1}
  ${NAME} .mb-hint{display:none}
}
`;

function pageVars(o: Opts): string {
  const b = o.backdrop;
  return [
    `--page:${mixHex(b, "#6b5640", 0.14)}`,
    `--page-hi:${mixHex(b, "#ffffff", 0.2)}`,
    `--page-lo:${mixHex(b, "#3d2c1c", 0.24)}`,
    `--sweep:${b}`,
    `--sweep-hi:${mixHex(b, "#ffffff", 0.55)}`,
    `--sweep-lo:${mixHex(b, "#3a2a1a", 0.16)}`,
  ].join(";");
}

/** Thumbnail path of a shape in a 40 x 40 box. */
function shapeThumb(id: string): string {
  const pts = shapePoints(id).map(([x, y]) => [20 + x * 16.5, 21 + y * 16.5] as [number, number]);
  return smoothPath(pts);
}

function pickColor(o: Opts): string {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(o.color) ? o.color : SWATCHES[0].hex;
}

export function markup(o: Opts): string {
  const product = o.product.trim() || "Moodling";
  const name = o.name.trim() || "Pip";
  const shape = SHAPES.some((s) => s.id === o.shape) ? o.shape : "pebble";
  const face = FACES.some((f) => f.id === o.face) ? o.face : "content";
  const color = pickColor(o);
  const custom = !SWATCHES.some((s) => s.hex.toLowerCase() === color.toLowerCase());
  const shapes = SHAPES.map(
    (s) =>
      `<label class="mb-opt" title="${s.label}"><input type="radio" name="shape" value="${s.id}"${s.id === shape ? " checked" : ""}><span class="mb-tile"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${shapeThumb(s.id)}" fill="#17141c"/><ellipse cx="14" cy="13" rx="4" ry="2.4" fill="#fff" opacity=".45" transform="rotate(-28 14 13)"/></svg>${s.label}</span></label>`,
  ).join("");
  const faces = FACES.map(
    (f) =>
      `<label class="mb-opt" title="${f.label}"><input type="radio" name="face" value="${f.id}"${f.id === face ? " checked" : ""}><span class="mb-tile"><svg viewBox="-62 -50 124 100" aria-hidden="true">${faceSvg(f.id, "#17141c", "#f1ede6")}</svg><span class="mb-sr">${f.label}</span></span></label>`,
  ).join("");
  const sws =
    SWATCHES.map(
      (s) =>
        `<label class="mb-sw" title="${s.label}"><input type="radio" name="color" value="${s.hex}"${!custom && s.hex.toLowerCase() === color.toLowerCase() ? " checked" : ""} aria-label="${s.label}"><i style="--c:${s.hex}"></i></label>`,
    ).join("") +
    `<label class="mb-sw mb-custom" title="Any colour"><input type="color" value="${esc(color.length === 4 ? mixHex(color, color, 0) : color)}" aria-label="Pick any colour"><i></i></label>`;
  const host = `${slug(product)}.app/new`;
  return `<div class="dl-mb" style="${pageVars(o)}">
<style>${CSS}</style>
<div class="mb-wrap">
<div class="mb-win" role="group" aria-label="${esc(product)} mascot builder">
<div class="mb-bar"><span class="mb-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="mb-url" aria-hidden="true"><svg viewBox="0 0 12 12"><rect x="2" y="5" width="8" height="6" rx="1.5" fill="#8a848c"/><path d="M4 5V3.6a2 2 0 0 1 4 0V5" fill="none" stroke="#8a848c" stroke-width="1.3"/></svg>${esc(host)}</span><span class="mb-logo"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c4.6 0 7.5 3.4 7.5 7.6 0 4.5-3 7.4-7.5 7.4S2.5 14.6 2.5 10.1C2.5 5.9 5.4 2.5 10 2.5Z" fill="#17141c"/><circle cx="7.6" cy="9.4" r="1.3" fill="#fbf9f5"/><circle cx="12.4" cy="9.4" r="1.3" fill="#fbf9f5"/><path d="M8 12.4q2 1.6 4 0" stroke="#fbf9f5" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>${esc(product)}</span></div>
<div class="mb-grid">
<div class="mb-stage">
<p class="mb-meet"><span>Meet your mascot</span><b>${esc(name)}</b></p>
<button type="button" class="mb-shuffle"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h3.5c2.6 0 3.9 8 7 8H17M3 14h3.5c1.3 0 2.2-1.6 3-3.4M13.5 6H17m-2-2 2 2-2 2m0 4 2 2-2 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Shuffle</button>
<svg class="mb-char" viewBox="0 0 400 400" role="img" aria-label="${esc(name)}, a glossy ${shape} mascot looking ${face}">
<defs>
<radialGradient data-id="body" cx=".34" cy=".26" r=".9"><stop offset="0" class="mb-s1"/><stop offset=".5" class="mb-s2"/><stop offset="1" class="mb-s3"/></radialGradient>
<radialGradient data-id="shadow"><stop offset="0" class="mb-sh" stop-opacity=".55"/><stop offset=".6" class="mb-sh" stop-opacity=".2"/><stop offset="1" class="mb-sh" stop-opacity="0"/></radialGradient>
<filter data-id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
<filter data-id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath data-id="clip"><path class="mb-clip"/></clipPath>
</defs>
<ellipse class="mb-shadow" cx="200" cy="${FLOOR + 3}" rx="100" ry="13"/><ellipse class="mb-ao" cx="200" cy="${FLOOR + 1}" rx="60" ry="5"/>
<g class="mb-figure">
<path class="mb-body"/>
<g class="mb-lit">
<path class="mb-rim" fill="none" stroke-width="11"/>
<ellipse class="mb-spec" fill="#ffffff"/>
<circle class="mb-spec2" fill="#ffffff" opacity=".85"/>
</g>
<g class="mb-face"></g>
</g>
</svg>
<p class="mb-hint">Pick a shape, a face and a colour. ${esc(name)} keeps an eye on your cursor.</p>
</div>
<div class="mb-panel">
<fieldset><legend>Shape <small class="mb-shape-now">${SHAPES.find((s) => s.id === shape)?.label ?? ""}</small></legend><div class="mb-opts mb-shapes">${shapes}</div></fieldset>
<fieldset><legend>Expression <small class="mb-face-now">${FACES.find((f) => f.id === face)?.label ?? ""}</small></legend><div class="mb-opts mb-faces">${faces}</div></fieldset>
<fieldset><legend>Colour</legend><div class="mb-sws">${sws}</div></fieldset>
<div class="mb-export" role="group" aria-label="Export"><span>Export as</span><button type="button" data-fmt="png" aria-label="Download PNG">PNG</button><button type="button" data-fmt="svg" aria-label="Download SVG">SVG</button></div>
<p class="mb-status" role="status" aria-live="polite"></p>
</div>
</div>
</div>
</div>
</div>`;
}

let uid = 0;

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-mb");
  const svg = el?.querySelector<SVGSVGElement>(".mb-char");
  if (!el || !svg) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const name = o.name.trim() || "Pip";
  const id = `mb${++uid}`;

  // Give every gradient, filter and clip an id unique to this instance.
  for (const d of Array.from(svg.querySelectorAll<SVGElement>("[data-id]"))) d.id = `${id}-${d.dataset.id}`;
  const q = <T extends Element>(sel: string) => svg.querySelector<T>(sel);
  const body = q<SVGPathElement>(".mb-body");
  const clip = q<SVGPathElement>(".mb-clip");
  const rim = q<SVGPathElement>(".mb-rim");
  const lit = q<SVGGElement>(".mb-lit");
  const spec = q<SVGEllipseElement>(".mb-spec");
  const spec2 = q<SVGCircleElement>(".mb-spec2");
  const faceG = q<SVGGElement>(".mb-face");
  const shadow = q<SVGEllipseElement>(".mb-shadow");
  const ao = q<SVGEllipseElement>(".mb-ao");
  const status = el.querySelector<HTMLElement>(".mb-status");
  body?.setAttribute("fill", `url(#${id}-body)`);
  lit?.setAttribute("clip-path", `url(#${id}-clip)`);
  rim?.setAttribute("filter", `url(#${id}-soft)`);
  spec?.setAttribute("filter", `url(#${id}-soft2)`);
  shadow?.setAttribute("fill", `url(#${id}-shadow)`);

  const state = {
    shape: SHAPES.some((s) => s.id === o.shape) ? o.shape : "pebble",
    face: FACES.some((f) => f.id === o.face) ? o.face : "content",
    color: pickColor(o),
  };
  let from = shapePoints(state.shape);
  let to = from;
  const morph = spring(1, 150, 11);
  const squash = spring(0, 260, 12);
  const hop = spring(0, 220, 16);
  const pop = spring(1, 240, 13);
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let colors = bodyColors(state.color, o.backdrop);
  let blinkAt = 2.2;
  let lastInput = -10;
  let now = 0;

  const paintColors = () => {
    colors = bodyColors(state.color, o.backdrop);
    const set = (sel: string, c: string) => svg.querySelectorAll(sel).forEach((s) => s.setAttribute("stop-color", c));
    set(".mb-s1", colors.light);
    set(".mb-s2", colors.base);
    set(".mb-s3", colors.deep);
    set(".mb-sh", colors.shadow);
    ao?.setAttribute("fill", colors.shadow);
    ao?.setAttribute("filter", `url(#${id}-soft2)`);
    rim?.setAttribute("stroke", colors.rim);
    rim?.setAttribute("opacity", luminance(state.color) < 0.2 ? ".38" : ".55");
    spec?.setAttribute("opacity", String(colors.spec));
    if (faceG) faceG.innerHTML = faceSvg(state.face, colors.ink, colors.catchlight);
    const label = SHAPES.find((s) => s.id === state.shape)?.label.toLowerCase() ?? state.shape;
    const mood = FACES.find((f) => f.id === state.face)?.label.toLowerCase() ?? state.face;
    svg.setAttribute("aria-label", `${name}, a glossy ${label}-shaped mascot looking ${mood}`);
    const sn = el.querySelector(".mb-shape-now");
    const fn = el.querySelector(".mb-face-now");
    if (sn) sn.textContent = SHAPES.find((s) => s.id === state.shape)?.label ?? "";
    if (fn) fn.textContent = FACES.find((f) => f.id === state.face)?.label ?? "";
  };

  /** Current outline in SVG space plus its bounding box. */
  const outline = (time: number, still: boolean) => {
    const m = still ? 1 : morph.x;
    const alive = still ? 0 : 1;
    const wob = Math.max(0, o.wobble) * alive * (reduced ? 0 : 1);
    const breath = 1 + (reduced || still ? 0 : 0.013 * Math.sin(time * 1.7));
    const sq = still ? 0 : squash.x;
    const sx = (1 + sq) * breath;
    const sy = (1 - sq) / breath;
    const unit: [number, number][] = [];
    let maxY = -9;
    for (let i = 0; i < N; i++) {
      const a = from[i];
      const b = to[i];
      let x = a[0] + (b[0] - a[0]) * m;
      let y = a[1] + (b[1] - a[1]) * m;
      const k = 1 + wob * 0.016 * Math.sin(time * 2.3 + (i / N) * Math.PI * 6) + wob * 0.008 * Math.sin(time * 3.1 - (i / N) * Math.PI * 4);
      x *= k;
      y *= k;
      unit.push([x, y]);
      if (y > maxY) maxY = y;
    }
    const lift = still ? 0 : Math.min(0, hop.x);
    const shear = still ? 0 : look.x * 0.07;
    let minX = 1e9;
    let maxX = -1e9;
    let minY = 1e9;
    const pts = unit.map(([x, y]) => {
      const Y = FLOOR + lift - (maxY - y) * R * sy;
      const X = CX + x * R * sx + (FLOOR - Y) * shear;
      if (X < minX) minX = X;
      if (X > maxX) maxX = X;
      if (Y < minY) minY = Y;
      return [X, Y] as [number, number];
    });
    return { pts, minX, maxX, minY, maxY: FLOOR + lift, lift };
  };

  const render = (time: number, still: boolean) => {
    const g = outline(time, still);
    const d = smoothPath(g.pts);
    body?.setAttribute("d", d);
    clip?.setAttribute("d", d);
    rim?.setAttribute("d", d);
    rim?.setAttribute("transform", "translate(-5 -7)");
    const w = g.maxX - g.minX;
    const h = g.maxY - g.minY;
    spec?.setAttribute("cx", (g.minX + w * 0.33).toFixed(1));
    spec?.setAttribute("cy", (g.minY + h * 0.2).toFixed(1));
    spec?.setAttribute("rx", (w * 0.16).toFixed(1));
    spec?.setAttribute("ry", (h * 0.085).toFixed(1));
    spec?.setAttribute("transform", `rotate(-28 ${(g.minX + w * 0.33).toFixed(1)} ${(g.minY + h * 0.2).toFixed(1)})`);
    spec2?.setAttribute("cx", (g.minX + w * 0.22).toFixed(1));
    spec2?.setAttribute("cy", (g.minY + h * 0.33).toFixed(1));
    spec2?.setAttribute("r", (Math.min(w, h) * 0.028).toFixed(1));
    const lx = still ? 0 : look.x;
    const ly = still ? 0 : look.y;
    const fs = Math.max(0.62, Math.min(1.15, Math.min(w, h) / 205)) * (still ? 1 : pop.x);
    const fy = g.minY + h * (FACE_Y[state.shape] ?? 0.5) + ly * 6;
    const fx = (g.minX + g.maxX) / 2 + lx * 9;
    faceG?.setAttribute("transform", `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(${fs.toFixed(3)})`);
    const eyes = faceG?.querySelector(".mb-eyes");
    const mouth = faceG?.querySelector(".mb-mouth");
    let b = 1;
    if (!still && !reduced && BLINKS.has(state.face)) {
      const p = (time - blinkAt) / 0.17;
      if (p >= 0 && p <= 1) b = 1 - Math.sin(Math.PI * p) * 0.92;
      else if (p > 1) blinkAt = time + 2.4 + hash2(Math.floor(time * 100), 7) * 3.2;
    }
    eyes?.setAttribute("transform", `translate(${(lx * 5).toFixed(2)} ${(ly * 4).toFixed(2)}) translate(0 -6) scale(1 ${b.toFixed(3)}) translate(0 6)`);
    mouth?.setAttribute("transform", `translate(${(lx * 3).toFixed(2)} ${(ly * 2).toFixed(2)})`);
    if (state.face === "shook") faceG?.querySelectorAll(".mb-pupil").forEach((p) => p.setAttribute("transform", `translate(${(lx * 4).toFixed(2)} ${(ly * 3).toFixed(2)})`));
    const spread = 1 + g.lift / 160;
    shadow?.setAttribute("cx", ((g.minX + g.maxX) / 2 - lx * 4).toFixed(1));
    shadow?.setAttribute("rx", (w * 0.5 * spread).toFixed(1));
    shadow?.setAttribute("ry", (12 * spread).toFixed(1));
    shadow?.setAttribute("opacity", String(Math.max(0.35, spread).toFixed(2)));
    ao?.setAttribute("cx", ((g.minX + g.maxX) / 2).toFixed(1));
    ao?.setAttribute("rx", (w * 0.3 * spread).toFixed(1));
    ao?.setAttribute("opacity", Math.max(0, 1 + g.lift / 40).toFixed(2));
    return g;
  };

  const kick = (big: boolean) => {
    if (reduced) return;
    squash.v += big ? 3.4 : 1.6;
    if (big) hop.v -= 330;
  };

  const setShape = (s: string) => {
    if (s === state.shape) return;
    // Re-base the morph from where the outline is right now (in unit space).
    from = from.map((a, i) => [a[0] + (to[i][0] - a[0]) * morph.x, a[1] + (to[i][1] - a[1]) * morph.x] as [number, number]);
    to = shapePoints(s);
    state.shape = s;
    morph.x = reduced ? 1 : 0;
    morph.v = 0;
    morph.target = 1;
    kick(true);
    paintColors();
  };
  const setFace = (f: string) => {
    if (f === state.face) return;
    state.face = f;
    if (!reduced) {
      pop.x = 0.72;
      pop.v = 0;
    }
    kick(false);
    paintColors();
  };
  const setColor = (c: string) => {
    state.color = c;
    kick(false);
    paintColors();
  };

  const syncInputs = () => {
    el.querySelectorAll<HTMLInputElement>('input[name="shape"]').forEach((i) => (i.checked = i.value === state.shape));
    el.querySelectorAll<HTMLInputElement>('input[name="face"]').forEach((i) => (i.checked = i.value === state.face));
    let matched = false;
    el.querySelectorAll<HTMLInputElement>('input[name="color"]').forEach((i) => {
      i.checked = i.value.toLowerCase() === state.color.toLowerCase();
      matched = matched || i.checked;
    });
    const custom = el.querySelector<HTMLInputElement>('input[type="color"]');
    if (custom && !matched) custom.value = state.color;
  };

  const panel = el.querySelector<HTMLElement>(".mb-panel");
  if (panel) {
    L.on(panel, "change", (e: Event) => {
      const t = e.target as HTMLInputElement;
      if (t.name === "shape") setShape(t.value);
      else if (t.name === "face") setFace(t.value);
      else if (t.name === "color") setColor(t.value);
      else if (t.type === "color") {
        el.querySelectorAll<HTMLInputElement>('input[name="color"]').forEach((i) => (i.checked = false));
        setColor(t.value);
      }
      loop.wake();
    });
    L.on(panel, "input", (e: Event) => {
      const t = e.target as HTMLInputElement;
      if (t.type === "color") {
        el.querySelectorAll<HTMLInputElement>('input[name="color"]').forEach((i) => (i.checked = false));
        state.color = t.value;
        paintColors();
        loop.wake();
      }
    });
  }

  const shuffleBtn = el.querySelector<HTMLButtonElement>(".mb-shuffle");
  let shuffleN = 0;
  const shuffle = () => {
    shuffleN++;
    const pick = <T,>(list: T[], skip: (v: T) => boolean) => {
      const pool = list.filter((v) => !skip(v));
      return pool[(Math.floor(now * 997) + shuffleN * 7) % pool.length];
    };
    setShape(pick(SHAPES, (s) => s.id === state.shape).id);
    setFace(pick(FACES, (f) => f.id === state.face).id);
    setColor(pick(SWATCHES, (s) => s.hex === state.color).hex);
    syncInputs();
    if (status) status.textContent = `Shuffled: a ${state.shape} that looks ${state.face}.`;
    loop.wake();
  };
  if (shuffleBtn) L.on(shuffleBtn, "click", shuffle);

  // Export exactly what is selected, at rest.
  const exportSvg = (): string => {
    const g = outline(0, true);
    const d = smoothPath(g.pts);
    const w = g.maxX - g.minX;
    const h = g.maxY - g.minY;
    const size = Math.max(w, h + 20) * 1.16;
    const cx = (g.minX + g.maxX) / 2;
    const cy = (g.minY + g.maxY + 14) / 2;
    const vb = `${(cx - size / 2).toFixed(1)} ${(cy - size / 2).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}`;
    const fs = Math.max(0.62, Math.min(1.15, Math.min(w, h) / 205));
    const fy = g.minY + h * (FACE_Y[state.shape] ?? 0.5);
    const c = colors;
    const sx = g.minX + w * 0.33;
    const sy = g.minY + h * 0.2;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${vb}">
<title>${esc(name)}</title>
<defs>
<radialGradient id="body" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="${c.light}"/><stop offset=".5" stop-color="${c.base}"/><stop offset="1" stop-color="${c.deep}"/></radialGradient>
<radialGradient id="shadow"><stop offset="0" stop-color="${c.shadow}" stop-opacity=".55"/><stop offset=".6" stop-color="${c.shadow}" stop-opacity=".2"/><stop offset="1" stop-color="${c.shadow}" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath id="clip"><path d="${d}"/></clipPath>
</defs>
<ellipse cx="${cx.toFixed(1)}" cy="${FLOOR + 3}" rx="${(w * 0.5).toFixed(1)}" ry="12" fill="url(#shadow)"/>
<path d="${d}" fill="url(#body)"/>
<g clip-path="url(#clip)"><path d="${d}" transform="translate(-5 -7)" fill="none" stroke="${c.rim}" stroke-width="11" opacity="${luminance(state.color) < 0.2 ? ".38" : ".55"}" filter="url(#soft)"/><ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${(w * 0.16).toFixed(1)}" ry="${(h * 0.085).toFixed(1)}" transform="rotate(-28 ${sx.toFixed(1)} ${sy.toFixed(1)})" fill="#ffffff" opacity="${c.spec}" filter="url(#soft2)"/><circle cx="${(g.minX + w * 0.22).toFixed(1)}" cy="${(g.minY + h * 0.33).toFixed(1)}" r="${(Math.min(w, h) * 0.028).toFixed(1)}" fill="#ffffff" opacity=".85"/></g>
<g transform="translate(${cx.toFixed(1)} ${fy.toFixed(1)}) scale(${fs.toFixed(3)})">${faceSvg(state.face, c.ink, c.catchlight)}</g>
</svg>`;
  };
  const fileBase = () => `${slug(name)}-${state.shape}-${state.face}`;
  const say = (msg: string) => {
    if (status) status.textContent = msg;
  };
  const exportAs = (fmt: string) => {
    const text = exportSvg();
    if (fmt === "svg") {
      downloadBlob(new Blob([text], { type: "image/svg+xml" }), `${fileBase()}.svg`);
      say(`Saved ${fileBase()}.svg`);
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 1024;
      const ctx = c.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        say("This browser can't draw the PNG. Try Download SVG instead.");
        return;
      }
      ctx.drawImage(img, 0, 0, 1024, 1024);
      URL.revokeObjectURL(url);
      c.toBlob((blob) => {
        if (!blob) {
          say("The PNG couldn't be created. Try Download SVG instead.");
          return;
        }
        downloadBlob(blob, `${fileBase()}.png`);
        say(`Saved ${fileBase()}.png (1024 px, transparent background)`);
      }, "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      say("The PNG couldn't be created. Try Download SVG instead.");
    };
    img.src = url;
  };
  el.querySelectorAll<HTMLButtonElement>(".mb-export button").forEach((b) => L.on(b, "click", () => exportAs(b.dataset.fmt ?? "png")));

  const stage = el.querySelector<HTMLElement>(".mb-stage");
  if (stage && o.follow && !reduced) {
    L.on(el, "pointermove", (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.55;
      const span = Math.max(r.width, 300);
      look.tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (span * 0.6)));
      look.ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (span * 0.6)));
      lastInput = now;
    });
    L.on(el, "pointerleave", () => {
      look.tx = look.ty = 0;
    });
    L.on(stage, "pointerdown", () => {
      kick(true);
      if (status) status.textContent = "";
    });
  }

  paintColors();

  // Gallery card: cycle a few combinations on a slow loop.
  const tour: [string, string, string][] = [
    ["pebble", "content", "#1d1a22"],
    ["star", "starstruck", "#f2b13a"],
    ["drop", "cheeky", "#e5533c"],
    ["cloud", "dozy", "#94b49a"],
    ["bean", "shook", "#2f7f8a"],
    ["toast", "smug", "#f2a0b8"],
  ];
  let tourAt = 2.6;
  let tourI = 0;

  const loop = frameLoop(
    el,
    (time, dt) => {
      now = time;
      if (o.card && !reduced) {
        look.tx = Math.sin(time * 0.7) * 0.8;
        look.ty = Math.sin(time * 0.43) * 0.4;
        if (time > tourAt) {
          tourAt = time + 2.6;
          tourI = (tourI + 1) % tour.length;
          const [s, f, c] = tour[tourI];
          setShape(s);
          setFace(f);
          setColor(c);
          syncInputs();
        }
      }
      if (!o.card && time - lastInput > 5) {
        look.tx *= 0.98;
        look.ty *= 0.98;
      }
      if (dt > 0) {
        morph.step(dt);
        squash.step(dt);
        hop.step(dt);
        pop.step(dt);
        const k = 1 - Math.exp(-dt * 9);
        look.x += (look.tx - look.x) * k;
        look.y += (look.ty - look.y) * k;
      }
      render(time, reduced);
    },
    reduced,
  );

  return () => {
    loop.stop();
    L.off();
  };
}
