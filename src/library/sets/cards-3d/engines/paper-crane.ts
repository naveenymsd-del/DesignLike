import { createStage, studioLights, shadowFloor, canvasTexture, type ThreeNS } from "./_kit3d";
import { seeded } from "./_kit";

export interface Opts {
  paper: string;
  reverse: string;
  speed: number;
  flap: number;
  cycle: boolean;
  table: string;
  card: boolean;
}

const TABLES: Record<string, [string, string, string]> = {
  linen: ["#f4efe6", "#e4dccd", "#c2b6a2"],
  mist: ["#eef1f2", "#d7dee1", "#aab6bb"],
  clay: ["#f3e4da", "#e2c8b8", "#bf9a86"],
};

export function backdrop(o: Opts): string {
  const t = TABLES[o.table] || TABLES.linen;
  return `radial-gradient(70% 70% at 50% 35%, ${t[0]} 0%, ${t[1]} 55%, ${t[2]} 100%)`;
}

type V3 = [number, number, number];

/** The folded crane: 20 flat paper facets (body, neck, head, tail, wings). */
function craneTriangles(): V3[][] {
  const F: V3 = [0.32, 0.02, 0], B: V3 = [-0.32, 0.02, 0], Tp: V3 = [0, 0.15, 0], Bt: V3 = [0, -0.17, 0];
  const L: V3 = [0, 0, 0.09], R: V3 = [0, 0, -0.09];
  const N: V3 = [0.62, 0.52, 0], H: V3 = [0.76, 0.42, 0], Na: V3 = [0.6, 0.47, 0.016], Nb: V3 = [0.6, 0.47, -0.016];
  const Fa: V3 = [0.2, 0.05, 0.028], Fb: V3 = [0.2, 0.05, -0.028];
  const Tl: V3 = [-0.68, 0.5, 0], Ba: V3 = [-0.2, 0.05, 0.028], Bb: V3 = [-0.2, 0.05, -0.028];
  const Wf: V3 = [0.13, 0.13, 0], Wb: V3 = [-0.13, 0.13, 0];
  const WL: V3 = [-0.08, 0.36, 0.8], WLf: V3 = [0.22, 0.2, 0.56], WR: V3 = [-0.08, 0.36, -0.8], WRf: V3 = [0.22, 0.2, -0.56];
  return [
    [F, Tp, L], [F, L, Bt], [B, L, Tp], [B, Bt, L], [F, R, Tp], [F, Bt, R], [B, Tp, R], [B, R, Bt],
    [Fa, N, F], [Fb, F, N], [Fa, Fb, N],
    [N, H, Na], [N, Nb, H],
    [Ba, B, Tl], [Bb, Tl, B], [Ba, Tl, Bb],
    [Wf, Wb, WL], [Wf, WL, WLf], [Wf, WR, Wb], [Wf, WRf, WR],
  ];
}

/** The unfolded sheet: a square tiled by 20 triangles (5 x 2 cells). */
function sheetTriangles(): V3[][] {
  const out: V3[][] = [];
  const s = 1.5;
  for (let cx = 0; cx < 5; cx++)
    for (let cz = 0; cz < 2; cz++) {
      const x0 = -s / 2 + (cx * s) / 5, x1 = x0 + s / 5;
      const z0 = -s / 2 + (cz * s) / 2, z1 = z0 + s / 2;
      out.push([[x0, 0, z0], [x0, 0, z1], [x1, 0, z0]], [[x1, 0, z0], [x0, 0, z1], [x1, 0, z1]]);
    }
  return out;
}

function paperTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 256, 256);
  const r = seeded(14);
  for (let i = 0; i < 500; i++) {
    g.strokeStyle = r() > 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.4)";
    g.lineWidth = 0.6;
    const x = r() * 256, y = r() * 256, a = r() * Math.PI;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * (4 + r() * 14), y + Math.sin(a) * (4 + r() * 14));
    g.stroke();
  }
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0.4, 2.3, 4.2],
    target: [0, 0.45, 0],
    fov: 32,
    exposure: 1.05,
    autoRotate: o.card ? 0.25 : 0.12,
    maxPitch: 0.35,
    label: "An origami paper crane that folds itself from a flat square and unfolds again",
    warmth: 0.4,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer, canvas } = stage;
  const key = studioLights(THREE, scene, 2.6, 2);
  key.position.set(-2.2, 4.5, 1.6);
  scene.add(shadowFloor(THREE, 20, 0.26));

  const crane = craneTriangles();
  const sheet = sheetTriangles();
  // Pair each crane facet with a sheet facet by position so the fold reads as one piece of paper.
  const cOrder = crane.map((t, i) => ({ i, x: (t[0][0] + t[1][0] + t[2][0]) / 3 + (t[0][2] + t[1][2] + t[2][2]) * 0.2 })).sort((a, b) => a.x - b.x);
  const sOrder = sheet.map((t, i) => ({ i, x: (t[0][0] + t[1][0] + t[2][0]) / 3 + (t[0][2] + t[1][2] + t[2][2]) * 0.2 })).sort((a, b) => a.x - b.x);
  const pairs = cOrder.map((c, k) => ({ crane: crane[c.i], sheet: sheet[sOrder[k].i], wing: c.i >= 16 ? (c.i < 18 ? 1 : -1) : 0, delay: k / cOrder.length }));

  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(pairs.length * 9);
  const uvs = new Float32Array(pairs.length * 6);
  pairs.forEach((p, i) => p.sheet.forEach((v, j) => uvs.set([v[0] / 1.5 + 0.5, v[2] / 1.5 + 0.5], i * 6 + j * 2)));
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  const tex = canvasTexture(THREE, renderer, paperTexture(), true);
  const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(o.paper), map: tex, roughness: 0.9, flatShading: true, side: THREE.FrontSide }));
  const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(o.reverse), map: tex, roughness: 0.92, flatShading: true, side: THREE.BackSide }));
  front.castShadow = back.castShadow = true;
  front.receiveShadow = back.receiveShadow = true;
  const bird = new THREE.Group();
  bird.add(front, back);
  bird.rotation.y = 0.75; // three-quarter view: neck, tail and both wings read at once
  pivot.add(bird);
  pivot.position.set(0, 0, 0);

  let fold = stage.reduced ? 1 : 0;
  let target = 1;
  let clock = 0;
  const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const tmp = new THREE.Vector3();
  const update = (time: number) => {
    const flapA = Math.sin(time * 3.2) * 0.35 * o.flap * smooth((fold - 0.85) / 0.15);
    pairs.forEach((p, i) => {
      // Staggered fold: each facet starts a little after the last and travels on an arc.
      const k = smooth((fold * 1.6 - p.delay * 0.6));
      for (let j = 0; j < 3; j++) {
        const s = p.sheet[j];
        const c = p.crane[j];
        let cx = c[0], cy = c[1] + 0.62, cz = c[2];
        if (p.wing && Math.abs(cz) > 0.01) {
          const ang = flapA * p.wing;
          const dy = cy - (0.13 + 0.62);
          tmp.set(cx, dy * Math.cos(ang) - cz * Math.sin(ang), dy * Math.sin(ang) + cz * Math.cos(ang));
          cx = tmp.x;
          cy = tmp.y + 0.13 + 0.62;
          cz = tmp.z;
        }
        const lift = Math.sin(k * Math.PI) * 0.35;
        positions[i * 9 + j * 3] = s[0] + (cx - s[0]) * k;
        positions[i * 9 + j * 3 + 1] = 0.01 + (cy - 0.01) * k + lift;
        positions[i * 9 + j * 3 + 2] = s[2] + (cz - s[2]) * k;
      }
    });
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    bird.position.y = Math.sin(time * 1.1) * 0.03 * smooth((fold - 0.9) / 0.1);
  };
  update(0);

  stage.onFrame((time, dt) => {
    if (!stage.reduced) {
      if (o.cycle || o.card) {
        clock += dt * o.speed;
        const c = clock % 10;
        target = c < 1.2 ? 0 : c < 7.5 ? 1 : 0;
      }
      const dir = Math.sign(target - fold);
      fold = Math.max(0, Math.min(1, fold + dir * dt * 0.42 * o.speed));
    } else fold = target;
    update(time);
  });
  const toggle = () => {
    if (o.card) return;
    target = target > 0.5 ? 0 : 1;
    stage.renderOnce();
  };
  canvas.addEventListener("dblclick", toggle);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Fold / unfold";
  btn.style.cssText = "position:absolute;right:14px;bottom:12px;font:600 12px system-ui,sans-serif;padding:7px 12px;border-radius:999px;border:1px solid rgba(40,30,20,.18);background:rgba(255,255,255,.7);color:#2a241c;cursor:pointer;";
  if (!o.card) {
    root.appendChild(btn);
    btn.addEventListener("click", toggle);
    const hint = document.createElement("p");
    hint.textContent = "Drag to turn the crane; double-click or press the button to fold it";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(60,48,36,.6);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }
  stage.onDispose(() => {
    canvas.removeEventListener("dblclick", toggle);
    btn.removeEventListener("click", toggle);
    btn.remove();
  });
  stage.start();
  return () => stage.dispose();
}
