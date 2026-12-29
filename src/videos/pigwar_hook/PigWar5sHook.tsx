// Remotion Composition Component for The Pig War 5-Second Hook (Scene 1) 🥔🐖⚔️
// Vertical 1080x1920 9:16 layout, 30 fps, 150 frames (5.00s)
// Implements:
// 1. Extreme Close-Up on volumetric pig chewing potato, easing back to reveal two empires on horizon
// 2. High-density 3D potato patch, plants with leaves & purple flowers, fence, cabin, warships & encampments
// 3. Cinematic multi-point lighting (warm key sun 345°, sharp cyan rim light, lifted lavender shadows)
// 4. Selective background depth-of-field blur, edge ink outlines, tone grade, and subtle bloom
// 5. Bold uppercase kinetic captions (70px @ 1080p, black stroke, y: 1320)
// 6. Master ducked audio mix with voiceover, comedic potato crunch foley, nature ambience & music

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  Sequence,
  continueRender,
  delayRender,
  useCurrentFrame,
  Audio,
  staticFile,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { HookWorld } from "./HookWorld";
import { loadKit } from "../pigwar/world";
import { PostProcessing, noInkFallback, GradeParams } from "../../post";
import { Kit } from "../pigwar/build";
import { HOOK_FRAMES, getHookCameraAt } from "./HookStory";
import { HookCaptions } from "./HookCaptions";

export const PIGWAR_5S_FRAMES = HOOK_FRAMES;

// Storybook tone grade satisfying STYLE.md targets (sat ~0.488, shadow hue ~298°, lit hue ~345°)
const HOOK_GRADE: GradeParams = {
  ky: [0.046, 0.165, 0.345, 0.525, 0.725, 0.865, 0.930],
  sat: [1.10, 1.15, 1.20],
  tintS: [0.08, 0.085],
  tintM: [0.0, 0.0],
  tintH: [0.005, 0.09],
  vig: [0.08, 0.45],
};

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("pigwar hook kit"));
  useEffect(() => {
    loadKit().then((k) => {
      setKit(k);
      continueRender(handle);
    });
  }, [handle]);
  return kit;
};

const HookInner: React.FC<{ kit: Kit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const world = useMemo(() => new HookWorld(kit), [kit]);
  const cam = camera as THREE.PerspectiveCamera;

  // Update world, lighting, sets, and cast deterministically
  world.update(f, cam);
  noInkFallback(world.group);

  const camState = getHookCameraAt(f);

  // Dynamic DOF blur: selective blur in ECU (1.85), tapering smoothly to 0.50 in wide landscape
  const camProg = Math.max(0, Math.min(1, (f - 18) / (132 - 18)));
  const dynamicBlur = 1.85 - camProg * 1.35;

  return (
    <>
      <primitive object={world.group} dispose={null} />
      <PostProcessing
        focusTarget={camState.focusTarget}
        blurRadius={dynamicBlur}
        bloom={true}
        bloomIntensity={0.45}
        bloomThreshold={0.88}
        inkOptions={{
          widthNear: 2.6,
          widthFar: 2.0,
          creaseScale: 0.55,
          distNear: 3.0,
          distFar: 30.0,
          depthLo: 0.016,
          depthHi: 0.038,
          angleLo: 42.0,
          angleHi: 58.0,
          fadeNear: 80.0,
          fadeFar: 250.0,
        }}
        gradePreset={HOOK_GRADE}
      />
    </>
  );
};

export const PigWar5sHook: React.FC = () => {
  const kit = useKit();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {/* 3D WebGL Canvas */}
      {kit && (
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 36, near: 0.1, far: 100 }}
          shadows="soft"
          gl={{
            antialias: false,
            powerPreference: "high-performance",
          }}
          linear={false}
        >
          <Sequence layout="none">
            <HookInner kit={kit} />
          </Sequence>
        </ThreeCanvas>
      )}

      {/* Bold UPPERCASE Kinetic Captions (y: 1320) */}
      <HookCaptions frame={frame} />

      {/* Master 5s Audio Track: Voiceover + Comedic Crunches + Nature Ambience + Ducked Music */}
      <Audio src={staticFile("audio/pigwar_hook_mix.wav")} />
    </AbsoluteFill>
  );
};
