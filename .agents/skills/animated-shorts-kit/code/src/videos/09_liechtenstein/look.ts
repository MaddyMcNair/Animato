// Light and atmosphere setups per narrative beat for 09_liechtenstein (The Army of Eighty-One)
import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'day'],        // Scene 1: Hook Parade (0s - 7.60s)
  [7.60, 'indoor'],  // Scene 2: Royal Throne Room (7.60s - 12.65s)
  [12.65, 'day'],    // Scene 3: Castle Courtyard Inspection (12.65s - 18.52s)
  [18.52, 'day'],    // Scenes 4-6: High Alps & Mountain Outpost (18.52s - 30.68s)
  [30.68, 'golden'], // Scenes 7-9: Sunset Alpine Camping Trip, Beer & Campfire (30.68s - 45.38s)
  [45.38, 'day'],    // Scenes 10-11: Morning Pack Up & Crossroads (45.38s - 53.56s)
  [53.56, 'golden'], // Scene 12: Triumphant Parade Down Vaduz Street (53.56s - 58.36s)
  [58.36, 'indoor'], // Scene 13: Military Strategy Chalkboard (58.36s - 62.24s)
  [62.24, 'golden'], // Scene 14: Alpine Sun Deckchair Finale (62.24s - 67.0s)
];

export const INTERIOR = {
  shots: ['mobilization', 'casualty_math'],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
