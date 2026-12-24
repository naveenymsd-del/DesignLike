import { createStage, canvasTexture, type ThreeNS } from "./_kit3d";
import { seeded } from "./_kit";

export interface Opts {
  ocean: string;
  land: string;
  atmosphere: string;
  clouds: number;
  cities: number;
  sun: number;
  speed: number;
  card: boolean;
}

export function backdrop(o: Opts): string {
  return `radial-gradient(60% 70% at 62% 45%, #16233b 0%, #0a1222 45%, #04070e 100%), ${o.atmosphere}`;
}

const NOISE = `
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + 3.1; a *= 0.5; } return s; }
`;

const VERT = `
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
void main(){
  vObj = position;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const PLANET_FRAG = `
uniform vec3 uSun; uniform vec3 uOcean; uniform vec3 uLand; uniform vec3 uAtmo; uniform float uCities;
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
${NOISE}
void main(){
  vec3 p = normalize(vObj);
  float h = fbm(p * 2.1 + 1.7) + 0.12 * fbm(p * 9.0);
  float land = smoothstep(0.545, 0.56, h);
  float coast = smoothstep(0.5, 0.545, h) * (1.0 - land);
  float lat = abs(p.y);
  float ice = smoothstep(0.84, 0.9, lat + 0.06 * fbm(p * 6.0));
  vec3 deep = uOcean * 0.45;
  vec3 sea = mix(deep, uOcean * 1.2 + vec3(0.02, 0.08, 0.08), coast);
  float dry = smoothstep(0.45, 0.7, fbm(p * 4.0 + 9.0)) * (1.0 - smoothstep(0.4, 0.75, lat));
  vec3 ground = mix(uLand, vec3(0.62, 0.5, 0.33), dry * 0.75);
  ground = mix(ground, vec3(0.92), smoothstep(0.7, 0.78, h));
  vec3 albedo = mix(sea, ground, land);
  albedo = mix(albedo, vec3(0.93, 0.96, 1.0), ice);
  vec3 n = normalize(vN);
  float ndl = dot(n, uSun);
  float day = smoothstep(-0.12, 0.25, ndl);
  vec3 col = albedo * (max(ndl, 0.0) * 1.35 + 0.015);
  // Sun glint on water, broadened toward the limb.
  vec3 hv = normalize(uSun + vView);
  float spec = pow(max(dot(n, hv), 0.0), 70.0) * (1.0 - land) * (1.0 - ice);
  col += vec3(1.0, 0.92, 0.8) * spec * 1.6 * day;
  // Warm sunrise band along the terminator.
  col += vec3(1.0, 0.45, 0.2) * exp(-pow(ndl * 6.0, 2.0)) * 0.12;
  // Night-side city lights, clustered on land near the coasts.
  float c = smoothstep(0.62, 0.8, noise(p * 60.0)) * smoothstep(0.45, 0.7, noise(p * 9.0 + 4.0));
  float nearCoast = land * (1.0 - smoothstep(0.56, 0.66, h));
  col += vec3(1.0, 0.72, 0.38) * c * (0.4 + nearCoast) * (1.0 - day) * uCities * (1.0 - ice) * land * 2.2;
  // Atmospheric rim scattering on the planet itself.
  float fres = pow(1.0 - max(dot(n, vView), 0.0), 3.0);
  col += uAtmo * fres * (smoothstep(-0.3, 0.6, ndl)) * 1.1;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const CLOUD_FRAG = `
uniform vec3 uSun; uniform float uCover; uniform float uTime;
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
${NOISE}
void main(){
  vec3 p = normalize(vObj);
  vec3 q = p * 3.2 + vec3(uTime * 0.012, 0.0, uTime * 0.008);
  float w = fbm(q + 0.6 * fbm(q * 1.7));
  float a = smoothstep(1.0 - uCover * 0.62, 1.1 - uCover * 0.45, w);
  a *= 1.0 - smoothstep(0.9, 1.0, abs(p.y));
  float ndl = dot(normalize(vN), uSun);
  float lit = smoothstep(-0.15, 0.35, ndl);
  vec3 col = mix(vec3(0.02, 0.025, 0.04), vec3(1.0, 0.98, 0.95), lit);
  col += vec3(1.0, 0.5, 0.25) * exp(-pow(ndl * 5.0, 2.0)) * 0.25;
  gl_FragColor = vec4(col, a * 0.92);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const ATMO_VERT = `
varying vec3 vN; varying vec3 vView;
void main(){
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const ATMO_FRAG = `
uniform vec3 uSun; uniform vec3 uAtmo;
varying vec3 vN; varying vec3 vView;
void main(){
  vec3 n = normalize(vN);
  float rim = 1.0 - abs(dot(n, vView));
  float glow = pow(smoothstep(0.0, 1.0, rim), 5.0) * 1.0;
  float side = smoothstep(-0.45, 0.6, dot(n, uSun));
  vec3 col = mix(vec3(1.0, 0.45, 0.2), uAtmo, smoothstep(-0.1, 0.5, dot(n, uSun)));
  gl_FragColor = vec4(col * glow * side * 1.8, glow * side);
}`;

function moonTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#8d8a86";
  g.fillRect(0, 0, 256, 128);
  const r = seeded(3);
  for (let i = 0; i < 140; i++) {
    const x = r() * 256;
    const y = r() * 128;
    const rad = 1 + r() * r() * 12;
    g.fillStyle = "rgba(40,38,36,.35)";
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(230,225,215,.35)";
    g.beginPath();
    g.arc(x - rad * 0.15, y - rad * 0.15, rad, Math.PI * 0.9, Math.PI * 1.7);
    g.stroke();
  }
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0, 0.3, 6.2],
    target: [0.2, 0, 0],
    fov: 30,
    exposure: 1.0,
    autoRotate: 0,
    maxPitch: 0.5,
    shadows: true,
    label: "An ocean planet with continents, drifting clouds, night-side city lights and a glowing atmosphere",
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer } = stage;
  const a = (o.sun * Math.PI) / 180;
  const sun = new THREE.Vector3(Math.cos(a), 0.25, Math.sin(a) * 0.6 + 0.35).normalize();
  const uniforms = {
    uSun: { value: sun },
    uOcean: { value: new THREE.Color(o.ocean) },
    uLand: { value: new THREE.Color(o.land) },
    uAtmo: { value: new THREE.Color(o.atmosphere) },
    uCities: { value: o.cities },
    uCover: { value: o.clouds },
    uTime: { value: 0 },
  };
  const segs = o.card ? 96 : 160;
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1.3, segs, segs / 2), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: PLANET_FRAG }));
  planet.rotation.z = 0.41;
  pivot.add(planet);
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.318, segs, segs / 2), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthWrite: false }));
  clouds.rotation.z = 0.41;
  pivot.add(clouds);
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 96, 48),
    new THREE.ShaderMaterial({ uniforms, vertexShader: ATMO_VERT, fragmentShader: ATMO_FRAG, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }),
  );
  pivot.add(atmo);

  // A small rocky moon in PBR, lit by the same sun.
  const light = new THREE.DirectionalLight(0xfff3e4, 3);
  light.position.copy(sun).multiplyScalar(10);
  scene.add(light);
  const mt = canvasTexture(THREE, renderer, moonTexture(), true);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 24), new THREE.MeshPhysicalMaterial({ map: mt, bumpMap: mt, bumpScale: 2, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }));
  pivot.add(moon);

  // Star field.
  const r = seeded(11);
  const n = 1400;
  const pts = new Float32Array(n * 3);
  const cols = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = r() * Math.PI * 2;
    const ph = Math.acos(r() * 2 - 1);
    const d = 40;
    pts.set([Math.sin(ph) * Math.cos(th) * d, Math.cos(ph) * d, Math.sin(ph) * Math.sin(th) * d - 10], i * 3);
    const k = 0.4 + r() * 0.6;
    const warm = r();
    cols.set([k, k * (0.9 + warm * 0.1), k * (0.85 + (1 - warm) * 0.2)], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  sg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false }));
  scene.add(stars);

  const spin = 0.05 + o.speed * 0.2;
  stage.onFrame((time) => {
    const t = stage.reduced ? 6 : time;
    planet.rotation.y = t * spin;
    clouds.rotation.y = t * spin * 1.18;
    uniforms.uTime.value = t;
    const ma = t * 0.18 + 2.2;
    moon.position.set(Math.cos(ma) * 2.3, Math.sin(ma) * 0.5 + 0.35, Math.sin(ma) * 2.3);
    moon.rotation.y = t * 0.2;
  });
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Drag to spin the planet; city lights glow on the night side";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(200,210,225,.55);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }
  stage.start();
  return () => stage.dispose();
}
