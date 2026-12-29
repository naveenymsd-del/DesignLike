/**
 * Pinscreen: a tactile-packaging studio hero built around a pin-art toy.
 * Thousands of steel pins stand in an aluminium frame; the brand word is
 * pressed up through them in relief, and the pointer pushes a soft hand
 * imprint out from behind that slowly relaxes like memory foam. Pins move on
 * springs, cast shadows down-right and catch a key light as they rise.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion, sizeCanvas } from "./_kit";

export interface Opts {
  word: string;
  brand: string;
  headline: string;
  cta: string;
  palette: string;
  memory: number;
  card: boolean;
  embedded: boolean;
}

interface Palette {
  sweepTop: string;
  sweepLow: string;
  ink: string;
  muted: string;
  btn: string;
  btnText: string;
  frameA: string;
  frameB: string;
  plate: string;
  pinHi: string;
  pinMid: string;
  pinLo: string;
  shaft: string;
}

const PALETTES: Record<string, Palette> = {
  studio: { sweepTop: "#dcd8d1", sweepLow: "#c3bdb3", ink: "#1b1b1d", muted: "#4d4b48", btn: "#1b1b1d", btnText: "#f3f0ea", frameA: "#e9e7e3", frameB: "#a9a6a0", plate: "#2a2a2d", pinHi: "#ffffff", pinMid: "#b8bcc3", pinLo: "#4c5058", shaft: "#7d828b" },
  brass: { sweepTop: "#efe3cf", sweepLow: "#d9c6a6", ink: "#2a1714", muted: "#5e4239", btn: "#6b1f1c", btnText: "#fbefdc", frameA: "#f2dfb4", frameB: "#a88446", plate: "#4a1513", pinHi: "#fff6dc", pinMid: "#d9b46a", pinLo: "#6b4a1c", shaft: "#a5803f" },
  midnight: { sweepTop: "#26272c", sweepLow: "#141518", ink: "#f2f0ec", muted: "#bab6ae", btn: "#f2f0ec", btnText: "#141518", frameA: "#5a5d66", frameB: "#24262b", plate: "#0d0e10", pinHi: "#ffffff", pinMid: "#9ea5b0", pinLo: "#363a42", shaft: "#5f6570" },
};

const DISPLAY = `"Big Shoulders Display", "Bahnschrift Condensed", "Arial Narrow", "Roboto Condensed", sans-serif`;
const SANS = `"IBM Plex Sans", "Segoe UI", "Helvetica Neue", system-ui, sans-serif`;

const R = ".dl-pin";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(120% 90% at 70% 30%,var(--sweepTop),var(--sweepLow));color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} [hidden]{display:none!important}
${R} a{color:inherit;text-decoration:none}
${R} .pn-obj{position:absolute;z-index:2;right:clamp(20px,5cqi,80px);top:50%;width:min(52cqi,96cqh);aspect-ratio:4/3;transform:translateY(-47%)}
${R} .pn-shadow{position:absolute;left:6%;right:-2%;bottom:-7%;height:16%;background:radial-gradient(closest-side,rgba(0,0,0,.34),transparent);filter:blur(6px)}
${R} .pn-frame{position:absolute;inset:0;border-radius:14px;padding:3.2%;background:linear-gradient(135deg,var(--frameA),var(--frameB) 70%);box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 -2px 0 rgba(0,0,0,.25) inset,0 30px 50px -28px rgba(0,0,0,.55)}
${R} .pn-frame::after{content:"";position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px);pointer-events:none}
${R} .pn-well{position:relative;width:100%;height:100%;border-radius:6px;background:var(--plate);box-shadow:0 3px 10px rgba(0,0,0,.55) inset;overflow:hidden}
${R} canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
${R} .pn-nav{position:absolute;z-index:5;left:0;right:0;top:0;display:flex;align-items:center;gap:30px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4cqi,56px)}
${R} .pn-brand{display:inline-flex;align-items:center;gap:10px;font:800 24px/1 ${DISPLAY};letter-spacing:.01em;text-transform:uppercase}
${R} .pn-brand svg{width:22px;height:22px}
${R} .pn-links{display:flex;gap:28px;margin-left:auto;font:500 14px/1 ${SANS};color:var(--muted)}
${R} .pn-links a{padding:8px 0;transition:color .2s}
${R} .pn-links a:hover{color:var(--ink)}
${R} .pn-links a span{display:inline-block;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
${R} .pn-links a:hover span{transform:translateY(-2px)}
${R} .pn-copy{position:absolute;z-index:5;left:clamp(20px,5cqi,80px);top:50%;transform:translateY(-52%);max-width:min(470px,36cqi)}
${R} h1{margin:0;font:800 clamp(46px,6cqi,104px)/.9 ${DISPLAY};letter-spacing:-.005em;text-transform:uppercase;text-wrap:balance}
${R} .pn-sub{margin:22px 0 0;max-width:38ch;font:400 clamp(15px,1.15cqi,17px)/1.6 ${SANS};color:var(--muted);text-wrap:pretty}
${R} .pn-ctas{display:flex;flex-wrap:wrap;align-items:center;gap:12px 14px;margin-top:30px}
${R} .pn-btn{position:relative;display:inline-flex;align-items:center;gap:12px;padding:16px 22px;border-radius:8px;background:var(--btn);color:var(--btnText);font:600 15px/1 ${SANS};box-shadow:0 2px 0 rgba(0,0,0,.3);transition:transform .3s cubic-bezier(.3,1.6,.5,1),box-shadow .3s}
${R} .pn-btn i{display:grid;grid-template-columns:repeat(3,3px);gap:2px}
${R} .pn-btn i b{width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.55;transition:transform .3s,opacity .3s}
${R} .pn-btn:hover{transform:translateY(-2px);box-shadow:0 6px 14px -6px rgba(0,0,0,.45)}
${R} .pn-btn:hover i b{opacity:1;transform:scale(1.25)}
${R} .pn-btn:hover i b:nth-child(2n){transform:translate(1px,-1px) scale(1.25)}
${R} .pn-btn:active{transform:translateY(1px);box-shadow:0 0 0 rgba(0,0,0,.3)}
${R} .pn-tools{position:absolute;z-index:5;right:clamp(20px,5cqi,80px);top:calc(50% + min(52cqi,96cqh) * .75 * .53 + 18px);display:flex;gap:10px}
${R} .pn-tool{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:12px 16px;border-radius:8px;border:1.5px solid color-mix(in srgb,var(--ink) 35%,transparent);background:transparent;color:var(--ink);font:600 14px/1 ${SANS};cursor:pointer;transition:border-color .2s,background .2s}
${R} .pn-tool:hover{border-color:var(--ink);background:color-mix(in srgb,var(--ink) 6%,transparent)}
${R} .pn-tool:active{background:color-mix(in srgb,var(--ink) 12%,transparent)}
${R} .pn-tool svg{width:16px;height:16px}
${R} .pn-hint{position:absolute;z-index:5;left:clamp(20px,5cqi,80px);bottom:clamp(18px,3.4cqh,32px);margin:0;font:500 13px/1 ${SANS};color:var(--muted)}
${R} .pn-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:2.5px solid var(--ink);outline-offset:4px;border-radius:8px}
@container (max-width:760px){
  ${R} .pn-links{display:none}
  ${R} .pn-copy{top:80px;transform:none;right:20px;max-width:none}
  ${R} h1{font-size:clamp(44px,13cqi,64px)}
  ${R} .pn-sub{font-size:15px;margin-top:12px}
  ${R} .pn-ctas{margin-top:20px}
  ${R} .pn-obj{top:auto;bottom:6cqh;right:20px;left:20px;width:auto;transform:none}
  ${R} .pn-hint{display:none}
  ${R} .pn-tools{top:auto;left:20px;right:20px;bottom:calc(6cqh + (100cqi - 40px) * .75 + 14px)}
}
`;

function pal(o: Opts): Palette {
  return PALETTES[o.palette] ?? PALETTES.studio;
}

export function markup(o: Opts): string {
  const p = pal(o);
  return `<div class="dl-pin" style="--sweepTop:${p.sweepTop};--sweepLow:${p.sweepLow};--ink:${p.ink};--muted:${p.muted};--btn:${p.btn};--btnText:${p.btnText};--frameA:${p.frameA};--frameB:${p.frameB};--plate:${p.plate}">
<style>${CSS}</style>
<div class="pn-obj" aria-hidden="true"><div class="pn-shadow"></div><div class="pn-frame"><div class="pn-well"><canvas></canvas></div></div></div>
<header class="pn-nav">
<a class="pn-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 22 22" aria-hidden="true">${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${4 + c * 7}" cy="${4 + r * 7}" r="${r === 1 && c === 1 ? 3.2 : 2.2}" fill="currentColor"/>`).join("")).join("")}</svg>${esc(o.brand)}</a>
<nav class="pn-links" aria-label="Primary"><a href="#"><span>Work</span></a><a href="#"><span>Finishes</span></a><a href="#"><span>Studio</span></a></nav>
</header>
<div class="pn-copy">
<h1>${esc(o.headline)}</h1>
<p class="pn-sub">Boxes, sleeves and labels with texture you can feel: blind embossing, deep debossing, soft-touch laminate and cold foil, proofed by hand in our studio.</p>
<div class="pn-ctas"><a class="pn-btn" href="#"><i aria-hidden="true"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></i>${esc(o.cta)}</a></div>
</div>
<div class="pn-tools"><button class="pn-tool" type="button" data-press><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 9V3.5a1 1 0 0 1 2 0V8M7 7.5v-5a1 1 0 0 1 2 0V8M9 7.5V3.5a1 1 0 0 1 2 0V9M11 8a1 1 0 0 1 2 0v2.5A4.5 4.5 0 0 1 8.5 15h-.6A4 4 0 0 1 4.6 13L2.8 10a1 1 0 0 1 1.6-1.2L5 9.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>Press a hand in</button><button class="pn-tool" type="button" data-smooth><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h12M2 8h12M2 11h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>Smooth the pins</button></div>
<p class="pn-hint">Press into the pins from behind: drag across the screen</p>
<p class="pn-sr" aria-live="polite" data-live></p>
</div>`;
}

/** Per-pixel pin renderer: chrome heads that reflect a studio, shafts and soft cast shadows. */
const PIN_FRAG = `precision highp float;
uniform sampler2D uTex;uniform vec2 uGrid;uniform float uGap;uniform vec2 uO;uniform vec2 uSize;uniform float uK;
uniform vec3 uHi;uniform vec3 uMid;uniform vec3 uLo;uniform vec3 uShaft;uniform vec3 uPlate;
float hAt(vec2 c){if(c.x<0.||c.y<0.||c.x>=uGrid.x||c.y>=uGrid.y)return -1.;return texture2D(uTex,(c+.5)/uGrid).r*1.3;}
void main(){
vec2 p=vec2(gl_FragCoord.x,uSize.y*uK-gl_FragCoord.y)/uK;
vec2 c0=floor((p-uO)/uGap+.5);
float lift=uGap*1.35;float r0=uGap*.4;
float grain=fract(sin(dot(floor(p*vec2(.7,2.6)),vec2(12.9898,78.233)))*43758.5453);
vec3 col=uPlate*(.9+.12*grain);
float shadow=0.;float hole=1.;float bestH=-1.;float bestA=0.;vec3 headCol=vec3(0.);float shaftH=-1.;float shaftX=0.;
for(int j=-2;j<=1;j++){for(int i=-1;i<=2;i++){
vec2 c=c0+vec2(float(i),float(j));float hh=hAt(c);if(hh<0.)continue;
vec2 base=uO+c*uGap;
hole=min(hole,mix(.35,1.,smoothstep(r0*.62,r0*1.02,length(p-base))));
vec2 sc=base+vec2(.55,.7)*lift*hh;
shadow=max(shadow,(1.-smoothstep(r0*.35,r0*1.6,length(p-sc)))*smoothstep(.03,.2,hh)*.7);
vec2 hc=base+vec2(-.28,.42)*lift*hh;float rr=r0*(1.+.3*hh);
vec2 ba=hc-base;float l2=dot(ba,ba);
if(l2>.04){float t=clamp(dot(p-base,ba)/l2,0.,1.);vec2 dv=p-base-ba*t;float dsh=length(dv);float sw=uGap*.085;
if(dsh<sw&&hh*t>shaftH){shaftH=hh*t;shaftX=dot(dv,normalize(vec2(-ba.y,ba.x)))/sw;}}
float dh=length(p-hc);
if(dh<rr+1.&&hh>bestH){
bestH=hh;bestA=clamp(rr-dh+.5,0.,1.);
vec2 d=(p-hc)/rr;float z=sqrt(max(0.,1.-dot(d,d)));vec3 n=vec3(d.x,-d.y,z);
vec3 r=vec3(2.*z*n.x,2.*z*n.y,2.*z*z-1.);
vec3 Lk=normalize(vec3(-.55,.6,.6));float k=max(dot(r,Lk),0.);
vec3 hc3=mix(uLo,uMid,smoothstep(-.3,.35,r.y));
hc3=mix(hc3,uLo*.6,smoothstep(.15,-.25,r.y)*smoothstep(-.9,-.2,r.y)*.6);
float lit=.15+.85*smoothstep(.05,.5,hh);hc3+=uHi*(smoothstep(.9,.96,k)*1.1+pow(k,5.)*.22)*lit;
hc3+=uHi*.18*smoothstep(.75,1.,r.x)*smoothstep(-.2,.3,r.y);
hc3*=.6+.4*smoothstep(1.,.7,length(d));
hc3*=.42+.58*smoothstep(0.,.45,hh);
headCol=hc3;}
}}
col*=hole;col*=1.-shadow;
if(shaftH>-.5&&shaftH>=bestH-.02){col=uShaft*(.55+.6*(1.-abs(shaftX))*smoothstep(-1.,.4,-shaftX));}
if(bestH>-.5)col=mix(col,headCol,bestA);
gl_FragColor=vec4(col,1.);}`;

function hex3(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

interface PinGL {
  draw(h: Float32Array, cols: number, rows: number, gap: number, ox: number, oy: number, w: number, hgt: number, k: number): void;
}

/** Sets up the WebGL pin renderer, or returns null so the caller can fall back to Canvas 2D. */
function pinGL(gl: WebGLRenderingContext, p: Palette): PinGL | null {
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
  const fs = sh(gl.FRAGMENT_SHADER, PIN_FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const set3 = (n: string, hex: string) => {
    const c = hex3(hex);
    gl.uniform3f(U(n), c[0], c[1], c[2]);
  };
  set3("uHi", p.pinHi);
  set3("uMid", p.pinMid);
  set3("uLo", p.pinLo);
  set3("uShaft", p.shaft);
  set3("uPlate", p.plate);
  const uGrid = U("uGrid"), uGap = U("uGap"), uO = U("uO"), uSize = U("uSize"), uK = U("uK");
  let bytes = new Uint8Array(1);
  return {
    draw(h, cols, rows, gap, ox, oy, w, hgt, k) {
      const n = cols * rows;
      if (bytes.length !== n) bytes = new Uint8Array(n);
      for (let i = 0; i < n; i++) bytes[i] = Math.max(0, Math.min(255, Math.round((h[i] / 1.3) * 255)));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cols, rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(uGrid, cols, rows);
      gl.uniform1f(uGap, gap);
      gl.uniform2f(uO, ox, oy);
      gl.uniform2f(uSize, w, hgt);
      gl.uniform1f(uK, k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-pin");
  const canvas = el?.querySelector("canvas");
  if (!el || !canvas) return () => {};
  const p = pal(o);
  // WebGL draws chrome pins per pixel; Canvas 2D is the fallback.
  const glCtx = canvas.getContext("webgl", { antialias: false, alpha: false });
  const renderer = glCtx ? pinGL(glCtx, p) : null;
  const ctx = renderer ? null : canvas.getContext("2d");
  if (!renderer && !ctx) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const grain = addGrain(el, 0.05, 23);
  const liveRegion = el.querySelector<HTMLElement>("[data-live]");
  const word = (o.word.trim() || "TOUCH").slice(0, 10).toUpperCase();

  let W = 1;
  let H = 1;
  let cols = 1;
  let rows = 1;
  let gap = 10;
  let h = new Float32Array(1);
  let v = new Float32Array(1);
  let wordMask = new Float32Array(1);
  let imprint = new Float32Array(1);
  let head: HTMLCanvasElement | null = null;
  let awake = true;

  const font = (s: number) => `800 ${s}px ${DISPLAY}`;

  const buildMask = () => {
    const c = document.createElement("canvas");
    c.width = cols;
    c.height = rows;
    const g = c.getContext("2d");
    if (!g) return;
    g.fillStyle = "#000";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let size = rows * 0.78;
    g.font = font(size);
    const tw = g.measureText(word).width || 1;
    if (tw > cols * 0.86) size *= (cols * 0.86) / tw;
    g.font = font(size);
    g.fillText(word, cols / 2, rows / 2 + size * 0.04);
    const data = g.getImageData(0, 0, cols, rows).data;
    for (let i = 0; i < cols * rows; i++) wordMask[i] = (data[i * 4 + 3] / 255) * 0.6;
  };

  const buildHead = (k: number) => {
    const d = Math.ceil(gap * 0.86 * k * 1.35);
    const c = document.createElement("canvas");
    c.width = c.height = d;
    const g = c.getContext("2d");
    if (!g) return;
    const r = d / 2;
    const gr = g.createRadialGradient(r * 0.7, r * 0.6, r * 0.05, r, r, r);
    gr.addColorStop(0, p.pinHi);
    gr.addColorStop(0.35, p.pinMid);
    gr.addColorStop(0.85, p.pinLo);
    gr.addColorStop(1, "rgba(0,0,0,.6)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(r, r, r * 0.96, 0, Math.PI * 2);
    g.fill();
    head = c;
  };

  const layout = () => {
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    if (!W || !H) return;
    gap = Math.max(9, Math.sqrt((W * H) / (renderer ? 1500 : 3400)));
    cols = Math.floor(W / gap);
    rows = Math.floor(H / gap);
    const n = cols * rows;
    h = new Float32Array(n);
    v = new Float32Array(n);
    wordMask = new Float32Array(n);
    imprint = new Float32Array(n);
    buildMask();
    if (reduced || o.card) h.set(wordMask);
    if (!renderer) buildHead(sizeCanvas(canvas, 1.75).k);
    awake = true;
  };

  /** Adds a soft round push (a fingertip or palm pressing from behind) centred on a pin coordinate. */
  const press = (cx: number, cy: number, radius: number, amount: number) => {
    const r2 = radius * radius;
    const x0 = Math.max(0, Math.floor(cx - radius));
    const x1 = Math.min(cols - 1, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const y1 = Math.min(rows - 1, Math.ceil(cy + radius));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d2 > r2) continue;
        const f = Math.cos(((Math.sqrt(d2) / radius) * Math.PI) / 2);
        const i = y * cols + x;
        imprint[i] = Math.min(1, Math.max(imprint[i], f * amount));
      }
    awake = true;
  };

  const draw = () => {
    const { k } = sizeCanvas(canvas, 1.75);
    if (renderer) {
      renderer.draw(h, cols, rows, gap, (W - (cols - 1) * gap) / 2, (H - (rows - 1) * gap) / 2, W, H, k);
      return;
    }
    if (!ctx) return;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ox = (W - (cols - 1) * gap) / 2;
    const oy = (H - (rows - 1) * gap) / 2;
    const lift = gap * 1.25;
    // Shadows on the plate: one path, offset down-right by height.
    ctx.fillStyle = "rgba(0,0,0,.34)";
    ctx.beginPath();
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const hh = h[y * cols + x];
        if (hh < 0.04) continue;
        const bx = ox + x * gap + hh * lift * 0.55;
        const by = oy + y * gap + hh * lift * 0.7;
        ctx.moveTo(bx + gap * 0.42, by);
        ctx.arc(bx, by, gap * 0.42, 0, Math.PI * 2);
      }
    ctx.fill();
    // Shafts: from the hole to the head, one stroke.
    ctx.strokeStyle = p.shaft;
    ctx.lineWidth = Math.max(1, gap * 0.16);
    ctx.beginPath();
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const hh = h[y * cols + x];
        if (hh < 0.04) continue;
        const bx = ox + x * gap;
        const by = oy + y * gap;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - hh * lift * 0.28, by + hh * lift * 0.42);
      }
    ctx.stroke();
    // Heads in height order so nearer pins paint over the ones they lean across.
    if (!head) return;
    const hs = gap * 0.86;
    for (let band = 0; band < 5; band++) {
      const lo = band / 5;
      const hi = (band + 1) / 5;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const hh = Math.max(0, h[y * cols + x]);
          if (hh < lo || (hh >= hi && band < 4)) continue;
          const s = hs * (1 + hh * 0.22);
          ctx.globalAlpha = 0.72 + Math.min(1, hh) * 0.28;
          ctx.drawImage(head, ox + x * gap - hh * lift * 0.28 - s / 2, oy + y * gap + hh * lift * 0.42 - s / 2, s, s);
        }
    }
    ctx.globalAlpha = 1;
  };

  const integrate = (dt: number) => {
    const decay = Math.exp(-dt / Math.max(0.5, o.memory));
    let moving = false;
    const n = cols * rows;
    for (let i = 0; i < n; i++) {
      imprint[i] *= decay;
      const target = Math.max(wordMask[i], imprint[i]);
      if (reduced) {
        h[i] = target;
        continue;
      }
      const a = (target - h[i]) * 160 - v[i] * 14;
      v[i] += a * dt;
      h[i] += v[i] * dt;
      if (!moving && (Math.abs(v[i]) > 0.002 || Math.abs(target - h[i]) > 0.002)) moving = true;
    }
    if (reduced) moving = imprint.some((x) => x > 0.01);
    awake = moving;
  };

  const local = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    const s = W / (r.width || 1);
    const ox = (W - (cols - 1) * gap) / 2;
    const oy = (H - (rows - 1) * gap) / 2;
    return [((e.clientX - r.left) * s - ox) / gap, ((e.clientY - r.top) * s - oy) / gap];
  };

  let last: [number, number] | null = null;
  const pressPath = (x: number, y: number) => {
    const radius = Math.max(3, Math.min(cols, rows) * 0.11);
    if (last) {
      const steps = Math.ceil(Math.hypot(x - last[0], y - last[1]) / 1.5);
      for (let s = 1; s <= steps; s++) press(last[0] + ((x - last[0]) * s) / steps, last[1] + ((y - last[1]) * s) / steps, radius, 1);
    } else press(x, y, radius, 1);
    last = [x, y];
    if (reduced) {
      integrate(0);
      draw();
    }
  };

  if (!o.card) {
    let down = false;
    L.on(canvas, "pointerdown", (e: PointerEvent) => {
      down = true;
      canvas.setPointerCapture(e.pointerId);
      last = null;
      pressPath(...local(e));
    });
    L.on(canvas, "pointermove", (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !down) return;
      pressPath(...local(e));
    });
    const up = () => {
      down = false;
      last = null;
    };
    L.on(canvas, "pointerup", up);
    L.on(canvas, "pointercancel", up);
    L.on(canvas, "pointerleave", () => {
      if (!down) last = null;
    });
  }

  // Scripted hand: a palm press followed by a short drag, for the button and the card loop.
  let script = -1;
  const runScript = (dt: number) => {
    if (script < 0) return;
    script += dt;
    const t = Math.min(1, script / 1.6);
    const x = cols * (0.22 + t * 0.56);
    const y = rows * (0.62 + Math.sin(t * Math.PI) * -0.3);
    press(x, y, Math.max(4, Math.min(cols, rows) * 0.16), 1);
    if (script > 1.6) script = -1;
  };

  const pressBtn = el.querySelector<HTMLButtonElement>("[data-press]");
  const smoothBtn = el.querySelector<HTMLButtonElement>("[data-smooth]");
  if (pressBtn)
    L.on(pressBtn, "click", () => {
      if (reduced) {
        for (let s = 0; s <= 30; s++) {
          script = (s / 30) * 1.6;
          runScript(0);
        }
        script = -1;
        integrate(0);
        draw();
      } else script = 0;
      if (liveRegion) liveRegion.textContent = "A hand presses into the pins and drags across them.";
    });
  if (smoothBtn)
    L.on(smoothBtn, "click", () => {
      imprint.fill(0);
      awake = true;
      if (reduced) {
        integrate(0);
        draw();
      }
      if (liveRegion) liveRegion.textContent = `The pins settle back to the word ${word}.`;
    });

  layout();
  draw();
  const ro = new ResizeObserver(() => {
    if (Math.abs(canvas.offsetWidth - W) < 2 && Math.abs(canvas.offsetHeight - H) < 2) return;
    layout();
    draw();
  });
  ro.observe(canvas);
  let disposed = false;
  if (document.fonts?.load)
    void document.fonts
      .load(font(80), word)
      .then((faces) => {
        if (disposed || !faces.length) return;
        buildMask();
        awake = true;
        if (reduced) {
          integrate(0);
          draw();
        }
      })
      .catch(() => {});

  let cardT = 0;
  const loop = frameLoop(
    el,
    (_time, dt) => {
      if (o.card) {
        cardT += dt;
        if (cardT > 1 && script < 0 && cardT < 1.2) script = 0;
        if (cardT > 7) cardT = 0;
      }
      runScript(dt);
      if (!awake && script < 0) return;
      integrate(Math.min(dt, 1 / 30));
      draw();
    },
    reduced,
    0,
  );

  return () => {
    disposed = true;
    loop.stop();
    ro.disconnect();
    L.off();
    grain.remove();
  };
}
