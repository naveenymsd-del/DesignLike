import type { ControlDef } from "@/types/catalog";
import { color, num, str } from "@/library/entries/_shared";
import { FONT, alpha, grainCss, h, readableOn, shade, widgetEntry, type Kid, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "name", label: "Name", type: "text", default: "Juno Halvorsen", maxLength: 28 },
  { name: "role", label: "Role", type: "text", default: "Type designer, speaker", maxLength: 40 },
  { name: "event", label: "Event", type: "text", default: "Northlight Conf 2027", maxLength: 32 },
  { name: "strap", label: "Strap", type: "color", default: "#e2573b" },
  { name: "accent", label: "Badge accent", type: "color", default: "#1f4d45" },
  { name: "holo", label: "Holographic foil", type: "range", min: 0, max: 1, step: 0.05, default: 0.7 },
  { name: "weight", label: "Swing weight", type: "range", min: 0.5, max: 2, step: 0.1, default: 1 },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "N";
}

/** A decorative scan pattern (not a real code), deterministic. */
function pattern(): Kid {
  const cells: Kid[] = [];
  let s = 1337;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 9; x++) {
      const corner = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
      if (corner) continue;
      if (r() > 0.52) cells.push(h("rect", { x: x * 4, y: y * 4, width: 4, height: 4 }));
    }
  const finder = (x: number, y: number) => [
    h("rect", { x: x + 0.6, y: y + 0.6, width: 10.8, height: 10.8, fill: "none", stroke: "currentColor", "stroke-width": 1.2 }),
    h("rect", { x: x + 3.5, y: y + 3.5, width: 5, height: 5 }),
  ];
  return h("svg", { class: "lb-scan", viewBox: "0 0 36 36", "aria-hidden": "true", fill: "currentColor" }, cells, finder(0, 0), finder(24, 0), finder(0, 24));
}

export const piece: Piece = {
  key: "lanyard-badge",
  component: "LanyardBadge",
  root: "dl-lanyard",
  tag: "div",
  hint: "Drag the badge and let go, or focus it and use the arrow keys",
  css: `
.dl-lanyard { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; min-height: var(--dl-fill, 600px); font-family: ${FONT.sans}; user-select: none;
  background:
    radial-gradient(60% 55% at 30% 18%, rgba(255,255,255,.55), transparent 70%),
    radial-gradient(90% 50% at 50% 100%, rgba(70,90,70,.22), transparent 70%),
    linear-gradient(180deg, #e8eee4 0%, #d6dfd2 62%, #c4cfbf 100%); }
${grainCss("dl-lanyard", 0.09, 0.2)}
.dl-lanyard *, .dl-lanyard *::before, .dl-lanyard *::after { box-sizing: border-box; }
.dl-lanyard .lb-strap { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; overflow: visible; }
.dl-lanyard .lb-weave { font: 700 9.5px ${FONT.sans}; letter-spacing: .12em; fill: var(--lb-strap-ink); }
.dl-lanyard .lb-shadow { position: absolute; left: 0; top: 0; z-index: 1; width: 260px; height: 372px; border-radius: 18px; background: rgba(40,60,40,.32); filter: blur(16px); transform-origin: 50% 0; pointer-events: none; }
.dl-lanyard .lb-badge { position: absolute; left: 0; top: 0; z-index: 3; width: 260px; height: 372px; border-radius: 18px; transform-origin: 50% 0; touch-action: none; cursor: grab; outline: none;
  background: linear-gradient(160deg, #ffffff, #f4f3ef 55%, #e7e6e0); box-shadow: inset 0 1px 0 #fff, inset 0 0 0 1px rgba(0,0,0,.06), 0 2px 3px rgba(30,45,30,.2), 0 18px 30px -16px rgba(30,45,30,.45); }
.dl-lanyard .lb-badge:active { cursor: grabbing; }
.dl-lanyard .lb-badge:focus-visible { box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--lb-accent), 0 18px 30px -16px rgba(30,45,30,.45); }
.dl-lanyard .lb-hook { position: absolute; left: 50%; top: -40px; width: 30px; height: 56px; margin-left: -15px; overflow: visible; }
.dl-lanyard .lb-slot { position: absolute; left: 50%; top: 12px; width: 54px; height: 10px; margin-left: -27px; border-radius: 6px; background: linear-gradient(180deg, #c9c7bf, #eceae4); box-shadow: inset 0 2px 3px rgba(0,0,0,.35); }
.dl-lanyard .lb-head { position: absolute; left: 0; right: 0; top: 34px; height: 70px; padding: 12px 20px; background: linear-gradient(120deg, var(--lb-accent-hi), var(--lb-accent) 60%, var(--lb-accent-lo)); color: var(--lb-on-accent); display: flex; flex-direction: column; justify-content: center; gap: 2px; }
.dl-lanyard .lb-event { font: 700 16px/1.1 ${FONT.display}; letter-spacing: -0.02em; }
.dl-lanyard .lb-pass { font-size: 12px; opacity: .9; }
.dl-lanyard .lb-avatar { position: absolute; left: 20px; top: 122px; width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; font: 800 30px ${FONT.display}; letter-spacing: -0.04em; color: #fffaf2;
  background: radial-gradient(circle at 30% 28%, rgba(255,255,255,.45), transparent 38%), conic-gradient(from 200deg, var(--lb-strap), var(--lb-accent) 40%, var(--lb-strap-hi) 70%, var(--lb-strap)); box-shadow: inset 0 0 0 3px rgba(255,255,255,.7), 0 6px 14px -6px rgba(0,0,0,.4); text-shadow: 0 1px 6px rgba(0,0,0,.35); }
.dl-lanyard .lb-id { position: absolute; left: 20px; right: 18px; top: 220px; }
.dl-lanyard .lb-name { margin: 0 0 6px; font: 750 25px/1.02 ${FONT.display}; letter-spacing: -0.035em; color: #16181a; }
.dl-lanyard .lb-role { margin: 0; font-size: 14px; color: #4b5150; }
.dl-lanyard .lb-foot { position: absolute; left: 20px; right: 20px; bottom: 16px; display: flex; align-items: end; justify-content: space-between; }
.dl-lanyard .lb-scan { width: 44px; height: 44px; color: #22282a; }
.dl-lanyard .lb-sticker { width: 52px; height: 52px; border-radius: 12px; background: conic-gradient(from var(--lb-holo-a, 0deg), #ffd1a3, #f6f0a8, #a9f0cf, #a6d6ff, #f3b6e6, #ffd1a3); box-shadow: inset 0 0 0 1px rgba(255,255,255,.6), 0 1px 2px rgba(0,0,0,.2); opacity: calc(.35 + var(--lb-holo-i) * .65); }
.dl-lanyard .lb-sheen { position: absolute; inset: 0; border-radius: 18px; pointer-events: none; mix-blend-mode: soft-light; opacity: var(--lb-holo-i);
  background: linear-gradient(115deg, transparent calc(var(--lb-holo-x, 50%) - 30%), rgba(255,190,150,.7) calc(var(--lb-holo-x, 50%) - 12%), rgba(170,240,210,.8) var(--lb-holo-x, 50%), rgba(170,200,255,.7) calc(var(--lb-holo-x, 50%) + 12%), transparent calc(var(--lb-holo-x, 50%) + 30%)); }
.dl-lanyard .lb-gloss { position: absolute; inset: 0; border-radius: 18px; pointer-events: none; background: linear-gradient(160deg, rgba(255,255,255,.55), transparent 32%); }
@media (prefers-reduced-motion: reduce) { .dl-lanyard .lb-badge { cursor: default; } }`,
  vars: (v) => {
    const strap = color(v, "strap", "#e2573b");
    const accent = color(v, "accent", "#1f4d45");
    return {
      "--lb-strap": strap,
      "--lb-strap-hi": shade(strap, 0.3),
      "--lb-strap-lo": shade(strap, -0.35),
      "--lb-strap-ink": alpha(readableOn(strap, "#1b0f0a", "#fff8f0"), 0.85),
      "--lb-accent": accent,
      "--lb-accent-hi": shade(accent, 0.18),
      "--lb-accent-lo": shade(accent, -0.3),
      "--lb-on-accent": readableOn(accent),
      "--lb-holo-i": String(num(v, "holo", 0.7)),
    };
  },
  markup: (v) => {
    const name = str(v, "name", "Juno Halvorsen") || "Your name";
    const role = str(v, "role", "");
    const event = str(v, "event", "Northlight Conf 2027") || "Event";
    const strand = (cls: string) => [
      h("path", { class: `${cls} lb-edge`, fill: "none", stroke: "var(--lb-strap-lo)", "stroke-width": 26, "stroke-linecap": "round" }),
      h("path", { class: `${cls} lb-body`, fill: "none", stroke: "var(--lb-strap)", "stroke-width": 22, "stroke-linecap": "round" }),
      h("path", { class: `${cls} lb-shine`, fill: "none", stroke: "rgba(255,255,255,.18)", "stroke-width": 7, "stroke-linecap": "round" }),
    ];
    const repeat = Array.from({ length: 8 }, () => event.toUpperCase()).join("   /   ");
    return [
      h(
        "svg",
        { class: "lb-strap", "aria-hidden": "true" },
        h("defs", null, h("path", { id: "lb-strand-text" })),
        strand("lb-strand-l"),
        h("text", { class: "lb-weave", dy: "3.4" }, h("textPath", { href: "#lb-strand-text", startOffset: "0" }, repeat)),
        strand("lb-strand-r"),
      ),
      h("div", { class: "lb-shadow", "aria-hidden": "true" }),
      h(
        "div",
        { class: "lb-badge", tabindex: 0, role: "group", "aria-roledescription": "swinging badge", "aria-label": `Name badge: ${name}, ${role}, ${event}. Drag it or use the arrow keys to swing it.` },
        h(
          "svg",
          { class: "lb-hook", viewBox: "0 0 30 56", "aria-hidden": "true" },
          h("defs", null, h("linearGradient", { id: "lb-metal", x1: "0", y1: "0", x2: "1", y2: "0" }, h("stop", { offset: "0", "stop-color": "#6d7479" }), h("stop", { offset: "0.45", "stop-color": "#f4f6f7" }), h("stop", { offset: "1", "stop-color": "#7f878c" }))),
          h("circle", { cx: 15, cy: 8, r: 6, fill: "none", stroke: "url(#lb-metal)", "stroke-width": 3 }),
          h("rect", { x: 10, y: 13, width: 10, height: 14, rx: 3, fill: "url(#lb-metal)", stroke: "rgba(0,0,0,.25)" }),
          h("path", { d: "M15 27 C6 30 6 44 12 50 C16 54 22 52 22 46 L22 40", fill: "none", stroke: "url(#lb-metal)", "stroke-width": 3.2, "stroke-linecap": "round" }),
        ),
        h("span", { class: "lb-slot", "aria-hidden": "true" }),
        h("div", { class: "lb-head" }, h("span", { class: "lb-event" }, event), h("span", { class: "lb-pass" }, "All-access pass")),
        h("div", { class: "lb-avatar", "aria-hidden": "true" }, initials(name)),
        h("div", { class: "lb-id" }, h("p", { class: "lb-name" }, name), h("p", { class: "lb-role" }, role)),
        h("div", { class: "lb-foot", "aria-hidden": "true" }, pattern(), h("span", { class: "lb-sticker" })),
        h("span", { class: "lb-gloss", "aria-hidden": "true" }),
        h("span", { class: "lb-sheen", "aria-hidden": "true" }),
      ),
    ];
  },
  opts: (v) => ({ weight: num(v, "weight", 1) }),
  optsType: "{ weight: number; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const badge = $(".lb-badge"), shadow = $(".lb-shadow");
  const textPath = $«<SVGPathElement>»("#lb-strand-text");
  const strands = { l: $$«<SVGPathElement>»(".lb-strand-l"), r: $$«<SVGPathElement>»(".lb-strand-r") };
  let W = 1, H = 1, ax = 0, ay = 0, L = 200, S = 1;
  // Pendulum state: angle, angular velocity, strap length (springy), badge twist (follow-through).
  let th = reduce ? 0.05 : 0.32, om = 0, len = 0, lv = 0, tw = 0, tv = 0, prevOm = 0;
  let grab = false, gx = 0, gy = 0, tx = 0, ty = 0, lastT = 0;
  const layout = () => {
    W = root.clientWidth; H = root.clientHeight;
    S = Math.max(0.6, Math.min(1.1, H / 700));
    ax = W / 2; ay = -30;
    L = H * 0.26;
    if (!len) len = L;
  };
  const ro = new ResizeObserver(() => { layout(); draw(); });
  ro.observe(root);
  cleanups.push(() => ro.disconnect());
  layout();

  const clipPt = () => ({ x: ax + Math.sin(th) * len, y: ay + Math.cos(th) * len });
  const strandD = (sx«: number», sy«: number», ex«: number», ey«: number», side«: number») => {
    // The strap lags behind the swing (velocity) and sags toward the badge.
    const mx = (sx + ex) / 2 - om * 22 * S + side * 6, my = (sy + ey) / 2 + 12;
    return "M" + sx.toFixed(1) + " " + sy.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1);
  };
  const draw = () => {
    const c = clipPt();
    const rot = (-th * 180) / Math.PI + tw;
    const bw = 260 * S;
    const t = "translate(" + (c.x - bw / 2).toFixed(1) + "px," + c.y.toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg) scale(" + S.toFixed(3) + ")";
    badge.style.transform = t;
    badge.style.transformOrigin = "50% 0";
    shadow.style.transform = "translate(" + (c.x - bw / 2 + 22 * S).toFixed(1) + "px," + (c.y + 30 * S).toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg) scale(" + S.toFixed(3) + ")";
    const ex = c.x + Math.sin(th) * -32 * S, ey = c.y - 32 * S;
    const dl = strandD(ax - 64 * S, ay, ex - 3, ey, -1), dr = strandD(ax + 64 * S, ay, ex + 3, ey, 1);
    strands.l.forEach((p) => p.setAttribute("d", dl));
    strands.r.forEach((p) => p.setAttribute("d", dr));
    textPath.setAttribute("d", dl);
    badge.style.setProperty("--lb-holo-x", (50 + th * 160 + tw * 2).toFixed(1) + "%");
    badge.style.setProperty("--lb-holo-a", (th * 420 + tw * 6).toFixed(1) + "deg");
  };

  const toLocal = (e«: PointerEvent») => {
    const r = root.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  on«<PointerEvent>»(badge, "pointerdown", (e) => {
    const p = toLocal(e), c = clipPt();
    grab = true; gx = p.x - c.x; gy = p.y - c.y; tx = c.x; ty = c.y;
    badge.setPointerCapture(e.pointerId);
  });
  on«<PointerEvent>»(badge, "pointermove", (e) => {
    if (!grab) return;
    const p = toLocal(e);
    tx = p.x - gx; ty = p.y - gy;
  });
  const release = () => { grab = false; };
  on(badge, "pointerup", release);
  on(badge, "pointercancel", release);
  on«<KeyboardEvent>»(badge, "keydown", (e) => {
    if (e.key === "ArrowLeft") om -= 1.3;
    else if (e.key === "ArrowRight") om += 1.3;
    else if (e.key === "ArrowUp") lv -= 260;
    else if (e.key === "ArrowDown") lv += 260;
    else if (e.key === " " || e.key === "Enter") om += th > 0 ? -2 : 2;
    else return;
    e.preventDefault();
    if (reduce) { th = Math.max(-0.5, Math.min(0.5, th + Math.sign(om) * 0.08)); om = 0; draw(); }
  });

  const step = (t«: number», dt«: number») => {
    if (!dt) { draw(); return; }
    const g = 1500 / o.weight;
    if (o.demo && !grab && t - lastT > 3.8) { lastT = t; om += (Math.sin(t) > 0 ? 1 : -1) * 1.9; }
    if (grab) {
      const tth = Math.atan2(tx - ax, ty - ay);
      const tlen = Math.max(L * 0.8, Math.min(L * 1.35, Math.hypot(tx - ax, ty - ay)));
      const nth = th + (tth - th) * Math.min(1, dt * 18);
      om = (nth - th) / dt;
      th = nth;
      len += (tlen - len) * Math.min(1, dt * 18);
      lv = 0;
    } else {
      // Real pendulum: gravity torque plus air drag; heavier badges swing slower and longer.
      om += (-(g / len) * Math.sin(th) - om * (0.55 + 0.25 / o.weight)) * dt;
      th += om * dt;
      lv += ((L - len) * 220 - lv * 14) * dt;
      len += lv * dt;
    }
    // Follow-through: the badge twists against angular acceleration, then settles.
    const acc = (om - prevOm) / dt;
    prevOm = om;
    tv += (-tw * 160 - tv * 9 - acc * 0.9) * dt;
    tw += tv * dt;
    tw = Math.max(-18, Math.min(18, tw));
    draw();
  };
  if (reduce) { draw(); on(badge, "pointermove", () => { if (grab) { th = Math.atan2(tx - ax, ty - ay) * 0.5; draw(); } }); }
  else loop(step);
  return () => cleanups.forEach((f) => f());`,
  card: { width: 640, height: 400 },
};

export const entry = widgetEntry(piece, {
  name: "Lanyard name badge",
  group: "card",
  summary: "A conference badge hanging from a woven lanyard: drag it and it swings like a real pendulum, twists, and settles, with holographic foil catching the light.",
  description:
    "A PVC name badge hangs on a metal swivel hook from a two-strand lanyard printed with the event name. Grab it and throw it: the badge swings as a true pendulum under gravity with air drag, the strap stretches a little and springs back, and the card twists against each change of direction before settling, the way a real badge does. The holographic foil sticker and a soft sheen slide across the card with the swing angle.\n\nThe avatar is an abstract monogram built from the name's initials, so no photo is needed. Name, role, event, strap and accent colours, foil strength and swing weight are controls; the printed strap text follows the curve of the strap with a real SVG textPath.",
  controls,
  usage: `import { LanyardBadge } from "./lanyard-badge";

export default function Speaker() {
  return (
    <div style={{ height: 600 }}>
      <LanyardBadge />
    </div>
  );
}`,
  accessibility:
    "The badge is focusable (tabindex 0) with a visible focus ring and an accessible name that reads the name, role and event and explains how to swing it. Arrow keys push it left and right, Up and Down bounce the strap, Space or Enter flicks it. All badge text is real text. The strap, hook, scan pattern and foil are aria-hidden decoration. With prefers-reduced-motion the badge does not oscillate: it hangs still and only shifts a step when dragged or nudged.",
  tags: ["badge", "lanyard", "physics", "pendulum", "drag", "holographic", "profile", "event"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "light",
});
