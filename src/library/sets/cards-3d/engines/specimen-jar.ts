import { addStyle, frameLoop, make, prefersReducedMotion, seeded, spring, sizeCanvas, hexRgb, stageHint } from "./_kit";

export interface Opts {
  liquid: string;
  level: number;
  slosh: number;
  refraction: number;
  specimen: string;
  label: string;
  bubbles: boolean;
  card: boolean;
}

const CSS = `
.spj{position:absolute;inset:0;overflow:hidden;background:#b9a68b;touch-action:pan-y;}
.spj canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}
.spj-btn{position:absolute;border:0;padding:0;margin:0;background:transparent;cursor:grab;border-radius:18px;outline:none;}
.spj-btn:focus-visible{box-shadow:0 0 0 3px #2b5fd9;}
`;

interface Bubble { x: number; y: number; r: number; v: number; ph: number }

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-specimen-jar", CSS);
  const wrap = make("div", "spj", root);
  const canvas = make("canvas", "", wrap);
  const btn = make("button", "spj-btn", wrap);
  btn.type = "button";
  btn.setAttribute("aria-label", `Specimen jar: ${o.label}. Press to give the jar a nudge; arrow keys tip it.`);
  if (!o.card) stageHint(wrap, "Drag the jar sideways, or click it, to slosh the liquid", "rgba(58,44,30,.6)");
  const g = canvas.getContext("2d");
  const [lr, lg, lb] = hexRgb(o.liquid);

  let size = { w: 1, h: 1, dpr: 1 };
  let bg: HTMLCanvasElement = document.createElement("canvas");
  const content = document.createElement("canvas");
  const cg = content.getContext("2d");
  let jar = { cx: 0, base: 0, R: 0, Hh: 0 };

  // Slosh: one sloshing mode + a 1-D ripple field across the width.
  const N = 40;
  const hgt = new Float32Array(N);
  const vel = new Float32Array(N);
  let mode = 0;
  let modeV = 0;
  const pos = spring(0, 26, 4.2);
  const tilt = spring(0, 30, 5);
  let prevVel = 0;
  const bubbles: Bubble[] = [];
  const rnd = seeded(4);
  let drag: { x: number; start: number } | null = null;
  let cycle = 0;

  const paintBackground = () => {
    const { w, h, dpr } = size;
    bg = document.createElement("canvas");
    bg.width = Math.round(w * dpr);
    bg.height = Math.round(h * dpr);
    const b = bg.getContext("2d");
    if (!b) return;
    b.scale(dpr, dpr);
    // Warm limestone wall, lit from the upper left, with a fossil-flecked texture.
    const wall = b.createRadialGradient(w * 0.25, h * 0.1, 0, w * 0.4, h * 0.3, Math.max(w, h));
    wall.addColorStop(0, "#e6d8c2");
    wall.addColorStop(0.5, "#c9b497");
    wall.addColorStop(1, "#9c876a");
    b.fillStyle = wall;
    b.fillRect(0, 0, w, h);
    const r = seeded(19);
    for (let i = 0; i < (w * h) / 40; i++) {
      b.fillStyle = r() > 0.5 ? "rgba(255,250,240,.06)" : "rgba(90,70,45,.07)";
      const s = r() * 2.2;
      b.fillRect(r() * w, r() * h, s, s);
    }
    const shelfY = jar.base;
    // Stone shelf: top face, then the bull-nosed front edge.
    const top = b.createLinearGradient(0, shelfY - h * 0.05, 0, shelfY + h * 0.02);
    top.addColorStop(0, "#d5c3a7");
    top.addColorStop(1, "#bfa98a");
    b.fillStyle = top;
    b.fillRect(0, shelfY - h * 0.04, w, h * 0.06);
    const edge = b.createLinearGradient(0, shelfY + h * 0.02, 0, h);
    edge.addColorStop(0, "#efe3cf");
    edge.addColorStop(0.08, "#b39d7e");
    edge.addColorStop(1, "#6f5d46");
    b.fillStyle = edge;
    b.fillRect(0, shelfY + h * 0.02, w, h);
    const vig = b.createRadialGradient(w * 0.45, h * 0.45, Math.min(w, h) * 0.4, w * 0.45, h * 0.45, Math.max(w, h) * 0.8);
    vig.addColorStop(0, "rgba(40,28,15,0)");
    vig.addColorStop(1, "rgba(40,28,15,.35)");
    b.fillStyle = vig;
    b.fillRect(0, 0, w, h);
  };

  const layout = () => {
    size = sizeCanvas(canvas, o.card ? 1.25 : 2);
    const { w, h } = size;
    const R = Math.min(h * 0.27, w * 0.2);
    jar = { cx: w * 0.5, base: h * 0.84, R, Hh: R * 2.5 };
    paintBackground();
    content.width = Math.round(R * 2 * size.dpr);
    content.height = Math.round(jar.Hh * size.dpr);
    btn.style.left = `${jar.cx - R}px`;
    btn.style.top = `${jar.base - jar.Hh - R * 0.35}px`;
    btn.style.width = `${R * 2}px`;
    btn.style.height = `${jar.Hh + R * 0.35}px`;
  };

  /** The specimen, painted into jar-interior space (what you would see with no glass). */
  const paintContent = (t: number) => {
    if (!cg) return;
    const cw = content.width;
    const ch = content.height;
    const d = size.dpr;
    // What lies behind the jar: the wall, slightly darker.
    cg.setTransform(1, 0, 0, 1, 0, 0);
    cg.drawImage(bg, (jar.cx - jar.R) * d, (jar.base - jar.Hh) * d, cw, ch, 0, 0, cw, ch);
    cg.scale(d, d);
    const W = jar.R * 2;
    const H = jar.Hh;
    if (o.specimen === "fern") {
      const sway = Math.sin(t * 0.8) * 0.05;
      cg.strokeStyle = "#5d6b33";
      cg.fillStyle = "#6f8a3a";
      const draw = (x: number, y: number, ang: number, len: number, depth: number) => {
        const steps = 22;
        let px = x;
        let py = y;
        for (let i = 0; i < steps; i++) {
          const k = i / steps;
          const a = ang + sway * k + k * 0.5;
          const nx = px + Math.cos(a) * (len / steps);
          const ny = py + Math.sin(a) * (len / steps);
          cg.lineWidth = Math.max(0.6, (1 - k) * (depth ? 1.4 : 3));
          cg.beginPath();
          cg.moveTo(px, py);
          cg.lineTo(nx, ny);
          cg.stroke();
          if (depth > 0 && i % 2 === 0 && i > 1) {
            const pl = len * 0.32 * (1 - k) + 4;
            draw(nx, ny, a - 1.15, pl, depth - 1);
            draw(nx, ny, a + 1.15, pl, depth - 1);
          } else if (depth === 0 && i % 3 === 1) {
            cg.beginPath();
            cg.ellipse(nx, ny, Math.max(1, len * 0.06), Math.max(0.6, len * 0.025), a + 0.9, 0, Math.PI * 2);
            cg.ellipse(nx, ny, Math.max(1, len * 0.06), Math.max(0.6, len * 0.025), a - 0.9, 0, Math.PI * 2);
            cg.fill();
          }
          px = nx;
          py = ny;
        }
      };
      draw(W * 0.5, H * 0.98, -Math.PI / 2 - 0.12, H * 0.82, 1);
      return;
    }
    // Moon jellyfish: a pulsing bell with four gonad rings, fringe tentacles and frilled oral arms.
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    const cx = W * 0.5 + Math.sin(t * 0.5) * W * 0.05;
    const cy = H * (0.36 + Math.sin(t * 0.4) * 0.04);
    const bw = W * (0.34 - pulse * 0.04);
    const bh = W * (0.2 + pulse * 0.03);
    cg.save();
    cg.globalCompositeOperation = "screen";
    for (let i = 0; i < 4; i++) {
      const a = -0.6 + i * 0.4 + Math.sin(t + i) * 0.1;
      cg.strokeStyle = "rgba(255,220,226,.45)";
      cg.lineWidth = W * 0.02;
      cg.beginPath();
      cg.moveTo(cx + Math.sin(a) * bw * 0.3, cy);
      for (let k = 1; k <= 12; k++) {
        const y = cy + (k / 12) * H * 0.42;
        cg.lineTo(cx + Math.sin(a) * bw * 0.3 + Math.sin(k * 0.8 + t * 1.6 + i) * W * 0.03, y);
      }
      cg.stroke();
    }
    cg.strokeStyle = "rgba(255,235,240,.35)";
    cg.lineWidth = 0.7;
    for (let i = 0; i < 46; i++) {
      const u = i / 45;
      const x0 = cx - bw + u * bw * 2;
      cg.beginPath();
      cg.moveTo(x0, cy + 1);
      for (let k = 1; k <= 8; k++) cg.lineTo(x0 + Math.sin(k * 0.7 + t * 2 + u * 9) * 3, cy + k * H * 0.03 * (1 - pulse * 0.25));
      cg.stroke();
    }
    const bell = cg.createRadialGradient(cx, cy - bh * 0.3, 0, cx, cy, bw * 1.1);
    bell.addColorStop(0, "rgba(255,248,250,.95)");
    bell.addColorStop(0.7, "rgba(252,206,220,.7)");
    bell.addColorStop(1, "rgba(250,200,215,.25)");
    cg.fillStyle = bell;
    cg.beginPath();
    cg.ellipse(cx, cy, bw, bh, 0, Math.PI, 0);
    cg.quadraticCurveTo(cx, cy + bh * 0.25, cx - bw, cy);
    cg.fill();
    cg.strokeStyle = "rgba(255,255,255,.55)";
    cg.lineWidth = 1;
    cg.stroke();
    for (let i = 0; i < 4; i++) {
      const a = Math.PI + (i + 0.5) * (Math.PI / 4);
      cg.strokeStyle = "rgba(236,140,170,.8)";
      cg.lineWidth = W * 0.012;
      cg.beginPath();
      cg.ellipse(cx + Math.cos(a) * bw * 0.42, cy + Math.sin(a) * bh * 0.35, bw * 0.15, bh * 0.16, a, 0, Math.PI * 2);
      cg.stroke();
    }
    cg.restore();
  };

  const surfaceAt = (u: number) => {
    const f = (u * 0.5 + 0.5) * (N - 1);
    const i = Math.min(N - 2, Math.max(0, Math.floor(f)));
    const k = f - i;
    return hgt[i] * (1 - k) + hgt[i + 1] * k + mode * u;
  };

  const draw = (time: number, dt: number) => {
    if (!g || !cg) return;
    const { dpr } = size;
    // Motion: card mode nudges the jar now and then; drag moves it on stage.
    if (!reduced) {
      cycle += dt;
      if (o.card && cycle > 3.2) {
        cycle = 0;
        pos.v += (rnd() > 0.5 ? 1 : -1) * jar.R * 3.2;
      }
      if (!drag) pos.target = 0;
      tilt.target = -pos.v / (jar.R * 30);
      pos.step(dt);
      tilt.step(dt);
      const acc = dt > 0 ? (pos.v - prevVel) / dt : 0;
      prevVel = pos.v;
      const force = (acc / jar.R) * 0.004 * o.slosh;
      modeV += (-mode * 38 - modeV * 1.4 - force) * dt;
      mode += modeV * dt;
      mode = Math.max(-0.45, Math.min(0.45, mode));
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < N; i++) {
          const l = hgt[Math.max(0, i - 1)];
          const r = hgt[Math.min(N - 1, i + 1)];
          vel[i] += ((l + r - 2 * hgt[i]) * 900 - vel[i] * 2.2 - force * 4 * ((i / (N - 1)) * 2 - 1)) * dt * 0.5;
        }
        for (let i = 0; i < N; i++) hgt[i] += vel[i] * dt * 0.5;
      }
      if (o.bubbles && rnd() < dt * (o.card ? 2.2 : 3.2) && bubbles.length < 26)
        bubbles.push({ x: (rnd() * 1.4 - 0.7), y: 1, r: 0.006 + rnd() * 0.016, v: 0.08 + rnd() * 0.08, ph: rnd() * 6 });
    }
    paintContent(time);

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(bg, 0, 0);
    g.scale(dpr, dpr);
    const { R, Hh } = jar;
    const cx = jar.cx + pos.x;
    const base = jar.base;
    const top = base - Hh;
    const levelY = base - Hh * o.level;

    // Shadow and a caustic: light focused by the liquid lands on the shelf beside the jar.
    g.save();
    g.fillStyle = "rgba(50,35,20,.38)";
    g.filter = "blur(8px)";
    g.beginPath();
    g.ellipse(cx + R * 0.35, base + 2, R * 1.25, R * 0.16, 0, 0, Math.PI * 2);
    g.fill();
    g.filter = "none";
    const ca = g.createRadialGradient(cx + R * 1.25, base - R * 0.02, 0, cx + R * 1.25, base - R * 0.02, R * 0.8);
    ca.addColorStop(0, `rgba(${Math.min(255, lr + 70)},${Math.min(255, lg + 70)},${Math.min(255, lb + 60)},.55)`);
    ca.addColorStop(1, `rgba(${lr},${lg},${lb},0)`);
    g.fillStyle = ca;
    g.beginPath();
    g.ellipse(cx + R * 1.25, base - R * 0.02, R * 0.8, R * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    g.save();
    g.translate(cx, base);
    g.rotate(tilt.x);
    g.translate(-cx, -base);
    const body = new Path2D();
    const rr = R * 0.32;
    body.moveTo(cx - R, top + rr);
    body.quadraticCurveTo(cx - R, top, cx - R + rr, top);
    body.lineTo(cx + R - rr, top);
    body.quadraticCurveTo(cx + R, top, cx + R, top + rr);
    body.lineTo(cx + R, base - rr);
    body.quadraticCurveTo(cx + R, base, cx + R - rr, base);
    body.lineTo(cx - R + rr, base);
    body.quadraticCurveTo(cx - R, base, cx - R, base - rr);
    body.closePath();
    g.save();
    g.clip(body);
    // Column-by-column refraction through the cylinder: magnified in the middle, squeezed at the edges.
    const cs = content.width / (R * 2);
    const strength = o.refraction;
    const levelLocal = levelY;
    for (let x = Math.floor(cx - R); x < cx + R; x++) {
      const u = (x + 0.5 - cx) / R;
      const surf = levelLocal + (surfaceAt(u) - Math.tan(tilt.x) * u) * R;
      const ua = u * (1 - 0.1 * strength) + u * u * u * 0.1 * strength;
      const ul = u * (1 - 0.32 * strength) + u * u * u * 0.32 * strength;
      const sxa = (ua * R + R) * cs;
      const sxl = (ul * R + R) * cs;
      const yAirEnd = Math.max(top, Math.min(base, surf));
      if (yAirEnd > top) g.drawImage(content, sxa, 0, cs, (yAirEnd - top) * cs, x, top, 1, yAirEnd - top);
      if (base > yAirEnd) {
        // Liquid also lifts and magnifies vertically a little.
        const sy0 = (yAirEnd - top) * cs;
        const span = (base - yAirEnd) * cs * (1 - 0.12 * strength);
        g.drawImage(content, sxl, sy0 + (base - yAirEnd) * cs * 0.06 * strength, cs, span, x, yAirEnd, 1, base - yAirEnd);
      }
    }
    // Liquid tint: thickest through the middle, plus the visible surface seen from slightly above.
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * 2 - 1;
      const y = levelLocal + (surfaceAt(u) - Math.tan(tilt.x) * u) * R;
      if (i === 0) g.moveTo(cx + u * R, y);
      else g.lineTo(cx + u * R, y);
    }
    g.lineTo(cx + R, base);
    g.lineTo(cx - R, base);
    g.closePath();
    const tint = g.createLinearGradient(cx - R, 0, cx + R, 0);
    tint.addColorStop(0, `rgba(${lr * 0.55},${lg * 0.55},${lb * 0.55},.55)`);
    tint.addColorStop(0.5, `rgba(${lr},${lg},${lb},.42)`);
    tint.addColorStop(1, `rgba(${lr * 0.5},${lg * 0.5},${lb * 0.5},.6)`);
    g.fillStyle = tint;
    g.fill();
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * 2 - 1;
      const y = levelLocal + (surfaceAt(u) - Math.tan(tilt.x) * u) * R;
      if (i === 0) g.moveTo(cx + u * R, y);
      else g.lineTo(cx + u * R, y);
    }
    for (let i = 40; i >= 0; i--) {
      const u = (i / 40) * 2 - 1;
      const y = levelLocal + (surfaceAt(u) - Math.tan(tilt.x) * u) * R - Math.sqrt(Math.max(0, 1 - u * u)) * R * 0.14;
      g.lineTo(cx + u * R, y);
    }
    g.closePath();
    g.fillStyle = `rgba(${Math.min(255, lr + 50)},${Math.min(255, lg + 50)},${Math.min(255, lb + 40)},.5)`;
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.75)";
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * 2 - 1;
      const y = levelLocal + (surfaceAt(u) - Math.tan(tilt.x) * u) * R;
      if (i === 0) g.moveTo(cx + u * R, y);
      else g.lineTo(cx + u * R, y);
    }
    g.stroke();
    // Bubbles rise, wobble and pop at the surface.
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (!reduced) {
        b.y -= b.v * dt * 2.2;
        b.ph += dt * 6;
      }
      const bx = cx + (b.x + Math.sin(b.ph) * 0.015) * R;
      const by = base - (1 - b.y) * Hh;
      const surf = levelLocal + (surfaceAt(b.x) - Math.tan(tilt.x) * b.x) * R;
      if (by < surf) {
        bubbles.splice(i, 1);
        continue;
      }
      const br = b.r * R * 2;
      g.strokeStyle = "rgba(255,255,255,.55)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(bx, by, br, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,.7)";
      g.beginPath();
      g.arc(bx - br * 0.35, by - br * 0.35, br * 0.3, 0, Math.PI * 2);
      g.fill();
    }
    // Glass: thick dark walls at the silhouette, studio highlights, window reflection.
    const wall = g.createLinearGradient(cx - R, 0, cx + R, 0);
    wall.addColorStop(0, "rgba(30,45,40,.55)");
    wall.addColorStop(0.05, "rgba(255,255,255,.18)");
    wall.addColorStop(0.1, "rgba(255,255,255,0)");
    wall.addColorStop(0.17, "rgba(255,255,255,.38)");
    wall.addColorStop(0.25, "rgba(255,255,255,.05)");
    wall.addColorStop(0.27, "rgba(255,255,255,0)");
    wall.addColorStop(0.82, "rgba(255,255,255,0)");
    wall.addColorStop(0.88, "rgba(255,255,255,.22)");
    wall.addColorStop(0.9, "rgba(255,255,255,0)");
    wall.addColorStop(0.96, "rgba(20,30,25,.35)");
    wall.addColorStop(1, "rgba(20,30,25,.65)");
    g.fillStyle = wall;
    g.fillRect(cx - R, top, R * 2, Hh);
    const bottom = g.createLinearGradient(0, base - R * 0.22, 0, base);
    bottom.addColorStop(0, "rgba(255,255,255,0)");
    bottom.addColorStop(0.6, "rgba(200,230,215,.28)");
    bottom.addColorStop(1, "rgba(40,60,50,.5)");
    g.fillStyle = bottom;
    g.fillRect(cx - R, base - R * 0.22, R * 2, R * 0.22);
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.5)";
    g.lineWidth = 1;
    g.stroke(body);

    // Paper label stuck on the front, curving with the glass.
    const lw = R * 1.22;
    const lh = R * 0.52;
    const ly = base - Hh * 0.3;
    g.save();
    const paper = g.createLinearGradient(cx - lw / 2, 0, cx + lw / 2, 0);
    paper.addColorStop(0, "#cdbf9f");
    paper.addColorStop(0.3, "#efe5cd");
    paper.addColorStop(0.75, "#e9ddc0");
    paper.addColorStop(1, "#b7a888");
    g.fillStyle = paper;
    g.shadowColor = "rgba(40,30,15,.3)";
    g.shadowBlur = 4;
    g.fillRect(cx - lw / 2, ly - lh / 2, lw, lh);
    g.shadowBlur = 0;
    g.strokeStyle = "rgba(90,60,30,.55)";
    g.lineWidth = 0.8;
    g.strokeRect(cx - lw / 2 + 4, ly - lh / 2 + 4, lw - 8, lh - 8);
    g.fillStyle = "#3a2a1c";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let fs = lh * 0.3;
    g.font = `italic ${fs}px "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif`;
    while (g.measureText(o.label).width > lw - 16 && fs > 6) {
      fs -= 0.5;
      g.font = `italic ${fs}px "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif`;
    }
    g.fillText(o.label, cx, ly - lh * 0.08);
    g.font = `${lh * 0.15}px "Iowan Old Style","Palatino Linotype",Georgia,serif`;
    g.fillStyle = "rgba(58,42,28,.75)";
    g.fillText("No. 07 · in spirit · sample", cx, ly + lh * 0.25);
    g.restore();

    // Brass screw lid with knurled ridges.
    const capH = R * 0.34;
    const capY = top - capH * 0.75;
    const cap = g.createLinearGradient(cx - R * 1.04, 0, cx + R * 1.04, 0);
    cap.addColorStop(0, "#4b3a1d");
    cap.addColorStop(0.18, "#c9a45a");
    cap.addColorStop(0.3, "#f6e2a8");
    cap.addColorStop(0.45, "#a9843f");
    cap.addColorStop(0.8, "#7a5d2a");
    cap.addColorStop(1, "#3c2e16");
    g.fillStyle = cap;
    g.beginPath();
    g.roundRect(cx - R * 1.04, capY, R * 2.08, capH, R * 0.06);
    g.fill();
    g.strokeStyle = "rgba(40,28,10,.35)";
    g.lineWidth = 1;
    for (let i = 1; i < 34; i++) {
      const x = cx - R * 1.04 + (i / 34) * R * 2.08;
      g.beginPath();
      g.moveTo(x, capY + 2);
      g.lineTo(x, capY + capH - 2);
      g.stroke();
    }
    g.fillStyle = "rgba(255,240,200,.35)";
    g.fillRect(cx - R * 1.04, capY + 1, R * 2.08, 1.5);
    g.restore();
  };

  layout();
  const loop = frameLoop(wrap, draw, reduced, 2);
  const ro = new ResizeObserver(() => {
    layout();
    loop.wake();
  });
  ro.observe(wrap);

  const nudge = (dir: number) => {
    if (reduced) return;
    pos.v += dir * jar.R * 3;
  };
  const onDown = (e: PointerEvent) => {
    if (o.card || reduced) return;
    drag = { x: e.clientX, start: pos.x };
    btn.setPointerCapture(e.pointerId);
    btn.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    pos.target = Math.max(-jar.R * 1.4, Math.min(jar.R * 1.4, drag.start + (e.clientX - drag.x)));
  };
  const onUp = (e: PointerEvent) => {
    if (!drag) return;
    const moved = Math.abs(e.clientX - drag.x) > 4;
    drag = null;
    btn.style.cursor = "grab";
    if (!moved) nudge(rnd() > 0.5 ? 1 : -1);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") nudge(-1);
    else if (e.key === "ArrowRight") nudge(1);
    else if (e.key === "Enter" || e.key === " ") nudge(rnd() > 0.5 ? 1 : -1);
    else return;
    e.preventDefault();
  };
  btn.addEventListener("pointerdown", onDown);
  btn.addEventListener("pointermove", onMove);
  btn.addEventListener("pointerup", onUp);
  btn.addEventListener("pointercancel", onUp);
  btn.addEventListener("keydown", onKey);

  return () => {
    loop.stop();
    ro.disconnect();
    btn.removeEventListener("pointerdown", onDown);
    btn.removeEventListener("pointermove", onMove);
    btn.removeEventListener("pointerup", onUp);
    btn.removeEventListener("pointercancel", onUp);
    btn.removeEventListener("keydown", onKey);
    wrap.remove();
    removeStyle();
  };
}
