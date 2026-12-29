// 3D Lighting Presets matching ref/ and Universal Visual Rules 💡☀️
// Lifted lavender shadows (uShadeLift >= 0.16) and warm golden key sunlight (intensity 5.5+)

import * as THREE from "three";

export type LightSetup = {
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  pointPos?: [number, number, number];
  pointColor?: string;
  pointIntensity?: number;
};

export const LIGHTS: Record<string, LightSetup> = {
  hangar: {
    sunPos: [4.0, 7.5, 4.0],
    sunColor: "#fff4e0",
    sunIntensity: 4.8,
    hemiSky: "#dce8f5",
    hemiGround: "#9b8ea9",
    hemiIntensity: 1.2,
    pointPos: [0, 4.2, 0],
    pointColor: "#ffe5b4",
    pointIntensity: 2.2,
  },
  daylight: {
    sunPos: [5.0, 9.0, 5.0],
    sunColor: "#fffbf0",
    sunIntensity: 5.5,
    hemiSky: "#e3f0ff",
    hemiGround: "#958ca8",
    hemiIntensity: 1.4,
  },
  daylight_golden: {
    sunPos: [6.0, 6.0, 4.0],
    sunColor: "#ffe6b8",
    sunIntensity: 6.2,
    hemiSky: "#ffd2a8",
    hemiGround: "#8f79a3",
    hemiIntensity: 1.5,
  },
  warroom: {
    sunPos: [-2.0, 6.0, 3.0],
    sunColor: "#fff0d6",
    sunIntensity: 4.2,
    hemiSky: "#cbd4e2",
    hemiGround: "#706380",
    hemiIntensity: 1.1,
    pointPos: [0, 3.2, 0],
    pointColor: "#ffe8be",
    pointIntensity: 3.5,
  },
  welding: {
    sunPos: [3.0, 6.0, 3.0],
    sunColor: "#f0f4ff",
    sunIntensity: 3.2,
    hemiSky: "#cfdce8",
    hemiGround: "#7b708d",
    hemiIntensity: 1.0,
    pointPos: [0.4, 1.45, -0.6],
    pointColor: "#80d0ff",
    pointIntensity: 6.0,
  },
  storm: {
    sunPos: [-4.0, 5.0, 2.0],
    sunColor: "#b0c4de",
    sunIntensity: 2.8,
    hemiSky: "#708090",
    hemiGround: "#483d8b",
    hemiIntensity: 1.2,
  },
  bunker: {
    sunPos: [0, 5.0, 1.0],
    sunColor: "#ffd699",
    sunIntensity: 3.5,
    hemiSky: "#b0a090",
    hemiGround: "#5a4d66",
    hemiIntensity: 1.0,
    pointPos: [0, 2.8, 0],
    pointColor: "#ffaa44",
    pointIntensity: 4.0,
  },
  warm_macro: {
    sunPos: [1.5, 4.0, 2.0],
    sunColor: "#fff2db",
    sunIntensity: 5.0,
    hemiSky: "#e8effa",
    hemiGround: "#8b7e9b",
    hemiIntensity: 1.3,
  },
  hospital: {
    sunPos: [6.0, 8.0, 4.0],
    sunColor: "#ffffff",
    sunIntensity: 5.2,
    hemiSky: "#eef6ff",
    hemiGround: "#b0a4be",
    hemiIntensity: 1.6,
  },
  medical: {
    sunPos: [0, 6.0, 4.0],
    sunColor: "#e6f2ff",
    sunIntensity: 4.0,
    hemiSky: "#7ab4e8",
    hemiGround: "#5d4e72",
    hemiIntensity: 1.2,
    pointPos: [0, 1.5, -0.2],
    pointColor: "#ff3344",
    pointIntensity: 4.5,
  },
  underwater: {
    sunPos: [0, 8.0, -1.0],
    sunColor: "#5ce1e6",
    sunIntensity: 4.0,
    hemiSky: "#1a6080",
    hemiGround: "#0b2636",
    hemiIntensity: 2.0,
  },
};

export function applyLights(
  scene: THREE.Scene,
  lightKey: string,
  dirLight: THREE.DirectionalLight,
  hemiLight: THREE.HemisphereLight,
  pointLight?: THREE.PointLight
) {
  const cfg = LIGHTS[lightKey] || LIGHTS.daylight;

  dirLight.position.set(...cfg.sunPos);
  dirLight.color.set(cfg.sunColor);
  dirLight.intensity = cfg.sunIntensity;

  hemiLight.color.set(cfg.hemiSky);
  hemiLight.groundColor.set(cfg.hemiGround);
  hemiLight.intensity = cfg.hemiIntensity;

  if (pointLight) {
    if (cfg.pointPos && cfg.pointColor && cfg.pointIntensity) {
      pointLight.visible = true;
      pointLight.position.set(...cfg.pointPos);
      pointLight.color.set(cfg.pointColor);
      pointLight.intensity = cfg.pointIntensity;
    } else {
      pointLight.visible = false;
    }
  }
}
