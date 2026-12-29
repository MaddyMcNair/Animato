// Light and atmosphere setups per narrative beat for 10_rainmaker (The Rainmaker Who Drowned San Diego)
import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0.0, 'golden'],    // Scene 1: Hook Drought & Heatwave (0s - 5.60s)
  [5.60, 'golden'],   // Scene 2: Bone-Dry Empty Reservoirs (5.60s - 11.97s)
  [11.97, 'day'],     // Scene 3: Hatfield Enters Town (11.97s - 19.86s)
  [19.86, 'indoor'],  // Scene 4: City Hall Bargain / Contract (19.86s - 27.31s)
  [27.31, 'day'],     // Scene 5: Chemical Tower in Mountains (27.31s - 35.68s)
  [35.68, 'golden'],  // Scene 6: Gathering Storm Shadows (35.68s - 40.17s)
  [40.17, 'day'],     // Scene 7: The Deluge / 29 Days of Rain (40.17s - 45.60s)
  [45.60, 'day'],     // Scene 8: Lower Otay Dam Burst (45.60s - 53.23s)
  [53.23, 'day'],     // Scene 9: Flooded Downtown & Rowboats (53.23s - 60.70s)
  [60.70, 'golden'],  // Scene 10: Sunshine Returns / Hatfield Returns (60.70s - 67.31s)
  [67.31, 'indoor'],  // Scene 11: The $3.5M Lawsuit Bill (67.31s - 74.40s)
];

export const INTERIOR = {
  shots: ['the_bargain', 'the_bill'],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
