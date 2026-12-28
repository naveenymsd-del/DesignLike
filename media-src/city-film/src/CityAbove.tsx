import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { useVideoConfig } from "remotion";
import { useCity } from "./useCity";

const Cam = () => {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(-520, 900, 820);
    camera.lookAt(0, 0, 40);
  }, [camera]);
  return null;
};

/** Checkpoint still: the raw city from above, before any night look. */
export const CityAbove = () => {
  const { width, height } = useVideoConfig();
  const city = useCity();
  return (
    <ThreeCanvas width={width} height={height} style={{ background: "#0c1222" }} camera={{ fov: 40, near: 1, far: 6000 }}>
      <Cam />
      <hemisphereLight args={["#bcd0ff", "#1a1410", 0.9]} />
      <directionalLight position={[-400, 800, 300]} intensity={2.2} color="#fff0dc" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial color="#141a26" />
      </mesh>
      {city && (
        <mesh geometry={city.geometry}>
          <meshStandardMaterial color="#9aa4b8" roughness={0.8} />
        </mesh>
      )}
      {city?.streets.roads.map((r) => (
        <line key={r.id}>
          <bufferGeometry attach="geometry" onUpdate={(g) => g.setFromPoints(r.pts.map(([x, z]) => ({ x, y: 0.3, z }) as never))} />
          <lineBasicMaterial color="#3d4a66" />
        </line>
      ))}
    </ThreeCanvas>
  );
};
