import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DetailedGeneral } from "./characters/DetailedGeneral";
import { DetailedWald } from "./characters/DetailedWald";
import { TransitionWhipPan } from "./transitions/TransitionWhipPan";

export const Scene3WarRoomDeluxe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene duration: 255 frames (8.016s speech + 0.5s pause)
  // Incoming transition: frames 0 to 12
  const slideInX = interpolate(frame, [0, 12], [1080, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dramatic camera punch-in on "Are you blind?!" (around frame 60-80)
  const isYellingBeat = frame >= 65;
  const cameraZoom = interpolate(frame, [0, 65, 85, 255], [1.0, 1.05, 1.28, 1.30], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rage screen shake when commander slams swagger stick
  const slamBeat = isYellingBeat && (frame % 14 < 3);
  const shakeY = slamBeat ? (frame % 2 === 0 ? 8 : -8) : 0;
  const shakeX = slamBeat ? (frame % 2 === 0 ? -6 : 6) : 0;

  // General's animated rage
  const generalYelling = isYellingBeat && frame < 240;
  const generalAngry = isYellingBeat;
  const generalBodyLean = isYellingBeat ? interpolate(frame % 10, [0, 5, 10], [-5, -12, -5]) : -3;
  const generalHeadTilt = isYellingBeat ? interpolate(frame % 8, [0, 4, 8], [4, -4, 4]) : 2;

  // Outgoing transition at end (frames 240 to 255)
  const transitionProgress = interpolate(frame, [240, 255], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translate(${slideInX + shakeX}px, ${shakeY}px) scale(${cameraZoom})`,
        transformOrigin: "45% 70%",
        backgroundColor: "#1c2226",
      }}
    >
      {/* =========================================================================
          1. COMMAND BUNKER INTERIOR & OVERHEAD WAR ROOM LAMP
      ========================================================================== */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <defs>
          {/* Bunker Wall Concrete Gradient */}
          <linearGradient id="bunkerWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2c353c" />
            <stop offset="50%" stopColor="#222b31" />
            <stop offset="100%" stopColor="#181e22" />
          </linearGradient>

          {/* Warm Conical Drafting Table Lamp Glow */}
          <linearGradient id="draftingLampGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#fff2ba" stopOpacity="0.45" />
            <stop offset="40%" stopColor="#ffe68a" stopOpacity="0.22" />
            <stop offset="85%" stopColor="#ffca55" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffb833" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Concrete Bunker Wall */}
        <rect x="0" y="0" width="1080" height="1200" fill="url(#bunkerWallGrad)" />
        {/* Reinforced Concrete Seams */}
        <line x1="0" y1="400" x2="1080" y2="400" stroke="#12161a" strokeWidth="6" />
        <line x1="0" y1="800" x2="1080" y2="800" stroke="#12161a" strokeWidth="6" />
        <line x1="360" y1="0" x2="360" y2="1200" stroke="#12161a" strokeWidth="6" />
        <line x1="720" y1="0" x2="720" y2="1200" stroke="#12161a" strokeWidth="6" />

        {/* Industrial Electrical Conduits & Pipes */}
        <line x1="0" y1="180" x2="1080" y2="180" stroke="#4a555e" strokeWidth="12" />
        <circle cx="360" cy="180" r="14" fill="#1b2126" stroke="#4a555e" strokeWidth="4" />
        <circle cx="720" cy="180" r="14" fill="#1b2126" stroke="#4a555e" strokeWidth="4" />

        {/* Overhead Hanging Industrial Lamp Bell */}
        <line x1="540" y1="0" x2="540" y2="360" stroke="#111111" strokeWidth="6" />
        <path d="M 470,390 C 470,350 610,350 610,390 Z" fill="#2d3329" stroke="#111" strokeWidth="5" />
        <circle cx="540" cy="395" r="18" fill="#fffbe0" />

        {/* Volumetric Drafting Light Cone */}
        <polygon points="540,395 120,1850 960,1850" fill="url(#draftingLampGrad)" />

        {/* Wooden Flooring */}
        <rect x="0" y="1200" width="1080" height="720" fill="#1c1611" />
        <line x1="0" y1="1200" x2="1080" y2="1200" stroke="#0a0806" strokeWidth="8" />

        {/* =========================================================================
            2. LARGE BLUEPRINT DRAFTING TABLE (Fore-Midground)
        ========================================================================== */}
        {/* Table Oak Frame */}
        <g transform="translate(540, 1140)">
          {/* Table Legs */}
          <rect x="-380" y="80" width="35" height="420" fill="#4d321d" stroke="#1a110a" strokeWidth="6" />
          <rect x="345" y="80" width="35" height="420" fill="#4d321d" stroke="#1a110a" strokeWidth="6" />
          <line x1="-380" y1="240" x2="380" y2="240" stroke="#362214" strokeWidth="16" />

          {/* Angled Drafting Board Surface */}
          <polygon points="-440,0 440,0 410,120 -410,120" fill="#755234" stroke="#22150a" strokeWidth="8" />

          {/* Glowing Blueprint Paper Sheet */}
          <polygon points="-390,15 390,15 370,105 -370,105" fill="#1a456e" stroke="#0e2842" strokeWidth="5" />

          {/* Blueprint Grid Lines */}
          {[...Array(9)].map((_, i) => (
            <line key={i} x1={-350 + i * 85} y1="20" x2={-335 + i * 82} y2="100" stroke="#25629c" strokeWidth="2" opacity="0.6" />
          ))}

          {/* B-17 Top-Down Aircraft Silhouette on Blueprint */}
          <g transform="translate(0, 60) scale(0.65)">
            {/* Wings */}
            <polygon points="-280,0 280,0 180,24 -180,24" fill="#ffffff" opacity="0.85" />
            {/* Fuselage */}
            <ellipse cx="0" cy="0" rx="28" ry="75" fill="#ffffff" opacity="0.85" />
            {/* Tail Horizontal Stabilizer */}
            <polygon points="-110,60 110,60 80,72 -80,72" fill="#ffffff" opacity="0.85" />

            {/* Red Bullet Hole Clusters Marked in Ink */}
            {[
              { x: -180, y: 8 }, { x: -140, y: 14 }, { x: -90, y: 10 },
              { x: 180, y: 8 }, { x: 140, y: 14 }, { x: 90, y: 10 },
              { x: 0, y: 35 }, { x: -8, y: 50 }, { x: 8, y: 55 },
              { x: -70, y: 65 }, { x: 70, y: 65 }
            ].map((pt, i) => (
              <g key={i} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle cx="0" cy="0" r="7" fill="#ff2222" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="-5" y1="-5" x2="5" y2="5" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="-5" y1="5" x2="5" y2="-5" stroke="#ffffff" strokeWidth="1.5" />
              </g>
            ))}
          </g>

          {/* Blueprint Title Header */}
          <text x="0" y="32" fontFamily="Impact, sans-serif" fontSize="16" fill="#ffffff" textAnchor="middle" letterSpacing="2">
            B-17 DAMAGE REPORT: WING & TAIL CONCENTRATION
          </text>
        </g>
      </svg>

      {/* =========================================================================
          3. CHARACTERS IN CONFRONTATION
      ========================================================================== */}
      {/* The Head Commander Slamming Table in Cartoon Rage */}
      <DetailedGeneral
        x={380}
        y={1620}
        scale={1.46}
        pose={isYellingBeat ? "point_aggressive" : "hands_on_hips"}
        yelling={generalYelling}
        angry={generalAngry}
        bodyLean={generalBodyLean}
        headTilt={generalHeadTilt}
        eyeLook="right"
      />

      {/* Abraham Wald (Deadpan intellectual composure with chalk) */}
      <DetailedWald
        x={760}
        y={1630}
        scale={1.38}
        speaking={false}
        gesture="chin_think"
        headTilt={-3}
        eyeLook="left"
        holdingChalk={true}
      />

      {/* Swagger Stick Object in General's Hand */}
      {isYellingBeat && (
        <svg
          width="200"
          height="120"
          style={{
            position: "absolute",
            left: 520,
            top: 1140,
            transform: `rotate(${interpolate(frame % 14, [0, 2, 8, 14], [-30, 25, 0, -30])}deg)`,
            transformOrigin: "left center",
          }}
        >
          <rect x="0" y="0" width="140" height="8" rx="3" fill="#2d1c12" stroke="#000" strokeWidth="2" />
          <circle cx="140" cy="4" r="7" fill="#e6c068" stroke="#111" strokeWidth="2" />
        </svg>
      )}

      {/* Transition Out Overlay */}
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};
