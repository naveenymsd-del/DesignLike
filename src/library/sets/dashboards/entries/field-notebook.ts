import { dashEntry, type DashSpec } from "./_kit";

const styles = `
.fn-host { position: relative; height: 100%; container-type: inline-size; overflow: hidden; }
.fn {
  --desk: #c9b896; --paper: #fbf8f0; --grid: rgba(64, 118, 186, .085); --grid-2: rgba(64, 118, 186, .17); --margin: rgba(214, 72, 64, .5);
  --ink: #26292f; --pencil: #4c4f56; --soft: rgba(38, 41, 47, .55); --card: #fffefa; --hl: rgba(255, 216, 77, .62);
  --hand: "Segoe Print", "Bradley Hand", "Chalkboard SE", "Noteworthy", "Comic Neue", cursive;
  --note: "Ink Free", "Bradley Hand", "Noteworthy", "Segoe Print", cursive;
  --pad: 18px; --gap: 14px; --chart-h: 214px; --fs: 13px;
  position: relative; height: 100%; overflow: auto; color: var(--ink); font-size: var(--fs); font-family: var(--font-sans, "IBM Plex Sans", "Segoe UI", system-ui, sans-serif);
  background: radial-gradient(120% 90% at 20% 0%, rgba(255, 255, 255, .25), transparent 60%), repeating-linear-gradient(93deg, rgba(90, 60, 20, .05) 0 2px, transparent 2px 9px), var(--desk);
}
.fn[data-theme="dark"] {
  --desk: #0f1d33; --paper: #1a3a66; --grid: rgba(255, 255, 255, .07); --grid-2: rgba(255, 255, 255, .14); --margin: rgba(255, 180, 160, .45);
  --ink: #eef4ff; --pencil: #cfdcf2; --soft: rgba(238, 244, 255, .6); --card: #224676; --hl: rgba(255, 216, 77, .32);
}
.fn[data-density="compact"] { --pad: 12px; --gap: 9px; --chart-h: 188px; --fs: 12.5px; }
:where(.fn) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.fn :focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; border-radius: 4px; }
.fn-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.fn-page { position: relative; margin: 34px 18px 16px; min-height: calc(100% - 50px); border-radius: 4px 8px 8px 4px; padding: var(--pad) 26px 18px 96px;
  background: linear-gradient(90deg, transparent 74px, var(--margin) 74px 75.5px, transparent 75.5px),
    linear-gradient(var(--grid-2) 1px, transparent 1px) 0 0 / 80px 80px, linear-gradient(90deg, var(--grid-2) 1px, transparent 1px) 0 0 / 80px 80px,
    linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 16px 16px, linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 16px 16px, var(--paper);
  box-shadow: 0 1px 0 rgba(255, 255, 255, .6) inset, 0 2px 3px rgba(60, 40, 10, .18), 0 24px 50px -20px rgba(60, 40, 10, .55), 6px 0 0 -1px rgba(255, 255, 255, .5), 7px 1px 2px -1px rgba(60, 40, 10, .25); }
.fn[data-theme="dark"] .fn-page { box-shadow: 0 2px 3px rgba(0, 0, 0, .4), 0 24px 50px -20px rgba(0, 0, 0, .8); }
.fn-coil { position: absolute; left: 10px; top: 10px; bottom: 10px; width: 40px; pointer-events: none;
  background: radial-gradient(circle at 26px 11px, var(--desk) 0 4.5px, rgba(0, 0, 0, .25) 5px, transparent 5.6px) 0 0 / 40px 24px,
    linear-gradient(170deg, transparent 8px, #9da3ab 8px 10px, #e9ecef 10px 11.5px, #7d838b 11.5px 13px, transparent 13px) 0 0 / 40px 24px; }
.fn-tabs { position: absolute; top: -27px; right: 40px; display: flex; gap: 4px; }
.fn-tab { height: 30px; padding: 4px 16px 0; border-radius: 8px 8px 0 0; font: 600 13px/1 var(--hand); color: #2b2a28; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .6), 0 -2px 4px rgba(60, 40, 10, .12); transform: translateY(5px); transition: transform .35s cubic-bezier(.3, 1.5, .5, 1); }
.fn-tab:nth-child(1) { background: #f6c9b0; } .fn-tab:nth-child(2) { background: #c9e4c5; } .fn-tab:nth-child(3) { background: #bfd8f2; } .fn-tab:nth-child(4) { background: #f3e2a3; }
.fn-tab:hover, .fn-tab[aria-current="true"] { transform: translateY(0); }

.fn-head { display: flex; align-items: flex-start; gap: 22px; }
.fn-head > div:first-child { flex: 1; min-width: 0; }
.fn-head h1 { margin: 0; font: 700 28px/1.15 var(--hand); letter-spacing: -.01em; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fn-head p { margin: 2px 0 0; font: 14px/1.2 var(--note); color: var(--soft); }
.fn-ranges { margin-left: auto; display: flex; gap: 2px; align-items: center; }
.fn-ranges > span, .fn-reps > span { font: 13px var(--note); color: var(--soft); margin-right: 6px; }
.fn-range { position: relative; padding: 4px 12px; font: 600 14px var(--hand); color: var(--pencil); }
.fn-range svg { position: absolute; inset: -6px -4px; width: calc(100% + 8px); height: calc(100% + 12px); overflow: visible; pointer-events: none; }
.fn-range path { fill: none; stroke: var(--acc); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.fn-range[aria-pressed="true"] { color: var(--ink); }
.fn-range[aria-pressed="true"] path { stroke-dashoffset: 0; transition: stroke-dashoffset .6s cubic-bezier(.4, 0, .2, 1); }
.fn-reps { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
.fn-rep { display: inline-flex; align-items: center; gap: 6px; font: 14px var(--note); color: var(--pencil); }
.fn-rep i { width: 14px; height: 14px; border: 1.6px solid var(--pencil); border-radius: 2px 3px 2px 4px; position: relative; transform: rotate(-3deg); }
.fn-rep[aria-pressed="true"] { color: var(--ink); }
.fn-rep[aria-pressed="true"] i::after { content: ""; position: absolute; left: 2px; top: -5px; width: 6px; height: 12px; border: solid var(--acc); border-width: 0 2.4px 2.4px 0; transform: rotate(40deg); }

.fn-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--gap); margin-top: 16px; }
.fn-kpi { position: relative; }
.fn-kpi small { display: block; font: 14px/1.2 var(--note); color: var(--soft); }
.fn-kpi b { position: relative; display: inline-block; font: 700 27px/1.25 var(--hand); color: var(--ink); margin-top: 2px; }
.fn-kpi b::before { content: ""; position: absolute; left: -6px; right: -8px; top: 42%; height: 46%; background: var(--hl); border-radius: 3px 10px 4px 12px; transform: rotate(-1.2deg) skewX(-8deg); z-index: -1; transform-origin: left; animation: fn-hl .8s .2s cubic-bezier(.3, .9, .3, 1) both; }
.fn-kpi em { font: 14px var(--note); font-style: normal; color: var(--pencil); margin-left: 8px; }
.fn-kpi { isolation: isolate; }

.fn-charts { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 26px; margin-top: 16px; }
.fn-h2 { margin: 0 0 2px; font: 700 16px var(--hand); color: var(--ink); display: inline-block; position: relative; }
.fn-h2::after { content: ""; position: absolute; left: 0; right: -6px; bottom: -3px; height: 6px; background: no-repeat center / 100% 100% url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 6' preserveAspectRatio='none'%3E%3Cpath d='M1 4C20 1 40 5 60 3S90 2 99 4' fill='none' stroke='%23d6483f' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E"); }
.fn-sub { font: 13px var(--note); color: var(--soft); margin-left: 8px; }
.fn-legend { float: right; font: 13px var(--note); color: var(--soft); display: flex; gap: 14px; }
.fn-legend i { display: inline-block; width: 18px; border-top: 2.4px solid var(--acc); vertical-align: middle; margin-right: 4px; }
.fn-legend i.t { border-top: 2px dashed var(--pencil); }
.fn-plot { position: relative; height: var(--chart-h); margin-top: 6px; }
.fn-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fn-ax { font: 12px var(--note); fill: var(--soft); }
.fn-axl { stroke: var(--pencil); stroke-width: 1.2; opacity: .55; fill: none; }
.fn-line { fill: none; stroke: var(--acc); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.fn-line2 { fill: none; stroke: var(--acc); stroke-width: 1; opacity: .45; }
.fn-target { fill: none; stroke: var(--pencil); stroke-width: 1.6; stroke-dasharray: 7 6; stroke-linecap: round; opacity: .8; }
.fn-pt { fill: var(--paper); stroke: var(--acc); stroke-width: 1.8; }
.fn-note { font: 15px var(--hand); fill: var(--ink); }
.fn-arrow { fill: none; stroke: var(--ink); stroke-width: 1.5; stroke-linecap: round; }
.fn-bar { stroke: var(--ink); stroke-width: 1.6; stroke-linejoin: round; }
.fn-bar.is-dim { opacity: .28; }
.fn-val { font: 700 14px var(--hand); fill: var(--ink); }
.fn-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: fn-draw 1.5s cubic-bezier(.45, .05, .25, 1) forwards; }
.fn-cur { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 2 4; opacity: .6; }
.fn-dot { fill: var(--acc); stroke: var(--paper); stroke-width: 2; }

.fn-board-head { margin-top: 14px; display: flex; align-items: baseline; gap: 10px; }
.fn-board { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin-top: 8px; min-height: 280px; }
.fn-col { position: relative; padding: 4px 8px 12px; border-left: 1.5px dashed rgba(76, 79, 86, .35); min-width: 0; transition: background .2s; border-radius: 6px; }
.fn-col:first-child { border-left: 0; }
.fn-col.is-over { background: color-mix(in srgb, var(--acc) 9%, transparent); }
.fn-col h3 { margin: 0 0 8px; font: 700 14px var(--hand); display: flex; justify-content: space-between; gap: 6px; }
.fn-col h3 span { font: 13px var(--note); color: var(--soft); white-space: nowrap; }
.fn-cards { display: flex; flex-direction: column; gap: 10px; }
.fn-card { position: relative; display: block; width: 100%; text-align: left; padding: 13px 10px 8px; border-radius: 2px; touch-action: none; user-select: none;
  background: linear-gradient(transparent 22px, rgba(214, 72, 64, .35) 22px 23px, transparent 23px), repeating-linear-gradient(transparent 0 14px, rgba(64, 118, 186, .16) 14px 15px) 0 23px / 100% calc(100% - 23px) no-repeat, var(--card);
  box-shadow: 0 1px 1px rgba(60, 40, 10, .15), 0 8px 14px -8px rgba(60, 40, 10, .45); transform: rotate(var(--rot)); transition: transform .45s cubic-bezier(.3, 1.6, .5, 1), box-shadow .3s, opacity .2s; cursor: grab; }
.fn[data-theme="dark"] .fn-card { background: linear-gradient(transparent 22px, rgba(255, 180, 160, .35) 22px 23px, transparent 23px), var(--card); box-shadow: 0 8px 14px -8px rgba(0, 0, 0, .7); }
.fn-card:hover { transform: rotate(0deg) translateY(-2px) scale(1.02); box-shadow: 0 2px 2px rgba(60, 40, 10, .12), 0 16px 22px -10px rgba(60, 40, 10, .5); }
.fn-card.is-lifted { opacity: .3; }
.fn-card.is-ghost { position: absolute; left: 0; top: 0; z-index: 30; pointer-events: none; cursor: grabbing; opacity: .96; box-shadow: 0 30px 40px -12px rgba(60, 40, 10, .55); transition: none; }
.fn-card.is-dropped { animation: fn-drop .55s cubic-bezier(.3, 1.6, .5, 1); }
.fn-tape { position: absolute; left: 50%; top: -9px; width: 54px; height: 17px; margin-left: -27px; transform: rotate(var(--trot)); background: var(--tape); opacity: .82;
  clip-path: polygon(0 8%, 6% 0, 12% 10%, 18% 0, 24% 8%, 30% 0, 100% 0, 100% 100%, 94% 92%, 88% 100%, 82% 90%, 76% 100%, 70% 92%, 0 100%);
  background-image: repeating-linear-gradient(45deg, rgba(255, 255, 255, .25) 0 3px, transparent 3px 7px); box-shadow: 0 1px 1px rgba(0, 0, 0, .08); }
.fn-card b { display: block; font: 700 13.5px/1.2 var(--hand); color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fn-card .fn-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 7px; font: 13px var(--note); color: var(--pencil); }
.fn-card .fn-val2 { font: 700 14px var(--hand); color: var(--ink); }
.fn-stamp { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid var(--acc); color: var(--acc); font: 700 9.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); transform: rotate(-12deg); opacity: .85; }
.fn-empty { font: 13px var(--note); color: var(--soft); padding: 8px 2px; }
.fn-tip { position: absolute; left: 0; top: 0; z-index: 40; pointer-events: none; min-width: 140px; padding: 9px 12px 8px; font: 13.5px/1.45 var(--note); color: #26292f; background: #fff7b8;
  box-shadow: 0 1px 1px rgba(60, 40, 10, .2), 0 12px 20px -8px rgba(60, 40, 10, .45); transform-origin: 0 0; border-radius: 1px 1px 10px 1px; }
.fn-tip strong { display: block; font: 700 14px var(--hand); }
.fn-tip div { display: flex; justify-content: space-between; gap: 12px; }
.fn-foot { position: absolute; right: 22px; bottom: 6px; font: 12.5px var(--note); color: var(--soft); }
@keyframes fn-draw { to { stroke-dashoffset: 0; } }
@keyframes fn-hl { from { transform: rotate(-1.2deg) skewX(-8deg) scaleX(0); } }
@keyframes fn-drop { 0% { transform: rotate(0deg) scale(1.06); } 100% { transform: rotate(var(--rot)) scale(1); } }
.fn[data-still] *, .fn[data-still] *::before { animation: none !important; transition: none !important; }
.fn[data-still] .fn-draw { stroke-dashoffset: 0; }
@container (max-width: 1040px) {
  .fn-charts { grid-template-columns: minmax(0, 1fr); }
  .fn-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fn-head { flex-wrap: wrap; }
  .fn-ranges { margin-left: 0; }
}
@container (max-width: 820px) {
  .fn-page { padding-left: 66px; background-position: 0 0; }
  .fn-coil { width: 30px; }
  .fn-board { grid-template-columns: repeat(5, minmax(150px, 1fr)); overflow-x: auto; }
}
`;

const engine = `
/** Field notebook: a sales CRM kept on graph paper. All deals and figures are sample data. */
function mountFieldNotebook(root/*: HTMLElement*/, o/*: DashOptions*/)/*: () => void*/ {
  injectStyles("dl-field-notebook", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const pencilId = uid("fn-pencil-");
  const hatchId = uid("fn-hatch-");

  /* ------------------------------------------------ sample data */
  const REPS = [["Ana Ortiz", "AO"], ["Ben Okafor", "BO"], ["Cleo Park", "CP"], ["Dev Sharma", "DS"]];
  const STAGES = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"];
  const TAPES = ["#f2a9a0", "#a9d8b8", "#9fc6ec", "#f5d77e", "#c8b6e8"];
  const RANGES = [
    { label: "Month", days: 31, n: 30, unit: "Day", target: 120000 },
    { label: "Quarter", days: 92, n: 13, unit: "Week", target: 360000 },
    { label: "Year", days: 365, n: 12, unit: "Month", target: 1440000 },
  ];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const NAMES = ["Birch & Bramble", "Okto Labs", "Harbor Mint", "Quill Supply", "Fernway", "Cobalt Pantry", "Northgate Tools", "Lumen Dairy", "Pinecone Bikes", "Marlow Print", "Tidewell", "Sable Coffee", "Kettle Works", "Ridgeline Ski", "Orchard Health", "Wren Studio", "Brightloom", "Atlas Feed", "Cedar & Salt", "Moss Mobility", "Juniper Vet", "Halden Glass", "Foxglove Tea", "Oxbow Rail"];
  const r0 = rng(seed);
  const deals = NAMES.map((name, i) => ({
    id: i,
    name,
    value: Math.round(4 + Math.pow(r0(), 1.6) * 52) * 1000,
    rep: Math.floor(r0() * REPS.length),
    stage: [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4][Math.floor(r0() * 12)],
    closeIn: Math.round(5 + Math.pow(r0(), 1.4) * 330),
    age: Math.round(1 + r0() * 38),
    rot: (r0() - 0.5) * 3.6,
    trot: (r0() - 0.5) * 9,
  }));
  const state = { range: 1, rep: -1, hoverLine: -1, hoverBar: -1, drawn: false };

  function inScope(d/*: (typeof deals)[number]*/)/*: boolean*/ {
    return d.closeIn <= RANGES[state.range].days && (state.rep < 0 || d.rep === state.rep);
  }
  function repWeight(i/*: number*/)/*: number*/ {
    return [0.31, 0.24, 0.27, 0.18][i];
  }
  /** Closed bookings already in the books before the deals on the board, per period, cumulative. */
  function bookings()/*: number[]*/ {
    const rg = RANGES[state.range];
    const r = rng(seed + state.range * 97 + (state.rep + 1) * 13);
    const share = state.rep < 0 ? 1 : repWeight(state.rep);
    const per = (rg.target / rg.n) * share;
    const out/*: number[]*/ = [];
    let acc = 0;
    for (let i = 0; i < rg.n; i++) {
      acc += per * (0.55 + r() * 0.75 + (i > rg.n * 0.6 ? 0.18 : 0));
      out.push(acc);
    }
    const wonOnBoard = deals.filter((d) => inScope(d) && d.stage === 4).reduce((a, d) => a + d.value, 0);
    out[out.length - 1] += wonOnBoard * 0.35;
    return out;
  }
  function target()/*: number*/ {
    return RANGES[state.range].target * (state.rep < 0 ? 1 : repWeight(state.rep));
  }
  function periodLabel(i/*: number*/)/*: string*/ {
    const rg = RANGES[state.range];
    return rg.unit === "Month" ? MONTHS[i] : rg.unit + " " + (i + 1);
  }
  function money(v/*: number*/)/*: string*/ {
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
    if (v >= 1000) return "$" + (v / 1000).toFixed(v < 1e4 ? 1 : 0) + "k";
    return "$" + Math.round(v);
  }

  /* ------------------------------------------------ shell */
  const NAV = [["kpis", "Summary"], ["line", "Forecast"], ["bars", "Reps"], ["board", "Pipeline"]];
  root.innerHTML =
    '<div class="fn-host"><div class="fn" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="' + pencilId + '"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.8"/></filter>' +
    '<pattern id="' + hatchId + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="' + o.accent + '" stroke-width="2.2"/></pattern></defs></svg>' +
    '<div class="fn-page"><div class="fn-coil" aria-hidden="true"></div>' +
    '<nav class="fn-tabs" aria-label="Notebook sections">' + NAV.map((n, i) => '<button type="button" class="fn-tab" data-goto="' + n[0] + '"' + (i === 3 ? ' aria-current="true"' : "") + ">" + n[1] + "</button>").join("") + "</nav>" +
    '<header class="fn-head"><div><h1>' + esc(o.company) + '</h1><p>Sales field notes, sample deals and figures</p>' +
    '<div class="fn-reps" role="group" aria-label="Filter by rep"><span>Rep:</span>' + [["All", ""]].concat(REPS).map((r, i) => '<button type="button" class="fn-rep" data-rep="' + (i - 1) + '" aria-pressed="' + (i === 0) + '"><i aria-hidden="true"></i>' + r[0].split(" ")[0] + "</button>").join("") + "</div></div>" +
    '<div class="fn-ranges" role="group" aria-label="Date range"><span>Closing this</span>' + RANGES.map((r, i) => '<button type="button" class="fn-range" data-range="' + i + '" aria-pressed="' + (i === state.range) + '">' + r.label + '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 4C30 1 4 8 5 21s30 17 55 15 38-7 36-18S70 1 38 6"/></svg></button>').join("") + "</div></header>" +
    '<section class="fn-kpis" data-panel="kpis" aria-label="Summary" data-kpis></section>' +
    '<div class="fn-charts"><section data-panel="line"><h2 class="fn-h2">Bookings vs target</h2><span class="fn-sub" data-line-sub></span><span class="fn-legend"><span><i></i>Booked</span><span><i class="t"></i>Target</span></span><div class="fn-plot" data-line role="img"></div></section>' +
    '<section data-panel="bars"><h2 class="fn-h2">Won by rep</h2><span class="fn-sub" data-bars-sub></span><div class="fn-plot" data-bars role="img"></div></section></div>' +
    '<section data-panel="board"><div class="fn-board-head"><h2 class="fn-h2">Pipeline</h2><span class="fn-sub">drag a card to another stage, or focus it and press the left or right arrow</span></div><div class="fn-board" data-board></div></section>' +
    '<p class="fn-foot">Sample data. Every company here is fictional.</p></div>' +
    '<div class="fn-tip" role="tooltip" hidden></div><div class="fn-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".fn");
  const tip = q(root, ".fn-tip");
  const lineEl = q(root, "[data-line]");
  const barsEl = q(root, "[data-bars]");
  const board = q(root, "[data-board]");

  /** A slightly wobbly pencil version of a polyline (seeded, so it never jitters between renders). */
  function rough(pts/*: number[][]*/, s/*: number*/)/*: number[][]*/ {
    const r = rng(s);
    return pts.map((p) => [p[0] + (r() - 0.5) * 1.2, p[1] + (r() - 0.5) * 1.6]);
  }

  /* ------------------------------------------------ KPIs */
  function renderKpis() {
    const scope = deals.filter(inScope);
    const open = scope.filter((d) => d.stage < 4);
    const won = scope.filter((d) => d.stage === 4);
    const booked = bookings();
    const rr = rng(seed + state.range * 5 + state.rep * 7);
    const closedWon = won.length + Math.round((3 + rr() * 6) * (state.rep < 0 ? 2 : 1) * (state.range + 1));
    const lostN = Math.round((2 + rr() * 5) * (state.rep < 0 ? 2 : 1) * (state.range + 1));
    const winRate = closedWon / (closedWon + lostN);
    const avg = scope.length ? scope.reduce((a, d) => a + d.value, 0) / scope.length : 0;
    const t = target();
    const items = [
      ["Open pipeline", money(open.reduce((a, d) => a + d.value, 0)), open.length + " deals"],
      ["Booked so far", money(booked[booked.length - 1]), pct(booked[booked.length - 1] / t, 0) + " of target"],
      ["Win rate", pct(winRate, 0), closedWon + " won, " + lostN + " lost"],
      ["Average deal", money(avg), "across " + scope.length],
    ];
    q(root, "[data-kpis]").innerHTML = items.map((k) => '<div class="fn-kpi"><small>' + k[0] + "</small><b>" + k[1] + "</b><em>" + k[2] + "</em></div>").join("");
  }

  /* ------------------------------------------------ bookings line */
  let lineGeom/*: { w: number; h: number; pts: number[][] }*/ = { w: 1, h: 1, pts: [] };
  function renderLine(animate/*: boolean*/) {
    const data = bookings();
    const t = target();
    const [w, h] = size(lineEl);
    const x0 = 46;
    const max = Math.max(t, data[data.length - 1]) * 1.12;
    const X = (i/*: number*/) => x0 + (i / (data.length - 1)) * (w - x0 - 70);
    const Y = (v/*: number*/) => h - 24 - (v / max) * (h - 34);
    const pts = data.map((v, i) => [X(i), Y(v)]);
    lineGeom = { w, h, pts };
    const cls = animate && !still ? " fn-draw" : "";
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><g filter="url(#' + pencilId + ')">';
    s += '<path class="fn-axl" d="M' + x0 + " 6V" + (h - 24) + "H" + (w - 60) + '"/>';
    for (let k = 1; k <= 3; k++) {
      const v = (max / 3.3) * k;
      s += '<path class="fn-axl" style="opacity:.25" d="M' + (x0 - 4) + " " + Y(v) + "H" + (x0 + 6) + '"/><text class="fn-ax" x="' + (x0 - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + money(v) + "</text>";
    }
    const tp = [[X(0), Y(0)], [X(data.length - 1), Y(t)]];
    s += '<path class="fn-target' + cls + '" pathLength="1" d="M' + tp[0][0] + " " + tp[0][1] + "L" + tp[1][0] + " " + tp[1][1] + '"/>';
    const rp = rough(pts, seed + state.range);
    s += '<path class="fn-line' + cls + '" pathLength="1" d="' + smooth(rp) + '"/><path class="fn-line2' + cls + '" pathLength="1" d="' + smooth(rough(pts, seed + 5)) + '" transform="translate(0.8 1.2)"/>';
    const step = Math.max(1, Math.round(data.length / 6));
    for (let i = 0; i < data.length; i += step) s += '<text class="fn-ax" x="' + X(i) + '" y="' + (h - 6) + '" text-anchor="middle">' + periodLabel(i) + "</text>";
    s += "</g>";
    const last = pts[pts.length - 1];
    const gap = data[data.length - 1] - t;
    const note = gap >= 0 ? money(gap) + " ahead!" : money(-gap) + " to go";
    s += '<path class="fn-arrow" d="M' + (last[0] + 30) + " " + (last[1] + (gap >= 0 ? -24 : 26)) + "Q" + (last[0] + 14) + " " + (last[1] + (gap >= 0 ? -18 : 20)) + " " + (last[0] + 6) + " " + (last[1] + (gap >= 0 ? -6 : 6)) + '"/>';
    s += '<text class="fn-note" x="' + (last[0] - 16) + '" y="' + (last[1] + (gap >= 0 ? -30 : 44)) + '">' + note + "</text>";
    s += '<circle class="fn-pt" cx="' + last[0] + '" cy="' + last[1] + '" r="4"/>';
    if (state.hoverLine >= 0) {
      const p = pts[state.hoverLine];
      s += '<line class="fn-cur" x1="' + p[0] + '" x2="' + p[0] + '" y1="6" y2="' + (h - 24) + '"/><circle class="fn-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>';
    }
    lineEl.innerHTML = s + "</svg>";
    lineEl.setAttribute("aria-label", "Cumulative bookings against target this " + RANGES[state.range].label.toLowerCase() + ": " + money(data[data.length - 1]) + " booked of " + money(t) + ". Arrow keys read each " + RANGES[state.range].unit.toLowerCase() + ".");
    q(root, "[data-line-sub]").textContent = "this " + RANGES[state.range].label.toLowerCase() + (state.rep >= 0 ? ", " + REPS[state.rep][0].split(" ")[0] : "");
  }
  function lineTip(i/*: number*/, kb/*: boolean*/) {
    state.hoverLine = i;
    renderLine(false);
    const data = bookings();
    const tv = (target() * (i + 1)) / data.length;
    const p = lineGeom.pts[i];
    showTip(host, tip, lineEl, p[0], p[1], "<strong>" + periodLabel(i) + "</strong><div><span>Booked</span><b>" + money(data[i]) + "</b></div><div><span>Target</span><b>" + money(tv) + "</b></div>");
    if (kb) announce(host, periodLabel(i) + ", booked " + money(data[i]) + ", target " + money(tv));
  }
  scrub(lineEl, () => RANGES[state.range].n, (fx) => Math.round(((fx * lineGeom.w - 46) / (lineGeom.w - 116)) * (RANGES[state.range].n - 1)), lineTip, () => {
    state.hoverLine = -1;
    hideTip(tip);
    renderLine(false);
  });

  /* ------------------------------------------------ won by rep */
  function repWon()/*: number[]*/ {
    const r = rng(seed + state.range * 31);
    const rg = RANGES[state.range];
    return REPS.map((_, i) => rg.target * repWeight(i) * (0.62 + r() * 0.35) + deals.filter((d) => d.rep === i && d.stage === 4 && d.closeIn <= rg.days).reduce((a, d) => a + d.value, 0));
  }
  let barGeom = { w: 1, h: 1, bw: 1 };
  function renderBars(animate/*: boolean*/) {
    const vals = repWon();
    const [w, h] = size(barsEl);
    const max = Math.max(...vals) * 1.2;
    const bw = (w - 20) / vals.length;
    barGeom = { w, h, bw };
    const cls = animate && !still ? " fn-draw" : "";
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><g filter="url(#' + pencilId + ')"><path class="fn-axl" d="M10 ' + (h - 26) + "H" + (w - 6) + '"/>';
    vals.forEach((v, i) => {
      const bh = (v / max) * (h - 50);
      const x = 10 + i * bw + bw * 0.22;
      const y = h - 26 - bh;
      const bwid = bw * 0.56;
      const dim = (state.rep >= 0 && state.rep !== i) || (state.hoverBar >= 0 && state.hoverBar !== i);
      const r = rng(seed + i * 3);
      const j = () => (r() - 0.5) * 2.4;
      const d = "M" + (x + j()) + " " + (h - 26) + "L" + (x + j()) + " " + (y + j()) + "L" + (x + bwid + j()) + " " + (y + j()) + "L" + (x + bwid + j()) + " " + (h - 26);
      s += '<path class="fn-bar' + (dim ? " is-dim" : "") + cls + '" pathLength="1" d="' + d + '" fill="url(#' + hatchId + ')"/>';
      s += '<text class="fn-val" x="' + (x + bwid / 2) + '" y="' + (y - 8) + '" text-anchor="middle"' + (dim ? ' opacity=".4"' : "") + ">" + money(v) + "</text>";
      s += '<text class="fn-ax" x="' + (x + bwid / 2) + '" y="' + (h - 7) + '" text-anchor="middle">' + REPS[i][0].split(" ")[0] + "</text>";
    });
    barsEl.innerHTML = s + "</g></svg>";
    barsEl.setAttribute("aria-label", "Won revenue by rep this " + RANGES[state.range].label.toLowerCase() + ": " + REPS.map((r, i) => r[0] + " " + money(vals[i])).join(", ") + ".");
    q(root, "[data-bars-sub]").textContent = "this " + RANGES[state.range].label.toLowerCase();
  }
  function barTip(i/*: number*/, kb/*: boolean*/) {
    state.hoverBar = i;
    renderBars(false);
    const vals = repWon();
    const share = vals[i] / vals.reduce((a, b) => a + b, 0);
    const deals_ = deals.filter((d) => d.rep === i && d.stage < 4 && d.closeIn <= RANGES[state.range].days).length;
    showTip(host, tip, barsEl, 10 + (i + 0.5) * barGeom.bw, barGeom.h - 26 - (vals[i] / (Math.max(...vals) * 1.2)) * (barGeom.h - 50),
      "<strong>" + REPS[i][0] + "</strong><div><span>Won</span><b>" + money(vals[i]) + "</b></div><div><span>Share</span><b>" + pct(share, 0) + "</b></div><div><span>Open deals</span><b>" + deals_ + "</b></div>");
    if (kb) announce(host, REPS[i][0] + ", won " + money(vals[i]) + ", " + pct(share, 0) + " of the team");
  }
  scrub(barsEl, () => REPS.length, (fx) => Math.floor(((fx * barGeom.w - 10) / (barGeom.w - 20)) * REPS.length), barTip, () => {
    state.hoverBar = -1;
    hideTip(tip);
    renderBars(false);
  });

  /* ------------------------------------------------ pipeline board */
  let dropped = -1;
  function renderBoard() {
    board.innerHTML = STAGES.map((st, si) => {
      const list = deals.filter((d) => d.stage === si && inScope(d)).sort((a, b) => b.value - a.value);
      const total = list.reduce((a, d) => a + d.value, 0);
      const cards = list.slice(0, 4).map((d) =>
        '<button type="button" class="fn-card' + (d.id === dropped ? " is-dropped" : "") + '" data-deal="' + d.id + '" style="--rot:' + d.rot.toFixed(2) + "deg;--trot:" + d.trot.toFixed(1) + "deg;--tape:" + TAPES[si] + '" aria-label="' + esc(d.name) + ", " + money(d.value) + ", " + REPS[d.rep][0] + ", " + st + '. Left and right arrows move it between stages."><i class="fn-tape" aria-hidden="true"></i><b>' + esc(d.name) + '</b><span class="fn-meta"><span class="fn-val2">' + money(d.value) + '</span><span>' + d.age + ' d</span><span class="fn-stamp" aria-hidden="true">' + REPS[d.rep][1] + "</span></span></button>").join("");
      const more = list.length > 4 ? '<p class="fn-empty">+ ' + (list.length - 4) + " more, " + money(list.slice(4).reduce((a, d) => a + d.value, 0)) + "</p>" : "";
      return '<div class="fn-col" data-stage="' + si + '"><h3>' + st + "<span>" + money(total) + "</span></h3><div class=\\"fn-cards\\">" + (cards || '<p class="fn-empty">nothing here yet</p>') + more + "</div></div>";
    }).join("");
    dropped = -1;
  }
  function moveDeal(id/*: number*/, stage/*: number*/) {
    const d = deals[id];
    if (!d || stage === d.stage || stage < 0 || stage > 4) return;
    d.stage = stage;
    dropped = id;
    renderBoard();
    renderKpis();
    renderLine(false);
    renderBars(false);
    const el = board.querySelector('[data-deal="' + id + '"]')/*as HTMLElement | null*/;
    if (el) el.focus({ preventScroll: true });
    announce(host, d.name + " moved to " + STAGES[stage]);
  }

  let drag/*: { id: number; card: HTMLElement; x0: number; y0: number; ghost: HTMLElement | null; dx: number; dy: number } | null*/ = null;
  function colAt(x/*: number*/, y/*: number*/)/*: HTMLElement | null*/ {
    const el = document.elementFromPoint(x, y);
    return el ? (el.closest("[data-stage]")/*as HTMLElement | null*/) : null;
  }
  function onDown(e/*: PointerEvent*/) {
    const card = (e.target/*as HTMLElement*/).closest("[data-deal]")/*as HTMLElement | null*/;
    if (!card || e.button !== 0) return;
    const r = card.getBoundingClientRect();
    drag = { id: Number(card.dataset.deal), card, x0: e.clientX, y0: e.clientY, ghost: null, dx: e.clientX - r.left, dy: e.clientY - r.top };
    card.setPointerCapture(e.pointerId);
  }
  function onMove(e/*: PointerEvent*/) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
      const g = drag.card.cloneNode(true)/*as HTMLElement*/;
      g.classList.add("is-ghost");
      g.removeAttribute("data-deal");
      g.style.width = drag.card.offsetWidth + "px";
      host.appendChild(g);
      drag.ghost = g;
      drag.card.classList.add("is-lifted");
    }
    const s = scaleOf(host);
    const hr = host.getBoundingClientRect();
    const tilt = Math.max(-8, Math.min(8, (e.movementX || 0) * 0.8));
    drag.ghost.style.transform = "translate(" + ((e.clientX - hr.left - drag.dx) / s) + "px," + ((e.clientY - hr.top - drag.dy) / s) + "px) rotate(" + (3 + tilt) + "deg) scale(1.04)";
    const col = colAt(e.clientX, e.clientY);
    qa(board, "[data-stage]").forEach((c) => c.classList.toggle("is-over", c === col));
  }
  function onUp(e/*: PointerEvent*/) {
    if (!drag) return;
    const d = drag;
    drag = null;
    qa(board, "[data-stage]").forEach((c) => c.classList.remove("is-over"));
    if (!d.ghost) return;
    d.ghost.remove();
    d.card.classList.remove("is-lifted");
    const col = colAt(e.clientX, e.clientY);
    if (col) moveDeal(d.id, Number(col.dataset.stage));
  }
  function onKey(e/*: KeyboardEvent*/) {
    const card = (e.target/*as HTMLElement*/).closest("[data-deal]")/*as HTMLElement | null*/;
    if (!card || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const d = deals[Number(card.dataset.deal)];
    moveDeal(d.id, d.stage + (e.key === "ArrowRight" ? 1 : -1));
  }
  board.addEventListener("pointerdown", onDown);
  board.addEventListener("pointermove", onMove);
  board.addEventListener("pointerup", onUp);
  board.addEventListener("pointercancel", onUp);
  board.addEventListener("keydown", onKey);

  /* ------------------------------------------------ filters and nav */
  function renderAll(animate/*: boolean*/) {
    renderKpis();
    renderLine(animate);
    renderBars(animate);
    renderBoard();
  }
  function onClick(e/*: MouseEvent*/) {
    const t = e.target/*as HTMLElement*/;
    const nav = t.closest("[data-goto]")/*as HTMLElement | null*/;
    if (nav) {
      qa(root, "[data-goto]").forEach((b) => b.removeAttribute("aria-current"));
      nav.setAttribute("aria-current", "true");
      q(root, '[data-panel="' + nav.dataset.goto + '"]').scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      return;
    }
    const range = t.closest("[data-range]")/*as HTMLElement | null*/;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      renderAll(true);
      announce(host, "Showing deals closing this " + RANGES[state.range].label.toLowerCase());
      return;
    }
    const rep = t.closest("[data-rep]")/*as HTMLElement | null*/;
    if (rep) {
      state.rep = Number(rep.dataset.rep);
      qa(root, "[data-rep]").forEach((b) => b.setAttribute("aria-pressed", String(b === rep)));
      renderAll(true);
      announce(host, state.rep < 0 ? "Showing every rep" : "Showing " + REPS[state.rep][0]);
    }
  }
  host.addEventListener("click", onClick);

  renderAll(true);
  const stopResize = onResize(host, () => {
    renderLine(false);
    renderBars(false);
  });

  /* ------------------------------------------------ thumbnail demo: a card hops along the pipeline */
  let demoAt = 2.2;
  let demoStep = 0;
  const stopTicker = startTicker(host, !still && !!o.demo, (time) => {
    if (time < demoAt) return;
    demoAt = time + 2.4;
    demoStep++;
    if (demoStep % 2) {
      const d = deals.find((x) => inScope(x) && x.stage === 2) || deals.find((x) => inScope(x) && x.stage < 4);
      if (d) moveDeal(d.id, d.stage + 1);
    } else lineTip((demoStep * 2) % RANGES[state.range].n, false);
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
  key: "field-notebook",
  name: "Field notebook",
  component: "FieldNotebook",
  engine,
  styles,
  defaults: { accent: "#2453c4", theme: "light", company: "Juniper & Pine Co.", themeLabels: ["Blueprint", "Graph paper"] },
  pageBg: "#c9b896",
  hint: "Drag a taped card to another stage, or focus it and press the arrow keys.",
  card: { backdrop: "radial-gradient(110% 90% at 30% 10%, #efe4cf 0%, #cdb892 55%, #9c8560 100%)", focus: { x: 40, y: 20, w: 660, h: 420 } },
};

export const entry = dashEntry(spec, {
  summary: "A sales CRM kept in a spiral notebook: graph paper, pencil charts that sketch themselves in and taped deal cards you drag between stages.",
  description:
    "Field notebook is a sales dashboard drawn by hand. The page is spiral-bound graph paper with a red margin and coloured index tabs; headline numbers are written in pen over a highlighter swipe; the bookings chart and the won-by-rep bars are pencil lines with a little tooth to them, and they sketch themselves in whenever the data changes. A handwritten note points at the end of the line to say how far ahead or behind target the team is.\n\nThe pipeline is a board of index cards held on with washi tape. Pick one up and it tilts as you drag it, lands with a little bounce in its new stage, and every total, KPI and chart updates. The rep checkboxes and the month, quarter and year tabs (circled in pen when chosen) filter everything at once, and both charts have a sticky-note tooltip driven by the pointer or the arrow keys.\n\nAll deals, reps and figures come from a seeded generator and are labelled as sample data for fictional companies. Graph paper and blueprint variants, two densities and any pen colour are included; handwriting uses system font stacks, so nothing extra downloads.",
  tags: ["dashboard", "crm", "sales", "kanban", "drag-and-drop", "hand-drawn", "paper", "svg"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "both",
  accessibility:
    "Every deal card is a button whose name reads the company, value, rep and stage; focus it and press left or right to move it, and the move is announced. Range tabs and rep checkboxes are buttons with aria-pressed. Both charts are focusable with a text summary and step with the arrow keys, announced through a polite live region. Status never relies on colour: stages are named columns and values are written out. With reduced motion the pencil lines appear fully drawn.",
});
