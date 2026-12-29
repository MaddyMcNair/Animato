import * as THREE from "three";

type C3 = [number, number, number];

export type LightPreset = {
  az: number;
  el: number;
  lit: C3;
  shade: C3;
  lift: C3;
  lambert: number;
  sideK: number;
  term: number;
  charTint: C3;
  charShade: number;
  charGrad: number;
  bodyGrad: number;
  sideTint: C3;
  blob: C3;
  actorShadow: boolean;
  top: string;
  hor: string;
  skyCurve: C3;
  fog: string;
  fogNear: number;
  fogFar: number;
  sunDisc: string;
  sunCol: string;
  sunI: number;
  sky: string;
  ground: string;
  hemiI: number;
  bias: number;
  normalBias: number;
};

export const LIGHTS: Record<
  "stink_gold_green" | "stink_night_blue" | "stink_amber" | "stink_daylight" | "stink_dusk",
  LightPreset
> = {
  // S1-S7: Warm sepia gold with foul lime-green haze
  stink_gold_green: {
    az: 65,
    el: 42,
    lit: [1.6, 1.45, 1.05],
    shade: [0.42, 0.48, 0.38],
    lift: [0.18, 0.22, 0.16], // Lifted sickly greenish shadow
    lambert: 0.35,
    sideK: 0.85,
    term: 0.22,
    charTint: [1.0, 0.98, 0.88],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.22,
    sideTint: [0.82, 0.92, 0.78],
    blob: [0.45, 0.48, 0.38],
    actorShadow: false,
    top: "#6e8048",
    hor: "#d4db88",
    skyCurve: [0.05, 0.55, 0.8],
    fog: "#cfd68f",
    fogNear: 35,
    fogFar: 280,
    sunDisc: "#fff3a8",
    sunCol: "#ffdf85",
    sunI: 3.4,
    sky: "#d8e0a8",
    ground: "#736b4e",
    hemiI: 0.6,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S8: Victorian Night Blue with warm gaslight lanterns
  stink_night_blue: {
    az: 15,
    el: 30,
    lit: [0.8, 0.95, 1.4],
    shade: [0.18, 0.22, 0.42],
    lift: [0.15, 0.18, 0.32],
    lambert: 0.32,
    sideK: 0.82,
    term: 0.18,
    charTint: [0.88, 0.92, 1.0],
    charShade: 0.84,
    charGrad: 0.12,
    bodyGrad: 0.25,
    sideTint: [0.65, 0.72, 0.95],
    blob: [0.2, 0.22, 0.38],
    actorShadow: true,
    top: "#12182b",
    hor: "#253457",
    skyCurve: [0.05, 0.45, 0.75],
    fog: "#1c253d",
    fogNear: 25,
    fogFar: 220,
    sunDisc: "#8ea4d8",
    sunCol: "#b0c6ff",
    sunI: 1.8,
    sky: "#2d3e66",
    ground: "#181e2e",
    hemiI: 0.45,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S9-S10: Warm amber parliamentary orator & brick cathedral
  stink_amber: {
    az: 50,
    el: 38,
    lit: [1.7, 1.25, 0.7],
    shade: [0.28, 0.24, 0.38],
    lift: [0.16, 0.14, 0.22],
    lambert: 0.36,
    sideK: 0.84,
    term: 0.2,
    charTint: [1.0, 0.92, 0.82],
    charShade: 0.86,
    charGrad: 0.09,
    bodyGrad: 0.22,
    sideTint: [0.85, 0.82, 0.95],
    blob: [0.55, 0.45, 0.52],
    actorShadow: false,
    top: "#4a3c63",
    hor: "#ffaf54",
    skyCurve: [0.05, 0.5, 0.85],
    fog: "#f4a259",
    fogNear: 35,
    fogFar: 300,
    sunDisc: "#ffe0a8",
    sunCol: "#ffb454",
    sunI: 3.8,
    sky: "#e8a478",
    ground: "#6b4a3a",
    hemiI: 0.55,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S11: Crisp bright morning daylight for the Doctor
  stink_daylight: {
    az: 75,
    el: 52,
    lit: [1.65, 1.58, 1.45],
    shade: [0.35, 0.38, 0.48],
    lift: [0.16, 0.18, 0.24],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.2,
    charTint: [1.0, 0.96, 0.94],
    charShade: 0.88,
    charGrad: 0.07,
    bodyGrad: 0.2,
    sideTint: [0.88, 0.92, 0.98],
    blob: [0.55, 0.55, 0.65],
    actorShadow: false,
    top: "#387cd8",
    hor: "#b4d4f4",
    skyCurve: [0.0, 0.5, 0.65],
    fog: "#b8d8f8",
    fogNear: 40,
    fogFar: 350,
    sunDisc: "#ffffff",
    sunCol: "#fff7e6",
    sunI: 3.5,
    sky: "#d6ebff",
    ground: "#8c7e6d",
    hemiI: 0.6,
    bias: -0.00025,
    normalBias: 0.015,
  },

  // S12: Saturated crimson-gold sunset / dusk finale
  stink_dusk: {
    az: 10,
    el: 14,
    lit: [1.65, 0.85, 0.4],
    shade: [0.25, 0.2, 0.36],
    lift: [0.16, 0.15, 0.26],
    lambert: 0.36,
    sideK: 0.82,
    term: 0.15,
    charTint: [1.0, 0.82, 0.68],
    charShade: 0.86,
    charGrad: 0.1,
    bodyGrad: 0.24,
    sideTint: [0.85, 0.78, 0.95],
    blob: [0.65, 0.58, 0.72],
    actorShadow: true,
    top: "#5e3e68",
    hor: "#ff7b47",
    skyCurve: [0.05, 0.55, 0.95],
    fog: "#e07255",
    fogNear: 35,
    fogFar: 320,
    sunDisc: "#ffad78",
    sunCol: "#ff8246",
    sunI: 4.8,
    sky: "#d8858e",
    ground: "#5c3d42",
    hemiI: 0.5,
    bias: -0.0004,
    normalBias: 0.025,
  },
};
