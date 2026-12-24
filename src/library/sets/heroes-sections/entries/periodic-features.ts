import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

type Cat = "speed" | "base" | "data" | "team" | "safe" | "calm";

const CATS: { id: Cat; name: string; group: string }[] = [
  { id: "speed", name: "Speed", group: "alkali" },
  { id: "base", name: "Foundations", group: "alkaline earth" },
  { id: "data", name: "Insight", group: "metalloid" },
  { id: "team", name: "Teamwork", group: "nonmetal" },
  { id: "safe", name: "Security", group: "halogen" },
  { id: "calm", name: "Reliability", group: "noble gas" },
];

/** col is the real periodic-table column; only 1, 2 and 13–18 are used, like the first three periods. */
const ELEMENTS: { n: number; sym: string; name: string; cat: Cat; col: number; row: number; fig: string; desc: string }[] = [
  { n: 1, sym: "Bd", name: "Builds", cat: "speed", col: 1, row: 1, fig: "41 s cold build", desc: "Incremental builds that reuse every unchanged step, on machines that are already warm when you push." },
  { n: 2, sym: "Up", name: "Uptime", cat: "calm", col: 18, row: 1, fig: "99.98% over 90 days", desc: "Health checks from twelve regions and a status page your customers can subscribe to." },
  { n: 3, sym: "Pv", name: "Previews", cat: "speed", col: 1, row: 2, fig: "1 URL per branch", desc: "Every branch gets its own live preview with a shareable link, torn down when the branch merges." },
  { n: 4, sym: "Ed", name: "Edge cache", cat: "base", col: 2, row: 2, fig: "280 cities", desc: "Static and dynamic responses cached close to your visitors, purged by tag in under a second." },
  { n: 5, sym: "Lg", name: "Logs", cat: "data", col: 13, row: 2, fig: "30 days searchable", desc: "Structured logs from every function and container, searchable as you type." },
  { n: 6, sym: "Mt", name: "Metrics", cat: "data", col: 14, row: 2, fig: "1 s resolution", desc: "Latency, errors and saturation per route, with sensible alerts already switched on." },
  { n: 7, sym: "Tr", name: "Traces", cat: "data", col: 15, row: 2, fig: "100% sampled on errors", desc: "Follow a single request across services, queues and databases, down to the slow query." },
  { n: 8, sym: "Cm", name: "Comments", cat: "team", col: 16, row: 2, fig: "Pinned to pixels", desc: "Reviewers leave comments right on the preview; they land in the pull request as threads." },
  { n: 9, sym: "Sc", name: "Secrets", cat: "safe", col: 17, row: 2, fig: "Rotated every 30 days", desc: "Encrypted environment variables, scoped per branch and rotated without a redeploy." },
  { n: 10, sym: "Rb", name: "Rollbacks", cat: "calm", col: 18, row: 2, fig: "One click, 3 s", desc: "Every deploy is immutable, so going back is instant and never needs a rebuild." },
  { n: 11, sym: "Ci", name: "Pipelines", cat: "speed", col: 1, row: 3, fig: "Parallel by default", desc: "Tests split across runners automatically, ordered so the likely failures run first." },
  { n: 12, sym: "Db", name: "Databases", cat: "base", col: 2, row: 3, fig: "Branchable Postgres", desc: "A copy of production data for every preview, masked, seeded and thrown away after merge." },
  { n: 13, sym: "Fl", name: "Flags", cat: "data", col: 13, row: 3, fig: "Per user or percent", desc: "Ship dark, release to a slice of users and watch the metrics before going to everyone." },
  { n: 14, sym: "Rv", name: "Reviews", cat: "team", col: 14, row: 3, fig: "Required approvals", desc: "Protected branches with reviewers by code owner, so nothing reaches main unseen." },
  { n: 15, sym: "So", name: "Sign-on", cat: "safe", col: 15, row: 3, fig: "SAML and OIDC", desc: "Single sign-on with automatic provisioning, so people leave the team in one place." },
  { n: 16, sym: "Au", name: "Audit log", cat: "safe", col: 16, row: 3, fig: "Kept for 1 year", desc: "Who changed what and when, exportable for the compliance review nobody enjoys." },
  { n: 17, sym: "Fw", name: "Firewall", cat: "safe", col: 17, row: 3, fig: "Rules in 300 ms", desc: "Block abusive traffic by path, country or pattern, with rules that apply worldwide almost instantly." },
  { n: 18, sym: "Fo", name: "Failover", cat: "calm", col: 18, row: 3, fig: "Two regions, hot", desc: "A second region stays warm and takes over automatically if the first one stumbles." },
];

const TRACK: Record<number, number> = { 1: 1, 2: 2, 13: 4, 14: 5, 15: 6, 16: 7, 17: 8, 18: 9 };

const PALETTES: Record<string, string[]> = {
  classic: ["#ef6f5e", "#f2a650", "#e7d35a", "#6fc58f", "#5fa8ea", "#ab88ec"],
  neon: ["#ff3d6e", "#ff9e1f", "#d7ff3a", "#2bffb0", "#2fd2ff", "#c25bff"],
  pastel: ["#f7a8a0", "#f8c99a", "#efe39d", "#a8dfbd", "#a3cdf3", "#cdb9f4"],
};

const R = ".dl-periodic";

const css = `
${R} {
  --bg: #0c0f17;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container: pt / inline-size;
  min-height: var(--dl-fill, auto);
  color: #eef1f8;
  background:
    linear-gradient(#ffffff07 1px, transparent 1px) 0 0 / 28px 28px,
    linear-gradient(90deg, #ffffff07 1px, transparent 1px) 0 0 / 28px 28px,
    radial-gradient(80% 60% at 50% 0%, color-mix(in oklab, var(--c5) 14%, transparent), transparent 70%),
    var(--bg);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .in { max-width: 1280px; margin: 0 auto; padding: clamp(36px, 6cqi, 92px) clamp(16px, 4cqi, 56px); }
${R} .head { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 20px 48px; align-items: end; margin-bottom: clamp(24px, 3.4cqi, 44px); }
${R} .kicker { margin: 0 0 14px; font-size: 14px; color: color-mix(in oklab, var(--c4) 75%, #fff); }
${R} h2 { margin: 0; font: 700 clamp(32px, 4.4cqi, 62px)/1 ${FONT.display}; letter-spacing: -.03em; text-wrap: balance; }
${R} .lede { margin: 0; color: #a5acbf; font-size: 15.5px; line-height: 1.6; max-width: 46ch; }
${R} .table { display: grid; grid-template-columns: 1fr 1fr minmax(240px, 4.4fr) repeat(6, 1fr); grid-auto-rows: auto; gap: clamp(4px, .6cqi, 8px); align-items: stretch; }
${R} .el {
  --c: var(--c1);
  grid-column: var(--col);
  grid-row: var(--row);
  position: relative;
  aspect-ratio: 1 / 1.12;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(4px, .7cqi, 9px);
  border-radius: clamp(4px, .5cqi, 8px);
  border: 1px solid color-mix(in oklab, var(--c) 45%, transparent);
  background: linear-gradient(160deg, color-mix(in oklab, var(--c) 24%, var(--bg)), color-mix(in oklab, var(--c) 10%, var(--bg)));
  color: #eef1f8;
  font: inherit;
  text-align: left;
  cursor: pointer;
  opacity: 0;
  transform: scale(.55);
  transition: opacity .5s var(--d, 0s), transform .7s cubic-bezier(.2,1.5,.4,1) var(--d, 0s), box-shadow .3s, border-color .3s, filter .3s;
}
${R}.lit .el { opacity: 1; transform: none; }
${R}.lit .el.flash { animation: dl-pt-react .9s ease-out var(--d, 0s) both; }
${R} .el:hover { border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 10px 30px -10px var(--c); }
${R} .el[aria-pressed="true"] { border-color: var(--c); background: linear-gradient(160deg, color-mix(in oklab, var(--c) 55%, var(--bg)), color-mix(in oklab, var(--c) 28%, var(--bg))); box-shadow: 0 0 0 2px var(--c), 0 12px 34px -10px var(--c); }
${R}.dim .el:not(.hl) { filter: grayscale(.9) brightness(.55); }
${R} .el .no { font: 500 clamp(9px, 1cqi, 12px)/1 ${FONT.mono}; opacity: .75; }
${R} .el .sym { align-self: center; font: 700 clamp(15px, 2.3cqi, 30px)/1 ${FONT.display}; letter-spacing: -.02em; color: color-mix(in oklab, var(--c) 55%, #fff); }
${R} .el .nm { font-size: clamp(8px, .95cqi, 11.5px); line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: .85; }
${R} .el[data-cat="speed"] { --c: var(--c1); }
${R} .el[data-cat="base"] { --c: var(--c2); }
${R} .el[data-cat="data"] { --c: var(--c3); }
${R} .el[data-cat="team"] { --c: var(--c4); }
${R} .el[data-cat="safe"] { --c: var(--c5); }
${R} .el[data-cat="calm"] { --c: var(--c6); }

${R} .legend { grid-column: 4 / 9; grid-row: 1; align-self: center; list-style: none; margin: 0; padding: 0 0 0 4px; display: flex; flex-wrap: wrap; gap: 6px; }
${R} .legend button { --c: var(--c1); display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px 6px 8px; border-radius: 999px; border: 1px solid #ffffff1c; background: #ffffff08; color: #cfd4e2; font: 500 12px/1 ${FONT.sans}; cursor: pointer; }
${R} .legend button i { width: 10px; height: 10px; border-radius: 3px; background: var(--c); }
${R} .legend button[aria-pressed="true"] { border-color: var(--c); color: #fff; background: color-mix(in oklab, var(--c) 20%, transparent); }
${R} .legend li:nth-child(2) button { --c: var(--c2); }
${R} .legend li:nth-child(3) button { --c: var(--c3); }
${R} .legend li:nth-child(4) button { --c: var(--c4); }
${R} .legend li:nth-child(5) button { --c: var(--c5); }
${R} .legend li:nth-child(6) button { --c: var(--c6); }
${R}[data-legend="0"] .legend { display: none; }

${R} .detail {
  --c: var(--c1);
  grid-column: 3;
  grid-row: 1 / 4;
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1fr);
  gap: clamp(12px, 1.6cqi, 22px);
  padding: clamp(12px, 1.6cqi, 20px);
  margin: 0 clamp(4px, .8cqi, 14px);
  border-radius: 14px;
  background: linear-gradient(160deg, #ffffff0c, #ffffff04);
  border: 1px solid #ffffff14;
  overflow: hidden;
}
${R} .detail::before { content: ""; position: absolute; inset: -40% -20% auto auto; width: 70%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in oklab, var(--c) 30%, transparent), transparent); pointer-events: none; }
${R} .big { position: relative; align-self: start; aspect-ratio: 1 / 1.1; border-radius: 10px; padding: 10px 12px; background: var(--c); color: #0b0d12; display: grid; grid-template-rows: auto 1fr auto; overflow: hidden; transform-origin: 0 0; box-shadow: 0 20px 40px -18px var(--c); }
${R} .big .no { font: 600 13px/1 ${FONT.mono}; position: relative; z-index: 1; }
${R} .big .sym { position: relative; z-index: 1; align-self: center; justify-self: center; font: 800 clamp(30px, 4.2cqi, 56px)/1 ${FONT.display}; letter-spacing: -.03em; }
${R} .big .nm { position: relative; z-index: 1; font: 600 13px/1.2 ${FONT.sans}; }
${R} .bohr { position: absolute; inset: 6%; width: 88%; height: 88%; color: #0b0d12; opacity: .5; }
${R} .bohr .sh { transform-origin: 0 0; animation: dl-pt-spin var(--t) linear infinite; }
${R} .info { position: relative; display: flex; flex-direction: column; min-width: 0; }
${R} .cat { align-self: start; display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: #cfd4e2; padding: 5px 9px 5px 7px; border-radius: 999px; background: #ffffff0d; }
${R} .cat i { width: 9px; height: 9px; border-radius: 3px; background: var(--c); }
${R} .info h3 { margin: 10px 0 4px; font: 700 clamp(18px, 2cqi, 26px)/1.1 ${FONT.display}; letter-spacing: -.02em; }
${R} .fig { margin: 0; font: 500 12.5px/1.3 ${FONT.mono}; color: color-mix(in oklab, var(--c) 60%, #fff); }
${R} .fig small { display: block; font: 400 11px/1.3 ${FONT.sans}; color: #7f879c; margin-top: 2px; }
${R} .desc { margin: 10px 0 0; font-size: clamp(12.5px, 1.15cqi, 14px); line-height: 1.5; color: #b5bccc; }
${R} .docs { margin-top: auto; padding-top: 10px; align-self: start; color: #fff; font-size: 13px; text-decoration: none; border-bottom: 1px solid color-mix(in oklab, var(--c) 70%, transparent); }
${R} .docs:hover { border-bottom-color: #fff; }
${R} :focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes dl-pt-spin { to { transform: rotate(360deg); } }
@keyframes dl-pt-react { 0% { box-shadow: 0 0 0 0 var(--c), 0 0 40px 10px var(--c); } 100% { box-shadow: 0 0 0 0 transparent, 0 0 0 0 transparent; } }
@container pt (max-width: 1000px) {
  ${R} .detail { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
  ${R} .big { width: 58%; }
  ${R} .desc { display: none; }
}
@container pt (max-width: 760px) {
  ${R} .head { grid-template-columns: 1fr; }
  ${R} .table { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  ${R} .el { grid-column: auto; grid-row: auto; }
  ${R} .detail { grid-column: 1 / -1; grid-row: 1; margin: 0 0 8px; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); grid-template-rows: auto; }
  ${R} .big { width: 100%; }
  ${R} .desc { display: block; }
  ${R} .legend { grid-column: 1 / -1; grid-row: auto; order: 99; padding: 8px 0 0; }
  ${R} .el .sym { font-size: clamp(16px, 4.6cqi, 26px); }
  ${R} .el .nm { font-size: clamp(8px, 2cqi, 11px); }
  ${R} .el .no { font-size: clamp(8px, 1.9cqi, 11px); }
}
@container pt (max-width: 420px) {
  ${R} .detail { grid-template-columns: 1fr; }
  ${R} .big { width: 62%; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .el { transition: none; opacity: 1; transform: none; }
  ${R} .bohr .sh, ${R}.lit .el.flash { animation: none; }
}
`;

export const piece: Piece = {
  key: "periodic-features",
  component: "PeriodicFeatures",
  root: "dl-periodic",
  tag: "section",
  rootAttrs: (v) => ({ "aria-labelledby": "periodic-title", "data-legend": bool(v, "legend", true) ? "1" : "0" }),
  css,
  vars: (v) => {
    const pal = PALETTES[str(v, "palette", "classic")] ?? PALETTES.classic;
    return {
      "--bg": color(v, "bg", "#0c0f17"),
      ...Object.fromEntries(pal.map((c, i) => [`--c${i + 1}`, c])),
      "--m": String(num(v, "motion", 1)),
    };
  },
  markup: (v) => {
    const sel = Math.max(1, Math.min(18, Number(str(v, "selected", "1")) || 1));
    const e = ELEMENTS[sel - 1];
    const catOf = (c: Cat) => CATS.find((x) => x.id === c)!;
    return [
      h(
        "div",
        { class: "in" },
        h(
          "div",
          { class: "head" },
          h("div", null, h("p", { class: "kicker" }, "The Elementa platform"), h("h2", { id: "periodic-title" }, str(v, "heading", "Every element of a calm release."))),
          h("p", { class: "lede" }, "Eighteen building blocks, grouped by what they do for your team. Hover or tab through the table to read about each one."),
        ),
        h(
          "div",
          { class: "table" },
          h(
            "ul",
            { class: "legend", "aria-label": "Highlight a group" },
            CATS.map((c) => h("li", null, h("button", { type: "button", "data-cat": c.id, "aria-pressed": "false" }, h("i", { "aria-hidden": "true" }), c.name))),
          ),
          h(
            "div",
            { class: "detail", id: "periodic-detail", "aria-live": "polite", style: `--c: var(--c${CATS.findIndex((c) => c.id === e.cat) + 1})` },
            h(
              "div",
              { class: "big", "aria-hidden": "true" },
              h("svg", { class: "bohr", viewBox: "-50 -50 100 100" }),
              h("span", { class: "no" }, String(e.n)),
              h("span", { class: "sym" }, e.sym),
              h("span", { class: "nm" }, e.name),
            ),
            h(
              "div",
              { class: "info" },
              h("span", { class: "cat" }, h("i", { "aria-hidden": "true" }), h("span", { class: "catname" }, `${catOf(e.cat).name}, the ${catOf(e.cat).group} group`)),
              h("h3", null, h("span", { class: "sr" }, `Element ${e.n}: `), h("span", { class: "title" }, e.name)),
              h("p", { class: "fig" }, h("span", { class: "figv" }, e.fig), h("small", null, "Sample figure")),
              h("p", { class: "desc" }, e.desc),
              h("a", { class: "docs", href: "#" }, "Read the docs"),
            ),
          ),
          ELEMENTS.map((x, i) =>
            h(
              "button",
              {
                class: "el",
                type: "button",
                "data-cat": x.cat,
                "data-n": x.n,
                "data-fig": x.fig,
                "data-desc": x.desc,
                "data-catname": `${catOf(x.cat).name}, the ${catOf(x.cat).group} group`,
                "aria-pressed": x.n === sel ? "true" : "false",
                "aria-controls": "periodic-detail",
                "aria-label": `${x.name}, element ${x.n}, ${catOf(x.cat).name}`,
                style: `--col: ${TRACK[x.col]}; --row: ${x.row}; --d: ${(i * 0.045 + (x.row - 1) * 0.08).toFixed(3)}s`,
              },
              h("span", { class: "no" }, String(x.n)),
              h("span", { class: "sym" }, x.sym),
              h("span", { class: "nm" }, x.name),
            ),
          ),
        ),
      ),
    ];
  },
  opts: (v) => ({ motion: num(v, "motion", 1), selected: Number(str(v, "selected", "1")) || 1 }),
  optsType: "{ motion: number; selected: number; demo?: boolean }",
  helpers: [],
  script: `
  const els = $$(".el");
  const detail = $(".detail");
  const big = $(".big");
  const bohr = $(".bohr");
  const legend = $$(".legend button");
  const cats = ["speed", "base", "data", "team", "safe", "calm"];
  let current = Math.max(1, Math.min(18, o.selected)) - 1;
  const timers«: number[]» = [];
  cleanups.push(() => timers.forEach((t) => clearTimeout(t)));

  /* Bohr model: electrons fill shells of 2, 8 and 8 */
  const drawBohr = (n«: number») => {
    const shells = [Math.min(n, 2), Math.min(Math.max(n - 2, 0), 8), Math.max(n - 10, 0)];
    let s = '<circle r="7" fill="currentColor"/>';
    shells.forEach((count, i) => {
      if (!count) return;
      const r = 17 + i * 12;
      const t = (9 + i * 6) / Math.max(0.2, o.motion || 0.2);
      s += '<g class="sh" style="--t:' + t.toFixed(1) + 's' + (i % 2 ? ';animation-direction:reverse' : '') + '">';
      s += '<circle r="' + r + '" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 2.5"/>';
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + i;
        s += '<circle r="2.6" fill="currentColor" cx="' + (Math.cos(a) * r).toFixed(2) + '" cy="' + (Math.sin(a) * r).toFixed(2) + '"/>';
      }
      s += "</g>";
    });
    bohr.innerHTML = s;
  };

  const show = (i«: number», from«: HTMLElement | null») => {
    const el = els[i];
    const changed = i !== current;
    current = i;
    els.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    detail.style.setProperty("--c", "var(--c" + (cats.indexOf(el.dataset.cat || "") + 1) + ")");
    const q = (s«: string») => el.querySelector(s)«!».textContent || "";
    big.querySelector(".no")«!».textContent = q(".no");
    big.querySelector(".sym")«!».textContent = q(".sym");
    big.querySelector(".nm")«!».textContent = q(".nm");
    $(".title").textContent = q(".nm");
    $("h3 .sr").textContent = "Element " + q(".no") + ": ";
    $(".catname").textContent = el.dataset.catname || "";
    $(".figv").textContent = el.dataset.fig || "";
    $(".desc").textContent = el.dataset.desc || "";
    drawBohr(i + 1);
    /* the tile grows out of the element you picked */
    if (from && changed && !reduce && o.motion > 0 && big.animate) {
      const a = from.getBoundingClientRect(), b = big.getBoundingClientRect();
      const k = root.getBoundingClientRect().width / root.offsetWidth || 1;
      big.animate(
        [
          { transform: "translate(" + ((a.left - b.left) / k).toFixed(1) + "px," + ((a.top - b.top) / k).toFixed(1) + "px) scale(" + (a.width / b.width).toFixed(3) + ")", opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 560 / Math.max(0.5, o.motion), easing: "cubic-bezier(.2,1.25,.35,1)" },
      );
    }
  };

  els.forEach((el, i) => {
    on(el, "click", () => show(i, el));
    on(el, "focus", () => show(i, el));
    on(el, "pointerenter", (e«: PointerEvent») => {
      if (e.pointerType === "mouse" && !o.demo) show(i, el);
    });
    on(el, "keydown", (e«: KeyboardEvent») => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      els[(i + step + els.length) % els.length].focus();
    });
  });

  legend.forEach((b) => on(b, "click", () => {
    const was = b.getAttribute("aria-pressed") === "true";
    legend.forEach((x) => x.setAttribute("aria-pressed", "false"));
    root.classList.toggle("dim", !was);
    els.forEach((el) => el.classList.toggle("hl", !was && el.dataset.cat === b.dataset.cat));
    if (!was) b.setAttribute("aria-pressed", "true");
  }));

  drawBohr(current + 1);

  /* the table reacts into place when it scrolls into view */
  if (reduce) {
    root.classList.add("lit");
  } else {
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      els.forEach((el) => el.classList.add("flash"));
      root.classList.add("lit");
      io.disconnect();
    }, { threshold: 0.2 });
    io.observe($(".table"));
    cleanups.push(() => io.disconnect());
  }

  if (o.demo) {
    const order = [0, 5, 8, 9, 13, 3, 16, 1];
    let n = 0;
    const tick = () => {
      const i = order[n % order.length];
      show(i, els[i]);
      n++;
      timers.push(window.setTimeout(tick, 2200));
    };
    timers.push(window.setTimeout(tick, 1600));
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200, offsetY: 150 },
};

const controls: ControlDef[] = [
  { name: "bg", label: "Background", type: "color", default: "#0c0f17" },
  {
    name: "palette",
    label: "Group colours",
    type: "select",
    options: [
      { value: "classic", label: "Classic textbook" },
      { value: "neon", label: "Neon" },
      { value: "pastel", label: "Pastel" },
    ],
    default: "classic",
  },
  { name: "heading", label: "Heading", type: "text", default: "Every element of a calm release.", maxLength: 70 },
  {
    name: "selected",
    label: "Element shown first",
    type: "select",
    options: [
      { value: "1", label: "1 Builds" },
      { value: "6", label: "6 Metrics" },
      { value: "9", label: "9 Secrets" },
      { value: "18", label: "18 Failover" },
    ],
    default: "1",
  },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "legend", label: "Show group legend", type: "toggle", default: true },
];

export const entry = sectionEntry(piece, {
  name: "Periodic table features",
  group: "section",
  summary: "Product features laid out as the first three periods of a periodic table; pick an element and it grows into a textbook tile with an orbiting Bohr model.",
  description:
    "Periodic table features gives a long feature list a structure people instantly recognise. Eighteen features sit exactly where the first three periods of the periodic table sit, each with an atomic number, a two-letter symbol, a name and a sample figure, coloured by group: speed, foundations, insight, teamwork, security and reliability.\n\nThe empty middle of the table is where the detail lives. Hover, tap or tab to an element and its tile grows out of the table into a large textbook square, with electrons orbiting in shells of two and eight, the group name, the figure and a short description. The legend highlights a whole group at once.\n\nWhen the section scrolls into view, the elements react into place in a staggered flash. Choose between classic, neon and pastel group colours, and the layout reflows to a compact six-column grid on phones.",
  controls,
  accessibility:
    "Every element is a button labelled with its name, number and group, with aria-pressed showing the one on display and aria-controls pointing at the detail panel, which is a polite live region. Arrow keys move between elements. Groups are named in the legend and in the detail panel, never shown by colour alone, and the figures are marked as sample figures. Reduced motion shows the table at rest with no orbits or flashes.",
  tags: ["features", "section", "periodic table", "grid", "science", "interactive"],
  tier: "premium",
  price: { amountMinor: 1800, currency: "USD" },
  tone: "dark",
});
