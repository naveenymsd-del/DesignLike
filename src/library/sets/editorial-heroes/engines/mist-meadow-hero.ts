/**
 * Mist meadow: a misty macro hero. A fern-and-moss floor painted at macro
 * depth of field, drifting green fog rendered in a shader, a few translucent
 * glass pebbles that bob in the haze, and a giant gradient headline sinking
 * into the fog at the bottom edge.
 */
import type * as T from "three";
import { addGrain, alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, seeded, spring } from "./_kit";
import { createView, disposeTree, paintTexture, skyEnvironment, type ThreeNS } from "./_kit3d";

export interface Opts {
  headline: string;
  tagline: string;
  brand: string;
  fog: string;
  glow: string;
  density: number;
  motion: number;
  featured: boolean;
  card: boolean;
}

const R = ".dl-mm";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:var(--ink);font-family:${FONTS.sans};background:linear-gradient(180deg,var(--top) 0%,var(--fog) 55%,var(--floor) 100%);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} .mm-gl{position:absolute;inset:0;z-index:1}
${R} .mm-ui{position:absolute;inset:0;z-index:3;pointer-events:none;padding:clamp(18px,2.8cqi,36px) clamp(18px,3.6cqi,48px)}
${R} .mm-ui a,${R} .mm-ui button{pointer-events:auto}
${R} .mm-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}
${R} .mm-brand{display:inline-flex;align-items:center;gap:9px;color:var(--ink);text-decoration:none;font:600 16px/1 ${FONTS.sans};letter-spacing:-.02em}
${R} .mm-brand svg{width:20px;height:20px}
${R} .mm-links{display:flex;gap:6px;padding:5px;border-radius:999px;background:rgba(255,255,255,.28);border:1px solid rgba(255,255,255,.4);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
${R} .mm-links a{padding:8px 14px;border-radius:999px;color:var(--ink);text-decoration:none;font-size:13.5px;transition:background .25s,color .25s}
${R} .mm-links a:hover{background:rgba(255,255,255,.5)}
${R} .mm-pill{justify-self:end;display:inline-flex;align-items:center;gap:10px;padding:11px 12px 11px 18px;border-radius:999px;background:#f4f8ef;color:#13231a;text-decoration:none;font:600 14px/1 ${FONTS.sans};box-shadow:0 8px 30px -10px rgba(0,0,0,.45);transition:transform .35s cubic-bezier(.2,.9,.2,1.5)}
${R} .mm-pill i{width:22px;height:22px;border-radius:50%;background:var(--glow);display:grid;place-items:center}
${R} .mm-pill i::after{content:"";width:6px;height:6px;border-top:1.5px solid #13231a;border-right:1.5px solid #13231a;transform:translateX(-1px) rotate(45deg)}
${R} .mm-pill:hover{transform:translateY(-2px) scale(1.02)}
${R} .mm-intro{position:absolute;left:clamp(18px,3.6cqi,48px);top:clamp(96px,17cqh,150px);max-width:min(330px,34cqi);margin:0;font-size:clamp(14px,1.15cqi,16px);line-height:1.55;color:var(--ink)}
${R} .mm-intro b{display:block;margin-bottom:10px;font:500 11.5px/1 ${FONTS.mono};color:var(--ink2)}
${R} .mm-feat{position:absolute;right:clamp(18px,3.6cqi,48px);top:clamp(96px,17cqh,150px);text-align:right;margin:0}
${R} .mm-feat small{display:block;font:500 11.5px/1 ${FONTS.mono};color:var(--ink2);margin-bottom:14px}
${R} .mm-feat ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:flex-end;gap:12px;color:var(--ink)}
${R} .mm-w1{font:italic 400 19px/1 ${FONTS.serif}}
${R} .mm-w2{font:700 12px/1 ${FONTS.sans};letter-spacing:.28em}
${R} .mm-w3{font:500 16px/1 ${FONTS.didone};letter-spacing:-.01em}
${R} .mm-w4{font:800 15px/1 ${FONTS.condensed};letter-spacing:.04em;text-transform:lowercase}
${R} .mm-w5{font:300 15px/1 ${FONTS.thin};letter-spacing:.12em}
${R} .mm-head{position:absolute;left:0;right:0;bottom:-.17em;margin:0;text-align:center;font:600 clamp(80px,17.4cqi,300px)/.86 ${FONTS.sans};letter-spacing:-.065em;white-space:nowrap;color:transparent;background:linear-gradient(100deg,var(--hl1) 0%,var(--hl2) 30%,#ffffff 48%,var(--hl2) 62%,var(--hl1) 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;animation:mm-sheen 14s ease-in-out infinite;filter:drop-shadow(0 10px 40px rgba(0,30,10,.18));z-index:2}
@keyframes mm-sheen{0%,100%{background-position:0% 0}50%{background-position:100% 0}}
${R} .mm-head span{display:inline-block;transform:translateY(40%);opacity:0;filter:blur(18px);transition:transform 1.6s cubic-bezier(.2,.85,.15,1),opacity 1.2s ease,filter 1.4s ease}
${R}.is-in .mm-head span{transform:none;opacity:1;filter:none}
${R} .mm-fogfront{position:absolute;left:-10%;right:-10%;bottom:-8%;height:42%;z-index:2;pointer-events:none}
${R} .mm-fogfront i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,var(--mist) 0%,transparent 100%);filter:blur(18px);animation:mm-drift var(--d,40s) ease-in-out infinite alternate}
@keyframes mm-drift{from{transform:translateX(-6%) scale(1)}to{transform:translateX(6%) scale(1.12)}}
${R} .mm-fade{opacity:0;transform:translateY(8px);transition:opacity 1s ease,transform 1.1s cubic-bezier(.2,.9,.2,1)}
${R}.is-in .mm-fade{opacity:1;transform:none}
${R}.is-in .mm-d1{transition-delay:.4s}${R}.is-in .mm-d2{transition-delay:1.1s}${R}.is-in .mm-d3{transition-delay:1.3s}
${R}.still .mm-fade,${R}.still .mm-head span{transition:none!important;opacity:1;transform:none;filter:none}
${R}.still .mm-head,${R}.still .mm-fogfront i{animation:none}
${R} :focus-visible{outline:2px solid var(--ink);outline-offset:3px}
@container (max-width:760px){
  ${R} .mm-nav{grid-template-columns:1fr auto}
  ${R} .mm-links{display:none}
  ${R} .mm-intro{max-width:none;right:clamp(18px,3.6cqi,48px)}
  ${R} .mm-feat{top:auto;right:auto;left:clamp(18px,3.6cqi,48px);bottom:24cqi;text-align:left}
  ${R} .mm-feat ul{flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px 16px}
  ${R} .mm-head{font-size:16cqi}
}
@media (prefers-reduced-motion: reduce){${R} .mm-head,${R} .mm-fogfront i{animation:none}}
`;

function palette(o: Opts) {
  return {
    fog: o.fog,
    top: mixHex(o.fog, "#eef5ea", 0.35),
    floor: mixHex(o.fog, "#04140a", 0.7),
    mist: alpha(mixHex(o.fog, "#f4faf0", 0.55), 0.85),
    hl1: mixHex(o.glow, "#ffffff", 0.15),
    hl2: mixHex(o.fog, "#ffffff", 0.72),
    glow: o.glow,
    ink: mixHex(o.fog, "#06120a", 0.86),
    ink2: mixHex(o.fog, "#06120a", 0.7),
  };
}

export function markup(o: Opts): string {
  const p = palette(o);
  const rnd = seeded(12);
  let blobs = "";
  for (let i = 0; i < 7; i++) {
    blobs += `<i style="left:${(i * 15 - 5 + rnd() * 6).toFixed(1)}%;bottom:${(rnd() * 30 - 12).toFixed(1)}%;width:${(30 + rnd() * 22).toFixed(1)}%;height:${(60 + rnd() * 50).toFixed(1)}%;--d:${(26 + rnd() * 24).toFixed(1)}s;animation-delay:-${(rnd() * 20).toFixed(1)}s;opacity:${(0.35 + o.density * 0.5).toFixed(2)}"></i>`;
  }
  const word = esc(o.headline || " ");
  return `<div class="dl-mm" style="--ink:${p.ink};--ink2:${p.ink2};--top:${p.top};--fog:${p.fog};--floor:${p.floor};--mist:${p.mist};--hl1:${p.hl1};--hl2:${p.hl2};--glow:${p.glow}">
<style>${CSS}</style>
<div class="mm-gl" role="img" aria-label="Close-up of a mossy fern floor in soft green fog, with glass pebbles floating in the haze"></div>
<h1 class="mm-head"><span>${word}</span></h1>
<div class="mm-fogfront" aria-hidden="true">${blobs}</div>
<div class="mm-ui">
<header class="mm-nav mm-fade mm-d1"><a class="mm-brand" href="#"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18V7M10 11C6 11 4 8.5 4 5c3.5 0 6 2 6 6Zm0-2c3.4 0 5.6-2.2 5.6-5.4C12.4 3.6 10 5.8 10 9Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>${esc(o.brand)}</a><nav class="mm-links" aria-label="Main"><a href="#">Terrariums</a><a href="#">Care notes</a><a href="#">Studio</a></nav><a class="mm-pill" href="#">Choose a terrarium<i aria-hidden="true"></i></a></header>
<p class="mm-intro mm-fade mm-d2"><b>Grown slowly, under glass</b>${esc(o.tagline)}</p>
${o.featured ? `<div class="mm-feat mm-fade mm-d3"><small>As seen in (sample)</small><ul aria-label="Publications (fictional sample names)"><li class="mm-w1">Hollowday</li><li class="mm-w2">FIELD&amp;FORM</li><li class="mm-w3">The Mossery Review</li><li class="mm-w4">kettle quarterly</li><li class="mm-w5">northpath</li></ul></div>` : ""}
</div>
</div>`;
}

/** Paints the macro floor: blurred far ferns, sharp near fronds, moss cushions. */
function paintFloor(g: CanvasRenderingContext2D, w: number, h: number, o: Opts) {
  const p = palette(o);
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, p.top);
  sky.addColorStop(0.45, mixHex(p.fog, "#dfeedd", 0.2));
  sky.addColorStop(0.7, mixHex(p.fog, p.floor, 0.4));
  sky.addColorStop(1, p.floor);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const rnd = seeded(33);
  const frond = (x: number, y: number, len: number, ang: number, col: string, lw: number) => {
    g.strokeStyle = col;
    g.fillStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    const bend = (rnd() - 0.5) * 0.9;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = ang + bend * t * t;
      const px = x + Math.sin(a) * len * t;
      const py = y - Math.cos(a) * len * t;
      pts.push([px, py]);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
    for (let i = 2; i < 24; i++) {
      const t = i / 24;
      const [px, py] = pts[i];
      const a = ang + bend * t * t;
      const leaf = len * 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 2;
      for (const side of [-1, 1]) {
        const la = a + side * 1.05;
        g.beginPath();
        g.ellipse(px + Math.sin(la) * leaf * 0.5, py - Math.cos(la) * leaf * 0.5, leaf * 0.5, leaf * 0.16, la - Math.PI / 2, 0, Math.PI * 2);
        g.fill();
      }
    }
  };
  const layers = [
    { n: 26, y: 0.6, blur: 10, len: 0.18, col: mixHex(p.fog, "#2e5a35", 0.35), lw: 2 },
    { n: 22, y: 0.72, blur: 5, len: 0.26, col: mixHex(p.fog, "#1d4524", 0.6), lw: 3 },
    { n: 14, y: 0.86, blur: 1.5, len: 0.4, col: mixHex(p.floor, "#2f6b36", 0.45), lw: 4 },
  ];
  for (const L of layers) {
    g.filter = `blur(${(L.blur * w) / 1600}px)`;
    for (let i = 0; i < L.n; i++) {
      const x = rnd() * w;
      const y = h * (L.y + rnd() * 0.08);
      frond(x, y, L.len * h * (0.7 + rnd() * 0.6), (rnd() - 0.5) * 1.4, L.col, (L.lw * w) / 1600);
    }
    // Moss cushions.
    for (let i = 0; i < 9; i++) {
      const x = rnd() * w;
      const y = h * (L.y + 0.1 + rnd() * 0.05);
      const r = w * (0.06 + rnd() * 0.07);
      const gr = g.createRadialGradient(x, y - r * 0.4, 0, x, y, r);
      gr.addColorStop(0, mixHex(L.col, "#b9d98a", 0.35));
      gr.addColorStop(1, alpha(L.col, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.filter = "none";
}

const FOG_FRAG = `
uniform float uTime; uniform vec3 uFog; uniform float uDensity; uniform vec2 uPtr; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i = 0; i < 5; i++){ s += a * n(p); p = p * 2.02 + 3.1; a *= 0.5; } return s; }
void main(){
  vec2 uv = vUv * vec2(3.0, 1.6) + uPtr * 0.05;
  float t = uTime * 0.035;
  float f = fbm(uv + vec2(t, t * 0.3) + fbm(uv * 1.7 - vec2(t * 1.3, 0.0)));
  float band = smoothstep(0.15, 0.6, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
  float a = clamp((f - 0.35) * 1.6, 0.0, 1.0) * (0.35 + band * 0.65) * uDensity;
  gl_FragColor = vec4(uFog, a);
}`;

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const el = root.querySelector<HTMLElement>(".dl-mm");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const motion = reduced ? 0 : o.motion;
  const p = palette(o);
  const L = listeners();
  addGrain(el, 0.1, 17);
  if (reduced) el.classList.add("still");
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  L.on(el, "pointermove", (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  L.on(el, "pointerleave", () => {
    pointer.tx = pointer.ty = 0;
  });
  const host = el.querySelector<HTMLElement>(".mm-gl");
  const view = host ? createView(THREE, host, o.card, 1) : null;
  if (!view) {
    return () => {
      cancelAnimationFrame(enter);
      L.off();
    };
  }
  const { renderer } = view;
  const scene = new THREE.Scene();
  const env = skyEnvironment(THREE, renderer, p.top, mixHex(p.fog, "#ffffff", 0.5), p.floor, "#fffbe8");
  scene.environment = env.texture;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0, 8);
  const DIST = 16;
  const floorTex = paintTexture(THREE, 1600, 1000, (g, w, h) => paintFloor(g, w, h, o));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: floorTex, toneMapped: false }));
  floor.position.z = 8 - DIST;
  scene.add(floor);
  const fogMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uFog: { value: new THREE.Color(mixHex(p.fog, "#f2f8ee", 0.55)) }, uDensity: { value: 0.6 + o.density * 0.6 }, uPtr: { value: new THREE.Vector2() } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: FOG_FRAG,
    transparent: true,
    depthWrite: false,
  });
  const fogBack = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fogMat);
  fogBack.position.z = 8 - DIST * 0.6;
  scene.add(fogBack);

  // Glass pebbles.
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(mixHex(p.fog, "#ffffff", 0.85)),
    roughness: 0.12,
    transmission: 1,
    thickness: 0.6,
    ior: 1.45,
    dispersion: 0.3,
    attenuationColor: new THREE.Color(mixHex(p.glow, "#ffffff", 0.4)),
    attenuationDistance: 1.6,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.2,
  });
  const pebbleGeo = new THREE.SphereGeometry(1, 64, 40);
  const rnd = seeded(5);
  const pebbles: { m: T.Mesh; base: T.Vector3; ph: number; drop: ReturnType<typeof spring>; spin: number }[] = [];
  const spots = [
    [-0.62, 0.06, 0.7, 0.55],
    [-0.2, 0.32, -0.6, 0.36],
    [0.18, -0.05, 0.6, 0.7],
    [0.55, 0.28, -0.4, 0.42],
    [0.78, -0.12, 0.3, 0.3],
  ];
  for (const [fx, fy, fz, s] of spots) {
    const m = new THREE.Mesh(pebbleGeo, glassMat);
    m.scale.set(s, s * 0.6, s * 0.9);
    m.userData.s = s;
    m.rotation.set(0.5 + rnd() * 0.5, rnd() * 3, rnd() * 0.6 - 0.3);
    scene.add(m);
    const drop = spring(reduced ? 0 : 3 + rnd() * 2, 18 + rnd() * 8, 4.5);
    drop.target = 0;
    pebbles.push({ m, base: new THREE.Vector3(fx, fy, fz), ph: rnd() * 6, drop, spin: rnd() - 0.5 });
  }
  const key = new THREE.DirectionalLight(0xfff6e0, 1.6);
  key.position.set(-3, 5, 4);
  scene.add(key);

  const layout = { halfW: 3, halfH: 2, portrait: false };
  let wake = () => {};
  view.onResize((w, h) => {
    camera.aspect = w / h;
    layout.portrait = w / h < 0.9;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * DIST * 1.12;
    floor.scale.set(Math.max(vh * camera.aspect, vh * 1.6), Math.max(vh, (vh * camera.aspect) / 1.6), 1);
    const fh = 2 * Math.tan((camera.fov * Math.PI) / 360) * DIST * 0.6 * 1.15;
    fogBack.scale.set(fh * camera.aspect, fh, 1);
    layout.halfH = Math.tan((camera.fov * Math.PI) / 360) * 8;
    layout.halfW = layout.halfH * camera.aspect;
    wake();
  });

  const fogIn = spring(reduced ? 1 : 2.2, 3, 3);
  fogIn.target = 1;
  let elapsed = reduced ? 10 : 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      elapsed += dt;
      if (o.card && !reduced) {
        pointer.tx = Math.sin(time * 0.4) * 0.6;
        pointer.ty = Math.cos(time * 0.3) * 0.3;
      }
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      fogIn.step(dt);
      fogMat.uniforms.uTime.value = 20 + time * motion;
      fogMat.uniforms.uDensity.value = (0.6 + o.density * 0.6) * fogIn.x;
      (fogMat.uniforms.uPtr.value as T.Vector2).set(pointer.x, pointer.y);
      const { halfW, halfH, portrait } = layout;
      pebbles.forEach((pb, i) => {
        if (elapsed > 0.3 + i * 0.18) pb.drop.step(dt);
        const sx = portrait ? pb.base.x * 1.3 : pb.base.x;
        const sy = portrait ? pb.base.y * 0.6 + 0.08 : pb.base.y;
        pb.m.position.set(
          sx * halfW + pointer.x * 0.25 * (pb.base.z + 1) * motion,
          sy * halfH + Math.sin(time * 0.7 + pb.ph) * 0.12 * motion + pb.drop.x - pointer.y * 0.12 * motion,
          pb.base.z,
        );
        const ps = (pb.m.userData.s as number) * (portrait ? 0.6 : 1);
        pb.m.scale.set(ps, ps * 0.6, ps * 0.9);
        pb.m.rotation.y += pb.spin * dt * 0.25 * motion;
        pb.m.rotation.z = Math.sin(time * 0.5 + pb.ph) * 0.12 * motion;
      });
      camera.position.set(pointer.x * 0.2 * motion, -pointer.y * 0.1 * motion, 8);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    },
    reduced,
    0,
  );
  wake = loop.wake;

  return () => {
    cancelAnimationFrame(enter);
    loop.stop();
    L.off();
    disposeTree(scene);
    env.dispose();
    view.dispose();
  };
}
