// Solids and Gate Waivers for 05_alexander
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'horsemen_thrown1', kind: 'FLOOR', why: 'champion rider thrown through air by bucking horse'},
  {key: 'horsemen_thrown1~', kind: 'FLOOR', why: 'champion rider mounting bucking horse'},
  {key: 'horsemen_thrown2', kind: 'FLOOR', why: 'rider crashed into arena dirt floor'},
  {key: 'horsemen_thrown2~', kind: 'FLOOR', why: 'rider landing into arena dirt floor'},
  {key: 'mount_horse2', kind: 'FLOOR', why: 'young Alexander leaping into saddle'},
  {key: 'mount_horse2~', kind: 'FLOOR', why: 'young Alexander leaping into saddle'},
];
