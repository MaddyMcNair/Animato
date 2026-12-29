import React from "react";
import { useCurrentFrame } from "remotion";

export interface BlueprintProps {
  x?: number;
  y?: number;
  scale?: number;
  showArmorPlates?: boolean;
}

export const BlueprintTable: React.FC<BlueprintProps> = ({
  x = 540,
  y = 1100,
  scale = 1,
  showArmorPlates = false,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: "center center",
        width: 860,
        height: 600,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 860 600"
        width="860"
        height="600"
        style={{ overflow: "visible" }}
      >
        {/* Wooden Drafting Table Edge */}
        <rect
          x="30"
          y="30"
          width="800"
          height="540"
          rx="12"
          fill="#c4935a"
          stroke="#000000"
          strokeWidth="8"
        />

        {/* Blueprint Paper Sheet (Cyan/Blue grid) */}
        <rect
          x="60"
          y="60"
          width="740"
          height="480"
          fill="#1c558c"
          stroke="#000000"
          strokeWidth="6"
        />

        {/* Blueprint Grid Lines */}
        {[...Array(12)].map((_, i) => (
          <line
            key={`h-${i}`}
            x1="60"
            y1={60 + i * 40}
            x2="800"
            y2={60 + i * 40}
            stroke="#2e6ea8"
            strokeWidth="1.5"
          />
        ))}
        {[...Array(18)].map((_, i) => (
          <line
            key={`v-${i}`}
            x1={60 + i * 41}
            y1="60"
            x2={60 + i * 41}
            y2="540"
            stroke="#2e6ea8"
            strokeWidth="1.5"
          />
        ))}

        {/* Corner Pins */}
        <circle cx="80" cy="80" r="6" fill="#e8e8e8" stroke="#111111" strokeWidth="2" />
        <circle cx="780" cy="80" r="6" fill="#e8e8e8" stroke="#111111" strokeWidth="2" />
        <circle cx="80" cy="520" r="6" fill="#e8e8e8" stroke="#111111" strokeWidth="2" />
        <circle cx="780" cy="520" r="6" fill="#e8e8e8" stroke="#111111" strokeWidth="2" />

        {/* Blueprint Title Header */}
        <text
          x="430"
          y="105"
          fontFamily="Impact, sans-serif"
          fontSize="34"
          fill="#ffffff"
          textAnchor="middle"
          letterSpacing="3"
        >
          B-17 SURVIVABILITY ANALYSIS
        </text>
        <text
          x="430"
          y="130"
          fontFamily="monospace"
          fontSize="16"
          fill="#8fc4f7"
          textAnchor="middle"
          letterSpacing="2"
        >
          RETURNING AIRCRAFT DAMAGE REPORT
        </text>

        {/* TOP-DOWN B-17 BOMBER OUTLINE */}
        <g transform="translate(430, 330)">
          {/* Fuselage */}
          <ellipse cx="0" cy="0" rx="28" ry="170" fill="none" stroke="#ffffff" strokeWidth="4" />
          <path d="M -15,-165 Q 0,-185 15,-165 Z" fill="#ffffff" />
          <circle cx="0" cy="-140" r="18" fill="none" stroke="#ffffff" strokeWidth="3" />

          {/* Left Wing (Viewer Left) */}
          <polygon
            points="-25,-30 -300,50 -260,80 -25,20"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
          />
          {/* Left Engines */}
          <rect x="-135" y="-15" width="22" height="45" fill="none" stroke="#ffffff" strokeWidth="3" rx="3" />
          <rect x="-215" y="10" width="22" height="45" fill="none" stroke="#ffffff" strokeWidth="3" rx="3" />

          {/* Right Wing (Viewer Right) */}
          <polygon
            points="25,-30 300,50 260,80 25,20"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
          />
          {/* Right Engines */}
          <rect x="113" y="-15" width="22" height="45" fill="none" stroke="#ffffff" strokeWidth="3" rx="3" />
          <rect x="193" y="10" width="22" height="45" fill="none" stroke="#ffffff" strokeWidth="3" rx="3" />

          {/* Tail Wings */}
          <polygon points="-15,130 -110,165 -90,178 -15,155" fill="none" stroke="#ffffff" strokeWidth="3" />
          <polygon points="15,130 110,165 90,178 15,155" fill="none" stroke="#ffffff" strokeWidth="3" />

          {/* RED BULLET HOLE CLUSTERS (Concentrated on Wings & Tail) */}
          <g>
            {[
              [-80, 5], [-100, 15], [-120, 20], [-160, 30], [-180, 40], [-230, 60], [-250, 65],
              [-70, -10], [-90, -5], [-170, 20], [-200, 35], [-240, 50],
              [80, 5], [100, 15], [120, 20], [160, 30], [180, 40], [230, 60], [250, 65],
              [70, -10], [90, -5], [170, 20], [200, 35], [240, 50],
              [-50, 140], [-70, 155], [50, 140], [70, 155], [0, 90], [0, 110]
            ].map(([dx, dy], i) => (
              <circle key={i} cx={dx} cy={dy} r="5" fill="#ff3333" stroke="#ffffff" strokeWidth="1" />
            ))}
          </g>

          {/* ARMOR PLATES SNAPPED ONTO RED DOTS */}
          {showArmorPlates && (
            <g>
              <rect x="-210" y="20" width="85" height="50" rx="4" fill="#8898a6" stroke="#ffffff" strokeWidth="3" transform="rotate(-15 -170 45)" />
              <rect x="125" y="20" width="85" height="50" rx="4" fill="#8898a6" stroke="#ffffff" strokeWidth="3" transform="rotate(15 170 45)" />
              <rect x="-35" y="80" width="70" height="40" rx="4" fill="#8898a6" stroke="#ffffff" strokeWidth="3" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
