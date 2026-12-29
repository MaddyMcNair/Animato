// Solids and Gate Waivers for 09_liechtenstein (The Army of Eighty-One)
type Box = [number, number, number, number, number, number, string];

// Dynamic multi-scene alpine & castle setups (14 distinct locations)
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'inspection', kind: 'platoon', why: 'Military platoon drawn up in formal inspection line'},
  {key: 'campsite', kind: 'pan', why: 'Wide panoramic encampment shot with multiple tents and campfire'},
];
