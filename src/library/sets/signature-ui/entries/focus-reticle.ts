import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num } from "@/library/entries/_shared";
import { CURSOR_CSS, generateSig, type SigSpec } from "../shared/kit";
import { alpha, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "hunt", label: "Hunting colour", type: "color", default: "#f2a33a" },
  { name: "lock", label: "Locked colour", type: "color", default: "#3fae6a" },
  { name: "huntTime", label: "Hunt duration", type: "range", min: 0.1, max: 1, step: 0.05, default: 0.42, unit: "s" },
  { name: "pad", label: "Bracket padding", type: "range", min: 0, max: 16, step: 1, default: 7, unit: "px" },
  { name: "bracket", label: "Bracket length", type: "range", min: 6, max: 24, step: 1, default: 13, unit: "px" },
  { name: "surface", label: "App surface", type: "color", default: "#f1ece3" },
];

const ENGINE = String.raw`function mountFocusReticle(root/*@: HTMLElement*/, o/*@: FocusReticleCursorOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const SEL = "a[href], button, input, select, textarea, [data-focus-target]";
  let px = -1;
  let py = -1;
  let touched = false;
  let target/*@: Element | null*/ = null;
  let huntT = 0;
  let locked = false;
  let visible = false;
  const r = { x: 0, y: 0, w: 36, h: 36 };
  const vr = { x: 0, y: 0, w: 0, h: 0 };
  let demoIdx = -1;
  let demoNext = 0;
  const cur = sigCursor(root, o.pageWide, (x, y) => {
    touched = true;
    visible = true;
    px = x;
    py = y;
    const el = document.elementFromPoint(x + box().left, y + box().top);
    aim(el ? el.closest(SEL) : null);
    loop.kick();
  }, () => {
    visible = !!target && target === document.activeElement;
    loop.kick();
  });
  const box = () => (o.pageWide ? { left: 0, top: 0 } : root.getBoundingClientRect());
  const ret = document.createElement("div");
  ret.className = "sig-af__ret";
  ret.innerHTML = '<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><b></b><span>AF</span>';
  cur.layer.appendChild(ret);
  const chip = ret.querySelector("span")/*@ as HTMLElement*/;

  function aim(el/*@: Element | null*/) {
    if (el && !(o.pageWide || root.contains(el))) el = null;
    if (el === target) return;
    target = el;
    locked = false;
    huntT = 0;
    ret.classList.remove("is-locked");
    chip.textContent = target ? "AF" : "";
  }
  function goal() {
    if (target) {
      const b = target.getBoundingClientRect();
      const o2 = box();
      return { x: b.left - o2.left - o.pad, y: b.top - o2.top - o.pad, w: b.width + o.pad * 2, h: b.height + o.pad * 2 };
    }
    return { x: px - 18, y: py - 18, w: 36, h: 36 };
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (o.autoplay && !touched && !reduced) {
      const items = Array.from(root.querySelectorAll(SEL));
      if (t >= demoNext && items.length) {
        demoIdx = (demoIdx + 1) % (items.length + 1);
        demoNext = t + (demoIdx === items.length ? 1.1 : 1.7);
        if (demoIdx === items.length) {
          const b = root.getBoundingClientRect();
          px = b.width * 0.62;
          py = b.height * 0.5;
          aim(null);
        } else aim(items[demoIdx]);
      }
      visible = true;
    }
    const g = goal();
    if (!target && px < 0) {
      g.x = vr.x;
      g.y = vr.y;
    }
    // Hunting: the brackets breathe in and out around the subject, then settle and lock.
    huntT += dt;
    let wob = 0;
    if (target && !locked) {
      const k = huntT / o.huntTime;
      wob = Math.exp(-k * 3) * Math.sin(k * 14) * 0.28;
      if (k >= 1 || reduced) {
        locked = true;
        ret.classList.remove("is-locked");
        void ret.offsetWidth;
        ret.classList.add("is-locked");
        chip.textContent = "Locked";
      }
    }
    const tw = g.w * (1 + wob);
    const th = g.h * (1 + wob);
    const tx = g.x - (tw - g.w) / 2;
    const ty = g.y - (th - g.h) / 2;
    if (reduced || dt === 0 || (r.w === 36 && r.x === 0)) {
      r.x = tx;
      r.y = ty;
      r.w = tw;
      r.h = th;
    } else {
      const k = 340;
      const c = 2 * Math.sqrt(k) * 0.72;
      const step = (key/*@: "x" | "y" | "w" | "h"*/, goalV/*@: number*/) => {
        vr[key] += ((goalV - r[key]) * k - vr[key] * c) * dt;
        r[key] += vr[key] * dt;
      };
      step("x", tx);
      step("y", ty);
      step("w", tw);
      step("h", th);
    }
    ret.style.opacity = visible ? "1" : "0";
    ret.style.transform = "translate(" + r.x.toFixed(1) + "px," + r.y.toFixed(1) + "px)";
    ret.style.width = Math.max(10, r.w).toFixed(1) + "px";
    ret.style.height = Math.max(10, r.h).toFixed(1) + "px";
    if (reduced) return false;
    const moving = Math.abs(vr.x) + Math.abs(vr.y) + Math.abs(vr.w) + Math.abs(vr.h) > 0.5 || (!!target && !locked);
    return moving || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);
  // Keyboard users get the same lock on focus (the native cursor is restored by sigCursor).
  const onFocus = (e/*@: FocusEvent*/) => {
    const el = e.target/*@ as Element*/;
    if (!el.matches || !el.matches(":focus-visible")) return;
    touched = true;
    visible = true;
    aim(el.closest(SEL));
    loop.kick();
  };
  const onBlur = () => {
    if (!cur.showing()) {
      visible = false;
      aim(null);
      loop.kick();
    }
  };
  root.addEventListener("focusin", onFocus);
  root.addEventListener("focusout", onBlur);
  return () => {
    loop.stop();
    cur.destroy();
    root.removeEventListener("focusin", onFocus);
    root.removeEventListener("focusout", onBlur);
  };
}`;

const CSS = String.raw`.sig-af { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; min-height: 320px; display: grid; place-items: center; background: radial-gradient(80% 70% at 18% 10%, var(--af-surface-hi), var(--af-surface) 60%, var(--af-surface-lo)); color: #1d1c1a; font-family: var(--font-sans, system-ui, sans-serif); }
.sig-af__cam { width: min(440px, 88%); padding: 12px; border-radius: 22px; background: linear-gradient(180deg, #2a2b2e, #17181a); box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 30px 50px -24px rgba(40,30,20,.55), 0 6px 12px -4px rgba(40,30,20,.35); color: #f2efe8; }
.sig-af__bar { display: flex; gap: 6px; align-items: center; margin-bottom: 10px; font-size: 13px; }
.sig-af__bar button, .sig-af__row a { font: inherit; color: inherit; background: rgba(255,255,255,.07); border: 0; border-radius: 999px; padding: 5px 11px; cursor: pointer; text-decoration: none; }
.sig-af__bar button[aria-pressed="true"] { background: #f2efe8; color: #17181a; }
.sig-af__view { position: relative; height: 150px; border-radius: 12px; overflow: hidden; background: linear-gradient(180deg, #f6c999 0%, #f2a978 34%, #b9877a 52%, #5d6a63 53%, #3e4c47 72%, #2b3632 100%); }
.sig-af__view::before { content: ""; position: absolute; left: -10%; right: -10%; bottom: 22%; height: 40%; background: radial-gradient(60% 100% at 30% 100%, #4c5b55 60%, transparent 61%), radial-gradient(50% 90% at 78% 100%, #56655e 60%, transparent 61%); }
.sig-af__view::after { content: ""; position: absolute; left: 58%; top: 18%; width: 26px; height: 26px; border-radius: 50%; background: radial-gradient(circle, #fff6df, #ffd9a0 60%, rgba(255,217,160,0) 72%); }
.sig-af__subject { position: absolute; z-index: 1; left: 26%; bottom: 26%; width: 34px; height: 46px; border-radius: 16px 16px 6px 6px; background: linear-gradient(180deg, #2b2f2d, #1c201e); border: 0; padding: 0; cursor: pointer; }
.sig-af__row { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; font-size: 13px; }
.sig-af__shutter { width: 44px; height: 44px; border-radius: 50%; border: 3px solid #f2efe8; background: radial-gradient(circle, #f2efe8 0 56%, transparent 58%); cursor: pointer; padding: 0; }
.sig-af__ret { position: absolute; left: 0; top: 0; width: 36px; height: 36px; color: var(--af-hunt); opacity: 0; transition: opacity .2s, color .15s; pointer-events: none; }
.sig-af__ret i { position: absolute; width: var(--af-len); height: var(--af-len); border: 0 solid currentColor; filter: drop-shadow(0 0 1px rgba(0,0,0,.6)); }
.sig-af__ret .tl { left: 0; top: 0; border-width: 2px 0 0 2px; }
.sig-af__ret .tr { right: 0; top: 0; border-width: 2px 2px 0 0; }
.sig-af__ret .bl { left: 0; bottom: 0; border-width: 0 0 2px 2px; }
.sig-af__ret .br { right: 0; bottom: 0; border-width: 0 2px 2px 0; }
.sig-af__ret b { position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 50%; background: currentColor; }
.sig-af__ret span { position: absolute; left: 0; top: -20px; padding: 1px 6px; border-radius: 4px; background: var(--af-hunt); color: #17140f; font: 600 11px/16px var(--font-sans, system-ui, sans-serif); white-space: nowrap; }
.sig-af__ret span:empty { display: none; }
.sig-af__ret.is-locked span { background: var(--af-lock); color: #fff; }
.sig-af__ret.is-locked { color: var(--af-lock); animation: sig-af-blink .36s steps(1) 2; }
@keyframes sig-af-blink { 50% { opacity: .15; } }
.sig-af-stage { display: grid; overflow: hidden; }
.sig-af-stage > .sig-af { position: absolute; inset: 0; min-height: 0; }
${CURSOR_CSS}`;

export const spec: SigSpec = {
  key: "focus-reticle",
  fn: "mountFocusReticle",
  component: "FocusReticleCursor",
  title: "Focus reticle cursor",
  kind: "surface",
  cursor: true,
  hint: "Point at a control or press Tab: the brackets hunt, then lock",
  helpers: ["reduced", "loop", "cursor"],
  engine: ENGINE,
  optionsType: "huntTime: number; pad: number;",
  css: CSS,
  rootClass: "sig-af",
  stageClass: "sig-af-stage",
  vars: (v) => {
    const surface = color(v, "surface", "#f1ece3");
    return {
      "--af-surface": surface,
      "--af-surface-hi": mix(surface, 0.5),
      "--af-surface-lo": mix(surface, -0.12),
      "--af-hunt": color(v, "hunt", "#f2a33a"),
      "--af-lock": color(v, "lock", "#3fae6a"),
      "--af-len": `${num(v, "bracket", 13)}px`,
      "--af-shadow": alpha("#2a1e10", 0.4),
    };
  },
  options: (v) => ({
    huntTime: num(v, "huntTime", 0.42),
    pad: num(v, "pad", 7),
  }),
  inner: () =>
    `<div class="sig-af__cam"><div class="sig-af__bar"><button type="button" aria-pressed="true">Photo</button><button type="button" aria-pressed="false">Portrait</button><button type="button" aria-pressed="false">Night</button></div><div class="sig-af__view"><button type="button" class="sig-af__subject" aria-label="Focus on the walker"></button></div><div class="sig-af__row"><a href="#grid">Grid lines</a><button type="button" class="sig-af__shutter" aria-label="Shutter"></button><a href="#histogram">Histogram</a></div></div>`,
};

export const entry: LibraryEntry = {
  key: "focus-reticle",
  name: "Focus reticle cursor",
  group: "cursor",
  summary: "Camera autofocus brackets follow your pointer, hunt in and out over a control, then snap to its edges and blink to confirm focus.",
  description:
    "Your pointer becomes the autofocus point of a mirrorless camera. Over empty space it is a small square of corner brackets. Move onto anything you can press and the brackets hunt the way contrast-detect autofocus does, breathing in and out around the subject, then lock to its exact edges with a double confirm blink and a small Locked tag.\n\nThe brackets travel on a slightly under-damped spring, so moving between buttons feels like a lens racking focus. It works with the keyboard too: tab to a control and the reticle locks onto it, which makes a striking focus indicator.\n\nIt wraps any content and targets links, buttons, inputs and anything marked data-focus-target. Scoped to the container by default; pass pageWide for the whole page.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy focus-reticle.tsx into your components folder.", "Wrap any UI: <FocusReticleCursor>...</FocusReticleCursor>. Add data-focus-target to non-interactive things you want it to lock onto."],
  usage: `<FocusReticleCursor style={{ height: 420 }}>
  <YourToolbar />
</FocusReticleCursor>`,
  accessibility:
    "The reticle is an aria-hidden overlay that ignores pointer events; your controls keep their own semantics and focus styles. On keyboard focus the reticle locks onto the focused element as an extra indicator. The native cursor is hidden only for a mouse with motion allowed and comes back on touch or any key press. With prefers-reduced-motion the brackets jump straight to their target without hunting.",
  browserNotes: "DOM and CSS only, driven by a small spring loop that sleeps when settled. Works in all evergreen browsers.",
  tags: ["cursor", "camera", "autofocus", "focus", "reticle", "signature"],
  tier: "premium",
  price: { amountMinor: 1000, currency: "USD" },
  tone: "light",
};
