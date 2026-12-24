import { dashEntry, type DashSpec } from "./_kit";

const styles = `
.sr-host { position: relative; height: 100%; container-type: inline-size; overflow: hidden; }
.sr {
  --wall: #0c0d0f; --panel: #1c1d21; --panel-2: #232429; --edge: rgba(255, 255, 255, .07); --silk: #ebe7de; --muted: #8f8b83; --screen: #07090a; --screen-ink: #e9f3ee;
  --rail: linear-gradient(#5d6066, #2b2d31 45%, #44474c); --pad: 14px; --gap: 10px; --fs: 12.5px; --rowA: 296px; --rowB: 318px;
  position: relative; height: 100%; overflow: auto; color: var(--silk); font-size: var(--fs);
  font-family: var(--font-sans, "IBM Plex Sans", "Segoe UI", system-ui, sans-serif);
  background: radial-gradient(90% 60% at 50% 0%, rgba(255, 255, 255, .06), transparent 70%), repeating-linear-gradient(90deg, rgba(255, 255, 255, .012) 0 2px, transparent 2px 5px), var(--wall);
}
.sr[data-theme="light"] { --wall: #cfc9bc; --panel: #ece6d8; --panel-2: #e3dccb; --edge: rgba(60, 45, 20, .16); --silk: #1d1b17; --muted: #6f6a60; --rail: linear-gradient(#f0f0ee, #a6a8ab 45%, #d6d7d8); }
.sr[data-density="compact"] { --pad: 10px; --gap: 7px; --fs: 12px; --rowA: 268px; --rowB: 290px; }
:where(.sr) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.sr :focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; border-radius: 6px; }
.sr-num { font-family: var(--font-mono, "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace); font-variant-numeric: tabular-nums; }
.sr-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sr-rack { position: relative; margin: 14px 18px; padding: 0 20px; min-width: 0; }
.sr-rack::before, .sr-rack::after { content: ""; position: absolute; top: 0; bottom: 0; width: 20px; background: linear-gradient(90deg, #2c2e33, #45484e 50%, #26282c); border-radius: 3px; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .5); }
.sr[data-theme="light"] .sr-rack::before, .sr[data-theme="light"] .sr-rack::after { background: linear-gradient(90deg, #a7a39a, #d9d5cc 50%, #9b978e); }
.sr-rack::before { left: 0; } .sr-rack::after { right: 0; }
.sr-rail { height: 18px; margin: 0 -6px; border-radius: 3px; background: var(--rail); box-shadow: 0 2px 6px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 255, 255, .35); position: relative;
  background-image: radial-gradient(circle at 50% 50%, rgba(0, 0, 0, .65) 0 2.4px, transparent 2.8px), var(--rail); background-size: 26px 18px, auto; background-position: 7px 0, 0 0; }
.sr-row { display: grid; gap: 4px; padding: 4px 0; }
.sr-rowA { grid-template-columns: repeat(4, minmax(118px, 150px)) minmax(0, 1fr); height: var(--rowA); }
.sr-rowB { grid-template-columns: minmax(170px, 210px) minmax(0, 1.05fr) minmax(0, 1.25fr); height: var(--rowB); }
.sr-mod.sr-head { display: flex; flex-direction: row; align-items: center; gap: 16px; height: 58px; padding-left: 22px; padding-right: 22px; }

.sr-mod { position: relative; min-width: 0; border-radius: 4px; padding: var(--pad) calc(var(--pad) + 2px) calc(var(--pad) + 4px); display: flex; flex-direction: column;
  background: linear-gradient(180deg, rgba(255, 255, 255, .05), transparent 30%), repeating-linear-gradient(90deg, rgba(255, 255, 255, .018) 0 1px, transparent 1px 3px), var(--panel);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .09), inset 0 0 0 1px var(--edge), 0 6px 14px rgba(0, 0, 0, .45); }
.sr[data-theme="light"] .sr-mod { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), inset 0 0 0 1px var(--edge), 0 6px 14px rgba(60, 40, 10, .18); }
.sr-mod.is-flash { animation: sr-flash .9s ease-out; }
.sr-screw { position: absolute; width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #d9dadc, #6c6f75 70%); box-shadow: 0 1px 1px rgba(0, 0, 0, .6); }
.sr-screw::after { content: ""; position: absolute; left: 1px; right: 1px; top: 4px; height: 1.4px; background: rgba(0, 0, 0, .55); transform: rotate(var(--r, 30deg)); }
.sr-screw.tl { left: 5px; top: 5px; } .sr-screw.tr { right: 5px; top: 5px; } .sr-screw.bl { left: 5px; bottom: 5px; } .sr-screw.br { right: 5px; bottom: 5px; }
.sr-label { font: 700 10.5px/1.2 var(--font-display, "Bricolage Grotesque", "Segoe UI", system-ui, sans-serif); letter-spacing: .14em; text-transform: uppercase; text-align: center; margin: 2px 0 10px; }
.sr-label small { display: block; letter-spacing: .06em; font-weight: 500; color: var(--muted); text-transform: none; font-size: 10px; margin-top: 2px; }

.sr-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.sr-brand svg { width: 30px; height: 30px; color: var(--acc); flex: none; }
.sr-brand h1 { margin: 0; font: 700 16px/1.1 var(--font-display, "Bricolage Grotesque", "Segoe UI", system-ui, sans-serif); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sr-brand p { margin: 2px 0 0; font-size: 11px; color: var(--muted); white-space: nowrap; }
.sr-nav { display: flex; gap: 6px; margin-left: auto; }
.sr-push { display: grid; justify-items: center; gap: 4px; font-size: 10px; color: var(--muted); padding: 0 4px; }
.sr-push i { width: 30px; height: 18px; border-radius: 4px; background: linear-gradient(#3a3c42, #1d1e22); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .18), 0 2px 3px rgba(0, 0, 0, .6); position: relative; }
.sr[data-theme="light"] .sr-push i { background: linear-gradient(#fbf8f1, #d6cfbf); }
.sr-push i::after { content: ""; position: absolute; left: 50%; top: 6px; width: 6px; height: 6px; margin-left: -3px; border-radius: 50%; background: #3a2a22; }
.sr-push[aria-current="true"] { color: var(--silk); }
.sr-push[aria-current="true"] i::after { background: var(--acc); box-shadow: 0 0 8px var(--acc); }
.sr-switch { display: flex; align-items: center; gap: 10px; margin-left: 10px; }
.sr-switch > span { font-size: 10px; color: var(--muted); letter-spacing: .1em; text-transform: uppercase; }
.sr-pos { display: grid; justify-items: center; gap: 4px; font-size: 11px; color: var(--muted); }
.sr-pos::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #2d1f19; box-shadow: inset 0 1px 1px rgba(0, 0, 0, .7); }
.sr-pos[aria-pressed="true"] { color: var(--silk); font-weight: 600; }
.sr-pos[aria-pressed="true"]::before { background: var(--acc); box-shadow: 0 0 10px var(--acc), inset 0 -1px 1px rgba(0, 0, 0, .3); }

.sr-led { position: relative; border-radius: 4px; padding: 10px 8px 8px; background: #0b0605; box-shadow: inset 0 2px 6px rgba(0, 0, 0, .9), 0 1px 0 rgba(255, 255, 255, .08); text-align: right; }
.sr-led b, .sr-led s { display: block; font: 600 25px/1 var(--font-mono, "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace); letter-spacing: .02em; text-decoration: none; }
.sr-led s { position: absolute; right: 8px; top: 10px; color: rgba(255, 255, 255, .045); }
.sr-led b { position: relative; color: var(--acc); text-shadow: 0 0 6px var(--acc), 0 0 18px color-mix(in srgb, var(--acc) 50%, transparent); }
.sr-delta { margin-top: 10px; display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); }
.sr-delta b { color: var(--silk); font-weight: 600; }
.sr-meter { display: flex; flex-direction: column-reverse; gap: 3px; margin: 12px auto 0; width: 34px; flex: 1; min-height: 0; justify-content: flex-start; padding: 5px; border-radius: 4px; background: #0b0605; box-shadow: inset 0 2px 5px rgba(0, 0, 0, .9), 0 1px 0 rgba(255, 255, 255, .5); }
.sr-meter i { height: 5px; border-radius: 1.5px; background: rgba(255, 255, 255, .06); }
.sr-meter i.on { background: var(--acc); box-shadow: 0 0 6px color-mix(in srgb, var(--acc) 70%, transparent); }
.sr-meter i.on.hot { background: #ffd23f; box-shadow: 0 0 6px #ffd23f; }
.sr-jacks { display: flex; justify-content: center; gap: 16px; margin-top: 10px; }
.sr-jack { display: grid; justify-items: center; gap: 3px; font-size: 9px; letter-spacing: .12em; color: var(--muted); }
.sr-jack i { width: 20px; height: 20px; border-radius: 50%; background: radial-gradient(circle, #050505 0 4px, #8b8e94 4.5px 6.5px, #3b3d42 7px 8px, #b9bcc1 8.5px); box-shadow: 0 1px 2px rgba(0, 0, 0, .6); }

.sr-screen { position: relative; flex: 1; min-height: 0; border-radius: 6px; background: radial-gradient(120% 90% at 50% 40%, #0d1513, var(--screen)); box-shadow: inset 0 2px 10px rgba(0, 0, 0, .95), inset 0 0 0 1px rgba(255, 255, 255, .05), 0 1px 0 rgba(255, 255, 255, .08); overflow: hidden; color: var(--screen-ink); }
.sr-screen::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(160deg, rgba(255, 255, 255, .07), transparent 35%), repeating-linear-gradient(0deg, rgba(0, 0, 0, .22) 0 1px, transparent 1px 3px); }
.sr-screen svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sr-plot:focus-visible { outline-offset: 2px; }
.sr-gl { stroke: rgba(150, 255, 220, .08); stroke-width: 1; }
.sr-ax { font-size: 9.5px; fill: rgba(220, 240, 235, .55); font-family: var(--font-mono, "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace); }
.sr-wave-line { fill: none; stroke: var(--acc); stroke-width: 1.5; filter: drop-shadow(0 0 4px var(--acc)); }
.sr-hair { stroke: #fff; stroke-opacity: .55; stroke-width: 1; stroke-dasharray: 2 3; }
.sr-scope-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; }
.sr-scope-head .sr-label { margin: 0; text-align: left; }
.sr-scope-head span { font-size: 11px; color: var(--muted); }
.sr-scope-head b { margin-left: auto; font-size: 11px; font-weight: 500; color: var(--muted); }

.sr-knobs { display: grid; gap: 14px; justify-items: center; flex: 1; align-content: start; }
.sr-knob-wrap { display: grid; justify-items: center; gap: 4px; }
.sr-knob-wrap > span { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
.sr-dial { position: relative; width: 118px; height: 86px; }
.sr-dial em { position: absolute; font-style: normal; font-size: 9.5px; color: var(--muted); transform: translate(-50%, -50%); white-space: nowrap; }
.sr-dial em.on { color: var(--silk); font-weight: 600; }
.sr-knob { position: absolute; left: 50%; top: 52px; width: 50px; height: 50px; margin: -25px 0 0 -25px; border-radius: 50%; touch-action: none;
  background: radial-gradient(circle at 50% 50%, #2b2c30 0 15px, transparent 16px), conic-gradient(from 0deg, #4a4c52, #1c1d20, #4a4c52, #1c1d20, #4a4c52, #1c1d20, #4a4c52);
  box-shadow: 0 6px 10px rgba(0, 0, 0, .6), inset 0 1px 1px rgba(255, 255, 255, .3), 0 0 0 3px rgba(0, 0, 0, .35); transform: rotate(var(--a, 0deg)); transition: transform .25s cubic-bezier(.3, 1.4, .5, 1); }
.sr-knob::after { content: ""; position: absolute; left: 50%; top: 4px; width: 3px; height: 13px; margin-left: -1.5px; border-radius: 2px; background: var(--acc); box-shadow: 0 0 6px var(--acc); }
.sr-filter-out { margin-top: auto; }

.sr-mixer { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.sr-ch { display: grid; grid-template-rows: 1fr auto auto; justify-items: center; gap: 4px; min-width: 0; border-radius: 6px; padding: 4px 2px; }
.sr-ch:hover, .sr-ch:focus-visible { background: rgba(255, 255, 255, .04); }
.sr-slot { position: relative; width: 36px; height: 100%; }
.sr-slot::before { content: ""; position: absolute; left: 50%; top: 4px; bottom: 4px; width: 4px; margin-left: -2px; border-radius: 2px; background: #050505; box-shadow: inset 0 1px 2px rgba(0, 0, 0, .9), 0 1px 0 rgba(255, 255, 255, .08); }
.sr-tick { position: absolute; left: 4px; right: 4px; height: 1px; background: var(--muted); opacity: .35; }
.sr-cap { position: absolute; left: 50%; width: 30px; height: 16px; margin: -8px 0 0 -15px; border-radius: 3px; background: linear-gradient(#5a5c62, #26272b 48%, #111 52%, #3b3d42); box-shadow: 0 4px 6px rgba(0, 0, 0, .6); transition: top .6s cubic-bezier(.2, .8, .2, 1); }
.sr[data-theme="light"] .sr-cap { background: linear-gradient(#ffffff, #d8d1c2 48%, #8b8578 52%, #e8e2d4); }
.sr-cap::after { content: ""; position: absolute; left: 3px; right: 3px; top: 7px; height: 2px; background: var(--acc); }
.sr-vu { position: absolute; right: -4px; bottom: 4px; width: 3px; border-radius: 2px; background: var(--acc); box-shadow: 0 0 6px var(--acc); }
.sr-ch b { font-size: 10.5px; font-weight: 600; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.sr-ch span { font-size: 10px; color: var(--muted); }

.sr-seq { position: relative; flex: 1; min-height: 0; }
.sr-cell { fill: var(--acc); }
.sr-cell-bg { fill: rgba(255, 255, 255, .035); }
.sr-play { fill: #fff; opacity: .08; }
.sr-cur { fill: none; stroke: #fff; stroke-width: 1.5; }
.sr-cables { position: absolute; inset: 0; pointer-events: none; z-index: 4; overflow: visible; }
.sr-cable-shadow { fill: none; stroke: rgba(0, 0, 0, .45); stroke-width: 7; stroke-linecap: round; transform: translate(2px, 5px); filter: blur(2px); }
.sr-cable { fill: none; stroke-width: 5; stroke-linecap: round; }
.sr-cable-hi { fill: none; stroke: rgba(255, 255, 255, .35); stroke-width: 1.2; stroke-linecap: round; transform: translate(-.8px, -1.2px); }
.sr-plug { stroke: rgba(0, 0, 0, .5); stroke-width: 1; }
.sr-pulse { fill: #fff; }
.sr-tip { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none; min-width: 150px; padding: 8px 10px; border-radius: 6px; font-size: 11.5px; line-height: 1.5; color: #f3efe6;
  background: rgba(16, 14, 12, .94); border: 1px solid color-mix(in srgb, var(--acc) 55%, transparent); box-shadow: 0 12px 28px -10px rgba(0, 0, 0, .8); }
.sr-tip strong { display: block; color: var(--acc); font-size: 12px; }
.sr-tip div { display: flex; justify-content: space-between; gap: 14px; }
.sr-tip span { color: #b5afa4; }
.sr-foot { text-align: right; font-size: 10.5px; color: var(--muted); margin: -6px 22px 10px; }
@keyframes sr-flash { 0% { box-shadow: 0 0 0 2px var(--acc); } }
.sr[data-still] * { animation: none !important; transition: none !important; }
@container (max-width: 1060px) {
  .sr-rowA { grid-template-columns: repeat(4, minmax(0, 1fr)); height: auto; }
  .sr-rowA .sr-scope { grid-column: 1 / -1; height: 260px; }
  .sr-rowA .sr-kpi { height: 270px; }
  .sr-rowB { grid-template-columns: 200px minmax(0, 1fr); height: auto; }
  .sr-rowB .sr-mod { height: 300px; }
  .sr-rowB .sr-seqmod { grid-column: 1 / -1; }
  .sr-nav { display: none; }
  .sr-cables { display: none; }
}
@container (max-width: 760px) {
  .sr-rowA { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .sr-rowB { grid-template-columns: minmax(0, 1fr); }
}
`;

const engine = `
/** Synth rack: a music-streaming creator dashboard built as a modular synth. Sample data only. */
function mountSynthRack(root/*: HTMLElement*/, o/*: DashOptions*/)/*: () => void*/ {
  injectStyles("dl-synth-rack", STYLES);
  const still = !o.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = hash(o.company || "Sample");
  const gradId = uid("sr-wg-");

  /* ------------------------------------------------ sample data */
  const RANGES = [{ label: "7D", n: 7 }, { label: "28D", n: 28 }, { label: "90D", n: 90 }];
  const REGIONS = ["All", "N. America", "Europe", "LatAm", "Asia-Pac"];
  const SOURCES = ["All", "Playlists", "Search", "Radio", "Profile"];
  const REGION_SHARE = [1, 0.34, 0.31, 0.2, 0.15];
  const SOURCE_SHARE = [1, 0.46, 0.18, 0.21, 0.15];
  const TRACKS = ["Glass Harbour", "Night Bus", "Saltwater Static", "Low Orbit", "Paper Moons", "Afterglow FM"];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const CABLE_COLORS = [o.accent, "#ffd23f", "#38c8ff", "#ff5c8a", "#9cff57"];
  const state = { range: 1, region: 0, source: 0, waveHover: -1, seqHover: -1 };

  function key() {
    return seed + state.range * 7919 + state.region * 104729 + state.source * 1299709;
  }
  /** Streams per day for the current range and filters. */
  function series(offset/*: number*/)/*: number[]*/ {
    const n = RANGES[state.range].n;
    const r = rng(key() + offset);
    const scale = REGION_SHARE[state.region] * SOURCE_SHARE[state.source];
    const days = walk(r, n, 52000, 6000, 260);
    return days.map((v, i) => v * scale * (1 + 0.16 * Math.sin(((i + 2) / 7) * Math.PI * 2)));
  }
  function totals() {
    const cur = series(0);
    const prev = series(17);
    const r = rng(key() + 3);
    const sum = (a/*: number[]*/) => a.reduce((x, y) => x + y, 0);
    const streams = sum(cur);
    const prevStreams = sum(prev) * (0.86 + r() * 0.1);
    const listeners = streams * (0.31 + r() * 0.04);
    const saves = streams * (0.052 + r() * 0.01);
    const followers = saves * (0.21 + r() * 0.05);
    const k = streams / prevStreams;
    return [
      { id: "streams", label: "Streams", value: streams, delta: k - 1 },
      { id: "listeners", label: "Listeners", value: listeners, delta: k * (0.97 + r() * 0.05) - 1 },
      { id: "saves", label: "Saves", value: saves, delta: k * (0.95 + r() * 0.12) - 1 },
      { id: "followers", label: "New followers", value: followers, delta: k * (0.9 + r() * 0.2) - 1 },
    ];
  }
  function tracks() {
    const r = rng(key() + 11);
    const total = totals()[0].value;
    let left = 1;
    return TRACKS.map((name, i) => {
      const share = i === TRACKS.length - 1 ? left * 0.4 : left * (0.24 + r() * 0.16);
      left -= share;
      return { name, streams: total * share, saves: total * share * (0.04 + r() * 0.04), skip: 0.12 + r() * 0.2 };
    }).sort((a, b) => b.streams - a.streams);
  }
  /** Listening intensity by weekday and hour, 0..1. */
  function grid()/*: number[]*/ {
    const r = rng(key() + 29);
    const out/*: number[]*/ = [];
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        const evening = Math.exp(-Math.pow((h - 20.5) / 3.2, 2));
        const commute = 0.55 * Math.exp(-Math.pow((h - 8) / 1.6, 2)) * (d < 5 ? 1 : 0.3);
        const night = d >= 4 ? 0.45 * Math.exp(-Math.pow((h - 23.5) / 2.2, 2)) : 0;
        out.push(Math.min(1, 0.06 + evening * (d >= 4 ? 1 : 0.8) + commute + night + r() * 0.12));
      }
    }
    return out;
  }
  function ago(i/*: number*/, n/*: number*/)/*: string*/ {
    const d = n - 1 - i;
    return d === 0 ? "Today" : d === 1 ? "Yesterday" : d + " days ago";
  }

  /* ------------------------------------------------ shell */
  const screws = '<i class="sr-screw tl"></i><i class="sr-screw tr" style="--r:-20deg"></i><i class="sr-screw bl" style="--r:70deg"></i><i class="sr-screw br" style="--r:10deg"></i>';
  const jack = (id/*: string*/, label/*: string*/) => '<span class="sr-jack"><i data-jack="' + id + '"></i>' + label + "</span>";
  const NAV = [["scope", "Overview"], ["mixer", "Tracks"], ["seq", "Audience"], ["filter", "Sources"]];
  root.innerHTML =
    '<div class="sr-host"><div class="sr" data-theme="' + o.theme + '" data-density="' + o.density + '"' + (still ? " data-still" : "") + ' style="--acc:' + o.accent + '">' +
    '<div class="sr-rack" data-rack><div class="sr-rail"></div>' +
    '<header class="sr-mod sr-head">' + screws +
    '<div class="sr-brand"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 16c3 0 3-7 6-7s3 14 6 14 3-10 5-10 2 3 5 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><div><h1>' + esc(o.company) + '</h1><p>Creator dashboard, sample artist Nova Kestrel</p></div></div>' +
    '<nav class="sr-nav" aria-label="Modules">' + NAV.map((n, i) => '<button type="button" class="sr-push" data-goto="' + n[0] + '"' + (i === 0 ? ' aria-current="true"' : "") + "><i></i>" + n[1] + "</button>").join("") + "</nav>" +
    '<div class="sr-switch" role="group" aria-label="Date range"><span>Range</span>' + RANGES.map((r, i) => '<button type="button" class="sr-pos" data-range="' + i + '" aria-pressed="' + (i === state.range) + '">' + r.label + "</button>").join("") + "</div></header>" +
    '<div class="sr-rail"></div><div class="sr-row sr-rowA">' +
    ["streams", "listeners", "saves", "followers"].map((id) => '<section class="sr-mod sr-kpi" data-kpi="' + id + '">' + screws + '<h2 class="sr-label" data-kl></h2><div class="sr-led"><s aria-hidden="true">8.88M</s><b class="sr-num" data-kv></b></div><div class="sr-delta"><span>vs prev.</span><b class="sr-num" data-kd></b></div><div class="sr-meter" data-km aria-hidden="true"></div><div class="sr-jacks">' + jack(id, "OUT") + "</div></section>").join("") +
    '<section class="sr-mod sr-scope" data-panel="scope">' + screws + '<div class="sr-scope-head"><h2 class="sr-label">Streams scope</h2><span data-scope-sub></span><b>One bar per day, height is streams</b></div><div class="sr-screen sr-plot" data-wave role="img"></div><div class="sr-jacks">' + jack("in1", "IN 1") + jack("in2", "IN 2") + "</div></section></div>" +
    '<div class="sr-rail"></div><div class="sr-row sr-rowB">' +
    '<section class="sr-mod" data-panel="filter">' + screws + '<h2 class="sr-label">Filter<small>turn to filter every module</small></h2><div class="sr-knobs">' +
    knob("region", "Region", REGIONS) + knob("source", "Source", SOURCES) + '</div><div class="sr-jacks sr-filter-out">' + jack("fout", "OUT") + "</div></section>" +
    '<section class="sr-mod" data-panel="mixer">' + screws + '<div class="sr-jacks" style="margin:0 0 6px">' + jack("min", "IN") + '</div><h2 class="sr-label">Track mixer<small>fader height is share of streams</small></h2><div class="sr-mixer" data-mixer></div></section>' +
    '<section class="sr-mod sr-seqmod" data-panel="seq">' + screws + '<div class="sr-scope-head"><h2 class="sr-label">Listening sequencer</h2><span>weekday by hour, brighter is more listening</span></div><div class="sr-screen sr-seq sr-plot" data-seq role="img"></div><div class="sr-jacks">' + jack("sin", "IN") + "</div></section></div>" +
    '<div class="sr-rail"></div><svg class="sr-cables" data-cables aria-hidden="true"></svg></div>' +
    '<p class="sr-foot">Sample data for a fictional label and artist.</p>' +
    '<div class="sr-tip" role="tooltip" hidden></div><div class="sr-sr" data-live aria-live="polite"></div></div></div>';

  function knob(id/*: string*/, label/*: string*/, opts/*: string[]*/)/*: string*/ {
    const n = opts.length;
    let marks = "";
    opts.forEach((t, i) => {
      const a = ((-135 + (270 * i) / (n - 1)) * Math.PI) / 180;
      marks += '<em data-mark="' + id + "-" + i + '" style="left:' + (59 + Math.sin(a) * 50).toFixed(1) + "px;top:" + (52 - Math.cos(a) * 42).toFixed(1) + 'px">' + t + "</em>";
    });
    return '<div class="sr-knob-wrap"><div class="sr-dial">' + marks + '<button type="button" class="sr-knob" role="slider" data-knob="' + id + '" aria-label="' + label + '" aria-valuemin="0" aria-valuemax="' + (n - 1) + '" aria-valuenow="0" aria-valuetext="' + opts[0] + '"></button></div><span>' + label + "</span></div>";
  }

  const host = q(root, ".sr");
  const rack = q(root, "[data-rack]");
  const tip = q(root, ".sr-tip");
  const waveEl = q(root, "[data-wave]");
  const seqEl = q(root, "[data-seq]");
  const cablesEl = q(root, "[data-cables]");

  /* ------------------------------------------------ KPI modules */
  function renderKpis() {
    totals().forEach((k) => {
      const m = q(root, '[data-kpi="' + k.id + '"]');
      q(m, "[data-kl]").textContent = k.label;
      q(m, "[data-kv]").textContent = fmt(k.value, 2);
      q(m, "[data-kd]").textContent = signed(k.delta);
      const lit = Math.max(1, Math.min(12, Math.round(6 + k.delta * 30)));
      let segs = "";
      for (let i = 0; i < 12; i++) segs += '<i class="' + (i < lit ? "on" : "") + (i >= 10 && i < lit ? " hot" : "") + '"></i>';
      q(m, "[data-km]").innerHTML = segs;
      m.setAttribute("aria-label", k.label + " " + fmt(k.value, 2) + ", " + signed(k.delta) + " against the previous period");
    });
  }

  /* ------------------------------------------------ waveform scope */
  let waveGeom = { w: 1, h: 1, n: 1, bw: 1 };
  function renderWave() {
    const data = series(0);
    const [w, h] = size(waveEl);
    const n = data.length;
    const padL = 40;
    const bw = (w - padL - 10) / n;
    waveGeom = { w, h, n, bw };
    const max = Math.max(...data) * 1.08;
    const mid = h / 2;
    const amp = h / 2 - 14;
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.accent + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + o.accent + '" stop-opacity=".35"/><stop offset="1" stop-color="' + o.accent + '" stop-opacity=".95"/></linearGradient></defs>';
    [0.5, 1].forEach((f) => {
      s += '<line class="sr-gl" x1="' + padL + '" x2="' + (w - 6) + '" y1="' + (mid - amp * f) + '" y2="' + (mid - amp * f) + '"/><line class="sr-gl" x1="' + padL + '" x2="' + (w - 6) + '" y1="' + (mid + amp * f) + '" y2="' + (mid + amp * f) + '"/>';
      s += '<text class="sr-ax" x="' + (padL - 6) + '" y="' + (mid - amp * f + 3) + '" text-anchor="end">' + fmt(max * f, 0) + "</text>";
    });
    s += '<line class="sr-gl" x1="' + padL + '" x2="' + (w - 6) + '" y1="' + mid + '" y2="' + mid + '" style="stroke-opacity:2"/>';
    let d = "";
    const top/*: number[][]*/ = [];
    data.forEach((v, i) => {
      const x = padL + i * bw + bw / 2;
      const a = Math.max(1.5, (v / max) * amp);
      const half = Math.max(0.6, Math.min(bw / 2 - (bw > 5 ? 1 : 0.2), 7));
      d += "M" + (x - half).toFixed(1) + " " + (mid - a).toFixed(1) + "h" + (half * 2).toFixed(1) + "v" + (a * 2).toFixed(1) + "h" + (-half * 2).toFixed(1) + "Z";
      top.push([x, mid - a]);
    });
    s += '<path fill="url(#' + gradId + ')" d="' + d + '"/><path class="sr-wave-line" d="' + smooth(top) + '"/>';
    const lab = n <= 7 ? 1 : n <= 28 ? 7 : 15;
    for (let i = n - 1; i >= 0; i -= lab) s += '<text class="sr-ax" x="' + (padL + i * bw + bw / 2) + '" y="' + (h - 3) + '" text-anchor="middle">' + (i === n - 1 ? "Today" : "-" + (n - 1 - i) + "d") + "</text>";
    if (state.waveHover >= 0) s += '<line class="sr-hair" x1="' + top[state.waveHover][0] + '" x2="' + top[state.waveHover][0] + '" y1="6" y2="' + (h - 14) + '"/>';
    waveEl.innerHTML = s + "</svg>";
    const total = data.reduce((a, b) => a + b, 0);
    waveEl.setAttribute("aria-label", "Streams per day for the last " + n + " days, " + fmt(total) + " in total. Arrow keys read each day.");
    q(root, "[data-scope-sub]").textContent = REGIONS[state.region] + ", " + SOURCES[state.source] + ", last " + RANGES[state.range].label;
  }
  function waveTip(i/*: number*/, kb/*: boolean*/) {
    state.waveHover = i;
    renderWave();
    const data = series(0);
    const v = data[i];
    const prev = i > 0 ? data[i - 1] : v;
    const x = 40 + i * waveGeom.bw + waveGeom.bw / 2;
    showTip(host, tip, waveEl, x, waveGeom.h / 2 - (v / (Math.max(...data) * 1.08)) * (waveGeom.h / 2 - 14),
      "<strong>" + ago(i, data.length) + "</strong><div><span>Streams</span><b>" + fmt(v) + "</b></div><div><span>Day on day</span><b>" + signed(v / prev - 1) + "</b></div>");
    if (kb) announce(host, ago(i, data.length) + ", " + Math.round(v) + " streams");
  }
  scrub(waveEl, () => RANGES[state.range].n, (fx) => Math.floor(((fx * waveGeom.w - 40) / (waveGeom.w - 50)) * waveGeom.n), waveTip, () => {
    state.waveHover = -1;
    hideTip(tip);
    renderWave();
  });

  /* ------------------------------------------------ mixer */
  function renderMixer() {
    const list = tracks();
    const top = list[0].streams;
    const total = list.reduce((a, t) => a + t.streams, 0);
    q(root, "[data-mixer]").innerHTML = list.map((t, i) => {
      const pos = 1 - (t.streams / top) * 0.86;
      let ticks = "";
      for (let k = 0; k <= 8; k++) ticks += '<i class="sr-tick" style="top:' + (4 + k * 11.5) + '%"></i>';
      return '<button type="button" class="sr-ch" data-track="' + i + '" aria-label="' + t.name + ", " + fmt(t.streams) + " streams, " + pct(t.streams / total, 0) + ' of total"><span class="sr-slot">' + ticks + '<i class="sr-cap" style="top:calc(8px + (100% - 16px) * ' + pos.toFixed(3) + ')"></i><i class="sr-vu" data-vu style="height:' + ((t.streams / top) * 80).toFixed(0) + '%"></i></span><b>' + t.name + '</b><span class="sr-num">' + fmt(t.streams) + "</span></button>";
    }).join("");
  }
  function mixerTip(btn/*: HTMLElement*/) {
    const t = tracks()[Number(btn.dataset.track)];
    const slot = q(btn, ".sr-slot");
    showTip(host, tip, slot, 18, 10, "<strong>" + t.name + "</strong><div><span>Streams</span><b>" + fmt(t.streams) + "</b></div><div><span>Saves</span><b>" + fmt(t.saves) + "</b></div><div><span>Skip rate</span><b>" + pct(t.skip, 0) + "</b></div>");
  }

  /* ------------------------------------------------ sequencer heatmap */
  let seqGeom = { x0: 34, y0: 6, cw: 1, ch: 1 };
  let playCol = -1;
  function renderSeq() {
    const g = grid();
    const [w, h] = size(seqEl);
    const x0 = 34;
    const y0 = 6;
    const cw = (w - x0 - 8) / 24;
    const ch = (h - y0 - 18) / 7;
    seqGeom = { x0, y0, cw, ch };
    let s = '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">';
    if (playCol >= 0) s += '<rect class="sr-play" data-play x="' + (x0 + playCol * cw) + '" y="' + y0 + '" width="' + cw + '" height="' + ch * 7 + '"/>';
    for (let d = 0; d < 7; d++) {
      s += '<text class="sr-ax" x="' + (x0 - 6) + '" y="' + (y0 + d * ch + ch / 2 + 3) + '" text-anchor="end">' + DAYS[d] + "</text>";
      for (let hr = 0; hr < 24; hr++) {
        const v = g[d * 24 + hr];
        const x = x0 + hr * cw + 1;
        const y = y0 + d * ch + 1;
        s += '<rect class="sr-cell-bg" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (ch - 2).toFixed(1) + '" rx="2"/>';
        s += '<rect class="sr-cell" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw - 2).toFixed(1) + '" height="' + (ch - 2).toFixed(1) + '" rx="2" opacity="' + (0.08 + v * 0.92).toFixed(2) + '"/>';
      }
    }
    for (let hr = 0; hr < 24; hr += 3) s += '<text class="sr-ax" x="' + (x0 + hr * cw + cw / 2) + '" y="' + (h - 4) + '" text-anchor="middle">' + String(hr).padStart(2, "0") + "</text>";
    if (state.seqHover >= 0) {
      const d = Math.floor(state.seqHover / 24);
      const hr = state.seqHover % 24;
      s += '<rect class="sr-cur" x="' + (x0 + hr * cw + 0.5) + '" y="' + (y0 + d * ch + 0.5) + '" width="' + (cw - 1) + '" height="' + (ch - 1) + '" rx="2.5"/>';
    }
    seqEl.innerHTML = s + "</svg>";
    seqEl.setAttribute("aria-label", "Listening intensity by weekday and hour. Peak is weekday evenings. Arrow keys move through hours, up and down move through days.");
  }
  function seqTip(i/*: number*/, kb/*: boolean*/) {
    state.seqHover = i;
    renderSeq();
    const g = grid();
    const d = Math.floor(i / 24);
    const hr = i % 24;
    const label = DAYS[d] + " " + String(hr).padStart(2, "0") + ":00";
    const share = g[i] / g.reduce((a, b) => a + b, 0);
    showTip(host, tip, seqEl, seqGeom.x0 + (hr + 0.5) * seqGeom.cw, seqGeom.y0 + d * seqGeom.ch, "<strong>" + label + "</strong><div><span>Intensity</span><b>" + pct(g[i], 0) + "</b></div><div><span>Share of week</span><b>" + pct(share, 2) + "</b></div>");
    if (kb) announce(host, label + ", intensity " + pct(g[i], 0));
  }
  scrub(seqEl, () => 168, (fx, fy) => {
    const [w, h] = size(seqEl);
    const hr = Math.max(0, Math.min(23, Math.floor((fx * w - seqGeom.x0) / seqGeom.cw)));
    const d = Math.max(0, Math.min(6, Math.floor((fy * h - seqGeom.y0) / seqGeom.ch)));
    return d * 24 + hr;
  }, seqTip, () => {
    state.seqHover = -1;
    hideTip(tip);
    renderSeq();
  });
  seqEl.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const cur = state.seqHover < 0 ? 0 : state.seqHover;
    seqTip(Math.max(0, Math.min(167, cur + (e.key === "ArrowDown" ? 24 : -24))), true);
  }, true);

  /* ------------------------------------------------ patch cables */
  const CABLES = [["streams", "in1"], ["listeners", "in2"], ["saves", "min"], ["fout", "sin"], ["followers", "in1"]];
  let paths/*: SVGPathElement[]*/ = [];
  function renderCables() {
    const s = scaleOf(rack);
    const rr = rack.getBoundingClientRect();
    const at = (id/*: string*/) => {
      const r = q(root, '[data-jack="' + id + '"]').getBoundingClientRect();
      return [(r.left - rr.left + r.width / 2) / s, (r.top - rr.top + r.height / 2) / s];
    };
    let svg = "";
    CABLES.forEach((c, i) => {
      const a = at(c[0]);
      const b = at(c[1]);
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const sag = Math.min(70, 22 + dist * 0.12);
      const lowest = Math.max(a[1], b[1]) + sag;
      const d = "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "C" + (a[0] + (b[0] - a[0]) * 0.2).toFixed(1) + " " + lowest.toFixed(1) + " " + (b[0] - (b[0] - a[0]) * 0.2).toFixed(1) + " " + lowest.toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
      const col = CABLE_COLORS[i % CABLE_COLORS.length];
      svg += '<path class="sr-cable-shadow" d="' + d + '"/><path class="sr-cable" data-cable="' + i + '" d="' + d + '" stroke="' + col + '"/><path class="sr-cable-hi" d="' + d + '"/>';
      [a, b].forEach((p) => {
        svg += '<circle class="sr-plug" cx="' + p[0] + '" cy="' + p[1] + '" r="7.5" fill="' + col + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="rgba(0,0,0,.45)"/>';
      });
      svg += '<circle class="sr-pulse" data-pulse="' + i + '" r="2.6" opacity="0"/>';
    });
    cablesEl.innerHTML = svg;
    paths = qa(cablesEl, "[data-cable]")/*as unknown as SVGPathElement[]*/;
  }
  let burst = 0;
  function animateCables(time/*: number*/) {
    paths.forEach((p, i) => {
      const dot = cablesEl.querySelector('[data-pulse="' + i + '"]');
      if (!dot) return;
      const len = p.getTotalLength();
      const u = (time * (0.32 + burst * 0.8) + i * 0.27) % 1;
      const pt = p.getPointAtLength(u * len);
      dot.setAttribute("cx", pt.x.toFixed(1));
      dot.setAttribute("cy", pt.y.toFixed(1));
      dot.setAttribute("opacity", (Math.sin(u * Math.PI) * (0.75 + burst * 0.25)).toFixed(2));
    });
  }

  /* ------------------------------------------------ knobs */
  function setKnob(id/*: string*/, v/*: number*/, announceIt/*: boolean*/) {
    const opts = id === "region" ? REGIONS : SOURCES;
    const n = opts.length;
    v = (v + n) % n;
    if (id === "region") state.region = v;
    else state.source = v;
    const k = q(root, '[data-knob="' + id + '"]');
    k.style.setProperty("--a", (-135 + (270 * v) / (n - 1)) + "deg");
    k.setAttribute("aria-valuenow", String(v));
    k.setAttribute("aria-valuetext", opts[v]);
    qa(root, '[data-mark^="' + id + '-"]').forEach((m, i) => m.classList.toggle("on", i === v));
    if (announceIt) {
      burst = 1;
      renderAll();
      announce(host, opts[v] + " selected. All modules now show " + REGIONS[state.region] + ", " + SOURCES[state.source] + ".");
    }
  }
  qa(root, "[data-knob]").forEach((k) => {
    const id = k.dataset.knob || "region";
    let startY = 0;
    let startV = 0;
    let dragged = false;
    k.addEventListener("keydown", (e) => {
      const cur = id === "region" ? state.region : state.source;
      const max = (id === "region" ? REGIONS : SOURCES).length - 1;
      let v = -1;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") v = Math.min(max, cur + 1);
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") v = Math.max(0, cur - 1);
      if (e.key === "Home") v = 0;
      if (e.key === "End") v = max;
      if (v >= 0) {
        e.preventDefault();
        if (v !== cur) setKnob(id, v, true);
      }
    });
    k.addEventListener("pointerdown", (e) => {
      startY = e.clientY;
      startV = id === "region" ? state.region : state.source;
      dragged = false;
      k.setPointerCapture(e.pointerId);
    });
    k.addEventListener("pointermove", (e) => {
      if (!k.hasPointerCapture(e.pointerId)) return;
      const max = (id === "region" ? REGIONS : SOURCES).length - 1;
      const v = Math.max(0, Math.min(max, startV + Math.round((startY - e.clientY) / 22)));
      if (Math.abs(startY - e.clientY) > 4) dragged = true;
      if (v !== (id === "region" ? state.region : state.source)) setKnob(id, v, true);
    });
    k.addEventListener("click", () => {
      if (dragged) return;
      setKnob(id, (id === "region" ? state.region : state.source) + 1, true);
    });
  });

  /* ------------------------------------------------ wiring */
  function renderAll() {
    renderKpis();
    renderWave();
    renderMixer();
    renderSeq();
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
      burst = 1;
      renderAll();
      announce(host, "Showing the last " + RANGES[state.range].label);
    }
  }
  function onOver(e/*: Event*/) {
    const ch = (e.target/*as HTMLElement*/).closest("[data-track]")/*as HTMLElement | null*/;
    if (ch) mixerTip(ch);
  }
  function onOut(e/*: Event*/) {
    if ((e.target/*as HTMLElement*/).closest("[data-track]")) hideTip(tip);
  }
  host.addEventListener("click", onClick);
  host.addEventListener("pointerover", onOver);
  host.addEventListener("focusin", onOver);
  host.addEventListener("pointerout", onOut);
  host.addEventListener("focusout", onOut);

  setKnob("region", 0, false);
  setKnob("source", 0, false);
  renderAll();
  renderCables();
  const stopResize = onResize(host, () => {
    renderWave();
    renderSeq();
    renderCables();
  });

  let demoAt = 1;
  let demoIdx = 0;
  const stopTicker = startTicker(host, !still, (time, dt) => {
    burst = Math.max(0, burst - dt * 0.8);
    animateCables(time);
    const col = Math.floor(time * 4) % 24;
    if (col !== playCol) {
      playCol = col;
      const pl = seqEl.querySelector("[data-play]");
      if (pl) pl.setAttribute("x", String(seqGeom.x0 + col * seqGeom.cw));
      else renderSeq();
    }
    qa(root, "[data-vu]").forEach((v, i) => {
      v.style.transform = "scaleY(" + (0.75 + 0.25 * Math.abs(Math.sin(time * (3 + i) + i))).toFixed(3) + ")";
      v.style.transformOrigin = "bottom";
    });
    if (o.demo && time > demoAt) {
      demoAt = time + 1.5;
      demoIdx = (demoIdx + 3) % RANGES[state.range].n;
      waveTip(demoIdx, false);
    }
  });
  if (still) animateCables(0.35);
  if (o.demo && still) requestAnimationFrame(() => waveTip(18, false));

  return () => {
    stopTicker();
    stopResize();
    host.removeEventListener("click", onClick);
    host.removeEventListener("pointerover", onOver);
    host.removeEventListener("focusin", onOver);
    host.removeEventListener("pointerout", onOut);
    host.removeEventListener("focusout", onOut);
    root.innerHTML = "";
  };
}
`;

export const spec: DashSpec = {
  key: "synth-rack",
  name: "Synth rack",
  component: "SynthRack",
  engine,
  styles,
  defaults: { accent: "#ff5b2e", theme: "light", company: "Lowtide Audio", themeLabels: ["Black panel", "Cream panel"] },
  pageBg: "#cfc9bc",
  hint: "Turn the knobs (drag or arrow keys) and flip the range switch; every module re-patches.",
  card: { backdrop: "radial-gradient(110% 90% at 75% 10%, #f3ece0 0%, #d9ccb6 50%, #a8987d 100%)", focus: { x: 20, y: 76, w: 680, h: 430 } },
};

export const entry = dashEntry(spec, {
  summary: "A music-streaming creator dashboard built as a modular synth: LED readouts, a waveform scope, knob filters and live patch cables.",
  description:
    "Synth rack turns a creator analytics screen into a Eurorack case. Each headline metric is its own module with a glowing LED readout and a level meter; patch cables run from their output jacks into the streams scope and the other modules, hanging over the rack rails with real sag, and a pulse of signal travels along every cable. Turn a knob and the whole rack re-patches with a burst of signal.\n\nThe data work is real. The streams scope draws each day as a mirrored waveform bar with a crosshair readout; the track mixer shows share of streams as fader positions with saves and skip rate on hover or focus; the listening sequencer is a weekday-by-hour heatmap with a playhead stepping across it. The region and source knobs filter every module, and the range switch moves between 7, 28 and 90 days.\n\nEverything is generated from a seeded function for a fictional label and artist, so it renders identically every time until you plug in your own streaming data. Black panel and cream panel finishes, two densities and any LED colour are included.",
  tags: ["dashboard", "analytics", "music", "streaming", "creator", "synth", "svg", "skeuomorphic"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  tone: "both",
  accessibility:
    "Knobs are role=slider with aria-valuetext and respond to arrow keys, Home and End, drag and click. Faders are buttons whose names read the track, streams and share, and their tooltip also opens on focus. The scope and sequencer are focusable with a text summary; arrow keys read each day or each hour (up and down move between days) through a polite live region. Cables and screws are decorative and hidden from assistive technology.",
});
