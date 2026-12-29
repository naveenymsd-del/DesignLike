import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { alpha, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "label", label: "Label", type: "text", default: "Pour mercury", maxLength: 22 },
  { name: "tint", label: "Metal tint", type: "color", default: "#e9eef3" },
  {
    name: "env",
    label: "Studio",
    type: "select",
    options: [
      { value: "studio", label: "Black studio" },
      { value: "sunset", label: "Sunset loft" },
      { value: "night", label: "Neon night" },
    ],
    default: "studio",
  },
  { name: "reach", label: "Reach toward pointer", type: "range", min: 0, max: 40, step: 1, default: 26, unit: "px" },
  { name: "viscosity", label: "Viscosity", type: "range", min: 0.4, max: 2, step: 0.1, default: 1 },
  { name: "droplets", label: "Droplets on click", type: "range", min: 3, max: 12, step: 1, default: 9 },
  { name: "text", label: "Label colour", type: "color", default: "#f4f6f9" },
];

const ENGINE = String.raw`function mountMercury(root/*@: HTMLElement*/, o/*@: MercuryButtonOptions*/)/*@: () => void*/ {
  /*@type Drop = { x: number; y: number; vx: number; vy: number; r: number; ax: number; ay: number; age: number };*/
  const PAD = 70;
  const MAXD = 12;
  const reduced = sigReduced();
  const tint = sigRgb(o.tint).map((c) => c / 255);
  // Reflected studio, linear light: overhead softbox, tall left strip, cool right rim, floor, back wall, wall behind the camera.
  const ROOMS/*@: Record<string, number[][]>*/ = {
    studio: [[3.2, 3.1, 3.0], [1.8, 1.75, 1.7], [0.75, 0.9, 1.15], [0.17, 0.16, 0.15], [0.06, 0.062, 0.07], [0.012, 0.012, 0.014]],
    sunset: [[3.4, 2.2, 1.3], [2.4, 1.1, 0.55], [0.5, 0.6, 1.1], [0.24, 0.13, 0.08], [0.07, 0.035, 0.04], [0.016, 0.01, 0.012]],
    night: [[0.9, 1.6, 2.6], [2.4, 0.5, 1.8], [0.3, 1.8, 2.2], [0.05, 0.06, 0.11], [0.03, 0.035, 0.07], [0.008, 0.01, 0.02]],
  };
  const room = ROOMS[o.env] || ROOMS.studio;

  const canvas = document.createElement("canvas");
  canvas.className = "sig-hg__metal";
  canvas.setAttribute("aria-hidden", "true");
  root.appendChild(canvas);
  const gl = /*@(*/canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false })/*@ as WebGLRenderingContext | null)*/;
  if (!gl) {
    root.classList.add("sig-hg--flat");
    return () => {
      canvas.remove();
      root.classList.remove("sig-hg--flat");
    };
  }

  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = [
    "precision highp float;",
    "uniform vec2 uRes;uniform float uDpr;uniform vec4 uCap;uniform vec3 uBlob;uniform vec3 uIn[3];uniform vec3 uDrops[12];",
    "uniform float uT;uniform vec2 uLight;uniform vec3 uTint;",
    "uniform vec3 uSoft;uniform vec3 uSide;uniform vec3 uRim;uniform vec3 uFloor;uniform vec3 uBack;uniform vec3 uFront;",
    "float term(vec2 p,vec3 b,float k,float s,inout vec2 g){vec2 d=p-b.xy;float d2=dot(d,d)+s;float r2=b.z*b.z*k;g-=2.*r2*d/(d2*d2);return r2/d2;}",
    "float field(vec2 p,out vec2 g){g=vec2(0.);float ax=clamp(p.x,uCap.x-uCap.z,uCap.x+uCap.z);",
    "float f=term(p,vec3(ax,uCap.y,uCap.w),1.,1.,g);f+=term(p,uBlob,.9,1.,g);",
    "for(int i=0;i<3;i++){f+=term(p,uIn[i],.35,uIn[i].z*uIn[i].z*.8,g);}",
    "for(int i=0;i<12;i++){f+=term(p,uDrops[i],1.,1.,g);}return f;}",
    "float bx(vec2 p,vec2 c,vec2 h,float s){vec2 q=abs(p-c);return (1.-smoothstep(h.x-s,h.x+s,q.x))*(1.-smoothstep(h.y-s,h.y+s,q.y));}",
    "vec3 env(vec3 r){",
    "vec3 side=mix(uFloor,uBack*.7,smoothstep(-.22,.22,r.y));",
    "side+=uFloor*.9*exp(-pow((r.y+.04)/.05,2.));",
    "side+=uSoft*bx(r.xy,vec2(0.,.84),vec2(.58,.13),.07);",
    "side+=uSide*bx(r.xy,vec2(-.9,.16),vec2(.08,.5),.06);",
    "side+=uRim*bx(r.xy,vec2(.9,.1),vec2(.06,.42),.06);",
    "vec3 c=mix(side,uBack,smoothstep(.15,.85,-r.z)*.8);",
    "return mix(c,uFront+uSoft*.03*smoothstep(.1,.9,r.y),smoothstep(.2,.8,r.z));}",
    "vec4 shade(vec2 p,float f,vec2 g,float wave){",
    "float px=1./uDpr;float gl=max(length(g),1e-5);",
    "float a=clamp((f-1.)/gl/px+.5,0.,1.);if(a<=0.)return vec4(0.);",
    "vec2 out2=-g/gl;float q=min(1.,inversesqrt(max(f,1e-4)));float tilt=pow(q,1.25);",
    "vec3 n=vec3(out2*tilt,sqrt(max(0.,1.-tilt*tilt)));n.y=-n.y;",
    "float rip=(1.-tilt)*wave;n.xy+=rip*vec2(sin(p.x*.045+uT*1.3)+.6*sin(p.y*.09-uT*.9),cos(p.x*.03-uT*.7)+.5*cos(p.x*.07+p.y*.05+uT*1.1))*.03;n=normalize(n);",
    "vec3 r=vec3(2.*n.z*n.x,2.*n.z*n.y,2.*n.z*n.z-1.);",
    "float F=.72+.28*pow(1.-n.z,5.);",
    "vec3 col=env(r)*uTint*F;",
    "vec3 L=normalize(vec3((uLight.x-.5)*1.6,(.5-uLight.y)*1.6+.7,1.));vec3 H=normalize(L+vec3(0.,0.,1.));",
    "col+=vec3(6.)*pow(max(dot(n,H),0.),150.);",
    "col=1.-exp(-col*1.5);col=pow(col,vec3(1./2.2));return vec4(col*a,a);}",
    "void main(){vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;",
    "vec4 o=vec4(0.);",
    "float fy=uCap.y+uCap.w;vec2 sd=vec2((p.x-uCap.x)/(uCap.z+uCap.w*1.1),(p.y-fy)/(uCap.w*.22));",
    "float sh=.55*exp(-dot(sd,sd)*1.6);o=vec4(0.,0.,0.,sh);",
    "if(p.y>fy){vec2 mp=vec2(p.x,2.*fy-p.y);vec2 mg;float mf=field(mp,mg);vec4 m=shade(mp,mf,mg,1.);",
    "float k=.26*clamp(1.-(p.y-fy)/(uCap.w*1.3),0.,1.);o=m*k+o*(1.-m.a*k);}",
    "vec2 g;float f=field(p,g);vec4 b=shade(p,f,g,1.);o=b+o*(1.-b.a);",
    "gl_FragColor=o;}",
  ].join("\n");

  function compile(type/*@: number*/, src/*@: string*/)/*@: WebGLShader | null*/ {
    const sh = gl/*@!*/.createShader(type);
    if (!sh) return null;
    gl/*@!*/.shaderSource(sh, src);
    gl/*@!*/.compileShader(sh);
    return gl/*@!*/.getShaderParameter(sh, gl/*@!*/.COMPILE_STATUS) ? sh : null;
  }
  const vs = compile(gl.VERTEX_SHADER, VS);
  const fs = compile(gl.FRAGMENT_SHADER, FS);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) {
    root.classList.add("sig-hg--flat");
    return () => canvas.remove();
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U/*@: Record<string, WebGLUniformLocation | null>*/ = {};
  for (const n of ["uRes", "uDpr", "uCap", "uBlob", "uIn", "uDrops", "uT", "uLight", "uTint", "uSoft", "uSide", "uRim", "uFloor", "uBack", "uFront"]) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform3f(U.uTint, tint[0], tint[1], tint[2]);
  ["uSoft", "uSide", "uRim", "uFloor", "uBack", "uFront"].forEach((n, i) => gl/*@!*/.uniform3f(U[n], room[i][0], room[i][1], room[i][2]));

  let w = 0;
  let h = 0;
  let dpr = 1;
  function size() {
    w = root.clientWidth;
    h = root.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round((w + PAD * 2) * dpr);
    canvas.height = Math.round((h + PAD * 2) * dpr);
    gl/*@!*/.viewport(0, 0, canvas.width, canvas.height);
  }
  const ro = new ResizeObserver(() => {
    size();
    loop.kick();
  });

  // Liquid state.
  const blob = { x: 0, y: 0, vx: 0, vy: 0, r: 0 };
  const inner = [0, 1, 2].map((i) => ({ phase: i * 2.1, x: 0, y: 0 }));
  const drops/*@: Drop[]*/ = [];
  const dropData = new Float32Array(MAXD * 3);
  const inData = new Float32Array(9);
  let mass = 1;
  let hot = false;
  let tx = 0;
  let ty = 0;
  let lightX = 0.3;
  let lightY = 0.1;
  let touched = false;
  let demoPrev = 0;

  function split() {
    if (reduced) return;
    const cx = PAD + w / 2;
    const cy = PAD + h / 2;
    const n = Math.min(MAXD, Math.round(o.droplets));
    drops.length = 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const sp = 220 + Math.random() * 200;
      const r = h * (0.1 + Math.random() * 0.09);
      const ax = cx + (Math.random() - 0.5) * (w - h) * 0.9;
      drops.push({ x: blob.x || cx, y: blob.y || cy, vx: Math.cos(a) * sp * 1.4, vy: Math.sin(a) * sp, r, ax, ay: cy, age: 0 });
    }
    mass = 0.78;
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (!w || root.clientWidth !== w || root.clientHeight !== h) size();
    const cx = PAD + w / 2;
    const cy = PAD + h / 2;
    const R = h / 2;
    const x0 = PAD + R;
    const x1 = PAD + w - R;

    if (o.autoplay && !touched && !reduced) {
      const c = t % 6;
      hot = c > 0.5 && c < 5.4;
      const k = Math.min(1, Math.max(0, (c - 0.5) / 3.2));
      tx = PAD + w * (0.08 + 0.84 * (0.5 - 0.5 * Math.cos(k * Math.PI)));
      ty = PAD + h * (0.5 + 0.75 * Math.sin(c * 2.1));
      if (demoPrev < 3.9 && c >= 3.9) split();
      demoPrev = c;
    }

    // The pointer blob: clamp the target so the metal reaches out but never tears.
    const along = Math.max(x0, Math.min(x1, tx));
    let dx = tx - along;
    let dy = ty - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const lim = R * 0.62 + o.reach;
    if (dist > lim) {
      dx = (dx / dist) * lim;
      dy = (dy / dist) * lim;
    }
    const gx = hot ? along + dx : cx;
    const gy = hot ? cy + dy : cy;
    const gr = hot ? R * 0.5 : R * 0.3;
    const stiff = 120 / o.viscosity;
    const damp = Math.pow(0.004 * o.viscosity, dt);
    if (reduced || dt === 0 || blob.r === 0) {
      blob.x = gx;
      blob.y = gy;
      blob.r = gr;
    } else {
      blob.vx = (blob.vx + (gx - blob.x) * stiff * dt) * damp;
      blob.vy = (blob.vy + (gy - blob.y) * stiff * dt) * damp;
      blob.x += blob.vx * dt;
      blob.y += blob.vy * dt;
      blob.r += (gr - blob.r) * Math.min(1, dt * 5);
    }
    lightX += ((hot ? (tx - PAD) / w : 0.3) - lightX) * Math.min(1, dt * 4);
    lightY += ((hot ? (ty - PAD) / h : 0.1) - lightY) * Math.min(1, dt * 4);
    mass += (1 - mass) * Math.min(1, dt * (drops.length ? 0.6 : 3));
    const tt = reduced ? 0 : t;
    inner.forEach((b, i) => {
      b.x = cx + Math.sin(tt * 0.7 + b.phase) * (w / 2 - R) * 0.9;
      b.y = cy + Math.sin(tt * 1.3 + b.phase * 1.7) * R * 0.32;
      inData.set([b.x, b.y, R * 0.42], i * 3);
    });

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.age += dt;
      const pull = d.age < 0.35 ? 0 : 60 / o.viscosity;
      d.vx = (d.vx + (d.ax - d.x) * pull * dt) * Math.pow(0.02, dt);
      d.vy = (d.vy + (d.ay - d.y) * pull * dt) * Math.pow(0.02, dt);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.age > 0.6 && Math.hypot(d.x - d.ax, d.y - d.ay) < R * 0.4) drops.splice(i, 1);
    }
    dropData.fill(0);
    drops.forEach((d, i) => dropData.set([d.x, d.y, d.r], i * 3));

    const g = gl/*@!*/;
    const Rb = R * (0.93 + 0.07 * mass) * (1 + (reduced ? 0 : Math.sin(tt * 2.3) * 0.012));
    g.uniform2f(U.uRes, w + PAD * 2, h + PAD * 2);
    g.uniform1f(U.uDpr, dpr);
    g.uniform4f(U.uCap, cx, cy, Math.max(0, w / 2 - R), Rb);
    g.uniform3f(U.uBlob, blob.x, blob.y, blob.r);
    g.uniform3fv(U.uIn, inData);
    g.uniform3fv(U.uDrops, dropData);
    g.uniform1f(U.uT, tt);
    g.uniform2f(U.uLight, lightX, lightY);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.drawArrays(g.TRIANGLES, 0, 3);

    root.style.setProperty("--hg-split", (1 - mass).toFixed(3));
    return !reduced;
  };
  size();
  const loop = sigLoop(root, frame);
  ro.observe(root);

  const move = (e/*@: PointerEvent*/) => {
    touched = true;
    const r = root.getBoundingClientRect();
    tx = e.clientX - r.left + PAD;
    ty = e.clientY - r.top + PAD;
    hot = true;
    loop.kick();
  };
  const leave = () => {
    hot = false;
    loop.kick();
  };
  const click = () => {
    touched = true;
    split();
  };
  const focus = () => {
    if (!root.matches(":focus-visible")) return;
    touched = true;
    hot = true;
    tx = PAD + w / 2;
    ty = PAD + h * 0.2;
    loop.kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerenter", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click);
  root.addEventListener("focus", focus);
  root.addEventListener("blur", leave);
  return () => {
    loop.stop();
    ro.disconnect();
    gl/*@!*/.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerenter", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click);
    root.removeEventListener("focus", focus);
    root.removeEventListener("blur", leave);
  };
}`;

const CSS = String.raw`.sig-hg { --hg-split: 0; position: relative; isolation: isolate; display: inline-grid; place-items: center; width: 300px; height: 86px; padding: 0 34px; border: 0; border-radius: 43px; background: transparent; cursor: pointer; color: var(--hg-text); font: 600 19px/1 var(--font-display, system-ui, sans-serif); letter-spacing: 0.005em; -webkit-tap-highlight-color: transparent; }
.sig-hg:focus-visible { outline: 2px solid var(--hg-ring); outline-offset: 8px; }
.sig-hg--flat { background: linear-gradient(180deg, #fafbfc 0%, #b9c0c8 18%, #2a2e34 46%, #15181c 62%, #6a7079 86%, #c9ced4 100%); box-shadow: 0 18px 30px -16px rgba(0,0,0,.8); }
.sig-hg__metal { position: absolute; z-index: 0; left: -70px; top: -70px; width: calc(100% + 140px); height: calc(100% + 140px); pointer-events: none; }
.sig-hg__label { position: relative; z-index: 1; white-space: nowrap; text-shadow: 0 1px 1px rgba(0,0,0,.55), 0 0 14px rgba(0,0,0,.35); opacity: calc(1 - var(--hg-split) * 2.4); transform: scale(calc(1 - var(--hg-split) * .3)); transition: opacity .2s; }
.sig-hg-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(70% 60% at 50% -6%, var(--hg-room-hi), transparent 72%), radial-gradient(60% 40% at 50% 100%, var(--hg-floor), transparent 75%), linear-gradient(180deg, var(--hg-room) 0%, var(--hg-room-lo) 100%); }`;

const ROOMS: Record<string, [string, string, string, string]> = {
  studio: ["#101114", "#060708", "#1b1c20", "rgba(70,74,84,0.55)"],
  sunset: ["#170d0b", "#080405", "#2a1712", "rgba(140,80,52,0.45)"],
  night: ["#0a0b14", "#040509", "#121633", "rgba(70,90,190,0.35)"],
};

export const spec: SigSpec = {
  key: "mercury",
  fn: "mountMercury",
  component: "MercuryButton",
  title: "Mercury button",
  kind: "button",
  hint: "Move across the metal, click to scatter it into droplets",
  helpers: ["reduced", "loop", "rgb"],
  engine: ENGINE,
  optionsType: "tint: string; env: string; reach: number; viscosity: number; droplets: number;",
  css: CSS,
  rootClass: "sig-hg",
  stageClass: "sig-hg-stage",
  vars: (v) => {
    const room = ROOMS[str(v, "env", "studio")] ?? ROOMS.studio;
    const text = color(v, "text", "#f4f6f9");
    return {
      "--hg-text": text,
      "--hg-ring": mix(text, 0.1),
      "--hg-room": room[0],
      "--hg-room-lo": room[1],
      "--hg-floor": room[2],
      "--hg-room-hi": room[3],
      "--hg-shadow": alpha(text, 0.4),
    };
  },
  options: (v) => ({
    tint: color(v, "tint", "#e9eef3"),
    env: str(v, "env", "studio"),
    reach: num(v, "reach", 26),
    viscosity: num(v, "viscosity", 1),
    droplets: num(v, "droplets", 9),
  }),
  label: (v) => str(v, "label", "Pour mercury") || "Pour mercury",
  inner: (_v, label) => `<span class="sig-hg__label">${label}</span>`,
};

export const entry: LibraryEntry = {
  key: "mercury",
  name: "Mercury button",
  group: "button",
  summary: "A pill of liquid mercury on a dark studio set: true chrome reflections, a floor mirror, metal that reaches toward your pointer and bursts into droplets that pool back together.",
  description:
    "The button is a pool of mercury held in a pill shape by surface tension, shot like a product on a dark studio set. Every pixel is shaded on the GPU at full screen resolution: the surface normal comes from a liquid metaball field, is reflected into a studio with an overhead softbox, a tall side strip, a cool rim light and a warm floor, and is finished with metal Fresnel and a hard key-light glint that follows your pointer. A mirror reflection and a soft contact shadow sit it on the floor. Slow internal currents keep the surface alive.\n\nMove near it and the metal reaches toward the pointer, stretching up to a set distance before it would tear. Click and it bursts into droplets that fly apart, slow down and are pulled back until they merge into the pool again. Three studios change the whole mood: Black studio, Sunset loft and Neon night. The label sits in the dark centre band, so it stays readable.\n\nIt is a native <button>; without WebGL it falls back to a CSS chrome pill.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy mercury.tsx into your components folder.", "Use <MercuryButton label=\"Pour mercury\" onClick={...} /> like any button. Leave about 70px of room around it for droplets."],
  usage: `<MercuryButtonStage>
  <MercuryButton label="Pour mercury" onClick={submit} />
</MercuryButtonStage>`,
  accessibility:
    "A real <button> with a text label and a visible focus ring. Keyboard focus makes the metal reach toward the label and Enter or Space splits it through the normal click event. The canvas is aria-hidden. With prefers-reduced-motion the metal is drawn once, without wobble or droplets.",
  browserNotes: "WebGL 1 fragment shader, one full-screen triangle; renders only while on screen and moving. Falls back to a CSS chrome pill where WebGL is unavailable.",
  tags: ["button", "liquid-metal", "chrome", "metaball", "webgl", "shader", "signature"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "dark",
  featured: true,
};
