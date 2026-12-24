import { addStyle, frameLoop, make, prefersReducedMotion, seeded, stageHint, grainImage } from "./_kit";

export interface Opts {
  airline: string;
  from: string;
  to: string;
  passenger: string;
  accent: string;
  paper: string;
  code: string;
  card: boolean;
}

const CSS = `
.bdp{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;perspective:900px;
  background:radial-gradient(90% 90% at 25% 15%,#f4f1ea 0%,#dcd8cf 55%,#bfbab0 100%);font-family:var(--bdp-sans);}
.bdp-sun{position:absolute;inset:-10%;pointer-events:none;opacity:.55;mix-blend-mode:multiply;filter:blur(18px);transform:skewX(-24deg);
  background:repeating-linear-gradient(90deg,transparent 0 13%,rgba(90,96,110,.28) 13% 16%);}
.bdp-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.3;}
.bdp-pass{position:relative;display:flex;width:var(--bdp-w);height:var(--bdp-h);filter:drop-shadow(14px 22px 18px rgba(40,44,52,.32)) drop-shadow(0 2px 2px rgba(40,44,52,.25));}
.bdp-main,.bdp-stub{position:relative;height:100%;color:#1d232b;overflow:hidden;
  background-color:var(--bdp-paper);background-image:var(--bdp-grain),linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0) 30%,rgba(0,0,0,.04));}
.bdp-main{flex:0 0 72%;border-radius:12px 0 0 12px;
  -webkit-mask:radial-gradient(circle var(--bdp-notch) at 100% 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle var(--bdp-notch) at 100% 100%,#0000 98%,#000) bottom/100% 51% no-repeat;
  mask:radial-gradient(circle var(--bdp-notch) at 100% 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle var(--bdp-notch) at 100% 100%,#0000 98%,#000) bottom/100% 51% no-repeat;}
.bdp-stub{flex:1 1 auto;border:0;margin:0;padding:0;text-align:left;font:inherit;border-radius:0 12px 12px 0;cursor:grab;outline:none;transform-origin:0% 100%;will-change:transform;
  -webkit-mask:radial-gradient(circle var(--bdp-notch) at 0 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle var(--bdp-notch) at 0 100%,#0000 98%,#000) bottom/100% 51% no-repeat;
  mask:radial-gradient(circle var(--bdp-notch) at 0 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle var(--bdp-notch) at 0 100%,#0000 98%,#000) bottom/100% 51% no-repeat;}
.bdp-stub:focus-visible{outline:3px solid #ffd166;outline-offset:-3px;}
.bdp-perf{position:absolute;top:var(--bdp-notch);bottom:var(--bdp-notch);left:72%;width:3px;margin-left:-1.5px;pointer-events:none;
  background:radial-gradient(circle 1.5px,rgba(70,74,80,.55) 92%,transparent) 0 0/3px 8px repeat-y;}
.bdp-band{display:flex;align-items:center;justify-content:space-between;height:22%;padding:0 5%;color:#fff;background:var(--bdp-accent);
  background-image:linear-gradient(90deg,rgba(255,255,255,.14),rgba(255,255,255,0) 60%);font-weight:700;font-size:var(--bdp-s);letter-spacing:.02em;}
.bdp-band svg{width:1.4em;height:1.4em;fill:currentColor;}
.bdp-band small{font-weight:500;opacity:.85;font-size:.8em;}
.bdp-route{display:flex;align-items:center;justify-content:space-between;padding:3% 5% 0;}
.bdp-code{font-family:var(--bdp-display);font-weight:800;font-size:var(--bdp-xl);line-height:.95;letter-spacing:-.02em;}
.bdp-lbl{display:block;font-size:var(--bdp-xs);color:#6b7480;font-weight:500;margin-bottom:.2em;}
.bdp-arc{flex:1;height:var(--bdp-xl);margin:0 4%;position:relative;}
.bdp-arc svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}
.bdp-fields{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;gap:2% 4%;padding:2% 5% 0;}
.bdp-f b{display:block;font-size:var(--bdp-m);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.bdp-bar{position:absolute;left:5%;right:5%;bottom:7%;height:9%;display:flex;align-items:flex-end;gap:4%;}
.bdp-bar canvas{height:100%;flex:1;image-rendering:pixelated;}
.bdp-bar span{font-size:var(--bdp-xs);color:#6b7480;white-space:nowrap;}
.bdp-stub-in{position:absolute;inset:0;display:flex;flex-direction:column;padding:9% 10% 8%;gap:4%;}
.bdp-stub-in .bdp-band{position:absolute;left:0;right:0;top:0;height:22%;padding:0 10%;}
.bdp-stub-route{margin-top:28%;display:flex;justify-content:space-between;align-items:baseline;font-family:var(--bdp-display);font-weight:800;font-size:var(--bdp-l);}
.bdp-stub-route i{font-style:normal;font-size:.6em;color:var(--bdp-accent);}
.bdp-qr{flex:1;min-height:0;display:grid;place-items:center;}
.bdp-qr canvas{height:100%;max-width:100%;image-rendering:pixelated;aspect-ratio:var(--bdp-qr-ratio);}
.bdp-reprint{position:absolute;right:0;top:0;bottom:0;width:28%;display:grid;place-items:center;border:1.5px dashed rgba(40,44,52,.35);border-left:0;border-radius:0 12px 12px 0;
  background:rgba(255,255,255,.25);color:#2a3038;font:600 var(--bdp-s) var(--bdp-sans);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .4s;}
.bdp-reprint:focus-visible{outline:3px solid #ffd166;outline-offset:2px;}
.bdp-reprint.on{opacity:1;pointer-events:auto;}
`;

const PLANE = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";

function grainUrl(): string {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d");
  if (!g) return "none";
  const r = seeded(9);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.08)";
    g.fillRect(r() * 96, r() * 96, 1, 1);
  }
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = "rgba(120,100,70,.05)";
    g.beginPath();
    const x = r() * 96;
    const y = r() * 96;
    g.moveTo(x, y);
    g.lineTo(x + r() * 14 - 7, y + r() * 4);
    g.stroke();
  }
  return `url(${c.toDataURL()})`;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A QR-style matrix: real finder, timing and alignment patterns around seeded data modules (decorative, not scannable). */
function drawQr(canvas: HTMLCanvasElement, seed: number, ink: string) {
  const n = 29;
  canvas.width = canvas.height = n + 2;
  const g = canvas.getContext("2d");
  if (!g) return;
  g.fillStyle = "rgba(0,0,0,0)";
  g.clearRect(0, 0, n + 2, n + 2);
  const r = seeded(seed);
  const reserved = (x: number, y: number) => (x < 9 && y < 9) || (x > n - 10 && y < 9) || (x < 9 && y > n - 10) || x === 6 || y === 6 || (x > n - 10 && x < n - 4 && y > n - 10 && y < n - 4);
  g.fillStyle = ink;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!reserved(x, y) && r() > 0.52) g.fillRect(x + 1, y + 1, 1, 1);
  for (let i = 8; i < n - 8; i += 2) {
    g.fillRect(i + 1, 7, 1, 1);
    g.fillRect(7, i + 1, 1, 1);
  }
  const finder = (fx: number, fy: number, size: number) => {
    g.fillRect(fx + 1, fy + 1, size, size);
    g.clearRect(fx + 2, fy + 2, size - 2, size - 2);
    g.fillRect(fx + 3, fy + 3, size - 4, size - 4);
  };
  finder(0, 0, 7);
  finder(n - 7, 0, 7);
  finder(0, n - 7, 7);
  g.fillRect(n - 9 + 1, n - 9 + 1, 5, 5);
  g.clearRect(n - 8 + 1, n - 8 + 1, 3, 3);
  g.fillRect(n - 7 + 1, n - 7 + 1, 1, 1);
}

/** A PDF417-like stacked barcode (decorative). */
function drawBars(canvas: HTMLCanvasElement, seed: number, ink: string, rows: number, wide: boolean) {
  const w = wide ? 180 : 90;
  canvas.width = w;
  canvas.height = rows;
  const g = canvas.getContext("2d");
  if (!g) return;
  const r = seeded(seed);
  g.fillStyle = ink;
  for (let y = 0; y < rows; y++) {
    let x = 0;
    g.fillRect(0, y, 4, 1);
    x = 6;
    while (x < w - 6) {
      const bw = 1 + Math.floor(r() * 3);
      if (r() > 0.45) g.fillRect(x, y, bw, 1);
      x += bw;
    }
    g.fillRect(w - 4, y, 4, 1);
  }
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-boarding-pass", CSS);
  const wrap = make("div", "bdp", root);
  const from = (o.from || "LIS").toUpperCase().slice(0, 3);
  const to = (o.to || "KEF").toUpperCase().slice(0, 3);
  const cs = getComputedStyle(root);
  const disp = cs.getPropertyValue("--font-display").trim();
  const sans = cs.getPropertyValue("--font-sans").trim();
  wrap.style.setProperty("--bdp-display", `${disp ? disp + "," : ""}"Bricolage Grotesque","Avenir Next",system-ui,sans-serif`);
  wrap.style.setProperty("--bdp-sans", `${sans ? sans + "," : ""}"IBM Plex Sans","Segoe UI",system-ui,sans-serif`);
  wrap.style.setProperty("--bdp-accent", o.accent);
  wrap.style.setProperty("--bdp-paper", o.paper);
  wrap.style.setProperty("--bdp-grain", grainUrl());

  make("div", "bdp-sun", wrap);
  const pass = make("div", "bdp-pass", wrap);
  const main = make("div", "bdp-main", pass);
  const band = make("div", "bdp-band", main);
  const brand = make("span", "", band);
  brand.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PLANE}" transform="rotate(90 12 12)"/></svg>`;
  brand.style.cssText = "display:flex;align-items:center;gap:.5em;";
  brand.append(document.createTextNode(o.airline));
  const cls = make("small", "", band);
  cls.textContent = "Boarding pass · sample";
  const route = make("div", "bdp-route", main);
  const fromBox = make("div", "", route);
  make("span", "bdp-lbl", fromBox).textContent = "From";
  make("div", "bdp-code", fromBox).textContent = from;
  const arc = make("div", "bdp-arc", route);
  arc.innerHTML = `<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 52 Q100 -6 196 52" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 5" vector-effect="non-scaling-stroke" opacity=".45"/></svg>`;
  arc.style.color = "#1d232b";
  const plane = make("div", "", arc);
  plane.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PLANE}" fill="${o.accent}"/></svg>`;
  plane.style.cssText = "position:absolute;left:50%;top:0;width:28%;max-width:2.2em;aspect-ratio:1;transform:translate(-50%,-30%) rotate(90deg);";
  const toBox = make("div", "", route);
  toBox.style.textAlign = "right";
  make("span", "bdp-lbl", toBox).textContent = "To";
  make("div", "bdp-code", toBox).textContent = to;
  const fields = make("div", "bdp-fields", main);
  const field = (label: string, value: string) => {
    const f = make("div", "bdp-f", fields);
    make("span", "bdp-lbl", f).textContent = label;
    make("b", "", f).textContent = value;
  };
  field("Passenger", o.passenger);
  field("Flight", "SP 204");
  field("Gate", "B12");
  field("Seat", "14A");
  const bar = make("div", "bdp-bar", main);
  const barCanvas = make("canvas", "", bar);
  make("span", "", bar).textContent = "Boards 09:40 · Sample data";
  const ink = "#1d232b";
  drawBars(barCanvas, hash(from + to + o.passenger), ink, 9, true);

  make("div", "bdp-perf", pass);
  const stub = make("button", "bdp-stub", pass);
  stub.type = "button";
  stub.setAttribute("aria-label", `Tear off the stub for ${from} to ${to}`);
  const inner = make("div", "bdp-stub-in", stub);
  const sband = make("div", "bdp-band", inner);
  sband.textContent = "Stub";
  const sroute = make("div", "bdp-stub-route", inner);
  sroute.innerHTML = "";
  make("span", "", sroute).textContent = from;
  make("i", "", sroute).textContent = "to";
  make("span", "", sroute).textContent = to;
  const qrBox = make("div", "bdp-qr", inner);
  const qr = make("canvas", "", qrBox);
  if (o.code === "barcode") {
    drawBars(qr, hash(to + from), ink, 24, false);
    wrap.style.setProperty("--bdp-qr-ratio", "90 / 24");
    qr.style.height = "auto";
    qr.style.width = "100%";
  } else {
    drawQr(qr, hash(from + to + o.airline), ink);
    wrap.style.setProperty("--bdp-qr-ratio", "1");
  }
  const reprint = make("button", "bdp-reprint", pass);
  reprint.type = "button";
  reprint.textContent = "Reprint stub";
  const grainEl = make("div", "bdp-grain", wrap);
  grainEl.style.backgroundImage = grainImage(0.5, 21);
  if (!o.card) stageHint(wrap, "Click the stub to tear it along the perforation", "rgba(50,54,62,.6)");

  // Jagged tear line shared by both halves so they fit back together.
  const jag: number[] = [];
  const jr = seeded(hash(from + to));
  for (let i = 0; i <= 24; i++) jag.push(jr() * 1.6);
  const tornEdge = (side: "main" | "stub") => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const y = (i / 24) * 100;
      pts.push(side === "main" ? `calc(100% - ${jag[i]}%) ${y}%` : `${jag[i] * 2.4}% ${y}%`);
    }
    return side === "main" ? `polygon(0 0, ${pts.join(",")}, 0 100%)` : `polygon(${pts.join(",")}, 100% 100%, 100% 0)`;
  };

  type Phase = "attached" | "tearing" | "falling" | "gone" | "returning";
  let phase: Phase = "attached";
  let k = 0;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let ang = 0;
  let av = 0;
  let flutter = 0;
  let fade = 1;
  let ret = 0;
  let hover = 0;
  let cycle = 0;
  let H = 1;

  const setTorn = (on: boolean) => {
    main.style.clipPath = on ? tornEdge("main") : "";
    stub.style.clipPath = on ? tornEdge("stub") : "";
  };

  const tear = () => {
    if (phase !== "attached") return;
    if (reduced) {
      phase = "gone";
      setTorn(true);
      stub.style.opacity = "0";
      stub.style.visibility = "hidden";
      reprint.classList.add("on");
      return;
    }
    phase = "tearing";
    k = 0;
    setTorn(true);
  };
  const restore = () => {
    if (phase !== "gone") return;
    reprint.classList.remove("on");
    stub.style.visibility = "";
    setTorn(false);
    if (reduced) {
      phase = "attached";
      stub.style.opacity = "1";
      stub.style.transform = "";
      return;
    }
    phase = "returning";
    ret = 0;
  };

  const draw = (_time: number, dt: number) => {
    if (o.card && !reduced) {
      cycle += dt;
      if (phase === "attached" && cycle > 1.6) tear();
      if (phase === "gone" && cycle > 4.4) {
        restore();
        cycle = 0;
      }
    }
    const hovering = !o.card && phase === "attached" && (stub.matches(":hover") || stub.matches(":focus-visible"));
    hover += ((hovering ? 1 : 0) - hover) * Math.min(1, dt * 10);
    if (phase === "attached") {
      stub.style.transform = `rotate(${hover * 1.4}deg) translateX(${hover * 2}px)`;
    } else if (phase === "tearing") {
      // The tear runs down the perforation; the stub pivots on the last uncut fibre.
      k = Math.min(1, k + dt / 0.42);
      const e = k * k * (3 - 2 * k);
      ang = 1.4 + e * 9;
      x = 2 + e * 10;
      stub.style.transform = `translateX(${x}px) rotate(${ang}deg)`;
      if (k >= 1) {
        phase = "falling";
        vx = 120;
        vy = -40;
        av = 40;
        y = 0;
        flutter = 0;
        fade = 1;
      }
    } else if (phase === "falling") {
      // Paper falls with heavy air drag and flutters about its long axis.
      const g = H * 5;
      vy += (g - vy * 2.6) * dt;
      vx += (Math.sin(flutter * 1.7) * 220 - vx * 1.6) * dt;
      x += vx * dt;
      y += vy * dt;
      av += (-ang * 0.8 + Math.sin(flutter * 2.3) * 120 - av * 1.2) * dt;
      ang += av * dt;
      flutter += dt * 5;
      if (y > H * 0.6) fade = Math.max(0, fade - dt * 2.2);
      stub.style.transform = `translate(${x}px, ${y}px) rotate(${ang}deg) rotateY(${Math.sin(flutter) * 55}deg) rotateX(${Math.cos(flutter * 0.7) * 18}deg)`;
      stub.style.opacity = String(fade);
      if (fade <= 0) {
        phase = "gone";
        stub.style.visibility = "hidden";
        reprint.classList.add("on");
      }
    } else if (phase === "returning") {
      ret = Math.min(1, ret + dt / 0.55);
      const e = 1 - Math.pow(1 - ret, 3);
      stub.style.opacity = String(e);
      stub.style.transform = `translateX(${(1 - e) * 40}px)`;
      if (ret >= 1) {
        phase = "attached";
        stub.style.transform = "";
      }
    }
  };

  const layout = () => {
    const W = wrap.clientWidth;
    H = wrap.clientHeight;
    const w = Math.min(W * 0.9, H * 0.78 * 2.5, 900);
    const h = w / 2.5;
    wrap.style.setProperty("--bdp-w", `${w}px`);
    wrap.style.setProperty("--bdp-h", `${h}px`);
    wrap.style.setProperty("--bdp-notch", `${h * 0.055}px`);
    wrap.style.setProperty("--bdp-xl", `${h * 0.22}px`);
    wrap.style.setProperty("--bdp-l", `${h * 0.12}px`);
    wrap.style.setProperty("--bdp-m", `${h * 0.072}px`);
    wrap.style.setProperty("--bdp-s", `${Math.max(9, h * 0.06)}px`);
    wrap.style.setProperty("--bdp-xs", `${Math.max(8, h * 0.045)}px`);
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(wrap);
  const loop = frameLoop(wrap, draw, reduced, 0);
  stub.addEventListener("click", tear);
  reprint.addEventListener("click", restore);
  const wake = () => loop.wake();
  stub.addEventListener("click", wake);
  reprint.addEventListener("click", wake);

  return () => {
    loop.stop();
    ro.disconnect();
    stub.removeEventListener("click", tear);
    reprint.removeEventListener("click", restore);
    stub.removeEventListener("click", wake);
    reprint.removeEventListener("click", wake);
    wrap.remove();
    removeStyle();
  };
}
