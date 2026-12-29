import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BOMBER_SCENES, TOTAL_BOMBER_FRAMES } from "./story";
import { WaldRig } from "./characters/WaldRig";
import { GeneralRig } from "./characters/GeneralRig";
import { MechanicRig } from "./characters/MechanicRig";
import { BomberVector } from "./props/BomberVector";
import { BlueprintTable } from "./props/BlueprintTable";
import { Chalkboard } from "./props/Chalkboard";
import { Captions2D } from "./Captions2D";

export const BomberShort2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Find active scene
  const activeScene =
    BOMBER_SCENES.find(
      (s) =>
        frame >= s.startFrame && frame < s.startFrame + s.durationInFrames
    ) || BOMBER_SCENES[BOMBER_SCENES.length - 1];

  const localFrame = frame - activeScene.startFrame;
  const progress = localFrame / activeScene.durationInFrames;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#161b22",
        overflow: "hidden",
        width: 1080,
        height: 1920,
      }}
    >
      {/* =========================================================================
          SCENE 1: THE HOOK (Frames 0 - 129)
          Wald points to the clean bomber wing with zero bullet holes; General is baffled.
      ========================================================================== */}
      {activeScene.id === "S01" && (
        <AbsoluteFill style={{ backgroundColor: "#2b343b" }}>
          {/* Hangar Background */}
          <div style={{ position: "absolute", width: "100%", height: "100%" }}>
            {/* Ceiling Trusses & Corrugated Walls */}
            <svg width="1080" height="1920" style={{ position: "absolute" }}>
              <rect x="0" y="0" width="1080" height="1200" fill="#3a454d" />
              {[...Array(15)].map((_, i) => (
                <line key={i} x1={i * 75} y1="0" x2={i * 75} y2="1200" stroke="#313b42" strokeWidth="4" />
              ))}
              {/* Floor */}
              <polygon points="0,1200 1080,1200 1080,1920 0,1920" fill="#20262b" />
              <line x1="0" y1="1200" x2="1080" y2="1200" stroke="#000000" strokeWidth="6" />
              {/* Yellow Safety Line */}
              <line x1="100" y1="1350" x2="980" y2="1350" stroke="#d9a826" strokeWidth="12" strokeDasharray="40 20" />
            </svg>
          </div>

          {/* B-17 Bomber in Hangar */}
          <BomberVector x={640} y={1050} scale={1.3} bulletHoles={false} />

          {/* Characters */}
          {/* The General scratching his cap */}
          <GeneralRig
            x={340}
            y={1620}
            scale={1.35}
            headTilt={interpolate(localFrame, [0, 60], [0, -8])}
            armLeftAngle={interpolate(localFrame, [0, 30, 90], [-20, 75, 70])}
            elbowLeftAngle={interpolate(localFrame, [0, 30, 90], [-10, 80, 85])}
          />

          {/* Abraham Wald confidently pointing at clean wing */}
          <WaldRig
            x={680}
            y={1620}
            scale={1.35}
            armRightAngle={interpolate(localFrame, [0, 25], [10, -45])}
            elbowRightAngle={interpolate(localFrame, [0, 25], [5, -20])}
            holdingChalk={true}
            eyeLook="front"
            talking={localFrame > 15 && localFrame < 100}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 2: THE RETURNING SHREDDED BOMBERS (Frames 129 - 274)
          Bomber rolls down runway shredded like Swiss cheese; generals in panic.
      ========================================================================== */}
      {activeScene.id === "S02" && (
        <AbsoluteFill style={{ backgroundColor: "#87ceeb" }}>
          {/* Airfield & Sunny Sky */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1000" fill="#7ec8e3" />
            {/* Puffy White Clouds */}
            <ellipse cx="250" cy="300" rx="140" ry="60" fill="#ffffff" />
            <ellipse cx="320" cy="270" rx="100" ry="70" fill="#ffffff" />
            <ellipse cx="850" cy="400" rx="160" ry="70" fill="#ffffff" />
            {/* Green Airfield Turf */}
            <rect x="0" y="1000" width="1080" height="920" fill="#4d7c38" />
            {/* Gray Asphalt Runway */}
            <polygon points="150,1000 930,1000 1080,1920 0,1920" fill="#383d42" />
            {/* White Runway Dash */}
            <line x1="540" y1="1000" x2="540" y2="1920" stroke="#ffffff" strokeWidth="16" strokeDasharray="60 40" />
          </svg>

          {/* Shredded B-17 Bomber Rolling Down Runway */}
          <BomberVector
            x={interpolate(localFrame, [0, activeScene.durationInFrames], [950, 480])}
            y={interpolate(localFrame, [0, activeScene.durationInFrames], [880, 920])}
            scale={interpolate(localFrame, [0, activeScene.durationInFrames], [0.8, 1.1])}
            bulletHoles={true}
            smoking={true}
          />

          {/* Three Generals in Wild Panic in Foreground */}
          {/* Left General */}
          <GeneralRig
            x={220}
            y={1660}
            scale={1.2}
            yelling={true}
            armLeftAngle={interpolate(localFrame % 12, [0, 6, 12], [-60, 60, -60])}
            armRightAngle={interpolate(localFrame % 12, [0, 6, 12], [60, -60, 60])}
          />
          {/* Center General */}
          <GeneralRig
            x={540}
            y={1680}
            scale={1.3}
            yelling={true}
            angry={true}
            armLeftAngle={interpolate((localFrame + 4) % 10, [0, 5, 10], [80, -30, 80])}
            armRightAngle={interpolate((localFrame + 4) % 10, [0, 5, 10], [-30, 80, -30])}
          />
          {/* Right General */}
          <GeneralRig
            x={860}
            y={1660}
            scale={1.2}
            yelling={true}
            armLeftAngle={interpolate((localFrame + 8) % 14, [0, 7, 14], [-40, 70, -40])}
            armRightAngle={interpolate((localFrame + 8) % 14, [0, 7, 14], [70, -40, 70])}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 3: THE YELLING COMMANDER (Frames 274 - 475)
          General yells at blueprint: "Are you blind?!"; Wald stands deadpan.
      ========================================================================== */}
      {activeScene.id === "S03" && (
        <AbsoluteFill style={{ backgroundColor: "#2b343b" }}>
          {/* Hangar Interior Wall */}
          <div style={{ position: "absolute", width: "100%", height: "100%", backgroundColor: "#333d45" }} />

          {/* Large B-17 Blueprint Table */}
          <BlueprintTable x={540} y={1150} scale={1.2} showArmorPlates={false} />

          {/* Furious General shouting at table */}
          <GeneralRig
            x={340}
            y={1640}
            scale={1.35}
            yelling={true}
            angry={true}
            pointing={true}
            armRightAngle={interpolate(localFrame % 8, [0, 4, 8], [35, 15, 35])}
            headTilt={interpolate(localFrame % 8, [0, 4, 8], [4, -4, 4])}
          />

          {/* Abraham Wald calmly standing with folded arms */}
          <WaldRig
            x={760}
            y={1640}
            scale={1.35}
            armLeftAngle={35}
            armRightAngle={-35}
            elbowLeftAngle={60}
            elbowRightAngle={-60}
            holdingChalk={false}
            eyeLook="left"
            headTilt={2}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 4: THE OVERLOADED PLANE (Frames 475 - 591)
          Plane covered in heavy armor plates sags under extreme weight; tires squished.
      ========================================================================== */}
      {activeScene.id === "S04" && (
        <AbsoluteFill style={{ backgroundColor: "#2d353b" }}>
          {/* Hangar Floor & Backdrop */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1250" fill="#354048" />
            <rect x="0" y="1250" width="1080" height="670" fill="#1e2429" />
            <line x1="0" y1="1250" x2="1080" y2="1250" stroke="#000000" strokeWidth="6" />
          </svg>

          {/* Heavy Armored Bomber Sagging */}
          <BomberVector
            x={540}
            y={interpolate(localFrame, [0, 40], [1020, 1060])}
            scale={1.25}
            armorOnHoles={true}
            squashedTires={true}
          />

          {/* Mechanic Scratching Head with Wrench */}
          <MechanicRig
            x={780}
            y={1620}
            scale={1.35}
            scratchingHead={true}
          />

          {/* Weight Indicator Scale Gauge */}
          <svg width="220" height="220" style={{ position: "absolute", left: 140, top: 1200 }}>
            <circle cx="110" cy="110" r="85" fill="#f4f4f0" stroke="#000000" strokeWidth="8" />
            <path d="M 40,110 A 70,70 0 0,1 180,110" stroke="#222222" strokeWidth="12" fill="none" />
            <path d="M 140,65 A 70,70 0 0,1 180,110" stroke="#e02020" strokeWidth="14" fill="none" />
            {/* Needle vibrating deep in the red zone */}
            <line
              x1="110"
              y1="110"
              x2="165"
              y2={65 + Math.sin(localFrame) * 4}
              stroke="#e02020"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="110" cy="110" r="12" fill="#111111" />
            <text x="110" y="150" fontFamily="Impact" fontSize="24" fill="#e02020" textAnchor="middle">
              OVERLOAD!
            </text>
          </svg>
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 5: WELDING STEEL PLATES (Frames 591 - 710)
          Mechanics welding armor plates over the bullet holes with bright sparks.
      ========================================================================== */}
      {activeScene.id === "S05" && (
        <AbsoluteFill style={{ backgroundColor: "#23282c" }}>
          {/* Close-up on Bomber Wing Surface */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1920" fill="#4d5c34" />
            {/* Aircraft Rivet Seams */}
            {[...Array(20)].map((_, i) => (
              <line key={i} x1="0" y1={i * 100} x2="1080" y2={i * 100} stroke="#384524" strokeWidth="4" />
            ))}
            {/* Bullet Holes Clusters */}
            <circle cx="480" cy="850" r="14" fill="#111111" stroke="#e62020" strokeWidth="6" />
            <circle cx="530" cy="880" r="14" fill="#111111" stroke="#e62020" strokeWidth="6" />
            <circle cx="510" cy="940" r="14" fill="#111111" stroke="#e62020" strokeWidth="6" />

            {/* Heavy Steel Armor Plate Being Placed */}
            <rect
              x="360"
              y="760"
              width="360"
              height="280"
              rx="12"
              fill="#828d96"
              stroke="#111111"
              strokeWidth="8"
            />
            {/* Armor Plate Corner Bolts */}
            <circle cx="390" cy="790" r="10" fill="#444444" stroke="#ffffff" strokeWidth="2" />
            <circle cx="690" cy="790" r="10" fill="#444444" stroke="#ffffff" strokeWidth="2" />
            <circle cx="390" cy="1010" r="10" fill="#444444" stroke="#ffffff" strokeWidth="2" />
            <circle cx="690" cy="1010" r="10" fill="#444444" stroke="#ffffff" strokeWidth="2" />
          </svg>

          {/* Mechanic Welding with Blowtorch and Active Sparks */}
          <MechanicRig
            x={580}
            y={1500}
            scale={1.6}
            welding={true}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 6: RIVAL CREWS LAUGHING (Frames 710 - 856)
          Pilots laughing in cockpit, giving thumbs-up as they take off.
      ========================================================================== */}
      {activeScene.id === "S06" && (
        <AbsoluteFill style={{ backgroundColor: "#82c8ea" }}>
          {/* Blue Sky & Clouds */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1920" fill="#82c8ea" />
            <ellipse cx="250" cy="400" rx="200" ry="90" fill="#ffffff" />
            <ellipse cx="850" cy="650" rx="260" ry="110" fill="#ffffff" />
          </svg>

          {/* B-17 Flying Fortress Ascending */}
          <BomberVector
            x={540}
            y={interpolate(localFrame, [0, activeScene.durationInFrames], [1200, 750])}
            scale={1.3}
            flightAngle={-12}
            armorOnHoles={true}
          />

          {/* Cockpit Overlay & Laughing Pilots */}
          <div
            style={{
              position: "absolute",
              left: 200,
              top: interpolate(localFrame, [0, activeScene.durationInFrames], [1150, 700]),
              transform: "translate(-50%, -50%)",
            }}
          >
            <svg width="300" height="200" viewBox="0 0 300 200">
              {/* Pilot 1 Head */}
              <circle cx="100" cy="100" r="45" fill="#ffffff" stroke="#000000" strokeWidth="6" />
              {/* Leather Helmet */}
              <path d="M 60,90 C 55,50 95,45 105,45 C 135,45 145,65 142,95 Z" fill="#6d4c2a" stroke="#000000" strokeWidth="5" />
              {/* Laughing Crescent Eyes `^ ^` */}
              <path d="M 80,95 Q 90,80 100,95" stroke="#000000" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M 110,95 Q 120,80 130,95" stroke="#000000" strokeWidth="5" fill="none" strokeLinecap="round" />
              {/* Laughing Open Mouth */}
              <path d="M 88,115 Q 105,135 122,115 Z" fill="#781111" stroke="#000000" strokeWidth="4" />
              {/* Thumbs Up Hand */}
              <ellipse cx="145" cy="110" rx="14" ry="12" fill="#ffffff" stroke="#000000" strokeWidth="4" />
              <line x1="145" y1="110" x2="145" y2="85" stroke="#000000" strokeWidth="12" strokeLinecap="round" />
              <line x1="145" y1="110" x2="145" y2="85" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
            </svg>
          </div>
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 7: LOSSES DOUBLE - PLANES VANISH OVER OCEAN (Frames 856 - 979)
          Dramatic stormy ocean; lightning flashes; bombers disappear into dark fog.
      ========================================================================== */}
      {activeScene.id === "S07" && (
        <AbsoluteFill style={{ backgroundColor: "#111520" }}>
          {/* Dark Storm Clouds */}
          <div style={{ position: "absolute", width: "100%", height: "100%", backgroundColor: "#1c202d" }}>
            {/* Lightning Flash Overlay */}
            {localFrame % 28 < 3 && (
              <div
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  backgroundColor: "rgba(220, 240, 255, 0.4)",
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Distant Vanishing Bombers */}
            <div
              style={{
                position: "absolute",
                left: 540,
                top: 550,
                opacity: interpolate(localFrame, [0, 80], [0.9, 0.1]),
                transform: "translate(-50%, -50%) scale(0.4)",
              }}
            >
              <BomberVector x={0} y={0} scale={0.5} flightAngle={8} />
              <BomberVector x={220} y={-80} scale={0.4} flightAngle={8} />
              <BomberVector x={-200} y={60} scale={0.45} flightAngle={8} />
            </div>

            {/* Turbulent Storm Waves */}
            <svg width="1080" height="1920" style={{ position: "absolute" }}>
              {/* Back Wave */}
              <path
                d={`M 0,1100 Q 270,${1050 + Math.sin(localFrame * 0.1) * 30} 540,1100 T 1080,1100 L 1080,1920 L 0,1920 Z`}
                fill="#162233"
              />
              {/* Mid Wave */}
              <path
                d={`M 0,1250 Q 270,${1200 + Math.cos(localFrame * 0.12) * 35} 540,1250 T 1080,1250 L 1080,1920 L 0,1920 Z`}
                fill="#1a2d45"
              />
              {/* Foreground Big Wave with Foam Crests */}
              <path
                d={`M 0,1450 Q 270,${1380 + Math.sin(localFrame * 0.15) * 45} 540,1450 T 1080,1450 L 1080,1920 L 0,1920 Z`}
                fill="#0f1c2b"
                stroke="#d6e8f7"
                strokeWidth="10"
              />
            </svg>
          </div>
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 8: THE COMMANDER GRABS WALD'S JACKET (Frames 979 - 1111)
          Furious General shaking Wald's lapels under swinging lamp; Wald deadpan.
      ========================================================================== */}
      {activeScene.id === "S08" && (
        <AbsoluteFill style={{ backgroundColor: "#252b30" }}>
          {/* Bunker Interior & Swinging Spotlight */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1920" fill="#202529" />
            {/* Swinging Overhead Cone Spotlight */}
            <polygon
              points={`540,0 ${280 + Math.sin(localFrame * 0.1) * 40},1800 ${800 + Math.sin(localFrame * 0.1) * 40},1800`}
              fill="rgba(255, 245, 220, 0.15)"
            />
            {/* Map on Bunker Wall */}
            <rect x="360" y="320" width="360" height="240" fill="#e0d6c0" stroke="#000000" strokeWidth="6" />
            <path d="M 400,380 Q 480,360 560,420 Q 640,460 680,400" stroke="#8c2e2e" strokeWidth="4" fill="none" />
          </svg>

          {/* Characters in Confrontation */}
          {/* General with hands extended shaking Wald */}
          <GeneralRig
            x={420}
            y={1640}
            scale={1.4}
            yelling={true}
            angry={true}
            armRightAngle={interpolate(localFrame % 6, [0, 3, 6], [-25, -45, -25])}
            armLeftAngle={interpolate(localFrame % 6, [0, 3, 6], [-25, -45, -25])}
          />

          {/* Abraham Wald calm and deadpan */}
          <WaldRig
            x={660}
            y={1640}
            scale={1.4}
            headTilt={interpolate(localFrame % 6, [0, 3, 6], [-2, 2, -2])}
            holdingChalk={false}
            eyeLook="left"
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 9: GRABBING THE PIECE OF CHALK (Frames 1111 - 1178)
          Macro close-up: Wald's hand picking up white chalk from wooden ledge.
      ========================================================================== */}
      {activeScene.id === "S09" && (
        <AbsoluteFill style={{ backgroundColor: "#1c3022" }}>
          {/* Slate Chalkboard Macro Backdrop */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1500" fill="#1c3022" />
            <ellipse cx="540" cy="750" rx="450" ry="300" fill="rgba(255,255,255,0.04)" />

            {/* Wooden Chalk Ledge */}
            <rect x="0" y="1500" width="1080" height="420" fill="#6d4520" stroke="#000000" strokeWidth="10" />

            {/* White Chalk Stick Being Lifted */}
            <g
              transform={`translate(540, ${interpolate(localFrame, [0, 35], [1480, 1100])})`}
            >
              {/* Chalk Stick */}
              <rect
                x="-25"
                y="-15"
                width="140"
                height="32"
                rx="8"
                fill="#ffffff"
                stroke="#000000"
                strokeWidth="6"
                transform="rotate(-20)"
              />
              {/* White Stickman Mitten Hand Gripping Chalk */}
              <circle cx="20" cy="10" r="50" fill="#ffffff" stroke="#000000" strokeWidth="9" />
              <ellipse cx="65" cy="-5" rx="20" ry="15" fill="#ffffff" stroke="#000000" strokeWidth="8" transform="rotate(-30)" />
              {/* Arm Sleeve */}
              <line x1="-30" y1="20" x2="-220" y2="120" stroke="#000000" strokeWidth="36" strokeLinecap="round" />
              <line x1="-30" y1="20" x2="-220" y2="120" stroke="#f7f7f5" strokeWidth="26" strokeLinecap="round" />
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 10: WALKING THROUGH HOSPITAL WARD (Frames 1178 - 1276)
          Wald walking through rows of clean hospital cots under morning sun.
      ========================================================================== */}
      {activeScene.id === "S10" && (
        <AbsoluteFill style={{ backgroundColor: "#f0efe8" }}>
          {/* Hospital Ward Perspective */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            {/* Wooden Floor Planks */}
            <rect x="0" y="800" width="1080" height="1120" fill="#d2af84" />
            {[...Array(12)].map((_, i) => (
              <line key={i} x1="540" y1="800" x2={i * 120} y2="1920" stroke="#9e7b54" strokeWidth="4" />
            ))}
            {/* White Walls & Tall Windows */}
            <rect x="0" y="0" width="1080" height="800" fill="#f8f7f0" />
            {/* Tall Paned Windows with Sunlight */}
            <rect x="100" y="150" width="220" height="450" fill="#bde3f2" stroke="#444444" strokeWidth="8" />
            <rect x="760" y="150" width="220" height="450" fill="#bde3f2" stroke="#444444" strokeWidth="8" />
            {/* Sunbeam Light Cones */}
            <polygon points="100,150 320,150 480,1400 0,1400" fill="rgba(255, 255, 220, 0.15)" />
            <polygon points="760,150 980,150 1080,1400 600,1400" fill="rgba(255, 255, 220, 0.15)" />

            {/* Rows of White Hospital Beds on Left and Right */}
            <rect x="40" y="1050" width="240" height="140" rx="8" fill="#ffffff" stroke="#222222" strokeWidth="6" />
            <rect x="800" y="1050" width="240" height="140" rx="8" fill="#ffffff" stroke="#222222" strokeWidth="6" />
          </svg>

          {/* Abraham Wald Walking Down Central Aisle */}
          <WaldRig
            x={540}
            y={1640}
            scale={interpolate(localFrame, [0, activeScene.durationInFrames], [1.1, 1.45])}
            holdingChalk={true}
            eyeLook="front"
            headTilt={0}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 11: THE HOSPITAL ANALOGY (Frames 1276 - 1529)
          Wounded soldier sipping tea in bed; glowing heart anatomy chart on wall.
      ========================================================================== */}
      {activeScene.id === "S11" && (
        <AbsoluteFill style={{ backgroundColor: "#f2f0e9" }}>
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1920" fill="#f4f2ea" />
            {/* Hospital Bed in Foreground */}
            <rect x="180" y="1120" width="720" height="420" rx="16" fill="#ffffff" stroke="#000000" strokeWidth="8" />
            {/* Blue Blanket */}
            <path d="M 180,1260 L 900,1260 L 900,1540 L 180,1540 Z" fill="#b5d6e8" stroke="#000000" strokeWidth="8" />

            {/* Resting Soldier in Bed */}
            {/* Soldier Head */}
            <circle cx="360" cy="1160" r="60" fill="#ffffff" stroke="#000000" strokeWidth="7" />
            {/* Smiling Eyes */}
            <path d="M 335,1150 Q 345,1140 355,1150" stroke="#000000" strokeWidth="5" fill="none" />
            <path d="M 365,1150 Q 375,1140 385,1150" stroke="#000000" strokeWidth="5" fill="none" />
            <path d="M 345,1175 Q 360,1190 375,1175" stroke="#000000" strokeWidth="5" fill="none" />
            {/* Bandaged Arm Holding Teacup */}
            <rect x="420" y="1220" width="60" height="90" rx="8" fill="#e8e8e8" stroke="#000000" strokeWidth="6" />
            {/* Bandage stripes */}
            <line x1="420" y1="1245" x2="480" y2="1245" stroke="#777777" strokeWidth="4" />
            <line x1="420" y1="1275" x2="480" y2="1275" stroke="#777777" strokeWidth="4" />
            {/* Teacup with Steam */}
            <rect x="470" y="1240" width="40" height="30" rx="6" fill="#ffffff" stroke="#000000" strokeWidth="5" />
            <path d="M 485,1230 Q 480,1210 490,1200" stroke="#aaaaaa" strokeWidth="4" fill="none" />

            {/* MEDICAL ANATOMY CHART ON WALL */}
            <g transform="translate(680, 480)">
              {/* Clipboard Frame */}
              <rect x="-140" y="-180" width="280" height="420" rx="12" fill="#ffffff" stroke="#000000" strokeWidth="8" />
              <rect x="-40" y="-200" width="80" height="30" rx="6" fill="#777777" stroke="#000000" strokeWidth="4" />
              {/* Human Stickman Silhouette */}
              <circle cx="0" cy="-80" r="35" fill="#333333" />
              <line x1="0" y1="-45" x2="0" y2="90" stroke="#333333" strokeWidth="20" strokeLinecap="round" />
              {/* Arms */}
              <line x1="0" y1="-20" x2="-65" y2="50" stroke="#333333" strokeWidth="14" strokeLinecap="round" />
              <line x1="0" y1="-20" x2="65" y2="50" stroke="#333333" strokeWidth="14" strokeLinecap="round" />
              {/* Legs */}
              <line x1="0" y1="90" x2="-45" y2="190" stroke="#333333" strokeWidth="16" strokeLinecap="round" />
              <line x1="0" y1="90" x2="45" y2="190" stroke="#333333" strokeWidth="16" strokeLinecap="round" />

              {/* PULSING GLOWING ANATOMICAL RED HEART */}
              <g transform={`scale(${1 + Math.sin(localFrame * 0.2) * 0.15})`}>
                <path
                  d="M 0,-15 C -20,-35 -40,-10 0,25 C 40,-10 20,-35 0,-15 Z"
                  fill="#ff2222"
                  stroke="#ffffff"
                  strokeWidth="3"
                />
              </g>
              <text x="0" y="170" fontFamily="Impact" fontSize="24" fill="#ff2222" textAnchor="middle">
                FATAL HIT: HEART
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 12: CHALKBOARD SURVIVABILITY ANALYSIS (Frames 1529 - 1616)
          Wald draws white chalk circles around the clean engine spots on chalkboard.
      ========================================================================== */}
      {activeScene.id === "S12" && (
        <AbsoluteFill style={{ backgroundColor: "#1c3022" }}>
          {/* Large Slate Chalkboard with Animated Circle */}
          <Chalkboard
            x={540}
            y={960}
            scale={1.1}
            drawCircleProgress={interpolate(localFrame, [10, 60], [0, 1])}
          />

          {/* Abraham Wald presenting the diagram */}
          <WaldRig
            x={280}
            y={1640}
            scale={1.35}
            armRightAngle={interpolate(localFrame, [0, 30], [-10, 45])}
            holdingChalk={true}
            eyeLook="front"
            talking={localFrame > 10 && localFrame < 70}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 13: THE ENGLISH CHANNEL SEABED (Frames 1616 - 1721)
          Submerged downed bomber with clean engines; shafts of cyan sunlight.
      ========================================================================== */}
      {activeScene.id === "S13" && (
        <AbsoluteFill style={{ backgroundColor: "#0c3b47" }}>
          {/* Deep Ocean Water & Sunlight Shafts */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="1920" fill="#0d404d" />
            {/* Greenish-Cyan Sunlight Shafts */}
            {[...Array(6)].map((_, i) => (
              <polygon
                key={i}
                points={`${150 + i * 180},0 ${250 + i * 180},0 ${380 + i * 180},1920 ${200 + i * 180},1920`}
                fill="rgba(80, 240, 220, 0.08)"
              />
            ))}

            {/* Sandy Seabed */}
            <path
              d="M 0,1400 Q 300,1360 600,1420 T 1080,1390 L 1080,1920 L 0,1920 Z"
              fill="#224d45"
            />
            {/* Aquatic Plants Swaying */}
            <path
              d={`M 150,1400 Q ${160 + Math.sin(localFrame * 0.1) * 20},1200 150,1050`}
              stroke="#1b7355"
              strokeWidth="16"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M 880,1400 Q ${890 + Math.cos(localFrame * 0.1) * 20},1250 880,1100`}
              stroke="#1b7355"
              strokeWidth="16"
              fill="none"
              strokeLinecap="round"
            />

            {/* Floating Air Bubbles */}
            {[...Array(10)].map((_, i) => {
              const by = (1800 - ((localFrame * 4 + i * 150) % 1800));
              const bx = 450 + Math.sin(by * 0.02 + i) * 60;
              return <circle key={i} cx={bx} cy={by} r={6 + (i % 5)} fill="rgba(255,255,255,0.4)" stroke="#ffffff" strokeWidth="1.5" />;
            })}
          </svg>

          {/* Submerged B-17 Bomber Resting on Seabed */}
          <BomberVector
            x={540}
            y={1350}
            scale={1.25}
            flightAngle={6}
            bulletHoles={false}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          SCENE 14: TRIUMPHANT RUNWAY FINALE (Frames 1721 - 1831)
          Planes return safely; Wald and General shaking hands in celebratory victory.
      ========================================================================== */}
      {activeScene.id === "S14" && (
        <AbsoluteFill style={{ backgroundColor: "#85cbe8" }}>
          {/* Sunny Airfield Runway */}
          <svg width="1080" height="1920" style={{ position: "absolute" }}>
            <rect x="0" y="0" width="1080" height="950" fill="#7bc4e3" />
            {/* Puffy Clouds */}
            <ellipse cx="250" cy="300" rx="160" ry="70" fill="#ffffff" />
            <ellipse cx="850" cy="380" rx="180" ry="80" fill="#ffffff" />
            {/* Green Grass */}
            <rect x="0" y="950" width="1080" height="970" fill="#4d7c38" />
            {/* Runway */}
            <polygon points="200,950 880,950 1080,1920 0,1920" fill="#3a3f44" />
            <line x1="540" y1="950" x2="540" y2="1920" stroke="#ffffff" strokeWidth="16" strokeDasharray="60 40" />
          </svg>

          {/* Armored Bomber Landing Safely in Background */}
          <BomberVector
            x={540}
            y={820}
            scale={0.9}
            armorOnEngines={true}
          />

          {/* Landing Dust Puffs */}
          <svg width="400" height="120" style={{ position: "absolute", left: 340, top: 880 }}>
            <circle cx="100" cy="60" r={15 + (localFrame % 20) * 1.5} fill="#ffffff" opacity={0.6} />
            <circle cx="300" cy="60" r={15 + (localFrame % 20) * 1.5} fill="#ffffff" opacity={0.6} />
          </svg>

          {/* Foreground: Celebratory Handshake between Wald and General */}
          {/* General on Right */}
          <GeneralRig
            x={640}
            y={1640}
            scale={1.35}
            armLeftAngle={-45}
            elbowLeftAngle={-20}
            headTilt={-4}
          />

          {/* Wald on Left */}
          <WaldRig
            x={440}
            y={1640}
            scale={1.35}
            armRightAngle={45}
            elbowRightAngle={20}
            mouth="smile"
            headTilt={4}
          />
        </AbsoluteFill>
      )}

      {/* =========================================================================
          WORD-BY-WORD SYNCHRONIZED KINETIC CAPTIONS
      ========================================================================== */}
      <Captions2D />

      {/* =========================================================================
          PRISTINE MASTER DUCKED AUDIO MIX (No duplicate voices!)
      ========================================================================== */}
      <Audio src={staticFile("audio/bombers_mix.wav")} />
    </AbsoluteFill>
  );
};
