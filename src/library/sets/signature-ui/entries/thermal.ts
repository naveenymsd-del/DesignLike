import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Warm up the kiln", maxLength: 20 },
  {
    name: "palette",
    label: "Palette",
    type: "select",
    options: [
      { value: "iron", label: "Ironbow" },
      { value: "rainbow", label: "Rainbow HC" },
      { value: "white", label: "White hot" },
    ],
    default: "iron",
  },
  { name: "heat", label: "Heat from pointer", type: "range", min: 0.3, max: 2.5, step: 0.1, default: 1.2 },
  { name: "cooling", label: "Cooling time", type: "range", min: 1, max: 8, step: 0.5, default: 3.5, unit: "s" },
  { name: "warmth", label: "Label warmth", type: "range", min: 2, max: 14, step: 0.5, default: 7, unit: "°" },
  {
    name: "units",
    label: "Units",
    type: "select",
    options: [
      { value: "c", label: "Celsius" },
      { value: "f", label: "Fahrenheit" },
    ],
    default: "c",
  },
  { name: "housing", label: "Camera housing", type: "color", default: "#3b3430" },
];

const ENGINE = String.raw`function mountThermal(root/*@: HTMLElement*/, o/*@: ThermalButtonOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const CELL = 4;
  const T0 = 21;
  const TMAX = 42;
  // Palettes as colour stops from cold to hot.
  const PALS/*@: Record<string, number[][]>*/ = {
    iron: [[0, 0, 0, 0], [0.18, 32, 0, 110], [0.36, 140, 0, 150], [0.55, 214, 40, 74], [0.72, 244, 118, 28], [0.88, 252, 198, 48], [1, 255, 255, 226]],
    rainbow: [[0, 8, 4, 40], [0.2, 20, 40, 190], [0.38, 10, 170, 200], [0.55, 40, 200, 60], [0.72, 240, 220, 30], [0.86, 240, 90, 20], [1, 255, 240, 240]],
    white: [[0, 6, 6, 8], [0.5, 120, 120, 122], [1, 255, 255, 255]],
  };
  const pal = PALS[o.palette] || PALS.iron;
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const x = i / 255;
    let k = 0;
    while (k < pal.length - 2 && x > pal[k + 1][0]) k++;
    const a = pal[k];
    const b = pal[k + 1];
    const f = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
    lut[i * 3] = a[1] + (b[1] - a[1]) * f;
    lut[i * 3 + 1] = a[2] + (b[2] - a[2]) * f;
    lut[i * 3 + 2] = a[3] + (b[3] - a[3]) * f;
  }
  const labelEl = root.querySelector(".sig-th__label")/*@ as HTMLElement | null*/;
  const text = labelEl ? labelEl.textContent || "" : "";
  const off = document.createElement("canvas");
  const octx = off.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  let gw = 0;
  let gh = 0;
  let heat = new Float32Array(0);
  let next = new Float32Array(0);
  let base = new Float32Array(0);
  let noise = new Float32Array(0);
  let img/*@: ImageData | null*/ = null;
  const layer = sigCanvas(root, "sig-th__view", o.maxDpr, () => {
    size();
    loop.kick();
  });

  function size() {
    gw = Math.max(8, Math.round(layer.w / CELL));
    gh = Math.max(4, Math.round(layer.h / CELL));
    heat = new Float32Array(gw * gh);
    next = new Float32Array(gw * gh);
    base = new Float32Array(gw * gh);
    noise = new Float32Array(gw * gh);
    off.width = gw;
    off.height = gh;
    img = octx.createImageData(gw, gh);
    // Body temperature map: a warm core, cooler edges, and the label as warmer metal.
    const m = document.createElement("canvas");
    m.width = gw;
    m.height = gh;
    const mc = m.getContext("2d")/*@ as CanvasRenderingContext2D*/;
    mc.fillStyle = "#000";
    mc.fillRect(0, 0, gw, gh);
    mc.fillStyle = "#fff";
    mc.font = "700 " + Math.round(gh * 0.42) + "px system-ui, sans-serif";
    mc.textAlign = "center";
    mc.textBaseline = "middle";
    mc.fillText(text, gw / 2, gh / 2 + 0.5, gw * 0.86);
    const md = mc.getImageData(0, 0, gw, gh).data;
    const r = sigRand(5);
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const k = j * gw + i;
        const ex = Math.min(i, gw - 1 - i) / (gw * 0.5);
        const ey = Math.min(j, gh - 1 - j) / (gh * 0.5);
        const core = Math.min(1, Math.min(ex, ey) * 3);
        base[k] = T0 + 1.5 + core * 3 + (md[k * 4] / 255) * o.warmth;
        heat[k] = base[k];
        noise[k] = (r() - 0.5) * 0.5;
      }
    }
  }

  let px = -1;
  let py = -1;
  let lastX = -1;
  let lastY = -1;
  let dwell = 0;
  let inside = false;
  let touched = false;
  let calm = 0;

  function pulse(x/*@: number*/, y/*@: number*/, amt/*@: number*/, rad/*@: number*/) {
    const ci = x / CELL;
    const cj = y / CELL;
    const R = rad / CELL;
    const i0 = Math.max(0, Math.floor(ci - R * 2));
    const i1 = Math.min(gw - 1, Math.ceil(ci + R * 2));
    const j0 = Math.max(0, Math.floor(cj - R * 2));
    const j1 = Math.min(gh - 1, Math.ceil(cj + R * 2));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const d2 = ((i - ci) * (i - ci) + (j - cj) * (j - cj)) / (R * R);
        heat[j * gw + i] += amt * Math.exp(-d2);
      }
    }
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    const { ctx, dpr, w, h } = layer;
    if (!img || Math.round(w / CELL) !== gw) size();
    if (!img) return true;
    if (o.autoplay && !touched && !reduced) {
      const c = t % 7;
      inside = c < 5.2;
      // Wander, then rest on the label: dwell is what heats it.
      const rest = c > 1.6 && c < 3.8;
      px = rest ? w * 0.36 : w * (0.15 + 0.7 * (0.5 + 0.5 * Math.sin(c * 1.3)));
      py = rest ? h * 0.52 : h * (0.5 + 0.28 * Math.sin(c * 2.1));
      if (c > 4.2 && c < 4.24) pulse(w * 0.66, h * 0.5, 9, 16);
    }
    if (dt > 0 && !reduced) {
      // Dwell: a still pointer heats far more than a passing one.
      const speed = lastX < 0 ? 0 : Math.hypot(px - lastX, py - lastY) / dt;
      lastX = px;
      lastY = py;
      dwell += ((inside && speed < 40 ? 1 : 0.15) - dwell) * Math.min(1, dt * 2);
      if (inside) pulse(px, py, dt * o.heat * (3 + 22 * dwell), 10 + 6 * dwell);
      // Diffuse and relax toward the body temperature (Newton cooling).
      const relax = Math.min(1, dt / o.cooling);
      const D = Math.min(0.24, dt * 6);
      let delta = 0;
      for (let j = 0; j < gh; j++) {
        for (let i = 0; i < gw; i++) {
          const k = j * gw + i;
          const c0 = heat[k];
          const l = heat[j * gw + Math.max(0, i - 1)];
          const r = heat[j * gw + Math.min(gw - 1, i + 1)];
          const u = heat[Math.max(0, j - 1) * gw + i];
          const d = heat[Math.min(gh - 1, j + 1) * gw + i];
          let v = c0 + D * (l + r + u + d - 4 * c0);
          v += (base[k] - v) * relax;
          next[k] = Math.min(TMAX + 8, v);
          delta += Math.abs(v - base[k]);
        }
      }
      const tmp = heat;
      heat = next;
      next = tmp;
      calm = delta / (gw * gh);
    }
    // Render with a whisper of sensor noise, and find the hottest cell.
    const data = img.data;
    let hot = 0;
    let hk = 0;
    for (let k = 0; k < gw * gh; k++) {
      const v = heat[k] + noise[k];
      if (v > hot) {
        hot = v;
        hk = k;
      }
      let x = (v - T0) / (TMAX - T0);
      x = x < 0 ? 0 : x > 1 ? 1 : x;
      const q = Math.round(x * 255) * 3;
      const p = k * 4;
      data[p] = lut[q];
      data[p + 1] = lut[q + 1];
      data[p + 2] = lut[q + 2];
      data[p + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, w, h);

    // HUD: corner ticks, crosshair on the hottest spot, readout and scale.
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 1;
    const m = 7;
    const L = 9;
    ctx.beginPath();
    ctx.moveTo(m, m + L); ctx.lineTo(m, m); ctx.lineTo(m + L, m);
    ctx.moveTo(w - m - L, m); ctx.lineTo(w - m, m); ctx.lineTo(w - m, m + L);
    ctx.moveTo(m, h - m - L); ctx.lineTo(m, h - m); ctx.lineTo(m + L, h - m);
    ctx.moveTo(w - m - L, h - m); ctx.lineTo(w - m, h - m); ctx.lineTo(w - m, h - m - L);
    ctx.stroke();
    const hx = ((hk % gw) + 0.5) * CELL;
    const hy = (Math.floor(hk / gw) + 0.5) * CELL;
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy); ctx.lineTo(hx - 3, hy);
    ctx.moveTo(hx + 3, hy); ctx.lineTo(hx + 8, hy);
    ctx.moveTo(hx, hy - 8); ctx.lineTo(hx, hy - 3);
    ctx.moveTo(hx, hy + 3); ctx.lineTo(hx, hy + 8);
    ctx.stroke();
    const val = o.units === "f" ? hot * 1.8 + 32 : hot;
    const read = val.toFixed(1) + (o.units === "f" ? "°F" : "°C");
    ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = hx > w - 60 ? "right" : "left";
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 3;
    ctx.fillText(read, hx + (hx > w - 60 ? -11 : 11), hy - 9 < 10 ? hy + 9 : hy - 9);
    ctx.shadowBlur = 0;
    // Scale bar on the right edge.
    const sx = w - 14;
    for (let y = 0; y < h - 34; y++) {
      const q = Math.round((1 - y / (h - 34)) * 255) * 3;
      ctx.fillStyle = "rgb(" + lut[q] + "," + lut[q + 1] + "," + lut[q + 2] + ")";
      ctx.fillRect(sx, 17 + y, 4, 1);
    }

    if (reduced) return false;
    return inside || calm > 0.03 || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
    inside = true;
    loop.kick();
  };
  const leave = () => {
    inside = false;
    lastX = -1;
    loop.kick();
  };
  const click = (e/*@: MouseEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    const x = e.detail === 0 ? r.width / 2 : e.clientX - r.left;
    const y = e.detail === 0 ? r.height / 2 : e.clientY - r.top;
    pulse(x, y, 10, 18);
    loop.kick();
  };
  const focus = () => {
    if (!root.matches(":focus-visible")) return;
    touched = true;
    pulse(layer.w / 2, layer.h / 2, 6, 30);
    loop.kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  return () => {
    loop.stop();
    layer.destroy();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
  };
}`;

const CSS = String.raw`.sig-th { position: relative; isolation: isolate; display: inline-grid; place-items: center; width: 320px; height: 100px; padding: 0; border: 0; border-radius: 10px; overflow: hidden; cursor: crosshair; background: #07060a; font: 700 20px/1 var(--font-display, system-ui, sans-serif); color: transparent; box-shadow: 0 0 0 2px #0b0a0a, 0 0 0 9px var(--th-bezel), 0 0 0 10px var(--th-bezel-hi), 0 2px 2px 10px rgba(0,0,0,.35), 0 30px 46px -10px rgba(20,12,6,.75); -webkit-tap-highlight-color: transparent; }
.sig-th::after { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; border-radius: inherit; background: linear-gradient(160deg, rgba(255,255,255,.1), rgba(255,255,255,0) 38%), repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 1px, transparent 1px 3px); box-shadow: inset 0 0 18px rgba(0,0,0,.6); }
.sig-th:focus-visible { outline: 2px solid var(--th-focus); outline-offset: 14px; }
.sig-th__view { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; }
.sig-th__label { position: relative; white-space: nowrap; }
.sig-th-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(38% 22% at 50% 66%, rgba(0,0,0,.5), transparent 70%), radial-gradient(90% 75% at 14% 8%, var(--th-key), transparent 58%), linear-gradient(180deg, var(--th-body-hi), var(--th-body) 55%, var(--th-body-lo)); }
.sig-th-stage::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .55; background-image: radial-gradient(rgba(0,0,0,.35) 1px, transparent 1.4px), radial-gradient(rgba(255,255,255,.06) 1px, transparent 1.4px); background-size: 5px 5px, 5px 5px; background-position: 0 0, 2px 2px; }
.sig-th-stage::after { content: "REC"; position: absolute; left: calc(50% - 160px); top: calc(50% - 82px); font: 600 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .08em; color: var(--th-ink); padding-left: 14px; background: radial-gradient(circle at 4px 50%, #e5482f 3.5px, transparent 4px); }
.sig-th-stage > .sig-th { position: relative; }`;

export const spec: SigSpec = {
  key: "thermal",
  fn: "mountThermal",
  component: "ThermalButton",
  title: "Thermal button",
  kind: "button",
  hint: "Rest the pointer on the button to heat it, click for a hot spot",
  helpers: ["reduced", "loop", "canvas", "rand"],
  engine: ENGINE,
  optionsType: "palette: string; heat: number; cooling: number; warmth: number; units: string;",
  css: CSS,
  rootClass: "sig-th",
  stageClass: "sig-th-stage",
  vars: (v) => {
    const housing = color(v, "housing", "#3b3430");
    return {
      "--th-bezel": mix(housing, -0.45),
      "--th-bezel-hi": mix(housing, 0.12),
      "--th-body": housing,
      "--th-body-hi": mix(housing, 0.16),
      "--th-body-lo": mix(housing, -0.35),
      "--th-key": blend(housing, "#f1d9bf", 0.35),
      "--th-ink": mix(housing, 0.6),
      "--th-focus": "#f4a63a",
    };
  },
  options: (v) => ({
    palette: str(v, "palette", "iron"),
    heat: num(v, "heat", 1.2),
    cooling: num(v, "cooling", 3.5),
    warmth: num(v, "warmth", 7),
    units: str(v, "units", "c"),
  }),
  label: (v) => str(v, "label", "Warm up the kiln") || "Warm up the kiln",
  inner: (_v, label) => `<span class="sig-th__label">${label}</span>`,
};

export const entry: LibraryEntry = {
  key: "thermal",
  name: "Thermal button",
  group: "button",
  summary: "The button as a thermal camera sees it. Rest the pointer and the metal heats up in ironbow colours, then slowly cools; a crosshair tracks the hottest spot.",
  description:
    "You are looking at this button through the rear screen of a thermal camera set into a warm graphite body. The face is a heat map: the label is warmer metal than the plate around it, the edges run cooler, and the whole thing is shown in a real ironbow, rainbow or white-hot palette with a scale bar and a little sensor grain.\n\nThe pointer is a heat source, and dwell matters: sweep across and you leave a faint trail, rest and a bright bloom builds under the pointer. Heat diffuses through the plate and cools back to the body temperature following Newton's law, over a cooling time you choose. A crosshair hunts the hottest cell and reads out its temperature in Celsius or Fahrenheit. A click drops a short hot spot.\n\nIt is a native <button> with a real text label (drawn into the heat map, and still read by screen readers). The simulation runs on a 4 px grid and sleeps once the plate has cooled.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy thermal.tsx into your components folder.", "Use <ThermalButton label=\"Warm up the kiln\" onClick={...} /> like any button."],
  usage: `<ThermalButtonStage>
  <ThermalButton label="Warm up the kiln" onClick={start} />
</ThermalButtonStage>`,
  accessibility:
    "A real <button>; the label stays in the DOM as its accessible name (visually it is shown through the heat map, which keeps strong contrast between label and plate in every palette). Keyboard focus warms the plate and shows a focus outline; Enter or Space adds a hot spot. With prefers-reduced-motion the plate is drawn once at rest with no simulation.",
  browserNotes: "Canvas 2D on a coarse grid (about 2,000 cells). Works in all evergreen browsers.",
  tags: ["button", "thermal", "heatmap", "camera", "canvas", "signature"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "dark",
};
