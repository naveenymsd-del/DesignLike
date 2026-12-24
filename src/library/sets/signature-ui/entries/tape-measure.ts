import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Measure the cut", maxLength: 20 },
  { name: "doneLabel", label: "Done label", type: "text", default: "Square and true", maxLength: 20 },
  { name: "caseColor", label: "Case colour", type: "color", default: "#f2b705" },
  { name: "tape", label: "Tape colour", type: "color", default: "#f7d64a" },
  { name: "duration", label: "Work time", type: "range", min: 0.8, max: 4, step: 0.1, default: 2.2, unit: "s" },
  { name: "snap", label: "Snap-back whip", type: "range", min: 0.3, max: 1.5, step: 0.05, default: 1 },
];

const ENGINE = String.raw`function mountTapeMeasure(root/*@: HTMLElement*/, o/*@: TapeMeasureButtonOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const blade = root.querySelector(".sig-tm__blade")/*@ as HTMLElement*/;
  const scale = root.querySelector(".sig-tm__scale")/*@ as HTMLElement*/;
  const live = root.querySelector(".sig-tm__live")/*@ as HTMLElement | null*/;
  // Printed numbers ride with the hook: 0 at the tip, counting back toward the case.
  const marks/*@: HTMLElement[]*/ = [];
  for (let i = 1; i <= 9; i++) {
    const m = document.createElement("span");
    m.className = "sig-tm__num" + (i % 5 === 0 ? " is-red" : "");
    m.textContent = String(i);
    m.style.right = i * 40 + "px";
    scale.appendChild(m);
    marks.push(m);
  }
  let ext = 0;
  let v = 0;
  let tilt = 0;
  let tiltV = 0;
  let target = 0;
  let progress = 0;
  let nextStepAt = 0;
  let mode = "idle";
  let modeAt = 0;
  let hover = false;
  let touched = false;
  let now = 0;
  let demoPrev = 0;
  const maxExt = () => Math.max(40, root.clientWidth - 104);

  function setFace(f/*@: string*/) {
    root.setAttribute("data-face", f);
  }
  function start() {
    if (mode !== "idle" && mode !== "done") return;
    mode = "measure";
    modeAt = now;
    progress = 0;
    nextStepAt = now;
    setFace("a");
    root.setAttribute("aria-busy", "true");
    if (live) live.textContent = "";
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced) {
      const c = t % 7;
      if (c < demoPrev) demoPrev = 0;
      hover = c > 0.3 && c < 6.5;
      if (demoPrev < 0.9 && c >= 0.9) start();
      demoPrev = c;
    }
    const M = maxExt();
    if (mode === "measure") {
      // Uneven progress, like real work: short pulls with pauses in between.
      if (now >= nextStepAt) {
        progress = Math.min(1, progress + 0.12 + Math.random() * 0.22);
        nextStepAt = now + (o.duration / 6) * (0.5 + Math.random());
      }
      if (now - modeAt > o.duration) progress = 1;
      target = progress * M;
      if (progress >= 1 && Math.abs(ext - M) < 2) {
        mode = "hold";
        modeAt = now;
      }
    } else if (mode === "hold") {
      target = M;
      if (now - modeAt > 0.45) {
        mode = "snap";
        modeAt = now;
        root.removeAttribute("aria-busy");
      }
    } else if (mode === "snap") {
      target = 0;
      if (now - modeAt > 0.25 && ext < 1 && Math.abs(v) < 5) {
        mode = "done";
        modeAt = now;
        setFace("c");
        if (live) live.textContent = o.doneLabel;
      }
    } else if (mode === "done") {
      target = hover ? 12 : 0;
      if (now - modeAt > 1.9) {
        mode = "idle";
        setFace("a");
      }
    } else {
      target = hover ? 12 : 0;
    }

    if (reduced) {
      ext = mode === "snap" ? 0 : target;
      v = 0;
    } else {
      // Spring blade. Retracting is a stiff, lightly damped spring: the whip.
      const snapping = mode === "snap";
      const k = snapping ? 520 * o.snap : mode === "measure" ? 140 : 220;
      const c = snapping ? 9 : 20;
      v += ((target - ext) * k - v * c) * dt;
      ext += v * dt;
      if (ext < 0) {
        // The hook slams into the case mouth and bounces back out a little.
        if (v < -60) {
          tiltV += Math.min(60, -v * 0.06 * o.snap);
        }
        ext = 0;
        v = -v * 0.32;
      }
    }
    tiltV += (-tilt * 260 - tiltV * 10) * dt;
    tilt += tiltV * dt;
    blade.style.setProperty("--ext", ext.toFixed(2) + "px");
    root.style.setProperty("--tilt", (reduced ? 0 : tilt).toFixed(2) + "deg");
    root.style.setProperty("--ext", ext.toFixed(2) + "px");
    if (reduced) return mode !== "idle";
    const still = Math.abs(target - ext) < 0.05 && Math.abs(v) < 0.05 && Math.abs(tilt) < 0.01 && Math.abs(tiltV) < 0.05;
    return !(still && mode === "idle") || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const enter = (e/*@: PointerEvent*/) => {
    touched = true;
    if (e.pointerType !== "touch") hover = true;
    loop.kick();
  };
  const leave = () => {
    hover = false;
    loop.kick();
  };
  const click = () => {
    touched = true;
    start();
  };
  const focus = () => {
    if (root.matches(":focus-visible")) {
      touched = true;
      hover = true;
      loop.kick();
    }
  };
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", leave);
  setFace("a");
  return () => {
    loop.stop();
    marks.forEach((m) => m.remove());
    root.removeAttribute("aria-busy");
    root.removeAttribute("data-face");
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
  };
}`;

const CSS = String.raw`.sig-tm { --ext: 0px; --tilt: 0deg; position: relative; isolation: isolate; display: block; width: 392px; height: 100px; padding: 0; border: 0; background: none; cursor: pointer; color: #f6f1e6; font: 650 19px/1 var(--font-display, system-ui, sans-serif); letter-spacing: -0.01em; -webkit-tap-highlight-color: transparent; }
.sig-tm:focus-visible { outline: 2px solid var(--tm-case); outline-offset: 8px; border-radius: 30px; }
.sig-tm__plate { position: absolute; left: 44px; right: 0; top: 20px; bottom: 20px; border-radius: 30px; background: linear-gradient(180deg, #3a3631, #26231f 60%, #1d1b18); box-shadow: inset 0 1px 0 rgba(255,255,255,.12), inset 0 -6px 12px rgba(0,0,0,.35), 0 2px 2px rgba(60,40,15,.35), 0 18px 24px -14px rgba(70,45,15,.6); }
.sig-tm__plate::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 1px, transparent 1px 4px); }
.sig-tm__text { position: absolute; left: 104px; right: 18px; top: 0; bottom: 0; display: grid; align-items: center; z-index: 1; }
.sig-tm__text > span { grid-area: 1 / 1; white-space: nowrap; transition: opacity .2s; }
.sig-tm__c { opacity: 0; color: var(--tm-tape); }
.sig-tm__c::before { content: ""; display: inline-block; width: .38em; height: .74em; margin-right: .5em; border: solid currentColor; border-width: 0 .14em .14em 0; transform: translateY(-.14em) rotate(45deg); vertical-align: middle; }
.sig-tm[data-face="c"] .sig-tm__a { opacity: 0; }
.sig-tm[data-face="c"] .sig-tm__c { opacity: 1; }
.sig-tm__blade { --ext: 0px; position: absolute; z-index: 2; left: 92px; top: 38px; height: 24px; width: var(--ext); overflow: hidden; border-radius: 1px 0 0 1px; background: linear-gradient(180deg, var(--tm-tape-hi) 0%, var(--tm-tape) 30%, var(--tm-tape) 62%, var(--tm-tape-lo) 100%); box-shadow: 0 3px 3px -1px rgba(40,25,5,.45); }
.sig-tm__scale { position: absolute; top: 0; right: 0; width: 400px; height: 100%; background: repeating-linear-gradient(to left, #1d1a14 0 1px, transparent 1px 4px) right top / 100% 5px no-repeat, repeating-linear-gradient(to left, #1d1a14 0 1px, transparent 1px 20px) right top / 100% 9px no-repeat, repeating-linear-gradient(to left, #1d1a14 0 1.4px, transparent 1.4px 40px) right top / 100% 13px no-repeat, linear-gradient(180deg, rgba(255,255,255,.4), rgba(255,255,255,0) 40%); }
.sig-tm__num { position: absolute; bottom: 2px; transform: translateX(50%); font: 700 9.5px/1 var(--font-sans, system-ui, sans-serif); color: #1d1a14; }
.sig-tm__num.is-red { color: #c62a1a; }
.sig-tm__hook { position: absolute; z-index: 3; left: calc(88px + var(--ext)); top: 33px; width: 6px; height: 34px; border-radius: 1.5px; background: linear-gradient(90deg, #8d8a84, #e9e6e0 45%, #6c6964); box-shadow: 1px 2px 2px rgba(30,20,5,.45); }
.sig-tm__hook::after { content: ""; position: absolute; left: 1.5px; top: 6px; width: 3px; height: 3px; border-radius: 50%; background: #55524c; box-shadow: 0 19px 0 #55524c; }
.sig-tm__case { position: absolute; z-index: 4; left: 0; top: 0; width: 100px; height: 100px; border-radius: 30px 30px 30px 26px; background: radial-gradient(110% 90% at 28% 18%, var(--tm-case-hi), var(--tm-case) 50%, var(--tm-case-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), inset 0 -8px 14px rgba(120,70,0,.35), 0 3px 3px rgba(60,40,10,.35), 0 22px 26px -12px rgba(70,45,10,.6); transform: rotate(var(--tilt)); transform-origin: 30% 80%; }
.sig-tm__case::before { content: ""; position: absolute; left: 17px; top: 17px; width: 66px; height: 66px; border-radius: 50%; background: radial-gradient(circle, transparent 0 15px, rgba(0,0,0,0) 15px), repeating-conic-gradient(#24211d 0 6deg, #34302b 6deg 12deg); box-shadow: inset 0 2px 4px rgba(0,0,0,.6), 0 1px 0 rgba(255,255,255,.45); }
.sig-tm__case::after { content: ""; position: absolute; left: 39px; top: 39px; width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffffff, #c9c6c0 40%, #77746e); box-shadow: 0 1px 2px rgba(0,0,0,.5), inset 0 0 0 1px rgba(0,0,0,.2); }
.sig-tm__mouth { position: absolute; z-index: 5; left: 90px; top: 34px; width: 10px; height: 32px; border-radius: 3px; background: linear-gradient(90deg, #1b1916, #3c3833); transform: rotate(var(--tilt)); transform-origin: -60px 30px; }
.sig-tm__live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sig-tm-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(42% 18% at 50% 64%, rgba(90,55,20,.22), transparent 72%), radial-gradient(80% 70% at 15% 10%, rgba(255,250,236,.75), transparent 60%), linear-gradient(180deg, #ead7b6 0%, #dcc49d 100%); }
.sig-tm-stage::before { content: ""; position: absolute; inset: 0; opacity: .6; mix-blend-mode: multiply; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='300'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.003 .09' numOctaves='3' seed='8'/%3E%3CfeColorMatrix values='0 0 0 0 .62 0 0 0 0 .45 0 0 0 0 .26 0 0 0 .9 -.25'/%3E%3C/filter%3E%3Crect width='600' height='300' filter='url(%23w)'/%3E%3C/svg%3E"); pointer-events: none; }
.sig-tm-stage::after { content: ""; position: absolute; left: 50%; top: calc(50% + 84px); width: 140px; height: 2px; margin-left: 60px; background: linear-gradient(90deg, rgba(60,50,40,.0), rgba(60,50,40,.45) 20%, rgba(60,50,40,.35) 80%, rgba(60,50,40,0)); transform: rotate(-1.5deg); pointer-events: none; }
.sig-tm-stage > .sig-tm { position: relative; }`;

export const spec: SigSpec = {
  key: "tape-measure",
  fn: "mountTapeMeasure",
  component: "TapeMeasureButton",
  title: "Tape measure button",
  kind: "button",
  hint: "Hover to tease the hook, click to measure and watch it snap back",
  helpers: ["reduced", "loop"],
  engine: ENGINE,
  optionsType: "doneLabel: string; duration: number; snap: number;",
  css: CSS,
  rootClass: "sig-tm",
  stageClass: "sig-tm-stage",
  vars: (v) => {
    const c = color(v, "caseColor", "#f2b705");
    const t = color(v, "tape", "#f7d64a");
    return {
      "--tm-case": c,
      "--tm-case-hi": mix(c, 0.45),
      "--tm-case-lo": mix(c, -0.25),
      "--tm-tape": t,
      "--tm-tape-hi": mix(t, 0.55),
      "--tm-tape-lo": mix(t, -0.28),
      "--tm-shadow": alpha(c, 0.3),
    };
  },
  options: (v) => ({
    doneLabel: str(v, "doneLabel", "Square and true") || "Square and true",
    duration: num(v, "duration", 2.2),
    snap: num(v, "snap", 1),
  }),
  label: (v) => str(v, "label", "Measure the cut") || "Measure the cut",
  inner: (v, label) =>
    `<span class="sig-tm__plate" aria-hidden="true"></span><span class="sig-tm__text"><span class="sig-tm__a">${label}</span><span class="sig-tm__c" aria-hidden="true">${esc(str(v, "doneLabel", "Square and true") || "Square and true")}</span></span><span class="sig-tm__blade" aria-hidden="true"><span class="sig-tm__scale"></span></span><span class="sig-tm__hook" aria-hidden="true"></span><span class="sig-tm__mouth" aria-hidden="true"></span><span class="sig-tm__case" aria-hidden="true"></span><span class="sig-tm__live" aria-live="polite"></span>`,
};

export const entry: LibraryEntry = {
  key: "tape-measure",
  name: "Tape measure button",
  group: "button",
  summary: "A loading button built from a tape measure: the steel blade runs out with printed ticks as progress, then whips back into the case.",
  description:
    "The progress bar is a real tape measure. A safety-yellow case with a rubber grip ring and a chrome screw sits at the end of the button. Hover and the hook peeks out of the mouth. Click and the curved steel blade runs out across the button in uneven pulls, like real work, with millimetre ticks and printed numbers that ride with the hook.\n\nWhen the work is done the blade holds for a beat, then snaps back on a stiff, lightly damped spring: the hook slams into the mouth, bounces back out a touch and the case kicks on its heel. The label changes to your done text with a tick.\n\nIt is a native <button> with aria-busy while measuring and the done text announced through a polite live region. Set the work time in OPTIONS, or drive it from your own request.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy tape-measure.tsx into your components folder.", "Use <TapeMeasureButton label=\"Measure the cut\" onClick={...} />. OPTIONS.duration sets how long the blade takes to run out."],
  usage: `<TapeMeasureButtonStage>
  <TapeMeasureButton label="Measure the cut" onClick={save} />
</TapeMeasureButtonStage>`,
  accessibility:
    "A real <button> whose name is the label. aria-busy is set while the blade is out and the done text is announced through a polite live region. Keyboard focus shows the hook and a visible outline; Enter and Space start the measurement. With prefers-reduced-motion the blade moves without springs or bounce.",
  browserNotes: "Pure DOM and CSS custom properties driven by a small spring. Works in all evergreen browsers.",
  tags: ["button", "loading", "progress", "tape-measure", "workshop", "signature"],
  tier: "premium",
  price: { amountMinor: 1000, currency: "USD" },
  tone: "light",
};
