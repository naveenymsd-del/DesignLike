import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Crowd } from "./scene/Crowd";
import { STOP } from "./people";

/** Debug view: the bus-stop people alone, close up, simply lit. */
export const CrowdTest = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#334" }}>
      <ThreeCanvas width={960} height={540} camera={{ position: [STOP[0] + 9, 2.2, STOP[1] + 4], fov: 45, near: 0.1, far: 200 }} onCreated={({ camera }) => camera.lookAt(STOP[0], 1, STOP[1] + 3)}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[STOP[0] + 5, 10, STOP[1]]} intensity={2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[STOP[0], 0, STOP[1]]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#556" />
        </mesh>
        <Crowd time={27.5 + f / 30} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
