// Solids and Gate Waivers for 10_rainmaker (The Rainmaker Who Drowned San Diego)
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  // Scene 5: Hatfield atop the 20-ft timber tower platform
  {key: 'chemical_tower0', kind: 'FLOOR', why: 'Hatfield standing atop 20ft wooden tower platform'},
  {key: 'chemical_tower1', kind: 'FLOOR', why: 'Hatfield standing atop 20ft wooden tower platform'},
  {key: 'chemical_tower1~', kind: 'FLOOR', why: 'Hatfield standing atop 20ft wooden tower platform'},

  // Scene 8: Officer on Lower Otay Dam crest walkway
  {key: 'dam_burst0', kind: 'FLOOR', why: 'Officer stationed on stone dam crest'},
  {key: 'dam_burst1', kind: 'FLOOR', why: 'Officer stationed on stone dam crest'},
  {key: 'dam_burst1~', kind: 'FLOOR', why: 'Officer stationed on stone dam crest'},

  // Scene 9: Citizens inside elevated wooden rowboat floating on water
  {key: 'flooded_city0', kind: 'FLOOR', why: 'Citizens seated and standing inside floating wooden rowboat'},
  {key: 'flooded_city1', kind: 'FLOOR', why: 'Citizens seated and standing inside floating wooden rowboat'},
  {key: 'flooded_city1~', kind: 'FLOOR', why: 'Citizens seated and standing inside floating wooden rowboat'},

  // Scene 10: Hatfield ascending the stone City Hall stairs
  {key: 'payday_return0', kind: 'FLOOR', why: 'Hatfield walking up stone steps of City Hall'},
  {key: 'payday_return1', kind: 'FLOOR', why: 'Hatfield walking up stone steps of City Hall'},
  {key: 'payday_return1~', kind: 'FLOOR', why: 'Hatfield walking up stone steps of City Hall'},
];
