import type * as T from "three";
import { createStage, studioLights, shadowFloor, contactShadow, canvasTexture, type ThreeNS } from "./_kit3d";
import { seeded } from "./_kit";

export interface Opts {
  crystal: string;
  agate: string;
  rock: string;
  density: number;
  lightSpeed: number;
  sparkle: number;
  tilt: number;
  card: boolean;
}

export function backdrop(o: Opts): string {
  return `radial-gradient(70% 65% at 45% 35%, #ebe6df 0%, #d2cac0 55%, #a89e92 100%), ${o.rock}`;
}

/** Smooth 3D value noise for the rock surface (CPU side). */
function rockNoise(seed: number): (x: number, y: number, z: number) => number {
  const r = seeded(seed);
  const perm = Array.from({ length: 512 }, () => r());
  const h = (x: number, y: number, z: number) => perm[((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 511];
  const s = (t: number) => t * t * (3 - 2 * t);
  const n = (x: number, y: number, z: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = s(x - xi), yf = s(y - yi), zf = s(z - zi);
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(
      l(l(h(xi, yi, zi), h(xi + 1, yi, zi), xf), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf), yf),
      l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf), yf),
      zf,
    );
  };
  return (x, y, z) => n(x * 2, y * 2, z * 2) * 0.6 + n(x * 5, y * 5, z * 5) * 0.3 + n(x * 11, y * 11, z * 11) * 0.1;
}

function agateTexture(agate: string, crystal: string, rock: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  if (!g) return c;
  const r = seeded(21);
  // Concentric bands from the rind inward: rind, grey-blue chalcedony, white, then crystal-coloured druzy.
  const bands: string[] = [];
  for (let i = 0; i < 26; i++) bands.push(i < 3 ? rock : i % 3 === 0 ? "#f4f1ec" : i % 3 === 1 ? agate : "#c9ccd2");
  for (let i = 0; i < bands.length; i++) {
    const rad = 256 * (1 - i / (bands.length + 4));
    g.fillStyle = bands[i];
    g.beginPath();
    for (let k = 0; k <= 120; k++) {
      const a = (k / 120) * Math.PI * 2;
      const wob = 1 + 0.03 * Math.sin(a * 5 + i) + 0.02 * Math.sin(a * 11 + r() * 0.2);
      const x = 256 + Math.cos(a) * rad * wob;
      const y = 256 + Math.sin(a) * rad * wob;
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.fill();
  }
  g.fillStyle = crystal;
  g.beginPath();
  g.arc(256, 256, 150, 0, Math.PI * 2);
  g.fill();
  // Weathered crust: a darker, uneven outer band so the rind reads as rock, not a painted ring.
  const crust = g.createRadialGradient(256, 256, 200, 256, 256, 256);
  crust.addColorStop(0, "rgba(40,28,18,0)");
  crust.addColorStop(0.45, "rgba(40,28,18,.55)");
  crust.addColorStop(1, "rgba(25,18,12,.85)");
  g.fillStyle = crust;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const a = r() * Math.PI * 2;
    const d = 205 + r() * 51;
    g.fillStyle = r() > 0.5 ? "rgba(255,240,220,.10)" : "rgba(0,0,0,.22)";
    const sz = 1 + r() * 3;
    g.fillRect(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, sz, sz);
  }
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.06)";
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
  return c;
}

function rockTexture(rock: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = rock;
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(30,22,14,.35)";
  g.fillRect(0, 0, 512, 256);
  const r = seeded(5);
  for (let i = 0; i < 5000; i++) {
    const v = r();
    g.fillStyle = v > 0.6 ? "rgba(255,245,230,.12)" : v > 0.3 ? "rgba(30,20,10,.18)" : "rgba(120,80,40,.12)";
    const s = 1 + r() * 4;
    g.fillRect(r() * 512, r() * 256, s, s);
  }
  return c;
}

function glint(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) return c;
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, "rgba(255,255,255,1)");
  rg.addColorStop(0.15, "rgba(255,255,255,.5)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(255,255,255,.8)";
  g.fillRect(31, 2, 2, 60);
  g.fillRect(2, 31, 60, 2);
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0.4, 1.2, 6.3],
    target: [0, 0.75, 0],
    fov: 30,
    exposure: 1.05,
    autoRotate: 0,
    maxPitch: 0.35,
    maxYaw: 0.7,
    label: "A split geode lined with amethyst crystals that sparkle as the light moves",
    warmth: 0.2,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer } = stage;
  studioLights(THREE, scene, 1.6, 2.5);
  scene.add(shadowFloor(THREE, 20, 0.3));
  const blob = contactShadow(THREE, 2.8, 0.45);
  blob.scale.set(1, 0.6, 1);
  scene.add(blob);
  const spot = new THREE.PointLight(0xfff1dd, 30, 12, 1.6);
  scene.add(spot);

  const geode = new THREE.Group();
  geode.position.y = 0.95;
  geode.rotation.set(-0.15, 0, 0.05);
  pivot.add(geode);
  pivot.position.set(0, 0, 0);
  const noise = rockNoise(8);
  const R = 1;
  const inner = 0.74;

  // Rind: a lumpy back hemisphere open towards the viewer.
  const shell = new THREE.SphereGeometry(R, 96, 64, Math.PI, Math.PI);
  const sp = shell.attributes.position as T.BufferAttribute;
  const radiusAt = (x: number, y: number, z: number) => 1 + (noise(x + 3, y + 3, z + 3) - 0.5) * 0.22;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
    const k = radiusAt(x, y, z);
    sp.setXYZ(i, x * k, y * k, z * k);
  }
  shell.computeVertexNormals();
  const rockTex = canvasTexture(THREE, renderer, rockTexture(o.rock), true);
  const rockMat = new THREE.MeshPhysicalMaterial({ map: rockTex, bumpMap: rockTex, bumpScale: 3, roughness: 0.92, metalness: 0 });
  const rind = new THREE.Mesh(shell, rockMat);
  rind.castShadow = rind.receiveShadow = true;
  geode.add(rind);

  // Polished cut face: a ring matched to the rind's silhouette, mapped with agate bands.
  const ringSeg = 160;
  const ringPos: number[] = [];
  const ringUv: number[] = [];
  const ringIdx: number[] = [];
  for (let i = 0; i <= ringSeg; i++) {
    const a = (i / ringSeg) * Math.PI * 2;
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    const k = radiusAt(cx, cy, 0);
    const ri = inner * (1 + (noise(cx * 2 + 9, cy * 2, 1) - 0.5) * 0.18);
    ringPos.push(cx * k, cy * k, 0, cx * ri, cy * ri, 0);
    ringUv.push(0.5 + cx * 0.5, 0.5 + cy * 0.5, 0.5 + cx * ri * 0.5, 0.5 + cy * ri * 0.5);
    if (i < ringSeg) {
      const b = i * 2;
      ringIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }
  const ringGeo = new THREE.BufferGeometry();
  ringGeo.setAttribute("position", new THREE.Float32BufferAttribute(ringPos, 3));
  ringGeo.setAttribute("uv", new THREE.Float32BufferAttribute(ringUv, 2));
  ringGeo.setIndex(ringIdx);
  ringGeo.computeVertexNormals();
  const face = new THREE.Mesh(ringGeo, new THREE.MeshPhysicalMaterial({ map: canvasTexture(THREE, renderer, agateTexture(o.agate, o.crystal, o.rock), true), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }));
  face.receiveShadow = true;
  geode.add(face);

  // Druzy lining behind the crystals.
  const lining = new THREE.Mesh(
    new THREE.SphereGeometry(inner * 0.98, 64, 48, Math.PI, Math.PI),
    new THREE.MeshPhysicalMaterial({ color: new THREE.Color(o.crystal).multiplyScalar(0.35), roughness: 0.5, side: THREE.BackSide }),
  );
  geode.add(lining);

  // Crystals: hexagonal prisms with pyramidal tips, pointing at the centre of the cavity.
  const prism = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.05, 0.14), new THREE.Vector2(0, 0.23)].map((v) => v), 6);
  // Real amethyst is deep at the root and clears to a pale, almost white point.
  const pp = prism.attributes.position as T.BufferAttribute;
  const vc = new Float32Array(pp.count * 3);
  for (let i = 0; i < pp.count; i++) {
    const t = Math.min(1, pp.getY(i) / 0.23);
    const v = 0.4 + 0.75 * t * t;
    const w = Math.max(0, t - 0.7) * 0.9;
    vc.set([v + w, v + w * 0.9, v + w], i * 3);
  }
  prism.setAttribute("color", new THREE.Float32BufferAttribute(vc, 3));
  const count = Math.round(140 + o.density * 360);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(o.crystal),
    roughness: 0.06,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    specularIntensity: 1,
    ior: 1.54,
    iridescence: 0.25,
    iridescenceIOR: 1.3,
    emissive: new THREE.Color(o.crystal),
    emissiveIntensity: 0.05,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xf3e8ff),
    vertexColors: true,
    flatShading: true,
  });
  const crystals = new THREE.InstancedMesh(prism, crystalMat, count);
  crystals.castShadow = true;
  const r = seeded(31);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const tips: T.Vector3[] = [];
  const tipNormals: T.Vector3[] = [];
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const th = r() * Math.PI * 2;
    const ph = Math.acos(r() * 2 - 1);
    dir.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), -Math.abs(Math.sin(ph) * Math.sin(th)));
    if (dir.z > -0.08) dir.z = -0.08 - r() * 0.2;
    dir.normalize();
    pos.copy(dir).multiplyScalar(inner * 0.97);
    const inward = dir.clone().negate().add(new THREE.Vector3((r() - 0.5) * 0.7, (r() - 0.5) * 0.7, (r() - 0.5) * 0.7)).normalize();
    q.setFromUnitVectors(up, inward);
    const depth = -dir.z;
    const s = (0.55 + r() * 0.9) * (0.7 + depth * 0.8);
    sc.set(s, s * (0.9 + r() * 0.8), s);
    m.compose(pos, q, sc);
    crystals.setMatrixAt(i, m);
    col.set(o.crystal).offsetHSL((r() - 0.5) * 0.06, (r() - 0.5) * 0.2, (r() - 0.35) * 0.3);
    crystals.setColorAt(i, col);
    if (i % 3 === 0) {
      tips.push(pos.clone().add(inward.clone().multiplyScalar(0.23 * sc.y)));
      tipNormals.push(inward.clone().applyAxisAngle(new THREE.Vector3(r(), r(), r()).normalize(), 0.6));
    }
  }
  geode.add(crystals);

  // Sparkles: glints at crystal tips that flare when the moving light lines up with a facet.
  const sparkPos = new Float32Array(tips.length * 3);
  tips.forEach((t, i) => sparkPos.set([t.x, t.y, t.z], i * 3));
  const sparkCol = new Float32Array(tips.length * 3);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sparkPos, 3));
  sg.setAttribute("color", new THREE.Float32BufferAttribute(sparkCol, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: o.card ? 0.16 : 0.13, map: canvasTexture(THREE, renderer, glint(), true), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  geode.add(sparks);

  // Slate cradle.
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.9), new THREE.MeshPhysicalMaterial({ color: 0x2f3236, roughness: 0.55, clearcoat: 0.3 }));
  base.position.y = 0.08;
  base.castShadow = base.receiveShadow = true;
  pivot.add(base);

  const L = new THREE.Vector3();
  const V = new THREE.Vector3();
  const H = new THREE.Vector3();
  const wp = new THREE.Vector3();
  const wn = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  stage.onFrame((time) => {
    const t = stage.reduced ? 1.2 : time * (0.25 + o.lightSpeed * 0.9);
    spot.position.set(Math.cos(t) * 2.6, 1.9 + Math.sin(t * 0.7) * 0.6, 2.4 + Math.sin(t) * 0.8);
    geode.rotation.y = Math.sin(time * 0.2) * 0.12 * (stage.reduced ? 0 : 1) + o.tilt;
    geode.updateMatrixWorld();
    nm.getNormalMatrix(geode.matrixWorld);
    const ca = sg.attributes.color as T.BufferAttribute;
    stage.camera.getWorldPosition(V);
    for (let i = 0; i < tips.length; i++) {
      wp.copy(tips[i]).applyMatrix4(geode.matrixWorld);
      wn.copy(tipNormals[i]).applyMatrix3(nm).normalize();
      L.copy(spot.position).sub(wp).normalize();
      H.copy(V).sub(wp).normalize().add(L).normalize();
      const k = Math.pow(Math.max(0, wn.dot(H)), 40) * o.sparkle * 2.2;
      ca.setXYZ(i, k, k * 0.95, k * 1.05);
    }
    ca.needsUpdate = true;
  });
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Drag to tilt the geode; crystals flash as the light passes";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(70,58,46,.6);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }
  stage.start();
  return () => stage.dispose();
}
