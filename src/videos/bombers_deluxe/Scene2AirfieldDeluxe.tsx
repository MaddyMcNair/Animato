import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DetailedB17 } from "./props/DetailedB17";
import { DetailedGeneral } from "./characters/DetailedGeneral";
import { TransitionWhipPan } from "./transitions/TransitionWhipPan";

export const Scene2AirfieldDeluxe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene duration: 188 frames (5.76s speech + 0.5s pause)
  // Incoming transition from Scene 1: frames 0 to 12
  const slideInX = interpolate(frame, [0, 12], [1080, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Outgoing transition to Scene 3: frames 173 to 188
  const transitionProgress = interpolate(frame, [173, 188], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  // Bomber landing motion:
  // Starts high and distant, descends and touches down at frame ~50 with tire smoke
  const bomberY = interpolate(frame, [0, 50, 188], [550, 880, 940]);
  const bomberX = interpolate(frame, [0, 188], [800, 360]);
  const bomberScale = interpolate(frame, [0, 50, 188], [0.65, 1.15, 1.35]);

  // Touchdown tire smoke puff
  const touchdownAge = Math.max(0, frame - 50);

  // Searchlight beam oscillation
  const searchlightAngle = Math.sin(frame * 0.08) * 25;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#131a24",
      }}
    >
      {/* =========================================================================
          1. DRAMATIC OUTDOOR AIRFIELD SKY & SEARCHLIGHTS
      ========================================================================== */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <defs>
          {/* Stormy Twilight Sky Gradient */}
          <linearGradient id="stormSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#101721" />
            <stop offset="40%" stopColor="#1d293a" />
            <stop offset="75%" stopColor="#3d4959" />
            <stop offset="100%" stopColor="#d9825b" />
          </linearGradient>

          {/* Searchlight Beam Gradient */}
          <linearGradient id="searchlightGrad" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#e0f0ff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#e0f0ff" stopOpacity="0" />
          </linearGradient>

          {/* Wet Asphalt Runway Gradient */}
          <linearGradient id="wetRunwayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#283038" />
            <stop offset="40%" stopColor="#1e242a" />
            <stop offset="100%" stopColor="#12161a" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="1080" height="1050" fill="url(#stormSkyGrad)" />

        {/* Rolling Storm Clouds */}
        <ellipse cx="280" cy="340" rx="360" ry="140" fill="#1b2533" opacity="0.8" />
        <ellipse cx="850" cy="280" rx="420" ry="160" fill="#18202d" opacity="0.85" />
        <ellipse cx="520" cy="460" rx="550" ry="160" fill="#243042" opacity="0.75" />

        {/* Oscillating Anti-Aircraft Searchlight */}
        <g transform="translate(850, 920)">
          <polygon
            points={`0,0 ${-220 + searchlightAngle * 10},-1200 ${220 + searchlightAngle * 10},-1200`}
            fill="url(#searchlightGrad)"
          />
        </g>

        {/* Distant Control Tower Silhouette with Red Beacon */}
        <g transform="translate(180, 780)">
          <rect x="0" y="50" width="60" height="170" fill="#10151c" />
          <polygon points="-16,50 76,50 60,10 0,10" fill="#10151c" />
          {/* Glass Observation Cab Lights */}
          <rect x="6" y="22" width="48" height="14" fill="#ffd478" opacity="0.8" />
          {/* Red Flashing Antenna Beacon */}
          <line x1="30" y1="10" x2="30" y2="-20" stroke="#10151c" strokeWidth="4" />
          <circle cx="30" cy="-20" r="6" fill="#ff3333" />
          <circle cx="30" cy="-20" r="24" fill="#ff3333" opacity={Math.sin(frame * 0.3) > 0 ? 0.4 : 0.05} />
        </g>

        {/* =========================================================================
            2. WET AIRFIELD RUNWAY TARMAC (Perspective Dutch Tilt)
        ========================================================================== */}
        <rect x="0" y="950" width="1080" height="970" fill="url(#wetRunwayGrad)" />
        <line x1="0" y1="950" x2="1080" y2="950" stroke="#0e1215" strokeWidth="6" />

        {/* Runway Asphalt Surface with Wet Sheen Puddles */}
        <polygon points="250,950 830,950 1080,1920 0,1920" fill="#192026" />
        {/* White Centerline Dashes */}
        <line x1="540" y1="950" x2="540" y2="1920" stroke="#f4f5f8" strokeWidth="20" strokeDasharray="80 50" opacity="0.7" />

        {/* Runway Edge Warning Lights (Glowing Yellow & Amber) */}
        {[...Array(8)].map((_, i) => {
          const ly = 970 + i * 125;
          const lx1 = 250 - i * 32;
          const lx2 = 830 + i * 32;
          return (
            <g key={i}>
              <circle cx={lx1} cy={ly} r="8" fill="#ffd043" />
              <circle cx={lx1} cy={ly} r="20" fill="#ffd043" opacity="0.3" />
              <circle cx={lx2} cy={ly} r="8" fill="#ffd043" />
              <circle cx={lx2} cy={ly} r="20" fill="#ffd043" opacity="0.3" />
            </g>
          );
        })}
      </svg>

      {/* =========================================================================
          3. SHREDDED B-17 TOUCHING DOWN WITH SMOKE & DAMAGE
      ========================================================================== */}
      <DetailedB17
        x={bomberX}
        y={bomberY}
        scale={bomberScale}
        shredded={true}
        spinningPropellers={true}
      />

      {/* Touchdown Tire Smoke Puffs */}
      {touchdownAge > 0 && touchdownAge < 60 && (
        <svg width="600" height="300" style={{ position: "absolute", left: bomberX - 300, top: bomberY + 80 }}>
          <circle cx="200" cy="50" r={15 + touchdownAge * 2} fill="#d8e0e8" opacity={0.6 - touchdownAge * 0.01} />
          <circle cx="360" cy="50" r={18 + touchdownAge * 2.2} fill="#c5cfd9" opacity={0.6 - touchdownAge * 0.01} />
        </svg>
      )}

      {/* =========================================================================
          4. FOREGROUND: GENERALS IN WILD CARTOON PANIC
      ========================================================================== */}
      {/* Panicking General 1 (Left - arms waving frantically) */}
      <DetailedGeneral
        x={240}
        y={1660}
        scale={1.25}
        pose="point_aggressive"
        yelling={true}
        angry={true}
        bodyLean={Math.sin(frame * 0.25) * 8}
        headTilt={Math.cos(frame * 0.25) * 6}
        eyeLook="right"
      />

      {/* Panicking General 2 (Right - clutching cap in horror) */}
      <DetailedGeneral
        x={860}
        y={1680}
        scale={1.3}
        flip={true}
        pose="scratch_chin"
        yelling={true}
        angry={true}
        bodyLean={-Math.sin(frame * 0.25) * 6}
        headTilt={-Math.cos(frame * 0.25) * 8}
        eyeLook="left"
      />

      {/* Whip Pan Transition Overlay */}
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};
