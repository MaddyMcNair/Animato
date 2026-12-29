// Timeline & Camera Choreography for Speedy (From 10 Viewers to 50 Million) 🎮⚡
// Total duration: 2070 frames (69.00s at 30 fps).
// Timed precisely to voice/speedy/words.json (229 words across 21 lines).
// Cinematography: Low, wide gliding camera with few hard cuts,
// warm low light against cool purple-blue shadows, subjects filling >=35% of vertical frame.

import * as THREE from "three";
import { LightName } from "./lights";

export const FPS = 30;
export const TOTAL = 2070;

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
  // S1 (f0-96, Line 1: 0.0s - 3.19s): Cincinnati bedroom hook, boy at desk, uncle snoring, counter reading 10
  { id: 1, a: 0, b: 96, light: "bedroom_cincy", name: "cincy_bedroom_hook", sunAz: 45, sunEl: 40 },

  // S2 (f96-288, Lines 2-3: 3.19s - 9.61s): Speedy sprinting down Cincinnati street chased by silly dogs
  { id: 2, a: 96, b: 288, light: "street_chase", name: "street_dog_chase", sunAz: 215, sunEl: 32 },

  // S3 (f288-424, Lines 4-5: 9.61s - 14.13s): Speedy at laptop clicking play button with sparkles & gaming icons
  { id: 3, a: 288, b: 424, light: "laptop_gaming", name: "laptop_channel_launch", sunAz: 20, sunEl: 45 },

  // S4 (f424-474, Line 6: 14.13s - 15.80s): Empty chat, counter 1, lonely tumbleweed rolls past keyboard
  { id: 4, a: 424, b: 474, light: "empty_room", name: "empty_stream_tumbleweed", sunAz: 40, sunEl: 50 },

  // S5 (f474-628, Lines 7-8: 15.80s - 20.95s): Rage clip in giant megaphone-screen, crowd stares, red scribble bubbles
  { id: 5, a: 474, b: 628, light: "viral_megaphone", name: "rage_clip_viral", sunAz: 180, sunEl: 40 },

  // S6 (f628-720, Line 9: 20.95s - 23.99s): Packed bag, Cincinnati to Detroit road map glide, dad waving at new doorway
  { id: 6, a: 628, b: 720, light: "detroit_travel", name: "move_to_detroit", sunAz: 230, sunEl: 20 },

  // S7 (f720-1018, Lines 10-12: 23.99s - 33.92s): Detroit bedroom, PS camera, uncle asleep, counter 10. Holds 1.45s on "Ten."
  { id: 7, a: 720, b: 1018, light: "bedroom_detroit", name: "detroit_bedroom_ten", sunAz: 50, sunEl: 38 },

  // S8 (f1018-1206, Line 13: 33.92s - 40.19s): Long film strip, scissors snip glowing 15-second viral slice
  { id: 8, a: 1018, b: 1206, light: "film_strip", name: "film_strip_snip", sunAz: 160, sunEl: 45 },

  // S9 (f1206-1366, Line 14: 40.19s - 45.54s): Wave of phones rippling across countries, movie trailer poster
  { id: 9, a: 1206, b: 1366, light: "phone_wave", name: "phone_ripple_wave", sunAz: 110, sunEl: 35 },

  // S10 (f1366-1524, Lines 15-16: 45.54s - 50.79s): Giant bar chart soaring (100K -> 1M -> 10M), Speedy surfing the top
  { id: 10, a: 1366, b: 1524, light: "chart_towers", name: "chart_rocket_rise", sunAz: 200, sunEl: 42 },

  // S11 (f1524-1595, Line 17: 50.79s - 53.16s): Stadium tunnel, Ronaldo glowing silhouette, Speedy gasps & jumps
  { id: 11, a: 1524, b: 1595, light: "stadium_tunnel", name: "ronaldo_encounter", sunAz: 0, sunEl: 30 },

  // S12 (f1595-1835, Lines 18-19: 53.16s - 61.18s): World globe tour, Indonesia 1M stream with sky filled with viewer avatars
  { id: 12, a: 1595, b: 1835, light: "world_tour", name: "world_tour_indonesia", sunAz: 190, sunEl: 48 },

  // S13 (f1835-1969, Line 20: 61.18s - 65.64s): Nigeria 21st birthday cake, blowing candles, 50M counter, confetti
  { id: 13, a: 1835, b: 1969, light: "birthday_party", name: "birthday_fifty_million", sunAz: 60, sunEl: 36 },

  // S14 (f1969-2070, Line 21: 65.64s - 69.00s): Split finale: 10 viewers bedroom vs 50M roaring stadium crowd!
  { id: 14, a: 1969, b: 2070, light: "split_finale", name: "finale_ten_to_fifty", sunAz: 180, sunEl: 45 },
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

/** Precise low wide gliding camera path for all 14 scenes */
export const cameraAt = (f: number): CamState => {
  const shot = shotFor(f);
  const prog = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
  const sm = smooth(prog);

  const pos = new THREE.Vector3();
  const target = new THREE.Vector3();
  let fov = 44; // vertical 9:16 framing gives wide horizontal context while keeping subject >35% frame

  switch (shot.id) {
    case 1: {
      // S1: Start wide on bedroom, push in fast to counter reading 10
      // Wide at start: [0.3, 1.25, 3.4] -> Push in: [0.08, 1.15, 2.5]
      const p = easeInOut(prog);
      const cp = lerpV3([0.35, 1.28, 3.4], [0.05, 1.12, 2.4], p);
      const tp = lerpV3([-0.05, 1.05, 0], [0.15, 1.08, 0], p);
      pos.set(...cp);
      target.set(...tp);
      fov = 43;
      break;
    }

    case 2: {
      // S2: Low tracking shot running alongside young Speedy & dogs
      // Gliding parallel along the street: framed so Speedy is screen-right, dogs screen-left
      const trackX = -3.5 + 7.0 * sm;
      pos.set(trackX - 0.05, 0.72, 2.6);
      target.set(trackX - 0.22, 0.65, 0);
      fov = 44;
      break;
    }

    case 3: {
      // S3: Slow push-in over shoulder to laptop
      const cp = lerpV3([-0.4, 1.35, 2.8], [-0.15, 1.18, 2.1], sm);
      const tp = lerpV3([0.0, 1.05, 0.0], [0.05, 1.08, 0.0], sm);
      pos.set(...cp);
      target.set(...tp);
      fov = 42;
      break;
    }

    case 4: {
      // S4: Static wide with tiny drift, lonely desk & tumbleweed
      const drift = 0.08 * Math.sin(prog * Math.PI);
      pos.set(0.1 + drift, 1.18, 2.9);
      target.set(0.0, 1.02, 0.0);
      fov = 44;
      break;
    }

    case 5: {
      // S5: Pull back from desk to huge wide shot of crowd, then push back in
      const u = prog < 0.5 ? smooth(prog * 2) : smooth((1 - prog) * 2);
      const cp = lerpV3([0.0, 1.2, 2.6], [0.0, 1.7, 4.4], u);
      const tp = lerpV3([0.0, 1.05, 0.0], [0.0, 1.3, 0.0], u);
      pos.set(...cp);
      target.set(...tp);
      fov = 46;
      break;
    }

    case 6: {
      // S6: Slow glide along map line Cincinnati -> Detroit, ending on new doorway
      const mapX = -1.2 + 2.4 * sm;
      const cp = lerpV3([-1.1, 1.3, 3.2], [1.1, 1.25, 2.8], sm);
      const tp = lerpV3([-1.0, 1.05, 0.0], [1.0, 1.1, 0.0], sm);
      pos.set(...cp);
      target.set(...tp);
      fov = 44;
      break;
    }

    case 7: {
      // S7: Detroit bedroom: glide from uncle's bed to Speedy, lock on counter 10
      // Frame 954-1018 is the freeze beat "Ten." where camera locks rock-solid
      const freezeStart = (954 - shot.a) / (shot.b - shot.a);
      const p = prog < freezeStart ? smooth(prog / freezeStart) : 1.0;
      const cp = lerpV3([-0.6, 1.3, 3.3], [0.1, 1.15, 2.45], p);
      const tp = lerpV3([-0.4, 1.05, 0.0], [0.18, 1.08, 0.0], p);
      pos.set(...cp);
      target.set(...tp);
      fov = 43;
      break;
    }

    case 8: {
      // S8: Fast pan along film strip, then punch in on glowing slice
      const p = easeInOut(prog);
      const cp = lerpV3([-1.2, 1.25, 3.4], [0.0, 1.15, 2.9], p);
      const tp = lerpV3([-0.6, 1.05, 0.0], [0.05, 1.05, 0.0], p);
      pos.set(...cp);
      target.set(...tp);
      fov = 43;
      break;
    }

    case 9: {
      // S9: Overhead gliding along phone ripple wave
      const glideX = -1.2 + 2.4 * sm;
      pos.set(glideX, 1.45, 3.2);
      target.set(glideX * 0.4, 0.95, 0.0);
      fov = 46;
      break;
    }

    case 10: {
      // S10: Giant bar chart: tilt up with rising bars (100K -> 1M -> 10M)
      const cp = lerpV3([-0.25, 1.35, 3.5], [0.25, 2.1, 3.7], sm);
      const tp = lerpV3([-0.25, 1.2, 0.0], [0.25, 2.05, 0.0], sm);
      pos.set(...cp);
      target.set(...tp);
      fov = 46;
      break;
    }

    case 11: {
      // S11: Ronaldo encounter: framed showing Ronaldo silhouette on left, Speedy on right
      const p = easeOut(prog);
      const cp = lerpV3([0.0, 1.2, 3.2], [0.02, 1.15, 2.8], p);
      const tp = lerpV3([0.0, 1.0, 0.0], [0.02, 1.05, 0.0], p);
      pos.set(...cp);
      target.set(...tp);
      fov = 44;
      break;
    }

    case 12: {
      // S12: Orbit globe, then crane up as sky fills with viewer avatars
      const angle = -0.25 + 0.5 * sm;
      const craneY = 1.05 + 0.45 * sm;
      pos.set(3.2 * Math.sin(angle), craneY, 3.2 * Math.cos(angle));
      target.set(0.0, 0.95 + 0.25 * sm, 0.0);
      fov = 44;
      break;
    }

    case 13: {
      // S13: Slow push-in to Nigeria birthday cake and 50M counter
      const cp = lerpV3([0.0, 1.25, 3.1], [0.0, 1.15, 2.6], sm);
      const tp = lerpV3([0.0, 0.98, 0.0], [0.0, 1.05, 0.0], sm);
      pos.set(...cp);
      target.set(...tp);
      fov = 42;
      break;
    }

    case 14: {
      // S14: Pull back wide ending on full split frame (10 vs 50M) + Speedy in center
      const u = easeOut(Math.min(1.0, prog * 1.3));
      const cp = lerpV3([0.0, 1.18, 2.8], [0.0, 1.25, 3.5], u);
      const tp = lerpV3([0.0, 1.05, 0.0], [0.0, 1.1, 0.0], u);
      pos.set(...cp);
      target.set(...tp);
      fov = 44;
      break;
    }
  }

  return { pos, target, fov };
};

export const layersAt = (f: number) => {
  return shotFor(f).name;
};

export const dofAt = (f: number) => {
  const shot = shotFor(f);
  // Crisp subject focus, gentle atmospheric background blur
  return { focusDist: 2.4, aperture: 0.015 };
};
