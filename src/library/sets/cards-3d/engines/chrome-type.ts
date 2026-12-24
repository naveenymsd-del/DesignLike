import type * as T from "three";
import { createStage, studioLights, type ThreeNS } from "./_kit3d";

export interface Opts {
  text: string;
  tint: string;
  inflate: number;
  roughness: number;
  sweep: string;
  float: number;
  mirror: boolean;
  card: boolean;
}

const SWEEPS: Record<string, [string, string, string, string]> = {
  graphite: ["#d9dbde", "#a9adb3", "#6f747b", "#8a8f96"],
  ice: ["#eef3f6", "#c9d6de", "#93a6b3", "#a9bac5"],
  peach: ["#f6e6dc", "#e3c2b0", "#b48a76", "#c9a18d"],
};

export function backdrop(o: Opts): string {
  const s = SWEEPS[o.sweep] || SWEEPS.graphite;
  return `radial-gradient(80% 65% at 50% 35%, ${s[0]} 0%, ${s[1]} 55%, ${s[2]} 100%)`;
}

/** Separable box blur on a Float32 field, run three times (close to a Gaussian). */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  let a: Float32Array = src;
  let b: Float32Array = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      let acc = 0;
      for (let x = -r; x <= r; x++) acc += a[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[y * w + x] = acc / (2 * r + 1);
        acc += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)];
      }
    }
    [a, b] = [b, a];
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += a[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        b[y * w + x] = acc / (2 * r + 1);
        acc += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x];
      }
    }
    [a, b] = [b, a];
  }
  return a;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const s = SWEEPS[o.sweep] || SWEEPS.graphite;
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0, 0.55, 6.4],
    target: [0, 0.35, 0],
    fov: 30,
    exposure: 1.1,
    autoRotate: 0,
    maxPitch: 0.04,
    maxYaw: 0.55,
    label: `The word ${o.text} in inflated chrome, floating above a reflective studio floor`,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot } = stage;
  studioLights(THREE, scene, 1.4, 3);

  // 1. Render the word into a mask, 2. blur it, 3. turn the blur into a pillow-shaped height field.
  const word = (o.text || "Chrome").slice(0, 12);
  const MW = o.card ? 512 : 768;
  const MH = Math.round(MW * 0.34);
  const mc = document.createElement("canvas");
  mc.width = MW;
  mc.height = MH;
  const mg = mc.getContext("2d");
  const fam = getComputedStyle(root).getPropertyValue("--font-display").trim();
  const font = `${fam ? fam + "," : ""}"Arial Black","Helvetica Neue",Arial,sans-serif`;
  let fs = MH * 0.72;
  const field = new Float32Array(MW * MH);
  if (mg) {
    mg.fillStyle = "#000";
    mg.fillRect(0, 0, MW, MH);
    mg.font = `800 ${fs}px ${font}`;
    while (mg.measureText(word).width > MW * 0.86 && fs > 10) {
      fs -= 2;
      mg.font = `800 ${fs}px ${font}`;
    }
    mg.fillStyle = "#fff";
    mg.textAlign = "center";
    mg.textBaseline = "middle";
    mg.fillText(word, MW / 2, MH * 0.53);
    const px = mg.getImageData(0, 0, MW, MH).data;
    for (let i = 0; i < MW * MH; i++) field[i] = px[i * 4] / 255;
  }
  const rad = Math.max(2, Math.round(fs * 0.07));
  const soft = blur(field, MW, MH, rad);
  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = MW;
  alphaCanvas.height = MH;
  const ag = alphaCanvas.getContext("2d");
  if (ag) {
    const img = ag.createImageData(MW, MH);
    for (let i = 0; i < MW * MH; i++) {
      const v = Math.max(0, Math.min(1, (soft[i] - 0.44) / 0.12));
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v * 255;
      img.data[i * 4 + 3] = 255;
    }
    ag.putImageData(img, 0, 0);
  }
  const alphaTex = new THREE.CanvasTexture(alphaCanvas);

  const width = 4.6;
  const height = width * (MH / MW);
  const segX = o.card ? 220 : 340;
  const segY = Math.round(segX * (MH / MW));
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position as T.BufferAttribute;
  const uv = geo.attributes.uv as T.BufferAttribute;
  const depth = 0.12 + o.inflate * 0.3;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    const x = Math.min(MW - 1, Math.round(u * (MW - 1)));
    const y = Math.min(MH - 1, Math.round((1 - v) * (MH - 1)));
    const m = soft[y * MW + x];
    const k = Math.max(0, (m - 0.5) * 2);
    pos.setZ(i, Math.sqrt(k) * depth * (0.75 + 0.25 * k));
  }
  geo.computeVertexNormals();

  const chrome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(o.tint),
    metalness: 1,
    roughness: o.roughness,
    envMapIntensity: 1.35,
    clearcoat: 0.6,
    clearcoatRoughness: 0.04,
    alphaMap: alphaTex,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  const makeWord = () => {
    const g = new THREE.Group();
    const front = new THREE.Mesh(geo, chrome);
    const back = new THREE.Mesh(geo, chrome);
    back.scale.z = -1;
    front.castShadow = back.castShadow = true;
    g.add(front, back);
    return g;
  };
  const lift = 0.95;
  const wordGroup = makeWord();
  wordGroup.position.y = lift;
  pivot.add(wordGroup);
  pivot.position.y = 0;

  // Reflective floor: a mirrored copy under a translucent, fading floor.
  const floorY = 0;
  const fc = document.createElement("canvas");
  fc.width = 8;
  fc.height = 256;
  const fg = fc.getContext("2d");
  if (fg) {
    const gr = fg.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#000");
    gr.addColorStop(0.55, "#fff");
    gr.addColorStop(1, "#fff");
    fg.fillStyle = gr;
    fg.fillRect(0, 0, 8, 256);
  }
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshPhysicalMaterial({ color: new THREE.Color(s[3]), roughness: 0.35, metalness: 0, transparent: true, opacity: o.mirror ? 0.78 : 0.97, alphaMap: new THREE.CanvasTexture(fc), depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, floorY, -5);
  floor.receiveShadow = true;
  scene.add(floor);
  let mirrorGroup: T.Group | null = null;
  if (o.mirror) {
    mirrorGroup = makeWord();
    mirrorGroup.scale.y = -1;
    mirrorGroup.position.y = -lift;
    pivot.add(mirrorGroup);
  }
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.ShadowMaterial({ opacity: 0.22 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.set(0, floorY + 0.001, -3);
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  stage.onFrame((time) => {
    const f = o.float;
    const y = lift + Math.sin(time * 1.1 * f) * 0.06 * Math.min(1, f * 2);
    const sway = Math.sin(time * 0.6 * f) * 0.12 * Math.min(1, f * 2);
    const roll = Math.sin(time * 0.8 * f + 1) * 0.03;
    wordGroup.position.y = y;
    wordGroup.rotation.set(0, sway, roll);
    if (mirrorGroup) {
      mirrorGroup.position.y = -y;
      mirrorGroup.rotation.set(0, sway, -roll);
    }
  });
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Drag to turn the letters under the studio lights";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(60,60,66,.6);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }
  stage.start();
  return () => stage.dispose();
}
