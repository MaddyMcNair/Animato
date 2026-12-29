import React from "react";
import { useCurrentFrame } from "remotion";

export interface HangarEnvironmentProps {
  showWarningBeacon?: boolean;
}

export const HangarEnvironment: React.FC<HangarEnvironmentProps> = ({
  showWarningBeacon = false,
}) => {
  const frame = useCurrentFrame();

  // Floating dust motes in the warm light beam
  const dustParticles = [
    { x: 320, baseY: 850, speed: 0.35, size: 3.5 },
    { x: 380, baseY: 650, speed: 0.5, size: 2.5 },
    { x: 440, baseY: 950, speed: 0.4, size: 4.0 },
    { x: 500, baseY: 780, speed: 0.3, size: 3.0 },
    { x: 620, baseY: 1100, speed: 0.45, size: 2.8 },
    { x: 740, baseY: 880, speed: 0.38, size: 3.5 },
    { x: 800, baseY: 720, speed: 0.55, size: 2.2 },
  ];

  const beaconPulse = showWarningBeacon ? (Math.sin(frame * 0.22) + 1) * 0.5 : 0;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        backgroundColor: "#1c2228",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <defs>
          {/* Outdoor Horizon View through open hangar bay doors */}
          <linearGradient id="hangarSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a2736" />
            <stop offset="45%" stopColor="#3d5269" />
            <stop offset="75%" stopColor="#b87342" />
            <stop offset="100%" stopColor="#e89e65" />
          </linearGradient>

          {/* Polished Concrete Floor Reflection Gradient */}
          <linearGradient id="concreteFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2e3740" />
            <stop offset="35%" stopColor="#222930" />
            <stop offset="100%" stopColor="#13171b" />
          </linearGradient>

          {/* Warm Volumetric Lamp Beam */}
          <linearGradient id="hangarLampGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffe999" stopOpacity="0.48" />
            <stop offset="35%" stopColor="#ffd978" stopOpacity="0.22" />
            <stop offset="80%" stopColor="#ffc755" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffb833" stopOpacity="0" />
          </linearGradient>

          {/* Willys Jeep Olive Drab Gradient */}
          <linearGradient id="jeepOliveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5a6647" />
            <stop offset="100%" stopColor="#3c452e" />
          </linearGradient>

          {/* Metal Oil Drum Gradient */}
          <linearGradient id="drumGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#343d2c" />
            <stop offset="40%" stopColor="#556349" />
            <stop offset="70%" stopColor="#434e3a" />
            <stop offset="100%" stopColor="#262d20" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            1. DISTANT OPEN AIRFIELD SKY & MOUNTAIN VISTA (Outside Hangar Doors)
        ========================================================================== */}
        <rect x="0" y="320" width="1080" height="800" fill="url(#hangarSkyGrad)" />

        {/* Distant Mountains Horizon */}
        <polygon
          points="0,960 160,910 320,935 520,875 700,920 900,865 1080,915 1080,1050 0,1050"
          fill="#2b3b4d"
          opacity="0.85"
        />

        {/* Outside Runway Tarmac & Distant Airfield Tower */}
        <rect x="0" y="1000" width="1080" height="120" fill="#242c22" />
        <g transform="translate(850, 850)">
          <rect x="0" y="35" width="45" height="115" fill="#182029" />
          <polygon points="-10,35 55,35 45,10 0,10" fill="#182029" />
          <rect x="6" y="18" width="33" height="10" fill="#ffd57a" opacity="0.8" />
          <line x1="22" y1="10" x2="22" y2="-12" stroke="#182029" strokeWidth="3" />
          <circle cx="22" cy="-12" r="4" fill="#ff4444" />
        </g>

        {/* =========================================================================
            2. MASSIVE HANGAR ARCHITECTURE (Steel I-Beams, Gantry Crane & Trusses)
        ========================================================================== */}
        {/* Massive Reinforced Concrete Support Columns (Left & Right) */}
        <rect x="0" y="0" width="140" height="1120" fill="#262e36" stroke="#14191d" strokeWidth="6" />
        <rect x="940" y="0" width="140" height="1120" fill="#262e36" stroke="#14191d" strokeWidth="6" />

        {/* Industrial Steel Roof Header Truss */}
        <rect x="0" y="220" width="1080" height="100" fill="#323b45" stroke="#161b20" strokeWidth="6" />
        {[...Array(11)].map((_, i) => (
          <g key={i}>
            <line x1={i * 100} y1="220" x2={(i + 1) * 100} y2="320" stroke="#1c2227" strokeWidth="5" />
            <line x1={(i + 1) * 100} y1="220" x2={i * 100} y2="320" stroke="#1c2227" strokeWidth="5" />
            <circle cx={i * 100 + 50} cy="270" r="4.5" fill="#14181c" />
          </g>
        ))}

        {/* Overhead Yellow Industrial Gantry Crane on Steel Rails */}
        <g transform="translate(0, 180)">
          <rect x="0" y="0" width="1080" height="24" fill="#22282f" />
          <rect x="220" y="-8" width="180" height="32" rx="4" fill="#d9a425" stroke="#16191c" strokeWidth="3" />
          {/* Heavy Crane Pulley Cables & Hoist Hook */}
          <line x1="280" y1="24" x2="280" y2="120" stroke="#111" strokeWidth="4" />
          <line x1="340" y1="24" x2="340" y2="120" stroke="#111" strokeWidth="4" />
          <rect x="270" y="120" width="80" height="30" rx="6" fill="#444d56" stroke="#111" strokeWidth="3" />
          <path d="M 310,150 C 310,185 340,185 340,165" fill="none" stroke="#d9a425" strokeWidth="8" strokeLinecap="round" />
        </g>

        {/* =========================================================================
            3. CONCRETE FLOOR, TIRE SKID MARKS & SAFETY MARKINGS
        ========================================================================== */}
        <rect x="0" y="1120" width="1080" height="800" fill="url(#concreteFloorGrad)" />
        <line x1="0" y1="1120" x2="1080" y2="1120" stroke="#0a0d0f" strokeWidth="8" />

        {/* Concrete Expansion Slab Joints */}
        <line x1="540" y1="1120" x2="140" y2="1920" stroke="#161b1f" strokeWidth="5" />
        <line x1="540" y1="1120" x2="540" y2="1920" stroke="#161b1f" strokeWidth="5" />
        <line x1="540" y1="1120" x2="940" y2="1920" stroke="#161b1f" strokeWidth="5" />

        {/* Yellow Taxi & Safety Guide Line */}
        <path
          d="M 40,1460 L 1040,1460"
          stroke="#e0a824"
          strokeWidth="18"
          strokeDasharray="50 30"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Dark Hydraulic Fluid & Floor Oil Stain */}
        <ellipse cx="660" cy="1420" rx="110" ry="26" fill="#0d1114" opacity="0.65" />
        <ellipse cx="700" cy="1415" rx="55" ry="16" fill="#07090b" opacity="0.8" />

        {/* =========================================================================
            4. BACKGROUND MILITARY VEHICLE: 1942 WILLYS MB JEEP (Midground Left)
        ========================================================================== */}
        <g transform="translate(160, 1100) scale(0.95)">
          {/* Jeep Shadow */}
          <ellipse cx="140" cy="180" rx="145" ry="16" fill="#080a0c" opacity="0.7" />

          {/* Heavy Treaded Mud Tires */}
          <rect x="25" y="110" width="38" height="70" rx="10" fill="#181a1d" stroke="#0a0b0d" strokeWidth="4" />
          <rect x="215" y="110" width="38" height="70" rx="10" fill="#181a1d" stroke="#0a0b0d" strokeWidth="4" />

          {/* Jeep Body Shell */}
          <path
            d="M 10,135 L 75,135 L 85,85 L 205,85 L 215,115 L 265,115 L 270,145 L 10,145 Z"
            fill="url(#jeepOliveGrad)"
            stroke="#161b13"
            strokeWidth="4"
          />

          {/* Folded Windshield with Wire Braces */}
          <rect x="85" y="45" width="8" height="42" fill="#3c452e" stroke="#161b13" strokeWidth="3" />
          <polygon points="90,45 195,45 190,85 85,85" fill="#a4dbe8" stroke="#161b13" strokeWidth="3" opacity="0.65" />

          {/* Slotted Front Radiator Grille */}
          <rect x="260" y="118" width="10" height="26" fill="#161b13" />
          {/* Round Headlights with Warm Glow */}
          <circle cx="265" cy="115" r="9" fill="#fff5cc" stroke="#161b13" strokeWidth="2.5" />

          {/* White USAAF Star on Jeep Hood */}
          <polygon
            points="145,95 148,102 156,102 150,107 152,114 145,110 138,114 140,107 134,102 142,102"
            fill="#ffffff"
            opacity="0.85"
          />

          {/* Spare Tire & Jerry Can Mounted on Rear */}
          <ellipse cx="8" cy="125" rx="12" ry="24" fill="#181a1d" stroke="#0a0b0d" strokeWidth="3" />
        </g>

        {/* =========================================================================
            5. MECHANIC WORKBENCH, TOOLS & 100-OCTANE OIL DRUMS (Midground Right)
        ========================================================================== */}
        {/* Stack of Three 55-Gallon Fuel Drums */}
        <g transform="translate(860, 1260)">
          {/* Drum 1 (Left) */}
          <g transform="translate(0, 0)">
            <rect x="0" y="0" width="75" height="110" rx="8" fill="url(#drumGrad)" stroke="#161b13" strokeWidth="4" />
            <line x1="0" y1="35" x2="75" y2="35" stroke="#161b13" strokeWidth="3" />
            <line x1="0" y1="75" x2="75" y2="75" stroke="#161b13" strokeWidth="3" />
            <text x="37" y="60" fontFamily="Impact, sans-serif" fontSize="13" fill="#ffffff" textAnchor="middle" opacity="0.85">
              100 OCT
            </text>
          </g>

          {/* Drum 2 (Right) */}
          <g transform="translate(65, 10)">
            <rect x="0" y="0" width="75" height="100" rx="8" fill="url(#drumGrad)" stroke="#161b13" strokeWidth="4" />
            <line x1="0" y1="32" x2="75" y2="32" stroke="#161b13" strokeWidth="3" />
            <line x1="0" y1="68" x2="75" y2="68" stroke="#161b13" strokeWidth="3" />
            <text x="37" y="55" fontFamily="Impact, sans-serif" fontSize="13" fill="#ffffff" textAnchor="middle" opacity="0.85">
              AVGAS
            </text>
          </g>
        </g>

        {/* Heavy Wooden Mechanic Workbench with Table Vise */}
        <g transform="translate(50, 1340)">
          {/* Workbench Timber Frame */}
          <rect x="0" y="30" width="18" height="160" fill="#4d321d" stroke="#1c120a" strokeWidth="5" />
          <rect x="180" y="30" width="18" height="160" fill="#4d321d" stroke="#1c120a" strokeWidth="5" />
          <rect x="-10" y="0" width="220" height="35" rx="4" fill="#75502e" stroke="#1c120a" strokeWidth="6" />

          {/* Cast Iron Bench Vise */}
          <rect x="25" y="-30" width="35" height="30" fill="#333d45" stroke="#111" strokeWidth="3" />
          <line x1="15" y1="-15" x2="70" y2="-15" stroke="#111" strokeWidth="6" strokeLinecap="round" />

          {/* Blueprints and Metal Spanners on Bench */}
          <polygon points="80,10 145,5 155,25 90,28" fill="#1b4570" stroke="#0e2842" strokeWidth="2" />
          <line x1="160" y1="12" x2="195" y2="18" stroke="#d5e0ea" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Wall Emergency Gear (Red Fire Extinguisher & First Aid) */}
        <g transform="translate(100, 750)">
          {/* Red Fire Extinguisher Cylinder */}
          <rect x="0" y="0" width="24" height="65" rx="8" fill="#d62828" stroke="#111" strokeWidth="3.5" />
          <circle cx="12" cy="-6" r="6" fill="#111" />
          <path d="M 12,-6 Q 26,10 22,40" fill="none" stroke="#111" strokeWidth="3" />

          {/* First Aid Metal Box */}
          <rect x="-40" y="80" width="45" height="40" rx="3" fill="#f4f5f8" stroke="#111" strokeWidth="3" />
          <path d="M -23,90 L -13,90 M -18,85 L -18,95" stroke="#d62828" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* =========================================================================
            6. INDUSTRIAL PENDANT BELL LAMPS & VOLUMETRIC LIGHT BEAMS
        ========================================================================== */}
        {/* Lamp 1 (Left - illuminating Wald & Hangar Floor) */}
        <line x1="320" y1="220" x2="320" y2="440" stroke="#111111" strokeWidth="5" />
        <path d="M 275,470 C 275,440 365,440 365,470 Z" fill="#4d4428" stroke="#141414" strokeWidth="4" />
        <circle cx="320" cy="475" r="15" fill="#fff7d6" />
        <polygon points="320,475 60,1850 680,1850" fill="url(#hangarLampGrad)" />

        {/* Lamp 2 (Right - illuminating the Bomber) */}
        <line x1="740" y1="220" x2="740" y2="420" stroke="#111111" strokeWidth="5" />
        <path d="M 695,450 C 695,420 785,420 785,450 Z" fill="#4d4428" stroke="#141414" strokeWidth="4" />
        <circle cx="740" cy="455" r="16" fill="#fff7d6" />
        <polygon points="740,455 460,1850 1060,1850" fill="url(#hangarLampGrad)" />

        {/* Optional Red Emergency Rotating Alarm Beacon */}
        {showWarningBeacon && (
          <g transform="translate(540, 220)">
            <rect x="-18" y="0" width="36" height="16" fill="#181818" />
            <circle cx="0" cy="-12" r="18" fill="#ff2222" stroke="#fff" strokeWidth="2.5" />
            <circle cx="0" cy="-12" r="220" fill="#ff2222" opacity={beaconPulse * 0.35} />
          </g>
        )}

        {/* Floating Ambient Dust Particles in Light Beam */}
        {dustParticles.map((d, i) => {
          const dy = (d.baseY - (frame * d.speed * 2.2)) % 800;
          const currentY = 650 + (dy < 0 ? dy + 800 : dy);
          return (
            <circle
              key={i}
              cx={d.x + Math.sin(frame * 0.05 + i) * 16}
              cy={currentY}
              r={d.size}
              fill="#fffbd4"
              opacity="0.45"
            />
          );
        })}
      </svg>
    </div>
  );
};
