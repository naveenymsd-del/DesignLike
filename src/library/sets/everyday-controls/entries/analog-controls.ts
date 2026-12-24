import type { ControlDef, ControlValues, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";
import { alpha, blend, inkOn, mix } from "../shared/color";

const CONTROL_OPTIONS = [
  { value: "knob", label: "Rotary knob" },
  { value: "rocker", label: "Rocker switch" },
  { value: "lamp", label: "Pull-chain lamp" },
  { value: "fader", label: "Studio fader" },
  { value: "stamp", label: "Rubber-stamp checkbox" },
  { value: "points", label: "Railway points selector" },
];

const METALS: Record<string, { base: string; hi: string; lo: string; ink: string }> = {
  brass: { base: "#b8925a", hi: "#f3e0b6", lo: "#6c4f25", ink: "#3a2a12" },
  nickel: { base: "#a7abaf", hi: "#f1f3f4", lo: "#5a5f64", ink: "#23272b" },
  copper: { base: "#b97352", hi: "#f4c9ad", lo: "#6a321d", ink: "#3b190c" },
};

const controls: ControlDef[] = [
  { name: "control", label: "Control", type: "select", options: CONTROL_OPTIONS, default: "knob" },
  { name: "label", label: "Label plate", type: "text", default: "Workshop lights", maxLength: 24 },
  { name: "panel", label: "Enamel panel", type: "color", default: "#2f4a43" },
  { name: "accent", label: "Lamp and signal colour", type: "color", default: "#ffa53a" },
  {
    name: "metal",
    label: "Metal finish",
    type: "select",
    options: [
      { value: "brass", label: "Brass" },
      { value: "nickel", label: "Nickel" },
      { value: "copper", label: "Copper" },
    ],
    default: "brass",
  },
  { name: "initial", label: "Starting value", type: "range", min: 0, max: 100, step: 1, default: 60, unit: "%" },
];

const ENGINE = String.raw`function mountAnalog(root/*@: HTMLElement*/, o/*@: AnalogControlOptions*/)/*@: () => void*/ {
  const reduced = ecReduced();
  const kind = o.control;
  const ctl = root.querySelector("[data-ctl]")/*@ as HTMLElement | null*/;
  if (!ctl) return () => {};
  const readout = root.querySelector(".ec-an__readout")/*@ as HTMLElement | null*/;
  const levers = Array.from(root.querySelectorAll(".ec-an__lever"))/*@ as HTMLElement[]*/;
  const leds = Array.from(root.querySelectorAll(".ec-an__led"))/*@ as HTMLElement[]*/;
  const routes = Array.from(root.querySelectorAll(".ec-an__route"))/*@ as SVGGElement[]*/;
  const ends = Array.from(root.querySelectorAll(".ec-an__end"))/*@ as SVGGElement[]*/;
  const blade = root.querySelector(".ec-an__blade")/*@ as SVGGElement | null*/;
  const arc = root.querySelector(".ec-an__arc")/*@ as SVGPathElement | null*/;
  const rot = root.querySelector(".ec-an__knob-rot")/*@ as HTMLElement | null*/;
  const fader = root.querySelector(".ec-an__fader")/*@ as HTMLElement | null*/;
  const NAMES = levers.map((l) => (l.textContent || "").trim());
  const ANGLES = [-15, 0, 15];
  const clamp = (x/*@: number*/, a/*@: number*/, b/*@: number*/) => Math.max(a, Math.min(b, x));
  const outCubic = (x/*@: number*/) => 1 - Math.pow(1 - x, 3);
  const inOut = (x/*@: number*/) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  let value = Math.round(clamp(o.initial, 0, 100));
  let raw = value;
  let on = o.initial >= 50;
  let idx = Math.min(2, Math.max(0, Math.round(o.initial / 50)));
  let touched = false;
  let now = 0;
  let demoAt = 1.3;
  let demoN = 0;
  let activity = 0;
  let stampT = -1;
  let stampHit = false;
  let flick = 0;
  let loop/*@: EcLoop | null*/ = null;
  let drag/*@: { x0: number; y0: number; a0: number; off: number; moved: number; id: number } | null*/ = null;
  const main/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const glow/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const aux/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const swing/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };
  const jolt/*@: EcSpring*/ = { x: 0, v: 0, to: 0 };

  function sync(user/*@: boolean*/) {
    let text = "";
    let out/*@: string | number | boolean*/ = on;
    if (kind === "rocker" || kind === "lamp" || kind === "stamp") {
      ctl/*@!*/.setAttribute("aria-checked", on ? "true" : "false");
      glow.to = on ? 1 : 0;
      if (kind === "rocker") {
        main.to = on ? 1 : -1;
        text = on ? "Power on" : "Power off";
      } else if (kind === "lamp") text = on ? "Lamp lit" : "Lamp off";
      else {
        text = on ? "Passed" : "Awaiting stamp";
        if (!on) root.classList.remove("is-inked");
      }
    } else if (kind === "knob" || kind === "fader") {
      ctl/*@!*/.setAttribute("aria-valuenow", String(value));
      ctl/*@!*/.setAttribute("aria-valuetext", value + " percent");
      main.to = value;
      text = (kind === "knob" ? "Level " : "Fader at ") + value;
      out = value;
    } else {
      levers.forEach((l, i) => {
        l.setAttribute("aria-checked", i === idx ? "true" : "false");
        l.tabIndex = i === idx ? 0 : -1;
      });
      routes.forEach((r, i) => r.classList.toggle("is-set", i === idx));
      ends.forEach((r, i) => r.classList.toggle("is-lit", i === idx));
      const sel = routes[idx];
      if (sel && blade && sel.parentNode) sel.parentNode.insertBefore(sel, blade);
      main.to = ANGLES[idx];
      text = "Route set: " + NAMES[idx];
      out = NAMES[idx];
    }
    if (readout) readout.textContent = text;
    if (user) {
      touched = true;
      ecEmit(root, "change", { value: out });
    }
    if (loop) loop.kick();
  }

  function toggle(user/*@: boolean*/) {
    on = !on;
    if (kind === "lamp") {
      aux.v += 560;
      swing.v += (demoN % 2 ? -1 : 1) * 70;
      if (on) flick = 0.24;
    }
    if (kind === "stamp" && on) {
      if (reduced) root.classList.add("is-inked");
      else {
        stampT = 0;
        stampHit = false;
      }
    }
    sync(user);
  }

  function setValue(n/*@: number*/, user/*@: boolean*/) {
    const nv = Math.round(clamp(n, 0, 100));
    activity = 1.4;
    if (nv === value) {
      if (loop) loop.kick();
      return;
    }
    value = nv;
    sync(user);
  }

  function setIdx(i/*@: number*/, user/*@: boolean*/) {
    if (i === idx && !user) return;
    idx = i;
    sync(user);
  }

  function demo() {
    demoN++;
    if (kind === "knob") {
      setValue([28, 84, 55][demoN % 3], false);
      demoAt = now + 2.4;
    } else if (kind === "fader") {
      setValue([34, 92, 62][demoN % 3], false);
      demoAt = now + 2.3;
    } else if (kind === "points") {
      setIdx((idx + 1) % 3, false);
      demoAt = now + 2.4;
    } else {
      toggle(false);
      demoAt = now + (kind === "lamp" ? 2.9 : 2.5);
    }
  }

  function stampPose(t/*@: number*/) {
    const rest = [148, 46, 0];
    const above = [0, -50, -7];
    let p = [rest[0], rest[1], rest[2]];
    const T1 = 0.28;
    const T2 = 0.38;
    const T3 = 0.5;
    const T4 = 0.86;
    if (t < T1) {
      const k = outCubic(t / T1);
      p = [rest[0] + (above[0] - rest[0]) * k, rest[1] + (above[1] - rest[1]) * k - Math.sin(k * Math.PI) * 26, rest[2] + (above[2] - rest[2]) * k];
    } else if (t < T2) {
      const k = Math.pow((t - T1) / (T2 - T1), 2);
      p = [0, above[1] * (1 - k), above[2] * (1 - k)];
    } else if (t < T3) {
      p = [0, 0, 0];
      if (!stampHit) {
        stampHit = true;
        if (on) root.classList.add("is-inked");
        jolt.v += 95;
      }
    } else if (t < T4) {
      const k = inOut((t - T3) / (T4 - T3));
      p = [rest[0] * k, rest[1] * k - Math.sin(k * Math.PI) * 40, 6 * Math.sin(k * Math.PI)];
    } else stampT = -1;
    root.style.setProperty("--an-sx", p[0].toFixed(2));
    root.style.setProperty("--an-sy", p[1].toFixed(2));
    root.style.setProperty("--an-sr", p[2].toFixed(2));
  }

  function render(t/*@: number*/) {
    root.style.setProperty("--an-x", main.x.toFixed(3));
    const fl = flick > 0 && !reduced ? 0.45 + 0.55 * Math.abs(Math.sin(t * 61) * Math.sin(t * 23)) : 1;
    root.style.setProperty("--an-on", clamp(glow.x * fl, 0, 1.15).toFixed(3));
    if (kind === "knob") {
      if (rot) rot.style.transform = "rotate(" + (-135 + main.x * 2.7).toFixed(2) + "deg)";
      if (arc) arc.setAttribute("stroke-dasharray", Math.max(0.01, main.x).toFixed(2) + " 200");
    } else if (kind === "fader") {
      root.style.setProperty("--an-fy", (136 * (1 - main.x / 100)).toFixed(2));
      const lvl = main.x * (activity > 0 && !reduced ? 0.94 + 0.06 * Math.sin(t * 23) * Math.sin(t * 9.7) : 1);
      leds.forEach((l, i) => l.classList.toggle("is-lit", lvl > 0.5 && lvl >= (i / leds.length) * 100 + 2));
    } else if (kind === "lamp") {
      root.style.setProperty("--an-pull", clamp(aux.x, -5, 40).toFixed(2));
      root.style.setProperty("--an-swing", swing.x.toFixed(2));
    } else if (kind === "points") {
      if (blade) blade.setAttribute("transform", "rotate(" + main.x.toFixed(2) + " 110 55)");
    } else if (kind === "stamp") {
      if (stampT >= 0) stampPose(stampT);
      root.style.setProperty("--an-jolt", jolt.x.toFixed(2));
    }
  }

  const step = (s/*@: EcSpring*/, dt/*@: number*/, k/*@: number*/, d/*@: number*/) => {
    if (reduced) {
      s.x = s.to;
      s.v = 0;
      return;
    }
    ecSpring(s, dt, k, d);
  };
  const still = (s/*@: EcSpring*/) => Math.abs(s.x - s.to) < 0.01 && Math.abs(s.v) < 0.01;

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced && t >= demoAt) demo();
    const smooth = kind === "knob" || kind === "fader";
    step(main, dt, smooth ? 340 : 260, smooth ? 30 : 15);
    step(glow, dt, 110, 16);
    step(aux, dt, 520, 15);
    step(swing, dt, 52, 1.5);
    step(jolt, dt, 700, 16);
    if (stampT >= 0) stampT = reduced ? -1 : stampT + dt;
    if (flick > 0) flick -= dt;
    if (activity > 0) activity -= dt;
    render(t);
    if (reduced) return false;
    const settled = still(main) && still(glow) && still(aux) && still(swing) && still(jolt);
    return !settled || stampT >= 0 || drag !== null || flick > 0 || activity > 0 || (o.autoplay && !touched);
  };

  // Settle every spring on its starting value so the first frame is a calm still.
  sync(false);
  for (const s of [main, glow, aux, swing, jolt]) s.x = s.to;
  if (kind === "stamp" && on) root.classList.add("is-inked");
  render(0);
  loop = ecLoop(root, frame);

  const scaleOf = () => {
    const r = root.getBoundingClientRect();
    return r.width / (root.offsetWidth || 1) || 1;
  };
  const angleAt = (e/*@: PointerEvent*/) => {
    const r = ctl.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };
  const faderY = (e/*@: PointerEvent*/) => {
    const r = (fader || ctl).getBoundingClientRect();
    return (e.clientY - r.top) / scaleOf();
  };

  const down = (e/*@: PointerEvent*/) => {
    const target = e.target/*@ as Element*/;
    if (e.button > 0) return;
    if (kind === "knob" && target.closest(".ec-an__knob")) {
      drag = { x0: e.clientX, y0: e.clientY, a0: angleAt(e), off: 0, moved: 0, id: e.pointerId };
      raw = value;
    } else if (kind === "fader" && target.closest(".ec-an__fader")) {
      const y = faderY(e);
      const capY = 12 + 136 * (1 - value / 100);
      const off = target.closest(".ec-an__cap") ? y - capY : 0;
      drag = { x0: e.clientX, y0: e.clientY, a0: 0, off, moved: 0, id: e.pointerId };
      setValue((1 - (y - off - 12) / 136) * 100, true);
    } else if (kind === "lamp" && target.closest(".ec-an__pull")) {
      drag = { x0: e.clientX, y0: e.clientY, a0: 0, off: 0, moved: 0, id: e.pointerId };
    } else return;
    touched = true;
    e.preventDefault();
    ctl.focus({ preventScroll: true });
    root.setPointerCapture(e.pointerId);
    if (loop) loop.kick();
  };
  const move = (e/*@: PointerEvent*/) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (kind === "knob") {
      const a = angleAt(e);
      let d = a - drag.a0;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      drag.a0 = a;
      raw = clamp(raw + (d * 180) / Math.PI / 2.7, 0, 100);
      setValue(raw, true);
    } else if (kind === "fader") {
      setValue((1 - (faderY(e) - drag.off - 12) / 136) * 100, true);
    } else if (kind === "lamp") {
      const s = scaleOf();
      const dy = (e.clientY - drag.y0) / s;
      const dx = (e.clientX - drag.x0) / s;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      aux.x = clamp(dy, 0, 38);
      aux.v = 0;
      swing.x = clamp(dx * 0.45, -16, 16);
      swing.v = 0;
      if (loop) loop.kick();
    }
  };
  const up = (e/*@: PointerEvent*/) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
    if (kind === "knob") setValue(Math.round(value / 5) * 5, true);
    else if (kind === "lamp") {
      if (d.moved < 4) toggle(true);
      else if (aux.x > 15) {
        on = !on;
        if (on) flick = 0.24;
        sync(true);
      }
    }
    if (loop) loop.kick();
  };

  const click = (e/*@: MouseEvent*/) => {
    const target = e.target/*@ as Element*/;
    if (kind === "rocker" && target.closest(".ec-an__rocker")) toggle(true);
    else if (kind === "stamp" && target.closest(".ec-an__card")) toggle(true);
    else if (kind === "points") {
      const l = target.closest(".ec-an__lever");
      if (l) setIdx(levers.indexOf(l/*@ as HTMLElement*/), true);
    }
  };

  const key = (e/*@: KeyboardEvent*/) => {
    const k = e.key;
    if (kind === "rocker" || kind === "lamp" || kind === "stamp") {
      if (k !== " " && k !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) toggle(true);
      return;
    }
    if (kind === "knob" || kind === "fader") {
      const s = kind === "knob" ? 5 : 2;
      let nv = value;
      if (k === "ArrowUp" || k === "ArrowRight") nv += s;
      else if (k === "ArrowDown" || k === "ArrowLeft") nv -= s;
      else if (k === "PageUp") nv += 10;
      else if (k === "PageDown") nv -= 10;
      else if (k === "Home") nv = 0;
      else if (k === "End") nv = 100;
      else return;
      e.preventDefault();
      raw = clamp(nv, 0, 100);
      setValue(nv, true);
      return;
    }
    let ni = idx;
    if (k === "ArrowRight" || k === "ArrowDown") ni = (idx + 1) % 3;
    else if (k === "ArrowLeft" || k === "ArrowUp") ni = (idx + 2) % 3;
    else if (k === "Home") ni = 0;
    else if (k === "End") ni = 2;
    else if (k === " " || k === "Enter") {
      const f = levers.indexOf(document.activeElement/*@ as HTMLElement*/);
      if (f < 0) return;
      ni = f;
    } else return;
    e.preventDefault();
    setIdx(ni, true);
    levers[ni].focus();
  };

  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  root.addEventListener("click", click);
  root.addEventListener("keydown", key);
  return () => {
    if (loop) loop.stop();
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerup", up);
    root.removeEventListener("pointercancel", up);
    root.removeEventListener("click", click);
    root.removeEventListener("keydown", key);
    root.classList.remove("is-inked");
  };
}`;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .16 0 0 0 0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23g)'/%3E%3C/svg%3E\")";

const BRUSHED = "repeating-linear-gradient(90deg, rgba(255,255,255,.09) 0 1px, rgba(0,0,0,.04) 1px 2px, transparent 2px 4px)";
const METAL_FACE = `${BRUSHED}, linear-gradient(165deg, var(--an-metal-hi), var(--an-metal) 42%, var(--an-metal-lo) 78%, var(--an-metal) 100%)`;

const CSS =
  String.raw`.ec-an { position: relative; isolation: isolate; box-sizing: border-box; width: 340px; height: 250px; border-radius: 20px; color: var(--an-text); font: 500 13px/1.2 var(--font-sans, system-ui, sans-serif); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.ec-an__enamel { position: absolute; inset: 0; z-index: 0; border-radius: inherit; background: ` +
  GRAIN +
  String.raw`, radial-gradient(120% 95% at 22% 0%, var(--an-panel-hi), var(--an-panel) 50%, var(--an-panel-lo)); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.26), inset 0 -5px 12px rgba(0,0,0,.32), inset 0 0 0 1px rgba(0,0,0,.35), inset 0 0 0 3px rgba(0,0,0,.08); }
.ec-an *, .ec-an *::before, .ec-an *::after { box-sizing: border-box; }
.ec-an::before { content: ""; position: absolute; inset: -7px; z-index: -1; border-radius: 26px; background: ` +
  METAL_FACE +
  String.raw`; box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(0,0,0,.3), 0 2px 3px rgba(40,24,8,.3), 0 30px 40px -20px rgba(40,24,8,.65), 0 14px 18px -12px rgba(40,24,8,.5); }
.ec-an::after { content: ""; position: absolute; left: 6%; right: -3%; top: 14%; bottom: -26px; z-index: -2; border-radius: 34px; background: rgba(46,28,10,.34); filter: blur(18px); transform: translate(10px, 10px); }
.ec-an__screw { position: absolute; z-index: 3; width: 11px; height: 11px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--an-metal-hi), var(--an-metal) 50%, var(--an-metal-lo)); box-shadow: inset 0 0 0 .5px rgba(0,0,0,.45), 0 1px 1px rgba(255,255,255,.22), 0 -1px 1px rgba(0,0,0,.35); }
.ec-an__screw::after { content: ""; position: absolute; left: 2px; right: 2px; top: 4.7px; height: 1.6px; background: rgba(0,0,0,.55); box-shadow: 0 1px 0 rgba(255,255,255,.25); }
.ec-an__screw:nth-of-type(2) { left: 11px; top: 11px; transform: rotate(28deg); }
.ec-an__screw:nth-of-type(3) { right: 11px; top: 11px; transform: rotate(-64deg); }
.ec-an__screw:nth-of-type(4) { left: 11px; bottom: 11px; transform: rotate(81deg); }
.ec-an__screw:nth-of-type(5) { right: 11px; bottom: 11px; transform: rotate(12deg); }
.ec-an__tag { position: absolute; z-index: 3; top: 12px; left: 50%; transform: translateX(-50%); max-width: 236px; overflow: hidden; text-overflow: ellipsis; padding: 6px 18px; border-radius: 4px; background: ` +
  METAL_FACE +
  String.raw`; color: var(--an-metal-ink); font: 650 15px/1 var(--font-display, var(--font-sans, system-ui, sans-serif)); letter-spacing: -0.005em; white-space: nowrap; text-shadow: 0 1px 0 rgba(255,255,255,.5); box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(0,0,0,.22), 0 1px 2px rgba(0,0,0,.4), 0 3px 6px -2px rgba(0,0,0,.3); }
.ec-an__tag::before, .ec-an__tag::after { content: ""; position: absolute; top: 50%; width: 4px; height: 4px; margin-top: -2px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.8), var(--an-metal-lo)); }
.ec-an__tag::before { left: 6px; }
.ec-an__tag::after { right: 6px; }
.ec-an__readout { position: absolute; z-index: 3; left: 0; right: 0; bottom: 12px; text-align: center; color: var(--an-text-soft); font: 600 13px/1 var(--font-sans, system-ui, sans-serif); letter-spacing: .01em; font-variant-numeric: tabular-nums; text-shadow: 0 1px 0 var(--an-text-shadow); }
.ec-an__well { position: absolute; z-index: 2; left: 18px; right: 18px; top: 44px; bottom: 32px; display: flex; align-items: center; justify-content: center; gap: 30px; }
.ec-an [data-ctl]:focus-visible, .ec-an__lever:focus-visible { outline: 3px solid var(--an-focus); outline-offset: 5px; }
.ec-an__pull:focus-visible { outline-offset: 3px; border-radius: 50%; }
.ec-an__rocker { position: relative; width: 92px; height: 124px; border-radius: 17px; cursor: pointer; perspective: 260px; background: linear-gradient(180deg, #0b0a09, #24211e); box-shadow: inset 0 4px 7px rgba(0,0,0,.95), inset 0 -1px 0 rgba(255,255,255,.12), 0 0 0 3px var(--an-metal-lo), 0 0 0 4.5px var(--an-metal-hi), 0 8px 14px -4px rgba(0,0,0,.55); }
.ec-an__paddle { position: absolute; inset: 9px; border-radius: 11px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: space-around; transform: rotateX(calc(var(--an-x, -1) * 14deg)); background: linear-gradient(180deg, var(--an-cap-hi), var(--an-cap) 48%, var(--an-cap-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.4), inset 0 0 0 1px rgba(0,0,0,.25), 0 calc(var(--an-x, -1) * 4px) 6px rgba(0,0,0,.55); filter: saturate(calc(.55 + var(--an-on, 0) * .55)) brightness(calc(.72 + var(--an-on, 0) * .38)); }
.ec-an__paddle::before, .ec-an__paddle::after { content: ""; position: absolute; inset: 0; pointer-events: none; }
.ec-an__paddle::before { background: linear-gradient(180deg, rgba(0,0,0,.5), rgba(0,0,0,0) 52%, rgba(255,255,255,.22)); opacity: calc((var(--an-x, -1) + 1) / 2); }
.ec-an__paddle::after { background: linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,0) 48%, rgba(0,0,0,.5)); opacity: calc((1 - var(--an-x, -1)) / 2); }
.ec-an__glowcore { position: absolute; inset: 0; background: radial-gradient(70% 55% at 50% 45%, rgba(255,246,220,.75), transparent 70%); opacity: var(--an-on, 0); mix-blend-mode: screen; }
.ec-an__mark-i { position: relative; z-index: 1; width: 5px; height: 22px; border-radius: 2px; background: rgba(40,20,0,.42); box-shadow: 0 1px 0 rgba(255,255,255,.3); }
.ec-an__mark-o { position: relative; z-index: 1; width: 20px; height: 20px; border-radius: 50%; border: 4px solid rgba(40,20,0,.42); box-shadow: 0 1px 0 rgba(255,255,255,.3), inset 0 1px 0 rgba(255,255,255,.2); }
.ec-an__jewel { position: relative; width: 34px; height: 34px; border-radius: 50%; background: radial-gradient(circle at 50% 55%, var(--an-accent-dim), #1d120a 75%); box-shadow: 0 0 0 3px var(--an-metal), 0 0 0 4px var(--an-metal-lo), 0 4px 8px rgba(0,0,0,.45), inset 0 2px 4px rgba(0,0,0,.6); }
.ec-an__jewel::before { content: ""; position: absolute; inset: -26px; border-radius: 50%; background: radial-gradient(closest-side, var(--an-accent-soft), transparent); opacity: var(--an-on, 0); }
.ec-an__jewel::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 36% 30%, rgba(255,255,255,.95) 0 2.5px, transparent 4px), repeating-conic-gradient(from 10deg, rgba(255,255,255,.14) 0 30deg, rgba(0,0,0,.12) 30deg 60deg), radial-gradient(circle, #fff6da 0 14%, var(--an-accent) 48%, var(--an-accent-dim) 80%); opacity: calc(.22 + var(--an-on, 0) * .78); }
.ec-an__dialwrap { position: relative; width: 172px; height: 172px; }
.ec-an__dial { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.ec-an__dial line { stroke: var(--an-text); stroke-linecap: round; opacity: .55; }
.ec-an__dial line.is-major { opacity: .9; }
.ec-an__dial text { fill: var(--an-text); font: 600 11px var(--font-sans, system-ui, sans-serif); text-anchor: middle; dominant-baseline: central; opacity: .85; }
.ec-an__track { fill: none; stroke: rgba(0,0,0,.38); stroke-width: 4; stroke-linecap: round; }
.ec-an__arc { fill: none; stroke: var(--an-accent); stroke-width: 4; stroke-linecap: round; filter: drop-shadow(0 0 3px var(--an-accent-soft)); }
.ec-an__knob { position: absolute; left: 50%; top: 50%; width: 104px; height: 104px; margin: -52px 0 0 -52px; border-radius: 50%; cursor: grab; touch-action: none; }
.ec-an__knob:active { cursor: grabbing; }
.ec-an__knob::before { content: ""; position: absolute; inset: 2px; border-radius: 50%; box-shadow: 0 16px 20px -6px rgba(0,0,0,.65), 0 5px 7px rgba(0,0,0,.45); }
.ec-an__knob-rot { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, transparent 0 46px, rgba(0,0,0,.35) 52px), repeating-conic-gradient(var(--an-metal-hi) 0 3deg, var(--an-metal-lo) 3deg 6deg); box-shadow: inset 0 0 0 1px rgba(0,0,0,.45); }
.ec-an__knob-cap { position: absolute; inset: 10px; border-radius: 50%; background: radial-gradient(circle at 50% 42%, #403a35, #1d1a18 68%, #0e0d0c); box-shadow: inset 0 2px 2px rgba(255,255,255,.18), inset 0 -4px 6px rgba(0,0,0,.6), 0 0 0 1.5px rgba(0,0,0,.55); }
.ec-an__knob-line { position: absolute; left: 50%; top: 7px; width: 5px; height: 24px; margin-left: -2.5px; border-radius: 3px; background: linear-gradient(180deg, #fff3d8, var(--an-accent)); box-shadow: 0 0 7px var(--an-accent-soft); }
.ec-an__knob-gloss { position: absolute; inset: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(42% 30% at 38% 30%, rgba(255,255,255,.32), transparent 72%), conic-gradient(from 210deg, rgba(255,255,255,0), rgba(255,255,255,.22) 25deg, rgba(255,255,255,0) 55deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,.12) 205deg, rgba(255,255,255,0) 235deg); mix-blend-mode: screen; }
.ec-an__wash { position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; }
.ec-an__wash::before, .ec-an__wash::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
.ec-an__wash::before { background: rgba(8,6,4,.34); opacity: calc(1 - var(--an-on, 0)); }
.ec-an__wash::after { background: radial-gradient(70% 85% at 38% 64%, var(--an-accent-wash), transparent 72%); opacity: var(--an-on, 0); }
.ec-an__lamp { position: relative; width: 240px; height: 170px; }
.ec-an__light { position: absolute; left: 30px; top: 70px; width: 160px; height: 160px; border-radius: 50%; background: radial-gradient(closest-side, var(--an-accent-soft), transparent); opacity: var(--an-on, 0); pointer-events: none; }
.ec-an__beam { position: absolute; left: 60px; top: 92px; width: 100px; height: 76px; clip-path: polygon(12% 0, 88% 0, 128% 100%, -28% 100%); background: linear-gradient(180deg, rgba(255,222,165,.42), rgba(255,222,165,0)); opacity: var(--an-on, 0); pointer-events: none; }
.ec-an__rose { position: absolute; left: 94px; top: -8px; width: 32px; height: 9px; border-radius: 2px 2px 8px 8px; background: ` +
  METAL_FACE +
  String.raw`; box-shadow: 0 2px 3px rgba(0,0,0,.4); }
.ec-an__cord { position: absolute; left: 109px; top: 0; width: 2px; height: 46px; background: linear-gradient(90deg, #0c0a08, #3a332c, #0c0a08); }
.ec-an__shade { position: absolute; left: 60px; top: 42px; width: 100px; height: 50px; border-radius: 50px 50px 7px 7px / 44px 44px 7px 7px; background: radial-gradient(80% 90% at 34% 20%, rgba(255,255,255,.55), transparent 50%), linear-gradient(180deg, #f4ecdb, #d9ccb2 62%, #b4a587); box-shadow: inset 0 -3px 0 rgba(0,0,0,.18), 0 8px 12px -4px rgba(0,0,0,.5); }
.ec-an__shade::before { content: ""; position: absolute; left: 44px; top: -6px; width: 12px; height: 9px; border-radius: 3px 3px 0 0; background: ` +
  METAL_FACE +
  String.raw`; }
.ec-an__shade::after { content: ""; position: absolute; left: 3px; right: 3px; bottom: -4px; height: 9px; border-radius: 50%; background: radial-gradient(closest-side, #3a2c1c, #18110a); }
.ec-an__bulb { position: absolute; left: 50%; bottom: -17px; z-index: 1; width: 26px; height: 24px; margin-left: -13px; border-radius: 50% 50% 48% 48%; background: radial-gradient(circle at 38% 32%, rgba(255,255,255,.85) 0 3px, rgba(255,246,226,.5) 6px, rgba(206,196,178,.55) 13px); box-shadow: inset 0 -2px 4px rgba(0,0,0,.2); }
.ec-an__bulb::after { content: ""; position: absolute; inset: -6px; border-radius: 50%; background: radial-gradient(circle, #fffef6 0 18%, #ffe2a6 38%, var(--an-accent) 60%, transparent 72%); opacity: var(--an-on, 0); }
.ec-an__chain-rig { position: absolute; left: 136px; top: 80px; width: 20px; height: 1px; transform-origin: 50% 0; transform: rotate(calc(var(--an-swing, 0) * 1deg)); }
.ec-an__chain { position: absolute; left: 50%; top: 0; width: 5px; margin-left: -2.5px; height: calc(46px + var(--an-pull, 0) * 1px); background: radial-gradient(circle at 50% 50%, var(--an-metal-hi) 0 1.1px, var(--an-metal) 1.6px, var(--an-metal-lo) 2.1px, transparent 2.5px) 0 0 / 5px 5px repeat-y; filter: drop-shadow(1px 2px 1px rgba(0,0,0,.4)); }
.ec-an__pull { position: absolute; left: 50%; top: calc(44px + var(--an-pull, 0) * 1px); width: 16px; height: 24px; margin-left: -8px; border-radius: 45% 45% 50% 50% / 32% 32% 68% 68%; cursor: grab; touch-action: none; background: radial-gradient(circle at 34% 28%, var(--an-metal-hi), var(--an-metal) 46%, var(--an-metal-lo)); box-shadow: 0 4px 5px rgba(0,0,0,.45), inset 0 -2px 3px rgba(0,0,0,.3); }
.ec-an__pull::before { content: ""; position: absolute; inset: -14px -16px; }
.ec-an__pull:active { cursor: grabbing; }
.ec-an__fader { position: relative; width: 84px; height: 160px; cursor: pointer; touch-action: none; }
.ec-an__scale { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.ec-an__scale line { stroke: var(--an-text); opacity: .55; stroke-linecap: round; }
.ec-an__scale line.is-major { opacity: .9; }
.ec-an__scale text { fill: var(--an-text); font: 600 9px var(--font-sans, system-ui, sans-serif); text-anchor: end; dominant-baseline: central; opacity: .8; }
.ec-an__slot { position: absolute; left: 50%; top: 10px; bottom: 10px; width: 7px; margin-left: -3.5px; border-radius: 4px; background: #090807; box-shadow: inset 0 1px 3px rgba(0,0,0,.95), 0 1px 0 rgba(255,255,255,.16); }
.ec-an__cap { position: absolute; left: 50%; top: 12px; width: 54px; height: 30px; margin: -15px 0 0 -27px; border-radius: 5px; cursor: grab; transform: translateY(calc(var(--an-fy, 0) * 1px)); background: repeating-linear-gradient(180deg, rgba(0,0,0,.2) 0 1px, rgba(255,255,255,.05) 1px 2px, transparent 2px 4px), linear-gradient(180deg, #57524c, #2a2724 46%, #45403b 54%, #1c1a18); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 -1px 0 rgba(0,0,0,.5), 0 10px 12px -4px rgba(0,0,0,.65), 0 2px 3px rgba(0,0,0,.5); }
.ec-an__cap::after { content: ""; position: absolute; left: 7px; right: 7px; top: 14px; height: 2px; border-radius: 1px; background: #f6f1e6; box-shadow: 0 0 4px rgba(255,255,255,.35); }
.ec-an__cap:active { cursor: grabbing; }
.ec-an__meter { display: flex; flex-direction: column-reverse; gap: 3.5px; padding: 7px; border-radius: 7px; background: linear-gradient(180deg, #0d0c0b, #171513); box-shadow: inset 0 2px 5px rgba(0,0,0,.95), 0 1px 0 rgba(255,255,255,.14), 0 0 0 2px var(--an-metal-lo); }
.ec-an__led { width: 20px; height: 8px; border-radius: 2px; background: #1a2a20; box-shadow: inset 0 1px 1px rgba(0,0,0,.6); transition: background-color .08s linear, box-shadow .08s linear; }
.ec-an__led--a { background: var(--an-accent-off); }
.ec-an__led--r { background: #3a1512; }
.ec-an__led--g.is-lit { background: #8ae6a8; box-shadow: 0 0 6px rgba(138,230,168,.8), inset 0 1px 0 rgba(255,255,255,.5); }
.ec-an__led--a.is-lit { background: var(--an-accent); box-shadow: 0 0 6px var(--an-accent-soft), inset 0 1px 0 rgba(255,255,255,.5); }
.ec-an__led--r.is-lit { background: #ff5a48; box-shadow: 0 0 7px rgba(255,90,72,.85), inset 0 1px 0 rgba(255,255,255,.5); }
.ec-an__card { position: relative; width: 248px; height: 132px; border-radius: 3px; cursor: pointer; color: #2c2620; transform: rotate(-2deg) translateY(calc(var(--an-jolt, 0) * 1px)); background: ` +
  GRAIN +
  String.raw`, repeating-linear-gradient(180deg, transparent 0 21px, rgba(70,110,170,.26) 21px 22px) 0 34px / 100% calc(100% - 34px) no-repeat, linear-gradient(90deg, transparent 28px, rgba(200,60,50,.42) 28px 29px, transparent 29px), linear-gradient(180deg, #fcf8ee, #efe6d1); box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 12px 16px -7px rgba(0,0,0,.5), 0 2px 3px rgba(0,0,0,.28); }
.ec-an__slip-title { position: absolute; left: 40px; top: 11px; font: italic 600 15px/1 Georgia, "Times New Roman", serif; color: #3b332b; }
.ec-an__slip-no { position: absolute; right: 12px; top: 13px; font: 500 11px/1 var(--font-sans, system-ui, sans-serif); color: #6b6055; font-variant-numeric: tabular-nums; }
.ec-an__box { position: absolute; left: 40px; top: 48px; width: 32px; height: 32px; border: 2px solid #3b332b; border-radius: 3px; }
.ec-an__slip-line { position: absolute; left: 84px; top: 57px; font: 500 15px/1 Georgia, "Times New Roman", serif; color: #2f2822; }
.ec-an__sign { position: absolute; left: 40px; bottom: 15px; font: italic 13px/1 Georgia, "Times New Roman", serif; color: #6b6055; }
.ec-an__ink { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; opacity: 0; transform: rotate(-6deg) scale(1.18); transition: opacity .45s ease, transform .45s ease, filter .45s ease; filter: blur(1.5px); }
.ec-an__ink path { fill: none; stroke: var(--an-stamp-ink); stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; }
.ec-an__ink circle { fill: none; stroke: var(--an-stamp-ink); stroke-width: 2; stroke-dasharray: 9 3 14 2 6 3; }
.ec-an.is-inked .ec-an__ink { opacity: .9; transform: rotate(-6deg) scale(1); filter: none; transition: opacity .05s linear, transform .12s ease-out; mix-blend-mode: multiply; }
.ec-an__ink-mask { position: absolute; left: -14px; top: -16px; width: 60px; height: 60px; -webkit-mask-image: repeating-linear-gradient(32deg, #000 0 2px, rgba(0,0,0,.55) 2px 3px), radial-gradient(circle at 60% 40%, #000 50%, rgba(0,0,0,.6)); -webkit-mask-composite: source-in; mask-image: repeating-linear-gradient(32deg, #000 0 2px, rgba(0,0,0,.55) 2px 3px), radial-gradient(circle at 60% 40%, #000 50%, rgba(0,0,0,.6)); mask-composite: intersect; }
.ec-an__stamp { position: absolute; left: 50%; bottom: 50%; z-index: 2; width: 48px; height: 70px; margin-left: -24px; pointer-events: none; transform-origin: 50% 100%; transform: translate(calc(var(--an-sx, 148) * 1px), calc(var(--an-sy, 46) * 1px)) rotate(calc(var(--an-sr, 0) * 1deg)); filter: drop-shadow(3px 7px 5px rgba(0,0,0,.38)); }
.ec-an__stamp-knob { position: absolute; left: 50%; top: 0; width: 24px; height: 22px; margin-left: -12px; border-radius: 50% 50% 46% 46%; background: radial-gradient(circle at 36% 28%, #f2c690, #b0703f 52%, #6a3a1b); }
.ec-an__stamp-neck { position: absolute; left: 50%; top: 18px; width: 12px; height: 28px; margin-left: -6px; background: linear-gradient(90deg, #6a3a1b, #c38552 45%, #7a4524); }
.ec-an__stamp-base { position: absolute; left: 0; right: 0; bottom: 4px; height: 22px; border-radius: 3px; background: ` +
  METAL_FACE +
  String.raw`; box-shadow: inset 0 1px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.25); }
.ec-an__stamp-base::after { content: ""; position: absolute; left: 3px; right: 3px; bottom: -4px; height: 5px; border-radius: 0 0 2px 2px; background: linear-gradient(180deg, #2a2420, var(--an-stamp-ink)); }
.ec-an__well--points { flex-direction: column; gap: 8px; }
.ec-an__map { width: 292px; height: 108px; overflow: visible; }
.ec-an__map path { fill: none; stroke-linecap: butt; }
.ec-an__bed { stroke: #3b332b; stroke-width: 22; stroke-linecap: round; opacity: .7; }
.ec-an__sleepers { stroke: #6e5238; stroke-width: 16; stroke-dasharray: 3 5; }
.ec-an__rail { stroke: var(--an-rail); stroke-width: 9; }
.ec-an__gap { stroke: #4a392a; stroke-width: 5; }
.ec-an__route { opacity: .5; transition: opacity .35s ease; }
.ec-an__route.is-set, .ec-an__route--in { opacity: 1; }
.ec-an__route.is-set .ec-an__rail, .ec-an__route--in .ec-an__rail { stroke: var(--an-rail-lit); }
.ec-an__blade path { fill: var(--an-rail-lit); stroke: rgba(0,0,0,.45); stroke-width: .8; }
.ec-an__blade circle { fill: ` +
  "var(--an-metal-lo)" +
  String.raw`; stroke: rgba(255,255,255,.45); stroke-width: .8; }
.ec-an__end .ec-an__post { fill: #1b1713; stroke: var(--an-metal); stroke-width: 2; }
.ec-an__end .ec-an__lens { fill: #3a2a18; transition: fill .25s ease; }
.ec-an__end.is-lit .ec-an__lens { fill: var(--an-accent); filter: drop-shadow(0 0 4px var(--an-accent)); }
.ec-an__levers { display: flex; gap: 8px; }
.ec-an__lever { position: relative; padding: 8px 11px 8px 22px; border-radius: 6px; cursor: pointer; color: var(--an-metal-ink); font: 650 13px/1 var(--font-sans, system-ui, sans-serif); white-space: nowrap; text-shadow: 0 1px 0 rgba(255,255,255,.45); background: ` +
  METAL_FACE +
  String.raw`; box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,0,0,.25), 0 3px 0 var(--an-metal-lo), 0 6px 8px -2px rgba(0,0,0,.45); transition: transform .14s cubic-bezier(.3,1.6,.5,1), box-shadow .14s ease; }
.ec-an__lever::before { content: ""; position: absolute; left: 8px; top: 50%; width: 8px; height: 8px; margin-top: -4px; border-radius: 50%; background: #3a2a18; box-shadow: inset 0 1px 1px rgba(0,0,0,.6); transition: background-color .2s ease, box-shadow .2s ease; }
.ec-an__lever[aria-checked="true"] { transform: translateY(3px); box-shadow: inset 0 1px 0 rgba(255,255,255,.4), inset 0 2px 4px rgba(0,0,0,.25), 0 0 0 var(--an-metal-lo), 0 2px 3px rgba(0,0,0,.35); }
.ec-an__lever[aria-checked="true"]::before { background: var(--an-accent); box-shadow: 0 0 6px var(--an-accent), inset 0 1px 0 rgba(255,255,255,.6); }
@media (prefers-reduced-motion: reduce) { .ec-an__lever, .ec-an__route, .ec-an__ink { transition: none; } }
.ec-an-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(52% 60% at 30% 20%, var(--an-wall-hi), transparent 72%), radial-gradient(90% 70% at 70% 110%, var(--an-wall-lo), transparent 70%), linear-gradient(180deg, var(--an-wall), var(--an-wall-lo)); }
.ec-an-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; background: repeating-linear-gradient(0deg, rgba(120,90,50,.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 5px); }`;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const f = (x: number) => String(Number(x.toFixed(2)));

function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
}

function knobDial(): string {
  let s = "";
  for (let i = 0; i <= 20; i++) {
    const a = -135 + i * 13.5;
    const major = i % 2 === 0;
    const [x1, y1] = polar(73, a);
    const [x2, y2] = polar(major ? 64 : 68, a);
    s += `<line class="${major ? "is-major" : ""}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width="${major ? 2 : 1.2}" />`;
    if (major) {
      const [tx, ty] = polar(85, a);
      s += `<text x="${f(tx)}" y="${f(ty)}">${i / 2}</text>`;
    }
  }
  const [sx, sy] = polar(59, -135);
  const [ex, ey] = polar(59, 135);
  const d = `M${f(sx)} ${f(sy)} A59 59 0 1 1 ${f(ex)} ${f(ey)}`;
  return `<svg class="ec-an__dial" viewBox="0 0 200 200" aria-hidden="true">${s}<path class="ec-an__track" d="${d}" pathLength="100" /><path class="ec-an__arc" d="${d}" pathLength="100" stroke-dasharray="0.01 200" /></svg>`;
}

function faderScale(): string {
  let s = "";
  for (let k = 0; k <= 10; k++) {
    const y = 12 + 136 * (1 - k / 10);
    const major = k % 2 === 0;
    s += `<line class="${major ? "is-major" : ""}" x1="${major ? 14 : 18}" y1="${f(y)}" x2="26" y2="${f(y)}" stroke-width="${major ? 1.6 : 1}" />`;
    s += `<line class="${major ? "is-major" : ""}" x1="58" y1="${f(y)}" x2="${major ? 70 : 66}" y2="${f(y)}" stroke-width="${major ? 1.6 : 1}" />`;
    if (major) s += `<text x="10" y="${f(y)}">${k}</text>`;
  }
  return `<svg class="ec-an__scale" viewBox="0 0 84 160" aria-hidden="true">${s}</svg>`;
}

const ROUTES = ["M110 55 C165 55 204 20 266 20", "M110 55 L266 55", "M110 55 C165 55 204 90 266 90"];
const track = (d: string) => `<path class="ec-an__bed" d="${d}" /><path class="ec-an__sleepers" d="${d}" /><path class="ec-an__rail" d="${d}" /><path class="ec-an__gap" d="${d}" />`;

function pointsMap(idx: number): string {
  const routes = ROUTES.map((d, i) => `<g class="ec-an__route${i === idx ? " is-set" : ""}">${track(d)}</g>`);
  // Natural order: the engine indexes routes by DOM order and lifts the selected one above the others.
  const ordered = routes.join("");
  const ends = [20, 55, 90]
    .map((y, i) => `<g class="ec-an__end${i === idx ? " is-lit" : ""}"><rect class="ec-an__post" x="271" y="${y - 9}" width="18" height="18" rx="5" /><circle class="ec-an__lens" cx="280" cy="${y}" r="5" /></g>`)
    .join("");
  const angle = [-15, 0, 15][idx];
  return `<svg class="ec-an__map" viewBox="0 0 292 110" aria-hidden="true"><g class="ec-an__route--in">${track("M4 55 L112 55")}</g>${ordered}<g class="ec-an__blade" transform="rotate(${angle} 110 55)"><path d="M108 51.5 L152 54 L152 56 L108 58.5 Z" /><circle cx="110" cy="55" r="4" /></g>${ends}</svg>`;
}

const LEDS = Array.from({ length: 12 }, (_, i) => `<span class="ec-an__led ec-an__led--${i < 7 ? "g" : i < 10 ? "a" : "r"}"></span>`).join("");

function readoutFor(kind: string, initial: number): string {
  const on = initial >= 50;
  const idx = Math.min(2, Math.max(0, Math.round(initial / 50)));
  switch (kind) {
    case "rocker":
      return on ? "Power on" : "Power off";
    case "lamp":
      return on ? "Lamp lit" : "Lamp off";
    case "stamp":
      return on ? "Passed" : "Awaiting stamp";
    case "fader":
      return `Fader at ${Math.round(initial)}`;
    case "points":
      return `Route set: ${["Depot", "Main line", "Siding"][idx]}`;
    default:
      return `Level ${Math.round(initial)}`;
  }
}

function innerFor(v: ControlValues, label: string): string {
  const kind = str(v, "control", "knob");
  const initial = Math.round(Math.max(0, Math.min(100, num(v, "initial", 60))));
  const on = initial >= 50;
  const checked = on ? "true" : "false";
  const idx = Math.min(2, Math.max(0, Math.round(initial / 50)));
  const screws = '<span class="ec-an__screw"></span>'.repeat(4);
  let body: string;
  switch (kind) {
    case "rocker":
      body = `<div class="ec-an__well"><span class="ec-an__jewel" aria-hidden="true"></span><div class="ec-an__rocker" data-ctl="" role="switch" tabindex="0" aria-checked="${checked}" aria-label="${label}"><span class="ec-an__paddle"><span class="ec-an__glowcore"></span><span class="ec-an__mark-i"></span><span class="ec-an__mark-o"></span></span></div></div>`;
      break;
    case "lamp":
      body = `<span class="ec-an__wash" aria-hidden="true"></span><div class="ec-an__well"><div class="ec-an__lamp"><span class="ec-an__light" aria-hidden="true"></span><span class="ec-an__beam" aria-hidden="true"></span><span class="ec-an__rose" aria-hidden="true"></span><span class="ec-an__cord" aria-hidden="true"></span><span class="ec-an__shade" aria-hidden="true"><span class="ec-an__bulb"></span></span><span class="ec-an__chain-rig"><span class="ec-an__chain" aria-hidden="true"></span><span class="ec-an__pull" data-ctl="" role="switch" tabindex="0" aria-checked="${checked}" aria-label="${label}"></span></span></div></div>`;
      break;
    case "fader":
      body = `<div class="ec-an__well"><div class="ec-an__fader">${faderScale()}<span class="ec-an__slot"></span><div class="ec-an__cap" data-ctl="" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${initial}" aria-valuetext="${initial} percent" aria-label="${label}"></div></div><div class="ec-an__meter" aria-hidden="true">${LEDS}</div></div>`;
      break;
    case "stamp":
      body = `<div class="ec-an__well"><div class="ec-an__card" data-ctl="" role="checkbox" tabindex="0" aria-checked="${checked}" aria-label="${label}"><span class="ec-an__slip-title" aria-hidden="true">Inspection slip</span><span class="ec-an__slip-no" aria-hidden="true">No. 0417</span><span class="ec-an__box" aria-hidden="true"><span class="ec-an__ink-mask"><svg class="ec-an__ink" viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" /><path d="M15 29l9 9 18-21" /></svg></span><span class="ec-an__stamp"><span class="ec-an__stamp-knob"></span><span class="ec-an__stamp-neck"></span><span class="ec-an__stamp-base"></span></span></span><span class="ec-an__slip-line" aria-hidden="true">Checked and passed</span><span class="ec-an__sign" aria-hidden="true">Bench 3, second shift</span></div></div>`;
      break;
    case "points": {
      const lever = (name: string, i: number) => `<div class="ec-an__lever" role="radio" tabindex="${i === idx ? 0 : -1}" aria-checked="${i === idx ? "true" : "false"}">${name}</div>`;
      body = `<div class="ec-an__well ec-an__well--points">${pointsMap(idx)}<div class="ec-an__levers" data-ctl="" role="radiogroup" aria-label="${label}">${["Depot", "Main line", "Siding"].map(lever).join("")}</div></div>`;
      break;
    }
    default:
      body = `<div class="ec-an__well"><div class="ec-an__dialwrap">${knobDial()}<div class="ec-an__knob" data-ctl="" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${initial}" aria-valuetext="${initial} percent" aria-label="${label}"><span class="ec-an__knob-rot"><span class="ec-an__knob-cap"><span class="ec-an__knob-line"></span></span></span><span class="ec-an__knob-gloss"></span></div></div></div>`;
  }
  return `<span class="ec-an__enamel" aria-hidden="true"></span>${screws}<span class="ec-an__tag" aria-hidden="true">${label}</span>${body}<span class="ec-an__readout" aria-hidden="true">${esc(readoutFor(kind, initial))}</span>`;
}

export const spec: EcSpec = {
  key: "analog-controls",
  fn: "mountAnalog",
  component: "AnalogControl",
  title: "Analog controls",
  hint: "Pick a control on the right, then drag, click or use the arrow keys, Space and Enter.",
  kind: "widget",
  helpers: ["reduced", "emit", "loop", "spring"],
  engine: ENGINE,
  optionsType: "control: string; initial: number;",
  css: CSS,
  fit: { card: 0.78, stage: 0.5 },
  rootClass: "ec-an",
  stageClass: "ec-an-stage",
  rootAttrs: (v) => `data-control="${esc(str(v, "control", "knob"))}"`,
  events: [{ name: "change", prop: "onValueChange", detail: "{ value: string | number | boolean }", doc: "Fires when the person changes the control: a number for the knob and fader, true/false for switches and the checkbox, the route name for the points." }],
  vars: (v) => {
    const panel = color(v, "panel", "#2f4a43");
    const accent = color(v, "accent", "#ffa53a");
    const metal = METALS[str(v, "metal", "brass")] ?? METALS.brass;
    const text = inkOn(panel, "#1c1712", "#f4ecdc");
    const light = text === "#f4ecdc";
    return {
      "--an-panel": panel,
      "--an-panel-hi": mix(panel, 0.16),
      "--an-panel-lo": mix(panel, -0.34),
      "--an-text": text,
      "--an-text-soft": light ? "rgba(244,236,220,.78)" : "rgba(28,23,18,.72)",
      "--an-text-shadow": light ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.4)",
      "--an-accent": accent,
      "--an-accent-soft": alpha(accent, 0.55),
      "--an-accent-wash": alpha(accent, 0.3),
      "--an-accent-dim": mix(accent, -0.62),
      "--an-accent-off": mix(accent, -0.72),
      "--an-focus": mix(accent, 0.15),
      "--an-cap": mix(accent, -0.1),
      "--an-cap-hi": mix(accent, 0.3),
      "--an-cap-lo": mix(accent, -0.42),
      "--an-stamp-ink": blend(accent, "#a3241c", 0.7),
      "--an-rail": mix(metal.base, -0.25),
      "--an-rail-lit": mix(metal.hi, -0.05),
      "--an-metal": metal.base,
      "--an-metal-hi": metal.hi,
      "--an-metal-lo": metal.lo,
      "--an-metal-ink": metal.ink,
      "--an-wall": blend("#ece0cb", panel, 0.06),
      "--an-wall-lo": blend("#d6c3a3", panel, 0.1),
      "--an-wall-hi": "rgba(255,250,238,.9)",
    };
  },
  options: (v) => ({
    control: str(v, "control", "knob"),
    initial: Math.round(Math.max(0, Math.min(100, num(v, "initial", 60)))),
  }),
  label: (v) => str(v, "label", "Workshop lights") || "Workshop lights",
  inner: innerFor,
};

export const entry: LibraryEntry = {
  key: "analog-controls",
  name: "Analog controls",
  group: "interactive",
  summary: "Six tactile workshop controls on an enamel panel: rotary knob, rocker switch, pull-chain lamp, studio fader, rubber-stamp checkbox and railway points.",
  description:
    "A kit of real form controls dressed as the hardware they borrow from. Each sits on a brass-framed enamel panel with an engraved label plate: a knurled rotary knob with detents and a glowing level arc, an illuminated rocker switch that tilts on a spring, a pendant lamp you switch by tugging its bead chain (it swings back and the bulb flickers into warm light), a studio fader with an LED meter, an inspection slip that a rubber stamp marks with an inky tick, and a railway points lever frame whose blade swings to the route you pick.\n\nEvery one is a working, accessible control with the right ARIA role (switch, slider, checkbox or radiogroup), full keyboard support and an onValueChange callback. Pick the control, label, enamel colour, signal colour, metal finish and starting value; the springs, shadows and textures come with it.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy analog-controls.tsx into your components folder.", "Render <AnalogControl label=\"Workshop lights\" onValueChange={...} />. The control type is set in OPTIONS at the top of the file."],
  usage: `<AnalogControlStage>
  <AnalogControl label="Workshop lights" onValueChange={({ value }) => setLevel(value)} />
</AnalogControlStage>`,
  accessibility:
    "Each variant uses the matching role: the knob and fader are role=\"slider\" with aria-valuenow, aria-valuetext and aria-orientation (arrow keys, Page Up/Down, Home, End); the rocker and pull-chain are role=\"switch\" with aria-checked (Space or Enter); the stamp slip is role=\"checkbox\" (Space or Enter); the points are a role=\"radiogroup\" of role=\"radio\" levers with roving focus and arrow keys. The label plate text is the accessible name, focus rings are drawn in the signal colour, and state is always shown in text as well as colour. With prefers-reduced-motion springs snap straight to their resting state.",
  browserNotes: "DOM, CSS and inline SVG with one requestAnimationFrame loop that sleeps when every spring has settled. Pointer capture keeps drags working outside the control. The ink texture uses CSS mask-composite (a clean tick shows where unsupported).",
  tags: ["form", "switch", "slider", "checkbox", "radio", "knob", "fader", "skeuomorphic"],
  tier: "premium",
  price: { amountMinor: 1900, currency: "USD" },
  tone: "light",
};
