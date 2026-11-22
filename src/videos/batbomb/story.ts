// Timeline & Camera Choreography for Project X-Ray: The Bat Bomb 🦇💥
// Total duration: 2298 frames (76.61s at 30 fps).
// Timed precisely to voice/words.json (322 words across 25 lines).
// Cinematography: Low, wide gliding camera with few hard cuts,
// warm low sun against cool purple-blue shadows, razor-sharp subjects.

import { LightName } from "./lights";

export const FPS = 30;
export const TOTAL = 2798;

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
  a: number;
  b: number;
  light: LightName;
  name: string;
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  // S1 (f0-129, Line 1: 0.0s - 4.29s): Low wide shot of Dentist raising bat & bomb before Oval Office desk
  { id: 1, a: 0, b: 129, light: "oval_office", name: "oval_wide", sunAz: 50, sunEl: 45 },

  // S2 (f129-380, Lines 2-3: 4.29s - 12.68s): Carlsbad Caverns sunset, tourist dentist, 35+ bat swarm into twilight sky
  { id: 2, a: 129, b: 380, light: "desert_sunset", name: "caverns_sunset", sunAz: 225, sunEl: 16 },

  // S3 (f380-698, Lines 4-6: 12.68s - 23.28s): Bat on palm & coins (15g), cozy attic bats, bat in fire pack + ? bounce
  { id: 3, a: 380, b: 698, light: "attic_night", name: "attic_coins_firepack", sunAz: 35, sunEl: 30 },

  // S4 (f698-851, Lines 7-8: 23.28s - 28.37s): Dentist writes letter by candlelight, Colonel belly-laughs with squirt tears
  { id: 4, a: 698, b: 851, light: "candlelight", name: "letter_colonel_laugh", sunAz: 15, sunEl: 25 },

  // S5 (f851-1006, Lines 9-10: 28.37s - 33.54s): President stamps "WORTH A LOOK" (camera kick), Dentist cracks knuckles
  { id: 5, a: 851, b: 1006, light: "oval_stamp", name: "oval_stamp_knuckles", sunAz: 45, sunEl: 55 },

  // S6 (f1006-1118, Line 11: 33.54s - 37.26s): Animated vintage truck driving across desert with spinning wheels & dust trail
  { id: 6, a: 1006, b: 1118, light: "desert_road", name: "desert_truck_montage", sunAz: 210, sunEl: 22 },

  // S7 (f1118-1427, Lines 12-14: 37.26s - 47.56s): Bat shakes off bomb, Dentist slides ice tray into fridge, Colonel howls
  { id: 7, a: 1118, b: 1427, light: "lab_chill", name: "lab_fridge_howl", sunAz: 30, sunEl: 40 },

  // S8 (f1427-1531, Line 15: 47.56s - 51.02s): Trays inside bomb casing, drops from plane on parachute with sway
  { id: 8, a: 1427, b: 1531, light: "sky_drop", name: "bomb_parachute_drop", sunAz: 240, sunEl: 25 },

  // S9 (f1531-2048, Lines 16-19: 51.02s - 68.25s): Casing pops open, bats wake, cat dives under bed during lightning
  { id: 9, a: 1531, b: 2048, light: "sky_night", name: "sky_village_cat", sunAz: 220, sunEl: 18 },

  // S10 (f2048-2278, Lines 20-21: 68.25s - 75.95s): Dusty base, General proud beside shiny car (>35% frame), bunker door ajar
  { id: 10, a: 2048, b: 2278, light: "base_day", name: "base_general_car", sunAz: 215, sunEl: 30 },

  // S11 (f2278-2558, Lines 22-23: 75.95s - 85.26s): Bunker door bursts wide, 35+ bats swarm across base, General smile fades
  { id: 11, a: 2278, b: 2558, light: "base_sunset", name: "base_swarm_glide", sunAz: 230, sunEl: 15 },

  // S12 (f2558-2798, Lines 24-25: 85.26s - 93.28s): Explosions pop, flames consume hangar & car, General in shock
  { id: 12, a: 2558, b: TOTAL, light: "base_fire", name: "base_fire_shock", sunAz: 195, sunEl: 18 },
];

/** Crossfade duration in frames between shots (soft glides rather than jarring cuts) */
export const XFADE: Record<number, number> = {
  2: 6,
  3: 6,
  4: 6,
  5: 6,
  6: 6,
  7: 6,
  8: 6,
  9: 8,
  10: 6,
  11: 6,
  12: 6,
};

export const shotAt = (f: number) =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    if (f >= s.a && f < s.b) {
      const dur = XFADE[s.id];
      if (dur && f < s.a + dur && s.id > 1) {
        const u = smooth((f - s.a) / dur);
        return [
          { id: s.id - 1, alpha: 1.0 },
          { id: s.id, alpha: u },
        ];
      }
      return [{ id: s.id, alpha: 1 }];
    }
  }
  return [{ id: SHOTS[SHOTS.length - 1].id, alpha: 1 }];
};

export type CamKey = {
  pos: V3;
  look: V3;
  fov?: number;
  roll?: number;
};

/** Camera Choreography: Carefully framed for vertical 9:16 mobile display.
 *  Main subject fills AT LEAST 1/3 of frame height (>=640px).
 *  Full bodies or intentional waist-up framing — NEVER clipped at knees or feet!
 *  No character blocked by props or furniture!
 */
export const cameraAt = (f: number): CamKey => {
  const s = shotAt(f);
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = smooth(u);

  switch (s.id) {
    case 1: {
      // S1: Oval Office - Dentist stands in foreground-left with bat & bomb; President sits behind desk on right
      // Both characters clearly framed, unoccluded, Dentist fills >35% frame height, boots and head clearly inside
      return {
        pos: lerpV3([0.0, 1.15, 3.85], [0.0, 1.18, 3.65], t),
        look: [0.0, 1.05, 0.2],
        fov: 38,
        roll: 0.0,
      };
    }

    case 2: {
      // S2: Carlsbad Caverns - Dentist in tourist hat walking along desert path; 35+ bats swarm into sky
      // Camera captures full body walking forward (shoes to hat) and tracks along path
      return {
        pos: lerpV3([59.6, 1.0, 6.2], [59.6, 1.05, 5.0], t),
        look: [59.6, 1.0, 1.0],
        fov: 40,
        roll: 0.01,
      };
    }

    case 3: {
      // S3: Cozy wooden attic - L4: Close-up bat on palm & coins; L5: Attic corner bats; L6: Bat in fire pack + ?
      return {
        pos: lerpV3([0.0, 1.25, -56.0], [0.0, 1.28, -56.5], t),
        look: [0.0, 1.25, -59.0],
        fov: 39,
        roll: -0.01,
      };
    }

    case 4: {
      // S4: Letter-writing desk & laughing Colonel - Warm candlelight low angle
      // Full bodies of Colonel and Dentist visible from polished boots to hats, desk does not block them!
      return {
        pos: lerpV3([0.0, 1.02, 65.8], [0.0, 1.08, 65.2], t),
        look: [0.0, 1.05, 61.2],
        fov: 38,
        roll: 0.01,
      };
    }

    case 5: {
      // S5: Oval Office desk stamp - Close dramatic angle on desk blotter, stamp slam, and Dentist cracking knuckles
      // Stamp impact camera kick at frame 920-936
      let kickY = 0;
      if (f >= 920 && f < 936) {
        const kickProg = (f - 920) / 16;
        kickY = Math.sin((f - 920) * 1.8) * 0.04 * (1 - kickProg);
      }
      return {
        pos: lerpV3([0.0, 1.22 + kickY, 3.85], [0.0, 1.18 + kickY, 3.4], t),
        look: [0.0, 1.05, 0.2],
        fov: 39,
        roll: -0.01,
      };
    }

    case 6: {
      // S6: Vintage truck driving across desert - 3/4 tracking camera showing moving truck, wheels, suspension, dust!
      const truckZ = 8.0 - ((f - 1006) / 112) * 16.0;
      return {
        pos: [-50.0, 2.4, truckZ + 11.2],
        look: [-60.0, 1.15, truckZ],
        fov: 42,
        roll: 0.0,
      };
    }

    case 7: {
      // S7: Lab fridge & ice trays - Bat on bench shaking vigorously, Dentist sliding tray into fridge, Colonel howling
      // Bench is low & to left, so Dentist and Colonel are fully visible from floor up!
      return {
        pos: lerpV3([-60.05, 1.15, 65.4], [-60.05, 1.2, 64.6], t),
        look: [-60.05, 1.0, 61.2],
        fov: 40,
        roll: 0.01,
      };
    }

    case 8: {
      // S8: Bomb casing drop - High altitude sky glide following swaying parachute down
      const dropY = 63.5 - t * 4.0;
      return {
        pos: [0.0, dropY + 2.0, 6.6],
        look: [0.0, dropY - 0.5, 0.0],
        fov: 40,
        roll: -0.01,
      };
    }

    case 9: {
      // S9: Bomb pops open in sky, village roofs, bedroom cat dive during lightning
      if (f >= 1860 && f < 1950) {
        // Cat dive under bed: focused framing on cat sprint and bed slats
        return {
          pos: [0.0, 24.8, 4.8],
          look: [0.0, 24.8, 0.0],
          fov: 38,
          roll: 0.0,
        };
      }
      if (f >= 1950) {
        // Bat roosting under wooden eave with firepack
        return {
          pos: lerpV3([0.0, 25.4, 5.8], [0.0, 25.3, 4.8], (f - 1950) / 98),
          look: [0.0, 25.2, 2.0],
          fov: 38,
          roll: 0.0,
        };
      }
      // Sky to town rooftop glide
      return {
        pos: lerpV3([0.0, 28.5, 8.5], [0.0, 26.0, 6.8], (f - 1531) / 329),
        look: [0.0, 24.8, 1.0],
        fov: 42,
        roll: 0.01,
      };
    }

    case 10: {
      // S10: Base day - General standing proudly beside car (>35% frame height), tapping foot
      // General and staff car are BOTH prominently in full view without occlusion!
      return {
        pos: lerpV3([100.1, 1.2, 8.2], [100.1, 1.25, 7.6], t),
        look: [100.0, 1.1, 3.0],
        fov: 39,
        roll: 0.0,
      };
    }

    case 11: {
      // S11: Bunker door bursts wide open! Swarm of 35+ bats floods out in explosive wave past camera
      // General's smile fades and jaw drops!
      return {
        pos: lerpV3([100.1, 1.2, 8.0], [100.05, 1.3, 9.2], t),
        look: [100.0, 1.2, 2.0],
        fov: 42,
        roll: -0.012,
      };
    }

    case 12: {
      // S12: Multi-stage comic explosions! Cartoon flames consume hangar & car! General in shock!
      // Screen shake kicks on explosion impacts (f=2565, 2590, 2615)
      let expShake = 0;
      for (const ef of [2565, 2590, 2615]) {
        if (f >= ef && f < ef + 14) {
          const prog = (f - ef) / 14;
          expShake += Math.sin((f - ef) * 2.2) * 0.04 * (1 - prog);
        }
      }
      return {
        pos: lerpV3([100.1, 1.2 + expShake, 8.8], [100.1, 1.35 + expShake, 10.8], t),
        look: [100.0, 1.2, 1.5],
        fov: 42,
        roll: 0.0,
      };
    }

    default:
      return {
        pos: [0, 1.1, 4.0],
        look: [0, 1.1, 0],
        fov: 38,
      };
  }
};

/** Depth of field parameters per frame: Character focus is razor-sharp! */
export const dofAt = (f: number): { focus: ((f: number) => V3) | null; cInf: number } => {
  const s = shotAt(f);
  switch (s.id) {
    case 1:
      return { focus: () => [0.0, 1.05, 0.5], cInf: 8 };
    case 2:
      return { focus: () => [59.6, 1.0, 2.8], cInf: 10 };
    case 3:
      return { focus: () => [0, 1.25, -58.8], cInf: 8 };
    case 4:
      return { focus: () => [0, 1.05, 61.2], cInf: 8 };
    case 5:
      return { focus: () => [0, 1.1, 0.4], cInf: 8 };
    case 6: {
      const truckZ = 8.0 - ((f - 1006) / 112) * 16.0;
      return { focus: () => [-60, 1.1, truckZ], cInf: 10 };
    }
    case 7:
      return { focus: () => [-60.0, 1.05, 61.2], cInf: 8 };
    case 8:
      return { focus: () => [0, 60.0, 0], cInf: 8 };
    case 9:
      if (f >= 1860 && f < 1950) return { focus: () => [0, 24.8, 0], cInf: 8 };
      if (f >= 1950) return { focus: () => [0, 25.2, 2.0], cInf: 8 };
      return { focus: () => [0, 24.8, 1.5], cInf: 10 };
    case 10:
      return { focus: () => [100.2, 1.2, 3.5], cInf: 8 };
    case 11:
      return { focus: () => [100.1, 1.3, 3.0], cInf: 10 };
    case 12:
      return { focus: () => [100.2, 1.35, 3.0], cInf: 12 };
    default:
      return { focus: null, cInf: 8 };
  }
};
