import { addStyle, frameLoop, make, prefersReducedMotion, seeded, spring, fontStack, stageHint, grainImage } from "./_kit";

export interface Opts {
  title: string;
  artist: string;
  palette: string;
  label: string;
  rpm: string;
  sheen: number;
  seed: number;
  card: boolean;
}

const CSS = `
.vnl{position:absolute;inset:0;overflow:hidden;
  background:radial-gradient(60% 70% at 30% 35%,#5a3a30 0%,#33211d 45%,#1a1210 100%);}
.vnl-shelf{position:absolute;left:0;right:0;bottom:0;height:18%;
  background:linear-gradient(180deg,#2a1a14 0%,#3d271d 6%,#24160f 100%);box-shadow:0 -1px 0 rgba(255,210,170,.12);}
.vnl-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.5;}
.vnl-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 80% at 45% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%);}
.vnl-btn{position:absolute;left:var(--vnl-x);bottom:calc(18% - var(--vnl-s) * .02);width:var(--vnl-s);height:var(--vnl-s);border:0;padding:0;margin:0;background:none;cursor:pointer;outline:none;}
.vnl-btn:focus-visible .vnl-sleeve{box-shadow:0 0 0 3px #f2c879,0 30px 40px -18px rgba(0,0,0,.8);}
.vnl-disc{position:absolute;left:3%;top:3%;width:94%;height:94%;border-radius:50%;will-change:transform;}
.vnl-disc canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;}
.vnl-disc-shadow{position:absolute;left:3%;top:3%;width:94%;height:94%;border-radius:50%;box-shadow:0 22px 34px -12px rgba(0,0,0,.75);}
.vnl-sheen{position:absolute;inset:0;border-radius:50%;pointer-events:none;mix-blend-mode:screen;
  -webkit-mask:radial-gradient(circle,#0000 33%,#000 34.5%,#000 97%,#0000 98.5%);mask:radial-gradient(circle,#0000 33%,#000 34.5%,#000 97%,#0000 98.5%);}
.vnl-sleeve{position:absolute;inset:0;border-radius:2px;overflow:hidden;transform-origin:50% 100%;
  box-shadow:0 1px 1px rgba(0,0,0,.35),0 26px 36px -16px rgba(0,0,0,.85),-12px 0 30px -18px rgba(0,0,0,.6);}
.vnl-sleeve canvas{display:block;width:100%;height:100%;}
.vnl-gloss{position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;}
.vnl-contact{position:absolute;left:var(--vnl-x);bottom:calc(18% - 6px);width:calc(var(--vnl-s) * 1.5);height:14px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.65),rgba(0,0,0,0));pointer-events:none;}
`;

const PALETTES: Record<string, { bg: string; ink: string; shapes: string[] }> = {
  bauhaus: { bg: "#ece2cc", ink: "#1f2433", shapes: ["#c8442f", "#e9a92c", "#24497e", "#1f2433"] },
  tidal: { bg: "#d9e4de", ink: "#16312f", shapes: ["#16312f", "#3e8a7a", "#e07a4f", "#f3d9a4"] },
  ember: { bg: "#2b1d1a", ink: "#f2e3cc", shapes: ["#e2643b", "#f2b75b", "#8c2f27", "#f2e3cc"] },
};

function paintSleeve(g: CanvasRenderingContext2D, S: number, o: Opts, display: string) {
  const pal = PALETTES[o.palette] || PALETTES.bauhaus;
  const r = seeded(Math.round(o.seed) * 977 + 3);
  g.fillStyle = pal.bg;
  g.fillRect(0, 0, S, S);
  // Generative grid of quarter discs, half discs, bars and wedges: a different cover for every seed.
  const n = 4;
  const m = S * 0.08;
  const cell = (S - m * 2) / n;
  for (let iy = 0; iy < n - 1; iy++)
    for (let ix = 0; ix < n; ix++) {
      const x = m + ix * cell;
      const y = m + iy * cell;
      const kind = Math.floor(r() * 5);
      const col = pal.shapes[Math.floor(r() * pal.shapes.length)];
      const rot = Math.floor(r() * 4) * (Math.PI / 2);
      g.save();
      g.translate(x + cell / 2, y + cell / 2);
      g.rotate(rot);
      g.fillStyle = col;
      g.beginPath();
      if (kind === 0) {
        g.moveTo(-cell / 2, -cell / 2);
        g.arc(-cell / 2, -cell / 2, cell, 0, Math.PI / 2);
      } else if (kind === 1) {
        g.arc(0, cell / 2, cell / 2, Math.PI, 0);
      } else if (kind === 2) {
        g.arc(0, 0, cell * 0.36, 0, Math.PI * 2);
      } else if (kind === 3) {
        g.rect(-cell / 2, -cell / 2, cell, cell / 3);
        g.rect(-cell / 2, cell / 6, cell, cell / 3);
      } else {
        g.moveTo(-cell / 2, cell / 2);
        g.lineTo(cell / 2, cell / 2);
        g.lineTo(cell / 2, -cell / 2);
      }
      g.fill();
      g.restore();
    }
  g.strokeStyle = pal.shapes[0];
  g.lineWidth = cell * 0.2;
  g.beginPath();
  g.arc(m + cell * (1 + Math.floor(r() * 2)), m + cell * (1 + Math.floor(r() * 2)), cell * 1.05, 0, Math.PI * 2);
  g.stroke();
  // Silkscreen misregistration: a faint offset ghost of the ink layer.
  g.globalCompositeOperation = "multiply";
  g.globalAlpha = 0.08;
  g.drawImage(g.canvas, S * 0.006, S * 0.004);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  const ty = m + cell * 3 + cell * 0.18;
  g.fillStyle = pal.ink;
  g.textBaseline = "top";
  let size = cell * 0.42;
  g.font = `800 ${size}px ${display}`;
  while (g.measureText(o.title).width > S - m * 2 && size > 8) {
    size -= 1;
    g.font = `800 ${size}px ${display}`;
  }
  g.fillText(o.title, m, ty);
  g.font = `500 ${cell * 0.17}px ${display}`;
  g.globalAlpha = 0.8;
  g.fillText(o.artist, m, ty + size * 1.08);
  g.textAlign = "right";
  g.fillText(`${o.rpm === "45" ? "45" : "33⅓"} rpm`, S - m, ty + size * 1.08);
  g.globalAlpha = 1;
  g.textAlign = "left";
  // Ring wear from the record inside, scuffed edges, paper grain.
  g.strokeStyle = "rgba(255,255,255,.1)";
  g.lineWidth = S * 0.018;
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.445, 0, Math.PI * 2);
  g.stroke();
  const gr = seeded(31);
  for (let i = 0; i < S * S * 0.03; i++) {
    g.fillStyle = gr() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)";
    g.fillRect(gr() * S, gr() * S, 1, 1);
  }
  g.strokeStyle = "rgba(255,255,255,.18)";
  g.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const side = Math.floor(gr() * 4);
    const t = gr() * S;
    const len = 2 + gr() * 6;
    g.beginPath();
    if (side === 0) { g.moveTo(t, 0); g.lineTo(t + len, len * 0.3); }
    else if (side === 1) { g.moveTo(S, t); g.lineTo(S - len * 0.3, t + len); }
    else if (side === 2) { g.moveTo(t, S); g.lineTo(t + len, S - len * 0.3); }
    else { g.moveTo(0, t); g.lineTo(len * 0.3, t + len); }
    g.stroke();
  }
  const edge = g.createLinearGradient(0, 0, S, 0);
  edge.addColorStop(0, "rgba(0,0,0,.14)");
  edge.addColorStop(0.04, "rgba(0,0,0,0)");
  edge.addColorStop(0.96, "rgba(0,0,0,0)");
  edge.addColorStop(1, "rgba(255,255,255,.14)");
  g.fillStyle = edge;
  g.fillRect(0, 0, S, S);
}

function paintRecord(g: CanvasRenderingContext2D, S: number, o: Opts, display: string) {
  const c = S / 2;
  const R = S / 2;
  g.clearRect(0, 0, S, S);
  g.fillStyle = "#0c0b0b";
  g.beginPath();
  g.arc(c, c, R, 0, Math.PI * 2);
  g.fill();
  const r = seeded(Math.round(o.seed) + 5);
  const gaps = [0.52, 0.6, 0.69, 0.79, 0.88];
  for (let rr = R * 0.36; rr < R * 0.975; rr += Math.max(0.6, S / 900)) {
    const u = rr / R;
    const gap = gaps.some((gp) => Math.abs(u - gp) < 0.006);
    g.strokeStyle = gap ? "rgba(0,0,0,.9)" : `rgba(255,255,255,${0.015 + r() * 0.03})`;
    g.lineWidth = gap ? S * 0.004 : 0.6;
    g.beginPath();
    g.arc(c, c, rr, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = "rgba(255,255,255,.08)";
  g.lineWidth = S * 0.012;
  g.beginPath();
  g.arc(c, c, R * 0.985, 0, Math.PI * 2);
  g.stroke();
  const lr = R * 0.33;
  g.fillStyle = o.label;
  g.beginPath();
  g.arc(c, c, lr, 0, Math.PI * 2);
  g.fill();
  const lgl = g.createLinearGradient(c - lr, c - lr, c + lr, c + lr);
  lgl.addColorStop(0, "rgba(255,255,255,.18)");
  lgl.addColorStop(0.5, "rgba(255,255,255,0)");
  lgl.addColorStop(1, "rgba(0,0,0,.18)");
  g.fillStyle = lgl;
  g.fill();
  g.fillStyle = "rgba(0,0,0,.75)";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${lr * 0.2}px ${display}`;
  g.fillText(o.title.slice(0, 22), c, c - lr * 0.42, lr * 1.6);
  g.font = `500 ${lr * 0.12}px ${display}`;
  g.fillText(o.artist.slice(0, 30), c, c - lr * 0.2, lr * 1.5);
  g.fillText(`Side A · ${o.rpm === "45" ? "45" : "33⅓"} rpm`, c, c + lr * 0.45, lr * 1.5);
  g.font = `600 ${lr * 0.085}px ${display}`;
  const rim = "Stereo · sample pressing · made for listening loud · ";
  for (let i = 0; i < rim.length; i++) {
    const a = (i / rim.length) * Math.PI * 2 - Math.PI / 2;
    g.save();
    g.translate(c + Math.cos(a) * lr * 0.8, c + Math.sin(a) * lr * 0.8);
    g.rotate(a + Math.PI / 2);
    g.fillText(rim[i], 0, 0);
    g.restore();
  }
  g.fillStyle = "#1a1210";
  g.beginPath();
  g.arc(c, c, R * 0.035, 0, Math.PI * 2);
  g.fill();
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-vinyl-sleeve", CSS);
  const display = fontStack(root, "--font-display", '"Bricolage Grotesque","Avenir Next","Helvetica Neue",Arial,sans-serif');
  const wrap = make("div", "vnl", root);
  make("div", "vnl-shelf", wrap);
  const contact = make("div", "vnl-contact", wrap);
  const btn = make("button", "vnl-btn", wrap);
  btn.type = "button";
  btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-label", `Play ${o.title} by ${o.artist}`);
  make("div", "vnl-disc-shadow", btn);
  const disc = make("div", "vnl-disc", btn);
  const rec = make("canvas", "", disc);
  const sheen = make("div", "vnl-sheen", disc);
  const sleeve = make("div", "vnl-sleeve", btn);
  const art = make("canvas", "", sleeve);
  const gloss = make("div", "vnl-gloss", sleeve);
  make("div", "vnl-vig", wrap);
  const grain = make("div", "vnl-grain", wrap);
  grain.style.backgroundImage = grainImage(0.5, 7);
  const discShadow = btn.firstElementChild as HTMLElement;
  if (!o.card) stageHint(wrap, "Hover the sleeve to pull the record; click to keep it playing", "rgba(255,232,214,.55)");

  // Slide has overshoot (spring) so the record "lands"; spin uses platter inertia.
  const slide = spring(0, 90, 11);
  let angle = Math.round(o.seed * 37) % 360;
  let spin = 0;
  let playing = false;
  let cycle = 0;
  let lightX = 0.3;
  const rpm = o.rpm === "45" ? 45 : 33.333;

  const layout = () => {
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    const S = Math.min(H * 0.66, W * 0.46, 500);
    wrap.style.setProperty("--vnl-s", `${S}px`);
    wrap.style.setProperty("--vnl-x", `${Math.max(8, W * 0.44 - S * 0.68)}px`);
    const dpr = Math.min(window.devicePixelRatio || 1, o.card ? 1.25 : 2);
    const px = Math.round(S * dpr);
    art.width = art.height = px;
    rec.width = rec.height = Math.round(px * 0.94);
    const ag = art.getContext("2d");
    const rg = rec.getContext("2d");
    if (ag) paintSleeve(ag, px, o, display);
    if (rg) paintRecord(rg, rec.width, o, display);
  };

  const draw = (time: number, dt: number) => {
    if (o.card && !reduced) {
      cycle += dt;
      const c = cycle % 7.5;
      playing = c > 0.8 && c < 5.6;
    }
    slide.target = playing ? 1 : 0;
    const s = reduced ? (o.card ? 1 : slide.target) : slide.step(dt);
    const targetSpin = playing && s > 0.8 ? (rpm / 60) * 360 : 0;
    spin += (targetSpin - spin) * Math.min(1, dt * (targetSpin > spin ? 1.4 : 0.7));
    if (!reduced) angle = (angle + spin * dt) % 360;
    const S = btn.clientWidth;
    const lift = Math.sin(Math.min(1, Math.max(0, s)) * Math.PI) * S * 0.03;
    disc.style.transform = `translate(${s * S * 0.58}px, ${-lift}px) rotate(${angle}deg)`;
    discShadow.style.transform = `translateX(${s * S * 0.58}px)`;
    contact.style.width = `${S * (1 + Math.max(0, s) * 0.55)}px`;
    const la = (o.card ? Math.sin(time * 0.35) * 25 : (lightX - 0.5) * 70) - 40;
    const k = o.sheen;
    sheen.style.transform = `rotate(${-angle}deg)`;
    sheen.style.background = `conic-gradient(from ${la}deg, rgba(255,255,255,0) 0deg, rgba(255,246,235,${0.34 * k}) 12deg, rgba(190,210,255,${0.1 * k}) 24deg, rgba(255,255,255,0) 38deg, rgba(255,255,255,0) 180deg, rgba(255,246,235,${0.26 * k}) 192deg, rgba(255,215,190,${0.08 * k}) 204deg, rgba(255,255,255,0) 218deg)`;
    gloss.style.background = `linear-gradient(${115 + (lightX - 0.5) * 30}deg, rgba(255,255,255,0) 20%, rgba(255,255,255,.38) 42%, rgba(255,255,255,0) 60%)`;
    sleeve.style.transform = `translateX(${-s * S * 0.05}px) rotate(${-s * 1.5}deg)`;
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
  };

  layout();
  const loop = frameLoop(wrap, draw, reduced, 0);
  const ro = new ResizeObserver(() => {
    layout();
    loop.wake();
  });
  ro.observe(wrap);

  let pinned = false;
  const set = (v: boolean) => {
    playing = v;
    loop.wake();
  };
  const onEnter = () => !o.card && set(true);
  const onLeave = () => !o.card && !pinned && set(false);
  const onClick = () => {
    if (o.card) return;
    pinned = !(pinned && playing);
    set(pinned);
  };
  const onMove = (e: PointerEvent) => {
    const r = wrap.getBoundingClientRect();
    lightX = (e.clientX - r.left) / r.width;
  };
  btn.addEventListener("pointerenter", onEnter);
  btn.addEventListener("pointerleave", onLeave);
  btn.addEventListener("click", onClick);
  wrap.addEventListener("pointermove", onMove);

  return () => {
    loop.stop();
    ro.disconnect();
    btn.removeEventListener("pointerenter", onEnter);
    btn.removeEventListener("pointerleave", onLeave);
    btn.removeEventListener("click", onClick);
    wrap.removeEventListener("pointermove", onMove);
    wrap.remove();
    removeStyle();
  };
}
