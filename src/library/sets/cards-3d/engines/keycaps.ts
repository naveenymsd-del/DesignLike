import type * as T from "three";
import { createStage, studioLights, shadowFloor, contactShadow, canvasTexture, type ThreeNS } from "./_kit3d";

export interface Opts {
  word: string;
  palette: string;
  accent: string;
  travel: number;
  snap: number;
  profile: string;
  autotype: boolean;
  card: boolean;
}

const PALETTES: Record<string, { bg: [string, string, string]; cap: string; mod: string; ink: string; case: string }> = {
  retro: { bg: ["#f3ede1", "#e2d8c4", "#bfb196"], cap: "#ece4d2", mod: "#a9a59c", ink: "#3a3631", case: "#d9d3c6" },
  matcha: { bg: ["#eef1e6", "#d5dec7", "#a9b799"], cap: "#f2efe3", mod: "#9cb07e", ink: "#2f3a24", case: "#c9d2bb" },
  sky: { bg: ["#eef3f7", "#d3e0ea", "#a3b8c8"], cap: "#f6f7f8", mod: "#9fb9cf", ink: "#24384a", case: "#c3ccd4" },
};

export function backdrop(o: Opts): string {
  const p = PALETTES[o.palette] || PALETTES.retro;
  return `radial-gradient(75% 70% at 45% 30%, ${p.bg[0]} 0%, ${p.bg[1]} 55%, ${p.bg[2]} 100%)`;
}

/** Welds coincident vertices so normals are smooth across the seams of a deformed box. */
function weld(THREE: ThreeNS, geo: T.BufferGeometry): T.BufferGeometry {
  const pos = geo.attributes.position as T.BufferAttribute;
  const index = geo.index;
  const map = new Map<string, number>();
  const verts: number[] = [];
  const remap: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const k = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    let j = map.get(k);
    if (j === undefined) {
      j = verts.length / 3;
      map.set(k, j);
      verts.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    }
    remap.push(j);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  const idx: number[] = [];
  if (index) for (let i = 0; i < index.count; i++) idx.push(remap[index.getX(i)]);
  out.setIndex(idx);
  out.computeVertexNormals();
  geo.dispose();
  return out;
}

/** A sculpted keycap: rounded, tapered towards the top, with a cylindrical dish. */
function keycapGeometry(THREE: ThreeNS, w: number, tall: boolean): { geo: T.BufferGeometry; top: number; topW: number; topD: number; dish: number } {
  const h = tall ? 0.62 : 0.44;
  const box = new THREE.BoxGeometry(1, 1, 1, 14, 8, 14);
  const p = box.attributes.position as T.BufferAttribute;
  const r = 0.16;
  const v = new THREE.Vector3();
  const q = new THREE.Vector3();
  const topTaper = tall ? 0.74 : 0.8;
  const dish = tall ? 0.05 : 0.035;
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    q.set(Math.max(-0.5 + r, Math.min(0.5 - r, v.x)), Math.max(-0.5 + r, Math.min(0.5 - r, v.y)), Math.max(-0.5 + r, Math.min(0.5 - r, v.z)));
    const d = v.clone().sub(q);
    if (d.lengthSq() > 1e-9) v.copy(q).add(d.normalize().multiplyScalar(r));
    const t = v.y + 0.5;
    const sx = (w - 0.06) * (1 - (1 - topTaper) * t);
    const sz = 0.94 * (1 - (1 - topTaper) * t);
    let x = v.x * sx;
    let y = v.y * h + h / 2;
    const z = v.z * sz - t * 0.05;
    const halfTop = (sx * 0.5) * 0.92;
    const k = Math.max(0, Math.min(1, (t - 0.82) / 0.18));
    y -= dish * k * Math.max(0, 1 - (x / halfTop) * (x / halfTop));
    x *= 1;
    p.setXYZ(i, x, y, z);
  }
  return { geo: weld(THREE, box), top: h, topW: (w - 0.06) * topTaper, topD: 0.94 * topTaper, dish };
}

function legendCanvas(ch: string, ink: string, small: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (!g) return c;
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = ink;
  g.textAlign = small ? "left" : "center";
  g.textBaseline = small ? "top" : "middle";
  g.font = `600 ${small ? 26 : 70}px "Helvetica Neue","Segoe UI",Arial,sans-serif`;
  g.fillText(ch, small ? 18 : 64, small ? 18 : 64);
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const pal = PALETTES[o.palette] || PALETTES.retro;
  const letters = Array.from((o.word || "TYPE").toUpperCase().replace(/\s+/g, "").slice(0, 8));
  if (!letters.length) letters.push("K");
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0, 5.4, 7.6],
    target: [0, 0.1, 0.15],
    fov: 26,
    exposure: 1.0,
    autoRotate: 0,
    maxPitch: 0.2,
    maxYaw: 0.45,
    label: `A row of sculpted mechanical keycaps spelling ${letters.join("")}`,
    warmth: 0.3,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer, camera, canvas } = stage;
  const key = studioLights(THREE, scene, 2.2, 4);
  key.position.set(-3, 5.5, 3.5);
  scene.add(shadowFloor(THREE, 30, 0.22));

  const n = letters.length + 1;
  const spacing = 1.04;
  const keys: { group: T.Group; s: number; v: number; target: number; label: string }[] = [];
  const board = new THREE.Group();
  pivot.add(board);
  const totalW = (n - 1) * spacing + 1.6 + 0.5;
  board.scale.setScalar(Math.min(1, 6.2 / (totalW + 0.6)));

  // Anodised aluminium case and a brushed plate.
  const caseW = totalW + 0.5;
  const caseGeo = weld(THREE, (() => {
    const b = new THREE.BoxGeometry(1, 1, 1, 10, 4, 10);
    const p = b.attributes.position as T.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const r = 0.08;
      const qx = Math.max(-0.5 + r, Math.min(0.5 - r, x));
      const qz = Math.max(-0.5 + r, Math.min(0.5 - r, z));
      const dx = x - qx;
      const dz = z - qz;
      const l = Math.hypot(dx, dz) || 1;
      const nx = Math.abs(dx) + Math.abs(dz) > 1e-6 ? qx + (dx / l) * r : x;
      const nz = Math.abs(dx) + Math.abs(dz) > 1e-6 ? qz + (dz / l) * r : z;
      p.setXYZ(i, nx * caseW, y * 0.34 - 0.17, nz * 1.9);
    }
    return b;
  })());
  const caseMesh = new THREE.Mesh(caseGeo, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(pal.case), metalness: 0.35, roughness: 0.48, clearcoat: 0.1 }));
  caseMesh.castShadow = caseMesh.receiveShadow = true;
  caseMesh.position.y = 0.17;
  board.add(caseMesh);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(caseW - 0.3, 0.04, 1.55), new THREE.MeshPhysicalMaterial({ color: 0x2a2b2e, metalness: 0.6, roughness: 0.55 }));
  plate.position.y = 0.33;
  plate.receiveShadow = true;
  board.add(plate);
  const blob = contactShadow(THREE, caseW * 1.5, 0.35);
  blob.scale.set(1, 0.45, 1);
  blob.position.y = 0.002;
  board.add(blob);

  const tall = o.profile === "sa";
  const capMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(pal.cap), roughness: 0.62, metalness: 0, sheen: 0.3, sheenRoughness: 0.8, sheenColor: new THREE.Color("#ffffff") });
  const modMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(pal.mod), roughness: 0.6, metalness: 0 });
  const accMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(o.accent), roughness: 0.55, metalness: 0, clearcoat: 0.1 });
  const housingMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1c1f, roughness: 0.4 });
  const stemMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(o.accent).lerp(new THREE.Color("#ffffff"), 0.2), roughness: 0.35 });
  const one = keycapGeometry(THREE, 1, tall);
  const wide = keycapGeometry(THREE, 1.6, tall);
  const items = [...letters.map((l) => ({ label: l, w: 1, mat: capMat, geo: one })), { label: "↵", w: 1.6, mat: accMat, geo: wide }];
  let x = -(items.reduce((s, it) => s + it.w * spacing, 0) - spacing * 0.0) / 2;
  items.forEach((it, i) => {
    const cx = x + (it.w * spacing) / 2;
    x += it.w * spacing;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.62 * it.w, 0.16, 0.62), housingMat);
    housing.position.set(cx, 0.42, 0);
    board.add(housing);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.22), stemMat);
    stem.position.set(cx, 0.52, 0);
    board.add(stem);
    const group = new THREE.Group();
    group.position.set(cx, 0.5, 0);
    const cap = new THREE.Mesh(it.geo.geo, i === items.length - 1 ? it.mat : i % 4 === 3 ? modMat : it.mat);
    cap.castShadow = cap.receiveShadow = true;
    group.add(cap);
    const tex = canvasTexture(THREE, renderer, legendCanvas(it.label, i % 4 === 3 && i !== items.length - 1 ? "#ffffff" : pal.ink, false), true);
    const lw = it.geo.topW * 0.86;
    const ld = it.geo.topD * 0.86;
    const lg = new THREE.PlaneGeometry(lw, ld, 12, 12);
    lg.rotateX(-Math.PI / 2);
    const lp = lg.attributes.position as T.BufferAttribute;
    for (let k = 0; k < lp.count; k++) {
      const px = lp.getX(k);
      const halfTop = it.geo.topW * 0.46;
      lp.setY(k, it.geo.top - it.geo.dish * Math.max(0, 1 - (px / halfTop) * (px / halfTop)) + 0.004);
      lp.setZ(k, lp.getZ(k) - 0.05);
    }
    lg.computeVertexNormals();
    const legend = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
    if (it.w > 1) legend.scale.setScalar(0.62);
    group.add(legend);
    board.add(group);
    keys.push({ group, s: 0, v: 0, target: 0, label: it.label });
  });

  // Accessible, focusable proxies for each key.
  const sr = document.createElement("div");
  sr.style.cssText = "position:absolute;left:12px;top:12px;display:flex;gap:4px;";
  root.appendChild(sr);
  const proxies = keys.map((k, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = k.label;
    b.setAttribute("aria-label", i === keys.length - 1 ? "Press the return key" : `Press the ${k.label} key`);
    b.style.cssText = "position:relative;width:1px;height:1px;padding:0;margin:0;overflow:hidden;clip:rect(0 0 0 0);border:0;";
    b.addEventListener("pointerdown", (e) => e.preventDefault());
    b.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        press(i);
      }
    });
    b.addEventListener("keyup", (e) => {
      if (e.key === "Enter" || e.key === " ") release(i);
    });
    sr.appendChild(b);
    return b;
  });
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Click a key or type the letters on your keyboard";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(40,40,38,.55);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }
  stage.onDispose(() => sr.remove());

  const travel = 0.08 + o.travel * 0.04;
  const press = (i: number) => {
    keys[i].target = 1;
    stage.renderOnce();
  };
  const release = (i: number) => {
    keys[i].target = 0;
    stage.renderOnce();
  };
  const ray = new THREE.Raycaster();
  let held = -1;
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(keys.map((k) => k.group), true);
    if (!hits.length) return -1;
    let obj: T.Object3D | null = hits[0].object;
    while (obj && !keys.some((k) => k.group === obj)) obj = obj.parent;
    return keys.findIndex((k) => k.group === obj);
  };
  const onDown = (e: PointerEvent) => {
    if (o.card) return;
    const i = pick(e);
    if (i >= 0) {
      held = i;
      press(i);
      e.stopImmediatePropagation();
    }
  };
  const onUp = () => {
    if (held >= 0) release(held);
    held = -1;
  };
  canvas.addEventListener("pointerdown", onDown, { capture: true });
  window.addEventListener("pointerup", onUp);
  const down = new Set<string>();
  const onKey = (e: KeyboardEvent) => {
    if (o.card || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
    const rect = root.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const k = e.key === "Enter" ? "↵" : e.key.toUpperCase();
    keys.forEach((kk, i) => {
      if (kk.label === k) {
        press(i);
        down.add(k);
      }
    });
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const k = e.key === "Enter" ? "↵" : e.key.toUpperCase();
    if (!down.has(k)) return;
    down.delete(k);
    keys.forEach((kk, i) => kk.label === k && release(i));
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKeyUp);
  stage.onDispose(() => {
    canvas.removeEventListener("pointerdown", onDown, { capture: true });
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("keyup", onKeyUp);
    proxies.forEach((b) => b.remove());
  });

  const stiff = 500 + o.snap * 900;
  let typeClock = 0;
  stage.onFrame((time, dt) => {
    if ((o.card || o.autotype) && !stage.reduced && held < 0 && down.size === 0) {
      typeClock += dt;
      const period = keys.length * 0.2 + 1.8;
      const tt = typeClock % period;
      keys.forEach((k, i) => {
        const t0 = i * 0.2;
        k.target = tt > t0 && tt < t0 + 0.11 ? 1 : 0;
      });
    }
    // Each cap is a stiff spring: fast travel, a small overshoot on the way back up.
    for (const k of keys) {
      if (stage.reduced) {
        k.s = k.target;
        k.v = 0;
        k.group.position.y = 0.5 - k.s * travel;
        continue;
      }
      const steps = 4;
      const h = dt / steps;
      for (let s = 0; s < steps; s++) {
        const a = (k.target - k.s) * stiff - k.v * 24;
        k.v += a * h;
        k.s += k.v * h;
      }
      k.s = Math.min(1.08, k.s);
      k.group.position.y = 0.5 - k.s * travel;
      k.group.rotation.x = k.s * 0.02;
    }
    void time;
  });
  stage.start();
  return () => stage.dispose();
}
