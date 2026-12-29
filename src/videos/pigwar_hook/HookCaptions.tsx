// Bold Kinetic Word-by-Word Captions for The Pig War 5-Second Hook 🥔🐖⚔️
// Rule: UPPERCASE 70px bold sans captions at y: 1320 with #030303 stroke.
// Dynamic pop animation on word entrance; smooth persistence across word gaps;
// holding final punchline word with graceful end-dissolve.

import React, { useMemo } from "react";
import { interpolate } from "remotion";
import wordsData from "../../../public/audio/pigwar_words.json";

type WordTiming = { word: string; start: number; end: number; line: number };

const LINE1_WORDS: WordTiming[] = (wordsData as WordTiming[]).filter(
  (w) => w.line === 1
);

const KEYWORDS = new Set(["PIG", "POTATO", "TWO", "EMPIRES", "WAR"]);

export const HookCaptions: React.FC<{ frame: number }> = ({ frame }) => {
  const timeSec = frame / 30;

  // Find active word, keeping the previous word visible across inter-word micro-gaps
  // and holding the final word through frame 136 before a smooth fade out to frame 145
  const activeWordInfo = useMemo(() => {
    if (LINE1_WORDS.length === 0 || timeSec < LINE1_WORDS[0].start) return null;

    if (timeSec > 4.85) return null; // fully finished

    for (let i = 0; i < LINE1_WORDS.length; i++) {
      const w = LINE1_WORDS[i];
      const nextW = LINE1_WORDS[i + 1];
      // Bridge micro-gaps between words; hold final punchline word until 4.85s
      const wordEnd = nextW ? nextW.start : 4.85;
      if (timeSec >= w.start && timeSec < wordEnd) {
        return { word: w, isLast: !nextW };
      }
    }
    return null;
  }, [timeSec]);

  if (!activeWordInfo) return null;

  const { word: currentWord, isLast } = activeWordInfo;
  const rawUpper = currentWord.word.toUpperCase();
  const cleanWord = rawUpper.replace(/[.,!?;:]/g, "");
  const isKeyword = KEYWORDS.has(cleanWord);

  // Pop-in scale animation on word onset
  const wordStartFrame = currentWord.start * 30;
  const elapsed = frame - wordStartFrame;
  const scale = interpolate(elapsed, [0, 3, 6], [1.22, 1.05, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth fade-out for the final word after frame 135
  const opacity = isLast
    ? interpolate(frame, [135, 145], [1.0, 0.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1.0;

  if (opacity <= 0.001) return null;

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
        opacity,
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
