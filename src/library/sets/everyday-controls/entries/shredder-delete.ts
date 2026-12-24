import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label on the sheet", type: "text", default: "Shred this draft", maxLength: 20 },
  { name: "undo", label: "Undo window", type: "range", min: 2, max: 10, step: 1, default: 5, unit: "s" },
  { name: "paper", label: "Paper", type: "color", default: "#f6f1e6" },
  { name: "machine", label: "Machine body", type: "color", default: "#2d333b" },
  { name: "lamp", label: "Display lamp", type: "color", default: "#ff8a4c" },
  { name: "strips", label: "Strip count", type: "range", min: 6, max: 16, step: 1, default: 11 },
  { name: "speed", label: "Motor speed", type: "range", min: 0.6, max: 1.8, step: 0.1, default: 1, unit: "x" },
];

const ENGINE = String.raw`function mountShredder(root/*@: HTMLElement*/, o/*@: ShredderDeleteOptions*/)/*@: () => void*/ {
  /*@type Strip = { el: HTMLElement; lag: number; jx: number; x: EcSpring; r: EcSpring; s: EcSpring; y: EcSpring; restX: number; restR: number; restS: number; delay: number };*/
  const reduced = ecReduced();
  const q = (s/*@: string*/) => root.querySelector(s)/*@ as HTMLElement*/;
  const sheet = q(".ec-sh__sheet");
  const face = q(".ec-sh__face");
  const head = q(".ec-sh__head");
  const display = q(".ec-sh__display");
  const tray = q(".ec-sh__strips");
  const status = q(".ec-sh__status");
  const labelText = (face.textContent || "").trim();
  const clamp = (x/*@: number*/, a/*@: number*/, b/*@: number*/) => Math.max(a, Math.min(b, x));
  const N = Math.max(3, Math.round(o.strips));
  const SW = sheet.offsetWidth || 220;
  const SH = sheet.offsetHeight || 100;
  const BIN = tray.offsetHeight || 90;

  // Deterministic scatter so the pile looks the same every time.
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const strips/*@: Strip[]*/ = [];
  for (let i = 0; i < N; i++) {
    const el = document.createElement("span");
    el.className = "ec-sh__strip";
    el.setAttribute("aria-hidden", "true");
    const w = SW / N;
    el.style.left = (i * w).toFixed(2) + "px";
    el.style.width = (w + 0.6).toFixed(2) + "px";
    el.style.height = SH + "px";
    const c = face.cloneNode(true)/*@ as HTMLElement*/;
    c.style.width = SW + "px";
    c.style.height = SH + "px";
    c.style.left = (-i * w).toFixed(2) + "px";
    el.appendChild(c);
    tray.appendChild(el);
    const mid = i - (N - 1) / 2;
    strips.push({
      el,
      lag: rnd() * 0.05,
      jx: (rnd() - 0.5) * 1.2,
      x: { x: 0, v: 0, to: 0 },
      r: { x: 0, v: 0, to: 0 },
      s: { x: 1, v: 0, to: 1 },
      y: { x: 0, v: 0, to: 0 },
      restX: mid * 2.2 + (rnd() - 0.5) * 16,
      restR: (rnd() - 0.5) * 50 + mid * 2.5,
      restS: 0.34 + rnd() * 0.22,
      delay: rnd() * 0.18 + Math.abs(mid) * 0.012,
    });
  }

  /*@type Phase = "idle" | "feed" | "window" | "unfall" | "unfeed" | "gone" | "clear" | "refill";*/
  let phase/*@: Phase*/ = "idle";
  let p = 0;
  let since = 0;
  let now = 0;
  let windowEnd = 0;
  let touched = false;
  let demoNext = 1;
  let demoCycle = 0;
  let shown = -1;
  let fade = 1;
  const drop/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };

  function setDisplay(text/*@: string*/) {
    if (display.textContent !== text) display.textContent = text;
  }
  function go(next/*@: Phase*/) {
    phase = next;
    since = now;
    root.setAttribute("data-phase", next);
  }

  function paintFeed() {
    sheet.style.transform = "translate3d(0," + (p * SH + drop.x).toFixed(2) + "px,0) rotate(" + (phase === "feed" ? Math.sin(now * 31) * 0.35 : 0).toFixed(2) + "deg)";
    for (const s of strips) {
      const pi = clamp(p - s.lag, 0, 1);
      const jit = phase === "feed" ? Math.sin(now * 40 + s.lag * 300) * 0.5 : 0;
      s.el.style.opacity = pi > 0 ? "1" : "0";
      s.el.style.transform = "translate3d(" + (s.jx + jit).toFixed(2) + "px," + (-SH + pi * SH).toFixed(2) + "px,0)";
    }
  }

  function paintPile(dt/*@: number*/, gravity/*@: boolean*/) {
    let moving = false;
    for (const s of strips) {
      const live = !gravity || now - since >= s.delay;
      if (live) {
        ecSpring(s.x, dt, 90, 9);
        ecSpring(s.r, dt, 70, 7);
        ecSpring(s.s, dt, 110, 8);
        ecSpring(s.y, dt, 120, 10);
      }
      if (Math.abs(s.x.v) + Math.abs(s.r.v) + Math.abs(s.s.v) > 0.02) moving = true;
      const curl = (1 - s.s.x) * 30 * Math.sign(s.restR || 1);
      s.el.style.opacity = fade.toFixed(3);
      s.el.style.transform = "translate3d(" + (s.jx + s.x.x).toFixed(2) + "px," + (BIN - SH + s.y.x).toFixed(2) + "px,0) rotate(" + s.r.x.toFixed(2) + "deg) scaleY(" + s.s.x.toFixed(3) + ") skewX(" + curl.toFixed(2) + "deg)";
    }
    return moving;
  }

  function release() {
    for (const s of strips) {
      s.x.x = 0;
      s.x.v = 0;
      s.r.x = 0;
      s.r.v = 0;
      s.s.x = 1;
      s.s.v = 0;
      s.y.x = SH - BIN;
      s.y.v = 0;
      s.x.to = s.restX;
      s.r.to = s.restR;
      s.s.to = s.restS;
      s.y.to = 0;
    }
  }

  function settleInstant() {
    for (const s of strips) {
      s.x.x = s.x.to = s.restX;
      s.r.x = s.r.to = s.restR;
      s.s.x = s.s.to = s.restS;
      s.y.x = s.y.to = 0;
      s.x.v = s.r.v = s.s.v = s.y.v = 0;
    }
  }

  function startShred() {
    p = 0;
    go("feed");
    root.classList.add("is-busy");
    setDisplay("Shredding");
    status.textContent = "";
    if (reduced) {
      p = 1;
      paintFeed();
      settleInstant();
      openWindow();
    }
    loop.kick();
  }

  function openWindow() {
    go("window");
    release();
    if (reduced) settleInstant();
    const secs = touched || !o.autoplay ? o.undo : demoCycle % 2 === 0 ? 2.2 : 1.6;
    windowEnd = now + secs;
    shown = -1;
    root.setAttribute("aria-label", "Undo shredding " + labelText);
    status.textContent = "Shredded. Press again within " + Math.round(secs) + " seconds to undo.";
  }

  function undo() {
    go("unfall");
    root.removeAttribute("aria-label");
    for (const s of strips) {
      s.x.to = 0;
      s.r.to = 0;
      s.s.to = 1;
      s.y.to = SH - BIN;
    }
    setDisplay("Restoring");
    status.textContent = "Restored.";
    if (touched || !o.autoplay) ecEmit(root, "undo");
    if (reduced) {
      p = 0;
      finishIdle();
    }
    loop.kick();
  }

  function expire() {
    go("gone");
    root.removeAttribute("aria-label");
    root.setAttribute("aria-disabled", "true");
    setDisplay("Shredded");
    status.textContent = "Deleted.";
    if (touched || !o.autoplay) ecEmit(root, "delete");
  }

  function finishIdle() {
    go("idle");
    p = 0;
    fade = 1;
    root.classList.remove("is-busy");
    root.removeAttribute("aria-disabled");
    setDisplay("Ready");
    paintFeed();
    demoNext = now + 1.6;
    demoCycle++;
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    const el = t - since;
    if (o.autoplay && !touched && !reduced && phase === "idle" && t >= demoNext) startShred();

    if (phase === "feed") {
      p = Math.min(1, p + (dt * o.speed) / 1.15);
      head.style.transform = "translate3d(" + (Math.sin(t * 90) * 0.6).toFixed(2) + "px," + (Math.cos(t * 73) * 0.4).toFixed(2) + "px,0)";
      paintFeed();
      if (p >= 1) {
        head.style.transform = "";
        openWindow();
      }
    } else if (phase === "window") {
      paintPile(dt, true);
      const left = Math.max(0, Math.ceil(windowEnd - t));
      if (left !== shown) {
        shown = left;
        setDisplay("Undo " + left + "s");
      }
      if (o.autoplay && !touched && demoCycle % 2 === 0 && el > 1.5) undo();
      else if (t >= windowEnd) expire();
    } else if (phase === "unfall") {
      paintPile(dt, false);
      if (el > 0.32) {
        p = 1;
        go("unfeed");
      }
    } else if (phase === "unfeed") {
      p = Math.max(0, p - (dt * o.speed) / 0.7);
      paintFeed();
      if (p <= 0) finishIdle();
    } else if (phase === "gone") {
      paintPile(dt, true);
      if (el > 1.4) go("clear");
    } else if (phase === "clear") {
      fade = Math.max(0, 1 - el / 0.45);
      for (const s of strips) s.y.to = 30;
      paintPile(dt, false);
      if (el > 0.5) {
        fade = 0;
        for (const s of strips) s.el.style.opacity = "0";
        go("refill");
        p = 0;
        drop.x = -SH - 30;
        drop.v = 0;
        drop.to = 0;
        setDisplay("Ready");
      }
    } else if (phase === "refill") {
      ecSpring(drop, dt, 160, 13);
      paintFeed();
      if (el > 0.9 || reduced) {
        drop.x = 0;
        drop.v = 0;
        finishIdle();
      }
    }

    if (reduced) return phase !== "idle";
    return phase !== "idle" || (o.autoplay && !touched);
  };

  const loop = ecLoop(root, frame);
  root.setAttribute("data-phase", "idle");
  setDisplay("Ready");
  paintFeed();

  const click = () => {
    touched = true;
    if (phase === "idle") startShred();
    else if (phase === "feed" || phase === "window") undo();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    if (e.key === "Escape" && (phase === "feed" || phase === "window")) {
      touched = true;
      e.preventDefault();
      undo();
    }
  };
  const down = () => {
    touched = true;
  };
  root.addEventListener("click", click);
  root.addEventListener("keydown", key);
  root.addEventListener("pointerdown", down);
  root.addEventListener("focus", down);
  return () => {
    loop.stop();
    for (const s of strips) s.el.remove();
    root.removeEventListener("click", click);
    root.removeEventListener("keydown", key);
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("focus", down);
    root.classList.remove("is-busy");
    root.removeAttribute("aria-label");
    root.removeAttribute("aria-disabled");
    head.style.transform = "";
    sheet.style.transform = "";
  };
}`;

const CSS = String.raw`.ec-sh { position: relative; display: block; width: 300px; height: 240px; padding: 0; border: 0; background: none; cursor: pointer; font: 500 14px/1 var(--font-sans, system-ui, sans-serif); color: var(--sh-ink); -webkit-tap-highlight-color: transparent; }
.ec-sh:focus-visible { outline: 3px solid var(--sh-lamp); outline-offset: 8px; border-radius: 20px; }
.ec-sh[aria-disabled="true"] { cursor: default; }
.ec-sh::after { content: ""; position: absolute; left: 6%; right: 6%; bottom: -8px; height: 18px; border-radius: 50%; background: radial-gradient(closest-side, rgba(20,26,34,.5), rgba(20,26,34,0)); z-index: -1; }
.ec-sh__feed { position: absolute; left: 40px; right: 40px; top: 0; height: 96px; overflow: hidden; pointer-events: none; }
.ec-sh__sheet { position: absolute; left: 0; right: 0; top: 14px; height: 100px; transform-origin: 50% 100%; will-change: transform; filter: drop-shadow(0 3px 4px rgba(20,26,34,.22)); }
.ec-sh__face { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; overflow: hidden; border-radius: 2px 2px 0 0; background: linear-gradient(90deg, transparent 17px, var(--sh-margin) 17px 18px, transparent 18px), repeating-linear-gradient(180deg, transparent 0 15px, var(--sh-rule) 15px 16px) 0 22px / 100% calc(100% - 22px) no-repeat, linear-gradient(170deg, var(--sh-paper-hi), var(--sh-paper) 55%, var(--sh-paper-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.8), inset -1px 0 0 rgba(0,0,0,.05); }
.ec-sh__face::after { content: ""; position: absolute; right: 0; top: 0; width: 16px; height: 16px; background: linear-gradient(225deg, var(--sh-desk) 50%, var(--sh-paper-lo) 50%, var(--sh-paper) 100%); box-shadow: -1px 1px 2px rgba(0,0,0,.12); }
.ec-sh__title { position: absolute; left: 26px; right: 14px; top: 14px; color: var(--sh-ink); font: italic 600 19px/1.1 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
.ec-sh__scribble { position: absolute; left: 26px; top: 44px; width: 62%; height: 30px; background: linear-gradient(90deg, var(--sh-pencil) 0 78%, transparent 78%) 0 4px / 100% 2px no-repeat, linear-gradient(90deg, var(--sh-pencil) 0 92%, transparent 92%) 0 20px / 100% 2px no-repeat, linear-gradient(90deg, var(--sh-pencil) 0 54%, transparent 54%) 0 36px / 100% 2px no-repeat; opacity: .55; border-radius: 1px; }
.ec-sh__head { position: absolute; left: 12px; right: 12px; top: 88px; height: 58px; z-index: 2; border-radius: 15px 15px 12px 12px; background: linear-gradient(180deg, var(--sh-body-hi) 0, var(--sh-body) 22px, var(--sh-body-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -3px 6px rgba(0,0,0,.35), 0 0 0 1px rgba(0,0,0,.45), 0 14px 18px -10px rgba(10,14,20,.6); pointer-events: none; will-change: transform; }
.ec-sh__plate { position: absolute; left: 8px; right: 8px; top: 3px; height: 13px; border-radius: 9px 9px 3px 3px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 1px, transparent 1px 3px), linear-gradient(180deg, #eef1f4, #a9b0b8 70%, #868d96); box-shadow: inset 0 -1px 0 rgba(0,0,0,.25), 0 1px 0 rgba(0,0,0,.3); }
.ec-sh__slot { position: absolute; left: 20px; right: 20px; top: 4px; height: 4px; border-radius: 2px; background: #06070a; box-shadow: inset 0 1px 2px #000, 0 1px 0 rgba(255,255,255,.55); }
.ec-sh__display { position: absolute; left: 16px; top: 26px; min-width: 92px; height: 21px; padding: 0 9px; box-sizing: border-box; display: flex; align-items: center; border-radius: 5px; background: linear-gradient(180deg, #0b0d0c, #171b19); box-shadow: inset 0 1px 3px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.12); color: var(--sh-lamp); font: 650 11.5px/1 var(--font-sans, system-ui, sans-serif); letter-spacing: .03em; text-shadow: 0 0 6px var(--sh-lamp-glow); white-space: nowrap; }
.ec-sh__led { position: absolute; right: 18px; top: 31px; width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #c8ffd6, #3fd27a 55%, #157a3f); box-shadow: 0 0 8px rgba(63,210,122,.7), inset 0 -1px 1px rgba(0,0,0,.3); transition: background .2s, box-shadow .2s; }
.ec-sh.is-busy .ec-sh__led { background: radial-gradient(circle at 35% 35%, #fff1e2, var(--sh-lamp) 55%, var(--sh-lamp-lo)); box-shadow: 0 0 10px var(--sh-lamp-glow); animation: ec-sh-blink 1s steps(2, jump-none) infinite; }
@keyframes ec-sh-blink { 50% { opacity: .45; } }
.ec-sh__grille { position: absolute; right: 38px; top: 26px; width: 78px; height: 21px; border-radius: 4px; background: repeating-linear-gradient(90deg, rgba(0,0,0,.55) 0 3px, rgba(255,255,255,.06) 3px 4px, transparent 4px 7px); opacity: .7; }
.ec-sh__bin { position: absolute; left: 26px; right: 26px; top: 146px; bottom: 2px; z-index: 1; overflow: hidden; border-radius: 3px 3px 16px 16px; background: linear-gradient(180deg, rgba(40,48,58,.26), rgba(40,48,58,.12) 40%, rgba(40,48,58,.22)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35), inset 0 -10px 18px -8px rgba(20,26,34,.35), 0 0 0 1px rgba(20,26,34,.18); pointer-events: none; }
.ec-sh__bin::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(100deg, rgba(255,255,255,.34) 0 6%, rgba(255,255,255,0) 14% 80%, rgba(255,255,255,.18) 88%, rgba(255,255,255,0) 94%), linear-gradient(180deg, rgba(10,14,20,.28), transparent 18%); pointer-events: none; }
.ec-sh__strips { position: absolute; left: 14px; width: 220px; top: 0; bottom: 0; }
.ec-sh__strip { position: absolute; top: 0; overflow: hidden; opacity: 0; transform-origin: 50% 100%; will-change: transform; box-shadow: 0 1px 2px rgba(20,26,34,.18); }
.ec-sh__strip > .ec-sh__face { position: absolute; top: 0; border-radius: 0; }
.ec-sh__sr, .ec-sh__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .ec-sh.is-busy .ec-sh__led { animation: none; } }
.ec-sh-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(70% 70% at 28% 18%, rgba(255,255,255,.7), rgba(255,255,255,0) 60%), linear-gradient(180deg, var(--sh-wall) 0%, var(--sh-wall-lo) 100%); }
.ec-sh-stage::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 38%; background: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0) 30%), repeating-linear-gradient(90deg, rgba(20,26,34,.025) 0 2px, transparent 2px 9px), linear-gradient(180deg, var(--sh-desk), var(--sh-desk-lo)); box-shadow: 0 -1px 0 rgba(20,26,34,.12); pointer-events: none; }
.ec-sh-stage > .ec-sh { margin-top: 2%; }`;

export const spec: EcSpec = {
  key: "shredder-delete",
  fn: "mountShredder",
  component: "ShredderDelete",
  title: "Shredder delete",
  hint: "Press to shred the sheet. Press again or hit Escape inside the countdown to undo.",
  kind: "button",
  helpers: ["reduced", "emit", "loop", "spring"],
  engine: ENGINE,
  optionsType: "undo: number; strips: number; speed: number;",
  css: CSS,
  rootClass: "ec-sh",
  stageClass: "ec-sh-stage",
  fit: { card: 0.7, stage: 0.42 },
  events: [
    { name: "delete", prop: "onDelete", detail: "void", doc: "Fires when the undo window runs out. Delete for real here." },
    { name: "undo", prop: "onUndo", detail: "void", doc: "Fires when the person pressed again (or Escape) inside the undo window." },
  ],
  vars: (v) => {
    const paper = color(v, "paper", "#f6f1e6");
    const body = color(v, "machine", "#2d333b");
    const lamp = color(v, "lamp", "#ff8a4c");
    return {
      "--sh-paper": paper,
      "--sh-paper-hi": mix(paper, 0.5),
      "--sh-paper-lo": mix(paper, -0.07),
      "--sh-rule": "rgba(70,110,160,.2)",
      "--sh-margin": "rgba(206,74,62,.38)",
      "--sh-pencil": "rgba(60,70,84,.5)",
      "--sh-ink": "#232b36",
      "--sh-body": body,
      "--sh-body-hi": mix(body, 0.2),
      "--sh-body-lo": mix(body, -0.3),
      "--sh-lamp": lamp,
      "--sh-lamp-lo": mix(lamp, -0.4),
      "--sh-lamp-glow": alpha(lamp, 0.6),
      "--sh-wall": blend("#dfe4ea", body, 0.06),
      "--sh-wall-lo": blend("#c3cad3", body, 0.08),
      "--sh-desk": blend("#b9c1cb", body, 0.1),
      "--sh-desk-lo": blend("#a2abb6", body, 0.14),
    };
  },
  options: (v) => ({
    undo: num(v, "undo", 5),
    strips: num(v, "strips", 11),
    speed: num(v, "speed", 1),
  }),
  label: (v) => str(v, "label", "Shred this draft") || "Shred this draft",
  inner: (_v, label) =>
    `<span class="ec-sh__feed" aria-hidden="true"><span class="ec-sh__sheet"><span class="ec-sh__face"><span class="ec-sh__title">${label}</span><span class="ec-sh__scribble"></span></span></span></span><span class="ec-sh__head" aria-hidden="true"><span class="ec-sh__plate"><span class="ec-sh__slot"></span></span><span class="ec-sh__display">Ready</span><span class="ec-sh__grille"></span><span class="ec-sh__led"></span></span><span class="ec-sh__bin" aria-hidden="true"><span class="ec-sh__strips"></span></span><span class="ec-sh__sr">${label}</span><span class="ec-sh__status" role="status"></span>`,
};

export const entry: LibraryEntry = {
  key: "shredder-delete",
  name: "Shredder delete",
  group: "button",
  summary: "A delete button that feeds the sheet into a desk shredder: the label comes out the bottom as curling strips, with an undo countdown.",
  description:
    "The thing you are deleting is a sheet of ruled notepaper with its label written across the top, standing in the slot of a small graphite desk shredder. Press and the motor hums: the sheet is drawn down into the slot while the same sheet emerges below as strips, each one carrying its sliver of the handwriting, then the strips drop and curl into a smoked-glass bin with spring physics.\n\nThe little display switches to an undo countdown. Press again or hit Escape inside the window and the strips spring back up into the cutter and the sheet feeds back out whole, firing onUndo. Let it run out and onDelete fires, the bin empties and a fresh sheet drops into the slot. Paper, machine and lamp colours, strip count, motor speed and the undo window are all controls.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy shredder-delete.tsx into your components folder.", "Render <ShredderDelete onDelete={...} onUndo={...} /> where the delete action lives."],
  usage: `<ShredderDeleteStage>
  <ShredderDelete label="Shred this draft" onDelete={() => removeDraft(id)} onUndo={() => toast("Kept it")} />
</ShredderDeleteStage>`,
  accessibility:
    "A native <button> named by the label written on the sheet, with a visible focus ring. During the undo window its accessible name becomes \"Undo shredding ...\" and a polite status region says how long you have; Escape also undoes. After deletion it is aria-disabled until the fresh sheet is in place. The machine and strips are aria-hidden. With prefers-reduced-motion the sheet is cut instantly into a still pile and the countdown still works.",
  browserNotes: "DOM and CSS only; strips are clones of the sheet, so the handwriting is really cut. One requestAnimationFrame loop that sleeps when idle.",
  tags: ["button", "delete", "shredder", "undo", "paper", "destructive"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "light",
};
