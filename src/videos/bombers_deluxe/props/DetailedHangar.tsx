import React from "react";
import { useCurrentFrame } from "remotion";

export interface DetailedHangarProps {
  showWarningLight?: boolean;
}

export const DetailedHangar: React.FC<DetailedHangarProps> = ({
  showWarningLight = false,
}) => {
  const frame = useCurrentFrame();

  // Slow ambient dust particle drift
  const dustParticles = [
    { x: 280, baseY: 850, speed: 0.4, size: 3.5 },
    { x: 340, baseY: 650, speed: 0.6, size: 2.5 },
    { x: 420, baseY: 920, speed: 0.5, size: 4.0 },
    { x: 520, baseY: 780, speed: 0.35, size: 3.0 },
    { x: 600, baseY: 1100, speed: 0.55, size: 2.8 },
    { x: 740, baseY: 890, speed: 0.45, size: 3.8 },
    { x: 820, baseY: 700, speed: 0.65, size: 2.0 },
  ];

  // Warning light pulse for alarm scenes
  const warningPulse = showWarningLight ? (Math.sin(frame * 0.2) + 1) * 0.5 : 0;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        backgroundColor: "#1e242a",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <defs>
          {/* Sky Gradient through open hangar bay doors */}
          <linearGradient id="hangarSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e3048" />
            <stop offset="50%" stopColor="#48607a" />
            <stop offset="80%" stopColor="#d48a52" />
            <stop offset="100%" stopColor="#f7b078" />
          </linearGradient>

          {/* Polished Concrete Floor Reflection Gradient */}
          <linearGradient id="concreteFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2c343c" />
            <stop offset="35%" stopColor="#242b32" />
            <stop offset="100%" stopColor="#15191d" />
          </linearGradient>

          {/* Warm Overhead Volumetric Lamp Beam */}
          <linearGradient id="volumetricLampGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffe899" stopOpacity="0.45" />
            <stop offset="30%" stopColor="#ffd875" stopOpacity="0.25" />
            <stop offset="80%" stopColor="#ffca55" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#ffb833" stopOpacity="0" />
          </linearGradient>

          {/* Secondary Left Lamp Beam */}
          <linearGradient id="leftLampGrad" x1="30%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffeaa0" stopOpacity="0.38" />
            <stop offset="70%" stopColor="#ffd875" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#ffca55" stopOpacity="0" />
          </linearGradient>

          {/* Corrugated Metal Wall Pattern */}
          <pattern id="corrugatedWall" width="30" height="100" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="15" height="100" fill="#364048" />
            <rect x="15" y="0" width="15" height="100" fill="#2d353c" />
            <line x1="15" y1="0" x2="15" y2="100" stroke="#22282d" strokeWidth="2" />
          </pattern>
        </defs>

        {/* =========================================================================
            1. DISTANT OPEN AIRFIELD VISTA (Outside Hangar Doors)
        ========================================================================== */}
        {/* Sky View */}
        <rect x="0" y="350" width="1080" height="750" fill="url(#hangarSkyGrad)" />

        {/* Distant Mountain Range */}
        <polygon
          points="0,980 180,920 340,950 520,890 710,940 920,880 1080,930 1080,1050 0,1050"
          fill="#33475b"
          opacity="0.8"
        />

        {/* Airfield Runway Tarmac Outside */}
        <polygon points="0,1020 1080,1020 1080,1180 0,1180" fill="#28352b" />
        <line x1="320" y1="1020" x2="480" y2="1180" stroke="#4a5e4e" strokeWidth="8" strokeDasharray="30 20" />

        {/* Distant Airfield Control Tower Silhouette */}
        <g transform="translate(820, 840)">
          <rect x="0" y="40" width="45" height="120" fill="#1b242e" />
          <polygon points="-12,40 57,40 45,10 0,10" fill="#1b242e" />
          <line x1="22" y1="10" x2="22" y2="-15" stroke="#1b242e" strokeWidth="3" />
          <circle cx="22" cy="-15" r="4" fill="#ff4444" />
        </g>

        {/* =========================================================================
            2. HANGAR ARCHITECTURE (Quonset Girders & Corrugated Walls)
        ========================================================================== */}
        {/* Massive Sliding Hangar Door Pillars (Left & Right) */}
        <rect x="0" y="0" width="160" height="1180" fill="#283038" stroke="#181d22" strokeWidth="8" />
        <rect x="920" y="0" width="160" height="1180" fill="#283038" stroke="#181d22" strokeWidth="8" />

        {/* Industrial Steel Header Truss Across Ceiling */}
        <rect x="0" y="240" width="1080" height="110" fill="#323b44" stroke="#181d22" strokeWidth="6" />
        {/* X-Bracing Trusses */}
        {[...Array(11)].map((_, i) => (
          <g key={i}>
            <line x1={i * 100} y1="240" x2={(i + 1) * 100} y2="350" stroke="#21272d" strokeWidth="6" />
            <line x1={(i + 1) * 100} y1="240" x2={i * 100} y2="350" stroke="#21272d" strokeWidth="6" />
            <circle cx={i * 100 + 50} cy="295" r="5" fill="#181d22" />
          </g>
        ))}

        {/* Roof Quonset Arch Ribs */}
        <path d="M 0,0 Q 540,-80 1080,0 L 1080,240 L 0,240 Z" fill="#22292f" stroke="#161b20" strokeWidth="8" />

        {/* =========================================================================
            3. CONCRETE HANGAR FLOOR & SPECULAR SHEEN
        ========================================================================== */}
        <rect x="0" y="1180" width="1080" height="740" fill="url(#concreteFloorGrad)" />
        <line x1="0" y1="1180" x2="1080" y2="1180" stroke="#0e1215" strokeWidth="8" />

        {/* Concrete Expansion Seams in Perspective */}
        <line x1="540" y1="1180" x2="120" y2="1920" stroke="#181e23" strokeWidth="5" />
        <line x1="540" y1="1180" x2="540" y2="1920" stroke="#181e23" strokeWidth="5" />
        <line x1="540" y1="1180" x2="960" y2="1920" stroke="#181e23" strokeWidth="5" />

        {/* Yellow Taxi & Safety Guide Line */}
        <path
          d="M 60,1480 L 1020,1480"
          stroke="#e0a824"
          strokeWidth="18"
          strokeDasharray="50 30"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Floor Oil Stain Decal */}
        <ellipse cx="640" cy="1440" rx="90" ry="24" fill="#101418" opacity="0.6" />
        <ellipse cx="680" cy="1435" rx="45" ry="14" fill="#090b0d" opacity="0.75" />

        {/* =========================================================================
            4. INDUSTRIAL PENDANT LAMPS & VOLUMETRIC LIGHT CONES
        ========================================================================== */}
        {/* Lamp 1 (Left - over Wald) */}
        <line x1="320" y1="240" x2="320" y2="480" stroke="#111111" strokeWidth="5" />
        {/* Brass Lamp Bell Dome */}
        <path d="M 280,510 C 280,480 360,480 360,510 Z" fill="#4d4228" stroke="#181818" strokeWidth="4" />
        {/* Glowing Filament Bulb */}
        <circle cx="320" cy="515" r="14" fill="#fff5cc" />
        {/* Volumetric Conical Light Beam */}
        <polygon points="320,515 80,1850 640,1850" fill="url(#leftLampGrad)" />

        {/* Lamp 2 (Center-Right - over General & Aircraft) */}
        <line x1="720" y1="240" x2="720" y2="460" stroke="#111111" strokeWidth="5" />
        <path d="M 680,490 C 680,460 760,460 760,490 Z" fill="#4d4228" stroke="#181818" strokeWidth="4" />
        <circle cx="720" cy="495" r="15" fill="#fff5cc" />
        <polygon points="720,495 440,1850 1050,1850" fill="url(#volumetricLampGrad)" />

        {/* Red Rotating Warning Beacon (Active in alarm/disaster beats) */}
        {showWarningLight && (
          <g transform="translate(540, 240)">
            <rect x="-16" y="0" width="32" height="15" fill="#222222" />
            <circle cx="0" cy="-10" r="16" fill="#ff2222" stroke="#ffffff" strokeWidth="2" />
            {/* Pulsing Red Light Ambient Flare */}
            <circle cx="0" cy="-10" r="180" fill="#ff2222" opacity={warningPulse * 0.3} />
          </g>
        )}

        {/* Floating Ambient Dust Specks in Light Beam */}
        {dustParticles.map((d, i) => {
          const dy = (d.baseY - (frame * d.speed * 2)) % 800;
          const currentY = 700 + (dy < 0 ? dy + 800 : dy);
          return (
            <circle
              key={i}
              cx={d.x + Math.sin(frame * 0.05 + i) * 15}
              cy={currentY}
              r={d.size}
              fill="#fff9d6"
              opacity="0.45"
            />
          );
        })}

        {/* =========================================================================
            5. SET DRESSING (USAAF Wooden Crates & Tool Chest)
        ========================================================================== */}
        {/* Stenciled USAAF Wooden Crates (Far Left) */}
        <g transform="translate(40, 1320)">
          {/* Crate Base */}
          <rect x="0" y="0" width="130" height="90" fill="#8c683b" stroke="#36220e" strokeWidth="5" rx="3" />
          <line x1="0" y1="45" x2="130" y2="45" stroke="#36220e" strokeWidth="4" />
          <line x1="0" y1="0" x2="130" y2="90" stroke="#4a3015" strokeWidth="3" />
          <text x="65" y="55" fontFamily="Impact, sans-serif" fontSize="18" fill="#2d1d0c" textAnchor="middle">
            USAAF
          </text>
          {/* Small Top Crate */}
          <rect x="25" y="-65" width="85" height="65" fill="#75562f" stroke="#36220e" strokeWidth="4" rx="2" />
          <line x1="25" y1="-32" x2="110" y2="-32" stroke="#36220e" strokeWidth="3" />
        </g>

        {/* Heavy Red Steel Tool Chest on Casters (Far Right) */}
        <g transform="translate(930, 1350)">
          {/* Tool Cabinet Base */}
          <rect x="0" y="0" width="110" height="130" rx="4" fill="#a82824" stroke="#220b0a" strokeWidth="5" />
          {/* Drawer Lines & Chrome Pulls */}
          {[1, 2, 3, 4].map((n) => (
            <g key={n}>
              <line x1="8" y1={n * 26} x2="102" y2={n * 26} stroke="#3d0e0c" strokeWidth="3" />
              <rect x="38" y={n * 26 - 16} width="34" height="6" rx="2" fill="#dce2e8" stroke="#111" strokeWidth="1.5" />
            </g>
          ))}
          {/* Wheels / Casters */}
          <circle cx="20" cy="136" r="8" fill="#181818" stroke="#000" strokeWidth="2" />
          <circle cx="90" cy="136" r="8" fill="#181818" stroke="#000" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};
