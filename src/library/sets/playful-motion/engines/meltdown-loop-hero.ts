/**
 * Meltdown loop hero: a landing hero for a focus app whose illustration is a
 * tiny four-act cartoon inside a retro OS window. Act one, calm: a woman with
 * a pencil stuck in her bun floats cross-legged in a ring of sparkles. Act
 * two, ping: notification bubbles appear and one eye opens. Act three, error:
 * an "app has stopped" dialog springs open, the five calm tiles flip red one
 * by one with unread counts, and the focus meter drains. Act four, collapse:
 * she falls face-down, glasses flung, stars circling. Then the window reboots
 * and the loop starts again, seamlessly.
 *
 * Everything is one SVG driven by a single timeline function of t, so the
 * scene chips can jump anywhere and reduced motion can show any act as a
 * finished still.
 */
import { clamp01, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, smooth, springTo } from "./_kit";

export interface Opts {
  brand: string;
  appName: string;
  headline: string;
  errorLine: string;
  cta: string;
  accent: string;
  sky: string;
  speed: number;
  card: boolean;
  embedded: boolean;
}

const T = 10.5;
export const SCENES: { id: string; label: string; start: number; still: number }[] = [
  { id: "calm", label: "Calm", start: 0, still: 1.6 },
  { id: "ping", label: "Ping", start: 3.4, still: 4.5 },
  { id: "error", label: "Error", start: 4.8, still: 7.0 },
  { id: "collapse", label: "Collapse", start: 7.6, still: 8.9 },
];

const INK = "#1f1b2c";
const PAPER = "#fbf7ee";
const SKIN = "#a8694a";
const HAIR = "#2b2233";
const TROUSERS = "#34407a";
const SOCK = "#f6efe2";
const MUSTARD = "#f2b33d";
const TOMATO = "#e2543b";

const s3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
const line = (w: number) => `fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

/** A sleeve or limb: a thick ink stroke with a coloured stroke on top. */
function limb(d: string, color: string, w: number): string {
  return `<path d="${d}" ${line(w + 6)}/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

function calmPose(acc: string, accD: string): string {
  return `<g class="ml-calm">
<g transform="rotate(-18 0 -164)"><rect x="-28" y="-167" width="5" height="6" fill="#f29bb0" ${s3}/><rect x="-24" y="-167" width="44" height="6" rx="1.5" fill="${MUSTARD}" ${s3}/><path d="M20 -167 l8 3 l-8 3z" fill="#f4d9b0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>
<circle cx="0" cy="-160" r="15" fill="${HAIR}" ${s3}/>
<rect x="-9" y="-149" width="18" height="6" rx="3" fill="${MUSTARD}" stroke="${INK}" stroke-width="2.5"/>
<path d="M-64 -6 C-66 -28 -36 -36 0 -31 C36 -36 66 -28 64 -6 C62 6 40 8 0 6 C-40 8 -62 6 -64 -6Z" fill="${TROUSERS}" ${s3}/>
<path d="M-10 -24 Q0 -12 10 -24" ${line(2.5)}/>
<ellipse cx="-34" cy="-9" rx="12" ry="7" fill="${SOCK}" ${s3}/><ellipse cx="34" cy="-9" rx="12" ry="7" fill="${SOCK}" ${s3}/>
<path d="M-30 -26 C-36 -58 -32 -86 -18 -94 L18 -94 C32 -86 36 -58 30 -26 Q0 -20 -30 -26Z" fill="${acc}" ${s3}/>
<path d="M-30 -36 Q0 -30 30 -36" fill="none" stroke="${INK}" stroke-width="2" opacity=".45"/>
${limb("M-20 -86 C-42 -78 -50 -50 -46 -28", acc, 11)}${limb("M20 -86 C42 -78 50 -50 46 -28", acc, 11)}
<circle cx="-46" cy="-24" r="7.5" fill="${SKIN}" ${s3}/><circle cx="-46" cy="-24" r="2.5" ${line(1.8)}/>
<circle cx="46" cy="-24" r="7.5" fill="${SKIN}" ${s3}/><circle cx="46" cy="-24" r="2.5" ${line(1.8)}/>
<rect x="-6" y="-106" width="12" height="12" fill="${SKIN}" ${s3}/>
<rect x="-15" y="-100" width="30" height="10" rx="5" fill="${accD}" ${s3}/>
<circle cx="-24" cy="-121" r="5" fill="${SKIN}" ${s3}/><circle cx="24" cy="-121" r="5" fill="${SKIN}" ${s3}/>
<circle cx="0" cy="-123" r="24" fill="${SKIN}" ${s3}/>
<path d="M-25 -121 C-28 -147 -12 -153 0 -152 C14 -153 28 -147 25 -121 C21 -134 10 -139 2 -135 C-6 -141 -18 -136 -25 -121Z" fill="${HAIR}" ${s3}/>
<ellipse cx="-16" cy="-110" rx="4.5" ry="2.6" fill="${acc}" opacity=".55"/><ellipse cx="16" cy="-110" rx="4.5" ry="2.6" fill="${acc}" opacity=".55"/>
<g class="ml-f ml-f-calm"><path d="M-14 -120 Q-10 -117 -6 -120" ${line(2.4)}/><path d="M6 -120 Q10 -117 14 -120" ${line(2.4)}/><path d="M-5 -108 Q0 -104 5 -108" ${line(2.4)}/></g>
<g class="ml-f ml-f-peek" opacity="0"><path d="M-14 -120 Q-10 -117 -6 -120" ${line(2.4)}/><circle cx="10" cy="-120.5" r="2.5" fill="${INK}"/><path d="M-4 -107 h8" ${line(2.4)}/></g>
<g class="ml-f ml-f-fraz" opacity="0"><circle cx="-10" cy="-120.5" r="2.8" fill="${INK}"/><circle cx="10" cy="-120.5" r="2.8" fill="${INK}"/><path d="M-16 -132 l8 -2.5" ${line(2.4)}/><path d="M16 -132 l-8 -2.5" ${line(2.4)}/><path d="M-6 -106 q3 -3.5 6 0 q3 3.5 6 0" ${line(2.4)}/><path d="M29 -142 q5 7 0 10 q-5 -3 0 -10z" fill="#8ec5e8" stroke="${INK}" stroke-width="2"/></g>
<g fill="rgba(255,255,255,.28)" stroke="${INK}" stroke-width="2.5"><circle cx="-10" cy="-121" r="7.5"/><circle cx="10" cy="-121" r="7.5"/></g><path d="M-2.5 -121 h5" ${line(2.5)}/>
</g>`;
}

function downPose(acc: string, accD: string): string {
  return `<g class="ml-down" opacity="0">
<rect x="-168" y="-8" width="40" height="6" rx="1.5" fill="${MUSTARD}" ${s3} transform="rotate(6 -148 -5)"/>
<g transform="translate(126 -7) rotate(-14)" fill="rgba(255,255,255,.3)" stroke="${INK}" stroke-width="2.5"><circle cx="-7" cy="0" r="6"/><circle cx="7" cy="0" r="6"/><path d="M-1 0 h2" fill="none"/></g>
<path d="M38 -20 L60 -52 Q66 -58 72 -52 L52 -14Z" fill="${TROUSERS}" ${s3}/>
<ellipse cx="68" cy="-60" rx="7" ry="11" transform="rotate(30 68 -60)" fill="${SOCK}" ${s3}/>
<path d="M10 -24 L84 -20 Q94 -19 92 -8 Q91 -2 84 -2 L10 -2Z" fill="${TROUSERS}" ${s3}/>
<ellipse cx="96" cy="-10" rx="8" ry="7" fill="${SOCK}" ${s3}/>
${limb("M-30 -9 C-56 -6 -80 -5 -100 -5", acc, 11)}
<circle cx="-104" cy="-6" r="7" fill="${SKIN}" ${s3}/>
<path d="M-38 -32 C-44 -12 -40 -2 -28 -2 L18 -2 C26 -2 28 -28 16 -32 Z" fill="${acc}" ${s3}/>
<rect x="-44" y="-31" width="10" height="24" rx="5" fill="${accD}" ${s3}/>
${limb("M-18 -24 C-6 -15 8 -11 22 -13", acc, 9)}
<circle cx="25" cy="-13" r="6.5" fill="${SKIN}" ${s3}/>
<circle cx="-74" cy="-38" r="13" fill="${HAIR}" ${s3}/>
<circle cx="-58" cy="-21" r="22" fill="${HAIR}" ${s3}/>
<circle cx="-48" cy="-12" r="5" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
<rect x="-70" y="-33" width="6" height="13" rx="3" fill="${MUSTARD}" stroke="${INK}" stroke-width="2.5" transform="rotate(-40 -67 -27)"/>
</g>`;
}

function sparkle(x: number, y: number, r: number, cls: string): string {
  return `<path class="${cls}" transform="translate(${x} ${y})" d="M0 ${-r} Q${r * 0.18} ${-r * 0.18} ${r} 0 Q${r * 0.18} ${r * 0.18} 0 ${r} Q${-r * 0.18} ${r * 0.18} ${-r} 0 Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${MUSTARD}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
}

function rays(): string {
  let out = "";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r0 = i % 2 ? 98 : 92;
    const r1 = i % 2 ? 108 : 114;
    out += `<path d="M${(Math.cos(a) * r0).toFixed(1)} ${(Math.sin(a) * r0).toFixed(1)} L${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}" fill="none" stroke="${MUSTARD}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  const spots: [number, number, number][] = [
    [-128, -46, 9],
    [124, -62, 11],
    [-104, 52, 7],
    [134, 30, 7],
    [-20, -126, 6],
  ];
  return `<g class="ml-rays">${out}${spots.map(([x, y, r], i) => sparkle(x, y, r, `ml-sp ml-sp${i}`)).join("")}</g>`;
}

const TILE_COLORS = ["#f6dfa8", "#cfe6c2", "#f7cfc3", "#d6dcf3", "#efe3cf"];
const TILE_COUNTS = ["12", "9", "31", "4", "99+"];

function tileIcon(i: number, c: string): string {
  const st = `fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
  switch (i) {
    case 0:
      return `<path d="M15 23h18v9a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7Z" ${st}/><path d="M33 26a4.5 4.5 0 0 1 0 9" ${st}/><path d="M21 18q-2.5-3 0-6M27 18q-2.5-3 0-6" ${st}/>`;
    case 1:
      return `<path d="M18 32h16l-2 9H20Z" ${st}/><path d="M26 32V22" ${st}/><path d="M26 24q-9-1-9-9 9 0 9 9M26 22q8 0 9-8-8 0-9 8" ${st}/>`;
    case 2:
      return `<path d="M15 32v-5a11 11 0 0 1 22 0v5" ${st}/><rect x="12.5" y="29" width="7" height="10" rx="3" ${st}/><rect x="32.5" y="29" width="7" height="10" rx="3" ${st}/>`;
    case 3:
      return `<circle cx="26" cy="26" r="6" ${st}/><path d="M26 13v3M26 36v3M13 26h3M36 26h3M17 17l2 2M33 33l2 2M35 17l-2 2M19 33l-2 2" ${st}/>`;
    default:
      return `<rect x="15" y="15" width="22" height="22" rx="5" ${st}/><path d="M20 26l4 4 8-9" ${st}/>`;
  }
}

function tiles(): string {
  const size = 52;
  const gap = 16;
  const x0 = (480 - (size * 5 + gap * 4)) / 2;
  return TILE_COLORS.map((col, i) => {
    const x = x0 + i * (size + gap);
    return `<g class="ml-tile" transform="translate(${x} 306)"><g class="ml-flip"><g class="ml-ok"><rect x="0" y="0" width="52" height="52" rx="12" fill="${col}" ${s3}/>${tileIcon(i, INK)}</g><g class="ml-bad" opacity="0"><rect x="0" y="0" width="52" height="52" rx="12" fill="${TOMATO}" ${s3}/>${tileIcon(i, PAPER)}<g transform="translate(46 4)"><rect x="${TILE_COUNTS[i].length > 2 ? -15 : -11}" y="-9" width="${TILE_COUNTS[i].length > 2 ? 30 : 22}" height="18" rx="9" fill="${INK}"/><text x="0" y="4.5" text-anchor="middle" font-size="11" font-weight="700" fill="${PAPER}">${TILE_COUNTS[i]}</text></g></g></g></g>`;
  }).join("");
}

function bubble(x: number, y: number, text: string, cls: string): string {
  const w = text.length * 7.2 + 22;
  return `<g class="ml-bub ${cls}" transform="translate(${x} ${y})" opacity="0"><g class="ml-bub-in"><path d="M${-w / 2} -13 h${w} a4 4 0 0 1 4 4 v18 a4 4 0 0 1 -4 4 h${-w + 18} l-8 8 l0 -8 h-10 a4 4 0 0 1 -4 -4 v-18 a4 4 0 0 1 4 -4z" fill="${PAPER}" ${s3} transform="translate(-2 0)"/><text x="0" y="5" text-anchor="middle" font-size="12.5" font-weight="650" fill="${INK}">${esc(text)}</text></g></g>`;
}

function dialog(app: string, errorLine: string): string {
  return `<g class="ml-dialog" transform="translate(240 140)" opacity="0"><g class="ml-dlg-in">
<rect x="-140" y="-58" width="292" height="128" fill="${INK}"/>
<rect x="-146" y="-64" width="292" height="128" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>
<rect x="-146" y="-64" width="292" height="26" fill="${TOMATO}" stroke="${INK}" stroke-width="2.5"/>
<path d="M-60 -57h170M-60 -51h170M-60 -45h170" stroke="${INK}" stroke-width="1.4" opacity=".35"/>
<text x="-134" y="-46" font-size="13" font-weight="800" fill="${PAPER}" letter-spacing=".02em">ERROR!</text>
<rect x="118" y="-58" width="14" height="14" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><path d="M121 -55l8 8M129 -55l-8 8" stroke="${INK}" stroke-width="2"/>
<path d="M-110 -22 L-88 16 L-132 16Z" fill="${MUSTARD}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-110 -10v12" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><circle cx="-110" cy="9" r="2" fill="${INK}"/>
<text class="ml-dl1" x="-74" y="-12" font-size="14" font-weight="750" fill="${INK}">${esc(app)} has stopped.</text>
<text class="ml-dl2" x="-74" y="8" font-size="12" fill="${INK}">${esc(errorLine)}</text>
<rect x="-74" y="26" width="90" height="26" rx="13" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><text x="-29" y="43" text-anchor="middle" font-size="12" font-weight="650" fill="${INK}">Ignore all</text>
<rect x="26" y="26" width="80" height="26" rx="13" fill="${INK}"/><text x="66" y="43" text-anchor="middle" font-size="12" font-weight="650" fill="${PAPER}">Panic</text>
</g></g>`;
}

function scene(o: Opts, app: string): string {
  const acc = o.accent;
  const accD = mixHex(acc, "#000000", 0.18);
  const floor = mixHex(o.sky, "#b7cf9f", 0.62);
  const meter = Array.from({ length: 5 }, (_, i) => `<rect class="ml-seg" x="${56 + i * 14}" y="9" width="10" height="12" rx="2.5" stroke="${INK}" stroke-width="1.6"/>`).join("");
  return `<svg class="ml-scene" viewBox="0 0 480 380" aria-hidden="true" font-family='${FONTS.sans.replace(/'/g, "")}'>
<rect class="ml-sky" width="480" height="380" fill="${o.sky}"/>
<g class="ml-clouds" fill="${PAPER}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path class="ml-cl1" d="M60 92 q0 -16 18 -16 q6 -14 24 -10 q16 -6 22 10 q14 0 14 16z"/><path class="ml-cl2" d="M352 70 q0 -12 14 -12 q6 -11 19 -8 q12 -5 17 8 q11 0 11 12z"/></g>
<path d="M0 268H480V380H0Z" fill="${floor}"/>
<path d="M0 268H480" stroke="${INK}" stroke-width="2.5"/>
<path d="M0 288H480V380H0Z" fill="${PAPER}"/><path d="M0 288H480" stroke="${INK}" stroke-width="2.5"/>
<g transform="translate(16 14)"><rect width="180" height="30" rx="15" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/><text x="14" y="20" font-size="12" font-weight="650" fill="${INK}">focus</text>${meter}<text class="ml-pct" x="166" y="20" text-anchor="end" font-size="12" font-weight="750" fill="${INK}" style="font-variant-numeric:tabular-nums">100%</text></g>
<ellipse class="ml-shadow" cx="240" cy="270" rx="70" ry="7" fill="${INK}" opacity=".16"/>
<g class="ml-raysg">${rays()}</g>
<g class="ml-char">${calmPose(acc, accD)}${downPose(acc, accD)}</g>
<g class="ml-puffs" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"><circle class="ml-pf ml-pf0" r="9"/><circle class="ml-pf ml-pf1" r="7"/><circle class="ml-pf ml-pf2" r="11"/><circle class="ml-pf ml-pf3" r="6"/></g>
<g class="ml-dizzy" opacity="0">${[0, 1, 2].map((i) => sparkle(0, 0, 6, `ml-dz ml-dz${i}`)).join("")}</g>
${bubble(352, 86, "ping", "ml-b0")}${bubble(372, 132, "quick q?", "ml-b1")}${bubble(338, 178, "urgent!!", "ml-b2")}
<g class="ml-tiles">${tiles()}</g>
${dialog(app, o.errorLine.trim() || "47 people need you right now.")}
<g class="ml-boot" opacity="0"><rect width="480" height="380" fill="${PAPER}"/><path d="M240 132a18 18 0 1 0 14 7 13 13 0 1 1-14-7z" fill="${MUSTARD}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><text x="240" y="186" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">Restarting ${esc(app)}</text><rect x="170" y="200" width="140" height="12" rx="6" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><rect class="ml-bootbar" x="172" y="202" width="0" height="8" rx="4" fill="${INK}"/></g>
</svg>`;
}

const NAME = ".dl-ml";
const CURSOR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cpath d='M4 3l17 9-7.5 2L17 22l-3.5 2-3.6-8-5.9 4.6z' fill='%23fbf7ee' stroke='%231f1b2c' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E") 4 3, pointer`;

const CSS = `
${NAME}{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;container-type:inline-size;color:${INK};font-family:${FONTS.sans};background:var(--paper-bg);-webkit-font-smoothing:antialiased}
${NAME} *{box-sizing:border-box}
${NAME}::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(31,27,44,.09) 1px,transparent 1.2px);background-size:22px 22px;pointer-events:none;mask:linear-gradient(180deg,#000,transparent 70%)}
${NAME} a{color:inherit}
${NAME} .ml-page{position:relative;min-height:100%;display:flex;flex-direction:column;padding:0 clamp(18px,4.4cqi,64px) clamp(24px,3cqi,40px)}
${NAME} .ml-nav{display:flex;align-items:center;gap:28px;height:84px}
${NAME} .ml-brand{display:inline-flex;align-items:center;gap:10px;font:800 19px/1 ${FONTS.grotesk};letter-spacing:-.03em;text-decoration:none}
${NAME} .ml-brand svg{width:28px;height:28px}
${NAME} .ml-links{display:flex;gap:26px;margin-left:auto;font-size:14.5px}
${NAME} .ml-links a{text-decoration:none;position:relative;padding:4px 0}
${NAME} .ml-links a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--acc);transform:scaleX(0);transform-origin:right;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
${NAME} .ml-links a:hover::after{transform:scaleX(1);transform-origin:left}
${NAME} .ml-btn{display:inline-flex;align-items:center;gap:10px;height:46px;padding:0 20px;border-radius:999px;border:2px solid ${INK};background:${INK};color:${PAPER};font:650 15px/1 ${FONTS.sans};text-decoration:none;cursor:pointer;box-shadow:0 0 0 ${INK};transition:transform .5s cubic-bezier(.3,1.7,.5,1),box-shadow .5s cubic-bezier(.3,1.7,.5,1),background .2s}
${NAME} .ml-btn svg{width:18px;height:18px;transition:transform .5s cubic-bezier(.3,1.7,.5,1)}
${NAME} .ml-btn:hover{transform:translate(-3px,-3px);box-shadow:4px 4px 0 var(--acc)}
${NAME} .ml-btn:hover svg{transform:rotate(-20deg) scale(1.1)}
${NAME} .ml-btn:active{transform:translate(0,0);box-shadow:0 0 0 var(--acc)}
${NAME} .ml-nav .ml-btn{height:40px;font-size:14px;padding:0 16px}
${NAME} .ml-main{flex:1;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(28px,4.5cqi,72px);align-items:center;padding:clamp(8px,2cqi,28px) 0}
${NAME} .ml-tag{display:inline-flex;align-items:center;gap:8px;margin:0 0 20px;padding:6px 12px 6px 8px;border-radius:999px;border:1.5px solid ${INK};background:${PAPER};font-size:13px;font-weight:550}
${NAME} .ml-tag i{width:18px;height:18px;border-radius:50%;background:var(--acc);border:1.5px solid ${INK}}
${NAME} h1{margin:0;font:800 clamp(40px,5.6cqi,80px)/.95 ${FONTS.grotesk};letter-spacing:-.045em;text-wrap:balance}
${NAME} h1 em{font-style:normal;background:linear-gradient(transparent 62%,var(--acc-wash) 62%,var(--acc-wash) 92%,transparent 92%)}
${NAME} .ml-sub{margin:22px 0 30px;max-width:40ch;font-size:clamp(16px,1.35cqi,18.5px);line-height:1.55;color:#4a4558}
${NAME} .ml-actions{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px}
${NAME} .ml-again{display:inline-flex;align-items:center;gap:8px;padding:6px 2px;border:0;background:none;font:600 15px/1 ${FONTS.sans};color:${INK};cursor:pointer;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px;text-decoration-color:var(--acc)}
${NAME} .ml-again svg{width:18px;height:18px;transition:transform .7s cubic-bezier(.3,1.6,.5,1)}
${NAME} .ml-again:hover svg{transform:rotate(-360deg)}
${NAME} .ml-stagecol{display:flex;flex-direction:column;gap:16px;min-width:0}
${NAME} .ml-win{position:relative;border:2.5px solid ${INK};border-radius:14px;background:${PAPER};box-shadow:8px 8px 0 ${INK};overflow:hidden;cursor:${CURSOR};transition:transform .5s cubic-bezier(.3,1.6,.5,1),box-shadow .5s cubic-bezier(.3,1.6,.5,1)}
${NAME} .ml-win:hover{transform:translate(-2px,-2px);box-shadow:11px 11px 0 ${INK}}
${NAME} .ml-bar{position:relative;display:flex;align-items:center;justify-content:center;height:36px;border-bottom:2.5px solid ${INK};background:repeating-linear-gradient(180deg,${PAPER} 0 4px,${INK} 4px 5.5px);background-clip:content-box;padding:7px 46px}
${NAME} .ml-bar::before{content:"";position:absolute;left:12px;top:50%;width:14px;height:14px;transform:translateY(-50%);border:2px solid ${INK};background:${PAPER}}
${NAME} .ml-title{padding:0 12px;background:${PAPER};font:750 14px/22px ${FONTS.grotesk};letter-spacing:-.01em}
${NAME} .ml-scene{display:block;width:100%;height:auto}
${NAME} .ml-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
${NAME} .ml-ctl-label{font-size:13px;color:#4a4558;margin-right:4px}
${NAME} .ml-chip{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px 0 9px;border-radius:999px;border:2px solid ${INK};background:${PAPER};font:600 13px/1 ${FONTS.sans};color:${INK};cursor:pointer;transition:transform .45s cubic-bezier(.3,1.7,.5,1),box-shadow .45s cubic-bezier(.3,1.7,.5,1),background .2s,color .2s}
${NAME} .ml-chip b{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;border:1.5px solid currentColor;font-size:10.5px}
${NAME} .ml-chip:hover{transform:translate(-2px,-2px);box-shadow:3px 3px 0 ${INK}}
${NAME} .ml-chip[aria-pressed="true"]{background:${INK};color:${PAPER}}
${NAME} .ml-play{margin-left:auto;padding:0 14px 0 11px}
${NAME} .ml-play svg{width:14px;height:14px}
${NAME} .ml-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${NAME} :focus-visible{outline:3px solid #3d4bff;outline-offset:3px;border-radius:999px}
${NAME} .ml-win:focus-visible{border-radius:14px}
@container (max-width:900px){
  ${NAME} .ml-main{grid-template-columns:1fr;gap:28px}
  ${NAME} .ml-links{display:none}
  ${NAME} .ml-nav{height:68px;justify-content:space-between}
  ${NAME} .ml-sub{margin:16px 0 22px}
}
@container (max-width:480px){
  ${NAME} .ml-nav .ml-btn{display:none}
  ${NAME} .ml-win{box-shadow:5px 5px 0 ${INK}}
  ${NAME} .ml-ctl-label{display:none}
  ${NAME} .ml-chip{padding:0 10px 0 7px;font-size:12.5px}
  ${NAME} .ml-play{margin-left:0}
}
`;

export function markup(o: Opts): string {
  const brand = o.brand.trim() || "Stillroom";
  const app = o.appName.trim() || "focus.exe";
  const headline = esc(o.headline.trim() || "Keep the calm. Mute the 47 pings.");
  // Underline-highlight the second sentence of the headline, if there is one.
  const h = headline.replace(/^(.+?[.!?])\s+(.+)$/, "$1 <em>$2</em>");
  const chips = SCENES.map((s, i) => `<button type="button" class="ml-chip" data-scene="${i}" aria-pressed="${i === 0}"><b aria-hidden="true">${i + 1}</b>${s.label}</button>`).join("");
  return `<div class="dl-ml" style="--acc:${o.accent};--acc-wash:${mixHex(o.accent, PAPER, 0.62)};--paper-bg:${mixHex(PAPER, o.sky, 0.12)}">
<style>${CSS}</style>
<div class="ml-page">
<header class="ml-nav">
<a class="ml-brand" href="#"><svg viewBox="0 0 28 28" aria-hidden="true"><rect x="1.5" y="1.5" width="25" height="25" rx="7" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><path d="M15.5 7.5a7 7 0 1 0 6 9.5 5.5 5.5 0 1 1-6-9.5z" fill="${MUSTARD}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></svg>${esc(brand)}</a>
<nav class="ml-links" aria-label="Primary"><a href="#">How it works</a><a href="#">Pricing</a><a href="#">Field notes</a></nav>
<a class="ml-btn" href="#">Start a quiet week</a>
</header>
<main class="ml-main">
<div class="ml-copy">
<p class="ml-tag"><i aria-hidden="true"></i>New: notification quarantine</p>
<h1>${h}</h1>
<p class="ml-sub">${esc(brand)} batches every alert into one calm digest at the times you choose, so your best hours stay yours.</p>
<div class="ml-actions"><a class="ml-btn" href="#">${esc(o.cta.trim() || "Guard my mornings")}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 16 5v5c0 3.8-2.6 6.4-6 7.5-3.4-1.1-6-3.7-6-7.5V5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m7.2 10 2 2 3.6-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a><button type="button" class="ml-again"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3.4h3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Watch the meltdown again</button></div>
</div>
<div class="ml-stagecol">
<figure class="ml-win" style="margin:0" title="Click to replay">
<div class="ml-bar"><span class="ml-title">${esc(app)}</span></div>
${scene(o, app)}
<figcaption class="ml-sr">A looping cartoon in four acts. Calm: a woman floats cross-legged among sparkles while five calm tiles sit below. Ping: notification bubbles appear and she opens one eye. Error: a dialog says ${esc(app)} has stopped, the tiles turn red with unread counts and the focus meter drains. Collapse: she falls face-down with her glasses flung away. Then the app restarts and the story repeats.</figcaption>
</figure>
<div class="ml-ctl" role="group" aria-label="Story controls"><span class="ml-ctl-label">Skip to</span>${chips}<button type="button" class="ml-chip ml-play"><svg viewBox="0 0 14 14" aria-hidden="true"><path class="ml-ico" d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor"/></svg><span class="ml-play-t">Pause</span></button></div>
<p class="ml-sr ml-live" aria-live="polite"></p>
</div>
</main>
</div>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-ml");
  const svg = el?.querySelector<SVGSVGElement>(".ml-scene");
  if (!el || !svg) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const q = <E extends Element = SVGElement>(sel: string) => svg.querySelector<E>(sel);
  const qa = <E extends Element = SVGElement>(sel: string) => Array.from(svg.querySelectorAll<E>(sel));
  const sky = q(".ml-sky");
  const cl1 = q(".ml-cl1");
  const cl2 = q(".ml-cl2");
  const charG = q(".ml-char");
  const calm = q(".ml-calm");
  const down = q(".ml-down");
  const fCalm = q(".ml-f-calm");
  const fPeek = q(".ml-f-peek");
  const fFraz = q(".ml-f-fraz");
  const raysG = q(".ml-raysg");
  const raysIn = q(".ml-rays");
  const sps = qa(".ml-sp");
  const shadow = q(".ml-shadow");
  const pct = q(".ml-pct");
  const segs = qa(".ml-seg");
  const bubs = qa(".ml-bub");
  const tilesG = qa(".ml-tile");
  const dlg = q(".ml-dialog");
  const dlgIn = q(".ml-dlg-in");
  const boot = q(".ml-boot");
  const bootbar = q(".ml-bootbar");
  const puffs = qa(".ml-pf");
  const dizzy = q(".ml-dizzy");
  const dzs = qa(".ml-dz");
  const chips = Array.from(el.querySelectorAll<HTMLButtonElement>(".ml-chip[data-scene]"));
  const playBtn = el.querySelector<HTMLButtonElement>(".ml-play");
  const playT = el.querySelector<HTMLElement>(".ml-play-t");
  const ico = el.querySelector<SVGPathElement>(".ml-ico");
  const live = el.querySelector<HTMLElement>(".ml-live");
  const errSky = mixHex(o.sky, "#f2a99a", 0.75);

  // Long copy in the dialog shrinks to fit instead of spilling out of it.
  for (const sel of [".ml-dl1", ".ml-dl2"]) {
    const t = q<SVGTextElement>(sel);
    try {
      if (t && t.getComputedTextLength() > 212) {
        t.setAttribute("textLength", "212");
        t.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
    } catch {
      // Not rendered yet (display: none); the copy limit keeps it close to fitting.
    }
  }

  let lastScene = -1;
  const render = (t: number) => {
    // After the reboot curtain closes, draw the calm opening (negative time) so the loop joins seamlessly.
    const s = t >= 9.95 ? t - T : t;
    sky?.setAttribute("fill", mixHex(o.sky, errSky, smooth(5.0, 6.4, s) * (1 - smooth(9.6, 9.95, s))));
    cl1?.setAttribute("transform", `translate(${(Math.sin((t / T) * Math.PI * 2) * 14).toFixed(1)} 0)`);
    cl2?.setAttribute("transform", `translate(${(Math.sin((t / T) * Math.PI * 2 + 2) * -10).toFixed(1)} 0)`);

    // Character.
    const bob = Math.sin((s / 2.4) * Math.PI * 2) * 5 * (1 - smooth(4.8, 5.4, s));
    let lift = 30 - 8 * smooth(5.0, 6.8, s);
    const shake = Math.sin(s * 63) * 1.8 * smooth(4.8, 5.0, s) * (1 - smooth(6.6, 6.8, s));
    const fall = clamp01((s - 6.8) / 0.62);
    const fallE = fall * fall;
    const isDown = s >= 7.42;
    lift *= 1 - fallE;
    const y = 268 - lift + bob;
    if (!isDown) {
      // She crumples and tips over her left knee; the landing swaps to the lying pose under a puff.
      charG?.setAttribute("transform", `translate(${(240 + shake).toFixed(2)} ${y.toFixed(2)}) translate(-60 0) rotate(${(-30 * fallE).toFixed(2)}) scale(1 ${(1 - 0.32 * fallE).toFixed(3)}) translate(60 0)`);
    } else {
      const x = s - 7.42;
      const sq = 1 - 0.2 * Math.exp(-7 * x) * Math.cos(17 * x);
      charG?.setAttribute("transform", `translate(250 268) scale(${(2 - sq).toFixed(3)} ${sq.toFixed(3)})`);
    }
    calm?.setAttribute("opacity", isDown ? "0" : "1");
    down?.setAttribute("opacity", isDown ? "1" : "0");
    const peek = s >= 3.9 && s < 4.8;
    const fraz = s >= 4.8;
    fCalm?.setAttribute("opacity", !peek && !fraz ? "1" : "0");
    fPeek?.setAttribute("opacity", peek ? "1" : "0");
    fFraz?.setAttribute("opacity", fraz ? "1" : "0");
    const sh = isDown ? 1.9 : 1 - lift / 70;
    shadow?.setAttribute("rx", (70 * sh).toFixed(1));
    shadow?.setAttribute("cx", isDown ? "236" : String((240 + fallE * 30).toFixed(1)));
    shadow?.setAttribute("opacity", (0.1 + 0.08 * sh).toFixed(3));

    // Sparkles breathe while calm and fade when the trouble starts.
    const sv = 1 - smooth(4.6, 5.1, s);
    raysG?.setAttribute("opacity", sv.toFixed(3));
    raysG?.setAttribute("transform", `translate(240 ${(268 - 30 + bob - 92).toFixed(2)})`);
    raysIn?.setAttribute("transform", `scale(${(1 + 0.04 * Math.sin(s * 2.2) - 0.25 * smooth(3.4, 4.8, s)).toFixed(3)}) rotate(${(s * 4).toFixed(2)})`);
    sps.forEach((p, i) => {
      const tw = 0.55 + 0.45 * Math.abs(Math.sin(s * 1.9 + i * 1.3));
      const base = p.getAttribute("transform")?.replace(/ scale\([^)]*\)/, "") ?? "";
      p.setAttribute("transform", `${base} scale(${tw.toFixed(3)})`);
    });

    // Ping bubbles.
    bubs.forEach((b, i) => {
      const at = 3.5 + i * 0.42;
      const k = springTo(s - at, 16, 7);
      const gone = smooth(4.95, 5.3, s);
      b.setAttribute("opacity", (s >= at ? 1 - gone : 0).toFixed(3));
      b.querySelector(".ml-bub-in")?.setAttribute("transform", `translate(${(gone * 30).toFixed(1)} ${(-gone * 14).toFixed(1)}) scale(${Math.max(0, k).toFixed(3)})`);
    });

    // Tiles flip red with unread counts, one after another.
    tilesG.forEach((g, i) => {
      const ft = 5.3 + i * 0.34;
      const back = smooth(9.6, 9.62, s);
      const fp = clamp01((s - ft) / 0.3) * (1 - back);
      const red = fp > 0.5;
      const sx = Math.max(0.02, Math.abs(Math.cos(fp * Math.PI)));
      const pop = red ? 1 + 0.08 * Math.exp(-6 * (s - ft - 0.15)) * Math.sin(16 * (s - ft - 0.15)) : 1;
      const jig = i === 0 && s > 3.7 && s < 4.8 ? Math.sin(s * 40) * 2 : 0;
      g.querySelector(".ml-flip")?.setAttribute("transform", `translate(26 26) rotate(${jig.toFixed(2)}) scale(${(sx * pop).toFixed(3)} ${pop.toFixed(3)}) translate(-26 -26)`);
      g.querySelector(".ml-ok")?.setAttribute("opacity", red ? "0" : "1");
      g.querySelector(".ml-bad")?.setAttribute("opacity", red ? "1" : "0");
    });

    // Focus meter drains.
    const p = Math.round(100 - 97 * smooth(5.0, 7.2, s));
    if (pct) pct.textContent = `${p}%`;
    const lit = Math.ceil(p / 20);
    segs.forEach((g, i) => g.setAttribute("fill", i < lit ? (p > 40 ? "#9cc58a" : TOMATO) : PAPER));

    // The dialog springs open, shudders on impact, then shrinks away for the reboot.
    if (s >= 4.85 && s < 9.95) {
      const open = springTo(s - 4.85, 13, 5.5) * (1 - smooth(9.55, 9.85, s));
      const dx = s > 7.45 ? Math.sin((s - 7.45) * 52) * 7 * Math.exp(-(s - 7.45) * 6) : 0;
      dlg?.setAttribute("opacity", open > 0.02 ? "1" : "0");
      // After the impact it backs off (smaller, higher) so the fall stays visible.
      const aside = smooth(7.85, 8.35, s);
      const lift = -42 * aside;
      const sc = Math.max(0.001, open) * (1 - 0.3 * aside);
      dlgIn?.setAttribute("transform", `translate(${dx.toFixed(2)} ${lift.toFixed(2)}) scale(${sc.toFixed(3)})`);
    } else dlg?.setAttribute("opacity", "0");

    // Impact puffs and circling stars.
    const pt = s - 7.42;
    const puffAt: [number, number][] = [
      [150, 262],
      [196, 258],
      [318, 262],
      [348, 258],
    ];
    puffs.forEach((c, i) => {
      const k = clamp01(pt / 0.6);
      const on = pt > 0 && pt < 0.6;
      const [px, py] = puffAt[i];
      c.setAttribute("cx", (px + (i < 2 ? -1 : 1) * k * 22).toFixed(1));
      c.setAttribute("cy", (py - k * 14).toFixed(1));
      c.setAttribute("opacity", on ? (1 - k).toFixed(3) : "0");
      c.setAttribute("transform", `translate(0 0)`);
    });
    const dz = smooth(7.6, 7.9, s) * (1 - smooth(9.55, 9.8, s));
    dizzy?.setAttribute("opacity", dz.toFixed(3));
    dzs.forEach((d, i) => {
      const a = s * 4.2 + (i * Math.PI * 2) / 3;
      d.setAttribute("transform", `translate(${(250 - 58 + Math.cos(a) * 24).toFixed(1)} ${(268 - 58 + Math.sin(a) * 7).toFixed(1)}) scale(${(0.8 + 0.25 * Math.sin(a)).toFixed(3)})`);
    });

    // Reboot curtain (also the opening of the very first play).
    const ov = Math.max(smooth(9.6, 9.9, t), t < 0.4 ? 1 - smooth(0, 0.4, t) : 0);
    boot?.setAttribute("opacity", ov.toFixed(3));
    bootbar?.setAttribute("width", (136 * (t < 0.4 ? 1 : smooth(9.7, 10.45, t))).toFixed(1));

    // Chips follow the story.
    let si = 0;
    for (let i = 0; i < SCENES.length; i++) if (s >= SCENES[i].start) si = i;
    if (s < 0) si = 0;
    if (si !== lastScene) {
      lastScene = si;
      chips.forEach((c, i) => c.setAttribute("aria-pressed", String(i === si)));
    }
  };

  let t = reduced ? SCENES[0].still : 0;
  const speed = Math.max(0.3, Math.min(2, o.speed || 1));
  const loop = frameLoop(
    el,
    (_time, dt) => {
      t = (t + dt * speed) % T;
      render(t);
    },
    reduced,
  );
  render(t);

  const setPlaying = (play: boolean) => {
    loop.setPaused(!play);
    if (playT) playT.textContent = play ? "Pause" : "Play";
    playBtn?.setAttribute("aria-label", play ? "Pause the story" : "Play the story");
    ico?.setAttribute("d", play ? "M3 2h3v10H3zM8 2h3v10H8z" : "M3 1.5 12 7 3 12.5z");
  };
  setPlaying(!reduced);

  const jump = (i: number) => {
    const sc = SCENES[i];
    t = loop.paused() ? sc.still : sc.start + 0.001;
    render(t);
    if (live) live.textContent = `Scene ${i + 1}: ${sc.label}`;
  };
  chips.forEach((c, i) => L.on(c, "click", () => jump(i)));
  if (playBtn) L.on(playBtn, "click", () => setPlaying(loop.paused()));
  const replay = () => {
    t = 0;
    setPlaying(true);
    render(t);
    if (live) live.textContent = "Replaying the story from the start";
  };
  const again = el.querySelector<HTMLButtonElement>(".ml-again");
  if (again) L.on(again, "click", replay);
  const win = el.querySelector<HTMLElement>(".ml-win");
  if (win) L.on(win, "click", replay);

  return () => {
    loop.stop();
    L.off();
  };
}
