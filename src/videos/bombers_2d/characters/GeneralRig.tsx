import React from "react";
import { useCurrentFrame } from "remotion";

export interface GeneralPose {
  x?: number;
  y?: number;
  scale?: number;
  armRightAngle?: number;
  armLeftAngle?: number;
  elbowRightAngle?: number;
  elbowLeftAngle?: number;
  headTilt?: number;
  yelling?: boolean;
  angry?: boolean;
  pointing?: boolean;
  talking?: boolean;
}

export const GeneralRig: React.FC<GeneralPose> = ({
  x = 0,
  y = 0,
  scale = 1,
  armRightAngle = 20,
  armLeftAngle = -20,
  elbowRightAngle = 10,
  elbowLeftAngle = -10,
  headTilt = 0,
  yelling = false,
  angry = false,
  pointing = false,
  talking = false,
}) => {
  const frame = useCurrentFrame();

  // Yelling bounce motion
  const yellBounceY = yelling ? Math.sin((frame / 4) * Math.PI) * 4 : 0;
  // Shouting mouth flap
  const mouthCycle = frame % 6;
  const isMouthOpen = yelling || talking ? mouthCycle < 4 : false;

  // Blinking
  const blinkCycle = frame % 80;
  const isBlinking = blinkCycle >= 75 && blinkCycle <= 79;
  const eyeScaleY = isBlinking ? 0.05 : 1;

  // Face blush color when angry
  const faceFill = angry ? "#ffb3b3" : "#ffffff";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${scale})`,
        transformOrigin: "bottom center",
        width: 340,
        height: 600,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 340 600"
        width="340"
        height="600"
        style={{ overflow: "visible" }}
      >
        <defs>
          <radialGradient id="generalDropShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Drop Shadow */}
        <ellipse cx="170" cy="590" rx="95" ry="16" fill="url(#generalDropShadow)" />

        {/* LEGS (Olive Drab Trousers) */}
        {/* Left Leg */}
        <line
          x1="145"
          y1="380"
          x2="140"
          y2="570"
          stroke="#3d4a2a"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <ellipse cx="130" cy="576" rx="24" ry="12" fill="#111111" stroke="#000000" strokeWidth="5" />

        {/* Right Leg */}
        <line
          x1="195"
          y1="380"
          x2="200"
          y2="570"
          stroke="#3d4a2a"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <ellipse cx="210" cy="576" rx="24" ry="12" fill="#111111" stroke="#000000" strokeWidth="5" />

        {/* TORSO & JACKET */}
        <g transform={`translate(0, ${yellBounceY})`}>
          {/* Olive Drab Military Jacket */}
          <path
            d="M 115,230 L 225,230 L 220,385 L 120,385 Z"
            fill="#526338"
            stroke="#000000"
            strokeWidth="6"
            strokeLinejoin="round"
          />

          {/* Brass Buttons down center */}
          <circle cx="170" cy="265" r="5" fill="#e5b822" stroke="#443200" strokeWidth="2" />
          <circle cx="170" cy="295" r="5" fill="#e5b822" stroke="#443200" strokeWidth="2" />
          <circle cx="170" cy="325" r="5" fill="#e5b822" stroke="#443200" strokeWidth="2" />
          <circle cx="170" cy="355" r="5" fill="#e5b822" stroke="#443200" strokeWidth="2" />

          {/* Gold Shoulder Epaulets */}
          {/* Left Epaulet */}
          <path
            d="M 105,230 L 135,230 L 130,242 L 100,242 Z"
            fill="#e5b822"
            stroke="#000000"
            strokeWidth="4"
          />
          {/* Right Epaulet */}
          <path
            d="M 205,230 L 235,230 L 240,242 L 210,242 Z"
            fill="#e5b822"
            stroke="#000000"
            strokeWidth="4"
          />

          {/* Black Officer Belt */}
          <rect x="120" y="340" width="100" height="18" fill="#1a1a1a" stroke="#000000" strokeWidth="3" />
          <rect x="160" y="337" width="20" height="24" fill="#e5b822" stroke="#000000" strokeWidth="3" rx="3" />

          {/* LEFT ARM */}
          <g
            style={{
              transformOrigin: "115px 240px",
              transform: `rotate(${armLeftAngle}deg)`,
            }}
          >
            <line
              x1="115"
              y1="240"
              x2="90"
              y2="315"
              stroke="#526338"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <line
              x1="115"
              y1="240"
              x2="90"
              y2="315"
              stroke="#000000"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Forearm & Hand */}
            <g
              style={{
                transformOrigin: "90px 315px",
                transform: `rotate(${elbowLeftAngle}deg)`,
              }}
            >
              <line
                x1="90"
                y1="315"
                x2="75"
                y2="380"
                stroke="#526338"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <circle cx="70" cy="385" r="16" fill="#ffffff" stroke="#000000" strokeWidth="6" />
            </g>
          </g>

          {/* RIGHT ARM (Pointing / Shouting) */}
          <g
            style={{
              transformOrigin: "225px 240px",
              transform: `rotate(${armRightAngle}deg)`,
            }}
          >
            <line
              x1="225"
              y1="240"
              x2="255"
              y2="315"
              stroke="#526338"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <line
              x1="225"
              y1="240"
              x2="255"
              y2="315"
              stroke="#000000"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Forearm & Hand */}
            <g
              style={{
                transformOrigin: "255px 315px",
                transform: `rotate(${elbowRightAngle}deg)`,
              }}
            >
              <line
                x1="255"
                y1="315"
                x2="280"
                y2="380"
                stroke="#526338"
                strokeWidth="14"
                strokeLinecap="round"
              />
              {pointing ? (
                // Extended pointing stick finger
                <g transform="translate(280, 380)">
                  <circle cx="0" cy="0" r="14" fill="#ffffff" stroke="#000000" strokeWidth="5" />
                  <line x1="8" y1="-2" x2="32" y2="-2" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
                  <line x1="8" y1="-2" x2="32" y2="-2" stroke="#000000" strokeWidth="12" strokeLinecap="round" />
                  <line x1="8" y1="-2" x2="32" y2="-2" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
                </g>
              ) : (
                <circle cx="280" cy="385" r="16" fill="#ffffff" stroke="#000000" strokeWidth="6" />
              )}
            </g>
          </g>

          {/* HEAD & CAP */}
          <g
            style={{
              transformOrigin: "170px 220px",
              transform: `rotate(${headTilt}deg)`,
            }}
          >
            {/* White Round Head (Blushes pink/red when angry) */}
            <circle
              cx="170"
              cy="150"
              r="68"
              fill={faceFill}
              stroke="#000000"
              strokeWidth="7"
            />

            {/* Angry Eyebrows */}
            {angry ? (
              <>
                <line x1="128" y1="120" x2="160" y2="135" stroke="#000000" strokeWidth="7" strokeLinecap="round" />
                <line x1="212" y1="120" x2="180" y2="135" stroke="#000000" strokeWidth="7" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M 130,128 Q 145,120 160,128" stroke="#000000" strokeWidth="6" fill="none" strokeLinecap="round" />
                <path d="M 180,128 Q 195,120 210,128" stroke="#000000" strokeWidth="6" fill="none" strokeLinecap="round" />
              </>
            )}

            {/* Eyes */}
            <ellipse cx="145" cy="144" rx="7" ry={7 * eyeScaleY} fill="#111111" />
            <ellipse cx="195" cy="144" rx="7" ry={7 * eyeScaleY} fill="#111111" />
            {!isBlinking && (
              <>
                <circle cx="147" cy="142" r="2.5" fill="#ffffff" />
                <circle cx="197" cy="142" r="2.5" fill="#ffffff" />
              </>
            )}

            {/* Bushy Gray Mustache */}
            <path
              d="M 135,168 C 135,155 155,160 170,165 C 185,160 205,155 205,168 C 205,185 185,188 170,175 C 155,188 135,185 135,168 Z"
              fill="#9e9e9e"
              stroke="#000000"
              strokeWidth="5"
              strokeLinejoin="round"
            />

            {/* Mouth (Under Mustache) */}
            {isMouthOpen ? (
              // Wide Shouting Mouth with teeth
              <g transform="translate(170, 188)">
                <path
                  d="M -22,0 Q 0,-6 22,0 Q 15,18 0,20 Q -15,18 -22,0 Z"
                  fill="#781111"
                  stroke="#000000"
                  strokeWidth="5"
                />
                {/* Upper Teeth Bar */}
                <path d="M -16,1 L 16,1 L 12,6 L -12,6 Z" fill="#ffffff" stroke="#000000" strokeWidth="2" />
                {/* Tongue */}
                <ellipse cx="0" cy="14" rx="10" ry="6" fill="#e05555" />
              </g>
            ) : (
              // Scowling line
              <path
                d="M 154,188 Q 170,182 186,188"
                stroke="#000000"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
            )}

            {/* Military Officer Peaked Cap */}
            {/* Cap Crown */}
            <path
              d="M 105,115 C 95,65 140,50 170,52 C 200,50 245,65 235,115 Z"
              fill="#526338"
              stroke="#000000"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            {/* Gold Cap Badge */}
            <ellipse cx="170" cy="85" rx="12" ry="14" fill="#e5b822" stroke="#000000" strokeWidth="3" />
            <polygon points="170,76 174,84 182,85 176,91 178,98 170,94 162,98 164,91 158,85 166,84" fill="#8c6d0d" />

            {/* Black Leather Cap Visor / Peak */}
            <path
              d="M 102,118 Q 170,135 238,118 Q 220,105 170,108 Q 120,105 102,118 Z"
              fill="#181818"
              stroke="#000000"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Gold Chin Strap */}
            <path
              d="M 108,116 Q 170,124 232,116"
              stroke="#e5b822"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  );
};
