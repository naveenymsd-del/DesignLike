import type * as T from "three";
import { createStage, studioLights, shadowFloor, canvasTexture, type ThreeNS } from "./_kit3d";
import { seeded } from "./_kit";

export interface Opts {
  text: string;
  cloth: string;
  ink: string;
  wind: number;
  gusts: number;
  pole: string;
  fabric: string;
  card: boolean;
}

export function backdrop(o: Opts): string {
  return `linear-gradient(180deg, #b9d3e3 0%, #dce8ee 48%, #efe6d6 100%), ${o.cloth}`;
}

function clothCanvas(o: Opts, font: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = o.cloth;
  g.fillRect(0, 0, 1024, 640);
  // Woven texture: fine warp and weft.
  for (let x = 0; x < 1024; x += 3) {
    g.fillStyle = x % 6 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.04)";
    g.fillRect(x, 0, 1, 640);
  }
  for (let y = 0; y < 640; y += 3) {
    g.fillStyle = y % 6 ? "rgba(0,0,0,.03)" : "rgba(255,255,255,.03)";
    g.fillRect(0, y, 1024, 1);
  }
  // Hem with running stitches.
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.setLineDash([10, 8]);
  g.lineWidth = 2;
  g.strokeRect(26, 40, 972, 574);
  g.setLineDash([]);
  g.fillStyle = "rgba(0,0,0,.18)";
  g.fillRect(0, 0, 1024, 26);
  // Screen-printed lettering, slightly ink-starved at the edges.
  const text = o.text || "Open";
  let fs = 260;
  g.font = `800 ${fs}px ${font}`;
  while (g.measureText(text).width > 860 && fs > 40) {
    fs -= 6;
    g.font = `800 ${fs}px ${font}`;
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = o.ink;
  g.fillText(text, 512, 330);
  const r = seeded(4);
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.25})`;
    g.fillRect(r() * 1024, 140 + r() * 380, 2, 2);
  }
  g.globalCompositeOperation = "destination-over";
  g.fillStyle = o.cloth;
  g.fillRect(0, 0, 1024, 640);
  g.globalCompositeOperation = "source-over";
  g.font = `600 30px ${font}`;
  g.globalAlpha = 0.75;
  g.fillStyle = o.ink;
  g.fillText("Est. sample · open all summer", 512, 540);
  g.globalAlpha = 1;
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0.3, 0.2, 6.2],
    target: [0, 0.2, 0],
    fov: 32,
    exposure: 1.1,
    autoRotate: 0,
    maxPitch: 0.25,
    maxYaw: 0.6,
    label: `A cloth banner printed with ${o.text}, rippling in the wind`,
    warmth: 0.5,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer, canvas, camera } = stage;
  const key = studioLights(THREE, scene, 2.4, 3);
  key.position.set(-3, 4, 4);
  const floor = shadowFloor(THREE, 30, 0.1);
  floor.position.y = -2.1;
  scene.add(floor);
  scene.add(new THREE.HemisphereLight(0xdfefff, 0xe8d9bf, 0.6));

  const cols = o.card ? 24 : 34;
  const rows = Math.round(cols * 0.62);
  const W = 3.8;
  const H = W * 0.62;
  const geo = new THREE.PlaneGeometry(W, H, cols - 1, rows - 1);
  const pos = geo.attributes.position as T.BufferAttribute;
  const n = cols * rows;
  const p = new Float32Array(n * 3);
  const prev = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = prev[i * 3] = pos.getX(i);
    p[i * 3 + 1] = prev[i * 3 + 1] = pos.getY(i) + 0.15;
    p[i * 3 + 2] = prev[i * 3 + 2] = 0;
  }
  const rest = W / (cols - 1);
  const restD = rest * Math.SQRT2;
  const fam = getComputedStyle(root).getPropertyValue("--font-display").trim();
  const tex = canvasTexture(THREE, renderer, clothCanvas(o, `${fam ? fam + "," : ""}"Arial Black","Helvetica Neue",Arial,sans-serif`), true);
  const silk = o.fabric === "silk";
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex,
    roughness: silk ? 0.45 : 0.88,
    sheen: 1,
    sheenRoughness: silk ? 0.3 : 0.7,
    sheenColor: new THREE.Color(o.cloth).lerp(new THREE.Color("#ffffff"), silk ? 0.6 : 0.3),
    side: THREE.DoubleSide,
  });
  const cloth = new THREE.Mesh(geo, mat);
  cloth.castShadow = true;
  pivot.add(cloth);

  // Pole with finials.
  const poleMat = o.pole === "wood"
    ? new THREE.MeshPhysicalMaterial({ color: 0x8a5a34, roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.3 })
    : new THREE.MeshPhysicalMaterial({ color: 0xd3a85a, metalness: 1, roughness: 0.22 });
  const topY = H / 2 + 0.15;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, W + 0.5, 32), poleMat);
  pole.rotation.z = Math.PI / 2;
  pole.position.y = topY + 0.02;
  pole.castShadow = true;
  pivot.add(pole);
  for (const s of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 32, 16), poleMat);
    fin.position.set(s * (W / 2 + 0.28), topY + 0.02, 0);
    pivot.add(fin);
  }
  const cordMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.9 });
  for (const s of [-1, 1]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.4, 8), cordMat);
    cord.position.set(s * (W / 2 + 0.05) * 0.5, topY + 0.6, 0);
    cord.rotation.z = s * 0.95;
    pivot.add(cord);
  }

  const idx = (x: number, y: number) => y * cols + x;
  const satisfy = (a: number, b: number, len: number) => {
    const ax = a * 3, bx = b * 3;
    const dx = p[bx] - p[ax], dy = p[bx + 1] - p[ax + 1], dz = p[bx + 2] - p[ax + 2];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
    const diff = ((d - len) / d) * 0.5;
    const pa = a >= cols, pb = b >= cols; // top row is pinned
    const ka = pa ? (pb ? 1 : 2) : 0;
    const kb = pb ? (pa ? 1 : 2) : 0;
    if (ka) { p[ax] += dx * diff * ka; p[ax + 1] += dy * diff * ka; p[ax + 2] += dz * diff * ka; }
    if (kb) { p[bx] -= dx * diff * kb; p[bx + 1] -= dy * diff * kb; p[bx + 2] -= dz * diff * kb; }
  };
  const push = { x: 0, y: 0, active: 0 };
  const ray = new THREE.Raycaster();
  const onMove = (e: PointerEvent) => {
    if (o.card) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)), camera);
    const hit = ray.intersectObject(cloth)[0];
    if (hit) {
      const local = cloth.worldToLocal(hit.point.clone());
      push.x = local.x;
      push.y = local.y;
      push.active = 1;
    }
  };
  canvas.addEventListener("pointermove", onMove);
  stage.onDispose(() => canvas.removeEventListener("pointermove", onMove));
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Brush the pointer across the banner to push the cloth";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(50,60,70,.6);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }

  const step = (time: number, dt: number) => {
    const h = Math.min(dt, 1 / 30);
    const gust = 0.5 + 0.5 * Math.sin(time * 0.7) * Math.sin(time * 1.9 + 1) * o.gusts;
    const wind = o.wind * 2.4 * (0.45 + gust);
    for (let y = 1; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const i = idx(x, y) * 3;
        const vx = (p[i] - prev[i]) * 0.985;
        const vy = (p[i + 1] - prev[i + 1]) * 0.985;
        const vz = (p[i + 2] - prev[i + 2]) * 0.985;
        prev[i] = p[i];
        prev[i + 1] = p[i + 1];
        prev[i + 2] = p[i + 2];
        const ripple = Math.sin(x * 0.45 - time * 4.2 + y * 0.2) * 0.6 + Math.sin(y * 0.6 + time * 2.7) * 0.3;
        // Travelling pressure waves: some panels are pushed, some pulled, so folds roll across the cloth.
        const ty = y / (rows - 1);
        let fz = wind * 7 * (0.35 + ripple * 1.3) * (0.4 + ty);
        let fx = wind * 1.6 * (0.5 + 0.5 * Math.sin(time * 1.3 + y * 0.3));
        if (push.active > 0.01) {
          const dx = p[i] - push.x, dy = p[i + 1] - push.y;
          const d2 = dx * dx + dy * dy;
          fz -= Math.exp(-d2 / 0.12) * 14 * push.active;
          fx += dx * Math.exp(-d2 / 0.12) * 3 * push.active;
        }
        p[i] += vx + fx * h * h;
        p[i + 1] += vy - 9.8 * h * h;
        p[i + 2] += vz + fz * h * h;
      }
    push.active *= 0.9;
    for (let it = 0; it < 8; it++) {
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          if (x < cols - 1) satisfy(idx(x, y), idx(x + 1, y), rest);
          if (y < rows - 1) satisfy(idx(x, y), idx(x, y + 1), rest);
          if (it % 2 === 0 && x < cols - 1 && y < rows - 1) {
            satisfy(idx(x, y), idx(x + 1, y + 1), restD);
            satisfy(idx(x + 1, y), idx(x, y + 1), restD);
          }
        }
    }
    for (let i = 0; i < n; i++) pos.setXYZ(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  };
  // Settle the cloth before the first frame so it never starts as a flat sheet.
  for (let i = 0; i < 150; i++) step(i / 60, 1 / 60);
  let simTime = 150 / 60;
  stage.onFrame((_time, dt) => {
    if (stage.reduced) return;
    simTime += dt;
    step(simTime, dt);
  });
  stage.start();
  return () => stage.dispose();
}
