import { dashEntry, type DashSpec } from "./_kit";

const styles = `
.mc-host { position: relative; height: 100%; container-type: inline-size; overflow: hidden; }
.mc {
  --bg: #06080d; --panel: linear-gradient(180deg, rgba(20, 26, 38, .82), rgba(12, 16, 24, .82)); --line: rgba(170, 195, 255, .085); --ink: #e9eef8; --muted: rgba(205, 216, 238, .58);
  --faint: rgba(205, 216, 238, .28); --good: #3ddc97; --watch: #ffb547; --fault: #ff5a6e; --off: #6c7689;
  --acc-ink: var(--acc); --glow: color-mix(in srgb, var(--acc) 55%, transparent);
  --pad: 16px; --gap: 12px; --r: 10px; --kpi-h: 96px; --row-a: 304px; --row-b: 248px; --fs: 13px;
  position: relative; height: 100%; display: grid; grid-template-columns: 64px 1fr; color: var(--ink); font-size: var(--fs);
  font-family: var(--font-sans, "IBM Plex Sans", "Segoe UI", system-ui, sans-serif);
  background: radial-gradient(120% 80% at 70% -10%, color-mix(in srgb, var(--acc) 7%, transparent), transparent 60%), radial-gradient(90% 70% at 0% 110%, rgba(60, 130, 255, .08), transparent 60%), var(--bg);
}
.mc[data-density="compact"] { --pad: 11px; --gap: 8px; --kpi-h: 80px; --row-a: 270px; --row-b: 220px; --fs: 12px; }
.mc[data-theme="light"] {
  --bg: #e4e2dd; --panel: linear-gradient(180deg, #fbfaf7, #f3f1ec); --line: rgba(28, 26, 22, .1); --ink: #1a1a1c; --muted: rgba(26, 26, 28, .58);
  --faint: rgba(26, 26, 28, .3); --good: #1d7a4b; --watch: #b25a00; --fault: #c0283e; --off: #8b8780;
  --acc-ink: color-mix(in oklab, var(--acc) 82%, #1a1a1c); --glow: transparent;
  background: radial-gradient(110% 80% at 80% -20%, #f2f0eb, transparent 60%), linear-gradient(180deg, #e8e6e1, #dedbd5);
}
.mc::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 5;
  background: radial-gradient(130% 100% at 50% 50%, transparent 62%, rgba(0, 0, 0, .4)); }
.mc[data-theme="light"]::after { display: none; }
.mc[data-theme="light"] .mc-rail { background: #1d1d20; color: #e9e7e2; border-right: 0; }
.mc[data-theme="light"] .mc-rail .mc-nav { color: rgba(233, 231, 226, .55); }
.mc[data-theme="light"] .mc-rail .mc-nav:hover, .mc[data-theme="light"] .mc-rail .mc-nav[aria-current="true"] { color: #fff; background: rgba(255, 255, 255, .1); }
.mc[data-theme="light"] .mc-rail-foot { color: rgba(233, 231, 226, .6); }
.mc[data-theme="light"] .mc-panel { box-shadow: 0 1px 0 rgba(255, 255, 255, .9) inset, 0 1px 2px rgba(30, 25, 15, .06), 0 12px 24px -18px rgba(30, 25, 15, .35); }
.mc[data-theme="light"] .mc-met { color: var(--ink); }
.mc[data-theme="light"] .mc-kpi .k-v { text-shadow: none; }
.mc[data-theme="light"] .mc-strip-area { background: #1c1c1f; border-color: #1c1c1f; }
.mc[data-theme="light"] .mc-strip-labels div { color: rgba(233, 231, 226, .6); border-color: rgba(255, 255, 255, .07); }
.mc[data-theme="light"] .mc-strip-labels b { color: #f4f2ee; }
:where(.mc) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.mc :focus-visible { outline: 2px solid var(--acc); outline-offset: 2px; border-radius: 6px; }
.mc-num { font-family: var(--font-mono, "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
.mc-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.mc-rail { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 14px 0; border-right: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 70%, black 8%); position: relative; z-index: 2; }
.mc-logo { width: 34px; height: 34px; margin-bottom: 14px; color: var(--acc); filter: drop-shadow(0 0 6px var(--glow)); }
.mc-nav { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 10px; color: var(--muted); transition: background .2s, color .2s; }
.mc-nav svg { width: 19px; height: 19px; }
.mc-nav:hover, .mc-nav[aria-current="true"] { color: var(--acc-ink); background: color-mix(in srgb, var(--acc) 12%, transparent); }
.mc-rail-foot { margin-top: auto; display: grid; place-items: center; gap: 4px; font-size: 10px; color: var(--muted); }
.mc-rec { width: 8px; height: 8px; border-radius: 50%; background: var(--fault); box-shadow: 0 0 10px var(--fault); animation: mc-blink 1.6s steps(2, end) infinite; }

.mc-main { min-width: 0; overflow: auto; padding: var(--pad); display: grid; gap: var(--gap); align-content: start; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-auto-rows: max-content; position: relative; z-index: 1; }
.mc-head { grid-column: 1 / -1; display: flex; align-items: center; gap: 18px; min-height: 52px; }
.mc-title { min-width: 0; }
.mc-title h1 { margin: 0; font: 600 18px/1.15 var(--font-display, "Bricolage Grotesque", "Segoe UI", system-ui, sans-serif); letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-title p { margin: 3px 0 0; color: var(--muted); font-size: 12px; display: flex; gap: 8px; align-items: center; }
.mc-badge { border: 1px solid var(--line); border-radius: 99px; padding: 1px 8px; font-size: 11px; color: var(--muted); }
.mc-clock { margin-left: auto; display: flex; align-items: baseline; gap: 18px; }
.mc-met { font-size: 30px; font-weight: 600; color: var(--acc-ink); text-shadow: 0 0 14px var(--glow); }
.mc-next { display: grid; gap: 2px; text-align: right; font-size: 11px; color: var(--muted); }
.mc-next b { font-size: 15px; color: var(--ink); font-weight: 600; }
.mc-seg { display: inline-flex; padding: 3px; gap: 2px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); }
.mc-seg button { padding: 5px 10px; border-radius: 7px; font-size: 12px; color: var(--muted); }
.mc-seg button[aria-pressed="true"] { color: var(--bg); background: var(--acc); font-weight: 600; }
.mc[data-theme="light"] .mc-seg button[aria-pressed="true"] { color: #fff; background: var(--acc-ink); }

.mc-panel { position: relative; min-width: 0; background: var(--panel); border: 1px solid var(--line); border-radius: var(--r); padding: calc(var(--pad) - 2px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .04), 0 20px 40px -30px rgba(0, 0, 0, .9); display: flex; flex-direction: column; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.mc-panel::before { content: ""; position: absolute; left: 10px; top: -1px; width: 28px; height: 2px; background: var(--acc); box-shadow: 0 0 10px var(--glow); border-radius: 2px; }
.mc-panel.is-flash { animation: mc-flash .9s ease-out; }
.mc-ph { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.mc-ph h2 { margin: 0; font-size: 12.5px; font-weight: 600; letter-spacing: .01em; }
.mc-ph span { color: var(--muted); font-size: 11.5px; }
.mc-ph .mc-seg { margin-left: auto; }
.mc-legend { margin-left: auto; display: flex; gap: 12px; font-size: 11px; color: var(--muted); }
.mc-legend i { display: inline-block; width: 16px; height: 0; border-top: 2px solid var(--acc); vertical-align: middle; margin-right: 5px; }
.mc-legend i.is-plan { border-top: 2px dashed var(--faint); }

.mc-kpi { grid-column: span 3; height: var(--kpi-h); padding: 12px 14px; display: grid; grid-template-rows: auto 1fr auto; }
.mc-kpi .k-l { color: var(--muted); font-size: 11.5px; display: flex; justify-content: space-between; }
.mc-kpi .k-v { font-size: 27px; font-weight: 600; align-self: center; text-shadow: 0 0 12px var(--glow); }
.mc-kpi .k-v small { font-size: 12px; font-weight: 500; color: var(--muted); margin-left: 4px; text-shadow: none; }
.mc-kpi .k-bar { height: 4px; border-radius: 4px; background: var(--line); overflow: hidden; }
.mc-kpi .k-bar b { display: block; height: 100%; background: var(--acc); box-shadow: 0 0 8px var(--glow); border-radius: 4px; transition: width .4s; }
.mc[data-density="compact"] .mc-kpi .k-v { font-size: 22px; }

.mc-traj { grid-column: span 7; height: var(--row-a); }
.mc-status { grid-column: span 5; height: var(--row-a); }
.mc-strips { grid-column: span 5; height: var(--row-b); }
.mc-net { grid-column: span 3; height: var(--row-b); }
.mc-log { grid-column: span 4; height: var(--row-b); }
.mc-plot { position: relative; flex: 1; min-height: 0; border-radius: 6px; }
.mc-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.mc-plot:focus-visible { outline-offset: 4px; }
.mc-traj .mc-plot { margin: 0 calc(2px - var(--pad)) calc(2px - var(--pad)); border-radius: 0 0 var(--r) var(--r); overflow: hidden; }
.mc-star { fill: #fff; }
.mc-limb { fill: none; stroke: #9fd0ff; stroke-width: 1.2; opacity: .9; }
.mc-atmo { fill: none; stroke: #4aa0ff; stroke-width: 22; opacity: .16; filter: blur(6px); }
.mc-contour { fill: none; stroke: var(--line); stroke-width: 1; stroke-dasharray: 2 4; }
.mc-trail { fill: none; stroke-linecap: round; }
.mc[data-theme="light"] .mc-star { display: none; }
.mc[data-theme="light"] .mc-atmo { opacity: .1; }
.mc[data-theme="light"] .mc-limb { stroke: #5b8fc4; }
.mc-axis { font-size: 10px; fill: var(--muted); font-family: var(--font-mono, "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace); }
.mc-gridl { stroke: var(--line); stroke-width: 1; }
.mc-plan { fill: none; stroke: var(--faint); stroke-width: 1.5; stroke-dasharray: 5 5; }
.mc-flown { fill: none; stroke: var(--acc); stroke-width: 2.2; stroke-linecap: round; filter: drop-shadow(0 0 5px var(--glow)); }
.mc-evt { fill: var(--bg); stroke: var(--faint); stroke-width: 1.2; }
.mc-evt.is-done { fill: var(--acc); stroke: var(--acc); }
.mc-evl { font-size: 10px; fill: var(--muted); font-weight: 600; }
.mc-veh { fill: var(--acc); }
.mc-ring { fill: none; stroke: var(--acc); stroke-width: 1.5; transform-box: fill-box; transform-origin: center; animation: mc-ping 1.8s ease-out infinite; }
.mc-cursor { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 2 3; opacity: .55; }
.mc-dot { fill: var(--bg); stroke: var(--ink); stroke-width: 2; }
.mc-direct { font-size: 11px; fill: var(--ink); font-weight: 600; }

.mc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.mc-chip { border: 1px solid var(--line); border-radius: 99px; padding: 3px 10px; font-size: 11.5px; color: var(--muted); }
.mc-chip[aria-pressed="true"] { border-color: var(--acc); color: var(--acc-ink); background: color-mix(in srgb, var(--acc) 12%, transparent); }
.mc-lights { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; overflow: auto; }
.mc-light { display: grid; grid-template-columns: 14px 1fr; gap: 0 8px; align-items: center; padding: 5px 8px; border-radius: 8px; border: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 40%, transparent); }
.mc-light b { font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-light span { grid-column: 2; font-size: 10.5px; color: var(--muted); white-space: nowrap; }
.mc-lamp { width: 10px; height: 10px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 25%, transparent), 0 0 12px var(--c); grid-row: span 2; position: relative; }
.mc-light[data-s="watch"] .mc-lamp { animation: mc-blink 1.1s steps(2, end) infinite; border-radius: 2px; transform: rotate(45deg) scale(.85); }
.mc-light[data-s="off"] .mc-lamp { box-shadow: none; background: transparent; border: 2px solid var(--c); }
.mc[data-theme="light"] .mc-lamp { box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 22%, transparent); }

.mc-strip-area { position: relative; flex: 1; min-height: 0; border-radius: 6px; overflow: hidden; background: color-mix(in srgb, var(--bg) 55%, transparent); border: 1px solid var(--line); }
.mc-strip-area canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.mc-strip-labels { position: absolute; inset: 0; display: flex; flex-direction: column; pointer-events: none; }
.mc-strip-labels div { flex: 1; display: flex; justify-content: space-between; padding: 5px 8px; font-size: 10.5px; color: var(--muted); border-bottom: 1px solid var(--line); }
.mc-strip-labels div:last-child { border-bottom: 0; }
.mc-strip-labels b { color: var(--ink); font-weight: 600; }

.mc-bars { position: relative; flex: 1; min-height: 50px; margin-top: 6px; }
.mc-bar { fill: var(--acc); opacity: .78; rx: 1.5; }
.mc-bar.is-hot { opacity: 1; filter: drop-shadow(0 0 5px var(--glow)); }
.mc-stations { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 5px; }
.mc-stations li { display: grid; grid-template-columns: 1fr auto; gap: 3px 8px; font-size: 11.5px; }
.mc-stations span { color: var(--muted); }
.mc-meter { grid-column: 1 / -1; height: 3px; border-radius: 3px; background: var(--line); }
.mc-meter b { display: block; height: 100%; border-radius: 3px; background: var(--acc); }
.mc-unit { color: var(--muted); font-size: 11.5px; }
.mc-total { font-size: 18px; font-weight: 600; }

.mc-events { list-style: none; margin: 0; padding: 0; overflow: auto; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 2px; mask-image: linear-gradient(to bottom, #000 80%, transparent); }
.mc-ev { display: grid; grid-template-columns: 74px 72px 1fr; gap: 8px; padding: 5px 6px; border-radius: 6px; font-size: 11.5px; align-items: baseline; }
.mc-ev time { color: var(--muted); font-size: 11px; }
.mc-ev .t { color: var(--muted); font-size: 10.5px; white-space: nowrap; }
.mc-ev .m { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-ev.is-ms { background: color-mix(in srgb, var(--acc) 10%, transparent); }
.mc-ev.is-ms .m { color: var(--acc-ink); font-weight: 600; }
.mc-ev.is-new { animation: mc-in .7s cubic-bezier(.2, .8, .2, 1); }

.mc-tip { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none; min-width: 150px; padding: 8px 10px; border-radius: 8px; font-size: 11.5px; line-height: 1.5;
  background: color-mix(in srgb, var(--bg) 92%, var(--acc) 8%); border: 1px solid color-mix(in srgb, var(--acc) 40%, transparent); color: var(--ink); box-shadow: 0 10px 30px -10px rgba(0, 0, 0, .8), 0 0 18px -6px var(--glow); }
.mc-tip strong { display: block; color: var(--acc-ink); font-size: 12px; margin-bottom: 2px; }
.mc-tip div { display: flex; justify-content: space-between; gap: 14px; }
.mc-tip span { color: var(--muted); }
.mc-foot { grid-column: 1 / -1; font-size: 10.5px; color: var(--faint); text-align: right; margin-top: -4px; }

@keyframes mc-blink { 50% { opacity: .25; } }
@keyframes mc-ping { from { transform: scale(.6); opacity: 1; } to { transform: scale(2.6); opacity: 0; } }
@keyframes mc-in { from { opacity: 0; transform: translateY(-6px); background: color-mix(in srgb, var(--acc) 30%, transparent); } }
@keyframes mc-flash { 0% { box-shadow: 0 0 0 2px var(--acc); } 100% { box-shadow: 0 0 0 0 transparent; } }
.mc[data-still] *, .mc[data-still] *::before { animation: none !important; transition: none !important; }

@container (max-width: 1080px) {
  .mc-kpi { grid-column: span 6; }
  .mc-traj, .mc-status { grid-column: 1 / -1; }
  .mc-strips { grid-column: span 7; }
  .mc-net { grid-column: span 5; }
  .mc-log { grid-column: 1 / -1; }
  .mc-lights { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .mc-met { font-size: 24px; }
  .mc-head { flex-wrap: wrap; row-gap: 10px; }
  .mc-title { flex: 1 1 100%; }
  .mc-clock { margin-left: 0; }
  .mc-seg { margin-left: auto; }
}
@container (max-width: 820px) {
  .mc { grid-template-columns: 52px 1fr; }
  .mc-head { flex-wrap: wrap; }
  .mc-clock { margin-left: 0; width: 100%; justify-content: space-between; }
  .mc-strips, .mc-net { grid-column: 1 / -1; }
  .mc-lights { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
`;

const engine = `
/** Mission Control: a launch-operations console. Every number is generated sample data. */
function mountMissionControl(root/*: HTMLElement*/, o/*: DashOptions*/)/*: () => void*/ {
  injectStyles("dl-mission-control", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const light = o.theme === "light";
  const fadeId = uid("mc-fade-");

  /* ------------------------------------------------ sample data: one fictional ascent */
  const EVENTS = [
    { t: 0, code: "LIFTOFF", label: "Liftoff" },
    { t: 72, code: "MAX-Q", label: "Max-Q" },
    { t: 158, code: "MECO", label: "Main engine cutoff" },
    { t: 205, code: "FAIRING", label: "Fairing separation" },
    { t: 520, code: "SECO", label: "Second engine cutoff" },
    { t: 590, code: "DEPLOY", label: "Payload deploy" },
  ];
  const T_END = 600;
  const TARGET_ALT = 212;
  const SUBS = ["Propulsion", "Avionics", "GNC", "Power", "Comms"];
  const UNITS = [
    ["Turbopump A", "Propulsion"], ["Turbopump B", "Propulsion"], ["Ullage pressure", "Propulsion"],
    ["Flight computer", "Avionics"], ["IMU 1", "Avionics"], ["IMU 2", "Avionics"],
    ["Star tracker", "GNC"], ["Reaction wheels", "GNC"], ["Battery bus", "Power"],
    ["Solar array", "Power"], ["S-band link", "Comms"], ["X-band link", "Comms"],
  ];
  const CHANNELS = [
    { name: "Chamber pressure", unit: "bar", sub: "Propulsion", base: 96, amp: 3.2, digits: 1, k: 0.3 },
    { name: "IMU vibration", unit: "g", sub: "Avionics", base: 1.8, amp: 0.55, digits: 2, k: 1.7 },
    { name: "Attitude rate", unit: "deg/s", sub: "GNC", base: 0.4, amp: 0.32, digits: 2, k: 2.9 },
    { name: "Bus voltage", unit: "V", sub: "Power", base: 28.1, amp: 0.24, digits: 2, k: 4.1 },
    { name: "Downlink SNR", unit: "dB", sub: "Comms", base: 14.5, amp: 2.1, digits: 1, k: 5.3 },
  ];
  const STATIONS = ["Kerrow Bay", "Altamesa", "Nordvik"];
  const RANGES = [
    { id: "24h", label: "24 h", n: 24, unit: "hour" },
    { id: "7d", label: "7 d", n: 28, unit: "6 h block" },
    { id: "30d", label: "30 d", n: 30, unit: "day" },
  ];
  const MESSAGES/*: Record<string, string[]>*/ = {
    Propulsion: ["Chamber pressure steady at {a} bar", "Ullage {b} psi, inside limits", "Turbopump speed {c} krpm"],
    Avionics: ["Flight computer heartbeat {a} ms", "IMU cross-check delta {b} arcsec", "Voting triplex in agreement"],
    GNC: ["Attitude error {b} deg, converging", "Guidance cycle closed loop", "Steering command within envelope"],
    Power: ["Bus voltage {c} V", "Battery state of charge {a}%", "Load shed list unchanged"],
    Comms: ["Downlink SNR {b} dB via Kerrow Bay", "Frame sync locked, 0 dropped", "Handover to Altamesa queued"],
  };

  const dev = rng(seed ^ 0x9e37);
  const NOISE = Array.from({ length: 64 }, () => dev() - 0.5);

  /** Nominal flight model at mission time t (seconds). */
  function flight(t/*: number*/) {
    const u = Math.min(1, Math.max(0, t / T_END));
    const down = 2300 * Math.pow(u, 1.45);
    const alt = TARGET_ALT * (1 - Math.pow(1 - u, 2.4));
    const vel = 0.05 + 7.62 * Math.pow(u, 0.85);
    const prop = t < 158 ? 1 - t / 158 : Math.max(0.04, 1 - Math.max(0, t - 170) / 380);
    return { down, alt, vel, prop };
  }
  /** What the vehicle actually flew: the plan plus a small seeded deviation. */
  function flown(t/*: number*/)/*: number[]*/ {
    const f = flight(t);
    const k = NOISE[Math.min(63, Math.round(t / 10))];
    return [f.down * (1 + k * 0.014), f.alt + k * 5 * Math.sin(t / 80)];
  }
  function channel(c/*: (typeof CHANNELS)[number]*/, t/*: number*/)/*: number*/ {
    return c.base + c.amp * (0.55 * Math.sin(t * 1.7 + c.k) + 0.3 * Math.sin(t * 4.3 + c.k * 2.1) + 0.15 * Math.sin(t * 11.7 + c.k * 3.3));
  }
  function statusOf(i/*: number*/, t/*: number*/)/*: string*/ {
    const name = UNITS[i][0];
    if ((name === "Turbopump A" || name === "Turbopump B") && t > 158) return "off";
    if (name === "Solar array" && t < 590) return "off";
    if (name === "IMU 2" && t > 300 && t < 430) return "watch";
    if (name === "X-band link" && t > 470) return "watch";
    return "ok";
  }
  const STATUS_TEXT/*: Record<string, string>*/ = { ok: "Nominal", watch: "Watch", off: "Safed", fault: "Fault" };
  function downlink(range/*: number*/)/*: number[]*/ {
    const r = RANGES[range];
    const per = range === 0 ? 1 : range === 1 ? 6 : 24;
    return walk(rng(seed + range * 977), r.n, 18 * per, 5 * per, 0.05 * per);
  }

  /* ------------------------------------------------ state */
  const state = { mt: 318, range: 0, sub: "All", trajHover: -1, stripHover: -1, netHover: -1 };
  const rand = rng(seed ^ 0x51ed);
  let log/*: { t: number; sub: string; msg: string; ms: boolean; fresh: boolean }[]*/ = [];

  let lastSub = 0;
  function routine(t/*: number*/) {
    lastSub = (lastSub + 1 + Math.floor(rand() * (SUBS.length - 1))) % SUBS.length;
    const sub = SUBS[lastSub];
    const pool = MESSAGES[sub];
    const msg = pool[Math.floor(rand() * pool.length)]
      .replace("{a}", (40 + rand() * 55).toFixed(0))
      .replace("{b}", (rand() * 18 + 1).toFixed(1))
      .replace("{c}", (27.6 + rand() * 1.2).toFixed(2));
    return { t, sub, msg, ms: false, fresh: false };
  }
  function seedLog() {
    log = [];
    for (let t = 6; t < state.mt; t += 9 + Math.floor(rand() * 8)) log.push(routine(t));
    EVENTS.forEach((e) => {
      if (e.t <= state.mt) log.push({ t: e.t, sub: "Flight", msg: e.code + "  " + e.label, ms: true, fresh: false });
    });
    log.sort((a, b) => b.t - a.t);
  }
  seedLog();

  /* ------------------------------------------------ shell */
  const icon = (d/*: string*/) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const NAV = [
    ["traj", "Trajectory", '<path d="M3 20c5-1 10-6 13-14"/><circle cx="17" cy="5" r="2"/><path d="M3 20h18"/>'],
    ["status", "Subsystems", '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'],
    ["strips", "Telemetry", '<path d="M3 12h4l2-6 4 12 2-6h6"/>'],
    ["net", "Ground network", '<path d="M5 19a9 9 0 0 1 14 0"/><path d="M8 15.5a5 5 0 0 1 8 0"/><circle cx="12" cy="12" r="1"/><path d="M12 13v8"/>'],
    ["log", "Event log", '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'],
  ];
  const KPIS = [
    ["alt", "Altitude", "km"],
    ["vel", "Velocity", "km/s"],
    ["down", "Downrange", "km"],
    ["prop", "Propellant, active stage", "%"],
  ];

  root.innerHTML =
    '<div class="mc-host"><div class="mc" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<nav class="mc-rail" aria-label="Console sections">' +
    '<svg class="mc-logo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="70 30"/><path d="M20 8l5 14h-10z" fill="currentColor"/><circle cx="20" cy="26" r="3" fill="currentColor"/></svg>' +
    NAV.map((n, i) => '<button class="mc-nav" type="button" data-goto="' + n[0] + '" aria-label="' + n[1] + '"' + (i === 0 ? ' aria-current="true"' : "") + ">" + icon(n[2]) + "</button>").join("") +
    '<div class="mc-rail-foot"><span class="mc-rec" aria-hidden="true"></span>Live</div></nav>' +
    '<main class="mc-main">' +
    '<header class="mc-head"><div class="mc-title"><h1>' + esc(o.company) + ' launch operations</h1><p>Mission HX-7, orbital insertion <span class="mc-badge">Sample flight replay</span></p></div>' +
    '<div class="mc-clock"><span class="mc-met mc-num" data-met aria-label="Mission elapsed time">T+00:00:00</span><span class="mc-next" data-next></span></div>' +
    '<div class="mc-seg" role="group" aria-label="Ground network window">' + RANGES.map((r, i) => '<button type="button" data-range="' + i + '" aria-pressed="' + (i === state.range) + '">' + r.label + "</button>").join("") + "</div></header>" +
    KPIS.map((k) => '<section class="mc-panel mc-kpi" aria-label="' + k[1] + '"><div class="k-l"><span>' + k[1] + '</span><span data-kd="' + k[0] + '"></span></div><div class="k-v mc-num"><span data-kv="' + k[0] + '">0</span><small>' + k[2] + '</small></div><div class="k-bar"><b data-kb="' + k[0] + '"></b></div></section>').join("") +
    '<section class="mc-panel mc-traj" data-panel="traj"><div class="mc-ph"><h2>Ascent trajectory</h2><span>altitude against downrange</span><div class="mc-legend"><span><i class="is-plan"></i>Planned</span><span><i></i>Flown</span></div></div><div class="mc-plot" data-traj role="img"></div></section>' +
    '<section class="mc-panel mc-status" data-panel="status"><div class="mc-ph"><h2>Subsystems</h2><span data-status-sum></span></div><div class="mc-chips" role="group" aria-label="Filter by subsystem">' +
    ["All"].concat(SUBS).map((s) => '<button type="button" class="mc-chip" data-sub="' + s + '" aria-pressed="' + (s === state.sub) + '">' + s + "</button>").join("") +
    '</div><ul class="mc-lights" data-lights></ul></section>' +
    '<section class="mc-panel mc-strips" data-panel="strips"><div class="mc-ph"><h2>Telemetry strips</h2><span>last 12 seconds</span></div><div class="mc-strip-area" data-strips role="img"><canvas aria-hidden="true"></canvas><div class="mc-strip-labels" data-strip-labels></div></div></section>' +
    '<section class="mc-panel mc-net" data-panel="net"><div class="mc-ph"><h2>Ground network</h2><span data-net-sum></span></div><div><span class="mc-total mc-num" data-net-total></span> <span class="mc-unit" data-net-unit></span></div><div class="mc-plot mc-bars" data-net role="img"></div><ul class="mc-stations" data-stations></ul></section>' +
    '<section class="mc-panel mc-log" data-panel="log"><div class="mc-ph"><h2>Event log</h2><span data-log-sum></span></div><ol class="mc-events" data-log aria-live="off"></ol></section>' +
    '<p class="mc-foot">Sample data for a fictional company. Not a real flight.</p>' +
    "</main>" +
    '<div class="mc-tip" role="tooltip" hidden></div><div class="mc-sr" data-live aria-live="polite"></div>' +
    "</div></div>";

  const host = q(root, ".mc");
  const tip = q(root, ".mc-tip");
  const trajEl = q(root, "[data-traj]");
  const stripEl = q(root, "[data-strips]");
  const netEl = q(root, "[data-net]");
  const canvas = q(stripEl, "canvas")/*as HTMLCanvasElement*/;
  const C = {
    ink: light ? "#f4f2ee" : "#d9ffeb",
    line: light ? "rgba(255,255,255,.09)" : "rgba(120,255,190,.10)",
    acc: o.accent,
    trace: o.accent,
  };

  /* ------------------------------------------------ trajectory */
  const traj/*: { w: number; h: number; pts: number[][] }*/ = { w: 1, h: 1, pts: [] };
  function trajX(down/*: number*/) {
    return 44 + (down / 2400) * (traj.w - 60);
  }
  function trajY(alt/*: number*/) {
    return traj.h - 52 - (alt / 240) * (traj.h - 76);
  }
  /** Earth curves away from the launch site: every point sinks by the limb's sag at its x. */
  function sag(x/*: number*/) {
    const u = (x - 44) / Math.max(1, traj.w - 60);
    return traj.h * 0.085 * u * u;
  }
  function Y(x/*: number*/, alt/*: number*/) {
    return trajY(alt) + sag(x);
  }
  const starRand = rng(seed ^ 0x51a7);
  const STARS = Array.from({ length: 70 }, () => [starRand(), starRand() * 0.8, 0.25 + starRand() * 0.9, 0.15 + starRand() * 0.6]);
  function renderTraj() {
    const [w, h] = size(trajEl);
    traj.w = w;
    traj.h = h;
    const plan/*: number[][]*/ = [];
    for (let t = 0; t <= T_END; t += 10) {
      const f = flight(t);
      const x = trajX(f.down);
      plan.push([x, Y(x, f.alt)]);
    }
    const pts/*: number[][]*/ = [];
    for (let t = 0; t <= state.mt; t += 10) {
      const p = flown(t);
      const x = trajX(p[0]);
      pts.push([x, Y(x, p[1])]);
    }
    const now = flown(state.mt);
    const nx = trajX(now[0]);
    pts.push([nx, Y(nx, now[1])]);
    traj.pts = pts;
    const arc = (alt/*: number*/) => {
      let d = "";
      for (let x = -20; x <= w + 20; x += 16) d += (d ? "L" : "M") + x.toFixed(1) + " " + Y(x, alt).toFixed(1);
      return d;
    };
    const limb = arc(0);
    const eg = fadeId + "e";
    const tg = fadeId + "t";
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><defs>' +
      '<linearGradient id="' + fadeId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.accent + '" stop-opacity="' + (light ? 0.14 : 0.22) + '"/><stop offset="1" stop-color="' + o.accent + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + eg + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (light ? "#c9d9ea" : "#16365e") + '"/><stop offset=".08" stop-color="' + (light ? "#b3c7dd" : "#0d2444") + '"/><stop offset="1" stop-color="' + (light ? "#9fb3c9" : "#03070f") + '"/></linearGradient>' +
      '<linearGradient id="' + tg + '" gradientUnits="userSpaceOnUse" x1="' + (pts.length > 6 ? pts[pts.length - 7][0] : pts[0][0]) + '" y1="0" x2="' + nx + '" y2="0"><stop offset="0" stop-color="' + o.accent + '" stop-opacity="0"/><stop offset=".7" stop-color="' + o.accent + '"/><stop offset="1" stop-color="#fff6e0"/></linearGradient></defs>';
    if (!light) for (const st of STARS) s += '<circle class="mc-star" cx="' + (st[0] * w).toFixed(1) + '" cy="' + (st[1] * h).toFixed(1) + '" r="' + (st[2] * 0.8).toFixed(2) + '" opacity="' + st[3].toFixed(2) + '"/>';
    s += '<path class="mc-atmo" d="' + limb + '"/>';
    s += '<path fill="url(#' + eg + ')" d="' + limb + "L" + (w + 20) + " " + (h + 20) + "L-20 " + (h + 20) + 'Z"/>';
    s += '<path class="mc-limb" d="' + limb + '"/>';
    for (let a = 60; a <= 240; a += 60) s += '<path class="mc-contour" d="' + arc(a) + '"/><text class="mc-axis" x="12" y="' + (Y(12, a) - 4).toFixed(1) + '">' + a + (a === 240 ? " km" : "") + "</text>";
    for (let d = 600; d <= 2400; d += 600) {
      const x = trajX(d);
      s += '<text class="mc-axis" x="' + x + '" y="' + (Y(x, 0) + 16).toFixed(1) + '" text-anchor="' + (d === 2400 ? "end" : "middle") + '" opacity=".8">' + d + (d === 2400 ? " km" : "") + "</text>";
    }
    s += '<path class="mc-plan" d="' + smooth(plan) + '"/>';
    const flownPath = smooth(pts);
    let back = "";
    for (let i = pts.length - 1; i >= 0; i--) back += "L" + pts[i][0].toFixed(1) + " " + Y(pts[i][0], 0).toFixed(1);
    s += '<path fill="url(#' + fadeId + ')" d="' + flownPath + back + 'Z"/>';
    s += '<path class="mc-flown" d="' + flownPath + '"/>';
    if (pts.length > 3) s += '<path class="mc-trail" stroke="url(#' + tg + ')" stroke-width="4.5" d="' + smooth(pts.slice(-7)) + '"/>';
    EVENTS.slice(1).forEach((e, i) => {
      const f = flight(e.t);
      const x = trajX(f.down);
      const y = Y(x, f.alt);
      const done = e.t <= state.mt;
      s += '<rect class="mc-evt' + (done ? " is-done" : "") + '" x="' + (x - 4) + '" y="' + (y - 4) + '" width="8" height="8" transform="rotate(45 ' + x + " " + y + ')"/>';
      s += '<text class="mc-evl" x="' + x + '" y="' + (y + (i % 2 ? 18 : -10)) + '" text-anchor="middle">' + e.code + "</text>";
    });
    const v = pts[pts.length - 1];
    s += '<circle class="mc-ring" cx="' + v[0] + '" cy="' + v[1] + '" r="6"/><circle class="mc-veh" cx="' + v[0] + '" cy="' + v[1] + '" r="4.5"/><circle cx="' + v[0] + '" cy="' + v[1] + '" r="1.8" fill="#fff"/>';
    s += '<text class="mc-direct" x="' + (v[0] + 10) + '" y="' + (v[1] + 4) + '">HX-7</text>';
    if (state.trajHover >= 0 && state.trajHover < pts.length) {
      const p = pts[state.trajHover];
      s += '<line class="mc-cursor" x1="' + p[0] + '" x2="' + p[0] + '" y1="8" y2="' + Y(p[0], 0) + '"/><circle class="mc-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="4.5"/>';
    }
    trajEl.innerHTML = s + "</svg>";
    trajEl.setAttribute("aria-label", "Ascent trajectory over the curve of the Earth. Altitude " + flight(state.mt).alt.toFixed(0) + " km at " + now[0].toFixed(0) + " km downrange. Use arrow keys to read each 10 second sample.");
  }
  function trajTip(i/*: number*/, kb/*: boolean*/) {
    state.trajHover = i;
    renderTraj();
    const t = Math.min(state.mt, i * 10);
    const p = flown(t);
    const plan = flight(t);
    const d = p[1] - plan.alt;
    const pt = traj.pts[i];
    showTip(host, tip, trajEl, pt[0], pt[1],
      "<strong>T+" + hms(t) + "</strong><div><span>Altitude</span><b>" + p[1].toFixed(1) + " km</b></div><div><span>Downrange</span><b>" + p[0].toFixed(0) + " km</b></div><div><span>Off plan</span><b>" + (d >= 0 ? "+" : "\\u2212") + Math.abs(d).toFixed(1) + " km</b></div>");
    if (kb) announce(host, "T plus " + hms(t) + ", altitude " + p[1].toFixed(1) + " kilometres, downrange " + p[0].toFixed(0) + " kilometres");
  }
  scrub(trajEl, () => traj.pts.length, (fx) => Math.round(((fx * traj.w - 44) / (traj.w - 60)) * (traj.pts.length - 1)), trajTip, () => {
    state.trajHover = -1;
    hideTip(tip);
    renderTraj();
  });

  /* ------------------------------------------------ subsystems */
  function renderLights() {
    const lightsEl = q(root, "[data-lights]");
    let watch = 0;
    lightsEl.innerHTML = UNITS.map((u, i) => {
      const s = statusOf(i, state.mt);
      if (s === "watch") watch++;
      if (state.sub !== "All" && u[1] !== state.sub) return "";
      const c = s === "ok" ? "var(--good)" : s === "watch" ? "var(--watch)" : s === "fault" ? "var(--fault)" : "var(--off)";
      return '<li class="mc-light" data-s="' + s + '" style="--c:' + c + '"><i class="mc-lamp" aria-hidden="true"></i><b>' + u[0] + "</b><span>" + u[1] + ", " + STATUS_TEXT[s] + "</span></li>";
    }).join("");
    q(root, "[data-status-sum]").textContent = watch ? watch + " on watch" : "all nominal";
  }

  /* ------------------------------------------------ telemetry strips (canvas) */
  let ctx/*: CanvasRenderingContext2D | null*/ = null;
  const WINDOW = 12;
  function visibleChannels() {
    return CHANNELS.filter((c) => state.sub === "All" || c.sub === state.sub);
  }
  function renderStripLabels() {
    const chans = visibleChannels();
    q(root, "[data-strip-labels]").innerHTML = chans.map((c) => "<div><span>" + c.name + '</span><b class="mc-num" data-ch="' + c.name + '"></b></div>').join("");
    stripEl.setAttribute("aria-label", "Live telemetry for " + chans.map((c) => c.name).join(", ") + ". Use arrow keys to read past samples.");
  }
  function drawStrips() {
    const g = ctx;
    if (!g) return;
    const [w, h] = size(canvas);
    g.clearRect(0, 0, w, h);
    const chans = visibleChannels();
    const sh = h / chans.length;
    g.fillStyle = C.line;
    for (let x = w; x > 0; x -= w / WINDOW) for (let y = 0; y < h; y += 8) g.fillRect(Math.round(x), y, 1, 1);
    chans.forEach((c, row) => {
      const top = row * sh + 22;
      const span = sh - 30;
      const lo = c.base - c.amp * 1.15;
      const hi = c.base + c.amp * 1.15;
      g.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const t = state.mt - ((w - x) / w) * WINDOW;
        const y = top + span - ((channel(c, t) - lo) / (hi - lo)) * span;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.lineJoin = "round";
      {
        g.strokeStyle = rgbaHex(C.acc, 0.18);
        g.lineWidth = 5;
        g.stroke();
      }
      g.strokeStyle = C.trace;
      g.lineWidth = 1.6;
      g.stroke();
      const lv = channel(c, state.mt);
      const ly = top + span - ((lv - lo) / (hi - lo)) * span;
      g.fillStyle = C.acc;
      g.beginPath();
      g.arc(w - 3, ly, 3, 0, Math.PI * 2);
      g.fill();
    });
    if (state.stripHover >= 0) {
      const x = (state.stripHover / 119) * w;
      g.fillStyle = C.ink;
      g.globalAlpha = 0.5;
      g.fillRect(Math.round(x), 0, 1, h);
      g.globalAlpha = 1;
    }
  }
  function updateStripValues() {
    visibleChannels().forEach((c) => {
      const el = root.querySelector('[data-ch="' + c.name + '"]');
      if (el) el.textContent = channel(c, state.mt).toFixed(c.digits) + " " + c.unit;
    });
  }
  function stripTip(i/*: number*/, kb/*: boolean*/) {
    state.stripHover = i;
    const t = state.mt - WINDOW + (i / 119) * WINDOW;
    const chans = visibleChannels();
    const rows = chans.map((c) => "<div><span>" + c.name + "</span><b>" + channel(c, t).toFixed(c.digits) + " " + c.unit + "</b></div>").join("");
    showTip(host, tip, stripEl, (i / 119) * size(stripEl)[0], 20, "<strong>T+" + hms(t) + "</strong>" + rows);
    if (kb) announce(host, "T plus " + hms(t) + ". " + chans.map((c) => c.name + " " + channel(c, t).toFixed(c.digits) + " " + c.unit).join(", "));
    drawStrips();
  }
  scrub(stripEl, () => 120, (fx) => Math.round(fx * 119), stripTip, () => {
    state.stripHover = -1;
    hideTip(tip);
    drawStrips();
  });

  /* ------------------------------------------------ ground network */
  function renderNet() {
    const data = downlink(state.range);
    const r = RANGES[state.range];
    const total = data.reduce((a, b) => a + b, 0);
    q(root, "[data-net-total]").textContent = fmt(total) + " GB";
    q(root, "[data-net-unit]").textContent = "received, last " + r.label;
    q(root, "[data-net-sum]").textContent = "per " + r.unit;
    const [w, h] = size(netEl);
    const max = Math.max(...data) * 1.1;
    const bw = w / data.length;
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    for (let g = 1; g <= 2; g++) s += '<line class="mc-gridl" x1="0" x2="' + w + '" y1="' + (h - (g / 2) * (h - 4)) + '" y2="' + (h - (g / 2) * (h - 4)) + '"/>';
    data.forEach((v, i) => {
      const bh = Math.max(2, (v / max) * (h - 4));
      s += '<rect class="mc-bar' + (i === state.netHover ? " is-hot" : "") + '" x="' + (i * bw + 1).toFixed(1) + '" y="' + (h - bh).toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="1.5"/>';
    });
    netEl.innerHTML = s + "</svg>";
    netEl.setAttribute("aria-label", "Downlink volume per " + r.unit + " over the last " + r.label + ", " + fmt(total) + " gigabytes in total. Use arrow keys to read each bar.");
    const sr = rng(seed + state.range * 31);
    q(root, "[data-stations]").innerHTML = STATIONS.map((name) => {
      const margin = 4 + sr() * 8;
      const passes = Math.round(r.n * (0.6 + sr() * 0.7));
      return "<li><b>" + name + '</b><span class="mc-num">' + passes + " passes, " + margin.toFixed(1) + ' dB</span><span class="mc-meter" aria-hidden="true"><b style="width:' + ((margin / 12) * 100).toFixed(0) + '%"></b></span></li>';
    }).join("");
  }
  function netTip(i/*: number*/, kb/*: boolean*/) {
    state.netHover = i;
    renderNet();
    const data = downlink(state.range);
    const r = RANGES[state.range];
    const [w, h] = size(netEl);
    const max = Math.max(...data) * 1.1;
    const label = r.unit === "hour" ? "Hour " + (i + 1) : r.unit === "day" ? "Day " + (i + 1) : "Block " + (i + 1);
    showTip(host, tip, netEl, (i + 0.5) * (w / data.length), h - (data[i] / max) * (h - 4), "<strong>" + label + " of " + data.length + "</strong><div><span>Downlink</span><b>" + data[i].toFixed(1) + " GB</b></div>");
    if (kb) announce(host, label + ", " + data[i].toFixed(1) + " gigabytes");
  }
  scrub(netEl, () => RANGES[state.range].n, (fx) => Math.floor(fx * RANGES[state.range].n), netTip, () => {
    state.netHover = -1;
    hideTip(tip);
    renderNet();
  });

  /* ------------------------------------------------ event log */
  function renderLog() {
    const rows = log.filter((e) => state.sub === "All" || e.sub === state.sub || e.ms).slice(0, 40);
    q(root, "[data-log]").innerHTML = rows.map((e) => '<li class="mc-ev' + (e.ms ? " is-ms" : "") + (e.fresh ? " is-new" : "") + '"><time class="mc-num">T+' + hms(e.t) + '</time><span class="t">' + e.sub + '</span><span class="m">' + esc(e.msg) + "</span></li>").join("");
    log.forEach((e) => (e.fresh = false));
    q(root, "[data-log-sum]").textContent = (state.sub === "All" ? "all subsystems" : state.sub) + ", newest first";
  }

  /* ------------------------------------------------ live readouts */
  function renderClock() {
    q(root, "[data-met]").textContent = "T+" + hms(state.mt);
    const next = EVENTS.find((e) => e.t > state.mt);
    q(root, "[data-next]").innerHTML = next ? "<span>" + next.label + ' in</span><b class="mc-num">' + hms(next.t - state.mt).slice(3) + "</b>" : "<span>Status</span><b>Orbit nominal</b>";
  }
  function renderKpis() {
    const f = flight(state.mt);
    const before = flight(state.mt - 10);
    const vals/*: Record<string, number[]>*/ = {
      alt: [f.alt, f.alt / TARGET_ALT, f.alt - before.alt],
      vel: [f.vel, f.vel / 7.8, f.vel - before.vel],
      down: [f.down, f.down / 2400, f.down - before.down],
      prop: [f.prop * 100, f.prop, (f.prop - before.prop) * 100],
    };
    Object.keys(vals).forEach((k) => {
      const v = vals[k];
      q(root, '[data-kv="' + k + '"]').textContent = k === "vel" ? v[0].toFixed(2) : k === "prop" ? v[0].toFixed(1) : v[0].toFixed(0);
      (q(root, '[data-kb="' + k + '"]')).style.width = Math.max(0, Math.min(100, v[1] * 100)).toFixed(1) + "%";
      q(root, '[data-kd="' + k + '"]').textContent = (v[2] >= 0 ? "+" : "\\u2212") + Math.abs(v[2]).toFixed(k === "vel" ? 2 : 1) + " in 10 s";
    });
  }

  /* ------------------------------------------------ interactions */
  function renderCharts() {
    renderTraj();
    ctx = fitCanvas(canvas, o.demo ? 1 : 2);
    drawStrips();
    renderNet();
  }
  function onClick(e/*: MouseEvent*/) {
    const t = e.target/*as HTMLElement*/;
    const nav = t.closest("[data-goto]")/*as HTMLElement | null*/;
    if (nav) {
      qa(root, "[data-goto]").forEach((b) => b.removeAttribute("aria-current"));
      nav.setAttribute("aria-current", "true");
      const panel = q(root, '[data-panel="' + nav.dataset.goto + '"]');
      panel.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      panel.classList.remove("is-flash");
      void panel.offsetWidth;
      panel.classList.add("is-flash");
      return;
    }
    const range = t.closest("[data-range]")/*as HTMLElement | null*/;
    if (range) {
      state.range = Number(range.dataset.range);
      qa(root, "[data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
      renderNet();
      announce(host, "Ground network now shows the last " + RANGES[state.range].label);
      return;
    }
    const chip = t.closest("[data-sub]")/*as HTMLElement | null*/;
    if (chip) {
      state.sub = chip.dataset.sub || "All";
      qa(root, "[data-sub]").forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
      renderLights();
      renderStripLabels();
      updateStripValues();
      drawStrips();
      renderLog();
      announce(host, "Showing " + (state.sub === "All" ? "all subsystems" : state.sub));
    }
  }
  host.addEventListener("click", onClick);

  renderClock();
  renderKpis();
  renderLights();
  renderStripLabels();
  updateStripValues();
  renderLog();
  renderCharts();
  const stopResize = onResize(host, renderCharts);

  /* ------------------------------------------------ clock: mission time advances in real time */
  let lastSecond = Math.floor(state.mt);
  let nextLog = 2.4;
  let demoAt = 0;
  let demoIdx = 8;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    state.mt += dt;
    if (state.mt > T_END + 25) {
      state.mt = 240;
      seedLog();
      renderLog();
    }
    drawStrips();
    const sec = Math.floor(state.mt);
    if (sec !== lastSecond) {
      const crossed = EVENTS.find((e) => e.t > lastSecond && e.t <= sec);
      lastSecond = sec;
      renderClock();
      renderKpis();
      updateStripValues();
      if (sec % 5 === 0) {
        renderLights();
        if (state.trajHover < 0) renderTraj();
      }
      if (crossed) {
        log.unshift({ t: crossed.t, sub: "Flight", msg: crossed.code + "  " + crossed.label, ms: true, fresh: true });
        renderLog();
        announce(host, crossed.label);
      }
    }
    nextLog -= dt;
    if (nextLog <= 0) {
      nextLog = 1.6 + rand() * 2.4;
      const e = routine(state.mt);
      e.fresh = true;
      log.unshift(e);
      log.length = Math.min(log.length, 80);
      renderLog();
    }
    if (o.demo && time > demoAt) {
      demoAt = time + 1.4;
      demoIdx = demoIdx + 3 >= traj.pts.length ? 4 : demoIdx + 3;
      trajTip(demoIdx, false);
    }
  });
  if (o.demo && still) requestAnimationFrame(() => trajTip(Math.floor(traj.pts.length * 0.6), false));

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    root.innerHTML = "";
  };
}
`;

export const spec: DashSpec = {
  key: "mission-control",
  name: "Mission control",
  component: "MissionControl",
  engine,
  styles,
  defaults: { accent: "#ff6a2b", theme: "dark", company: "Halcyon Orbital", themeLabels: ["Night console", "Studio grey"] },
  pageBg: "#06080d",
  hint: "Hover or arrow-key through the charts; the chips filter every panel.",
  card: { backdrop: "radial-gradient(120% 90% at 70% 0%, #1a2436 0%, #0a0e16 55%, #04060a 100%)", focus: { x: 60, y: 0, w: 660, h: 420 } },
};

export const entry = dashEntry(spec, {
  summary: "A launch-operations console: live telemetry strips, an ascent trajectory, a mission clock, subsystem lights and an event log that ticks in.",
  description:
    "Mission control is a complete operations dashboard dressed as a flight console. A mission clock counts up from liftoff while a second clock counts down to the next milestone; the ascent trajectory draws the flown path over the dashed plan and the curve of the Earth, with a blue atmosphere glow on the limb,, with every milestone marked and the vehicle pinging at the head of the line. Telemetry strips scroll like an oscilloscope, and the event log types new lines in as the flight goes on.\n\nIt is a real app screen, not a picture. Subsystem chips filter the status lights, the telemetry strips and the log together; the window toggle redraws the ground-network chart and station list; every chart has a crosshair tooltip that you can also drive with the arrow keys. The rail scrolls to each panel. Night console and day console themes, two densities and any accent colour are built in.\n\nAll figures come from a seeded generator inside the file, labelled as a sample flight replay for a fictional company, so the screen looks alive the moment you drop it in. Replace the generator with your own telemetry feed and keep the rendering.",
  tags: ["dashboard", "analytics", "telemetry", "space", "console", "realtime", "svg", "canvas"],
  tier: "premium",
  price: { amountMinor: 5900, currency: "USD" },
  featured: true,
  tone: "both",
  accessibility:
    "Charts are focusable with a text summary; arrow keys, Home and End step through samples and the readout is announced through a polite live region. Filters and the window toggle are buttons with aria-pressed, the rail buttons have accessible names, and status lights pair colour with shape and a written state. Animation stops with prefers-reduced-motion or the animation setting, leaving a complete still screen.",
});
