/**
 * three.js helpers shared by the editorial hero engines.
 *
 * Every top-level declaration here is copied verbatim into the generated code
 * of the engines that import it (see ../sync-sources.mjs). three is passed in
 * as a namespace argument so the same source works with an npm import or a
 * CDN module import.
 */
import type * as T from "three";

export type ThreeNS = typeof import("three");

export interface GLView {
  renderer: T.WebGLRenderer;
  canvas: HTMLCanvasElement;
  /** Layout size of the host in CSS pixels. */
  size: { w: number; h: number };
  /** Called after every resize (and once immediately). */
  onResize: (cb: (w: number, h: number) => void) => void;
  dispose: () => void;
}

/**
 * Creates a transparent WebGL renderer filling `host`. Pixel ratio is capped
 * (1.25 in thumbnails, 2 on full pages) and scaled down when an ancestor is
 * shrunk with a CSS transform. Returns null when WebGL is unavailable, so the
 * caller keeps its CSS-painted still frame.
 */
export function createView(THREE: ThreeNS, host: HTMLElement, card: boolean, exposure = 1): GLView | null {
  let renderer: T.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !card, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  host.appendChild(canvas);
  const size = { w: 1, h: 1 };
  const subs: ((w: number, h: number) => void)[] = [];
  const apply = () => {
    const w = Math.max(1, host.offsetWidth);
    const h = Math.max(1, host.offsetHeight);
    const rect = host.getBoundingClientRect();
    const shrink = Math.min(1, rect.width / w || 1);
    renderer.setPixelRatio(Math.max(0.5, Math.min(window.devicePixelRatio || 1, card ? 1.25 : 2) * shrink));
    renderer.setSize(w, h, false);
    size.w = w;
    size.h = h;
    for (const cb of subs) cb(w, h);
  };
  const ro = new ResizeObserver(apply);
  ro.observe(host);
  apply();
  return {
    renderer,
    canvas,
    size,
    onResize(cb) {
      subs.push(cb);
      cb(size.w, size.h);
    },
    dispose() {
      ro.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/**
 * A soft sky environment for reflections and refraction: a vertical gradient
 * dome plus a few bright panels (sun, window, rim), prefiltered with PMREM.
 */
export function skyEnvironment(THREE: ThreeNS, renderer: T.WebGLRenderer, top: string, horizon: string, ground: string, glow: string): T.WebGLRenderTarget {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(0.47, horizon);
    grad.addColorStop(0.53, ground);
    grad.addColorStop(1, ground);
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const env = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
  env.add(dome);
  const panel = (w: number, h: number, k: number, x: number, y: number, z: number, col: string) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(3.2, 3.2, 6, -5, 5, 4, glow);
  panel(1, 6, 4, 6.5, 1, -2, "#ffffff");
  panel(6, 1.2, 1.4, 0, -1, 7, horizon);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.04);
  pmrem.dispose();
  env.traverse((o) => {
    const mesh = o as T.Mesh;
    if (mesh.isMesh) {
      mesh.geometry.dispose();
      (mesh.material as T.Material).dispose();
    }
  });
  tex.dispose();
  return target;
}

/** A canvas texture from a 2D drawing callback. */
export function paintTexture(THREE: ThreeNS, w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true): T.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) paint(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
