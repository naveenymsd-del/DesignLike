import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  {
    name: "time",
    label: "Time of day",
    type: "select",
    options: [
      { value: "dusk", label: "Dusk" },
      { value: "night", label: "Night" },
      { value: "dawn", label: "Dawn" },
    ],
    default: "dusk",
  },
  { name: "accent", label: "Horizon glow", type: "color", default: "#ff7a59" },
  { name: "windows", label: "Window light", type: "color", default: "#ffcf73" },
  { name: "brand", label: "Brand name", type: "text", default: "Lanternworks", maxLength: 28 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "traffic", label: "Traffic on the road", type: "toggle", default: true },
];

const COLUMNS: [string, string[]][] = [
  ["Product", ["Overview", "Sensors", "Scheduling", "Pricing", "Changelog"]],
  ["Company", ["About", "Careers", "Press", "Contact"]],
  ["Resources", ["Guides", "API docs", "Case studies", "Status"]],
  ["Legal", ["Privacy", "Terms", "Security", "Cookies"]],
];

const R = ".dl-skyline";

const css = `
${R} {
  --accent: #ff7a59;
  --win: #ffcf73;
  --fg: #f4efff;
  --muted: color-mix(in oklab, var(--fg) 62%, transparent);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: inline-size;
  min-height: var(--dl-fill, auto);
  display: flex;
  flex-direction: column;
  color: var(--fg);
  background: #06070b;
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .sky { position: absolute; inset: 0; z-index: -2; transition: background .8s; }
${R}[data-time="dusk"] .sky { background: linear-gradient(180deg, #110d2b 0%, #2a1d52 32%, #66376b 58%, color-mix(in oklab, var(--accent) 85%, #ff4f7a) 80%, color-mix(in oklab, var(--accent) 40%, #ffd08a) 96%); }
${R}[data-time="night"] .sky { background: linear-gradient(180deg, #03050d 0%, #081028 40%, #10204a 72%, color-mix(in oklab, var(--accent) 22%, #1b2f5e) 96%); }
${R}[data-time="dawn"] .sky { background: linear-gradient(180deg, #1f3158 0%, #40608f 34%, #9b8fb0 62%, color-mix(in oklab, var(--accent) 55%, #ffd6a8) 84%, #fff0d6 98%); }
${R} canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; display: block; pointer-events: none; }
${R} .top { position: relative; display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 3fr); gap: clamp(24px, 4cqi, 64px); padding: clamp(40px, 5.5cqi, 84px) clamp(18px, 4.5cqi, 64px) 12px; }
${R} .brand { display: inline-flex; align-items: center; gap: 12px; color: var(--fg); text-decoration: none; font: 700 22px/1 ${FONT.display}; letter-spacing: -.02em; }
${R} .brand svg { width: 30px; height: 30px; color: var(--win); filter: drop-shadow(0 0 10px color-mix(in oklab, var(--win) 60%, transparent)); }
${R} .tagline { margin: 16px 0 0; max-width: 30ch; font-size: 15px; line-height: 1.6; color: var(--muted); }
${R} .lamp { display: inline-flex; align-items: center; gap: 10px; margin-top: 22px; padding: 9px 14px; border-radius: 999px; font-size: 13px; color: var(--fg); background: #ffffff10; border: 1px solid #ffffff1c; backdrop-filter: blur(6px); }
${R} .lamp i { width: 8px; height: 8px; border-radius: 50%; background: var(--win); box-shadow: 0 0 10px var(--win); }
${R} .cols { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
${R} .col { position: relative; padding: 14px 16px 18px; border-radius: 14px; transition: background .35s, box-shadow .35s; }
${R} .col::after { content: ""; position: absolute; left: 50%; bottom: -14px; width: 1px; height: 14px; background: linear-gradient(var(--win), transparent); opacity: 0; transition: opacity .35s; }
${R} .col.on { background: #ffffff0d; box-shadow: inset 0 0 0 1px #ffffff1a; }
${R} .col.on::after { opacity: 1; }
${R} .col h3 { margin: 0 0 14px; font: 600 14px/1.2 ${FONT.sans}; color: var(--fg); display: flex; align-items: center; gap: 8px; }
${R} .col h3 i { width: 6px; height: 6px; border-radius: 50%; background: #ffffff40; transition: background .3s, box-shadow .3s; }
${R} .col.on h3 i { background: var(--win); box-shadow: 0 0 8px var(--win); }
${R} .col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
${R} .col a { color: var(--muted); text-decoration: none; font-size: 14.5px; transition: color .2s; }
${R} .col a:hover, ${R} .col a:focus-visible { color: var(--fg); }
${R} .city { position: relative; flex: 1; min-height: clamp(230px, 27cqi, 360px); }
${R} .bar { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 28px; padding: 18px clamp(18px, 4.5cqi, 64px) 22px; background: #06070b; border-top: 1px solid #ffffff10; font-size: 13.5px; color: #a7a3b8; }
${R} .bar p { margin: 0; }
${R} .bar nav { display: flex; gap: 22px; }
${R} .bar a { color: #a7a3b8; text-decoration: none; }
${R} .bar a:hover { color: #fff; }
${R} .up { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; }
${R} .up svg { width: 14px; height: 14px; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid var(--win); outline-offset: 3px; border-radius: 4px; }
@container (max-width: 900px) {
  ${R} .top { grid-template-columns: 1fr; }
}
@container (max-width: 560px) {
  ${R} .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  ${R} .col { padding: 12px; }
  ${R} .up { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .sky, ${R} .col, ${R} .col::after { transition: none; }
}
`;

const lantern = h(
  "svg",
  { viewBox: "0 0 32 32", "aria-hidden": "true" },
  h("path", { d: "M12 4h8M16 4v3M10 9h12l-1.5 16h-9z M9 25h14", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }),
  h("path", { d: "M16 13c2 2.2 2 4.8 0 7-2-2.2-2-4.8 0-7z", fill: "currentColor" }),
);
const up = h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M8 13V3M4 7l4-4 4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));

export const piece: Piece = {
  key: "skyline-footer",
  component: "SkylineFooter",
  root: "dl-skyline",
  tag: "footer",
  rootAttrs: (v) => ({ "data-time": str(v, "time", "dusk") }),
  css,
  vars: (v) => ({
    "--accent": color(v, "accent", "#ff7a59"),
    "--win": color(v, "windows", "#ffcf73"),
  }),
  markup: (v) => {
    const brand = str(v, "brand", "Lanternworks");
    return [
      h("div", { class: "sky", "aria-hidden": "true" }),
      h("canvas", { "aria-hidden": "true" }),
      h(
        "div",
        { class: "top" },
        h(
          "div",
          { class: "about" },
          h("a", { class: "brand", href: "#" }, lantern, brand),
          h("p", { class: "tagline" }, "Energy-aware lighting for buildings that never quite go to sleep."),
          h("p", { class: "lamp" }, h("i", { "aria-hidden": "true" }), "Hover a column to light its district"),
        ),
        h(
          "nav",
          { class: "cols", "aria-label": "Footer" },
          COLUMNS.map(([title, links], i) =>
            h("div", { class: "col", "data-i": i }, h("h3", null, h("i", { "aria-hidden": "true" }), title), h("ul", null, links.map((l) => h("li", null, h("a", { href: "#" }, l))))),
          ),
        ),
      ),
      h("div", { class: "city", "aria-hidden": "true" }),
      h(
        "div",
        { class: "bar" },
        h("p", null, `© 2026 ${brand}. Made after dark.`),
        h("nav", { "aria-label": "Legal" }, h("a", { href: "#" }, "Privacy"), h("a", { href: "#" }, "Terms"), h("a", { href: "#" }, "Accessibility")),
        h("a", { class: "up", href: "#" }, up, "Back to top"),
      ),
    ];
  },
  opts: (v) => ({
    time: str(v, "time", "dusk"),
    accent: color(v, "accent", "#ff7a59"),
    windows: color(v, "windows", "#ffcf73"),
    motion: num(v, "motion", 1),
    traffic: bool(v, "traffic", true),
  }),
  optsType: "{ time: string; accent: string; windows: string; motion: number; traffic: boolean; demo?: boolean }",
  helpers: ["loop", "fit"],
  script: `
  const cv = $("canvas") «as HTMLCanvasElement»;
  const ctx = cv.getContext("2d")«!»;
  const city = $(".city");
  const cols = $$(".col");
  const ROAD = 34;
  «type Win = { x: number; y: number; c: number; r: number; s: number; cur: number; warm: number };»
  «type Bld = { x: number; w: number; h: number; roof: number };»
  «type Car = { x: number; v: number; lane: number; len: number };»
  let W = 1, H = 1, K = 1, top = 0, base = 0, now = 0, built = "";
  let wins«: Win[]» = [], near«: Bld[]» = [], far«: Bld[]» = [], stars«: number[][]» = [];
  const cars«: Car[]» = [];
  const layer = document.createElement("canvas");
  const lg = layer.getContext("2d")«!»;
  const act = cols.map(() => ({ start: -1, end: -1, cx: 0, reach: 0 }));

  const rgb = (hex«: string») => {
    let s = hex.replace("#", "");
    if (s.length === 3) s = s.split("").map((c) => c + c).join("");
    const n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const PAL«: Record<string, { far: string; near: string; off: string; lit: number }>» = {
    dusk: { far: "#3b2a55", near: "#170f26", off: "#2a2040", lit: 0.34 },
    night: { far: "#111a38", near: "#060914", off: "#141c33", lit: 0.24 },
    dawn: { far: "#68739a", near: "#262c46", off: "#39415f", lit: 0.1 },
  };
  const pal = () => PAL[o.time] || PAL.dusk;

  /* Deterministic city: the same seed always draws the same skyline. */
  const gen = () => {
    let seed = 20261;
    const r = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const s = root.getBoundingClientRect().width / root.offsetWidth || 1;
    const rr = root.getBoundingClientRect(), cr = city.getBoundingClientRect();
    top = (cr.top - rr.top) / s;
    base = (cr.bottom - rr.top) / s - ROAD;
    const zone = base - top;
    wins = [];
    near = [];
    far = [];
    for (let x = -20; x < W + 20; ) {
      const w = 30 + r() * 70;
      far.push({ x, w, h: zone * (0.3 + r() * 0.55), roof: Math.floor(r() * 3) });
      x += w + 1;
    }
    for (let x = -12; x < W + 12; ) {
      const w = 44 + Math.floor(r() * 5) * 13;
      const lift = 1 - Math.abs(x / W - 0.6) * 0.7;
      const hh = Math.min(zone * 0.96, zone * (0.22 + r() * 0.58 * lift + (r() < 0.14 ? 0.24 : 0)));
      near.push({ x, w, h: hh, roof: Math.floor(r() * 5) });
      const cw = 10, rh = 13;
      const nc = Math.floor((w - 12) / cw), nr = Math.floor((hh - 18) / rh);
      const ox = x + (w - nc * cw) / 2 + 2;
      for (let i = 0; i < nc; i++)
        for (let j = 0; j < nr; j++) wins.push({ x: ox + i * cw, y: base - 12 - (j + 1) * rh, c: i, r: j, s: r(), cur: 0, warm: r() });
      x += w + (r() < 0.3 ? 3 + r() * 10 : 1);
    }
    stars = [];
    for (let i = 0; i < 140; i++) stars.push([r() * W, r() * base * 0.9, r() * 1.3 + 0.3, r() * 6]);
    cols.forEach((c, i) => {
      const b = c.getBoundingClientRect();
      act[i].cx = (b.left + b.width / 2 - rr.left) / s;
      act[i].reach = Math.max(120, b.width / s);
    });
    built = "";
  };

  /* Static layer: far blocks, near blocks and dark windows. Rebuilt on resize or time change. */
  const paintLayer = () => {
    const p = pal();
    layer.width = cv.width;
    layer.height = cv.height;
    lg.setTransform(K, 0, 0, K, 0, 0);
    lg.clearRect(0, 0, W, H);
    lg.fillStyle = p.far;
    for (const b of far) {
      lg.fillRect(b.x, base - b.h, b.w, b.h + 2);
      if (b.roof === 1) lg.fillRect(b.x + b.w * 0.3, base - b.h - 10, b.w * 0.4, 10);
    }
    const haze = lg.createLinearGradient(0, top, 0, base);
    haze.addColorStop(0, "rgba(0,0,0,0)");
    haze.addColorStop(1, o.time === "dawn" ? "rgba(255,226,200,0.25)" : "rgba(0,0,0,0.25)");
    lg.fillStyle = haze;
    lg.fillRect(0, top, W, base - top);
    for (const b of near) {
      const y = base - b.h;
      lg.fillStyle = p.near;
      lg.fillRect(b.x, y, b.w, b.h + 2);
      lg.fillStyle = "rgba(255,255,255,0.05)";
      lg.fillRect(b.x, y, 2, b.h);
      lg.fillStyle = p.near;
      if (b.roof === 1) lg.fillRect(b.x + b.w * 0.2, y - 12, b.w * 0.6, 12);
      if (b.roof === 2) {
        lg.fillRect(b.x + b.w * 0.5 - 1, y - 34, 2, 34);
        lg.fillRect(b.x + b.w * 0.35, y - 8, b.w * 0.3, 8);
      }
      if (b.roof === 3) {
        lg.beginPath();
        lg.moveTo(b.x, y);
        lg.lineTo(b.x + b.w / 2, y - b.w * 0.45);
        lg.lineTo(b.x + b.w, y);
        lg.fill();
      }
      if (b.roof === 4) {
        lg.fillRect(b.x + b.w * 0.6, y - 18, 14, 14);
        lg.fillRect(b.x + b.w * 0.6 + 2, y - 4, 2, 4);
        lg.fillRect(b.x + b.w * 0.6 + 10, y - 4, 2, 4);
      }
    }
    lg.fillStyle = p.off;
    for (const w of wins) lg.fillRect(w.x, w.y, 5, 7);
    /* road */
    lg.fillStyle = "#0a0a10";
    lg.fillRect(0, base, W, ROAD + 2);
    lg.fillStyle = "rgba(255,255,255,0.12)";
    for (let x = 0; x < W; x += 34) lg.fillRect(x, base + ROAD / 2, 16, 1.5);
    built = o.time;
  };

  /* Each column has its own lighting pattern; returns the delay (s) before a window lights, or -1. */
  const delay = (i«: number», w«: Win») => {
    const a = act[i];
    const dx = Math.abs(w.x - a.cx);
    if (dx > a.reach) return -1;
    const up = base - w.y;
    if (i === 0) return dx / 700 + up / 160;
    if (i === 1) return Math.hypot(dx, up - (base - top) * 0.5) / 260;
    if (i === 2) return (dx + up) / 380 + ((w.c + w.r) % 2) * 0.22;
    return (w.y - top) / 520 + (w.x - (a.cx - a.reach)) / 1100;
  };

  const press = (i«: number») => {
    if (act[i].start >= 0 && act[i].end < 0) return;
    act[i].start = now;
    act[i].end = -1;
    cols[i].classList.add("on");
    if (reduce) draw(0);
  };
  const release = (i«: number») => {
    if (act[i].end >= 0 || act[i].start < 0) return;
    act[i].end = now;
    cols[i].classList.remove("on");
    if (reduce) {
      act[i].start = -1;
      draw(0);
    }
  };
  cols.forEach((c, i) => {
    on(c, "pointerenter", () => press(i));
    on(c, "pointerleave", () => release(i));
    on(c, "focusin", () => press(i));
    on(c, "focusout", (e«: FocusEvent») => {
      if (!c.contains(e.relatedTarget «as Node | null»)) release(i);
    });
  });

  function draw(dt«: number») {
    const p = pal();
    if (built !== o.time) paintLayer();
    const m = o.motion;
    const speed = Math.max(0.35, m);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const [ar, ag, ab] = rgb(o.accent);

    /* sky bodies */
    if (o.time === "night") {
      for (const s of stars) {
        const tw = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(now * (1 + s[3] * 0.3) * m + s[3]);
        ctx.fillStyle = "rgba(255,255,255," + (tw * 0.8).toFixed(3) + ")";
        ctx.fillRect(s[0], s[1], s[2], s[2]);
      }
      const mx = W * 0.82, my = top + (base - top) * 0.12;
      const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 120);
      glow.addColorStop(0, "rgba(220,230,255,0.35)");
      glow.addColorStop(1, "rgba(220,230,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(mx - 120, my - 120, 240, 240);
      ctx.fillStyle = "#f3f1e4";
      ctx.beginPath();
      ctx.arc(mx, my, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(mx + 10, my - 6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    } else {
      const dusk = o.time === "dusk";
      const sx = W * (dusk ? 0.24 : 0.7), sy = dusk ? base - (base - top) * 0.62 : base - (base - top) * 0.72;
      const rad = dusk ? 46 : 30;
      const glow = ctx.createRadialGradient(sx, sy, rad * 0.5, sx, sy, rad * 6);
      glow.addColorStop(0, "rgba(" + ar + "," + ag + "," + ab + ",0.55)");
      glow.addColorStop(1, "rgba(" + ar + "," + ag + "," + ab + ",0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, base);
      ctx.fillStyle = dusk ? "#ffd59a" : "#fff4dc";
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);

    /* windows */
    const [wr, wg, wb] = rgb(o.windows);
    const slow = reduce ? 0 : 1 / speed;
    for (const w of wins) {
      let target = w.s < p.lit ? 1 : 0;
      for (let i = 0; i < act.length; i++) {
        const a = act[i];
        if (a.start < 0) continue;
        const d = delay(i, w);
        if (d < 0) continue;
        const lit = now - a.start >= d * slow && (a.end < 0 || now - a.end < d * slow * 0.6);
        if (lit) target = 1;
      }
      w.cur = reduce || dt === 0 ? target : w.cur + (target - w.cur) * Math.min(1, dt * 10);
      if (w.cur < 0.02) continue;
      const cool = w.warm > 0.86;
      const r = cool ? 150 : wr, g = cool ? 200 : wg, b = cool ? 255 : wb;
      ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (w.cur * (0.7 + w.warm * 0.3)).toFixed(3) + ")";
      ctx.fillRect(w.x, w.y, 5, 7);
      if (w.cur > 0.5 && w.s >= p.lit) {
        ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (w.cur * 0.14).toFixed(3) + ")";
        ctx.fillRect(w.x - 3, w.y - 3, 11, 13);
      }
    }
    for (const a of act) if (a.end >= 0 && now - a.end > 4) a.start = a.end = -1;

    /* aviation lights on the tallest roofs */
    if (!reduce) {
      const blink = Math.sin(now * 3) > 0.2 ? 1 : 0.15;
      ctx.fillStyle = "rgba(255,60,60," + blink + ")";
      for (const b of near) if (b.roof === 2) ctx.fillRect(b.x + b.w * 0.5 - 1.5, base - b.h - 36, 3, 3);
    }

    /* traffic: headlights one way, tail lights the other */
    if (o.traffic) {
      ctx.globalCompositeOperation = "lighter";
      for (const c of cars) {
        const y = base + (c.lane ? ROAD * 0.74 : ROAD * 0.3);
        const tail = c.v > 0 ? -c.len : c.len;
        const g = ctx.createLinearGradient(c.x, 0, c.x + tail, 0);
        const col = c.lane ? "255,236,200" : "255,70,60";
        g.addColorStop(0, "rgba(" + col + ",0.95)");
        g.addColorStop(1, "rgba(" + col + ",0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(c.x, y);
        ctx.lineTo(c.x + tail, y);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  fit(cv, (w, hh, k) => {
    W = w;
    H = hh;
    K = k;
    gen();
    draw(0);
  });
  const ro = new ResizeObserver(() => {
    gen();
    draw(0);
  });
  ro.observe(city);
  cleanups.push(() => ro.disconnect());

  if (!reduce) {
    let demoAt = 0, demoCol = -1, spawn = 0;
    loop((t, dt) => {
      now = t;
      const m = Math.max(0.15, o.motion);
      if (o.traffic) {
        spawn -= dt * m;
        if (spawn <= 0 && cars.length < 14) {
          const lane = Math.random() < 0.5 ? 1 : 0;
          cars.push({ x: lane ? -60 : W + 60, v: (lane ? 1 : -1) * (90 + Math.random() * 90), lane, len: 40 + Math.random() * 50 });
          spawn = 0.35 + Math.random() * 0.8;
        }
        for (const c of cars) c.x += c.v * dt * m;
        for (let i = cars.length - 1; i >= 0; i--) if (cars[i].x < -160 || cars[i].x > W + 160) cars.splice(i, 1);
      }
      if (Math.random() < dt * 3 * m && wins.length) {
        const w = wins[Math.floor(Math.random() * wins.length)];
        w.s = Math.random();
      }
      if (o.demo && t - demoAt > 2.6) {
        demoAt = t;
        if (demoCol >= 0) release(demoCol);
        demoCol = (demoCol + 1) % cols.length;
        press(demoCol);
      }
      draw(dt);
    });
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1240 },
};

export const entry = sectionEntry(piece, {
  name: "Skyline footer",
  group: "section",
  summary: "A footer set against a city skyline whose windows light up, district by district, as you hover each link column.",
  description:
    "Skyline footer ends the page on a city at the edge of night. Below the link columns a skyline is drawn from a fixed seed, so it is the same city on every visit: water towers, antennas with blinking aviation lights, a haze of distant blocks and a road with light trails.\n\nEach link column owns the district beneath it. Hover or tab into a column and its windows switch on in that column's own pattern: rising from the street, rippling out from the middle, a diagonal checker or row by row like a typewriter. Move away and the district settles back to its ordinary evening.\n\nThe time of day control switches between dusk, night and dawn, changing the sky, the sun or moon and how many windows are already lit. Horizon glow and window colour make it fit your brand.",
  controls,
  accessibility:
    "A real footer landmark with a labelled Footer navigation, column headings and plain links. The skyline canvas is decorative (aria-hidden) and keyboard focus inside a column lights its district just like hover. Status is never shown by colour alone: the active column also gets an outline and a marker. With reduced motion the city is drawn still and districts light instantly.",
  tags: ["footer", "skyline", "city", "canvas", "night", "section"],
  tier: "premium",
  price: { amountMinor: 2200, currency: "USD" },
  tone: "dark",
});
