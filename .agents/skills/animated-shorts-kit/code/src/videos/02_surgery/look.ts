import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [47.0, 'golden'],
  [55.0, 'day'],
];

export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const MOOD = (f: number) => {
  // Sepsis / death gloom between 47s and 55s
  if (f >= 1410 && f <= 1650) return 0.25;
  return 0;
};
