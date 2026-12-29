// Remotion Composition Component for The Pig War of 1859 🥔🐖⚔️
// Vertical 1080x1920 9:16 layout, 30 fps, real 3D geometry with edge ink outlines,
// selective depth-of-field background blur, master ducked audio mix,
// uppercase bold kinetic captions (y: 1320), and battle counters.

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
  interpolate,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { World, loadKit } from "./world";
import { PostProcessing, GRADE_ANIMATO, noInkFallback, GradeParams } from "../../post";
import { Kit } from "./build";
import { TOTAL, shotFor, cameraAt } from "./story";
import wordsData from "../../../public/audio/pigwar_words.json";

export const PIGWAR_FRAMES = TOTAL;

// Storybook tone grade satisfying STYLE.md targets (sat ~0.488, shadow hue ~298°, lit hue ~345°)
const PIGWAR_GRADE: GradeParams = {
  ky: [0.046, 0.165, 0.345, 0.525, 0.725, 0.865, 0.930],
  sat: [1.18, 1.24, 1.28],
  tintS: [0.200, -0.065],
  tintM: [0.0, 0.0],
  tintH: [0.005, 0.09],
  vig: [0.08, 0.45],
};

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("pigwar kit"));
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

  // Depth of field focus target locked onto scene target
  const camState = cameraAt(f);
  const shot = shotFor(f);

  // Dynamic selective DOF blur: ECU/MCU shots have rich cinematic bokeh (1.85), wide landscapes have selective background blur (1.35)
  const isCloseUp = [1, 4, 5, 6, 9, 12, 14, 20].includes(shot.id);
  const dynamicBlur = isCloseUp ? 1.85 : 1.35;

  return (
    <>
      <primitive object={world.group} dispose={null} />
      <PostProcessing
        focusTarget={camState.target}
        blurRadius={dynamicBlur}
        bloom={true}
        bloomIntensity={0.45}
        bloomThreshold={0.88}
        inkOptions={{
          widthNear: 2.1,
          widthFar: 1.4,
          creaseScale: 0.45,
          distNear: 3.0,
          distFar: 30.0,
          depthLo: 0.022,
          depthHi: 0.045,
          angleLo: 46.0,
          angleHi: 62.0,
          fadeNear: 70.0,
          fadeFar: 220.0,
        }}
        gradePreset={PIGWAR_GRADE}
      />
    </>
  );
};

// ---------------- Word-by-Word Kinetic Captions ----------------
// Rule: UPPERCASE 70px bold sans captions at y: 1320 with #030303 stroke.
// Dynamic pop animation on word entrance; zero-gap bridging; keyword gold highlights.
type WordTiming = { word: string; start: number; end: number; line: number };

const KEYWORDS = new Set([
  "PIG", "POTATO", "WAR", "EMPIRES", "1859", "AMERICA", "BRITAIN",
  "TREATY", "BORDER", "CHANNELS", "TWO", "FARMER", "FENCE", "ROAM",
  "SHOOTS", "FURIOUS", "ARRESTED", "SOLDIERS", "WARSHIPS", "REMOVE",
  "REFUSES", "SHIPS", "461", "14", "2140", "CANNONS", "DEAD",
  "ADMIRAL", "SQUABBLE", "SHOCKED", "GENERAL", "YEARS", "CAMPING",
  "EMPEROR", "DECIDE", "USA", "CASUALTY"
]);

const allWords = wordsData as WordTiming[];

const CaptionsOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const timeSec = frame / 30;

  const activeWordInfo = useMemo(() => {
    if (allWords.length === 0 || timeSec < allWords[0].start) return null;

    for (let i = 0; i < allWords.length; i++) {
      const w = allWords[i];
      const nextW = allWords[i + 1];
      // Bridge micro-gaps within the same line, or hold up to 0.35s after word end
      const maxHold = nextW && nextW.line === w.line ? nextW.start : (w.end + 0.35);
      if (timeSec >= w.start && timeSec < maxHold) {
        return w;
      }
    }
    return null;
  }, [timeSec]);

  if (!activeWordInfo) return null;

  const rawUpper = activeWordInfo.word.toUpperCase();
  const cleanWord = rawUpper.replace(/[^A-Z0-9]/g, "");
  const isKeyword = KEYWORDS.has(cleanWord);

  const wordStartFrame = activeWordInfo.start * 30;
  const elapsed = frame - wordStartFrame;
  const scale = interpolate(elapsed, [0, 3, 6], [1.22, 1.05, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          fontSize: "70px",
          fontWeight: 900,
          color: isKeyword ? "#ffd24d" : "#ffffff",
          textAlign: "center",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          WebkitTextStroke: "6px #030303",
          paintOrder: "stroke fill",
          textShadow: "0 6px 16px rgba(0, 0, 0, 0.85)",
          padding: "0 24px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        {rawUpper}
      </div>
    </div>
  );
};

// ---------------- S11 On-Screen Battle Number Counters ----------------
// Rule: "Soon, 461 Americans with 14 cannons face five warships and 2,140 British men."
// Active during Shot 11 (f1089 to f1284)
const BattleCounterOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < 1089 || frame >= 1284) return null;

  const prog = (frame - 1089) / (1284 - 1089);
  const usTroops = Math.round(interpolate(prog, [0, 0.45], [0, 461], { extrapolateRight: "clamp" }));
  const usCannons = Math.round(interpolate(prog, [0.15, 0.55], [0, 14], { extrapolateRight: "clamp" }));
  const ukShips = Math.round(interpolate(prog, [0.35, 0.75], [0, 5], { extrapolateRight: "clamp" }));
  const ukMen = Math.round(interpolate(prog, [0.45, 0.95], [0, 2140], { extrapolateRight: "clamp" }));

  const entranceScale = interpolate(prog, [0, 0.08], [0.8, 1.0], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top: 180,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 60,
        transform: `scale(${entranceScale})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "0 20px",
        }}
      >
        {/* American forces counter */}
        <div
          style={{
            backgroundColor: "rgba(18, 36, 72, 0.88)",
            border: "4px solid #4a80d8",
            borderRadius: 16,
            padding: "16px 22px",
            color: "#ffffff",
            fontFamily: 'Impact, "Arial Black", sans-serif',
            textAlign: "center",
            boxShadow: "0 8px 24px rgba(0,0,0,0.65)",
            minWidth: 320,
          }}
        >
          <div style={{ fontSize: "40px", color: "#66aaff", letterSpacing: "1px" }}>
            {usTroops} AMERICANS
          </div>
          <div style={{ fontSize: "28px", color: "#ffd066", marginTop: 4, letterSpacing: "1px" }}>
            {usCannons} CANNONS
          </div>
        </div>

        {/* Center VS Badge */}
        <div
          style={{
            backgroundColor: "#d4af37",
            color: "#181014",
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: "28px",
            fontWeight: 900,
            borderRadius: "50%",
            width: 58,
            height: 58,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 16px rgba(0,0,0,0.8)",
            border: "3px solid #ffffff",
            flexShrink: 0,
          }}
        >
          VS
        </div>

        {/* British forces counter */}
        <div
          style={{
            backgroundColor: "rgba(80, 20, 26, 0.88)",
            border: "4px solid #d84a4a",
            borderRadius: 16,
            padding: "16px 22px",
            color: "#ffffff",
            fontFamily: 'Impact, "Arial Black", sans-serif',
            textAlign: "center",
            boxShadow: "0 8px 24px rgba(0,0,0,0.65)",
            minWidth: 320,
          }}
        >
          <div style={{ fontSize: "40px", color: "#ff8888", letterSpacing: "1px" }}>
            {ukShips} WARSHIPS
          </div>
          <div style={{ fontSize: "28px", color: "#ffffff", marginTop: 4, letterSpacing: "1px" }}>
            {ukMen.toLocaleString()} MEN
          </div>
        </div>
      </div>
    </div>
  );
};

export const PigWarShort: React.FC = () => {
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
            <Inner kit={kit} />
          </Sequence>
        </ThreeCanvas>
      )}

      {/* Dynamic Battle Number Counters for S11 */}
      <BattleCounterOverlay frame={frame} />

      {/* Word-by-Word Kinetic Captions */}
      <CaptionsOverlay frame={frame} />

      {/* Master Audio Track: Voiceover ducked with background music */}
      <Audio src={staticFile("audio/pigwar_mix.wav")} />
    </AbsoluteFill>
  );
};
