import React from "react";
import { useCurrentFrame } from "remotion";

export interface WarRoomEnvironmentProps {
  blueprintTitle?: string;
}

export const WarRoomEnvironment: React.FC<WarRoomEnvironmentProps> = ({
  blueprintTitle = "B-17 FLYING FORTRESS DAMAGE PATTERN ANALYSIS",
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        backgroundColor: "#1a2024",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <defs>
          {/* Concrete Bunker Wall Gradient */}
          <linearGradient id="warWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2c363d" />
            <stop offset="50%" stopColor="#212a30" />
            <stop offset="100%" stopColor="#171e22" />
          </linearGradient>

          {/* Warm Conical Table Spotlight */}
          <linearGradient id="warLampGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#fff2ba" stopOpacity="0.48" />
            <stop offset="40%" stopColor="#ffe68a" stopOpacity="0.22" />
            <stop offset="85%" stopColor="#ffca55" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffb833" stopOpacity="0" />
          </linearGradient>

          {/* Steel Cabinet Olive Drab Gradient */}
          <linearGradient id="filingCabinetGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#303b2c" />
            <stop offset="50%" stopColor="#45543e" />
            <stop offset="100%" stopColor="#283224" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            1. REINFORCED CONCRETE BUNKER WALL & PIPING
        ========================================================================== */}
        <rect x="0" y="0" width="1080" height="1200" fill="url(#warWallGrad)" />
        <line x1="0" y1="420" x2="1080" y2="420" stroke="#12171b" strokeWidth="6" />
        <line x1="0" y1="840" x2="1080" y2="840" stroke="#12171b" strokeWidth="6" />

        {/* Metal Conduit Pipe Runs */}
        <line x1="0" y1="160" x2="1080" y2="160" stroke="#4a555e" strokeWidth="12" />
        <circle cx="340" cy="160" r="14" fill="#1b2126" stroke="#4a555e" strokeWidth="4" />
        <circle cx="740" cy="160" r="14" fill="#1b2126" stroke="#4a555e" strokeWidth="4" />

        {/* =========================================================================
            2. EUROPE THEATER TACTICAL WALL MAP (Background Center)
        ========================================================================== */}
        <g transform="translate(340, 260)">
          {/* Wooden Map Frame */}
          <rect x="0" y="0" width="400" height="260" rx="6" fill="#e2d8bd" stroke="#4a3522" strokeWidth="8" />
          {/* Map Grid Coordinates */}
          <line x1="0" y1="70" x2="400" y2="70" stroke="#c4b899" strokeWidth="1.5" />
          <line x1="0" y1="140" x2="400" y2="140" stroke="#c4b899" strokeWidth="1.5" />
          <line x1="0" y1="200" x2="400" y2="200" stroke="#c4b899" strokeWidth="1.5" />
          <line x1="100" y1="0" x2="100" y2="260" stroke="#c4b899" strokeWidth="1.5" />
          <line x1="200" y1="0" x2="200" y2="260" stroke="#c4b899" strokeWidth="1.5" />
          <line x1="300" y1="0" x2="300" y2="260" stroke="#c4b899" strokeWidth="1.5" />

          {/* Stylized Coastlines of Western Europe */}
          <path
            d="M 60,60 Q 120,40 160,80 Q 220,60 280,100 Q 320,140 290,200 Q 240,240 180,220 Z"
            fill="#cfc4a5"
            stroke="#5a4c36"
            strokeWidth="3"
          />

          {/* Tactical Target Pins with Red Thread Lines */}
          <circle cx="110" cy="75" r="5" fill="#d62828" stroke="#111" strokeWidth="1.5" />
          <circle cx="210" cy="110" r="5" fill="#d62828" stroke="#111" strokeWidth="1.5" />
          <circle cx="270" cy="140" r="5" fill="#d62828" stroke="#111" strokeWidth="1.5" />
          <line x1="110" y1="75" x2="210" y2="110" stroke="#d62828" strokeWidth="2.5" />
          <line x1="210" y1="110" x2="270" y2="140" stroke="#d62828" strokeWidth="2.5" />
          <text x="200" y="24" fontFamily="Impact, sans-serif" fontSize="16" fill="#4a3522" textAnchor="middle" letterSpacing="1">
            E.T.O. BOMBING TARGET OPERATIONS
          </text>
        </g>

        {/* =========================================================================
            3. MILITARY FILING CABINETS & VACUUM-TUBE RADIO EQUIPMENT
        ========================================================================== */}
        {/* Metal 4-Drawer Filing Cabinets (Left) */}
        <g transform="translate(60, 420)">
          <rect x="0" y="0" width="130" height="280" rx="4" fill="url(#filingCabinetGrad)" stroke="#161d14" strokeWidth="5" />
          {[1, 2, 3, 4].map((n) => (
            <g key={n}>
              <line x1="10" y1={n * 65} x2="120" y2={n * 65} stroke="#1b2417" strokeWidth="3" />
              <rect x="45" y={n * 65 - 40} width="40" height="12" rx="3" fill="#d5dee8" stroke="#111" strokeWidth="1.5" />
              <rect x="52" y={n * 65 - 22} width="26" height="8" rx="2" fill="#d5dee8" stroke="#111" strokeWidth="1.5" />
            </g>
          ))}
        </g>

        {/* Military Radio Console with Vacuum Tubes (Right) */}
        <g transform="translate(860, 450)">
          <rect x="0" y="0" width="140" height="220" rx="6" fill="#303b45" stroke="#111" strokeWidth="5" />
          {/* Frequency Dials & Gauges */}
          <circle cx="45" cy="50" r="24" fill="#182026" stroke="#111" strokeWidth="3" />
          <circle cx="45" cy="50" r="16" fill="#2d3b45" />
          <line x1="45" y1="50" x2="55" y2="40" stroke="#ffd043" strokeWidth="2.5" />

          <circle cx="100" cy="50" r="18" fill="#182026" stroke="#111" strokeWidth="3" />
          {/* Glowing Green Magic Eye Vacuum Tube */}
          <rect x="35" y="100" width="70" height="30" rx="4" fill="#0e151a" stroke="#111" strokeWidth="2" />
          <line x1="45" y1="115" x2="95" y2="115" stroke="#39e662" strokeWidth="6" strokeLinecap="round" />
          {/* Speaker Mesh */}
          <rect x="25" y="150" width="90" height="50" fill="#1b232a" stroke="#111" strokeWidth="2" />
        </g>

        {/* =========================================================================
            4. OVERHEAD INDUSTRIAL CONICAL LAMP
        ========================================================================== */}
        <line x1="540" y1="0" x2="540" y2="340" stroke="#111111" strokeWidth="6" />
        <path d="M 470,370 C 470,330 610,330 610,370 Z" fill="#2c3328" stroke="#111" strokeWidth="5" />
        <circle cx="540" cy="375" r="18" fill="#fffbe0" />
        <polygon points="540,375 120,1850 960,1850" fill="url(#warLampGrad)" />

        {/* Wooden Bunker Floor */}
        <rect x="0" y="1180" width="1080" height="740" fill="#18130e" />
        <line x1="0" y1="1180" x2="1080" y2="1180" stroke="#080604" strokeWidth="8" />

        {/* =========================================================================
            5. LARGE DRAFTING TABLE WITH DETAILED B-17 BLUEPRINT
        ========================================================================== */}
        <g transform="translate(540, 1140)">
          {/* Table Legs */}
          <rect x="-380" y="80" width="35" height="420" fill="#4d321d" stroke="#1a110a" strokeWidth="6" />
          <rect x="345" y="80" width="35" height="420" fill="#4d321d" stroke="#1a110a" strokeWidth="6" />
          <line x1="-380" y1="240" x2="380" y2="240" stroke="#362214" strokeWidth="16" />

          {/* Angled Drafting Board Surface */}
          <polygon points="-450,0 450,0 420,125 -420,125" fill="#755234" stroke="#22150a" strokeWidth="8" />

          {/* Blueprint Sheet */}
          <polygon points="-400,15 400,15 380,110 -380,110" fill="#18436b" stroke="#0e2842" strokeWidth="5" />

          {/* Blueprint Grid Lines */}
          {[...Array(10)].map((_, i) => (
            <line key={i} x1={-360 + i * 80} y1="20" x2={-345 + i * 78} y2="105" stroke="#25629c" strokeWidth="2" opacity="0.6" />
          ))}

          {/* Top-Down Schematic of B-17 Flying Fortress with 4 Engines */}
          <g transform="translate(0, 62) scale(0.68)">
            {/* Broad Wings */}
            <polygon points="-320,0 320,0 220,26 -220,26" fill="#ffffff" opacity="0.85" />
            {/* 4 Engine Pods on Wings */}
            <rect x="-240" y="-8" width="22" height="40" rx="5" fill="#18436b" stroke="#fff" strokeWidth="2" />
            <rect x="-140" y="-8" width="24" height="42" rx="5" fill="#18436b" stroke="#fff" strokeWidth="2" />
            <rect x="116" y="-8" width="24" height="42" rx="5" fill="#18436b" stroke="#fff" strokeWidth="2" />
            <rect x="218" y="-8" width="22" height="40" rx="5" fill="#18436b" stroke="#fff" strokeWidth="2" />

            {/* Fuselage */}
            <ellipse cx="0" cy="0" rx="30" ry="80" fill="#ffffff" opacity="0.85" />
            {/* Horizontal Stabilizer Tail */}
            <polygon points="-120,62 120,62 90,75 -90,75" fill="#ffffff" opacity="0.85" />

            {/* Red Bullet Hole Clusters Stamped in Red Ink */}
            {[
              { x: -200, y: 8 }, { x: -160, y: 15 }, { x: -80, y: 10 },
              { x: 200, y: 8 }, { x: 160, y: 15 }, { x: 80, y: 10 },
              { x: 0, y: 38 }, { x: -8, y: 52 }, { x: 8, y: 58 },
              { x: -80, y: 68 }, { x: 80, y: 68 }
            ].map((pt, i) => (
              <g key={i} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle cx="0" cy="0" r="7.5" fill="#ff2222" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="-5" y1="-5" x2="5" y2="5" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="-5" y1="5" x2="5" y2="-5" stroke="#ffffff" strokeWidth="1.5" />
              </g>
            ))}
          </g>

          {/* Blueprint Title */}
          <text x="0" y="32" fontFamily="Impact, sans-serif" fontSize="16" fill="#ffffff" textAnchor="middle" letterSpacing="2">
            {blueprintTitle}
          </text>
        </g>
      </svg>
    </div>
  );
};
