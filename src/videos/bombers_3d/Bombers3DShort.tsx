// Remotion Composition Component for "Survivorship Bias: The Bomber Armor Mystery" ✈️🛡️
// 1080x1920 (9:16 vertical), 30 fps, real 3D geometry from CC0 GLB models,
// 2.5D stylized stickmen characters with zero occlusion, feathered contact shadows,
// selective DOF background blur, and word-by-word synced kinetic captions.

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  Audio,
  staticFile,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bombers3DWorld, loadKit, WorldKit } from "./world";
import { PostProcessing, noInkFallback, GradeParams } from "../../post";
import { TOTAL_FRAMES, getShot, getCameraFrame } from "./story";
import { Captions2D } from "../bombers_2d/Captions2D";

export const BOMBERS_3D_FRAMES = TOTAL_FRAMES;

// Color grading preset for WWII dramatic military atmosphere matching ref/
const BOMBERS_GRADE: GradeParams = {
  ky: [0.045, 0.16, 0.35, 0.54, 0.74, 0.88, 0.94],
  sat: [1.18, 1.22, 1.28],
  tintS: [0.12, -0.04],
  tintM: [0.0, 0.0],
  tintH: [0.03, 0.05],
  vig: [0.06, 0.40],
};

const useKit = () => {
  const [kit, setKit] = useState<WorldKit | null>(null);
  const [handle] = useState(() => delayRender("bombers 3d kit"));
  useEffect(() => {
    loadKit().then((k) => {
      setKit(k);
      continueRender(handle);
    });
  }, [handle]);
  return kit;
};

const WorldRenderer: React.FC<{ kit: WorldKit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const world = useMemo(() => {
    const w = new Bombers3DWorld();
    w.initEnvironments(kit);
    return w;
  }, [kit]);
  const cam = camera as THREE.PerspectiveCamera;

  // Update world, lighting, sets, and stickmen actors deterministically
  world.update(f, cam);
  noInkFallback(world.scene);

  const camState = getCameraFrame(f);
  const shot = getShot(f);
  const focusVec = useMemo(
    () => new THREE.Vector3(camState.look[0], camState.look[1], camState.look[2]),
    [camState.look[0], camState.look[1], camState.look[2]]
  );

  // Dynamic selective DOF blur: MCU shots have rich bokeh (1.6), wide vistas have selective blur (1.2)
  const isCloseUp = ["S1", "S3", "S5", "S8", "S9", "S11", "S12"].includes(shot.id);
  const dynamicBlur = isCloseUp ? 1.5 : 1.15;

  return (
    <>
      <primitive object={world.scene} dispose={null} />
      <PostProcessing
        focusTarget={focusVec}
        blurRadius={dynamicBlur}
        bloom={true}
        bloomIntensity={0.3}
        bloomThreshold={0.88}
        inkOptions={{
          widthNear: 2.2,
          widthFar: 1.4,
          creaseScale: 0.5,
          distNear: 3.0,
          distFar: 35.0,
          depthLo: 0.02,
          depthHi: 0.045,
          angleLo: 45.0,
          angleHi: 60.0,
          fadeNear: 80.0,
          fadeFar: 250.0,
        }}
        gradePreset={BOMBERS_GRADE}
      />
    </>
  );
};

export const Bombers3DShort: React.FC = () => {
  const kit = useKit();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#161b22",
        overflow: "hidden",
        width: 1080,
        height: 1920,
      }}
    >
      {kit && (
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{
            fov: 40,
            position: [0, 1.8, 6.0],
            near: 0.1,
            far: 1000,
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <WorldRenderer kit={kit} />
        </ThreeCanvas>
      )}

      {/* Kinetic Captions synced to word timings */}
      <Captions2D />

      {/* Master Audio Mix (clean single voice ducked over orchestral music) */}
      <Audio src={staticFile("audio/bombers_mix.wav")} />
    </AbsoluteFill>
  );
};
