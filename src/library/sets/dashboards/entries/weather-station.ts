import { dashEntry, type DashSpec } from "./_kit";

/** Fine horizontal wood grain, as a tiny SVG noise tile (no backslashes: it is emitted inside a template literal). */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='420'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.0035 .11' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .07 0 0 0 0 .035 0 0 0 0 .015 1.5 0 0 0 -.58'/%3E%3C/filter%3E%3Crect width='900' height='420' filter='url(%23g)'/%3E%3C/svg%3E\")";

const styles = `
.ws-host { position: relative; height: 100%; container-type: inline-size; overflow: hidden; }
.ws {
  --wall: #140d08; --wall-2: #251810; --ink: #f2e7d0; --muted: #c9b694; --board: #55301b; --board-2: #2e190d; --board-glow: rgba(255, 190, 110, .2);
  --paper: #f6efdf; --paper-ink: #2a2017; --paper-muted: #66573f; --rule: rgba(70, 48, 22, .16);
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
  --pad: 16px; --gap: 14px; --fs: 12.5px; --baro: 352px; --bgh: 232px;
  position: relative; height: 100%; overflow: auto; color: var(--ink); font-size: var(--fs); font-family: var(--font-sans, "IBM Plex Sans", "Segoe UI", system-ui, sans-serif);
  background: radial-gradient(60% 55% at 26% -6%, rgba(255, 200, 130, .16), transparent 70%), linear-gradient(180deg, var(--wall-2), var(--wall));
}
.ws[data-theme="light"] {
  --wall: #d9d0bf; --wall-2: #ece6da; --ink: #231910; --muted: #5a4b37; --board: #c7ab80; --board-2: #a3845a; --board-glow: rgba(255, 245, 220, .45);
}
.ws[data-density="compact"] { --pad: 11px; --gap: 10px; --fs: 12px; --baro: 324px; --bgh: 212px; }
:where(.ws) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.ws :focus-visible { outline: 2px solid #f3d27a; outline-offset: 2px; box-shadow: 0 0 0 5px #1a1009; border-radius: 8px; }
.ws-num { font-variant-numeric: tabular-nums; }
.ws-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.ws-wrap { padding: var(--pad) calc(var(--pad) + 6px); display: grid; gap: var(--gap); }

.ws-top { display: flex; align-items: center; gap: 18px; min-width: 0; }
.ws-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.ws-brand svg { width: 36px; height: 36px; flex: none; filter: drop-shadow(0 3px 4px rgba(0, 0, 0, .45)); }
.ws-brand h1 { margin: 0; font: 600 22px/1.1 var(--serif); letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ws-brand p { margin: 2px 0 0; color: var(--muted); font-size: 11.5px; }
.ws-seg { margin-left: auto; display: inline-flex; gap: 2px; padding: 4px; border-radius: 99px; background: rgba(0, 0, 0, .28); box-shadow: inset 0 1px 3px rgba(0, 0, 0, .5), 0 1px 0 rgba(255, 230, 190, .1); }
.ws[data-theme="light"] .ws-seg { background: rgba(70, 50, 25, .12); box-shadow: inset 0 1px 3px rgba(60, 40, 15, .25), 0 1px 0 rgba(255, 255, 255, .6); }
.ws-seg button { display: inline-flex; align-items: center; gap: 7px; padding: 7px 15px 7px 12px; border-radius: 99px; font-size: 12.5px; color: var(--muted); transition: color .25s; }
.ws-seg button svg { width: 16px; height: 16px; flex: none; }
.ws-seg button[aria-pressed="true"] { color: #2a1b08; font-weight: 600; background: linear-gradient(180deg, #f6dd9c, #c99a45 60%, #a8782c); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7), 0 3px 8px -3px rgba(0, 0, 0, .6); }
.ws-when { color: var(--muted); font-size: 11.5px; text-align: right; line-height: 1.35; }
.ws-when b { display: block; color: var(--ink); font: 600 14px var(--serif); }

.ws-grid { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: var(--gap); align-items: start; }
.ws-board { position: relative; min-width: 0; border-radius: 14px; padding: 18px 20px 18px; display: grid; gap: 16px;
  background: radial-gradient(70% 60% at 20% 0%, var(--board-glow), transparent 70%), ${GRAIN} 0 0 / 900px 420px, linear-gradient(180deg, var(--board), var(--board-2));
  box-shadow: inset 0 1px 0 rgba(255, 232, 196, .22), inset 0 0 0 1px rgba(0, 0, 0, .35), inset 0 -40px 70px -40px rgba(0, 0, 0, .5), 0 34px 60px -32px rgba(0, 0, 0, .85), 0 2px 5px rgba(0, 0, 0, .35); }
.ws[data-theme="light"] .ws-board { background: radial-gradient(70% 60% at 20% 0%, var(--board-glow), transparent 70%), linear-gradient(180deg, rgba(206, 182, 142, .62), rgba(176, 146, 104, .62)), ${GRAIN} 0 0 / 900px 420px, linear-gradient(180deg, var(--board), var(--board-2)); }
.ws-row { display: flex; align-items: flex-end; justify-content: space-evenly; gap: 18px; }
.ws-inst { display: grid; justify-items: center; gap: 10px; }
.ws-plaque { padding: 3px 12px 4px; border-radius: 3px; font: italic 600 12.5px var(--serif); color: #2b1d0a; background: linear-gradient(180deg, #f4d996, #c4954a 70%, #a77a31); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .65), inset 0 -1px 0 rgba(80, 50, 10, .4), 0 2px 4px rgba(0, 0, 0, .45); white-space: nowrap; }
.ws-baro { position: relative; width: var(--baro); aspect-ratio: 1; border-radius: 50%; box-shadow: 0 22px 30px -8px rgba(0, 0, 0, .6), 0 4px 6px rgba(0, 0, 0, .35); }
.ws-baro svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; }
.ws-baro.is-drag svg { cursor: grabbing; }
.ws-dn { font: 500 12.5px var(--serif); fill: #2a2118; font-variant-numeric: tabular-nums; }
.ws-di { font: 500 10px var(--serif); fill: #5a4a35; }
.ws-dw { font: italic 600 16px var(--serif); fill: #2a2118; }
.ws-maker { font: italic 600 12px var(--serif); fill: #3b2d1c; }
.ws-unit { font: 500 8.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); fill: #6a5a44; letter-spacing: .02em; }
.ws-knob { position: absolute; left: 50%; top: 50%; width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; cursor: grab; touch-action: none; --rot: 0deg;
  background: radial-gradient(circle at 38% 30%, #fff5d2 0 10%, #d7ab55 42%, #82591f 80%, #5a3c12 100%); box-shadow: 0 4px 7px rgba(0, 0, 0, .5), inset 0 0 0 1px rgba(80, 52, 14, .6); }
.ws-knob::after { content: ""; position: absolute; inset: 1px; border-radius: 50%; transform: rotate(var(--rot)); background: repeating-conic-gradient(rgba(60, 38, 8, .42) 0 5deg, rgba(255, 240, 200, .18) 5deg 10deg);
  -webkit-mask: radial-gradient(circle, transparent 62%, #000 64%); mask: radial-gradient(circle, transparent 62%, #000 64%); }
.ws-knob:focus-visible { border-radius: 50%; }
.ws-sg { position: relative; width: 116px; height: calc(var(--baro) + 4px); }
.ws-sg canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ws-th { position: relative; width: 90px; height: var(--baro); border-radius: 12px; box-shadow: 0 16px 22px -8px rgba(0, 0, 0, .55), 0 3px 4px rgba(0, 0, 0, .3); }
.ws-th svg { width: 100%; height: 100%; display: block; }
.ws-tl { font: 500 9.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); fill: #3a2a16; font-variant-numeric: tabular-nums; }

.ws-bcase { position: relative; height: var(--bgh); border-radius: 12px; padding: 9px;
  background: linear-gradient(180deg, #3d2414 0%, #24130a 100%);
  box-shadow: inset 0 1px 0 rgba(255, 220, 170, .2), inset 0 0 0 1px rgba(0, 0, 0, .5), 0 18px 26px -16px rgba(0, 0, 0, .75); }
.ws-bscroll { position: absolute; inset: 9px; border-radius: 6px; overflow: hidden; }
.ws-bgraph { position: absolute; inset: 0; }
.ws-bgraph svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ws-bcase::after { content: ""; position: absolute; inset: 9px; border-radius: 6px; pointer-events: none;
  background: linear-gradient(104deg, rgba(255, 255, 255, .2) 0%, rgba(255, 255, 255, .05) 22%, rgba(255, 255, 255, 0) 23%, rgba(255, 255, 255, 0) 70%, rgba(255, 255, 255, .07) 71%, rgba(255, 255, 255, 0) 80%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .16), inset 0 10px 18px -10px rgba(0, 0, 0, .45); }
.ws-bcase .ws-plaque { position: absolute; left: 50%; bottom: -11px; transform: translateX(-50%); z-index: 2; }
.ws-bgraph:focus-visible { outline-offset: -2px; }
.ws-paper { fill: #f4efe1; }
.ws-gm { stroke: rgba(64, 104, 140, .16); stroke-width: .8; fill: none; }
.ws-gM { stroke: rgba(64, 104, 140, .42); stroke-width: 1; fill: none; }
.ws-gd { font: 600 11px var(--serif); fill: #3d5670; }
.ws-bax { font: 500 9.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); fill: #3d5670; font-variant-numeric: tabular-nums; }
.ws-ink { fill: none; stroke: var(--acc); stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; opacity: .92; }
.ws-ghost { fill: none; stroke: var(--acc); stroke-width: 1.4; stroke-linejoin: round; stroke-dasharray: 1 0; }
.ws-mark { fill: var(--acc); stroke: #f4efe1; stroke-width: 2; transition: opacity .2s; }

.ws-side { display: grid; gap: var(--gap); align-content: start; min-width: 0; }
.ws-card { position: relative; min-width: 0; border-radius: 10px; padding: 14px 16px 15px; color: var(--paper-ink);
  background: repeating-linear-gradient(180deg, transparent 0 23px, var(--rule) 23px 24px) 0 44px / 100% calc(100% - 52px) no-repeat, linear-gradient(180deg, rgba(255, 255, 255, .55), rgba(255, 255, 255, 0) 35%), var(--paper);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7), inset 0 0 0 1px rgba(120, 90, 50, .14), 0 18px 30px -20px rgba(0, 0, 0, .75), 0 2px 4px rgba(0, 0, 0, .22); }
.ws-card h2 { margin: 0 0 6px; font: 600 15px var(--serif); }
.ws-card h2 span { font: 500 11.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); color: var(--paper-muted); margin-left: 6px; }
.ws-big { display: flex; align-items: baseline; gap: 7px; }
.ws-big b { font: 600 48px/1 var(--serif); letter-spacing: -.02em; }
.ws-big span { color: var(--paper-muted); font-size: 13px; }
.ws-tend { display: flex; align-items: center; gap: 7px; margin: 8px 0 0; font-weight: 600; }
.ws-tend svg { width: 18px; height: 18px; flex: none; transition: transform .9s cubic-bezier(.3, 1.5, .5, 1); }
.ws-set { margin: 4px 0 0; color: var(--paper-muted); line-height: 1.45; }
.ws-remark { margin: 10px 0 0; font: italic 15px/1.45 var(--serif); color: var(--acc); }
.ws-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.ws-btn { padding: 8px 14px; border-radius: 99px; font-size: 12px; font-weight: 600; background: #2a2017; color: #f6efdf !important; box-shadow: 0 4px 10px -5px rgba(0, 0, 0, .6); transition: transform .15s; }
.ws-btn.is-alt { background: transparent; color: var(--paper-ink) !important; box-shadow: inset 0 0 0 1px rgba(42, 32, 23, .38); }
.ws-btn:active { transform: translateY(1px); }
.ws-facts { display: grid; grid-template-columns: auto 1fr; gap: 5px 14px; margin: 0; }
.ws-facts dt { color: var(--paper-muted); }
.ws-facts dd { margin: 0; font-weight: 600; }
.ws-note { margin: 8px 0 0; font-size: 11px; color: var(--paper-muted); }
.ws-log { width: 100%; border-collapse: collapse; font-size: 12px; }
.ws-log th { text-align: left; font-weight: 500; color: var(--paper-muted); padding: 3px 5px 4px; font-size: 11px; }
.ws-log td { padding: 3px 5px; height: 18px; font: italic 13.5px var(--serif); color: var(--acc); white-space: nowrap; }
.ws-log td:first-child { font: 500 11.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); color: var(--paper-ink); }
.ws-log .r { text-align: right; }
.ws-tip { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none; min-width: 150px; padding: 9px 11px; border-radius: 8px; font-size: 11.5px; line-height: 1.5; color: var(--paper-ink);
  background: var(--paper); box-shadow: inset 0 0 0 1px rgba(120, 90, 50, .2), 0 14px 30px -12px rgba(0, 0, 0, .6); }
.ws-tip strong { display: block; font: 600 13px var(--serif); }
.ws-tip div { display: flex; justify-content: space-between; gap: 14px; }
.ws-tip span { color: var(--paper-muted); }
.ws-foot { text-align: right; font-size: 11px; color: var(--muted); margin: -4px 0 0; }
.ws[data-still] * { animation: none !important; transition: none !important; }
@container (max-width: 1100px) {
  .ws-grid { grid-template-columns: minmax(0, 1fr); }
  .ws-side { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
  .ws-top { flex-wrap: wrap; }
}
@container (max-width: 720px) {
  .ws { --baro: min(330px, calc(100cqw - 64px)); --bgh: 220px; }
  .ws-row { flex-wrap: wrap; row-gap: 22px; }
  .ws-inst.is-baro { flex-basis: 100%; }
  .ws-seg { margin-left: 0; }
  .ws-when { display: none; }
  .ws-board { padding: 16px 12px; }
  .ws-bscroll { overflow-x: auto; overscroll-behavior-x: contain; }
  .ws-bgraph { right: auto; width: 640px; }
}
`;

const engine = `
/*ts:
interface WsSpring { x: number; v: number; to: number }
:ts*/
/** Weather station: barometer, storm glass, thermometer and barograph on one wall. Every reading is sample data. */
function mountWeatherStation(root/*: HTMLElement*/, o/*: DashOptions*/)/*: () => void*/ {
  injectStyles("dl-weather-station", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const gid = uid("ws-");

  /* ------------------------------------------------ sample data */
  const CONDS = [
    { label: "Fair", p: 1031, t: 19.5, note: "Glass high and rising. Settled weather and light airs: a good day to air the sails.", glass: "Clear liquid, crystals settled at the foot", wind: ["N 3", "N 3", "N 3", "NE 3", "NE 2", "NE 2", "NE 2"], lv: [1, 0.06, 0, 0] },
    { label: "Change", p: 1004, t: 14.5, note: "Glass falling slowly. Cloud thickening from the west; rain likely by evening.", glass: "Cloudy, with small stars adrift", wind: ["S 2", "S 2", "S 3", "SW 3", "SW 3", "SW 4", "SW 4"], lv: [0.6, 1, 0.3, 0.5] },
    { label: "Stormy", p: 978, t: 10.5, note: "Glass falling fast. A gale is likely within twelve hours; secure loose gear.", glass: "Long feathery fronds climbing the tube", wind: ["S 3", "S 3", "SW 4", "SW 5", "SW 6", "SW 6", "SW 7"], lv: [0.35, 0.55, 1, 0.85] },
  ];
  const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
  const HOURS = 168;
  const LO = 950;
  const HI = 1060;
  const PLO = 960;
  const PHI = 1045;

  /** Five shared days of pressure, then two days that differ per condition. */
  function makeBase()/*: number[]*/ {
    const r = rng(seed);
    const out/*: number[]*/ = [];
    let v = 1008 + r() * 12;
    let vel = 0;
    for (let i = 0; i <= 120; i++) {
      vel = vel * 0.94 + (r() - 0.5) * 0.42 + (1014 - v) * 0.0025;
      v = Math.max(996, Math.min(1030, v + vel));
      if (i > 96) v += (1014 - v) * 0.08;
      out.push(v);
    }
    return out;
  }
  const base = makeBase();
  function series(ci/*: number*/)/*: number[]*/ {
    const r = rng(seed + 31 * (ci + 1));
    const start = base[120];
    const out = base.slice();
    for (let i = 121; i <= HOURS; i++) {
      const u = (i - 120) / 48;
      const e = ci === 2 ? u * u * (1.6 - 0.6 * u) : ci === 0 ? u * (1.4 - 0.4 * u) : u;
      out.push(start + (CONDS[ci].p - start) * e + Math.sin(i * 0.9 + r() * 0.6) * 0.35 * (1 - u));
    }
    return out;
  }
  const SERIES = CONDS.map((_, i) => series(i));
  function when(i/*: number*/)/*: string*/ {
    return DAYS[Math.floor((i + 18) / 24)] + " " + String((i + 18) % 24).padStart(2, "0") + ":00";
  }
  function tendency(ci/*: number*/, at/*: number*/)/*: number*/ {
    return SERIES[ci][at] - SERIES[ci][at - 3];
  }
  function tendWord(d/*: number*/)/*: string*/ {
    return d <= -2 ? "Falling fast" : d <= -0.3 ? "Falling slowly" : d < 0.3 ? "Steady" : d < 1.6 ? "Rising slowly" : "Rising fast";
  }
  function temp(ci/*: number*/, at/*: number*/)/*: number*/ {
    const hh = (at + 18) % 24;
    return CONDS[ci].t + (rng(seed + ci * 13)() - 0.5) * 1.4 + 2.6 * Math.sin(((hh - 9) / 24) * Math.PI * 2) - 2.6 * Math.sin((9 / 24) * Math.PI * 2);
  }
  function deg(c/*: number*/)/*: string*/ {
    return c.toFixed(1) + " \\u00b0C, " + (c * 1.8 + 32).toFixed(0) + " \\u00b0F";
  }

  const state = { cond: o.demo ? 0 : 2, hover: -1, drag: false };
  /** The needle sticks a little behind a moving glass until you tap it. */
  function stick(ci/*: number*/)/*: number*/ {
    const d = tendency(ci, HOURS);
    return d < -0.3 ? 1.4 : d > 0.3 ? -1.1 : 0.3;
  }
  const needle/*: WsSpring*/ = { x: 1013, v: 0, to: CONDS[state.cond].p };
  const lag/*: WsSpring*/ = { x: 0, v: 0, to: stick(state.cond) };
  const setH/*: WsSpring*/ = { x: 0, v: 0, to: Math.round(SERIES[state.cond][HOURS - 24]) };
  setH.x = setH.to;
  const merc/*: WsSpring*/ = { x: 12, v: 0, to: temp(state.cond, HOURS) };
  const lv = [0, 0, 0, 0];
  const pen = { head: 120, phase: 2, ghost: state.cond, ghostA: 0 };
  let changeT = 0;
  let tapT = 0;

  /* ------------------------------------------------ dial geometry */
  function ang(p/*: number*/)/*: number*/ {
    return -140 + ((p - LO) / (HI - LO)) * 280;
  }
  function polar(r/*: number*/, a/*: number*/)/*: number[]*/ {
    const t = ((a - 90) * Math.PI) / 180;
    return [200 + r * Math.cos(t), 200 + r * Math.sin(t)];
  }
  function arcPath(r/*: number*/)/*: string*/ {
    const a = polar(r, -140);
    const b = polar(r, 140);
    return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "A" + r + " " + r + " 0 1 1 " + b[0].toFixed(1) + " " + b[1].toFixed(1);
  }
  function tick(r1/*: number*/, r2/*: number*/, a/*: number*/)/*: string*/ {
    const p = polar(r1, a);
    const q2 = polar(r2, a);
    return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + "L" + q2[0].toFixed(1) + " " + q2[1].toFixed(1);
  }
  function screw(x/*: number*/, y/*: number*/, r/*: number*/)/*: string*/ {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + gid + 'boss)" stroke="#5b3f15" stroke-width=".6"/><path d="M' + (x - r * 0.7) + " " + (y + r * 0.35) + "L" + (x + r * 0.7) + " " + (y - r * 0.35) + '" stroke="#4a3210" stroke-width="1"/>';
  }

  function barometerSvg()/*: string*/ {
    let s = '<svg viewBox="0 0 400 400" aria-hidden="true"><defs>' +
      '<linearGradient id="' + gid + 'brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeab8"/><stop offset=".25" stop-color="#d6a954"/><stop offset=".52" stop-color="#7f5a21"/><stop offset=".78" stop-color="#e4c37c"/><stop offset="1" stop-color="#5e4116"/></linearGradient>' +
      '<linearGradient id="' + gid + 'brass2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f2d690"/><stop offset=".45" stop-color="#a77b33"/><stop offset="1" stop-color="#4f3610"/></linearGradient>' +
      '<radialGradient id="' + gid + 'dial" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#fffbf1"/><stop offset=".68" stop-color="#f2e9d4"/><stop offset="1" stop-color="#d8c8a4"/></radialGradient>' +
      '<linearGradient id="' + gid + 'steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b1730"/><stop offset=".5" stop-color="#46699f"/><stop offset="1" stop-color="#091328"/></linearGradient>' +
      '<radialGradient id="' + gid + 'boss" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c8"/><stop offset=".5" stop-color="#c39543"/><stop offset="1" stop-color="#5e4216"/></radialGradient>' +
      '<linearGradient id="' + gid + 'glass" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".46"/><stop offset=".33" stop-color="#fff" stop-opacity=".07"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>' +
      '<radialGradient id="' + gid + 'rim"><stop offset=".9" stop-color="#2e1f08" stop-opacity="0"/><stop offset=".975" stop-color="#2e1f08" stop-opacity=".22"/><stop offset="1" stop-color="#2e1f08" stop-opacity=".5"/></radialGradient>' +
      '<filter id="' + gid + 'blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      "</defs>";
    s += '<circle cx="200" cy="200" r="199" fill="url(#' + gid + 'brass)"/>';
    s += '<circle cx="200" cy="200" r="192.5" fill="none" stroke="#fff4c8" stroke-opacity=".55" stroke-width="2.4" stroke-dasharray="1.4 3.2"/>';
    s += '<circle cx="200" cy="200" r="187" fill="url(#' + gid + 'brass2)"/><circle cx="200" cy="200" r="187" fill="none" stroke="#3d2a0c" stroke-opacity=".5"/>';
    s += '<circle cx="200" cy="200" r="178" fill="url(#' + gid + 'dial)"/>';
    s += '<circle cx="200" cy="200" r="178" fill="url(#' + gid + 'rim)"/>';
    // hPa scale
    let minor = "";
    let major = "";
    for (let p = LO; p <= HI; p++) {
      const a = ang(p);
      if (p % 10 === 0) major += tick(168, 154, a);
      else minor += tick(168, p % 5 === 0 ? 159 : 163, a);
    }
    s += '<path d="' + arcPath(168) + '" fill="none" stroke="#2a2118" stroke-width="1"/><path d="' + arcPath(171) + '" fill="none" stroke="#2a2118" stroke-width=".5"/>';
    s += '<path d="' + minor + '" stroke="#2a2118" stroke-width=".8"/><path d="' + major + '" stroke="#2a2118" stroke-width="1.6"/>';
    for (let p = LO; p <= HI; p += 10) {
      const a = ang(p);
      const c = polar(141, a);
      s += '<text class="ws-dn" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" dy="4" text-anchor="middle" transform="rotate(' + a.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ')">' + p + "</text>";
    }
    // inches of mercury, inner ring
    let inch = "";
    for (let k = 281; k <= 313; k++) {
      const p = (k / 10) * 33.8639;
      if (p < LO || p > HI) continue;
      inch += tick(118, 118 - (k % 10 === 0 ? 9 : k % 5 === 0 ? 6 : 3.5), ang(p));
      if (k % 10 === 0) {
        const c = polar(102, ang(p));
        s += '<text class="ws-di" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" dy="3.5" text-anchor="middle" transform="rotate(' + ang(p).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ')">' + k / 10 + "</text>";
      }
    }
    s += '<path d="' + arcPath(118) + '" fill="none" stroke="#5a4a35" stroke-width=".7"/><path d="' + inch + '" stroke="#5a4a35" stroke-width=".8"/>';
    [[965, "Stormy"], [985, "Rain"], [1005, "Change"], [1025, "Fair"], [1045, "Very dry"]].forEach((w) => {
      const a = ang(Number(w[0]));
      const c = polar(72, a);
      s += '<text class="ws-dw" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" dy="5" text-anchor="middle" transform="rotate(' + a.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ')">' + w[1] + "</text>";
    });
    s += '<circle cx="200" cy="200" r="46" fill="none" stroke="#5a4a35" stroke-opacity=".3" stroke-width=".7"/>';
    s += '<text class="ws-maker" x="200" y="282" text-anchor="middle">' + esc(o.company) + '</text><text class="ws-unit" x="200" y="298" text-anchor="middle">hectopascals and inches</text>';
    // Moving parts live in their own layer, so the engraved dial is painted once.
    s += '</svg><svg viewBox="0 0 400 400" aria-hidden="true">';
    s += '<g data-set><path d="M198.7 214L199.3 64L200 50L200.7 64L201.3 214Z" fill="url(#' + gid + 'brass)" stroke="#5e4116" stroke-width=".5"/><path d="M196 64L200 46L204 64Z" fill="url(#' + gid + 'brass2)" stroke="#5e4116" stroke-width=".5"/></g>';
    const NEEDLE = "M200 32L205 54L201.9 54L202.7 196L201.6 232L198.4 232L197.3 196L198.1 54L195 54Z";
    s += '<g data-shadow opacity=".38" filter="url(#' + gid + 'blur)"><g data-rot><path d="' + NEEDLE + '" fill="#1a1006"/><circle cx="200" cy="242" r="9" fill="none" stroke="#1a1006" stroke-width="3.4"/></g></g>';
    s += '<g data-needle><path d="' + NEEDLE + '" fill="url(#' + gid + 'steel)"/><circle cx="200" cy="242" r="9" fill="none" stroke="url(#' + gid + 'steel)" stroke-width="3.4"/></g>';
    s += '<circle cx="200" cy="200" r="11" fill="url(#' + gid + 'boss)"/>';
    s += '<g data-glassg><circle cx="200" cy="200" r="178" fill="url(#' + gid + 'glass)"/><path d="M64 150A142 142 0 0 1 166 66" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="7" stroke-linecap="round"/><path d="M68 148A140 140 0 0 1 164 70" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-linecap="round"/><path d="M318 274A140 140 0 0 1 286 318" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/></g>';
    return s + "</svg>";
  }

  function ty(t/*: number*/)/*: number*/ {
    return 330 - ((t + 10) / 50) * 270;
  }
  function thermoSvg()/*: string*/ {
    let s = '<svg viewBox="0 0 100 400" aria-hidden="true"><defs>' +
      '<linearGradient id="' + gid + 'box" x1="0" x2="1"><stop offset="0" stop-color="#dcc595"/><stop offset=".45" stop-color="#f4e7c8"/><stop offset="1" stop-color="#cdb07c"/></linearGradient>' +
      '<linearGradient id="' + gid + 'spirit" x1="0" x2="1"><stop offset="0" stop-color="#7a110d"/><stop offset=".45" stop-color="#d8382b"/><stop offset="1" stop-color="#7a110d"/></linearGradient>' +
      '<radialGradient id="' + gid + 'bulb" cx=".36" cy=".34" r=".72"><stop offset="0" stop-color="#ff9a80"/><stop offset=".45" stop-color="#c62a20"/><stop offset="1" stop-color="#560b08"/></radialGradient>' +
      "</defs>";
    s += '<rect x="5" y="3" width="90" height="394" rx="13" fill="url(#' + gid + 'box)" stroke="#6a4a1e" stroke-opacity=".55"/>';
    s += '<path d="M12 60C30 120 18 220 34 380M80 20C70 140 88 260 74 390M58 10C62 90 52 170 60 300" fill="none" stroke="#9c7c48" stroke-opacity=".16" stroke-width="1.2"/>';
    s += screw(50, 17, 4.2) + screw(50, 384, 4.2);
    let tk = "";
    let tkM = "";
    for (let t = -10; t <= 40; t++) {
      const y = ty(t).toFixed(1);
      if (t % 5 === 0) tkM += "M24 " + y + "H41";
      else tk += "M31 " + y + "H41";
    }
    for (let fv = 14; fv <= 104; fv += 2) {
      const y = ty((fv - 32) / 1.8).toFixed(1);
      if (fv % 10 === 0) tkM += "M59 " + y + "H75";
      else tk += "M59 " + y + "H67";
    }
    s += '<path d="' + tk + '" stroke="#3a2a16" stroke-width=".7"/><path d="' + tkM + '" stroke="#3a2a16" stroke-width="1.2"/>';
    for (let t = -10; t <= 40; t += 10) s += '<text class="ws-tl" x="21" y="' + (ty(t) + 3.3).toFixed(1) + '" text-anchor="end">' + (t < 0 ? "\\u2212" + -t : t) + "</text>";
    for (let fv = 20; fv <= 100; fv += 20) s += '<text class="ws-tl" x="78" y="' + (ty((fv - 32) / 1.8) + 3.3).toFixed(1) + '">' + fv + "</text>";
    s += '<text class="ws-tl" x="29" y="44" text-anchor="middle">\\u00b0C</text><text class="ws-tl" x="71" y="44" text-anchor="middle">\\u00b0F</text>';
    s += '<rect x="44.5" y="30" width="11" height="320" rx="5.5" fill="#fffaf0" fill-opacity=".55" stroke="#7a5f38" stroke-opacity=".45"/>';
    s += '<rect data-col x="47.6" width="4.8" y="300" height="50" fill="url(#' + gid + 'spirit)"/>';
    s += '<circle cx="50" cy="356" r="11.5" fill="url(#' + gid + 'bulb)"/><circle cx="46.5" cy="352" r="3" fill="#fff" fill-opacity=".55"/>';
    s += '<rect x="46" y="34" width="1.8" height="310" rx=".9" fill="#fff" fill-opacity=".7"/>';
    return s + "</svg>";
  }

  /* ------------------------------------------------ shell */
  const ICONS = [
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></svg>',
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4.5 12.5h7.2a2.8 2.8 0 0 0 .3-5.6 4 4 0 0 0-7.7.9 2.4 2.4 0 0 0 .2 4.7z"/></svg>',
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4.5 10h7.2a2.8 2.8 0 0 0 .3-5.6 4 4 0 0 0-7.7.9 2.4 2.4 0 0 0 .2 4.7z"/><path d="M8.6 10.2L7 12.6h2.2l-1.4 2.6"/></svg>',
  ];
  const mark = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="url(#' + gid + 'brass)"/><circle cx="18" cy="18" r="13.2" fill="url(#' + gid + 'dial)"/><path d="M18 18L11 9" stroke="#13213d" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="18" r="2" fill="url(#' + gid + 'boss)"/></svg>';
  const LOG = [HOURS - 24, HOURS - 20, HOURS - 16, HOURS - 12, HOURS - 8, HOURS - 4, HOURS];
  root.innerHTML =
    '<div class="ws-host"><div class="ws" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<div class="ws-wrap"><header class="ws-top"><div class="ws-brand">' + mark + "<div><h1>" + esc(o.company) + '</h1><p>Weather station on the chart-room wall, with sample readings</p></div></div>' +
    '<div class="ws-seg" role="group" aria-label="Conditions">' + CONDS.map((c, i) => '<button type="button" data-cond="' + i + '" aria-pressed="' + (i === state.cond) + '">' + ICONS[i] + c.label + "</button>").join("") + "</div>" +
    '<div class="ws-when">Last entry<b class="ws-num">' + when(HOURS) + "</b></div></header>" +
    '<div class="ws-grid"><section class="ws-board" aria-label="Instruments">' +
    '<div class="ws-row">' +
    '<div class="ws-inst is-baro"><div class="ws-baro" role="group" aria-label="Aneroid barometer" data-baro>' + barometerSvg() +
    '<div class="ws-knob" role="slider" tabindex="0" aria-label="Set hand" aria-valuemin="' + LO + '" aria-valuemax="' + HI + '" data-knob></div><p class="ws-sr" data-baro-sr></p></div><span class="ws-plaque">Aneroid barometer</span></div>' +
    '<div class="ws-inst"><div class="ws-sg" role="img" data-sg><canvas></canvas></div><span class="ws-plaque">Storm glass</span></div>' +
    '<div class="ws-inst"><div class="ws-th" role="img" data-th>' + thermoSvg() + '</div><span class="ws-plaque">Thermometer</span></div>' +
    "</div>" +
    '<div class="ws-bcase"><div class="ws-bscroll"><div class="ws-bgraph" data-bg role="img"></div></div><span class="ws-plaque">Drum barograph, last seven days</span></div>' +
    "</section>" +
    '<aside class="ws-side" aria-label="Readings">' +
    '<section class="ws-card"><h2>Barometer<span>sample reading</span></h2><div class="ws-big"><b class="ws-num" data-p></b><span>hPa</span></div>' +
    '<p class="ws-tend"><svg viewBox="0 0 18 18" aria-hidden="true" data-arrow><path d="M3 9h11M10 5l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-tend></span></p>' +
    '<p class="ws-set" data-settext></p><p class="ws-remark" data-remark></p>' +
    '<div class="ws-actions"><button type="button" class="ws-btn" data-tap>Tap the glass</button><button type="button" class="ws-btn is-alt" data-sethand>Set the hand to the needle</button></div></section>' +
    '<section class="ws-card"><h2>Thermometer and storm glass</h2><dl class="ws-facts"><dt>Air</dt><dd class="ws-num" data-temp></dd><dt>Wind</dt><dd data-wind></dd><dt>Storm glass</dt><dd data-glass></dd></dl>' +
    '<p class="ws-note">Storm glass readings are folklore, kept for their charm.</p></section>' +
    '<section class="ws-card"><h2>Logbook<span>last 24 hours</span></h2><table class="ws-log"><thead><tr><th scope="col">Time</th><th scope="col" class="r">hPa</th><th scope="col" class="r">\\u00b0C</th><th scope="col">Wind</th><th scope="col">Tendency</th></tr></thead><tbody data-log></tbody></table></section>' +
    "</aside></div>" +
    '<p class="ws-foot">Sample readings for a fictional station. Not a forecast.</p></div>' +
    '<div class="ws-tip" role="tooltip" hidden></div><div class="ws-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".ws");
  const tip = q(root, ".ws-tip");
  const baroEl = q(root, "[data-baro]");
  const knob = q(root, "[data-knob]");
  const needleEl = q(root, "[data-needle]");
  const shadowEl = q(root, "[data-rot]");
  const setEl = q(root, "[data-set]");
  const glassG = q(root, "[data-glassg]");
  const colEl = q(root, "[data-col]");
  const sgEl = q(root, "[data-sg]");
  const sgCanvas = q(sgEl, "canvas")/*as HTMLCanvasElement*/;
  const bgEl = q(root, "[data-bg]");

  /* ------------------------------------------------ readings panel */
  function renderSetText() {
    const diff = CONDS[state.cond].p - setH.to;
    q(root, "[data-settext]").textContent = "Set hand at " + Math.round(setH.to) + " hPa. " + (Math.abs(diff) < 0.5 ? "No change since it was set." : "The glass has " + (diff < 0 ? "fallen " : "risen ") + Math.abs(diff).toFixed(0) + " hPa since.");
    knob.setAttribute("aria-valuenow", String(Math.round(setH.to)));
    knob.setAttribute("aria-valuetext", Math.round(setH.to) + " hPa");
  }
  function renderSide() {
    const ci = state.cond;
    const c = CONDS[ci];
    const d = tendency(ci, HOURS);
    q(root, "[data-p]").textContent = String(c.p);
    q(root, "[data-tend]").textContent = tendWord(d) + ", " + (d >= 0 ? "+" : "\\u2212") + Math.abs(d).toFixed(1) + " hPa in 3 hours";
    q(root, "[data-arrow]").style.transform = "rotate(" + Math.max(-60, Math.min(60, -d * 18)).toFixed(0) + "deg)";
    q(root, "[data-remark]").textContent = c.note;
    q(root, "[data-temp]").textContent = deg(temp(ci, HOURS));
    q(root, "[data-wind]").textContent = c.wind[6].replace(" ", ", force ");
    q(root, "[data-glass]").textContent = c.glass;
    q(root, "[data-log]").innerHTML = LOG.map((at, k) => "<tr><td>" + when(at) + '</td><td class="r ws-num">' + SERIES[ci][at].toFixed(1) + '</td><td class="r ws-num">' + temp(ci, at).toFixed(1) + "</td><td>" + c.wind[k] + "</td><td>" + tendWord(tendency(ci, at)) + "</td></tr>").join("");
    renderSetText();
    q(root, "[data-baro-sr]").textContent = "Needle at " + c.p + " hPa, on " + c.label.toLowerCase() + ". " + tendWord(d) + ".";
    sgEl.setAttribute("aria-label", "Storm glass: " + c.glass.toLowerCase() + ".");
    q(root, "[data-th]").setAttribute("aria-label", "Thermometer: " + deg(temp(ci, HOURS)) + ".");
  }

  /* ------------------------------------------------ barometer and thermometer */
  let lastJ = -1;
  function drawDial() {
    const a = ang(needle.x + lag.x);
    const j = tapT > 0 ? Math.sin(tapT * 70) * tapT * 3 : 0;
    needleEl.setAttribute("transform", "rotate(" + a.toFixed(2) + " 200 200)");
    shadowEl.setAttribute("transform", "translate(4 6) rotate(" + a.toFixed(2) + " 200 200)");
    setEl.setAttribute("transform", "rotate(" + ang(setH.x).toFixed(2) + " 200 200)");
    if (j !== lastJ) glassG.setAttribute("transform", "translate(" + j.toFixed(2) + " " + (j * 0.4).toFixed(2) + ")");
    lastJ = j;
    knob.style.setProperty("--rot", (setH.x * 6).toFixed(1) + "deg");
    const top = ty(Math.max(-10, Math.min(40, merc.x)));
    colEl.setAttribute("y", top.toFixed(2));
    colEl.setAttribute("height", (352 - top).toFixed(2));
  }

  /* ------------------------------------------------ storm glass (canvas) */
  let sgCtx/*: CanvasRenderingContext2D | null*/ = null;
  let geo = { w: 1, h: 1, l: 0, r: 1, t: 0, b: 1, lt: 0, cx: 0, rr: 1 };
  let segs/*: number[][]*/ = [];
  let stars/*: number[][]*/ = [];
  let flakes/*: number[][]*/ = [];
  let drawn = [-1, -1, -1, -1];
  function buildGlass() {
    sgCtx = fitCanvas(sgCanvas, o.demo ? 1.25 : 2);
    const [w, h] = size(sgCanvas);
    const cx = w / 2;
    const tw = Math.min(58, w * 0.5);
    const t = 34;
    const b = h - 34;
    geo = { w, h, l: cx - tw / 2, r: cx + tw / 2, t, b, lt: t + 22, cx, rr: tw / 2 };
    const R = rng(seed + 77);
    segs = [];
    const grow = (x0/*: number*/, y0/*: number*/, a0/*: number*/, len/*: number*/, b0/*: number*/, span/*: number*/) => {
      let x = x0;
      let y = y0;
      let a = a0;
      const steps = Math.max(3, Math.round(len / 4.5));
      for (let s = 0; s < steps; s++) {
        const nx = x + Math.cos(a) * 4.5;
        const ny = y + Math.sin(a) * 4.5;
        const birth = b0 + (s / steps) * span;
        segs.push([x, y, nx, ny, birth, 1]);
        const tl = (1 - s / steps) * 8.5 + 2.5;
        if (s > 0 && s % 2 === 0) {
          for (const side of [-1, 1]) {
            const ta = a + side * 0.95;
            const ex = nx + Math.cos(ta) * tl;
            const ey = ny + Math.sin(ta) * tl;
            segs.push([nx, ny, ex, ey, birth + 0.03, 0]);
            if (tl > 7) segs.push([(nx + ex) / 2, (ny + ey) / 2, (nx + ex) / 2 + Math.cos(ta - side * 0.8) * tl * 0.35, (ny + ey) / 2 + Math.sin(ta - side * 0.8) * tl * 0.35, birth + 0.05, 0]);
          }
        }
        x = nx;
        y = ny;
        a += (R() - 0.5) * 0.24;
        if (x < geo.l + 8) a += 0.12;
        if (x > geo.r - 8) a -= 0.12;
      }
    };
    for (let f = 0; f < 5; f++) grow(geo.l + 8 + R() * (tw - 16), b - geo.rr * 0.5 - R() * 6, -Math.PI / 2 + (R() - 0.5) * 0.5, (b - geo.lt) * (0.36 + R() * 0.46), f * 0.025, 0.8);
    for (let f = 0; f < 3; f++) grow(geo.l + 10 + R() * (tw - 20), geo.lt + 2, Math.PI / 2 + (R() - 0.5) * 0.4, (b - geo.lt) * (0.16 + R() * 0.16), 0.5 + f * 0.05, 0.45);
    stars = Array.from({ length: 34 }, () => [geo.l + 5 + R() * (tw - 10), geo.lt + 14 + R() * (b - geo.lt - 60), 1.4 + R() * 2.6, R() * Math.PI, R() * 0.85]);
    flakes = Array.from({ length: 120 }, () => {
      const u = R() * 2 - 1;
      return [geo.cx + u * (tw / 2 - 4), b - 3 - R() * 22 * (1 - u * u), 1.2 + R() * 2.4, R() * Math.PI, R()];
    });
    drawn = [-1, -1, -1, -1];
  }
  function tube(g/*: CanvasRenderingContext2D*/) {
    g.beginPath();
    g.moveTo(geo.l, geo.t);
    g.lineTo(geo.l, geo.b - geo.rr);
    g.arc(geo.cx, geo.b - geo.rr, geo.rr, Math.PI, 0, true);
    g.lineTo(geo.r, geo.t);
    g.closePath();
  }
  function rrect(g/*: CanvasRenderingContext2D*/, x/*: number*/, y/*: number*/, w/*: number*/, h/*: number*/, r/*: number*/) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function brass(g/*: CanvasRenderingContext2D*/, x0/*: number*/, x1/*: number*/)/*: CanvasGradient*/ {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, "#5e4116");
    gr.addColorStop(0.3, "#f3d68f");
    gr.addColorStop(0.55, "#b8893b");
    gr.addColorStop(1, "#4f3610");
    return gr;
  }
  function drawGlass() {
    const g = sgCtx;
    if (!g) return;
    drawn = lv.slice();
    const { w, h, l, r, t, b, lt, cx } = geo;
    const [heap, starL, fern, haze] = lv;
    g.clearRect(0, 0, w, h);
    // Mahogany backboard with a soft lamp falloff.
    const bx = l - 26;
    const bw = r - l + 52;
    rrect(g, bx, 2, bw, h - 4, 9);
    const wood = g.createLinearGradient(bx, 0, bx + bw, 0);
    wood.addColorStop(0, "#3c1a0c");
    wood.addColorStop(0.45, "#6a3219");
    wood.addColorStop(1, "#33160a");
    g.fillStyle = wood;
    g.fill();
    const lamp = g.createRadialGradient(cx - 10, h * 0.18, 4, cx, h * 0.4, h * 0.75);
    lamp.addColorStop(0, "rgba(255,200,140,.22)");
    lamp.addColorStop(1, "rgba(0,0,0,.25)");
    g.fillStyle = lamp;
    g.fill();
    g.strokeStyle = "rgba(255,210,160,.16)";
    g.lineWidth = 1;
    g.stroke();
    g.save();
    g.globalAlpha = 0.18;
    g.strokeStyle = "#1c0b04";
    const wr = rng(seed + 9);
    for (let i = 0; i < 9; i++) {
      const x = bx + 4 + wr() * (bw - 8);
      g.beginPath();
      g.moveTo(x, 4);
      g.bezierCurveTo(x + (wr() - 0.5) * 10, h * 0.3, x + (wr() - 0.5) * 10, h * 0.7, x + (wr() - 0.5) * 6, h - 4);
      g.stroke();
    }
    g.restore();
    // Inside the tube: dark, so the white crystals read; a faint straw tint and the milky haze.
    tube(g);
    g.save();
    g.clip();
    const inside = g.createLinearGradient(l, 0, r, 0);
    inside.addColorStop(0, "rgba(10,5,2,.55)");
    inside.addColorStop(0.5, "rgba(30,18,8,.35)");
    inside.addColorStop(1, "rgba(10,5,2,.6)");
    g.fillStyle = inside;
    g.fillRect(l, t, r - l, b - t);
    const liq = g.createLinearGradient(0, lt, 0, b);
    liq.addColorStop(0, "rgba(226,204,140,.16)");
    liq.addColorStop(1, "rgba(190,160,90,.24)");
    g.fillStyle = liq;
    g.fillRect(l, lt, r - l, b - lt);
    if (haze > 0.01) {
      const hz = g.createLinearGradient(0, lt, 0, b);
      hz.addColorStop(0, "rgba(235,232,222," + (0.1 * haze).toFixed(3) + ")");
      hz.addColorStop(0.55, "rgba(235,232,222," + (0.42 * haze).toFixed(3) + ")");
      hz.addColorStop(1, "rgba(235,232,222," + (0.22 * haze).toFixed(3) + ")");
      g.fillStyle = hz;
      g.fillRect(l, lt, r - l, b - lt);
    }
    g.strokeStyle = "rgba(252,251,246,.92)";
    g.lineCap = "round";
    // The heap of settled crystals at the foot.
    g.lineWidth = 0.9;
    g.beginPath();
    flakes.forEach((fl) => {
      if (fl[4] > heap) return;
      const dx = Math.cos(fl[3]) * fl[2];
      const dy = Math.sin(fl[3]) * fl[2];
      g.moveTo(fl[0] - dx, fl[1] - dy);
      g.lineTo(fl[0] + dx, fl[1] + dy);
      g.moveTo(fl[0] - dy * 0.6, fl[1] + dx * 0.6);
      g.lineTo(fl[0] + dy * 0.6, fl[1] - dx * 0.6);
    });
    g.stroke();
    // Feathery fronds, grown segment by segment.
    for (const main of [1, 0]) {
      g.beginPath();
      segs.forEach((sg) => {
        if (sg[5] !== main || fern <= sg[4]) return;
        const k = Math.min(1, (fern - sg[4]) / 0.05);
        g.moveTo(sg[0], sg[1]);
        g.lineTo(sg[0] + (sg[2] - sg[0]) * k, sg[1] + (sg[3] - sg[1]) * k);
      });
      // A soft halo first, then the crisp crystal.
      g.globalAlpha = 0.14;
      g.lineWidth = main ? 3.2 : 2;
      g.stroke();
      g.globalAlpha = 1;
      g.lineWidth = main ? 1.15 : 0.6;
      g.stroke();
    }
    // Small six-pointed stars adrift.
    stars.forEach((st) => {
      const a = Math.max(0, Math.min(1, (starL - st[4]) / 0.15));
      if (a <= 0) return;
      g.globalAlpha = a;
      g.lineWidth = 0.8;
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const an = st[3] + (k * Math.PI) / 3;
        g.moveTo(st[0] - Math.cos(an) * st[2], st[1] - Math.sin(an) * st[2]);
        g.lineTo(st[0] + Math.cos(an) * st[2], st[1] + Math.sin(an) * st[2]);
      }
      g.stroke();
    });
    g.globalAlpha = 1;
    // Meniscus and the air gap above the liquid.
    g.strokeStyle = "rgba(255,240,200,.45)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(l, lt - 2);
    g.quadraticCurveTo(cx, lt + 3, r, lt - 2);
    g.stroke();
    g.restore();
    // Glass: two vertical highlights and the outline.
    tube(g);
    g.save();
    g.clip();
    const hl = g.createLinearGradient(l, 0, r, 0);
    hl.addColorStop(0, "rgba(255,255,255,0)");
    hl.addColorStop(0.12, "rgba(255,255,255,.5)");
    hl.addColorStop(0.22, "rgba(255,255,255,.04)");
    hl.addColorStop(0.8, "rgba(255,255,255,0)");
    hl.addColorStop(0.88, "rgba(255,255,255,.2)");
    hl.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = hl;
    g.fillRect(l, t, r - l, b - t);
    g.restore();
    tube(g);
    g.strokeStyle = "rgba(255,248,230,.4)";
    g.lineWidth = 1.2;
    g.stroke();
    // Brass cap on top and the cup that holds the foot.
    rrect(g, l - 5, t - 16, r - l + 10, 20, 4);
    g.fillStyle = brass(g, l - 5, r + 5);
    g.fill();
    g.fillStyle = "rgba(60,38,10,.35)";
    g.fillRect(l - 5, t - 1, r - l + 10, 2);
    rrect(g, l - 7, b - 18, r - l + 14, 26, 8);
    g.fillStyle = brass(g, l - 7, r + 7);
    g.fill();
    g.strokeStyle = "rgba(60,38,10,.4)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(l - 7, b - 11);
    g.lineTo(r + 7, b - 11);
    g.stroke();
    [10, h - 10].forEach((y) => {
      const sr = g.createRadialGradient(cx - 1.4, y - 1.4, 0.4, cx, y, 4.2);
      sr.addColorStop(0, "#fff3c8");
      sr.addColorStop(0.5, "#c39543");
      sr.addColorStop(1, "#5e4216");
      g.fillStyle = sr;
      g.beginPath();
      g.arc(cx, y, 4, 0, Math.PI * 2);
      g.fill();
    });
  }

  /* ------------------------------------------------ drum barograph (SVG) */
  let bg = { w: 1, h: 1, pl: 0, pr: 1, top: 0, bot: 1, cl: 0, cr: 1, yT: 0, yB: 1, yc: 0, R: 1, k: 1 };
  let paperG/*: SVGGElement | null*/ = null;
  let traceEl/*: SVGPathElement | null*/ = null;
  let ghostEl/*: SVGPathElement | null*/ = null;
  let armEl/*: SVGLineElement | null*/ = null;
  let penEl/*: SVGGElement | null*/ = null;
  let stackEl/*: SVGGElement | null*/ = null;
  let markEl/*: SVGCircleElement | null*/ = null;
  function bY(p/*: number*/)/*: number*/ {
    return bg.yB - ((p - PLO) / (PHI - PLO)) * (bg.yB - bg.yT);
  }
  /** The pen swings on an arm, so every line of constant time is an arc around the pivot. */
  function sag(y/*: number*/)/*: number*/ {
    const d = y - bg.yc;
    return bg.R - Math.sqrt(Math.max(0, bg.R * bg.R - d * d));
  }
  function bX(t/*: number*/)/*: number*/ {
    return bg.cl + t * bg.k;
  }
  function valAt(s/*: number[]*/, t/*: number*/)/*: number*/ {
    const i = Math.max(0, Math.min(HOURS - 1, Math.floor(t)));
    return s[i] + (s[i + 1] - s[i]) * Math.max(0, Math.min(1, t - i));
  }
  function inkPath(s/*: number[]*/, from/*: number*/, to/*: number*/)/*: string*/ {
    let d = "";
    for (let t = from; t <= to + 0.999; t++) {
      const tt = Math.min(t, to);
      const y = bY(valAt(s, tt));
      d += (d ? "L" : "M") + (bX(tt) - sag(y)).toFixed(1) + " " + y.toFixed(1);
      if (tt === to) break;
    }
    return d;
  }
  function renderBaro() {
    const [w, h] = size(bgEl);
    const top = 9;
    const bot = h - 9;
    // The arm must reach the whole paper height, so its length is set by the height first.
    const rMin = (bot - top) * 0.62;
    const mech = Math.max(rMin + 6, Math.min(196, w * 0.22));
    const pl = 6;
    const pr = w - mech;
    const yT = top + 30;
    const yB = bot - 12;
    bg = { w, h, pl, pr, top, bot, cl: pl + 42, cr: pr - 12, yT, yB, yc: (yT + yB) / 2, R: Math.max(rMin, mech * 0.86 + 12), k: 1 };
    bg.k = (bg.cr - bg.cl) / HOURS;
    const arc = (t/*: number*/) => {
      let d = "";
      for (let k = 0; k <= 8; k++) {
        const y = top + ((bot - top) * k) / 8;
        d += (k ? "L" : "M") + (bX(t) - sag(y)).toFixed(1) + " " + y.toFixed(1);
      }
      return d;
    };
    let gm = "";
    let gM = "";
    let labels = "";
    for (let t = -54; t <= HOURS + 12; t += 2) {
      const hh = (((t + 18) % 24) + 24) % 24;
      if (hh === 0) gM += arc(t);
      else gm += arc(t);
      if (hh === 12) {
        const di = Math.floor((t + 18) / 24);
        if (di >= 0 && di < 7) labels += '<text class="ws-gd" x="' + (bX(t) - sag(top + 18)).toFixed(1) + '" y="' + (top + 18) + '" text-anchor="middle">' + DAYS[di] + "</text>";
      }
    }
    for (let p = PLO; p <= PHI; p += 2.5) {
      const y = bY(p).toFixed(1);
      if (p % 10 === 0) gM += "M" + bX(-60) + " " + y + "H" + bX(HOURS + 14);
      else gm += "M" + bX(-60) + " " + y + "H" + bX(HOURS + 14);
    }
    let scale = "";
    for (let p = 970; p <= 1040; p += 10) scale += '<text class="ws-bax" x="' + (pl + 8) + '" y="' + (bY(p) + 3.3).toFixed(1) + '">' + p + "</text>";
    const px = bg.cr + bg.R;
    bgEl.innerHTML =
      '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><defs>' +
      '<clipPath id="' + gid + 'clip"><rect x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '"/></clipPath>' +
      '<linearGradient id="' + gid + 'drum" x1="0" x2="1"><stop offset="0" stop-color="#2b1606" stop-opacity=".5"/><stop offset=".14" stop-color="#2b1606" stop-opacity="0"/><stop offset=".86" stop-color="#2b1606" stop-opacity="0"/><stop offset="1" stop-color="#2b1606" stop-opacity=".38"/></linearGradient>' +
      '<linearGradient id="' + gid + 'drumv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#2b1606" stop-opacity="0"/><stop offset="1" stop-color="#2b1606" stop-opacity=".18"/></linearGradient>' +
      '<linearGradient id="' + gid + 'cap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc9a"/><stop offset=".5" stop-color="#b6873a"/><stop offset="1" stop-color="#5e4116"/></linearGradient>' +
      "</defs>" +
      '<rect x="' + (pl - 2) + '" y="' + (top - 6) + '" width="' + (pr - pl + 4) + '" height="7" rx="2" fill="url(#' + gid + 'cap)"/>' +
      '<rect x="' + (pl - 2) + '" y="' + (bot - 1) + '" width="' + (pr - pl + 4) + '" height="7" rx="2" fill="url(#' + gid + 'cap)"/>' +
      '<g clip-path="url(#' + gid + 'clip)"><rect class="ws-paper" x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '"/>' +
      '<g data-paper><path class="ws-gm" d="' + gm + '"/><path class="ws-gM" d="' + gM + '"/>' + labels + '<path class="ws-ghost" data-ghost/><path class="ws-ink" data-trace/></g>' +
      '<rect x="' + pl + '" y="' + top + '" width="36" height="' + (bot - top) + '" fill="#f4efe1" fill-opacity=".88"/>' + scale +
      '<circle class="ws-mark" r="4" cx="-20" cy="-20" data-mark/>' +
      '<rect x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '" fill="url(#' + gid + 'drum)"/><rect x="' + pl + '" y="' + top + '" width="' + (pr - pl) + '" height="' + (bot - top) + '" fill="url(#' + gid + 'drumv)"/></g>' +
      '<rect x="' + (pr + 10) + '" y="' + (bot - 8) + '" width="' + (w - pr - 16) + '" height="10" rx="3" fill="url(#' + gid + 'cap)"/>' +
      '<g data-stack></g>' +
      '<line data-arm x1="' + px.toFixed(1) + '" y1="' + bg.yc.toFixed(1) + '" stroke="url(#' + gid + 'cap)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g data-pen><path d="M0 0L9 -3.2L9 3.2Z" fill="#3a2a12"/><rect x="9" y="-3.5" width="7" height="7" rx="1.5" fill="url(#' + gid + 'cap)"/></g>' +
      screw(Math.round(px), Math.round(bg.yc), 6) +
      "</svg>";
    paperG = bgEl.querySelector("[data-paper]");
    traceEl = bgEl.querySelector("[data-trace]");
    ghostEl = bgEl.querySelector("[data-ghost]");
    armEl = bgEl.querySelector("[data-arm]");
    penEl = bgEl.querySelector("[data-pen]");
    stackEl = bgEl.querySelector("[data-stack]");
    markEl = bgEl.querySelector("[data-mark]");
    // On a narrow screen the chart scrolls sideways: start at today, where the pen is.
    const sc = bgEl.parentElement;
    if (sc) sc.scrollLeft = sc.scrollWidth;
    const s = SERIES[state.cond];
    const lowest = Math.min(...s);
    bgEl.setAttribute("aria-label", "Barograph trace for the last seven days, from " + s[0].toFixed(0) + " to " + s[HOURS].toFixed(0) + " hPa, lowest " + lowest.toFixed(0) + ". Arrow keys read every three hours.");
    updateBaro();
  }
  function updateBaro() {
    if (!paperG || !traceEl || !ghostEl || !armEl || !penEl || !stackEl || !markEl) return;
    const off = (HOURS - pen.head) * bg.k;
    paperG.setAttribute("transform", "translate(" + off.toFixed(2) + " 0)");
    const s = pen.phase === 1 ? SERIES[pen.ghost] : SERIES[state.cond];
    traceEl.setAttribute("d", inkPath(s, 0, pen.phase === 1 ? HOURS : pen.head));
    ghostEl.setAttribute("d", pen.ghostA > 0.01 && pen.phase !== 1 ? inkPath(SERIES[pen.ghost], 120, HOURS) : "");
    ghostEl.style.opacity = String(pen.ghostA);
    const p = valAt(s, pen.head);
    const py = bY(p);
    const tx = bg.cr - sag(py);
    const pvx = bg.cr + bg.R;
    armEl.setAttribute("x2", (tx + 14).toFixed(1));
    armEl.setAttribute("y2", (py + ((bg.yc - py) * 14) / bg.R).toFixed(1));
    penEl.setAttribute("transform", "translate(" + tx.toFixed(1) + " " + py.toFixed(1) + ") rotate(" + ((Math.atan2(bg.yc - py, pvx - tx) * 180) / Math.PI).toFixed(1) + ")");
    // Aneroid capsules: lower pressure, taller stack.
    const sx = bg.cr + bg.R * 0.5;
    const hc = 7 + ((PHI - p) / (PHI - PLO)) * 4;
    let st = "";
    let y = bg.bot - 8;
    for (let i = 0; i < 6; i++) {
      st += '<ellipse cx="' + sx.toFixed(1) + '" cy="' + (y - hc / 2).toFixed(1) + '" rx="' + (bg.R * 0.2 + 6).toFixed(1) + '" ry="' + (hc / 2).toFixed(1) + '" fill="url(#' + gid + 'cap)" stroke="#4f3610" stroke-width=".6"/>';
      y -= hc - 1;
    }
    const armY = bg.yc + ((py - bg.yc) * (pvx - sx)) / (pvx - tx);
    st += '<line x1="' + sx.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + sx.toFixed(1) + '" y2="' + armY.toFixed(1) + '" stroke="#8a6226" stroke-width="1.6"/>';
    stackEl.innerHTML = st;
    if (state.hover >= 0) {
      const t = state.hover * 3;
      const sy = bY(SERIES[state.cond][t]);
      markEl.setAttribute("cx", (bX(t) + off - sag(sy)).toFixed(1));
      markEl.setAttribute("cy", sy.toFixed(1));
      markEl.style.opacity = "1";
    } else markEl.style.opacity = "0";
  }
  function baroTip(i/*: number*/, kb/*: boolean*/) {
    state.hover = i;
    updateBaro();
    const t = i * 3;
    const v = SERIES[state.cond][t];
    const sy = bY(v);
    const d = t >= 3 ? tendency(state.cond, t) : 0;
    showTip(host, tip, bgEl, bX(t) - sag(sy), sy, "<strong>" + when(t) + "</strong><div><span>Pressure</span><b>" + v.toFixed(1) + " hPa</b></div><div><span>3-hour change</span><b>" + (d >= 0 ? "+" : "\\u2212") + Math.abs(d).toFixed(1) + "</b></div>");
    if (kb) announce(host, when(t) + ", " + v.toFixed(1) + " hectopascals, " + tendWord(d).toLowerCase());
  }
  scrub(bgEl, () => HOURS / 3 + 1, (fx) => Math.round(((fx * bg.w - bg.cl) / (bg.cr - bg.cl)) * (HOURS / 3)), baroTip, () => {
    state.hover = -1;
    hideTip(tip);
    updateBaro();
  });

  /* ------------------------------------------------ motion */
  function spring(sp/*: WsSpring*/, k/*: number*/, c/*: number*/, dt/*: number*/) {
    sp.v += (k * (sp.to - sp.x) - c * sp.v) * dt;
    sp.x += sp.v * dt;
  }
  function snap() {
    [needle, lag, setH, merc].forEach((sp) => {
      sp.x = sp.to;
      sp.v = 0;
    });
    CONDS[state.cond].lv.forEach((v, i) => (lv[i] = v));
    pen.head = HOURS;
    pen.phase = 0;
    pen.ghostA = 0;
    tapT = 0;
  }
  function drawAll() {
    drawDial();
    drawGlass();
    updateBaro();
  }
  if (still) snap();

  /* ------------------------------------------------ interactions */
  function setCond(ci/*: number*/) {
    if (ci === state.cond) return;
    pen.ghost = pen.phase === 0 ? state.cond : pen.ghost;
    state.cond = ci;
    needle.to = CONDS[ci].p;
    lag.to = stick(ci);
    merc.to = temp(ci, HOURS);
    pen.phase = 1;
    pen.ghostA = 0.55;
    changeT = 0;
    qa(root, "[data-cond]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.cond) === ci)));
    renderSide();
    renderBaro();
    if (still) {
      snap();
      drawAll();
    }
    announce(host, CONDS[ci].label + ": " + CONDS[ci].p + " hectopascals, " + tendWord(tendency(ci, HOURS)).toLowerCase() + ". Storm glass: " + CONDS[ci].glass.toLowerCase() + ".");
  }
  function tapGlass() {
    const before = needle.x + lag.x;
    if (Math.abs(lag.to) < 0.05) lag.v += 7;
    lag.to = 0;
    tapT = 0.42;
    if (still) {
      snap();
      drawAll();
    }
    announce(host, Math.abs(lag.x - lag.to) > 0.2 || Math.abs(before - CONDS[state.cond].p) > 0.2 ? "Tapped the glass: the needle moved to " + CONDS[state.cond].p + " hPa." : "Tapped the glass: the needle holds at " + CONDS[state.cond].p + " hPa.");
  }
  function moveSet(p/*: number*/) {
    setH.to = Math.max(LO, Math.min(HI, Math.round(p)));
    renderSetText();
    if (still) {
      setH.x = setH.to;
      drawDial();
    }
  }
  function onClick(e/*: MouseEvent*/) {
    const t = e.target/*as HTMLElement*/;
    const c = t.closest("[data-cond]")/*as HTMLElement | null*/;
    if (c) setCond(Number(c.dataset.cond));
    else if (t.closest("[data-tap]")) tapGlass();
    else if (t.closest("[data-sethand]")) {
      moveSet(CONDS[state.cond].p);
      announce(host, "Set hand moved to " + Math.round(setH.to) + " hPa.");
    }
  }
  function dialP(e/*: PointerEvent*/)/*: number*/ {
    const r = baroEl.getBoundingClientRect();
    let a = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
    if (a > 180) a -= 360;
    a = Math.max(-140, Math.min(140, a));
    return LO + ((a + 140) / 280) * (HI - LO);
  }
  function onDown(e/*: PointerEvent*/) {
    state.drag = true;
    baroEl.classList.add("is-drag");
    baroEl.setPointerCapture(e.pointerId);
    moveSet(dialP(e));
  }
  function onMove(e/*: PointerEvent*/) {
    if (state.drag) moveSet(dialP(e));
  }
  function onUp() {
    state.drag = false;
    baroEl.classList.remove("is-drag");
  }
  function onKnobKey(e/*: KeyboardEvent*/) {
    const steps/*: Record<string, number>*/ = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
    if (e.key in steps) moveSet(setH.to + steps[e.key]);
    else if (e.key === "Home") moveSet(LO);
    else if (e.key === "End") moveSet(HI);
    else return;
    e.preventDefault();
  }
  host.addEventListener("click", onClick);
  baroEl.addEventListener("pointerdown", onDown);
  baroEl.addEventListener("pointermove", onMove);
  baroEl.addEventListener("pointerup", onUp);
  baroEl.addEventListener("pointercancel", onUp);
  knob.addEventListener("keydown", onKnobKey);

  renderSide();
  buildGlass();
  renderBaro();
  drawAll();
  const stopResize = onResize(host, () => {
    buildGlass();
    renderBaro();
    drawGlass();
  });

  /* ------------------------------------------------ one orchestrated change: needle, spirit, crystals, then the pen */
  let demoAt = 1.6;
  let demoStep = 0;
  const DEMO = [2, 1, 0];
  const stopTicker = startTicker(host, !still, (time, dt) => {
    if (!dt) return;
    changeT += dt;
    const n = dt > 0.02 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const h = dt / n;
      spring(needle, 13, 3.3, h);
      spring(lag, 70, 7.5, h);
      spring(setH, 34, 8.5, h);
      if (changeT > 0.25) spring(merc, 9, 4.3, h);
    }
    if (tapT > 0) tapT = Math.max(0, tapT - dt);
    if (changeT > 0.45) {
      const target = CONDS[state.cond].lv;
      const k = 1 - Math.exp(-dt * 0.9);
      for (let i = 0; i < 4; i++) lv[i] += (target[i] - lv[i]) * k;
    }
    if (pen.phase === 1) {
      pen.head -= dt * 100;
      if (pen.head <= 120) {
        pen.head = 120;
        pen.phase = 2;
      }
    } else if (pen.phase === 2 && changeT > 0.7) {
      pen.head = Math.min(HOURS, pen.head + dt * 21);
      if (pen.head >= HOURS) pen.phase = 0;
    }
    if (pen.phase !== 1 && pen.ghostA > 0) pen.ghostA = Math.max(0, pen.ghostA - dt * 0.22);
    drawDial();
    if (lv.some((v, i) => Math.abs(v - drawn[i]) > 0.002)) drawGlass();
    if (pen.phase !== 0 || pen.ghostA > 0) updateBaro();
    if (o.demo && time > demoAt) {
      if (demoStep % 2 === 0) {
        setCond(DEMO[(demoStep / 2) % DEMO.length]);
        demoAt = time + 3.6;
      } else {
        tapGlass();
        demoAt = time + 2.4;
      }
      demoStep++;
    }
  });

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    baroEl.removeEventListener("pointerdown", onDown);
    baroEl.removeEventListener("pointermove", onMove);
    baroEl.removeEventListener("pointerup", onUp);
    baroEl.removeEventListener("pointercancel", onUp);
    knob.removeEventListener("keydown", onKnobKey);
    root.innerHTML = "";
  };
}
`;

export const spec: DashSpec = {
  key: "weather-station",
  name: "Weather station",
  component: "WeatherStation",
  engine,
  styles,
  defaults: { accent: "#24477e", theme: "dark", company: "Saltgate Head Station", themeLabels: ["Lamplit", "Daylight"] },
  pageBg: "#140d08",
  hint: "Switch the conditions, tap the glass, or turn the set hand by dragging the dial.",
  card: { backdrop: "radial-gradient(110% 95% at 28% 0%, #efe0bf 0%, #bfa173 46%, #4a3020 100%)", focus: { x: 40, y: 58, w: 880, h: 600 } },
};

export const entry = dashEntry(spec, {
  summary:
    "A chart-room weather station as a dashboard: a brass aneroid barometer with a set hand, a storm glass that grows crystals, a spirit thermometer and a drum barograph that re-inks the week.",
  description:
    "Weather station lays out a coastal station's readings the way a chart room would hang them: a walnut board with a brass aneroid barometer, a sealed storm glass, a boxwood thermometer and a drum barograph under glass, with a ruled logbook beside it.\n\nSwitching between fair, change and stormy plays one orchestrated change. The blued-steel needle swings across the enamel dial and settles, the red spirit climbs or drops, crystals in the storm glass dissolve or grow into feathery fronds, and then the barograph drum turns back two days so the pen can re-ink the trace while the old line fades. The needle sticks a little behind a moving glass, exactly as a real aneroid does, until you tap the glass. The brass set hand can be dragged round the dial or turned with the arrow keys, and the reading card tells you how far the glass has moved since it was set.\n\nThe barograph is scrubbable with pointer or keyboard, every reading has a written equivalent, and all numbers come from a seeded generator, labelled as sample data for a fictional station. Lamplit and daylight boards, two densities and any ink colour are included.",
  tags: ["dashboard", "weather", "barometer", "instruments", "brass", "svg", "canvas", "skeuomorphic"],
  tier: "premium",
  price: { amountMinor: 5400, currency: "USD" },
  featured: true,
  tone: "both",
  accessibility:
    "Condition buttons use aria-pressed and announce the new reading through a polite live region. The set hand is a focusable slider (arrow keys, Page Up and Down, Home and End) with the value in hPa. The barometer, storm glass and thermometer each have a text equivalent, and the reading card writes out pressure, tendency, temperature and the storm glass state, so nothing depends on colour. The barograph is focusable and arrow keys read every three hours. With reduced motion every instrument is drawn in its final state and changes apply instantly.",
});
