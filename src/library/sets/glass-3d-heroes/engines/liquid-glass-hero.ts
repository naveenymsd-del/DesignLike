/**
 * Liquid glass: a product hero for an AI model. A ray-marched glass ring (WebGL,
 * with the Blender-rendered loop as the fallback) slowly melts and re-forms on a
 * charcoal sweep on the right, refracting the studio with colour dispersion; the headline rises in on the left. The film leans away from the
 * pointer while the copy leans towards it, so the glass feels like it floats
 * behind the page. The primary button is magnetic and catches a light sweep.
 */
import { alpha, ARROW, type ParallaxLayer, baseCss, esc, FONTS, magnetic, motionButton, motionToggle, onColor, pointerParallax, prefersReducedMotion, riseWords, videoTag, wireMedia } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  body: string;
  cta: string;
  accent: string;
  parallax: number;
  assetBase: string;
  card: boolean;
  embedded: boolean;
}

const R = ".dl-lq";
const CSS = `${baseCss(R, "64% 50%", "66% 50%")}
${R}{--bg:#0b0b0c;--ink:#f3f1ec;--mute:rgba(243,241,236,.74);--glass:rgba(255,255,255,.06);--glassLine:rgba(255,255,255,.16);
  --paint:radial-gradient(38% 46% at 70% 48%,rgba(116,214,206,.28),transparent 70%),radial-gradient(30% 36% at 78% 40%,rgba(255,170,96,.26),transparent 70%),radial-gradient(90% 90% at 70% 50%,#1b1b1e,#0b0b0c 70%);
  --scrim:linear-gradient(90deg,rgba(9,9,10,.86) 0%,rgba(9,9,10,.62) 30%,rgba(9,9,10,0) 56%),linear-gradient(180deg,rgba(9,9,10,.55),transparent 20%,transparent 78%,rgba(9,9,10,.7))}
${R} .x-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
${R} .lq-nav{position:absolute;z-index:6;left:0;right:0;top:0;display:flex;align-items:center;gap:28px;padding:clamp(18px,2.6cqi,30px) clamp(20px,4.4cqi,64px)}
${R} .lq-brand{display:inline-flex;align-items:center;gap:10px;font:650 16px/1 ${FONTS.display};letter-spacing:-.02em}
${R} .lq-brand svg{width:24px;height:24px}
${R} .lq-links{display:flex;gap:26px;margin-left:auto;font:450 14px/1 ${FONTS.sans};color:var(--mute)}
${R} .lq-links a{position:relative;padding:8px 0;transition:color .3s}
${R} .lq-links a::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:1px;background:var(--acc);transform:scaleX(0);transform-origin:right;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
${R} .lq-links a:hover{color:var(--ink)}${R} .lq-links a:hover::after{transform:none;transform-origin:left}
${R} .lq-nav .x-btn{min-height:40px;padding:0 16px;font-size:13.5px}
${R} .lq-copy{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);top:50%;transform:translateY(-46%);width:min(50cqi,640px);will-change:transform}
${R} .lq-chip{display:inline-flex;align-items:center;gap:10px;margin:0 0 clamp(18px,3cqh,28px);padding:7px 14px 7px 10px;border-radius:999px;border:1px solid var(--glassLine);background:var(--glass);font:500 13px/1 ${FONTS.sans};color:var(--mute);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
${R} .lq-chip i{width:8px;height:8px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 4px var(--accS);animation:lq-pulse 2.4s ease-in-out infinite}
@keyframes lq-pulse{50%{box-shadow:0 0 0 7px transparent}}
${R}.is-paused .lq-chip i{animation:none}
${R} .lq-h{margin:0;font:640 clamp(44px,min(6.4cqi,11.5cqh),104px)/.98 ${FONTS.display};letter-spacing:-.045em;text-wrap:balance}
${R} .lq-h em{font-style:normal;background:linear-gradient(100deg,#fff 10%,#ffd2a8 40%,#9fe6dc 70%,#fff 95%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lq-sheen 7s ease-in-out infinite}
@keyframes lq-sheen{50%{background-position:100% 0}}
${R}.is-paused .lq-h em,${R}.still .lq-h em{animation:none}
${R} .lq-p{margin:clamp(16px,2.6cqh,24px) 0 0;max-width:44ch;font:400 clamp(15px,1.25cqi,18px)/1.55 ${FONTS.sans};color:var(--mute)}
${R} .lq-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,3.6cqh,34px)}
${R} .lq-specs{position:absolute;z-index:5;left:clamp(20px,4.4cqi,64px);bottom:clamp(18px,3.4cqh,34px);display:flex;gap:clamp(22px,3.6cqi,52px);margin:0;padding:0}
${R} .lq-specs div{display:flex;flex-direction:column;gap:6px;padding-left:14px;border-left:1px solid var(--glassLine)}
${R} .lq-specs dt{font:450 12px/1 ${FONTS.sans};color:var(--mute)}
${R} .lq-specs dd{margin:0;font:600 17px/1.1 ${FONTS.display};letter-spacing:-.01em}
${R} .lq-note{position:absolute;z-index:5;right:clamp(16px,3cqi,40px);top:calc(clamp(18px,2.6cqi,30px) + 58px);font:450 11.5px/1 ${FONTS.sans};color:rgba(243,241,236,.6)}
@container (max-width:760px){
  ${R} .x-fb,${R} .x-scrim{--scrim:linear-gradient(180deg,rgba(9,9,10,.5) 0%,rgba(9,9,10,0) 16%,rgba(9,9,10,0) 34%,rgba(9,9,10,.8) 56%,rgba(9,9,10,.96) 100%)}
  ${R} .lq-links,${R} .lq-note{display:none}
  ${R} .lq-nav .x-btn{margin-left:auto}
  ${R} .lq-copy{top:auto;bottom:clamp(84px,13cqh,120px);transform:none;right:clamp(20px,4.4cqi,64px);width:auto}
  ${R} .lq-h{font-size:min(12cqi,64px)}
  ${R} .lq-ctas .x-btn{flex:1 1 auto;justify-content:center}
  ${R} .lq-specs{gap:18px;right:auto;bottom:clamp(16px,3cqh,28px)}
  ${R} .lq-specs div:nth-child(3){display:none}
  ${R} .x-motion span{display:none}${R} .x-motion{padding:0 11px}
}
@container (max-width:420px){${R} .lq-specs{display:none}${R} .lq-copy{bottom:clamp(70px,10cqh,96px)}}
`;

function headline(text: string): string {
  // The last two words get the iridescent sheen.
  const words = String(text).split(/\s+/).filter(Boolean);
  const cut = Math.max(0, words.length - 2);
  const a = words.slice(0, cut).join(" ");
  const b = words.slice(cut).join(" ");
  return `${a ? riseWords(a, 0.25, 0.07) + " " : ""}<em>${riseWords(b, 0.25 + cut * 0.07, 0.07)}</em>`;
}

/** Ray-marched liquid glass: SDF ring with breathing tube and merging droplets, refraction with dispersion, thin-film sheen. */
const GLASS_FRAG = `precision highp float;
uniform vec2 uRes;uniform float uT;uniform vec2 uShift;uniform float uDist;uniform vec2 uPtr;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 tumble(vec3 p){p.yz=r2(1.05+.12*sin(uT*.31)+uPtr.y*.25)*p.yz;p.xz=r2(uT*.22+uPtr.x*.4)*p.xz;p.xy=r2(.35)*p.xy;return p;}
float map(vec3 p){p=tumble(p);
float ang=atan(p.z,p.x);
float tube=.34+.075*sin(ang*3.+uT*.9)+.045*sin(ang*5.-uT*1.3);
float d=length(vec2(length(p.xz)-1.,p.y))-tube;
d+=.018*sin(p.x*6.+uT)*sin(p.y*7.-uT*.8)*sin(p.z*5.+uT*.6);
for(int i=0;i<2;i++){float fi=float(i);float a=uT*.45+fi*3.1416;float rr=1.+.32*sin(uT*.6+fi*2.);
vec3 c=vec3(cos(a)*rr,.42*sin(uT*.7+fi*1.7),sin(a)*rr);d=smin(d,length(p-c)-.15,.32);}
return d;}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 env(vec3 d){
vec3 c=mix(vec3(.03,.03,.034),vec3(.2,.2,.22),smoothstep(-.35,.8,d.y));
c+=vec3(1.,.97,.92)*3.*smoothstep(.7,.95,dot(d,normalize(vec3(-.45,.78,.42))));
c+=vec3(.42,.95,.88)*1.9*exp(-pow((d.x-.8)*4.5,2.))*smoothstep(-.45,.45,d.y);
c+=vec3(1.,.6,.3)*1.6*exp(-pow((d.x+.85)*4.,2.))*smoothstep(-.3,.55,d.y);
c+=vec3(.9,.92,1.)*.5*exp(-pow((d.y-.98)*9.,2.));
return c;}
vec3 floorCol(vec3 ro,vec3 rd,float t){vec3 p=ro+rd*t;
float r=length(p.xz-vec2(0.,0.));
vec3 c=vec3(.045,.045,.05)*(1.-smoothstep(0.,9.,length(p.xz)));
float sh=smoothstep(2.3,.2,length(p.xz*vec2(.85,1.3)));c*=1.-.65*sh;
float ca=sin(p.x*3.1+uT*.7)*sin(p.z*2.7-uT*.5);
c+=vec3(.3,.85,.8)*.16*smoothstep(1.8,.3,length((p.xz-vec2(.35,.1))*vec2(1.,1.6)))*(.75+.25*ca);
c+=vec3(1.,.6,.3)*.12*smoothstep(1.5,.2,length((p.xz-vec2(-.45,-.1))*vec2(1.,1.7)))*(.75-.25*ca);
return c;}
void main(){
vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
vec3 ro=vec3(uShift.x,uShift.y-.05,uDist);
vec3 rd=normalize(vec3(uv,-1.8));rd.yz=r2(.03)*rd.yz;
vec3 bg=vec3(.03,.03,.034)+vec3(.05,.05,.056)*smoothstep(1.1,0.,length(uv-vec2(-uShift.x*.38,0.)));
if(rd.y<0.){float tf=-1.5/rd.y;vec3 fc=floorCol(ro,rd,tf);bg=mix(fc,bg,smoothstep(0.,-.02,rd.y)*0.+smoothstep(14.,30.,tf));}
vec3 col=bg;
vec3 oc=ro;float b=dot(oc,rd);float h=b*b-dot(oc,oc)+5.2;
if(h>0.){float t=max(0.,-b-sqrt(h));float tmax=-b+sqrt(h);float d;bool hit=false;
for(int i=0;i<90;i++){d=map(ro+rd*t);if(d<.001){hit=true;break;}t+=d*.9;if(t>tmax)break;}
if(hit){vec3 p=ro+rd*t;vec3 n=nrm(p);float ndv=clamp(dot(n,-rd),0.,1.);
float F=.04+.96*pow(1.-ndv,5.);
vec3 refl=env(reflect(rd,n));
vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+ndv*1.8+uT*.03));
vec3 ri=refract(rd,n,1./1.45);vec3 q=p-n*.02;float tt=0.;
for(int i=0;i<40;i++){float di=-map(q+ri*tt);if(di<.001)break;tt+=max(di,.01);}
vec3 pe=q+ri*tt;vec3 ne=-nrm(pe);
vec3 er=refract(ri,ne,1.44);vec3 eg=refract(ri,ne,1.465);vec3 eb=refract(ri,ne,1.49);
if(dot(er,er)<.01)er=reflect(ri,ne);if(dot(eg,eg)<.01)eg=reflect(ri,ne);if(dot(eb,eb)<.01)eb=reflect(ri,ne);
vec3 tr=vec3(env(er).r,env(eg).g,env(eb).b);
tr*=exp(-tt*vec3(.1,.04,.06));tr+=vec3(.02,.03,.03);
col=mix(tr,refl*mix(vec3(1.),film*1.5,.55),F);
col+=vec3(1.,.97,.92)*pow(max(dot(reflect(rd,n),normalize(vec3(-.45,.78,.42))),0.),220.)*2.;}}
col=1.-exp(-col*1.15);
col=pow(col,vec3(.92));
col*=1.-.25*dot(uv,uv);
col+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
gl_FragColor=vec4(col,1.);}`;

/** Mounts the WebGL glass into the stage. Returns null when WebGL is unavailable, so the video loop stays. */
function mountGlass(stage: HTMLElement, still: boolean, paused: () => boolean): (() => void) | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const x = gl.createShader(type);
    if (!x) return null;
    gl.shaderSource(x, src);
    gl.compileShader(x);
    return gl.getShaderParameter(x, gl.COMPILE_STATUS) ? x : null;
  };
  const vs = sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
  const fs = sh(gl.FRAGMENT_SHADER, GLASS_FRAG);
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
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uT = gl.getUniformLocation(prog, "uT");
  const uShift = gl.getUniformLocation(prog, "uShift");
  const uDist = gl.getUniformLocation(prog, "uDist");
  const uPtr = gl.getUniformLocation(prog, "uPtr");
  stage.prepend(canvas);
  let time = 6;
  let last = 0;
  let raf = 0;
  let onScreen = true;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const draw = () => {
    gl.uniform1f(uT, time);
    gl.uniform2f(uPtr, ptr.x, ptr.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    const k = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    // Wide screens: the ring sits right of the copy. Narrow screens: above it, a little further away.
    const narrow = w / h < 0.95;
    const dist = narrow ? 12 : 8.2;
    gl.uniform2f(uShift, narrow ? 0 : -Math.min(0.46, 0.235 * (w / h)) * dist / 1.8, narrow ? -0.15 * dist / 1.8 : 0);
    gl.uniform1f(uDist, dist);
    draw();
  };
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3);
    ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3);
    draw();
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    const run = !still && onScreen && !document.hidden && !paused();
    if (run && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const move = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    ptr.ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
  };
  const host = stage.parentElement ?? stage;
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([en]) => {
    onScreen = en.isIntersecting;
    sync();
  });
  io.observe(canvas);
  const mo = new MutationObserver(sync);
  mo.observe(host, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", sync);
  if (!still) host.addEventListener("pointermove", move);
  resize();
  sync();
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    document.removeEventListener("visibilitychange", sync);
    host.removeEventListener("pointermove", move);
    canvas.remove();
  };
}

export function markup(o: Opts): string {
  const acc = o.accent;
  return `<div class="dl-lq" data-fb style="--acc:${acc};--onAcc:${onColor(acc)};--accG:${alpha(acc, 0.5)};--accS:${alpha(acc, 0.22)};--focus:#9fe6dc">
<style>${CSS}</style>
<div class="x-fb" aria-hidden="true"></div>
<div class="x-stage">${videoTag(o.assetBase, "liquid-glass", false, "", "")}</div>
<div class="x-scrim" aria-hidden="true"></div>
<header class="lq-nav x-fade" style="--d:.1s">
<a class="lq-brand" href="#" aria-label="${esc(o.brand)} home"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9.5" ry="6.2" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="4.2" ry="2.4" transform="rotate(-24 12 12)" fill="none" stroke="${acc}" stroke-width="1.6"/></svg>${esc(o.brand)}</a>
<nav class="lq-links" aria-label="Primary"><a href="#">Model</a><a href="#">Research</a><a href="#">Pricing</a><a href="#">Docs</a></nav>
<a class="x-btn x-sec" href="#">Sign in</a>
</header>
<div class="lq-copy">
<p class="lq-chip x-fade" style="--d:.15s"><i aria-hidden="true"></i>Private beta, version 2</p>
<h1 class="lq-h">${headline(o.headline)}</h1>
<p class="lq-p x-fade" style="--d:.75s">${esc(o.body)}</p>
<div class="lq-ctas x-fade" style="--d:.9s"><a class="x-btn x-pri" href="#" data-magnet>${esc(o.cta)}${ARROW}</a><a class="x-btn x-sec" href="#">Read the model card</a></div>
</div>
<dl class="lq-specs x-fade" style="--d:1.1s">
<div><dt>First token</dt><dd>38 ms</dd></div>
<div><dt>Context</dt><dd>1M tokens</dd></div>
<div><dt>Runs on</dt><dd>Laptop or cloud</dd></div>
</dl>
<p class="lq-note x-fade" style="--d:1.2s">Sample product, sample figures</p>
${motionButton("x-motion x-fade")}
</div>`;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-lq");
  if (!el) return () => {};
  const reduced = prefersReducedMotion();
  if (reduced) el.classList.add("still");
  const stage = el.querySelector<HTMLElement>(".x-stage");
  // Real-time glass when WebGL is available; the rendered video loop otherwise.
  const offGlass = stage ? mountGlass(stage, reduced, () => el.classList.contains("is-paused")) : null;
  if (offGlass) stage?.querySelector("video")?.remove();
  const offMedia = wireMedia(el, reduced);
  const offs: (() => void)[] = [offMedia];
  if (offGlass) offs.push(offGlass);
  const copy = el.querySelector<HTMLElement>(".lq-copy");
  let offPar: () => void = () => {};
  const startParallax = () => {
    offPar();
    offPar = () => {};
    if (reduced || o.parallax <= 0 || el.classList.contains("is-paused")) return;
    const layers: ParallaxLayer[] = [];
    if (stage) layers.push({ el: stage, depth: -16, tilt: 0.8 });
    if (copy && !o.card) layers.push({ el: copy, depth: 5 });
    offPar = pointerParallax(el, layers, o.parallax, o.card);
  };
  startParallax();
  offs.push(motionToggle(el, startParallax));
  const btn = el.querySelector<HTMLElement>("[data-magnet]");
  if (btn && !reduced) offs.push(magnetic(btn, 10));
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  return () => {
    cancelAnimationFrame(enter);
    offPar();
    offs.forEach((f) => f());
  };
}
