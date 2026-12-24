import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "wall", label: "Wall colour", type: "color", default: "#e7dfd2" },
  { name: "board", label: "Board colour", type: "color", default: "#17181b" },
  { name: "flapInk", label: "Flap lettering", type: "color", default: "#f3eee3" },
  { name: "signal", label: "Signal colour", type: "color", default: "#f2b200" },
  { name: "headline", label: "Headline", type: "text", default: "Ship every release on time", maxLength: 44 },
  { name: "cta", label: "Primary button", type: "text", default: "Board the beta", maxLength: 24 },
  { name: "cta2", label: "Secondary link", type: "text", default: "Read the timetable", maxLength: 28 },
  { name: "speed", label: "Flap speed", type: "range", min: 0.4, max: 2, step: 0.1, default: 1 },
];

const ROWS: [string, string, string, string][] = [
  ["09:40", "Auto rollback", "2", "On time"],
  ["09:52", "Preview builds", "4", "Boarding"],
  ["10:05", "Canary deploys", "1", "On time"],
  ["10:18", "Release notes", "3", "Delayed"],
];

const R = ".dl-departure";

const css = `
${R} {
  --wall: #e7dfd2;
  --board: #17181b;
  --flap-ink: #f3eee3;
  --signal: #f2b200;
  --ink: color-mix(in oklab, var(--wall) 12%, #17150f);
  --muted: color-mix(in oklab, var(--wall) 45%, #3c372e);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, min(100svh, 880px));
  display: flex;
  color: var(--ink);
  font-family: ${FONT.sans};
  background:
    radial-gradient(70% 55% at 50% -8%, color-mix(in oklab, var(--wall) 60%, #fff8e8), transparent 70%),
    linear-gradient(180deg, var(--wall), color-mix(in oklab, var(--wall) 82%, #6b5d48));
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R}::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: .5;
  mix-blend-mode: multiply;
  background:
    repeating-linear-gradient(180deg, transparent 0 calc(25% - 1px), color-mix(in oklab, var(--wall) 75%, #8a7b65) calc(25% - 1px) 25%),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.012 .09' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .5  0 0 0 0 .42  0 0 0 .5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}
${R}::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: .05;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>");
}
${R} .in { position: relative; width: 100%; display: flex; flex-direction: column; padding: clamp(16px, 2.4cqi, 28px) clamp(18px, 4cqi, 56px) clamp(24px, 4cqi, 48px); }
${R} .nav { display: flex; align-items: center; gap: 28px; position: relative; z-index: 3; }
${R} .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font: 700 17px/1 ${FONT.display}; letter-spacing: -.02em; }
${R} .mark { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; background: var(--board); color: var(--signal); font: 800 15px/1 ${FONT.display}; box-shadow: inset 0 -2px 0 #0006; }
${R} .links { display: flex; gap: 26px; margin: 0 0 0 auto; padding: 0; list-style: none; }
${R} .links a { color: var(--muted); text-decoration: none; font-size: 14px; transition: color .2s; }
${R} .links a:hover { color: var(--ink); }
${R} .signin { font-size: 14px; color: var(--ink); text-decoration: none; padding: 9px 14px; border-radius: 999px; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 22%, transparent); }
${R} .menu { display: none; margin-left: auto; font: 500 14px/1 ${FONT.sans}; color: var(--ink); background: none; border: 0; padding: 9px 14px; border-radius: 999px; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 22%, transparent); cursor: pointer; }
${R} .hang { position: relative; margin-top: clamp(26px, 4.5cqi, 56px); }
${R} .rod { position: absolute; top: calc(-1 * clamp(26px, 4.5cqi, 56px) + 6px); width: 6px; height: calc(clamp(26px, 4.5cqi, 56px) - 2px); background: linear-gradient(90deg, #6d6a64, #d6d2ca 45%, #57544f); border-radius: 3px; z-index: -1; }
${R} .rod.l { left: 18%; } ${R} .rod.r { right: 18%; }
${R} .rod::before { content: ""; position: absolute; left: -5px; top: -4px; width: 16px; height: 6px; border-radius: 3px; background: linear-gradient(#cfcac1, #7c776f); }
${R} .board {
  position: relative;
  padding: clamp(10px, 1.6cqi, 20px) clamp(10px, 1.8cqi, 22px) clamp(12px, 1.8cqi, 22px);
  border-radius: 10px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--board) 88%, #fff), var(--board) 12%, color-mix(in oklab, var(--board) 85%, #000));
  box-shadow:
    inset 0 0 0 1px #ffffff14,
    inset 0 2px 0 #ffffff1f,
    0 0 0 4px color-mix(in oklab, var(--board) 50%, #9b958a),
    0 0 0 5px #00000030,
    0 40px 60px -30px #2a2012aa,
    0 90px 90px -60px #2a201288;
}
${R} .head { display: flex; align-items: center; gap: 12px; color: var(--signal); font: 700 clamp(11px, 1.2cqi, 14px)/1 ${FONT.display}; letter-spacing: .02em; margin: 0 2px clamp(8px, 1.2cqi, 14px); }
${R} .head svg { width: 18px; height: 18px; }
${R} .head .lang { color: color-mix(in oklab, var(--flap-ink) 45%, var(--board)); font-weight: 500; }
${R} .head .clock { margin-left: auto; font-variant-numeric: tabular-nums; color: var(--flap-ink); }
${R} .rows { display: grid; gap: clamp(3px, .5cqi, 6px); }
${R} .line { display: flex; gap: clamp(2px, .32cqi, 4px); }
${R} .line + .line { margin-top: 0; }
${R} .gap { width: clamp(6px, 1cqi, 14px); flex: none; }
${R} .c {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  aspect-ratio: .72;
  container-type: size;
  perspective: 280px;
  border-radius: 3px;
  box-shadow: 0 1px 0 #ffffff10, 0 2px 3px #0009;
}
${R} .h {
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  overflow: hidden;
  backface-visibility: hidden;
  color: var(--flap-ink);
}
${R} .h.t, ${R} .h.ft { top: 0; border-radius: 3px 3px 0 0; transform-origin: 50% 100%; background: linear-gradient(180deg, color-mix(in oklab, var(--board) 80%, #fff 6%), color-mix(in oklab, var(--board) 92%, #fff 3%)); }
${R} .h.b, ${R} .h.fb { bottom: 0; border-radius: 0 0 3px 3px; transform-origin: 50% 0; background: linear-gradient(180deg, color-mix(in oklab, var(--board) 96%, #fff 2%), color-mix(in oklab, var(--board) 85%, #000)); }
${R} .h.b::before, ${R} .h.fb::before { content: ""; position: absolute; inset: 0 0 auto; height: 1px; background: #000; z-index: 2; }
${R} .h.ft { z-index: 3; }
${R} .h.fb { z-index: 3; transform: rotateX(90deg); }
${R} .h.ft::after, ${R} .h.fb::after { content: ""; position: absolute; inset: 0; background: #000; opacity: var(--shade, 0); }
${R} .h b {
  position: absolute;
  left: 0;
  right: 0;
  height: 200%;
  display: grid;
  place-items: center;
  font: 700 74cqh/1 ${FONT.display};
  font-stretch: 75%;
  letter-spacing: 0;
  text-transform: uppercase;
}
${R} .h.t b, ${R} .h.ft b { top: 0; }
${R} .h.b b, ${R} .h.fb b { bottom: 0; }
${R} .c::before, ${R} .c::after { content: ""; position: absolute; top: calc(50% - 2px); width: 2px; height: 4px; background: #77736b; z-index: 4; border-radius: 1px; }
${R} .c::before { left: -1px; } ${R} .c::after { right: -1px; }
${R} .table { margin-top: clamp(10px, 1.6cqi, 18px); padding-top: clamp(8px, 1.2cqi, 14px); border-top: 1px solid #ffffff12; }
${R} .table .line { max-width: 100%; }
${R} .table .c { flex: 0 0 auto; width: clamp(11px, 1.9cqi, 24px); }
${R} .table .sig .h { color: var(--signal); }
${R} .table .line[data-state="boarding"] .sig .h b { animation: dl-db-blink 1.6s steps(1) infinite; }
${R} .lamp { width: 9px; height: 9px; flex: none; align-self: center; margin-left: 6px; border-radius: 50%; background: color-mix(in oklab, var(--signal) 30%, #333); box-shadow: inset 0 1px 1px #0008; }
${R} .line[data-state="boarding"] .lamp { background: var(--signal); box-shadow: 0 0 10px var(--signal), 0 0 2px #fff inset; }
${R} .foot { display: grid; grid-template-columns: minmax(0, 1.1fr) auto; gap: 18px 40px; align-items: end; margin-top: clamp(22px, 3.4cqi, 40px); }
${R} .sub { margin: 0; max-width: 52ch; font-size: clamp(15px, 1.4cqi, 17.5px); line-height: 1.6; color: var(--muted); }
${R} .sub strong { color: var(--ink); font-weight: 600; }
${R} .ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 22px; }
${R} .cta {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 15px 20px 15px 22px;
  border-radius: 12px;
  text-decoration: none;
  color: var(--flap-ink);
  font: 600 15px/1 ${FONT.sans};
  background: linear-gradient(180deg, color-mix(in oklab, var(--board) 80%, #fff), var(--board) 55%);
  box-shadow: inset 0 1px 0 #ffffff26, 0 1px 0 #0006, 0 14px 30px -12px #2a2012;
  transition: transform .45s cubic-bezier(.3,1.6,.5,1), box-shadow .3s;
}
${R} .cta i { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 7px; background: var(--signal); color: var(--board); font-style: normal; transition: transform .5s cubic-bezier(.3,1.6,.5,1); }
${R} .cta i svg { width: 14px; height: 14px; }
${R} .cta:hover { transform: translateY(-2px); box-shadow: inset 0 1px 0 #ffffff26, 0 1px 0 #0006, 0 22px 36px -14px #2a2012; }
${R} .cta:hover i { transform: rotateX(360deg); }
${R} .ghost { color: var(--ink); font-size: 15px; text-decoration: underline; text-decoration-color: color-mix(in oklab, var(--ink) 30%, transparent); text-underline-offset: 5px; transition: text-decoration-color .2s; }
${R} .ghost:hover { text-decoration-color: var(--ink); }
${R} .hint { position: absolute; left: clamp(18px, 4cqi, 56px); bottom: 12px; margin: 0; font-size: 12px; color: var(--muted); opacity: .8; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; margin: 0; padding: 0; }
${R} :focus-visible { outline: 2px solid color-mix(in oklab, var(--signal) 70%, var(--ink)); outline-offset: 3px; }
@keyframes dl-db-blink { 0%, 60% { opacity: 1; } 61%, 100% { opacity: .25; } }
@container (max-width: 820px) {
  ${R} .links, ${R} .signin { display: none; }
  ${R} .menu { display: inline-block; }
  ${R} .nav.open .links { display: flex; position: absolute; top: 100%; right: 0; margin-top: 10px; flex-direction: column; gap: 14px; padding: 16px 20px; border-radius: 14px; background: var(--wall); box-shadow: 0 20px 40px -20px #0006, 0 0 0 1px #0001; }
  ${R} .foot { grid-template-columns: 1fr; }
}
@container (max-width: 520px) {
  ${R} .head .lang { display: none; }
  ${R} .hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .table .line .sig .h b { animation: none !important; }
  ${R} .cta, ${R} .cta i { transition: none; }
}
`;

const arrow = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }));
const train = h(
  "svg",
  { viewBox: "0 0 20 20", "aria-hidden": "true" },
  h("rect", { x: 4, y: 2, width: 12, height: 12, rx: 3, fill: "none", stroke: "currentColor", "stroke-width": 1.8 }),
  h("path", { d: "M4 9h12M7 17l-2 2M13 17l2 2M7.5 11.5h.01M12.5 11.5h.01", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round" }),
);

export const piece: Piece = {
  key: "departure-board-hero",
  component: "DepartureBoardHero",
  root: "dl-departure",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "departure-title" }),
  css,
  vars: (v) => ({
    "--wall": color(v, "wall", "#e7dfd2"),
    "--board": color(v, "board", "#17181b"),
    "--flap-ink": color(v, "flapInk", "#f3eee3"),
    "--signal": color(v, "signal", "#f2b200"),
  }),
  markup: (v) => {
    const headline = str(v, "headline", "Ship every release on time");
    return [
      h(
        "div",
        { class: "in" },
        h(
          "nav",
          { class: "nav", "aria-label": "Main" },
          h("a", { class: "brand", href: "#" }, h("span", { class: "mark", "aria-hidden": "true" }, "9"), "Platform Nine"),
          h(
            "ul",
            { class: "links", id: "departure-links" },
            ["Timetable", "Routes", "Pricing", "Changelog"].map((l) => h("li", null, h("a", { href: "#" }, l))),
          ),
          h("a", { class: "signin", href: "#" }, "Sign in"),
          h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "departure-links" }, "Menu"),
        ),
        h(
          "div",
          { class: "hang" },
          h("span", { class: "rod l", "aria-hidden": "true" }),
          h("span", { class: "rod r", "aria-hidden": "true" }),
          h(
            "div",
            { class: "board" },
            h("p", { class: "head", "aria-hidden": "true" }, train, "Departures", h("span", { class: "lang" }, "Release train, platform view"), h("span", { class: "clock" }, "09:38")),
            h("h1", { id: "departure-title", class: "sr" }, headline),
            h("div", { class: "rows", "data-text": headline, "aria-hidden": "true" }),
            h("div", { class: "table", "aria-hidden": "true" }),
            h(
              "ul",
              { class: "sr" },
              ROWS.map(([t, d, p, s]) => h("li", null, `${t}, ${d}, platform ${p}: ${s}`)),
            ),
          ),
        ),
        h(
          "div",
          { class: "foot" },
          h(
            "p",
            { class: "sub" },
            h("strong", null, "Platform Nine runs your releases like a timetable."),
            " Every feature gets a departure time, a platform and a status your whole team can read from across the room.",
          ),
          h(
            "div",
            { class: "ctas" },
            h("a", { class: "cta", href: "#" }, str(v, "cta", "Board the beta"), h("i", null, arrow)),
            h("a", { class: "ghost", href: "#" }, str(v, "cta2", "Read the timetable")),
          ),
        ),
        h("p", { class: "hint", "aria-hidden": "true" }, "Hover the board to shuffle a row"),
        h("p", { class: "sr", "aria-live": "polite" }),
      ),
    ];
  },
  opts: (v) => ({ speed: num(v, "speed", 1) }),
  optsType: "{ speed: number; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const SEQ = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-'&!?/,";
  const rowsEl = $(".rows");
  const tableEl = $(".table");
  const clock = $(".head .clock");
  const live = $("[aria-live]");
  const nav = $(".nav");
  const menu = $(".menu");
  on(menu, "click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  });
  const DATA = ${JSON.stringify(ROWS)};
  const STATES = ["On time", "Boarding", "Delayed", "Departed"];

  «type Cell = { el: HTMLElement; t: HTMLElement; b: HTMLElement; ft: HTMLElement; fb: HTMLElement; ftS: HTMLElement; fbS: HTMLElement; cur: number; goal: number; next: number; p: number; wait: number };»
  let cells«: Cell[]» = [];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const idx = (ch«: string») => Math.max(0, SEQ.indexOf(ch.toUpperCase()));

  const makeCell = (parent«: HTMLElement», extra«?: string») => {
    const el = document.createElement("span");
    el.className = "c" + (extra ? " " + extra : "");
    el.innerHTML = '<span class="h t"><b></b></span><span class="h b"><b></b></span><span class="h ft"><b></b></span><span class="h fb"><b></b></span>';
    parent.appendChild(el);
    const q = (s«: string») => el.querySelector(s) «as HTMLElement»;
    const c«: Cell» = { el, t: q(".t b"), b: q(".b b"), ft: q(".ft b"), fb: q(".fb b"), ftS: q(".ft"), fbS: q(".fb"), cur: 0, goal: 0, next: 0, p: -1, wait: 0 };
    cells.push(c);
    return c;
  };
  const show = (c«: Cell», ch«: number») => {
    const s = SEQ[ch];
    c.t.textContent = s;
    c.b.textContent = s;
    c.ft.textContent = s;
    c.fb.textContent = s;
  };
  const aim = (c«: Cell», ch«: string», delay«: number») => {
    c.goal = idx(ch);
    if (reduce) {
      c.cur = c.goal;
      show(c, c.cur);
      return;
    }
    if (c.cur !== c.goal && c.p < 0) c.wait = delay;
  };

  /* lay the headline into lines of whole words */
  const wrap = (text«: string», cols«: number») => {
    const out«: string[]» = [];
    let line = "";
    for (const w of text.toUpperCase().split(/\\s+/).filter(Boolean)) {
      const word = w.slice(0, cols);
      if (!line) line = word;
      else if ((line + " " + word).length <= cols) line += " " + word;
      else {
        out.push(line);
        line = word;
      }
    }
    if (line) out.push(line);
    return out.slice(0, cols < 12 ? 4 : 3);
  };

  let head«: Cell[][]» = [];
  let table«: { cells: Cell[]; line: HTMLElement; fields: number[] }[]» = [];
  let layout = "";
  let cols = 16;
  const build = () => {
    const w = root.clientWidth;
    const next = w >= 760 ? "l" : w >= 480 ? "m" : "s";
    if (next === layout) return;
    layout = next;
    cols = next === "l" ? 16 : next === "m" ? 12 : 9;
    cells = [];
    rowsEl.textContent = "";
    tableEl.textContent = "";
    const text = rowsEl.dataset.text || "";
    const lines = wrap(text, cols);
    head = lines.map(() => {
      const line = document.createElement("div");
      line.className = "line";
      rowsEl.appendChild(line);
      const row«: Cell[]» = [];
      for (let i = 0; i < cols; i++) row.push(makeCell(line));
      return row;
    });
    const destLen = next === "l" ? 15 : next === "m" ? 12 : 9;
    const fields = next === "s" ? [5, destLen] : next === "m" ? [5, destLen, 8] : [5, destLen, 2, 8];
    table = DATA.map(() => {
      const line = document.createElement("div");
      line.className = "line";
      tableEl.appendChild(line);
      const row«: Cell[]» = [];
      fields.forEach((n, f) => {
        if (f) {
          const g = document.createElement("span");
          g.className = "gap";
          line.appendChild(g);
        }
        for (let i = 0; i < n; i++) row.push(makeCell(line, f === fields.length - 1 && fields.length > 2 ? "sig" : ""));
      });
      const lamp = document.createElement("span");
      lamp.className = "lamp";
      line.appendChild(lamp);
      return { cells: row, line, fields };
    });
    for (const c of cells) show(c, 0);
    paintHead(lines, 0);
    DATA.forEach((d, r) => paintRow(r, d[3], 0.5 + r * 0.25));
  };
  const pad = (s«: string», n«: number») => (s.toUpperCase() + " ".repeat(n)).slice(0, n);
  const paintHead = (lines«: string[]», base«: number») => {
    head.forEach((row, r) => {
      const text = lines[r] || "";
      row.forEach((c, i) => aim(c, text[i] || " ", base + r * 0.16 + i * 0.035 + rand() * 0.12));
    });
  };
  const paintRow = (r«: number», state«: string», base«: number») => {
    const t = table[r];
    if (!t) return;
    const d = DATA[r];
    const parts = [d[0], d[1], d[2], state];
    const shown = t.fields.length === 2 ? [parts[0], parts[1]] : t.fields.length === 3 ? [parts[0], parts[1], parts[3]] : parts;
    let k = 0;
    shown.forEach((txt, f) => {
      const s = pad(txt, t.fields[f]);
      for (let i = 0; i < s.length; i++) aim(t.cells[k++], s[i], base + k * 0.02 + rand() * 0.08);
    });
    t.line.dataset.state = state.toLowerCase();
  };

  build();
  const ro = new ResizeObserver(() => build());
  ro.observe(root);
  cleanups.push(() => ro.disconnect());

  /* clock in the board header */
  let mins = 9 * 60 + 38;
  const tickClock = () => {
    clock.textContent = String(Math.floor(mins / 60) % 24).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
  };
  tickClock();

  /* hover a row to shuffle it */
  const shuffle = (r«: number») => {
    const t = table[r];
    if (!t || reduce) return;
    t.cells.forEach((c, i) => {
      if (c.p >= 0) return;
      c.cur = (c.goal + 1 + Math.floor(rand() * 6)) % SEQ.length;
      show(c, c.cur);
      c.wait = i * 0.015;
    });
  };
  on(tableEl.parentElement«!», "pointermove", (e«: PointerEvent») => {
    const target = (e.target «as HTMLElement»).closest(".table .line");
    if (!target) return;
    const r = table.findIndex((t) => t.line === target);
    if (r >= 0 && (target «as HTMLElement»).dataset.hot !== "1") {
      (target «as HTMLElement»).dataset.hot = "1";
      shuffle(r);
      setTimeout(() => {
        (target «as HTMLElement»).dataset.hot = "";
      }, 1400);
    }
  });

  if (reduce) return () => cleanups.forEach((f) => f());

  /* flap physics: the top leaf falls under gravity, the bottom leaf lands and bounces */
  let lastStatus = 0, lastDemo = 0, alt = false;
  loop((time, dt) => {
    const dur = 0.11 / Math.max(0.2, o.speed);
    for (const c of cells) {
      if (c.p < 0) {
        if (c.cur === c.goal) continue;
        c.wait -= dt;
        if (c.wait > 0) continue;
        c.next = (c.cur + 1) % SEQ.length;
        c.t.textContent = SEQ[c.next];
        c.ft.textContent = SEQ[c.cur];
        c.fb.textContent = SEQ[c.next];
        c.b.textContent = SEQ[c.cur];
        c.p = 0;
      }
      c.p += dt / dur;
      const p = Math.min(1, c.p);
      if (p < 0.5) {
        const a = Math.pow(p / 0.5, 2);
        c.ftS.style.transform = "rotateX(" + (-90 * a).toFixed(1) + "deg)";
        c.ftS.style.setProperty("--shade", (a * 0.55).toFixed(2));
        c.fbS.style.transform = "rotateX(90deg)";
      } else {
        c.ftS.style.transform = "rotateX(-90deg)";
        const q = (p - 0.5) / 0.5;
        const ang = q < 0.72 ? 90 * (1 - Math.pow(q / 0.72, 2)) : -14 * Math.sin(Math.PI * ((q - 0.72) / 0.28));
        c.fbS.style.transform = "rotateX(" + ang.toFixed(1) + "deg)";
        c.fbS.style.setProperty("--shade", (Math.max(0, ang) / 90 * 0.5).toFixed(2));
      }
      if (c.p >= 1) {
        c.cur = c.next;
        show(c, c.cur);
        c.ftS.style.transform = "";
        c.fbS.style.transform = "rotateX(90deg)";
        c.ftS.style.setProperty("--shade", "0");
        c.p = -1;
        c.wait = 0.012 + rand() * 0.03;
      }
    }
    /* a status changes now and then, like a real board */
    if (time - lastStatus > (o.demo ? 5 : 7)) {
      lastStatus = time;
      mins += 1;
      tickClock();
      const r = Math.floor(rand() * DATA.length);
      const s = STATES[Math.floor(rand() * STATES.length)];
      paintRow(r, s, 0);
      live.textContent = DATA[r][1] + ": " + s;
    }
    if (o.demo && time - lastDemo > 9) {
      lastDemo = time;
      alt = !alt;
      paintHead(alt ? wrap("Now boarding version 2.4", cols) : wrap(rowsEl.dataset.text || "", cols), 0);
    }
  });
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200 },
};

export const entry = sectionEntry(piece, {
  name: "Departure board hero",
  group: "hero",
  summary: "A split-flap station board, hung on a travertine wall, clatters your headline into place letter by letter.",
  description:
    "Departure board is a complete hero for any product that runs on schedules: release trains, logistics, bookings, launches. A real split-flap board hangs from steel rods on a lit stone wall, and your headline flips into place one character at a time, with every column running through the alphabet on its own timing so the whole board clatters like the real thing.\n\nEach leaf is two halves. The top half falls under gravity and darkens as it turns away from the light, the bottom half lands and bounces before it settles. Below the headline, the departures list your features with a time, a platform and a status; statuses change on their own every few seconds, and hovering a row shuffles it.\n\nWall, board, lettering and signal colours are all yours, as are the headline and both calls to action. The board re-lays itself into fewer columns on narrow containers.",
  controls,
  accessibility:
    "The headline is a real h1 (visually hidden) with the flap board marked aria-hidden, and the departures are also listed as plain text for screen readers. Status changes are announced in a polite live region. The navigation collapses into a Menu button with aria-expanded. With reduced motion the board shows its final text with no flipping or blinking.",
  tags: ["hero", "split-flap", "departure board", "typography", "travel", "landing page"],
  tier: "premium",
  price: { amountMinor: 3400, currency: "USD" },
  tone: "light",
  featured: true,
});
