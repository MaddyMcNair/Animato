// Remotion Composition Component for "The Great Moon Hoax of 1835" 🌙🦇📰
// 1080x1920 (9:16 vertical), 30 fps, real 3D geometry with black ink outlines,
// two-tone cel shading, selective background blur, synced lowercase kinetic captions (y: 1320),
// and layered Victorian sound design.

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  Audio,
  staticFile,
  interpolate,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { MoonHoaxWorld, loadKit, WorldKit } from "./world";
import { PostProcessing, noInkFallback, GradeParams } from "../../post";
import { TOTAL_FRAMES, getShot, getCameraFrame } from "./story";
import wordsData from "../../../public/audio/moonhoax_words.json";

export const MOONHOAX_FRAMES = TOTAL_FRAMES;

// Color grading preset for 1835 storybook atmosphere
const MOONHOAX_GRADE: GradeParams = {
  ky: [0.046, 0.165, 0.345, 0.525, 0.725, 0.865, 0.93],
  sat: [1.15, 1.2, 1.25],
  tintS: [0.15, -0.05],
  tintM: [0.0, 0.0],
  tintH: [0.02, 0.06],
  vig: [0.08, 0.45],
};

const useKit = () => {
  const [kit, setKit] = useState<WorldKit | null>(null);
  const [handle] = useState(() => delayRender("moonhoax kit"));
  useEffect(() => {
    loadKit().then((k) => {
      setKit(k);
      continueRender(handle);
    });
  }, [handle]);
  return kit;
};

const Inner: React.FC<{ kit: WorldKit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const world = useMemo(() => {
    const w = new MoonHoaxWorld();
    w.initEnvironment(kit);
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

  // Dynamic selective DOF blur: MCU shots have rich bokeh (1.65), wide vistas have selective blur (1.25)
  const isCloseUp = ["S1", "S2", "S3", "S6", "S8", "S10"].includes(shot.id);
  const dynamicBlur = isCloseUp ? 1.6 : 1.25;

  return (
    <>
      <primitive object={world.scene} dispose={null} />
      <PostProcessing
        focusTarget={focusVec}
        blurRadius={dynamicBlur}
        bloom={true}
        bloomIntensity={0.35}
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
        gradePreset={MOONHOAX_GRADE}
      />
    </>
  );
};

// ---------------- Word-by-Word Kinetic Captions ----------------
// Specification:
// "Captions: one word at a time, lowercase, small, white with dark outline, y 1250-1400."
type WordTiming = { w: string; s: number; e: number };

export const MoonHoaxShort: React.FC = () => {
  const frame = useCurrentFrame();
  const kit = useKit();
  const currentTime = frame / 30;

  // Find active word in wordsData
  const activeWord = useMemo(() => {
    const words = wordsData as WordTiming[];
    return words.find((w) => currentTime >= w.s && currentTime <= w.e);
  }, [currentTime]);

  const displayWord = activeWord ? activeWord.w.toLowerCase().replace(/[^\w'-]/g, "") : "";

  // Punch animation on word entrance
  const wordProg = activeWord
    ? interpolate(currentTime, [activeWord.s, activeWord.s + 0.1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const wordScale = 1.0 + Math.sin(wordProg * Math.PI) * 0.12;

  if (!kit) return null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#14141c" }}>
      {/* 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        style={{ width: "100%", height: "100%" }}
      >
        <Inner kit={kit} />
      </ThreeCanvas>

      {/* Layered Sound Design & Ducked Music */}
      <Audio src={staticFile("audio/moonhoax_mix.wav")} />

      {/* Word-by-Word Kinetic Caption Overlay */}
      {displayWord && (
        <div
          style={{
            position: "absolute",
            top: 1320,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
            transform: `scale(${wordScale})`,
            transformOrigin: "center center",
          }}
        >
          <span
            style={{
              fontFamily: "system-ui, -apple-system, sans-serif",
              fontWeight: 800,
              fontSize: 68,
              color: "#ffffff",
              textShadow:
                "-3px -3px 0 #1c1520, 3px -3px 0 #1c1520, -3px 3px 0 #1c1520, 3px 3px 0 #1c1520, 0 4px 12px rgba(0,0,0,0.8)",
              letterSpacing: "0.02em",
            }}
          >
            {displayWord}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
