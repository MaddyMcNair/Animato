import React from "react";
import { useCurrentFrame } from "remotion";

export interface DetailedMechanicProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  welding?: boolean;
  scratchingHead?: boolean;
}

export const DetailedMechanic: React.FC<DetailedMechanicProps> = ({
  x,
  y,
  scale = 1.0,
  flip = false,
  welding = false,
  scratchingHead = false,
}) => {
  const frame = useCurrentFrame();

  // Welding sparks generator
  const sparks = [
    { dx: 35, dy: -20, r: 3.5 },
    { dx: 45, dy: -45, r: 2.8 },
    { dx: 60, dy: -15, r: 4.2 },
    { dx: 25, dy: -55, r: 3.0 },
    { dx: 50, dy: -35, r: 3.2 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${scale}) scaleX(${flip ? -1 : 1})`,
        transformOrigin: "bottom center",
        pointerEvents: "none",
      }}
    >
      <svg width="340" height="640" viewBox="0 0 340 640" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id="mechDropShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#080c12" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#080c12" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Drop Shadow */}
        <ellipse cx="170" cy="625" rx="90" ry="16" fill="url(#mechDropShadow)" />

        {/* Denim Work Trousers & Boots */}
        <path d="M 145,410 L 138,590 L 120,605 L 120,625 L 160,625 L 162,590 L 164,410 Z" fill="#2c4159" stroke="#111" strokeWidth="4.5" />
        <path d="M 176,410 L 178,590 L 178,605 L 176,625 L 216,625 L 204,590 L 195,410 Z" fill="#2c4159" stroke="#111" strokeWidth="4.5" />
        {/* Heavy Leather Work Boots */}
        <rect x="116" y="612" width="46" height="18" rx="5" fill="#4d321d" stroke="#111" strokeWidth="3.5" />
        <rect x="174" y="612" width="46" height="18" rx="5" fill="#4d321d" stroke="#111" strokeWidth="3.5" />

        {/* Denim Overalls Bib & Plaid Flannel Shirt */}
        <rect x="130" y="250" width="80" height="160" rx="6" fill="#8c3327" stroke="#111" strokeWidth="4" />
        <path d="M 134,310 L 206,310 L 212,415 L 128,415 Z" fill="#2c4159" stroke="#111" strokeWidth="4.5" />
        {/* Overall Straps & Brass Buckles */}
        <line x1="145" y1="250" x2="148" y2="310" stroke="#1f2d3d" strokeWidth="12" />
        <circle cx="148" cy="310" r="5" fill="#d9a425" stroke="#111" strokeWidth="2" />
        <line x1="195" y1="250" x2="192" y2="310" stroke="#1f2d3d" strokeWidth="12" />
        <circle cx="192" cy="310" r="5" fill="#d9a425" stroke="#111" strokeWidth="2" />

        {/* Arms & Tools */}
        {scratchingHead ? (
          /* Scratching Head with Heavy Wrench */
          <g>
            {/* Left Arm on Hip */}
            <path d="M 130,260 C 100,280 85,320 95,350 C 105,370 125,375 135,375" fill="none" stroke="#8c3327" strokeWidth="24" strokeLinecap="round" />
            {/* Right Arm Reaching up to Head holding Wrench */}
            <path d="M 210,260 C 240,240 250,180 230,150 C 215,130 190,140 180,160" fill="none" stroke="#8c3327" strokeWidth="24" strokeLinecap="round" />
            {/* Giant Steel Wrench */}
            <g transform="translate(180, 150) rotate(-35)">
              <rect x="0" y="-8" width="85" height="16" fill="#88929c" stroke="#111" strokeWidth="3" />
              <circle cx="85" cy="0" r="18" fill="#88929c" stroke="#111" strokeWidth="3" />
              <rect x="75" y="-8" width="22" height="16" fill="#1c2228" />
            </g>
          </g>
        ) : welding ? (
          /* Holding Oxy-Acetylene Blowtorch with Bright Flame */
          <g>
            <path d="M 130,260 L 80,300 L 40,280" fill="none" stroke="#8c3327" strokeWidth="24" strokeLinecap="round" />
            <path d="M 210,260 L 160,310 L 90,300" fill="none" stroke="#8c3327" strokeWidth="24" strokeLinecap="round" />
            {/* Brass Blowtorch Torch Body */}
            <g transform="translate(80, 290)">
              <line x1="0" y1="0" x2="-45" y2="-20" stroke="#cfa234" strokeWidth="8" strokeLinecap="round" />
              {/* Flame Tip */}
              <polygon points="-45,-20 -75,-28 -55,-12" fill="#4de5ff" />
              <polygon points="-45,-20 -90,-30 -60,-8" fill="#ffffff" opacity="0.8" />
              {/* Flying Welding Sparks */}
              {sparks.map((s, i) => (
                <circle
                  key={i}
                  cx={-60 - (frame * 3 + s.dx) % 70}
                  cy={-25 + (frame * 2 + s.dy) % 60}
                  r={s.r}
                  fill="#ffd043"
                />
              ))}
            </g>
          </g>
        ) : (
          /* Resting arms */
          <g>
            <path d="M 130,260 L 115,360" stroke="#8c3327" strokeWidth="24" strokeLinecap="round" />
            <path d="M 210,260 L 225,360" stroke="#8c3327" strokeWidth="24" strokeLinecap="round" />
          </g>
        )}

        {/* Head & Cloth Newsboy Cap */}
        <g transform="translate(170, 240)">
          {/* Face */}
          <ellipse cx="0" cy="-45" rx="36" ry="42" fill="#f4ceba" stroke="#111" strokeWidth="4.5" />
          {/* Grease Smudges on Cheeks */}
          <ellipse cx="-16" cy="-35" rx="8" ry="4" fill="#242629" opacity="0.45" />
          <ellipse cx="18" cy="-45" rx="10" ry="5" fill="#242629" opacity="0.45" />

          {/* Eyes or Welding Goggles */}
          {welding ? (
            /* Dark Round Welding Goggles on Face */
            <g transform="translate(0, -48)">
              <circle cx="-16" cy="0" r="14" fill="#16181b" stroke="#777" strokeWidth="3" />
              <circle cx="16" cy="0" r="14" fill="#16181b" stroke="#777" strokeWidth="3" />
              <line x1="-5" y1="0" x2="5" y2="0" stroke="#111" strokeWidth="3" />
            </g>
          ) : (
            /* Expressive Puzzled Eyes */
            <g transform="translate(0, -48)">
              <circle cx="-14" cy="0" r="6" fill="#111" />
              <circle cx="14" cy="0" r="6" fill="#111" />
              <path d="M -22,-14 Q -14,-18 -6,-12" stroke="#111" strokeWidth="3.5" fill="none" />
              <path d="M 6,-10 Q 14,-18 22,-14" stroke="#111" strokeWidth="3.5" fill="none" />
            </g>
          )}

          {/* Mouth */}
          <path d="M -10,-18 Q 0,-12 10,-20" stroke="#111" strokeWidth="3.5" fill="none" />

          {/* Flat Wool Newsboy Cap */}
          <path d="M -48,-65 C -45,-95 45,-95 48,-65 Z" fill="#4d4f54" stroke="#111" strokeWidth="4.5" />
          <path d="M -54,-62 C -20,-75 20,-75 54,-62" stroke="#111" strokeWidth="6" fill="none" />
        </g>
      </svg>
    </div>
  );
};
