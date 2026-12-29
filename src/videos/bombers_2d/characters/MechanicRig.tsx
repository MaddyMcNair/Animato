import React from "react";
import { useCurrentFrame } from "remotion";

export interface MechanicPose {
  x?: number;
  y?: number;
  scale?: number;
  welding?: boolean;
  scratchingHead?: boolean;
}

export const MechanicRig: React.FC<MechanicPose> = ({
  x = 0,
  y = 0,
  scale = 1,
  welding = false,
  scratchingHead = false,
}) => {
  const frame = useCurrentFrame();

  const breathY = Math.sin((frame / 25) * Math.PI) * 2;
  const sparkIntensity = welding ? (frame % 3 === 0 ? 1 : 0.6) : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${scale})`,
        transformOrigin: "bottom center",
        width: 320,
        height: 600,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 320 600"
        width="320"
        height="600"
        style={{ overflow: "visible" }}
      >
        <defs>
          <radialGradient id="mechDropShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Shadow */}
        <ellipse cx="160" cy="590" rx="90" ry="16" fill="url(#mechDropShadow)" />

        {/* LEGS (Blue Denim Coveralls) */}
        <line x1="135" y1="370" x2="135" y2="570" stroke="#3b6998" strokeWidth="22" strokeLinecap="round" />
        <ellipse cx="125" cy="576" rx="24" ry="12" fill="#2b2b2b" stroke="#000000" strokeWidth="5" />

        <line x1="185" y1="370" x2="185" y2="570" stroke="#3b6998" strokeWidth="22" strokeLinecap="round" />
        <ellipse cx="195" cy="576" rx="24" ry="12" fill="#2b2b2b" stroke="#000000" strokeWidth="5" />

        {/* TORSO & OVERALLS */}
        <g transform={`translate(0, ${breathY})`}>
          {/* White Shirt Under */}
          <path d="M 115,230 L 205,230 L 195,370 L 125,370 Z" fill="#eaeae6" stroke="#000000" strokeWidth="6" />

          {/* Blue Denim Overalls */}
          <path d="M 125,270 L 195,270 L 195,380 L 125,380 Z" fill="#3b6998" stroke="#000000" strokeWidth="6" />
          {/* Overalls Straps */}
          <line x1="135" y1="230" x2="135" y2="280" stroke="#3b6998" strokeWidth="12" strokeLinecap="round" />
          <circle cx="135" cy="275" r="4" fill="#c0a040" stroke="#000000" strokeWidth="2" />
          <line x1="185" y1="230" x2="185" y2="280" stroke="#3b6998" strokeWidth="12" strokeLinecap="round" />
          <circle cx="185" cy="275" r="4" fill="#c0a040" stroke="#000000" strokeWidth="2" />

          {/* ARMS */}
          {welding ? (
            // Welding pose: both hands holding blowtorch forward
            <g>
              <line x1="120" y1="240" x2="180" y2="330" stroke="#000000" strokeWidth="14" strokeLinecap="round" />
              <line x1="200" y1="240" x2="195" y2="330" stroke="#000000" strokeWidth="14" strokeLinecap="round" />
              {/* Blowtorch handle */}
              <line x1="160" y1="345" x2="230" y2="330" stroke="#888888" strokeWidth="8" strokeLinecap="round" />
              {/* Blowtorch nozzle */}
              <line x1="230" y1="330" x2="260" y2="340" stroke="#c87020" strokeWidth="6" strokeLinecap="round" />

              {/* Torch Flame & Sparks */}
              <circle cx="264" cy="342" r="10" fill="#fff7b0" opacity={sparkIntensity} />
              <polygon points="262,338 285,342 262,346" fill="#ffaa00" opacity={sparkIntensity} />

              {/* Sparks particles */}
              {[...Array(8)].map((_, i) => {
                const angle = (i * 45 + frame * 30) % 360;
                const dist = 15 + ((frame * 7 + i * 11) % 40);
                const sx = 264 + Math.cos((angle * Math.PI) / 180) * dist;
                const sy = 342 + Math.sin((angle * Math.PI) / 180) * dist;
                return <circle key={i} cx={sx} cy={sy} r="3" fill="#ffe066" />;
              })}
            </g>
          ) : scratchingHead ? (
            // Scratching head with wrench
            <g>
              <path d="M 120,240 Q 80,280 110,340" stroke="#000000" strokeWidth="12" fill="none" strokeLinecap="round" />
              <circle cx="110" cy="340" r="14" fill="#ffffff" stroke="#000000" strokeWidth="5" />
              {/* Right arm up to cap */}
              <path d="M 200,240 Q 240,200 215,120" stroke="#000000" strokeWidth="12" fill="none" strokeLinecap="round" />
              {/* Hand with Wrench */}
              <circle cx="215" cy="120" r="14" fill="#ffffff" stroke="#000000" strokeWidth="5" />
              <rect x="210" y="90" width="10" height="40" fill="#888888" stroke="#000000" strokeWidth="3" transform="rotate(25 215 120)" />
            </g>
          ) : (
            // Default pose holding wrench at side
            <g>
              <line x1="120" y1="240" x2="105" y2="340" stroke="#000000" strokeWidth="12" strokeLinecap="round" />
              <circle cx="105" cy="345" r="14" fill="#ffffff" stroke="#000000" strokeWidth="5" />
              <line x1="200" y1="240" x2="215" y2="340" stroke="#000000" strokeWidth="12" strokeLinecap="round" />
              <circle cx="215" cy="345" r="14" fill="#ffffff" stroke="#000000" strokeWidth="5" />
              {/* Heavy steel wrench in right hand */}
              <rect x="218" y="325" width="8" height="45" fill="#777777" stroke="#000000" strokeWidth="3" rx="2" />
              <circle cx="222" cy="325" r="8" fill="none" stroke="#777777" strokeWidth="6" />
            </g>
          )}

          {/* HEAD & FLAT CAP */}
          <g>
            <circle cx="160" cy="150" r="66" fill="#ffffff" stroke="#000000" strokeWidth="7" />

            {/* Flat Gray Cloth Cap */}
            <path
              d="M 98,135 C 95,85 130,70 160,72 C 190,70 225,85 222,135 Z"
              fill="#7a8288"
              stroke="#000000"
              strokeWidth="6"
            />
            <path d="M 95,135 Q 160,150 225,135" stroke="#000000" strokeWidth="6" fill="none" />

            {/* Welding Goggles on forehead or over eyes */}
            {welding ? (
              // Over eyes
              <g>
                <circle cx="138" cy="148" r="20" fill="#1b281f" stroke="#000000" strokeWidth="6" />
                <circle cx="182" cy="148" r="20" fill="#1b281f" stroke="#000000" strokeWidth="6" />
                <line x1="158" y1="148" x2="162" y2="148" stroke="#000000" strokeWidth="6" />
                <line x1="118" y1="148" x2="98" y2="148" stroke="#000000" strokeWidth="5" />
                <line x1="202" y1="148" x2="222" y2="148" stroke="#000000" strokeWidth="5" />
              </g>
            ) : (
              // On forehead
              <g>
                <circle cx="138" cy="115" r="18" fill="#223322" stroke="#000000" strokeWidth="5" />
                <circle cx="182" cy="115" r="18" fill="#223322" stroke="#000000" strokeWidth="5" />
                <line x1="156" y1="115" x2="164" y2="115" stroke="#000000" strokeWidth="5" />
              </g>
            )}

            {/* Eyes (if not covered by goggles) */}
            {!welding && (
              <>
                <circle cx="138" cy="150" r="6" fill="#111111" />
                <circle cx="182" cy="150" r="6" fill="#111111" />
              </>
            )}

            {/* Grease Smudge on Cheek */}
            <path d="M 125,165 Q 120,175 128,172 Q 132,168 125,165 Z" fill="#444444" opacity="0.6" />
            <path d="M 190,162 Q 198,170 192,175 Z" fill="#444444" opacity="0.5" />

            {/* Neutral Mouth */}
            <line x1="150" y1="185" x2="170" y2="185" stroke="#000000" strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
};
