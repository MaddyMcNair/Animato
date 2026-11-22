// Victorian Operating Amphitheater Light Presets:
// Overhead skylight illumination + warm glowing brass gas lamps.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};

export const LIGHTS: Record<"day" | "golden", LightPreset> = {
  day: {
    az: 55, el: 65, // High steep skylight angle illuminating surgical table
    lit: [1.60, 1.52, 1.38], shade: [0.38, 0.35, 0.42], lift: [0.08, 0.08, 0.12], lambert: 0.40, sideK: 0.88, term: 0.22,
    charTint: [1.02, 0.98, 0.95], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.94, 0.92, 0.96],
    blob: [0.55, 0.50, 0.50], actorShadow: false,
    top: "#4a7ebb", hor: "#c8d8ec", skyCurve: [0.0, 0.5, 0.6], fog: "#2c221e", fogNear: 15, fogFar: 45, sunDisc: "#000000",
    sunCol: "#fff6ea", sunI: 3.2, sky: "#e2ecf8", ground: "#5a4232", hemiI: 0.65,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 20, el: 25, // Warm brass gas lamp drama
    lit: [1.65, 1.15, 0.65], shade: [0.28, 0.24, 0.38], lift: [0.06, 0.07, 0.14], lambert: 0.38, sideK: 0.84, term: 0.15,
    charTint: [1.05, 0.88, 0.72], charShade: 0.90, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.88, 0.82, 0.94],
    blob: [0.65, 0.55, 0.65], actorShadow: true,
    top: "#4e3525", hor: "#df9845", skyCurve: [0.05, 0.6, 1.0], fog: "#231814", fogNear: 12, fogFar: 40, sunDisc: "#ffcf9e",
    sunCol: "#ffb45a", sunI: 4.5, sky: "#e4af80", ground: "#4e3525", hemiI: 0.55,
    bias: -0.0005, normalBias: 0.025,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<"day" | "golden", WorldLook> = {
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.02, 0.02, 0.01],
    sat: 1.12,
  },
  golden: {
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.05, 0.03, 0.01],
    sat: 1.15,
  },
};
