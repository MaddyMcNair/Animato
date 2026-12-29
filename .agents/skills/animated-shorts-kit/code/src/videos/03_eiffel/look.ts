import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [13.9, 'indoor'],
  [46.8, 'golden'],
  [52.2, 'day'],
  [58.0, 'golden'],
  [63.5, 'day'],
  [70.2, 'golden'],
];

export const INTERIOR = {
  shots: ['hotel', 'demolish', 'poisson', 'bribe_ask', 'bribe_pay'] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const MOOD = (f: number) => {
  // Humiliated shame gloom during shot 10
  if (f >= 1743 && f <= 1905) return 0.25;
  return 0;
};
