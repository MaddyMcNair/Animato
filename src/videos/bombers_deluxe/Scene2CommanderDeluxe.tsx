import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DetailedHangar } from "./props/DetailedHangar";
import { DetailedB17 } from "./props/DetailedB17";
import { DetailedWald } from "./characters/DetailedWald";
import { DetailedGeneral } from "./characters/DetailedGeneral";

export const Scene2CommanderDeluxe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene 2 lasts 346 frames (from global frame 129 to 475)
  // Beat A (0 - 145): Bombers return shredded, panic alarm
  // Beat B (145 - 346): Commander yells "Are you blind?!" with furious pointing

  const isAlarmPhase = frame < 145;
  const isYellingPhase = frame >= 145;

  // Camera zoom: Aggressive punch-in on the shouting punchline
  const cameraZoom = interpolate(frame, [0, 140, 160, 346], [1.0, 1.05, 1.25, 1.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Camera pan slightly toward the shouting commander on punch-in
  const cameraPanX = interpolate(frame, [140, 160], [0, 40], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // General's state:
  // In alarm phase: pacing / agitated
  // In yelling phase: red-faced furious screaming with aggressive pointing
  const generalPose = isYellingPhase ? "point_aggressive" : "hands_on_hips";
  const generalYelling = isYellingPhase && frame > 165 && frame < 330;
  const generalAngry = isYellingPhase;
  const generalBodyLean = isYellingPhase ? interpolate(frame % 12, [0, 6, 12], [-4, -8, -4]) : 0;
  const generalHeadTilt = isYellingPhase ? interpolate(frame % 8, [0, 4, 8], [3, -3, 3]) : 0;

  // Wald's state: Calm deadpan observation
  const waldGesture = isYellingPhase ? "chin_think" : "idle";
  const waldHeadTilt = isYellingPhase ? 2 : 0;

  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        transform: `translate(${cameraPanX}px, 0px) scale(${cameraZoom})`,
        transformOrigin: "center 75%",
      }}
    >
      {/* 1. Hangar Environment with Red Warning Beacons Active */}
      <DetailedHangar showWarningLight={true} />

      {/* 2. Shredded B-17 Bomber Covered in Bullet Holes and Smoke */}
      <DetailedB17
        x={600}
        y={1060}
        scale={1.3}
        shredded={true}
        highlightCleanZone={false}
      />

      {/* 3. The Furious Military Commander */}
      <DetailedGeneral
        x={400}
        y={1620}
        scale={1.42}
        pose={generalPose}
        yelling={generalYelling}
        angry={generalAngry}
        bodyLean={generalBodyLean}
        headTilt={generalHeadTilt}
        eyeLook="right"
      />

      {/* 4. Abraham Wald (Deadpan intellectual observation) */}
      <DetailedWald
        x={760}
        y={1630}
        scale={1.35}
        speaking={false}
        gesture={waldGesture}
        headTilt={waldHeadTilt}
        eyeLook="left"
        holdingChalk={true}
      />
    </div>
  );
};
