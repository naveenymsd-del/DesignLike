/**
 * Pell character sheet: a showcase section for a fictional indie game. A
 * Blender-rendered voxel courier stands in a lit viewport; tabs switch
 * between five animation loops (combat idle, walk, sprint, stretch and a
 * turntable you can drag to spin). Beside it, a character sheet: name plate,
 * role, stat bars built from voxel segments, a loadout row, the palette, and a
 * route log that opens in place.
 */
import { assetUrl, esc, listeners, mixHex, onColor, prefersReducedMotion } from "./_kit";

export interface Opts {
  name: string;
  game: string;
  accent: string;
  start: string;
  bio: string;
  showStats: boolean;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

const PIXEL = `"Silkscreen", "Press Start 2P", "Courier New", ui-monospace, monospace`;
const SANS = `"Space Grotesk", "Inter Tight", var(--font-geist, "Helvetica Neue"), "Segoe UI", system-ui, sans-serif`;

export const ANIMS = [
  { id: "idle", label: "Combat idle", hint: "Guard up, weight on the back foot" },
  { id: "walk", label: "Walk", hint: "Two-step loop, 1.0 m/s" },
  { id: "sprint", label: "Sprint", hint: "Three strides a second, scarf flying" },
  { id: "stretch", label: "Stretch", hint: "Rest emote after a long route" },
  { id: "turntable", label: "Turntable", hint: "Drag the viewport to spin Pell" },
] as const;

const STATS = [
  ["Speed", 8],
  ["Grit", 6],
  ["Charm", 9],
  ["Range", 5],
] as const;

const SWATCHES = ["#b3290f", "#2f6f73", "#1f5257", "#e6a92e", "#e5996b", "#3b2414"];

const R = ".dl-pc";
const CSS = `
${R}{position:relative;min-height:100%;container-type:inline-size;font-family:${SANS};color:#e9eef2;background:radial-gradient(90% 70% at 30% 0%,#1d252d,#11161b 70%);-webkit-font-smoothing:antialiased;isolation:isolate;overflow:hidden}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R}::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:32px 32px;mask-image:radial-gradient(80% 70% at 40% 40%,#000,transparent)}
${R} .pc-in{position:relative;max-width:1240px;margin:0 auto;padding:clamp(22px,4cqi,56px) clamp(18px,4cqi,56px) clamp(28px,4cqi,56px)}
${R} .pc-top{display:flex;align-items:center;gap:14px;margin-bottom:clamp(18px,3cqi,34px)}
${R} .pc-game{display:inline-flex;align-items:center;gap:10px;font:400 14px/1 ${PIXEL};letter-spacing:.02em}
${R} .pc-game i{width:22px;height:22px;background:conic-gradient(from 90deg,var(--acc) 0 25%,#2f6f73 0 50%,var(--acc) 0 75%,#2f6f73 0);image-rendering:pixelated}
${R} .pc-count{margin-left:auto;font:500 13px/1 ${SANS};color:#93a1ab}
${R} .pc-grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:clamp(18px,3cqi,44px);align-items:start}
${R} .pc-grid>*{min-width:0}
${R} .pc-view{position:relative;aspect-ratio:1;border-radius:22px;overflow:hidden;background:radial-gradient(70% 60% at 50% 35%,#3a4652,#161c22 75%);box-shadow:0 0 0 1px rgba(255,255,255,.07),0 40px 80px -40px rgba(0,0,0,.8);touch-action:pan-y}
${R} .pc-view video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
${R} .pc-view svg.fb{position:absolute;inset:14% 20%;width:60%;height:72%;opacity:0}
${R} .pc-view.is-fb svg.fb{opacity:1}
${R} .pc-view.is-fb video{visibility:hidden}
${R} .pc-view[data-anim=turntable]{cursor:grab}
${R} .pc-view.drag{cursor:grabbing}
${R} .pc-hud{position:absolute;left:14px;right:14px;top:14px;display:flex;align-items:center;gap:10px;pointer-events:none}
${R} .pc-tag{padding:7px 10px;border-radius:9px;background:rgba(10,14,18,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:400 11px/1 ${PIXEL};color:#e9eef2}
${R} .pc-fps{margin-left:auto;color:#93a1ab}
${R} .pc-bar{position:absolute;left:14px;right:14px;bottom:14px;display:flex;align-items:center;gap:12px;padding:8px 10px 8px 8px;border-radius:14px;background:rgba(10,14,18,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
${R} .pc-pp{flex:none;width:34px;height:34px;border:0;border-radius:10px;background:var(--acc);color:var(--accInk);display:grid;place-items:center;cursor:pointer;transition:transform .35s cubic-bezier(.2,.9,.25,1.5)}
${R} .pc-pp:hover{transform:scale(1.08)}
${R} .pc-pp svg{width:14px;height:14px}
${R} .pc-prog{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
${R} .pc-prog i{display:block;height:100%;width:100%;background:var(--acc);transform-origin:left;transform:scaleX(0)}
${R} .pc-hint{flex:none;font:450 12px/1.2 ${SANS};color:#b7c3cb;max-width:44%;text-align:right}
${R} .pc-tabs{display:flex;gap:6px;margin-top:12px;padding:5px;border-radius:16px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
${R} .pc-tab{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px;border:0;border-radius:12px;background:none;color:#a9b6bf;font:500 13px/1.1 ${SANS};cursor:pointer;transition:background .25s,color .25s,transform .35s cubic-bezier(.2,.9,.25,1.5)}
${R} .pc-tab svg{width:22px;height:22px}
${R} .pc-tab:hover{color:#fff;background:rgba(255,255,255,.06)}
${R} .pc-tab[aria-selected=true]{background:#e9eef2;color:#11161b}
${R} .pc-tab[aria-selected=true] svg rect{fill:var(--accDeep)}
${R} .pc-sheet{padding-top:4px}
${R} .pc-role{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;font:500 13.5px/1 ${SANS};color:var(--acc)}
${R} .pc-role::before{content:"";width:10px;height:10px;background:var(--acc)}
${R} .pc-name{margin:0;font:400 clamp(52px,7cqi,104px)/.9 ${PIXEL};letter-spacing:-.02em;color:#fff;text-shadow:4px 4px 0 var(--accShadow)}
${R} .pc-bio{margin:18px 0 0;max-width:46ch;font:420 clamp(15px,1.3cqi,17px)/1.6 ${SANS};color:#c2ccd3;text-wrap:pretty}
${R} .pc-stats{display:grid;gap:12px;margin:26px 0 0;padding:0}
${R} .pc-stat{display:grid;grid-template-columns:70px 1fr 22px;align-items:center;gap:14px}
${R} .pc-stat dt{font:500 13px/1 ${SANS};color:#a9b6bf}
${R} .pc-stat dd{margin:0;display:grid;grid-template-columns:repeat(10,1fr);gap:4px}
${R} .pc-stat dd i{height:12px;border-radius:2px;background:rgba(255,255,255,.09);transition:background .3s ease;transition-delay:calc(var(--i) * 45ms)}
${R}.is-in .pc-stat dd i.on{background:var(--acc);box-shadow:inset 0 -3px 0 rgba(0,0,0,.22)}
${R} .pc-stat b{font:400 12px/1 ${PIXEL};text-align:right}
${R} .pc-load{display:flex;gap:10px;margin:26px 0 0;padding:0;list-style:none}
${R} .pc-load li{position:relative;width:58px;height:58px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:transform .35s cubic-bezier(.2,.9,.25,1.5),background .3s}
${R} .pc-load li:hover{transform:translateY(-3px) rotate(-3deg);background:rgba(255,255,255,.1)}
${R} .pc-load svg{width:34px;height:34px;shape-rendering:crispEdges}
${R} .pc-load span{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%) translateY(4px);padding:6px 8px;border-radius:7px;background:#e9eef2;color:#11161b;font:500 12px/1 ${SANS};white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s,transform .3s}
${R} .pc-load li:hover span,${R} .pc-load li:focus-visible span{opacity:1;transform:translateX(-50%)}
${R} .pc-pal{display:flex;gap:6px;margin:22px 0 0}
${R} .pc-pal i{width:22px;height:22px;border-radius:5px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)}
${R} .pc-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
${R} .pc-btn{display:inline-flex;align-items:center;gap:10px;height:48px;padding:0 20px;border-radius:12px;border:0;cursor:pointer;font:600 15px/1 ${SANS};transition:transform .4s cubic-bezier(.2,.9,.25,1.5),box-shadow .3s,background .3s}
${R} .pc-btn:hover{transform:translate(-2px,-2px)}
${R} .pc-wish{background:var(--acc);color:var(--accInk);box-shadow:4px 4px 0 var(--accShadow)}
${R} .pc-wish:hover{box-shadow:6px 6px 0 var(--accShadow)}
${R} .pc-wish[aria-pressed=true]{background:#e9eef2;color:#11161b;box-shadow:4px 4px 0 #56636c}
${R} .pc-logbtn{background:rgba(255,255,255,.07);color:#e9eef2;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
${R} .pc-logbtn svg{width:14px;height:14px;transition:transform .4s cubic-bezier(.2,.9,.25,1.4)}
${R} .pc-logbtn[aria-expanded=true] svg{transform:rotate(180deg)}
${R} .pc-log{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.2,.9,.2,1)}
${R} .pc-log.open{grid-template-rows:1fr}
${R} .pc-log>div{overflow:hidden}
${R} .pc-log ol{margin:18px 0 0;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.04);list-style:none;display:grid;gap:10px;font:450 14px/1.45 ${SANS};color:#c2ccd3}
${R} .pc-log li{display:grid;grid-template-columns:72px 1fr;gap:12px}
${R} .pc-log li b{font:400 11px/1.9 ${PIXEL};color:var(--acc)}
${R} .pc-sample{margin:30px 0 0;font:450 11px/1 ${SANS};color:#6f7d87}
${R} :focus-visible{outline:2px solid var(--acc);outline-offset:3px}
${R}.still .pc-stat dd i{transition:none}
@container (max-width:860px){
  ${R} .pc-grid{grid-template-columns:minmax(0,1fr)}
  ${R} .pc-view{max-width:560px;width:100%;margin:0 auto}
  ${R} .pc-tabs{max-width:560px;margin-left:auto;margin-right:auto}
}
@container (max-width:520px){
  ${R} .pc-tabs{overflow-x:auto;scrollbar-width:none}
  ${R} .pc-tab{flex:none;width:84px;font-size:12px}
  ${R} .pc-hint{display:none}
  ${R} .pc-name{font-size:15cqi}
  ${R} .pc-stat{grid-template-columns:58px 1fr 20px;gap:10px}
  ${R} .pc-load li{width:52px;height:52px}
}
`;

/** Tiny pixel icons (8x8 cells) for tabs and loadout. */
function pix(rows: string[], fill: string): string {
  let out = "";
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) if (r[x] === "#") out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
  });
  return `<svg viewBox="0 0 8 8" aria-hidden="true">${out}</svg>`;
}
const ICONS: Record<string, string[]> = {
  idle: ["......#.", ".....#..", "....#...", "...#....", "..##....", ".##.....", "#.#.....", "........"],
  walk: ["...##...", "...##...", "..###...", ".#.##...", "...#.#..", "..#...#.", "..#....#", "........"],
  sprint: ["....##..", "....##..", "..####..", ".#..##.#", "...#.##.", "..#....#", ".#......", "........"],
  stretch: [".#....#.", ".#.##.#.", "..####..", "...##...", "...##...", "..#..#..", "..#..#..", "........"],
  turntable: ["..####..", ".#....#.", "#......#", "#......#", "#..#...#", ".#.##.#.", "..####..", "...#...."],
  cutlass: ["......##", ".....##.", "....##..", "...##...", "#.##....", ".##.....", "#.#.....", "........"],
  satchel: ["..####..", ".#....#.", "########", "#..##..#", "#......#", "#......#", "########", "........"],
  goggles: ["........", "........", "########", "##.##.##", "##.##.##", ".##..##.", "........", "........"],
  bedroll: ["........", ".######.", "#......#", "#.####.#", "#......#", ".######.", "........", "........"],
};

function voxelFallback(acc: string): string {
  return `<svg class="fb" viewBox="0 0 12 16" aria-hidden="true" shape-rendering="crispEdges">
<rect x="2" y="0" width="8" height="2" fill="#b3290f"/><rect x="3" y="2" width="6" height="4" fill="#e5996b"/><rect x="4" y="3" width="1" height="1" fill="#111"/><rect x="7" y="3" width="1" height="1" fill="#111"/>
<rect x="2" y="6" width="8" height="1" fill="${acc}"/><rect x="3" y="7" width="6" height="4" fill="#2f6f73"/><rect x="1" y="7" width="2" height="4" fill="#1f5257"/><rect x="9" y="7" width="2" height="4" fill="#1f5257"/>
<rect x="3" y="11" width="2" height="3" fill="#2b2b30"/><rect x="7" y="11" width="2" height="3" fill="#2b2b30"/><rect x="3" y="14" width="2" height="1" fill="#3b2414"/><rect x="7" y="14" width="2" height="1" fill="#3b2414"/></svg>`;
}

const PLAY = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2v10l9-5z" fill="currentColor"/></svg>';
const PAUSE = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor"/></svg>';

function palette(acc: string) {
  return { acc, accInk: onColor(acc), accDeep: mixHex(acc, "#3a2000", 0.35), accShadow: mixHex(acc, "#2a1400", 0.6) };
}

function animIndex(id: string): number {
  const i = ANIMS.findIndex((a) => a.id === id);
  return i < 0 ? 0 : i;
}

export function markup(o: Opts): string {
  const p = palette(o.accent);
  const name = o.name.trim() || "Pell";
  const game = o.game.trim() || "Lowland Post";
  const cur = ANIMS[animIndex(o.start)];
  const u = (f: string) => esc(assetUrl(o.assetBase, f));
  const tabs = ANIMS.map(
    (a) =>
      `<button class="pc-tab" type="button" role="tab" id="pc-tab-${a.id}" aria-controls="pc-view" aria-selected="${a.id === cur.id}" tabindex="${a.id === cur.id ? 0 : -1}" data-anim="${a.id}">${pix(ICONS[a.id], "currentColor")}<span>${esc(a.label)}</span></button>`,
  ).join("");
  const stats = o.showStats
    ? `<dl class="pc-stats">${STATS.map(([k, v]) => `<div class="pc-stat"><dt>${k}</dt><dd aria-label="${v} out of 10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < v ? "on" : ""}" style="--i:${i}"></i>`).join("")}</dd><b aria-hidden="true">${v}</b></div>`).join("")}</dl>`
    : "";
  const load = [
    ["cutlass", "Courier's cutlass", "#c9cdd2"],
    ["satchel", "Sealed satchel", "#9a7444"],
    ["goggles", "Fog goggles", "#6fc2bd"],
    ["bedroll", "Bedroll", "#dccfb0"],
  ]
    .map(([k, l, c]) => `<li tabindex="0" aria-label="${esc(l)}">${pix(ICONS[k], c)}<span aria-hidden="true">${esc(l)}</span></li>`)
    .join("");
  return `<div class="dl-pc" style="--acc:${p.acc};--accInk:${p.accInk};--accDeep:${p.accDeep};--accShadow:${p.accShadow}">
<style>${CSS}</style>
<div class="pc-in">
<div class="pc-top"><a class="pc-game" href="#" aria-label="${esc(game)}, home"><i aria-hidden="true"></i>${esc(game)}</a><span class="pc-count">Character 01 of 06</span></div>
<div class="pc-grid">
<div>
<div class="pc-view" id="pc-view" role="tabpanel" aria-labelledby="pc-tab-${cur.id}" data-anim="${cur.id}" data-fb>
${voxelFallback(p.acc)}
<video muted playsinline loop preload="metadata" poster="${u(`pell-${cur.id}.jpg`)}" aria-label="${esc(name)}, ${esc(cur.label.toLowerCase())} animation"><source src="${u(`pell-${cur.id}.webm`)}" type="video/webm"><source src="${u(`pell-${cur.id}.mp4`)}" type="video/mp4"></video>
<div class="pc-hud" aria-hidden="true"><span class="pc-tag pc-clip">${esc(cur.label)}</span><span class="pc-tag pc-fps">24 fps</span></div>
<div class="pc-bar"><button class="pc-pp" type="button" aria-label="Pause the animation">${PAUSE}</button><span class="pc-prog" aria-hidden="true"><i></i></span><span class="pc-hint">${esc(cur.hint)}</span></div>
</div>
<div class="pc-tabs" role="tablist" aria-label="Animations">${tabs}</div>
</div>
<div class="pc-sheet">
<p class="pc-role">Courier-ranger, the fog roads</p>
<h2 class="pc-name">${esc(name)}</h2>
<p class="pc-bio">${esc(o.bio)}</p>
${stats}
<ul class="pc-load" aria-label="Loadout">${load}</ul>
<div class="pc-pal" aria-label="Character palette" role="img">${SWATCHES.map((c) => `<i style="background:${c}"></i>`).join("")}</div>
<div class="pc-actions">
<button class="pc-btn pc-wish" type="button" aria-pressed="false">Wishlist ${esc(game)}</button>
<button class="pc-btn pc-logbtn" type="button" aria-expanded="false" aria-controls="pc-log">Read ${esc(name)}'s route log<svg viewBox="0 0 14 14" aria-hidden="true"><path d="m3 5 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</div>
<div class="pc-log" id="pc-log"><div><ol>
<li><b>Day 01</b><span>Left Saltmarsh with eleven letters and one very loud goose.</span></li>
<li><b>Day 04</b><span>Fog so thick the goggles fogged too. Delivered by ear.</span></li>
<li><b>Day 09</b><span>Cutlass used for rope, bread and, once, a polite threat.</span></li>
</ol></div></div>
<p class="pc-sample">Sample game, fictional studio</p>
</div>
</div>
</div>
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-pc");
  if (!el) return () => {};
  const view = el.querySelector<HTMLElement>(".pc-view");
  const video = view?.querySelector("video") ?? null;
  const pp = el.querySelector<HTMLButtonElement>(".pc-pp");
  const prog = el.querySelector<HTMLElement>(".pc-prog i");
  const hint = el.querySelector<HTMLElement>(".pc-hint");
  const clipTag = el.querySelector<HTMLElement>(".pc-clip");
  const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>(".pc-tab"));
  const wish = el.querySelector<HTMLButtonElement>(".pc-wish");
  const logBtn = el.querySelector<HTMLButtonElement>(".pc-logbtn");
  const log = el.querySelector<HTMLElement>(".pc-log");
  if (!view || !video || !pp) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  if (reduced) el.classList.add("still");
  const name = o.name.trim() || "Pell";
  const game = o.game.trim() || "Lowland Post";

  let paused = reduced;
  let onScreen = true;
  let raf = 0;
  const fail = () => view.classList.add("is-fb");
  let check = 0;
  const wireSources = () => {
    const last = video.querySelector("source:last-child");
    last?.addEventListener("error", fail, { once: true });
    // A source may already have failed before this script ran (static HTML). A freshly inserted
    // video also reports NETWORK_NO_SOURCE (3) while source selection starts, so only treat 3 as a
    // failure once selection has had time to run and nothing was picked.
    window.clearTimeout(check);
    check = window.setTimeout(() => {
      if (video.networkState === 3 && !video.currentSrc) fail();
    }, 1500);
  };
  video.muted = true;
  video.playsInline = true;
  L.on(video, "error", fail);
  wireSources();
  const setPP = () => {
    pp.innerHTML = paused ? PLAY : PAUSE;
    pp.setAttribute("aria-label", paused ? "Play the animation" : "Pause the animation");
  };
  const sync = () => {
    if (!paused && onScreen && !document.hidden && !view.classList.contains("drag")) void video.play().catch(() => {});
    else video.pause();
  };
  const drawProgress = () => {
    raf = 0;
    if (prog && video.duration) prog.style.transform = `scaleX(${video.currentTime / video.duration})`;
    if (!video.paused) raf = requestAnimationFrame(drawProgress);
  };
  L.on(video, "play", () => {
    if (!raf) raf = requestAnimationFrame(drawProgress);
  });
  L.on(video, "seeked", () => {
    if (!raf) raf = requestAnimationFrame(drawProgress);
  });
  setPP();

  const select = (i: number, focus: boolean) => {
    const a = ANIMS[(i + ANIMS.length) % ANIMS.length];
    tabs.forEach((t) => {
      const on = t.dataset.anim === a.id;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    view.dataset.anim = a.id;
    view.setAttribute("aria-labelledby", `pc-tab-${a.id}`);
    if (clipTag) clipTag.textContent = a.label;
    if (hint) hint.textContent = a.hint;
    view.classList.remove("is-fb");
    const u = (f: string) => esc(assetUrl(o.assetBase, f));
    video.setAttribute("aria-label", `${name}, ${a.label.toLowerCase()} animation`);
    video.poster = assetUrl(o.assetBase, `pell-${a.id}.jpg`);
    video.innerHTML = `<source src="${u(`pell-${a.id}.webm`)}" type="video/webm"><source src="${u(`pell-${a.id}.mp4`)}" type="video/mp4">`;
    wireSources();
    video.load();
    sync();
  };
  tabs.forEach((t, i) => {
    L.on(t, "click", () => select(i, false));
    L.on(t, "keydown", (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowLeft" || k === "Home" || k === "End") {
        e.preventDefault();
        select(k === "Home" ? 0 : k === "End" ? ANIMS.length - 1 : i + (k === "ArrowRight" ? 1 : -1), true);
      }
    });
  });
  L.on(pp, "click", () => {
    paused = !paused;
    setPP();
    sync();
  });

  // Turntable: drag to spin (scrubs the loop), keyboard arrows on the viewport do the same.
  let dragX = 0;
  let dragT = 0;
  const scrub = (dt: number) => {
    if (!video.duration) return;
    video.currentTime = (((video.currentTime + dt) % video.duration) + video.duration) % video.duration;
  };
  L.on(view, "pointerdown", (e: PointerEvent) => {
    if (view.dataset.anim !== "turntable" || (e.target as Element).closest("button")) return;
    view.classList.add("drag");
    view.setPointerCapture(e.pointerId);
    dragX = e.clientX;
    dragT = video.currentTime;
    sync();
  });
  L.on(view, "pointermove", (e: PointerEvent) => {
    if (!view.classList.contains("drag") || !video.duration) return;
    const d = (e.clientX - dragX) / view.offsetWidth;
    video.currentTime = (((dragT - d * video.duration) % video.duration) + video.duration) % video.duration;
  });
  const endDrag = () => {
    if (!view.classList.contains("drag")) return;
    view.classList.remove("drag");
    sync();
  };
  L.on(view, "pointerup", endDrag);
  L.on(view, "pointercancel", endDrag);
  view.tabIndex = 0;
  L.on(view, "keydown", (e: KeyboardEvent) => {
    if (view.dataset.anim !== "turntable" || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    scrub(e.key === "ArrowRight" ? -0.25 : 0.25);
  });

  if (wish) {
    L.on(wish, "click", () => {
      const on = wish.getAttribute("aria-pressed") !== "true";
      wish.setAttribute("aria-pressed", String(on));
      wish.textContent = on ? "On your wishlist" : `Wishlist ${game}`;
    });
  }
  if (logBtn && log) {
    L.on(logBtn, "click", () => {
      const open = logBtn.getAttribute("aria-expanded") !== "true";
      logBtn.setAttribute("aria-expanded", String(open));
      log.classList.toggle("open", open);
    });
  }
  L.on(el, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest?.("a[href^='#']")) e.preventDefault();
  });

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    sync();
    if (e.isIntersecting) el.classList.add("is-in");
  });
  io.observe(el);
  L.on(document, "visibilitychange", sync);

  // Card thumbnails cycle through the animations on their own.
  let demo = 0;
  if (o.card && !reduced) {
    let k = animIndex(o.start);
    demo = window.setInterval(() => select(++k, false), 3600);
  }
  sync();

  return () => {
    window.clearInterval(demo);
    window.clearTimeout(check);
    cancelAnimationFrame(raf);
    io.disconnect();
    L.off();
    video.pause();
  };
}
