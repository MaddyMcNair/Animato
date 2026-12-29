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
  | "moon_golden_morning"
  | "moon_candlelit"
  | "moon_violet_lunar"
  | "moon_bright_day"
  | "moon_night_blue"
  | "moon_ocean_dusk"
  | "moon_lamp_dusk",
  LightPreset
> = {
  // S1-S2: Warm Golden Sunrise
  moon_golden_morning: {
    az: 62,
    el: 36,
    lit: [1.7, 1.48, 1.15],
    shade: [0.38, 0.42, 0.58],
    lift: [0.18, 0.19, 0.26],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.22,
    charTint: [1.08, 0.98, 0.92],
    charShade: 0.68,
    charGrad: 0.25,
    bodyGrad: 0.22,
    sideTint: [0.82, 0.86, 1.12],
    blob: [0.12, 0.1, 0.16],
    actorShadow: true,
    top: "#e8946e",
    hor: "#fce2ba",
    skyCurve: [1.2, 1.0, 1.0],
    fog: "#fbe4c8",
    fogNear: 28,
    fogFar: 90,
    sunDisc: "#fff4d4",
    sunCol: "#ffdca4",
    sunI: 4.8,
    sky: "#fce2ba",
    ground: "#423854",
    hemiI: 0.8,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S3: Cozy Candlelight Desk
  moon_candlelit: {
    az: 110,
    el: 28,
    lit: [1.85, 1.35, 0.8],
    shade: [0.24, 0.28, 0.45],
    lift: [0.14, 0.16, 0.26],
    lambert: 0.38,
    sideK: 0.9,
    term: 0.25,
    charTint: [1.15, 0.96, 0.8],
    charShade: 0.62,
    charGrad: 0.3,
    bodyGrad: 0.26,
    sideTint: [0.7, 0.78, 1.05],
    blob: [0.1, 0.08, 0.14],
    actorShadow: true,
    top: "#141c34",
    hor: "#1e2a4a",
    skyCurve: [1.1, 1.0, 1.2],
    fog: "#16203a",
    fogNear: 20,
    fogFar: 75,
    sunDisc: "#ffcc77",
    sunCol: "#ffa533",
    sunI: 4.2,
    sky: "#243254",
    ground: "#1a1824",
    hemiI: 0.65,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S4: Vivid Violet Moon Landscape
  moon_violet_lunar: {
    az: 45,
    el: 52,
    lit: [1.45, 1.25, 1.75],
    shade: [0.35, 0.18, 0.48],
    lift: [0.22, 0.14, 0.32],
    lambert: 0.4,
    sideK: 0.95,
    term: 0.28,
    charTint: [1.12, 1.05, 1.25],
    charShade: 0.64,
    charGrad: 0.28,
    bodyGrad: 0.24,
    sideTint: [1.15, 0.85, 1.35],
    blob: [0.14, 0.06, 0.2],
    actorShadow: true,
    top: "#0f051c",
    hor: "#281242",
    skyCurve: [1.0, 1.1, 1.3],
    fog: "#240e3a",
    fogNear: 25,
    fogFar: 85,
    sunDisc: "#e6c8ff",
    sunCol: "#d4a4ff",
    sunI: 4.5,
    sky: "#3a1a62",
    ground: "#22102e",
    hemiI: 0.75,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S5 & S9: High Golden Noon Daylight
  moon_bright_day: {
    az: 75,
    el: 62,
    lit: [1.8, 1.68, 1.4],
    shade: [0.42, 0.45, 0.58],
    lift: [0.2, 0.22, 0.28],
    lambert: 0.35,
    sideK: 0.8,
    term: 0.2,
    charTint: [1.02, 1.0, 0.98],
    charShade: 0.72,
    charGrad: 0.22,
    bodyGrad: 0.2,
    sideTint: [0.85, 0.9, 1.08],
    blob: [0.12, 0.12, 0.15],
    actorShadow: true,
    top: "#4a9ce2",
    hor: "#b4d8f8",
    skyCurve: [1.0, 1.0, 1.0],
    fog: "#cce4fa",
    fogNear: 32,
    fogFar: 105,
    sunDisc: "#fffbee",
    sunCol: "#fff4d4",
    sunI: 5.2,
    sky: "#b4d8f8",
    ground: "#4a423a",
    hemiI: 0.85,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S6: Deep Night Blue Newsroom
  moon_night_blue: {
    az: 180,
    el: 22,
    lit: [0.75, 0.95, 1.45],
    shade: [0.18, 0.22, 0.38],
    lift: [0.12, 0.14, 0.24],
    lambert: 0.42,
    sideK: 0.92,
    term: 0.26,
    charTint: [0.88, 0.95, 1.15],
    charShade: 0.58,
    charGrad: 0.32,
    bodyGrad: 0.28,
    sideTint: [0.65, 0.85, 1.25],
    blob: [0.08, 0.08, 0.16],
    actorShadow: true,
    top: "#080c18",
    hor: "#101828",
    skyCurve: [1.0, 1.0, 1.2],
    fog: "#0c1424",
    fogNear: 18,
    fogFar: 65,
    sunDisc: "#88ccff",
    sunCol: "#66aaff",
    sunI: 3.2,
    sky: "#18223c",
    ground: "#10121a",
    hemiI: 0.55,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S7: Ocean Sunset to Dawn Split
  moon_ocean_dusk: {
    az: 240,
    el: 20,
    lit: [1.9, 1.25, 0.75],
    shade: [0.32, 0.34, 0.52],
    lift: [0.16, 0.18, 0.26],
    lambert: 0.36,
    sideK: 0.88,
    term: 0.24,
    charTint: [1.14, 0.96, 0.84],
    charShade: 0.65,
    charGrad: 0.26,
    bodyGrad: 0.24,
    sideTint: [0.75, 0.82, 1.12],
    blob: [0.11, 0.09, 0.15],
    actorShadow: true,
    top: "#ff7040",
    hor: "#ffc280",
    skyCurve: [1.2, 1.0, 0.9],
    fog: "#ffa868",
    fogNear: 25,
    fogFar: 85,
    sunDisc: "#ffecb8",
    sunCol: "#ff9944",
    sunI: 4.8,
    sky: "#ffc280",
    ground: "#283454",
    hemiI: 0.75,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S8 & S10: Warm Lamp Dusk Interior
  moon_lamp_dusk: {
    az: 95,
    el: 32,
    lit: [1.92, 1.42, 0.85],
    shade: [0.32, 0.24, 0.42],
    lift: [0.16, 0.14, 0.24],
    lambert: 0.36,
    sideK: 0.88,
    term: 0.24,
    charTint: [1.16, 0.98, 0.84],
    charShade: 0.65,
    charGrad: 0.28,
    bodyGrad: 0.25,
    sideTint: [0.82, 0.72, 1.08],
    blob: [0.12, 0.08, 0.16],
    actorShadow: true,
    top: "#2a1828",
    hor: "#5a3248",
    skyCurve: [1.1, 1.0, 1.1],
    fog: "#3c2236",
    fogNear: 22,
    fogFar: 80,
    sunDisc: "#ffcc66",
    sunCol: "#ffaa33",
    sunI: 4.6,
    sky: "#5a3248",
    ground: "#221624",
    hemiI: 0.7,
    bias: -0.0003,
    normalBias: 0.02,
  },
};

export const applyLights = (
  scene: THREE.Scene,
  key: keyof typeof LIGHTS,
  dirLight: THREE.DirectionalLight,
  hemiLight: THREE.HemisphereLight
) => {
  const p = LIGHTS[key];
  const theta = (p.az * Math.PI) / 180;
  const phi = ((90 - p.el) * Math.PI) / 180;
  const dist = 60;

  dirLight.position.set(
    dist * Math.sin(phi) * Math.cos(theta),
    dist * Math.cos(phi),
    dist * Math.sin(phi) * Math.sin(theta)
  );
  dirLight.color.set(p.sunCol);
  dirLight.intensity = p.sunI;

  hemiLight.color.set(p.sky);
  hemiLight.groundColor.set(p.ground);
  hemiLight.intensity = p.hemiI;

  scene.background = new THREE.Color(p.hor);
  scene.fog = new THREE.Fog(p.fog, p.fogNear, p.fogFar);
};
