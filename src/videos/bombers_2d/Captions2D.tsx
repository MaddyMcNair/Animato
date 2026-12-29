import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import wordsData from "../../../public/audio/bombers_words.json";

interface WordItem {
  w: string;
  s: number;
  e: number;
}

const HIGHLIGHTS = new Set([
  "ARMOR", "ZERO", "BULLET", "HOLES", "BOMBERS", "SWISS", "CHEESE",
  "PANIC", "BLIND", "SHOOTING", "STEEL", "PLATES", "LAUGH", "INVINCIBLE",
  "FORTRESS", "DOUBLE", "VANISHING", "OCEAN", "DROPPING", "SKY", "CHALK",
  "HOSPITAL", "BATTLE", "HEART", "SURVIVING", "MISSING", "CHANNEL", "CLEAN", "HOME"
]);

const WARNINGS = new Set([
  "DEAD", "DROPPING", "VANISHING", "DISASTER", "DOUBLE", "ZERO", "HEART"
]);

export const Captions2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const words = wordsData as WordItem[];
  // Find current active word
  const activeIndex = words.findIndex(
    (w) => currentTime >= w.s - 0.03 && currentTime <= w.e + 0.08
  );

  if (activeIndex === -1) {
    return null;
  }

  const currentWord = words[activeIndex];
  const cleanWord = currentWord.w
    .toUpperCase()
    .replace(/[.,!?"']/g, "");

  const wordStartFrame = Math.round(currentWord.s * fps);
  const frameOffset = Math.max(0, frame - wordStartFrame);

  // Elastic pop scale on entry
  const popScale = spring({
    frame: frameOffset,
    fps,
    config: {
      damping: 12,
      stiffness: 220,
      mass: 0.5,
    },
  });

  const scale = interpolate(popScale, [0, 1], [0.8, 1.05]);

  let textColor = "#ffffff";
  if (WARNINGS.has(cleanWord)) {
    textColor = "#ff3b30";
  } else if (HIGHLIGHTS.has(cleanWord)) {
    textColor = "#30e8ff";
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1360,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          fontFamily: "Impact, sans-serif",
          fontSize: 76,
          color: textColor,
          textTransform: "uppercase",
          letterSpacing: 3,
          WebkitTextStroke: "10px #0e0e0e",
          paintOrder: "stroke fill",
          textShadow: "0 6px 16px rgba(0,0,0,0.8)",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        {cleanWord}
      </div>
    </div>
  );
};
