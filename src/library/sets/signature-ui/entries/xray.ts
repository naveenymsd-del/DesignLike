import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  {
    name: "film",
    label: "Reveal layer",
    type: "select",
    options: [
      { value: "film", label: "X-ray film" },
      { value: "whiteprint", label: "Whiteprint drawing" },
    ],
    default: "film",
  },
  { name: "radius", label: "Scanner radius", type: "range", min: 70, max: 170, step: 5, default: 112, unit: "px" },
  { name: "softness", label: "Edge softness", type: "range", min: 0.05, max: 0.6, step: 0.05, default: 0.3 },
  { name: "dial", label: "Dial", type: "color", default: "#efe5cf" },
  { name: "strap", label: "Strap leather", type: "color", default: "#8a5634" },
  { name: "scanline", label: "Scan line and readout", type: "toggle", default: true },
];

const ENGINE = String.raw`function mountXray(root/*@: HTMLElement*/, o/*@: XrayOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const scope = document.createElement("div");
  scope.className = "sig-xr__scope";
  scope.setAttribute("aria-hidden", "true");
  scope.innerHTML = '<span class="sig-xr__ticks"></span><span class="sig-xr__scan"></span><span class="sig-xr__cross"></span><span class="sig-xr__read"><b></b><i></i></span>';
  root.appendChild(scope);
  const readA = scope.querySelector("b")/*@ as HTMLElement*/;
  const readB = scope.querySelector("i")/*@ as HTMLElement*/;
  if (!o.scanline) scope.classList.add("is-plain");

  let W = root.clientWidth;
  let H = root.clientHeight;
  const ro = new ResizeObserver(() => {
    W = root.clientWidth;
    H = root.clientHeight;
    loop.kick();
  });
  ro.observe(root);
  // Springs: position and the scanner's opening radius (it irises open with a small overshoot).
  const s = { x: W * 0.5, y: H * 0.5, vx: 0, vy: 0, r: 0, vr: 0 };
  let tx = s.x;
  let ty = s.y;
  let on = false;
  let touched = false;
  let scan = 0;
  let scanLeft = 0;

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (o.autoplay && !touched && !reduced) {
      const c = t % 9;
      on = c > 0.6 && c < 8.2;
      const a = t * 0.45;
      tx = W * (0.5 + 0.17 * Math.cos(a));
      ty = H * (0.5 + 0.2 * Math.sin(a * 1.3));
    }
    const R = o.radius * Math.min(1, W / 520);
    const tr = on ? R : 0;
    if (reduced || dt === 0) {
      s.x = tx;
      s.y = ty;
      s.r = tr;
    } else {
      s.vx = (s.vx + (tx - s.x) * 120 * dt) * Math.pow(0.002, dt);
      s.vy = (s.vy + (ty - s.y) * 120 * dt) * Math.pow(0.002, dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vr = (s.vr + (tr - s.r) * 260 * dt) * Math.pow(0.006, dt);
      s.r += s.vr * dt;
    }
    const r = Math.max(0, s.r);
    // The scan line sweeps after each move, then rests.
    if (!reduced && scanLeft > 0) {
      scan = (scan + dt * 0.9) % 1;
      scanLeft -= dt;
    }
    root.style.setProperty("--xr-x", s.x.toFixed(1) + "px");
    root.style.setProperty("--xr-y", s.y.toFixed(1) + "px");
    root.style.setProperty("--xr-r", r.toFixed(1) + "px");
    root.style.setProperty("--xr-scan", scan.toFixed(4));
    scope.style.opacity = Math.min(1, r / (R * 0.4 || 1)).toFixed(3);
    const kv = 58 + Math.round(((s.x / (W || 1)) * 9 + (s.y / (H || 1)) * 5) % 9);
    readA.textContent = kv + " kV";
    readB.textContent = "depth " + (2 + ((s.x + s.y) % 37) / 10).toFixed(1) + " mm";
    if (reduced) return false;
    const moving = Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05 || Math.abs(tr - s.r) > 0.05 || Math.abs(s.vr) > 0.05 || scanLeft > 0;
    return moving || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const b = root.getBoundingClientRect();
    tx = e.clientX - b.left;
    ty = e.clientY - b.top;
    if (!on) {
      on = true;
      s.x = tx;
      s.y = ty;
    }
    scanLeft = 1.6;
    loop.kick();
  };
  const leave = () => {
    on = false;
    loop.kick();
  };
  const focusIn = () => {
    touched = true;
    on = true;
    tx = W / 2;
    ty = H / 2;
    loop.kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("focus", focusIn);
  root.addEventListener("blur", leave);
  if (reduced && !o.autoplay) {
    on = false;
  } else if (reduced) {
    on = true;
    tx = W * 0.56;
    ty = H * 0.46;
  }
  loop.kick();
  return () => {
    loop.stop();
    ro.disconnect();
    scope.remove();
    ["--xr-x", "--xr-y", "--xr-r", "--xr-scan"].forEach((p) => root.style.removeProperty(p));
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("focus", focusIn);
    root.removeEventListener("blur", leave);
  };
}`;

const CSS = String.raw`.sig-xr { --xr-x: 50%; --xr-y: 50%; --xr-r: 0px; --xr-scan: 0; position: relative; overflow: hidden; width: min(600px, 92%); aspect-ratio: 3 / 2; border-radius: 10px; cursor: crosshair; background: var(--xr-card); box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 2px 3px rgba(50,40,30,.22), 0 30px 46px -22px rgba(50,40,30,.55); touch-action: none; }
.sig-xr:focus-visible { outline: 2px solid var(--xr-ink); outline-offset: 5px; }
.sig-xr__skin, .sig-xr__bones { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.sig-xr__bones { -webkit-mask-image: radial-gradient(circle at var(--xr-x) var(--xr-y), #000 calc(var(--xr-r) * (1 - var(--xr-soft))), transparent var(--xr-r)); mask-image: radial-gradient(circle at var(--xr-x) var(--xr-y), #000 calc(var(--xr-r) * (1 - var(--xr-soft))), transparent var(--xr-r)); }
.sig-xr__scope { position: absolute; left: var(--xr-x); top: var(--xr-y); width: calc(var(--xr-r) * 2); height: calc(var(--xr-r) * 2); transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none; opacity: 0; box-shadow: 0 0 0 1px var(--xr-ring), 0 0 0 7px rgba(255,255,255,.05), 0 0 34px rgba(0,0,0,.18); }
.sig-xr__ticks { position: absolute; inset: -9px; border-radius: 50%; background: repeating-conic-gradient(var(--xr-ring) 0 .6deg, transparent .6deg 6deg); -webkit-mask: radial-gradient(closest-side, transparent calc(100% - 7px), #000 calc(100% - 6px)); mask: radial-gradient(closest-side, transparent calc(100% - 7px), #000 calc(100% - 6px)); }
.sig-xr__scan { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: linear-gradient(180deg, transparent calc(var(--xr-scan) * 100% - 16%), var(--xr-scanline) calc(var(--xr-scan) * 100%), transparent calc(var(--xr-scan) * 100% + .6%)); }
.sig-xr__cross { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; transform: translate(-50%, -50%); background: linear-gradient(var(--xr-ring), var(--xr-ring)) center / 1px 100% no-repeat, linear-gradient(var(--xr-ring), var(--xr-ring)) center / 100% 1px no-repeat; opacity: .8; }
.sig-xr__read { position: absolute; left: 100%; top: 100%; margin: -4px 0 0 -2px; display: grid; gap: 1px; padding: 4px 7px; border-radius: 4px; white-space: nowrap; font: 600 10.5px/1.25 var(--font-sans, system-ui, sans-serif); color: var(--xr-read); background: var(--xr-read-bg); box-shadow: 0 2px 8px rgba(0,0,0,.25); }
.sig-xr__read b { font-weight: 700; }
.sig-xr__read i { font-style: normal; opacity: .75; }
.sig-xr__scope.is-plain .sig-xr__scan, .sig-xr__scope.is-plain .sig-xr__read { display: none; }
.sig-xr-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(46% 18% at 50% 84%, rgba(40,30,20,.28), transparent 72%), radial-gradient(80% 70% at 16% 8%, rgba(255,251,244,.85), transparent 60%), linear-gradient(180deg, #d6cfc3 0%, #c3baab 60%, #b1a796 100%); }
.sig-xr-stage > .sig-xr { position: relative; }
[data-mode="card"].sig-xr-stage .sig-xr { width: 84%; }`;

/* ------------------------------------------------------------------ artwork */

const f2 = (x: number) => String(Math.round(x * 100) / 100);

/** A gear outline with trapezoid teeth and spoke windows (even-odd). */
function gear(cx: number, cy: number, r: number, teeth: number, th: number, spokes: number): string {
  let d = "";
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [a, r - th],
      [a + step * 0.18, r],
      [a + step * 0.5, r],
      [a + step * 0.68, r - th],
    ];
    for (const [ang, rr] of pts) d += (d ? "L" : "M") + f2(cx + Math.cos(ang) * rr) + " " + f2(cy + Math.sin(ang) * rr);
  }
  d += "Z";
  if (spokes > 0) {
    const ri = r * 0.32;
    const ro = r - th - r * 0.14;
    const gap = 0.32;
    for (let k = 0; k < spokes; k++) {
      const a0 = (k / spokes) * Math.PI * 2 + gap / 2;
      const a1 = ((k + 1) / spokes) * Math.PI * 2 - gap / 2;
      d += `M${f2(cx + Math.cos(a0) * ri)} ${f2(cy + Math.sin(a0) * ri)}`;
      d += `A${f2(ri)} ${f2(ri)} 0 0 1 ${f2(cx + Math.cos(a1) * ri)} ${f2(cy + Math.sin(a1) * ri)}`;
      d += `L${f2(cx + Math.cos(a1) * ro)} ${f2(cy + Math.sin(a1) * ro)}`;
      d += `A${f2(ro)} ${f2(ro)} 0 0 0 ${f2(cx + Math.cos(a0) * ro)} ${f2(cy + Math.sin(a0) * ro)}Z`;
    }
  }
  return d;
}

function spiral(cx: number, cy: number, r0: number, r1: number, turns: number): string {
  let d = "";
  const n = Math.round(turns * 48);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const a = k * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * k;
    d += (i ? "L" : "M") + f2(cx + Math.cos(a) * r) + " " + f2(cy + Math.sin(a) * r);
  }
  return d;
}

const CX = 300;
const CY = 200;

function strapPath(top: boolean): string {
  const y0 = top ? -10 : 410;
  const y1 = top ? 98 : 302;
  return `M${CX - 62} ${y0} L${CX - 58} ${y1} Q${CX} ${top ? y1 + 10 : y1 - 10} ${CX + 58} ${y1} L${CX + 62} ${y0} Z`;
}

function skin(dial: string, strap: string): string {
  const p: string[] = [];
  const lo = mix(strap, -0.35);
  const hi = mix(strap, 0.18);
  p.push(`<defs><linearGradient id="xr-strap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lo}"/><stop offset=".25" stop-color="${hi}"/><stop offset=".7" stop-color="${strap}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`);
  p.push(`<linearGradient id="xr-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f2"/><stop offset=".35" stop-color="#a9adb2"/><stop offset=".55" stop-color="#e6e7e8"/><stop offset=".8" stop-color="#7d8288"/><stop offset="1" stop-color="#c9cbcd"/></linearGradient>`);
  p.push(`<radialGradient id="xr-dial" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="${mix(dial, 0.4)}"/><stop offset=".7" stop-color="${dial}"/><stop offset="1" stop-color="${mix(dial, -0.18)}"/></radialGradient>`);
  p.push(`<radialGradient id="xr-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a2016" stop-opacity=".42"/><stop offset="1" stop-color="#2a2016" stop-opacity="0"/></radialGradient></defs>`);
  // Contact shadow from a key light up-left.
  p.push(`<ellipse cx="${CX + 18}" cy="${CY + 22}" rx="150" ry="146" fill="url(#xr-shadow)"/>`);
  p.push(`<rect x="${CX - 52}" y="-10" width="116" height="440" fill="#2a2016" opacity=".16" transform="translate(10 6)"/>`);
  for (const top of [true, false]) {
    p.push(`<path d="${strapPath(top)}" fill="url(#xr-strap)"/>`);
    const y0 = top ? 0 : 310;
    const y1 = top ? 92 : 400;
    p.push(`<path d="M${CX - 50} ${y0} L${CX - 48} ${y1} M${CX + 50} ${y0} L${CX + 48} ${y1}" stroke="#f1dfc2" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="4 3" fill="none"/>`);
  }
  // Lugs and case.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) p.push(`<path d="M${CX + sx * 70} ${CY + sy * 92} L${CX + sx * 66} ${CY + sy * 120} L${CX + sx * 50} ${CY + sy * 120} L${CX + sx * 44} ${CY + sy * 96} Z" fill="url(#xr-steel)" stroke="#6e7378" stroke-width=".6"/>`);
  p.push(`<rect x="${CX + 112}" y="${CY - 11}" width="18" height="22" rx="3" fill="url(#xr-steel)" stroke="#6e7378" stroke-width=".6"/>`);
  for (let i = 0; i < 6; i++) p.push(`<path d="M${CX + 115 + i * 2.6} ${CY - 10} v20" stroke="#5f6469" stroke-width=".6"/>`);
  p.push(`<circle cx="${CX}" cy="${CY}" r="118" fill="url(#xr-steel)" stroke="#5c6166" stroke-width="1"/>`);
  p.push(`<circle cx="${CX}" cy="${CY}" r="106" fill="#2c2e31"/>`);
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    p.push(`<path d="M${f2(CX + Math.cos(a) * 107)} ${f2(CY + Math.sin(a) * 107)} L${f2(CX + Math.cos(a) * 116)} ${f2(CY + Math.sin(a) * 116)}" stroke="#ffffff" stroke-opacity="${i % 2 ? ".18" : ".38"}" stroke-width=".9"/>`);
  }
  p.push(`<circle cx="${CX}" cy="${CY}" r="98" fill="url(#xr-dial)"/>`);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const r0 = i % 5 ? 92 : 89;
    p.push(`<path d="M${f2(CX + Math.cos(a) * r0)} ${f2(CY + Math.sin(a) * r0)} L${f2(CX + Math.cos(a) * 96)} ${f2(CY + Math.sin(a) * 96)}" stroke="#2b2620" stroke-width="${i % 5 ? ".6" : "1.2"}"/>`);
  }
  for (let i = 0; i < 12; i++) {
    if (i % 3 === 0) continue;
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x = CX + Math.cos(a) * 76;
    const y = CY + Math.sin(a) * 76;
    p.push(`<rect x="${f2(x - 2.2)}" y="${f2(y - 8)}" width="4.4" height="16" rx="1" fill="#3a3430" transform="rotate(${f2((a * 180) / Math.PI + 90)} ${f2(x)} ${f2(y)})"/>`);
  }
  const numeral = (t: string, x: number, y: number) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, 'Times New Roman', serif" font-size="20" fill="#2b2620">${t}</text>`;
  p.push(numeral("12", CX, CY - 74), numeral("3", CX + 76, CY), numeral("6", CX, CY + 76), numeral("9", CX - 76, CY));
  p.push(`<text x="${CX}" y="${CY - 40}" text-anchor="middle" font-family="Georgia, serif" font-size="9" letter-spacing="2" fill="#5a5048">ATELIER</text>`);
  p.push(`<text x="${CX}" y="${CY + 44}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="8.5" fill="#8a2f22">Automatic</text>`);
  // Hands at 10:09, the watchmaker's smile.
  p.push(`<path d="M${CX} ${CY} L${CX - 6} ${CY - 8} L${CX - 44} ${CY - 26} L${CX - 4} ${CY + 4} Z" fill="#26221e"/>`);
  p.push(`<path d="M${CX} ${CY} L${CX + 4} ${CY - 6} L${CX + 52} ${CY - 66} L${CX - 2} ${CY - 2} Z" fill="#26221e"/>`);
  p.push(`<path d="M${CX - 16} ${CY + 18} L${CX + 62} ${CY - 72}" stroke="#b23a24" stroke-width="1.3" stroke-linecap="round"/>`);
  p.push(`<circle cx="${CX}" cy="${CY}" r="4.5" fill="#26221e"/><circle cx="${CX}" cy="${CY}" r="1.6" fill="#b23a24"/>`);
  // Crystal reflection.
  p.push(`<path d="M${CX - 84} ${CY - 34} A 92 92 0 0 1 ${CX + 30} ${CY - 90} A 104 104 0 0 0 ${CX - 84} ${CY - 34} Z" fill="#ffffff" fill-opacity=".38"/>`);
  return `<svg class="sig-xr__skin" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Automatic wristwatch with a cream dial on a leather strap">${p.join("")}</svg>`;
}

function bones(film: boolean): string {
  const bg = film ? "#0e1517" : "#efe8d6";
  const ink = film ? "#e9f1ee" : "#24398a";
  const soft = film ? "#9fb3ad" : "#5768a8";
  const p: string[] = [];
  p.push(`<defs><radialGradient id="xr-bg${film ? "f" : "w"}" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="${film ? "#1e2a2c" : "#f6f1e4"}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>`);
  p.push(`<rect width="600" height="400" fill="url(#xr-bg${film ? "f" : "w"})"/>`);
  if (!film) {
    for (let x = 0; x <= 600; x += 20) p.push(`<path d="M${x} 0V400" stroke="${ink}" stroke-opacity=".07" stroke-width=".6"/>`);
    for (let y = 0; y <= 400; y += 20) p.push(`<path d="M0 ${y}H600" stroke="${ink}" stroke-opacity=".07" stroke-width=".6"/>`);
  }
  const op = (a: number) => f2(film ? a : Math.min(1, a + 0.15));
  // Soft tissue: the strap reads as a faint ghost.
  for (const top of [true, false]) p.push(`<path d="${strapPath(top)}" fill="${soft}" fill-opacity="${film ? ".12" : ".06"}" stroke="${soft}" stroke-opacity=".35" stroke-width=".8"/>`);
  for (const sx of [-1, 1]) {
    p.push(`<path d="M${CX + sx * 58} ${CY - 112} V${CY - 124} M${CX + sx * 58} ${CY + 112} V${CY + 124}" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-opacity="${op(0.7)}"/>`);
  }
  // Case: dense steel reads brightest at the rim.
  p.push(`<circle cx="${CX}" cy="${CY}" r="112" fill="none" stroke="${ink}" stroke-width="12" stroke-opacity="${op(0.55)}"/>`);
  p.push(`<circle cx="${CX}" cy="${CY}" r="118" fill="none" stroke="${ink}" stroke-width="1.4" stroke-opacity="${op(0.9)}"/>`);
  p.push(`<circle cx="${CX}" cy="${CY}" r="104" fill="${ink}" fill-opacity="${film ? ".06" : ".03"}" stroke="${ink}" stroke-width=".8" stroke-opacity="${op(0.6)}"/>`);
  p.push(`<path d="M${CX + 104} ${CY} H${CX + 130}" stroke="${ink}" stroke-width="3" stroke-opacity="${op(0.8)}"/>`);
  p.push(`<rect x="${CX + 112}" y="${CY - 11}" width="18" height="22" rx="3" fill="${ink}" fill-opacity="${op(0.35)}"/>`);
  // Barrel with the mainspring.
  p.push(`<path d="${gear(CX - 38, CY - 36, 44, 72, 3, 0)}" fill="${ink}" fill-opacity="${op(0.22)}" stroke="${ink}" stroke-width=".7" stroke-opacity="${op(0.8)}"/>`);
  p.push(`<path d="${spiral(CX - 38, CY - 36, 9, 37, 7)}" fill="none" stroke="${ink}" stroke-width="1.1" stroke-opacity="${op(0.75)}"/>`);
  // Going train.
  const train: [number, number, number, number, number, number][] = [
    [CX, CY, 30, 64, 2.6, 5],
    [CX + 42, CY + 18, 23, 50, 2.2, 4],
    [CX + 30, CY + 58, 18, 42, 2, 4],
    [CX - 6, CY + 74, 13, 15, 3.6, 3],
  ];
  for (const [x, y, r, t, th, sp] of train) {
    p.push(`<path d="${gear(x, y, r, t, th, sp)}" fill="${ink}" fill-opacity="${op(0.42)}" fill-rule="evenodd" stroke="${ink}" stroke-width=".6" stroke-opacity="${op(0.9)}"/>`);
  }
  // Balance wheel with hairspring.
  const bx = CX - 58;
  const by = CY + 46;
  p.push(`<circle cx="${bx}" cy="${by}" r="32" fill="none" stroke="${ink}" stroke-width="4.5" stroke-opacity="${op(0.8)}"/>`);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    p.push(`<path d="M${bx} ${by} L${f2(bx + Math.cos(a) * 30)} ${f2(by + Math.sin(a) * 30)}" stroke="${ink}" stroke-width="2.4" stroke-opacity="${op(0.75)}"/>`);
  }
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    p.push(`<circle cx="${f2(bx + Math.cos(a) * 34.5)}" cy="${f2(by + Math.sin(a) * 34.5)}" r="1.3" fill="${ink}" fill-opacity="${op(0.85)}"/>`);
  }
  p.push(`<path d="${spiral(bx, by, 4, 20, 9)}" fill="none" stroke="${ink}" stroke-width=".55" stroke-opacity="${op(0.85)}"/>`);
  // Pallet fork and bridges.
  p.push(`<path d="M${bx + 18} ${by + 14} L${CX - 14} ${CY + 70} M${CX - 20} ${CY + 66} l8 10 M${CX - 10} ${CY + 76} l-8 -2" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-opacity="${op(0.85)}"/>`);
  p.push(`<path d="M${CX - 96} ${CY - 2} C ${CX - 60} ${CY - 20}, ${CX - 10} ${CY - 6}, ${CX + 70} ${CY - 46}" stroke="${ink}" stroke-width="13" stroke-opacity="${op(0.13)}" fill="none" stroke-linecap="round"/>`);
  // Automatic rotor: a half disc lying over everything, semi-dense.
  p.push(`<path d="M${CX - 96} ${CY + 10} A 96 96 0 0 0 ${CX + 96} ${CY + 10} L${CX + 10} ${CY + 10} A 10 10 0 0 1 ${CX - 10} ${CY + 10} Z" fill="${ink}" fill-opacity="${film ? ".08" : ".05"}" stroke="${ink}" stroke-opacity="${op(0.4)}" stroke-width=".8" transform="rotate(-24 ${CX} ${CY})"/>`);
  // Jewels and screws.
  const jewels: [number, number][] = [[CX, CY], [CX + 42, CY + 18], [CX + 30, CY + 58], [CX - 6, CY + 74], [bx, by], [CX - 38, CY - 36], [CX - 14, CY + 70]];
  for (const [x, y] of jewels) {
    p.push(`<circle cx="${x}" cy="${y}" r="4.6" fill="${ink}" fill-opacity="${film ? ".25" : ".12"}"/><circle cx="${x}" cy="${y}" r="2" fill="${ink}"/>`);
  }
  const screws: [number, number, number][] = [[CX + 70, CY - 50, 0.4], [CX - 80, CY - 60, 1.2], [CX + 74, CY + 50, 2], [CX - 30, CY - 86, 0.9]];
  for (const [x, y, a] of screws) {
    p.push(`<circle cx="${x}" cy="${y}" r="5" fill="${ink}" fill-opacity="${op(0.55)}"/><path d="M${f2(x - Math.cos(a) * 4.5)} ${f2(y - Math.sin(a) * 4.5)} L${f2(x + Math.cos(a) * 4.5)} ${f2(y + Math.sin(a) * 4.5)}" stroke="${bg}" stroke-width="1.4"/>`);
  }
  if (!film) {
    p.push(`<text x="${CX + 132}" y="${CY - 120}" font-family="Georgia, serif" font-size="9" fill="${ink}" fill-opacity=".8">Cal. 17, 25 jewels</text>`);
    p.push(`<path d="M${CX + 130} ${CY - 116} L${CX + 46} ${CY + 14}" stroke="${ink}" stroke-width=".5" stroke-opacity=".6"/>`);
    p.push(`<text x="${CX - 210}" y="${CY + 130}" font-family="Georgia, serif" font-size="9" fill="${ink}" fill-opacity=".8">balance, 28 800 vph</text>`);
    p.push(`<path d="M${CX - 150} ${CY + 122} L${bx - 20} ${by + 26}" stroke="${ink}" stroke-width=".5" stroke-opacity=".6"/>`);
  }
  return `<svg class="sig-xr__bones" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.join("")}</svg>`;
}

export const spec: SigSpec = {
  key: "xray",
  fn: "mountXray",
  component: "Xray",
  title: "X-ray scanner",
  kind: "surface",
  hint: "Move over the watch to see the movement inside",
  helpers: ["reduced", "loop"],
  engine: ENGINE,
  optionsType: "radius: number; scanline: boolean;",
  css: CSS,
  rootClass: "sig-xr",
  stageClass: "sig-xr-stage",
  vars: (v) => {
    const film = str(v, "film", "film") !== "whiteprint";
    const dial = color(v, "dial", "#efe5cf");
    return {
      "--xr-card": blend(dial, "#d8d0c2", 0.55),
      "--xr-soft": String(num(v, "softness", 0.3)),
      "--xr-ink": film ? "#2c3a3a" : "#24398a",
      "--xr-ring": film ? "rgba(233,241,238,.85)" : "rgba(36,57,138,.8)",
      "--xr-scanline": film ? "rgba(214,236,226,.55)" : "rgba(36,57,138,.35)",
      "--xr-read": film ? "#e9f1ee" : "#f4efe2",
      "--xr-read-bg": film ? "rgba(14,21,23,.86)" : "rgba(36,57,138,.9)",
    };
  },
  options: (v) => ({ radius: num(v, "radius", 112), scanline: bool(v, "scanline", true) }),
  rootAttrs: () => 'tabindex="0" aria-label="Wristwatch. Hover or focus to see its movement in x-ray."',
  inner: (v) => skin(color(v, "dial", "#efe5cf"), color(v, "strap", "#8a5634")) + bones(str(v, "film", "film") !== "whiteprint"),
};

export const entry: LibraryEntry = {
  key: "xray",
  name: "X-ray scanner",
  group: "hover",
  summary: "A soft circular scanner glides over a wristwatch and shows the movement inside: gears, jewels, the balance wheel and its hairspring.",
  description:
    "The demo is a top-down product shot of an automatic watch on a leather strap: brushed steel case, knurled bezel, a cream dial with applied markers and hands set to 10:09. Move over it and a scanner irises open with a small overshoot, following the pointer with a little weight. Inside the circle the watch turns into an x-ray film: the steel case glows densest, the going train appears with its spoke windows, the mainspring coils inside its barrel, jewels sit as bright pin-points and the strap fades to a faint ghost of soft tissue.\n\nSwitch the reveal to a whiteprint and the same movement appears as a blue-line technical drawing on cream stock, with callouts. A tick ring, a sweeping scan line and a small kV and depth readout finish the instrument; the scan line sweeps after you move, then rests.\n\nBoth layers are plain SVG computed at build time (the gears are generated, not traced) and the reveal is a CSS radial mask driven by two springs, so it is cheap and crisp at any size. Put your own two layers in to reveal anything: a product and its internals, a photo and its retouch, a building and its plan.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy xray.tsx into your components folder.", "Use <Xray /> for the watch demo, or pass two children: the surface first, then an element with className \"sig-xr__bones\" for the hidden layer."],
  usage: `<Xray>
  <img className="sig-xr__skin" src="/product.jpg" alt="Espresso machine" />
  <img className="sig-xr__bones" src="/product-xray.jpg" alt="" />
</Xray>`,
  accessibility:
    "The container is focusable with a descriptive label; keyboard focus opens the scanner over the centre. The watch is an SVG with an accessible name and the hidden layer is aria-hidden. The scanner, readout and scan line are decorative. With prefers-reduced-motion the scanner follows without springs and the scan line stays still.",
  browserNotes: "CSS mask-image with custom properties (all evergreen browsers). Pure DOM and SVG, no canvas.",
  tags: ["hover", "x-ray", "reveal", "mask", "watch", "signature"],
  tier: "premium",
  price: { amountMinor: 1100, currency: "USD" },
  tone: "light",
};
