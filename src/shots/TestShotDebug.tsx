import React, { Suspense } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import { ShotCamera } from "../camera";
import { Room, WorldLights } from "../world";
import { CharacterCard, CharacterExpression } from "../characters";

export const TestShotDebug: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "#14101e" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.45, 5.2], fov: 40 }}
      >
        <Sequence layout="none">
          <ShotCamera />
          <WorldLights />
          <Suspense fallback={null}>
            <Room />
            <CharacterCard
              position={[0, 0, 0]}
              expression="smirk"
              prop="magnifying_glass"
            />
          </Suspense>
        </Sequence>
      </ThreeCanvas>
    </div>
  );
};
