import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { DetailedHangar } from "./props/DetailedHangar";
import { DetailedB17 } from "./props/DetailedB17";
import { DetailedWald } from "./characters/DetailedWald";
import { DetailedGeneral } from "./characters/DetailedGeneral";
import { TransitionWhipPan } from "./transitions/TransitionWhipPan";

export const Scene1HookDeluxe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Duration: 167 frames (5.064s speech + 0.5s pause)
  // Natural gesture timeline:
  // 0 - 35: "He told the military..." (hand raises, palm opens)
  // 35 - 80: "to bolt heavy steel armor..." (conversational emphasis)
  // 80 - 120: "onto the parts of the airplane..." (points back at B-17 clean engine)
  // 120 - 152: "...with zero bullet holes" (pinches zero, cyan target glow)
  // 152 - 167: Hold & Transition to Scene 2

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
    waldEyeLook = "right"; // looking back towards the aircraft
    waldSpeaking = true;
  } else if (frame < 152) {
    waldGesture = "pinch_zero";
    waldHeadTilt = interpolate(frame, [120, 135], [5, -2]);
    waldEyeLook = "left"; // turns back to General for punchline
    waldSpeaking = true;
  } else {
    waldGesture = "pinch_zero";
    waldHeadTilt = -2;
    waldEyeLook = "left";
    waldSpeaking = false;
  }

  // General's listening reactions: skeptical chin scratch, head cocking
  const generalHeadTilt = interpolate(frame, [0, 60, 120], [0, 6, 2]);
  const generalPose = frame < 75 ? "hands_on_hips" : "scratch_chin";

  // Clean zone highlight ring pulses when Wald points at it (frame 80+)
  const showCleanHighlight = frame >= 80;

  // Cinematic camera creep
  const cameraZoom = interpolate(frame, [0, 167], [1.0, 1.06]);

  // Transition whip pan out at the end (frames 152 to 167)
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
      {/* 1. Rich Hangar Environment */}
      <DetailedHangar />

      {/* 2. Detailed B-17 Bomber in Background */}
      <DetailedB17
        x={640}
        y={1100}
        scale={1.25}
        shredded={false}
        highlightCleanZone={showCleanHighlight}
      />

      {/* 3. The General (Skeptical listener on left) */}
      <DetailedGeneral
        x={340}
        y={1630}
        scale={1.35}
        pose={generalPose}
        headTilt={generalHeadTilt}
        eyeLook="right"
        angry={false}
        yelling={false}
      />

      {/* 4. Abraham Wald (Articulate speaker with natural gesticulation on right) */}
      <DetailedWald
        x={720}
        y={1630}
        scale={1.35}
        speaking={waldSpeaking}
        gesture={waldGesture}
        headTilt={waldHeadTilt}
        eyeLook={waldEyeLook}
        holdingChalk={true}
      />

      {/* Whip Pan Transition Overlay */}
      <TransitionWhipPan progress={transitionProgress} direction="left" />
    </div>
  );
};
