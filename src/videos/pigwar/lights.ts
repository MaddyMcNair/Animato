// Lighting & atmospheric palettes for The Pig War of 1859 🥔🐖⚔️
// Visual tone: Follows story progression:
// - Warm golden hour for setup (S1, S3, S4, S5)
// - Deep night blue for the two explanation scenes (S2, S12)
// - High-contrast amber/navy for military escalation (S6, S7, S8, S9, S10, S11, S16)
// - Warm mahogany lanterns for diplomatic interiors (S13, S14, S15, S18, S19)
// - Rich golden sunset for the peaceful finale (S17, S20)
// Invariants enforced: lifted shadows (never pitch black), clear ink outline separation.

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

export type LightName =
  | "warm_gold"
  | "night_blue"
  | "warm_day"
  | "timelapse"
  | "misty_dawn"
  | "amber_escalation"
  | "stateroom"
  | "imperial_court"
  | "warm_sunset";

export const LIGHTS: Record<LightName, LightPreset> = {
  warm_gold: {
    az: 45,
    el: 25,
    lit: [2.1, 1.95, 1.7],
    shade: [0.90, 0.52, 0.96],
    lift: [0.30, 0.17, 0.34],
    lambert: 0.38,
    sideK: 0.85,
    term: 0.22,
    charTint: [1.05, 0.98, 0.92],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.2,
    sideTint: [0.92, 0.88, 1.0],
    blob: [0.25, 0.2, 0.35],
    actorShadow: true,
    top: "#e8924a",
    hor: "#fce2ba",
    skyCurve: [0.3, 0.55, 0.85],
    fog: "#fbe4c8",
    fogNear: 6.0,
    fogFar: 20.0,
    sunDisc: "#ffeedd",
    sunCol: "#ffd088",
    sunI: 6.2,
    sky: "#ffe4b8",
    ground: "#584260",
    hemiI: 1.8,
    bias: -0.0003,
    normalBias: 0.02,
  },

  night_blue: {
    az: 180,
    el: 50,
    lit: [0.85, 1.2, 1.85],
    shade: [0.4, 0.45, 0.75],
    lift: [0.22, 0.24, 0.36],
    lambert: 0.28,
    sideK: 0.9,
    term: 0.18,
    charTint: [0.88, 0.95, 1.1],
    charShade: 0.82,
    charGrad: 0.12,
    bodyGrad: 0.25,
    sideTint: [0.75, 0.85, 1.15],
    blob: [0.12, 0.14, 0.26],
    actorShadow: true,
    top: "#060a16",
    hor: "#141e3a",
    skyCurve: [0.1, 0.3, 0.6],
    fog: "#101830",
    fogNear: 4.5,
    fogFar: 16.0,
    sunDisc: "#88ccff",
    sunCol: "#55aaff",
    sunI: 3.8,
    sky: "#284478",
    ground: "#121828",
    hemiI: 1.5,
    bias: -0.0003,
    normalBias: 0.02,
  },

  warm_day: {
    az: 35,
    el: 45,
    lit: [2.0, 1.95, 1.85],
    shade: [0.90, 0.55, 0.96],
    lift: [0.28, 0.16, 0.32],
    lambert: 0.35,
    sideK: 0.82,
    term: 0.2,
    charTint: [1.02, 0.98, 0.95],
    charShade: 0.9,
    charGrad: 0.06,
    bodyGrad: 0.18,
    sideTint: [0.95, 0.92, 1.0],
    blob: [0.22, 0.2, 0.32],
    actorShadow: true,
    top: "#4a9ce2",
    hor: "#e6f4fd",
    skyCurve: [0.25, 0.55, 0.85],
    fog: "#e4f2fa",
    fogNear: 8.0,
    fogFar: 24.0,
    sunDisc: "#fffaf0",
    sunCol: "#fff2d6",
    sunI: 5.8,
    sky: "#dbeffd",
    ground: "#481650",
    hemiI: 1.9,
    bias: -0.0003,
    normalBias: 0.02,
  },

  timelapse: {
    az: 80,
    el: 30,
    lit: [2.15, 1.85, 1.6],
    shade: [0.88, 0.52, 0.94],
    lift: [0.28, 0.16, 0.32],
    lambert: 0.36,
    sideK: 0.85,
    term: 0.22,
    charTint: [1.04, 0.96, 0.9],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.2,
    sideTint: [0.94, 0.88, 1.0],
    blob: [0.24, 0.2, 0.34],
    actorShadow: true,
    top: "#d8763a",
    hor: "#fae0b8",
    skyCurve: [0.28, 0.52, 0.82],
    fog: "#f8dec0",
    fogNear: 6.0,
    fogFar: 20.0,
    sunDisc: "#ffe8cc",
    sunCol: "#ffaa66",
    sunI: 6.0,
    sky: "#fed2a4",
    ground: "#6a5240",
    hemiI: 1.8,
    bias: -0.0003,
    normalBias: 0.02,
  },

  misty_dawn: {
    az: 60,
    el: 18,
    lit: [1.85, 1.8, 1.9],
    shade: [0.75, 0.78, 0.9],
    lift: [0.28, 0.28, 0.36],
    lambert: 0.32,
    sideK: 0.88,
    term: 0.2,
    charTint: [0.98, 0.96, 1.02],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.18,
    sideTint: [0.88, 0.9, 1.02],
    blob: [0.2, 0.2, 0.32],
    actorShadow: true,
    top: "#8a98cc",
    hor: "#e6e8f4",
    skyCurve: [0.22, 0.5, 0.8],
    fog: "#dce0f0",
    fogNear: 5.0,
    fogFar: 18.0,
    sunDisc: "#ffe6cc",
    sunCol: "#ffb888",
    sunI: 4.8,
    sky: "#d8e0f5",
    ground: "#4a3c58",
    hemiI: 1.6,
    bias: -0.0003,
    normalBias: 0.02,
  },

  amber_escalation: {
    az: 215,
    el: 30,
    lit: [2.25, 1.75, 1.35],
    shade: [0.85, 0.50, 0.94],
    lift: [0.28, 0.16, 0.32],
    lambert: 0.4,
    sideK: 0.88,
    term: 0.24,
    charTint: [1.08, 0.95, 0.88],
    charShade: 0.85,
    charGrad: 0.1,
    bodyGrad: 0.22,
    sideTint: [0.85, 0.88, 1.05],
    blob: [0.22, 0.2, 0.36],
    actorShadow: true,
    top: "#c4582e",
    hor: "#f6cca0",
    skyCurve: [0.26, 0.5, 0.82],
    fog: "#f4caa0",
    fogNear: 7.0,
    fogFar: 22.0,
    sunDisc: "#ffcc88",
    sunCol: "#ff9944",
    sunI: 6.6,
    sky: "#f8b878",
    ground: "#56385a",
    hemiI: 1.8,
    bias: -0.0003,
    normalBias: 0.02,
  },

  stateroom: {
    az: 40,
    el: 45,
    lit: [2.05, 1.95, 1.8],
    shade: [0.88, 0.52, 0.95],
    lift: [0.28, 0.16, 0.32],
    lambert: 0.35,
    sideK: 0.84,
    term: 0.2,
    charTint: [1.02, 0.98, 0.95],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.2,
    sideTint: [0.92, 0.9, 1.0],
    blob: [0.24, 0.2, 0.32],
    actorShadow: true,
    top: "#4a9ce2",
    hor: "#e6f4fd",
    skyCurve: [0.22, 0.5, 0.8],
    fog: "#e4f2fa",
    fogNear: 8.0,
    fogFar: 25.0,
    sunDisc: "#fffaf0",
    sunCol: "#fff2d6",
    sunI: 5.8,
    sky: "#dbeffd",
    ground: "#52365a",
    hemiI: 2.0,
    bias: -0.0003,
    normalBias: 0.02,
  },

  imperial_court: {
    az: 42,
    el: 45,
    lit: [2.1, 1.95, 1.8],
    shade: [0.88, 0.52, 0.95],
    lift: [0.28, 0.16, 0.32],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.22,
    charTint: [1.04, 0.98, 0.94],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.2,
    sideTint: [0.92, 0.9, 1.0],
    blob: [0.25, 0.22, 0.34],
    actorShadow: true,
    top: "#4a9ce2",
    hor: "#e6f4fd",
    skyCurve: [0.22, 0.5, 0.8],
    fog: "#e4f2fa",
    fogNear: 8.0,
    fogFar: 25.0,
    sunDisc: "#fffaf0",
    sunCol: "#fff2d6",
    sunI: 5.8,
    sky: "#dbeffd",
    ground: "#52365a",
    hemiI: 2.0,
    bias: -0.0003,
    normalBias: 0.02,
  },

  warm_sunset: {
    az: 275,
    el: 12,
    lit: [2.35, 1.65, 1.35],
    shade: [0.85, 0.48, 0.95],
    lift: [0.30, 0.17, 0.34],
    lambert: 0.42,
    sideK: 0.9,
    term: 0.25,
    charTint: [1.12, 0.94, 0.88],
    charShade: 0.85,
    charGrad: 0.12,
    bodyGrad: 0.24,
    sideTint: [0.88, 0.85, 1.08],
    blob: [0.26, 0.2, 0.38],
    actorShadow: true,
    top: "#b43a28",
    hor: "#ffa668",
    skyCurve: [0.28, 0.54, 0.84],
    fog: "#f29864",
    fogNear: 6.0,
    fogFar: 20.0,
    sunDisc: "#fff0d0",
    sunCol: "#ff6a28",
    sunI: 7.2,
    sky: "#ea7842",
    ground: "#543a58",
    hemiI: 1.9,
    bias: -0.0003,
    normalBias: 0.02,
  },
};
