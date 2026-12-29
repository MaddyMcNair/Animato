// Shot Boundaries & Deterministic Camera Tracking for "The Great Stink of 1858"
// Total Duration: 1771 frames (~59.03s @ 30fps).
// Vertical 9:16 Frustum Alignment: FOV ~22-26 deg, smooth 0.75s symmetric cubic easing.

import { interpolate, Easing } from "remotion";

export const FPS = 30;
export const TOTAL_FRAMES = 1771;

export type LightPresetKey =
  | "stink_gold_green"
  | "stink_night_blue"
  | "stink_amber"
  | "stink_daylight"
  | "stink_dusk";

export type ShotDef = {
  id: string;
  name: string;
  start: number;
  end: number;
  preset: LightPresetKey;
  camStart: [number, number, number];
  camEnd: [number, number, number];
  targetStart: [number, number, number];
  targetEnd: [number, number, number];
  fov: number;
};

export const SHOTS: ShotDef[] = [
  // S1: Parliament Chamber Hook (Line 1) - Dripping curtain, reveal Stink
  {
    id: "S1",
    name: "Curtains Soaked in Chemicals",
    start: 0,
    end: 90,
    preset: "stink_gold_green",
    camStart: [0.0, 3.0, 5.5],
    camEnd: [0.0, 3.2, 2.2],
    targetStart: [0.0, 2.5, -9.0],
    targetEnd: [0.0, 2.7, -10.5],
    fov: 24,
  },
  // S2: London Sewage straight into Thames & Heatwave (Lines 2-3)
  {
    id: "S2",
    name: "London Sewage & Heatwave 1858",
    start: 90,
    end: 240,
    preset: "stink_gold_green",
    camStart: [0.0, 5.2, -32.0],
    camEnd: [0.0, 6.2, -36.0],
    targetStart: [0.0, 2.4, -48.0],
    targetEnd: [0.0, 2.6, -49.0],
    fov: 25,
  },
  // S3: Filth Bakes & Stink Floods Parliament (Line 4)
  {
    id: "S3",
    name: "Filth Bakes & Smell Floods Parliament",
    start: 240,
    end: 388,
    preset: "stink_gold_green",
    camStart: [-1.5, 4.0, -36.0],
    camEnd: [1.0, 4.8, -39.0],
    targetStart: [0.0, 2.6, -49.0],
    targetEnd: [0.0, 3.2, -50.0],
    fov: 25,
  },
  // S4: Curtains vs River, Boxer Glove Punch (Lines 5-6)
  {
    id: "S4",
    name: "Curtains vs River Never a Fair Fight",
    start: 388,
    end: 564,
    preset: "stink_gold_green",
    camStart: [0.0, 3.2, 4.5],
    camEnd: [0.0, 3.0, 1.8],
    targetStart: [0.0, 2.6, -10.0],
    targetEnd: [0.0, 2.5, -10.5],
    fov: 24,
  },
  // S5: Shut Windows & Pour Lime into River (Lines 7-8)
  {
    id: "S5",
    name: "Shut Windows & Pouring Lime into River",
    start: 564,
    end: 707,
    preset: "stink_gold_green",
    camStart: [0.0, 3.6, -34.0],
    camEnd: [0.0, 4.0, -37.0],
    targetStart: [0.0, 2.2, -48.0],
    targetEnd: [0.0, 2.0, -48.5],
    fov: 25,
  },
  // S6: Debating with Handkerchiefs & Courts Close (Line 9)
  {
    id: "S6",
    name: "Lawmakers Debate with Handkerchiefs",
    start: 707,
    end: 846,
    preset: "stink_gold_green",
    camStart: [0.0, 3.2, 4.5],
    camEnd: [0.0, 3.0, 2.0],
    targetStart: [0.0, 2.3, -4.5],
    targetEnd: [0.0, 2.2, -4.8],
    fov: 23,
  },
  // S7: Bazalgette's Sewer Plan on Shelf & Empty Safe (Line 10)
  {
    id: "S7",
    name: "Engineer's Plan on a Shelf, No Money",
    start: 846,
    end: 972,
    preset: "stink_gold_green",
    camStart: [50.0, 3.0, 3.5],
    camEnd: [50.0, 3.2, 1.2],
    targetStart: [50.0, 2.5, -3.8],
    targetEnd: [50.0, 2.7, -4.5],
    fov: 24,
  },
  // S8: Bad Air Belief & Lawmakers Faint (Lines 11-12)
  {
    id: "S8",
    name: "Bad Air Belief & Lawmakers in Terror",
    start: 972,
    end: 1110,
    preset: "stink_night_blue",
    camStart: [0.0, 3.6, 63.0],
    camEnd: [0.0, 3.2, 57.5],
    targetStart: [0.0, 2.4, 48.0],
    targetEnd: [0.0, 2.2, 47.0],
    fov: 24,
  },
  // S9: Chancellor's Underworld Speech & 18 Days Bill (Lines 13-14)
  {
    id: "S9",
    name: "Pool of the Underworld & 18 Days Bill",
    start: 1110,
    end: 1299,
    preset: "stink_amber",
    camStart: [0.0, 3.4, 4.5],
    camEnd: [0.0, 3.0, 2.0],
    targetStart: [0.0, 2.4, -4.5],
    targetEnd: [0.0, 2.3, -4.8],
    fov: 23,
  },
  // S10: 1,100 Miles of Sewers, 318M Bricks Eastward (Lines 15-16)
  {
    id: "S10",
    name: "1,100 Miles of Sewers & 318M Bricks",
    start: 1299,
    end: 1481,
    preset: "stink_amber",
    camStart: [-50.0, 4.0, 13.0],
    camEnd: [-50.0, 3.6, 3.5],
    targetStart: [-50.0, 2.8, -4.0],
    targetEnd: [-50.0, 2.6, -8.0],
    fov: 25,
  },
  // S11: Doctor John Snow Points at Water (Line 17)
  {
    id: "S11",
    name: "Doctor Points at Water with Waving Microbe",
    start: 1481,
    end: 1638,
    preset: "stink_daylight",
    camStart: [50.0, 3.6, 59.5],
    camEnd: [50.0, 3.2, 55.5],
    targetStart: [50.0, 2.5, 49.0],
    targetEnd: [50.0, 2.4, 49.0],
    fov: 23,
  },
  // S12: Cholera Outbreak in Unreached Zone (Line 18 Finale)
  {
    id: "S12",
    name: "Last Cholera Outbreak Finale",
    start: 1638,
    end: 1771,
    preset: "stink_dusk",
    camStart: [50.6, 2.8, 56.5],
    camEnd: [50.6, 2.6, 53.5],
    targetStart: [50.6, 2.1, 50.0],
    targetEnd: [50.6, 2.1, 50.0],
    fov: 24,
  },
];

export function getShot(frame: number): ShotDef {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, frame));
  for (const s of SHOTS) {
    if (f >= s.start && f < s.end) return s;
  }
  return SHOTS[SHOTS.length - 1];
}

export function camAt(frame: number): {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  preset: LightPresetKey;
} {
  const s = getShot(frame);
  const shotDur = s.end - s.start;
  const rel = (frame - s.start) / Math.max(1, shotDur);

  // Smooth symmetric cubic easing
  const t = interpolate(rel, [0, 1], [0, 1], {
    easing: Easing.bezier(0.4, 0.0, 0.2, 1.0),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const px = s.camStart[0] + (s.camEnd[0] - s.camStart[0]) * t;
  const py = s.camStart[1] + (s.camEnd[1] - s.camStart[1]) * t;
  const pz = s.camStart[2] + (s.camEnd[2] - s.camStart[2]) * t;

  const tx = s.targetStart[0] + (s.targetEnd[0] - s.targetStart[0]) * t;
  const ty = s.targetStart[1] + (s.targetEnd[1] - s.targetStart[1]) * t;
  const tz = s.targetStart[2] + (s.targetEnd[2] - s.targetStart[2]) * t;

  return {
    pos: [px, py, pz],
    target: [tx, ty, tz],
    fov: s.fov,
    preset: s.preset,
  };
}
