import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Take the shot", maxLength: 20 },
  { name: "hoverLabel", label: "Hover label", type: "text", default: "Hold still", maxLength: 20 },
  { name: "doneLabel", label: "Done label", type: "text", default: "Captured", maxLength: 20 },
  { name: "accent", label: "Accent", type: "color", default: "#e8572a" },
  { name: "metal", label: "Blade metal", type: "color", default: "#3a3f47" },
  { name: "blades", label: "Blades", type: "range", min: 5, max: 12, step: 1, default: 9 },
  { name: "loading", label: "Loading time", type: "range", min: 0.6, max: 3, step: 0.1, default: 1.4, unit: "s" },
];

const ENGINE = String.raw`function mountAperture(root/*@: HTMLElement*/, o/*@: ApertureButtonOptions*/)/*@: () => void*/ {
  /*@type Tween = { a0: number; a1: number; t0: number; dur: number; open: boolean; then?: () => void };
  type Timer = { at: number; fn: () => void };*/
  const reduced = sigReduced();
  const [mr, mg, mb] = sigRgb(o.metal);
  const [ar, ag, ab] = sigRgb(o.accent);
  const layer = sigCanvas(root, "sig-ap__iris", o.maxDpr, () => loop.kick());
  const live = root.querySelector(".sig-ap__live")/*@ as HTMLElement | null*/;
  let a = 1;
  let spin = 0;
  let spinV = 0;
  let now = 0;
  let face = "a";
  let busy = false;
  let loading = false;
  let hovered = false;
  let touched = false;
  let demoPrev = 0;
  let tween/*@: Tween | null*/ = null;
  const timers/*@: Timer[]*/ = [];

  const shade = (k/*@: number*/, al/*@: number*/) => "rgba(" + Math.round(Math.min(255, mr * k)) + "," + Math.round(Math.min(255, mg * k)) + "," + Math.round(Math.min(255, mb * k)) + "," + al + ")";

  function setFace(f/*@: string*/) {
    face = f;
    root.setAttribute("data-face", f);
    if (live) live.textContent = f === "c" ? o.doneLabel : "";
  }
  function go(a1/*@: number*/, dur/*@: number*/, then/*@?: () => void*/) {
    if (reduced) {
      a = a1;
      if (then) then();
      loop.kick();
      return;
    }
    tween = { a0: a, a1, t0: now, dur, open: a1 > a, then };
    loop.kick();
  }
  function after(sec/*@: number*/, fn/*@: () => void*/) {
    timers.push({ at: now + sec, fn });
    loop.kick();
  }
  function swapTo(f/*@: string*/) {
    if (face === f) return;
    go(0, 0.24, () => {
      setFace(f);
      go(1, 0.42);
    });
  }
  function shoot() {
    if (busy) return;
    busy = true;
    go(0.34, 0.28, () => {
      loading = true;
      root.setAttribute("aria-busy", "true");
      after(o.loading, () => {
        loading = false;
        root.removeAttribute("aria-busy");
        go(0, 0.16, () => {
          setFace("c");
          go(1, 0.46, () =>
            after(1.5, () => {
              busy = false;
              swapTo(hovered ? "b" : "a");
            }),
          );
        });
      });
    });
  }

  // Iris: N blades, each a large plate lying outside one edge of the aperture polygon.
  function iris(ctx/*@: CanvasRenderingContext2D*/, cx/*@: number*/, cy/*@: number*/, R/*@: number*/, open/*@: number*/, rot/*@: number*/, n/*@: number*/, line/*@: number*/) {
    const r = Math.max(0.001, open) * (R / Math.cos(Math.PI / n)) * 1.02;
    const L = R * 3 + r;
    const vx/*@: number[]*/ = [];
    const vy/*@: number[]*/ = [];
    for (let k = 0; k < n; k++) {
      const th = rot + (k / n) * Math.PI * 2;
      vx.push(cx + Math.cos(th) * r);
      vy.push(cy + Math.sin(th) * r);
    }
    const blade = (k/*@: number*/) => {
      const j = (k + 1) % n;
      let ex = vx[j] - vx[k];
      let ey = vy[j] - vy[k];
      const el = Math.hypot(ex, ey) || 1;
      ex /= el;
      ey /= el;
      let nx = (vx[k] + vx[j]) / 2 - cx;
      let ny = (vy[k] + vy[j]) / 2 - cy;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      const ax = vx[k];
      const ay = vy[k];
      const bx = ax + ex * L;
      const by = ay + ey * L;
      const dx = ax + (nx * 0.8 - ex * 0.6) * L;
      const dy = ay + (ny * 0.8 - ey * 0.6) * L;
      const qx = ax + nx * L * 0.55 + ex * L * 0.05;
      const qy = ay + ny * L * 0.55 + ey * L * 0.05;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + nx * L, by + ny * L);
      ctx.lineTo(dx, dy);
      ctx.quadraticCurveTo(qx, qy, ax, ay);
      ctx.closePath();
      const g = ctx.createLinearGradient(ax + ex * r * 0.5, ay + ey * r * 0.5, ax + ex * r * 0.5 + nx * R, ay + ey * r * 0.5 + ny * R);
      g.addColorStop(0, shade(1.45, 1));
      g.addColorStop(0.16, shade(1.05, 1));
      g.addColorStop(1, shade(0.5, 1));
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = line * 6;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + ex * L * 0.5, ay + ey * L * 0.5);
      ctx.strokeStyle = "rgba(255,255,255,0.24)";
      ctx.lineWidth = line;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(qx, qy, dx, dy);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = line;
      ctx.stroke();
    };
    for (let k = 0; k < n; k++) blade(k);
    // Re-draw the first blade where it overlaps the last, so every blade rests on its neighbour.
    ctx.save();
    const p = n - 1;
    const ex = vx[0] - vx[p];
    const ey = vy[0] - vy[p];
    const ox = (vx[p] + vx[0]) / 2 - cx;
    const oy = (vy[p] + vy[0]) / 2 - cy;
    const ol = Math.hypot(ox, oy) || 1;
    ctx.beginPath();
    ctx.moveTo(vx[p] - ex * 20, vy[p] - ey * 20);
    ctx.lineTo(vx[0] + ex * 20, vy[0] + ey * 20);
    ctx.lineTo(vx[0] + ex * 20 + (ox / ol) * L * 2, vy[0] + ey * 20 + (oy / ol) * L * 2);
    ctx.lineTo(vx[p] - ex * 20 + (ox / ol) * L * 2, vy[p] - ey * 20 + (oy / ol) * L * 2);
    ctx.closePath();
    ctx.clip();
    blade(0);
    ctx.restore();
  }

  function lens(ctx/*@: CanvasRenderingContext2D*/, cx/*@: number*/, cy/*@: number*/, r/*@: number*/) {
    const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, 0, cx, cy, r);
    g.addColorStop(0, "rgba(" + ar + "," + ag + "," + ab + ",0.5)");
    g.addColorStop(0.4, "rgba(26,22,40,0.96)");
    g.addColorStop(1, "rgba(4,5,8,1)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Coating reflections: a green-magenta pair, like real multicoated glass.
    ctx.lineWidth = Math.max(1, r * 0.05);
    ctx.strokeStyle = "rgba(120,255,170,0.28)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, -2.5, -1.6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(" + ar + "," + ag + "," + ab + ",0.35)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.8, 0.5, 1.2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.32, cy - r * 0.36, r * 0.12, r * 0.07, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    now = t;
    if (o.autoplay && !touched && !reduced) {
      const c = t % 7.5;
      if (c < demoPrev) demoPrev = 0;
      if (demoPrev < 0.8 && c >= 0.8) {
        hovered = true;
        swapTo("b");
      }
      if (demoPrev < 2.2 && c >= 2.2) shoot();
      if (demoPrev < 6.6 && c >= 6.6) hovered = false;
      demoPrev = c;
    }
    for (let i = timers.length - 1; i >= 0; i--) {
      if (now >= timers[i].at) {
        const fn = timers[i].fn;
        timers.splice(i, 1);
        fn();
      }
    }
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.dur);
      // Close with gathering speed, open with a small mechanical overshoot.
      const e = tween.open ? 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2) : k * k * k;
      a = tween.a0 + (tween.a1 - tween.a0) * e;
      if (k >= 1) {
        a = tween.a1;
        const then = tween.then;
        tween = null;
        if (then) then();
      }
    }
    // Spin spins up and coasts down: a motor, not a constant rotation.
    spinV += ((loading ? 6 : 0) - spinV) * Math.min(1, dt * (loading ? 3 : 5));
    if (!reduced) spin += spinV * dt;

    const { ctx, dpr, w, h } = layer;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const n = Math.round(o.blades);
    // Iris badge beside the label: a tiny real lens.
    const bx = h * 0.52;
    const by = h / 2;
    const br = h * 0.29;
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#050608";
    ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    lens(ctx, bx, by, br * 0.9);
    const stop = face === "b" ? 0.8 : face === "c" ? 0.95 : 0.5;
    iris(ctx, bx, by, br, stop * Math.max(0.35, a), 0.4 + (1 - stop) * 1.2 + spin * 0.5, n, 0.6);
    ctx.restore();
    const ring = ctx.createLinearGradient(bx, by - br, bx, by + br);
    ring.addColorStop(0, "rgba(255,255,255,0.45)");
    ring.addColorStop(1, "rgba(255,255,255,0.05)");
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = ring;
    ctx.beginPath();
    ctx.arc(bx, by, br + 0.8, 0, Math.PI * 2);
    ctx.stroke();

    // The big iris sweeping over the whole face.
    if (a < 0.999) {
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.hypot(w, h) / 2 + 4;
      if (loading || a < 0.6) {
        ctx.fillStyle = "#040507";
        ctx.fillRect(0, 0, w, h);
        lens(ctx, cx, cy, Math.max(4, a * R * 0.9));
      }
      iris(ctx, cx, cy, R, a, 0.3 + (1 - a) * 1.15 + spin, n, 1);
    }

    if (reduced) return false;
    // At rest (open, nothing pending) the loop sleeps; only the autoplay demo keeps it awake.
    return !!tween || timers.length > 0 || loading || Math.abs(spinV) > 0.01 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const enter = (e/*@: PointerEvent*/) => {
    touched = true;
    hovered = true;
    if (e.pointerType !== "touch" && !busy) swapTo("b");
  };
  const leave = () => {
    hovered = false;
    if (!busy) swapTo("a");
  };
  const click = () => {
    touched = true;
    shoot();
  };
  const focus = () => {
    if (root.matches(":focus-visible")) {
      touched = true;
      hovered = true;
      if (!busy) swapTo("b");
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
    layer.destroy();
    root.removeAttribute("data-face");
    root.removeAttribute("aria-busy");
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
  };
}`;

const CSS = String.raw`.sig-ap { position: relative; isolation: isolate; overflow: hidden; display: inline-grid; place-items: center; width: 304px; height: 84px; padding: 0 26px 0 80px; border: 0; border-radius: 42px; cursor: pointer; color: var(--ap-text); font: 650 20px/1 var(--font-display, system-ui, sans-serif); letter-spacing: -0.01em; background: radial-gradient(120% 160% at 30% -20%, var(--ap-body-hi), var(--ap-body) 55%, var(--ap-body-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 0 -10px 20px rgba(0,0,0,.45), 0 0 0 3px var(--ap-rim), 0 0 0 4px rgba(0,0,0,.55), 0 2px 3px rgba(30,24,16,.35), 0 26px 40px -18px rgba(40,30,20,.65); -webkit-tap-highlight-color: transparent; }
.sig-ap::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 3px); pointer-events: none; }
.sig-ap[data-face="b"] { background: radial-gradient(120% 160% at 30% -20%, var(--ap-accent-hi), var(--ap-accent) 55%, var(--ap-accent-lo)); color: var(--ap-on-accent); }
.sig-ap[data-face="c"] { background: radial-gradient(120% 160% at 30% -20%, #fbf8f2, #e9e3d8 60%, #d3cbbd); color: #17181b; }
.sig-ap:focus-visible { outline: 2px solid var(--ap-accent); outline-offset: 7px; }
.sig-ap__iris { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; pointer-events: none; }
.sig-ap__face { position: relative; z-index: 1; display: grid; }
.sig-ap__face > span { grid-area: 1 / 1; white-space: nowrap; text-align: center; }
.sig-ap__b, .sig-ap__c { visibility: hidden; }
.sig-ap[data-face="b"] .sig-ap__a, .sig-ap[data-face="c"] .sig-ap__a { visibility: hidden; }
.sig-ap[data-face="b"] .sig-ap__b, .sig-ap[data-face="c"] .sig-ap__c { visibility: visible; }
.sig-ap__c::before { content: ""; display: inline-block; width: .42em; height: .8em; margin-right: .5em; border: solid currentColor; border-width: 0 .14em .14em 0; transform: translateY(-.14em) rotate(45deg); vertical-align: middle; }
.sig-ap__live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sig-ap-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(60% 40% at 50% 62%, rgba(0,0,0,.16), transparent 70%), radial-gradient(90% 70% at 22% 18%, #f4efe6, transparent 60%), linear-gradient(180deg, #e7e0d4 0%, #d9d1c3 52%, #cfc6b6 100%); }`;

export const spec: SigSpec = {
  key: "aperture",
  fn: "mountAperture",
  component: "ApertureButton",
  title: "Aperture button",
  kind: "button",
  hint: "Hover to stop the iris down, click to take the shot",
  helpers: ["reduced", "loop", "canvas", "rgb"],
  engine: ENGINE,
  optionsType: "doneLabel: string; accent: string; metal: string; blades: number; loading: number;",
  css: CSS,
  rootClass: "sig-ap",
  stageClass: "sig-ap-stage",
  vars: (v) => {
    const accent = color(v, "accent", "#e8572a");
    const metal = color(v, "metal", "#3a3f47");
    return {
      "--ap-body": blend(metal, "#0b0c0f", 0.55),
      "--ap-body-hi": mix(metal, 0.12),
      "--ap-body-lo": mix(metal, -0.7),
      "--ap-rim": mix(metal, 0.28),
      "--ap-text": "#f1efe9",
      "--ap-accent": accent,
      "--ap-accent-hi": mix(accent, 0.3),
      "--ap-accent-lo": mix(accent, -0.35),
      "--ap-on-accent": "#1a120e",
      "--ap-glow": alpha(accent, 0.12),
    };
  },
  options: (v) => ({
    doneLabel: str(v, "doneLabel", "Captured") || "Captured",
    accent: color(v, "accent", "#e8572a"),
    metal: color(v, "metal", "#3a3f47"),
    blades: num(v, "blades", 9),
    loading: num(v, "loading", 1.4),
  }),
  label: (v) => str(v, "label", "Take the shot") || "Take the shot",
  inner: (v, label) =>
    `<span class="sig-ap__face"><span class="sig-ap__a">${label}</span><span class="sig-ap__b" aria-hidden="true">${esc(str(v, "hoverLabel", "Hold still") || "Hold still")}</span><span class="sig-ap__c" aria-hidden="true">${esc(str(v, "doneLabel", "Captured") || "Captured")}</span></span><span class="sig-ap__live" aria-live="polite"></span>`,
};

export const entry: LibraryEntry = {
  key: "aperture",
  name: "Aperture button",
  group: "button",
  summary: "Camera iris blades sweep shut over the button and reopen on the next state. While it works, the blades stop down and spin around a coated lens.",
  description:
    "A machined camera iris lives inside this button. Hover and a full set of gunmetal blades sweeps closed across the face, then snaps open with a small mechanical overshoot to reveal the hover state in your accent colour. A tiny iris badge beside the label stops down with it, over a multicoated lens.\n\nClick and the blades stop down to a small aperture and spin up like a motor around a dark, coated lens while the work happens, then close and reopen on the done state before returning. Each blade is drawn as a real plate with a lit machined edge, a soft shadow on its neighbour and a curved leading edge, so the overlap reads like a lens, not a pie chart.\n\nIt is a native <button>; the done state is announced to screen readers through a polite live region and aria-busy is set while loading. At rest nothing moves and the animation loop sleeps.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy aperture.tsx into your components folder.", "Use <ApertureButton label=\"Take the shot\" onClick={...} />. Tune the loading time in OPTIONS to match your request."],
  usage: `<ApertureButtonStage>
  <ApertureButton label="Take the shot" onClick={capture} />
</ApertureButtonStage>`,
  accessibility:
    "A real <button> whose accessible name stays the main label; the hover and done labels are aria-hidden visuals. aria-busy is set while loading and the done label is announced through a polite live region. Keyboard focus plays the hover state and Enter or Space runs the shot. With prefers-reduced-motion the states switch without the sweep or spin.",
  browserNotes: "Canvas 2D. Works in all evergreen browsers.",
  tags: ["button", "camera", "iris", "aperture", "loading", "signature"],
  tier: "premium",
  price: { amountMinor: 1000, currency: "USD" },
  tone: "light",
};
