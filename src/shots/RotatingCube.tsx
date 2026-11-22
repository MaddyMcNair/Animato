import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, interpolate, Sequence, useVideoConfig } from "remotion";
import * as THREE from "three";

const CubeMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const rotationY = interpolate(frame, [0, 90], [0, Math.PI * 2]);
  const rotationX = interpolate(frame, [0, 90], [0, Math.PI]);

  return (
    <mesh rotation={[rotationX, rotationY, 0]}>
      <boxGeometry args={[2.5, 2.5, 2.5]} />
      <meshStandardMaterial
        color="#ff6b6b"
        roughness={0.3}
        metalness={0.2}
      />
    </mesh>
  );
};

export const RotatingCube: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "#1e1e2f" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, 7], fov: 45 }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 7]} intensity={1.5} color="#fff2cc" />
        <directionalLight position={[-5, -5, -2]} intensity={0.4} color="#6b8aff" />
        <Sequence layout="none">
          <CubeMesh />
        </Sequence>
      </ThreeCanvas>
    </div>
  );
};
