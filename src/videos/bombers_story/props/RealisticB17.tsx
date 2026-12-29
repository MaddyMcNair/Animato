import React from "react";
import { useCurrentFrame } from "remotion";

export interface RealisticB17Props {
  x: number;
  y: number;
  scale?: number;
  flightAngle?: number;
  shredded?: boolean;
  armorPlates?: boolean;
  armorEngines?: boolean;
  highlightCleanZone?: boolean;
  squashedTires?: boolean;
  spinningPropellers?: boolean;
  smoking?: boolean;
}

export const RealisticB17: React.FC<RealisticB17Props> = ({
  x,
  y,
  scale = 1.0,
  flightAngle = 0,
  shredded = false,
  armorPlates = false,
  armorEngines = false,
  highlightCleanZone = false,
  squashedTires = false,
  spinningPropellers = false,
  smoking = false,
}) => {
  const frame = useCurrentFrame();

  // Propeller spin animation
  const propAngle = (frame * 42) % 360;

  // Smoke trail oscillation
  const smokePuff1 = (frame * 2.2) % 60;
  const smokePuff2 = ((frame + 30) * 2.2) % 60;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale}) rotate(${flightAngle}deg)`,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <svg
        width="1200"
        height="650"
        viewBox="0 0 1200 650"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* Fuselage Volumetric Cylinder Gradient */}
          <linearGradient id="realFuselageGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#697858" />
            <stop offset="25%" stopColor="#536043" />
            <stop offset="70%" stopColor="#434d36" />
            <stop offset="100%" stopColor="#2c3324" />
          </linearGradient>

          {/* Underbelly Neutral Gray Gradient */}
          <linearGradient id="realBellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8c9aa6" />
            <stop offset="100%" stopColor="#555f69" />
          </linearGradient>

          {/* Wing Metallic Shading Gradient */}
          <linearGradient id="realWingGrad" x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#5d6c4c" />
            <stop offset="50%" stopColor="#4c583e" />
            <stop offset="100%" stopColor="#38422e" />
          </linearGradient>

          {/* Engine Cowling Metallic Shading */}
          <linearGradient id="realCowlGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2c3033" />
            <stop offset="50%" stopColor="#4e555c" />
            <stop offset="100%" stopColor="#1e2022" />
          </linearGradient>

          {/* Cockpit Greenhouse Glass Reflection */}
          <linearGradient id="realGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d8f7fc" stopOpacity="0.9" />
            <stop offset="35%" stopColor="#5ec2d6" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#164d5c" stopOpacity="0.85" />
          </linearGradient>

          {/* Heavy Tire Rubber Radial Gradient */}
          <radialGradient id="realTireGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3c4248" />
            <stop offset="75%" stopColor="#1e2226" />
            <stop offset="100%" stopColor="#0d0e10" />
          </radialGradient>

          {/* Ground Contact Shadow */}
          <radialGradient id="planeGroundShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#080b0e" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#080b0e" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#080b0e" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* =========================================================================
            1. GROUND CONTACT SHADOW
        ========================================================================== */}
        <ellipse cx="600" cy="590" rx="520" ry="36" fill="url(#planeGroundShadow)" />

        {/* =========================================================================
            2. REAR STARBOARD WING (Extending back behind fuselage)
        ========================================================================== */}
        <path
          d="M 520,280 L 850,220 L 880,245 L 620,330 Z"
          fill="url(#realWingGrad)"
          stroke="#1b2116"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Outer Starboard Engine Nacelle #4 */}
        <g transform="translate(760, 240)">
          <rect x="-24" y="-14" width="48" height="42" rx="10" fill="url(#realCowlGrad)" stroke="#111" strokeWidth="3" />
          {/* Propeller Disk or Blades */}
          {spinningPropellers ? (
            <ellipse cx="0" cy="-12" rx="55" ry="12" fill="rgba(240,245,255,0.25)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          ) : (
            <g transform={`translate(0, -12) rotate(${propAngle})`}>
              <line x1="0" y1="-45" x2="0" y2="45" stroke="#18181a" strokeWidth="6" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* =========================================================================
            3. HORIZONTAL & VERTICAL TAIL EMPENNAGE
        ========================================================================== */}
        {/* Horizontal Tail Plane */}
        <path
          d="M 160,280 L 40,270 L 40,295 L 210,310 Z"
          fill="url(#realWingGrad)"
          stroke="#1b2116"
          strokeWidth="5"
        />
        {/* Tall Swept B-17 Vertical Tail Fin */}
        <path
          d="M 240,280 
             C 210,140 180,80 120,60 
             C 105,55 95,65 95,85 
             L 100,280 Z"
          fill="url(#realFuselageGrad)"
          stroke="#1b2116"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Tail Rudder Hinge Seam */}
        <line x1="120" y1="85" x2="120" y2="280" stroke="#252d1f" strokeWidth="3.5" strokeDasharray="8 6" />
        {/* USAAF Yellow Tail Identification Number */}
        <text
          x="145"
          y="180"
          fontFamily="Impact, sans-serif"
          fontSize="22"
          fill="#ffd034"
          letterSpacing="2"
          transform="rotate(-15, 145, 180)"
        >
          231909
        </text>

        {/* =========================================================================
            4. MAIN FUSELAGE (Iconic B-17 Flying Fortress Elongated Cigar Body)
        ========================================================================== */}
        {/* Fuselage Main Body */}
        <path
          d="M 110,290 
             L 980,290 
             C 1080,290 1120,335 1100,375 
             C 1070,430 960,455 750,455 
             L 110,360 Z"
          fill="url(#realFuselageGrad)"
          stroke="#1b2116"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Neutral Gray Underbelly Wrap */}
        <path
          d="M 120,345 L 850,445 C 980,445 1060,420 1085,385 L 120,360 Z"
          fill="url(#realBellyGrad)"
          opacity="0.85"
        />

        {/* Aluminum Riveted Panel Seam Lines */}
        {[240, 360, 480, 600, 720, 840, 960].map((px) => (
          <line
            key={px}
            x1={px}
            y1="290"
            x2={px + 20}
            y2="450"
            stroke="#262f1f"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        ))}

        {/* USAAF Star and Bars Roundel on Fuselage */}
        <g transform="translate(420, 370) scale(0.9)">
          <circle cx="0" cy="0" r="34" fill="#18335c" stroke="#0e1a2c" strokeWidth="3.5" />
          <polygon
            points="0,-27 7,-8 26,-8 12,4 17,23 0,11 -17,23 -12,4 -26,-8 -7,-8"
            fill="#ffffff"
          />
          <rect x="-65" y="-13" width="32" height="26" fill="#ffffff" stroke="#0e1a2c" strokeWidth="2.5" />
          <rect x="33" y="-13" width="32" height="26" fill="#ffffff" stroke="#0e1a2c" strokeWidth="2.5" />
          <line x1="-65" y1="0" x2="-33" y2="0" stroke="#c92a2a" strokeWidth="7" />
          <line x1="33" y1="0" x2="65" y2="0" stroke="#c92a2a" strokeWidth="7" />
        </g>

        {/* =========================================================================
            5. COCKPIT CANOPY & PLEXIGLAS BOMBARDIER NOSE CONE
        ========================================================================== */}
        {/* Stepped Multi-Pane Cockpit Windshield */}
        <g transform="translate(940, 245)">
          <path
            d="M 0,45 L 45,0 L 95,25 L 85,50 L 0,50 Z"
            fill="url(#realGlassGrad)"
            stroke="#161b12"
            strokeWidth="5"
          />
          <line x1="42" y1="2" x2="42" y2="50" stroke="#161b12" strokeWidth="4" />
          <line x1="0" y1="45" x2="85" y2="45" stroke="#161b12" strokeWidth="4" />
          <line x1="14" y1="22" x2="35" y2="6" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Clear Plexiglas Framed Bombardier Nose Cone at Front */}
        <g transform="translate(1080, 315)">
          <path
            d="M 0,0 C 45,5 65,30 55,55 C 45,75 15,85 -5,80 Z"
            fill="url(#realGlassGrad)"
            stroke="#161b12"
            strokeWidth="5"
          />
          <circle cx="28" cy="38" r="8" fill="#1b2116" />
          {/* .50 Caliber Browning Machine Gun Barrel */}
          <line x1="28" y1="38" x2="75" y2="44" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Dorsal Sperry Machine Gun Turret */}
        <g transform="translate(760, 275)">
          <ellipse cx="0" cy="0" rx="38" ry="22" fill="url(#realGlassGrad)" stroke="#161b12" strokeWidth="4.5" />
          <line x1="15" y1="-8" x2="75" y2="-18" stroke="#111111" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="15" y1="4" x2="75" y2="-6" stroke="#111111" strokeWidth="5.5" strokeLinecap="round" />
        </g>

        {/* =========================================================================
            6. MASSIVE PORT WING (Broad forward wing with black de-icer boots)
        ========================================================================== */}
        <path
          d="M 640,360 
             L 140,430 
             L 160,510 
             L 720,440 Z"
          fill="url(#realWingGrad)"
          stroke="#1b2116"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Leading Edge Black Rubber De-Icer Boot */}
        <path
          d="M 640,360 L 140,430 L 145,445 L 650,375 Z"
          fill="#1b1c1e"
          stroke="#111"
          strokeWidth="2"
        />

        {/* =========================================================================
            7. THE TWO PORT ENGINES: INBOARD (#2) & OUTBOARD (#1)
        ========================================================================== */}
        {/* Engine 1: Outboard Radial Engine */}
        <g transform="translate(340, 420)">
          {/* Cowling */}
          <rect x="-42" y="-22" width="84" height="65" rx="16" fill="url(#realCowlGrad)" stroke="#16181a" strokeWidth="5" />
          {/* Chrome Bullet Hub */}
          <path d="M 0,-32 C -14,-32 -16,-12 0,-12 C 16,-12 14,-32 0,-32 Z" fill="#b0c0d0" stroke="#111" strokeWidth="3" />
          {/* Propeller Blades or Spinning Disk */}
          {spinningPropellers ? (
            <ellipse cx="0" cy="-22" rx="90" ry="20" fill="rgba(240,245,255,0.3)" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
          ) : (
            <g transform={`translate(0, -22) rotate(${propAngle})`}>
              <line x1="0" y1="-80" x2="0" y2="80" stroke="#18181a" strokeWidth="9" strokeLinecap="round" />
              <line x1="-70" y1="40" x2="70" y2="-40" stroke="#18181a" strokeWidth="9" strokeLinecap="round" />
              {/* Yellow Blade Tips */}
              <circle cx="0" cy="-75" r="5" fill="#f0c020" />
              <circle cx="0" cy="75" r="5" fill="#f0c020" />
              <circle cx="-65" cy="38" r="5" fill="#f0c020" />
              <circle cx="65" cy="-38" r="5" fill="#f0c020" />
            </g>
          )}

          {/* Armor on Engines Payoff */}
          {armorEngines && (
            <rect x="-38" y="-18" width="76" height="55" rx="8" fill="#8b95a0" stroke="#111" strokeWidth="4" />
          )}
        </g>

        {/* Engine 2: Inboard Radial Engine (Key Narrative Subject) */}
        <g transform="translate(560, 380)">
          {/* Cowling */}
          <rect x="-52" y="-26" width="104" height="78" rx="18" fill="url(#realCowlGrad)" stroke="#16181a" strokeWidth="5.5" />
          {/* Cooling Gill Flaps */}
          <line x1="-48" y1="18" x2="48" y2="18" stroke="#111" strokeWidth="3" />
          {/* Chrome Hub */}
          <path d="M 0,-38 C -16,-38 -18,-15 0,-15 C 18,-15 16,-38 0,-38 Z" fill="#b0c0d0" stroke="#111" strokeWidth="3.5" />

          {/* Propeller Blades or Spinning Disk */}
          {spinningPropellers ? (
            <ellipse cx="0" cy="-26" rx="110" ry="24" fill="rgba(240,245,255,0.3)" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
          ) : (
            <g transform={`translate(0, -26) rotate(${-propAngle * 0.9})`}>
              <line x1="0" y1="-95" x2="0" y2="95" stroke="#18181a" strokeWidth="11" strokeLinecap="round" />
              <line x1="-82" y1="48" x2="82" y2="-48" stroke="#18181a" strokeWidth="11" strokeLinecap="round" />
              <circle cx="0" cy="-90" r="6" fill="#f0c020" />
              <circle cx="0" cy="90" r="6" fill="#f0c020" />
              <circle cx="-78" cy="45" r="6" fill="#f0c020" />
              <circle cx="78" cy="-45" r="6" fill="#f0c020" />
            </g>
          )}

          {/* Highlight Clean Engine Zone (Scene 1) */}
          {highlightCleanZone && (
            <g>
              <circle
                cx="0"
                cy="12"
                r={75 + Math.sin(frame * 0.18) * 8}
                fill="none"
                stroke="#4de5ff"
                strokeWidth="7"
                strokeDasharray="16 12"
              />
              <text
                x="0"
                y="118"
                fontFamily="Impact, sans-serif"
                fontSize="24"
                fill="#4de5ff"
                textAnchor="middle"
                letterSpacing="1.5"
              >
                CLEAN ENGINE: ZERO HOLES
              </text>
            </g>
          )}

          {/* Armor Bolted onto Engine (Finale Scene 14) */}
          {armorEngines && (
            <g>
              <rect x="-48" y="-22" width="96" height="68" rx="10" fill="#8a959e" stroke="#111" strokeWidth="4.5" />
              <circle cx="-40" cy="-14" r="5" fill="#444" stroke="#fff" strokeWidth="1.5" />
              <circle cx="40" cy="-14" r="5" fill="#444" stroke="#fff" strokeWidth="1.5" />
              <circle cx="-40" cy="38" r="5" fill="#444" stroke="#fff" strokeWidth="1.5" />
              <circle cx="40" cy="38" r="5" fill="#444" stroke="#fff" strokeWidth="1.5" />
            </g>
          )}
        </g>

        {/* =========================================================================
            8. MAIN LANDING GEAR & TIRES (Hydraulics & Overload Squashed Tires)
        ========================================================================== */}
        <g transform="translate(560, 420)">
          {/* Main Oleo Strut */}
          <rect x="-14" y="0" width="28" height="150" fill="#4a5056" stroke="#111" strokeWidth="5" rx="3" />
          <rect x="-8" y="80" width="16" height="75" fill="#d5e0eb" stroke="#111" strokeWidth="3" />
          <path d="M 14,60 L 38,105 L 14,145" fill="none" stroke="#222" strokeWidth="6" strokeLinejoin="round" />

          {/* Tire (Squashes severely if overloaded) */}
          <ellipse
            cx="0"
            cy={squashedTires ? 180 : 170}
            rx={squashedTires ? 62 : 48}
            ry={squashedTires ? 34 : 46}
            fill="url(#realTireGrad)"
            stroke="#0d0e10"
            strokeWidth="6"
          />
          <circle cx="0" cy={squashedTires ? 180 : 170} r="22" fill="#78828c" stroke="#111" strokeWidth="4" />
          <circle cx="0" cy={squashedTires ? 180 : 170} r="8" fill="#222" />
        </g>

        {/* =========================================================================
            9. SWISS-CHEESE BULLET HOLES & WELDED ARMOR PLATES
        ========================================================================== */}
        {/* Bullet Damage on Wings and Tail */}
        {shredded && (
          <g id="bulletDamageHits">
            {/* Wing bullet hole cluster */}
            {[
              { cx: 220, cy: 450, r: 12 },
              { cx: 250, cy: 475, r: 14 },
              { cx: 280, cy: 440, r: 10 },
              { cx: 390, cy: 445, r: 15 },
              { cx: 430, cy: 460, r: 13 },
              { cx: 470, cy: 435, r: 11 },
              { cx: 700, cy: 370, r: 14 },
              { cx: 740, cy: 395, r: 12 },
              { cx: 800, cy: 360, r: 15 },
              { cx: 840, cy: 380, r: 13 },
              { cx: 880, cy: 350, r: 11 },
              { cx: 160, cy: 230, r: 13 },
              { cx: 180, cy: 190, r: 11 },
            ].map((pt, i) => (
              <g key={`hole_${i}`}>
                {/* Jagged black bullet puncture */}
                <circle cx={pt.cx} cy={pt.cy} r={pt.r} fill="#0d0e10" stroke="#22252a" strokeWidth="3" />
                {/* Red scorch burn mark rim */}
                <circle cx={pt.cx} cy={pt.cy} r={pt.r + 3} fill="none" stroke="#d63429" strokeWidth="2.5" />
                {/* Exposed torn metal flap */}
                <path
                  d={`M ${pt.cx - pt.r},${pt.cy} L ${pt.cx - pt.r - 5},${pt.cy - 7} L ${pt.cx},${pt.cy - pt.r - 4}`}
                  stroke="#d5e0eb"
                  strokeWidth="2.5"
                  fill="none"
                />
              </g>
            ))}

            {/* Drifting Engine & Wing Smoke Trails */}
            {(smoking || shredded) && (
              <>
                <g transform={`translate(260, ${460 - smokePuff1 * 1.5})`}>
                  <circle cx="0" cy="0" r={14 + smokePuff1 * 0.6} fill="#545d66" opacity={0.65 - (smokePuff1 / 60) * 0.5} />
                </g>
                <g transform={`translate(780, ${370 - smokePuff2 * 1.5})`}>
                  <circle cx="0" cy="0" r={16 + smokePuff2 * 0.7} fill="#464d54" opacity={0.65 - (smokePuff2 / 60) * 0.5} />
                </g>
              </>
            )}
          </g>
        )}

        {/* Welded Heavy Steel Plates over Bullet Clusters (Scenes 4, 5, 6) */}
        {armorPlates && (
          <g id="weldedArmorPlates">
            {/* Wing Steel Plate 1 */}
            <rect x="200" y="425" width="110" height="70" rx="8" fill="#7a858e" stroke="#111" strokeWidth="5" />
            <circle cx="210" cy="435" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />
            <circle cx="300" cy="435" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />
            <circle cx="210" cy="485" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />
            <circle cx="300" cy="485" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />

            {/* Fuselage Steel Plate 2 */}
            <rect x="720" y="345" width="160" height="75" rx="8" fill="#7a858e" stroke="#111" strokeWidth="5" />
            <circle cx="732" cy="357" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />
            <circle cx="868" cy="357" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />
            <circle cx="732" cy="408" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />
            <circle cx="868" cy="408" r="4.5" fill="#333" stroke="#fff" strokeWidth="1.5" />

            {/* Tail Steel Plate 3 */}
            <rect x="145" y="170" width="60" height="75" rx="6" fill="#7a858e" stroke="#111" strokeWidth="4.5" />
          </g>
        )}
      </svg>
    </div>
  );
};
