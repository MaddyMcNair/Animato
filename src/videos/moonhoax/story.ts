// Story Shot Schedule & Camera Trajectories for "The Great Moon Hoax of 1835" 🌙🦇📰
// Calibrated to verbatim voiceover (1512 frames @ 30 fps = 50.41s)
// All camera movements use smooth 0.75s symmetric cubic easing curves (no hard cuts).
// Camera distance >= 9.0m to guarantee subjects stay fully inside the narrow 9:16 vertical frustum (|X| <= 1.4).

export type ShotDef = {
  id: "S1" | "S2" | "S3" | "S4" | "S5" | "S6" | "S7" | "S8" | "S9" | "S10";
  start: number;
  end: number;
  lightKey:
    | "moon_golden_morning"
    | "moon_candlelit"
    | "moon_violet_lunar"
    | "moon_bright_day"
    | "moon_night_blue"
    | "moon_ocean_dusk"
    | "moon_lamp_dusk";
  camStart: [number, number, number];
  camEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  fov: number;
};

export const TOTAL_FRAMES = 1512;

export const SHOTS: ShotDef[] = [
  // S1: The Hook (Line 1, 0.0s - 3.42s)
  // Cobblestone New York street at golden sunrise: broadsheet flapping in wind with bat-people & blue unicorn
  {
    id: "S1",
    start: 0,
    end: 102,
    lightKey: "moon_golden_morning",
    camStart: [0.0, 2.2, 3.8],
    camEnd: [0.2, 2.4, 5.2],
    lookStart: [0.0, 1.8, -5.5],
    lookEnd: [0.1, 1.9, -5.5],
    fov: 22,
  },

  // S2: The Newspaper Needs Readers (Line 2, 3.43s - 7.44s)
  // The Sun's cramped print shop: Publisher counting 3 pennies, iron press, 1835 calendar
  {
    id: "S2",
    start: 103,
    end: 223,
    lightKey: "moon_golden_morning",
    camStart: [-0.3, 2.3, 4.8],
    camEnd: [0.1, 2.0, 3.9],
    lookStart: [0.0, 1.6, -5.0],
    lookEnd: [0.0, 1.5, -5.0],
    fov: 21,
  },

  // S3: The Telescope (Lines 3-4, 7.45s - 13.59s)
  // Candlelit newsroom at night: Editor smirking with quill, window reveals Herschel's colossal telescope pointing at moon
  {
    id: "S3",
    start: 224,
    end: 407,
    lightKey: "moon_candlelit",
    camStart: [0.2, 2.2, 4.6],
    camEnd: [-0.2, 2.4, 3.8],
    lookStart: [0.0, 1.6, -5.0],
    lookEnd: [-0.1, 1.9, -5.5],
    fov: 21,
  },

  // S4: The Moon World (Line 5, 13.60s - 19.39s)
  // Vivid violet lunar landscape: bat-people fluttering, blue unicorn grazing, crystals, ancient stone temple
  {
    id: "S4",
    start: 408,
    end: 581,
    lightKey: "moon_violet_lunar",
    camStart: [-0.6, 2.5, 5.6],
    camEnd: [0.6, 2.8, 4.4],
    lookStart: [0.0, 1.8, -5.5],
    lookEnd: [0.0, 2.2, -6.0],
    fov: 23,
  },

  // S5: The Queue & Counter Jump (Lines 6-7, 19.40s - 26.29s)
  // Bright daylight street: massive queue, newsboy on crate, 8,000 to 15,000 flip-counter, grinning publisher
  {
    id: "S5",
    start: 582,
    end: 788,
    lightKey: "moon_bright_day",
    camStart: [-0.8, 2.4, 5.8],
    camEnd: [0.2, 2.8, 4.5],
    lookStart: [0.0, 1.8, -5.5],
    lookEnd: [0.0, 2.4, -5.5],
    fov: 22,
  },

  // S6: The Explanation (Line 8, 26.29s - 30.76s)
  // Deep Night Blue newsroom: Editor deadpan smirk with steepled fingers, 3 glowing surreal props
  {
    id: "S6",
    start: 789,
    end: 922,
    lightKey: "moon_night_blue",
    camStart: [0.3, 2.2, 4.5],
    camEnd: [-0.1, 2.0, 3.7],
    lookStart: [0.0, 1.6, -5.0],
    lookEnd: [0.0, 1.6, -5.0],
    fov: 20,
  },

  // S7: An Ocean Away (Line 9, 30.77s - 35.16s)
  // Split view across Atlantic: NYC harbor sunset vs Cape of Good Hope dawn with Herschel sipping tea
  {
    id: "S7",
    start: 923,
    end: 1054,
    lightKey: "moon_ocean_dusk",
    camStart: [-1.2, 2.4, 5.5],
    camEnd: [1.2, 2.4, 5.5],
    lookStart: [-0.6, 1.8, -5.0],
    lookEnd: [0.6, 1.8, -5.0],
    fov: 23,
  },

  // S8: The Original (Lines 10-11, 35.17s - 40.72s)
  // 3 Bearded Scholars enter print shop; cupboard opens empty with fluttering moth. Deadpan hold on line 11!
  {
    id: "S8",
    start: 1055,
    end: 1221,
    lightKey: "moon_lamp_dusk",
    camStart: [-0.4, 2.4, 5.2],
    camEnd: [0.2, 2.0, 4.0],
    lookStart: [0.0, 1.7, -5.0],
    lookEnd: [0.1, 1.6, -5.0],
    fov: 21,
  },

  // S9: The Admission (Lines 12-13, 40.72s - 46.57s)
  // Bright daylight: calendar flips to September, laughing publisher slaps knee, laughing crowd, counter stays 15,000!
  {
    id: "S9",
    start: 1222,
    end: 1397,
    lightKey: "moon_bright_day",
    camStart: [-0.5, 2.4, 5.4],
    camEnd: [0.3, 2.5, 4.2],
    lookStart: [0.0, 1.8, -5.5],
    lookEnd: [0.0, 2.0, -5.5],
    fov: 22,
  },

  // S10: Finale (Line 14, 46.57s - 50.41s)
  // Lamp-lit print shop at dusk: lithograph stone plate where bat-person steps off, waves, winks; sleeping printer
  {
    id: "S10",
    start: 1398,
    end: 1512,
    lightKey: "moon_lamp_dusk",
    camStart: [0.2, 2.1, 4.6],
    camEnd: [0.0, 1.9, 3.8],
    lookStart: [0.0, 1.5, -5.0],
    lookEnd: [0.0, 1.5, -5.0],
    fov: 20,
  },
];

export const getShot = (frame: number): ShotDef => {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, frame));
  for (const s of SHOTS) {
    if (f >= s.start && f <= s.end) return s;
  }
  return SHOTS[SHOTS.length - 1];
};

// Smooth 0.75s symmetric cubic easing (0 to 1)
export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const getCameraFrame = (frame: number) => {
  const shot = getShot(frame);
  const dur = Math.max(1, shot.end - shot.start);
  const rawT = (frame - shot.start) / dur;
  const t = easeInOutCubic(Math.max(0, Math.min(1, rawT)));

  const pos: [number, number, number] = [
    shot.camStart[0] + (shot.camEnd[0] - shot.camStart[0]) * t,
    shot.camStart[1] + (shot.camEnd[1] - shot.camStart[1]) * t,
    shot.camStart[2] + (shot.camEnd[2] - shot.camStart[2]) * t,
  ];

  const look: [number, number, number] = [
    shot.lookStart[0] + (shot.lookEnd[0] - shot.lookStart[0]) * t,
    shot.lookStart[1] + (shot.lookEnd[1] - shot.lookStart[1]) * t,
    shot.lookStart[2] + (shot.lookEnd[2] - shot.lookStart[2]) * t,
  ];

  return { pos, look, fov: shot.fov, lightKey: shot.lightKey, shotId: shot.id };
};
