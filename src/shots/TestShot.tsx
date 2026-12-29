import React, { Suspense } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import { ShotCamera } from "../camera";
import { Room, WorldLights } from "../world";
import { CharacterCard, CharacterExpression } from "../characters";
import { PostProcessing } from "../post";

export const TEST_SHOT_FRAMES = 150; // 5.0 seconds @ 30 fps

export const TestShot: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  const expressions: CharacterExpression[] = [
    "smirk",
    "thinking",
    "shock",
    "smug",
    "relieved"
  ];
  const expIndex = Math.min(Math.floor(frame / 30), expressions.length - 1);
  const currentExpression = expressions[expIndex];

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "#14101e" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMappingExposure: 1.0,
        }}
        camera={{ position: [0, 1.45, 5.2], fov: 40, near: 0.2, far: 100 }}
      >
        <Sequence layout="none">
          <ShotCamera />
          <WorldLights />
          <Suspense fallback={null}>
            <Room />
            <CharacterCard
              position={[-0.35, 0, 0.35]}
              expression={currentExpression}
              prop="magnifying_glass"
            />
          </Suspense>
          <PostProcessing />
        </Sequence>
      </ThreeCanvas>
    </div>
  );
};
