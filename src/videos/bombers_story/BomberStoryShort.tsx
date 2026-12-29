import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import {
  Scene1_Hook,
  Scene2_Airfield,
  Scene3_WarRoom,
  Scene4_Overload,
  Scene5_Welding,
  Scene6_Takeoff,
  Scene7_OceanDisaster,
  Scene8_LapelGrab,
  Scene9_ChalkMacro,
  Scene10_HospitalWard,
  Scene11_HeartAnalogy,
  Scene12_Chalkboard,
  Scene13_Seabed,
  Scene14_Finale,
} from "./AllScenes";
import { Captions2D } from "../bombers_2d/Captions2D";

export const TOTAL_STORY_FRAMES = 2359;

export const BomberStoryShort: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#161b22",
        overflow: "hidden",
        width: 1080,
        height: 1920,
      }}
    >
      {/* SCENE 1: THE HOOK (Frames 0 - 167) */}
      <Sequence from={0} durationInFrames={167} name="S01_Hook">
        <Scene1_Hook />
      </Sequence>

      {/* SCENE 2: THE RETURNING SHREDDED BOMBERS (Frames 167 - 355) */}
      <Sequence from={167} durationInFrames={188} name="S02_AirfieldRunway">
        <Scene2_Airfield />
      </Sequence>

      {/* SCENE 3: THE YELLING COMMANDER (Frames 355 - 610) */}
      <Sequence from={355} durationInFrames={255} name="S03_WarRoomBlueprint">
        <Scene3_WarRoom />
      </Sequence>

      {/* SCENE 4: THE OVERLOADED PLANE (Frames 610 - 763) */}
      <Sequence from={610} durationInFrames={153} name="S04_Overload">
        <Scene4_Overload />
      </Sequence>

      {/* SCENE 5: WELDING STEEL PLATES (Frames 763 - 919) */}
      <Sequence from={763} durationInFrames={156} name="S05_WeldingPlates">
        <Scene5_Welding />
      </Sequence>

      {/* SCENE 6: LAUGHING COCKPIT TAKEOFF (Frames 919 - 1107) */}
      <Sequence from={919} durationInFrames={188} name="S06_CockpitTakeoff">
        <Scene6_Takeoff />
      </Sequence>

      {/* SCENE 7: OCEAN DISASTER (Frames 1107 - 1266) */}
      <Sequence from={1107} durationInFrames={159} name="S07_OceanDisaster">
        <Scene7_OceanDisaster />
      </Sequence>

      {/* SCENE 8: BUNKER CONFRONTATION (Frames 1266 - 1435) */}
      <Sequence from={1266} durationInFrames={169} name="S08_LapelGrab">
        <Scene8_LapelGrab />
      </Sequence>

      {/* SCENE 9: GRABBING THE PIECE OF CHALK (Frames 1435 - 1522) */}
      <Sequence from={1435} durationInFrames={87} name="S09_ChalkMacro">
        <Scene9_ChalkMacro />
      </Sequence>

      {/* SCENE 10: WALKING THROUGH HOSPITAL WARD (Frames 1522 - 1652) */}
      <Sequence from={1522} durationInFrames={130} name="S10_HospitalWard">
        <Scene10_HospitalWard />
      </Sequence>

      {/* SCENE 11: HOSPITAL ANALOGY & HEART CHART (Frames 1652 - 1969) */}
      <Sequence from={1652} durationInFrames={317} name="S11_HeartAnalogy">
        <Scene11_HeartAnalogy />
      </Sequence>

      {/* SCENE 12: CHALKBOARD ANALYSIS (Frames 1969 - 2085) */}
      <Sequence from={1969} durationInFrames={116} name="S12_ChalkboardAnalysis">
        <Scene12_Chalkboard />
      </Sequence>

      {/* SCENE 13: SUNKEN ENGLISH CHANNEL (Frames 2085 - 2223) */}
      <Sequence from={2085} durationInFrames={138} name="S13_SeabedEnglishChannel">
        <Scene13_Seabed />
      </Sequence>

      {/* SCENE 14: TRIUMPHANT FINALE (Frames 2223 - 2359) */}
      <Sequence from={2223} durationInFrames={136} name="S14_TriumphantFinale">
        <Scene14_Finale />
      </Sequence>

      {/* Word-by-Word Synced Kinetic Captions */}
      <Captions2D />

      {/* Pure Ducked Master Audio (Universal Pacing + 0.5s pause) */}
      <Audio src={staticFile("audio/bombers_mix.wav")} />
    </AbsoluteFill>
  );
};
