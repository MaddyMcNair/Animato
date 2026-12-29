import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";

export interface WaldPose {
  x?: number;
  y?: number;
  scale?: number;
  armRightAngle?: number; // degrees
  armLeftAngle?: number;  // degrees
  elbowRightAngle?: number;
  elbowLeftAngle?: number;
  headTilt?: number;
  mouth?: "closed" | "talk" | "smile" | "gasp";
  holdingChalk?: boolean;
  eyeLook?: "front" | "left" | "right" | "up";
  talking?: boolean;
}

export const WaldRig: React.FC<WaldPose> = ({
  x = 0,
  y = 0,
  scale = 1,
  armRightAngle = 20,
  armLeftAngle = -20,
  elbowRightAngle = 10,
  elbowLeftAngle = -10,
  headTilt = 0,
  mouth = "closed",
  holdingChalk = true,
  eyeLook = "front",
  talking = false,
}) => {
  const frame = useCurrentFrame();

  // Subtle breathing micro-motion
  const breathY = Math.sin((frame / 30) * Math.PI * 1.5) * 3;
  // Natural 4-frame blinks every ~75 frames
  const blinkCycle = frame % 75;
  const isBlinking = blinkCycle >= 70 && blinkCycle <= 74;
  const eyeScaleY = isBlinking ? 0.05 : 1;

  // Talking mouth animation
  const talkFrame = frame % 8;
  const activeMouth = talking
    ? talkFrame < 3
      ? "talk"
      : talkFrame < 6
      ? "smile"
      : "closed"
    : mouth;

  // Eye look pupil offsets
  let pupilX = 0;
  let pupilY = 0;
  if (eyeLook === "left") pupilX = -4;
  if (eyeLook === "right") pupilX = 4;
  if (eyeLook === "up") pupilY = -3;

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
          <radialGradient id="waldDropShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Crisp Oval Drop Shadow on ground */}
        <ellipse cx="160" cy="590" rx="90" ry="16" fill="url(#waldDropShadow)" />

        {/* LEGS (Black Trousers) */}
        {/* Left Leg */}
        <line
          x1="135"
          y1="370"
          x2="135"
          y2="570"
          stroke="#1e1e1e"
          strokeWidth="20"
          strokeLinecap="round"
        />
        {/* Left Shoe */}
        <ellipse cx="125" cy="576" rx="24" ry="12" fill="#111111" stroke="#000000" strokeWidth="5" />

        {/* Right Leg */}
        <line
          x1="185"
          y1="370"
          x2="185"
          y2="570"
          stroke="#1e1e1e"
          strokeWidth="20"
          strokeLinecap="round"
        />
        {/* Right Shoe */}
        <ellipse cx="195" cy="576" rx="24" ry="12" fill="#111111" stroke="#000000" strokeWidth="5" />

        {/* TORSO & VEST (with breathing) */}
        <g transform={`translate(0, ${breathY})`}>
          {/* White Shirt Underlayer */}
          <path
            d="M 110,230 L 210,230 L 200,380 L 120,380 Z"
            fill="#f7f7f5"
            stroke="#000000"
            strokeWidth="6"
            strokeLinejoin="round"
          />

          {/* Brown Tweed Vest */}
          <path
            d="M 112,232 L 145,232 L 160,300 L 175,232 L 208,232 L 200,375 L 170,380 L 160,350 L 150,380 L 120,375 Z"
            fill="#7d5334"
            stroke="#000000"
            strokeWidth="6"
            strokeLinejoin="round"
          />

          {/* Black Tie */}
          <path
            d="M 154,240 L 166,240 L 163,320 L 160,330 L 157,320 Z"
            fill="#1a1a1a"
            stroke="#000000"
            strokeWidth="3"
          />

          {/* Shirt Collar */}
          <path
            d="M 142,230 L 160,250 L 150,255 Z"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth="4"
          />
          <path
            d="M 178,230 L 160,250 L 170,255 Z"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth="4"
          />

          {/* LEFT ARM (Viewer Left) */}
          <g
            style={{
              transformOrigin: "115px 240px",
              transform: `rotate(${armLeftAngle}deg)`,
            }}
          >
            {/* Upper Arm */}
            <line
              x1="115"
              y1="240"
              x2="95"
              y2="310"
              stroke="#000000"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* White Shirt Sleeve */}
            <line
              x1="115"
              y1="240"
              x2="105"
              y2="280"
              stroke="#f7f7f5"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Forearm & Hand */}
            <g
              style={{
                transformOrigin: "95px 310px",
                transform: `rotate(${elbowLeftAngle}deg)`,
              }}
            >
              <line
                x1="95"
                y1="310"
                x2="85"
                y2="375"
                stroke="#000000"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* White Mitten Hand */}
              <circle
                cx="83"
                cy="382"
                r="16"
                fill="#ffffff"
                stroke="#000000"
                strokeWidth="6"
              />
            </g>
          </g>

          {/* RIGHT ARM (Viewer Right / Pointer Arm) */}
          <g
            style={{
              transformOrigin: "205px 240px",
              transform: `rotate(${armRightAngle}deg)`,
            }}
          >
            {/* Upper Arm */}
            <line
              x1="205"
              y1="240"
              x2="235"
              y2="305"
              stroke="#000000"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* White Shirt Sleeve */}
            <line
              x1="205"
              y1="240"
              x2="220"
              y2="275"
              stroke="#f7f7f5"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Forearm & Hand */}
            <g
              style={{
                transformOrigin: "235px 305px",
                transform: `rotate(${elbowRightAngle}deg)`,
              }}
            >
              <line
                x1="235"
                y1="305"
                x2="255"
                y2="370"
                stroke="#000000"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* White Mitten Hand */}
              <circle
                cx="258"
                cy="376"
                r="16"
                fill="#ffffff"
                stroke="#000000"
                strokeWidth="6"
              />
              {/* Holding Chalk */}
              {holdingChalk && (
                <rect
                  x="262"
                  y="368"
                  width="22"
                  height="8"
                  rx="3"
                  fill="#ffffff"
                  stroke="#101010"
                  strokeWidth="3"
                  transform="rotate(-25 262 368)"
                />
              )}
            </g>
          </g>

          {/* HEAD & FACE */}
          <g
            style={{
              transformOrigin: "160px 220px",
              transform: `rotate(${headTilt}deg)`,
            }}
          >
            {/* Round White Head with 6px Black Stroke */}
            <circle
              cx="160"
              cy="150"
              r="68"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="7"
            />

            {/* Side-Parted Brown Hair */}
            <path
              d="M 98,135 C 96,80 135,70 165,72 C 205,74 230,95 228,140 C 215,115 190,105 160,105 C 130,105 105,118 98,135 Z"
              fill="#52321c"
              stroke="#000000"
              strokeWidth="6"
              strokeLinejoin="round"
            />

            {/* Eyebrows */}
            <path
              d="M 125,125 Q 140,120 152,126"
              stroke="#000000"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 168,126 Q 180,120 195,125"
              stroke="#000000"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Spectacles (Wire-rim circles + bridge) */}
            {/* Left Frame */}
            <circle
              cx="138"
              cy="148"
              r="22"
              fill="rgba(235, 245, 255, 0.4)"
              stroke="#202020"
              strokeWidth="5"
            />
            {/* Right Frame */}
            <circle
              cx="182"
              cy="148"
              r="22"
              fill="rgba(235, 245, 255, 0.4)"
              stroke="#202020"
              strokeWidth="5"
            />
            {/* Nose Bridge */}
            <path
              d="M 160,146 Q 160,142 160,146"
              stroke="#202020"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Temple Arms to Ears */}
            <line x1="116" y1="146" x2="96" y2="148" stroke="#202020" strokeWidth="4" />
            <line x1="204" y1="146" x2="224" y2="148" stroke="#202020" strokeWidth="4" />

            {/* Eyes (Blinking with pupil offsets) */}
            <g transform={`translate(${pupilX}, ${pupilY})`}>
              <ellipse
                cx="138"
                cy="148"
                rx="6"
                ry={6 * eyeScaleY}
                fill="#111111"
              />
              <ellipse
                cx="182"
                cy="148"
                rx="6"
                ry={6 * eyeScaleY}
                fill="#111111"
              />
              {/* Highlight Glints */}
              {!isBlinking && (
                <>
                  <circle cx="140" cy="146" r="2" fill="#ffffff" />
                  <circle cx="184" cy="146" r="2" fill="#ffffff" />
                </>
              )}
            </g>

            {/* Nose Tip */}
            <path
              d="M 160,160 L 157,168 L 163,168"
              stroke="#000000"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />

            {/* Mouth Expressions */}
            {activeMouth === "closed" && (
              <line
                x1="150"
                y1="184"
                x2="170"
                y2="184"
                stroke="#000000"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}
            {activeMouth === "talk" && (
              <ellipse
                cx="160"
                cy="185"
                rx="9"
                ry="7"
                fill="#6a1a1a"
                stroke="#000000"
                strokeWidth="4"
              />
            )}
            {activeMouth === "smile" && (
              <path
                d="M 148,180 Q 160,194 172,180"
                stroke="#000000"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
            )}
            {activeMouth === "gasp" && (
              <circle
                cx="160"
                cy="186"
                r="10"
                fill="#201010"
                stroke="#000000"
                strokeWidth="4"
              />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
