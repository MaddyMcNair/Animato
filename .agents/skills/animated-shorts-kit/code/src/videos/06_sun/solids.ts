// Solids and Gate Waivers for 06_sun
type Box = [number, number, number, number, number, number, string];

// Multi-biome dynamic sets: sets swap per biome (beach, space, arctic, abyss)
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
