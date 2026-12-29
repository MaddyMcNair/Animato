import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Scene1HookDeluxe } from "./Scene1HookDeluxe";
import { Scene2AirfieldDeluxe } from "./Scene2AirfieldDeluxe";
import { Scene3WarRoomDeluxe } from "./Scene3WarRoomDeluxe";
import { Captions2D } from "../bombers_2d/Captions2D";

export const BombersDeluxeShort: React.FC = () => {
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
          SCENE 1 (Sentence 1): THE HANGAR HOOK (Frames 0 - 167, 5.56s)
          "He told the military to bolt heavy steel armor onto the parts of the
           airplane with zero bullet holes."
          Setting: Illuminated Hangar, medium 2-shot. Wald's natural conversational
          gesticulation pointing out the clean engine with cyan highlight ring.
      ========================================================================== */}
      <Sequence from={0} durationInFrames={167} name="Scene1_HangarHook">
        <Scene1HookDeluxe />
      </Sequence>

      {/* =========================================================================
          SCENE 2 (Sentence 2): EXTERIOR AIRFIELD RUNWAY (Frames 167 - 355, 6.27s)
          "You see, World War Two bombers are returning to base shredded like Swiss
           cheese, and the generals are in a panic."
          Setting: Outdoor rainy/stormy runway, searchlights, battle-scarred B-17
          touching down with tire smoke; generals on tarmac in wild panic.
      ========================================================================== */}
      <Sequence from={167} durationInFrames={188} name="Scene2_AirfieldRunway">
        <Scene2AirfieldDeluxe />
      </Sequence>

      {/* =========================================================================
          SCENE 3 (Sentence 3): WAR ROOM COMMAND BUNKER (Frames 355 - 610, 8.52s)
          "The head commander points at a bomber with wings and fuselage covered in
           bullet holes and yells, 'Are you blind? We need armor right where they're
           shooting them!'"
          Setting: Command Bunker, close-up drafting table with B-17 damage blueprint.
          Head commander in cartoon rage slamming swagger stick onto blueprint.
      ========================================================================== */}
      <Sequence from={355} durationInFrames={255} name="Scene3_WarRoomBlueprint">
        <Scene3WarRoomDeluxe />
      </Sequence>

      {/* Word-by-Word Synced Kinetic Captions */}
      <Captions2D />

      {/* Pure Ducked Master Audio (Slower 20% pace + 0.5s inter-sentence pauses) */}
      <Audio src={staticFile("audio/bombers_mix.wav")} />
    </AbsoluteFill>
  );
};
