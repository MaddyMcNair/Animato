import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'day'],           // Hook
  [3.65, 'day'],        // Persia fleet
  [8.05, 'golden'],     // Council panic
  [12.72, 'golden'],    // Messenger
  [20.97, 'indoor'],    // Xerxes royal tent/pavilion
  [27.36, 'day'],       // Night blockade
  [30.93, 'golden'],    // Mountain throne dawn
  [39.58, 'day'],       // Greek advance / naval battle
  [58.56, 'golden'],    // Thematic resolution / punchline
];

export const INTERIOR = {
  shots: ['king_laughs'] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const MOOD = (f: number) => {
  // Ominous blockade & king despair
  if (f >= 821 && f <= 928) return 0.20;
  if (f >= 1594 && f <= 1685) return 0.25;
  return 0;
};
