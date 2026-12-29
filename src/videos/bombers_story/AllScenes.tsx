import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { RealisticB17 } from "./props/RealisticB17";
import { HangarEnvironment } from "./props/HangarEnvironment";
import { AirfieldEnvironment } from "./props/AirfieldEnvironment";
import { WarRoomEnvironment } from "./props/WarRoomEnvironment";
import { DetailedWald } from "../bombers_deluxe/characters/DetailedWald";
import { DetailedGeneral } from "../bombers_deluxe/characters/DetailedGeneral";
import { DetailedMechanic } from "./characters/DetailedMechanic";
import { TransitionWhipPan } from "../bombers_deluxe/transitions/TransitionWhipPan";

/* =============================================================================
   SCENE 1: THE HOOK (Frames 0 - 167 | 5.56s)
   Wald explains zero bullet holes in illuminated hangar.
============================================================================= */
export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();

  let waldGesture: "idle" | "explain_open" | "point_wing" | "pinch_zero" = "idle";
  let waldHeadTilt = 0;
  let waldEyeLook: "front" | "left" | "right" = "left";
  let waldSpeaking = false;

  if (frame < 35) {
    waldGesture = "explain_open";
    waldHeadTilt = interpolate(frame, [0, 35], [0, -4]);
    waldEyeLook = "left";
    waldSpeaking = frame > 8;
  } else if (frame < 80) {
    waldGesture = "explain_open";
    waldHeadTilt = -4 + Math.sin(frame * 0.12) * 2;
    waldEyeLook = "left";
    waldSpeaking = true;
  } else if (frame < 120) {
    waldGesture = "point_wing";
    waldHeadTilt = interpolate(frame, [80, 95], [-4, 5]);
    waldEyeLook = "right";
    waldSpeaking = true;
  } else if (frame < 152) {
    waldGesture = "pinch_zero";
    waldHeadTilt = interpolate(frame, [120, 135], [5, -2]);
    waldEyeLook = "left";
    waldSpeaking = true;
  } else {
    waldGesture = "pinch_zero";
    waldHeadTilt = -2;
    waldEyeLook = "left";
    waldSpeaking = false;
  }

  const generalPose = frame < 75 ? "hands_on_hips" : "scratch_chin";
  const showCleanHighlight = frame >= 80;
  const cameraZoom = interpolate(frame, [0, 167], [1.0, 1.06]);
  const transitionProgress = interpolate(frame, [152, 167], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideOutX}px) scale(${cameraZoom})`,
        transformOrigin: "center 70%",
      }}
    >
      <HangarEnvironment />
      <RealisticB17 x={650} y={1100} scale={1.22} shredded={false} highlightCleanZone={showCleanHighlight} />
      <DetailedGeneral x={340} y={1630} scale={1.35} pose={generalPose} headTilt={interpolate(frame, [0, 60, 120], [0, 6, 2])} eyeLook="right" />
      <DetailedWald x={720} y={1630} scale={1.35} speaking={waldSpeaking} gesture={waldGesture} headTilt={waldHeadTilt} eyeLook={waldEyeLook} holdingChalk={true} />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 2: THE RETURNING SHREDDED BOMBERS (Frames 167 - 355 | 6.27s)
   Airfield runway, shredded B-17 touches down with tire smoke, generals panic.
============================================================================= */
export const Scene2_Airfield: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [173, 188], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const bomberY = interpolate(frame, [0, 50, 188], [550, 880, 940]);
  const bomberX = interpolate(frame, [0, 188], [800, 360]);
  const bomberScale = interpolate(frame, [0, 50, 188], [0.65, 1.15, 1.35]);
  const touchdownAge = Math.max(0, frame - 50);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
      }}
    >
      <AirfieldEnvironment />
      <RealisticB17 x={bomberX} y={bomberY} scale={bomberScale} shredded={true} spinningPropellers={true} smoking={true} />
      {touchdownAge > 0 && touchdownAge < 60 && (
        <svg width="600" height="300" style={{ position: "absolute", left: bomberX - 300, top: bomberY + 80 }}>
          <circle cx="200" cy="50" r={15 + touchdownAge * 2} fill="#d8e0e8" opacity={0.6 - touchdownAge * 0.01} />
          <circle cx="360" cy="50" r={18 + touchdownAge * 2.2} fill="#c5cfd9" opacity={0.6 - touchdownAge * 0.01} />
        </svg>
      )}
      <DetailedGeneral x={240} y={1660} scale={1.25} pose="point_aggressive" yelling={true} angry={true} bodyLean={Math.sin(frame * 0.25) * 8} headTilt={Math.cos(frame * 0.25) * 6} eyeLook="right" />
      <DetailedGeneral x={860} y={1680} scale={1.3} flip={true} pose="scratch_chin" yelling={true} angry={true} bodyLean={-Math.sin(frame * 0.25) * 6} headTilt={-Math.cos(frame * 0.25) * 8} eyeLook="left" />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 3: THE YELLING COMMANDER (Frames 355 - 610 | 8.52s)
   War room blueprint table, Commander slams swagger stick roaring "ARE YOU BLIND?!"
============================================================================= */
export const Scene3_WarRoom: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isYellingBeat = frame >= 65;
  const cameraZoom = interpolate(frame, [0, 65, 85, 255], [1.0, 1.05, 1.28, 1.30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slamBeat = isYellingBeat && (frame % 14 < 3);
  const shakeY = slamBeat ? (frame % 2 === 0 ? 8 : -8) : 0;
  const shakeX = slamBeat ? (frame % 2 === 0 ? -6 : 6) : 0;

  const generalBodyLean = isYellingBeat ? interpolate(frame % 10, [0, 5, 10], [-5, -12, -5]) : -3;
  const generalHeadTilt = isYellingBeat ? interpolate(frame % 8, [0, 4, 8], [4, -4, 4]) : 2;

  const transitionProgress = interpolate(frame, [240, 255], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translate(${slideInX + slideOutX + shakeX}px, ${shakeY}px) scale(${cameraZoom})`,
        transformOrigin: "45% 70%",
      }}
    >
      <WarRoomEnvironment />
      <DetailedGeneral x={380} y={1620} scale={1.46} pose={isYellingBeat ? "point_aggressive" : "hands_on_hips"} yelling={isYellingBeat && frame < 240} angry={isYellingBeat} bodyLean={generalBodyLean} headTilt={generalHeadTilt} eyeLook="right" />
      <DetailedWald x={760} y={1630} scale={1.38} speaking={false} gesture="chin_think" headTilt={-3} eyeLook="left" holdingChalk={true} />
      {isYellingBeat && (
        <svg width="200" height="120" style={{ position: "absolute", left: 520, top: 1140, transform: `rotate(${interpolate(frame % 14, [0, 2, 8, 14], [-30, 25, 0, -30])}deg)`, transformOrigin: "left center" }}>
          <rect x="0" y="0" width="140" height="8" rx="3" fill="#2d1c12" stroke="#000" strokeWidth="2" />
          <circle cx="140" cy="4" r="7" fill="#e6c068" stroke="#111" strokeWidth="2" />
        </svg>
      )}
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 4: THE OVERLOADED PLANE (Frames 610 - 763 | 5.08s)
   Maintenance bay, B-17 sags heavily on landing gear, overload gauge in red zone.
============================================================================= */
export const Scene4_Overload: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [138, 153], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const sagY = interpolate(frame, [0, 60], [1040, 1080]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
      }}
    >
      <HangarEnvironment />
      <RealisticB17 x={540} y={sagY} scale={1.22} armorPlates={true} squashedTires={true} />
      <DetailedMechanic x={780} y={1620} scale={1.38} scratchingHead={true} />

      {/* Industrial Weight Scale Gauge Vibrating in Overload Zone */}
      <svg width="260" height="260" style={{ position: "absolute", left: 120, top: 1240 }}>
        <circle cx="130" cy="130" r="100" fill="#f8f8f4" stroke="#111" strokeWidth="8" />
        <path d="M 50,130 A 80,80 0 0,1 210,130" stroke="#333" strokeWidth="14" fill="none" />
        <path d="M 160,75 A 80,80 0 0,1 210,130" stroke="#e02828" strokeWidth="16" fill="none" />
        <line x1="130" y1="130" x2="195" y2={75 + Math.sin(frame * 0.8) * 6} stroke="#e02828" strokeWidth="7" strokeLinecap="round" />
        <circle cx="130" cy="130" r="14" fill="#111" />
        <text x="130" y="175" fontFamily="Impact" fontSize="26" fill="#e02828" textAnchor="middle" letterSpacing="1">
          OVERLOAD!
        </text>
      </svg>
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 5: WELDING STEEL PLATES (Frames 763 - 919 | 5.20s)
   Close-up on wing, mechanic welds heavy armor plates over bullet clusters.
============================================================================= */
export const Scene5_Welding: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [141, 156], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#20252b",
      }}
    >
      {/* Close-Up on Wing Metal Surface with Rivets */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <rect x="0" y="0" width="1080" height="1920" fill="#4d5c38" />
        {[...Array(20)].map((_, i) => (
          <line key={i} x1="0" y1={i * 96} x2="1080" y2={i * 96} stroke="#354026" strokeWidth="4" />
        ))}
        {/* Bullet holes being covered */}
        <circle cx="480" cy="850" r="16" fill="#111" stroke="#e62020" strokeWidth="6" />
        <circle cx="530" cy="880" r="16" fill="#111" stroke="#e62020" strokeWidth="6" />

        {/* Heavy Steel Armor Plate with Corner Bolts */}
        <rect x="340" y="740" width="400" height="300" rx="14" fill="#7d8892" stroke="#111" strokeWidth="9" />
        <circle cx="370" cy="770" r="10" fill="#333" stroke="#fff" strokeWidth="2.5" />
        <circle cx="710" cy="770" r="10" fill="#333" stroke="#fff" strokeWidth="2.5" />
        <circle cx="370" cy="1010" r="10" fill="#333" stroke="#fff" strokeWidth="2.5" />
        <circle cx="710" cy="1010" r="10" fill="#333" stroke="#fff" strokeWidth="2.5" />
      </svg>

      {/* Mechanic Welding with Oxy-Acetylene Torch & Flying Sparks */}
      <DetailedMechanic x={580} y={1520} scale={1.65} welding={true} />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 6: LAUGHING COCKPIT TAKEOFF (Frames 919 - 1107 | 6.27s)
   Armored B-17 ascends into blue sky; laughing pilots give thumbs up.
============================================================================= */
export const Scene6_Takeoff: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [173, 188], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const planeY = interpolate(frame, [0, 188], [1250, 750]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#6fb8e0",
      }}
    >
      {/* Sky & Puffy Clouds */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <rect x="0" y="0" width="1080" height="1920" fill="#6fb8e0" />
        <ellipse cx="260" cy="380" rx="240" ry="90" fill="#ffffff" />
        <ellipse cx="880" cy="620" rx="280" ry="110" fill="#ffffff" />
      </svg>

      {/* Flying Fortress Ascending */}
      <RealisticB17 x={540} y={planeY} scale={1.3} flightAngle={-12} armorPlates={true} spinningPropellers={true} />

      {/* Cockpit Laughing Pilots Overlay */}
      <div style={{ position: "absolute", left: 240, top: planeY - 60, transform: "translate(-50%, -50%)" }}>
        <svg width="280" height="180" viewBox="0 0 280 180">
          <circle cx="100" cy="90" r="45" fill="#f5d0ba" stroke="#111" strokeWidth="5" />
          <path d="M 60,80 C 55,40 95,35 105,35 C 135,35 145,55 142,85 Z" fill="#6d4c2a" stroke="#111" strokeWidth="4.5" />
          <path d="M 80,85 Q 90,70 100,85" stroke="#111" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 110,85 Q 120,70 130,85" stroke="#111" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 88,105 Q 105,128 122,105 Z" fill="#781111" stroke="#111" strokeWidth="4" />
          {/* Thumbs Up Hand */}
          <circle cx="150" cy="100" r="14" fill="#f5d0ba" stroke="#111" strokeWidth="3.5" />
          <line x1="150" y1="100" x2="150" y2="70" stroke="#111" strokeWidth="12" strokeLinecap="round" />
          <line x1="150" y1="100" x2="150" y2="70" stroke="#f5d0ba" strokeWidth="7" strokeLinecap="round" />
        </svg>
      </div>
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 7: OCEAN DISASTER (Frames 1107 - 1266 | 5.30s)
   Stormy ocean waves, lightning flashes, bombers vanishing into dark fog.
============================================================================= */
export const Scene7_OceanDisaster: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [144, 159], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const lightningFlash = frame % 28 < 3;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#101622",
      }}
    >
      {lightningFlash && <div style={{ position: "absolute", width: "1080px", height: "1920px", backgroundColor: "rgba(220, 240, 255, 0.4)", zIndex: 10 }} />}
      {/* Distant Vanishing Bombers */}
      <div style={{ position: "absolute", left: 540, top: 580, opacity: interpolate(frame, [0, 100], [0.85, 0.1]), transform: "translate(-50%, -50%) scale(0.45)" }}>
        <RealisticB17 x={0} y={0} scale={0.5} flightAngle={8} spinningPropellers={true} />
        <RealisticB17 x={240} y={-90} scale={0.4} flightAngle={8} spinningPropellers={true} />
      </div>

      {/* Turbulent Storm Waves */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <path d={`M 0,1100 Q 270,${1050 + Math.sin(frame * 0.1) * 30} 540,1100 T 1080,1100 L 1080,1920 L 0,1920 Z`} fill="#162233" />
        <path d={`M 0,1260 Q 270,${1200 + Math.cos(frame * 0.12) * 35} 540,1260 T 1080,1260 L 1080,1920 L 0,1920 Z`} fill="#1a2d45" />
        <path d={`M 0,1460 Q 270,${1380 + Math.sin(frame * 0.15) * 45} 540,1460 T 1080,1460 L 1080,1920 L 0,1920 Z`} fill="#0f1c2b" stroke="#d6e8f7" strokeWidth="12" />
      </svg>
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 8: BUNKER CONFRONTATION (Frames 1266 - 1435 | 5.66s)
   Furious General grabs Wald by his coat lapels under swinging spotlight.
============================================================================= */
export const Scene8_LapelGrab: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [154, 169], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const shake = Math.sin(frame * 1.5) * 4;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#1e2428",
      }}
    >
      <WarRoomEnvironment />
      {/* General shaking Wald */}
      <DetailedGeneral x={410 + shake} y={1630} scale={1.42} pose="point_aggressive" yelling={true} angry={true} eyeLook="right" />
      <DetailedWald x={650 + shake} y={1630} scale={1.38} speaking={false} gesture="chin_think" headTilt={-2} eyeLook="left" holdingChalk={false} />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 9: GRABBING THE PIECE OF CHALK (Frames 1435 - 1522 | 2.88s)
   Macro close-up on slate chalkboard ledge, hand picks up chalk stick.
============================================================================= */
export const Scene9_ChalkMacro: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [72, 87], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const chalkY = interpolate(frame, [0, 45], [1480, 1120]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#1b2d22",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <rect x="0" y="0" width="1080" height="1500" fill="#1b2d22" />
        <ellipse cx="540" cy="750" rx="460" ry="320" fill="rgba(255,255,255,0.05)" />
        {/* Wooden Chalk Ledge */}
        <rect x="0" y="1500" width="1080" height="420" fill="#6d4520" stroke="#111" strokeWidth="10" />

        {/* Hand lifting chalk stick */}
        <g transform={`translate(540, ${chalkY})`}>
          <rect x="-25" y="-15" width="150" height="34" rx="8" fill="#ffffff" stroke="#111" strokeWidth="6" transform="rotate(-20)" />
          <circle cx="20" cy="10" r="52" fill="#f5d0ba" stroke="#111" strokeWidth="8" />
          <line x1="-30" y1="20" x2="-220" y2="120" stroke="#111" strokeWidth="36" strokeLinecap="round" />
          <line x1="-30" y1="20" x2="-220" y2="120" stroke="#f4f5f8" strokeWidth="26" strokeLinecap="round" />
        </g>
      </svg>
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 10: WALKING THROUGH HOSPITAL WARD (Frames 1522 - 1652 | 4.34s)
   Rows of white hospital cots, warm sunbeams streaming through tall windows.
============================================================================= */
export const Scene10_HospitalWard: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [115, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const waldScale = interpolate(frame, [0, 130], [1.1, 1.45]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#f4f3ec",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {/* Polished Oak Floor */}
        <rect x="0" y="800" width="1080" height="1120" fill="#cca06e" />
        {[...Array(12)].map((_, i) => (
          <line key={i} x1="540" y1="800" x2={i * 120} y2="1920" stroke="#997346" strokeWidth="4" />
        ))}
        {/* Tall Arched Paned Windows */}
        <rect x="0" y="0" width="1080" height="800" fill="#f8f7f0" />
        <rect x="100" y="150" width="220" height="480" rx="10" fill="#bde4f5" stroke="#444" strokeWidth="8" />
        <rect x="760" y="150" width="220" height="480" rx="10" fill="#bde4f5" stroke="#444" strokeWidth="8" />
        {/* Sunbeams */}
        <polygon points="100,150 320,150 480,1450 0,1450" fill="rgba(255, 255, 210, 0.18)" />
        <polygon points="760,150 980,150 1080,1450 600,1450" fill="rgba(255, 255, 210, 0.18)" />

        {/* Rows of White Hospital Cots */}
        <rect x="40" y="1050" width="250" height="150" rx="10" fill="#ffffff" stroke="#222" strokeWidth="6" />
        <rect x="790" y="1050" width="250" height="150" rx="10" fill="#ffffff" stroke="#222" strokeWidth="6" />
      </svg>

      <DetailedWald x={540} y={1640} scale={waldScale} speaking={true} gesture="explain_open" eyeLook="front" holdingChalk={true} />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 11: HOSPITAL ANALOGY & HEART CHART (Frames 1652 - 1969 | 10.58s)
   Wounded soldier resting in bed with tea, anatomical chart with pulsing heart.
============================================================================= */
export const Scene11_HeartAnalogy: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [302, 317], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const heartPulse = 1 + Math.sin(frame * 0.22) * 0.16;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#f4f2ea",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <rect x="0" y="0" width="1080" height="1920" fill="#f4f2ea" />
        {/* Hospital Bed */}
        <rect x="180" y="1120" width="720" height="440" rx="16" fill="#ffffff" stroke="#111" strokeWidth="8" />
        <path d="M 180,1260 L 900,1260 L 900,1560 L 180,1560 Z" fill="#b0d4e8" stroke="#111" strokeWidth="8" />

        {/* Resting Soldier */}
        <circle cx="360" cy="1160" r="60" fill="#f5d0ba" stroke="#111" strokeWidth="7" />
        <path d="M 335,1150 Q 345,1140 355,1150" stroke="#111" strokeWidth="5" fill="none" />
        <path d="M 365,1150 Q 375,1140 385,1150" stroke="#111" strokeWidth="5" fill="none" />
        <path d="M 345,1175 Q 360,1190 375,1175" stroke="#111" strokeWidth="5" fill="none" />
        {/* Bandaged Arm Holding Teacup */}
        <rect x="420" y="1220" width="60" height="90" rx="8" fill="#e8e8e8" stroke="#111" strokeWidth="6" />
        <rect x="470" y="1240" width="40" height="30" rx="6" fill="#ffffff" stroke="#111" strokeWidth="5" />

        {/* Anatomical Medical Chart on Wall with Pulsing Heart */}
        <g transform="translate(680, 520)">
          <rect x="-150" y="-190" width="300" height="440" rx="14" fill="#ffffff" stroke="#111" strokeWidth="8" />
          <rect x="-45" y="-210" width="90" height="32" rx="6" fill="#666" stroke="#111" strokeWidth="4" />
          {/* Stickman Silhouette */}
          <circle cx="0" cy="-80" r="35" fill="#333" />
          <line x1="0" y1="-45" x2="0" y2="90" stroke="#333" strokeWidth="20" strokeLinecap="round" />
          <line x1="0" y1="-20" x2="-65" y2="50" stroke="#333" strokeWidth="14" strokeLinecap="round" />
          <line x1="0" y1="-20" x2="65" y2="50" stroke="#333" strokeWidth="14" strokeLinecap="round" />
          <line x1="0" y1="90" x2="-45" y2="190" stroke="#333" strokeWidth="16" strokeLinecap="round" />
          <line x1="0" y1="90" x2="45" y2="190" stroke="#333" strokeWidth="16" strokeLinecap="round" />

          {/* Pulsing Glowing Red Heart */}
          <g transform={`scale(${heartPulse})`}>
            <path d="M 0,-15 C -20,-35 -40,-10 0,25 C 40,-10 20,-35 0,-15 Z" fill="#ff2222" stroke="#fff" strokeWidth="3" />
          </g>
          <text x="0" y="175" fontFamily="Impact" fontSize="24" fill="#ff2222" textAnchor="middle" letterSpacing="1">
            FATAL HIT: HEART
          </text>
        </g>
      </svg>
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 12: CHALKBOARD ANALYSIS (Frames 1969 - 2085 | 3.86s)
   Lecture hall, Wald draws white chalk circle around clean engine on board.
============================================================================= */
export const Scene12_Chalkboard: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [101, 116], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  const circleStroke = interpolate(frame, [15, 60], [0, 500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#18261e",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {/* Massive Slate Green Chalkboard */}
        <rect x="40" y="240" width="1000" height="1200" rx="16" fill="#1b2d22" stroke="#6d4520" strokeWidth="22" />

        {/* Top-Down B-17 Diagram on Chalkboard */}
        <g transform="translate(540, 750) scale(1.1)">
          {/* Chalk Wings & Fuselage Outline */}
          <polygon points="-240,0 240,0 160,25 -160,25" fill="none" stroke="#ffffff" strokeWidth="5" strokeDasharray="12 8" />
          <ellipse cx="0" cy="0" rx="26" ry="70" fill="none" stroke="#ffffff" strokeWidth="5" />
          <polygon points="-90,55 90,55 70,68 -70,68" fill="none" stroke="#ffffff" strokeWidth="4" />

          {/* Engine 2 Target Circle Being Drawn Live */}
          <circle
            cx="-110"
            cy="10"
            r="45"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeDasharray="500"
            strokeDashoffset={500 - circleStroke}
          />
          <text x="-110" y="80" fontFamily="Impact" fontSize="18" fill="#ffffff" textAnchor="middle">
            CLEAN ENGINE
          </text>
        </g>
      </svg>

      <DetailedWald x={340} y={1640} scale={1.38} speaking={true} gesture="point_wing" eyeLook="right" holdingChalk={true} />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 13: SUNKEN ENGLISH CHANNEL (Frames 2085 - 2223 | 4.58s)
   Underwater in English Channel; submerged B-17 on seabed with clean engines.
============================================================================= */
export const Scene13_Seabed: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const transitionProgress = interpolate(frame, [123, 138], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideOutX = interpolate(transitionProgress, [0, 1], [0, -1080]);

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX + slideOutX}px)`,
        backgroundColor: "#0d3b45",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <rect x="0" y="0" width="1080" height="1920" fill="#0c3e4a" />
        {/* Volumetric Turquoise Sunrays Cutting Down */}
        {[...Array(6)].map((_, i) => (
          <polygon key={i} points={`${150 + i * 180},0 ${260 + i * 180},0 ${380 + i * 180},1920 ${210 + i * 180},1920`} fill="rgba(80, 240, 220, 0.08)" />
        ))}
        {/* Sandy Seabed */}
        <path d="M 0,1400 Q 300,1360 600,1420 T 1080,1390 L 1080,1920 L 0,1920 Z" fill="#20453d" />
        {/* Swaying Kelp */}
        <path d={`M 140,1400 Q ${150 + Math.sin(frame * 0.1) * 25},1200 140,1050`} stroke="#17694d" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d={`M 920,1400 Q ${930 + Math.cos(frame * 0.1) * 25},1250 920,1100`} stroke="#17694d" strokeWidth="18" fill="none" strokeLinecap="round" />

        {/* Rising Air Bubbles */}
        {[...Array(10)].map((_, i) => {
          const by = (1800 - ((frame * 4 + i * 160) % 1800));
          const bx = 450 + Math.sin(by * 0.02 + i) * 70;
          return <circle key={i} cx={bx} cy={by} r={6 + (i % 5)} fill="rgba(255,255,255,0.4)" stroke="#fff" strokeWidth="1.5" />;
        })}
      </svg>

      {/* Downed B-17 Resting on Seabed */}
      <RealisticB17 x={540} y={1360} scale={1.25} flightAngle={6} shredded={false} />
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};

/* =============================================================================
   SCENE 14: TRIUMPHANT FINALE (Frames 2223 - 2359 | 4.54s)
   Sunny runway, properly armored bombers land safely, Wald & General handshake.
============================================================================= */
export const Scene14_Finale: React.FC = () => {
  const frame = useCurrentFrame();

  const slideInX = interpolate(frame, [0, 12], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translateX(${slideInX}px)`,
      }}
    >
      <AirfieldEnvironment sunny={true} />
      {/* Safely Landing Armored B-17 in Background */}
      <RealisticB17 x={540} y={840} scale={0.9} armorEngines={true} spinningPropellers={true} />

      {/* Foreground Celebratory Handshake */}
      <DetailedGeneral x={650} y={1640} scale={1.38} pose="hands_on_hips" headTilt={-4} eyeLook="left" angry={false} yelling={false} />
      <DetailedWald x={430} y={1640} scale={1.38} speaking={false} gesture="explain_open" headTilt={4} eyeLook="right" holdingChalk={false} />
    </div>
  );
};
