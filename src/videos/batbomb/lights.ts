// Lighting and atmospheric palettes for Project X-Ray: The Bat Bomb 🦇💥
// Visual tone: Warm low sun against cool purple-blue shadows
// (Shadows are NEVER black, green is NEVER the main color).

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
  | "oval_office"
  | "desert_sunset"
  | "attic_night"
  | "candlelight"
  | "oval_stamp"
  | "desert_road"
  | "lab_chill"
  | "sky_drop"
  | "sky_night"
  | "base_day"
  | "base_sunset"
  | "base_fire";

export const LIGHTS: Record<LightName, LightPreset> = {
  // S1: White House Oval Office - dignified warm chandelier & desk lamp with rich purple-indigo room tone
  oval_office: {
    az: 50,
    el: 45,
    lit: [1.60, 1.45, 1.25],
    shade: [0.42, 0.38, 0.58], // purple-blue shadow
    lift: [0.12, 0.09, 0.18],
    lambert: 0.42,
    sideK: 0.86,
    term: 0.20,
    charTint: [1.04, 0.98, 0.92],
    charShade: 0.88,
    charGrad: 0.06,
    bodyGrad: 0.18,
    sideTint: [0.88, 0.82, 0.98],
    blob: [0.48, 0.42, 0.58],
    actorShadow: false,
    top: "#382952",
    hor: "#9370b5",
    skyCurve: [0.0, 0.4, 0.7],
    fog: "#241834",
    fogNear: 18,
    fogFar: 55,
    sunDisc: "#ffe8c6",
    sunCol: "#fff0da",
    sunI: 3.4,
    sky: "#e0d0f5",
    ground: "#422840",
    hemiI: 0.65,
    bias: -0.0003,
    normalBias: 0.015,
  },

  // S2: Carlsbad Caverns sunset - warm low sun, sandstone red-purple cliffs, purple-blue sky
  desert_sunset: {
    az: 225,
    el: 16,
    lit: [1.80, 1.20, 0.70],
    shade: [0.45, 0.35, 0.65], // deep cool purple shadow
    lift: [0.14, 0.08, 0.22],
    lambert: 0.40,
    sideK: 0.92,
    term: 0.18,
    charTint: [1.10, 0.92, 0.76],
    charShade: 0.86,
    charGrad: 0.09,
    bodyGrad: 0.24,
    sideTint: [0.82, 0.75, 0.98],
    blob: [0.55, 0.40, 0.65],
    actorShadow: true,
    top: "#2a1c4a",
    hor: "#e27862",
    skyCurve: [0.05, 0.55, 0.95],
    fog: "#321d42",
    fogNear: 14,
    fogFar: 50,
    sunDisc: "#ff9352",
    sunCol: "#ffaa66",
    sunI: 4.8,
    sky: "#e89278",
    ground: "#45244a",
    hemiI: 0.60,
    bias: -0.0005,
    normalBias: 0.025,
  },

  // S3: Cozy wooden attic - cool moonlight through dormer, purple night ambience
  attic_night: {
    az: 35,
    el: 30,
    lit: [1.15, 1.22, 1.55], // cool moon key
    shade: [0.38, 0.32, 0.56], // purple shadow
    lift: [0.10, 0.07, 0.18],
    lambert: 0.38,
    sideK: 0.82,
    term: 0.16,
    charTint: [0.96, 0.98, 1.05],
    charShade: 0.84,
    charGrad: 0.08,
    bodyGrad: 0.20,
    sideTint: [0.85, 0.78, 0.98],
    blob: [0.42, 0.36, 0.55],
    actorShadow: false,
    top: "#181432",
    hor: "#433b68",
    skyCurve: [0.0, 0.5, 0.8],
    fog: "#1c142c",
    fogNear: 10,
    fogFar: 35,
    sunDisc: "#cce0ff",
    sunCol: "#b8d2ff",
    sunI: 2.8,
    sky: "#6b6299",
    ground: "#2e213b",
    hemiI: 0.55,
    bias: -0.0003,
    normalBias: 0.02,
  },

  // S4: Letter-writing desk - intimate warm candlelight against deep purple room
  candlelight: {
    az: 15,
    el: 25,
    lit: [1.85, 1.25, 0.60], // golden candle
    shade: [0.36, 0.30, 0.52], // purple shadow
    lift: [0.12, 0.08, 0.18],
    lambert: 0.45,
    sideK: 0.85,
    term: 0.15,
    charTint: [1.12, 0.90, 0.72],
    charShade: 0.88,
    charGrad: 0.10,
    bodyGrad: 0.25,
    sideTint: [0.80, 0.72, 0.95],
    blob: [0.50, 0.38, 0.58],
    actorShadow: true,
    top: "#201430",
    hor: "#62385c",
    skyCurve: [0.0, 0.4, 0.8],
    fog: "#1c1129",
    fogNear: 8,
    fogFar: 28,
    sunDisc: "#ffb454",
    sunCol: "#ff9f40",
    sunI: 4.2,
    sky: "#784b6f",
    ground: "#351e36",
    hemiI: 0.50,
    bias: -0.0004,
    normalBias: 0.02,
  },

  // S5: Oval office desk & stamp - focused warm desk glow
  oval_stamp: {
    az: 45,
    el: 55,
    lit: [1.65, 1.48, 1.25],
    shade: [0.42, 0.36, 0.56],
    lift: [0.10, 0.08, 0.16],
    lambert: 0.42,
    sideK: 0.88,
    term: 0.20,
    charTint: [1.05, 0.96, 0.90],
    charShade: 0.86,
    charGrad: 0.07,
    bodyGrad: 0.20,
    sideTint: [0.88, 0.80, 0.96],
    blob: [0.52, 0.42, 0.60],
    actorShadow: false,
    top: "#322248",
    hor: "#8c6ba8",
    skyCurve: [0.0, 0.45, 0.75],
    fog: "#221630",
    fogNear: 12,
    fogFar: 40,
    sunDisc: "#ffe5bc",
    sunCol: "#fff2dc",
    sunI: 3.5,
    sky: "#d8c4f0",
    ground: "#452643",
    hemiI: 0.65,
    bias: -0.0003,
    normalBias: 0.015,
  },

  // S6: Desert road crossing - warm desert golden highway, purple mountain backdrop
  desert_road: {
    az: 210,
    el: 22,
    lit: [1.75, 1.35, 0.85],
    shade: [0.46, 0.38, 0.64],
    lift: [0.14, 0.10, 0.20],
    lambert: 0.42,
    sideK: 0.90,
    term: 0.20,
    charTint: [1.08, 0.95, 0.82],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.22,
    sideTint: [0.84, 0.78, 0.96],
    blob: [0.56, 0.44, 0.66],
    actorShadow: true,
    top: "#281b44",
    hor: "#eb926b",
    skyCurve: [0.05, 0.5, 0.9],
    fog: "#342044",
    fogNear: 15,
    fogFar: 60,
    sunDisc: "#ffad6a",
    sunCol: "#ffbb77",
    sunI: 4.6,
    sky: "#f09d78",
    ground: "#4a2948",
    hemiI: 0.65,
    bias: -0.0005,
    normalBias: 0.022,
  },

  // S7: 1940s Lab & retro fridge - frosty cool interior with warm lamp accents
  lab_chill: {
    az: 30,
    el: 40,
    lit: [1.50, 1.48, 1.55],
    shade: [0.42, 0.38, 0.62], // frosty purple-blue
    lift: [0.12, 0.10, 0.20],
    lambert: 0.40,
    sideK: 0.85,
    term: 0.18,
    charTint: [1.00, 0.98, 1.04],
    charShade: 0.86,
    charGrad: 0.07,
    bodyGrad: 0.20,
    sideTint: [0.86, 0.82, 0.98],
    blob: [0.48, 0.42, 0.60],
    actorShadow: false,
    top: "#221c3c",
    hor: "#6a6096",
    skyCurve: [0.0, 0.4, 0.7],
    fog: "#1c1630",
    fogNear: 10,
    fogFar: 35,
    sunDisc: "#d5e8ff",
    sunCol: "#e4efff",
    sunI: 3.2,
    sky: "#9fa8d8",
    ground: "#302440",
    hemiI: 0.60,
    bias: -0.0003,
    normalBias: 0.015,
  },

  // S8: Sky bomb casing drop - purple-blue twilight sky, warm sun rim
  sky_drop: {
    az: 240,
    el: 25,
    lit: [1.70, 1.30, 0.88],
    shade: [0.48, 0.42, 0.70], // vibrant purple twilight
    lift: [0.16, 0.12, 0.24],
    lambert: 0.44,
    sideK: 0.92,
    term: 0.22,
    charTint: [1.08, 0.96, 0.85],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.22,
    sideTint: [0.86, 0.80, 0.98],
    blob: [0.55, 0.46, 0.70],
    actorShadow: false,
    top: "#1e1438",
    hor: "#db7b70",
    skyCurve: [0.05, 0.45, 0.90],
    fog: "#281b3c",
    fogNear: 25,
    fogFar: 80,
    sunDisc: "#ff995c",
    sunCol: "#ffab6e",
    sunI: 4.4,
    sky: "#e88c7c",
    ground: "#382042",
    hemiI: 0.70,
    bias: -0.0004,
    normalBias: 0.02,
  },

  // S9: Sky night over wooden house & attics - deep twilight purple with warm window fires
  sky_night: {
    az: 220,
    el: 18,
    lit: [1.60, 1.25, 0.90],
    shade: [0.44, 0.36, 0.66],
    lift: [0.15, 0.10, 0.22],
    lambert: 0.40,
    sideK: 0.90,
    term: 0.20,
    charTint: [1.06, 0.94, 0.86],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.22,
    sideTint: [0.84, 0.78, 0.98],
    blob: [0.52, 0.42, 0.66],
    actorShadow: false,
    top: "#181030",
    hor: "#b85c6c",
    skyCurve: [0.05, 0.45, 0.90],
    fog: "#241634",
    fogNear: 15,
    fogFar: 65,
    sunDisc: "#ff8c50",
    sunCol: "#ffa064",
    sunI: 4.0,
    sky: "#d26e7a",
    ground: "#321a3a",
    hemiI: 0.65,
    bias: -0.0004,
    normalBias: 0.02,
  },

  // S10: Base day - dusty New Mexico afternoon, warm golden sunlight, purple-indigo shadows
  base_day: {
    az: 215,
    el: 30,
    lit: [1.75, 1.40, 1.00],
    shade: [0.46, 0.38, 0.62],
    lift: [0.13, 0.09, 0.19],
    lambert: 0.42,
    sideK: 0.88,
    term: 0.22,
    charTint: [1.06, 0.96, 0.88],
    charShade: 0.88,
    charGrad: 0.07,
    bodyGrad: 0.20,
    sideTint: [0.86, 0.80, 0.98],
    blob: [0.54, 0.44, 0.64],
    actorShadow: true,
    top: "#261b42",
    hor: "#e6906a",
    skyCurve: [0.05, 0.50, 0.90],
    fog: "#301d40",
    fogNear: 18,
    fogFar: 65,
    sunDisc: "#ffb26e",
    sunCol: "#ffbe7a",
    sunI: 4.5,
    sky: "#eba078",
    ground: "#422644",
    hemiI: 0.68,
    bias: -0.0004,
    normalBias: 0.02,
  },

  // S11: Swarm escaping over base - sun sinking lower, richer violet shadows
  base_sunset: {
    az: 230,
    el: 15,
    lit: [1.85, 1.25, 0.72],
    shade: [0.48, 0.36, 0.68],
    lift: [0.16, 0.10, 0.24],
    lambert: 0.44,
    sideK: 0.94,
    term: 0.18,
    charTint: [1.10, 0.92, 0.78],
    charShade: 0.86,
    charGrad: 0.09,
    bodyGrad: 0.24,
    sideTint: [0.82, 0.75, 0.98],
    blob: [0.58, 0.42, 0.68],
    actorShadow: true,
    top: "#1c1236",
    hor: "#db6a5c",
    skyCurve: [0.05, 0.50, 0.95],
    fog: "#2c173c",
    fogNear: 14,
    fogFar: 55,
    sunDisc: "#ff8244",
    sunCol: "#ff9c58",
    sunI: 4.8,
    sky: "#e47c6a",
    ground: "#3a1c3e",
    hemiI: 0.62,
    bias: -0.0005,
    normalBias: 0.025,
  },

  // S12: Burning base climax - dramatic fiery amber key lights, vivid purple twilight sky, comic flame flicker
  base_fire: {
    az: 195,
    el: 18,
    lit: [2.05, 1.25, 0.55], // blazing fire amber
    shade: [0.50, 0.35, 0.72], // vibrant deep purple shadow
    lift: [0.18, 0.11, 0.26],
    lambert: 0.46,
    sideK: 0.96,
    term: 0.16,
    charTint: [1.15, 0.88, 0.70],
    charShade: 0.88,
    charGrad: 0.10,
    bodyGrad: 0.26,
    sideTint: [0.80, 0.72, 0.98],
    blob: [0.62, 0.42, 0.72],
    actorShadow: true,
    top: "#160e2c",
    hor: "#e65042",
    skyCurve: [0.05, 0.50, 0.95],
    fog: "#281236",
    fogNear: 12,
    fogFar: 50,
    sunDisc: "#ff6a2b",
    sunCol: "#ff8038",
    sunI: 5.2,
    sky: "#eb6248",
    ground: "#381636",
    hemiI: 0.65,
    bias: -0.0005,
    normalBias: 0.025,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<LightName, WorldLook> = {
  oval_office: {
    sky: { c: ["#d0c0ea", "#ab8cc4", "#7b5ca0", "#543b78", "#322152"], e: [0, 4, 10, 22, 45] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#f6edf8", mid: "#cbbce0", shade: "#8f7ca8" },
    bounce: [0.04, 0.02, 0.03],
    sat: 1.15,
  },
  desert_sunset: {
    sky: { c: ["#ffaa78", "#e6786c", "#b6587c", "#703e74", "#301d4a"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2b0", mid: "#e08882", shade: "#8e5684" },
    bounce: [0.06, 0.03, 0.04],
    sat: 1.20,
  },
  attic_night: {
    sky: { c: ["#524d78", "#3e3862", "#2e294e", "#201c3c", "#141128"], e: [0, 4, 10, 22, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#9aa0c8", mid: "#60648c", shade: "#3d3e60" },
    bounce: [0.02, 0.02, 0.04],
    sat: 1.10,
  },
  candlelight: {
    sky: { c: ["#7a4668", "#5e3254", "#452242", "#2f1632", "#1a0b20"], e: [0, 4, 10, 22, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#f0b490", mid: "#aa6478", shade: "#643452" },
    bounce: [0.05, 0.02, 0.03],
    sat: 1.18,
  },
  oval_stamp: {
    sky: { c: ["#cbb6e6", "#a482be", "#755594", "#4e356e", "#2c1c46"], e: [0, 4, 10, 22, 45] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#f2e8f8", mid: "#c4b4dc", shade: "#8672a2" },
    bounce: [0.04, 0.02, 0.03],
    sat: 1.15,
  },
  desert_road: {
    sky: { c: ["#f5b288", "#dc7f74", "#ab5880", "#6e3b74", "#2e1a46"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#fed8be", mid: "#db8884", shade: "#8a5080" },
    bounce: [0.06, 0.03, 0.04],
    sat: 1.18,
  },
  lab_chill: {
    sky: { c: ["#aab8e8", "#8292c8", "#5c6aa2", "#3e487a", "#222a54"], e: [0, 4, 10, 22, 45] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#e8effe", mid: "#b0bee4", shade: "#7682aa" },
    bounce: [0.03, 0.02, 0.04],
    sat: 1.12,
  },
  sky_drop: {
    sky: { c: ["#f0947c", "#c8667c", "#8c447c", "#522b6a", "#241440"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd4bc", mid: "#d07886", shade: "#7c467a" },
    bounce: [0.05, 0.03, 0.05],
    sat: 1.20,
  },
  sky_night: {
    sky: { c: ["#dc7678", "#a64e76", "#6c3268", "#421c4c", "#1c0d2e"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#f6b8a8", mid: "#b25c76", shade: "#5e2e58" },
    bounce: [0.05, 0.02, 0.04],
    sat: 1.22,
  },
  base_day: {
    sky: { c: ["#f2aa84", "#d47672", "#9e527c", "#62356c", "#281740"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd6be", mid: "#d48286", shade: "#824b7a" },
    bounce: [0.06, 0.03, 0.04],
    sat: 1.18,
  },
  base_sunset: {
    sky: { c: ["#f28468", "#c8526c", "#8e346e", "#541e58", "#220c36"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffc2a0", mid: "#c45c6e", shade: "#722e62" },
    bounce: [0.07, 0.03, 0.05],
    sat: 1.24,
  },
  base_fire: {
    sky: { c: ["#ff6840", "#d83854", "#962264", "#521252", "#1a082c"], e: [0, 4, 12, 24, 45] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffa866", mid: "#d0424e", shade: "#7a1a54" },
    bounce: [0.08, 0.03, 0.05],
    sat: 1.28,
  },
};
