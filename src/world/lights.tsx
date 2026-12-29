import React from "react";

export interface WorldLightsProps {
  keyPosition?: [number, number, number];
  keyIntensity?: number;
  keyColor?: string;
  castShadow?: boolean;
  shadowMapSize?: number;
  shadowBias?: number;
  shadowNormalBias?: number;
  hemiSkyColor?: string;
  hemiGroundColor?: string;
  hemiIntensity?: number;
  fillPosition?: [number, number, number];
  fillIntensity?: number;
  fillColor?: string;
}

export const DEFAULT_WORLD_LIGHTS = {
  key: {
    position: [4, 7, 5] as [number, number, number],
    intensity: 1.45,
    color: "#ffe2ea",
  },
  hemi: {
    skyColor: "#ffe2ea",
    groundColor: "#481650",
    intensity: 0.60,
  },
  fill: {
    position: [-4, 2, -2] as [number, number, number],
    intensity: 0.50,
    color: "#52185c",
  },
};

/**
 * WorldLights component providing the stylized warm golden key lighting
 * paired with cool blue/purple ambient shadows and fill.
 *
 * Directorial lighting specification:
 * - Directional warm golden key light: position [4, 7, 5], intensity 1.6, color #ffd699, castShadow
 * - Hemisphere light: skyColor #ffd699, groundColor #383460, intensity 0.55
 * - Directional cool purple/blue shadow fill: position [-4, 2, -2], intensity 0.4, color #4a4488
 */
export const WorldLights: React.FC<WorldLightsProps> = ({
  keyPosition = DEFAULT_WORLD_LIGHTS.key.position,
  keyIntensity = DEFAULT_WORLD_LIGHTS.key.intensity,
  keyColor = DEFAULT_WORLD_LIGHTS.key.color,
  castShadow = true,
  shadowMapSize = 2048,
  shadowBias = -0.0004,
  shadowNormalBias = 0.02,
  hemiSkyColor = DEFAULT_WORLD_LIGHTS.hemi.skyColor,
  hemiGroundColor = DEFAULT_WORLD_LIGHTS.hemi.groundColor,
  hemiIntensity = DEFAULT_WORLD_LIGHTS.hemi.intensity,
  fillPosition = DEFAULT_WORLD_LIGHTS.fill.position,
  fillIntensity = DEFAULT_WORLD_LIGHTS.fill.intensity,
  fillColor = DEFAULT_WORLD_LIGHTS.fill.color,
}) => {
  return (
    <group name="world-lights">
      {/* 1. Directional Warm Golden Key Light (Primary Shadow Caster) */}
      <directionalLight
        name="key-light"
        position={keyPosition}
        intensity={keyIntensity}
        color={keyColor}
        castShadow={castShadow}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={shadowBias}
        shadow-normalBias={shadowNormalBias}
      />

      {/* 2. Hemisphere Light (Golden Sky / Cool Purple Ground Ambient) */}
      <hemisphereLight
        name="hemi-light"
        color={hemiSkyColor}
        groundColor={hemiGroundColor}
        intensity={hemiIntensity}
      />

      {/* 3. Directional Cool Purple/Blue Shadow Fill (Opposite Key Light) */}
      <directionalLight
        name="shadow-fill"
        position={fillPosition}
        intensity={fillIntensity}
        color={fillColor}
        castShadow={false}
      />
    </group>
  );
};
