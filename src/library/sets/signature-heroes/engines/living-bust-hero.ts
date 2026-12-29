/**
 * Living bust: a portrait-sculpture studio hero. A head stands on a plinth in a
 * lit niche, cast in porcelain, bronze, chrome or terracotta. It is a real 3D
 * head (an original face generated with Google's GNM Head model, Apache-2.0)
 * with expression shape keys, so it turns to look at the pointer, its eyes lead
 * the turn, it breathes, blinks on its own and changes mood on request.
 */
import { addGrain, esc, frameLoop, listeners, prefersReducedMotion } from "./_kit";

export interface Opts {
  brand: string;
  headline: string;
  cta: string;
  finish: string;
  mood: string;
  follow: number;
  card: boolean;
  embedded: boolean;
}

/** Where the head model is served from. Ship /media/3d/living-bust.glb with the page. */
const MODEL_URL = "/media/3d/living-bust.glb";

interface Finish {
  label: string;
  wallA: string;
  wallB: string;
  ink: string;
  muted: string;
  accent: string;
  color: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  sheen: number;
  carve: number;
  env: number;
  plinth: number;
  key: number;
  rim: number;
}

const FINISHES: Record<string, Finish> = {
  porcelain: { label: "Porcelain", wallA: "#d9d3ca", wallB: "#a9a197", ink: "#211d19", muted: "#5c554d", accent: "#2f4a6b", color: 0xd6cdc0, roughness: 0.4, metalness: 0, clearcoat: 0.5, sheen: 0.2, carve: 0.58, env: 0.18, plinth: 0x8d857b, key: 0xfff3e6, rim: 0xb9cdf2 },
  bronze: { label: "Bronze", wallA: "#2b2622", wallB: "#120f0d", ink: "#f3e9dc", muted: "#b5a796", accent: "#d69a5a", color: 0xa26a3c, roughness: 0.36, metalness: 1, clearcoat: 0.2, sheen: 0, carve: 0.55, env: 1.1, plinth: 0x171513, key: 0xffe1bf, rim: 0x8fb4d9 },
  chrome: { label: "Chrome", wallA: "#1d2230", wallB: "#07080c", ink: "#eef2fa", muted: "#9aa3b5", accent: "#8fb8ff", color: 0xe9ecf2, roughness: 0.07, metalness: 1, clearcoat: 0, sheen: 0, carve: 0.7, env: 1.35, plinth: 0x101218, key: 0xffffff, rim: 0x7fa6ff },
  terracotta: { label: "Terracotta", wallA: "#e7d8c4", wallB: "#c4ab8e", ink: "#2a1a12", muted: "#6b5143", accent: "#9b3f22", color: 0xb8673f, roughness: 0.86, metalness: 0, clearcoat: 0, sheen: 0.5, carve: 0.6, env: 0.3, plinth: 0x8a6f5c, key: 0xfff0dc, rim: 0xffd2a8 },
};

/** Mood name -> shape-key weights. Keys come from the head file: happy, grin, surprise, sad, angry, squint, blinkL, blinkR, pucker. */
const MOODS: Record<string, { label: string; w: Record<string, number> }> = {
  calm: { label: "Calm", w: {} },
  smile: { label: "Smile", w: { happy: 0.75, squint: 0.15 } },
  grin: { label: "Laugh", w: { grin: 0.95, happy: 0.25, squint: 0.35 } },
  surprise: { label: "Surprised", w: { surprise: 0.95 } },
  sad: { label: "Sad", w: { sad: 1.1, squint: 0.1 } },
  cross: { label: "Cross", w: { angry: 0.75, squint: 0.3 } },
};

const SERIF = `"Cormorant Garamond", "Iowan Old Style", Georgia, serif`;
const SANS = `"Jost", "Avenir Next", "Segoe UI", system-ui, sans-serif`;
const R = ".dl-bust";

const CSS = `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(70% 85% at 66% 42%,var(--wallA),var(--wallB));color:var(--ink);font-family:${SANS};-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} .lb-niche{position:absolute;right:6cqw;top:9cqh;width:min(46cqw,74cqh);height:84cqh;border-radius:999px 999px 0 0;background:radial-gradient(60% 50% at 50% 38%,rgba(255,255,255,.16),rgba(0,0,0,.18));box-shadow:inset 0 3cqh 6cqh rgba(0,0,0,.22),inset 0 -1px 0 rgba(255,255,255,.08)}
${R} canvas{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;touch-action:pan-y}
${R} .lb-nav{position:absolute;z-index:5;left:5cqw;right:5cqw;top:4.4cqh;display:flex;align-items:center;justify-content:space-between;font-size:14px;letter-spacing:.04em}
${R} .lb-brand{color:inherit;text-decoration:none;font-family:${SERIF};font-size:24px;font-weight:600;letter-spacing:.01em}
${R} .lb-links{display:flex;gap:30px}
${R} .lb-links a{color:var(--muted);text-decoration:none}
${R} .lb-links a:hover{color:var(--ink)}
${R} a:focus-visible,${R} button:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
${R} .lb-copy{position:absolute;z-index:5;left:5cqw;top:50%;transform:translateY(-50%);width:min(40cqw,560px)}
${R} .lb-kicker{margin:0 0 2.2cqh;font-size:13px;letter-spacing:.08em;color:var(--muted)}
${R} h1{margin:0;font-family:${SERIF};font-weight:500;font-size:clamp(40px,6.4cqw,104px);line-height:.94;letter-spacing:-.02em;text-wrap:balance}
${R} .lb-sub{margin:3cqh 0 0;max-width:40ch;font-size:clamp(14px,1.25cqw,18px);line-height:1.55;color:var(--muted)}
${R} .lb-cta{display:inline-flex;margin-top:4cqh;padding:15px 26px;border-radius:999px;background:var(--ink);color:var(--wallA);font-size:15px;letter-spacing:.02em;text-decoration:none;transition:transform .25s}
${R} .lb-cta:hover{transform:translateY(-2px)}
${R} .lb-panel{position:absolute;z-index:5;left:5cqw;right:5cqw;bottom:4.6cqh;display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap}
${R} .lb-group{display:flex;flex-direction:column;gap:9px}
${R} .lb-group>span{font-size:12px;letter-spacing:.06em;color:var(--muted)}
${R} .lb-chips{display:flex;flex-wrap:wrap;gap:6px}
${R} .lb-chips button{font:inherit;font-size:13px;padding:8px 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);background:transparent;color:var(--ink);cursor:pointer;transition:background .2s,color .2s}
${R} .lb-chips button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}
${R} .lb-chips button[aria-pressed="true"]{background:var(--ink);color:var(--wallA);border-color:var(--ink)}
${R} .lb-hint{position:absolute;z-index:5;right:5cqw;top:13cqh;font-size:12px;letter-spacing:.06em;color:var(--muted)}
${R} .lb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
${R} .lb-fallback{position:absolute;z-index:2;right:12cqw;top:46%;max-width:30ch;font-size:14px;color:var(--muted)}
${R} .lb-fade{opacity:0;transition:opacity 1.2s ease}
${R}.is-ready .lb-fade{opacity:1}
@container (max-width:760px){
${R} .lb-niche{right:-14cqw;width:96cqw;top:6cqh;height:60cqh}
${R} .lb-copy{top:auto;bottom:24cqh;transform:none;width:auto;right:5cqw}
${R} h1{font-size:clamp(34px,10cqw,54px)}
${R} .lb-sub{display:none}
${R} .lb-links,${R} .lb-hint{display:none}
${R} .lb-panel{bottom:3cqh}
${R} .lb-group.lb-finish{display:none}
}
@media (prefers-reduced-motion:reduce){${R} .lb-fade{transition:none}${R} .lb-cta{transition:none}}
`;

function fin(o: Opts): Finish {
  return FINISHES[o.finish] ?? FINISHES.porcelain;
}

function vars(f: Finish): string {
  return `--wallA:${f.wallA};--wallB:${f.wallB};--ink:${f.ink};--muted:${f.muted};--accent:${f.accent}`;
}

export function markup(o: Opts): string {
  const f = fin(o);
  const mood = MOODS[o.mood] ? o.mood : "calm";
  const finish = FINISHES[o.finish] ? o.finish : "porcelain";
  return `<div class="dl-bust" style="${vars(f)}">
<link rel="stylesheet" href="/media/websites/fonts/jewellery-house-website.css" />
<style>${CSS}</style>
<div class="lb-niche" aria-hidden="true"></div>
<canvas aria-hidden="true"></canvas>
<header class="lb-nav">
<a class="lb-brand" href="#" aria-label="${esc(o.brand)} home">${esc(o.brand)}</a>
<nav class="lb-links" aria-label="Primary"><a href="#">Sittings</a><a href="#">Materials</a><a href="#">Studio</a></nav>
</header>
<div class="lb-copy">
<p class="lb-kicker">Portrait sculpture, cast from one sitting</p>
<h1>${esc(o.headline)}</h1>
<p class="lb-sub">Hand-finished busts in porcelain, bronze, chrome and terracotta. We scan you once, sculpt for six weeks and deliver a likeness that looks back.</p>
<a class="lb-cta" href="#">${esc(o.cta)}</a>
</div>
<p class="lb-hint lb-fade">Move your pointer: it is watching</p>
<div class="lb-panel">
<div class="lb-group"><span id="lb-mood-l">Mood</span><div class="lb-chips" role="group" aria-labelledby="lb-mood-l">${Object.entries(MOODS)
    .map(([k, m]) => `<button type="button" data-mood="${k}" aria-pressed="${k === mood}">${m.label}</button>`)
    .join("")}</div></div>
<div class="lb-group lb-finish"><span id="lb-fin-l">Material</span><div class="lb-chips" role="group" aria-labelledby="lb-fin-l">${Object.entries(FINISHES)
    .map(([k, v]) => `<button type="button" data-finish="${k}" aria-pressed="${k === finish}">${v.label}</button>`)
    .join("")}</div></div>
</div>
<p class="lb-sr" aria-live="polite" data-live></p>
</div>`;
}

/** Normal deltas per shape key, so shading follows a smile instead of staying neutral. */
function morphNormals(THREE: typeof import("three"), geo: import("three").BufferGeometry): void {
  const pos = geo.getAttribute("position");
  const targets = geo.morphAttributes.position;
  if (!targets || !targets.length) return;
  geo.computeVertexNormals();
  const base = geo.getAttribute("normal");
  const tmp = new THREE.BufferGeometry();
  tmp.setIndex(geo.getIndex());
  const out: import("three").BufferAttribute[] = [];
  for (const t of targets) {
    const p = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      p[i * 3] = pos.getX(i) + t.getX(i);
      p[i * 3 + 1] = pos.getY(i) + t.getY(i);
      p[i * 3 + 2] = pos.getZ(i) + t.getZ(i);
    }
    tmp.setAttribute("position", new THREE.BufferAttribute(p, 3));
    tmp.computeVertexNormals();
    const nn = tmp.getAttribute("normal");
    const d = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      d[i * 3] = nn.getX(i) - base.getX(i);
      d[i * 3 + 1] = nn.getY(i) - base.getY(i);
      d[i * 3 + 2] = nn.getZ(i) - base.getZ(i);
    }
    out.push(new THREE.BufferAttribute(d, 3));
  }
  tmp.dispose();
  geo.morphAttributes.normal = out;
}

export function mount(root: HTMLElement, o: Opts): () => void {
  const el = root.querySelector<HTMLElement>(".dl-bust");
  const canvas = el?.querySelector("canvas");
  if (!el || !canvas) return () => {};
  const reduced = prefersReducedMotion();
  const L = listeners();
  const grain = addGrain(el, 0.045, 31);
  const live = el.querySelector<HTMLElement>("[data-live]");
  let disposed = false;
  let cleanup3d: () => void = () => {};

  let finishKey = FINISHES[o.finish] ? o.finish : "porcelain";
  let moodKey = MOODS[o.mood] ? o.mood : "calm";
  const press = (attr: string, key: string) =>
    el.querySelectorAll<HTMLButtonElement>(`[data-${attr}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === key)));

  const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
  if (!gl) {
    const p = document.createElement("p");
    p.className = "lb-fallback";
    p.textContent = "The 3D bust needs WebGL, which this browser has turned off.";
    el.appendChild(p);
    return () => {
      p.remove();
      grain.remove();
    };
  }

  Promise.all([import("three"), import("three/examples/jsm/loaders/GLTFLoader.js"), import("three/examples/jsm/environments/RoomEnvironment.js")])
    .then(([THREE, { GLTFLoader }, { RoomEnvironment }]) => {
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ canvas, context: gl as WebGL2RenderingContext, antialias: true, alpha: true });
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.92;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(20, 1, 0.05, 20);
      const hemi = new THREE.HemisphereLight(0xffffff, 0x3a2f28, 0.5);
      const key = new THREE.DirectionalLight(0xffffff, 3.1);
      key.position.set(-1.4, 1.3, 0.75);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = key.shadow.camera.bottom = -0.45;
      key.shadow.camera.right = key.shadow.camera.top = 0.45;
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 4;
      key.shadow.bias = -0.0005;
      key.shadow.radius = 6;
      const rim = new THREE.DirectionalLight(0xffffff, 1.7);
      rim.position.set(1.4, 0.9, -1.2);
      const fill = new THREE.PointLight(0xffffff, 0.18, 4);
      fill.position.set(0.8, 0.1, 1);
      scene.add(hemi, key, rim, fill);

      // Plinth: a turned stone column with a chamfered cap.
      const stand = new THREE.Group();
      const plinthMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.124, 0.026, 64), plinthMat);
      cap.position.y = -0.015;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.1, 0.9, 64), plinthMat);
      col.position.y = -0.48;
      cap.receiveShadow = col.receiveShadow = true;
      stand.add(cap, col);
      scene.add(stand);

      const bustMat = new THREE.MeshPhysicalMaterial();
      const uCarve = { value: 0.75 };
      bustMat.onBeforeCompile = (sh) => {
        sh.uniforms.uCarve = uCarve;
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nattribute float _region;\nvarying float vRegion;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRegion = _region;");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying float vRegion;\nuniform float uCarve;")
          .replace(
            "#include <color_fragment>",
            "#include <color_fragment>\n" +
              // Carved eyes like a classical bust: a shaded iris ring and a deep drilled pupil; dark mouth interior.
              "float iris = (1. - clamp(abs(vRegion - 1.), 0., 1.)) * step(0., vRegion);\n" +
              "float pupil = 1. - clamp(abs(vRegion - 2.), 0., 1.);\n" +
              "float mouth = clamp(-vRegion, 0., 1.);\n" +
              "diffuseColor.rgb *= mix(1., uCarve, iris) * mix(1., uCarve * .55, pupil) * mix(1., .25, mouth);",
          );
      };
      const innerMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });

      const head = new THREE.Group();
      const neckPivot = new THREE.Group();
      neckPivot.position.set(0, 0.14, 0.0);
      head.position.set(0, -0.14, 0);
      neckPivot.add(head);
      scene.add(neckPivot);

      let skin: import("three").Mesh | null = null;
      const eyes: { pivot: import("three").Group }[] = [];
      const dict: Record<string, number> = {};
      const weights: Record<string, number> = {};

      const applyFinish = (k: string) => {
        const f = FINISHES[k] ?? FINISHES.porcelain;
        el.setAttribute("style", vars(f));
        bustMat.color.setHex(f.color);
        bustMat.roughness = f.roughness;
        bustMat.metalness = f.metalness;
        bustMat.clearcoat = f.clearcoat;
        bustMat.clearcoatRoughness = 0.25;
        bustMat.sheen = f.sheen;
        bustMat.sheenColor.setHex(0xffffff);
        bustMat.sheenRoughness = 0.6;
        bustMat.envMapIntensity = f.env;
        uCarve.value = f.carve;
        innerMat.color.setHex(f.color).multiplyScalar(0.7);
        innerMat.metalness = f.metalness;
        innerMat.roughness = Math.max(0.3, f.roughness);
        plinthMat.color.setHex(f.plinth);
        key.color.setHex(f.key);
        rim.color.setHex(f.rim);
        hemi.intensity = f.metalness > 0.5 ? 0.15 : 0.22;
      };
      applyFinish(finishKey);

      const loader = new GLTFLoader();
      loader.load(
        MODEL_URL,
        (gltf) => {
          if (disposed) return;
          const extras = (gltf.parser.json as { extras?: { eyes?: Record<string, [number, number, number]> } }).extras;
          const eyeCentres = extras?.eyes ?? {};
          const parts = [...gltf.scene.children];
          // The model stands with its neck base near y = 0.07 and the crown at 0.41 metres.
          for (const node of parts) {
            if (!(node instanceof THREE.Mesh)) continue;
            const geo = node.geometry as import("three").BufferGeometry;
            if (!geo.getAttribute("_region")) geo.setAttribute("_region", new THREE.BufferAttribute(new Float32Array(geo.getAttribute("position").count), 1));
            if (node.name === "skin") {
              // On the face only the mouth interior matters: store it as -1 so blending never crosses the eye values.
              const reg = geo.getAttribute("_region");
              for (let i = 0; i < reg.count; i++) reg.setX(i, reg.getX(i) > 4.5 ? -1 : 0);
              morphNormals(THREE, geo);
              node.material = bustMat;
              skin = node;
              const md = node.morphTargetDictionary ?? {};
              const names = (gltf.parser.json as { meshes?: { name?: string; extras?: { targetNames?: string[] } }[] }).meshes?.find((m) => m.name === "skin")?.extras?.targetNames;
              (names ?? Object.keys(md)).forEach((n, i) => {
                dict[n] = md[n] ?? i;
                weights[n] = 0;
              });
              node.castShadow = true;
              head.add(node);
            } else if (node.name === "left_eye" || node.name === "right_eye") {
              geo.computeVertexNormals();
              node.material = bustMat;
              const c = eyeCentres[node.name] ?? [node.name === "left_eye" ? 0.0306 : -0.0305, 0.303, 0.105];
              const pivot = new THREE.Group();
              pivot.position.set(c[0], c[1] - 0.006, c[2] - 0.012);
              node.position.set(-c[0], -(c[1] - 0.006), -(c[2] - 0.012));
              pivot.add(node);
              head.add(pivot);
              eyes.push({ pivot });
            } else {
              geo.computeVertexNormals();
              node.material = innerMat;
              head.add(node);
            }
          }
          // Sit the bust on the plinth: the neck base rests on the cap.
          head.position.y = -0.14 - 0.07;
          el.classList.add("is-ready");
          loop.wake();
        },
        undefined,
        () => {
          const p = document.createElement("p");
          p.className = "lb-fallback";
          p.textContent = "The bust could not be loaded. Check that /media/3d/living-bust.glb is served with this page.";
          el.appendChild(p);
        },
      );

      // Pointer: the gaze target in normalised coordinates.
      const target = { x: 0, y: 0 };
      const look = { x: 0, y: 0 };
      const eyeLook = { x: 0, y: 0 };
      let lastMove = -10;
      let idleSeed = 0;
      const follow = Math.max(0, Math.min(1, o.follow));
      L.on(window, "pointermove", (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        if (!r.width) return;
        // Relative to the head's position on screen (right-hand niche).
        const hx = r.left + r.width * (r.width < 760 ? 0.62 : 0.7);
        const hy = r.top + r.height * 0.42;
        target.x = Math.max(-1, Math.min(1, (e.clientX - hx) / (r.width * 0.45)));
        target.y = Math.max(-1, Math.min(1, (e.clientY - hy) / (r.height * 0.5)));
        lastMove = clock;
        loop.wake();
      });

      // Mood and finish chips.
      L.on(el, "click", (e: MouseEvent) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
        if (!b) return;
        if (b.dataset.mood && MOODS[b.dataset.mood]) {
          moodKey = b.dataset.mood;
          press("mood", moodKey);
          if (live) live.textContent = `The bust now looks ${MOODS[moodKey].label.toLowerCase()}.`;
        } else if (b.dataset.finish && FINISHES[b.dataset.finish]) {
          finishKey = b.dataset.finish;
          press("finish", finishKey);
          applyFinish(finishKey);
          if (live) live.textContent = `Material: ${FINISHES[finishKey].label}.`;
        }
        loop.wake();
      });

      let clock = 0;
      let nextBlink = 1.6;
      let blinkT = -1;
      let lastW = 0;
      let lastH = 0;

      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w === lastW && h === lastH) return;
        lastW = w;
        lastH = h;
        const scale = el.getBoundingClientRect().width / Math.max(1, el.offsetWidth);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.card ? 1 : 1.75) * Math.min(1, scale || 1));
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        const narrow = w < 760;
        camera.fov = narrow ? 26 : 20;
        // Frame the head inside the niche on the right; on narrow screens it sits above the copy.
        camera.position.set(0, 0.25, narrow ? 1.8 : 1.85);
        camera.lookAt(0, 0.12, 0);
        camera.updateProjectionMatrix();
        const off = narrow ? -0.12 : -0.4;
        camera.setViewOffset(w, h, w * off * 0.5 * (narrow ? 0 : 1), narrow ? h * 0.12 : 0, w, h);
      };

      const loop = frameLoop(
        el,
        (_time, dt) => {
          clock += dt;
          resize();
          const t = clock;
          const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
          // Idle gaze: when the pointer rests, the bust glances around the room on its own.
          const idle = t - lastMove > 3.5 && !reduced && !o.card;
          if (idle && Math.floor(t / 3.2) !== idleSeed) {
            idleSeed = Math.floor(t / 3.2);
            const s = Math.sin(idleSeed * 12.9898) * 43758.5453;
            target.x = ((s - Math.floor(s)) - 0.5) * 1.2;
            target.y = (Math.cos(idleSeed * 7.13) * 0.35);
          }
          // Eyes lead quickly, the head follows slowly.
          const ek = reduced ? 1 : 1 - Math.exp(-dt * 18);
          eyeLook.x += (target.x - eyeLook.x) * ek;
          eyeLook.y += (target.y - eyeLook.y) * ek;
          look.x += (target.x - look.x) * k * 0.6;
          look.y += (target.y - look.y) * k * 0.6;
          neckPivot.rotation.y = look.x * 0.55 * follow;
          neckPivot.rotation.x = look.y * 0.22 * follow;
          neckPivot.rotation.z = -look.x * 0.04 * follow;
          for (const e of eyes) {
            e.pivot.rotation.y = (eyeLook.x - look.x * 0.55) * 0.5 * follow + eyeLook.x * 0.12;
            e.pivot.rotation.x = (eyeLook.y - look.y * 0.4) * 0.3 * follow;
          }
          // Breathing: a slow rise of the shoulders line, tiny so it reads as life, not bobbing.
          neckPivot.position.y = 0.14 + (reduced || o.card ? 0 : Math.sin(t * 1.35) * 0.0016);

          // Shape keys: ease toward the mood, then add the blink on top.
          const goal = MOODS[moodKey]?.w ?? {};
          const mk = reduced ? 1 : 1 - Math.exp(-dt * 7);
          for (const n of Object.keys(weights)) {
            const g = n === "blinkL" || n === "blinkR" ? 0 : goal[n] ?? 0;
            weights[n] += (g - weights[n]) * mk;
          }
          if (!reduced && !o.card) {
            if (blinkT < 0 && t > nextBlink) blinkT = 0;
            if (blinkT >= 0) {
              blinkT += dt;
              const b = blinkT < 0.07 ? blinkT / 0.07 : Math.max(0, 1 - (blinkT - 0.07) / 0.13);
              weights.blinkL = weights.blinkR = b;
              if (blinkT > 0.2) {
                blinkT = -1;
                const r = Math.sin(t * 91.7) * 43758.5453;
                nextBlink = t + 2.2 + (r - Math.floor(r)) * 3.8;
              }
            }
          }
          const mesh = skin as import("three").Mesh | null;
          if (mesh && mesh.morphTargetInfluences) {
            for (const [n, i] of Object.entries(dict)) mesh.morphTargetInfluences[i] = Math.min(1.2, weights[n] ?? 0);
          }
          renderer.render(scene, camera);
        },
        o.card || reduced,
        2,
      );

      cleanup3d = () => {
        loop.stop();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        });
        bustMat.dispose();
        innerMat.dispose();
        plinthMat.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    })
    .catch(() => {
      const p = document.createElement("p");
      p.className = "lb-fallback";
      p.textContent = "The 3D bust could not start in this browser.";
      el.appendChild(p);
    });

  return () => {
    disposed = true;
    cleanup3d();
    L.off();
    grain.remove();
  };
}
