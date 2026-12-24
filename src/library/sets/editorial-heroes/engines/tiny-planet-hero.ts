/**
 * Tiny planet: a miniature world in three.js wrapped in soft layered clouds,
 * with a glowing atmosphere and a small craft on an inclined orbit. Drag to
 * spin it with inertia; four round tool buttons change what you see.
 */
import type * as T from "three";
import { addGrain, alpha, esc, FONTS, frameLoop, listeners, mixHex, prefersReducedMotion, seeded, spring } from "./_kit";
import { createView, disposeTree, paintTexture, type ThreeNS } from "./_kit3d";

export interface Opts {
  headline: string;
  body: string;
  brand: string;
  sky: string;
  ocean: string;
  land: string;
  clouds: number;
  motion: number;
  card: boolean;
}

const ICONS = {
  compass: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m15.2 8.8-2 4.4-4.4 2 2-4.4z"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="10.5" r="2.2"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/></svg>`,
  zoom: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4M11 8.5v5M8.5 11h5"/></svg>`,
};

const R = ".dl-tp";
const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:#eefaf7;font-family:${FONTS.sans};background:radial-gradient(120% 90% at 70% 45%,var(--glow) 0%,var(--sky) 46%,var(--deep) 100%);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} .tp-gl{position:absolute;inset:0;z-index:1;cursor:grab;touch-action:pan-y}
${R} .tp-gl.drag{cursor:grabbing}
${R} .tp-poster{position:absolute;right:12%;top:50%;width:min(46cqi,70cqh);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:radial-gradient(circle at 35% 32%,var(--land) 0%,var(--ocean) 48%,var(--deep) 100%);box-shadow:0 0 120px 20px ${"var(--glowA)"}}
${R}.gl-on .tp-poster{display:none}
${R} .tp-ui{position:absolute;inset:0;z-index:3;pointer-events:none;padding:clamp(20px,3.4cqi,44px) clamp(20px,4cqi,56px)}
${R} .tp-ui a,${R} .tp-ui button{pointer-events:auto}
${R} .tp-top{display:flex;align-items:center;justify-content:space-between}
${R} .tp-mark{display:inline-flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font:600 17px/1 ${FONTS.sans};letter-spacing:-.02em}
${R} .tp-mark svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.4}
${R} .tp-nav{display:flex;gap:28px}
${R} .tp-nav a{color:rgba(238,250,247,.74);text-decoration:none;font-size:14px;transition:color .2s}
${R} .tp-nav a:hover{color:#fff}
${R} .tp-copy{position:absolute;left:clamp(20px,4cqi,56px);top:50%;transform:translateY(-50%);max-width:min(520px,42cqi)}
${R} .tp-eyebrow{display:inline-flex;align-items:center;gap:10px;margin:0 0 22px;font:500 12px/1 ${FONTS.mono};color:rgba(238,250,247,.72)}
${R} .tp-eyebrow i{width:6px;height:6px;border-radius:50%;background:var(--land);box-shadow:0 0 10px var(--land)}
${R} h1{margin:0;font:500 clamp(40px,5.4cqi,82px)/.98 ${FONTS.sans};letter-spacing:-.045em;color:#fff;text-wrap:balance}
${R} h1 .ln{display:block;overflow:hidden;padding-bottom:.06em}
${R} h1 .ln span{display:block;transform:translateY(105%);transition:transform 1.2s cubic-bezier(.2,.9,.15,1)}
${R}.is-in h1 .ln span{transform:none}
${R} .tp-body{margin:24px 0 0;max-width:40ch;font-size:clamp(15px,1.25cqi,17px);line-height:1.6;color:rgba(238,250,247,.78)}
${R} .tp-cta{display:inline-flex;align-items:center;gap:12px;margin-top:32px;padding:14px 22px;border-radius:999px;background:#f4fbf8;color:var(--deep);font:600 15px/1 ${FONTS.sans};text-decoration:none;box-shadow:0 10px 40px -12px rgba(0,0,0,.5);transition:transform .35s cubic-bezier(.2,.9,.2,1.4),box-shadow .3s}
${R} .tp-cta:hover{transform:translateY(-2px);box-shadow:0 16px 50px -14px rgba(0,0,0,.6),0 0 0 6px ${"var(--glowA)"}}
${R} .tp-tools{position:absolute;right:clamp(20px,4cqi,56px);top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:14px;list-style:none;margin:0;padding:0}
${R} .tp-tools button{position:relative;width:52px;height:52px;border-radius:50%;border:1px solid rgba(238,250,247,.42);background:rgba(4,30,32,.12);color:#eefaf7;display:grid;place-items:center;cursor:pointer;overflow:hidden;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:border-color .3s,color .3s,transform .4s cubic-bezier(.2,.9,.2,1.5)}
${R} .tp-tools button::before{content:"";position:absolute;inset:0;border-radius:50%;background:#f4fbf8;transform:scale(0);transition:transform .45s cubic-bezier(.2,.9,.2,1.2)}
${R} .tp-tools button:hover::before,${R} .tp-tools button[aria-pressed="true"]::before{transform:scale(1)}
${R} .tp-tools button:hover,${R} .tp-tools button[aria-pressed="true"]{color:var(--deep);border-color:#f4fbf8}
${R} .tp-tools button:active{transform:scale(.92)}
${R} .tp-tools svg{position:relative;width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
${R} .tp-tools li{opacity:0;transform:translateX(14px);transition:opacity .6s,transform .8s cubic-bezier(.2,.9,.2,1.3)}
${R}.is-in .tp-tools li{opacity:1;transform:none}
${R}.is-in .tp-tools li:nth-child(1){transition-delay:1.1s}${R}.is-in .tp-tools li:nth-child(2){transition-delay:1.2s}${R}.is-in .tp-tools li:nth-child(3){transition-delay:1.3s}${R}.is-in .tp-tools li:nth-child(4){transition-delay:1.4s}
${R} .tp-tip{position:absolute;right:66px;top:50%;transform:translate(6px,-50%);white-space:nowrap;font:500 12px/1 ${FONTS.sans};padding:7px 10px;border-radius:8px;background:rgba(4,30,32,.72);color:#eefaf7;opacity:0;pointer-events:none;transition:opacity .2s,transform .3s}
${R} .tp-tools li{position:relative}
${R} .tp-tools li:hover .tp-tip,${R} .tp-tools button:focus-visible + .tp-tip{opacity:1;transform:translate(0,-50%)}
${R} .tp-status{position:absolute;left:clamp(20px,4cqi,56px);bottom:clamp(20px,3.4cqi,40px);margin:0;font:500 12px/1.4 ${FONTS.mono};color:rgba(238,250,247,.7)}
${R} .tp-fade{opacity:0;transform:translateY(8px);transition:opacity .9s ease,transform 1s cubic-bezier(.2,.9,.2,1)}
${R}.is-in .tp-fade{opacity:1;transform:none}
${R}.is-in .tp-d1{transition-delay:.7s}${R}.is-in .tp-d2{transition-delay:.85s}${R}.is-in .tp-d3{transition-delay:1.6s}
${R}.is-in h1 .ln:nth-child(2) span{transition-delay:.12s}${R}.is-in h1 .ln:nth-child(3) span{transition-delay:.24s}
${R}.still h1 .ln span,${R}.still .tp-fade,${R}.still .tp-tools li{transition:none!important;transform:none;opacity:1}
${R} :focus-visible{outline:2px solid #f4fbf8;outline-offset:3px}
@container (max-width:760px){
  ${R} .tp-nav{display:none}
  ${R} .tp-copy{top:auto;bottom:clamp(20px,6cqi,40px);transform:none;max-width:none;right:clamp(20px,4cqi,56px)}
  ${R} h1{font-size:clamp(34px,10cqi,48px)}
  ${R} .tp-body{font-size:15px}
  ${R} .tp-tools{top:clamp(70px,20cqi,96px);transform:none;flex-direction:row;right:auto;left:clamp(20px,4cqi,56px);gap:10px}
  ${R} .tp-tools button{width:44px;height:44px}
  ${R} .tp-tip,${R} .tp-status{display:none}
  ${R} .tp-poster{right:50%;top:34%;transform:translate(50%,-50%);width:70cqi}
}
`;

function lines(text: string): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length < 4) return [text];
  const per = Math.ceil(words.length / 3);
  const out: string[] = [];
  for (let i = 0; i < words.length; i += per) out.push(words.slice(i, i + per).join(" "));
  return out;
}

function palette(o: Opts) {
  return {
    sky: o.sky,
    deep: mixHex(o.sky, "#010708", 0.62),
    glow: mixHex(o.sky, "#bff5e8", 0.28),
    ocean: o.ocean,
    land: o.land,
  };
}

export function markup(o: Opts): string {
  const p = palette(o);
  const tools = [
    ["compass", "Spin to somewhere new"],
    ["pin", "Show saved places"],
    ["moon", "Turn to the night side"],
    ["zoom", "Look closer"],
  ]
    .map(([k, label]) => `<li><button type="button" data-tool="${k}" aria-label="${label}"${k === "compass" ? "" : ` aria-pressed="false"`}>${ICONS[k as keyof typeof ICONS]}</button><span class="tp-tip" aria-hidden="true">${label}</span></li>`)
    .join("");
  return `<div class="dl-tp" style="--sky:${p.sky};--deep:${p.deep};--glow:${p.glow};--glowA:${alpha(p.glow, 0.25)};--ocean:${p.ocean};--land:${p.land}">
<style>${CSS}</style>
<div class="tp-poster" aria-hidden="true"></div>
<div class="tp-gl" role="img" aria-label="A miniature planet wrapped in clouds, with a small craft in orbit. Drag to spin it."></div>
<div class="tp-ui">
<header class="tp-top tp-fade tp-d1"><a class="tp-mark" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="12" rx="10.5" ry="3.6" transform="rotate(-20 12 12)"/></svg>${esc(o.brand)}</a><nav class="tp-nav" aria-label="Main"><a href="#">Journal</a><a href="#">Field notes</a><a href="#">Sign in</a></nav></header>
<div class="tp-copy"><p class="tp-eyebrow tp-fade tp-d1"><i></i>A field journal for slow travel</p><h1>${lines(o.headline).map((l) => `<span class="ln"><span>${esc(l)}</span></span>`).join("")}</h1><p class="tp-body tp-fade tp-d2">${esc(o.body)}</p><a class="tp-cta tp-fade tp-d2" href="#">Open the atlas</a></div>
<ul class="tp-tools" aria-label="Planet tools">${tools}</ul>
<p class="tp-status tp-fade tp-d3" aria-live="polite">Day side · drag to spin</p>
</div>
</div>`;
}

/* -------- small 3D value noise for continents */
function hash3(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  let r = 0;
  for (let dz = 0; dz < 2; dz++)
    for (let dy = 0; dy < 2; dy++)
      for (let dx = 0; dx < 2; dx++)
        r += hash3(xi + dx, yi + dy, zi + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  return r;
}
function fbm(x: number, y: number, z: number): number {
  let a = 0.5, f = 1, s = 0;
  for (let i = 0; i < 5; i++) {
    s += a * noise3(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const el = root.querySelector<HTMLElement>(".dl-tp");
  if (!el) return () => {};
  const reduced = prefersReducedMotion() || o.motion <= 0;
  const motion = reduced ? 0 : o.motion;
  const p = palette(o);
  const L = listeners();
  addGrain(el, 0.08, 5);
  if (reduced) el.classList.add("still");
  const enter = requestAnimationFrame(() => el.classList.add("is-in"));
  const host = el.querySelector<HTMLElement>(".tp-gl");
  const status = el.querySelector<HTMLElement>(".tp-status");
  const view = host ? createView(THREE, host, o.card, 1.05) : null;
  if (!view || !host) {
    return () => {
      cancelAnimationFrame(enter);
      L.off();
    };
  }
  el.classList.add("gl-on");
  const { renderer } = view;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.set(0, 0.4, 8);

  const world = new THREE.Group();
  scene.add(world);
  const spinner = new THREE.Group();
  world.add(spinner);
  world.rotation.z = 0.32;

  // Planet: displaced icosphere with painted vertex colours.
  const geo = new THREE.IcosahedronGeometry(1, 72);
  const pos = geo.attributes.position as T.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const cOcean = new THREE.Color(p.ocean);
  const cShallow = new THREE.Color(mixHex(p.ocean, "#bdf3e4", 0.45));
  const cSand = new THREE.Color(mixHex(p.land, "#f1e2b8", 0.6));
  const cLand = new THREE.Color(p.land);
  const cHigh = new THREE.Color(mixHex(p.land, "#3b4a2c", 0.5));
  const cSnow = new THREE.Color("#f4f7f2");
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const n = fbm(v.x * 1.6 + 7, v.y * 1.6 + 3, v.z * 1.6 + 11);
    const h = n - 0.52;
    const lat = Math.abs(v.y);
    let r = 1;
    if (h < 0) {
      c.copy(cOcean).lerp(cShallow, Math.max(0, 1 + h * 9));
      if (h > -0.012) c.lerp(cSand, (h + 0.012) / 0.012 * 0.6);
      r = 1 - 0.004;
    } else {
      r = 1 + h * 0.16;
      if (h < 0.03) c.copy(cSand).lerp(cLand, Math.min(1, h / 0.03));
      else if (h < 0.12) c.copy(cLand).lerp(cHigh, (h - 0.03) / 0.09);
      else c.copy(cHigh).lerp(cSnow, Math.min(1, (h - 0.12) / 0.06));
    }
    if (lat > 0.86) c.lerp(cSnow, Math.min(1, (lat - 0.86) * 9));
    v.multiplyScalar(r);
    pos.setXYZ(i, v.x, v.y, v.z);
    cols[i * 3] = c.r;
    cols[i * 3 + 1] = c.g;
    cols[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const planetMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
  const planet = new THREE.Mesh(geo, planetMat);
  spinner.add(planet);

  // Night lights: tiny warm points on land, visible on the night side.
  const rnd = seeded(21);
  const lightPts: number[] = [];
  const pinPts: T.Vector3[] = [];
  for (let i = 0; i < 4000 && lightPts.length < 900 * 3; i++) {
    v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
    const h = fbm(v.x * 1.6 + 7, v.y * 1.6 + 3, v.z * 1.6 + 11) - 0.52;
    if (h > 0.005 && h < 0.1 && Math.abs(v.y) < 0.8) {
      v.multiplyScalar(1.012 + h * 0.16);
      lightPts.push(v.x, v.y, v.z);
      if (pinPts.length < 7 && rnd() < 0.02) pinPts.push(v.clone());
    }
  }
  const lightsGeo = new THREE.BufferGeometry();
  lightsGeo.setAttribute("position", new THREE.Float32BufferAttribute(lightPts, 3));
  const lightsMat = new THREE.PointsMaterial({ color: new THREE.Color("#ffcf7a"), size: 0.018, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  spinner.add(new THREE.Points(lightsGeo, lightsMat));

  // Saved-place pins.
  const pins = new THREE.Group();
  const pinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#ff7a59"), roughness: 0.35, emissive: new THREE.Color("#ff7a59"), emissiveIntensity: 0.35 });
  const pinGeo = new THREE.SphereGeometry(0.022, 16, 12);
  const stemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6);
  for (const pt of pinPts) {
    const g = new THREE.Group();
    const head = new THREE.Mesh(pinGeo, pinMat);
    head.position.y = 0.08;
    const stem = new THREE.Mesh(stemGeo, pinMat);
    stem.position.y = 0.04;
    g.add(head, stem);
    g.position.copy(pt);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pt.clone().normalize());
    g.scale.setScalar(0.001);
    pins.add(g);
  }
  spinner.add(pins);

  // Clouds: soft sprite puffs clustered into weather systems.
  const puff = paintTexture(THREE, 128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,.75)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
  });
  const cloudLayer = new THREE.Group();
  world.add(cloudLayer);
  const systems = Math.round(8 + o.clouds * 14);
  const crand = seeded(9);
  const cloudMats: T.SpriteMaterial[] = [];
  for (let s = 0; s < systems; s++) {
    const centre = new THREE.Vector3(crand() * 2 - 1, (crand() * 2 - 1) * 0.8, crand() * 2 - 1).normalize();
    const count = 10 + Math.floor(crand() * 14);
    for (let i = 0; i < count; i++) {
      const d = new THREE.Vector3(crand() - 0.5, (crand() - 0.5) * 0.4, crand() - 0.5).multiplyScalar(0.5);
      const at = centre.clone().add(d).normalize().multiplyScalar(1.07 + crand() * 0.05);
      const shade = 0.86 + crand() * 0.14;
      const m = new THREE.SpriteMaterial({ map: puff, color: new THREE.Color(shade, shade, Math.min(1, shade * 1.02)), transparent: true, opacity: 0, depthWrite: false });
      m.userData.target = 0.45 + crand() * 0.4;
      cloudMats.push(m);
      const sp = new THREE.Sprite(m);
      sp.position.copy(at);
      sp.scale.setScalar(0.09 + crand() * 0.14);
      cloudLayer.add(sp);
    }
  }

  // Atmosphere: fresnel glow on a back-facing shell.
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: { glow: { value: new THREE.Color(mixHex(p.glow, "#d8fff4", 0.5)) } },
      vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 glow; varying vec3 vN; varying vec3 vV; void main(){ float i = pow(clamp(0.72 + dot(vN, vV), 0.0, 1.0), 3.2) * 1.6; gl_FragColor = vec4(glow, clamp(i, 0.0, 1.0)); }",
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  world.add(atmo);

  // Craft on an inclined orbit, with a hairline orbit path.
  const orbit = new THREE.Group();
  orbit.rotation.set(1.15, 0, -0.5);
  world.add(orbit);
  const path: number[] = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    path.push(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55);
  }
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute("position", new THREE.Float32BufferAttribute(path, 3));
  const pathLine = new THREE.Line(pathGeo, new THREE.LineDashedMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, dashSize: 0.04, gapSize: 0.05 }));
  pathLine.computeLineDistances();
  orbit.add(pathLine);
  const craft = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 16), new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.35, metalness: 0.4 }));
  hull.rotation.z = Math.PI / 2;
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x1d3f6e, roughness: 0.3, metalness: 0.6, emissive: 0x0a1a33 });
  const wingA = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.05, 0.13), panelMat);
  wingA.position.set(0, 0, 0.1);
  const wingB = wingA.clone();
  wingB.position.z = -0.1;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff7a59 }));
  beacon.position.x = 0.055;
  craft.add(hull, wingA, wingB, beacon);
  orbit.add(craft);

  // Lights.
  const sun = new THREE.DirectionalLight(new THREE.Color("#fff3df"), 3.1);
  sun.position.set(-4, 2.5, 3);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(new THREE.Color(mixHex(p.glow, "#ffffff", 0.4)), 1.4);
  rim.position.set(4, 1, -3);
  scene.add(rim);
  const amb = new THREE.HemisphereLight(new THREE.Color(mixHex(p.sky, "#ffffff", 0.5)), new THREE.Color(p.deep), 0.45);
  scene.add(amb);

  // Starfield.
  const starPts: number[] = [];
  const srnd = seeded(4);
  for (let i = 0; i < 260; i++) starPts.push((srnd() - 0.5) * 30, (srnd() - 0.5) * 18, -8 - srnd() * 6);
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPts, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false });
  scene.add(new THREE.Points(starGeo, starMat));

  const layout = { portrait: false };
  let wake = () => {};
  view.onResize((w, h) => {
    camera.aspect = w / h;
    layout.portrait = w / h < 0.9;
    camera.fov = layout.portrait ? 48 : 32;
    camera.updateProjectionMatrix();
    wake();
  });

  // Interaction state.
  const spin = { yaw: 0.6, pitch: 0, vy: 0, vp: 0, dragging: false, lx: 0, ly: 0, idle: 3 };
  const scaleIn = spring(reduced ? 1 : 0.55, 26, 6.5);
  scaleIn.target = 1;
  const night = spring(0, 10, 6);
  const zoom = spring(0, 12, 6);
  const pinShow = spring(0, 22, 5);
  let spinTo: number | null = null;

  L.on(host, "pointerdown", (e: PointerEvent) => {
    if (o.card) return;
    spin.dragging = true;
    spin.lx = e.clientX;
    spin.ly = e.clientY;
    spin.vy = spin.vp = 0;
    spinTo = null;
    host.setPointerCapture(e.pointerId);
    host.classList.add("drag");
  });
  L.on(host, "pointermove", (e: PointerEvent) => {
    if (!spin.dragging) return;
    const dx = e.clientX - spin.lx;
    const dy = e.clientY - spin.ly;
    spin.lx = e.clientX;
    spin.ly = e.clientY;
    spin.yaw += dx * 0.008;
    spin.pitch = Math.max(-0.6, Math.min(0.6, spin.pitch + dy * 0.005));
    spin.vy = dx * 0.5;
    spin.vp = dy * 0.3;
    spin.idle = 0;
    wake();
  });
  const up = () => {
    spin.dragging = false;
    host.classList.remove("drag");
  };
  L.on(host, "pointerup", up);
  L.on(host, "pointercancel", up);

  const say = (t: string) => {
    if (status) status.textContent = t;
  };
  for (const b of Array.from(el.querySelectorAll<HTMLButtonElement>(".tp-tools button"))) {
    L.on(b, "click", () => {
      const tool = b.dataset.tool;
      if (tool === "compass") {
        spinTo = spin.yaw + Math.PI * (0.8 + Math.random() * 0.9);
        spin.idle = 0;
        say("Spinning to somewhere new");
      } else {
        const on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(on));
        if (tool === "pin") {
          pinShow.target = on ? 1 : 0;
          say(on ? `${pinPts.length} saved places shown` : "Saved places hidden");
        }
        if (tool === "moon") {
          night.target = on ? 1 : 0;
          say(on ? "Night side · city lights on" : "Day side · drag to spin");
        }
        if (tool === "zoom") {
          zoom.target = on ? 1 : 0;
          say(on ? "Closer view" : "Full view");
        }
      }
      if (reduced) {
        for (const sp of [night, zoom, pinShow]) sp.x = sp.target;
        if (spinTo !== null) {
          spin.yaw = spinTo;
          spinTo = null;
        }
      }
      wake();
    });
  }

  let elapsed = reduced ? 10 : 0;
  const loop = frameLoop(
    el,
    (time, dt) => {
      elapsed += dt;
      if (o.card && !reduced) {
        // Thumbnail demo: city lights come and go, pins pop in.
        night.target = Math.sin(time * 0.35) > 0.55 ? 1 : 0;
        pinShow.target = Math.sin(time * 0.35 + 2) > 0 ? 1 : 0;
      }
      if (!spin.dragging) {
        spin.idle += dt;
        if (spinTo !== null) {
          const d = spinTo - spin.yaw;
          spin.vy += d * dt * 9;
          spin.vy *= Math.pow(0.05, dt);
          if (Math.abs(d) < 0.01 && Math.abs(spin.vy) < 0.02) spinTo = null;
        } else {
          spin.vy *= Math.pow(0.12, dt);
        }
        spin.vp *= Math.pow(0.05, dt);
        spin.yaw += spin.vy * dt + 0.08 * motion * dt;
        spin.pitch += spin.vp * dt * 0.2;
        spin.pitch += (0 - spin.pitch) * Math.min(1, dt * 0.6) * (spin.idle > 2 ? 1 : 0);
        spin.pitch = Math.max(-0.6, Math.min(0.6, spin.pitch));
      }
      // Entrance: the world swells in and its spin settles.
      if (elapsed < 2.4 && !reduced) spin.yaw += (2.4 - elapsed) * dt * 1.4;
      scaleIn.step(dt);
      night.step(dt);
      zoom.step(dt);
      pinShow.step(dt);

      spinner.rotation.set(spin.pitch, spin.yaw, 0, "XYZ");
      cloudLayer.rotation.set(spin.pitch, spin.yaw * 1.04 + time * 0.02 * motion, 0, "XYZ");
      const s = scaleIn.x;
      world.scale.setScalar(s);
      for (const m of cloudMats) m.opacity = Math.min(1, Math.max(0, (elapsed - 0.4) / 1.4)) * (m.userData.target as number) * (1 - night.x * 0.55);

      // Day/night: swing the sun behind the planet.
      const a = -0.9 + night.x * 2.4;
      sun.position.set(Math.cos(a) * -4.5, 2.4, Math.sin(a) * -4.5 + 0.5);
      sun.intensity = 3.1 - night.x * 1.9;
      lightsMat.opacity = night.x * 0.95;
      starMat.opacity = 0.45 + night.x * 0.35;
      pins.children.forEach((g, i) => {
        const k = Math.max(0, Math.min(1, pinShow.x * 1.6 - i * 0.08));
        g.scale.setScalar(Math.max(0.001, k));
      });

      const ang = time * 0.42 * (motion || 0.4) + 1;
      craft.position.set(Math.cos(ang) * 1.55, 0, Math.sin(ang) * 1.55);
      craft.rotation.y = -ang;
      (beacon.material as T.MeshBasicMaterial).color.setHSL(0.03, 1, Math.sin(time * 5) > 0.6 ? 0.68 : 0.42);

      const portrait = layout.portrait;
      world.position.set(portrait ? 0 : 1.35, portrait ? 0.85 : 0.05, 0);
      camera.position.set(portrait ? 0 : 0.35, 0.3, 8 - zoom.x * 2.4 - (portrait ? -1 : 0));
      camera.lookAt(portrait ? 0 : 0.35, portrait ? 0.3 : 0.05, 0);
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
    puff.dispose();
    view.dispose();
  };
}
