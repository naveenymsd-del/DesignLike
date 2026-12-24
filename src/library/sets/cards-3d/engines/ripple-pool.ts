import { createStage, studioLights, canvasTexture, type ThreeNS } from "./_kit3d";
import { seeded } from "./_kit";

export interface Opts {
  water: string;
  tile: string;
  lane: string;
  caustics: number;
  ripples: number;
  breeze: number;
  tileSize: number;
  card: boolean;
}

export function backdrop(o: Opts): string {
  return `radial-gradient(80% 80% at 50% 40%, #f4efe4 0%, #e2d8c6 60%, #c2b49c 100%), ${o.water}`;
}

const VERT = `
varying vec2 vUv; varying vec3 vWorld;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const FRAG = `
uniform sampler2D uField; uniform float uTime; uniform vec3 uWater; uniform vec3 uTile; uniform vec3 uLane;
uniform float uCaustics; uniform float uTiles; uniform vec2 uAspect; uniform vec3 uSun;
varying vec2 vUv; varying vec3 vWorld;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float caustic(vec2 p, float t){
  vec2 q = p; float c = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    q += vec2(sin(q.y * 1.7 + t * (0.6 + fi * 0.13) + fi), cos(q.x * 1.5 - t * (0.5 + fi * 0.11) + fi * 2.0)) * 0.42;
    c += 0.5 / length(vec2(sin(q.x * 3.1), cos(q.y * 3.1)) + 0.35);
  }
  return c;
}
void main(){
  vec4 f = texture2D(uField, vUv);
  vec2 slope = (f.rg - 0.5) * 2.0;
  vec3 n = normalize(vec3(-slope.x * 1.6, 1.0, slope.y * 1.6));
  // Refract the floor lookup through the surface.
  vec2 uv = vUv + slope * 0.035;
  vec2 g = uv * uAspect * uTiles;
  vec2 cell = floor(g);
  vec2 fr = fract(g);
  float grout = smoothstep(0.0, 0.06, fr.x) * smoothstep(0.0, 0.06, fr.y) * smoothstep(1.0, 0.94, fr.x) * smoothstep(1.0, 0.94, fr.y);
  vec3 tile = uTile * (0.9 + 0.12 * hash(cell));
  float laneLine = step(abs(uv.y - 0.5) * uAspect.y * uTiles, 0.5);
  float laneT = step(abs(uv.x - 0.5) * uAspect.x * uTiles, uAspect.x * uTiles * 0.42) * step(uAspect.x * uTiles * 0.36, abs(uv.x - 0.5) * uAspect.x * uTiles);
  tile = mix(tile, uLane, laneLine * (1.0 - laneT * 0.0));
  vec3 floorCol = mix(vec3(0.55, 0.6, 0.6), tile, grout);
  // Caustic net plus focusing from the live ripples.
  float c = caustic(uv * uAspect * 5.0, uTime * 0.9);
  c = pow(max(c - 1.9, 0.0) * 0.55, 1.7);
  float focus = clamp((f.b - 0.5) * 6.0, -1.0, 1.0);
  floorCol *= 0.82 + uCaustics * (c * 0.8 + focus * 0.6);
  // Water absorption, deeper towards the far end.
  float depth = 0.55 + 0.45 * (1.0 - vUv.y);
  vec3 col = mix(floorCol, uWater * 0.55, 0.32 + depth * 0.25) * mix(vec3(1.0), uWater * 1.5, 0.35);
  // Surface: sky reflection with Fresnel and a sun glint.
  vec3 v = normalize(cameraPosition - vWorld);
  float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 sky = mix(vec3(0.85, 0.92, 0.98), vec3(1.0, 0.98, 0.94), n.z * 0.5 + 0.5);
  col = mix(col, sky, fres * 0.85);
  vec3 r = reflect(-v, n);
  col += vec3(1.0, 0.96, 0.88) * pow(max(dot(r, uSun), 0.0), 300.0) * 3.0;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function stoneTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#ddd2bf";
  g.fillRect(0, 0, 256, 256);
  const r = seeded(6);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.12)" : "rgba(110,90,60,.12)";
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
  return c;
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0, 4.6, 3.9],
    target: [0, 0, -0.15],
    fov: 34,
    exposure: 1.0,
    autoRotate: 0,
    maxPitch: 0.15,
    maxYaw: 0.35,
    label: "A tiled swimming pool seen from above with moving caustics; touch the water to make ripples",
    warmth: 0.4,
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer, canvas, camera } = stage;
  const key = studioLights(THREE, scene, 2.2, 4);
  key.position.set(-3, 6, 2);

  const PW = 4.2;
  const PD = 2.8;
  const N = o.card ? 96 : 128;
  const NY = Math.round(N * (PD / PW));
  let cur = new Float32Array(N * NY);
  let old = new Float32Array(N * NY);
  const data = new Uint8Array(N * NY * 4);
  const field = new THREE.DataTexture(data, N, NY, THREE.RGBAFormat);
  field.magFilter = THREE.LinearFilter;
  field.minFilter = THREE.LinearFilter;
  field.needsUpdate = true;
  const sunDir = new THREE.Vector3(-0.4, 0.8, -0.45).normalize();
  const uniforms = {
    uField: { value: field },
    uTime: { value: 0 },
    uWater: { value: new THREE.Color(o.water) },
    uTile: { value: new THREE.Color(o.tile) },
    uLane: { value: new THREE.Color(o.lane) },
    uCaustics: { value: o.caustics },
    uTiles: { value: 6 + (1 - o.tileSize) * 12 },
    uAspect: { value: new THREE.Vector2(PW / PD, 1) },
    uSun: { value: sunDir },
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG }));
  water.rotation.x = -Math.PI / 2;
  pivot.add(water);

  // Stone coping around the pool, casting soft shadows on the water.
  const stone = canvasTexture(THREE, renderer, stoneTexture(), true);
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
  const stoneMat = new THREE.MeshPhysicalMaterial({ map: stone, roughness: 0.85, bumpMap: stone, bumpScale: 1.5 });
  const rim = 0.32;
  const ledge = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), stoneMat);
    m.position.set(x, 0.07, z);
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
  };
  ledge(PW + rim * 2, rim, 0, -PD / 2 - rim / 2);
  ledge(PW + rim * 2, rim, 0, PD / 2 + rim / 2);
  ledge(rim, PD, -PW / 2 - rim / 2, 0);
  ledge(rim, PD, PW / 2 + rim / 2, 0);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), new THREE.MeshPhysicalMaterial({ color: 0xe8dfcf, roughness: 0.9 }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = -0.01;
  deck.receiveShadow = true;
  scene.add(deck);
  // Chrome ladder rails.
  const railMat = new THREE.MeshPhysicalMaterial({ color: 0xeef1f3, metalness: 1, roughness: 0.12 });
  for (const dx of [-0.22, 0.22]) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(PW / 2 - 0.7 + dx, -0.3, -PD / 2 + 0.12), new THREE.Vector3(PW / 2 - 0.7 + dx, 0.38, -PD / 2 + 0.05), new THREE.Vector3(PW / 2 - 0.7 + dx, 0.48, -PD / 2 - 0.22), new THREE.Vector3(PW / 2 - 0.7 + dx, 0.15, -PD / 2 - 0.4)]);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 12, false), railMat);
    rail.castShadow = true;
    pivot.add(rail);
  }

  const drop = (u: number, v: number, strength: number) => {
    const cx = Math.round(u * (N - 1));
    const cy = Math.round(v * (NY - 1));
    const rad = 3;
    for (let y = -rad; y <= rad; y++)
      for (let x = -rad; x <= rad; x++) {
        const px = cx + x, py = cy + y;
        if (px < 1 || py < 1 || px >= N - 1 || py >= NY - 1) continue;
        const d = Math.sqrt(x * x + y * y) / rad;
        if (d < 1) cur[py * N + px] -= strength * (Math.cos(d * Math.PI) * 0.5 + 0.5);
      }
  };
  const simulate = () => {
    for (let y = 1; y < NY - 1; y++)
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        old[i] = ((cur[i - 1] + cur[i + 1] + cur[i - N] + cur[i + N]) * 0.5 - old[i]) * 0.986;
      }
    [cur, old] = [old, cur];
    for (let y = 0; y < NY; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        const l = cur[y * N + Math.max(0, x - 1)], r = cur[y * N + Math.min(N - 1, x + 1)];
        const d = cur[Math.max(0, y - 1) * N + x], u = cur[Math.min(NY - 1, y + 1) * N + x];
        const sx = Math.max(-1, Math.min(1, (r - l) * 2.2));
        const sy = Math.max(-1, Math.min(1, (u - d) * 2.2));
        const lap = Math.max(-1, Math.min(1, (l + r + u + d - 4 * cur[i]) * 3));
        data[i * 4] = 128 + sx * 127;
        data[i * 4 + 1] = 128 + sy * 127;
        data[i * 4 + 2] = 128 + lap * 127;
        data[i * 4 + 3] = 255;
      }
    field.needsUpdate = true;
  };

  const ray = new THREE.Raycaster();
  let lastDrop = 0;
  const onMove = (e: PointerEvent) => {
    if (o.card) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)), camera);
    const hit = ray.intersectObject(water)[0];
    const now = performance.now();
    if (hit && hit.uv && now - lastDrop > 30) {
      lastDrop = now;
      drop(hit.uv.x, hit.uv.y, (e.buttons ? 1.4 : 0.5) * o.ripples);
      if (stage.reduced) {
        for (let i = 0; i < 6; i++) simulate();
        stage.renderOnce();
      }
    }
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onMove);
  stage.onDispose(() => {
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onMove);
  });
  if (!o.card) {
    const hint = document.createElement("p");
    hint.textContent = "Move over the water to trail ripples; press to drop a stone";
    hint.style.cssText = "position:absolute;left:16px;bottom:12px;margin:0;font:500 12px/1.3 system-ui,sans-serif;color:rgba(60,50,35,.6);pointer-events:none;";
    root.appendChild(hint);
    stage.onDispose(() => hint.remove());
  }

  const rnd = seeded(9);
  let rainClock = 0;
  drop(0.4, 0.55, 1.4 * o.ripples);
  drop(0.68, 0.35, 1.0 * o.ripples);
  for (let i = 0; i < 24; i++) simulate();
  stage.onFrame((time, dt) => {
    uniforms.uTime.value = stage.reduced ? 3 : time;
    if (stage.reduced) return;
    rainClock += dt;
    const interval = o.card ? 0.9 : 2.4;
    if (rainClock > interval) {
      rainClock = 0;
      drop(0.15 + rnd() * 0.7, 0.15 + rnd() * 0.7, (0.8 + rnd() * 0.6) * o.ripples);
    }
    if (o.breeze > 0 && rnd() < dt * 30 * o.breeze) drop(rnd(), rnd(), 0.08 * o.breeze);
    simulate();
  });
  stage.start();
  return () => stage.dispose();
}
