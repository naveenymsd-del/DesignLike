import { createStage, studioLights, shadowFloor, contactShadow, canvasTexture, type ThreeNS } from "./_kit3d";
import { seeded } from "./_kit";

export interface Opts {
  liquid: string;
  glass: string;
  cap: string;
  facets: number;
  level: number;
  spin: number;
  sweep: string;
  card: boolean;
}

const SWEEPS: Record<string, [string, string, string]> = {
  sand: ["#f1e7d8", "#dccab0", "#b9a285"],
  blush: ["#f6e4df", "#e5c6bd", "#c49d92"],
  sage: ["#e5ebe1", "#c9d3c3", "#9eab98"],
};

/** The seamless studio sweep behind the bottle (also the poster frame while three.js loads). */
export function backdrop(o: Opts): string {
  const s = SWEEPS[o.sweep] || SWEEPS.sand;
  return `radial-gradient(70% 60% at 50% 38%, ${s[0]} 0%, ${s[1]} 58%, ${s[2]} 100%)`;
}

/** Travertine: warm stone with horizontal pores and veins, painted on canvas. */
function travertine(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#d9c9ae";
  g.fillRect(0, 0, 512, 256);
  const r = seeded(12);
  for (let i = 0; i < 70; i++) {
    const y = r() * 256;
    g.fillStyle = r() > 0.5 ? "rgba(255,248,235,.25)" : "rgba(150,120,85,.18)";
    g.fillRect(0, y, 512, 1 + r() * 4);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = "rgba(120,95,60,.35)";
    g.beginPath();
    g.ellipse(r() * 512, r() * 256, 1 + r() * 5, 0.5 + r() * 1.2, 0, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0, 1.3, 6.5],
    target: [0, 0.6, 0],
    fov: 30,
    exposure: 1.05,
    autoRotate: o.spin,
    maxPitch: 0.25,
    label: "A faceted glass perfume bottle with a gold cap turning on a stone plinth",
    warmth: 0.6,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer } = stage;

  const key = studioLights(THREE, scene, 2.4, 2.2);
  key.position.set(-2.6, 4.6, 2.2);
  // A rim light behind the bottle makes the glass edges and facets glow.
  const rim = new THREE.DirectionalLight(0xfff1dc, 2.6);
  rim.position.set(1.5, 2.5, -3.5);
  scene.add(rim);
  // A painted backdrop card inside the scene, so the glass has something real to refract.
  const sw = SWEEPS[o.sweep] || SWEEPS.sand;
  const bc = document.createElement("canvas");
  bc.width = 64;
  bc.height = 256;
  const bg2 = bc.getContext("2d");
  if (bg2) {
    const gr = bg2.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, sw[2]);
    gr.addColorStop(0.45, sw[0]);
    gr.addColorStop(0.75, sw[1]);
    gr.addColorStop(1, sw[2]);
    bg2.fillStyle = gr;
    bg2.fillRect(0, 0, 64, 256);
  }
  const card = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ map: canvasTexture(THREE, renderer, bc, true), toneMapped: false }));
  card.position.set(0, 2.2, -4.5);
  scene.add(card);
  const floor = shadowFloor(THREE, 12, 0.28);
  scene.add(floor);
  const blob = contactShadow(THREE, 3.2, 0.35);
  blob.position.y = 0.002;
  scene.add(blob);

  // Turntable plinth in travertine.
  const stone = canvasTexture(THREE, renderer, travertine(), true);
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.18, 0.22, 96),
    new THREE.MeshPhysicalMaterial({ map: stone, color: 0xd8c3a3, roughness: 0.7, bumpMap: stone, bumpScale: 0.25 }),
  );
  plinth.position.y = 0.11 - 0.82;
  plinth.castShadow = plinth.receiveShadow = true;
  pivot.add(plinth);
  const bottle = new THREE.Group();
  bottle.position.y = 0.22 - 0.82;
  pivot.add(bottle);

  const facets = Math.max(4, Math.round(o.facets));
  // Outer glass profile: thick base, straight shoulders, short neck.
  const outer = [
    [0, 0], [0.6, 0], [0.66, 0.03], [0.69, 0.1], [0.69, 1.02], [0.66, 1.1], [0.52, 1.18], [0.24, 1.24], [0.17, 1.28], [0.17, 1.36], [0, 1.36],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const glassGeo = new THREE.LatheGeometry(outer, facets);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(o.glass),
    metalness: 0,
    roughness: 0.03,
    transmission: 1,
    thickness: 0.9,
    ior: 1.52,
    attenuationColor: new THREE.Color(o.glass),
    attenuationDistance: 2.4,
    specularIntensity: 1,
    envMapIntensity: 0.9,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    flatShading: true,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.castShadow = true;
  bottle.add(glass);

  // The perfume: opaque inner volume so it shows through the transmissive glass.
  const lvl = 0.18 + o.level * 0.78;
  const inner = [[0, 0.16], [0.54, 0.16], [0.58, 0.2], [0.58, lvl], [0, lvl]].map(([x, y]) => new THREE.Vector2(x, y));
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(o.liquid),
    roughness: 0.12,
    metalness: 0,
    emissive: new THREE.Color(o.liquid),
    emissiveIntensity: 0.18,
    clearcoat: 1,
    sheen: 0.4,
    sheenColor: new THREE.Color(o.liquid).lerp(new THREE.Color("#ffffff"), 0.5),
  });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(inner, facets * 4), liquidMat);
  bottle.add(liquid);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.12, 12), new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, roughness: 0.2, transmission: 0, transparent: true, opacity: 0.55 }));
  tube.position.y = 0.76;
  bottle.add(tube);

  // Cap: faceted to match the bottle, with a polished collar.
  const capColors: Record<string, [string, number, number]> = { gold: ["#d6ac62", 1, 0.2], chrome: ["#e6e8ea", 1, 0.06], onyx: ["#141416", 0.1, 0.12] };
  const [cc, cm, cr] = capColors[o.cap] || capColors.gold;
  const capMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(cc), metalness: cm, roughness: cr, envMapIntensity: 2.2, clearcoat: o.cap === "onyx" ? 1 : 0.3, clearcoatRoughness: 0.05, flatShading: true });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 48), new THREE.MeshPhysicalMaterial({ color: 0xd9b16a, metalness: 1, roughness: 0.15 }));
  collar.position.y = 1.39;
  bottle.add(collar);
  const capGeo = new THREE.CylinderGeometry(0.3, 0.32, 0.5, facets, 1);
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = 1.67;
  cap.castShadow = true;
  bottle.add(cap);
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.07, facets, 1), capMat);
  capTop.position.y = 1.955;
  bottle.add(capTop);
  for (const m of [plinth, cap, capTop, collar]) m.receiveShadow = true;

  stage.onFrame((time) => {
    // A barely-there bob so the turntable shot feels alive.
    bottle.position.y = 0.22 - 0.82 + Math.sin(time * 0.9) * 0.004;
  });
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Drag to turn the bottle and watch the light bend through the glass";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(80,62,40,.6);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }
  stage.start();
  return () => stage.dispose();
}
