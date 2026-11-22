// Timeline of the Vienna Art Academy / Adolf Hitler origin short v2:
// Timed precisely to voice/words.json (89.32 s voiceover, 91.0 s total = 2730 frames at 30 fps).
// Shot grammar: continuous cinematic glides, impact kicks on dramatic beats,
// shallow depth-of-field on dramatic close-ups, wide establishing shots for grand architecture.

export const FPS = 30;
export const TOTAL = 2730; // 91.0 seconds

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

// ---------------- 13 Shots matching approved script and words.json ----------------
export type Light = "day" | "golden";
export type Crowd =
  | "academy_arrival"    // Shot 1: 1907 Arrogant 18yo kid arriving at Academy
  | "rejection_letter"   // Shot 2: Rejection letter costing 60 million lives
  | "exam_verdict"       // Shot 3: Brutal verdict at easel: walls but zero soul
  | "bolted_doors"       // Shot 4: Doors bolted shut without high school diploma
  | "homeless_postcards" // Shot 5: 5 years in homeless shelters, charity soup, postcards
  | "wwi_trenches"       // Shot 6: WWI trenches, mustard gas attack
  | "hospital_bed"       // Shot 7: Blinded in hospital bed, surrender rage
  | "military_spy"       // Shot 8: Undercover military informant, cash envelope
  | "beer_hall_interior" // Shot 9: 1919 Munich beer hall, 25 men, DAP argument
  | "beer_hall_speech"   // Shot 10: Stands up, takes floor, hypnotic rage, room captivated
  | "party_takeover"     // Shot 11: Club invites spy, stamped with swastika, total control
  | "hitler_reveal"      // Shot 12: Climax reveal: "That failed art student was Adolf Hitler"
  | "ironic_loop";       // Shot 13: Ironic loop ending: rejected portfolio & spy paycheck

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
  // Shot 1: 1907 Vienna Academy Arrival (0.09s - 6.90s voice)
  { id: 1, a: 0, b: 210, light: "day", crowd: "academy_arrival", tau: (t) => t, sunAz: 75, sunEl: 48 },
  // Shot 2: Rejection letter & walk out (6.91s - 11.09s voice)
  { id: 2, a: 210, b: 340, light: "day", crowd: "rejection_letter", tau: (t) => t, sunAz: 45, sunEl: 55 },
  // Shot 3: Brutal verdict at easel (11.10s - 17.47s voice)
  { id: 3, a: 340, b: 530, light: "day", crowd: "exam_verdict", tau: (t) => t, sunAz: 40, sunEl: 50 },
  // Shot 4: Doors bolted shut (17.48s - 22.09s voice)
  { id: 4, a: 530, b: 670, light: "day", crowd: "bolted_doors", tau: (t) => t, sunAz: 50, sunEl: 40 },
  // Shot 5: Homeless shelters & watercolor postcards (22.10s - 30.65s voice)
  { id: 5, a: 670, b: 925, light: "golden", crowd: "homeless_postcards", tau: (t) => t, sunAz: 20, sunEl: 18 },
  // Shot 6: WWI trenches & mustard gas (30.66s - 35.70s voice)
  { id: 6, a: 925, b: 1070, light: "day", crowd: "wwi_trenches", tau: (t) => t, sunAz: 65, sunEl: 35 },
  // Shot 7: Hospital bed with eye bandage & rage (35.70s - 41.33s voice)
  { id: 7, a: 1070, b: 1245, light: "day", crowd: "hospital_bed", tau: (t) => t, sunAz: 35, sunEl: 45 },
  // Shot 8: Undercover military informant (41.34s - 48.60s voice)
  { id: 8, a: 1245, b: 1465, light: "golden", crowd: "military_spy", tau: (t) => t, sunAz: 15, sunEl: 20 },
  // Shot 9: 1919 Munich beer hall (48.81s - 59.00s voice)
  { id: 9, a: 1465, b: 1775, light: "golden", crowd: "beer_hall_interior", tau: (t) => t, sunAz: 30, sunEl: 25 },
  // Shot 10: Failed painter stands up / hypnotic rage (59.01s - 68.38s voice)
  { id: 10, a: 1775, b: 2060, light: "golden", crowd: "beer_hall_speech", tau: (t) => t, sunAz: 25, sunEl: 22 },
  // Shot 11: Swastika stamping & party takeover (68.39s - 79.00s voice)
  { id: 11, a: 2060, b: 2375, light: "golden", crowd: "party_takeover", tau: (t) => t, sunAz: 20, sunEl: 20 },
  // Shot 12: THE CLIMAX REVEAL: Adolf Hitler (79.01s - 81.66s voice)
  { id: 12, a: 2375, b: 2460, light: "golden", crowd: "hitler_reveal", tau: (t) => t, sunAz: 6, sunEl: 10 },
  // Shot 13: Ironic loop ending: portfolio & beer hall paycheck (81.67s - 91.0s voice)
  { id: 13, a: 2460, b: TOTAL, light: "golden", crowd: "ironic_loop", tau: (t) => t, sunAz: 10, sunEl: 15 },
];

/** Crossfades between distinct scene locations */
export const XFADE: Record<number, number> = {
  2: 6,
  3: 8,
  4: 6,
  5: 8,
  6: 8,
  7: 8,
  8: 8,
  9: 8,
  10: 6,
  11: 6,
  12: 6,
  13: 8,
};

/** White flash transition on the dramatic reveal (frame 2375) */
export const FLASH_AT = 2375;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

/** Layers to draw at frame f: base shot plus crossfade layer */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    if (f >= s.a && f < s.b) {
      const dur = XFADE[s.id];
      if (dur && f < s.a + dur && s.id > 1) {
        const u = smooth((f - s.a) / dur);
        return [{ id: s.id - 1, alpha: 1 - u }, { id: s.id, alpha: u }];
      }
      return [{ id: s.id, alpha: 1 }];
    }
  }
  return [{ id: SHOTS[SHOTS.length - 1].id, alpha: 1 }];
};

// ---------------- Cameras & Choreography ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type CamKey = { f: number; dur?: number; cut?: boolean; s: (f: number) => Cam };

/** Camera choreography per shot */
export const CAMS: Record<number, CamKey[]> = {
  // Shot 1: 1907 Vienna arrival - tracking with 18yo kid strutting up the Academy steps
  1: [{
    f: 0,
    dur: 210,
    s: (f) => {
      const u = smooth(f / 210);
      const az = 10.5 - 6.5 * u;
      const ay = u * 0.8;
      return {
        pos: [-0.6 + 0.2 * u, 1.35 + ay, az + 3.6],
        look: [0.0, 1.35 + ay, az - 5.0],
        fov: 42,
        roll: 0.01,
      };
    },
  }],

  // Shot 2: Rejection letter macro & walk out in daze
  2: [{
    f: 210,
    dur: 130,
    s: (f) => {
      const u = smooth((f - 210) / 130);
      return {
        pos: [0.12, 2.15, -18.2 - 0.4 * u],
        look: [0.05, 1.85, -20.6],
        fov: 32 - 2 * u,
        roll: -0.01,
      };
    },
  }],

  // Shot 3: Brutal verdict at easel - professors gesturing dismissively
  3: [{
    f: 340,
    dur: 190,
    s: (f) => {
      const u = smooth((f - 340) / 190);
      return {
        pos: [0.05 + 0.1 * u, 2.15, -17.4 - 0.3 * u],
        look: [0.05, 1.85, -20.5],
        fov: 38 - 2 * u,
        roll: 0.012,
      };
    },
  }],

  // Shot 4: Colossal doors slammed shut & bolted shut
  4: [{
    f: 530,
    dur: 140,
    s: (f) => {
      const u = smooth((f - 530) / 140);
      return {
        pos: [0.0, 2.8 - 0.2 * u, -16.2 + 0.2 * u],
        look: [0.0, 5.2 + 0.4 * u, -21.8],
        fov: 46 - 2 * u,
        roll: -0.015,
      };
    },
  }],

  // Shot 5: Homeless shelter alley & selling watercolor postcards
  5: [{
    f: 670,
    dur: 255,
    s: (f) => {
      const u = smooth((f - 670) / 255);
      return {
        pos: [30.4 + 0.3 * u, 1.35, 30.2 + 0.8 * u],
        look: [32.8, 1.35, 33.5],
        fov: 38 - 2 * u,
        roll: 0.015,
      };
    },
  }],

  // Shot 6: WWI Trenches & Mustard Gas Attack
  6: [{
    f: 925,
    dur: 145,
    s: (f) => {
      const u = smooth((f - 925) / 145);
      return {
        pos: [-90.2, 1.45, 23.5 + 4.5 * u],
        look: [-90.0, 1.55, 31.0 + 4.5 * u],
        fov: 42,
        roll: -0.01,
      };
    },
  }],

  // Shot 7: Hospital Bed with Eye Bandage & Hysterical Surrender Rage
  7: [{
    f: 1070,
    dur: 175,
    s: (f) => {
      const u = smooth((f - 1070) / 175);
      return {
        pos: [-91.8 + 0.2 * u, 1.38, 67.8 + 0.8 * u],
        look: [-90.0, 1.25, 70.8],
        fov: 34 - 3 * u,
        roll: 0.018,
      };
    },
  }],

  // Shot 8: Undercover military informant taking cash & spy orders
  8: [{
    f: 1245,
    dur: 220,
    s: (f) => {
      const u = smooth((f - 1245) / 220);
      return {
        pos: [-25.2 + 0.1 * u, 1.6, 21.6 + 0.4 * u],
        look: [-25.2, 1.4, 24.8],
        fov: 38 - 2 * u,
        roll: -0.012,
      };
    },
  }],

  // Shot 9: 1919 Munich Beer Hall interior (25 men, DAP argument)
  9: [{
    f: 1465,
    dur: 310,
    s: (f) => {
      const u = smooth((f - 1465) / 310);
      return {
        pos: [79.8 + 0.4 * u, 2.15, -14.5 - 2.5 * u],
        look: [80.0, 1.65, -26.5],
        fov: 45 - 2 * u,
        roll: 0.01,
      };
    },
  }],

  // Shot 10: Failed postcard painter stands up, hypnotic orator rage, captivates room
  10: [{
    f: 1775,
    dur: 285,
    s: (f) => {
      const u = smooth((f - 1775) / 285);
      return {
        pos: [77.4 + 0.2 * u, 1.55 + 0.1 * u, -19.4 - 0.4 * u],
        look: [75.8, 1.95, -22.2],
        fov: 36 - 3 * u,
        roll: -0.015,
      };
    },
  }],

  // Shot 11: Swastika stamping & total party takeover
  11: [{
    f: 2060,
    dur: 315,
    s: (f) => {
      const u = smooth((f - 2060) / 315);
      return {
        pos: [80.0, 1.65, -17.2 - 0.4 * u],
        look: [80.0, 1.35, -21.2],
        fov: 38 - 3 * u,
        roll: 0.01,
      };
    },
  }],

  // Shot 12: THE CLIMAX REVEAL: Adolf Hitler silhouette & face!
  12: [{
    f: 2375,
    dur: 85,
    s: (f) => {
      const u = smooth((f - 2375) / 85);
      return {
        pos: [80.0, 2.22, 32.0 + 1.2 * u],
        look: [80.0, 2.58, 42.0],
        fov: 34 - 3 * u,
        roll: 0.0,
      };
    },
  }],

  // Shot 13: Ironic loop ending: rejected portfolio & spy paycheck
  13: [{
    f: 2460,
    dur: 270,
    s: (f) => {
      const u = smooth((f - 2460) / 270);
      return {
        pos: [0.0, 2.0 + 0.15 * u, 1.9 + 0.8 * u],
        look: [0.0, 1.6, -1.0],
        fov: 38 + 2 * u,
        roll: -0.008,
      };
    },
  }],
};

/** Impact shakes that decay over 7 frames */
export const KICKS: Record<number, number> = {
  345: 0.02,   // Brutal verdict impact
  535: 0.035,  // Doors slammed shut impact
  930: 0.02,   // Mustard gas shell impact
  1780: 0.025, // Orator stands up impact
  2065: 0.03,  // Swastika stamp impact
  2375: 0.04,  // Climax reveal impact ("was Adolf Hitler")
};

export const camAt = (id: number, f: number): Cam => {
  const keys = CAMS[id];
  if (!keys || keys.length === 0) {
    return { pos: [0, 2, 10], look: [0, 2, 0], fov: 40, roll: 0 };
  }
  let c = keys[0].s(f);
  // Impact kick flip-shake
  for (const [kf, kAmp] of Object.entries(KICKS)) {
    const fn = Number(kf);
    if (f >= fn && f < fn + 7) {
      const decay = 1 - (f - fn) / 7;
      const flip = (f - fn) % 2 === 0 ? 1 : -1;
      c = {
        ...c,
        roll: c.roll + flip * kAmp * decay,
        pos: [c.pos[0] + flip * 0.04 * decay, c.pos[1], c.pos[2]],
      };
    }
  }
  return c;
};

// ---------------- Depth of Field (dofAt) ----------------
export type DofSetting = { cInf: number; focus?: (f: number) => V3 };

export const dofAt = (f: number): DofSetting => {
  const s = shotAt(f);
  switch (s.id) {
    case 2:
      // Macro closeup on the rejection letter
      return { cInf: 16, focus: () => [0.0, 2.38, -21.1] };
    case 3:
      // Examination room easel focus
      return { cInf: 12, focus: () => [0.15, 1.85, -20.5] };
    case 5:
      // Postcard seller on bench
      return { cInf: 14, focus: () => [32.8, 1.35, 33.5] };
    case 7:
      // Hospital bed blinded soldier focus
      return { cInf: 15, focus: () => [-90.0, 1.25, 70.8] };
    case 10:
      // Beer hall speech focus
      return { cInf: 14, focus: () => [76.0, 2.15, -22.2] };
    case 11:
      // Swastika stamping document focus
      return { cInf: 15, focus: () => [80.0, 1.30, -21.2] };
    case 12:
      // Climax reveal: sharp focus on Hitler silhouette & face
      return { cInf: 16, focus: () => [80.0, 2.58, 42.0] };
    case 13:
      // Split table callback card focus
      return { cInf: 12, focus: () => [0.0, 1.6, -1.0] };
    case 1:
    case 4:
    case 6:
    case 8:
    case 9:
    default:
      // Wide / medium shots remain crisp
      return { cInf: 4 };
  }
};
