import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "holder", label: "Certificate holder", type: "text", default: "Ada Okonkwo", maxLength: 28 },
  { name: "paper", label: "Paper", type: "color", default: "#f3ecdc" },
  { name: "ink", label: "Guilloche ink", type: "color", default: "#2f5d55" },
  { name: "rim", label: "Loupe rim", type: "color", default: "#b8893c" },
  { name: "power", label: "Magnification", type: "range", min: 2, max: 6, step: 0.5, default: 4, unit: "x" },
  { name: "size", label: "Lens size", type: "range", min: 110, max: 220, step: 5, default: 160, unit: "px" },
  { name: "chroma", label: "Chromatic fringe", type: "range", min: 0, max: 0.12, step: 0.01, default: 0.05 },
];

/**
 * Lens filter helper shared with the lens cursor. Builds an SVG filter that
 * bends the content like a thick magnifier (stronger at the rim) and splits
 * red, green and blue slightly at the edge.
 */
export const LENS_JS = String.raw`function sigLensFilter(id/*@: string*/, D/*@: number*/, bulge/*@: number*/, chroma/*@: number*/)/*@: SVGSVGElement*/ {
  const N = 128;
  const c = document.createElement("canvas");
  c.width = N;
  c.height = N;
  const x = c.getContext("2d")/*@ as CanvasRenderingContext2D*/;
  const img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / (N / 2) - 1;
      const v = (j + 0.5) / (N / 2) - 1;
      const r2 = u * u + v * v;
      // Negative near the centre (pulls samples inward: magnifies), positive at the rim (compresses).
      const k = r2 > 1.05 ? 0 : -0.1 + bulge * r2 * r2;
      const p = (j * N + i) * 4;
      img.data[p] = 128 + Math.max(-127, Math.min(127, u * k * 127));
      img.data[p + 1] = 128 + Math.max(-127, Math.min(127, v * k * 127));
      img.data[p + 2] = 128;
      img.data[p + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg")/*@ as SVGSVGElement*/;
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
  const f = document.createElementNS(NS, "filter");
  const attrs = (el/*@: Element*/, a/*@: Record<string, string>*/) => {
    for (const k in a) el.setAttribute(k, a[k]);
    return el;
  };
  attrs(f, { id, x: "0", y: "0", width: String(D), height: String(D), filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
  f.appendChild(attrs(document.createElementNS(NS, "feImage"), { href: c.toDataURL(), x: "0", y: "0", width: String(D), height: String(D), preserveAspectRatio: "none", result: "map" }));
  const chans = ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"];
  chans.forEach((m, i) => {
    f.appendChild(attrs(document.createElementNS(NS, "feDisplacementMap"), { in: "SourceGraphic", in2: "map", scale: String(D * (1 + chroma * i)), xChannelSelector: "R", yChannelSelector: "G", result: "d" + i }));
    f.appendChild(attrs(document.createElementNS(NS, "feColorMatrix"), { in: "d" + i, type: "matrix", values: m, result: "c" + i }));
  });
  f.appendChild(attrs(document.createElementNS(NS, "feBlend"), { in: "c0", in2: "c1", mode: "screen", result: "rg" }));
  f.appendChild(attrs(document.createElementNS(NS, "feBlend"), { in: "rg", in2: "c2", mode: "screen" }));
  svg.appendChild(f);
  return svg;
}`;

const ENGINE = String.raw`function mountLoupe(root/*@: HTMLElement*/, o/*@: LoupeOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const D = Math.round(o.size);
  const id = "sig-loupe-" + Math.random().toString(36).slice(2, 8);
  const svg = sigLensFilter(id, D, 0.55, o.chroma);
  root.appendChild(svg);
  const source = Array.from(root.children).filter((el) => el !== svg);

  const shadow = document.createElement("div");
  shadow.className = "sig-lo__shadow";
  const lens = document.createElement("div");
  lens.className = "sig-lo__lens";
  const view = document.createElement("div");
  view.className = "sig-lo__view";
  view.style.filter = "url(#" + id + ")";
  const pan = document.createElement("div");
  pan.className = "sig-lo__pan";
  const zoom = document.createElement("div");
  zoom.className = "sig-lo__zoom";
  zoom.setAttribute("inert", "");
  source.forEach((el) => zoom.appendChild(el.cloneNode(true)));
  pan.appendChild(zoom);
  view.appendChild(pan);
  const glass = document.createElement("div");
  glass.className = "sig-lo__glass";
  lens.append(view, glass);
  [shadow, lens].forEach((el) => {
    el.setAttribute("aria-hidden", "true");
    root.appendChild(el);
  });
  lens.style.width = lens.style.height = D + "px";
  shadow.style.width = shadow.style.height = D + "px";

  let W = root.clientWidth;
  let H = root.clientHeight;
  const sizeZoom = () => {
    W = root.clientWidth;
    H = root.clientHeight;
    zoom.style.width = W + "px";
    zoom.style.height = H + "px";
    zoom.style.zoom = String(o.power);
  };
  sizeZoom();
  const ro = new ResizeObserver(sizeZoom);
  ro.observe(root);

  // Spring state: position, and lift (0 resting on the paper, 1 lifted away).
  const s = { x: W * 0.5, y: H * 0.5, vx: 0, vy: 0, show: 0, sv: 0 };
  let tx = s.x;
  let ty = s.y;
  let on = false;
  let touched = false;

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (o.autoplay && !touched && !reduced) {
      on = true;
      const c = t * 0.32;
      tx = W * (0.5 + 0.28 * Math.sin(c * 1.3));
      ty = H * (0.52 + 0.2 * Math.sin(c * 2.1 + 0.6));
    }
    if (reduced || dt === 0) {
      s.x = tx;
      s.y = ty;
      s.show = on ? 1 : 0;
    } else {
      // A heavy little object: slight lag and a soft settle.
      s.vx = (s.vx + (tx - s.x) * 140 * dt) * Math.pow(0.0009, dt);
      s.vy = (s.vy + (ty - s.y) * 140 * dt) * Math.pow(0.0009, dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.sv = (s.sv + ((on ? 1 : 0) - s.show) * 220 * dt) * Math.pow(0.004, dt);
      s.show += s.sv * dt;
    }
    const k = Math.max(0, s.show);
    const lift = 1 - Math.min(1, k);
    const sc = 0.6 + 0.4 * k;
    lens.style.transform = "translate(" + (s.x - D / 2).toFixed(1) + "px," + (s.y - D / 2).toFixed(1) + "px) scale(" + sc.toFixed(3) + ")";
    lens.style.opacity = Math.min(1, k * 1.4).toFixed(3);
    const off = 10 + lift * 26;
    shadow.style.transform = "translate(" + (s.x - D / 2 + off).toFixed(1) + "px," + (s.y - D / 2 + off * 1.2).toFixed(1) + "px) scale(" + (sc * 1.04).toFixed(3) + ")";
    shadow.style.opacity = (Math.min(1, k) * (0.9 - lift * 0.5)).toFixed(3);
    pan.style.transform = "translate(" + (D / 2 - s.x * o.power).toFixed(1) + "px," + (D / 2 - s.y * o.power).toFixed(1) + "px)";
    if (reduced) return false;
    const moving = Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05 || Math.abs((on ? 1 : 0) - s.show) > 0.002 || Math.abs(s.sv) > 0.002;
    return moving || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    tx = e.clientX - r.left;
    ty = e.clientY - r.top;
    if (!on) {
      on = true;
      if (s.show < 0.05) {
        s.x = tx;
        s.y = ty + 30;
      }
    }
    loop.kick();
  };
  const leave = () => {
    on = false;
    loop.kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  return () => {
    loop.stop();
    ro.disconnect();
    svg.remove();
    lens.remove();
    shadow.remove();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
  };
}`;

const CSS = String.raw`.sig-lo { position: relative; overflow: hidden; width: min(560px, 92%); aspect-ratio: 1.55; border-radius: 6px; cursor: crosshair; color: var(--lo-ink); background: var(--lo-paper); box-shadow: 0 1px 0 rgba(255,255,255,.6) inset, 0 2px 3px rgba(60,40,20,.18), 0 24px 40px -18px rgba(60,40,20,.45); touch-action: none; }
.sig-lo__doc { display: block; width: 100%; height: 100%; }
.sig-lo__shadow { position: absolute; left: 0; top: 0; border-radius: 50%; pointer-events: none; opacity: 0; background: radial-gradient(closest-side, rgba(40,25,10,.38), rgba(40,25,10,.18) 70%, rgba(40,25,10,0)); filter: blur(6px); }
.sig-lo__lens { position: absolute; left: 0; top: 0; border-radius: 50%; pointer-events: none; opacity: 0; transform-origin: 50% 50%; box-shadow: 0 0 0 7px var(--lo-rim-dark), 0 0 0 9px var(--lo-rim), 0 0 0 14px var(--lo-barrel), 0 0 0 15px rgba(0,0,0,.6), 0 10px 18px 12px rgba(30,20,10,.28); }
.sig-lo__lens::before { content: ""; position: absolute; inset: -14px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, var(--lo-rim-hi) 0 2deg, var(--lo-rim-dark) 2deg 4deg); -webkit-mask: radial-gradient(closest-side, transparent calc(100% - 6px), #000 calc(100% - 5px)); mask: radial-gradient(closest-side, transparent calc(100% - 6px), #000 calc(100% - 5px)); opacity: .85; }
.sig-lo__view { position: absolute; inset: 0; overflow: hidden; border-radius: 50%; background: var(--lo-paper); }
.sig-lo__pan { position: absolute; left: 0; top: 0; will-change: transform; }
.sig-lo__zoom { position: relative; background: var(--lo-paper); }
.sig-lo__glass { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(120% 70% at 30% 8%, rgba(255,255,255,.55), rgba(255,255,255,0) 38%), radial-gradient(60% 40% at 72% 92%, rgba(255,255,255,.22), rgba(255,255,255,0) 60%); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35), inset 0 0 22px 6px rgba(20,14,6,.35), inset 0 -6px 14px rgba(255,255,255,.18); }
.sig-lo-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(70% 60% at 22% 14%, rgba(255,250,240,.85), transparent 60%), radial-gradient(50% 26% at 52% 80%, rgba(40,60,50,.22), transparent 70%), linear-gradient(180deg, var(--lo-mat-hi), var(--lo-mat) 60%, var(--lo-mat-lo)); }
.sig-lo-stage::before { content: ""; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px); background-size: 28px 28px; pointer-events: none; }
.sig-lo-stage > .sig-lo { position: relative; }
[data-mode="card"].sig-lo-stage .sig-lo { width: 78%; }
@media (prefers-reduced-motion: reduce) { .sig-lo__lens, .sig-lo__shadow { transition: none; } }`;

/* ------------------------------------------------------------------ artwork */

function r2(x: number): string {
  return String(Math.round(x * 100) / 100);
}

/** A rosette: an epitrochoid-like curve, the classic banknote guilloche. */
function rosette(cx: number, cy: number, R: number, r: number, d: number, steps: number): string {
  let p = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * (r / gcd(R, r));
    const x = cx + (R + r) * Math.cos(t) - d * Math.cos(((R + r) / r) * t);
    const y = cy + (R + r) * Math.sin(t) - d * Math.sin(((R + r) / r) * t);
    p += (i ? "L" : "M") + r2(x) + " " + r2(y);
  }
  return p + "Z";
}
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}
/** A wavy border band of interlaced sine lines. */
function band(x0: number, x1: number, y: number, amp: number, period: number, phase: number): string {
  let p = "";
  for (let x = x0, i = 0; x <= x1 + 0.01; x += 2, i++) {
    const yy = y + Math.sin(((x - x0) / period) * Math.PI * 2 + phase) * amp;
    p += (i ? "L" : "M") + r2(x) + " " + r2(yy);
  }
  return p;
}

const MICRO = "THIS DOCUMENT IS PRINTED WITH MICROTEXT THAT ONLY A LOUPE CAN READ. ";

function certificate(holder: string): string {
  const W = 620;
  const H = 400;
  const parts: string[] = [];
  parts.push(`<rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="4" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1"/>`);
  parts.push(`<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="3" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width=".5"/>`);
  for (let k = 0; k < 6; k++) {
    parts.push(`<path d="${band(30, W - 30, 34, 4, 26, k * 1.05)}" fill="none" stroke="currentColor" stroke-opacity=".38" stroke-width=".4"/>`);
    parts.push(`<path d="${band(30, W - 30, H - 34, 4, 26, k * 1.05)}" fill="none" stroke="currentColor" stroke-opacity=".38" stroke-width=".4"/>`);
  }
  for (let k = 0; k < 7; k++) {
    parts.push(`<path d="${rosette(470, 205, 60, 11 + (k % 3), 18 + k * 3, 900)}" fill="none" stroke="currentColor" stroke-opacity="${r2(0.22 + k * 0.05)}" stroke-width=".45"/>`);
  }
  parts.push(`<circle cx="470" cy="205" r="22" fill="none" stroke="currentColor" stroke-opacity=".6" stroke-width=".6"/>`);
  parts.push(`<text x="470" y="209" text-anchor="middle" font-size="10" font-family="Georgia, serif" fill="currentColor" letter-spacing="1">No. 0417</text>`);
  // Microprint lines: 2.2 units tall, unreadable at 1x.
  const micro = MICRO.repeat(6);
  parts.push(`<text x="36" y="53" font-size="2.8" font-family="Georgia, serif" fill="currentColor" fill-opacity=".8">${micro}</text>`);
  parts.push(`<text x="36" y="${H - 48}" font-size="2.8" font-family="Georgia, serif" fill="currentColor" fill-opacity=".8">${micro}</text>`);
  parts.push(`<text x="40" y="100" font-size="12" font-family="Georgia, serif" fill="currentColor" letter-spacing="3" fill-opacity=".75">Certificate of authenticity</text>`);
  parts.push(`<text x="40" y="150" font-size="30" font-family="Georgia, 'Times New Roman', serif" font-style="italic" fill="#2a211a">${esc(holder)}</text>`);
  parts.push(`<path d="M40 162 H360" stroke="currentColor" stroke-opacity=".5" stroke-width=".6"/>`);
  parts.push(`<text x="40" y="160" font-size="2" font-family="Georgia, serif" fill="currentColor">${MICRO.repeat(2)}</text>`);
  parts.push(`<text x="40" y="196" font-size="11" font-family="Georgia, serif" fill="#3a3027">holds the original of the work described below,</text>`);
  parts.push(`<text x="40" y="214" font-size="11" font-family="Georgia, serif" fill="#3a3027">hand-finished and numbered in the studio.</text>`);
  parts.push(`<text x="40" y="282" font-size="8" font-family="Georgia, serif" fill="currentColor" letter-spacing="2" fill-opacity=".7">EDITION</text>`);
  parts.push(`<text x="40" y="302" font-size="16" font-family="Georgia, serif" fill="#2a211a">17 of 40</text>`);
  parts.push(`<text x="180" y="282" font-size="8" font-family="Georgia, serif" fill="currentColor" letter-spacing="2" fill-opacity=".7">VERIFIED</text>`);
  parts.push(`<text x="180" y="302" font-size="16" font-family="Georgia, serif" fill="#2a211a">12 March</text>`);
  parts.push(`<path d="M320 300 C 340 280, 352 310, 372 292 S 400 284, 412 300" fill="none" stroke="#2a211a" stroke-width="1.1" stroke-linecap="round"/>`);
  parts.push(`<text x="322" y="320" font-size="1.8" font-family="Georgia, serif" fill="currentColor">SIGNED IN BLUE-BLACK INK BY THE MAKER</text>`);
  // Seal: a tiny embossed ring of text.
  parts.push(`<circle cx="470" cy="205" r="80" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-dasharray=".6 1.4" stroke-width="2"/>`);
  return `<svg class="sig-lo__doc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Certificate of authenticity for ${esc(holder)}, edition 17 of 40">${parts.join("")}</svg>`;
}

export const spec: SigSpec = {
  key: "loupe",
  fn: "mountLoupe",
  component: "Loupe",
  title: "Jeweller's loupe",
  kind: "surface",
  hint: "Hover the certificate: the microprint is only readable through the loupe",
  helpers: ["reduced", "loop"],
  engine: LENS_JS + "\n\n" + ENGINE,
  optionsType: "power: number; size: number; chroma: number;",
  css: CSS,
  rootClass: "sig-lo",
  stageClass: "sig-lo-stage",
  vars: (v) => {
    const paper = color(v, "paper", "#f3ecdc");
    const ink = color(v, "ink", "#2f5d55");
    const rim = color(v, "rim", "#b8893c");
    return {
      "--lo-paper": paper,
      "--lo-ink": ink,
      "--lo-rim": rim,
      "--lo-rim-hi": mix(rim, 0.45),
      "--lo-rim-dark": mix(rim, -0.55),
      "--lo-barrel": "#16130f",
      "--lo-mat": blend(ink, "#2b3a34", 0.55),
      "--lo-mat-hi": blend(ink, "#7f948a", 0.55),
      "--lo-mat-lo": blend(ink, "#16201c", 0.6),
      "--lo-shadow": alpha(ink, 0.3),
    };
  },
  options: (v) => ({ power: num(v, "power", 4), size: num(v, "size", 160), chroma: num(v, "chroma", 0.05) }),
  inner: (v) => certificate(str(v, "holder", "Ada Okonkwo") || "Ada Okonkwo"),
};

export const entry: LibraryEntry = {
  key: "loupe",
  name: "Jeweller's loupe",
  group: "hover",
  summary: "A brass-rimmed jeweller's loupe glides over a guilloche certificate, bending the paper at its rim and revealing microprint you cannot read without it.",
  description:
    "This is the loupe a jeweller keeps on the bench: a knurled brass ring on a black barrel, a thick lens with a bright reflection, and a soft shadow on the paper underneath. Move over the certificate and it follows with a little weight and lag, magnifying the engraving up to six times. The glass bends the image more strongly toward its rim and splits a faint red and blue fringe at the edge, the way thick lenses do.\n\nThe certificate is drawn as real guilloche (rosettes and interlaced bands computed from epitrochoid curves) with lines of microprint along the borders, under the name and under the signature. At normal size they read as a thin rule. Through the loupe they become sentences, which is exactly the moment people remember.\n\nThe loupe magnifies a live clone of whatever you put inside the component, laid out at the new size so text stays sharp, and bent by an SVG displacement filter.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy loupe.tsx into your components folder.", "Wrap any content in <Loupe>...</Loupe>. Text and SVG stay crisp because the clone is laid out at the magnified size."],
  usage: `<Loupe>
  <img src="/watch-dial.jpg" alt="Watch dial, engraved" />
</Loupe>`,
  accessibility:
    "The loupe and its clone are aria-hidden and inert, so screen readers only meet the original content once. The demo certificate is an SVG with a descriptive label. It is a pointer enhancement only: nothing is hidden from keyboard users. With prefers-reduced-motion the loupe follows the pointer without spring lag.",
  browserNotes: "Uses CSS zoom and an SVG displacement filter on HTML. Chrome, Edge and Firefox 126+ show the full refraction; Safari shows the magnified view without the rim distortion.",
  tags: ["hover", "loupe", "magnifier", "lens", "guilloche", "signature"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
};
