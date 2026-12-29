import React from "react";
import { useCurrentFrame } from "remotion";

export interface DetailedB17Props {
  x: number;
  y: number;
  scale?: number;
  shredded?: boolean;
  highlightCleanZone?: boolean;
  spinningPropellers?: boolean;
}

export const DetailedB17: React.FC<DetailedB17Props> = ({
  x,
  y,
  scale = 1.0,
  shredded = false,
  highlightCleanZone = false,
  spinningPropellers = false,
}) => {
  const frame = useCurrentFrame();

  // Propeller spin angle
  const propAngle = (frame * 36) % 360;

  // Smoke puff oscillation for shredded damage
  const smokePuff1 = (frame * 1.5) % 40;
  const smokePuff2 = ((frame + 20) * 1.5) % 40;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale})`,
        pointerEvents: "none",
      }}
    >
      <svg
        width="1100"
        height="650"
        viewBox="0 0 1100 650"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* Fuselage Volumetric Cylinder Gradient */}
          <linearGradient id="b17FuselageGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#636e4f" />
            <stop offset="40%" stopColor="#4e583c" />
            <stop offset="85%" stopColor="#3b422d" />
            <stop offset="100%" stopColor="#292e1e" />
          </linearGradient>

          {/* Wing Surface Gradient */}
          <linearGradient id="b17WingGrad" x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#586345" />
            <stop offset="60%" stopColor="#485237" />
            <stop offset="100%" stopColor="#353c27" />
          </linearGradient>

          {/* Radial Engine Cowling Gradient */}
          <linearGradient id="b17CowlGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2c3033" />
            <stop offset="50%" stopColor="#50565b" />
            <stop offset="100%" stopColor="#202224" />
          </linearGradient>

          {/* Cockpit Canopy Glass Reflection */}
          <linearGradient id="cockpitGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c2f0f7" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#6bcfe2" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#1e5f6e" stopOpacity="0.8" />
          </linearGradient>

          {/* Tire Rubber Gradient */}
          <radialGradient id="tireRubberGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3a3f45" />
            <stop offset="70%" stopColor="#1e2226" />
            <stop offset="100%" stopColor="#0d0f11" />
          </radialGradient>
        </defs>

        {/* =========================================================================
            1. MASSIVE AIRCRAFT GROUND CONTACT SHADOW
        ========================================================================== */}
        <ellipse cx="550" cy="590" rx="460" ry="42" fill="#0c1014" opacity="0.65" />

        {/* =========================================================================
            2. MAIN LANDING GEAR ASSEMBLY (Hydraulics & Heavy Treaded Tire)
        ========================================================================== */}
        <g transform="translate(420, 360)">
          {/* Main Oleo Strut Cylinder */}
          <rect x="-14" y="0" width="28" height="180" fill="#4d5359" stroke="#121517" strokeWidth="5" rx="3" />
          {/* Chrome Piston */}
          <rect x="-8" y="100" width="16" height="85" fill="#d8e3ed" stroke="#121517" strokeWidth="3" />
          {/* Scissor Torque Link */}
          <path d="M 14,80 L 38,125 L 14,170" fill="none" stroke="#22262a" strokeWidth="6" strokeLinejoin="round" />

          {/* Heavy Tire (Deformed slightly on concrete) */}
          <ellipse cx="0" cy="205" rx="48" ry="44" fill="url(#tireRubberGrad)" stroke="#0d0f11" strokeWidth="6" />
          {/* Steel Wheel Rim & Hub */}
          <circle cx="0" cy="205" r="22" fill="#818b94" stroke="#181a1c" strokeWidth="4" />
          <circle cx="0" cy="205" r="8" fill="#2c3033" />
        </g>

        {/* =========================================================================
            3. B-17 WINGS (Port & Starboard)
        ========================================================================== */}
        {/* Massive Port Wing Spanning Left */}
        <path
          d="M 120,330 
             L 510,320 
             L 510,410 
             L 160,390 Z"
          fill="url(#b17WingGrad)"
          stroke="#1e2217"
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* Wing Aluminum Panel Seam Lines */}
        <line x1="220" y1="328" x2="245" y2="393" stroke="#2b3121" strokeWidth="3" strokeDasharray="6 4" />
        <line x1="330" y1="325" x2="355" y2="400" stroke="#2b3121" strokeWidth="3" strokeDasharray="6 4" />
        <line x1="440" y1="322" x2="465" y2="408" stroke="#2b3121" strokeWidth="3" strokeDasharray="6 4" />

        {/* USAAF Star and Bars Roundel on Left Wing */}
        <g transform="translate(280, 360)">
          {/* Blue Circle Base */}
          <circle cx="0" cy="0" r="32" fill="#1b3563" stroke="#101a2c" strokeWidth="3" />
          {/* White Five-Pointed Star */}
          <polygon
            points="0,-25 7,-7 24,-7 11,3 16,21 0,10 -16,21 -11,3 -24,-7 -7,-7"
            fill="#ffffff"
          />
          {/* White Side Bars with Red Center Stripe */}
          <rect x="-62" y="-12" width="30" height="24" fill="#ffffff" stroke="#101a2c" strokeWidth="2" />
          <rect x="32" y="-12" width="30" height="24" fill="#ffffff" stroke="#101a2c" strokeWidth="2" />
          <line x1="-62" y1="0" x2="-32" y2="0" stroke="#c92a2a" strokeWidth="6" />
          <line x1="32" y1="0" x2="62" y2="0" stroke="#c92a2a" strokeWidth="6" />
        </g>

        {/* =========================================================================
            4. ENGINE NACELLES & PROPELLERS
        ========================================================================== */}
        {/* Inboard Radial Engine Nacelle */}
        <g transform="translate(420, 320)">
          {/* Engine Cowling */}
          <rect x="-55" y="-30" width="110" height="90" rx="20" fill="url(#b17CowlGrad)" stroke="#16181a" strokeWidth="5" />
          {/* Cowling Flaps & Cooling Gills */}
          <line x1="-50" y1="20" x2="50" y2="20" stroke="#16181a" strokeWidth="4" />
          <line x1="-40" y1="-20" x2="-40" y2="20" stroke="#16181a" strokeWidth="3" />
          <line x1="40" y1="-20" x2="40" y2="20" stroke="#16181a" strokeWidth="3" />

          {/* Chrome Bullet Spinner */}
          <path d="M 0,-40 C -18,-40 -20,-15 0,-15 C 20,-15 18,-40 0,-40 Z" fill="#b8c6d4" stroke="#16181a" strokeWidth="3.5" />

          {/* Propeller Blades (3-Blade Hamilton Standard) */}
          {spinningPropellers ? (
            /* Motion Blurred Propeller Disk */
            <ellipse cx="0" cy="-28" rx="140" ry="24" fill="rgba(240, 245, 255, 0.22)" stroke="rgba(240, 245, 255, 0.4)" strokeWidth="2" />
          ) : (
            /* Stationary Propeller Blades */
            <g transform={`translate(0, -28) rotate(${propAngle})`}>
              {/* Blade 1 (Up) */}
              <path d="M -7,0 L -9,-120 C -9,-130 9,-130 9,-120 L 7,0 Z" fill="#1b1c1e" stroke="#0a0a0c" strokeWidth="3" />
              <rect x="-8.5" y="-130" width="17" height="15" fill="#f0c020" />
              {/* Blade 2 (Down-Right) */}
              <path d="M -7,0 L -9,-120 C -9,-130 9,-130 9,-120 L 7,0 Z" fill="#1b1c1e" stroke="#0a0a0c" strokeWidth="3" transform="rotate(120)" />
              <rect x="-8.5" y="-130" width="17" height="15" fill="#f0c020" transform="rotate(120)" />
              {/* Blade 3 (Down-Left) */}
              <path d="M -7,0 L -9,-120 C -9,-130 9,-130 9,-120 L 7,0 Z" fill="#1b1c1e" stroke="#0a0a0c" strokeWidth="3" transform="rotate(240)" />
              <rect x="-8.5" y="-130" width="17" height="15" fill="#f0c020" transform="rotate(240)" />
            </g>
          )}

          {/* SCENE 1 HIGHLIGHT: Glowing Target Ring around Clean Engine */}
          {highlightCleanZone && (
            <g>
              <circle
                cx="0"
                cy="15"
                r={70 + Math.sin(frame * 0.15) * 6}
                fill="none"
                stroke="#6de8ff"
                strokeWidth="6"
                strokeDasharray="14 10"
              />
              <text
                x="0"
                y="110"
                fontFamily="Impact, sans-serif"
                fontSize="22"
                fill="#6de8ff"
                textAnchor="middle"
              >
                CLEAN ZONE: ZERO HOLES
              </text>
            </g>
          )}
        </g>

        {/* =========================================================================
            5. FUSELAGE & COCKPIT GREENHOUSE
        ========================================================================== */}
        {/* Heavy Fuselage Cylinder */}
        <path
          d="M 500,240 
             C 680,240 850,265 960,310 
             C 1010,330 1020,380 970,410 
             C 860,450 680,470 500,470 Z"
          fill="url(#b17FuselageGrad)"
          stroke="#1e2217"
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* Cockpit Canopy Multi-Pane Greenhouse Glass */}
        <g transform="translate(860, 280)">
          {/* Canopy Base Frame */}
          <path
            d="M 0,40 L 40,0 L 85,25 L 80,60 L 0,60 Z"
            fill="url(#cockpitGlassGrad)"
            stroke="#1a1e16"
            strokeWidth="5"
          />
          {/* Glass Pane Mullions */}
          <line x1="38" y1="2" x2="38" y2="60" stroke="#22281e" strokeWidth="4" />
          <line x1="0" y1="40" x2="80" y2="40" stroke="#22281e" strokeWidth="4" />
          {/* White Specular Glint Reflection */}
          <line x1="12" y1="20" x2="32" y2="5" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Dorsal Sperry Gun Turret */}
        <g transform="translate(680, 240)">
          <ellipse cx="0" cy="0" rx="35" ry="24" fill="url(#cockpitGlassGrad)" stroke="#1a1e16" strokeWidth="4" />
          {/* Twin .50 Caliber Browning Machine Guns */}
          <line x1="15" y1="-8" x2="70" y2="-18" stroke="#111111" strokeWidth="5" strokeLinecap="round" />
          <line x1="15" y1="4" x2="70" y2="-6" stroke="#111111" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* =========================================================================
            6. SCENE 2: SWISS-CHEESE BULLET HOLES & SMOKING DAMAGE
        ========================================================================== */}
        {shredded && (
          <g id="bulletDamageGroup">
            {/* Cluster 1: Wing Surface Hits */}
            {[
              { cx: 240, cy: 350, r: 10 },
              { cx: 265, cy: 375, r: 12 },
              { cx: 220, cy: 380, r: 8 },
              { cx: 310, cy: 340, r: 11 },
              { cx: 350, cy: 360, r: 14 },
              { cx: 335, cy: 385, r: 9 },
              { cx: 480, cy: 365, r: 13 },
            ].map((h, i) => (
              <g key={`wing_hole_${i}`}>
                {/* Black jagged hole into airframe */}
                <circle cx={h.cx} cy={h.cy} r={h.r} fill="#0d0e10" stroke="#22252a" strokeWidth="3" />
                {/* Red/Amber Scorch Rim */}
                <circle cx={h.cx} cy={h.cy} r={h.r + 3} fill="none" stroke="#d63429" strokeWidth="2.5" />
                {/* Exposed Torn Aluminum Ribbing Flaps */}
                <path
                  d={`M ${h.cx - h.r},${h.cy} L ${h.cx - h.r - 4},${h.cy - 6} L ${h.cx},${h.cy - h.r - 4}`}
                  stroke="#d8e3ed"
                  strokeWidth="2.5"
                  fill="none"
                />
              </g>
            ))}

            {/* Cluster 2: Fuselage Puncture Holes */}
            {[
              { cx: 580, cy: 330, r: 14 },
              { cx: 620, cy: 355, r: 10 },
              { cx: 660, cy: 320, r: 12 },
              { cx: 720, cy: 340, r: 15 },
              { cx: 750, cy: 375, r: 11 },
              { cx: 810, cy: 350, r: 13 },
            ].map((h, i) => (
              <g key={`fuse_hole_${i}`}>
                <circle cx={h.cx} cy={h.cy} r={h.r} fill="#0d0e10" stroke="#22252a" strokeWidth="3" />
                <circle cx={h.cx} cy={h.cy} r={h.r + 3} fill="none" stroke="#d63429" strokeWidth="2.5" />
              </g>
            ))}

            {/* Drifting Cartoon Smoke Wisps from Major Damage Holes */}
            <g transform={`translate(350, ${360 - smokePuff1})`}>
              <circle cx="0" cy="0" r={10 + smokePuff1 * 0.4} fill="#69737d" opacity={0.6 - (smokePuff1 / 40) * 0.5} />
            </g>
            <g transform={`translate(720, ${340 - smokePuff2})`}>
              <circle cx="0" cy="0" r={12 + smokePuff2 * 0.5} fill="#565f69" opacity={0.6 - (smokePuff2 / 40) * 0.5} />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
