import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Fold the letter", maxLength: 20 },
  { name: "doneLabel", label: "Folded label", type: "text", default: "On its way", maxLength: 14 },
  { name: "front", label: "Front paper", type: "color", default: "#e2765a" },
  { name: "back", label: "Back paper", type: "color", default: "#f3ead9" },
  { name: "ink", label: "Print ink", type: "color", default: "#2f4a78" },
  {
    name: "pattern",
    label: "Back print",
    type: "select",
    options: [
      { value: "waves", label: "Seigaiha waves" },
      { value: "dots", label: "Hemp dots" },
      { value: "plain", label: "Plain" },
    ],
    default: "waves",
  },
  { name: "spring", label: "Paper spring", type: "range", min: 0.5, max: 1.6, step: 0.05, default: 1 },
];

const ENGINE = String.raw`function mountOrigami(root/*@: HTMLElement*/, o/*@: OrigamiButtonOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const live = root.querySelector(".sig-or__live")/*@ as HTMLElement | null*/;
  let a = 0;
  let v = 0;
  let target = 0;
  let lift = 0;
  let face = "a";
  let folding = false;
  let holdUntil = -1;
  let now = 0;
  let touched = false;
  let demoPrev = 0;

  const apply = () => {
    const s = Math.sin((Math.min(180, Math.max(0, a)) * Math.PI) / 180);
    root.style.setProperty("--a", a.toFixed(2));
    root.style.setProperty("--s", s.toFixed(3));
    root.style.setProperty("--k", (Math.min(180, Math.max(0, a)) / 180).toFixed(3));
  };
  function setFace(f/*@: string*/) {
    face = f;
    root.setAttribute("data-face", f);
    if (live) live.textContent = f === "b" ? o.doneLabel : "";
  }
  function fold() {
    if (folding) return;
    folding = true;
    target = 180;
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced) {
      const c = t % 6.4;
      if (c < demoPrev) demoPrev = 0;
      lift = c > 0.4 && c < 1.4 ? 1 : 0;
      if (demoPrev < 1.4 && c >= 1.4) fold();
      if (demoPrev < 4.6 && c >= 4.6) fold();
      demoPrev = c;
    }
    if (!folding) target = lift * 28;
    if (folding && holdUntil < 0 && a > 177 && Math.abs(v) < 60) {
      holdUntil = now + 0.55;
      root.classList.add("is-creased");
    }
    if (holdUntil > 0 && now >= holdUntil) {
      holdUntil = -1;
      setFace(face === "a" ? "b" : "a");
      target = 0;
      folding = false;
    }
    if (reduced || dt === 0) {
      a = target;
      v = 0;
    } else {
      // Paper is light and springy: a stiff spring with little damping overshoots and settles.
      const k = 150 * o.spring;
      const c = 13 / Math.sqrt(o.spring);
      v += ((target - a) * k - v * c) * dt;
      a += v * dt;
      if (a > 182) {
        a = 182;
        v = -Math.abs(v) * 0.25;
      }
    }
    apply();
    if (reduced) return false;
    return folding || holdUntil > 0 || Math.abs(target - a) > 0.05 || Math.abs(v) > 0.05 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    if (e.pointerType === "touch") return;
    const r = root.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    lift = Math.max(0.25, Math.min(1, (x - 0.35) / 0.55));
    loop.kick();
  };
  const leave = () => {
    lift = 0;
    loop.kick();
  };
  const click = () => {
    touched = true;
    fold();
  };
  const focus = () => {
    if (root.matches(":focus-visible")) {
      lift = 0.8;
      loop.kick();
    }
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", leave);
  setFace("a");
  apply();
  return () => {
    loop.stop();
    root.classList.remove("is-creased");
    root.removeAttribute("data-face");
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
  };
}`;

const FIBRE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.04 .9' numOctaves='3' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 -.22'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23f)'/%3E%3C/svg%3E")`;

const CSS = String.raw`.sig-or { --a: 0; --s: 0; --k: 0; position: relative; display: inline-block; width: 300px; height: 88px; padding: 0; border: 0; background: none; cursor: pointer; color: var(--or-on-front); font: 650 20px/1 var(--font-display, system-ui, sans-serif); letter-spacing: -0.01em; -webkit-tap-highlight-color: transparent; }
.sig-or:focus-visible { outline: 2px solid var(--or-ink); outline-offset: 8px; border-radius: 4px; }
.sig-or__sheet { position: absolute; inset: 0; perspective: 900px; }
.sig-or__hole { position: absolute; left: 50%; top: 0; width: 50%; height: 100%; border-radius: 0 3px 3px 0; background: radial-gradient(80% 60% at 30% 50%, rgba(40,50,30,calc(var(--k) * .16)), transparent 80%); }
.sig-or__base, .sig-or__front, .sig-or__back { position: absolute; top: 0; height: 100%; overflow: hidden; }
.sig-or__base { left: 0; width: 50%; border-radius: 3px 0 0 3px; box-shadow: 0 1px 1px rgba(60,40,30,.25), 0 14px 22px -14px rgba(60,40,30,.55); }
.sig-or__flap { position: absolute; left: 50%; top: 0; width: 50%; height: 100%; transform-origin: 0 50%; transform-style: preserve-3d; transform: rotateY(calc(var(--a) * -1deg)) translateZ(calc(var(--s) * .5px)); }
.sig-or__front { inset: 0; border-radius: 0 3px 3px 0; background: var(--or-front-paper); backface-visibility: hidden; box-shadow: 0 1px 1px rgba(60,40,30,.25), calc(var(--s) * -10px) calc(8px + var(--s) * 14px) calc(14px + var(--s) * 18px) calc(-12px + var(--s) * 2px) rgba(60,40,30,calc(.5 + var(--s) * .1)); }
.sig-or__back { inset: 0; border-radius: 3px 0 0 3px; transform: rotateY(180deg); backface-visibility: hidden; background: var(--or-back-paper); display: grid; place-items: center; color: var(--or-ink); }
.sig-or__text { position: absolute; top: 0; left: 0; width: 300px; height: 100%; display: grid; place-items: center; }
.sig-or__front .sig-or__text { left: -150px; }
.sig-or__text > span { grid-area: 1 / 1; white-space: nowrap; text-shadow: 0 1px 0 rgba(255,255,255,.18), 0 -1px 0 rgba(80,20,10,.25); }
.sig-or__fb, .sig-or__bb { visibility: hidden; }
.sig-or[data-face="b"] .sig-or__fa, .sig-or[data-face="b"] .sig-or__ba { visibility: hidden; }
.sig-or[data-face="b"] .sig-or__fb, .sig-or[data-face="b"] .sig-or__bb { visibility: visible; }
.sig-or__msg { position: relative; display: grid; justify-items: center; gap: 6px; font-size: 15px; font-weight: 700; letter-spacing: 0; }
.sig-or__msg > span { grid-area: 2 / 1; white-space: nowrap; }
.sig-or__msg svg { grid-area: 1 / 1; width: 30px; height: 22px; }
.sig-or__shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(40,20,10,calc(var(--s) * .38)), rgba(40,20,10,calc(var(--s) * .12)) 40%, rgba(255,240,220,calc(var(--s) * .14))); }
.sig-or__back::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(270deg, rgba(40,30,20,calc((1 - var(--k)) * .5)), rgba(255,250,240,.1) 60%); }
.sig-or__cast { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(270deg, rgba(40,20,10,calc(var(--s) * .3)), transparent calc(20% + var(--k) * 70%)); }
.sig-or__crease { position: absolute; top: 0; bottom: 0; width: 6px; pointer-events: none; opacity: 0; transition: opacity .6s; }
.sig-or__base .sig-or__crease { right: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.22) 60%, rgba(60,25,15,.22)); }
.sig-or__front .sig-or__crease { left: 0; background: linear-gradient(90deg, rgba(60,25,15,.26), rgba(255,255,255,.12) 40%, transparent); }
.sig-or.is-creased .sig-or__crease { opacity: 1; }
.sig-or__base, .sig-or__front { background-image: ${FIBRE}, linear-gradient(170deg, rgba(255,255,255,.14), rgba(0,0,0,.06)); background-color: var(--or-front-paper); }
.sig-or__back { background: linear-gradient(160deg, rgba(255,255,255,.35), rgba(0,0,0,.06)), var(--or-print), var(--or-back-paper); }
.sig-or__live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sig-or-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(34% 16% at 52% 60%, rgba(70,80,50,.2), transparent 70%), radial-gradient(90% 75% at 16% 10%, rgba(255,255,250,.85), transparent 60%), linear-gradient(180deg, var(--or-set-hi) 0%, var(--or-set) 60%, var(--or-set-lo) 100%); }
.sig-or-stage::before { content: ""; position: absolute; inset: 0; opacity: .5; background-image: ${FIBRE}; pointer-events: none; }
.sig-or-stage > .sig-or { position: relative; }`;

function arcs(ink: string): string {
  const c = alpha(ink, 0.4);
  return `radial-gradient(circle at 50% 100%, transparent 4px, ${c} 4px 5px, transparent 5px 8px, ${c} 8px 9px, transparent 9px 12px, ${c} 12px 13px, transparent 13px)`;
}
const PRINTS: Record<string, (ink: string) => string> = {
  waves: (ink) => `${arcs(ink)} 13px 6.5px / 26px 13px, ${arcs(ink)} 0 0 / 26px 13px`,
  dots: (ink) => `radial-gradient(${alpha(ink, 0.38)} 1.4px, transparent 1.8px) 0 0 / 11px 11px, radial-gradient(${alpha(ink, 0.22)} 1.1px, transparent 1.5px) 5.5px 5.5px / 11px 11px`,
  plain: () => "linear-gradient(transparent, transparent)",
};

const CRANE = `<svg viewBox="0 0 30 22" aria-hidden="true"><path d="M1 15 L12 11 L15 21 Z" fill="currentColor" opacity=".55"/><path d="M12 11 L19 1 L15 21 Z" fill="currentColor"/><path d="M15 21 L19 9 L23 13 Z" fill="currentColor" opacity=".75"/><path d="M19 9 L27 4 L29 6 L23 13 Z" fill="currentColor" opacity=".9"/></svg>`;

export const spec: SigSpec = {
  key: "origami",
  fn: "mountOrigami",
  component: "OrigamiButton",
  title: "Origami button",
  kind: "button",
  hint: "Hover to lift the corner, click to fold it over",
  helpers: ["reduced", "loop"],
  engine: ENGINE,
  optionsType: "doneLabel: string; spring: number;",
  css: CSS,
  rootClass: "sig-or",
  stageClass: "sig-or-stage",
  vars: (v) => {
    const front = color(v, "front", "#e2765a");
    const back = color(v, "back", "#f3ead9");
    const ink = color(v, "ink", "#2f4a78");
    const print = PRINTS[str(v, "pattern", "waves")] ?? PRINTS.waves;
    return {
      "--or-front-paper": front,
      "--or-back-paper": back,
      "--or-ink": ink,
      "--or-on-front": mix(back, 0.5),
      "--or-print": print(ink),
      "--or-set": blend(back, "#b9c9a6", 0.62),
      "--or-set-hi": blend(back, "#d6e0c7", 0.5),
      "--or-set-lo": blend(back, "#9db08a", 0.7),
    };
  },
  options: (v) => ({ doneLabel: str(v, "doneLabel", "On its way") || "On its way", spring: num(v, "spring", 1) }),
  label: (v) => str(v, "label", "Fold the letter") || "Fold the letter",
  rootAttrs: (v) => `data-print="${esc(str(v, "pattern", "waves"))}"`,
  inner: (v, label) => {
    const done = esc(str(v, "doneLabel", "On its way") || "On its way");
    const text = `<span class="sig-or__text"><span class="sig-or__fa">${label}</span><span class="sig-or__fb" aria-hidden="true">${done}</span></span>`;
    return `<span class="sig-or__sheet"><span class="sig-or__hole" aria-hidden="true"></span><span class="sig-or__base">${text}<span class="sig-or__cast" aria-hidden="true"></span><span class="sig-or__crease" aria-hidden="true"></span></span><span class="sig-or__flap" aria-hidden="true"><span class="sig-or__front">${text}<span class="sig-or__shade"></span><span class="sig-or__crease"></span></span><span class="sig-or__back"><span class="sig-or__msg">${CRANE}<span class="sig-or__bb">${done}</span><span class="sig-or__ba">${label}</span></span></span></span></span><span class="sig-or__live" aria-live="polite"></span>`;
  },
};

export const entry: LibraryEntry = {
  key: "origami",
  name: "Origami button",
  group: "button",
  summary: "A sheet of two-tone washi paper. Hover lifts the corner, click folds it over the crease to show the printed back, then it opens on the next state.",
  description:
    "The button is a real folded note: coral washi with long fibres on the front, a cream back printed with seigaiha waves or hemp dots and a small paper crane. Move toward the right edge and the free half lifts off the desk, shading darker as it turns away from the light and casting a soft shadow back across the sheet.\n\nClick and it folds right over the crease on a light, springy paper spring: the flap overshoots, settles flat on the left half and shows the next state printed on its back. Then it opens again on that state. From then on a faint crease stays in the middle of the sheet, the way paper remembers a fold.\n\nAll of it is CSS 3D transforms and custom properties driven by one small spring. It is a native <button>; the folded state is announced through a polite live region.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy origami.tsx into your components folder.", "Use <OrigamiButton label=\"Fold the letter\" onClick={...} /> like any button. Keep the folded label short: it is printed on one half of the sheet."],
  usage: `<OrigamiButtonStage>
  <OrigamiButton label="Fold the letter" onClick={send} />
</OrigamiButtonStage>`,
  accessibility:
    "A real <button>; its name is the main label, while the flap copies and the folded label are aria-hidden. The folded state is announced through a polite live region. Keyboard focus lifts the corner and Enter or Space folds it. With prefers-reduced-motion the sheet changes state without the fold animation.",
  browserNotes: "CSS 3D transforms with backface-visibility and calc() inside box-shadow. Works in current Chrome, Edge, Safari and Firefox.",
  tags: ["button", "origami", "paper", "fold", "3d", "signature"],
  tier: "premium",
  price: { amountMinor: 800, currency: "USD" },
  tone: "light",
};
