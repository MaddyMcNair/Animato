// Solids and Gate Waivers for 08_gravity ("38 Minutes")
type Box = [number, number, number, number, number, number, string];

// Dynamic multi-scene scientific setups (33 distinct locations) keep global SOLIDS empty
// to allow per-scene environments without global cross-scene occlusion false-positives
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
