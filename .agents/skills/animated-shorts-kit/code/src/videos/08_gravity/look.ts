// Light and atmosphere setups per narrative beat for 38 Minutes
import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'day'],        // Surface launch hatch (0s - 13.38s)
  [13, 'workshop'],  // Tunnel descent & glowing core (13.38s - 47.53s)
  [47, 'day'],       // Pacific Ocean emergence (47.53s - 52.85s)
  [52, 'indoor'],    // Physics chalkboard comparison (52.85s - 73.05s)
  [73, 'golden'],    // Late afternoon / sunset traffic gridlock (73.05s - 79.45s)
];

export const INTERIOR = {
  shots: [
    'jump_in', 'just_fall', 'go_faster', 'twenty_minutes', 'mach_23', 'not_in_rocket',
    'pass_center', 'slow_down', 'and_down',
    'weird_part', 'shorter_tunnel', 'its_not', 'next_town', 'tunnel_flat', 'tunnel_steep', 'cancel_out', 'same_time'
  ],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

/** Deep core mood / lighting lift factor */
export const MOOD = (_f: number) => 0;
