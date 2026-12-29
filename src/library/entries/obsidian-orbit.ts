import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, html, lit, n, num, str } from "./_shared";
import { RGB_HELPER, toJs, toTs } from "./_canvas-kit";

const controls: ControlDef[] = [
  { name: "accent", label: "Accent colour", type: "color", default: "#ff8a3d" },
  { name: "speed", label: "Orbit speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "density", label: "Particle density", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
  { name: "tilt", label: "Orbit tilt", type: "range", min: 30, max: 82, step: 1, default: 68, unit: "°" },
  { name: "satellites", label: "Satellites", type: "range", min: 1, max: 5, step: 1, default: 3 },
  { name: "headline", label: "Headline", type: "text", default: "Gravity, refined.", maxLength: 48 },
  { name: "subline", label: "Subline", type: "text", default: "A cinematic hero for products that pull attention.", maxLength: 90 },
];

/** Static styles. Colour-dependent layers are applied inline so the accent can change at runtime. */
export const OBSIDIAN_CSS = `.oo-root { position: relative; overflow: hidden; container-type: size; background-color: #070504; isolation: isolate; }
.oo-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.oo-root::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 3; background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\"); opacity: .09; mix-blend-mode: overlay; }
.oo-fade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to top, rgba(7,5,4,.92), rgba(7,5,4,0) 52%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6)); }
.oo-copy { position: absolute; inset: auto 0 0 0; padding: 0 6cqw 8cqh; text-align: center; pointer-events: none; font-family: inherit; }
.oo-copy > .oo-actions { pointer-events: auto; }
.oo-title { margin: 0; font-weight: 600; letter-spacing: -0.035em; line-height: 1.04; font-size: clamp(22px, 7cqw, 84px); }
.oo-word { display: inline-block; padding-bottom: .08em; background: linear-gradient(180deg, #fffaf3 20%, rgba(255,226,196,.62)); -webkit-background-clip: text; background-clip: text; color: transparent; animation: oo-rise 1.2s cubic-bezier(.2,.8,.2,1) both; }
.oo-line { height: 1px; width: min(320px, 40cqw); margin: 2.4cqh auto; transform-origin: center; animation: oo-line 1.6s .5s cubic-bezier(.2,.8,.2,1) both; }
.oo-sub { margin: 0 auto; max-width: 46ch; font-size: clamp(11px, 1.8cqw, 19px); line-height: 1.5; color: rgba(246,232,214,.7); animation: oo-rise 1.2s .45s cubic-bezier(.2,.8,.2,1) both; }
@keyframes oo-rise { from { opacity: 0; transform: translateY(.45em); filter: blur(12px); } to { opacity: 1; transform: none; filter: blur(0); } }
@keyframes oo-line { from { opacity: 0; transform: scaleX(0); } to { opacity: 1; transform: scaleX(1); } }
@media (prefers-reduced-motion: reduce) { .oo-word, .oo-line, .oo-sub { animation: none; } }
.oo-flat .oo-canvas { background: radial-gradient(circle at 50% 40%, transparent 17cqh, rgba(255,255,255,.06) 17.3cqh, transparent 18cqh), radial-gradient(circle at 44% 33%, #4a423c 0, #120e0c 7cqh, #030202 16cqh, transparent 16.3cqh); }`;

const ENGINE = `${RGB_HELPER}

/** Fragment shader: a volcanic-glass planet, a dust ring and small moons, all ray-traced per pixel. */
const OO_FRAG = [
  "precision highp float;",
  "uniform vec2 uRes;uniform float uT;uniform float uOrb;uniform vec2 uPtr;uniform vec3 uAcc;uniform float uTilt;uniform float uDust;uniform float uN;uniform float uFar;",
  "float h1(float n){return fract(sin(n)*43758.5453);}",
  "float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
  "float n3(vec3 p){vec3 i=floor(p);vec3 f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));",
  "return mix(mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y),mix(mix(h1(n+113.),h1(n+114.),f.x),mix(h1(n+170.),h1(n+171.),f.x),f.y),f.z);}",
  "float fbm(vec3 p){float a=.5;float s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+1.7;a*=.5;}return s;}",
  "float ringD(float r){if(r<1.3||r>2.5)return 0.;",
  "float d=.55+.22*sin(r*31.)+.14*sin(r*73.+1.)+.09*sin(r*151.+2.);",
  "d*=smoothstep(1.3,1.42,r)*smoothstep(2.5,2.3,r);",
  "d*=1.-.92*smoothstep(.04,.0,abs(r-1.93));d*=1.-.6*smoothstep(.018,.0,abs(r-2.24));",
  "d*=.9+.2*h1(floor(r*260.));return clamp(d,0.,1.);}",
  "vec3 env(vec3 d,vec3 L){vec3 c=vec3(.004,.004,.006);float k=max(dot(d,L),0.);",
  "c+=vec3(1.,.95,.88)*(smoothstep(.93,.97,k)*1.6+pow(k,6.)*.12);",
  "c+=vec3(.75,.85,1.)*.55*exp(-pow((d.x-.82)*7.,2.))*smoothstep(-.3,.5,d.y);",
  "c+=uAcc*.22*pow(max(-d.y,0.),2.);return c;}",
  "float sph(vec3 ro,vec3 rd,vec3 c,float r){vec3 oc=ro-c;float b=dot(oc,rd);float q=dot(oc,oc)-r*r;float h=b*b-q;if(h<0.)return -1.;return -b-sqrt(h);}",
  "float H(vec3 x,vec3 n){return sin(dot(x,n)*13.+fbm(x*2.3)*7.);}",
  "void main(){",
  "vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;",
  "vec3 ro=vec3(uPtr.x*.5,-uPtr.y*.3,0.);",
  "vec3 rd=normalize(vec3(uv,-2.));",
  "vec3 C=vec3(0.,.62*uFar,-11.5*uFar);",
  "float roll=-.21;vec3 n=normalize(vec3(-sin(roll)*sin(uTilt),cos(roll)*sin(uTilt),cos(uTilt)));",
  "vec3 L=normalize(vec3(-.55,.75,.42));",
  "vec3 e1=normalize(cross(n,vec3(0.,0.,1.)));vec3 e2=cross(n,e1);float dl=dot(L,n);",
  /* sky */
  "vec3 col=vec3(.006,.006,.009);",
  "col+=uAcc*.06*smoothstep(.35,.9,fbm(vec3(uv*1.6,1.)))*smoothstep(1.3,0.,length(uv-vec2(.55,.35)));",
  "col+=vec3(.05,.08,.13)*.7*smoothstep(.35,.95,fbm(vec3(uv*1.3+5.,2.)))*smoothstep(1.3,0.,length(uv-vec2(-.6,-.35)));",
  "float dc=length(cross(rd,C-ro));col+=uAcc*.16*exp(-max(dc-1.,0.)*1.1);",
  "vec2 g=uv*90.;vec2 id=floor(g);float hs=h2(id);",
  "if(hs>.986){vec2 f=fract(g)-.5-(vec2(h2(id+1.),h2(id+2.))-.5)*.6;col+=vec3(.9,.93,1.)*exp(-dot(f,f)*110.)*(.55+.45*sin(uT*1.7+hs*90.))*(hs-.986)*70.;}",
  "vec2 g2=(uv+vec2(sin(uT*.07)*.02,uT*.012))*36.;vec2 id2=floor(g2);float hd=h2(id2+7.);",
  "if(hd>1.-.05*uDust){vec2 f=fract(g2)-.5-(vec2(h2(id2+3.),h2(id2+4.))-.5)*.7;col+=mix(vec3(1.,.9,.8),uAcc,.4)*exp(-dot(f,f)*160.)*.35;}",
  /* planet */
  "float tp=sph(ro,rd,C,1.);",
  "if(tp>0.){vec3 P=ro+rd*tp;vec3 N=normalize(P-C);vec3 q=P-C;",
  "float cs=cos(uOrb*.25);float sn=sin(uOrb*.25);vec3 ql=q*cs+cross(n,q)*sn+n*dot(n,q)*(1.-cs);",
  "float h0=H(ql,n);float ee=.012;",
  "vec3 gr=vec3(H(ql+vec3(ee,0.,0.),n)-h0,H(ql+vec3(0.,ee,0.),n)-h0,H(ql+vec3(0.,0.,ee),n)-h0)/ee;",
  "N=normalize(N-.0055*(gr-N*dot(gr,N)));",
  "float ndv=max(dot(N,-rd),0.);float F=.04+.96*pow(1.-ndv,5.);vec3 Rf=reflect(rd,N);",
  "float fl=fbm(ql*1.7);vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+ndv*1.3+fl*.7));",
  "vec3 pc=env(Rf,L)*mix(vec3(1.),film*1.4,.4)*F;",
  "pc+=vec3(.014,.012,.011)*max(dot(N,L),0.);",
  "float sp=max(dot(Rf,L),0.);pc+=vec3(1.,.96,.9)*(pow(sp,900.)*6.+pow(sp,60.)*.12+pow(sp,6.)*.05*F*8.);",
  "pc+=uAcc*pow(1.-ndv,2.5)*1.4*smoothstep(-.2,.8,dot(N,normalize(vec3(.7,-.45,-.3))));",
  "if(abs(dl)>1e-4){float ts=dot(C-P,n)/dl;if(ts>0.){pc*=1.-.88*ringD(length(P+L*ts-C));}}",
  "col=pc;}",
  /* ring */
  "float dn=dot(rd,n);if(abs(dn)>1e-4){float tr=dot(C-ro,n)/dn;if(tr>0.&&(tp<0.||tr<tp)){vec3 rq=ro+rd*tr;float rr=length(rq-C);float rden=ringD(rr);",
  "if(rden>0.){vec3 oc=rq-C;float b=dot(oc,L);float qq=dot(oc,oc)-1.;float sh=1.;if(b<0.){sh=1.-smoothstep(-.03,.05,b*b-qq);}",
  "float ang=atan(dot(oc,e2),dot(oc,e1));float spokes=.9+.1*sin(ang*7.+uOrb*.4+rr*9.);",
  "vec3 rc=mix(vec3(.62,.56,.5),uAcc,.3)*(.22+.62*abs(dl))*sh*spokes+uAcc*.03;",
  "col=mix(col,rc,rden*.7);}}}",
  /* moons with fading orbit trails */
  "for(int i=0;i<5;i++){float fi=float(i);if(fi>=uN)break;",
  "float inc=(fi-1.)*.13;vec3 nm=normalize(n*cos(inc)+e2*sin(inc));vec3 m1=normalize(cross(nm,vec3(0.,0.,1.)));vec3 m2=cross(nm,m1);",
  "float ri=2.75+fi*.34;float a=uOrb*(1.4/(1.+fi*.45))+fi*2.1;vec3 Pm=C+ri*(cos(a)*m1+sin(a)*m2);",
  "float dm=dot(rd,nm);if(abs(dm)>1e-4){float to=dot(C-ro,nm)/dm;if(to>0.&&(tp<0.||to<tp)){vec3 po=ro+rd*to-C;float ro2=length(po);",
  "float pa=atan(dot(po,m2),dot(po,m1));float lag=mod(a-pa,6.2832);float ln=smoothstep(.02,0.,abs(ro2-ri));",
  "col+=mix(uAcc,vec3(1.,.92,.82),.35)*ln*(.05+.7*exp(-lag*1.6));}}",
  "vec3 tm=Pm-ro;float al=dot(tm,rd);float dp=length(tm-rd*al);",
  "if(!(tp>0.&&tp<al)){col+=uAcc*(.35*exp(-dp*26.)+.0012/(dp*dp+.0012)*.1);",
  "float th=sph(ro,rd,Pm,.055);if(th>0.){vec3 Nm=normalize(ro+rd*th-Pm);col=vec3(.7,.66,.62)*pow(max(dot(Nm,L),0.),1.5)+uAcc*.9*pow(1.-max(dot(Nm,-rd),0.),2.5);}}}",
  "col=1.-exp(-col*1.25);",
  "col*=1.-.32*dot(uv,uv);",
  "col+=(h2(gl_FragCoord.xy+fract(uT*7.))-.5)*.014;",
  "gl_FragColor=vec4(col,1.);}",
].join("\\n");

function mountObsidianOrbit(canvas/*: HTMLCanvasElement*/, o/*: OrbitOptions*/)/*: () => void*/ {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = canvas.parentElement;
  const flat = () => {
    if (root) root.classList.add("oo-flat");
    return () => {
      if (root) root.classList.remove("oo-flat");
    };
  };
  const context = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!context) return flat();
  const gl = context;
  function shader(type/*: number*/, src/*: string*/) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }
  const vs = shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}");
  const fs = shader(gl.FRAGMENT_SHADER, OO_FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return flat();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return flat();
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (name/*: string*/) => gl.getUniformLocation(prog, name);
  const uRes = U("uRes"), uT = U("uT"), uOrb = U("uOrb"), uPtr = U("uPtr"), uFar = U("uFar");
  const acc = hexRgb(o.accent).map((c) => c / 255);
  gl.uniform3f(U("uAcc"), acc[0], acc[1], acc[2]);
  gl.uniform1f(U("uTilt"), (Math.min(85, Math.max(20, o.tilt)) * Math.PI) / 180);
  gl.uniform1f(U("uDust"), Math.max(0, Math.min(1, o.density)));
  gl.uniform1f(U("uN"), Math.max(1, Math.min(5, Math.round(o.satellites))));

  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;
  let px = 0;
  let py = 0;
  let raf = 0;
  let last = 0;
  let time = 2.5;
  let onScreen = true;

  function draw() {
    gl.uniform1f(uT, time);
    gl.uniform1f(uOrb, time * o.speed);
    gl.uniform2f(uPtr, px, py);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now/*: number*/) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    const ease = Math.min(1, dt * 2.5);
    px += ((pointer.active ? pointer.x / w - 0.5 : 0) - px) * ease;
    py += ((pointer.active ? pointer.y / h - 0.5 : 0) - py) * ease;
    draw();
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    // On tall screens, step the system back so the rings stay inside the frame.
    gl.uniform1f(uFar, Math.max(1, 1.45 / (w / h)));
    draw();
  }
  function move(e/*: PointerEvent*/) {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  }
  function leave() {
    pointer.active = false;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
  resize();
  play();
  return () => {
    pause();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerdown", move);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("pointercancel", leave);
  };
}`;


function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Background layers that depend on the accent colour. */
export function obsidianBackdrop(accent: string): string {
  const [r, g, b] = hexRgb(accent);
  return `radial-gradient(60% 50% at 50% 40%, rgba(${r},${g},${b},0.2), transparent 70%), radial-gradient(45% 40% at 12% 88%, rgba(48,66,84,0.32), transparent 70%), radial-gradient(40% 35% at 90% 8%, rgba(150,58,22,0.2), transparent 70%)`;
}

export const entry: LibraryEntry = {
  key: "obsidian-orbit",
  name: "Obsidian orbit",
  group: "background",
  summary: "A cinematic dark hero: a ray-traced volcanic-glass planet with a dust ring, cast shadows and moons trailing light, under an animated headline.",
  description:
    "Obsidian orbit is a complete hero section built around a planet rendered for real. Every pixel is ray-traced in a WebGL shader: a sphere of volcanic glass with flow bands in its surface, sharp studio reflections, a thin rainbow sheen at the edges the way real obsidian catches light, and a coloured rim light from behind.\n\nThe ring is a disc of dust with a Cassini-style gap and fine banding. The planet casts its shadow across the ring and the ring casts its stripes back onto the planet, so the two read as one lit object. Up to five moons circle on tilted orbits, each trailing a fading streak of light, and pass behind the planet correctly. A faint nebula, twinkling stars and drifting dust sit behind it, and the whole system leans toward the pointer.\n\nThe headline arrives word by word out of a soft blur, then an accent rule and the subline. The copy is real HTML, the shader is one small file with no dependencies, and without WebGL a still CSS planet takes its place.",
  controls,
  generate(values) {
    const accent = color(values, "accent", "#ff8a3d");
    const speed = num(values, "speed", 0.6);
    const density = num(values, "density", 0.5);
    const tilt = num(values, "tilt", 68);
    const sats = Math.round(num(values, "satellites", 3));
    const headline = str(values, "headline", "Gravity, refined.");
    const subline = str(values, "subline", "A cinematic hero for products that pull attention.");
    const words = headline.split(/\s+/).filter(Boolean);

    const react = `"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";

export interface ObsidianOrbitProps {
  accent?: string;
  /** Orbit speed multiplier. 0 holds the system still. */
  speed?: number;
  /** 0 – 1: amount of drifting dust. */
  density?: number;
  /** Orbit tilt in degrees away from face-on. */
  tilt?: number;
  /** 1 – 5 */
  satellites?: number;
  headline?: string;
  subline?: string;
  /** Calls to action, rendered under the subline. */
  children?: ReactNode;
  className?: string;
}

interface OrbitOptions {
  accent: string;
  speed: number;
  density: number;
  tilt: number;
  satellites: number;
}

const CSS = ${lit(OBSIDIAN_CSS)};

${toTs(ENGINE)}

function backdrop(accent: string): string {
  const [r, g, b] = hexRgb(accent);
  return (
    "radial-gradient(60% 50% at 50% 40%, rgba(" + r + "," + g + "," + b + ",0.2), transparent 70%), " +
    "radial-gradient(45% 40% at 12% 88%, rgba(48,66,84,0.32), transparent 70%), " +
    "radial-gradient(40% 35% at 90% 8%, rgba(150,58,22,0.2), transparent 70%)"
  );
}

export function ObsidianOrbit({
  accent = "${accent}",
  speed = ${n(speed)},
  density = ${n(density)},
  tilt = ${n(tilt)},
  satellites = ${sats},
  headline = ${lit(headline)},
  subline = ${lit(subline)},
  children,
  className,
}: ObsidianOrbitProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountObsidianOrbit(canvas, { accent, speed, density, tilt, satellites });
  }, [accent, speed, density, tilt, satellites]);

  const words = headline.split(/\\s+/).filter(Boolean);

  return (
    <section className={"oo-root " + (className ?? "")} style={{ minHeight: 520, backgroundImage: backdrop(accent) }}>
      <style>{CSS}</style>
      <canvas ref={ref} className="oo-canvas" aria-hidden="true" />
      <div className="oo-fade" aria-hidden="true" />
      <div className="oo-copy">
        <h1 key={headline} className="oo-title">
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="oo-word" style={{ animationDelay: i * 90 + "ms" }}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>
        <div className="oo-line" aria-hidden="true" style={{ background: "linear-gradient(90deg, transparent, " + accent + ", transparent)" }} />
        {subline ? <p className="oo-sub">{subline}</p> : null}
        {children ? <div className="oo-actions">{children}</div> : null}
      </div>
    </section>
  );
}
`;

    const wordHtml = words.map((word, i) => `<span class="oo-word" style="animation-delay:${i * 90}ms">${html(word)}</span>`).join(" ");
    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${html(headline || "Obsidian orbit")}</title>
<style>
  html, body { margin: 0; height: 100%; background: #070504; font-family: system-ui, sans-serif; }
  .oo-root { height: 100%; min-height: 520px; background-image: ${obsidianBackdrop(accent)}; }
${OBSIDIAN_CSS}
</style>
</head>
<body>
<section class="oo-root">
  <canvas class="oo-canvas" aria-hidden="true"></canvas>
  <div class="oo-fade" aria-hidden="true"></div>
  <div class="oo-copy">
    <h1 class="oo-title">${wordHtml}</h1>
    <div class="oo-line" aria-hidden="true" style="background: linear-gradient(90deg, transparent, ${accent}, transparent)"></div>
    ${subline ? `<p class="oo-sub">${html(subline)}</p>` : ""}
  </div>
</section>
<script>
(() => {
${toJs(ENGINE)}
mountObsidianOrbit(document.querySelector(".oo-canvas"), {
  accent: "${accent}", speed: ${n(speed)}, density: ${n(density)}, tilt: ${n(tilt)}, satellites: ${sats},
});
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy obsidian-orbit.tsx into your components folder.",
    "Render <ObsidianOrbit /> as the first section of the page and give it a height, for example h-[100svh].",
    "Pass your buttons as children; they render under the subline.",
  ],
  usage: `<ObsidianOrbit className="h-[100svh]" headline="Gravity, refined." accent="#ff8a3d">
  <a href="/start">Start building</a>
</ObsidianOrbit>`,
  accessibility:
    "The headline is a real <h1> and the subline a paragraph, so screen readers and search engines read the copy normally; the canvas, the fade and the accent rule are aria-hidden. With prefers-reduced-motion the orbit renders one composed still frame, parallax is off and the text appears without its blur-in animation. The animation loop pauses off screen and in hidden tabs.",
  browserNotes:
    "WebGL 1 for the planet (falls back to a still CSS planet), CSS container query units (cqw/cqh) for type that scales with the hero, and background-clip: text. Supported in current Chrome, Edge, Firefox and Safari 16+. The section needs an explicit height because it uses size containment. The shader renders at up to 1.5x device pixel ratio and pauses off screen.",
  tags: ["hero", "planet", "orbit", "webgl", "shader", "3d", "cinematic", "dark", "headline"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "dark",
  featured: true,
};
