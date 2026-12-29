import React from "react";
import { useCurrentFrame } from "remotion";

export interface BomberProps {
  x?: number;
  y?: number;
  scale?: number;
  bulletHoles?: boolean;
  armorOnHoles?: boolean;
  armorOnEngines?: boolean;
  smoking?: boolean;
  squashedTires?: boolean;
  flightAngle?: number;
}

export const BomberVector: React.FC<BomberProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  bulletHoles = false,
  armorOnHoles = false,
  armorOnEngines = false,
  smoking = false,
  squashedTires = false,
  flightAngle = 0,
}) => {
  const frame = useCurrentFrame();
  const propSpin = (frame * 45) % 360;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${flightAngle}deg) scale(${scale})`,
        transformOrigin: "center center",
        width: 900,
        height: 450,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 900 450"
        width="900"
        height="450"
        style={{ overflow: "visible" }}
      >
        <defs>
          <filter id="propBlur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
          </filter>
        </defs>

        {/* REAR LEFT WING */}
        <polygon
          points="350,220 180,140 130,150 320,240"
          fill="#4a5b32"
          stroke="#000000"
          strokeWidth="6"
        />

        {/* TAIL FIN & RUDDER */}
        <path
          d="M 120,220 L 160,70 L 220,130 L 240,220 Z"
          fill="#5a6c3c"
          stroke="#000000"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Tail Horizontal Stabilizer */}
        <polygon
          points="80,210 160,180 200,210 120,230"
          fill="#4a5b32"
          stroke="#000000"
          strokeWidth="5"
        />

        {/* FUSELAGE (Main Aircraft Body) */}
        <path
          d="M 100,230 Q 180,210 500,210 Q 750,215 840,240 Q 860,250 840,265 Q 750,285 450,285 Q 180,270 100,245 Z"
          fill="#5f7340"
          stroke="#000000"
          strokeWidth="7"
          strokeLinejoin="round"
        />

        {/* Cockpit Canopy Glass */}
        <path
          d="M 680,215 L 750,218 L 780,238 L 700,238 Z"
          fill="#94d0e6"
          stroke="#000000"
          strokeWidth="5"
        />
        {/* Glass Glint Window Seams */}
        <line x1="720" y1="216" x2="735" y2="238" stroke="#000000" strokeWidth="4" />
        <line x1="750" y1="218" x2="760" y2="238" stroke="#000000" strokeWidth="4" />

        {/* Nose Glass Dome */}
        <path
          d="M 830,238 Q 855,250 830,262 Z"
          fill="#94d0e6"
          stroke="#000000"
          strokeWidth="4"
        />

        {/* US Star Insignia Roundel on Fuselage */}
        <g transform="translate(420, 248)">
          <circle cx="0" cy="0" r="28" fill="#1b365d" stroke="#ffffff" strokeWidth="3" />
          <polygon
            points="0,-22 6,-7 22,-6 10,6 14,21 0,12 -14,21 -10,6 -22,-6 -6,-7"
            fill="#ffffff"
          />
        </g>

        {/* FOREGROUND MAIN WING */}
        <polygon
          points="420,255 620,380 540,400 340,265"
          fill="#536636"
          stroke="#000000"
          strokeWidth="7"
        />

        {/* ENGINE 1 (Outboard) */}
        <g transform="translate(560, 350)">
          <ellipse cx="0" cy="0" rx="22" ry="16" fill="#384524" stroke="#000000" strokeWidth="5" />
          <ellipse cx="14" cy="0" rx="8" ry="12" fill="#202020" stroke="#000000" strokeWidth="4" />
          {/* Propeller Blade */}
          <g transform={`translate(14, 0) rotate(${propSpin})`}>
            <ellipse cx="0" cy="0" rx="6" ry="48" fill="#222222" opacity="0.6" filter="url(#propBlur)" />
            <circle cx="0" cy="0" r="7" fill="#d99b26" stroke="#000000" strokeWidth="3" />
          </g>
          {/* Armor on Engine if enabled */}
          {armorOnEngines && (
            <rect
              x="-24"
              y="-18"
              width="44"
              height="36"
              rx="4"
              fill="#a5b2bc"
              stroke="#202020"
              strokeWidth="4"
            />
          )}
        </g>

        {/* ENGINE 2 (Inboard) */}
        <g transform="translate(460, 290)">
          <ellipse cx="0" cy="0" rx="26" ry="18" fill="#384524" stroke="#000000" strokeWidth="5" />
          <ellipse cx="16" cy="0" rx="9" ry="14" fill="#202020" stroke="#000000" strokeWidth="4" />
          {/* Propeller Blade */}
          <g transform={`translate(16, 0) rotate(${propSpin + 45})`}>
            <ellipse cx="0" cy="0" rx="7" ry="54" fill="#222222" opacity="0.6" filter="url(#propBlur)" />
            <circle cx="0" cy="0" r="8" fill="#d99b26" stroke="#000000" strokeWidth="3" />
          </g>
          {/* Armor on Engine if enabled */}
          {armorOnEngines && (
            <rect
              x="-28"
              y="-20"
              width="50"
              height="40"
              rx="4"
              fill="#a5b2bc"
              stroke="#202020"
              strokeWidth="4"
            />
          )}
        </g>

        {/* BULLET HOLES CLUSTERS (Bright Red Spray-Painted Dots) */}
        {bulletHoles && (
          <g>
            {/* Wing bullet holes */}
            {[
              [380, 270], [400, 285], [415, 300], [430, 315], [440, 275],
              [480, 330], [500, 345], [520, 360], [535, 375], [510, 385],
              [470, 365], [490, 320], [390, 260], [410, 270], [370, 255]
            ].map(([bx, by], idx) => (
              <g key={idx} transform={`translate(${bx}, ${by})`}>
                <circle cx="0" cy="0" r="5" fill="#e62020" stroke="#500000" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="2" fill="#111111" />
              </g>
            ))}

            {/* Tail bullet holes */}
            {[
              [140, 110], [150, 130], [165, 105], [175, 125], [185, 140],
              [130, 215], [150, 220], [170, 215], [190, 218]
            ].map(([bx, by], idx) => (
              <g key={`t-${idx}`} transform={`translate(${bx}, ${by})`}>
                <circle cx="0" cy="0" r="5" fill="#e62020" stroke="#500000" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="2" fill="#111111" />
              </g>
            ))}
          </g>
        )}

        {/* STEEL ARMOR PLATES ON HOLES (When generals wrongly armored red dots) */}
        {armorOnHoles && (
          <g>
            {/* Wing Armor Plate 1 */}
            <rect
              x="380"
              y="265"
              width="60"
              height="55"
              rx="4"
              fill="#828d96"
              stroke="#1a1a1a"
              strokeWidth="4"
              transform="rotate(15 410 290)"
            />
            {/* Wing Armor Plate 2 */}
            <rect
              x="470"
              y="320"
              width="70"
              height="60"
              rx="4"
              fill="#828d96"
              stroke="#1a1a1a"
              strokeWidth="4"
              transform="rotate(15 505 350)"
            />
            {/* Tail Armor Plate */}
            <rect
              x="140"
              y="95"
              width="50"
              height="45"
              rx="3"
              fill="#828d96"
              stroke="#1a1a1a"
              strokeWidth="4"
            />
          </g>
        )}

        {/* LANDING GEAR TIRES */}
        <g transform="translate(480, 370)">
          <line x1="0" y1="0" x2="0" y2="40" stroke="#222222" strokeWidth="8" />
          {squashedTires ? (
            // Squashed flat tire under extreme heavy armor weight!
            <ellipse cx="0" cy="46" rx="26" ry="10" fill="#111111" stroke="#000000" strokeWidth="4" />
          ) : (
            <circle cx="0" cy="44" r="18" fill="#111111" stroke="#000000" strokeWidth="4" />
          )}
        </g>

        {/* SMOKE PUFFS (from damaged engine) */}
        {smoking && (
          <g transform="translate(560, 350)">
            {[...Array(5)].map((_, i) => {
              const age = (frame * 2 + i * 20) % 80;
              const sx = -age * 2.5;
              const sy = -age * 0.8 - Math.sin(age * 0.1) * 10;
              const r = 12 + age * 0.4;
              const op = Math.max(0, 1 - age / 80) * 0.7;
              return (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={r}
                  fill="#2b2b2b"
                  opacity={op}
                />
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
};
