// Timeline of Video 1: "The Only Surgery in History with a 300% Mortality Rate 💀"
// Timed precisely to voice/words.json (65.11s voice, 67.0s total = 2010 frames at 30 fps).
// Dynamic cinematic camera grammar: creeping holds, high-speed glides, impact kicks,
// and deadzone-protected razor-sharp focus on main characters.

export const FPS = 30;
export const TOTAL = 2010; // 67.0 seconds

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

export type Light = "day" | "golden";
export type Crowd =
  | "amphitheater_wide"  // Shot 1: Wide Victorian amphitheater establishment
  | "table_instruments"  // Shot 2: Operating table & restraints closeup
  | "ticking_clock"      // Shot 3: Grandfather clock ticking urgency
  | "liston_hero"        // Shot 4: Dr. Robert Liston hero boast with bone saw
  | "spectator_watches"  // Shot 5: Spectators checking pocket watches
  | "time_me_shout"      // Shot 6: Liston shouts "Time me, gentlemen!"
  | "blade_blur"         // Shot 7: Supersonic speed amputation blade blur
  | "chaos_trifecta"     // Shot 8: Leg cut, fingers severed, coattails slashed
  | "doctor_faint"       // Shot 9: Elderly spectator dies of fright
  | "blood_poisoning"    // Shot 10: Patient & assistant succumb to sepsis
  | "tally_reveal"       // Shot 11: 1 Operation, 1 Patient, 3 Dead Bodies (300%)
  | "ironic_ending";     // Shot 12: Liston comical smirk & panoramic closing

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: Light;
  crowd: Crowd;
  tau: (t: number) => number;
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  // Shot 1: 1847 Victorian Amphitheater wide (0.0s - 8.5s voice)
  { id: 1, a: 0, b: 255, light: "day", crowd: "amphitheater_wide", tau: (t) => t, sunAz: 55, sunEl: 65 },
  // Shot 2: Pre-anesthesia survival & table restraints (8.5s - 12.3s voice)
  { id: 2, a: 255, b: 370, light: "day", crowd: "table_instruments", tau: (t) => t, sunAz: 45, sunEl: 50 },
  // Shot 3: Grandfather clock ticking 2-minute deadline (12.3s - 17.0s voice)
  { id: 3, a: 370, b: 510, light: "golden", crowd: "ticking_clock", tau: (t) => t, sunAz: 25, sunEl: 30 },
  // Shot 4: Enter Dr. Robert Liston - fastest blade in London (17.0s - 23.2s voice)
  { id: 4, a: 510, b: 695, light: "day", crowd: "liston_hero", tau: (t) => t, sunAz: 40, sunEl: 55 },
  // Shot 5: Spectators in balconies checking pocket watches (23.2s - 28.3s voice)
  { id: 5, a: 695, b: 850, light: "day", crowd: "spectator_watches", tau: (t) => t, sunAz: 35, sunEl: 45 },
  // Shot 6: Liston shouts "Time me, gentlemen!" (28.3s - 30.2s voice)
  { id: 6, a: 850, b: 905, light: "day", crowd: "time_me_shout", tau: (t) => t, sunAz: 45, sunEl: 60 },
  // Shot 7: Scalpel moving at supersonic blur (30.2s - 35.0s voice)
  { id: 7, a: 905, b: 1050, light: "golden", crowd: "blade_blur", tau: (t) => t, sunAz: 20, sunEl: 25 },
  // Shot 8: The Chaos Trifecta - leg cut, fingers severed, coattails slashed (35.0s - 45.5s voice)
  { id: 8, a: 1050, b: 1365, light: "day", crowd: "chaos_trifecta", tau: (t) => t, sunAz: 50, sunEl: 55 },
  // Shot 9: Spectator looks down, drops dead from fright (45.5s - 50.7s voice)
  { id: 9, a: 1365, b: 1520, light: "golden", crowd: "doctor_faint", tau: (t) => t, sunAz: 15, sunEl: 20 },
  // Shot 10: Patient & assistant blood poisoning (50.7s - 54.8s voice)
  { id: 10, a: 1520, b: 1645, light: "golden", crowd: "blood_poisoning", tau: (t) => t, sunAz: 30, sunEl: 35 },
  // Shot 11: THE CLIMAX: 1 Operation, 1 Patient, 3 Dead Bodies (54.8s - 59.8s voice)
  { id: 11, a: 1645, b: 1795, light: "golden", crowd: "tally_reveal", tau: (t) => t, sunAz: 10, sunEl: 15 },
  // Shot 12: Ironic ending & closing panorama (59.8s - 67.0s voice)
  { id: 12, a: 1795, b: TOTAL, light: "day", crowd: "ironic_ending", tau: (t) => t, sunAz: 55, sunEl: 60 },
];

/** Crossfades between distinct shot angles */
export const XFADE: Record<number, number> = {
  2: 6,
  3: 6,
  4: 8,
  5: 6,
  6: 6,
  7: 6,
  8: 8,
  9: 8,
  10: 6,
  11: 6,
  12: 8,
};

/** Dramatic white flash transition on the 3-deaths tally reveal (frame 1645) */
export const FLASH_AT = 1645;

export const shotAt = (f: number) =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

/** Layers to draw at frame f: base shot plus crossfade layer */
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
      return [{ id: s.id, alpha: 1.0 }];
    }
  }
  return [{ id: 1, alpha: 1.0 }];
};

// ---------------- Camera Movement Keys ----------------
export type CamKey = {
  pos: V3;
  look: V3;
  fov?: number;
  roll?: number;
};

export const lerpV3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export const cameraAt = (f: number): CamKey => {
  const s = shotAt(f);
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = smooth(u);

  switch (s.id) {
    case 1:
      // Shot 1: Establishing wide view from upper balcony looking down on operating arena
      return {
        pos: lerpV3([0.0, 3.8, 5.0], [0.0, 3.2, 4.4], t),
        look: [0.0, 1.25, 0.0],
        fov: 46,
        roll: 0.0,
      };

    case 2:
      // Shot 2: Push in toward operating table and restraints
      return {
        pos: lerpV3([1.6, 2.0, 2.8], [1.1, 1.6, 2.2], t),
        look: [0.0, 1.15, 0.0],
        fov: 40,
        roll: 0.015,
      };

    case 3:
      // Shot 3: Grandfather clock ticking - dramatic push toward antique clock dial & pocket watch
      return {
        pos: lerpV3([-0.6, 2.0, -1.6], [-1.0, 2.1, -2.1], t),
        look: [-1.9, 2.1, -4.2],
        fov: 44,
        roll: -0.015,
      };

    case 4:
      // Shot 4: Dr. Robert Liston hero boast introduction
      return {
        pos: lerpV3([-0.6, 1.8, 2.6], [-0.4, 1.6, 2.2], t),
        look: [-0.05, 1.45, 0.0],
        fov: 38,
        roll: 0.015,
      };

    case 5:
      // Shot 5: Spectators in balconies checking pocket watches
      return {
        pos: lerpV3([1.9, 2.2, -1.5], [1.6, 2.1, -1.8], t),
        look: [2.6, 1.7, -3.0],
        fov: 42,
        roll: -0.015,
      };

    case 6:
      // Shot 6: Liston shouting "Time me, gentlemen!"
      return {
        pos: lerpV3([0.0, 1.75, 2.5], [0.0, 1.65, 2.2], t),
        look: [0.0, 1.55, 0.0],
        fov: 38,
        roll: 0.0,
      };

    case 7:
      // Shot 7: High-speed blade blur
      return {
        pos: lerpV3([0.6, 1.7, 2.4], [0.3, 1.5, 2.0], t),
        look: [0.0, 1.25, 0.0],
        fov: 40,
        roll: 0.015,
      };

    case 8:
      // Shot 8: The Chaos Trifecta (amputation, fingers severed, coattails slashed)
      return {
        pos: lerpV3([-0.6, 1.8, 2.6], [-0.3, 1.6, 2.2], t),
        look: [0.0, 1.25, 0.0],
        fov: 44,
        roll: -0.015,
      };

    case 9:
      // Shot 9: Elderly doctor collapses dead from fright
      return {
        pos: lerpV3([0.6, 1.7, 2.6], [0.3, 1.5, 2.2], t),
        look: [0.15, 1.35, 0.0],
        fov: 40,
        roll: 0.015,
      };

    case 10:
      // Shot 10: Blood poisoning hospital aftermath
      return {
        pos: lerpV3([-0.6, 1.8, 2.7], [-0.3, 1.6, 2.3], t),
        look: [0.0, 1.25, 0.0],
        fov: 42,
        roll: -0.015,
      };

    case 11:
      // Shot 11: 3-Deaths Tally Reveal Card - clean full vertical framing
      return {
        pos: lerpV3([0.0, 1.52, 3.4], [0.0, 1.48, 3.0], t),
        look: [0.0, 1.48, 0.52],
        fov: 38,
        roll: 0.0,
      };

    case 12:
    default:
      // Shot 12: Closing panoramic view of amphitheater with sheepish Liston
      return {
        pos: lerpV3([0.0, 2.4, 4.2], [0.0, 2.8, 4.8], t),
        look: [0.0, 1.25, 0.0],
        fov: 46,
        roll: 0.0,
      };
  }
};

// ---------------- Depth of Field (dofAt) ----------------
// Character faces and props are ALWAYS in the protected deadzone: razor sharp!
// Background spectators and distant amphitheater walls are softly defocused.
export type DofSetting = { cInf: number; focus?: (f: number) => V3 };

export const dofAt = (f: number): DofSetting => {
  const s = shotAt(f);
  switch (s.id) {
    case 2:
      // Table & instruments focus
      return { cInf: 10, focus: () => [0.0, 1.15, 0.0] };
    case 3:
      // Clock dial focus
      return { cInf: 10, focus: () => [-1.9, 2.1, -4.2] };
    case 4:
      // Dr. Liston face focus
      return { cInf: 10, focus: () => [-0.05, 1.45, 0.0] };
    case 5:
      // Balcony spectators focus
      return { cInf: 10, focus: () => [2.6, 1.7, -3.0] };
    case 6:
      // Liston shouting face focus
      return { cInf: 10, focus: () => [0.0, 1.55, 0.0] };
    case 7:
      // Blade blur focus
      return { cInf: 10, focus: () => [0.0, 1.25, 0.0] };
    case 8:
      // Surgical action focus
      return { cInf: 8, focus: () => [0.0, 1.25, 0.0] };
    case 9:
      // Collapsing doctor focus
      return { cInf: 10, focus: () => [0.15, 1.35, 0.0] };
    case 10:
      // Hospital aftermath focus
      return { cInf: 8, focus: () => [0.0, 1.25, 0.0] };
    case 11:
      // Tally card focus
      return { cInf: 8, focus: () => [0.0, 1.48, 0.52] };
    case 1:
    case 12:
    default:
      // Wide amphitheater views: sharp
      return { cInf: 4, focus: () => [0.0, 1.25, 0.0] };
  }
};
