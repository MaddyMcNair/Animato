import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface ChalkboardProps {
  x?: number;
  y?: number;
  scale?: number;
  drawCircleProgress?: number; // 0 to 1
}

export const Chalkboard: React.FC<ChalkboardProps> = ({
  x = 540,
  y = 960,
  scale = 1,
  drawCircleProgress = 1,
}) => {
  const frame = useCurrentFrame();

  // Animated chalk circle stroke dashoffset
  const circleCircumference = 2 * Math.PI * 45;
  const strokeDashoffset = circleCircumference * (1 - Math.min(1, Math.max(0, drawCircleProgress)));

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: "center center",
        width: 960,
        height: 1200,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 960 1200"
        width="960"
        height="1200"
        style={{ overflow: "visible" }}
      >
        <defs>
          <filter id="chalkGlow">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" />
          </filter>
        </defs>

        {/* Oak Wood Chalkboard Frame */}
        <rect
          x="15"
          y="15"
          width="930"
          height="1170"
          rx="16"
          fill="#5c3818"
          stroke="#000000"
          strokeWidth="10"
        />

        {/* Dark Slate Green Chalkboard Surface */}
        <rect
          x="45"
          y="45"
          width="870"
          height="1090"
          fill="#1c3022"
          stroke="#000000"
          strokeWidth="6"
        />

        {/* Chalk Dust Smudges */}
        <ellipse cx="480" cy="550" rx="350" ry="250" fill="rgba(255,255,255,0.03)" />
        <ellipse cx="300" cy="300" rx="180" ry="120" fill="rgba(255,255,255,0.02)" />

        {/* Chalk Tray at Bottom */}
        <rect x="35" y="1120" width="890" height="24" fill="#754b22" stroke="#000000" strokeWidth="4" />
        {/* Pieces of Chalk in Tray */}
        <rect x="120" y="1124" width="35" height="10" rx="3" fill="#ffffff" />
        <rect x="170" y="1124" width="40" height="10" rx="3" fill="#ffec99" />
        <rect x="225" y="1124" width="30" height="10" rx="3" fill="#ffffff" />

        {/* HEADER IN WHITE CHALK */}
        <text
          x="480"
          y="120"
          fontFamily="Impact, sans-serif"
          fontSize="48"
          fill="#f0f6ee"
          textAnchor="middle"
          letterSpacing="4"
          filter="url(#chalkGlow)"
        >
          SURVIVABILITY ANALYSIS
        </text>

        {/* WALD MATHEMATICAL FORMULAS IN CHALK */}
        <g fill="#e8f0e6" fontFamily="monospace" fontSize="22" letterSpacing="1">
          <text x="90" y="210">C(M) = ∑ P(hit | return)</text>
          <text x="90" y="250">S(t) = 1 - F(damage)</text>
          <text x="90" y="290">P(Engine Hit) = 0.00% ???</text>
        </g>

        {/* B-17 CHALK BLUEPRINT OUTLINE */}
        <g transform="translate(480, 680)">
          {/* Fuselage */}
          <ellipse cx="0" cy="0" rx="32" ry="230" fill="none" stroke="#f0f6ee" strokeWidth="5" strokeDasharray="6 4" />
          <path d="M -20,-225 Q 0,-255 20,-225 Z" fill="#f0f6ee" />
          <circle cx="0" cy="-190" r="22" fill="none" stroke="#f0f6ee" strokeWidth="4" />

          {/* Left Wing */}
          <polygon
            points="-30,-40 -380,80 -330,120 -30,30"
            fill="none"
            stroke="#f0f6ee"
            strokeWidth="5"
          />
          {/* Left Engine Nacelles */}
          <rect x="-170" y="-10" width="28" height="60" fill="none" stroke="#f0f6ee" strokeWidth="4" rx="4" />
          <rect x="-275" y="25" width="28" height="60" fill="none" stroke="#f0f6ee" strokeWidth="4" rx="4" />

          {/* Right Wing */}
          <polygon
            points="30,-40 380,80 330,120 30,30"
            fill="none"
            stroke="#f0f6ee"
            strokeWidth="5"
          />
          {/* Right Engine Nacelles */}
          <rect x="142" y="-10" width="28" height="60" fill="none" stroke="#f0f6ee" strokeWidth="4" rx="4" />
          <rect x="247" y="25" width="28" height="60" fill="none" stroke="#f0f6ee" strokeWidth="4" rx="4" />

          {/* Tail */}
          <polygon points="-20,170 -140,220 -115,240 -20,205" fill="none" stroke="#f0f6ee" strokeWidth="4" />
          <polygon points="20,170 140,220 115,240 20,205" fill="none" stroke="#f0f6ee" strokeWidth="4" />

          {/* RED BULLET HOLES SURVIVING */}
          <g>
            {[
              [-100, 10], [-125, 25], [-150, 30], [-210, 45], [-235, 60], [-300, 85], [-325, 95],
              [100, 10], [125, 25], [150, 30], [210, 45], [235, 60], [300, 85], [325, 95],
              [-70, 185], [-95, 205], [70, 185], [95, 205], [0, 120], [0, 150]
            ].map(([dx, dy], i) => (
              <circle key={i} cx={dx} cy={dy} r="7" fill="#ff4d4d" stroke="#ffffff" strokeWidth="1.5" />
            ))}
          </g>

          {/* ANIMATED WHITE CHALK CIRCLE AROUND CLEAN ENGINES */}
          <circle
            cx="-156"
            cy="20"
            r="45"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeDasharray={circleCircumference}
            strokeDashoffset={strokeDashoffset}
            filter="url(#chalkGlow)"
          />
          <circle
            cx="156"
            cy="20"
            r="45"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeDasharray={circleCircumference}
            strokeDashoffset={strokeDashoffset}
            filter="url(#chalkGlow)"
          />

          {/* Chalk Callout Arrow */}
          {drawCircleProgress > 0.5 && (
            <g opacity={Math.min(1, (drawCircleProgress - 0.5) * 2)}>
              <path
                d="M -156,70 Q -156,120 -80,140"
                stroke="#ffdd55"
                strokeWidth="5"
                fill="none"
                strokeDasharray="5 3"
              />
              <text x="-70" y="150" fill="#ffdd55" fontFamily="Impact" fontSize="28">
                ARMOR HERE! (CLEAN SPOTS)
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
