import { addStyle, frameLoop, make, prefersReducedMotion, stageHint, grainImage } from "./_kit";

export interface Opts {
  subject: string;
  paper: string;
  ink: string;
  accent: string;
  speed: number;
  title: string;
  grid: boolean;
  card: boolean;
}

const CSS = `
.bpd{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;
  background:radial-gradient(80% 90% at 30% 20%,#e9e2d4 0%,#d3c8b4 55%,#b5a78f 100%);}
.bpd-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.35;}
.bpd-sheet{position:relative;border:0;padding:0;margin:0;cursor:pointer;outline:none;background:none;width:var(--bpd-w);aspect-ratio:400/260;
  transform:rotate(-1.2deg);filter:drop-shadow(10px 16px 14px rgba(60,45,25,.35)) drop-shadow(0 1px 1px rgba(60,45,25,.3));}
.bpd-sheet:focus-visible{outline:3px solid #1f6feb;outline-offset:4px;}
.bpd-sheet svg{display:block;width:100%;height:100%;}
.bpd-pin{position:absolute;width:3.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f3f0ea,#9a948a 60%,#5b564e);box-shadow:1px 2px 2px rgba(0,0,0,.35);}
`;

interface Drawing {
  lines: string[];
  dims: string[];
  labels: { x: number; y: number; t: string; a?: string }[];
  fills: { d: string; c: string }[];
  origin: [number, number];
}

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

function knurl(cx: number, cy: number, r0: number, r1: number, n: number): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    d += `M${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)}L${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}`;
  }
  return d;
}

function subject(kind: string, accent: string): Drawing {
  if (kind === "lamp") {
    return {
      origin: [270, 140],
      lines: [
        rrect(62, 204, 116, 14, 7),
        "M86 204Q120 182 154 204",
        circle(120, 192, 8),
        "M116 186L171 104M126 190L181 110",
        circle(176, 106, 7),
        "M180 100L252 86M182 110L254 96",
        circle(256, 92, 6),
        "M248 84L272 74L308 132L242 150Z",
        circle(274, 140, 10),
        "M130 178l6 -10l6 4l6 -10l6 4l6 -10l6 4l6 -10",
      ],
      dims: ["M330 74V218M326 74h8M326 218h8", "M62 234H178M62 230v8M178 230v8", "M242 150L226 236M308 132L330 230"],
      labels: [
        { x: 338, y: 150, t: "420", a: "start" },
        { x: 120, y: 248, t: "Base 116", a: "middle" },
        { x: 284, y: 62, t: "Shade, spun aluminium", a: "middle" },
      ],
      fills: [
        { d: rrect(62, 204, 116, 14, 7), c: "#2d3a44" },
        { d: "M86 204Q120 182 154 204Z", c: "#3b4a56" },
        { d: "M248 84L272 74L308 132L242 150Z", c: accent },
        { d: circle(274, 140, 10), c: "#ffe7a3" },
        { d: "M116 186L171 104L181 110L126 190Z", c: "#c7ced4" },
        { d: "M180 100L252 86L254 96L182 110Z", c: "#c7ced4" },
      ],
    };
  }
  return {
    origin: [170, 140],
    lines: [
      rrect(60, 80, 220, 110, 10),
      rrect(70, 64, 200, 16, 4),
      rrect(82, 52, 30, 12, 2),
      rrect(226, 54, 18, 10, 2),
      rrect(88, 92, 40, 22, 3),
      rrect(212, 92, 26, 18, 3),
      "M60 118H122M218 118H280M60 176H128M212 176H280",
      circle(170, 140, 48),
      circle(170, 140, 40),
      knurl(170, 140, 40, 48, 36),
      circle(170, 140, 28),
      circle(170, 140, 16),
      rrect(54, 98, 6, 14, 2),
      rrect(280, 98, 6, 14, 2),
    ],
    dims: ["M60 214H280M60 208v12M280 208v12", "M300 64V190M294 64h12M294 190h12", "M206 106L236 58H262"],
    labels: [
      { x: 170, y: 228, t: "135", a: "middle" },
      { x: 310, y: 130, t: "84", a: "start" },
      { x: 266, y: 56, t: "Ø 48 lens", a: "start" },
    ],
    fills: [
      { d: rrect(60, 80, 220, 110, 10), c: "#20262c" },
      { d: "M60 118H280V176H60Z", c: accent },
      { d: rrect(70, 64, 200, 16, 4), c: "#d3d8dc" },
      { d: rrect(82, 52, 30, 12, 2), c: "#b9c0c6" },
      { d: rrect(226, 54, 18, 10, 2), c: "#b9c0c6" },
      { d: rrect(88, 92, 40, 22, 3), c: "#7fa3b8" },
      { d: rrect(212, 92, 26, 18, 3), c: "#7fa3b8" },
      { d: circle(170, 140, 48), c: "#2a2f35" },
      { d: circle(170, 140, 40), c: "#c9ced2" },
      { d: circle(170, 140, 28), c: "#1a2338" },
      { d: circle(170, 140, 16), c: "#3a4f86" },
    ],
  };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-blueprint-draw", CSS);
  const wrap = make("div", "bpd", root);
  const sheet = make("button", "bpd-sheet", wrap);
  sheet.type = "button";
  sheet.setAttribute("aria-label", `Blueprint of a ${o.subject === "lamp" ? "desk lamp" : "rangefinder camera"}: ${o.title}. Press to redraw.`);
  const grain = make("div", "bpd-grain", wrap);
  grain.style.backgroundImage = grainImage(0.5, 33);
  if (!o.card) stageHint(wrap, "Click the sheet to redraw it", "rgba(70,55,35,.6)");
  const dr = subject(o.subject, o.accent);
  const uid = `bpd${Math.floor(Math.random() * 1e9)}`;
  let grid = "";
  if (o.grid) {
    for (let x = 10; x < 400; x += 10) grid += `<path d="M${x} 0V260" stroke-width="${x % 50 === 0 ? 0.5 : 0.22}"/>`;
    for (let y = 10; y < 260; y += 10) grid += `<path d="M0 ${y}H400" stroke-width="${y % 50 === 0 ? 0.5 : 0.22}"/>`;
  }
  const line = (d: string, i: number, cls: string) => `<path class="${cls}" data-i="${i}" d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`;
  sheet.innerHTML = `<svg viewBox="0 0 400 260" aria-hidden="true">
<defs>
  <filter id="${uid}p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .06 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="screen"/></filter>
  <filter id="${uid}w" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter>
  <filter id="${uid}e" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="1.4"/></filter>
  <radialGradient id="${uid}v" cx="45%" cy="40%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".35"/></radialGradient>
  <mask id="${uid}m"><circle class="flood" cx="${dr.origin[0]}" cy="${dr.origin[1]}" r="0" fill="#fff" filter="url(#${uid}w)"/></mask>
</defs>
<rect width="400" height="260" fill="${o.paper}" filter="url(#${uid}p)"/>
<g stroke="${o.ink}" opacity=".16" fill="none">${grid}</g>
<rect x="8" y="8" width="384" height="244" fill="none" stroke="${o.ink}" stroke-opacity=".55" stroke-width=".8"/>
<g mask="url(#${uid}m)" filter="url(#${uid}e)" opacity=".94">${dr.fills.map((f) => `<path d="${f.d}" fill="${f.c}" fill-rule="evenodd"/>`).join("")}
  <g fill="#fff" opacity=".22"><path d="M0 0H400V60H0Z" transform="rotate(-24 200 130)"/></g></g>
<g class="lines" fill="none" stroke="${o.ink}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${dr.lines.map((d, i) => line(d, i, "ln")).join("")}</g>
<g class="dims" fill="none" stroke="${o.ink}" stroke-width=".6" stroke-opacity=".85">${dr.dims.map((d, i) => line(d, i, "dm")).join("")}</g>
<g class="labels" fill="${o.ink}" font-family="'Courier New',ui-monospace,monospace" font-size="8.5" letter-spacing=".4">${dr.labels.map((l) => `<text x="${l.x}" y="${l.y}" text-anchor="${l.a || "start"}" opacity="0">${esc(l.t)}</text>`).join("")}</g>
<g fill="none" stroke="${o.ink}" stroke-width=".7" stroke-opacity=".8"><path d="M276 218H384V244H276ZM276 230H384M340 230V244"/></g>
<g fill="${o.ink}" font-family="'Courier New',ui-monospace,monospace"><text class="ttl" x="281" y="227" font-size="7.5" font-weight="700"></text><text x="281" y="240" font-size="6">Scale 1:2</text><text x="345" y="240" font-size="6">Sheet 07</text></g>
<circle class="nib" r="2.6" fill="#fff" opacity="0"/>
<rect width="400" height="260" fill="url(#${uid}v)" pointer-events="none"/>
</svg>`;
  for (const [l, t] of [["4%", "5%"], ["93%", "5%"], ["4%", "89%"], ["93%", "89%"]]) {
    const pin = make("span", "bpd-pin", sheet);
    pin.style.left = l;
    pin.style.top = t;
  }
  const svg = sheet.querySelector("svg") as SVGSVGElement;
  const lines = Array.from(svg.querySelectorAll<SVGPathElement>(".ln"));
  const dims = Array.from(svg.querySelectorAll<SVGPathElement>(".dm"));
  const labels = Array.from(svg.querySelectorAll<SVGTextElement>(".labels text"));
  const flood = svg.querySelector(".flood") as SVGCircleElement;
  const nib = svg.querySelector(".nib") as SVGCircleElement;
  const ttl = svg.querySelector(".ttl") as SVGTextElement;
  const lengths = lines.map((p) => p.getTotalLength());

  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  // Timeline (seconds at speed 1): lines 0-3.2, dimensions 3.0-4.0, labels 3.6-4.6, flood 4.4-6.2, hold, erase.
  const T_LINES = 3.2;
  const T_FLOOD0 = 4.4;
  const T_FLOOD1 = 6.4;
  const T_END = 9.8;
  const T_ERASE = 11;
  let t = 0;

  const setTime = (time: number) => {
    const erase = o.card ? clamp((time - T_END) / (T_ERASE - T_END)) : 0;
    const each = T_LINES / (lines.length * 0.55 + 0.45);
    let nibAt: DOMPoint | null = null;
    lines.forEach((p, i) => {
      const start = i * each * 0.55;
      const k = ease(clamp((time - start) / each));
      p.setAttribute("stroke-dashoffset", String(1 - k * (1 - erase)));
      p.setAttribute("stroke-opacity", k * (1 - erase) > 0.002 ? "1" : "0");
      if (k > 0 && k < 1 && !nibAt) nibAt = p.getPointAtLength(lengths[i] * k);
    });
    dims.forEach((p, i) => {
      const k = ease(clamp((time - 3 - i * 0.25) / 0.6)) * (1 - erase);
      p.setAttribute("stroke-dashoffset", String(1 - k));
      p.setAttribute("stroke-opacity", k > 0.002 ? "0.85" : "0");
    });
    labels.forEach((l, i) => l.setAttribute("opacity", String(clamp((time - 3.6 - i * 0.25) / 0.4) * (1 - erase))));
    const chars = Math.floor(clamp((time - 3.4) / 1.2) * o.title.length * (1 - erase));
    ttl.textContent = o.title.slice(0, chars);
    const f = ease(clamp((time - T_FLOOD0) / (T_FLOOD1 - T_FLOOD0)));
    flood.setAttribute("r", String(f * 300 * (1 - erase)));
    if (nibAt) {
      const pt = nibAt as DOMPoint;
      nib.setAttribute("cx", String(pt.x));
      nib.setAttribute("cy", String(pt.y));
      nib.setAttribute("opacity", "0.95");
    } else nib.setAttribute("opacity", "0");
  };

  const draw = (_time: number, dt: number) => {
    if (reduced) {
      setTime(T_END - 0.1);
      return;
    }
    t += dt * o.speed;
    if (o.card && t > T_ERASE + 0.6) t = 0;
    if (!o.card && t > T_END) t = T_END;
    setTime(t);
  };

  const layout = () => {
    const w = Math.min(wrap.clientWidth * 0.86, wrap.clientHeight * 0.86 * (400 / 260), 980);
    wrap.style.setProperty("--bpd-w", `${w}px`);
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(wrap);
  const loop = frameLoop(wrap, draw, reduced, 0);
  const redraw = () => {
    if (o.card) return;
    t = 0;
    loop.wake();
  };
  sheet.addEventListener("click", redraw);

  return () => {
    loop.stop();
    ro.disconnect();
    sheet.removeEventListener("click", redraw);
    wrap.remove();
    removeStyle();
  };
}
