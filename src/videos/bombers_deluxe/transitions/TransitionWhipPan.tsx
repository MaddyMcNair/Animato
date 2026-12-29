import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface TransitionWhipPanProps {
  progress: number; // 0 (start) to 1 (complete)
  direction?: "left" | "right";
}

export const TransitionWhipPan: React.FC<TransitionWhipPanProps> = ({
  progress,
  direction = "left",
}) => {
  // Speed lines intensity peaks at progress = 0.5
  const intensity = Math.sin(progress * Math.PI);
  const dirMultiplier = direction === "left" ? -1 : 1;
  const offsetX = dirMultiplier * (progress - 0.5) * 1200;

  if (progress <= 0 || progress >= 1) return null;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        pointerEvents: "none",
        zIndex: 9999,
        overflow: "hidden",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {/* Flash overlay at midpoint */}
        <rect
          x="0"
          y="0"
          width="1080"
          height="1920"
          fill="#ffffff"
          opacity={interpolate(progress, [0.45, 0.5, 0.55], [0, 0.35, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />

        {/* Dynamic horizontal speed blur streaks */}
        {[...Array(16)].map((_, i) => {
          const y = 80 + i * 115 + (i % 3) * 20;
          const len = 300 + (i % 5) * 160;
          const x = 540 + offsetX + (i % 4 - 2) * 200;
          return (
            <line
              key={i}
              x1={x - len}
              y1={y}
              x2={x + len}
              y2={y}
              stroke="#ffffff"
              strokeWidth={4 + (i % 4) * 3}
              opacity={intensity * 0.75}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
    </div>
  );
};
