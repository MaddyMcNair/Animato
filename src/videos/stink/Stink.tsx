// Remotion Composition Component for "The Great Stink of 1858" 🌫️🤢🏛️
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
import { World, loadKit, Kit } from "./world";
import { PostProcessing, noInkFallback, GradeParams } from "../../post";
import { TOTAL_FRAMES, camAt, getShot } from "./story";
import wordsData from "../../../public/audio/stink_words.json";

export const STINK_FRAMES = TOTAL_FRAMES;

// Color grading preset for Victorian atmosphere (warm highlights, cool shadows)
const STINK_GRADE: GradeParams = {
  ky: [0.046, 0.165, 0.345, 0.525, 0.725, 0.865, 0.93],
  sat: [1.15, 1.2, 1.25],
  tintS: [0.18, -0.05],
  tintM: [0.0, 0.0],
  tintH: [0.01, 0.08],
  vig: [0.08, 0.45],
};

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("stink kit"));
  useEffect(() => {
    loadKit().then((k) => {
      setKit(k);
      continueRender(handle);
    });
  }, [handle]);
  return kit;
};

const Inner: React.FC<{ kit: Kit }> = ({ kit }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const cam = camera as THREE.PerspectiveCamera;

  // Update world, lighting, sets, and cast actors deterministically
  world.update(f, cam, scene);
  noInkFallback(world.group);

  const camState = camAt(f);
  const shot = getShot(f);
  const focusVec = useMemo(
    () => new THREE.Vector3(camState.target[0], camState.target[1], camState.target[2]),
    [camState.target[0], camState.target[1], camState.target[2]]
  );

  // Dynamic selective DOF blur: MCU shots have rich bokeh (1.65), wide vistas have selective blur (1.25)
  const isCloseUp = ["S1", "S4", "S6", "S7", "S9", "S11"].includes(shot.id);
  const dynamicBlur = isCloseUp ? 1.65 : 1.25;

  return (
    <>
      <primitive object={world.group} dispose={null} />
      <PostProcessing
        focusTarget={focusVec}
        blurRadius={dynamicBlur}
        bloom={true}
        bloomIntensity={0.4}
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
        gradePreset={STINK_GRADE}
      />
    </>
  );
};

// ---------------- Word-by-Word Kinetic Captions ----------------
// Specification:
// "Captions: one word at a time, lowercase, small, white with dark outline, y 1250-1400."
type WordTiming = { w: string; s: number; e: number };

const CaptionsOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / 30.0;
  const words = wordsData as WordTiming[];

  // Find active word at time t
  let activeWord: WordTiming | null = null;
  for (const w of words) {
    if (t >= w.s && t <= w.e) {
      activeWord = w;
      break;
    }
  }

  if (!activeWord) return null;

  // Micro scale pop on word entrance
  const rel = (t - activeWord.s) / Math.max(0.01, activeWord.e - activeWord.s);
  const scale = interpolate(rel, [0, 0.15, 1], [0.92, 1.05, 1.0], {
    extrapolateRight: "clamp",
  });

  const cleanWord = activeWord.w.toLowerCase();

  return (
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
        zIndex: 50,
      }}
    >
      <div
        style={{
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          fontSize: 52,
          fontWeight: 800,
          color: "#ffffff",
          textTransform: "lowercase",
          letterSpacing: "-0.02em",
          transform: `scale(${scale})`,
          textShadow: `
            -3px -3px 0 #181818,
             3px -3px 0 #181818,
            -3px  3px 0 #181818,
             3px  3px 0 #181818,
             0px  4px 12px rgba(0,0,0,0.85)
          `,
          padding: "4px 24px",
          borderRadius: 12,
        }}
      >
        {cleanWord}
      </div>
    </div>
  );
};

export const StinkShort: React.FC = () => {
  const kit = useKit();
  const frame = useCurrentFrame();

  if (!kit) {
    return <AbsoluteFill style={{ backgroundColor: "#1e1e24" }} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1e24" }}>
      {/* 3D R3F Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        dpr={1}
        camera={{
          fov: 24,
          near: 0.1,
          far: 600,
          position: [0, 4.5, -3.0],
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.NoToneMapping,
        }}
      >
        <Inner kit={kit} />
      </ThreeCanvas>

      {/* Synced Word-by-Word Kinetic Captions */}
      <CaptionsOverlay frame={frame} />

      {/* Layered Master Mixed Audio */}
      <Audio src={staticFile("audio/stink_mix.wav")} />
    </AbsoluteFill>
  );
};
