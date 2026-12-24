import { dashEntry, type DashSpec } from "./_kit";

const styles = `
.at-host { position: relative; height: 100%; container-type: inline-size; overflow: hidden; }
.at {
  --bg: #141514; --bg-2: #1b1c1a; --line: rgba(255, 236, 200, .09); --ink: #f1ebdf; --muted: rgba(241, 235, 223, .56); --faint: rgba(241, 235, 223, .3);
  --strip: #efe6cf; --strip-ink: #262420; --board: #0d0e0d; --ontime: #7fc77a; --late: #ffb547; --held: #ff6b5b;
  --pad: 16px; --gap: 12px; --fs: 12.5px; --strip-h: 50px;
  position: relative; height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr); color: var(--ink); font-size: var(--fs);
  font-family: var(--font-sans, "IBM Plex Sans", "Segoe UI", system-ui, sans-serif);
  background: radial-gradient(80% 70% at 22% 45%, rgba(255, 181, 71, .07), transparent 60%), linear-gradient(180deg, #181917, #101110);
}
.at[data-theme="light"] {
  --bg: #e6e3dc; --bg-2: #f3f1ec; --line: rgba(30, 28, 24, .11); --ink: #1d1c1a; --muted: rgba(29, 28, 26, .6); --faint: rgba(29, 28, 26, .32);
  --board: #cfc9bd; --ontime: #2f7a35; --late: #a45e00; --held: #b8352a;
  background: linear-gradient(180deg, #ebe8e1, #dcd8cf);
}
.at[data-density="compact"] { --pad: 11px; --gap: 8px; --fs: 12px; --strip-h: 42px; }
:where(.at) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.at :focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; border-radius: 6px; }
.at-num { font-family: var(--font-mono, "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace); font-variant-numeric: tabular-nums; }
.at-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.at-top { display: flex; align-items: center; gap: 18px; padding: 12px var(--pad); border-bottom: 1px solid var(--line); background: rgba(0, 0, 0, .12); }
.at[data-theme="light"] .at-top { background: rgba(255, 255, 255, .45); }
.at-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.at-brand svg { width: 28px; height: 28px; color: var(--acc); flex: none; }
.at-brand h1 { margin: 0; font: 600 16px/1.15 var(--font-display, "Bricolage Grotesque", "Segoe UI", system-ui, sans-serif); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.at-brand p { margin: 1px 0 0; font-size: 11px; color: var(--muted); white-space: nowrap; }
.at-seg { display: inline-flex; padding: 3px; gap: 2px; border-radius: 9px; background: var(--bg-2); box-shadow: inset 0 0 0 1px var(--line); }
.at-seg button { padding: 5px 11px; border-radius: 6px; font-size: 12px; color: var(--muted); transition: background .2s, color .2s; }
.at-seg button[aria-pressed="true"] { background: var(--acc); color: #1a1408; font-weight: 600; box-shadow: 0 1px 0 rgba(255, 255, 255, .35) inset, 0 4px 10px -4px color-mix(in srgb, var(--acc) 70%, transparent); }
.at-seg-l { font-size: 11px; color: var(--muted); margin-right: -10px; }
.at-clock { margin-left: auto; text-align: right; font-size: 11px; color: var(--muted); }
.at-clock b { display: block; font-size: 17px; color: var(--ink); font-weight: 500; }

.at-main { display: grid; grid-template-columns: minmax(380px, 500px) minmax(0, 1fr) minmax(300px, 360px); gap: var(--gap); padding: var(--pad); min-height: 0; overflow: auto; }
.at-panel { position: relative; min-width: 0; min-height: 0; border-radius: 12px; padding: calc(var(--pad) - 2px); background: var(--bg-2); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .05), inset 0 0 0 1px var(--line), 0 18px 34px -24px rgba(0, 0, 0, .8); display: flex; flex-direction: column; }
.at[data-theme="light"] .at-panel { box-shadow: inset 0 1px 0 #fff, inset 0 0 0 1px var(--line), 0 14px 26px -20px rgba(40, 30, 10, .35); }
.at-panel.is-flash { animation: at-flash .9s ease-out; }
.at-ph { display: flex; align-items: baseline; gap: 8px; margin-bottom: 10px; }
.at-ph h2 { margin: 0; font-size: 12.5px; font-weight: 600; }
.at-ph span { font-size: 11px; color: var(--muted); }
.at-ph .at-right { margin-left: auto; }

.at-scope-panel { align-items: center; justify-content: center; background: radial-gradient(90% 70% at 30% 20%, #2a2b28, #151614 70%); }
.at[data-theme="light"] .at-scope-panel { background: radial-gradient(90% 70% at 30% 20%, #faf8f3, #e1ddd4 70%); }
.at-bezel { position: relative; width: 100%; aspect-ratio: 1; max-width: 520px; border-radius: 50%; padding: 16px;
  background: conic-gradient(from 210deg, #5c5f62, #2a2c2e 20%, #6a6d70 38%, #232527 55%, #55585b 75%, #2a2c2e 90%, #5c5f62);
  box-shadow: 0 30px 50px -20px rgba(0, 0, 0, .8), 0 2px 0 rgba(255, 255, 255, .15) inset, 0 0 0 1px rgba(0, 0, 0, .6); }
.at-glass { position: relative; width: 100%; height: 100%; border-radius: 50%; overflow: hidden; background: #070908; box-shadow: inset 0 0 0 3px #0b0c0b, inset 0 0 40px rgba(0, 0, 0, .9); }
.at-glass canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; cursor: crosshair; }
.at-glass::after { content: ""; position: absolute; inset: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(60% 45% at 32% 22%, rgba(255, 255, 255, .1), transparent 70%), radial-gradient(circle, transparent 62%, rgba(0, 0, 0, .55)); }
.at-scope-cap { position: absolute; left: 16px; bottom: 12px; font-size: 11px; color: var(--muted); }
.at-scope-cap b { color: var(--ink); font-weight: 600; }
.at-scope-legend { position: absolute; right: 16px; bottom: 12px; display: flex; gap: 10px; font-size: 11px; color: var(--muted); }

.at-mid { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; min-height: 0; }
.at-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--gap); }
.at-kpi { padding: 11px 13px; border-radius: 12px; background: var(--bg-2); box-shadow: inset 0 0 0 1px var(--line); }
.at-kpi small { display: block; font-size: 11px; color: var(--muted); white-space: nowrap; }
.at-kpi b { display: block; font-size: 24px; font-weight: 500; margin-top: 4px; letter-spacing: -.02em; }
.at-kpi b small { display: inline; font-size: 12px; margin-left: 2px; }
.at-kpi em { font-size: 11px; font-style: normal; color: var(--muted); }
.at-board { flex: 1; min-height: 0; padding: 10px; border-radius: 12px; background: var(--board); box-shadow: inset 0 2px 8px rgba(0, 0, 0, .55), inset 0 0 0 1px var(--line); display: flex; flex-direction: column; }
.at-board .at-ph h2 { color: #f1ebdf; }
.at[data-theme="light"] .at-board .at-ph h2 { color: var(--ink); }
.at-board .at-ph span { color: rgba(241, 235, 223, .55); }
.at[data-theme="light"] .at-board .at-ph span { color: var(--muted); }
.at-strips { list-style: none; margin: 0; padding: 0 2px 6px 0; overflow: auto; display: flex; flex-direction: column; gap: 5px; flex: 1; min-height: 0; }
.at-strip { display: grid; width: 100%; grid-template-columns: 74px 1fr 1.1fr 74px 66px; align-items: center; height: var(--strip-h); text-align: left; color: var(--strip-ink); border-radius: 3px; position: relative;
  background: linear-gradient(90deg, var(--band) 0 6px, transparent 6px), linear-gradient(180deg, rgba(255, 255, 255, .5), transparent 40%), var(--strip);
  box-shadow: 0 1px 0 rgba(255, 255, 255, .6) inset, 0 2px 0 rgba(0, 0, 0, .35), 0 6px 10px -6px rgba(0, 0, 0, .6); transition: transform .35s cubic-bezier(.3, 1.5, .5, 1), box-shadow .25s; }
.at-strip > span { padding: 0 10px; border-left: 1px solid rgba(38, 36, 32, .16); min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.at-strip > span:first-child { border-left: 0; padding-left: 14px; }
.at-strip small { display: block; font-size: 10px; color: rgba(38, 36, 32, .6); }
.at-strip b { font-size: 13.5px; font-weight: 600; }
.at-strip:hover { transform: translateX(4px); }
.at-strip[aria-pressed="true"] { transform: translateX(10px); box-shadow: 0 0 0 2px var(--acc), 0 10px 18px -8px rgba(0, 0, 0, .7); }
.at-st { font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 5px; }
.at-st i { width: 8px; height: 8px; flex: none; background: var(--band); }
.at-st i.s-late { transform: rotate(45deg); }
.at-st i.s-held { border-radius: 0; clip-path: polygon(50% 0, 100% 100%, 0 100%); width: 10px; height: 9px; }
.at-st i.s-ontime { border-radius: 50%; }
.at-load { height: 4px; border-radius: 2px; background: rgba(38, 36, 32, .15); margin-top: 4px; }
.at-load i { display: block; height: 100%; border-radius: 2px; background: var(--strip-ink); }

.at-right-col { display: flex; flex-direction: column; gap: var(--gap); min-height: 0; }
.at-right-col > .at-panel { flex: 1; }
.at-heat { position: relative; flex: 1.2; min-height: 180px; }
.at-bars { position: relative; flex: 1; min-height: 140px; }
.at-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.at-ax { font-size: 10px; fill: var(--muted); font-family: var(--font-mono, "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace); }
.at-axn { font-size: 11px; fill: var(--ink); }
.at-gl { stroke: var(--line); }
.at-cell { fill: var(--acc); }
.at-cell-bg { fill: var(--line); }
.at-cur { fill: none; stroke: var(--ink); stroke-width: 1.5; }
.at-bar { fill: var(--acc); }
.at-bar.is-dim { opacity: .35; }
.at-scale { display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: var(--muted); margin-top: 6px; }
.at-scale i { flex: 1; height: 6px; border-radius: 3px; background: linear-gradient(90deg, color-mix(in srgb, var(--acc) 8%, transparent), var(--acc)); }
.at-tip { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none; min-width: 150px; padding: 8px 10px; border-radius: 8px; font-size: 11.5px; line-height: 1.5; color: #f1ebdf;
  background: rgba(20, 20, 18, .95); box-shadow: inset 0 0 0 1px rgba(255, 236, 200, .14), 0 14px 30px -10px rgba(0, 0, 0, .8); }
.at-tip strong { display: block; font-size: 12px; color: var(--acc); }
.at-tip div { display: flex; justify-content: space-between; gap: 14px; }
.at-tip span { color: rgba(241, 235, 223, .6); }
.at-foot { position: absolute; right: var(--pad); bottom: 4px; font-size: 10.5px; color: var(--faint); }
@keyframes at-flash { 0% { box-shadow: 0 0 0 2px var(--acc); } }
.at[data-still] * { animation: none !important; transition: none !important; }
@container (max-width: 1140px) {
  .at-main { grid-template-columns: minmax(340px, 420px) minmax(0, 1fr); grid-auto-rows: max-content; }
  .at-mid { height: 600px; }
  .at-scope-panel { min-height: 460px; }
  .at-right-col { grid-column: 1 / -1; flex-direction: row; }
  .at-right-col .at-panel { flex: 1; height: auto; }
  .at-heat { flex: none; height: 270px; }
  .at-bars { flex: none; height: 270px; }
  .at-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (max-width: 860px) {
  .at-main { grid-template-columns: minmax(0, 1fr); }
  .at-top { flex-wrap: wrap; }
  .at-clock { display: none; }
  .at-right-col { flex-direction: column; }
  .at-bezel { max-width: 440px; }
  .at-scope-panel { padding-bottom: 40px; }
}
`;

const engine = `
/** Air traffic: a freight-fleet dashboard drawn as an ATC radar scope. Shipments and figures are sample data. */
function mountAirTraffic(root/*: HTMLElement*/, o/*: DashOptions*/)/*: () => void*/ {
  injectStyles("dl-air-traffic", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const TAU = Math.PI * 2;

  /* ------------------------------------------------ sample data */
  const SECTORS = ["All", "North", "East", "South", "West"];
  const HUBS = [
    ["CPH", "Copenhagen", 20], ["HAM", "Hamburg", 40], ["WAW", "Warsaw", 75], ["VIE", "Vienna", 110], ["MXP", "Milan", 150],
    ["LYS", "Lyon", 185], ["BCN", "Barcelona", 200], ["BIO", "Bilbao", 225], ["LHR", "London", 290], ["RTM", "Rotterdam", 330],
  ];
  const RANGES = [
    { label: "Today", n: 12, col: (i/*: number*/) => String(i * 2).padStart(2, "0") + "h" },
    { label: "7 d", n: 7, col: (i/*: number*/) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i] },
    { label: "30 d", n: 10, col: (i/*: number*/) => "D" + (i * 3 + 1) },
  ];
  const TYPES = ["A321 freighter", "ATR 72F", "Box truck", "Semi trailer", "B737-800SF"];
  const MAX_KM = 200;
  const state = { sector: 0, range: 0, selected: -1, heatHover: -1, barHover: -1 };
  const r0 = rng(seed);

  function sectorOf(deg/*: number*/)/*: number*/ {
    const d = ((deg % 360) + 360) % 360;
    return d >= 315 || d < 45 ? 1 : d < 135 ? 2 : d < 225 ? 3 : 4;
  }
  function newTrail()/*: number[][]*/ {
    return [];
  }
  const ships = Array.from({ length: 18 }, (_, i) => {
    const hub = HUBS[Math.floor(r0() * HUBS.length)];
    const bearing = (Number(hub[2]) + (r0() - 0.5) * 30 + 360) % 360;
    const roll = r0();
    return {
      id: i,
      call: "MF" + (1000 + Math.floor(r0() * 8999)),
      from: String(hub[0]),
      city: String(hub[1]),
      bearing,
      dist: 30 + r0() * (MAX_KM - 40),
      speed: 0.9 + r0() * 1.6,
      status: roll < 0.68 ? "ontime" : roll < 0.9 ? "late" : "held",
      delay: roll < 0.68 ? 0 : Math.round(8 + r0() * 50),
      load: 0.45 + r0() * 0.53,
      type: TYPES[Math.floor(r0() * TYPES.length)],
      trail: newTrail(),
    };
  });
  function visible(s/*: (typeof ships)[number]*/)/*: boolean*/ {
    return state.sector === 0 || sectorOf(s.bearing) === state.sector;
  }
  function hubsInSector() {
    return HUBS.filter((h) => state.sector === 0 || sectorOf(Number(h[2])) === state.sector);
  }
  /** Average delay in minutes per hub (rows) and period (columns). */
  function delays()/*: number[][]*/ {
    const rg = RANGES[state.range];
    return hubsInSector().map((h) => {
      const r = rng(seed + hash(String(h[0])) + state.range * 17);
      const base = 4 + r() * 10;
      return Array.from({ length: rg.n }, (_, c) => Math.max(0, base + (r() - 0.35) * 22 + (state.range === 0 && c >= 7 && c <= 9 ? 12 : 0)));
    });
  }
  function throughput()/*: number[]*/ {
    const rg = RANGES[state.range];
    const r = rng(seed + state.range * 53 + state.sector * 7);
    const share = state.sector === 0 ? 1 : 0.18 + (state.sector % 2) * 0.12;
    const per = state.range === 0 ? 1.4 : state.range === 1 ? 16 : 46;
    return Array.from({ length: rg.n }, (_, i) => per * share * (0.7 + r() * 0.5 + (state.range === 0 ? 0.35 * Math.sin((i / rg.n) * Math.PI) : 0)));
  }
  function statusText(s/*: (typeof ships)[number]*/)/*: string*/ {
    return s.status === "ontime" ? "On time" : s.status === "late" ? "Late " + s.delay + "m" : "Held";
  }
  function eta(s/*: (typeof ships)[number]*/)/*: number*/ {
    return Math.max(1, Math.round(s.dist / s.speed / 0.9) + s.delay);
  }

  /* ------------------------------------------------ shell */
  root.innerHTML =
    '<div class="at-host"><div class="at" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<header class="at-top"><div class="at-brand"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="16" r="7" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6"/><path d="M16 16L26 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="20" r="2" fill="currentColor"/></svg>' +
    '<div><h1>' + esc(o.company) + ' fleet control</h1><p>Liege hub, sample shipments</p></div></div>' +
    '<span class="at-seg-l">Sector</span><div class="at-seg" role="group" aria-label="Sector">' + SECTORS.map((s, i) => '<button type="button" data-sector="' + i + '" aria-pressed="' + (i === 0) + '">' + s + "</button>").join("") + "</div>" +
    '<span class="at-seg-l">Range</span><div class="at-seg" role="group" aria-label="Date range">' + RANGES.map((r, i) => '<button type="button" data-range="' + i + '" aria-pressed="' + (i === 0) + '">' + r.label + "</button>").join("") + "</div>" +
    '<div class="at-clock">UTC<b class="at-num" data-clock>14:32:08</b></div></header>' +
    '<main class="at-main">' +
    '<section class="at-panel at-scope-panel" data-panel="scope"><div class="at-bezel"><div class="at-glass"><canvas data-scope role="img"></canvas></div></div>' +
    '<p class="at-scope-cap">Rings every 50 km, <b data-scope-count></b></p><p class="at-scope-legend"><span>Click a blip to pick it, a wedge to pick a sector</span></p></section>' +
    '<div class="at-mid"><div class="at-kpis" data-kpis></div>' +
    '<section class="at-board" data-panel="strips"><div class="at-ph"><h2>Flight strips</h2><span data-strip-sum></span><span class="at-right">nearest first</span></div><ul class="at-strips" data-strips></ul></section></div>' +
    '<div class="at-right-col"><section class="at-panel" data-panel="heat"><div class="at-ph"><h2>Delays by hub</h2><span>average minutes</span></div><div class="at-plot at-heat" data-heat role="img"></div><div class="at-scale" aria-hidden="true">0<i></i>40+ min</div></section>' +
    '<section class="at-panel"><div class="at-ph"><h2>Throughput</h2><span data-bars-sub></span></div><div class="at-plot at-bars" data-bars role="img"></div></section></div>' +
    '</main><p class="at-foot">Sample data for a fictional carrier.</p>' +
    '<div class="at-tip" role="tooltip" hidden></div><div class="at-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".at");
  const tip = q(root, ".at-tip");
  const canvas = q(root, "[data-scope]")/*as HTMLCanvasElement*/;
  const heatEl = q(root, "[data-heat]");
  const barsEl = q(root, "[data-bars]");
  let ctx/*: CanvasRenderingContext2D | null*/ = null;
  let sweep = 1.1;

  /* ------------------------------------------------ radar scope */
  function toXY(s/*: (typeof ships)[number]*/, R/*: number*/, c/*: number*/)/*: number[]*/ {
    const a = (s.bearing - 90) * (Math.PI / 180);
    const k = (s.dist / MAX_KM) * R;
    return [c + Math.cos(a) * k, c + Math.sin(a) * k];
  }
  function drawScope() {
    const g = ctx;
    if (!g) return;
    const [w] = size(canvas);
    const c = w / 2;
    const R = c - 18;
    if (R < 30) return;
    const amber = o.accent;
    g.clearRect(0, 0, w, w);
    const bg = g.createRadialGradient(c, c, 0, c, c, c);
    bg.addColorStop(0, "#111612");
    bg.addColorStop(1, "#060807");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, w);
    if (state.sector > 0) {
      const a0 = ((state.sector - 1) * 90 - 45 - 90) * (Math.PI / 180);
      g.fillStyle = rgbaHex(amber, 0.07);
      g.beginPath();
      g.moveTo(c, c);
      g.arc(c, c, R, a0, a0 + Math.PI / 2);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = rgbaHex(amber, 0.16);
    g.lineWidth = 1;
    for (let k = 1; k <= 4; k++) {
      g.beginPath();
      g.arc(c, c, (R * k) / 4, 0, TAU);
      g.stroke();
    }
    g.strokeStyle = rgbaHex(amber, 0.1);
    for (let d = 0; d < 360; d += 45) {
      const a = (d - 90) * (Math.PI / 180);
      g.beginPath();
      g.moveTo(c, c);
      g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R);
      g.stroke();
    }
    g.fillStyle = rgbaHex(amber, 0.55);
    g.font = "10px " + getComputedStyle(host).fontFamily;
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let d = 0; d < 360; d += 10) {
      const a = (d - 90) * (Math.PI / 180);
      const inner = d % 30 === 0 ? R - 7 : R - 3;
      g.strokeStyle = rgbaHex(amber, 0.35);
      g.beginPath();
      g.moveTo(c + Math.cos(a) * inner, c + Math.sin(a) * inner);
      g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R);
      g.stroke();
      if (d % 30 === 0) g.fillText(String(d).padStart(3, "0"), c + Math.cos(a) * (R + 10), c + Math.sin(a) * (R + 10));
    }
    for (let k = 1; k <= 3; k++) g.fillText(k * 50 + "", c + 4, c - (R * k) / 4 - 6);
    // Sweep with phosphor afterglow.
    const sa = sweep - Math.PI / 2;
    const anyG = g/*as CanvasRenderingContext2D & { createConicGradient?: (a: number, x: number, y: number) => CanvasGradient }*/;
    if (anyG.createConicGradient) {
      const cg = anyG.createConicGradient(sa - 1.4, c, c);
      cg.addColorStop(0, rgbaHex(amber, 0));
      cg.addColorStop(1.4 / TAU, rgbaHex(amber, 0.22));
      cg.addColorStop(1.4 / TAU + 0.001, rgbaHex(amber, 0));
      cg.addColorStop(1, rgbaHex(amber, 0));
      g.fillStyle = cg;
      g.beginPath();
      g.arc(c, c, R, 0, TAU);
      g.fill();
    }
    g.strokeStyle = rgbaHex(amber, 0.85);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(c, c);
    g.lineTo(c + Math.cos(sa) * R, c + Math.sin(sa) * R);
    g.stroke();
    // Hub.
    g.strokeStyle = rgbaHex(amber, 0.9);
    g.strokeRect(c - 4, c - 4, 8, 8);
    // Blips, trails and data blocks.
    g.textAlign = "left";
    g.font = "600 10.5px " + getComputedStyle(host).fontFamily;
    // Data blocks only for the nearest few (and the selected one), so the scope stays legible.
    // Greedy placement: a ship gets a data block only if it would not collide with one already placed.
    const tagged = new Set([-1]);
    const boxes/*: number[][]*/ = [];
    const order = ships.filter(visible).sort((a, b) => (b.id === state.selected ? 1 : 0) - (a.id === state.selected ? 1 : 0) || a.dist - b.dist);
    order.forEach((s) => {
      const p = toXY(s, R, c);
      if (boxes.some((b) => Math.abs(b[0] - p[0]) < 66 && Math.abs(b[1] - p[1]) < 34)) return;
      boxes.push(p);
      tagged.add(s.id);
    });
    ships.forEach((s) => {
      const p = toXY(s, R, c);
      const on = visible(s);
      const since = ((sweep - s.bearing * (Math.PI / 180)) % TAU + TAU) % TAU;
      const glow = still ? 0.9 : 0.35 + 0.65 * Math.exp(-since * 0.55);
      const alpha = on ? glow : 0.16;
      const col = s.status === "held" ? "#ff6b5b" : s.status === "late" ? "#ffd27a" : amber;
      s.trail.forEach((t, i) => {
        g.fillStyle = rgbaHex(col, alpha * (0.12 + i * 0.07));
        g.beginPath();
        g.arc(c + ((t[0] - c) * R) / t[2], c + ((t[1] - c) * R) / t[2], 1.6, 0, TAU);
        g.fill();
      });
      g.fillStyle = rgbaHex(col, alpha * 0.35);
      g.beginPath();
      g.arc(p[0], p[1], 7, 0, TAU);
      g.fill();
      g.fillStyle = rgbaHex(col, alpha);
      g.beginPath();
      g.arc(p[0], p[1], 3, 0, TAU);
      g.fill();
      if (s.id === state.selected) {
        g.strokeStyle = "#ffffff";
        g.lineWidth = 1.5;
        g.strokeRect(p[0] - 9, p[1] - 9, 18, 18);
      }
      if (!on || !tagged.has(s.id)) return;
      const left = p[0] > c + R * 0.45;
      const lx = left ? p[0] - 58 : p[0] + 12;
      const ly = s.id % 2 ? p[1] + 22 : p[1] - 12;
      g.strokeStyle = rgbaHex(col, 0.5);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(p[0] + (left ? -4 : 4), p[1] + (s.id % 2 ? 4 : -4));
      g.lineTo(left ? lx + 50 : lx - 2, ly + (s.id % 2 ? -10 : 4));
      g.stroke();
      g.fillStyle = rgbaHex("#f4ead6", Math.max(0.6, glow));
      g.fillText(s.call, lx, ly);
      g.fillStyle = rgbaHex(col, Math.max(0.55, glow));
      g.fillText(eta(s) + "m " + (s.status === "ontime" ? "" : s.status === "late" ? "+" + s.delay : "HLD"), lx, ly + 12);
    });
  }
  function scopeLabel() {
    const vis = ships.filter(visible);
    canvas.setAttribute("aria-label", "Radar scope with " + vis.length + " shipments " + (state.sector ? "in the " + SECTORS[state.sector].toLowerCase() + " sector" : "inbound") + ". " + vis.filter((s) => s.status !== "ontime").length + " are late or held. The flight strips list the same shipments.");
    q(root, "[data-scope-count]").textContent = vis.length + " inbound";
  }
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const [w] = size(canvas);
    const k = w / r.width;
    const x = (e.clientX - r.left) * k;
    const y = (e.clientY - r.top) * k;
    const c = w / 2;
    const R = c - 18;
    let best = -1;
    let bd = 16;
    ships.forEach((s) => {
      const p = toXY(s, R, c);
      const d = Math.hypot(p[0] - x, p[1] - y);
      if (d < bd && visible(s)) {
        bd = d;
        best = s.id;
      }
    });
    if (best >= 0) return select(best);
    if (Math.hypot(x - c, y - c) < R) {
      const deg = (Math.atan2(y - c, x - c) * 180) / Math.PI + 90;
      setSector(sectorOf(deg) === state.sector ? 0 : sectorOf(deg));
    }
  });

  /* ------------------------------------------------ KPIs and strips */
  function renderKpis() {
    const vis = ships.filter(visible);
    const r = rng(seed + state.range * 11 + state.sector);
    const onTime = 0.78 + r() * 0.16 - (state.range === 0 ? vis.filter((s) => s.status !== "ontime").length * 0.004 : 0);
    const avgDelay = 6 + r() * 9;
    const util = 0.71 + r() * 0.2;
    const items = [
      ["Active shipments", String(vis.length), "", vis.filter((s) => s.status === "held").length + " held at gate"],
      ["On-time rate", (onTime * 100).toFixed(1), "%", RANGES[state.range].label.toLowerCase()],
      ["Average delay", avgDelay.toFixed(1), "min", "late arrivals only"],
      ["Fleet utilisation", (util * 100).toFixed(0), "%", "of scheduled capacity"],
    ];
    q(root, "[data-kpis]").innerHTML = items.map((k) => '<div class="at-kpi"><small>' + k[0] + '</small><b class="at-num">' + k[1] + "<small>" + k[2] + "</small></b><em>" + k[3] + "</em></div>").join("");
  }
  function renderStrips() {
    const list = ships.filter(visible).sort((a, b) => a.dist - b.dist);
    q(root, "[data-strip-sum]").textContent = list.length + " shown";
    q(root, "[data-strips]").innerHTML = list.map((s) => {
      const band = s.status === "ontime" ? "var(--ontime)" : s.status === "late" ? "var(--late)" : "var(--held)";
      return '<li><button type="button" class="at-strip" data-ship="' + s.id + '" aria-pressed="' + (s.id === state.selected) + '" style="--band:' + band + '">' +
        '<span class="at-st"><i class="s-' + s.status + '" aria-hidden="true"></i>' + statusText(s) + "</span>" +
        '<span><b class="at-num">' + s.call + "</b><small>" + s.type + "</small></span>" +
        "<span><b>" + s.from + " to LGG</b><small>" + s.city + ", " + Math.round(s.dist) + " km out</small></span>" +
        '<span><b class="at-num" data-eta="' + s.id + '">' + eta(s) + " min</b><small>ETA</small></span>" +
        '<span><small>Load ' + Math.round(s.load * 100) + '%</small><span class="at-load"><i style="width:' + Math.round(s.load * 100) + '%"></i></span></span></button></li>';
    }).join("");
  }
  function select(id/*: number*/) {
    state.selected = state.selected === id ? -1 : id;
    qa(root, "[data-ship]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.ship) === state.selected)));
    const s = ships[id];
    if (state.selected >= 0) {
      const strip = root.querySelector('[data-ship="' + id + '"]');
      if (strip) strip.scrollIntoView({ block: "nearest" });
      announce(host, s.call + " from " + s.city + ", " + statusText(s) + ", arriving in " + eta(s) + " minutes");
    }
    drawScope();
  }

  /* ------------------------------------------------ delays heatmap */
  let heatGeom = { x0: 44, y0: 4, cw: 1, ch: 1, rows: 1 };
  function renderHeat() {
    const d = delays();
    const hubs = hubsInSector();
    const rg = RANGES[state.range];
    const [w, h] = size(heatEl);
    const x0 = 44;
    const y0 = 4;
    const cw = (w - x0) / rg.n;
    const ch = Math.min(24, (h - y0 - 18) / Math.max(1, hubs.length));
    heatGeom = { x0, y0, cw, ch, rows: hubs.length };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    hubs.forEach((hb, ri) => {
      s += '<text class="at-axn at-num" x="0" y="' + (y0 + ri * ch + ch / 2 + 4) + '">' + hb[0] + "</text>";
      d[ri].forEach((v, ci) => {
        const x = x0 + ci * cw + 1;
        const y = y0 + ri * ch + 1;
        s += '<rect class="at-cell-bg" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (ch - 2).toFixed(1) + '" rx="2"/>';
        s += '<rect class="at-cell" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (ch - 2).toFixed(1) + '" rx="2" opacity="' + Math.min(1, 0.06 + v / 40).toFixed(2) + '"/>';
      });
    });
    const yb = y0 + hubs.length * ch + 14;
    for (let ci = 0; ci < rg.n; ci += rg.n > 8 ? 2 : 1) s += '<text class="at-ax" x="' + (x0 + ci * cw + cw / 2) + '" y="' + yb + '" text-anchor="middle">' + rg.col(ci) + "</text>";
    if (state.heatHover >= 0) {
      const ri = Math.floor(state.heatHover / rg.n);
      const ci = state.heatHover % rg.n;
      s += '<rect class="at-cur" x="' + (x0 + ci * cw + 0.5) + '" y="' + (y0 + ri * ch + 0.5) + '" width="' + (cw - 1) + '" height="' + (ch - 1) + '" rx="2.5"/>';
    }
    heatEl.innerHTML = s + "</svg>";
    heatEl.setAttribute("aria-label", "Average delay in minutes for " + hubs.length + " hubs across " + rg.n + " periods. Arrow keys move along a row; up and down change hub.");
  }
  function heatTip(i/*: number*/, kb/*: boolean*/) {
    const rg = RANGES[state.range];
    const hubs = hubsInSector();
    const ri = Math.min(hubs.length - 1, Math.floor(i / rg.n));
    const ci = i % rg.n;
    state.heatHover = ri * rg.n + ci;
    renderHeat();
    const v = delays()[ri][ci];
    showTip(host, tip, heatEl, heatGeom.x0 + (ci + 0.5) * heatGeom.cw, heatGeom.y0 + ri * heatGeom.ch, "<strong>" + hubs[ri][1] + " (" + hubs[ri][0] + ")</strong><div><span>" + rg.col(ci) + "</span><b>" + v.toFixed(0) + " min average delay</b></div>");
    if (kb) announce(host, hubs[ri][1] + ", " + rg.col(ci) + ", " + v.toFixed(0) + " minutes average delay");
  }
  scrub(heatEl, () => hubsInSector().length * RANGES[state.range].n, (fx, fy) => {
    const [w, h] = size(heatEl);
    const ci = Math.max(0, Math.min(RANGES[state.range].n - 1, Math.floor((fx * w - heatGeom.x0) / heatGeom.cw)));
    const ri = Math.max(0, Math.min(heatGeom.rows - 1, Math.floor((fy * h - heatGeom.y0) / heatGeom.ch)));
    return ri * RANGES[state.range].n + ci;
  }, heatTip, () => {
    state.heatHover = -1;
    hideTip(tip);
    renderHeat();
  });
  heatEl.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const n = RANGES[state.range].n;
    const cur = Math.max(0, state.heatHover);
    heatTip(Math.max(0, Math.min(hubsInSector().length * n - 1, cur + (e.key === "ArrowDown" ? n : -n))), true);
  }, true);

  /* ------------------------------------------------ throughput bars */
  let barGeom = { w: 1, h: 1, bw: 1, max: 1 };
  function renderBars() {
    const data = throughput();
    const rg = RANGES[state.range];
    const [w, h] = size(barsEl);
    const x0 = 34;
    const max = Math.max(...data) * 1.15;
    const bw = (w - x0) / data.length;
    barGeom = { w, h, bw, max };
    const Y = (v/*: number*/) => h - 16 - (v / max) * (h - 24);
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    [0.5, 1].forEach((f) => {
      s += '<line class="at-gl" x1="' + x0 + '" x2="' + w + '" y1="' + Y(max * f / 1.15) + '" y2="' + Y(max * f / 1.15) + '"/><text class="at-ax" x="' + (x0 - 6) + '" y="' + (Y(max * f / 1.15) + 3) + '" text-anchor="end">' + (max * f / 1.15).toFixed(0) + "k</text>";
    });
    data.forEach((v, i) => {
      const x = x0 + i * bw + 2;
      const y = Y(v);
      s += '<path class="at-bar' + (state.barHover >= 0 && state.barHover !== i ? " is-dim" : "") + '" d="M' + x.toFixed(1) + " " + (h - 16) + "V" + (y + 3).toFixed(1) + "q0 -3 3 -3h" + Math.max(0, bw - 10).toFixed(1) + "q3 0 3 3V" + (h - 16) + 'Z"/>';
    });
    for (let i = 0; i < data.length; i += data.length > 8 ? 2 : 1) s += '<text class="at-ax" x="' + (x0 + i * bw + bw / 2) + '" y="' + (h - 3) + '" text-anchor="middle">' + rg.col(i) + "</text>";
    barsEl.innerHTML = s + "</svg>";
    const total = data.reduce((a, b) => a + b, 0);
    barsEl.setAttribute("aria-label", "Parcels handled per period, " + total.toFixed(0) + " thousand in total. Arrow keys read each bar.");
    q(root, "[data-bars-sub]").textContent = "thousand parcels, " + total.toFixed(0) + "k total";
  }
  function barTip(i/*: number*/, kb/*: boolean*/) {
    state.barHover = i;
    renderBars();
    const v = throughput()[i];
    const label = RANGES[state.range].col(i);
    showTip(host, tip, barsEl, 34 + (i + 0.5) * barGeom.bw, barGeom.h - 16 - (v / barGeom.max) * (barGeom.h - 24), "<strong>" + label + "</strong><div><span>Parcels</span><b>" + (v * 1000).toLocaleString("en-US", { maximumFractionDigits: 0 }) + "</b></div>");
    if (kb) announce(host, label + ", " + Math.round(v * 1000) + " parcels");
  }
  scrub(barsEl, () => RANGES[state.range].n, (fx) => Math.floor(((fx * barGeom.w - 34) / (barGeom.w - 34)) * RANGES[state.range].n), barTip, () => {
    state.barHover = -1;
    hideTip(tip);
    renderBars();
  });

  /* ------------------------------------------------ filters */
  function setSector(i/*: number*/) {
    state.sector = i;
    qa(root, "[data-sector]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.sector) === i)));
    if (state.selected >= 0 && !visible(ships[state.selected])) state.selected = -1;
    renderAll();
    announce(host, i ? SECTORS[i] + " sector selected" : "All sectors");
  }
  function renderAll() {
    renderKpis();
    renderStrips();
    renderHeat();
    renderBars();
    scopeLabel();
    drawScope();
  }
  function onClick(e/*: MouseEvent*/) {
    const t = e.target/*as HTMLElement*/;
    const sec = t.closest("[data-sector]")/*as HTMLElement | null*/;
    if (sec) return setSector(Number(sec.dataset.sector));
    const range = t.closest("[data-range]")/*as HTMLElement | null*/;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      renderKpis();
      renderHeat();
      renderBars();
      announce(host, "Showing " + RANGES[state.range].label);
      return;
    }
    const strip = t.closest("[data-ship]")/*as HTMLElement | null*/;
    if (strip) select(Number(strip.dataset.ship));
  }
  host.addEventListener("click", onClick);

  function resize() {
    ctx = fitCanvas(canvas, o.demo ? 1.25 : 2);
    renderHeat();
    renderBars();
    drawScope();
  }
  renderKpis();
  renderStrips();
  scopeLabel();
  resize();
  const stopResize = onResize(host, resize);

  /* ------------------------------------------------ live: sweep, movement, clock */
  let clockSec = 14 * 3600 + 32 * 60 + 8 + (seed % 600);
  let tick = 0;
  let demoAt = 1.5;
  let demoStep = 0;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    sweep = (sweep + dt * 1.15) % TAU;
    tick += dt;
    if (tick >= 1) {
      tick -= 1;
      clockSec++;
      q(root, "[data-clock]").textContent = hms(clockSec % 86400);
      const [w] = size(canvas);
      ships.forEach((s) => {
        const c = w / 2;
        const p = toXY(s, c - 18, c);
        s.trail.push([p[0], p[1], c - 18]);
        if (s.trail.length > 5) s.trail.shift();
        if (s.status !== "held") s.dist -= s.speed * 0.45;
        if (s.dist < 10) {
          s.dist = MAX_KM - 6;
          s.trail = newTrail();
        }
      });
      ships.forEach((s) => {
        const el = root.querySelector('[data-eta="' + s.id + '"]');
        if (el) el.textContent = eta(s) + " min";
      });
    }
    drawScope();
    if (o.demo && time > demoAt) {
      demoAt = time + 2.6;
      demoStep++;
      const vis = ships.filter(visible).sort((a, b) => a.dist - b.dist);
      if (vis.length) select(vis[demoStep % Math.min(5, vis.length)].id);
    }
  });

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    root.innerHTML = "";
  };
}
`;

export const spec: DashSpec = {
  key: "air-traffic",
  name: "Air traffic",
  component: "AirTraffic",
  engine,
  styles,
  defaults: { accent: "#ffad3b", theme: "dark", company: "Meridian Freight", themeLabels: ["Night scope", "Daylight ops"] },
  pageBg: "#121311",
  hint: "Click a blip or a flight strip; click a radar wedge or the sector buttons to filter.",
  card: { backdrop: "radial-gradient(110% 90% at 25% 15%, #3a3833 0%, #1e1d1a 55%, #0b0b0a 100%)", focus: { x: 0, y: 56, w: 760, h: 480 } },
};

export const entry = dashEntry(spec, {
  summary: "A freight-fleet dashboard as an air-traffic radar: a sweeping amber scope with tagged blips, paper flight strips, a delays heatmap and a sector selector.",
  description:
    "Air traffic runs a logistics operation the way a tower runs a sky. Inbound shipments are blips on a brushed-steel radar scope: the sweep passes, each blip flares and fades with phosphor afterglow, leaves a short trail as it closes on the hub, and carries a data block with its call sign, ETA and delay. Flight strips, printed on cream paper and racked on a dark board, list the same shipments with their status band, route, ETA and load.\n\nEverything is connected. Click a blip or a strip and both light up; click a wedge of the scope, or use the sector buttons, and the strips, KPIs, delays heatmap and throughput chart all narrow to that sector. The range toggle switches the heatmap and throughput between today, seven days and thirty days, and both charts have tooltips you can drive with the arrow keys.\n\nShipments, hubs and figures are generated from a seed and labelled as sample data for a fictional carrier. Night scope and daylight ops themes, two densities and any phosphor colour are built in.",
  tags: ["dashboard", "logistics", "fleet", "radar", "realtime", "heatmap", "canvas", "operations"],
  tier: "premium",
  price: { amountMinor: 5900, currency: "USD" },
  featured: true,
  tone: "both",
  accessibility:
    "Every shipment on the scope is also a flight strip button with its status written out (on time, late with minutes, held) and a distinct shape, so nothing depends on colour or on the canvas. The scope has a text summary. Sector and range controls are buttons with aria-pressed. The heatmap and throughput chart are focusable; arrow keys move through cells (up and down change hub) and readouts are announced in a polite live region. With reduced motion the sweep stops and every blip is drawn at full strength.",
});
