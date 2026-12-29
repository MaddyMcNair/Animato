import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface DetailedWaldProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  // Expressive state overrides
  speaking?: boolean;
  mouthViseme?: "idle" | "talk_a" | "talk_o" | "talk_e" | "smile";
  eyeLook?: "front" | "left" | "right" | "up";
  eyebrowState?: "neutral" | "raised" | "skeptical" | "focus";
  gesture?: "idle" | "explain_open" | "point_wing" | "pinch_zero" | "chin_think";
  headTilt?: number;
  bodyLean?: number;
  holdingChalk?: boolean;
}

export const DetailedWald: React.FC<DetailedWaldProps> = ({
  x,
  y,
  scale = 1.0,
  flip = false,
  speaking = false,
  mouthViseme,
  eyeLook = "front",
  eyebrowState = "neutral",
  gesture = "explain_open",
  headTilt = 0,
  bodyLean = 0,
  holdingChalk = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Natural subtle breathing micro-motion
  const breath = Math.sin((frame / fps) * Math.PI * 2 * 0.75);
  const breathY = breath * 2.5;

  // Natural blink cycle (every ~85 frames for 4 frames)
  const blinkCycle = frame % 90;
  const isBlinking = blinkCycle > 84 && blinkCycle < 89;
  const lidProgress = isBlinking ? (blinkCycle === 86 || blinkCycle === 87 ? 1 : 0.5) : 0;

  // Dynamic speaking mouth flap if not explicitly overridden
  let activeMouth = mouthViseme || "idle";
  if (speaking && !mouthViseme) {
    const speechBeat = (frame % 10);
    if (speechBeat < 3) activeMouth = "talk_a";
    else if (speechBeat < 6) activeMouth = "talk_o";
    else if (speechBeat < 8) activeMouth = "talk_e";
    else activeMouth = "smile";
  }

  // Conversational arm and hand angles based on natural human gesture states
  // We use smooth interpolation so shifts are never robotic or circular
  let rShoulderAngle = 15;
  let rElbowAngle = 35;
  let rWristAngle = 5;
  let handShape: "open_palm" | "point" | "pinch" | "rest" = "rest";

  if (gesture === "explain_open") {
    // Open palm at chest height, gently pulsing with speech emphasis
    rShoulderAngle = -28 + breath * 3;
    rElbowAngle = 68 + breath * 4;
    rWristAngle = -12;
    handShape = "open_palm";
  } else if (gesture === "point_wing") {
    // High confident point back toward the aircraft wing
    rShoulderAngle = -65;
    rElbowAngle = 25;
    rWristAngle = 10;
    handShape = "point";
  } else if (gesture === "pinch_zero") {
    // Fingers pinched together emphasizing "zero bullet holes"
    rShoulderAngle = -35;
    rElbowAngle = 80;
    rWristAngle = -15;
    handShape = "pinch";
  } else if (gesture === "chin_think") {
    // Hand resting near chin thoughtfully
    rShoulderAngle = -50;
    rElbowAngle = 110;
    rWristAngle = 20;
    handShape = "pinch";
  } else {
    // Idle / relaxed at side
    rShoulderAngle = 12 + breath * 1.5;
    rElbowAngle = 22;
    rWristAngle = 0;
    handShape = "rest";
  }

  // Left arm rests naturally in pocket or gently at side
  const lShoulderAngle = 14 - breath * 1.5;
  const lElbowAngle = 28;

  // Eye pupil offset
  let pupilX = 0;
  let pupilY = 0;
  if (eyeLook === "left") pupilX = -5;
  if (eyeLook === "right") pupilX = 5;
  if (eyeLook === "up") pupilY = -4;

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
      <svg
        width="340"
        height="640"
        viewBox="0 0 340 640"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* Soft Ground Contact Shadow */}
          <radialGradient id="waldDropShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#080c12" stopOpacity="0.75" />
            <stop offset="60%" stopColor="#080c12" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#080c12" stopOpacity="0" />
          </radialGradient>

          {/* Vest Tweed Texture & Shading */}
          <linearGradient id="waldVestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6b4a32" />
            <stop offset="50%" stopColor="#553924" />
            <stop offset="100%" stopColor="#432c1c" />
          </linearGradient>

          {/* Trouser Fabric Gradient */}
          <linearGradient id="waldPantGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2c333a" />
            <stop offset="40%" stopColor="#3d4650" />
            <stop offset="100%" stopColor="#262c32" />
          </linearGradient>

          {/* Cyan Back Rim Light */}
          <filter id="cyanRimGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="-4" dy="-2" stdDeviation="4" floodColor="#6de8ff" floodOpacity="0.5" />
          </filter>

          {/* Spectacles Lens Reflection */}
          <linearGradient id="lensGlare" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="35%" stopColor="#c5eeff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#c5eeff" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            1. GROUND CONTACT DROP SHADOW (Feathered Oval)
        ========================================================================== */}
        <ellipse cx="170" cy="625" rx="95" ry="18" fill="url(#waldDropShadow)" />

        {/* Whole Body Container with dynamic lean */}
        <g transform={`rotate(${bodyLean}, 170, 620)`}>
          {/* =========================================================================
              2. LEGS & SHOES
          ========================================================================== */}
          {/* Left Leg */}
          <path
            d="M 148,390 L 140,580 L 122,590 L 122,612 L 158,612 L 160,580 L 162,390 Z"
            fill="url(#waldPantGrad)"
            stroke="#161a1d"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Left Shoe (Polished Oxford) */}
          <path
            d="M 120,598 C 115,604 105,612 95,615 C 92,624 105,626 155,626 C 160,626 160,612 155,604 Z"
            fill="#181719"
            stroke="#0a0a0c"
            strokeWidth="4"
          />
          <path d="M 98,620 L 155,620" stroke="#333333" strokeWidth="2" />

          {/* Right Leg */}
          <path
            d="M 178,390 L 180,580 L 180,590 L 176,612 L 214,612 L 202,580 L 194,390 Z"
            fill="url(#waldPantGrad)"
            stroke="#161a1d"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Right Shoe */}
          <path
            d="M 174,600 C 172,606 175,612 185,615 C 190,624 235,625 242,623 C 248,618 240,605 212,602 Z"
            fill="#181719"
            stroke="#0a0a0c"
            strokeWidth="4"
          />
          <path d="M 185,620 L 240,620" stroke="#333333" strokeWidth="2" />

          {/* =========================================================================
              3. TORSO (Shirt, Tie, Tweed Vest with Buttons & Pen)
          ========================================================================== */}
          <g transform={`translate(0, ${breathY})`}>
            {/* White Dress Shirt Base */}
            <path
              d="M 132,235 L 208,235 L 216,395 L 124,395 Z"
              fill="#f4f5f8"
              stroke="#181b1e"
              strokeWidth="4"
            />

            {/* Tweed Waistcoat / Vest */}
            <path
              d="M 132,240 
                 L 155,240 
                 L 170,305 
                 L 185,240 
                 L 208,240 
                 L 214,385 
                 L 190,395 
                 L 170,380 
                 L 150,395 
                 L 126,385 Z"
              fill="url(#waldVestGrad)"
              stroke="#181b1e"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />

            {/* Vest Collar Lapel Creases */}
            <path d="M 155,240 L 170,305" stroke="#362214" strokeWidth="3" />
            <path d="M 185,240 L 170,305" stroke="#362214" strokeWidth="3" />

            {/* White Shirt Collar Triangles */}
            <polygon points="152,230 170,248 160,256" fill="#ffffff" stroke="#181b1e" strokeWidth="3.5" />
            <polygon points="188,230 170,248 180,256" fill="#ffffff" stroke="#181b1e" strokeWidth="3.5" />

            {/* Black Necktie */}
            {/* Tie Knot */}
            <polygon points="166,245 174,245 176,256 164,256" fill="#1b1c20" stroke="#0e0f12" strokeWidth="2" />
            {/* Tie Body */}
            <polygon points="167,256 173,256 176,335 170,345 164,335" fill="#1b1c20" stroke="#0e0f12" strokeWidth="2" />

            {/* Vest Brass Buttons */}
            <circle cx="170" cy="320" r="3.5" fill="#e6c068" stroke="#3d2c10" strokeWidth="1.5" />
            <circle cx="170" cy="342" r="3.5" fill="#e6c068" stroke="#3d2c10" strokeWidth="1.5" />
            <circle cx="170" cy="364" r="3.5" fill="#e6c068" stroke="#3d2c10" strokeWidth="1.5" />

            {/* Vest Pocket Welt with Fountain Pen */}
            <line x1="140" y1="330" x2="156" y2="330" stroke="#382518" strokeWidth="3.5" strokeLinecap="round" />
            {/* Silver Fountain Pen Clip */}
            <line x1="147" y1="324" x2="147" y2="334" stroke="#d5dee6" strokeWidth="2" strokeLinecap="round" />

            {/* Belt & Buckle */}
            <line x1="128" y1="392" x2="212" y2="392" stroke="#181719" strokeWidth="6" />
            <rect x="165" y="388" width="10" height="8" fill="#c0a050" stroke="#181719" strokeWidth="2" rx="1" />

            {/* =========================================================================
                4. LEFT ARM & HAND (Resting gently at side / pocket)
            ========================================================================== */}
            <g transform={`translate(130, 245) rotate(${lShoulderAngle})`}>
              {/* Upper Arm Sleeve */}
              <path
                d="M -10,0 L 10,0 L 8,65 L -12,65 Z"
                fill="#f4f5f8"
                stroke="#181b1e"
                strokeWidth="4"
              />
              {/* Elbow joint & Forearm */}
              <g transform={`translate(-2, 65) rotate(${lElbowAngle})`}>
                <path
                  d="M -8,0 L 8,0 L 7,65 L -7,65 Z"
                  fill="#f4f5f8"
                  stroke="#181b1e"
                  strokeWidth="4"
                />
                {/* White Shirt Wrist Cuff */}
                <rect x="-9" y="60" width="16" height="8" rx="2" fill="#ffffff" stroke="#181b1e" strokeWidth="2" />
                {/* Left Hand (Stylized relaxed cartoon hand) */}
                <path
                  d="M -6,68 C -8,78 -10,92 -4,95 C 4,96 10,88 6,70 Z"
                  fill="#fbebe1"
                  stroke="#181b1e"
                  strokeWidth="3.5"
                />
              </g>
            </g>

            {/* =========================================================================
                5. RIGHT ARM & ARTICULATED CONVERSATIONAL HAND
            ========================================================================== */}
            <g transform={`translate(210, 245) rotate(${rShoulderAngle})`}>
              {/* Upper Arm Sleeve */}
              <path
                d="M -10,0 L 10,0 L 12,65 L -8,65 Z"
                fill="#f4f5f8"
                stroke="#181b1e"
                strokeWidth="4"
              />
              {/* Sleeve Crease Lines */}
              <path d="M -4,35 Q 2,42 8,36" stroke="#d5dbe2" strokeWidth="2" fill="none" />

              {/* Forearm (Rotates around elbow joint) */}
              <g transform={`translate(2, 65) rotate(${rElbowAngle})`}>
                <path
                  d="M -8,0 L 8,0 L 7,65 L -7,65 Z"
                  fill="#f4f5f8"
                  stroke="#181b1e"
                  strokeWidth="4"
                />
                {/* Wrist Cuff */}
                <rect x="-9" y="60" width="16" height="8" rx="2" fill="#ffffff" stroke="#181b1e" strokeWidth="2" />

                {/* Hand Container (Rotates around wrist) */}
                <g transform={`translate(0, 68) rotate(${rWristAngle})`}>
                  {/* --- HAND SHAPE 1: OPEN PALM EXPLANATION --- */}
                  {handShape === "open_palm" && (
                    <g id="handOpenPalm">
                      {/* Palm Base */}
                      <path
                        d="M -8,0 C -12,12 -10,24 -2,28 C 12,28 16,18 10,0 Z"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* Thumb reaching outward */}
                      <path
                        d="M -8,8 C -18,12 -22,18 -16,24 C -12,25 -8,18 -5,14"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* 4 Articulated Expressive Fingers */}
                      {/* Index Finger */}
                      <path
                        d="M -4,26 C -6,38 -2,46 4,44 C 8,42 5,30 2,26"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* Middle Finger (longest) */}
                      <path
                        d="M 2,26 C 3,42 8,50 14,46 C 18,42 12,28 8,26"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* Ring Finger */}
                      <path
                        d="M 8,24 C 11,38 16,42 20,38 C 22,34 16,24 12,22"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* Pinky */}
                      <path
                        d="M 12,18 C 16,28 22,32 25,28 C 27,24 20,16 14,14"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                    </g>
                  )}

                  {/* --- HAND SHAPE 2: POINTING FINGER --- */}
                  {handShape === "point" && (
                    <g id="handPoint">
                      {/* Curled Fist Base */}
                      <rect x="-8" y="0" width="22" height="22" rx="8" fill="#fbebe1" stroke="#181b1e" strokeWidth="3.5" />
                      {/* Extended Index Finger */}
                      <path
                        d="M 2,10 L 2,42 C 2,48 10,48 10,42 L 10,10 Z"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* Thumb folded over middle finger */}
                      <path d="M -8,6 C -12,12 -6,20 2,18" fill="#fbebe1" stroke="#181b1e" strokeWidth="3.5" />
                      {/* Curled finger knuckle lines */}
                      <line x1="2" y1="18" x2="12" y2="18" stroke="#181b1e" strokeWidth="2.5" />
                      <line x1="2" y1="24" x2="10" y2="24" stroke="#181b1e" strokeWidth="2.5" />
                    </g>
                  )}

                  {/* --- HAND SHAPE 3: PINCH "ZERO" GESTURE OR CHALK HOLD --- */}
                  {handShape === "pinch" && (
                    <g id="handPinch">
                      {/* Hand Palm */}
                      <ellipse cx="2" cy="12" rx="12" ry="10" fill="#fbebe1" stroke="#181b1e" strokeWidth="3.5" />
                      {/* Index & Thumb meeting in a pinch circle */}
                      <path
                        d="M -6,8 C -12,16 -6,26 2,24 C 8,22 4,14 -2,12 Z"
                        fill="#fbebe1"
                        stroke="#181b1e"
                        strokeWidth="3.5"
                      />
                      {/* Other fingers curled back gracefully */}
                      <path d="M 6,10 C 14,16 16,24 10,26" fill="#fbebe1" stroke="#181b1e" strokeWidth="3" />
                      <path d="M 8,6 C 18,12 20,18 14,20" fill="#fbebe1" stroke="#181b1e" strokeWidth="3" />

                      {/* Optional Chalk Stick in Hand */}
                      {holdingChalk && (
                        <rect
                          x="-8"
                          y="18"
                          width="24"
                          height="7"
                          rx="2"
                          fill="#ffffff"
                          stroke="#181b1e"
                          strokeWidth="2.5"
                          transform="rotate(25, 4, 21)"
                        />
                      )}
                    </g>
                  )}

                  {/* --- HAND SHAPE 4: REST / RELAXED --- */}
                  {handShape === "rest" && (
                    <g id="handRest">
                      <ellipse cx="0" cy="14" rx="10" ry="12" fill="#fbebe1" stroke="#181b1e" strokeWidth="3.5" />
                      <path d="M -8,8 C -12,14 -8,20 -2,18" fill="#fbebe1" stroke="#181b1e" strokeWidth="3" />
                    </g>
                  )}
                </g>
              </g>
            </g>

            {/* =========================================================================
                6. HEAD & STYLIZED RICK-AND-MORTY VECTOR FACE
            ========================================================================== */}
            <g transform={`translate(170, 230) rotate(${headTilt})`}>
              {/* Neck */}
              <rect x="-14" y="-20" width="28" height="25" fill="#fbebe1" stroke="#181b1e" strokeWidth="4" />

              {/* Head Base (Stylized cartoon head with distinct jawline) */}
              <path
                d="M -38,-55 
                   C -42,-15 -35,15 -18,22 
                   C -5,27 5,27 18,22 
                   C 35,15 42,-15 38,-55 
                   C 36,-85 20,-105 0,-105 
                   C -20,-105 -36,-85 -38,-55 Z"
                fill="#fbebe1"
                stroke="#181b1e"
                strokeWidth="4.5"
              />

              {/* Ears with inner cartilage detail */}
              {/* Left Ear */}
              <path
                d="M -39,-50 C -48,-50 -48,-30 -38,-25"
                fill="#fbebe1"
                stroke="#181b1e"
                strokeWidth="4"
              />
              <path d="M -42,-44 C -45,-42 -44,-34 -40,-35" stroke="#db9c79" strokeWidth="2.5" fill="none" />

              {/* Right Ear */}
              <path
                d="M 39,-50 C 48,-50 48,-30 38,-25"
                fill="#fbebe1"
                stroke="#181b1e"
                strokeWidth="4"
              />
              <path d="M 42,-44 C 45,-42 44,-34 40,-35" stroke="#db9c79" strokeWidth="2.5" fill="none" />

              {/* 1940s Stylized Parted Wavy Hair */}
              <path
                d="M -40,-62 
                   C -42,-95 -25,-114 0,-114 
                   C 28,-114 44,-95 42,-60 
                   C 40,-66 32,-72 26,-66 
                   C 20,-58 16,-62 8,-74 
                   C 0,-82 -14,-78 -24,-65 
                   C -30,-58 -36,-64 -40,-62 Z"
                fill="#4a3525"
                stroke="#181b1e"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Hair Sheen Highlight Stroke */}
              <path
                d="M -18,-102 C -4,-106 14,-104 26,-94"
                stroke="#6e523b"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />

              {/* Eyes & Eyeballs */}
              {/* Left Eye */}
              <g transform="translate(-18, -46)">
                <ellipse cx="0" cy="0" rx="14" ry="15" fill="#ffffff" stroke="#181b1e" strokeWidth="4" />
                {/* Pupil */}
                <circle cx={pupilX} cy={pupilY} r="5" fill="#181b1e" />
                {/* Glossy Catchlight Highlight Dot */}
                <circle cx={pupilX + 2} cy={pupilY - 2} r="2" fill="#ffffff" />
                {/* Eyelid Blink */}
                {lidProgress > 0 && (
                  <path
                    d={`M -14,${-15 + lidProgress * 15} Q 0,${-15 + lidProgress * 30} 14,${-15 + lidProgress * 15} L 14,-15 L -14,-15 Z`}
                    fill="#fbebe1"
                    stroke="#181b1e"
                    strokeWidth="3.5"
                  />
                )}
              </g>

              {/* Right Eye */}
              <g transform="translate(18, -46)">
                <ellipse cx="0" cy="0" rx="14" ry="15" fill="#ffffff" stroke="#181b1e" strokeWidth="4" />
                {/* Pupil */}
                <circle cx={pupilX} cy={pupilY} r="5" fill="#181b1e" />
                {/* Glossy Catchlight Highlight Dot */}
                <circle cx={pupilX + 2} cy={pupilY - 2} r="2" fill="#ffffff" />
                {/* Eyelid Blink */}
                {lidProgress > 0 && (
                  <path
                    d={`M -14,${-15 + lidProgress * 15} Q 0,${-15 + lidProgress * 30} 14,${-15 + lidProgress * 15} L 14,-15 L -14,-15 Z`}
                    fill="#fbebe1"
                    stroke="#181b1e"
                    strokeWidth="3.5"
                  />
                )}
              </g>

              {/* Eyebrows (Expressive emotion angles) */}
              {eyebrowState === "neutral" && (
                <>
                  <path d="M -30,-64 Q -18,-68 -6,-63" stroke="#2c1e14" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 6,-63 Q 18,-68 30,-64" stroke="#2c1e14" strokeWidth="4" strokeLinecap="round" fill="none" />
                </>
              )}
              {eyebrowState === "raised" && (
                <>
                  <path d="M -30,-70 Q -18,-76 -6,-67" stroke="#2c1e14" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 6,-67 Q 18,-76 30,-70" stroke="#2c1e14" strokeWidth="4" strokeLinecap="round" fill="none" />
                </>
              )}
              {eyebrowState === "skeptical" && (
                <>
                  <path d="M -30,-62 Q -18,-60 -6,-65" stroke="#2c1e14" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 6,-70 Q 18,-76 30,-68" stroke="#2c1e14" strokeWidth="4" strokeLinecap="round" fill="none" />
                </>
              )}
              {eyebrowState === "focus" && (
                <>
                  <path d="M -30,-62 Q -18,-67 -6,-63" stroke="#2c1e14" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                  <path d="M 6,-63 Q 18,-67 30,-62" stroke="#2c1e14" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                </>
              )}

              {/* Wire-Rimmed Round Spectacles */}
              {/* Left Rim */}
              <circle cx="-18" cy="-46" r="17" fill="url(#lensGlare)" stroke="#9c7536" strokeWidth="3" />
              {/* Right Rim */}
              <circle cx="18" cy="-46" r="17" fill="url(#lensGlare)" stroke="#9c7536" strokeWidth="3" />
              {/* Center Bridge */}
              <path d="M -1,-48 Q 0,-52 1,-48" stroke="#9c7536" strokeWidth="3" fill="none" />
              {/* Ear Temples */}
              <line x1="-35" y1="-47" x2="-41" y2="-49" stroke="#9c7536" strokeWidth="3" strokeLinecap="round" />
              <line x1="35" y1="-47" x2="41" y2="-49" stroke="#9c7536" strokeWidth="3" strokeLinecap="round" />

              {/* Nose */}
              <path d="M 0,-48 L 4,-30 L -2,-26" stroke="#181b1e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />

              {/* Cheek Soft Blush */}
              <circle cx="-25" cy="-28" r="7" fill="#f7b79e" opacity="0.4" />
              <circle cx="25" cy="-28" r="7" fill="#f7b79e" opacity="0.4" />

              {/* =========================================================================
                  MOUTH VISEMES (Organic speech shapes with teeth & tongue)
              ========================================================================== */}
              {/* Idle Smile / Confident Smirk */}
              {activeMouth === "idle" && (
                <path d="M -12,-15 Q 0,-10 12,-16" stroke="#181b1e" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              )}
              {activeMouth === "smile" && (
                <path
                  d="M -14,-15 Q 0,-6 14,-15 Q 0,-11 -14,-15 Z"
                  fill="#ffffff"
                  stroke="#181b1e"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
              )}
              {/* Talk Viseme A ("ah" - open) */}
              {activeMouth === "talk_a" && (
                <g transform="translate(0, -14)">
                  <path
                    d="M -14,-4 C -14,14 14,14 14,-4 C 8,-8 -8,-8 -14,-4 Z"
                    fill="#361016"
                    stroke="#181b1e"
                    strokeWidth="3.5"
                  />
                  {/* Upper Teeth Bar */}
                  <rect x="-10" y="-5" width="20" height="5" rx="2" fill="#ffffff" />
                  {/* Pink Tongue */}
                  <path d="M -8,8 C -4,2 4,2 8,8 Z" fill="#e86b86" />
                </g>
              )}
              {/* Talk Viseme O ("oh" / "to") */}
              {activeMouth === "talk_o" && (
                <ellipse cx="0" cy="-12" rx="7" ry="10" fill="#361016" stroke="#181b1e" strokeWidth="3.5" />
              )}
              {/* Talk Viseme E ("eh" / "the" - wide) */}
              {activeMouth === "talk_e" && (
                <g transform="translate(0, -14)">
                  <path
                    d="M -16,-3 C -14,8 14,8 16,-3 C 10,-6 -10,-6 -16,-3 Z"
                    fill="#361016"
                    stroke="#181b1e"
                    strokeWidth="3.5"
                  />
                  <rect x="-12" y="-4" width="24" height="4" rx="1.5" fill="#ffffff" />
                </g>
              )}
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};
