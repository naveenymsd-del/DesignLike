import { dashEntry, type DashSpec } from "./_kit";

const styles = `
.gh-host { position: relative; height: 100%; container-type: inline-size; overflow: hidden; }
.gh {
  --sky: #eaf0e6; --sky-2: #f7f4ea; --glass: rgba(255, 255, 255, .58); --glass-edge: rgba(255, 255, 255, .85); --frame: rgba(120, 140, 118, .22);
  --ink: #1e2a22; --muted: #5e6a60; --faint: rgba(30, 42, 34, .14); --use: #c0643a; --soil: #8a6a4b; --sun: #efb340;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
  --pad: 16px; --gap: 12px; --fs: 12.5px;
  position: relative; height: 100%; overflow: auto; color: var(--ink); font-size: var(--fs); font-family: var(--font-sans, "IBM Plex Sans", "Segoe UI", system-ui, sans-serif);
  background:
    linear-gradient(90deg, var(--frame) 0 2px, transparent 2px) 0 0 / 214px 100%,
    linear-gradient(var(--frame) 0 2px, transparent 2px) 0 0 / 100% 268px,
    radial-gradient(60% 50% at 85% -5%, rgba(255, 226, 150, .55), transparent 70%),
    linear-gradient(180deg, var(--sky), var(--sky-2));
}
.gh[data-theme="dark"] {
  --sky: #1d2622; --sky-2: #262531; --glass: rgba(40, 52, 46, .62); --glass-edge: rgba(255, 255, 255, .08); --frame: rgba(255, 255, 255, .05);
  --ink: #eef2e8; --muted: #a3ae9f; --faint: rgba(238, 242, 232, .12); --use: #e58a5d; --soil: #6f5640;
}
.gh[data-density="compact"] { --pad: 11px; --gap: 8px; --fs: 12px; }
:where(.gh) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.gh :focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; border-radius: 8px; }
.gh-num { font-variant-numeric: tabular-nums; }
.gh-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.gh-wrap { padding: var(--pad) calc(var(--pad) + 6px); display: grid; gap: var(--gap); }
.gh-top { display: flex; align-items: center; gap: 18px; }
.gh-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.gh-brand svg { width: 34px; height: 34px; flex: none; }
.gh-brand h1 { margin: 0; font: 600 22px/1.1 var(--serif); letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gh-brand p { margin: 2px 0 0; color: var(--muted); font-size: 11.5px; }
.gh-chips { display: flex; gap: 6px; margin-left: auto; flex-wrap: wrap; }
.gh-chip { padding: 5px 12px; border-radius: 99px; background: var(--glass); box-shadow: inset 0 0 0 1px var(--glass-edge), 0 2px 6px -3px rgba(40, 60, 40, .25); font-size: 12px; color: var(--muted); transition: background .25s, color .25s; }
.gh-chip[aria-pressed="true"] { background: var(--acc); color: #fff; font-weight: 600; box-shadow: 0 6px 14px -6px color-mix(in srgb, var(--acc) 80%, transparent); }
.gh-seg { display: inline-flex; padding: 3px; border-radius: 99px; background: var(--glass); box-shadow: inset 0 0 0 1px var(--glass-edge); }
.gh-seg button { padding: 5px 12px; border-radius: 99px; font-size: 12px; color: var(--muted); }
.gh-seg button[aria-pressed="true"] { background: var(--ink); color: var(--sky-2); font-weight: 600; }
.gh-weather { display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--muted); }
.gh-weather b { display: block; font: 600 17px var(--serif); color: var(--ink); }
.gh-sun { width: 26px; height: 26px; border-radius: 50%; background: radial-gradient(circle, #fff6d8 0 30%, var(--sun) 60%); box-shadow: 0 0 0 5px rgba(239, 179, 64, .18), 0 0 22px rgba(239, 179, 64, .7); }

.gh-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--gap); }
.gh-panel { position: relative; min-width: 0; border-radius: 16px; padding: 13px 15px; background: var(--glass); -webkit-backdrop-filter: blur(14px) saturate(1.2); backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: inset 0 1px 0 var(--glass-edge), inset 0 0 0 1px rgba(255, 255, 255, .35), 0 18px 36px -26px rgba(40, 60, 40, .55); }
.gh[data-theme="dark"] .gh-panel { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .08), inset 0 0 0 1px rgba(255, 255, 255, .05), 0 18px 36px -24px rgba(0, 0, 0, .7); }
.gh-panel.is-flash { animation: gh-flash .9s ease-out; }
.gh-kpi small { display: block; font-size: 11.5px; color: var(--muted); }
.gh-kpi b { display: block; font: 600 28px/1.15 var(--serif); margin-top: 3px; letter-spacing: -.01em; }
.gh-kpi b small { display: inline; font: 500 12px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); margin-left: 3px; color: var(--muted); }
.gh-kpi em { font-style: normal; font-size: 11.5px; color: var(--muted); }
.gh-kpi em b { display: inline; font: 600 11.5px var(--font-sans, "IBM Plex Sans", system-ui, sans-serif); color: var(--ink); margin: 0; }

.gh-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: var(--gap); }
.gh-col { display: grid; gap: var(--gap); align-content: start; min-width: 0; }
.gh-ph { display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px; }
.gh-ph h2 { margin: 0; font: 600 15px var(--serif); }
.gh-ph span { color: var(--muted); font-size: 11.5px; }
.gh-legend { margin-left: auto; display: flex; gap: 12px; font-size: 11.5px; color: var(--muted); }
.gh-legend i { display: inline-block; width: 14px; height: 3px; border-radius: 2px; vertical-align: middle; margin-right: 5px; background: var(--acc); }
.gh-legend i.u { background: var(--use); }
.gh-plot { position: relative; }
.gh-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.gh-stems { height: 262px; }
.gh-balance { height: 186px; }
.gh-ax { font-size: 10.5px; fill: var(--muted); font-variant-numeric: tabular-nums; }
.gh-gl { stroke: var(--faint); }
.gh-soil { fill: var(--soil); opacity: .85; }
.gh-stem { transform-box: fill-box; transform-origin: 50% 100%; animation: gh-grow 1.1s cubic-bezier(.3, 1.45, .55, 1) both, gh-sway 6s ease-in-out infinite alternate; animation-delay: var(--d), calc(var(--d) + 1.1s); }
.gh-stem.is-dim { opacity: .3; }
.gh-stalk { fill: none; stroke: color-mix(in oklab, var(--acc) 80%, #1c2a1c); stroke-width: 3; stroke-linecap: round; }
.gh-leaf { fill: var(--acc); }
.gh-leaf-v { fill: none; stroke: rgba(255, 255, 255, .45); stroke-width: .8; }
.gh-bud { fill: var(--sun); stroke: rgba(0, 0, 0, .12); }
.gh-val { font: 600 13px var(--serif); fill: var(--ink); }
.gh-zone { font-size: 11px; fill: var(--muted); }
.gh-gen { fill: none; stroke: var(--acc); stroke-width: 2; stroke-linejoin: round; }
.gh-use { fill: none; stroke: var(--use); stroke-width: 2; stroke-linejoin: round; stroke-dasharray: 1 0; }
.gh-cur { stroke: var(--ink); stroke-dasharray: 2 3; opacity: .5; }
.gh-dot { stroke: var(--sky-2); stroke-width: 2; }
.gh-direct { font-size: 11px; font-weight: 600; fill: var(--ink); }

.gh-glass { height: 200px; padding: 0; overflow: hidden; }
.gh-glass canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; border-radius: 16px; touch-action: none; cursor: grab; }
.gh-glass-bg { position: absolute; inset: 0; border-radius: 16px; background: radial-gradient(70% 90% at 70% 110%, color-mix(in srgb, var(--acc) 55%, #2f4a30), transparent 70%), radial-gradient(50% 60% at 18% 100%, color-mix(in srgb, var(--acc) 40%, #4c6a3a), transparent 70%), linear-gradient(180deg, #b8d0d4, #8fae95); }
.gh[data-theme="dark"] .gh-glass-bg { background: radial-gradient(70% 90% at 70% 110%, color-mix(in srgb, var(--acc) 45%, #102016), transparent 70%), linear-gradient(180deg, #2c3b44, #1a2a22); }
.gh-glass-text { position: absolute; left: 16px; top: 12px; right: 16px; pointer-events: none; color: #10211a; text-shadow: 0 1px 0 rgba(255, 255, 255, .4); }
.gh[data-theme="dark"] .gh-glass-text { color: #eef2e8; text-shadow: none; }
.gh-glass-text h2 { margin: 0; font: 600 15px var(--serif); }
.gh-glass-text b { display: block; font: 600 46px/1 var(--serif); margin-top: 8px; letter-spacing: -.02em; }
.gh-glass-text p { margin: 6px 0 0; font-size: 11.5px; opacity: .78; }
.gh-glass-hint { position: absolute; right: 14px; bottom: 10px; font-size: 11px; color: #10211a; opacity: .6; pointer-events: none; }
.gh[data-theme="dark"] .gh-glass-hint { color: #eef2e8; }

.gh-gauges { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.gh-gauge { display: grid; justify-items: center; text-align: center; padding: 2px; border-radius: 12px; }
.gh-gauge svg { width: 100%; max-width: 110px; height: auto; overflow: visible; }
.gh-track { fill: none; stroke: var(--faint); stroke-width: 8; stroke-linecap: round; }
.gh-ideal { fill: none; stroke: color-mix(in srgb, var(--acc) 30%, transparent); stroke-width: 8; }
.gh-arc { fill: none; stroke: var(--acc); stroke-width: 8; stroke-linecap: round; transition: stroke-dashoffset 1.2s cubic-bezier(.3, 1.3, .5, 1); }
.gh-needle { transform-origin: 50px 50px; transition: transform 1.4s cubic-bezier(.3, 1.6, .45, 1); }
.gh-needle line { stroke: var(--ink); stroke-width: 2; stroke-linecap: round; }
.gh-needle circle { fill: var(--ink); }
.gh-gauge b { font: 600 17px var(--serif); margin-top: -4px; }
.gh-gauge span { font-size: 10.5px; color: var(--muted); white-space: nowrap; }
.gh-gauge em { font-style: normal; font-size: 10.5px; font-weight: 600; }

.gh-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.gh-table th { text-align: left; font-weight: 500; color: var(--muted); padding: 4px 6px; border-bottom: 1px solid var(--faint); }
.gh-table td { padding: 5px 6px; border-bottom: 1px solid var(--faint); white-space: nowrap; }
.gh-table tr:last-child td { border-bottom: 0; }
.gh-table td.r, .gh-table th.r { text-align: right; }
.gh-bat { display: inline-block; width: 18px; height: 8px; border: 1.2px solid var(--muted); border-radius: 2px; position: relative; vertical-align: middle; margin-right: 5px; }
.gh-bat::after { content: ""; position: absolute; right: -3.5px; top: 1.5px; width: 2px; height: 3px; background: var(--muted); border-radius: 1px; }
.gh-bat i { position: absolute; left: 1px; top: 1px; bottom: 1px; background: var(--ink); border-radius: 1px; }
.gh-st { display: inline-flex; align-items: center; gap: 5px; }
.gh-st::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--acc); }
.gh-st.is-warn::before { border-radius: 1px; background: var(--use); transform: rotate(45deg); }
.gh-tip { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none; min-width: 150px; padding: 9px 11px; border-radius: 12px; font-size: 11.5px; line-height: 1.5; color: var(--ink);
  background: rgba(255, 255, 255, .86); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .9), 0 14px 30px -12px rgba(30, 50, 30, .45); }
.gh[data-theme="dark"] .gh-tip { background: rgba(30, 40, 34, .9); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .08), 0 14px 30px -12px rgba(0, 0, 0, .7); }
.gh-tip strong { display: block; font: 600 13px var(--serif); }
.gh-tip div { display: flex; justify-content: space-between; gap: 14px; }
.gh-tip span { color: var(--muted); }
.gh-foot { text-align: right; font-size: 10.5px; color: var(--muted); margin: -4px 0 0; }
@keyframes gh-grow { from { transform: scaleY(0); } }
@keyframes gh-sway { from { rotate: -1.2deg; } to { rotate: 1.4deg; } }
@keyframes gh-flash { 0% { box-shadow: 0 0 0 2px var(--acc); } }
.gh[data-still] * { animation: none !important; transition: none !important; }
@container (max-width: 1060px) {
  .gh-grid { grid-template-columns: minmax(0, 1fr); }
  .gh-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .gh-top { flex-wrap: wrap; }
  .gh-chips { margin-left: 0; }
}
`;

const engine = `
/** Greenhouse: an energy and sensor dashboard for a glasshouse farm. Readings are sample data. */
function mountGreenhouse(root/*: HTMLElement*/, o/*: DashOptions*/)/*: () => void*/ {
  injectStyles("dl-greenhouse", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const leafId = uid("gh-leaf-");
  const genId = uid("gh-gen-");

  /* ------------------------------------------------ sample data */
  const ZONES = ["Propagation", "Tomatoes", "Herbs", "Citrus", "Orchids"];
  const RANGES = [
    { label: "Day", n: 24, scale: 1, lab: (i/*: number*/) => String(i).padStart(2, "0") + ":00" },
    { label: "Week", n: 7, scale: 7, lab: (i/*: number*/) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i] },
    { label: "Month", n: 30, scale: 30, lab: (i/*: number*/) => "Day " + (i + 1) },
  ];
  const BEDS = [
    ["Bed A1", 0, 58], ["Bed A2", 0, 66], ["Bed T1", 1, 41], ["Bed T2", 1, 52], ["Bed H1", 2, 35], ["Bed H2", 2, 47], ["Bed C1", 3, 29], ["Bed O1", 4, 63],
  ];
  const state = { zone: -1, range: 0, stemHover: -1, balHover: -1, humidity: 78 };

  function zoneShare(z/*: number*/)/*: number*/ {
    return [0.14, 0.31, 0.17, 0.24, 0.14][z];
  }
  /** Solar harvest per zone for the range, in kWh. */
  function harvest()/*: number[]*/ {
    const r = rng(seed + state.range * 41);
    const total = 186 * RANGES[state.range].scale * (0.92 + r() * 0.16);
    return ZONES.map((_, z) => total * zoneShare(z) * (0.85 + r() * 0.3));
  }
  /** Generation and consumption per step (kWh). */
  function balance()/*: number[][]*/ {
    const rg = RANGES[state.range];
    const r = rng(seed + state.range * 73);
    const share = state.zone < 0 ? 1 : zoneShare(state.zone) * 2.2;
    const gen/*: number[]*/ = [];
    const use/*: number[]*/ = [];
    for (let i = 0; i < rg.n; i++) {
      const day = state.range === 0 ? Math.max(0, Math.sin(((i - 6) / 13) * Math.PI)) : 0.75 + r() * 0.35;
      const per = state.range === 0 ? 26 : 186;
      gen.push(per * share * day * (0.85 + r() * 0.25));
      const lamps = state.range === 0 ? (i < 6 || i > 20 ? 0.55 : 0.25) : 0.62;
      use.push(per * share * (lamps + r() * 0.15 + (state.range === 0 && i > 11 && i < 16 ? 0.2 : 0)));
    }
    return [gen, use];
  }
  function moisture(b/*: number*/)/*: number*/ {
    const r = rng(seed + b * 19 + state.range * 3);
    return Math.max(12, Math.min(92, Number(BEDS[b][2]) + (r() - 0.5) * 14));
  }
  function moistLabel(v/*: number*/)/*: string*/ {
    return v < 35 ? "Dry" : v > 70 ? "Wet" : "Ideal";
  }

  /* ------------------------------------------------ shell */
  const leafMark = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="' + o.accent + '" opacity=".14"/><path d="M9 24C9 14 16 8 26 8c0 10-6 17-16 17" fill="' + o.accent + '"/><path d="M9 25c4-6 8-10 13-13" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  root.innerHTML =
    '<div class="gh-host"><div class="gh" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="' + leafId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#000000" stop-opacity=".18"/></linearGradient>' +
    '<linearGradient id="' + genId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.accent + '" stop-opacity=".32"/><stop offset="1" stop-color="' + o.accent + '" stop-opacity="0"/></linearGradient></defs></svg>' +
    '<div class="gh-wrap"><header class="gh-top"><div class="gh-brand">' + leafMark + "<div><h1>" + esc(o.company) + '</h1><p>Glasshouse energy and sensors, sample readings</p></div></div>' +
    '<div class="gh-chips" role="group" aria-label="Filter by zone">' + ["All zones"].concat(ZONES).map((z, i) => '<button type="button" class="gh-chip" data-zone="' + (i - 1) + '" aria-pressed="' + (i === 0) + '">' + z + "</button>").join("") + "</div>" +
    '<div class="gh-seg" role="group" aria-label="Date range">' + RANGES.map((r, i) => '<button type="button" data-range="' + i + '" aria-pressed="' + (i === 0) + '">' + r.label + "</button>").join("") + "</div>" +
    '<div class="gh-weather"><span class="gh-sun" aria-hidden="true"></span><span>Outside<b class="gh-num">21&deg;C</b></span></div></header>' +
    '<section class="gh-kpis" data-kpis aria-label="Summary"></section>' +
    '<div class="gh-grid"><div class="gh-col">' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Solar harvest by zone</h2><span data-stem-sub></span></div><div class="gh-plot gh-stems" data-stems role="img"></div></section>' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Energy balance</h2><span data-bal-sub></span><span class="gh-legend"><span><i></i>Generated</span><span><i class="u"></i>Used</span></span></div><div class="gh-plot gh-balance" data-bal role="img"></div></section></div>' +
    '<div class="gh-col"><section class="gh-panel gh-glass" data-glass><div class="gh-glass-bg"></div><canvas aria-hidden="true"></canvas><div class="gh-glass-text"><h2>Air humidity</h2><b class="gh-num" data-hum></b><p data-dew></p></div><span class="gh-glass-hint">wipe the glass</span></section>' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Soil moisture</h2><span>shaded band is the ideal range</span></div><div class="gh-gauges" data-gauges></div></section>' +
    '<section class="gh-panel"><div class="gh-ph"><h2>Sensors</h2><span data-sensor-sub></span></div><table class="gh-table"><thead><tr><th scope="col">Sensor</th><th scope="col">Zone</th><th scope="col" class="r">Soil</th><th scope="col" class="r">Temp</th><th scope="col">Battery</th><th scope="col">Status</th></tr></thead><tbody data-sensors></tbody></table></section>' +
    '</div></div><p class="gh-foot">Sample data for a fictional grower.</p></div>' +
    '<div class="gh-tip" role="tooltip" hidden></div><div class="gh-sr" data-live aria-live="polite"></div></div></div>';

  const host = q(root, ".gh");
  const tip = q(root, ".gh-tip");
  const stemsEl = q(root, "[data-stems]");
  const balEl = q(root, "[data-bal]");
  const glass = q(root, "[data-glass]");
  const canvas = q(glass, "canvas")/*as HTMLCanvasElement*/;

  /* ------------------------------------------------ KPIs */
  function renderKpis() {
    const [gen, use] = balance();
    const g = gen.reduce((a, b) => a + b, 0);
    const u = use.reduce((a, b) => a + b, 0);
    const self = Math.min(1, g / u);
    const water = u * 3.1;
    const items = [
      ["Solar generated", fmt(g), "kWh", "peak at midday"],
      ["Grid draw", fmt(Math.max(0, u - g)), "kWh", "after solar"],
      ["Self-sufficiency", (self * 100).toFixed(0), "%", "of energy used"],
      ["Irrigation", fmt(water), "L", "drip lines"],
    ];
    q(root, "[data-kpis]").innerHTML = items.map((k) => '<div class="gh-panel gh-kpi"><small>' + k[0] + '</small><b class="gh-num">' + k[1] + "<small>" + k[2] + "</small></b><em>" + k[3] + ", " + RANGES[state.range].label.toLowerCase() + "</em></div>").join("");
  }

  /* ------------------------------------------------ stems */
  let stemGeom = { w: 1, h: 1, cw: 1, max: 1 };
  function renderStems(grow/*: boolean*/) {
    const vals = harvest();
    const [w, h] = size(stemsEl);
    const base = h - 30;
    const max = Math.max(...vals) * 1.18;
    const cw = w / vals.length;
    stemGeom = { w, h, cw, max };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    [0.5, 1].forEach((f) => {
      const y = base - ((max / 1.18) * f / max) * (base - 20);
      s += '<line class="gh-gl" x1="0" x2="' + w + '" y1="' + y + '" y2="' + y + '"/><text class="gh-ax" x="0" y="' + (y - 4) + '">' + fmt((max / 1.18) * f) + " kWh</text>";
    });
    let soil = "M0 " + base;
    for (let x = 0; x <= w; x += 12) soil += "L" + x + " " + (base + 2 + Math.sin(x * 0.13) * 1.6);
    s += '<path class="gh-soil" d="' + soil + "L" + w + " " + (base + 10) + "L0 " + (base + 10) + 'Z"/>';
    vals.forEach((v, i) => {
      const x = cw * i + cw / 2;
      const top = base - (v / max) * (base - 20);
      const bend = (i % 2 ? 1 : -1) * 8;
      const dim = (state.zone >= 0 && state.zone !== i) || (state.stemHover >= 0 && state.stemHover !== i);
      let g = '<g class="gh-stem' + (dim ? " is-dim" : "") + '" style="--d:' + (grow ? i * 90 : 0) + 'ms' + (grow ? "" : ";animation-name:none,gh-sway") + '">';
      g += '<path class="gh-stalk" d="M' + x + " " + base + "C" + (x + bend) + " " + (base - (base - top) * 0.4) + " " + (x - bend) + " " + (base - (base - top) * 0.7) + " " + x + " " + top + '"/>';
      for (let y = base - 26, k = 0; y > top + 18; y -= 30, k++) {
        const side = k % 2 ? 1 : -1;
        const lx = x + Math.sin(((base - y) / (base - top + 1)) * Math.PI) * bend * 0.3;
        const len = 18 + Math.min(10, (y - top) * 0.06);
        g += '<g transform="translate(' + lx.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (side * -38) + ')"><path class="gh-leaf" d="M0 0C' + side * len * 0.3 + " -9 " + side * len * 0.8 + " -8 " + side * len + " 0C" + side * len * 0.8 + " 7 " + side * len * 0.3 + ' 7 0 0Z"/><path d="M0 0C' + side * len * 0.3 + " -9 " + side * len * 0.8 + " -8 " + side * len + " 0C" + side * len * 0.8 + " 7 " + side * len * 0.3 + ' 7 0 0Z" fill="url(#' + leafId + ')"/><path class="gh-leaf-v" d="M1 0L' + side * (len - 3) + ' 0"/></g>';
      }
      g += '<circle class="gh-bud" cx="' + x + '" cy="' + top + '" r="6"/><circle cx="' + (x - 2) + '" cy="' + (top - 2) + '" r="2" fill="#fff" opacity=".7"/>';
      g += '<text class="gh-val gh-num" x="' + x + '" y="' + (top - 13) + '" text-anchor="middle">' + fmt(v) + "</text></g>";
      s += g + '<text class="gh-zone" x="' + x + '" y="' + (h - 8) + '" text-anchor="middle">' + ZONES[i] + "</text>";
    });
    stemsEl.innerHTML = s + "</svg>";
    stemsEl.setAttribute("aria-label", "Solar harvest by zone this " + RANGES[state.range].label.toLowerCase() + ": " + ZONES.map((z, i) => z + " " + fmt(vals[i]) + " kilowatt hours").join(", ") + ".");
    q(root, "[data-stem-sub]").textContent = "kWh this " + RANGES[state.range].label.toLowerCase() + ", stem height is energy";
  }
  function stemTip(i/*: number*/, kb/*: boolean*/) {
    state.stemHover = i;
    renderStems(false);
    const vals = harvest();
    const total = vals.reduce((a, b) => a + b, 0);
    const base = stemGeom.h - 30;
    showTip(host, tip, stemsEl, stemGeom.cw * i + stemGeom.cw / 2, base - (vals[i] / stemGeom.max) * (base - 20), "<strong>" + ZONES[i] + "</strong><div><span>Harvest</span><b>" + fmt(vals[i]) + " kWh</b></div><div><span>Share</span><b>" + pct(vals[i] / total, 0) + "</b></div>");
    if (kb) announce(host, ZONES[i] + ", " + fmt(vals[i]) + " kilowatt hours, " + pct(vals[i] / total, 0));
  }
  scrub(stemsEl, () => ZONES.length, (fx) => Math.floor(fx * ZONES.length), stemTip, () => {
    state.stemHover = -1;
    hideTip(tip);
    renderStems(false);
  });

  /* ------------------------------------------------ energy balance */
  let balGeom/*: { w: number; h: number; pts: number[][][] }*/ = { w: 1, h: 1, pts: [] };
  function renderBalance() {
    const [gen, use] = balance();
    const rg = RANGES[state.range];
    const [w, h] = size(balEl);
    const x0 = 40;
    const max = Math.max(...gen, ...use) * 1.15;
    const X = (i/*: number*/) => x0 + (i / (rg.n - 1)) * (w - x0 - 64);
    const Y = (v/*: number*/) => h - 20 - (v / max) * (h - 28);
    const gp = gen.map((v, i) => [X(i), Y(v)]);
    const up = use.map((v, i) => [X(i), Y(v)]);
    balGeom = { w, h, pts: [gp, up] };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    [0, 0.5, 1].forEach((f) => {
      const y = Y((max / 1.15) * f);
      s += '<line class="gh-gl" x1="' + x0 + '" x2="' + (w - 60) + '" y1="' + y + '" y2="' + y + '"/><text class="gh-ax" x="' + (x0 - 6) + '" y="' + (y + 3) + '" text-anchor="end">' + fmt((max / 1.15) * f) + "</text>";
    });
    const gd = smooth(gp);
    s += '<path fill="url(#' + genId + ')" d="' + gd + "L" + X(rg.n - 1) + " " + Y(0) + "L" + x0 + " " + Y(0) + 'Z"/><path class="gh-gen" d="' + gd + '"/><path class="gh-use" d="' + smooth(up) + '"/>';
    const lg = gp[gp.length - 1];
    const lu = up[up.length - 1];
    const apart = Math.abs(lg[1] - lu[1]) < 14 ? (lg[1] < lu[1] ? -7 : 7) : 0;
    s += '<text class="gh-direct" x="' + (lg[0] + 8) + '" y="' + (lg[1] + 4 + apart) + '">Generated</text><text class="gh-direct" x="' + (lu[0] + 8) + '" y="' + (lu[1] + 4 - apart) + '">Used</text>';
    const step = rg.n > 12 ? Math.ceil(rg.n / 6) : 1;
    for (let i = 0; i < rg.n; i += step) s += '<text class="gh-ax" x="' + X(i) + '" y="' + (h - 4) + '" text-anchor="middle">' + rg.lab(i) + "</text>";
    if (state.balHover >= 0) {
      const i = state.balHover;
      s += '<line class="gh-cur" x1="' + X(i) + '" x2="' + X(i) + '" y1="4" y2="' + Y(0) + '"/><circle class="gh-dot" cx="' + gp[i][0] + '" cy="' + gp[i][1] + '" r="4.5" fill="' + o.accent + '"/><circle class="gh-dot" cx="' + up[i][0] + '" cy="' + up[i][1] + '" r="4.5" style="fill:var(--use)"/>';
    }
    balEl.innerHTML = s + "</svg>";
    balEl.setAttribute("aria-label", "Energy generated against energy used, per " + (state.range === 0 ? "hour" : "day") + ". Arrow keys read each point.");
    q(root, "[data-bal-sub]").textContent = "kWh per " + (state.range === 0 ? "hour" : "day") + (state.zone >= 0 ? ", " + ZONES[state.zone] : "");
  }
  function balTip(i/*: number*/, kb/*: boolean*/) {
    state.balHover = i;
    renderBalance();
    const [gen, use] = balance();
    const net = gen[i] - use[i];
    const p = balGeom.pts[0][i];
    showTip(host, tip, balEl, p[0], Math.min(p[1], balGeom.pts[1][i][1]), "<strong>" + RANGES[state.range].lab(i) + "</strong><div><span>Generated</span><b>" + gen[i].toFixed(1) + " kWh</b></div><div><span>Used</span><b>" + use[i].toFixed(1) + " kWh</b></div><div><span>Net</span><b>" + (net >= 0 ? "+" : "\\u2212") + Math.abs(net).toFixed(1) + " kWh</b></div>");
    if (kb) announce(host, RANGES[state.range].lab(i) + ", generated " + gen[i].toFixed(1) + ", used " + use[i].toFixed(1) + " kilowatt hours");
  }
  scrub(balEl, () => RANGES[state.range].n, (fx) => Math.round(((fx * balGeom.w - 40) / (balGeom.w - 104)) * (RANGES[state.range].n - 1)), balTip, () => {
    state.balHover = -1;
    hideTip(tip);
    renderBalance();
  });

  /* ------------------------------------------------ soil gauges and sensors */
  function beds() {
    return BEDS.map((b, i) => ({ name: String(b[0]), zone: Number(b[1]), i })).filter((b) => state.zone < 0 || b.zone === state.zone);
  }
  function renderGauges() {
    const list = beds().slice(0, 4);
    const el = q(root, "[data-gauges]");
    const arc = "M10 50A40 40 0 0 1 90 50";
    el.innerHTML = list.map((b) => {
      const v = moisture(b.i);
      const label = moistLabel(v);
      return '<div class="gh-gauge" role="img" aria-label="' + b.name + ", " + ZONES[b.zone] + ", soil moisture " + v.toFixed(0) + " percent, " + label + '"><svg viewBox="0 0 100 58" aria-hidden="true"><path class="gh-track" d="' + arc + '"/><path class="gh-ideal" d="' + arc + '" pathLength="100" stroke-dasharray="0 35 35 100"/><path class="gh-arc" d="' + arc + '" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100" data-to="' + (100 - v).toFixed(1) + '"/><g class="gh-needle" style="transform:rotate(-90deg)" data-rot="' + (-90 + v * 1.8).toFixed(1) + '"><line x1="50" y1="50" x2="50" y2="18"/><circle cx="50" cy="50" r="4"/></g></svg><b class="gh-num">' + v.toFixed(0) + '%</b><span>' + b.name + "</span><em>" + label + "</em></div>";
    }).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      qa(el, "[data-to]").forEach((p) => p.setAttribute("stroke-dashoffset", p.dataset.to || "0"));
      qa(el, "[data-rot]").forEach((n) => (n.style.transform = "rotate(" + n.dataset.rot + "deg)"));
    }));
  }
  function renderSensors() {
    const list = beds().slice(0, 5);
    q(root, "[data-sensor-sub]").textContent = list.length + " of " + BEDS.length + " shown";
    q(root, "[data-sensors]").innerHTML = list.map((b) => {
      const r = rng(seed + b.i * 7);
      const v = moisture(b.i);
      const bat = 0.18 + r() * 0.8;
      const warn = bat < 0.25 || moistLabel(v) !== "Ideal";
      return "<tr><td>" + b.name.replace("Bed", "S") + "</td><td>" + ZONES[b.zone] + '</td><td class="r gh-num">' + v.toFixed(0) + '%</td><td class="r gh-num">' + (19 + r() * 7).toFixed(1) + '&deg;</td><td><span class="gh-bat" aria-hidden="true"><i style="width:' + (bat * 14).toFixed(1) + 'px"></i></span>' + (bat * 100).toFixed(0) + '%</td><td><span class="gh-st' + (warn ? " is-warn" : "") + '">' + (bat < 0.25 ? "Low battery" : moistLabel(v) === "Ideal" ? "OK" : moistLabel(v)) + "</span></td></tr>";
    }).join("");
  }

  /* ------------------------------------------------ condensation on the glass (canvas) */
  let ctx/*: CanvasRenderingContext2D | null*/ = null;
  const fog = document.createElement("canvas");
  const fctx = fog.getContext("2d");
  const dr = rng(seed + 5);
  let drops/*: { x: number; y: number; r: number; v: number }[]*/ = [];
  function setupGlass() {
    ctx = fitCanvas(canvas, o.demo ? 1 : 2);
    const [w, h] = size(canvas);
    fog.width = w;
    fog.height = h;
    if (fctx) {
      fctx.fillStyle = "rgba(236,244,240," + (0.25 + state.humidity / 220) + ")";
      fctx.fillRect(0, 0, w, h);
    }
    drops = Array.from({ length: Math.round((w * h) / 520) }, () => ({ x: dr() * w, y: dr() * h, r: 0.6 + Math.pow(dr(), 3) * 3.6, v: 0 }));
  }
  function wipe(x/*: number*/, y/*: number*/, r/*: number*/) {
    if (!fctx) return;
    fctx.save();
    fctx.globalCompositeOperation = "destination-out";
    const g = fctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = g;
    fctx.beginPath();
    fctx.arc(x, y, r, 0, Math.PI * 2);
    fctx.fill();
    fctx.restore();
    drops = drops.filter((d) => Math.hypot(d.x - x, d.y - y) > r * 0.8);
  }
  function drawGlass(dt/*: number*/) {
    const g = ctx;
    if (!g || !fctx) return;
    const [w, h] = size(canvas);
    // The glass slowly fogs back up.
    fctx.fillStyle = "rgba(236,244,240," + (dt * 0.05 * (state.humidity / 100)) + ")";
    fctx.fillRect(0, 0, w, h);
    g.clearRect(0, 0, w, h);
    g.drawImage(fog, 0, 0, w, h);
    drops.forEach((d) => {
      if (d.r > 3.5 && !still) {
        d.v = Math.min(40, d.v + dt * 6);
        d.y += d.v * dt;
        wipe(d.x, d.y - d.r, d.r * 0.9);
        if (d.y > h + 6) {
          d.y = -4;
          d.v = 0;
          d.r = 0.6 + Math.pow(dr(), 3) * 3.6;
        }
      }
      const gr = g.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.1, d.x, d.y, d.r);
      gr.addColorStop(0, "rgba(255,255,255,.75)");
      gr.addColorStop(0.55, "rgba(210,230,225,.25)");
      gr.addColorStop(1, "rgba(40,70,60,.35)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      g.fill();
    });
    if (drops.length < (w * h) / 520 && dr() < dt * 20) drops.push({ x: dr() * w, y: dr() * h, r: 0.6 + Math.pow(dr(), 3) * 2.2, v: 0 });
  }
  let lastWipe/*: number[] | null*/ = null;
  function onGlassMove(e/*: PointerEvent*/) {
    const r = canvas.getBoundingClientRect();
    const k = size(canvas)[0] / r.width;
    const x = (e.clientX - r.left) * k;
    const y = (e.clientY - r.top) * k;
    if (lastWipe) {
      const steps = Math.ceil(Math.hypot(x - lastWipe[0], y - lastWipe[1]) / 6);
      for (let i = 1; i <= steps; i++) wipe(lastWipe[0] + ((x - lastWipe[0]) * i) / steps, lastWipe[1] + ((y - lastWipe[1]) * i) / steps, 20);
    } else wipe(x, y, 20);
    lastWipe = [x, y];
    if (still) drawGlass(0);
  }
  function onGlassLeave() {
    lastWipe = null;
  }
  canvas.addEventListener("pointermove", onGlassMove);
  canvas.addEventListener("pointerdown", onGlassMove);
  canvas.addEventListener("pointerleave", onGlassLeave);
  function renderHumidity() {
    const r = rng(seed + state.range + (state.zone + 1) * 9);
    state.humidity = Math.round(68 + r() * 22);
    q(root, "[data-hum]").textContent = state.humidity + "%";
    q(root, "[data-dew]").textContent = "Dew point " + (14 + r() * 4).toFixed(1) + " \\u00b0C, " + (state.zone < 0 ? "average of all zones" : ZONES[state.zone]);
  }

  /* ------------------------------------------------ wiring */
  function renderAll(grow/*: boolean*/) {
    renderKpis();
    renderStems(grow);
    renderBalance();
    renderGauges();
    renderSensors();
    renderHumidity();
  }
  function onClick(e/*: MouseEvent*/) {
    const t = e.target/*as HTMLElement*/;
    const z = t.closest("[data-zone]")/*as HTMLElement | null*/;
    if (z) {
      state.zone = Number(z.dataset.zone);
      qa(root, "[data-zone]").forEach((b) => b.setAttribute("aria-pressed", String(b === z)));
      renderAll(false);
      announce(host, state.zone < 0 ? "All zones" : ZONES[state.zone] + " zone");
      return;
    }
    const range = t.closest("[data-range]")/*as HTMLElement | null*/;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      renderAll(true);
      announce(host, "Showing this " + RANGES[state.range].label.toLowerCase());
    }
  }
  host.addEventListener("click", onClick);
  renderAll(true);
  setupGlass();
  drawGlass(0);
  const stopResize = onResize(host, () => {
    renderStems(false);
    renderBalance();
    setupGlass();
    drawGlass(0);
  });

  let demoAt = 1.5;
  let demoI = 0;
  let wipeT = 0;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    drawGlass(dt);
    if (o.demo) {
      const [w, h] = size(canvas);
      wipeT += dt;
      // A slow figure-of-eight wipe, like a hand clearing the pane.
      const x = w * (0.55 + 0.3 * Math.sin(wipeT * 0.9));
      const y = h * (0.55 + 0.22 * Math.sin(wipeT * 1.8));
      wipe(x, y, 18);
      if (time > demoAt) {
        demoAt = time + 1.8;
        demoI = (demoI + 1) % RANGES[state.range].n;
        balTip(demoI * (state.range === 0 ? 3 : 1) % RANGES[state.range].n, false);
      }
    }
  });

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    canvas.removeEventListener("pointermove", onGlassMove);
    canvas.removeEventListener("pointerdown", onGlassMove);
    canvas.removeEventListener("pointerleave", onGlassLeave);
    root.innerHTML = "";
  };
}
`;

export const spec: DashSpec = {
  key: "greenhouse",
  name: "Greenhouse",
  component: "Greenhouse",
  engine,
  styles,
  defaults: { accent: "#3f7d4e", theme: "light", company: "Verdant Row Farms", themeLabels: ["Dusk", "Daylight"] },
  pageBg: "#eef1e8",
  hint: "Wipe the misted glass with your pointer; zones and range filter every panel.",
  card: { backdrop: "radial-gradient(110% 90% at 70% 0%, #fbf3d8 0%, #dfe8d4 50%, #a9bf9d 100%)", focus: { x: 420, y: 150, w: 720, h: 455 } },
};

export const entry = dashEntry(spec, {
  summary: "An energy and IoT dashboard for a glasshouse: harvest charts that grow as stems, misted glass you can wipe, and soil gauges that settle on a spring.",
  description:
    "Greenhouse is a calm daylight dashboard for a farm that runs on sensors. The panels are panes of frosted glass hung on a glasshouse frame, with soft sun from the top right. Solar harvest per zone is drawn as plant stems: each one grows from the soil with a little spring when the range changes, puts out leaves as it climbs and carries its value on a bud. The energy balance compares generation with use on one axis, with direct labels and a crosshair readout.\n\nThe humidity pane is the signature: real condensation on the glass, drawn on a canvas, with heavier drops running down and clearing a trail. Wipe it with the pointer and it slowly fogs over again. Soil moisture gauges swing to their reading with a needle that overshoots and settles, against a shaded ideal band, and the sensor table lists readings, battery and a written status.\n\nZone chips and the day, week and month toggle filter everything. All readings come from a seeded generator and are labelled as sample data for a fictional grower; daylight and dusk themes, two densities and any leaf colour are included.",
  tags: ["dashboard", "iot", "energy", "sensors", "agriculture", "glass", "svg", "canvas"],
  tier: "free",
  tone: "both",
  accessibility:
    "The stem chart and the energy balance are focusable with text summaries; arrow keys read each zone or point through a polite live region. Gauges are labelled images that read the bed, zone, moisture and a written state (dry, ideal or wet). The sensor table uses real table headers and writes out status next to its shape. Zone chips and the range toggle are buttons with aria-pressed. The condensation canvas is decorative. With reduced motion the stems, needles and drops are drawn still.",
});
