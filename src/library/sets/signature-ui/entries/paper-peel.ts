import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "title", label: "Sticker title", type: "text", default: "Fig & Thyme", maxLength: 18 },
  { name: "message", label: "Hidden message", type: "text", default: "Batch 24 is yours: FIGJAM", maxLength: 32 },
  { name: "sticker", label: "Sticker colour", type: "color", default: "#d9735a" },
  { name: "kraft", label: "Notebook kraft", type: "color", default: "#c39a6b" },
  {
    name: "corner",
    label: "Peel corner",
    type: "select",
    options: [
      { value: "br", label: "Bottom right" },
      { value: "tr", label: "Top right" },
      { value: "bl", label: "Bottom left" },
      { value: "tl", label: "Top left" },
    ],
    default: "br",
  },
  { name: "reach", label: "Peel reach", type: "range", min: 0.25, max: 0.7, step: 0.05, default: 0.45 },
];

const ENGINE = String.raw`function mountPaperPeel(root/*@: HTMLElement*/, o/*@: PaperPeelOptions*/)/*@: () => void*/ {
  /*@type Pt = [number, number];*/
  const reduced = sigReduced();
  const sticker = root.querySelector(".sig-pp__sticker")/*@ as HTMLElement*/;
  const front = root.querySelector(".sig-pp__front")/*@ as HTMLElement*/;
  // The flap is the sticker's adhesive back, reflected across the fold line.
  const lift = document.createElement("div");
  lift.className = "sig-pp__lift";
  lift.setAttribute("aria-hidden", "true");
  const flap = document.createElement("div");
  flap.className = "sig-pp__flap";
  lift.appendChild(flap);
  sticker.appendChild(lift);

  let W = sticker.offsetWidth;
  let H = sticker.offsetHeight;
  const corner = () => [o.corner.indexOf("r") >= 0 ? W : 0, o.corner.indexOf("b") >= 0 ? H : 0]/*@ as Pt*/;
  const inward = () => {
    const c = corner();
    const dx = W / 2 - c[0];
    const dy = H / 2 - c[1];
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l]/*@ as Pt*/;
  };
  const rest = () => {
    const c = corner();
    const d = inward();
    return [c[0] + d[0] * 22, c[1] + d[1] * 22]/*@ as Pt*/;
  };
  const p = { x: 0, y: 0, vx: 0, vy: 0 };
  let tx = 0;
  let ty = 0;
  let dragging = false;
  let touched = false;
  let open = false;
  const reset = () => {
    W = sticker.offsetWidth;
    H = sticker.offsetHeight;
    const r = rest();
    p.x = tx = r[0];
    p.y = ty = r[1];
  };
  reset();
  const ro = new ResizeObserver(() => {
    reset();
    loop.kick();
  });
  ro.observe(sticker);

  // Clip a polygon to the half-plane (X - m) . n >= 0.
  function clip(poly/*@: Pt[]*/, mx/*@: number*/, my/*@: number*/, nx/*@: number*/, ny/*@: number*/)/*@: Pt[]*/ {
    const out/*@: Pt[]*/ = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const da = (a[0] - mx) * nx + (a[1] - my) * ny;
      const db = (b[0] - mx) * nx + (b[1] - my) * ny;
      if (da >= 0) out.push(a);
      if ((da >= 0) !== (db >= 0)) {
        const k = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      }
    }
    return out;
  }
  const poly = (pts/*@: Pt[]*/) => (pts.length < 3 ? "polygon(0 0, 0 0, 0 0)" : "polygon(" + pts.map((q) => q[0].toFixed(2) + "px " + q[1].toFixed(2) + "px").join(", ") + ")");

  function render() {
    const c = corner();
    let dx = p.x - c[0];
    let dy = p.y - c[1];
    let d = Math.hypot(dx, dy);
    if (d < 0.5) {
      dx = inward()[0];
      dy = inward()[1];
      d = 0.5;
    }
    const nx = dx / d;
    const ny = dy / d;
    const mx = (p.x + c[0]) / 2;
    const my = (p.y + c[1]) / 2;
    // Pad the rectangle so rounded corners are never cut by accident.
    const rect/*@: Pt[]*/ = [[-2, -2], [W + 2, -2], [W + 2, H + 2], [-2, H + 2]];
    const keep = clip(rect, mx, my, nx, ny);
    const peeled = clip(rect, mx, my, -nx, -ny);
    front.style.clipPath = poly(keep);
    flap.style.clipPath = poly(peeled);
    const md = mx * nx + my * ny;
    const a = 1 - 2 * nx * nx;
    const b = -2 * nx * ny;
    const e = 1 - 2 * ny * ny;
    flap.style.transform = "matrix(" + [a, b, b, e, 2 * md * nx, 2 * md * ny].map((v) => v.toFixed(5)).join(",") + ")";
    // Shading across the flap: bright along the fold (the curl catches light), darker toward the tip.
    const ang = (Math.atan2(nx, -ny) * 180) / Math.PI + 180;
    const ra = (ang * Math.PI) / 180;
    const L = Math.abs(W * Math.sin(ra)) + Math.abs(H * Math.cos(ra));
    const gx = Math.sin(ra);
    const gy = -Math.cos(ra);
    const tf = ((mx - W / 2) * gx + (my - H / 2) * gy) / (L || 1) + 0.5;
    const pct = (k/*@: number*/) => (Math.max(-2, Math.min(3, k)) * 100).toFixed(2) + "%";
    flap.style.setProperty("--pp-shade", "linear-gradient(" + ang.toFixed(2) + "deg, rgba(255,255,255,.75) " + pct(tf) + ", rgba(255,255,255,0) " + pct(tf + 0.08) + ", rgba(40,30,20,.05) " + pct(tf + 0.2) + ", rgba(40,30,20,.22) " + pct(tf + 0.55) + ")");
    const amount = Math.min(1, d / Math.hypot(W, H));
    lift.style.setProperty("--pp-lift", amount.toFixed(3));
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    const diag = Math.hypot(W, H);
    if (o.autoplay && !touched && !reduced) {
      const k = t % 6.5;
      const r = rest();
      const ease = (x/*@: number*/) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
      const amt = k < 1 ? 0 : k < 3.2 ? ease((k - 1) / 2.2) : k < 4.6 ? 1 : 0;
      const d = inward();
      const sway = Math.sin(t * 0.9) * 0.18;
      const reach = diag * o.reach * 0.85;
      tx = r[0] + (d[0] + sway * d[1]) * reach * amt;
      ty = r[1] + (d[1] - sway * d[0]) * reach * amt;
    }
    if (reduced || dt === 0) {
      p.x = tx;
      p.y = ty;
    } else {
      // A sticker is light and springy: quick, with a small overshoot when it snaps back.
      const k = dragging ? 420 : 190;
      const damp = Math.pow(dragging ? 0.0004 : 0.012, dt);
      p.vx = (p.vx + (tx - p.x) * k * dt) * damp;
      p.vy = (p.vy + (ty - p.y) * k * dt) * damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    render();
    if (reduced) return false;
    const moving = Math.abs(tx - p.x) + Math.abs(ty - p.y) + Math.abs(p.vx) + Math.abs(p.vy) > 0.03;
    return moving || dragging || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  function target(cx/*@: number*/, cy/*@: number*/, pressed/*@: boolean*/) {
    const c = corner();
    const r = rest();
    const diag = Math.hypot(W, H);
    const dx = cx - c[0];
    const dy = cy - c[1];
    const d = Math.hypot(dx, dy);
    const max = diag * o.reach * (pressed ? 1.6 : 1);
    const influence = diag * 0.55;
    if (!pressed && d > influence) {
      tx = r[0];
      ty = r[1];
      return;
    }
    // Near the corner the peel follows the pointer; farther away it eases off.
    const k = pressed ? 1 : Math.pow(1 - d / influence, 0.6);
    const ux = c[0] + dx * k;
    const uy = c[1] + dy * k;
    const ud = Math.hypot(ux - c[0], uy - c[1]);
    const s = ud > max ? max / ud : 1;
    tx = c[0] + (ux - c[0]) * s;
    ty = c[1] + (uy - c[1]) * s;
    if (Math.hypot(tx - c[0], ty - c[1]) < 22) {
      tx = r[0];
      ty = r[1];
    }
  }
  const local = (e/*@: PointerEvent*/) => {
    const b = sticker.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top]/*@ as Pt*/;
  };
  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const q = local(e);
    target(q[0], q[1], dragging);
    loop.kick();
  };
  const down = (e/*@: PointerEvent*/) => {
    touched = true;
    dragging = true;
    try {
      root.setPointerCapture(e.pointerId);
    } catch (err) {
      void err;
    }
    move(e);
  };
  const up = (e/*@: PointerEvent*/) => {
    dragging = false;
    const q = local(e);
    target(q[0], q[1], false);
    loop.kick();
  };
  const leave = () => {
    if (dragging) return;
    const r = rest();
    tx = r[0];
    ty = r[1];
    loop.kick();
  };
  const key = (e/*@: KeyboardEvent*/) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    touched = true;
    open = !open;
    const r = rest();
    const d = inward();
    const reach = Math.hypot(W, H) * o.reach * (open ? 1.5 : 0);
    tx = r[0] + d[0] * reach;
    ty = r[1] + d[1] * reach;
    root.setAttribute("aria-pressed", open ? "true" : "false");
    loop.kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("keydown", key);
  render();
  return () => {
    loop.stop();
    ro.disconnect();
    lift.remove();
    front.style.clipPath = "";
    root.removeAttribute("aria-pressed");
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointerup", up);
    root.removeEventListener("pointercancel", up);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("keydown", key);
  };
}`;

const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")`;

const CSS = String.raw`.sig-pp { position: relative; display: grid; place-items: center; width: min(500px, 92%); aspect-ratio: 1.5; border-radius: 6px 14px 14px 6px; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; background-color: var(--pp-kraft); background-image: linear-gradient(90deg, rgba(0,0,0,.18), rgba(0,0,0,0) 7%, rgba(255,255,255,.08) 8%, rgba(0,0,0,0) 10%), radial-gradient(90% 80% at 25% 10%, rgba(255,240,215,.35), transparent 60%), ${NOISE}; box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 1px 0 var(--pp-kraft-lo), 0 2px 0 var(--pp-kraft-lo), 0 3px 0 #efe9df, 0 4px 0 #e4ddd1, 0 5px 0 #efe9df, 0 6px 0 var(--pp-kraft-lo), 0 26px 40px -18px rgba(60,40,30,.55); }
.sig-pp:active { cursor: grabbing; }
.sig-pp:focus-visible { outline: 2px solid var(--pp-ink); outline-offset: 6px; }
.sig-pp::before { content: ""; position: absolute; left: 5.5%; top: 6px; bottom: 6px; border-left: 1.5px dashed rgba(60,40,20,.35); pointer-events: none; }
.sig-pp::after { content: ""; position: absolute; right: 9%; top: -2px; bottom: -2px; width: 12px; border-radius: 3px; background: linear-gradient(90deg, #2a2522, #4a423c 40%, #221e1b); box-shadow: 2px 0 4px rgba(0,0,0,.3); pointer-events: none; }
.sig-pp__sticker { position: relative; width: 62%; aspect-ratio: 1.58; }
.sig-pp__stamp { position: absolute; display: grid; place-items: center; width: 64%; padding: 6px 8px; text-align: center; transform: rotate(-7deg); border: 2px solid var(--pp-stamp); border-radius: 4px; color: var(--pp-stamp); font: 700 13px/1.15 var(--font-display, system-ui, sans-serif); letter-spacing: .01em; opacity: .82; mix-blend-mode: multiply; }
.sig-pp__stamp small { display: block; font-weight: 500; font-size: 10px; opacity: .8; margin-bottom: 2px; }
.sig-pp[data-corner="br"] .sig-pp__stamp { right: 4%; bottom: 10%; }
.sig-pp[data-corner="tr"] .sig-pp__stamp { right: 4%; top: 10%; }
.sig-pp[data-corner="bl"] .sig-pp__stamp { left: 4%; bottom: 10%; }
.sig-pp[data-corner="tl"] .sig-pp__stamp { left: 4%; top: 10%; }
.sig-pp__front { position: absolute; inset: 0; border-radius: 16px; padding: 7px; background: #fbf8f2; box-shadow: 0 1px 1.5px rgba(60,40,20,.35); }
.sig-pp__face { position: relative; height: 100%; display: grid; align-content: center; justify-items: center; gap: 4px; overflow: hidden; border-radius: 11px; color: var(--pp-on); background: radial-gradient(120% 90% at 30% 0%, var(--pp-sticker-hi), var(--pp-sticker) 55%, var(--pp-sticker-lo)); }
.sig-pp__face::before { content: ""; position: absolute; inset: 7px; border: 1.5px solid var(--pp-line); border-radius: 7px; }
.sig-pp__face::after { content: ""; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.28) 42%, rgba(255,255,255,0) 54%); pointer-events: none; }
.sig-pp__kicker { font: 600 11px/1 var(--font-sans, system-ui, sans-serif); letter-spacing: .04em; opacity: .85; }
.sig-pp__title { font: italic 600 clamp(20px, 6.2cqw, 34px)/1 Georgia, "Times New Roman", serif; letter-spacing: -.01em; }
.sig-pp__sticker { container-type: inline-size; }
.sig-pp__meta { font: 500 11px/1 var(--font-sans, system-ui, sans-serif); opacity: .8; }
.sig-pp__lift { position: absolute; inset: 0; pointer-events: none; filter: drop-shadow(calc(3px + var(--pp-lift, 0) * 8px) calc(4px + var(--pp-lift, 0) * 10px) calc(3px + var(--pp-lift, 0) * 10px) rgba(50,30,15,calc(.28 + var(--pp-lift, 0) * .12))); }
.sig-pp__flap { position: absolute; left: 0; top: 0; width: 100%; height: 100%; border-radius: 16px; transform-origin: 0 0; background: var(--pp-shade, none), linear-gradient(135deg, #f7f6f2, #e3e1da 55%, #f1efe9); }
.sig-pp__flap::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background-image: ${NOISE}; opacity: .22; mix-blend-mode: multiply; }
.sig-pp-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(44% 16% at 52% 82%, rgba(70,50,60,.22), transparent 72%), radial-gradient(80% 70% at 14% 8%, rgba(255,252,250,.9), transparent 60%), linear-gradient(180deg, var(--pp-sweep-hi), var(--pp-sweep) 60%, var(--pp-sweep-lo)); }
.sig-pp-stage > .sig-pp { position: relative; }
[data-mode="card"].sig-pp-stage .sig-pp { width: 76%; }`;

export const spec: SigSpec = {
  key: "paper-peel",
  fn: "mountPaperPeel",
  component: "PaperPeel",
  title: "Sticker peel",
  kind: "surface",
  hint: "Move toward the corner to lift it, press and drag to peel further",
  helpers: ["reduced", "loop"],
  engine: ENGINE,
  optionsType: "corner: string; reach: number;",
  css: CSS,
  rootClass: "sig-pp",
  stageClass: "sig-pp-stage",
  vars: (v) => {
    const s = color(v, "sticker", "#d9735a");
    const k = color(v, "kraft", "#c39a6b");
    return {
      "--pp-sticker": s,
      "--pp-sticker-hi": mix(s, 0.22),
      "--pp-sticker-lo": mix(s, -0.18),
      "--pp-on": blend(s, "#fffaf2", 0.9),
      "--pp-line": alpha(blend(s, "#fffaf2", 0.8), 0.6),
      "--pp-kraft": k,
      "--pp-kraft-lo": mix(k, -0.25),
      "--pp-stamp": "#a3271f",
      "--pp-ink": mix(s, -0.4),
      "--pp-sweep-hi": blend(s, "#f6efe9", 0.86),
      "--pp-sweep": blend(s, "#e6dcd3", 0.8),
      "--pp-sweep-lo": blend(s, "#cfc2b6", 0.78),
    };
  },
  options: (v) => ({ corner: str(v, "corner", "br"), reach: num(v, "reach", 0.45) }),
  rootAttrs: (v) => `data-corner="${esc(str(v, "corner", "br"))}" tabindex="0" role="button" aria-pressed="false" aria-label="Peel the sticker to reveal: ${esc(str(v, "message", "Batch 24 is yours: FIGJAM") || "Batch 24 is yours: FIGJAM")}"`,
  inner: (v) => {
    const title = str(v, "title", "Fig & Thyme") || "Fig & Thyme";
    const msg = str(v, "message", "Batch 24 is yours: FIGJAM") || "Batch 24 is yours: FIGJAM";
    return `<div class="sig-pp__sticker"><span class="sig-pp__stamp"><small>Under the label</small>${esc(msg)}</span><div class="sig-pp__front"><div class="sig-pp__face"><span class="sig-pp__kicker">Small batch preserve</span><span class="sig-pp__title">${esc(title)}</span><span class="sig-pp__meta">No. 24, jarred by hand</span></div></div></div>`;
  },
};

export const entry: LibraryEntry = {
  key: "paper-peel",
  name: "Sticker peel",
  group: "hover",
  summary: "A die-cut vinyl label on a kraft notebook. Its corner lifts toward your pointer with real fold geometry and reveals a stamped message underneath.",
  description:
    "A jam-jar style label with a white die-cut border sits on a stitched kraft notebook cover. At rest one corner is already lifting, just enough to make you want to pick at it. Move toward that corner and it follows: the fold line is the true perpendicular bisector between the corner and your pointer, the lifted part is the sticker's own adhesive back mirrored across that line, and it catches a highlight along the crease while casting a shadow that grows as it lifts.\n\nPress and drag to peel further; let go and the vinyl snaps back with a small spring. Underneath, a red rubber stamp printed on the cover carries your hidden message, a coupon code, a launch date or an easter egg.\n\nNo canvas or WebGL: two clip-path polygons, one reflection matrix and a drop-shadow filter, recomputed only while the sticker moves.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy paper-peel.tsx into your components folder.", "Use <PaperPeel /> for the notebook demo. To use your own artwork, keep the sig-pp__sticker / sig-pp__front structure and put your design inside sig-pp__face."],
  usage: `<PaperPeelStage>
  <PaperPeel />
</PaperPeelStage>`,
  accessibility:
    "The notebook is focusable as a toggle button whose label includes the hidden message, so it is never hidden from screen reader or keyboard users. Enter or Space peels the sticker open and closed (aria-pressed reflects the state). The flap is aria-hidden. With prefers-reduced-motion the peel follows without spring motion.",
  browserNotes: "CSS clip-path polygons, a matrix transform and filter: drop-shadow. Works in all evergreen browsers.",
  tags: ["hover", "sticker", "peel", "paper", "reveal", "signature"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "light",
};
