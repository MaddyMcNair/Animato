import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0.0, 'golden'],         // Hook: warm morning golden beach
  [2.54, 'day'],           // Beach imagine
  [5.08, 'golden'],        // Cosmic poof
  [6.81, 'day'],           // Don't notice
  [7.79, 'day'],           // Sky bright
  [8.83, 'day'],           // Sea sparkles
  [9.85, 'day'],           // Sunscreen guy
  [13.18, 'golden'],       // Cosmic sunlight speed
  [15.88, 'golden'],       // 8 mins ago
  [18.20, 'day'],          // Weird part
  [19.35, 'golden'],       // Gravity speed
  [20.98, 'golden'],       // Orbit
  [24.16, 'golden'],       // Planet enjoying
  [27.27, 'golden'],       // Two things
  [28.68, 'indoor'],       // LIGHT CUTS OUT: Pitch black void!
  [29.61, 'indoor'],       // Earth lets go
  [30.71, 'indoor'],       // No sunset
  [31.61, 'indoor'],       // Total darkness
  [32.75, 'indoor'],       // Moon black
  [35.61, 'indoor'],       // Stars left
  [36.87, 'indoor'],       // Slingshot at 30 km/s
  [41.05, 'indoor'],       // Freezing week
  [43.44, 'indoor'],       // Ponds freeze
  [45.06, 'indoor'],       // -73 Celsius
  [47.85, 'indoor'],       // But the oceans?
  [48.74, 'indoor'],       // Ice blanket
  [53.59, 'indoor'],       // Deep sea vents & glowing bacteria
  [56.03, 'day'],          // Return to bright beach: So be honest
  [56.91, 'golden'],       // What would you do with your 8 minutes?
];

export const INTERIOR = {
  shots: ['light_cuts', 'earth_lets_go', 'no_sunset', 'total_darkness', 'moon_black', 'stars_left', 'earth_shoots', 'week_freezing', 'ponds_freeze', 'year_seventy_three', 'ice_blanket', 'vent_bacteria'] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const MOOD = (f: number) => {
  // Dramatic blackout between f=860 (28.68s) and f=1680 (56.0s)
  if (f >= 860 && f < 1681) return 0.25;
  return 0;
};
