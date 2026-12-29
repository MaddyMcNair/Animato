import React from "react";
import { Composition } from "remotion";
import { RotatingCube } from "./shots/RotatingCube";
import { TestShot, TEST_SHOT_FRAMES } from "./shots/TestShot";
import { TestShotDebug } from "./shots/TestShotDebug";
import { BatBombShort, BATBOMB_FRAMES } from "./videos/batbomb/BatBomb";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { ViennaShort, VIENNA_FRAMES } from "./videos/vienna/Vienna";
import { SurgeryShort, SURGERY_FRAMES } from "./videos/surgery/Surgery";
import { SpeedyShort, SPEEDY_FRAMES } from "./videos/speedy/Speedy";
import { PigWarShort, PIGWAR_FRAMES } from "./videos/pigwar/PigWar";
import { PigWar5sHook, PIGWAR_5S_FRAMES } from "./videos/pigwar_hook/PigWar5sHook";
import { StinkShort, STINK_FRAMES } from "./videos/stink/Stink";
import { MoonHoaxShort, MOONHOAX_FRAMES } from "./videos/moonhoax/MoonHoax";
import { BomberShort2D } from "./videos/bombers_2d/BomberShort2D";
import { TOTAL_BOMBER_FRAMES } from "./videos/bombers_2d/story";
import { BombersDeluxeShort } from "./videos/bombers_deluxe/BombersDeluxeShort";
import { BomberStoryShort, TOTAL_STORY_FRAMES } from "./videos/bombers_story/BomberStoryShort";
import { Bombers3DShort, BOMBERS_3D_FRAMES } from "./videos/bombers_3d/Bombers3DShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Bombers3DShort"
        component={Bombers3DShort}
        durationInFrames={BOMBERS_3D_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BomberStoryShort"
        component={BomberStoryShort}
        durationInFrames={TOTAL_STORY_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BombersDeluxeShort"
        component={BombersDeluxeShort}
        durationInFrames={610}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BomberShort2D"
        component={BomberShort2D}
        durationInFrames={TOTAL_BOMBER_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MoonHoaxShort"
        component={MoonHoaxShort}
        durationInFrames={MOONHOAX_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="StinkShort"
        component={StinkShort}
        durationInFrames={STINK_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PigWar5sHook"
        component={PigWar5sHook}
        durationInFrames={PIGWAR_5S_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TestShotDebug"
        component={TestShotDebug}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TestShot"
        component={TestShot}
        durationInFrames={TEST_SHOT_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RotatingCube"
        component={RotatingCube}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PigWarShort"
        component={PigWarShort}
        durationInFrames={PIGWAR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SpeedyShort"
        component={SpeedyShort}
        durationInFrames={SPEEDY_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BatBombShort"
        component={BatBombShort}
        durationInFrames={BATBOMB_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SurgeryShort"
        component={SurgeryShort}
        durationInFrames={SURGERY_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ViennaShort"
        component={ViennaShort}
        durationInFrames={VIENNA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BridgeShort"
        component={BridgeShort}
        durationInFrames={BRIDGE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
