/**
 * three.js studio stage shared by the 3D engines in this set.
 *
 * Every top-level declaration here is copied verbatim into the generated code
 * of the engines that import it (see ../sync-sources.mjs). three is passed in
 * as a namespace argument so the same source works with an npm import or a
 * CDN module import.
 */
import type * as T from "three";

export type ThreeNS = typeof import("three");

export interface StageConfig {
  /** Card thumbnails cap DPR lower and auto-demo. */
  card: boolean;
  /** CSS background painted behind the transparent canvas. */
  background: string;
  camera: [number, number, number];
  target: [number, number, number];
  fov?: number;
  exposure?: number;
  /** Radians per second of idle turntable spin. */
  autoRotate?: number;
  /** Drag limits in radians. */
  maxPitch?: number;
  maxYaw?: number;
  shadows?: boolean;
  /** Accessible description of the scene. */
  label: string;
  /** Warm (positive) or cool (negative) tint of the studio softboxes. */
  warmth?: number;
}

export interface Stage {
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  renderer: T.WebGLRenderer;
  /** Rotated by drag and auto-rotate; put the subject in here. */
  pivot: T.Group;
  canvas: HTMLCanvasElement;
  reduced: boolean;
  /** Pointer in normalised device coords (-1..1) and whether it is over the canvas. */
  pointer: { x: number; y: number; active: boolean; dragging: boolean };
  onFrame: (cb: (time: number, dt: number) => void) => void;
  /** Registers extra cleanup. */
  onDispose: (cb: () => void) => void;
  /** Renders one frame now (for reduced motion and input while paused). */
  renderOnce: () => void;
  start: () => void;
  dispose: () => void;
}

/** A lit photo studio baked into a prefiltered environment map: dark room, big top softbox, key strip, rim strip. */
export function studioEnvironment(THREE: ThreeNS, renderer: T.WebGLRenderer, warmth: number): T.WebGLRenderTarget {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.045, 0.045, 0.05), side: THREE.BackSide }));
  room.position.y = 2;
  env.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.11, 0.1) }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.99;
  env.add(floor);
  const tint = (k: number) => new THREE.Color(k * (1 + warmth * 0.12), k, k * (1 - warmth * 0.14));
  const box = (w: number, h: number, k: number, x: number, y: number, z: number, look: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: tint(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(look[0], look[1], look[2]);
    env.add(m);
  };
  box(5, 5, 7, 0, 5.9, 0, [0, 0, 0]); // overhead softbox
  box(1.2, 5, 14, -5.6, 1.5, 1.5, [0, 0, 0]); // key strip, left
  box(1, 4.6, 9, 5.6, 1.2, -1.8, [0, 0, 0]); // rim strip, right back
  box(4.5, 1.2, 2.2, 0, 0.2, 5.8, [0, 0, 0]); // low front bounce card
  box(2.2, 2.2, 4, 3.2, 3.5, 4.8, [0, 0, 0]); // small fill, right front
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  env.traverse((o) => {
    const mesh = o as T.Mesh;
    if (mesh.isMesh) {
      mesh.geometry.dispose();
      (mesh.material as T.Material).dispose();
    }
  });
  return target;
}

/** A soft radial contact shadow on a transparent plane. */
export function contactShadow(THREE: ThreeNS, size: number, opacity: number): T.Mesh {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.35, "rgba(0,0,0,0.55)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, toneMapped: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}

/** Disposes every geometry, material and texture under `root`. */
export function disposeTree(root: T.Object3D): void {
  root.traverse((o) => {
    const mesh = o as T.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
    for (const m of mats) {
      for (const value of Object.values(m)) {
        if (value && typeof value === "object" && (value as T.Texture).isTexture) (value as T.Texture).dispose();
      }
      const uniforms = (m as T.ShaderMaterial).uniforms;
      if (uniforms) {
        for (const u of Object.values(uniforms)) {
          const v = u.value as T.Texture | null;
          if (v && typeof v === "object" && v.isTexture) v.dispose();
        }
      }
      m.dispose();
    }
  });
}

/**
 * Builds a renderer, camera, studio lighting and a drag-to-orbit pivot inside `root`.
 * Returns null (after painting a still CSS fallback) when WebGL is unavailable.
 */
export function createStage(root: HTMLElement, THREE: ThreeNS, cfg: StageConfig): Stage | null {
  const host = document.createElement("div");
  host.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${cfg.background};`;
  host.setAttribute("role", "img");
  host.setAttribute("aria-label", cfg.label);
  root.appendChild(host);

  let renderer: T.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    const note = document.createElement("p");
    note.textContent = "3D preview needs WebGL.";
    note.style.cssText = "position:absolute;left:0;right:0;bottom:12px;margin:0;text-align:center;font:500 12px system-ui,sans-serif;color:rgba(255,255,255,.7)";
    host.appendChild(note);
    return null;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.card ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = cfg.exposure ?? 1;
  renderer.shadowMap.enabled = cfg.shadows !== false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:${cfg.card ? "default" : "grab"};`;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const envTarget = studioEnvironment(THREE, renderer, cfg.warmth ?? 0);
  scene.environment = envTarget.texture;
  const camera = new THREE.PerspectiveCamera(cfg.fov ?? 32, 1, 0.05, 100);
  camera.position.set(cfg.camera[0], cfg.camera[1], cfg.camera[2]);
  const target = new THREE.Vector3(cfg.target[0], cfg.target[1], cfg.target[2]);
  camera.lookAt(target);
  const pivot = new THREE.Group();
  pivot.position.copy(target);
  scene.add(pivot);

  const callbacks: ((time: number, dt: number) => void)[] = [];
  const disposers: (() => void)[] = [];
  const pointer = { x: 0, y: 0, active: false, dragging: false };
  let yaw = 0;
  let pitch = 0;
  let yawVel = 0;
  let pitchVel = 0;
  let idle = 2;
  let lastX = 0;
  let lastY = 0;
  const maxPitch = cfg.maxPitch ?? 0.35;
  const maxYaw = cfg.maxYaw ?? Infinity;

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the subject framed on narrow screens by pulling the camera back.
    camera.zoom = Math.min(1, (w / h) / 1.25);
    camera.updateProjectionMatrix();
  };

  let time = reduced ? 2.5 : 0;
  const frame = (dt: number) => {
    if (!pointer.dragging) {
      idle += dt;
      yawVel *= Math.pow(0.04, dt);
      pitchVel *= Math.pow(0.04, dt);
      yaw += yawVel * dt;
      pitch += pitchVel * dt;
      if (idle > 1.5 && !reduced) yaw += (cfg.autoRotate ?? 0) * dt * Math.min(1, (idle - 1.5) / 1.5);
      pitch += (0 - pitch) * Math.min(1, dt * 0.8) * (idle > 1.5 ? 1 : 0);
    }
    pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch));
    if (maxYaw !== Infinity) yaw = Math.max(-maxYaw, Math.min(maxYaw, yaw));
    pivot.rotation.set(pitch, yaw, 0, "YXZ");
    for (const cb of callbacks) cb(time, dt);
    renderer.render(scene, camera);
  };

  let raf = 0;
  let last = 0;
  let onScreen = true;
  let started = false;
  let disposed = false;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(dt);
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (disposed || !started || reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const renderOnce = () => {
    if (!raf && started && !disposed) frame(0);
  };

  const onDown = (e: PointerEvent) => {
    if (cfg.card) return;
    pointer.dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    yawVel = pitchVel = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    pointer.active = true;
    if (pointer.dragging) {
      const dx = (e.clientX - lastX) / r.width;
      const dy = (e.clientY - lastY) / r.height;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 4;
      pitch += dy * 2.5;
      yawVel = dx * 240;
      pitchVel = dy * 150;
      idle = 0;
    }
    renderOnce();
  };
  const onUp = (e: PointerEvent) => {
    if (!pointer.dragging) return;
    pointer.dragging = false;
    idle = 0;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    canvas.style.cursor = "grab";
  };
  const onLeave = () => {
    pointer.active = false;
    renderOnce();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  const ro = new ResizeObserver(() => {
    resize();
    renderOnce();
  });
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(host);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  const onLost = (e: Event) => {
    e.preventDefault();
    pause();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  resize();

  return {
    scene,
    camera,
    renderer,
    pivot,
    canvas,
    reduced,
    pointer,
    onFrame: (cb) => callbacks.push(cb),
    onDispose: (cb) => disposers.push(cb),
    renderOnce,
    start() {
      started = true;
      frame(0);
      play();
    },
    dispose() {
      disposed = true;
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const d of disposers) d();
      disposeTree(scene);
      envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      host.remove();
    },
  };
}

/** Wraps a canvas drawing as a colour texture (sRGB, mipmapped, anisotropic). */
export function canvasTexture(THREE: ThreeNS, renderer: T.WebGLRenderer, canvas: HTMLCanvasElement, srgb: boolean): T.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

/** Keyed directional light with a soft shadow and a cool fill. */
export function studioLights(THREE: ThreeNS, scene: T.Scene, key: number, shadowSize: number): T.DirectionalLight {
  const light = new THREE.DirectionalLight(0xfff4e8, key);
  light.position.set(-2.4, 4.2, 2.6);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.radius = 6;
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.02;
  const s = light.shadow.camera;
  s.left = s.bottom = -shadowSize;
  s.right = s.top = shadowSize;
  s.near = 0.5;
  s.far = 14;
  scene.add(light);
  const fill = new THREE.DirectionalLight(0xcfe0ff, key * 0.25);
  fill.position.set(3, 1.5, -2);
  scene.add(fill);
  return light;
}

/** A transparent floor that only shows received shadows. */
export function shadowFloor(THREE: ThreeNS, size: number, opacity: number): T.Mesh {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return floor;
}
