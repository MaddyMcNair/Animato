import React from "react";
import { useCurrentFrame } from "remotion";

export interface AirfieldEnvironmentProps {
  sunny?: boolean;
}

export const AirfieldEnvironment: React.FC<AirfieldEnvironmentProps> = ({
  sunny = false,
}) => {
  const frame = useCurrentFrame();

  // Windsock fluttering motion
  const windsockAngle = Math.sin(frame * 0.15) * 8;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        backgroundColor: sunny ? "#5fa8d3" : "#131b26",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <defs>
          {/* Stormy Twilight Sky Gradient */}
          <linearGradient id="airfieldSkyStorm" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#101721" />
            <stop offset="40%" stopColor="#1d293a" />
            <stop offset="70%" stopColor="#435266" />
            <stop offset="100%" stopColor="#d47d55" />
          </linearGradient>

          {/* Sunny Sky Gradient (Finale Scene 14) */}
          <linearGradient id="airfieldSkySunny" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3a88c8" />
            <stop offset="60%" stopColor="#6cb7eb" />
            <stop offset="100%" stopColor="#bde4ff" />
          </linearGradient>

          {/* Wet Asphalt Runway Gradient */}
          <linearGradient id="asphaltGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2a323a" />
            <stop offset="40%" stopColor="#20262c" />
            <stop offset="100%" stopColor="#14181c" />
          </linearGradient>

          {/* Earthen Sandbag Revetment Berm */}
          <linearGradient id="bermGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#55432b" />
            <stop offset="100%" stopColor="#362919" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            1. SKY & DISTANT MOUNTAIN HORIZON
        ========================================================================== */}
        <rect x="0" y="0" width="1080" height="980" fill={sunny ? "url(#airfieldSkySunny)" : "url(#airfieldSkyStorm)"} />

        {/* Dramatic Cloud Layers */}
        {sunny ? (
          <>
            <ellipse cx="260" cy="300" rx="220" ry="85" fill="#ffffff" opacity="0.95" />
            <ellipse cx="360" cy="270" rx="160" ry="95" fill="#ffffff" opacity="0.95" />
            <ellipse cx="860" cy="360" rx="260" ry="100" fill="#ffffff" opacity="0.95" />
          </>
        ) : (
          <>
            <ellipse cx="280" cy="360" rx="380" ry="140" fill="#182330" opacity="0.85" />
            <ellipse cx="850" cy="300" rx="420" ry="160" fill="#151e2b" opacity="0.85" />
            <ellipse cx="520" cy="460" rx="550" ry="160" fill="#243042" opacity="0.75" />
          </>
        )}

        {/* Distant Mountain Ridge */}
        <polygon
          points="0,940 180,880 360,910 550,850 740,900 940,840 1080,890 1080,980 0,980"
          fill={sunny ? "#4a6c82" : "#1c2836"}
        />

        {/* =========================================================================
            2. AIRFIELD CONTROL TOWER & RADIO ANENNA
        ========================================================================== */}
        <g transform="translate(140, 720)">
          {/* Concrete Base Tower */}
          <rect x="0" y="80" width="75" height="180" fill="#202833" stroke="#0e1217" strokeWidth="4" />
          {/* Observation Deck Balcony */}
          <polygon points="-20,80 95,80 80,30 -5,30" fill="#202833" stroke="#0e1217" strokeWidth="4" />
          {/* 360-Degree Glass Observation Cab */}
          <rect x="5" y="42" width="65" height="26" fill="#ffd478" opacity={sunny ? 0.7 : 0.85} stroke="#0e1217" strokeWidth="3" />
          <line x1="26" y1="42" x2="26" y2="68" stroke="#0e1217" strokeWidth="3" />
          <line x1="48" y1="42" x2="48" y2="68" stroke="#0e1217" strokeWidth="3" />
          {/* Antenna Mast with Flashing Red Beacon */}
          <line x1="37" y1="30" x2="37" y2="-25" stroke="#0e1217" strokeWidth="4" />
          <circle cx="37" cy="-25" r="7" fill="#ff2222" />
          <circle cx="37" cy="-25" r="28" fill="#ff2222" opacity={Math.sin(frame * 0.3) > 0 ? 0.35 : 0.05} />
        </g>

        {/* Orange Airfield Windsock on Tall Striped Pole */}
        <g transform="translate(920, 780)">
          {/* Red/White Striped Mast */}
          <line x1="0" y1="0" x2="0" y2="170" stroke="#d62828" strokeWidth="6" />
          <line x1="0" y1="0" x2="0" y2="170" stroke="#ffffff" strokeWidth="6" strokeDasharray="25 25" />
          {/* Windsock Cone Fluttering */}
          <g transform={`rotate(${15 + windsockAngle}, 0, 10)`}>
            <polygon points="0,0 90,12 85,32 0,22" fill="#f77f00" stroke="#111" strokeWidth="2.5" />
            <polygon points="30,4 60,8 57,28 27,24" fill="#ffffff" stroke="#111" strokeWidth="2" />
          </g>
        </g>

        {/* =========================================================================
            3. SECONDARY MILITARY VEHICLES (GMC Fuel Bowser Truck & Fighter Plane)
        ========================================================================== */}
        {/* Parked GMC Airfield Fuel Bowser Truck (Right Midground) */}
        <g transform="translate(740, 930) scale(0.9)">
          <ellipse cx="120" cy="70" rx="130" ry="14" fill="#080a0c" opacity="0.65" />
          {/* Truck Wheels */}
          <rect x="20" y="35" width="28" height="45" rx="6" fill="#181a1c" stroke="#000" strokeWidth="3" />
          <rect x="150" y="35" width="28" height="45" rx="6" fill="#181a1c" stroke="#000" strokeWidth="3" />
          <rect x="185" y="35" width="28" height="45" rx="6" fill="#181a1c" stroke="#000" strokeWidth="3" />
          {/* Fuel Tank Cylinder */}
          <rect x="75" y="5" width="150" height="50" rx="20" fill="#4d593c" stroke="#1b2114" strokeWidth="4" />
          <text x="150" y="35" fontFamily="Impact, sans-serif" fontSize="16" fill="#ffffff" textAnchor="middle" opacity="0.85">
            USAAF FUEL
          </text>
          {/* Truck Cab */}
          <path d="M 10,50 L 75,50 L 75,15 L 45,15 L 15,35 Z" fill="#434e34" stroke="#1b2114" strokeWidth="4" />
          <polygon points="25,35 45,22 68,22 68,38" fill="#a4dbe8" stroke="#1b2114" strokeWidth="2.5" opacity="0.7" />
        </g>

        {/* Parked P-51 Mustang Fighter Plane in Earthen Revetment (Left Midground) */}
        <g transform="translate(240, 940) scale(0.75)">
          {/* Earthen Sandbag Revetment Berm */}
          <path d="M -80,50 Q 60,0 200,50 L 200,75 L -80,75 Z" fill="url(#bermGrad)" stroke="#1a130a" strokeWidth="4" />
          {/* Fighter Silhouette */}
          <path d="M -20,35 L 80,10 L 140,25 L 80,45 Z" fill="#3b4430" stroke="#141810" strokeWidth="3" />
          <ellipse cx="60" cy="30" rx="55" ry="10" fill="#3b4430" stroke="#141810" strokeWidth="3" />
          {/* Tail Fin */}
          <polygon points="-10,35 15,35 0,0" fill="#3b4430" stroke="#141810" strokeWidth="3" />
        </g>

        {/* =========================================================================
            4. TARMAC RUNWAY SURFACE & RUNWAY EDGE LIGHT FIXTURES
        ========================================================================== */}
        <rect x="0" y="980" width="1080" height="940" fill={sunny ? "#437834" : "url(#asphaltGrad)"} />
        <line x1="0" y1="980" x2="1080" y2="980" stroke="#0c1014" strokeWidth="6" />

        {/* Asphalt Runway Triangle in Perspective */}
        <polygon points="240,980 840,980 1080,1920 0,1920" fill="#1a2026" />
        {/* Painted Runway Centerline Dashes */}
        <line x1="540" y1="980" x2="540" y2="1920" stroke="#ffffff" strokeWidth="18" strokeDasharray="75 45" opacity="0.8" />

        {/* Elevated Runway Edge Light Fixtures with Yellow/Amber Bulbs */}
        {[...Array(8)].map((_, i) => {
          const ly = 995 + i * 120;
          const lx1 = 240 - i * 32;
          const lx2 = 840 + i * 32;
          return (
            <g key={i}>
              {/* Left Light Fixture */}
              <rect x={lx1 - 3} y={ly} width="6" height="14" fill="#555" />
              <circle cx={lx1} cy={ly - 2} r="7" fill="#ffd043" stroke="#b38600" strokeWidth="1.5" />
              <circle cx={lx1} cy={ly - 2} r="22" fill="#ffd043" opacity={sunny ? 0.15 : 0.4} />

              {/* Right Light Fixture */}
              <rect x={lx2 - 3} y={ly} width="6" height="14" fill="#555" />
              <circle cx={lx2} cy={ly - 2} r="7" fill="#ffd043" stroke="#b38600" strokeWidth="1.5" />
              <circle cx={lx2} cy={ly - 2} r="22" fill="#ffd043" opacity={sunny ? 0.15 : 0.4} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
