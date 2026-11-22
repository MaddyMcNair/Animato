import React from "react";
import { Composition } from "remotion";
import { RotatingCube } from "./shots/RotatingCube";
import { BatBombShort, BATBOMB_FRAMES } from "./videos/batbomb/BatBomb";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { ViennaShort, VIENNA_FRAMES } from "./videos/vienna/Vienna";
import { SurgeryShort, SURGERY_FRAMES } from "./videos/surgery/Surgery";
import { SpeedyShort, SPEEDY_FRAMES } from "./videos/speedy/Speedy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RotatingCube"
        component={RotatingCube}
        durationInFrames={90}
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
