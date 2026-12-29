"use client";

import { Fragment, useEffect, useRef } from "react";
import type { PreviewProps } from "../preview-registry";
import { OBSIDIAN_CSS, obsidianBackdrop } from "../entries/obsidian-orbit";
import { color, num, str } from "./_runtime";

// <engine> Generated from entries/obsidian-orbit.ts (ENGINE): edit it there, then re-sync.
interface OrbitOptions {
  accent: string;
  speed: number;
  density: number;
  tilt: number;
  satellites: number;
}
function hexRgb(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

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
].join("\n");

function mountObsidianOrbit(canvas: HTMLCanvasElement, o: OrbitOptions): () => void {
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
  function shader(type: number, src: string) {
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
  const U = (name: string) => gl.getUniformLocation(prog, name);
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
  function tick(now: number) {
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
  function move(e: PointerEvent) {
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
}
// </engine>

export default function Preview({ values, mode }: PreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const accent = color(values, "accent", "#ff8a3d");
  const speed = num(values, "speed", 0.6);
  const density = num(values, "density", 0.5);
  const tilt = num(values, "tilt", 68);
  const satellites = Math.round(num(values, "satellites", 3));
  const headline = str(values, "headline", "Gravity, refined.");
  const subline = str(values, "subline", "A cinematic hero for products that pull attention.");
  const words = headline.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return mountObsidianOrbit(canvas, { accent, speed, density, tilt, satellites });
  }, [accent, speed, density, tilt, satellites]);

  return (
    <div className="oo-root font-display" style={{ position: "absolute", inset: 0, backgroundImage: obsidianBackdrop(accent) }}>
      <style href="dl-obsidian-orbit" precedence="medium">
        {OBSIDIAN_CSS}
      </style>
      <canvas ref={ref} className="oo-canvas" aria-hidden="true" />
      <div className="oo-fade" aria-hidden="true" />
      <div className="oo-copy">
        <p key={headline} className="oo-title">
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="oo-word" style={{ animationDelay: `${i * 90}ms` }}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
        <div className="oo-line" aria-hidden="true" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
        {subline ? <p className="oo-sub font-sans">{subline}</p> : null}
      </div>
      {mode === "stage" ? <p className="pointer-events-none absolute bottom-3 left-4 z-10 m-0 font-sans text-xs text-[#8a7a6c]">Move the pointer to tilt the system</p> : null}
    </div>
  );
}
