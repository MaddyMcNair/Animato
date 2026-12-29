// Story & Camera Timeline for "Survivorship Bias: The Bomber Armor Mystery" ✈️🛡️
// 1080x1920 (9:16 vertical), 30 fps, 14 distinct scenes (1 sentence = 1 distinct scene)
// Slower paced voiceover (0.5s pause between sentences, 78.63s total = 2359 frames)
// Calibrated for tight 9:16 vertical framing with zero character clipping.

export const TOTAL_FRAMES = 2359;

export type ShotId =
  | "S1"
  | "S2"
  | "S3"
  | "S4"
  | "S5"
  | "S6"
  | "S7"
  | "S8"
  | "S9"
  | "S10"
  | "S11"
  | "S12"
  | "S13"
  | "S14";

export type ShotDef = {
  id: ShotId;
  name: string;
  start: number;
  end: number;
  duration: number;
  text: string;
  env:
    | "hangar"
    | "airfield"
    | "warroom"
    | "workshop"
    | "welding"
    | "takeoff"
    | "ocean"
    | "bunker"
    | "chalk_macro"
    | "hospital"
    | "heart_theater"
    | "chalkboard"
    | "seabed"
    | "finale";
};

export const SHOTS: ShotDef[] = [
  {
    id: "S1",
    name: "The Hook: Clean Armor",
    start: 0,
    end: 167,
    duration: 167,
    text: "He told the military to bolt heavy steel armor onto the parts of the airplane with zero bullet holes.",
    env: "hangar",
  },
  {
    id: "S2",
    name: "Airfield Touchdown & Panic",
    start: 167,
    end: 355,
    duration: 188,
    text: "You see, World War Two bombers are returning to base shredded like Swiss cheese, and the generals are in a panic.",
    env: "airfield",
  },
  {
    id: "S3",
    name: "Yelling Commander & Blueprint",
    start: 355,
    end: 610,
    duration: 255,
    text: "The head commander points at a bomber with wings and fuselage covered in bullet holes and yells, 'Are you blind? We need armor right where they're shooting them!'",
    env: "warroom",
  },
  {
    id: "S4",
    name: "Overloaded Plane Dilemma",
    start: 610,
    end: 763,
    duration: 153,
    text: "But the engineers can't armor the whole plane, or it'll be too heavy to get off the ground.",
    env: "workshop",
  },
  {
    id: "S5",
    name: "Welding Over Bullet Clusters",
    start: 763,
    end: 919,
    duration: 156,
    text: "So the generals order steel plates welded straight over the bullet clusters on the wings and tail.",
    env: "welding",
  },
  {
    id: "S6",
    name: "Laughing Cockpit Takeoff",
    start: 919,
    end: 1107,
    duration: 188,
    text: "The rival crews laugh at him as they fly back out to combat, convinced they've built an invincible flying fortress.",
    env: "takeoff",
  },
  {
    id: "S7",
    name: "Ocean Disaster Losses Double",
    start: 1107,
    end: 1266,
    duration: 159,
    text: "But the next week, the losses double. Planes keep vanishing over the ocean.",
    env: "ocean",
  },
  {
    id: "S8",
    name: "Bunker Lapel Grab Confrontation",
    start: 1266,
    end: 1435,
    duration: 169,
    text: "The commander grabs him by the jacket, demanding to know why the armored planes are dropping out of the sky.",
    env: "bunker",
  },
  {
    id: "S9",
    name: "Grabbing the Piece of Chalk",
    start: 1435,
    end: 1522,
    duration: 87,
    text: "That's when he grabs a piece of chalk.",
    env: "chalk_macro",
  },
  {
    id: "S10",
    name: "Walking the Hospital Ward",
    start: 1522,
    end: 1652,
    duration: 130,
    text: "You see, imagine walking through a hospital ward after a battle.",
    env: "hospital",
  },
  {
    id: "S11",
    name: "Shot in the Heart Analogy",
    start: 1652,
    end: 1969,
    duration: 317,
    text: "Every wounded soldier has been shot in the arms and legs. Do you conclude that nobody gets shot in the heart? No. The men shot in the heart never made it to the hospital.",
    env: "heart_theater",
  },
  {
    id: "S12",
    name: "Chalkboard Engine Revelation",
    start: 1969,
    end: 2085,
    duration: 116,
    text: "The bombers with bullet holes in their wings were the ones surviving.",
    env: "chalkboard",
  },
  {
    id: "S13",
    name: "Sunken in the English Channel",
    start: 2085,
    end: 2223,
    duration: 138,
    text: "The missing holes in the engine were on the planes sitting at the bottom of the English Channel.",
    env: "seabed",
  },
  {
    id: "S14",
    name: "Triumphant Planes Coming Home",
    start: 2223,
    end: 2359,
    duration: 136,
    text: "So they armored the clean spots, and the planes started coming home.",
    env: "finale",
  },
];

export const getShot = (frame: number): ShotDef => {
  for (const s of SHOTS) {
    if (frame >= s.start && frame < s.end) return s;
  }
  return SHOTS[SHOTS.length - 1];
};

export type CameraFrame = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  lightKey: string;
};

// Smooth cubic easing helper
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const getCameraFrame = (frame: number): CameraFrame => {
  const shot = getShot(frame);
  const rel = (frame - shot.start) / Math.max(1, shot.end - shot.start);
  const eRel = easeInOutCubic(rel);

  switch (shot.id) {
    case "S1": {
      // Hangar push-in: characters in foreground, 3D plane in background
      const z = 4.4 - eRel * 0.35;
      return {
        pos: [0, 1.35, z],
        look: [0, 1.0, -1.0],
        fov: 38,
        lightKey: "hangar",
      };
    }
    case "S2": {
      // Airfield tracking shot: 3D plane landing on runway, generals on sideline
      const z = 5.0 - eRel * 0.4;
      return {
        pos: [0, 1.4, z],
        look: [0, 0.95, -2.5],
        fov: 40,
        lightKey: "daylight",
      };
    }
    case "S3": {
      // War Room: Commander pointing at blueprint table
      const z = 3.3 - eRel * 0.25;
      return {
        pos: [0, 1.3, z],
        look: [0, 1.0, 0],
        fov: 36,
        lightKey: "warroom",
      };
    }
    case "S4": {
      // Workshop Overload: Heavy plane, engineers calculating
      const z = 4.0 - eRel * 0.3;
      return {
        pos: [0, 1.35, z],
        look: [0, 1.0, -1.5],
        fov: 38,
        lightKey: "daylight",
      };
    }
    case "S5": {
      // Welding Bay: Sparks flying, mechanic welding plate to wing
      const z = 3.4 - eRel * 0.2;
      return {
        pos: [0, 1.3, z],
        look: [0, 1.0, -1.0],
        fov: 36,
        lightKey: "welding",
      };
    }
    case "S6": {
      // Takeoff: 3D plane roaring down runway, crew laughing
      const z = 4.2 - eRel * 0.5;
      return {
        pos: [0, 1.35, z],
        look: [0, 1.1, -2.0],
        fov: 40,
        lightKey: "daylight",
      };
    }
    case "S7": {
      // Ocean Disaster: Wide turbulent waters, plane vanishing in mist
      const y = 1.8 - eRel * 0.2;
      const z = 6.2 - eRel * 0.4;
      return {
        pos: [0, y, z],
        look: [0, 0.8, -5.0],
        fov: 42,
        lightKey: "storm",
      };
    }
    case "S8": {
      // Bunker Lapel Grab: High-tension confrontation up close
      const z = 3.0 - eRel * 0.2;
      return {
        pos: [0, 1.25, z],
        look: [0, 1.0, 0],
        fov: 34,
        lightKey: "bunker",
      };
    }
    case "S9": {
      // Chalk Macro: Hand grasping white chalk on wooden desk
      const z = 2.0 - eRel * 0.15;
      return {
        pos: [0, 1.0, z],
        look: [0, 0.85, 0],
        fov: 30,
        lightKey: "warm_macro",
      };
    }
    case "S10": {
      // Hospital Ward: Aisle tracking, rows of beds, wounded soldiers
      const z = 4.0 - eRel * 0.35;
      return {
        pos: [0, 1.3, z],
        look: [-0.1, 0.95, -1.0],
        fov: 38,
        lightKey: "hospital",
      };
    }
    case "S11": {
      // Heart Analogy: Medical anatomical display, dramatic revelation
      const z = 3.4 - eRel * 0.3;
      return {
        pos: [0, 1.3, z],
        look: [0, 1.0, 0],
        fov: 36,
        lightKey: "medical",
      };
    }
    case "S12": {
      // Chalkboard Analysis: Diagram of bomber, circling clean engines
      const z = 3.5 - eRel * 0.25;
      return {
        pos: [0, 1.35, z],
        look: [0, 1.1, -1.0],
        fov: 38,
        lightKey: "warroom",
      };
    }
    case "S13": {
      // Seabed English Channel: Sunken plane on sea floor, caustics
      const z = 4.4 - eRel * 0.35;
      return {
        pos: [0, 1.25, z],
        look: [0, 0.3, -2.5],
        fov: 39,
        lightKey: "underwater",
      };
    }
    case "S14": {
      // Triumphant Finale: Golden morning airfield, safe return
      const z = 4.2 - eRel * 0.35;
      return {
        pos: [0, 1.35, z],
        look: [0, 1.0, -1.5],
        fov: 39,
        lightKey: "daylight_golden",
      };
    }
  }
};
