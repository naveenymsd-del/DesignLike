import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/** Camera driven only by the frame number, so every render is identical. */
const Rig = ({ frame }: { frame: number }) => {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const a = frame * 0.02;
    camera.position.set(Math.cos(a) * 14, 7, Math.sin(a) * 14);
    camera.lookAt(0, 1, 0);
  }, [camera, frame]);
  return null;
};

export const TestScene = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const boxes = Array.from({ length: 25 }, (_, i) => ({ x: (i % 5) * 3 - 6, z: Math.floor(i / 5) * 3 - 6, h: 1 + ((i * 7) % 5) }));
  return (
    <ThreeCanvas width={width} height={height} style={{ background: "#0b1020" }} camera={{ fov: 45 }}>
      <Rig frame={frame} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[8, 12, 5]} intensity={2} color="#ffd9b0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#1a2030" />
      </mesh>
      {boxes.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]}>
          <boxGeometry args={[2, b.h, 2]} />
          <meshStandardMaterial color="#5a6a8a" />
        </mesh>
      ))}
    </ThreeCanvas>
  );
};
