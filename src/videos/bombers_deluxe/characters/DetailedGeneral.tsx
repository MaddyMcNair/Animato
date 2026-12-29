import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface DetailedGeneralProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  // State controls
  yelling?: boolean;
  angry?: boolean;
  pose?: "hands_on_hips" | "scratch_chin" | "point_aggressive" | "swagger_stick" | "arms_folded";
  headTilt?: number;
  bodyLean?: number;
  eyeLook?: "front" | "left" | "right";
}

export const DetailedGeneral: React.FC<DetailedGeneralProps> = ({
  x,
  y,
  scale = 1.0,
  flip = false,
  yelling = false,
  angry = false,
  pose = "hands_on_hips",
  headTilt = 0,
  bodyLean = 0,
  eyeLook = "front",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Subtle breathing / chest heave
  const breath = Math.sin((frame / fps) * Math.PI * 2 * 0.8);
  const breathY = breath * (yelling ? 3.5 : 2.0);

  // Shouting vibration / rage quiver
  const rageQuiver = yelling ? Math.sin(frame * 1.8) * 2.5 : 0;

  // Natural blinks (fewer blinks when intensely furious)
  const blinkCycle = frame % 110;
  const isBlinking = !yelling && blinkCycle > 105 && blinkCycle < 109;

  // Pupil offsets
  let pupilX = 0;
  if (eyeLook === "left") pupilX = -4;
  if (eyeLook === "right") pupilX = 4;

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
        width="380"
        height="660"
        viewBox="0 0 380 660"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* Ground Contact Shadow */}
          <radialGradient id="generalDropShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#080c12" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#080c12" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#080c12" stopOpacity="0" />
          </radialGradient>

          {/* Officer Tunic Wool Gradient */}
          <linearGradient id="tunicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#55523d" />
            <stop offset="50%" stopColor="#45422f" />
            <stop offset="100%" stopColor="#363422" />
          </linearGradient>

          {/* Visor Patent Leather Sheen */}
          <linearGradient id="visorGloss" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="25%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.9" />
          </linearGradient>

          {/* Gold Brass Gradient */}
          <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe682" />
            <stop offset="50%" stopColor="#d9a826" />
            <stop offset="100%" stopColor="#8c6200" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            1. CONTACT SHADOW
        ========================================================================== */}
        <ellipse cx="190" cy="645" rx="115" ry="20" fill="url(#generalDropShadow)" />

        {/* Body Container with rage quiver & lean */}
        <g transform={`translate(${rageQuiver}, 0) rotate(${bodyLean}, 190, 640)`}>
          {/* =========================================================================
              2. LEGS & OFFICER BOOTS
          ========================================================================== */}
          {/* Left Leg */}
          <path
            d="M 155,420 L 140,590 L 126,605 L 126,635 L 175,635 L 176,590 L 178,420 Z"
            fill="#3f3d2a"
            stroke="#1a1911"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Left Service Shoe */}
          <path
            d="M 124,620 C 118,626 108,633 98,635 C 95,644 112,646 172,646 C 178,646 178,632 172,624 Z"
            fill="#221812"
            stroke="#0a0705"
            strokeWidth="4"
          />
          {/* Right Leg */}
          <path
            d="M 198,420 L 200,590 L 198,605 L 196,635 L 246,635 L 234,590 L 222,420 Z"
            fill="#3f3d2a"
            stroke="#1a1911"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Right Service Shoe */}
          <path
            d="M 194,622 C 192,628 196,634 206,636 C 212,645 268,646 274,643 C 280,637 270,625 242,622 Z"
            fill="#221812"
            stroke="#0a0705"
            strokeWidth="4"
          />

          {/* =========================================================================
              3. OFFICER SERVICE TUNIC & CHEST MEDALS
          ========================================================================== */}
          <g transform={`translate(0, ${breathY})`}>
            {/* Broad Tunic Torso */}
            <path
              d="M 125,240 
                 L 255,240 
                 L 268,430 
                 L 112,430 Z"
              fill="url(#tunicGrad)"
              stroke="#1a1911"
              strokeWidth="5"
              strokeLinejoin="round"
            />

            {/* Officer Leather Sam Browne Belt */}
            <rect x="114" y="380" width="152" height="24" fill="#2d1c12" stroke="#120a06" strokeWidth="4" />
            {/* Belt Brass Buckle */}
            <rect x="175" y="375" width="30" height="34" rx="4" fill="url(#brassGrad)" stroke="#120a06" strokeWidth="3" />
            <rect x="183" y="383" width="14" height="18" rx="2" fill="#2d1c12" />

            {/* Brass Center Buttons */}
            <circle cx="190" cy="275" r="5" fill="url(#brassGrad)" stroke="#1a1911" strokeWidth="2" />
            <circle cx="190" cy="310" r="5" fill="url(#brassGrad)" stroke="#1a1911" strokeWidth="2" />
            <circle cx="190" cy="345" r="5" fill="url(#brassGrad)" stroke="#1a1911" strokeWidth="2" />

            {/* Chest Pleated Pockets */}
            <rect x="135" y="270" width="40" height="34" rx="3" fill="#3c3927" stroke="#1a1911" strokeWidth="3" />
            <path d="M 133,270 L 155,282 L 177,270 Z" fill="#4a4731" stroke="#1a1911" strokeWidth="2.5" />

            <rect x="205" y="270" width="40" height="34" rx="3" fill="#3c3927" stroke="#1a1911" strokeWidth="3" />
            <path d="M 203,270 L 225,282 L 247,270 Z" fill="#4a4731" stroke="#1a1911" strokeWidth="2.5" />

            {/* 3-Row Military Ribbon Rack on Left Chest */}
            <g transform="translate(136, 252)">
              {/* Row 1: Distinguished Service Cross & Silver Star */}
              <rect x="0" y="0" width="18" height="6" fill="#1b3b6f" stroke="#000" strokeWidth="1" />
              <rect x="19" y="0" width="18" height="6" fill="#e82c2c" stroke="#000" strokeWidth="1" />
              {/* Row 2: Purple Heart & Legion of Merit */}
              <rect x="0" y="7" width="18" height="6" fill="#6a1b9a" stroke="#000" strokeWidth="1" />
              <rect x="19" y="7" width="18" height="6" fill="#f57c00" stroke="#000" strokeWidth="1" />
            </g>

            {/* Shoulder Epaulets with 2 Silver General Stars */}
            {/* Left Epaulet */}
            <path d="M 125,240 L 150,240 L 145,260 L 120,260 Z" fill="#363422" stroke="#1a1911" strokeWidth="3" />
            <text x="127" y="255" fontSize="11" fill="#ffffff" fontWeight="bold">★</text>
            <text x="136" y="255" fontSize="11" fill="#ffffff" fontWeight="bold">★</text>

            {/* Right Epaulet */}
            <path d="M 255,240 L 230,240 L 235,260 L 260,260 Z" fill="#363422" stroke="#1a1911" strokeWidth="3" />
            <text x="238" y="255" fontSize="11" fill="#ffffff" fontWeight="bold">★</text>
            <text x="247" y="255" fontSize="11" fill="#ffffff" fontWeight="bold">★</text>

            {/* =========================================================================
                4. ARMS & HAND POSES
            ========================================================================== */}
            {/* Left Arm: Resting firmly on hip */}
            <g transform="translate(120, 255)">
              <path
                d="M 0,0 C -25,20 -40,55 -32,85 C -25,110 5,120 18,125"
                fill="none"
                stroke="url(#tunicGrad)"
                strokeWidth="24"
                strokeLinecap="round"
              />
              <path
                d="M 0,0 C -25,20 -40,55 -32,85 C -25,110 5,120 18,125"
                fill="none"
                stroke="#1a1911"
                strokeWidth="28"
                strokeLinecap="round"
                style={{ zIndex: -1 }}
              />
              {/* Left Hand on Hip (Clenched fist or resting knuckles) */}
              <ellipse cx="18" cy="125" rx="14" ry="12" fill="#f5d0ba" stroke="#1a1911" strokeWidth="3.5" />
            </g>

            {/* Right Arm: Context-dependent pose */}
            {pose === "point_aggressive" ? (
              /* Furious pointing forward with extended arm */
              <g transform="translate(255, 255)">
                {/* Arm reaching straight out/right */}
                <path
                  d="M 0,0 L 75,-25 L 140,-45"
                  fill="none"
                  stroke="#1a1911"
                  strokeWidth="26"
                  strokeLinecap="round"
                />
                <path
                  d="M 0,0 L 75,-25 L 140,-45"
                  fill="none"
                  stroke="url(#tunicGrad)"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                {/* Hand pointing stiffly with extended index finger */}
                <g transform="translate(140, -45) rotate(-15)">
                  <rect x="0" y="-12" width="24" height="24" rx="8" fill="#f5d0ba" stroke="#1a1911" strokeWidth="3.5" />
                  {/* Pointing Finger */}
                  <path d="M 12,-6 L 45,-6 C 50,-6 50,4 45,4 L 12,4 Z" fill="#f5d0ba" stroke="#1a1911" strokeWidth="3.5" />
                </g>
              </g>
            ) : pose === "scratch_chin" ? (
              /* Skeptical chin stroke */
              <g transform="translate(255, 255)">
                <path
                  d="M 0,0 C 20,30 25,70 0,95 C -15,110 -35,80 -55,60"
                  fill="none"
                  stroke="#1a1911"
                  strokeWidth="26"
                  strokeLinecap="round"
                />
                <path
                  d="M 0,0 C 20,30 25,70 0,95 C -15,110 -35,80 -55,60"
                  fill="none"
                  stroke="url(#tunicGrad)"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                {/* Hand touching chin */}
                <circle cx="-55" cy="55" r="14" fill="#f5d0ba" stroke="#1a1911" strokeWidth="3.5" />
              </g>
            ) : (
              /* Standard hand on hip */
              <g transform="translate(260, 255)">
                <path
                  d="M 0,0 C 25,20 40,55 32,85 C 25,110 -5,120 -18,125"
                  fill="none"
                  stroke="#1a1911"
                  strokeWidth="28"
                  strokeLinecap="round"
                />
                <path
                  d="M 0,0 C 25,20 40,55 32,85 C 25,110 -5,120 -18,125"
                  fill="none"
                  stroke="url(#tunicGrad)"
                  strokeWidth="24"
                  strokeLinecap="round"
                />
                <ellipse cx="-18" cy="125" rx="14" ry="12" fill="#f5d0ba" stroke="#1a1911" strokeWidth="3.5" />
              </g>
            )}

            {/* =========================================================================
                5. HEAD & EXPRESSIVE YELLING / SKEPTICAL FACE
            ========================================================================== */}
            <g transform={`translate(190, 235) rotate(${headTilt})`}>
              {/* Thick Neck */}
              <rect x="-24" y="-28" width="48" height="35" fill="#f5d0ba" stroke="#1a1911" strokeWidth="4.5" />

              {/* Head Base (Squarish, authoritarian jaw) */}
              <path
                d="M -48,-65 
                   C -52,-25 -45,15 -25,25 
                   C -10,32 10,32 25,25 
                   C 45,15 52,-25 48,-65 
                   C 45,-95 25,-105 0,-105 
                   C -25,-105 -45,-95 -48,-65 Z"
                fill={angry ? "#fca898" : "#f5d0ba"}
                stroke="#1a1911"
                strokeWidth="5"
              />

              {/* Ears */}
              <path d="M -48,-55 C -58,-55 -58,-32 -48,-28" fill="#f5d0ba" stroke="#1a1911" strokeWidth="4" />
              <path d="M 48,-55 C 58,-55 58,-32 48,-28" fill="#f5d0ba" stroke="#1a1911" strokeWidth="4" />

              {/* Red-Faced Exasperation Tint */}
              {angry && (
                <>
                  <ellipse cx="-26" cy="-32" rx="14" ry="10" fill="#e84a4a" opacity="0.35" />
                  <ellipse cx="26" cy="-32" rx="14" ry="10" fill="#e84a4a" opacity="0.35" />
                </>
              )}

              {/* Eyes */}
              {/* Left Eye */}
              <g transform="translate(-20, -50)">
                <ellipse cx="0" cy="0" rx={yelling ? "15" : "12"} ry={yelling ? "16" : "10"} fill="#ffffff" stroke="#1a1911" strokeWidth="4" />
                <circle cx={pupilX} cy="0" r={yelling ? "6" : "4.5"} fill="#1a1911" />
                <circle cx={pupilX + 2} cy="-2" r="2" fill="#ffffff" />
                {isBlinking && <line x1="-12" y1="0" x2="12" y2="0" stroke="#1a1911" strokeWidth="4" />}
              </g>

              {/* Right Eye */}
              <g transform="translate(20, -50)">
                <ellipse cx="0" cy="0" rx={yelling ? "15" : "12"} ry={yelling ? "16" : "10"} fill="#ffffff" stroke="#1a1911" strokeWidth="4" />
                <circle cx={pupilX} cy="0" r={yelling ? "6" : "4.5"} fill="#1a1911" />
                <circle cx={pupilX + 2} cy="-2" r="2" fill="#ffffff" />
                {isBlinking && <line x1="-12" y1="0" x2="12" y2="0" stroke="#1a1911" strokeWidth="4" />}
              </g>

              {/* Bushy Furrowed Eyebrows */}
              {angry || yelling ? (
                /* Furious V-shape eyebrows */
                <>
                  <path d="M -36,-58 L -6,-68" stroke="#3d3d42" strokeWidth="8" strokeLinecap="round" />
                  <path d="M 36,-58 L 6,-68" stroke="#3d3d42" strokeWidth="8" strokeLinecap="round" />
                  {/* Furrow Wrinkle Creases */}
                  <line x1="-3" y1="-62" x2="-3" y2="-72" stroke="#1a1911" strokeWidth="3" />
                  <line x1="3" y1="-62" x2="3" y2="-72" stroke="#1a1911" strokeWidth="3" />
                </>
              ) : (
                /* Skeptical / Scowling */
                <>
                  <path d="M -34,-62 Q -18,-64 -6,-60" stroke="#3d3d42" strokeWidth="7" strokeLinecap="round" fill="none" />
                  <path d="M 6,-66 Q 20,-72 34,-65" stroke="#3d3d42" strokeWidth="7" strokeLinecap="round" fill="none" />
                </>
              )}

              {/* Big Hooked Nose */}
              <path
                d="M 0,-52 L 6,-32 L -4,-28 Z"
                fill="#eb9a86"
                stroke="#1a1911"
                strokeWidth="4"
                strokeLinejoin="round"
              />

              {/* Massive Gray Walrus Mustache */}
              <path
                d="M -38,-28 
                   C -20,-34 -6,-24 0,-24 
                   C 6,-24 20,-34 38,-28 
                   C 42,-14 26,-6 14,-10 
                   C 4,-12 0,-18 0,-18 
                   C 0,-18 -4,-12 -14,-10 
                   C -26,-6 -42,-14 -38,-28 Z"
                fill="#d2d5dc"
                stroke="#1a1911"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Mustache Texture Strokes */}
              <path d="M -26,-22 C -18,-18 -10,-18 -4,-20" stroke="#9ba1ad" strokeWidth="2.5" fill="none" />
              <path d="M 26,-22 C 18,-18 10,-18 4,-20" stroke="#9ba1ad" strokeWidth="2.5" fill="none" />

              {/* MOUTH: Furious Yell vs. Stern Scowl */}
              {yelling ? (
                /* Gaping Cartoon Shouting Mouth */
                <g transform="translate(0, -6)">
                  <path
                    d="M -24,-4 C -22,24 22,24 24,-4 C 14,-10 -14,-10 -24,-4 Z"
                    fill="#361016"
                    stroke="#1a1911"
                    strokeWidth="4.5"
                  />
                  {/* Clenched White Teeth */}
                  <rect x="-18" y="-5" width="36" height="7" rx="2" fill="#ffffff" />
                  {/* Quivering Red Tongue */}
                  <ellipse cx="0" cy="12" rx="14" ry="7" fill="#e84a4a" />
                </g>
              ) : (
                /* Stern downturned scowl under mustache */
                <path d="M -16,-6 Q 0,-10 16,-6" stroke="#1a1911" strokeWidth="4.5" strokeLinecap="round" fill="none" />
              )}

              {/* =========================================================================
                  6. OFFICER PEAKED CRUSHER CAP
              ========================================================================== */}
              <g transform="translate(0, -78)">
                {/* Khaki Cap Crown */}
                <path
                  d="M -56,-10 
                     C -65,-35 -40,-62 0,-65 
                     C 40,-62 65,-35 56,-10 Z"
                  fill="#524e38"
                  stroke="#1a1911"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                {/* Crown Center Crease Fold */}
                <path d="M 0,-64 L 0,-25" stroke="#363422" strokeWidth="4" />

                {/* Dark Cap Band */}
                <rect x="-56" y="-12" width="112" height="18" rx="2" fill="#2d1c12" stroke="#1a1911" strokeWidth="4" />

                {/* Gold Bullion Officer Crest Badge */}
                <path
                  d="M 0,-48 
                     C -14,-48 -20,-38 -18,-24 
                     C -12,-16 0,-14 0,-14 
                     C 0,-14 12,-16 18,-24 
                     C 20,-38 14,-48 0,-48 Z"
                  fill="url(#brassGrad)"
                  stroke="#1a1911"
                  strokeWidth="3"
                />
                <circle cx="0" cy="-28" r="4" fill="#ffffff" stroke="#1a1911" strokeWidth="1.5" />

                {/* Gold Chin Strap */}
                <rect x="-54" y="-2" width="108" height="8" rx="2" fill="url(#brassGrad)" stroke="#1a1911" strokeWidth="2.5" />

                {/* High-Gloss Patent Leather Visor with Specular Highlight */}
                <path
                  d="M -60,6 
                     C -35,28 35,28 60,6 
                     C 35,0 -35,0 -60,6 Z"
                  fill="#0e0c0d"
                  stroke="#1a1911"
                  strokeWidth="4.5"
                />
                {/* Sharp Curved Specular Glint */}
                <path
                  d="M -48,8 C -25,20 25,20 48,8"
                  stroke="url(#visorGloss)"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};
