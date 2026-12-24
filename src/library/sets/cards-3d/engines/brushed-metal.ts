import { addStyle, frameLoop, make, prefersReducedMotion, seeded, spring, fontStack, stageHint, grainImage } from "./_kit";

export interface Opts {
  metal: string;
  finish: string;
  brand: string;
  holder: string;
  tier: string;
  tilt: number;
  light: number;
  card: boolean;
}

const CSS = `
.bmc{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;perspective:1000px;
  background:radial-gradient(70% 70% at 50% 30%,#d9d9d6 0%,#b4b4b0 55%,#8d8d89 100%);}
.bmc-floor{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(40,40,38,.18));pointer-events:none;}
.bmc-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.5;}
.bmc-shadow{position:absolute;left:50%;top:50%;width:var(--bmc-w);height:calc(var(--bmc-w) / 1.586);border-radius:5%;pointer-events:none;
  background:rgba(30,30,28,.55);filter:blur(22px);}
.bmc-card{position:relative;width:var(--bmc-w);aspect-ratio:1.586;border-radius:4.2%/6.6%;outline:none;transform-style:preserve-3d;cursor:default;touch-action:pan-y;
  box-shadow:0 0 0 1px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(0,0,0,.35);}
.bmc-card:focus-visible{box-shadow:0 0 0 3px #1f6feb,inset 0 1px 0 rgba(255,255,255,.55);}
.bmc-card canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;display:block;}
.bmc-bevel{position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.25),inset 0 0 0 3px rgba(0,0,0,.08);}
.bmc-txt{position:absolute;font-family:var(--bmc-font);color:var(--bmc-cut);white-space:nowrap;}
.bmc-engr{text-shadow:var(--bmc-engr);}
.bmc-emb{color:var(--bmc-raise);text-shadow:var(--bmc-emb);font-family:var(--bmc-mono);letter-spacing:.08em;}
.bmc-brand{left:7%;top:9%;font-weight:700;font-size:var(--bmc-l);letter-spacing:-.01em;}
.bmc-tier{right:7%;top:10.5%;font-size:var(--bmc-s);font-weight:600;letter-spacing:.04em;}
.bmc-num{left:7%;top:52%;font-size:var(--bmc-m);}
.bmc-name{left:7%;bottom:10%;font-size:var(--bmc-s);font-weight:600;letter-spacing:.08em;}
.bmc-since{right:7%;bottom:10%;font-size:var(--bmc-xs);font-weight:500;opacity:.9;}
.bmc-seal{position:absolute;right:7%;top:30%;width:22%;aspect-ratio:1;}
`;

const METALS: Record<string, { base: [number, number, number]; spec: [number, number, number]; cut: string; raise: string }> = {
  steel: { base: [150, 156, 162], spec: [255, 255, 255], cut: "rgba(40,44,50,.78)", raise: "#c9ced3" },
  titanium: { base: [92, 94, 98], spec: [225, 230, 238], cut: "rgba(18,20,24,.85)", raise: "#8d9096" },
  gold: { base: [176, 138, 74], spec: [255, 236, 190], cut: "rgba(70,46,12,.8)", raise: "#dcbf86" },
  rose: { base: [178, 124, 108], spec: [255, 222, 206], cut: "rgba(78,38,28,.8)", raise: "#dcab9a" },
};

/** Guilloche rosette, engraved like the security pattern on old certificates. */
function rosette(stroke: string): string {
  let d = "";
  for (let k = 0; k < 18; k++) {
    const a0 = (k / 18) * Math.PI * 2;
    let path = "";
    for (let i = 0; i <= 90; i++) {
      const t = (i / 90) * Math.PI * 2;
      const r = 38 + 9 * Math.sin(t * 6 + a0 * 3);
      const x = 50 + Math.cos(t + a0) * r * 0.98;
      const y = 50 + Math.sin(t + a0) * r * 0.98;
      path += `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    d += path + "Z";
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="none" stroke="${stroke}" stroke-width=".35"/><circle cx="50" cy="50" r="48" fill="none" stroke="${stroke}" stroke-width=".6"/><circle cx="50" cy="50" r="14" fill="none" stroke="${stroke}" stroke-width=".6"/></svg>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-brushed-metal", CSS);
  const metal = METALS[o.metal] || METALS.steel;
  const wrap = make("div", "bmc", root);
  make("div", "bmc-floor", wrap);
  const shadow = make("div", "bmc-shadow", wrap);
  const card = make("div", "bmc-card", wrap);
  const canvas = make("canvas", "", card);
  make("div", "bmc-bevel", card);
  wrap.style.setProperty("--bmc-font", fontStack(root, "--font-display", '"Bricolage Grotesque","Avenir Next","Helvetica Neue",sans-serif'));
  wrap.style.setProperty("--bmc-mono", '"OCR A Std","OCR-A","Consolas","Menlo",monospace');
  wrap.style.setProperty("--bmc-cut", metal.cut);
  wrap.style.setProperty("--bmc-raise", metal.raise);
  const txt = (cls: string, text: string) => {
    const e = make("span", `bmc-txt ${cls}`, card);
    e.textContent = text;
    return e;
  };
  txt("bmc-engr bmc-brand", o.brand);
  txt("bmc-engr bmc-tier", o.tier);
  txt("bmc-emb bmc-num", "0042 7781 0019");
  txt("bmc-emb bmc-name", o.holder);
  txt("bmc-engr bmc-since", "Member since 2019 · Sample");
  const seal = make("div", "bmc-seal", card);
  seal.innerHTML = rosette(metal.cut);
  seal.style.filter = "drop-shadow(0 1px 0 rgba(255,255,255,.35))";
  wrap.appendChild(make("div", "bmc-grain"));
  (wrap.lastElementChild as HTMLElement).style.backgroundImage = grainImage(0.45, 12);
  card.tabIndex = 0;
  card.setAttribute("role", "img");
  card.setAttribute("aria-label", `${o.metal} membership card for ${o.brand}, ${o.tier}, held by ${o.holder}`);
  if (!o.card) stageHint(wrap, "Move the pointer to tilt the card and swing the light", "rgba(40,40,38,.6)");

  const g = canvas.getContext("2d");
  let W = 1;
  let H = 1;
  let streak = new Float32Array(1);
  let img: ImageData | null = null;
  const build = () => {
    const rect = card.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, o.card ? 1.25 : 1.5);
    W = Math.max(2, Math.min(620, Math.round(card.offsetWidth * dpr)));
    H = Math.max(2, Math.round(W / 1.586));
    void rect;
    canvas.width = W;
    canvas.height = H;
    img = g ? g.createImageData(W, H) : null;
    // Brushing streaks: random per groove, smoothed along the brushing direction.
    const r = seeded(77);
    streak = new Float32Array(W * H);
    if (o.finish === "spun") {
      const rings = new Float32Array(Math.ceil(Math.hypot(W, H)));
      for (let i = 0; i < rings.length; i++) rings[i] = r();
      for (let i = 1; i < rings.length; i++) rings[i] = rings[i] * 0.6 + rings[i - 1] * 0.4;
      const cx = W * 0.5;
      const cy = H * 0.5;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const d = Math.hypot(x - cx, y - cy);
          const i0 = Math.floor(d);
          streak[y * W + x] = rings[i0] * 0.75 + r() * 0.25;
        }
    } else {
      for (let y = 0; y < H; y++) {
        let v = r();
        const rowBias = r() * 0.6;
        for (let x = 0; x < W; x++) {
          v = v * 0.93 + r() * 0.07;
          streak[y * W + x] = rowBias + v * 0.4 + (r() < 0.002 ? 0.6 : 0);
        }
      }
    }
  };

  const rx = spring(0, 70, 12);
  const ry = spring(0, 70, 12);
  const lx = spring(0.3, 40, 10);
  const ly = spring(0.25, 40, 10);
  let lastKey = "";

  const render = () => {
    if (!g || !img) return;
    const d = img.data;
    const [br, bgc, bb] = metal.base;
    const [sr, sg, sb] = metal.spec;
    const k = o.light;
    // Highlight position: where the reflected light lands, moved by both light and card tilt.
    const hx = lx.x + ry.x * 0.03;
    const hy = ly.x - rx.x * 0.03;
    const spun = o.finish === "spun";
    const la = Math.atan2(hy - 0.5, hx - 0.5);
    for (let y = 0; y < H; y++) {
      const v = y / H;
      // Soft studio horizon reflected in the metal: lighter band below, darker above.
      const env = 0.72 + 0.28 * Math.sin((v - hy) * 2.2 + 1.2);
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const u = x / W;
        const s = streak[i];
        let spec: number;
        if (spun) {
          const a = Math.atan2(v - 0.5, (u - 0.5) * 1.586);
          let da = Math.abs(((a - la + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
          da = Math.min(da, Math.PI - da);
          const rad = Math.hypot((u - 0.5) * 1.586, v - 0.5);
          spec = Math.exp(-(da * da) / 0.02) * (0.4 + rad);
        } else {
          const dx = (u - hx) * 1.586;
          spec = (Math.exp(-(dx * dx) / 0.03) * 0.6 + Math.exp(-(dx * dx) / 0.004) * 0.35) * (0.75 + 0.25 * Math.exp(-((v - hy) * (v - hy)) / 0.2));
        }
        const sheen = spec * k * (0.45 + s * 0.8) * 0.8;
        const tone = env * (0.82 + s * 0.3);
        const j = i * 4;
        d[j] = br * tone + sr * sheen;
        d[j + 1] = bgc * tone + sg * sheen;
        d[j + 2] = bb * tone + sb * sheen;
        d[j + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  };

  const shadeText = () => {
    // Engraving catches light on the edge facing away from the lamp; embossing casts a shadow away from it.
    const ax = (0.5 - lx.x) * 2;
    const ay = (0.5 - ly.x) * 2;
    const e = (n: number) => n.toFixed(2);
    wrap.style.setProperty("--bmc-engr", `${e(ax * -0.8)}px ${e(ay * -0.8 + 0.6)}px 0 rgba(255,255,255,.55), ${e(ax * 0.6)}px ${e(ay * 0.6 - 0.4)}px 0 rgba(0,0,0,.35)`);
    wrap.style.setProperty("--bmc-emb", `${e(-ax * 0.9)}px ${e(-ay * 0.9 - 0.8)}px 0 rgba(255,255,255,.7), ${e(ax * 1.4)}px ${e(ay * 1.4 + 1.2)}px 1px rgba(0,0,0,.55), ${e(ax * 3)}px ${e(ay * 3 + 3)}px 4px rgba(0,0,0,.25)`);
  };

  let hovering = false;
  let cycle = 0;
  const draw = (time: number, dt: number) => {
    if ((o.card || !hovering) && !reduced) {
      cycle += dt;
      // Card mode: the lamp sweeps slowly across the card. Stage at rest: settle to a calm angle.
      if (o.card) {
        lx.target = 0.5 + Math.sin(cycle * 0.7) * 0.42;
        ly.target = 0.3 + Math.cos(cycle * 0.5) * 0.12;
        rx.target = Math.cos(cycle * 0.7) * 0.25;
        ry.target = Math.sin(cycle * 0.7) * 0.5;
      } else {
        lx.target = 0.32;
        ly.target = 0.28;
        rx.target = 0.08;
        ry.target = -0.18;
      }
    }
    for (const s of [rx, ry, lx, ly]) {
      if (reduced) s.x = s.target;
      else s.step(dt);
    }
    card.style.transform = `rotateX(${rx.x * o.tilt}deg) rotateY(${ry.x * o.tilt}deg)`;
    shadow.style.transform = `translate(calc(-50% + ${ry.x * -14 + 10}px), calc(-50% + ${rx.x * 10 + 26}px)) scale(.94)`;
    const key = `${lx.x.toFixed(3)}|${ly.x.toFixed(3)}|${rx.x.toFixed(3)}|${ry.x.toFixed(3)}`;
    if (key !== lastKey) {
      lastKey = key;
      render();
      shadeText();
    }
    void time;
  };

  const layout = () => {
    const w = Math.min(wrap.clientWidth * 0.74, wrap.clientHeight * 0.7 * 1.586, 600);
    wrap.style.setProperty("--bmc-w", `${w}px`);
    wrap.style.setProperty("--bmc-l", `${w * 0.058}px`);
    wrap.style.setProperty("--bmc-m", `${w * 0.06}px`);
    wrap.style.setProperty("--bmc-s", `${Math.max(9, w * 0.032)}px`);
    wrap.style.setProperty("--bmc-xs", `${Math.max(8, w * 0.026)}px`);
    build();
    lastKey = "";
  };
  layout();
  const loop = frameLoop(wrap, draw, reduced, 0);
  const ro = new ResizeObserver(() => {
    layout();
    loop.wake();
  });
  ro.observe(wrap);

  const onMove = (e: PointerEvent) => {
    if (o.card) return;
    const r = wrap.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width;
    const v = (e.clientY - r.top) / r.height;
    hovering = true;
    lx.target = u;
    ly.target = v;
    ry.target = (u - 0.5) * 2;
    rx.target = -(v - 0.5) * 2;
    if (reduced) loop.wake();
  };
  const onLeave = () => {
    hovering = false;
    if (reduced) loop.wake();
  };
  wrap.addEventListener("pointermove", onMove);
  wrap.addEventListener("pointerleave", onLeave);

  return () => {
    loop.stop();
    ro.disconnect();
    wrap.removeEventListener("pointermove", onMove);
    wrap.removeEventListener("pointerleave", onLeave);
    wrap.remove();
    removeStyle();
  };
}
