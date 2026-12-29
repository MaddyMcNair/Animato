// Timeline & Camera Choreography for The Pig War of 1859 🥔🐖⚔️
// Total duration: 1980 frames (66.00 seconds at 30 fps).
// Synchronized precisely to voice/pigwar/words.json and pigwar_shots.json.
// Cinematography: Continuous smooth gliding camera with ~0.75s (23 frames) ease-in/ease-out,
// rich depth of field blur on background, and dynamic visual narrative pacing.

import * as THREE from "three";
import { LightName } from "./lights";

export const FPS = 30;
export const TOTAL = 2227;

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

export const lerpV3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export type ShotDef = {
  id: number;
  a: number; // start frame
  b: number; // end frame
  light: LightName;
  name: string;
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  // S1 (f0-126): Grassy hillside hook, pig chews potato in close-up, reveals distant armies
  { id: 1, a: 0, b: 126, light: "warm_gold", name: "hook_pig_potato", sunAz: 345, sunEl: 28 },

  // S2 (f126-361): Night blue map room, glowing diorama, two channels, red ropes, "?"
  { id: 2, a: 126, b: 361, light: "night_blue", name: "map_room_two_channels", sunAz: 180, sunEl: 50 },

  // S3 (f361-570): Split world, American garden vs British ranch, pig squeezes under fence
  { id: 3, a: 361, b: 570, light: "warm_day", name: "neighbors_potato_ranch", sunAz: 35, sunEl: 45 },

  // S4 (f570-630): Again and again, sky cycles dawn/noon/dusk, farmer furious
  { id: 4, a: 570, b: 630, light: "timelapse", name: "again_and_again_cycles", sunAz: 80, sunEl: 30 },

  // S5 (f630-727): Misty dawn porch, coffee drops, farmer aims rifle, punch in on eye
  { id: 5, a: 630, b: 727, light: "misty_dawn", name: "the_shot_porch", sunAz: 60, sunEl: 18 },

  // S6 (f727-835): British manager raging with warrant paper and pipe
  { id: 6, a: 727, b: 835, light: "amber_escalation", name: "manager_furious_warrant", sunAz: 215, sunEl: 30 },

  // S7 (f835-891): American troops land on pebble beach, Captain folds arms
  { id: 7, a: 835, b: 891, light: "amber_escalation", name: "us_troops_land_beach", sunAz: 220, sunEl: 32 },

  // S8 (f891-966): Three British warships anchor in bay, Governor points cane
  { id: 8, a: 891, b: 966, light: "amber_escalation", name: "three_british_warships", sunAz: 210, sunEl: 35 },

  // S9 (f966-1021): American Captain in dirt redoubt refuses to leave
  { id: 9, a: 966, b: 1021, light: "amber_escalation", name: "us_captain_defiant_stand", sunAz: 225, sunEl: 28 },

  // S10 (f1021-1089): Escalation, more rowboats landing, more warships arriving
  { id: 10, a: 1021, b: 1089, light: "amber_escalation", name: "escalation_reinforcements", sunAz: 215, sunEl: 32 },

  // S11 (f1089-1284): Standoff & dynamic counters: 461 Americans, 14 cannons vs 5 warships, 2,140 British
  { id: 11, a: 1089, b: 1284, light: "amber_escalation", name: "standoff_numbers_counter", sunAz: 200, sunEl: 30 },

  // S12 (f1284-1380): Deadpan pause on quiet wooden pig grave marker in morning mist
  { id: 12, a: 1284, b: 1380, light: "misty_dawn", name: "deadpan_pig_grave", sunAz: 60, sunEl: 25 },

  // S13 (f1380-1503): British flagship deck, shouting governor, stoic captain waits for admiral
  { id: 13, a: 1380, b: 1503, light: "amber_escalation", name: "british_captain_refusal", sunAz: 215, sunEl: 32 },

  // S14 (f1503-1622): Admiral's cabin, tall admiral gently sipping porcelain teacup
  { id: 14, a: 1503, b: 1622, light: "stateroom", name: "admiral_teacup_cancel", sunAz: 150, sunEl: 40 },

  // S15 (f1622-1699): Shock in Washington & London, ink spit-take and monocle drop
  { id: 15, a: 1622, b: 1699, light: "stateroom", name: "washington_london_shock", sunAz: 140, sunEl: 42 },

  // S16 (f1699-1796): Rolling stormy seas, seasick old General pitching on deck
  { id: 16, a: 1699, b: 1796, light: "amber_escalation", name: "seasick_old_general", sunAz: 230, sunEl: 22 },

  // S17 (f1796-1940): Share the island, peaceful camping, card game and tea for 12 years
  { id: 17, a: 1796, b: 1940, light: "warm_sunset", name: "share_island_12_years", sunAz: 260, sunEl: 18 },

  // S18 (f1940-2001): Imperial palace, German Kaiser with Pickelhaube helmet & quill
  { id: 18, a: 1940, b: 2001, light: "imperial_court", name: "german_emperor_kaiser", sunAz: 130, sunEl: 45 },

  // S19 (f2001-2095): Three German scholars with calipers & magnifying glasses stamping USA
  { id: 19, a: 2001, b: 2095, light: "imperial_court", name: "three_experts_decision", sunAz: 135, sunEl: 42 },

  // S20 (f2095-2227): Warm sunset finale, angel pig floating with halo and wings eating potato
  { id: 20, a: 2095, b: 2227, light: "warm_sunset", name: "sunset_angel_pig_finale", sunAz: 275, sunEl: 12 },
];

export const shotFor = (f: number): ShotDef => {
  for (const s of SHOTS) {
    if (f >= s.a && f < s.b) return s;
  }
  return SHOTS[SHOTS.length - 1];
};

export type CamState = {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov?: number;
};

/** Precise continuous gliding camera path for all 20 scenes */
export const cameraAt = (f: number): CamState => {
  const shot = shotFor(f);
  const prog = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
  const ease = smooth(prog);

  switch (shot.id) {
    case 1: {
      // S1 Hook: Start macro close-up on pig, glide back & tilt up to reveal distant armies on horizon
      const startPos: V3 = [0.15, 0.45, 1.4];
      const endPos: V3 = [0.0, 1.35, 4.2];
      const startTgt: V3 = [0.05, 0.35, 0.0];
      const endTgt: V3 = [0.0, 0.95, -1.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 38 };
    }

    case 2: {
      // S2 Diorama Map Room: Top-down bird's-eye glide pushing in, tilting to 45°
      const startPos: V3 = [0.0, 4.5, 2.2];
      const endPos: V3 = [0.0, 2.6, 2.8];
      const startTgt: V3 = [0.0, 0.6, 0.0];
      const endTgt: V3 = [0.0, 0.7, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 36 };
    }

    case 3: {
      // S3 Neighbors: Horizontal tracking from farmer on left to manager on right, push in on pig
      const startPos: V3 = [-1.4, 1.1, 3.2];
      const endPos: V3 = [0.6, 0.75, 2.3];
      const startTgt: V3 = [-1.2, 0.9, 0.0];
      const endTgt: V3 = [0.2, 0.45, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 36 };
    }

    case 4: {
      // S4 Again & Again: Continuous push-in onto the farmer's increasingly furious face
      const startPos: V3 = [-0.8, 1.3, 2.8];
      const endPos: V3 = [-0.75, 1.25, 1.4];
      const startTgt: V3 = [-0.75, 1.15, 0.0];
      const endTgt: V3 = [-0.75, 1.2, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 34 };
    }

    case 5: {
      // S5 The Shot: Fast snap punch-in on farmer's squinting eye, slight recoil shake
      const shake = prog > 0.75 ? Math.sin(prog * 50) * 0.03 : 0;
      const startPos: V3 = [-0.2, 1.2, 2.5];
      const endPos: V3 = [-0.15, 1.28 + shake, 1.1];
      const startTgt: V3 = [-0.15, 1.15, 0.0];
      const endTgt: V3 = [-0.15, 1.24, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 32 };
    }

    case 6: {
      // S6 Manager Furious: Framing grave marker with potato wreath on left and furious manager on right
      const startPos: V3 = [0.6, 1.05, 2.3];
      const endPos: V3 = [0.35, 1.05, 1.95];
      const startTgt: V3 = [0.35, 0.85, 0.0];
      const endTgt: V3 = [0.25, 0.85, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 36 };
    }

    case 7: {
      // S7 American Landing: Low-angle tracking gliding along pebble surf as boots land
      const startPos: V3 = [-0.4, 0.4, 3.2];
      const endPos: V3 = [0.0, 0.8, 2.6];
      const startTgt: V3 = [-0.1, 0.6, 0.0];
      const endTgt: V3 = [0.0, 0.9, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 38 };
    }

    case 8: {
      // S8 Three Warships: Wide panoramic crane tracking warships dropping anchor
      const startPos: V3 = [1.2, 1.8, 5.0];
      const endPos: V3 = [0.2, 1.5, 4.2];
      const startTgt: V3 = [0.5, 0.8, 0.0];
      const endTgt: V3 = [0.0, 0.8, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 42 };
    }

    case 9: {
      // S9 American Captain: Low-angle heroic close-up push-in on Captain's defiant stance
      const startPos: V3 = [0.0, 0.9, 2.6];
      const endPos: V3 = [0.0, 1.15, 1.7];
      const startTgt: V3 = [0.0, 1.0, 0.0];
      const endTgt: V3 = [0.0, 1.15, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 35 };
    }

    case 10: {
      // S10 Escalation: Sweeping aerial diagonal glide over harbor
      const startPos: V3 = [-1.5, 2.5, 4.8];
      const endPos: V3 = [0.8, 2.0, 4.2];
      const startTgt: V3 = [-0.2, 0.8, 0.0];
      const endTgt: V3 = [0.2, 0.7, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 40 };
    }

    case 11: {
      // S11 The Numbers: Wide slow tracking between opposing battle lines
      const startPos: V3 = [-1.2, 1.2, 3.8];
      const endPos: V3 = [1.2, 1.2, 3.8];
      const startTgt: V3 = [-0.4, 0.9, 0.0];
      const endTgt: V3 = [0.4, 0.9, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 38 };
    }

    case 12: {
      // S12 Deadpan: Slow gentle push-in on floating angel pig chewing potato above quiet battlefield
      const startPos: V3 = [0.0, 0.95, 2.5];
      const endPos: V3 = [0.0, 0.88, 1.95];
      const startTgt: V3 = [0.0, 0.80, 0.0];
      const endTgt: V3 = [0.0, 0.80, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 34 };
    }

    case 13: {
      // S13 Flagship Stateroom: Medium two-shot gliding from shouting governor to stoic captain
      const startPos: V3 = [0.6, 1.1, 2.6];
      const endPos: V3 = [-0.1, 1.1, 2.1];
      const startTgt: V3 = [0.3, 0.95, 0.0];
      const endTgt: V3 = [0.0, 0.95, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 36 };
    }

    case 14: {
      // S14 Admiral's Cabin: Slow elegant push-in framing the Admiral and his teacup
      const startPos: V3 = [0.0, 1.1, 2.6];
      const endPos: V3 = [0.0, 1.15, 1.85];
      const startTgt: V3 = [0.0, 1.05, 0.0];
      const endTgt: V3 = [0.0, 1.1, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 34 };
    }

    case 15: {
      // S15 Shock: Snappy lateral tracking whip across split diorama
      const startPos: V3 = [-1.0, 1.1, 2.8];
      const endPos: V3 = [1.0, 1.1, 2.8];
      const startTgt: V3 = [-0.6, 0.9, 0.0];
      const endTgt: V3 = [0.6, 0.9, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 36 };
    }

    case 16: {
      // S16 Seasick General: Tilting rolling camera locked to ship's heave and pitch
      const pitch = Math.sin(prog * 12) * 0.12;
      const roll = Math.cos(prog * 10) * 0.08;
      const startPos: V3 = [0.0, 1.1 + pitch, 2.5];
      const endPos: V3 = [0.0, 1.15 - pitch, 2.0];
      const startTgt: V3 = [roll, 1.05, 0.0];
      const endTgt: V3 = [-roll, 1.1, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 36 };
    }

    case 17: {
      // S17 Share Island: Slow sweeping wide glide over peaceful camps
      const startPos: V3 = [-1.5, 1.6, 4.4];
      const endPos: V3 = [1.2, 1.4, 3.8];
      const startTgt: V3 = [-0.5, 0.8, 0.0];
      const endTgt: V3 = [0.5, 0.8, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 38 };
    }

    case 18: {
      // S18 German Emperor: Regal crane shot descending toward Kaiser and his map table
      const startPos: V3 = [0.0, 2.2, 3.4];
      const endPos: V3 = [0.0, 1.25, 2.4];
      const startTgt: V3 = [0.0, 1.1, 0.0];
      const endTgt: V3 = [0.0, 1.15, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 35 };
    }

    case 19: {
      // S19 Three Experts: Smooth gliding push-in across measuring tools to USA seal
      const startPos: V3 = [0.0, 1.6, 2.6];
      const endPos: V3 = [0.0, 1.1, 1.8];
      const startTgt: V3 = [0.0, 0.85, 0.0];
      const endTgt: V3 = [0.0, 0.95, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 34 };
    }

    case 20: {
      // S20 Sunset Finale: Gentle low-to-high crane glide following angel pig into golden sunset
      const startPos: V3 = [0.0, 0.6, 2.4];
      const endPos: V3 = [0.0, 1.6, 3.2];
      const startTgt: V3 = [0.0, 0.8, 0.0];
      const endTgt: V3 = [0.0, 1.5, 0.0];
      const pos = lerpV3(startPos, endPos, ease);
      const tgt = lerpV3(startTgt, endTgt, ease);
      return { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...tgt), fov: 38 };
    }

    default:
      return {
        pos: new THREE.Vector3(0, 1.2, 3.2),
        target: new THREE.Vector3(0, 0.9, 0),
        fov: 36,
      };
  }
};
