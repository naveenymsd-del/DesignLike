import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OUT, PEOPLE, STOP, personAt, type Person } from "../people";
import { hash1 } from "./hash";

const UMBRELLAS = ["#1a1a1f", "#7d1f2a", "#21406b"];
/** metres per second the Rocketbox neutral walk covers at normal speed (stride matched by eye on the footpath) */
const WALK_CLIP_SPEED = 1.3;

const mat = (c: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...extra });

let cache: Promise<Map<string, GLTF>> | null = null;
function loadAvatars(): Promise<Map<string, GLTF>> {
  if (!cache) {
    const names = [...new Set(PEOPLE.map((p) => p.avatar))];
    const loader = new GLTFLoader();
    cache = Promise.all(names.map((n) => loader.loadAsync(staticFile(`people/${n}.glb`)))).then((list) => new Map(list.map((g, i) => [names[i], g])));
  }
  return cache;
}

function useAvatars() {
  const [data, setData] = useState<Map<string, GLTF> | null>(null);
  const [handle] = useState(() => delayRender("Loading people"));
  useEffect(() => {
    loadAvatars().then((d) => {
      setData(d);
      continueRender(handle);
    });
  }, [handle]);
  return data;
}

interface Built {
  root: THREE.Group;
  mixer: THREE.AnimationMixer;
  clipLength: number;
  offset: number;
}

/** One Rocketbox person: their own skeleton copy, scaled to their height, holding a prop if they need one. */
function build(p: Person, gltf: GLTF): Built {
  // each avatar appears once, so use the loaded scene itself (cloning skinned meshes rebinds unreliably here)
  const model = gltf.scene;
  model.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh) {
      m.frustumCulled = false;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mm of mats) {
        const sm = mm as THREE.MeshStandardMaterial;
        sm.roughness = 0.7;
        sm.metalness = 0;
        if (sm.transparent || sm.alphaMap || sm.name.toLowerCase().includes("opacity")) Object.assign(sm, { transparent: false, alphaTest: 0.45 });
      }
    }
  });
  // the clone's bones must have world matrices before the skinned bounds mean anything
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh) {
      m.skeleton.update();
      m.computeBoundingBox();
    }
  });
  const box = new THREE.Box3().setFromObject(model, true);
  const natural = box.max.y - box.min.y || 1.75;
  const k = p.height / natural;
  model.scale.setScalar(k);
  // the Rocketbox rig's cm-to-m scale leaves the feet above the origin: stand them on the ground, centred
  model.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
  const root = new THREE.Group();
  root.add(model);
  const clipName = p.kind === "walk" ? "walk" : p.kind === "umbrella" ? "umbrella" : p.kind === "phone" ? "phone" : hash1(p.id.charCodeAt(1)) > 0.5 ? "wait" : "idle";
  const source = gltf.animations.find((c) => c.name === clipName) ?? gltf.animations.find((c) => c.name === "idle") ?? gltf.animations[0];
  // the clips' bone positions are in the source rig's centimetres; these clips play in place, so keep rotations only
  const clip = source ? new THREE.AnimationClip(source.name, source.duration, source.tracks.filter((t) => t.name.endsWith(".quaternion"))) : undefined;
  const mixer = new THREE.AnimationMixer(model);
  if (clip) {
    const action = mixer.clipAction(clip);
    if (p.speed) action.timeScale = p.speed / WALK_CLIP_SPEED;
    action.play();
  }
  // props in the right hand
  let hand: THREE.Object3D | null = null;
  model.traverse((o) => {
    if (!hand && /R[_ ]?Hand$/i.test(o.name)) hand = o;
  });
  const handBone = hand as THREE.Object3D | null;
  if (handBone && (p.kind === "umbrella" || p.kind === "phone")) {
    // bones sit under the armature's own (FBX centimetre) scale: size the prop in metres from the hand's world scale
    model.updateMatrixWorld(true);
    const inv = 1 / handBone.getWorldScale(new THREE.Vector3()).x;
    const prop = new THREE.Group();
    if (p.kind === "umbrella") {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.85, 6), mat("#111114", { roughness: 0.4 }));
      stick.position.y = 0.42;
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.22, 12, 1, true), mat(UMBRELLAS[Math.floor(hash1(p.height * 100) * 3)], { roughness: 0.3, side: THREE.DoubleSide }));
      canopy.position.y = 0.86;
      prop.add(stick, canopy);
    } else {
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.13), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.9, 2.2), side: THREE.DoubleSide, toneMapped: false }));
      prop.add(screen);
    }
    prop.scale.setScalar(inv);
    handBone.add(prop);
    // keep the umbrella upright in world space each frame (see Crowd)
    root.userData.prop = prop;
  }
  const offset = hash1(p.id.charCodeAt(0) * 3.1 + p.id.charCodeAt(1)) * (clip?.duration ?? 1);
  Object.assign(root.userData, { personId: p.id, mixer, offset });
  return { root, mixer, clipLength: clip?.duration ?? 1, offset };
}

/** A bus shelter: lit roof strip and an advert light box, which also light the people waiting. */
function Shelter() {
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9fb7c9", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2 }), []);
  const frame = useMemo(() => mat("#2a2e36", { metalness: 0.6, roughness: 0.4 }), []);
  const strip = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.7), toneMapped: false }), []);
  const ad = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.1, 1.5), toneMapped: false }), []);
  // local +x points at the carriageway, so the back glass (local -x) is on the far side of the people
  const rot = Math.atan2(OUT[1], -OUT[0]);
  return (
    <group position={[STOP[0] + OUT[0] * 1.5, 0, STOP[1] + OUT[1] * 1.5]} rotation={[0, rot, 0]}>
      <mesh position={[0, 2.45, 0]} material={frame}>
        <boxGeometry args={[2.0, 0.08, 4.2]} />
      </mesh>
      <mesh position={[0.2, 2.4, 0]} material={strip}>
        <boxGeometry args={[0.12, 0.02, 3.8]} />
      </mesh>
      <mesh position={[-0.95, 1.25, 0]} material={glass}>
        <boxGeometry args={[0.03, 2.3, 4.1]} />
      </mesh>
      <mesh position={[-0.9, 1.25, 1.75]} material={ad}>
        <boxGeometry args={[0.06, 1.8, 0.9]} />
      </mesh>
      {[-2.05, 2.05].map((zz) => (
        <mesh key={zz} position={[-0.95, 1.22, zz]} material={frame}>
          <boxGeometry args={[0.07, 2.45, 0.07]} />
        </mesh>
      ))}
      <pointLight position={[0.3, 2.2, 0]} color="#ffd9a8" intensity={6} distance={8} decay={2} />
      <pointLight position={[-0.4, 1.3, 1.75]} color="#9fd8ff" intensity={5} distance={6} decay={2} />
    </group>
  );
}

export const Crowd = ({ time }: { time: number }) => {
  const avatars = useAvatars();
  const people = useMemo(() => (avatars ? PEOPLE.map((p) => ({ p, b: build(p, avatars.get(p.avatar) as GLTF) })) : []), [avatars]);
  const group = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (!group.current) return;
    const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), wq = new THREE.Quaternion();
    for (const o of group.current.children) {
      const id = o.userData.personId as string | undefined;
      const entry = people.find((e) => e.p.id === id);
      if (!entry) continue;
      const { p } = entry;
      const [x, z] = personAt(p, time);
      o.position.set(x, 0, z);
      o.quaternion.setFromAxisAngle(up, p.face);
      (o.userData.mixer as THREE.AnimationMixer).setTime(time + (o.userData.offset as number));
      o.updateMatrixWorld(true);
      const prop = o.userData.prop as THREE.Object3D | undefined;
      if (prop && p.kind === "umbrella" && prop.parent) {
        // whatever the hand does, the umbrella stays upright over the head
        prop.parent.getWorldQuaternion(wq);
        q.copy(wq).invert();
        prop.quaternion.copy(q);
      }
    }
  }, [people, time]);
  return (
    <group>
      <Shelter />
      <group ref={group}>
        {people.map(({ p, b }) => (
          <primitive key={p.id} object={b.root} />
        ))}
      </group>
    </group>
  );
};
