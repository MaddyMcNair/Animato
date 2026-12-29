// Cut-out character parts (Ricks-Clips / flat-cartoon look): every body part is painted ONCE into its own Canvas2D
// texture (cached by key) and mounted on an alpha-tested plane by rig.tsx. Units are metres; canvas drawings use a
// y-DOWN frame whose origin is the part's pivot (anchor).
import * as THREE from 'three';
export const INK = '#2b2920';   // LINE-AGENT: source is olive-brown because the day grade/colour pass pulls dark G down ~15: renders ~#2d2122 like RC (ring median); old #241726 rendered #24092d magenta-black

// ---------- skeleton (metres, adult, before Look.scale) ----------
export const SK = {
  T: 0.18, S: 0.18, FH: 0.035,          // FACES: thigh, shin, ankle height - legs ~0.8 head heights (RC 0.6-0.9; was 0.30/0.29 = 1.3-1.6)
  HX: 0.06,                             // hip half spacing (front view; narrower body)
  NECK: 0.49, HC: 0.205,                // neck pivot above hips, head centre above neck
  SX: 0.135, SY: 0.375,                 // shoulder (front view) relative to hips (arms hug the narrower body)
  UA: 0.215, FA: 0.2,                   // upper arm, forearm (hands hang at the hip line, not the knees)
  RX: 0.258, RY: 0.252,                 // FACES: head radii - white ball, h:w ~0.96 after SHAPES (RC 0.9-1.05)
  TOP: 0.56, BOT: 0.075,                // body top above hips / bottom below hips
};
/** FACES: leg length removed vs the old rig (m) - in-car seats and props that sat on the old hip height move up/down by this */
export const LEG_DROP = 0.23;
/** ENGINE v1.1: props sized to the short-legged cast. Shopping cart scale (handle 1.0 m -> 0.65 m, just above the hips; heads stay above the basket) */
export const CART_K = 0.65;
/** FACES: every head is an unlit near-white ball (RC #fcf7f4, luma 0.97-1.0); Look.skin is kept for big bare arms only */
export const FACE = '#fdf9f6';
const OUT = 0.0135;                     // main outline width (m) ~2.8% of head width (reference 2.5-3.2%)
const INK_DX = 0.005, INK_DY = 0.007;   // SHAPE: brush weight - ink is heavier on the lower/back edge (offset ink under the fill)
const LIMB = '#3a2a2c';                 // stick limbs (reference: dark sticks + ball hands)
const LIMB_INK = 0.0105;                // limb/hand/foot outline (was 9 mm)

export type Who = 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid' | 'magee' | 'preacher' | 'rancher' | 'cop'
  | 'nurse' | 'teacher' | 'banker' | 'oldman' | 'paperboy' | 'mechanic' | 'baker'
  | 'themistocles' | 'xerxes' | 'greek_captain' | 'greek_sailor' | 'sicinnus' | 'persian_general' | 'persian_soldier' | 'persian_scribe'
  | 'alexander' | 'philip' | 'dealer' | 'courtier' | 'rider'
  | 'sergeant' | 'bob_young' | 'bob_soldier' | 'bob_alaska' | 'bob_iconic' | 'alexander_william' | 'student' | 'tunnel_hero' | 'swimmer_hero' | 'driver_hero'
  | 'prince_johann' | 'captain_alois' | 'soldier_franz' | 'officer_austrian'
  | 'charles_hatfield' | 'mayor_dupee' | 'councilman_clerk';
export type View = 'front' | 'side' | 'back';
type HairStyle = 'part' | 'bob' | 'bun' | 'slick' | 'kid' | 'wave' | 'anastole' | 'afro';
type HatKind = 'fedora' | 'cloche' | 'cap' | 'boater' | 'corinthian_helm' | 'hoplite_helm' | 'persian_crown' | 'persian_tiara' | 'scribe_band' | 'royal_diadem' | 'af_cap';
type Outfit = 'suit' | 'vest' | 'overalls' | 'dress' | 'kid' | 'greek_armor' | 'greek_chiton' | 'greek_youth' | 'greek_robe' | 'persian_king' | 'persian_armor' | 'military' | 'chambray';
export type Look = {
  skin: string; hair: string; hairStyle: HairStyle; hat?: HatKind; hatCol?: string; hatBand?: string;
  outfit: Outfit; main: string; second: string; accent: string; pants?: string; apron?: boolean; dots?: string; lace?: boolean;
  glasses?: boolean; mustache?: boolean; beard?: 'greek' | 'royal' | 'bob'; scar?: boolean; bigArms?: boolean; scale?: number; headK?: number; wide?: number; shoe?: string;
};
// 1930s Oklahoma cast, palette kept to the set's oranges / teals / creams
export const LOOKS: Record<Who, Look> = {
  goldman: {skin: '#f7e4d2', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449', apron: true, glasses: true, shoe: '#2a1d1a'},
  woman: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#2f6f73', hatBand: '#f2e3c0', outfit: 'dress', main: '#d0532f', second: '#f4ead6', accent: '#7a2f1c', dots: '#f2e3c0', shoe: '#4a2418'},
  man: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#5a5866', outfit: 'overalls', main: '#ece0c6', second: '#4f7fa0', accent: '#f2b234', bigArms: true, mustache: true, wide: 1.18, shoe: '#3a2620'},
  grandma: {skin: '#f8e9dc', hair: '#dedbe4', hairStyle: 'bun', outfit: 'dress', main: '#8f6aa8', second: '#f7f0e2', accent: '#f2b234', lace: true, glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  youngman: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', outfit: 'vest', main: '#f2b234', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', shoe: '#3a2620'},
  youngwoman: {skin: '#fbeadb', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', scale: 0.97, shoe: '#7a3b22'},
  shopper: {skin: '#f7e4d2', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#d0532f', hatBand: '#f2b234', outfit: 'dress', main: '#5b7fb5', second: '#f4ead6', accent: '#2c3449', dots: '#e9dcc0', shoe: '#2a1d1a'},
  shopper2: {skin: '#dcae8c', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#4a4a58', hatBand: '#d0532f', outfit: 'suit', main: '#a8443a', second: '#f4ead6', accent: '#2f6f73', pants: '#3a3a48', mustache: true, shoe: '#2a1d1a'},
  kid: {skin: '#f8e6d6', hair: '#7a4a2a', hairStyle: 'kid', hat: 'cap', hatCol: '#2f6f73', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#7a3b22', scale: 0.64, headK: 1.12, shoe: '#3a2620'},
  magee: {skin: '#f4dcc6', hair: '#b8b4b0', hairStyle: 'part', hat: 'fedora', hatCol: '#8a6a48', hatBand: '#3a2a1e', outfit: 'suit', main: '#6b5440', second: '#f4ead6', accent: '#b2391f', pants: '#4a3a2c', glasses: true, mustache: true, shoe: '#2a1d1a'},
  preacher: {skin: '#f2d4b8', hair: '#2a2024', hairStyle: 'part', hat: 'fedora', hatCol: '#26242c', hatBand: '#4a4650', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#f8f4ea', pants: '#24232a', shoe: '#1a1618'},
  rancher: {skin: '#e2b48e', hair: '#6a4a2a', hairStyle: 'part', hat: 'fedora', hatCol: '#c89a5a', hatBand: '#6a3a1e', outfit: 'vest', main: '#8a5a32', second: '#e8d8b8', accent: '#b2391f', pants: '#4a5a7a', mustache: true, wide: 1.1, shoe: '#5a3a22'},
  cop: {skin: '#f0d0b2', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#e8eaf0', accent: '#d8b040', pants: '#26324e', mustache: true, shoe: '#16161c'},
  // ---- 7 more for the free kit ----
  nurse: {skin: '#f8e6d6', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#f8f4ea', hatBand: '#3f9a8c', outfit: 'dress', main: '#f4f1ea', second: '#3f9a8c', accent: '#3f9a8c', shoe: '#f4f1ea'},
  teacher: {skin: '#f6e0cc', hair: '#5a3a26', hairStyle: 'bun', outfit: 'dress', main: '#e0a040', second: '#f4ead6', accent: '#7a3b22', glasses: true, shoe: '#4a2418'},
  banker: {skin: '#f0d8c2', hair: '#2a2024', hairStyle: 'slick', hat: 'fedora', hatCol: '#1e1e26', hatBand: '#6a6a78', outfit: 'suit', main: '#4a4a58', second: '#f8f4ea', accent: '#b2391f', pants: '#3a3a46', mustache: true, shoe: '#16161c'},
  oldman: {skin: '#f4dcc6', hair: '#e6e2dc', hairStyle: 'part', hat: 'cap', hatCol: '#6b5240', outfit: 'vest', main: '#8a6a48', second: '#efe2c8', accent: '#2f6f73', pants: '#5a4a3a', glasses: true, scale: 0.96, shoe: '#3a2620'},
  paperboy: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'kid', hat: 'cap', hatCol: '#b2391f', outfit: 'kid', main: '#e8d8b8', second: '#5a5866', accent: '#b2391f', scale: 0.7, headK: 1.1, shoe: '#2a1d1a'},
  mechanic: {skin: '#e8c4a4', hair: '#3a2a22', hairStyle: 'part', hat: 'cap', hatCol: '#2a5f9a', outfit: 'overalls', main: '#d8d0c0', second: '#2a5f9a', accent: '#d0532f', bigArms: true, wide: 1.12, shoe: '#2a1d1a'},
  baker: {skin: '#f8e6d6', hair: '#c89a5a', hairStyle: 'wave', outfit: 'dress', main: '#d0607a', second: '#fbf3e0', accent: '#8a3a5a', apron: true, dots: '#fbf3e0', shoe: '#7a3b22'},
  // ---- 480 BC Ancient Greek & Persian Cast (Battle of Salamis) ----
  themistocles: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'part', hat: 'corinthian_helm', hatCol: '#d49b38', hatBand: '#b8292f', outfit: 'greek_armor', main: '#c98e32', second: '#f4ead6', accent: '#1d4068', beard: 'greek', mustache: true, shoe: '#6b4423'},
  xerxes: {skin: '#e8c29e', hair: '#1e1618', hairStyle: 'slick', hat: 'persian_crown', hatCol: '#e5b53b', hatBand: '#7a1632', outfit: 'persian_king', main: '#68142e', second: '#e8c458', accent: '#287a8c', beard: 'royal', mustache: true, scale: 1.06, shoe: '#5c1428'},
  greek_captain: {skin: '#efd0b2', hair: '#3a2820', hairStyle: 'part', hat: 'hoplite_helm', hatCol: '#b8832a', hatBand: '#244569', outfit: 'greek_armor', main: '#9e6e2c', second: '#ece4d2', accent: '#244569', beard: 'greek', shoe: '#5a3a20'},
  greek_sailor: {skin: '#e8c09c', hair: '#241b18', hairStyle: 'wave', outfit: 'greek_chiton', main: '#ece4d2', second: '#2b527a', accent: '#8a5a32', bigArms: true, wide: 1.12, shoe: '#5a3a20'},
  sicinnus: {skin: '#f0d2b6', hair: '#4a3222', hairStyle: 'kid', outfit: 'greek_chiton', main: '#d4be98', second: '#7a5a3a', accent: '#8c3b2b', scale: 0.86, headK: 1.08, shoe: '#6b472a'},
  persian_general: {skin: '#e6be9a', hair: '#21181a', hairStyle: 'slick', hat: 'persian_tiara', hatCol: '#7a1f3d', hatBand: '#e0b03b', outfit: 'persian_armor', main: '#4a1d2d', second: '#d4a337', accent: '#246670', beard: 'royal', mustache: true, shoe: '#3a1a22'},
  persian_soldier: {skin: '#e4bc98', hair: '#241a1c', hairStyle: 'part', hat: 'persian_tiara', hatCol: '#38586b', hatBand: '#b84a39', outfit: 'persian_armor', main: '#7a2b32', second: '#c99b42', accent: '#2a5a68', beard: 'greek', shoe: '#3a1a22'},
  persian_scribe: {skin: '#ebd0b0', hair: '#261c1e', hairStyle: 'slick', hat: 'scribe_band', hatCol: '#f2e4c4', hatBand: '#b8832a', outfit: 'persian_king', main: '#d99b38', second: '#f5ebd6', accent: '#6e1732', mustache: true, shoe: '#4a311c'},
  // ---- 344 BC Ancient Macedonian Cast (The Horse Nobody Could Ride) ----
  alexander: {skin: '#f2d8be', hair: '#d49b35', hairStyle: 'anastole', outfit: 'greek_youth', main: '#e8dcbe', second: '#9e3624', accent: '#d4a23b', scale: 0.88, headK: 1.05, shoe: '#5a381e'},
  philip: {skin: '#e8be96', hair: '#2a1e16', hairStyle: 'part', hat: 'royal_diadem', hatCol: '#e5b53b', hatBand: '#6e1d2c', outfit: 'greek_armor', main: '#781d32', second: '#d4a23b', accent: '#e8dcbe', beard: 'royal', mustache: true, scar: true, scale: 1.06, wide: 1.12, shoe: '#4a2818'},
  dealer: {skin: '#e0b48a', hair: '#3a241a', hairStyle: 'part', outfit: 'greek_chiton', main: '#8c603a', second: '#d4be98', accent: '#2a5a68', beard: 'greek', mustache: true, scale: 0.98, shoe: '#4a2c1a'},
  courtier: {skin: '#edd0b2', hair: '#4a3224', hairStyle: 'slick', hat: 'scribe_band', hatCol: '#d4be98', hatBand: '#781d32', outfit: 'greek_robe', main: '#6a3a48', second: '#e8dcbe', accent: '#c99232', mustache: true, scale: 1.0, wide: 1.08, shoe: '#3a2028'},
  rider: {skin: '#e8be96', hair: '#241a16', hairStyle: 'part', hat: 'hoplite_helm', hatCol: '#a8782a', hatBand: '#8a2820', outfit: 'greek_armor', main: '#8a5a2a', second: '#e4d8c0', accent: '#244569', mustache: true, scale: 0.98, shoe: '#4a2818'},
  // ---- 1942-1995 The Man Who Stopped Shouting (Bob Ross Documentary) ----
  sergeant: {skin: '#f2d6bd', hair: '#3a2a22', hairStyle: 'part', hat: 'af_cap', hatCol: '#3b4d3c', hatBand: '#1c1b22', outfit: 'military', main: '#3b4d3c', second: '#ece2cc', accent: '#d4af37', pants: '#313e31', mustache: true, wide: 1.14, shoe: '#1a1816'},
  bob_young: {skin: '#f6d8be', hair: '#4a2f1c', hairStyle: 'part', outfit: 'overalls', main: '#d8cfbe', second: '#3b587a', accent: '#c48b32', pants: '#3b587a', shoe: '#3a241a'},
  bob_soldier: {skin: '#f6d8be', hair: '#4a2f1c', hairStyle: 'part', hat: 'af_cap', hatCol: '#3b4d3c', hatBand: '#1c1b22', outfit: 'military', main: '#3b4d3c', second: '#ece2cc', accent: '#d4af37', pants: '#313e31', shoe: '#1a1816'},
  bob_alaska: {skin: '#f6d8be', hair: '#4a2f1c', hairStyle: 'part', hat: 'cap', hatCol: '#2f4858', outfit: 'chambray', main: '#a8443a', second: '#ece4d2', accent: '#243b4d', pants: '#243b4d', shoe: '#2a1d1a'},
  bob_iconic: {skin: '#fbe3ce', hair: '#54361e', hairStyle: 'afro', outfit: 'chambray', main: '#6d9bc3', second: '#f4ede2', accent: '#3b6a94', pants: '#2c3c54', mustache: true, beard: 'bob', shoe: '#422818'},
  alexander_william: {skin: '#f4d2ba', hair: '#e4dfd8', hairStyle: 'wave', outfit: 'chambray', main: '#f4ede2', second: '#9e3624', accent: '#3d4a66', mustache: true, apron: true, shoe: '#3a2016'},
  student: {skin: '#f6dac2', hair: '#3a261c', hairStyle: 'bob', outfit: 'chambray', main: '#e8dcbe', second: '#8f6aa8', accent: '#d0532f', shoe: '#2c221e'},
  // ---- 38 Minutes (Gravity Short) ----
  tunnel_hero: {skin: '#f4d2ba', hair: '#2a1f1a', hairStyle: 'slick', hat: 'cap', hatCol: '#eab308', hatBand: '#18181b', outfit: 'suit', main: '#eab308', second: '#1e293b', accent: '#f97316', pants: '#1e293b', glasses: true, shoe: '#18181b'},
  swimmer_hero: {skin: '#f8d7be', hair: '#7a3b22', hairStyle: 'slick', outfit: 'kid', main: '#f8d7be', second: '#06b6d4', accent: '#0891b2', pants: '#06b6d4', glasses: false, shoe: '#06b6d4'},
  driver_hero: {skin: '#f2d6bd', hair: '#3a2a22', hairStyle: 'part', hat: 'cap', hatCol: '#451a03', outfit: 'suit', main: '#78350f', second: '#fef3c7', accent: '#dc2626', pants: '#334155', mustache: true, shoe: '#1a1816'},
  // ---- 1866 Liechtenstein Army (The Army of Eighty-One) ----
  prince_johann: {skin: '#f6d8be', hair: '#3a241a', hairStyle: 'slick', hat: 'cap', hatCol: '#991b1b', hatBand: '#facc15', outfit: 'military', main: '#991b1b', second: '#fef3c7', accent: '#facc15', pants: '#1e1b4b', mustache: true, shoe: '#18181b'},
  captain_alois: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#15803d', hatBand: '#facc15', outfit: 'military', main: '#15803d', second: '#fef3c7', accent: '#b91c1c', pants: '#14532d', mustache: true, wide: 1.12, shoe: '#18181b'},
  soldier_franz: {skin: '#f8d7be', hair: '#7a3b22', hairStyle: 'part', hat: 'cap', hatCol: '#16a34a', hatBand: '#facc15', outfit: 'military', main: '#16a34a', second: '#fef3c7', accent: '#b91c1c', pants: '#14532d', shoe: '#18181b'},
  officer_austrian: {skin: '#f4d2ba', hair: '#4a3224', hairStyle: 'slick', hat: 'cap', hatCol: '#1e40af', hatBand: '#facc15', outfit: 'military', main: '#1e40af', second: '#f8fafc', accent: '#facc15', pants: '#1e3a8a', mustache: true, scale: 1.04, shoe: '#18181b'},
  // ---- 1916 Charles Hatfield San Diego Cast ----
  charles_hatfield: {skin: '#f4d2ba', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#fef08a', hatBand: '#1e3a8a', outfit: 'vest', main: '#0284c7', second: '#f8fafc', accent: '#ea580c', pants: '#1e293b', mustache: true, scale: 1.0, shoe: '#18181b'},
  mayor_dupee: {skin: '#f2d6bd', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#1e293b', hatBand: '#dc2626', outfit: 'suit', main: '#1e293b', second: '#f8fafc', accent: '#eab308', pants: '#0f172a', mustache: true, wide: 1.18, scale: 1.05, shoe: '#0f172a'},
  councilman_clerk: {skin: '#f6d8be', hair: '#e2e8f0', hairStyle: 'part', outfit: 'suit', main: '#475569', second: '#f1f5f9', accent: '#2563eb', pants: '#334155', glasses: true, scale: 0.98, shoe: '#1e293b'},
};

// ---------- SHAPE language per character (see review_shape/SHAPE_GUIDE.md) ----------
/** head: w/h = width/height factor, jaw = widening toward the chin (+) or egg-narrowing (-), sq = superellipse exponent (2 = ellipse,
 *  >2 = squarer jaw), sk = shear (head leans, asymmetry). body: lean = top shift (front view), belly = front bulge (side view).
 *  hat: tilt (rad, front view; + = clockwise on screen). */
type Shape = {w: number; h: number; jaw: number; sq: number; sk: number; lean: number; tilt: number};
export const SHAPES: Record<Who, Shape> = {   // FACES: all heads are balls now (h:w 0.95-1.0, sq 2.0-2.45, widest at the cheeks)
  goldman:    {w: 1.03, h: 0.97, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1},       // dumpling, proud
  woman:      {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},  // round egg, pert cloche
  man:        {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},     // squarish ball, strong
  grandma:    {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},    // soft pear
  youngman:   {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2},     // ball, rakish boater
  youngwoman: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // round egg
  shopper:    {w: 1.02, h: 0.98, jaw: 0.03, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16},   // round
  shopper2:   {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},  // squarish
  kid:        {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.22},      // round, cap askew
  magee:      {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},   // ball, inventor
  preacher:   {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0.0},     // narrowest ball, stiff
  rancher:    {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},    // wide square jaw
  cop:        {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},         // square jaw, upright
  // Free kit additions
  nurse:      {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.1, sk: -0.02, lean: 0.015, tilt: 0.1},
  teacher:    {w: 1.0, h: 0.98, jaw: -0.02, sq: 2.15, sk: 0.01, lean: -0.012, tilt: -0.1},
  banker:     {w: 1.04, h: 0.97, jaw: 0.12, sq: 2.35, sk: 0.02, lean: 0.01, tilt: 0.12},
  oldman:     {w: 1.02, h: 0.96, jaw: 0.12, sq: 2.05, sk: -0.02, lean: 0.018, tilt: 0.0},
  paperboy:   {w: 1.0, h: 1.0, jaw: -0.04, sq: 2.1, sk: 0.03, lean: -0.02, tilt: -0.15},
  mechanic:   {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.4, sk: 0.02, lean: 0.0, tilt: 0.1},
  baker:      {w: 1.06, h: 0.96, jaw: 0.15, sq: 2.3, sk: 0.01, lean: 0.012, tilt: -0.1},
  // Greek & Persian cast
  themistocles: {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0.1},
  xerxes:     {w: 1.02, h: 0.99, jaw: 0.06, sq: 2.15, sk: -0.02, lean: 0.0, tilt: 0.0},
  greek_captain: {w: 1.04, h: 0.97, jaw: 0.12, sq: 2.35, sk: 0.02, lean: 0.015, tilt: 0.12},
  greek_sailor:  {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.2, sk: 0.01, lean: -0.01, tilt: -0.1},
  sicinnus:   {w: 1.0, h: 0.99, jaw: 0.02, sq: 2.1, sk: -0.01, lean: 0.02, tilt: 0.05},
  persian_general: {w: 1.04, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.02, lean: -0.015, tilt: -0.12},
  persian_soldier: {w: 1.02, h: 0.98, jaw: 0.06, sq: 2.2, sk: 0.01, lean: 0.01, tilt: 0.08},
  persian_scribe:  {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.1, sk: -0.02, lean: -0.01, tilt: 0.0},
  // Alexander cast
  alexander:  {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.15, sk: 0.02, lean: 0.015, tilt: 0.15},
  philip:     {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.4, sk: 0.01, lean: -0.01, tilt: -0.12},
  dealer:     {w: 1.02, h: 0.98, jaw: 0.08, sq: 2.25, sk: -0.02, lean: 0.02, tilt: 0.1},
  courtier:   {w: 1.01, h: 0.99, jaw: 0.04, sq: 2.15, sk: 0.01, lean: -0.015, tilt: -0.08},
  rider:      {w: 1.02, h: 0.98, jaw: 0.06, sq: 2.2, sk: 0.02, lean: 0.01, tilt: 0.1},
  // Bob Ross cast
  sergeant:   {w: 1.06, h: 0.97, jaw: 0.15, sq: 2.45, sk: 0.02, lean: 0.0, tilt: 0.12},
  bob_young:  {w: 1.0, h: 1.0, jaw: -0.02, sq: 2.1, sk: 0.03, lean: -0.015, tilt: -0.1},
  bob_soldier:{w: 1.02, h: 0.99, jaw: 0.04, sq: 2.2, sk: 0.02, lean: 0.01, tilt: 0.08},
  bob_alaska: {w: 1.02, h: 0.99, jaw: 0.05, sq: 2.2, sk: 0.02, lean: 0.012, tilt: 0.1},
  bob_iconic: {w: 1.03, h: 0.98, jaw: 0.06, sq: 2.2, sk: 0.01, lean: 0.015, tilt: 0.12},
  alexander_william: {w: 1.04, h: 0.97, jaw: 0.12, sq: 2.35, sk: -0.02, lean: -0.01, tilt: -0.1},
  student:    {w: 1.0, h: 0.99, jaw: -0.04, sq: 2.1, sk: -0.02, lean: 0.015, tilt: 0.05},
  tunnel_hero: {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: 0.02, lean: 0.012, tilt: 0.1},
  swimmer_hero: {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: -0.02, lean: -0.01, tilt: -0.08},
  driver_hero: {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: 0.01, lean: 0.015, tilt: 0.05},
  prince_johann:   {w: 1.03, h: 0.98, jaw: 0.10, sq: 2.3, sk: 0.02, lean: 0.015, tilt: 0.04},
  captain_alois:   {w: 1.04, h: 0.98, jaw: 0.12, sq: 2.4, sk: -0.02, lean: 0.0, tilt: -0.06},
  soldier_franz:   {w: 1.01, h: 0.99, jaw: 0.06, sq: 2.2, sk: 0.02, lean: 0.012, tilt: 0.08},
  officer_austrian:{w: 1.02, h: 0.99, jaw: 0.08, sq: 2.3, sk: -0.02, lean: -0.01, tilt: -0.05},
  charles_hatfield:{w: 1.01, h: 1.0, jaw: -0.02, sq: 2.2, sk: 0.03, lean: -0.02, tilt: -0.18},
  mayor_dupee:     {w: 1.05, h: 0.97, jaw: 0.15, sq: 2.45, sk: 0.02, lean: 0.01, tilt: 0.06},
  councilman_clerk:{w: 1.0, h: 0.98, jaw: 0.05, sq: 2.15, sk: -0.02, lean: 0.015, tilt: -0.04},
};
type Pt = [number, number];
/** filled brush stroke along a quadratic curve p0-c-p1 with width w0 -> wm (middle) -> w1 (pointed or blunt ends) */
function brush(g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col = INK) {
  const N = 18, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;   // LINEWEIGHT: peak at 42 % (heavier start), long taper to the tip
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}
/** brush-weight outline: the ink shape shifted down/back, painted UNDER the fill -> heavier lower edge, lighter top edge */
// LINE-AGENT: the heavy side is now drawn by inkRibbon (screen-space lower-right drop, see INK_W). inkUnder only seals the fill edge
// (no offset, thin) - the old +x/+y offset + 0.6*OUT stroke added a uniform 4-5 mm that kept the thin (upper-left) side too heavy.
function inkUnder(g: G, path: () => void, k = 1) { void INK_DX; void INK_DY; void k; g.save(); rawInk++; g.beginPath(); path(); g.lineWidth = OUT * INK_W.under; g.strokeStyle = INK; g.stroke(); rawInk--; g.fillStyle = INK; g.fill(); g.restore(); }
function poly(g: G, pts: Pt[]) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); }
/** head silhouette: superellipse with jaw widening, shear and (side view) a forward chin */
function headPts(who: Who, view: View, rx: number, ry: number): Pt[] {
  const S = SHAPES[who], out: Pt[] = [], n = S.sq, N = 72, sk = view === 'back' ? -S.sk : S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);   // y down: +1 = chin
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h;
    x += sk * rx * (y / ry);
    if (view === 'side') x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);   // chin forward, skull back
    out.push([x, y]);
  }
  return out;
}
/** body silhouette ("sack"): elliptical shoulders (us), profile through the widest point, rounded or sharp hem corners (ub) */
type Sack = {t: number; m: number; my: number; b: number; us: number; ub: number; hem: number; lean: number; fr: number; bk: number};
function sackPts(top: number, bot: number, S: Sack): Pt[] {
  const N = 48, h = bot - top, side = (sgn: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let w: number;
      if (u < S.my) { const k = u / S.my; w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - S.my) / (1 - S.my); w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2)); }
      const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);                            // circular corner radii
      if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));     // shoulder rounding
      if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));   // hem corner rounding
      w = Math.max(0, w);
      const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
      w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;                                       // front belly / flatter back
      pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
    }
    return pts;
  };
  const R = side(1), Lf = side(-1).reverse(), hem: Pt[] = [];
  for (let i = 1; i < 8; i++) { const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8); hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]); }
  return [...R, ...hem, ...Lf];
}


// ---------- LINEWEIGHT: variable-width ink (see SHAPE_GUIDE "Line weight") ----------
// Every Canvas2D stroke() on a part texture is intercepted: the current path (recorded by patched path methods) is re-drawn as a filled
// ribbon whose width varies along the path. Closed outlines: heavy on the lower/left (shadow) side, thin on the upper/right (light) side,
// slow hand-drawn wobble, offset slightly outward. Open thin lines: tapered to points at both ends, belly toward the start.
let rawInk = 0;                                   // >0: strokes are used as geometry (limb sticks, ink grow) -> pass through untouched
// LINE-AGENT ---------------------------------------------------------------------------------------------------------------------------
// RC measurement (31 heads, 5 videos, agents/line/REPORT.md): outline weight is a fixed SCREEN-space "drop" toward the LOWER RIGHT
// (heaviest ~60 deg below the right horizontal, plateau from the right side round to the bottom), thinnest at the upper left. It does NOT
// follow the scene light (indoor / day / night / sunset all the same) and does NOT flip when the character faces the other way.
// Silhouette (head interior width HW): thin side 2.1 % HW, heavy side 7.5 % HW (ratio ~3.5); inner lines ~1.5-2.4 %, brows ~3 %.
// The old code used the opposite side (heavy lower-LEFT, L = (0.5,-0.87) towards an upper-right light) with ratio ~1.5 after render.
// HOOK: INK_W.ang is the heavy direction (deg, screen, y down, 0 = right, 90 = down). Textures are cached canvases, so it is a static
// value (changing it per frame would re-rasterise every part); setInkFlip(dir) makes mirrored rigs (scale.x < 0) keep it in screen space.
export const INK_W = {
  ang: 55,          // heavy direction on screen (deg, y down)
  min: 0.66,        // thin-side width  = min * lineWidth  (OUT 13.5 mm -> 8.9 mm = 1.7 % HW, renders ~2.1 % like RC)
  max: 3.0,         // heavy-side width = max * lineWidth  (-> 40 mm = 7.7 % HW, RC lower-right 7.5-8 %)
  c0: -0.1,         // profile: s = clamp((cos(d) - c0) / (1 - c0))^p  -> broad plateau right..bottom, falls off by ~150 deg from the peak
  p: 0.8,
  inner: 0.35,      // share of the width that lies INSIDE the path (the rest grows outward, like RC's drop under the fill)
  under: 0.2,       // inkUnder seal stroke (x OUT)
  strLo: 0.006, strHi: 0.0135,   // closed lines thinner than strLo stay uniform (buttons, seams); full contrast from strHi (silhouettes)
};
let inkFlip = 1;
/** LINE-AGENT: optional silhouette weight 0..1 per canvas point. Edges of a part that lie INSIDE another filled part (hair over the face)
 *  are interior lines in RC: thin, no drop. null = every closed outline is a silhouette. */
let inkSil: ((x: number, y: number) => number) | null = null;
/** LINE-AGENT: call with the rig's x-mirror sign before requesting a character's textures (mirrored parts get their own cache entries) */
export function setInkFlip(d: number) { inkFlip = d < 0 ? -1 : 1; }
const LIGHT: Pt = [0.5, -0.866];                  // (legacy, unused by LINE-AGENT) direction TOWARDS the light (screen, y down): upper right
type SubP = {pts: Pt[]; closed: boolean};
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g: G, sp: SubP, lw: number) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2; if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022); const n = pts.length; if (n < 3) return;
  // arc length, tangents (window +-2), orientation
  const s: number[] = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i: number) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
  let area = 0; if (closed) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1, ph = hash(pts[0][0], pts[0][1]) * 6.283;
  const str = Math.min(1, Math.max(0.3, (lw - 0.003) / 0.009));     // thin interior lines vary less than silhouettes
  const Lh: Pt[] = [], Rh: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - 2)], b = pts[idx(i + 2)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty * sgn, ny = -tx * sgn;                                // outward (closed) / left (open)
    let w: number, off = 0;
    if (closed) {
      // LINE-AGENT: RC drop profile - heavy toward HX (screen lower right, mirrored rigs flip it back), thin at the opposite side
      const W = INK_W, hx = inkFlip * Math.cos(W.ang * Math.PI / 180), hy = Math.sin(W.ang * Math.PI / 180);
      const cs = nx * hx + ny * hy, sh = Math.pow(Math.min(1, Math.max(0, (cs - W.c0) / (1 - W.c0))), W.p);
      const st = Math.min(1, Math.max(0, (lw - W.strLo) / (W.strHi - W.strLo)));
      const sil = inkSil ? inkSil(pts[i][0], pts[i][1]) : 1;            // interior edges (hair over the face): thin side width, no drop
      let f = 1 + (W.min + (W.max - W.min) * sh * sil - 1) * st;               // silhouettes 0.66 .. 2.45 x lw; thin closed details ~uniform
      const u = s[i];
      f *= 1 + 0.07 * Math.sin(6.283 * u / 0.31 + ph) + 0.04 * Math.sin(6.283 * u / 0.117 + 2 * ph);   // hand-drawn wobble (slightly calmer)
      const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
      const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y)); f *= 1 - 0.14 * Math.min(1, turn / 1.2);   // sharp corners slim down
      const wmin = lw * (1 + (W.min - 1) * st);
      w = lw * Math.max(0.45, f); off = w / 2 - W.inner * Math.min(w, wmin * 1.3);   // inner edge hugs the fill, the drop grows outward
    } else {
      const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
      w = lw * (0.22 + 1.0 * Math.pow(Math.sin(Math.PI * up), 0.75));  // pointed ends, belly near the start
    }
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]); Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
  }
  g.beginPath();
  if (closed) { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); g.closePath(); g.moveTo(...Rh[n - 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  else { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  g.fillStyle = g.strokeStyle as string; g.fill('nonzero');
}
function installInk(g: any) {
  let subs: SubP[] = [], cur: SubP | null = null;
  const wrap = (name: string, fn: (...a: any[]) => void) => { const o = g[name].bind(g); g[name] = (...a: any[]) => { if (!rawInk) fn(...a); return o(...a); }; };
  const last = (): Pt => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
  const add = (x: number, y: number) => { if (!cur) { cur = {pts: [], closed: false}; subs.push(cur); } cur.pts.push([x, y]); };
  wrap('beginPath', () => { subs = []; cur = null; });
  wrap('moveTo', (x, y) => { cur = {pts: [[x, y]], closed: false}; subs.push(cur); });
  wrap('lineTo', (x, y) => add(x, y));
  wrap('quadraticCurveTo', (cx, cy, x, y) => { const p = last(); for (let i = 1; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y); } });
  wrap('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const p = last(); for (let i = 1; i <= 18; i++) { const t = i / 18, u = 1 - t; add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); } });
  const arcs = (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) => {
    let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot);
    const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) { const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry; add(x + px * cr - py * sr, y + px * sr + py * cr); }
    if (full && cur) cur.closed = true;
  };
  wrap('arc', (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap('rect', (x, y, w, h) => { cur = {pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true}; subs.push(cur); cur = null; });
  wrap('closePath', () => { if (cur) { cur.closed = true; cur = null; } });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (rawInk || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth as number; const keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();       // thick open lines are geometry (straps, belts, handles)
    const snap = subs.slice(); rawInk++;
    for (const q of snap) { if (q.pts.length < 2) continue; if (!q.closed && thick) { g.beginPath(); g.moveTo(...q.pts[0]); for (const p of q.pts.slice(1)) g.lineTo(...p); g.lineWidth = lw; orig(); } else inkRibbon(g, q, lw); }
    rawInk--; g.fillStyle = keep; g.lineWidth = lw; subs = snap;
  };
}

// ---------- texture cache ----------
type G = CanvasRenderingContext2D;
export type PartTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, PartTex>();
function mk(key: string, w: number, h: number, ax: number, ay: number, ppm: number, draw: (g: G) => void): PartTex {
  if (inkFlip < 0) key += '|inkM';   // LINE-AGENT: mirrored rig -> own texture with the heavy side flipped back to screen lower-right
  const hit = cache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; installInk(g);
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
const inkS = (g: G, w = OUT, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const fillInk = (g: G, col: string, w = OUT) => { g.fillStyle = col; g.fill(); inkS(g, w); };
const SHADE = '#cfc3d6';
export const FACE_SH = {dx: 0.10, dy: -0.045, col: '#d6cbdd', brim: 0.45};
/** FACE-AGENT: heads, hair-on-head and hat crowns are lit per frame in the shader (faceLight.ts) -> no baked cel band / crescent / brim band */
export const FACE_DYN = true;
const dynBand = (g: G, path: () => void, dx: number, dy: number, col?: string) => { if (!FACE_DYN) celBand(g, path, dx, dy, col); };   // FACE-AGENT
// SHADE v10 face shading (test values)                     // multiply colour of the single cel band (cool lilac, like the set's toon ramp)
/** single cel band: multiply the crescent that is inside `path` but outside `path` shifted by (dx, dy) */
function celBand(g: G, path: () => void, dx: number, dy: number, col = SHADE) {
  g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
let rs = 1; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

// ---------- primitive shapes (limbs, hands, feet): ink layer = same shapes grown by the outline width ----------
/** c circle, k stick, e ellipse, t TAPERED stick [x0,y0,x1,y1,w0,w1] (round caps), p polygon (round joins) */
type Prim = {c?: [number, number, number]; k?: [number, number, number, number, number]; e?: [number, number, number, number, number]; t?: [number, number, number, number, number, number]; p?: Pt[]};
function prims(g: G, ps: Prim[], col: string, grow: number) {
  rawInk++; try { primsRaw(g, ps, col, grow); } finally { rawInk--; }
}
function primsRaw(g: G, ps: Prim[], col: string, grow: number) {
  g.fillStyle = col; g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) { g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2); g.fill(); }
    if (p.k) { g.moveTo(p.k[0], p.k[1]); g.lineTo(p.k[2], p.k[3]); g.lineWidth = p.k[4] + 2 * grow; g.stroke(); }
    if (p.e) { ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]); g.fill(); }
    if (p.t) { const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a); g.lineTo(x1 + nx * b, y1 + ny * b); g.lineTo(x1 - nx * b, y1 - ny * b); g.lineTo(x0 - nx * a, y0 - ny * a); g.closePath(); g.fill();
      g.beginPath(); g.arc(x0, y0, a, 0, 7); g.fill(); g.beginPath(); g.arc(x1, y1, b, 0, 7); g.fill(); }
    if (p.p) { poly(g, p.p); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow; g.lineJoin = 'round'; g.stroke(); } }
  }
}
function primTex(key: string, ps: Prim[], col: string, inkW: number, box: [number, number, number, number], ppm = 900, drop = true) {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012;
  // LINE-AGENT: limbs rotate with the pose, so a texture-space heavy side is meaningless -> RC-like uniform sticks (drop=false);
  // upright parts (hands, feet) get the RC screen-space drop toward the lower right (was lower-left).
  const dx = inkFlip * Math.cos(INK_W.ang * Math.PI / 180), dy = Math.sin(INK_W.ang * Math.PI / 180);
  return {
    ink: mk(key + ':ink' + (drop ? '' : ':u'), x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => {
      if (!drop) { prims(g, ps, INK, inkW * 0.4); return; }
      prims(g, ps, INK, inkW * 0.4); g.save(); g.translate(inkW * 0.75 * dx, inkW * 0.75 * dy); prims(g, ps, INK, inkW * 0.5); g.restore(); }),

    fill: mk(key + ':fill', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => prims(g, ps, col, 0)),
  };
}
export type InkFill = ReturnType<typeof primTex>;

/** a limb segment hanging DOWN from its pivot (length len). kinds: arm / leg / bigU (strong upper arm) / bigF */
// SHAPE: limbs taper toward the extremity (thigh 32->28 mm, shin 28->23, upper arm 27->23, forearm 23->19); widths match at the joints
const LIMB_W: Record<string, [number, number]> = {leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062]};
export function limbTex(kind: 'arm' | 'fore' | 'leg' | 'shin' | 'bigU' | 'bigF', len: number, skin = '#f2d6bd'): InkFill {
  const [w, w1] = LIMB_W[kind];
  const col = kind === 'bigU' || kind === 'bigF' ? skin : LIMB;
  const ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}];
  if (kind === 'bigU') ps.push({e: [0.012, len * 0.45, 0.058, 0.08, 0]});   // biceps bulge
  const t = primTex(`limb:${kind}:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2], 900, false);   // LINE-AGENT: uniform stick ink
  if (kind === 'bigU') { // rolled cream sleeve over the shoulder end (drawn into the fill layer)
    const k2 = `limb:bigU:${len.toFixed(3)}:${col}:sleeve`;
    const f = t.fill; t.fill = mk(k2, f.w, f.h, f.ax, f.ay, 900, (g) => {
      prims(g, ps, col, 0);
      g.save(); g.beginPath(); g.rect(-0.08, -0.07, 0.17, 0.13); g.clip(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.lineWidth = w + 0.004; g.strokeStyle = '#ece0c6'; g.stroke();
      g.beginPath(); g.moveTo(-w / 2 - 0.004, 0.055); g.quadraticCurveTo(0, 0.07, w / 2 + 0.004, 0.055); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); g.restore();
    });
  }
  return t;
}
export type HandK = 'fist' | 'open' | 'point' | 'thumb';
export function handTex(kind: HandK, big = false, skin = '#f2d6bd'): InkFill {
  const r = big ? 0.048 : 0.03, col = big ? skin : LIMB;
  const ps: Prim[] = [];
  if (kind === 'fist') ps.push({c: [0, 0.008, r]});
  if (kind === 'open') ps.push({e: [0, 0.018, r * 1.05, r * 1.3, 0]}, {e: [r * 0.95, 0.0, r * 0.38, r * 0.62, -0.7]});
  if (kind === 'point') ps.push({c: [0, 0.006, r]}, {k: [0, 0.01, 0, r + 0.05, r * 0.5]});
  if (kind === 'thumb') ps.push({c: [0, 0.008, r * 1.05]}, {k: [0, 0, 0, r + 0.035, r * 0.75]});
  return primTex(`hand:${kind}:${big}:${col}`, ps, col, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06]);
}
/** shoe at the ankle; side view points to +x. SHAPE: a wedge - square heel, tapered toe that tips up (was an ellipse) */
export function footTex(view: View, col: string, small = false): InkFill {
  const k = small ? 0.8 : 1;
  const ps: Prim[] = view === 'side'
    ? [{p: [[-0.03 * k, -0.002], [0.025 * k, -0.006], [0.07 * k, 0.004], [0.098 * k, 0.012 * k], [0.09 * k, 0.03 * k], [-0.026 * k, 0.03 * k], [-0.034 * k, 0.02 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}]
    : [{p: [[-0.024 * k, -0.002], [0.024 * k, -0.002], [0.044 * k, 0.026 * k], [0.03 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.044 * k, 0.026 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}];
  return primTex(`foot2:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.08, -0.03, 0.11, 0.05]);
}

// ---------- body (anchor = hips) ----------
function bean(g: G, wt: number, wb: number, top: number, bot: number, bulge = 1.05) {
  const h = bot - top, rt = Math.min(wt / 2, h * 0.36), rb = Math.min(wb / 2, h * 0.2);
  const mx = (Math.max(wt, wb) / 2) * bulge, my = top + h * 0.55;
  g.moveTo(0, top);
  g.bezierCurveTo(wt * 0.36, top, wt / 2, top + rt * 0.3, wt / 2, top + rt);
  g.bezierCurveTo(mx, my - h * 0.15, mx, my + h * 0.12, wb / 2, bot - rb);
  g.bezierCurveTo(wb / 2, bot - rb * 0.2, wb * 0.32, bot, 0, bot);
  g.bezierCurveTo(-wb * 0.32, bot, -wb / 2, bot - rb * 0.2, -wb / 2, bot - rb);
  g.bezierCurveTo(-mx, my + h * 0.12, -mx, my - h * 0.15, -wt / 2, top + rt);
  g.bezierCurveTo(-wt / 2, top + rt * 0.3, -wt * 0.36, top, 0, top);
  g.closePath();
}
export function bodyDims(L: Look, view: View) {
  const wd = (L.wide ?? 1) * 0.84, dress = L.outfit === 'dress' || L.outfit === 'persian_king' || L.outfit === 'greek_robe';   // FACES: bodies 16 % narrower -> head ~1.15-1.25x body width
  return view === 'side' ? {wt: 0.27 * wd, wb: (dress ? 0.42 : 0.31) * wd} : {wt: 0.36 * wd, wb: (dress ? 0.52 : 0.41) * wd};
}
/** SHAPE: one silhouette family per outfit (see SHAPE_GUIDE): suit = trapezoid sack with firm shoulders and squared hem corners,
 *  dress = A-line (narrow rounded shoulders, flared sharp-cornered hem), overalls = broad barrel, vest = long capsule, kid = round pod.
 *  Side view: belly bulges forward, back is flatter. Front view: a small per-character lean (asymmetry). */
export function sackFor(who: Who, view: View): Sack {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), side = view === 'side', ln = view === 'front' ? SHAPES[who].lean : view === 'back' ? -SHAPES[who].lean : 0.012;
  const fr = side ? 0.1 : 0, bk = side ? 0.07 : 0;
  switch (L.outfit) {
    case 'suit': return {t: wt / 2, m: wb / 2 * 1.04, my: 0.6, b: wb / 2 * 0.95, us: 0.2, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'dress': return {t: wt / 2 * 0.88, m: wb / 2 * 0.98, my: 0.97, b: wb / 2, us: 0.24, ub: 0.03, hem: 0.016, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'overalls': return {t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 0.004, lean: ln, fr: side ? 0.12 : 0, bk};
    case 'vest': return {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr, bk};
    case 'greek_armor': return {t: wt / 2 * 1.05, m: wb / 2 * 0.96, my: 0.48, b: wb / 2 * 1.02, us: 0.28, ub: 0.07, hem: 0.006, lean: ln, fr: fr * 1.05, bk};
    case 'greek_chiton': case 'greek_youth': return {t: wt / 2 * 0.98, m: wb / 2 * 0.98, my: 0.52, b: wb / 2 * 1.04, us: 0.25, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'greek_robe': return {t: wt / 2 * 1.02, m: wb / 2 * 1.02, my: 0.55, b: wb / 2 * 1.08, us: 0.24, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'persian_king': return {t: wt / 2 * 1.04, m: wb / 2 * 1.04, my: 0.58, b: wb / 2 * 1.06, us: 0.24, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'persian_armor': return {t: wt / 2 * 1.06, m: wb / 2 * 0.98, my: 0.5, b: wb / 2 * 1.02, us: 0.28, ub: 0.07, hem: 0.006, lean: ln, fr: fr * 1.05, bk};
    case 'military': return {t: wt / 2 * 1.06, m: wb / 2 * 1.02, my: 0.52, b: wb / 2 * 0.95, us: 0.26, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'chambray': return {t: wt / 2 * 1.02, m: wb / 2 * 1.04, my: 0.58, b: wb / 2 * 0.96, us: 0.25, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    default: return {t: wt / 2, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.88, us: 0.32, ub: 0.2, hem: 0.0, lean: ln, fr, bk};
  }
}
export function bodyTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + 0.1;
  const pts = sackPts(top, bot, sackFor(who, view));
  return mk(`body:${who}:${view}`, W, SK.TOP + SK.BOT + 0.1, W / 2, SK.TOP + 0.04, 900, (g) => {
    const P = () => poly(g, pts);
    inkUnder(g, P);
    const side = view === 'side', back = view === 'back', fx = side ? 1 : 0; // fx: details shift to the front edge in side view
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    const thin = 0.0075;
    const lineP = (pts: [number, number][], w = thin, col = INK) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const band = (y0: number, y1: number, col: string) => { g.fillStyle = col; g.fillRect(-0.5, y0, 1, y1 - y0); lineP([[-0.5, y0], [0.5, y0]]); };
    if (L.outfit === 'suit') {
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!side && !back) lineP([[0, bot - 0.08], [0, bot]], 0.005, 'rgba(36,23,38,.5)');
      if (L.apron) { // grocer's apron over the suit
        if (back) { lineP([[-0.3, -0.2], [0.3, -0.2]], 0.02, '#efe4cc'); lineP([[-0.04, -0.2], [-0.07, -0.12]], 0.014, '#efe4cc'); lineP([[0.04, -0.2], [0.07, -0.12]], 0.014, '#efe4cc'); }
        else {
          g.beginPath(); if (side) { g.moveTo(-0.02, -0.22); g.lineTo(0.3, -0.22); g.lineTo(0.3, bot + 0.02); g.lineTo(0.0, bot + 0.02); g.closePath(); }
          else { g.moveTo(-0.15, -0.22); g.lineTo(0.15, -0.22); g.lineTo(0.17, bot - 0.005); g.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 0.005); g.closePath(); }
          g.fillStyle = '#efe4cc'; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
          lineP([[-0.3, -0.225], [0.3, -0.225]], 0.014, '#efe4cc'); lineP([[-0.3, -0.232], [0.3, -0.232]], 0.004); lineP([[-0.3, -0.216], [0.3, -0.216]], 0.004);
          if (!side) { g.beginPath(); g.rect(-0.07, -0.15, 0.14, 0.07); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
        }
      }
      if (back) { lineP([[0, top + 0.06], [0, bot - 0.09]], 0.005, 'rgba(36,23,38,.45)'); g.beginPath(); g.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI); g.fillStyle = L.second; g.fill(); }
      else {
        const cx = fx * 0.085, vw = side ? 0.04 : 0.078;
        g.beginPath(); g.moveTo(cx - vw, top + 0.015); g.lineTo(cx + (side ? 0.01 : 0), top + 0.2); g.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015); g.closePath(); fillInk(g, L.second, thin);
        // tie
        const tx = cx + (side ? 0.035 : 0);
        g.beginPath(); g.moveTo(tx - 0.02, top + 0.035); g.lineTo(tx + 0.02, top + 0.035); g.lineTo(tx + 0.013, top + 0.062); g.lineTo(tx - 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(tx - 0.013, top + 0.062); g.lineTo(tx - 0.027, top + 0.19); g.lineTo(tx, top + 0.225); g.lineTo(tx + 0.027, top + 0.19); g.lineTo(tx + 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        lineP([[tx - 0.018, top + 0.12], [tx + 0.022, top + 0.1]], 0.006, 'rgba(255,255,255,.35)');
        // lapels + opening + buttons
        lineP([[cx - vw, top + 0.015], [cx - 0.02, top + 0.22]], thin); if (!side) lineP([[cx + vw, top + 0.015], [cx + 0.02, top + 0.22]], thin);
        if (!side) { lineP([[0, top + 0.21], [0, L.apron ? -0.22 : bot - 0.085]], 0.005, 'rgba(36,23,38,.55)'); for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.012, y, 0.011, 0, 7); fillInk(g, '#d9c9a8', 0.004); } }
        else for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.115, y, 0.01, 0, 7); fillInk(g, '#d9c9a8', 0.004); }
        if (!side) { g.beginPath(); g.moveTo(-0.13, top + 0.16); g.lineTo(-0.095, top + 0.13); g.lineTo(-0.08, top + 0.16); g.closePath(); fillInk(g, '#f4ead6', 0.004); lineP([[-0.14, top + 0.163], [-0.07, top + 0.163]], 0.005); }
      }
    } else if (L.outfit === 'vest') {
      // cream shirt, mustard sweater vest, bow tie, trousers
      g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants!);
      g.beginPath();
      if (back) { g.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06); }
      else if (side) { g.moveTo(-0.5, top + 0.06); g.lineTo(0.06, top + 0.05); g.lineTo(0.13, top + 0.2); g.lineTo(0.5, top + 0.2); g.lineTo(0.5, -0.075); g.lineTo(-0.5, -0.075); g.closePath(); }
      else { g.moveTo(-0.5, top + 0.06); g.lineTo(-0.07, top + 0.04); g.lineTo(0, top + 0.21); g.lineTo(0.07, top + 0.04); g.lineTo(0.5, top + 0.06); g.lineTo(0.5, -0.07); g.lineTo(0.05, -0.07); g.lineTo(0, -0.04); g.lineTo(-0.05, -0.07); g.lineTo(-0.5, -0.07); g.closePath(); }
      g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
      // knit ribbing
      g.save(); g.clip(); for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 0.003, 'rgba(36,23,38,.12)'); g.restore();
      if (!back) {
        const bx = side ? 0.115 : 0;
        if (!side) for (const y of [top + 0.26, top + 0.33, top + 0.4]) { g.beginPath(); g.arc(0, y, 0.009, 0, 7); fillInk(g, '#f4ead6', 0.004); }
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx - 0.05, top + 0.02); g.lineTo(bx - 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx + 0.05, top + 0.02); g.lineTo(bx + 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.arc(bx, top + 0.047, 0.013, 0, 7); fillInk(g, L.accent, 0.005);
      }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24'); g.fillStyle = '#e8c060'; if (!back) g.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
    } else if (L.outfit === 'overalls') {
      // collar of the work shirt
      if (!back) { g.beginPath(); const cx = side ? 0.09 : 0; g.moveTo(cx - 0.08, top + 0.01); g.lineTo(cx - 0.01, top + 0.07); g.lineTo(cx - 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        g.beginPath(); g.moveTo(cx + 0.08, top + 0.01); g.lineTo(cx + 0.01, top + 0.07); g.lineTo(cx + 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        for (const y of [top + 0.1, top + 0.15]) { g.beginPath(); g.arc(cx, y, 0.008, 0, 7); fillInk(g, '#fff', 0.004); } }
      // plaid hint
      for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 0.006, 'rgba(208,83,47,.22)');
      for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 0.006, 'rgba(208,83,47,.22)');
      band(-0.17, bot + 0.1, L.second);
      const strap = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.05; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.035; g.strokeStyle = L.second; g.stroke(); };
      if (back) { strap(-0.13, top + 0.02, 0.08, -0.17); strap(0.13, top + 0.02, -0.08, -0.17); }
      else {
        const bx = side ? 0.06 : 0, bw = side ? 0.1 : 0.12;
        strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0.0); if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0.0);
        g.beginPath(); g.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17); fillInk(g, L.second, thin);
        g.beginPath(); g.rect(bx - 0.055, top + 0.23, 0.11, 0.08); g.setLineDash([0.008, 0.007]); g.lineWidth = 0.004; g.strokeStyle = '#e8c060'; g.stroke(); g.setLineDash([]);
        for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) { g.beginPath(); g.arc(x, top + 0.19, 0.014, 0, 7); fillInk(g, L.accent, 0.005); }
        if (!side) lineP([[0, -0.1], [0, bot]], 0.005, 'rgba(36,23,38,.45)');
      }
    } else if (L.outfit === 'dress') {
      if (L.dots) { g.fillStyle = L.dots; let r = 0; for (let y = top + 0.03; y < bot; y += 0.055, r++) for (let x = -0.33 + (r % 2) * 0.0325; x < 0.34; x += 0.065) { g.beginPath(); g.arc(x, y, 0.0085, 0, 7); g.fill(); } }
      // belt
      g.fillStyle = L.accent; g.fillRect(-0.5, -0.215, 1, 0.032); lineP([[-0.5, -0.215], [0.5, -0.215]], 0.006); lineP([[-0.5, -0.183], [0.5, -0.183]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046); fillInk(g, '#f2e3c0', 0.005); }
      else { g.beginPath(); g.ellipse(-0.035, -0.2, 0.035, 0.02, 0.3, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(0.035, -0.2, 0.035, 0.02, -0.3, 0, 7); fillInk(g, L.accent, 0.005); }
      // skirt pleats + hem
      for (const x of [-0.12, -0.04, 0.04, 0.12]) lineP([[x * 0.8, -0.16], [x * 1.25, bot - 0.02]], 0.004, 'rgba(36,23,38,.28)');
      g.beginPath(); for (let x = -0.3; x <= 0.3; x += 0.03) g.lineTo(x, bot - 0.04 + Math.sin(x * 100) * 0.006); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke();
      // collar
      if (!back) {
        const cx = side ? 0.08 : 0;
        const petal = (s: number) => { g.beginPath(); g.moveTo(cx, top + 0.03); g.quadraticCurveTo(cx + s * 0.1, top + 0.0, cx + s * 0.11, top + 0.055); g.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06); g.closePath(); fillInk(g, L.second, 0.0065);
          if (L.lace) { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + s * (0.02 + k * 0.026), top + 0.085 - k * 0.006, 0.011, 0, Math.PI); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke(); } } };
        if (!side) petal(-1); petal(1);
        if (L.lace) { g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.022, 0.028, 0, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.011, 0.015, 0, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); }
        else for (const y of [top + 0.13, top + 0.19, top + 0.25]) { g.beginPath(); g.arc(cx + (side ? 0.04 : 0), y, 0.009, 0, 7); fillInk(g, L.second, 0.004); }
      } else { g.beginPath(); g.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI); fillInk(g, L.second, 0.006); }
    } else if (L.outfit === 'kid') {
      // striped shirt, shorts, suspenders
      for (let y = top + 0.04; y < -0.1; y += 0.07) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-0.5, y, 1, 0.025); }
      band(-0.12, bot + 0.1, L.second);
      const sus = (x0: number, x1: number) => { g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, -0.12); g.lineWidth = 0.032; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.02; g.strokeStyle = L.accent; g.stroke(); };
      if (back) { sus(-0.12, 0.08); sus(0.12, -0.08); }
      else if (side) sus(0.0, 0.07);
      else { sus(-0.1, -0.085); sus(0.1, 0.085); for (const x of [-0.085, 0.085]) { g.beginPath(); g.arc(x, -0.12, 0.012, 0, 7); fillInk(g, '#f2e3c0', 0.004); } }
    } else if (L.outfit === 'greek_armor') {
      // pleated white/cream chiton hem peeking beneath pteruges
      band(-0.075, bot + 0.1, L.second);
      for (const x of [-0.12, -0.06, 0, 0.06, 0.12]) lineP([[x * 0.85, -0.075], [x * 1.15, bot]], 0.0045, 'rgba(36,23,38,.32)');
      // two staggered tiers of layered leather pteruges kilt strips
      g.fillStyle = '#4e2c18'; g.fillRect(-0.5, -0.155, 1, 0.115);
      for (let x = -0.22; x <= 0.22; x += 0.052) {
        g.beginPath(); g.moveTo(x - 0.022, -0.15); g.lineTo(x + 0.022, -0.15); g.lineTo(x + 0.02, -0.045);
        g.quadraticCurveTo(x, -0.032, x - 0.02, -0.045); g.closePath(); fillInk(g, '#734424', 0.005);
        g.beginPath(); g.arc(x, -0.058, 0.0065, 0, 7); g.fillStyle = '#f0cf65'; g.fill();
      }
      // sculpted bronze muscle-cuirass: pectoral plates, sternum, and six-pack abs relief
      if (!back) {
        const cx = side ? 0.05 : 0;
        // subtle bronze shadow underside + highlight gleam
        g.beginPath(); g.moveTo(cx - 0.135, top + 0.08); g.quadraticCurveTo(cx - 0.06, top + 0.19, cx - 0.008, top + 0.135);
        g.moveTo(cx + 0.135, top + 0.08); g.quadraticCurveTo(cx + 0.06, top + 0.19, cx + 0.008, top + 0.135);
        g.lineWidth = 0.0075; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke();
        if (!side) lineP([[0, top + 0.085], [0, -0.16]], 0.005, 'rgba(36,23,38,.45)');
        // sculpted abs contours
        for (const y of [-0.30, -0.25, -0.205]) {
          lineP([[cx - 0.075, y], [cx - 0.01, y + 0.008]], 0.005, 'rgba(36,23,38,.42)');
          if (!side) lineP([[cx + 0.01, y + 0.008], [cx + 0.075, y]], 0.005, 'rgba(36,23,38,.42)');
        }
        lineP([[cx - 0.11, top + 0.08], [cx - 0.04, top + 0.12]], 0.007, 'rgba(255,244,200,.52)');
        lineP([[cx + 0.03, top + 0.12], [cx + 0.1, top + 0.09]], 0.005, 'rgba(255,244,200,.38)');
        // dramatic draped chlamys cloak over one shoulder with layered folds & golden fibula clasp
        g.beginPath();
        if (side) {
          g.moveTo(-0.22, top - 0.01); g.lineTo(0.06, top + 0.02); g.quadraticCurveTo(-0.02, -0.05, -0.06, -0.15);
          g.lineTo(-0.25, -0.12); g.closePath();
        } else {
          g.moveTo(-0.24, top - 0.01); g.lineTo(-0.06, top - 0.01);
          g.quadraticCurveTo(0.04, top + 0.15, 0.25, -0.14); g.lineTo(0.25, -0.26);
          g.quadraticCurveTo(-0.05, top + 0.1, -0.24, top + 0.15); g.closePath();
        }
        fillInk(g, L.accent, 0.007);
        // chlamys drape folds
        if (side) {
          lineP([[-0.03, top + 0.04], [-0.14, -0.11]], 0.0045, 'rgba(36,23,38,.42)');
          lineP([[-0.09, top + 0.04], [-0.19, -0.09]], 0.0045, 'rgba(255,255,255,.2)');
        } else {
          lineP([[-0.18, top + 0.04], [0.16, -0.18]], 0.0045, 'rgba(36,23,38,.45)');
          lineP([[-0.14, top + 0.09], [0.18, -0.15]], 0.0045, 'rgba(255,255,255,.2)');
          lineP([[-0.2, top + 0.08], [0.05, -0.12]], 0.004, 'rgba(36,23,38,.35)');
        }
        // ornate golden round fibula clasp on the shoulder
        const fx0 = side ? 0.03 : -0.125, fy0 = top + 0.052;
        g.beginPath(); g.arc(fx0, fy0, 0.024, 0, 7); fillInk(g, '#f0cf65', 0.006);
        g.beginPath(); g.arc(fx0, fy0, 0.012, 0, 7); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke();
        if (!side) { g.beginPath(); g.arc(0.11, top + 0.052, 0.015, 0, 7); fillInk(g, '#f0cf65', 0.005); }
      } else {
        g.beginPath(); g.moveTo(-0.28, top); g.lineTo(0.28, top); g.lineTo(0.24, -0.04); g.quadraticCurveTo(0, 0.02, -0.25, -0.07); g.closePath(); fillInk(g, L.accent, 0.0065);
        for (const x of [-0.12, 0, 0.12]) lineP([[x * 0.6, top + 0.02], [x * 1.1, -0.05]], 0.0045, 'rgba(36,23,38,.35)');
      }
      // leather waist belt + bronze buckle
      g.fillStyle = '#4a2918'; g.fillRect(-0.5, -0.175, 1, 0.038); lineP([[-0.5, -0.175], [0.5, -0.175]], 0.006); lineP([[-0.5, -0.137], [0.5, -0.137]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.09 : 0) - 0.024, -0.179, 0.048, 0.046); fillInk(g, '#f0cf65', 0.005); }
    } else if (L.outfit === 'greek_chiton') {
      // asymmetrical one-shoulder / pinned Doric-Ionic chiton with diagonal drape lines, hemp rope belt, and Greek meander key border
      if (!back) {
        const cx = side ? 0.04 : 0;
        // exposed asymmetrical right shoulder skin (exomis look)
        if (!side) {
          g.beginPath(); g.moveTo(0.02, top - 0.02); g.lineTo(0.3, top - 0.02); g.lineTo(0.3, top + 0.18);
          g.quadraticCurveTo(0.12, top + 0.12, 0.02, top - 0.02); g.closePath(); fillInk(g, L.skin, 0.006);
        }
        // diagonal draped chiton fold over left shoulder
        g.beginPath();
        if (side) {
          // In side view, preserve the lighter main chiton base with a distinct diagonal sash across chest
          g.moveTo(-0.16, top + 0.02);
          g.lineTo(-0.02, top + 0.04);
          g.lineTo(0.14, -0.16);
          g.lineTo(0.02, -0.18);
        } else {
          g.moveTo(-0.24, top);
          g.lineTo(-0.04, top);
          g.lineTo(0.26, -0.15);
          g.lineTo(0.26, -0.26);
          g.lineTo(-0.24, top + 0.14);
        }
        g.closePath();
        fillInk(g, L.second, 0.0065);
        // diagonal drape folds radiating from shoulder clasp
        for (const dy of [0.04, 0.09, 0.14]) lineP([[-0.16, top + dy], [0.18, -0.24 + dy * 0.6]], 0.0045, 'rgba(36,23,38,.36)');
        if (!side) { g.beginPath(); g.arc(-0.11, top + 0.042, 0.017, 0, 7); fillInk(g, '#d49b38', 0.005); }
        lineP([[cx - 0.05, top + 0.02], [cx, top + 0.085], [cx + 0.07, top + 0.025]], 0.0055, 'rgba(36,23,38,.45)');
      } else {
        g.beginPath(); g.moveTo(-0.24, top); g.lineTo(0.24, top + 0.05); g.lineTo(0.24, -0.16); g.lineTo(-0.24, -0.1); g.closePath(); fillInk(g, L.second, 0.006);
      }
      // braided hemp rope waist sash with twist strokes & hanging knot ends
      g.fillStyle = '#c49f60'; g.fillRect(-0.5, -0.184, 1, 0.036);
      lineP([[-0.5, -0.184], [0.5, -0.184]], 0.006); lineP([[-0.5, -0.148], [0.5, -0.148]], 0.006);
      for (let x = -0.24; x <= 0.24; x += 0.03) lineP([[x, -0.184], [x + 0.02, -0.148]], 0.0045, 'rgba(36,23,38,.5)');
      if (!back) {
        const kx = side ? 0.09 : 0.03;
        g.beginPath(); g.moveTo(kx, -0.162); g.lineTo(kx - 0.022, -0.065); g.moveTo(kx + 0.01, -0.162); g.lineTo(kx + 0.036, -0.075);
        g.lineWidth = 0.014; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.008; g.strokeStyle = '#c49f60'; g.stroke();
        g.beginPath(); g.arc(kx, -0.166, 0.017, 0, 7); fillInk(g, '#c49f60', 0.005);
      }
      // pleats + woven Greek meander/key geometric border along bottom hem
      for (const x of [-0.11, -0.03, 0.05, 0.12]) lineP([[x * 0.85, -0.14], [x * 1.18, bot - 0.055]], 0.0045, 'rgba(36,23,38,.28)');
      g.fillStyle = L.second; g.fillRect(-0.5, bot - 0.056, 1, 0.044);
      lineP([[-0.5, bot - 0.056], [0.5, bot - 0.056]], 0.005); lineP([[-0.5, bot - 0.012], [0.5, bot - 0.012]], 0.005);
      g.strokeStyle = '#f4ead6'; g.lineWidth = 0.0045;
      for (let x = -0.22; x < 0.22; x += 0.044) {
        g.beginPath();
        g.moveTo(x, bot - 0.018); g.lineTo(x + 0.032, bot - 0.018); g.lineTo(x + 0.032, bot - 0.044);
        g.lineTo(x + 0.012, bot - 0.044); g.lineTo(x + 0.012, bot - 0.028); g.lineTo(x + 0.022, bot - 0.028);
        g.stroke();
      }
    } else if (L.outfit === 'greek_youth') {
      // slim heroic youth chiton + sweeping royal crimson chlamys cloak with golden fibula & leather belt
      if (!back) {
        const cx = side ? 0.04 : 0;
        // V-neckline with gold key trim
        g.beginPath(); g.moveTo(cx - 0.065, top + 0.01); g.lineTo(cx, top + 0.09); g.lineTo(cx + 0.065, top + 0.01);
        g.lineWidth = 0.012; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.006; g.strokeStyle = L.accent; g.stroke();
        // draped crimson royal chlamys mantle pinned over left shoulder
        g.beginPath();
        if (side) {
          g.moveTo(-0.2, top); g.lineTo(0.06, top + 0.02); g.quadraticCurveTo(-0.02, -0.04, -0.05, -0.15);
          g.lineTo(-0.22, -0.1); g.closePath();
        } else {
          g.moveTo(-0.22, top); g.lineTo(-0.04, top);
          g.quadraticCurveTo(0.04, top + 0.14, 0.22, -0.12); g.lineTo(0.22, -0.22);
          g.quadraticCurveTo(-0.05, top + 0.09, -0.22, top + 0.13); g.closePath();
        }
        fillInk(g, L.second, 0.0065);
        for (const dy of [0.04, 0.085]) lineP([[-0.16, top + dy], [side ? -0.08 : 0.16, -0.16 + dy * 0.5]], 0.0045, 'rgba(36,23,38,.42)');
        // golden round fibula clasp on left shoulder
        const fx0 = side ? 0.02 : -0.105, fy0 = top + 0.048;
        g.beginPath(); g.arc(fx0, fy0, 0.021, 0, 7); fillInk(g, L.accent, 0.0055);
        g.beginPath(); g.arc(fx0, fy0, 0.009, 0, 7); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke();
      } else {
        g.beginPath(); g.moveTo(-0.22, top); g.lineTo(0.22, top); g.lineTo(0.19, -0.06); g.quadraticCurveTo(0, 0.01, -0.2, -0.09); g.closePath(); fillInk(g, L.second, 0.0065);
        for (const x of [-0.09, 0, 0.09]) lineP([[x * 0.7, top + 0.02], [x * 1.05, -0.07]], 0.0045, 'rgba(36,23,38,.35)');
      }
      // leather warrior/prince belt + gold buckle
      g.fillStyle = '#5a381e'; g.fillRect(-0.5, -0.175, 1, 0.032);
      lineP([[-0.5, -0.175], [0.5, -0.175]], 0.006); lineP([[-0.5, -0.143], [0.5, -0.143]], 0.006);
      if (!back) { g.beginPath(); g.arc(side ? 0.08 : 0, -0.159, 0.018, 0, 7); fillInk(g, L.accent, 0.005); }
      // short pleated tunic hem with crimson/gold border
      for (const x of [-0.09, -0.02, 0.05, 0.1]) lineP([[x * 0.85, -0.135], [x * 1.08, bot - 0.048]], 0.004, 'rgba(36,23,38,.28)');
      g.fillStyle = L.second; g.fillRect(-0.5, bot - 0.048, 1, 0.032);
      lineP([[-0.5, bot - 0.048], [0.5, bot - 0.048]], 0.005);
      lineP([[-0.5, bot - 0.032], [0.5, bot - 0.032]], 0.005, L.accent);
    } else if (L.outfit === 'greek_robe') {
      // courtier's full-length plum chiton + wide draped cream himation mantle with gold trim
      if (!back) {
        const cx = side ? 0.05 : 0;
        // ornate gold collar trim around both covered shoulders
        g.beginPath();
        if (side) g.arc(0.03, top + 0.02, 0.08, 0, Math.PI * 0.65);
        else g.ellipse(0, top + 0.015, 0.1, 0.05, 0, 0.08, Math.PI - 0.08);
        g.lineWidth = 0.018; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.01; g.strokeStyle = L.accent; g.stroke();
        // billowing diagonal himation mantle wrapped across soft torso
        g.beginPath();
        if (side) {
          g.moveTo(-0.24, top + 0.02); g.lineTo(0.14, top + 0.05); g.lineTo(0.24, -0.04);
          g.quadraticCurveTo(0.05, -0.16, -0.24, -0.06); g.closePath();
        } else {
          g.moveTo(-0.28, top + 0.01); g.lineTo(-0.08, top + 0.01);
          g.quadraticCurveTo(0.05, top + 0.18, 0.3, -0.08); g.lineTo(0.3, -0.22);
          g.quadraticCurveTo(-0.02, -0.04, -0.28, -0.02); g.closePath();
        }
        fillInk(g, L.second, 0.0065);
        // gold trim edge along mantle + rich drape folds
        lineP([[side ? -0.18 : -0.22, top + 0.08], [side ? 0.18 : 0.24, -0.14]], 0.006, L.accent);
        for (const dy of [0.05, 0.11, 0.17]) lineP([[-0.18, top + dy], [0.2, -0.18 + dy * 0.7]], 0.0045, 'rgba(36,23,38,.32)');
        // jeweled gold court brooch at shoulder
        g.beginPath(); g.arc(cx - (side ? 0.01 : 0.12), top + 0.055, 0.02, 0, 7); fillInk(g, L.accent, 0.005);
        g.beginPath(); g.arc(cx - (side ? 0.01 : 0.12), top + 0.055, 0.009, 0, 7); g.fillStyle = L.main; g.fill();
      } else {
        g.beginPath(); g.moveTo(-0.26, top); g.lineTo(0.26, top + 0.03); g.lineTo(0.26, -0.14); g.quadraticCurveTo(0, -0.05, -0.26, -0.1); g.closePath(); fillInk(g, L.second, 0.006);
      }
      // broad courtier cloth sash + long pleated skirt with gold border
      g.fillStyle = L.accent; g.fillRect(-0.5, -0.19, 1, 0.042);
      lineP([[-0.5, -0.19], [0.5, -0.19]], 0.006); lineP([[-0.5, -0.148], [0.5, -0.148]], 0.006);
      for (const x of [-0.14, -0.05, 0.05, 0.14]) lineP([[x * 0.85, -0.14], [x * 1.25, bot - 0.04]], 0.0045, 'rgba(36,23,38,.28)');
      g.fillStyle = L.second; g.fillRect(-0.5, bot - 0.05, 1, 0.034);
      lineP([[-0.5, bot - 0.05], [0.5, bot - 0.05]], 0.0055);
      lineP([[-0.5, bot - 0.032], [0.5, bot - 0.032]], 0.006, L.accent);
    } else if (L.outfit === 'persian_king') {
      // sumptuous layered Achaemenid candys robe (Xerxes: royal purple & gold lotus/rosette + jeweled collar; Scribe: saffron robe + stylus/palette in sash)
      const isScribe = who === 'persian_scribe';
      // vertical ceremonial embroidered stole
      if (!back) {
        const cx = side ? 0.07 : 0, sw = side ? 0.055 : 0.068;
        g.beginPath(); g.rect(cx - sw, top + 0.02, sw * 2, bot - top); fillInk(g, L.accent, 0.006);
        lineP([[cx - sw + 0.012, top + 0.03], [cx - sw + 0.012, bot]], 0.005, L.second);
        if (!side) lineP([[cx + sw - 0.012, top + 0.03], [cx + sw - 0.012, bot]], 0.005, L.second);
        // wide draped ceremonial candys sleeves / shoulder mantle
        g.beginPath();
        if (side) {
          g.moveTo(-0.22, top); g.lineTo(0.11, top + 0.02); g.lineTo(0.08, -0.15);
          g.quadraticCurveTo(-0.08, -0.1, -0.22, -0.15); g.closePath();
        } else {
          g.moveTo(-0.26, top); g.lineTo(-0.065, top); g.lineTo(-0.11, -0.12); g.lineTo(-0.27, -0.17); g.closePath();
          g.moveTo(0.26, top); g.lineTo(0.065, top); g.lineTo(0.11, -0.12); g.lineTo(0.27, -0.17); g.closePath();
        }
        fillInk(g, isScribe ? L.second : '#7d1838', 0.006);
        // gold border trim on ceremonial sleeves
        if (!side) {
          lineP([[-0.11, -0.12], [-0.27, -0.17]], 0.008, L.second);
          lineP([[0.11, -0.12], [0.27, -0.17]], 0.008, L.second);
        }
        // jeweled gold neck collar (torc)
        g.beginPath();
        if (side) g.arc(0.03, top + 0.025, 0.085, -0.1, Math.PI * 0.65);
        else g.ellipse(0, top + 0.02, 0.11, 0.055, 0, 0.05, Math.PI - 0.05);
        g.lineWidth = 0.022; g.strokeStyle = INK; g.stroke();
        g.lineWidth = 0.013; g.strokeStyle = L.second; g.stroke();
        if (!side) {
          for (const jx of [-0.06, 0, 0.06]) { g.beginPath(); g.arc(jx, top + 0.068 - Math.abs(jx) * 0.25, 0.01, 0, 7); fillInk(g, isScribe ? '#c83b3b' : '#287a8c', 0.0035); }
        }
        // golden lotus / rosette chest embroidery
        const mx = side ? 0.09 : 0, my = top + 0.165;
        for (let i = 0; i < 8; i++) { const a = i * (Math.PI / 4); g.beginPath(); g.arc(mx + Math.cos(a) * 0.027, my + Math.sin(a) * 0.027, 0.011, 0, 7); fillInk(g, L.second, 0.0035); }
        g.beginPath(); g.arc(mx, my, 0.02, 0, 7); fillInk(g, '#f8e080', 0.005);
        g.beginPath(); g.arc(mx, my, 0.009, 0, 7); g.fillStyle = L.accent; g.fill();
        if (!side && !isScribe) {
          for (const sx of [-0.125, 0.125]) { g.beginPath(); g.arc(sx, top + 0.165, 0.016, 0, 7); fillInk(g, L.second, 0.004); }
        }
      } else {
        g.beginPath(); g.rect(-0.06, top, 0.12, bot - top); fillInk(g, L.accent, 0.005);
      }
      // wide pleated golden waist sash
      g.fillStyle = L.second; g.fillRect(-0.5, -0.20, 1, 0.072);
      lineP([[-0.5, -0.20], [0.5, -0.20]], 0.007); lineP([[-0.5, -0.128], [0.5, -0.128]], 0.007);
      for (const y of [-0.182, -0.164, -0.146]) lineP([[-0.5, y], [0.5, y]], 0.004, 'rgba(36,23,38,.42)');
      if (!back) {
        const kx = side ? 0.1 : 0;
        if (isScribe) {
          // reed stylus & dark ink palette tucked cleanly in scribe's waist sash
          g.beginPath(); g.moveTo(0.07, -0.235); g.lineTo(0.045, -0.145); g.lineWidth = 0.014; g.strokeStyle = INK; g.stroke();
          g.lineWidth = 0.007; g.strokeStyle = '#6e4724'; g.stroke();
          g.beginPath(); g.rect(-0.085, -0.21, 0.055, 0.075); fillInk(g, '#3d2418', 0.005);
          g.beginPath(); g.arc(-0.058, -0.185, 0.011, 0, 7); g.fillStyle = '#18141c'; g.fill();
        } else {
          g.beginPath(); g.ellipse(kx, -0.164, 0.032, 0.036, 0, 0, 7); fillInk(g, '#f8e080', 0.006);
          g.beginPath(); g.arc(kx, -0.164, 0.014, 0, 7); fillInk(g, L.accent, 0.004);
        }
      }
      // embroidered gold hem border + royal robe pleats
      for (const x of [-0.14, -0.07, 0.07, 0.14]) lineP([[x * 0.85, -0.12], [x * 1.2, bot - 0.03]], 0.0045, 'rgba(36,23,38,.32)');
      g.fillStyle = L.second; g.fillRect(-0.5, bot - 0.052, 1, 0.034); lineP([[-0.5, bot - 0.052], [0.5, bot - 0.052]], 0.006);
    } else if (L.outfit === 'persian_armor') {
      // woven scale armor diamond grid across torso + colorful Median sleeves + waist scabbard/quiver strap + draped kilt hem
      g.fillStyle = L.accent; g.fillRect(-0.5, top, 1, -0.16 - top);
      // Median crimson/teal patterned shoulder sleeve panels
      if (!side) {
        g.beginPath(); g.rect(-0.28, top, 0.085, 0.16); fillInk(g, '#9a283c', 0.0055);
        g.beginPath(); g.rect(0.195, top, 0.085, 0.16); fillInk(g, '#9a283c', 0.0055);
        for (const y of [top + 0.05, top + 0.11]) { lineP([[-0.28, y], [-0.195, y]], 0.005, L.second); lineP([[0.195, y], [0.28, y]], 0.005, L.second); }
      }
      // woven scale armor diamond grid across chest
      for (let row = 0, y = top + 0.03; y < -0.16; y += 0.044, row++) {
        for (let x = -0.2 + (row % 2) * 0.028; x <= 0.2; x += 0.056) {
          g.beginPath(); g.moveTo(x, y - 0.022); g.lineTo(x + 0.026, y); g.lineTo(x, y + 0.022); g.lineTo(x - 0.026, y); g.closePath();
          g.fillStyle = L.second; g.fill(); g.lineWidth = 0.0045; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.arc(x, y, 0.005, 0, 7); g.fillStyle = 'rgba(36,23,38,.45)'; g.fill();
        }
      }
      // criss-cross leather harness & scabbard/quiver baldric
      const strap = (x0: number, y0: number, x1: number, y1: number) => {
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
        g.lineWidth = 0.036; g.strokeStyle = INK; g.stroke();
        g.lineWidth = 0.022; g.strokeStyle = '#4e271a'; g.stroke();
      };
      if (side) { strap(-0.14, top + 0.01, 0.16, -0.15); strap(0.12, top + 0.01, -0.14, -0.15); }
      else { strap(-0.16, top + 0.01, 0.17, -0.15); strap(0.16, top + 0.01, -0.17, -0.15);
        g.beginPath(); g.arc(0, (top + 0.01 - 0.15) / 2, 0.022, 0, 7); fillInk(g, L.second, 0.005); }
      // royal belt + studs
      g.fillStyle = '#3c1e16'; g.fillRect(-0.5, -0.175, 1, 0.038); lineP([[-0.5, -0.175], [0.5, -0.175]], 0.006); lineP([[-0.5, -0.137], [0.5, -0.137]], 0.006);
      for (const x of side ? [0.02, 0.09] : [-0.1, 0, 0.1]) { g.beginPath(); g.arc(x, -0.156, 0.011, 0, 7); fillInk(g, L.second, 0.004); }
      // waist akinakes scabbard / quiver strap tucked at hip
      if (!back) {
        const sx = side ? -0.02 : -0.13;
        g.beginPath(); g.moveTo(sx, -0.16); g.lineTo(sx - 0.05, bot - 0.01); g.lineTo(sx - 0.015, bot); g.lineTo(sx + 0.035, -0.15); g.closePath();
        fillInk(g, '#5a241c', 0.0055);
        g.beginPath(); g.arc(sx + 0.015, -0.175, 0.016, 0, 7); fillInk(g, L.second, 0.0045);
      }
      // draped kilt pleats + geometric hem border
      for (const x of [-0.1, -0.03, 0.03, 0.1]) lineP([[x * 0.9, -0.13], [x * 1.15, bot - 0.015]], 0.0045, 'rgba(36,23,38,.3)');
      g.fillStyle = L.second; g.fillRect(-0.5, bot - 0.044, 1, 0.024); lineP([[-0.5, bot - 0.044], [0.5, bot - 0.044]], 0.005);
    } else if (L.outfit === 'military') {
      // USAF Master Sergeant Service Uniform: olive drab/khaki wool tunic, dark tie, brass buttons, rank chevrons
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!back) {
        const cx = side ? 0.08 : 0;
        // shirt & tie
        g.beginPath(); g.moveTo(cx - 0.07, top + 0.01); g.lineTo(cx, top + 0.12); g.lineTo(cx + 0.07, top + 0.01);
        g.fillStyle = L.second; g.fill();
        // dark khaki tie
        g.beginPath(); g.moveTo(cx - 0.02, top + 0.04); g.lineTo(cx + 0.02, top + 0.04); g.lineTo(cx + 0.028, top + 0.22); g.lineTo(cx, top + 0.26); g.lineTo(cx - 0.028, top + 0.22); g.closePath();
        fillInk(g, '#242a22', 0.005);
        // collar lapels
        const lapel = (s: number) => {
          g.beginPath(); g.moveTo(cx, top + 0.02); g.lineTo(cx + s * 0.11, top + 0.05); g.lineTo(cx + s * 0.14, top + 0.14); g.lineTo(cx + s * 0.06, top + 0.16); g.lineTo(cx, top + 0.13); g.closePath();
          fillInk(g, L.main, 0.006);
        };
        if (!side) lapel(-1); lapel(1);
        // brass buttons
        for (const y of [top + 0.18, top + 0.24, top + 0.30]) {
          g.beginPath(); g.arc(cx + (side ? 0.03 : 0), y, 0.008, 0, 7); fillInk(g, L.accent, 0.004);
        }
        // breast pockets
        for (const s of (side ? [1] : [-1, 1])) {
          const px = cx + s * 0.11;
          g.beginPath(); g.rect(px - 0.035, top + 0.16, 0.07, 0.075); fillInk(g, L.main, 0.005);
          g.beginPath(); g.moveTo(px - 0.038, top + 0.16); g.lineTo(px, top + 0.18); g.lineTo(px + 0.038, top + 0.16); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
        }
        // Master Sergeant chevron stripes on sleeve/chest (3 stripes down, 3 arcs up) - Alois only
        if (!side && who === 'captain_alois') {
          const sx = -0.15, sy = top + 0.28;
          for (let i = 0; i < 3; i++) {
            g.beginPath(); g.moveTo(sx - 0.025, sy + i * 0.012); g.lineTo(sx, sy + i * 0.012 + 0.012); g.lineTo(sx + 0.025, sy + i * 0.012);
            g.lineWidth = 0.005; g.strokeStyle = L.second; g.stroke();
          }
        }
        // Prince Johann regal golden sash and epaulettes
        if (!side && who === 'prince_johann') {
          g.beginPath();
          g.moveTo(cx - 0.14, top + 0.02); g.lineTo(cx - 0.08, top + 0.02);
          g.lineTo(cx + 0.14, -0.16); g.lineTo(cx + 0.08, -0.16);
          g.closePath(); fillInk(g, '#facc15', 0.005);
          for (const s of [-1, 1]) {
            g.beginPath(); g.arc(cx + s * 0.14, top + 0.03, 0.028, 0, Math.PI * 2); fillInk(g, '#facc15', 0.004);
          }
        }
      } else {
        // back seam & belt
        lineP([[0, top], [0, bot - 0.08]], 0.006, 'rgba(36,23,38,.4)');
      }
      // uniform belt with brass buckle
      g.fillStyle = '#262f25'; g.fillRect(-0.5, -0.16, 1, 0.035);
      lineP([[-0.5, -0.16], [0.5, -0.16]], 0.006); lineP([[-0.5, -0.125], [0.5, -0.125]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.08 : 0) - 0.024, -0.168, 0.048, 0.05); fillInk(g, L.accent, 0.005); }
    } else if (L.outfit === 'chambray') {
      // Bob Ross classic 1980s light blue denim chambray button-up shirt + jeans
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!back) {
        const cx = side ? 0.07 : 0;
        // casual open V-neck collar showing skin
        g.beginPath(); g.moveTo(cx - 0.065, top + 0.01); g.lineTo(cx, top + 0.10); g.lineTo(cx + 0.065, top + 0.01);
        g.fillStyle = L.skin; g.fill();
        // open collar wings
        const collar = (s: number) => {
          g.beginPath(); g.moveTo(cx, top + 0.02); g.lineTo(cx + s * 0.09, top + 0.04); g.lineTo(cx + s * 0.12, top + 0.12); g.lineTo(cx + s * 0.04, top + 0.09); g.closePath();
          fillInk(g, L.main, 0.006);
          lineP([[cx + s * 0.02, top + 0.03], [cx + s * 0.11, top + 0.11]], 0.004, L.accent);
        };
        if (!side) collar(-1); collar(1);
        // center button placket with white pearlescent buttons
        g.beginPath(); g.rect(cx - 0.02, top + 0.09, 0.04, bot - top - 0.17); fillInk(g, L.accent, 0.004);
        for (const y of [top + 0.14, top + 0.20, top + 0.26, top + 0.32]) {
          g.beginPath(); g.arc(cx, y, 0.007, 0, 7); fillInk(g, '#fdfaf2', 0.0035);
        }
        // dual chest flap pockets with contrast stitching
        for (const s of (side ? [1] : [-1, 1])) {
          const px = cx + s * 0.11;
          g.beginPath(); g.rect(px - 0.038, top + 0.15, 0.076, 0.08); fillInk(g, L.main, 0.005);
          g.beginPath(); g.moveTo(px - 0.04, top + 0.15); g.lineTo(px, top + 0.165); g.lineTo(px + 0.04, top + 0.15); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.arc(px, top + 0.18, 0.005, 0, 7); g.fillStyle = '#fdfaf2'; g.fill();
        }
      } else {
        // western yoke seam across shoulder blades
        const yk = top + 0.08;
        g.beginPath(); g.moveTo(-0.25, yk); g.quadraticCurveTo(0, yk + 0.04, 0.25, yk); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
      }
      // brown leather belt + silver buckle
      g.fillStyle = '#4a2a18'; g.fillRect(-0.5, -0.155, 1, 0.034);
      lineP([[-0.5, -0.155], [0.5, -0.155]], 0.006); lineP([[-0.5, -0.121], [0.5, -0.121]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.08 : 0) - 0.022, -0.162, 0.044, 0.048); fillInk(g, '#cbd5e1', 0.005); }
    }

    g.restore();
    celBand(g, P, 0.035, -0.02);
    g.beginPath(); P(); inkS(g);
  });
}

// ---------- head (anchor = head centre); hair painted into the head texture ----------
function hairFront(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle, col = L.hair;
  g.beginPath(); hairFront2(g, L, rx, ry); g.fillStyle = col; g.fill();
  const P = () => hairFront2(g, L, rx, ry);
  dynBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);   // FACE-AGENT: dynBand()
  // strands
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.55)';
  const SC = 'rgba(36,23,38,.55)';   // SHAPE: strands are tapered brush strokes that follow the swoop
  if (st === 'part' || st === 'slick' || st === 'kid') { brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, SC); brush(g, [-rx * 0.05, -ry * 1.0], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 0.002, 0.007, 0.001, SC); }
  if (st === 'anastole') {
    brush(g, [-rx * 0.14, -ry * 0.82], [rx * 0.16, -ry * 1.18], [rx * 0.5, -ry * 1.02], 0.002, 0.009, 0.001, 'rgba(255,238,165,.52)');
    brush(g, [-rx * 0.18, -ry * 0.84], [-rx * 0.36, -ry * 1.12], [-rx * 0.58, -ry * 0.94], 0.002, 0.008, 0.001, 'rgba(255,238,165,.44)');
    brush(g, [rx * 0.04, -ry * 0.78], [rx * 0.46, -ry * 0.9], [rx * 0.82, -ry * 0.52], 0.002, 0.007, 0.001, SC);
    brush(g, [-rx * 0.26, -ry * 0.78], [-rx * 0.62, -ry * 0.84], [-rx * 0.88, -ry * 0.42], 0.002, 0.007, 0.001, SC);
  }
  if (st === 'slick') { g.beginPath(); g.moveTo(-rx * 0.5, -ry * 0.85); g.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88); g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }
  if (st === 'bob' || st === 'wave' || st === 'bun') { brush(g, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 0.002, 0.008, 0.001, SC); brush(g, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 0.002, 0.007, 0.001, SC); }
  if (st === 'wave') { g.lineWidth = 0.007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * rx * 1.05, -ry * 0.1); g.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2); g.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1.0, ry * 0.45); g.stroke(); } }
  if (st === 'kid') { for (const [x, a] of [[-0.3, -0.5], [0.0, 0], [0.32, 0.5]]) { g.save(); g.translate(rx * x, -ry * 1.04); g.rotate(a); g.beginPath(); g.moveTo(-0.025, 0.02); g.lineTo(0.0, -0.05); g.lineTo(0.025, 0.02); g.closePath(); fillInk(g, col, 0.009); g.restore(); } }
  if (st === 'afro') {
    const CC = 'rgba(255,235,210,.25)';
    for (const [x, y] of [[-rx * 0.5, -ry * 0.9], [rx * 0.5, -ry * 0.95], [0, -ry * 1.25], [-rx * 0.9, -ry * 0.4], [rx * 0.9, -ry * 0.45], [-rx * 0.3, -ry * 0.6], [rx * 0.3, -ry * 0.65]]) {
      g.beginPath(); g.arc(x, y, 0.024, 0.4, 4.8); g.lineWidth = 0.005; g.strokeStyle = CC; g.stroke();
    }
  }
}
// path-only twin of hairFront (for the cel band + outline)
function hairFront2(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle;
  if (st === 'bob' || st === 'wave') {
    g.moveTo(-rx * 1.14, ry * 0.5); g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
    g.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5); g.lineTo(rx * 1.24, ry * 0.66); g.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48); g.lineTo(rx * 0.28, -ry * 0.74);   // SHAPE: side part notch + swept bang
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28); g.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66); g.lineTo(-rx * 1.14, ry * 0.5);
  } else if (st === 'bun') {
    g.moveTo(-rx * 1.0, -ry * 0.02); g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55); g.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55); g.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1.0, -ry * 0.02);
  } else if (st === 'anastole') {
    // Alexander's iconic golden curl anastole: parted lion-mane waves sweeping upward above the brow with pointed side curls
    g.moveTo(-rx * 1.04, ry * 0.14);
    g.quadraticCurveTo(-rx * 1.16, -ry * 0.32, -rx * 0.96, -ry * 0.74);
    g.quadraticCurveTo(-rx * 0.84, -ry * 0.96, -rx * 0.64, -ry * 0.98);
    g.quadraticCurveTo(-rx * 0.54, -ry * 1.18, -rx * 0.26, -ry * 1.16);
    g.lineTo(-rx * 0.12, -ry * 0.94);                                        // signature central anastole part notch
    g.quadraticCurveTo(rx * 0.08, -ry * 1.28, rx * 0.44, -ry * 1.18);       // main ascending golden curl crest
    g.quadraticCurveTo(rx * 0.66, -ry * 1.12, rx * 0.6, -ry * 0.94);
    g.quadraticCurveTo(rx * 0.94, -ry * 0.88, rx * 1.02, -ry * 0.68);
    g.quadraticCurveTo(rx * 1.18, -ry * 0.28, rx * 1.04, ry * 0.14);
    g.quadraticCurveTo(rx * 0.72, ry * 0.32, rx * 0.48, -ry * 0.42);        // forehead browline clearance
    g.quadraticCurveTo(rx * 0.24, -ry * 0.64, 0, -ry * 0.48);
    g.quadraticCurveTo(-rx * 0.24, -ry * 0.64, -rx * 0.48, -ry * 0.42);
    g.quadraticCurveTo(-rx * 0.72, ry * 0.32, -rx * 1.04, ry * 0.14);
  } else if (st === 'afro') {
    // Bob Ross iconic round cloud afro (billowing soft perm lobes framing head)
    g.moveTo(-rx * 1.34, ry * 0.15);
    g.quadraticCurveTo(-rx * 1.55, -ry * 0.25, -rx * 1.42, -ry * 0.72);
    g.quadraticCurveTo(-rx * 1.48, -ry * 1.25, -rx * 1.04, -ry * 1.48);
    g.quadraticCurveTo(-rx * 0.62, -ry * 1.72, 0, -ry * 1.68);
    g.quadraticCurveTo(rx * 0.62, -ry * 1.72, rx * 1.04, -ry * 1.48);
    g.quadraticCurveTo(rx * 1.48, -ry * 1.25, rx * 1.42, -ry * 0.72);
    g.quadraticCurveTo(rx * 1.55, -ry * 0.25, rx * 1.34, ry * 0.15);
    g.quadraticCurveTo(rx * 0.98, ry * 0.35, rx * 0.62, -ry * 0.42);
    g.quadraticCurveTo(0, -ry * 0.72, -rx * 0.62, -ry * 0.42);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.35, -rx * 1.34, ry * 0.15);
  } else {
    // SHAPE: off-centre parting (x = -0.3 rx) with a sharp notch, a fringe that swoops to a pointed lock at the right temple,
    // a short pointed lock left of the part and pointed sideburns (was a symmetric rounded scallop)
    // FACES: under a hat the sides stop high (short pointed sideburn) -> no "wig / ear-muff" flaps below the brim
    const hi = st === 'slick' ? 0.08 : L.hat ? 0.24 : 0, k = st === 'kid' ? 1.06 : 1.03;
    g.moveTo(-rx * 1.0, ry * (0.06 - hi)); g.lineTo(-rx * k, -ry * 0.08); g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.lineTo(rx * 0.99, ry * (0.04 - hi)); g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
    g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
    g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
    g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
    g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
    g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1.0, ry * (0.06 - hi));
  }
  g.closePath();
}
/** side view: hair covers top + back (face points +x); back view: hair covers everything but the nape */
function hairSideBack(g: G, L: Look, rx: number, ry: number, view: View) {
  const P = () => {
    if (view === 'back') {
      if (L.hairStyle === 'bob' || L.hairStyle === 'wave') { g.moveTo(-rx * 1.14, ry * 0.5); g.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(rx * 0.5, ry * 0.42); g.lineTo(0, ry * 0.56); g.lineTo(-rx * 0.5, ry * 0.42); g.closePath(); }
      else if (L.hairStyle === 'anastole') {
        g.moveTo(-rx * 1.04, ry * 0.45); g.ellipse(0, -ry * 0.06, rx * 1.08, ry * 1.06, 0, Math.PI * 0.96, Math.PI * 2.04);
        g.lineTo(rx * 0.64, ry * 0.52); g.lineTo(rx * 0.34, ry * 0.64); g.lineTo(0, ry * 0.52); g.lineTo(-rx * 0.34, ry * 0.64); g.lineTo(-rx * 0.64, ry * 0.52);
      } else if (L.hairStyle === 'afro') {
        g.moveTo(-rx * 1.38, ry * 0.45);
        g.quadraticCurveTo(-rx * 1.58, -ry * 0.1, -rx * 1.42, -ry * 0.68);
        g.quadraticCurveTo(-rx * 1.18, -ry * 1.28, -rx * 0.58, -ry * 1.52);
        g.quadraticCurveTo(0, -ry * 1.62, rx * 0.58, -ry * 1.52);
        g.quadraticCurveTo(rx * 1.18, -ry * 1.28, rx * 1.42, -ry * 0.68);
        g.quadraticCurveTo(rx * 1.58, -ry * 0.1, rx * 1.38, ry * 0.45);
        g.quadraticCurveTo(rx * 0.7, ry * 0.64, 0, ry * 0.66);
        g.quadraticCurveTo(-rx * 0.7, ry * 0.64, -rx * 1.38, ry * 0.45);
        g.closePath();
      }
      else { // FACES: RC back of head = white ball under a dark hair CAP: lower edge at ear height with a pointed nape, crown whorl
        const lo = L.hat ? 0.36 : 0.4;   // rounded hairline below the equator, short point at the nape (no up-notch -> no "mask")
        g.moveTo(-rx * 1.0, ry * lo); g.ellipse(0, -ry * 0.04, rx * 1.04, ry * 1.0, 0, Math.PI * 0.97, Math.PI * 2.03);
        g.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3)); g.lineTo(0, ry * (lo + 0.38)); g.lineTo(-rx * 0.12, ry * (lo + 0.3));
        g.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1.0, ry * lo); }
    } else if (L.hairStyle === 'anastole') {
      g.moveTo(rx * 0.48, -ry * 0.8);
      g.quadraticCurveTo(rx * 0.05, -ry * 0.42, -rx * 0.14, -ry * 0.18);
      g.quadraticCurveTo(-rx * 0.28, ry * 0.15, -rx * 0.42, ry * 0.64);
      g.lineTo(-rx * 0.88, ry * 0.58); g.quadraticCurveTo(-rx * 1.08, ry * 0.28, -rx * 1.1, -ry * 0.1);
      g.ellipse(0, -ry * 0.06, rx * 1.1, ry * 1.06, 0, Math.PI, Math.PI * 1.72);
      g.quadraticCurveTo(rx * 0.84, -ry * 1.24, rx * 1.06, -ry * 0.96);   // swept-up side-profile anastole curl
      g.quadraticCurveTo(rx * 0.92, -ry * 0.64, rx * 0.68, -ry * 0.68);
      g.lineTo(rx * 0.48, -ry * 0.8);
    } else if (L.hairStyle === 'afro') {
      g.moveTo(rx * 0.45, -ry * 0.85);
      g.quadraticCurveTo(rx * 0.05, -ry * 0.45, -rx * 0.1, -ry * 0.15);
      g.quadraticCurveTo(-rx * 0.25, ry * 0.2, -rx * 0.4, ry * 0.65);
      g.quadraticCurveTo(-rx * 1.35, ry * 0.75, -rx * 1.45, -ry * 0.1);
      g.quadraticCurveTo(-rx * 1.4, -ry * 1.15, -rx * 0.55, -ry * 1.45);
      g.quadraticCurveTo(0, -ry * 1.55, rx * 0.55, -ry * 1.45);
      g.quadraticCurveTo(rx * 1.15, -ry * 1.25, rx * 0.95, -ry * 0.7);
      g.lineTo(rx * 0.45, -ry * 0.85);
    } else {
      const long = L.hairStyle === 'bob' || L.hairStyle === 'wave';
      g.moveTo(rx * 0.55, -ry * 0.82);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
      g.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
      if (long) g.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
      else { g.lineTo(-rx * 0.86, ry * 0.56); g.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0); }   // SHAPE: pointed nape
      g.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
      g.lineTo(rx * 0.9, -ry * 0.6); g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);   // SHAPE: forelock tip
    }
    g.closePath();
  };
  g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); dynBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);   // FACE-AGENT: dynBand()
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.5)';
  if (view === 'back') { brush(g, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 0.002, 0.008, 0.001, 'rgba(255,255,255,.22)'); return; }   // FACES: parting/whorl highlight
  g.beginPath(); g.moveTo(-rx * 0.2, -ry * 0.8); g.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1); g.stroke();
}
export function headTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
  return mk(`head:${who}:${view}`, rx * 2.8, ry * 3.0, rx * 1.4, ry * 1.6, 1150, (g) => {
    // hair behind the head (bun, bob volume)
    if (L.hairStyle === 'bun') { const bx = view === 'side' ? -rx * 0.75 : 0, by = view === 'side' ? -ry * 0.75 : -ry * 1.02; g.beginPath(); g.arc(bx, by, 0.075 * k, 0, 7); fillInk(g, L.hair);
      g.beginPath(); g.arc(bx, by, 0.045 * k, 0.5, 2.6); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke(); }
    const hp = headPts(who, view, rx, ry), P = () => poly(g, hp);
    inkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = FACE; g.fill();   // FACES: near-white ball for everybody
    // SHADE v10: real light side / shadow side on the face (light from upper-right, same as body cel bands + ink weight)
    dynBand(g, P, FACE_SH.dx * k, FACE_SH.dy * k, FACE_SH.col);   // FACE-AGENT: off (dynamic face light)
    // FACE-AGENT: v10 brim band off (real brim shadow in the shader)
    if (!FACE_DYN && L.hat && view !== 'back' && FACE_SH.brim > 0) { g.save(); g.beginPath(); P(); g.clip(); g.globalCompositeOperation = 'multiply'; g.beginPath();
      g.moveTo(-rx * 1.2, -ry * 1.2); g.lineTo(rx * 1.2, -ry * 1.2); g.lineTo(rx * 1.2, -ry * FACE_SH.brim + ry * 0.06); g.quadraticCurveTo(0, -ry * FACE_SH.brim - ry * 0.05, -rx * 1.2, -ry * FACE_SH.brim + ry * 0.1); g.closePath();
      g.fillStyle = FACE_SH.col; g.fill(); g.restore(); }   // SHADE v10: hat-brim shadow across the forehead
    g.beginPath(); P(); inkS(g);
    { const sw = SHAPES[who].w, sh2 = SHAPES[who].h;   // LINE-AGENT: hair edges inside the head ball are interior lines (thin, no drop)
      inkSil = (x, y) => { const r = Math.hypot(x / (rx * sw), y / (ry * sh2)); return Math.min(L.hat ? 0.3 : 1, Math.max(0, (r - 0.9) / 0.1)); };   // v12: hair under a hat = thin even line (no black blob at the temple)
      try { if (view === 'front') hairFront(g, L, rx, ry);
      else hairSideBack(g, L, rx, ry, view); } finally { inkSil = null; } }
    if (view === 'side') { g.beginPath(); ell(g, -rx * 0.18, ry * 0.12, 0.03 * k, 0.042 * k); fillInk(g, L.skin, 0.009); g.beginPath(); g.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2); g.lineWidth = 0.005; g.stroke(); }
    if (view === 'back' && L.hairStyle !== 'bob' && L.hairStyle !== 'wave') for (const sx of [-1, 1]) { g.beginPath(); ell(g, sx * rx * 1.0, ry * 0.12, 0.028 * k, 0.04 * k); fillInk(g, FACE, 0.009); }   // FACES: ears = "back of the head" cue
    if (view === 'back') { g.beginPath(); g.moveTo(-0.05, ry * 0.86); g.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); }
  });
}
/** hats: anchor = head centre (same frame as the head texture) */
export function hatTex(who: Who, view: View): PartTex | null {
  const L = LOOKS[who]; if (!L.hat) return null;
  const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.hatCol!, band = L.hatBand ?? INK, by0 = -ry * 0.64;
  const sd = view === 'side' ? 1 : 0, bk = view === 'back' ? 1 : 0;
  // SHAPE: hats sit askew (front: per-character tilt; side: brim snapped down at the front), brims are lenses with pointed,
  // up-turned tips (was flat ellipses), crowns are tapered with a pinch (was rounded domes)
  const ancient = L.hat === 'corinthian_helm' || L.hat === 'hoplite_helm' || L.hat === 'persian_crown' || L.hat === 'persian_tiara' || L.hat === 'scribe_band' || L.hat === 'royal_diadem';
  const tilt = view === 'side' ? (L.hat === 'cloche' ? 0.04 : ancient ? 0.03 : 0.07) : view === 'back' ? -SHAPES[who].tilt : SHAPES[who].tilt;
  const tw = ancient ? rx * 3.6 : rx * 3.2, th = ancient ? ry * 3.1 : ry * 2.6, ay = ancient ? ry * 2.2 : ry * 1.85;
  return mk(`hat:${who}:${view}`, tw, th, tw / 2, ay, 1100, (g) => {
    const by = L.hat === 'cloche' ? by0 - 0.025 : L.hat === 'cap' ? by0 + 0.01 : by0;
    g.translate(0, by); g.rotate(tilt); g.translate(0, -by);
    /** brim lens: pointed tips lifted by `up`; half = front (lower) half only */
    const lens = (cx: number, hw: number, th: number, up: number, half: boolean) => {
      g.beginPath(); g.moveTo(cx - hw, by - up);
      if (!half) g.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up); else g.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
      g.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up); g.closePath(); fillInk(g, col);
    };
    if (L.hat === 'fedora') {
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
      const C = () => { g.moveTo(-rx * 0.78, by); g.lineTo(-rx * 0.68, by - 0.15); g.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19); g.lineTo(-rx * 0.02, by - 0.155);
        g.lineTo(rx * 0.2, by - 0.195); g.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15); g.lineTo(rx * 0.8, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); dynBand(g, C, 0.04, 0.0, '#c8bccf');   // FACE-AGENT: dynBand()
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.beginPath(); g.moveTo(-rx, by - 0.05); g.lineTo(rx, by - 0.058); g.lineTo(rx, by - 0.008); g.lineTo(-rx, by - 0.008); g.closePath(); g.fill(); g.restore();
      g.beginPath(); C(); inkS(g);
      brush(g, [-rx * 0.12, by - 0.17], [-rx * 0.06, by - 0.13], [-rx * 0.02, by - 0.11], 0.002, 0.007, 0.001);
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
    } else if (L.hat === 'boater') {
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
      const C = () => { g.moveTo(-rx * 0.74, by); g.lineTo(-rx * 0.66, by - 0.125); g.lineTo(rx * 0.66, by - 0.125); g.lineTo(rx * 0.74, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.062, rx * 2, 0.042);
      g.lineWidth = 0.004; g.strokeStyle = 'rgba(122,59,34,.45)'; for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) { g.beginPath(); g.moveTo(x, by - 0.125); g.lineTo(x + 0.01, by - 0.062); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g); g.beginPath(); ell(g, 0, by - 0.125, rx * 0.66, 0.026); fillInk(g, col);
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
    } else if (L.hat === 'cloche') {
      // bell pulled down on one side (asymmetric hem dipping toward the flower)
      const C = () => { g.moveTo(-rx * 1.12, by + 0.05); g.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09); g.lineTo(rx * 1.22, by + 0.13);
        g.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1.0, by + 0.09); g.lineTo(-rx * 1.12, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); dynBand(g, C, 0.04, 0.02, '#c8bccf');   // FACE-AGENT: dynBand()
      g.save(); g.beginPath(); C(); g.clip(); g.beginPath(); g.moveTo(-rx * 1.2, by + 0.01); g.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05); g.lineWidth = 0.035; g.strokeStyle = band; g.stroke(); g.restore();
      g.beginPath(); C(); inkS(g);
      const fx = sd ? -rx * 0.45 : rx * 0.62; // flower
      for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(fx + Math.cos(a) * 0.022, by - 0.04 + Math.sin(a) * 0.022, 0.019, 0, 7); fillInk(g, '#f2e3c0', 0.005); }
      g.beginPath(); g.arc(fx, by - 0.04, 0.014, 0, 7); fillInk(g, '#f2b234', 0.005);
    } else if (L.hat === 'cap') {
      // crown puffs forward over a pointed peak (side) / a shield-shaped peak (front)
      const C = sd ? () => { g.moveTo(-rx * 1.06, by + 0.02); g.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1.0, by - 0.23, rx * 1.22, by - 0.01); g.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02); g.closePath(); }
        : () => { g.moveTo(-rx * 1.08, by + 0.02); g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0.0); g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); dynBand(g, C, 0.04, 0.02, '#c8bccf');   // FACE-AGENT: dynBand()
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.35)';
      for (const a of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(sd * rx * 0.1, by - 0.13); g.lineTo(a * rx * 1.4, by + 0.03); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g);
      g.beginPath(); g.arc(sd * rx * 0.1, by - 0.13, 0.016, 0, 7); fillInk(g, col, 0.006);
      g.beginPath();
      if (sd) { g.moveTo(rx * 0.2, by + 0.015); g.lineTo(rx * 1.5, by + 0.07); g.quadraticCurveTo(rx * 1.0, by + 0.075, rx * 0.25, by + 0.05); g.closePath(); }
      else { g.moveTo(-rx * 0.8, by + 0.02); g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02); g.lineTo(rx * 0.66, by + 0.06); g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06); g.closePath(); }
      fillInk(g, col);
    } else if (L.hat === 'corinthian_helm') {
      // sculpted bronze Greek dome with noseguard & tall sweeping crimson horsehair crest
      if (sd) {
        const Crest = () => {
          g.moveTo(rx * 0.42, by - 0.16);
          g.bezierCurveTo(rx * 0.35, -0.435, -rx * 0.55, -0.445, -rx * 1.05, by - 0.18);
          g.quadraticCurveTo(-rx * 1.38, by - 0.02, -rx * 1.32, by + 0.12);
          g.lineTo(-rx * 1.05, by + 0.14);
          g.quadraticCurveTo(-rx * 0.95, by - 0.08, -rx * 0.45, by - 0.17);
          g.quadraticCurveTo(rx * 0.05, by - 0.21, rx * 0.42, by - 0.16);
          g.closePath();
        };
        inkUnder(g, Crest, 0.6); g.beginPath(); Crest(); g.fillStyle = band; g.fill(); celBand(g, Crest, 0.03, 0.02, '#c8bccf');
        g.save(); g.beginPath(); Crest(); g.clip(); g.lineWidth = 0.0045; g.strokeStyle = 'rgba(36,23,38,.4)';
        for (let i = 0; i < 8; i++) { const a = -0.3 + i * 0.22; g.beginPath(); g.moveTo(-rx * 0.15, by - 0.12); g.quadraticCurveTo(-rx * 0.5 + a * 0.12, -0.36, -rx * 1.2 + i * 0.04, by + 0.11 - i * 0.03); g.stroke(); }
        g.restore(); g.beginPath(); Crest(); inkS(g);
        const D = () => {
          g.moveTo(-rx * 1.12, by + 0.15);
          g.bezierCurveTo(-rx * 1.12, by - 0.18, rx * 0.65, by - 0.24, rx * 1.0, by - 0.02);
          g.lineTo(rx * 0.55, by + 0.0); g.lineTo(rx * 0.48, by + 0.04); g.lineTo(rx * 0.74, by + 0.15);
          g.lineTo(rx * 0.28, by + 0.18); g.quadraticCurveTo(rx * 0.08, by + 0.06, -rx * 0.16, by + 0.08);
          g.quadraticCurveTo(-rx * 0.62, by + 0.12, -rx * 1.12, by + 0.15); g.closePath();
        };
        inkUnder(g, D, 0.6); g.beginPath(); D(); g.fillStyle = col; g.fill(); celBand(g, D, 0.04, 0.02, '#c8bccf'); g.beginPath(); D(); inkS(g);
        brush(g, [-rx * 0.35, by - 0.12], [rx * 0.15, by - 0.15], [rx * 0.62, by - 0.07], 0.002, 0.009, 0.002, 'rgba(255,244,200,.55)');
      } else {
        const Crest = () => {
          g.moveTo(-rx * 0.44, by - 0.14);
          g.bezierCurveTo(-rx * 0.75, -0.36, -rx * 0.35, -0.438, 0, -0.438);
          g.bezierCurveTo(rx * 0.35, -0.438, rx * 0.75, -0.36, rx * 0.44, by - 0.14);
          g.closePath();
        };
        inkUnder(g, Crest, 0.6); g.beginPath(); Crest(); g.fillStyle = band; g.fill(); celBand(g, Crest, 0.035, 0.015, '#c8bccf');
        g.save(); g.beginPath(); Crest(); g.clip(); g.lineWidth = 0.0045; g.strokeStyle = 'rgba(36,23,38,.4)';
        for (let a = -0.7; a <= 0.71; a += 0.28) { g.beginPath(); g.moveTo(0, by - 0.12); g.lineTo(a * rx * 0.9, -0.43); g.stroke(); }
        g.restore(); g.beginPath(); Crest(); inkS(g);
        // bronze crest holder ridge
        g.beginPath(); g.ellipse(0, by - 0.155, rx * 0.25, 0.032, 0, 0, Math.PI * 2); fillInk(g, col, 0.009);
        const D = () => {
          g.moveTo(-rx * 1.06, by + 0.14);
          g.bezierCurveTo(-rx * 1.08, by - 0.18, rx * 1.08, by - 0.18, rx * 1.06, by + 0.14);
          if (bk) { g.quadraticCurveTo(0, by + 0.18, -rx * 1.06, by + 0.14); }
          else {
            g.lineTo(rx * 0.74, by + 0.16); g.lineTo(rx * 0.78, by + 0.015);
            g.quadraticCurveTo(rx * 0.44, by - 0.03, rx * 0.085, by + 0.005);
            g.lineTo(rx * 0.065, by + 0.145); g.lineTo(0, by + 0.165); g.lineTo(-rx * 0.065, by + 0.145);
            g.lineTo(-rx * 0.085, by + 0.005);
            g.quadraticCurveTo(-rx * 0.44, by - 0.03, -rx * 0.78, by + 0.015);
            g.lineTo(-rx * 0.74, by + 0.16);
          }
          g.closePath();
        };
        inkUnder(g, D, 0.6); g.beginPath(); D(); g.fillStyle = col; g.fill(); celBand(g, D, 0.04, 0.02, '#c8bccf'); g.beginPath(); D(); inkS(g);
        if (!bk) {
          brush(g, [-rx * 0.65, by - 0.09], [-rx * 0.25, by - 0.13], [rx * 0.2, by - 0.11], 0.002, 0.0085, 0.002, 'rgba(255,244,200,.55)');
          g.beginPath(); g.moveTo(-rx * 0.72, by - 0.005); g.quadraticCurveTo(-rx * 0.38, by - 0.045, -rx * 0.12, by - 0.01);
          g.moveTo(rx * 0.72, by - 0.005); g.quadraticCurveTo(rx * 0.38, by - 0.045, rx * 0.12, by - 0.01);
          g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
        } else {
          g.beginPath(); g.moveTo(-rx * 0.18, by - 0.14); g.lineTo(0, by + 0.13); g.lineTo(rx * 0.18, by - 0.14); g.closePath(); fillInk(g, band, 0.008);
        }
      }
    } else if (L.hat === 'hoplite_helm') {
      // bronze Chalcidian cheek-guard helmet with ridge crest
      if (sd) {
        const Crest = () => {
          g.moveTo(rx * 0.55, by - 0.13);
          g.bezierCurveTo(rx * 0.35, -0.375, -rx * 0.65, -0.38, -rx * 1.02, by - 0.05);
          g.lineTo(-rx * 0.82, by - 0.02);
          g.quadraticCurveTo(-rx * 0.35, by - 0.22, rx * 0.42, by - 0.11);
          g.closePath();
        };
        inkUnder(g, Crest, 0.6); g.beginPath(); Crest(); g.fillStyle = band; g.fill(); celBand(g, Crest, 0.03, 0.02, '#c8bccf'); g.beginPath(); Crest(); inkS(g);
        const D = () => {
          g.moveTo(-rx * 1.05, by + 0.1);
          g.bezierCurveTo(-rx * 1.08, by - 0.18, rx * 0.72, by - 0.21, rx * 0.96, by - 0.01);
          g.lineTo(rx * 0.52, by + 0.01); g.lineTo(rx * 0.74, by + 0.17); g.lineTo(rx * 0.3, by + 0.17);
          g.quadraticCurveTo(rx * 0.05, by + 0.03, -rx * 0.24, by + 0.07);
          g.quadraticCurveTo(-rx * 0.65, by + 0.12, -rx * 1.05, by + 0.1); g.closePath();
        };
        inkUnder(g, D, 0.6); g.beginPath(); D(); g.fillStyle = col; g.fill(); celBand(g, D, 0.04, 0.02, '#c8bccf'); g.beginPath(); D(); inkS(g);
        brush(g, [-rx * 0.4, by - 0.1], [rx * 0.1, by - 0.13], [rx * 0.55, by - 0.06], 0.002, 0.008, 0.002, 'rgba(255,244,200,.5)');
      } else {
        const Crest = () => {
          g.moveTo(-rx * 0.34, by - 0.14);
          g.bezierCurveTo(-rx * 0.42, -0.35, -rx * 0.2, -0.378, 0, -0.378);
          g.bezierCurveTo(rx * 0.2, -0.378, rx * 0.42, -0.35, rx * 0.34, by - 0.14);
          g.closePath();
        };
        inkUnder(g, Crest, 0.6); g.beginPath(); Crest(); g.fillStyle = band; g.fill(); celBand(g, Crest, 0.03, 0.015, '#c8bccf');
        g.save(); g.beginPath(); Crest(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.38)';
        for (let a = -0.45; a <= 0.46; a += 0.225) { g.beginPath(); g.moveTo(0, by - 0.14); g.lineTo(a * rx * 0.7, -0.37); g.stroke(); }
        g.restore(); g.beginPath(); Crest(); inkS(g);
        const D = () => {
          g.moveTo(-rx * 1.04, by + 0.16);
          g.bezierCurveTo(-rx * 1.06, by - 0.18, rx * 1.06, by - 0.18, rx * 1.04, by + 0.16);
          if (bk) { g.quadraticCurveTo(0, by + 0.14, -rx * 1.04, by + 0.16); }
          else {
            g.lineTo(rx * 0.76, by + 0.17); g.lineTo(rx * 0.78, by + 0.02);
            g.quadraticCurveTo(rx * 0.4, by - 0.02, 0, by - 0.002);
            g.quadraticCurveTo(-rx * 0.4, by - 0.02, -rx * 0.78, by + 0.02);
            g.lineTo(-rx * 0.76, by + 0.17);
          }
          g.closePath();
        };
        inkUnder(g, D, 0.6); g.beginPath(); D(); g.fillStyle = col; g.fill(); celBand(g, D, 0.04, 0.02, '#c8bccf'); g.beginPath(); D(); inkS(g);
        if (!bk) brush(g, [-rx * 0.55, by - 0.08], [-rx * 0.2, by - 0.12], [rx * 0.25, by - 0.1], 0.002, 0.008, 0.002, 'rgba(255,244,200,.45)');
      }
    } else if (L.hat === 'persian_crown') {
      // tall fluted Achaemenid golden imperial cidaris crown with royal red crest plume, crenelated battlements & gold/crimson bands
      const cx = sd * 0.025, bw = sd ? rx * 0.88 : rx * 0.94, twTop = sd ? rx * 0.98 : rx * 1.06, yTop = -0.355, yPeak = -0.415;
      // royal red feather/crest plume rising from crown center
      g.beginPath();
      if (sd) { g.moveTo(cx - 0.02, yTop); g.quadraticCurveTo(cx - 0.09, -0.448, cx - 0.15, -0.435); g.quadraticCurveTo(cx - 0.05, -0.39, cx + 0.02, yTop); }
      else { g.moveTo(cx - 0.045, yTop); g.quadraticCurveTo(cx, -0.46, cx + 0.045, yTop); }
      g.closePath(); fillInk(g, band, 0.0075);
      const C = () => {
        g.moveTo(cx - bw, by + 0.02);
        g.lineTo(cx - twTop, yTop);
        // 5 crenelated battlements along top rim
        const n = 5;
        for (let i = 0; i < n; i++) {
          const x0 = cx - twTop + (twTop * 2 * i) / n, x1 = cx - twTop + (twTop * 2 * (i + 1)) / n, xm = (x0 + x1) / 2, w4 = (x1 - x0) * 0.28;
          g.lineTo(x0 + w4 * 0.4, yTop); g.lineTo(x0 + w4 * 0.5, yPeak); g.lineTo(xm + w4, yPeak); g.lineTo(xm + w4 * 1.1, yTop);
        }
        g.lineTo(cx + twTop, yTop);
        g.lineTo(cx + bw, by + 0.02);
        g.quadraticCurveTo(cx, by + 0.055, cx - bw, by + 0.02);
        g.closePath();
      };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.01, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip();
      // crimson imperial band + upper gold band with jewels
      g.fillStyle = band; g.fillRect(cx - rx * 1.3, by - 0.075, rx * 2.6, 0.075);
      g.fillStyle = '#f8e080'; g.fillRect(cx - rx * 1.3, by - 0.095, rx * 2.6, 0.018);
      g.lineWidth = 0.0055; g.strokeStyle = INK;
      g.beginPath(); g.moveTo(cx - rx * 1.3, by - 0.075); g.lineTo(cx + rx * 1.3, by - 0.075); g.moveTo(cx - rx * 1.3, by - 0.095); g.lineTo(cx + rx * 1.3, by - 0.095); g.stroke();
      for (let x = cx - rx * 0.72; x <= cx + rx * 0.73; x += rx * 0.36) { g.beginPath(); g.arc(x, by - 0.038, 0.015, 0, 7); fillInk(g, '#f8e080', 0.0045); }
      // architectural vertical fluting ribs
      g.lineWidth = 0.005; g.strokeStyle = 'rgba(110,55,10,.48)';
      for (let x = cx - twTop * 0.75; x <= cx + twTop * 0.76; x += twTop * 0.25) { g.beginPath(); g.moveTo(x * 0.92, by - 0.095); g.lineTo(x, yTop + 0.008); g.stroke(); }
      g.restore();
      g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'persian_tiara') {
      // soft curved Persian felt cap / hood with folded apex & gold band
      if (sd) {
        const C = () => {
          g.moveTo(-rx * 1.1, by + 0.15);
          g.bezierCurveTo(-rx * 1.22, by - 0.18, -rx * 0.25, -0.36, rx * 0.62, -0.355);
          g.quadraticCurveTo(rx * 0.92, -0.32, rx * 0.68, by - 0.06);
          g.lineTo(rx * 0.96, by + 0.01);
          g.quadraticCurveTo(rx * 0.35, by + 0.04, -rx * 0.1, by + 0.03);
          g.lineTo(-rx * 0.4, by + 0.16);
          g.quadraticCurveTo(-rx * 0.8, by + 0.18, -rx * 1.1, by + 0.15);
          g.closePath();
        };
        inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.035, 0.02, '#c8bccf');
        g.save(); g.beginPath(); C(); g.clip();
        g.fillStyle = band; g.beginPath(); g.moveTo(-rx * 1.2, by - 0.05); g.quadraticCurveTo(0, by - 0.08, rx * 1.1, by - 0.03); g.lineTo(rx * 1.1, by + 0.02); g.quadraticCurveTo(0, by - 0.03, -rx * 1.2, by + 0.0); g.closePath(); g.fill();
        g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke();
        g.restore(); g.beginPath(); C(); inkS(g);
        brush(g, [-rx * 0.4, by - 0.15], [rx * 0.1, by - 0.18], [rx * 0.48, -0.31], 0.002, 0.007, 0.001, 'rgba(36,23,38,.45)');
      } else {
        const C = () => {
          g.moveTo(-rx * 1.06, by + 0.14);
          g.bezierCurveTo(-rx * 1.12, by - 0.16, -rx * 0.65, -0.33, rx * 0.14, -0.358);
          g.bezierCurveTo(rx * 0.65, -0.35, rx * 1.12, by - 0.14, rx * 1.06, by + 0.14);
          if (bk) { g.quadraticCurveTo(0, by + 0.17, -rx * 1.06, by + 0.14); }
          else {
            g.lineTo(rx * 0.82, by + 0.14); g.lineTo(rx * 0.84, by + 0.02);
            g.quadraticCurveTo(0, by - 0.03, -rx * 0.84, by + 0.02); g.lineTo(-rx * 0.82, by + 0.14);
          }
          g.closePath();
        };
        inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf');
        g.save(); g.beginPath(); C(); g.clip();
        g.fillStyle = band; g.fillRect(-rx * 1.2, by - 0.065, rx * 2.4, 0.055);
        g.lineWidth = 0.0055; g.strokeStyle = INK; g.beginPath(); g.moveTo(-rx * 1.2, by - 0.065); g.lineTo(rx * 1.2, by - 0.065); g.stroke();
        g.restore(); g.beginPath(); C(); inkS(g);
        brush(g, [-rx * 0.35, by - 0.16], [rx * 0.05, -0.29], [rx * 0.42, by - 0.15], 0.002, 0.007, 0.001, 'rgba(36,23,38,.4)');
      }
    } else if (L.hat === 'scribe_band') {
      // royal saffron/gold wrapped cloth headband fillet
      const C = () => {
        g.moveTo(-rx * 1.04, by + 0.035);
        g.quadraticCurveTo(0, by - 0.015, rx * 1.04, by + 0.035);
        g.lineTo(rx * 1.05, by - 0.045);
        g.quadraticCurveTo(0, by - 0.085, -rx * 1.05, by - 0.045);
        g.closePath();
      };
      // trailing ribbon tails at side/back
      if (sd || bk) {
        const tx = bk ? 0 : -rx * 0.98;
        g.beginPath(); g.moveTo(tx, by); g.quadraticCurveTo(tx - 0.08, by + 0.07, tx - 0.06, by + 0.15); g.lineTo(tx - 0.02, by + 0.13); g.closePath(); fillInk(g, col, 0.007);
        g.beginPath(); g.moveTo(tx, by); g.quadraticCurveTo(tx - 0.03, by + 0.08, tx + 0.02, by + 0.16); g.lineTo(tx + 0.05, by + 0.14); g.closePath(); fillInk(g, band, 0.007);
      }
      inkUnder(g, C, 0.5); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.03, 0.015, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip();
      g.fillStyle = band; g.fillRect(-rx * 1.2, by - 0.015, rx * 2.4, 0.022);
      g.lineWidth = 0.0045; g.strokeStyle = 'rgba(36,23,38,.4)';
      for (let x = -rx * 0.7; x <= rx * 0.7; x += 0.09) { g.beginPath(); g.moveTo(x, by - 0.07); g.lineTo(x + 0.05, by + 0.03); g.stroke(); }
      g.restore(); g.beginPath(); C(); inkS(g);
      // side knot rosette
      const kx = bk ? 0 : sd ? -rx * 0.95 : -rx * 0.96;
      g.beginPath(); g.arc(kx, by - 0.005, 0.024, 0, 7); fillInk(g, band, 0.006);
    } else if (L.hat === 'royal_diadem') {
      // Macedonian royal golden diadem circlet with central starburst crest & trailing crimson ribbons
      if (sd || bk) {
        const tx = bk ? 0 : -rx * 0.98;
        g.beginPath(); g.moveTo(tx, by + 0.01); g.quadraticCurveTo(tx - 0.09, by + 0.08, tx - 0.07, by + 0.17); g.lineTo(tx - 0.025, by + 0.15); g.closePath(); fillInk(g, band, 0.007);
        g.beginPath(); g.moveTo(tx, by + 0.01); g.quadraticCurveTo(tx - 0.03, by + 0.1, tx + 0.02, by + 0.18); g.lineTo(tx + 0.055, by + 0.16); g.closePath(); fillInk(g, col, 0.0065);
      }
      const C = () => {
        if (sd) {
          g.moveTo(-rx * 1.05, by + 0.045); g.quadraticCurveTo(0, by + 0.005, rx * 1.04, by + 0.04);
          g.lineTo(rx * 1.05, by - 0.055); g.quadraticCurveTo(rx * 0.85, by - 0.11, rx * 0.62, by - 0.055);
          g.quadraticCurveTo(0, by - 0.075, -rx * 1.05, by - 0.035);
        } else {
          g.moveTo(-rx * 1.06, by + 0.04); g.quadraticCurveTo(0, by - 0.005, rx * 1.06, by + 0.04);
          g.lineTo(rx * 1.06, by - 0.04); g.quadraticCurveTo(rx * 0.35, by - 0.065, rx * 0.16, by - 0.07);
          g.lineTo(0, by - 0.13); g.lineTo(-rx * 0.16, by - 0.07);
          g.quadraticCurveTo(-rx * 0.35, by - 0.065, -rx * 1.06, by - 0.04);
        }
        g.closePath();
      };
      inkUnder(g, C, 0.55); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.03, 0.015, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip();
      g.fillStyle = band; g.fillRect(-rx * 1.2, by - 0.012, rx * 2.4, 0.024);
      g.lineWidth = 0.0045; g.strokeStyle = INK;
      g.beginPath(); g.moveTo(-rx * 1.2, by - 0.012); g.lineTo(rx * 1.2, by - 0.012); g.moveTo(-rx * 1.2, by + 0.012); g.lineTo(rx * 1.2, by + 0.012); g.stroke();
      g.restore(); g.beginPath(); C(); inkS(g);
      if (!bk) {
        const mx = sd ? rx * 0.82 : 0, my = by - 0.045;
        for (let i = 0; i < 8; i++) { const a = i * (Math.PI / 4); g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * 0.036, my + Math.sin(a) * 0.036); g.lineWidth = 0.005; g.strokeStyle = '#fff1a8'; g.stroke(); }
        g.beginPath(); g.arc(mx, my, 0.022, 0, 7); fillInk(g, '#f8e080', 0.0055);
        g.beginPath(); g.arc(mx, my, 0.01, 0, 7); fillInk(g, band, 0.004);
      }
      brush(g, [-rx * 0.65, by - 0.03], [-rx * 0.25, by - 0.048], [rx * 0.1, by - 0.04], 0.0015, 0.006, 0.0015, 'rgba(255,248,200,.6)');
    } else if (L.hat === 'af_cap') {
      // USAF Master Sergeant Service Cap: peaked wool crown with dark visor & silver eagle insignia
      const visorW = rx * 1.32, cx = sd * 0.04;
      // dark polished visor / brim (casts shadow over eyes)
      g.beginPath();
      if (sd) {
        g.moveTo(cx - 0.1, by + 0.01); g.quadraticCurveTo(cx + 0.2, by + 0.07, cx + 0.35, by + 0.02);
        g.lineTo(cx + 0.22, by + 0.01);
      } else {
        g.moveTo(-visorW * 0.75, by + 0.01); g.quadraticCurveTo(0, by + 0.075, visorW * 0.75, by + 0.01);
        g.quadraticCurveTo(0, by + 0.02, -visorW * 0.75, by + 0.01);
      }
      g.closePath(); fillInk(g, '#1a181e', 0.007);
      // wool peaked crown
      const C = () => {
        g.moveTo(-rx * 0.95, by);
        g.quadraticCurveTo(-rx * 1.05, by - 0.16, -rx * 0.65, by - 0.22);
        g.quadraticCurveTo(0, by - 0.24, rx * 0.65, by - 0.22);
        g.quadraticCurveTo(rx * 1.05, by - 0.16, rx * 0.95, by);
        g.closePath();
      };
      inkUnder(g, C, 0.55); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.035, 0.015, '#c8bccf');
      // black leather chinstrap & gold buttons
      g.save(); g.beginPath(); C(); g.clip();
      g.fillStyle = band; g.fillRect(-rx * 1.2, by - 0.025, rx * 2.4, 0.025);
      g.lineWidth = 0.004; g.strokeStyle = INK; g.strokeRect(-rx * 1.2, by - 0.025, rx * 2.4, 0.025);
      g.restore(); g.beginPath(); C(); inkS(g);
      // silver/gold US eagle military cap badge
      if (!bk) {
        const mx = sd ? rx * 0.45 : 0, my = by - 0.09;
        g.beginPath(); g.arc(mx, my, 0.02, 0, 7); fillInk(g, '#d4af37', 0.005);
        g.beginPath(); g.arc(mx, my, 0.01, 0, 7); g.fillStyle = '#fdfaf2'; g.fill();
      }
    }

  });
}

// ---------- face layers (shared by everybody; anchor = their own centre) ----------
export type Expr = 'neutral' | 'happy' | 'fake' | 'sad' | 'smirk' | 'worried' | 'surprised' | 'closed' | 'wink' | 'angry' | 'smug' | 'tired' | 'proud'
  | 'rage' | 'grin' | 'shock';   // FACES: peak-only expressions (teeth grid / big open mouth) - the defaults are small asymmetric mouths
type EyeK = 'dot' | 'happy' | 'wide' | 'half' | 'closed' | 'wink' | 'tired' | 'blink' | 'lid';
type BrowK = 'flat' | 'up' | 'high' | 'worried' | 'angry' | 'smirk';
export type MouthK = 'line' | 'smile' | 'grin' | 'teeth' | 'frown' | 'smirk' | 'o' | 'wavy' | 'pant' | 'grit';
// FACES: RC default = lidded deadpan eye + thick angled brow + small (10-15 % HW) asymmetric mouth; teeth grids only for rage / fake / grin
export const EXPR: Record<Expr, {e: EyeK; b: BrowK; m: MouthK}> = {
  neutral: {e: 'lid', b: 'flat', m: 'line'}, happy: {e: 'happy', b: 'up', m: 'smile'}, fake: {e: 'wide', b: 'high', m: 'teeth'},
  sad: {e: 'dot', b: 'worried', m: 'frown'}, smirk: {e: 'half', b: 'smirk', m: 'smirk'}, worried: {e: 'wide', b: 'worried', m: 'wavy'},
  surprised: {e: 'wide', b: 'high', m: 'o'}, closed: {e: 'closed', b: 'flat', m: 'smile'}, wink: {e: 'wink', b: 'smirk', m: 'smirk'},
  angry: {e: 'lid', b: 'angry', m: 'frown'}, smug: {e: 'half', b: 'smirk', m: 'smile'}, tired: {e: 'tired', b: 'worried', m: 'pant'}, proud: {e: 'lid', b: 'up', m: 'smirk'},
  rage: {e: 'dot', b: 'angry', m: 'grit'}, grin: {e: 'wide', b: 'up', m: 'grin'}, shock: {e: 'wide', b: 'high', m: 'teeth'},
};
export type Vis = 'M' | 'A' | 'E' | 'O';
const EX = 0.075;   // eye half spacing
/** q = pupil offset step (-2..2, toward the gaze target) for eyes that have whites; black-oval eyes move as a whole (rig) */
export function eyesTex(k: EyeK, q = 0): PartTex {
  q = Math.max(-2, Math.min(2, Math.round(q))); const px = q * 0.0085;
  return mk(`eyes:${k}:${q}`, 0.32, 0.16, 0.16, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const x = s * EX; let kk = k;
      if (k === 'wink') kk = s > 0 ? 'happy' : 'dot';
      g.beginPath();
      if (kk === 'dot') { ell(g, x, 0, 0.019, 0.027); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - 0.006, -0.01, 0.0055, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'wide') { ell(g, x, 0, 0.034, 0.038); fillInk(g, '#fff', 0.008); g.beginPath(); g.arc(x + px, 0.004, 0.014, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + px - 0.004, -0.001, 0.004, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'lid') { // FACES: RC deadpan - tall black oval, flat upper lid cutting across the top third, lid bar tilts down toward the nose
        g.save(); g.beginPath(); g.moveTo(x - 0.05, -0.006 + s * 0.002); g.lineTo(x + 0.05, -0.006 - s * 0.002); g.lineTo(x + 0.05, 0.06); g.lineTo(x - 0.05, 0.06); g.closePath(); g.clip();
        g.beginPath(); ell(g, x, 0.004, 0.0205, 0.03); g.fillStyle = INK; g.fill();
        g.beginPath(); g.arc(x - 0.006, 0.005, 0.005, 0, 7); g.fillStyle = '#fff'; g.fill(); // reflective gloss dot
        g.restore();
        brush(g, [x - s * 0.031, -0.0075 - 0.0005], [x, -0.0075], [x + s * 0.031, -0.0055], 0.009, 0.0095, 0.004); }
      else if (kk === 'happy') brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004);   // SHAPE: tapered arcs
      else if (kk === 'closed') brush(g, [x - 0.0224, -0.003], [x, 0.027], [x + 0.0224, -0.003], 0.004, 0.012, 0.004);
      else if (kk === 'blink') { g.moveTo(x - 0.022, 0.004); g.quadraticCurveTo(x, 0.01, x + 0.022, 0.004); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke(); }
      else if (kk === 'half' || kk === 'tired') {
        g.ellipse(x, 0, 0.02, 0.026, 0, 0, Math.PI); g.closePath(); g.fillStyle = INK; g.fill();
        g.beginPath(); g.arc(x - 0.005, 0.008, 0.005, 0, 7); g.fillStyle = '#fff'; g.fill(); // reflective gloss dot
        g.beginPath(); g.moveTo(x - 0.03, -0.001); g.lineTo(x + 0.03, -0.001); g.lineWidth = 0.009; g.strokeStyle = INK; g.stroke();
        if (kk === 'tired') { g.beginPath(); g.arc(x, 0.012, 0.026, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      }
    }
  });
}
/** SHAPE: brows are heavy wedges - thick blunt inner base, tapering to a sharp outer point */
export function browsTex(k: BrowK): PartTex {
  return mk(`brows_wedge:${k}`, 0.38, 0.18, 0.19, 0.09, 1300, (g) => {
    for (const s of [-1, 1]) {
      // FACES: RC brows are heavy wedges that taper to a sharp point, angle carrying the expression
      const i = s * 0.020, o = s * 0.138;
      const wedge = (y0: number, cy: number, y1: number, w0 = 0.038) => {
        g.beginPath();
        g.moveTo(i, y0 - w0 * 0.55);
        g.quadraticCurveTo((i + o) * 0.5, cy - w0 * 0.25, o, y1);
        g.quadraticCurveTo((i + o) * 0.5, cy + w0 * 0.35, i, y0 + w0 * 0.45);
        g.closePath();
        g.fillStyle = INK;
        g.fill();
      };
      if (k === 'flat') wedge(0.012, -0.002, -0.002, 0.036);
      else if (k === 'up') wedge(0.004, -0.028, -0.002, 0.038);
      else if (k === 'high') wedge(-0.014, -0.046, -0.016, 0.040);
      else if (k === 'worried') wedge(-0.022, -0.006, 0.014, 0.038);
      else if (k === 'angry') wedge(0.024, 0.004, -0.016, 0.046);
      else if (k === 'smirk') { if (s > 0) wedge(-0.010, -0.042, -0.012, 0.040); else wedge(0.014, 0.010, 0.006, 0.034); }
    }
  });
}
export function mouthTex(m: MouthK, v: Vis): PartTex {
  return mk(`mouth2:${m}:${v}`, 0.28, 0.2, 0.14, 0.08, 1300, (g) => {
    const L = 0.0095; g.strokeStyle = INK; g.lineWidth = L;
    const openD = (w: number, h: number, teeth = true) => { // open "D" mouth with tongue + top teeth
      const P = () => { g.moveTo(-w, -0.012); g.quadraticCurveTo(0, -0.022, w, -0.012); g.quadraticCurveTo(w * 0.95, h, 0, h); g.quadraticCurveTo(-w * 0.95, h, -w, -0.012); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#6a1e2a'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.beginPath(); ell(g, 0, h, w * 0.65, h * 0.5); g.fillStyle = '#e8737a'; g.fill();
      if (teeth) { g.fillStyle = '#fff'; g.fillRect(-w, -0.03, w * 2, 0.026); }
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const teethBox = (w: number, h: number, gap: number) => { // rounded box of teeth (reference "grin")
      const P = () => { const r = Math.min(h / 2, 0.02); g.moveTo(-w + r, -h / 2); g.lineTo(w - r, -h / 2); g.quadraticCurveTo(w, -h / 2, w, -h / 2 + r); g.lineTo(w, h / 2 - r); g.quadraticCurveTo(w, h / 2, w - r, h / 2); g.lineTo(-w + r, h / 2); g.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); g.lineTo(-w, -h / 2 + r); g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = gap > 0 ? '#6a1e2a' : '#fff'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff';
      if (gap > 0) { g.fillRect(-w, -h / 2, w * 2, (h - gap) / 2); g.fillRect(-w, gap / 2, w * 2, (h - gap) / 2); }
      g.lineWidth = 0.005; g.strokeStyle = INK; const n = Math.round(w / 0.019);
      for (let i = -n + 1; i < n; i++) { g.beginPath(); g.moveTo(i * (w / n), -h / 2); g.lineTo(i * (w / n), h / 2); g.stroke(); }
      g.beginPath(); g.moveTo(-w, gap > 0 ? -gap / 2 : 0); g.lineTo(w, gap > 0 ? -gap / 2 : 0); if (gap > 0) { g.moveTo(-w, gap / 2); g.lineTo(w, gap / 2); } g.stroke();
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const talkOpen = v !== 'M';
    if (m === 'teeth' || m === 'grit') {
      const w = m === 'teeth' ? 0.06 : 0.048;   // FACES: peak-only (rage / fake / shock)
      teethBox(w, v === 'A' ? 0.06 : v === 'O' ? 0.055 : 0.042, v === 'A' ? 0.022 : v === 'O' ? 0.016 : v === 'E' ? 0.008 : 0);
      if (m === 'teeth') { g.beginPath(); g.moveTo(-w - 0.012, -0.016); g.quadraticCurveTo(-w - 0.004, -0.004, -w, 0.0); g.moveTo(w + 0.012, -0.016); g.quadraticCurveTo(w + 0.004, -0.004, w, 0.0); g.lineWidth = 0.007; g.stroke(); }
      return;
    }
    if (talkOpen) {
      // FACES: talking shapes stay small (A ~14 % HW); only 'grin' opens wide
      if (v === 'A') openD(m === 'grin' ? 0.058 : 0.036, m === 'grin' ? 0.065 : 0.045, m === 'grin');
      else if (v === 'E') openD(m === 'grin' ? 0.06 : 0.038, 0.026, m === 'grin');
      else { g.beginPath(); ell(g, 0.003, 0.01, 0.019, 0.025); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
      return;
    }
    g.beginPath();
    // FACES: RC mouths are SMALL (10-15 % HW = 50-75 mm) and asymmetric - one corner higher / off-centre
    if (m === 'line') brush(g, [-0.024, 0.005], [0.004, 0.008], [0.03, -0.005], 0.004, 0.0105, 0.005);
    else if (m === 'smile') brush(g, [-0.03, -0.002], [0.0, 0.024], [0.036, -0.016], 0.004, 0.0115, 0.005);
    else if (m === 'grin') openD(0.058, 0.065);
    else if (m === 'frown') brush(g, [-0.03, 0.01], [-0.004, -0.012], [0.028, 0.018], 0.005, 0.011, 0.004);
    else if (m === 'smirk') { brush(g, [-0.026, 0.008], [0.008, 0.014], [0.036, -0.012], 0.004, 0.0105, 0.006); g.beginPath(); g.moveTo(0.032, -0.02); g.quadraticCurveTo(0.043, -0.011, 0.038, -0.003); g.lineWidth = 0.0055; g.stroke(); }
    else if (m === 'o') { ell(g, 0.004, 0.008, 0.016, 0.021); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
    else if (m === 'wavy') { g.moveTo(-0.03, 0.006); for (let i = 1; i <= 5; i++) g.lineTo(-0.03 + i * 0.0125, (i % 2 ? -0.005 : 0.005) - i * 0.0015); g.lineWidth = 0.0094; g.stroke(); }   // LINE-AGENT: RC mouth strokes ~2 % HW (was 0.0075; <0.0095 keeps the taper)
    else if (m === 'pant') { ell(g, 0, 0.012, 0.03, 0.026); g.fillStyle = '#6a1e2a'; g.fill(); g.save(); g.clip(); g.beginPath(); ell(g, 0, 0.034, 0.02, 0.014); g.fillStyle = '#e8737a'; g.fill(); g.restore(); g.beginPath(); ell(g, 0, 0.012, 0.03, 0.026); inkS(g, L); }
  });
}
/** per-character face accessories that move with the face: glasses, mustache, blush (anchor = head centre) */
export function accTex(who: Who): PartTex {
  const L = LOOKS[who], tw = L.beard ? 0.5 : 0.44, th = L.beard ? 0.56 : 0.32;
  return mk(`acc2:${who}`, tw, th, tw / 2, 0.16, 1200, (g) => {
    g.fillStyle = 'rgba(232,110,100,.14)'; for (const s of [-1, 1]) { g.beginPath(); ell(g, s * 0.128, 0.058, 0.03, 0.018); g.fill(); }
    const bCol = L.hair === '#dedbe4' ? '#bfbac6' : L.hair;
    if (L.beard === 'greek') {
      const B = () => {
        g.moveTo(-0.185, 0.03); g.quadraticCurveTo(-0.205, 0.14, -0.145, 0.22);
        g.quadraticCurveTo(-0.07, 0.275, 0, 0.278); g.quadraticCurveTo(0.07, 0.275, 0.145, 0.22);
        g.quadraticCurveTo(0.205, 0.14, 0.185, 0.03);
        g.lineTo(0.145, 0.04); g.quadraticCurveTo(0.105, 0.125, 0.062, 0.164);
        g.quadraticCurveTo(0, 0.172, -0.062, 0.164); g.quadraticCurveTo(-0.105, 0.125, -0.145, 0.04);
        g.closePath();
      };
      inkUnder(g, B, 0.45); g.beginPath(); B(); g.fillStyle = bCol; g.fill(); celBand(g, B, 0.025, 0.015, '#c9bccc'); g.beginPath(); B(); inkS(g, 0.008);
      for (const s of [-1, 1]) brush(g, [s * 0.11, 0.16], [s * 0.07, 0.22], [s * 0.02, 0.255], 0.002, 0.006, 0.001, 'rgba(255,255,255,.16)');
    } else if (L.beard === 'royal') {
      const B = () => {
        g.moveTo(-0.175, 0.03); g.lineTo(-0.185, 0.18); g.lineTo(-0.15, 0.34);
        g.quadraticCurveTo(-0.11, 0.375, -0.075, 0.35); g.quadraticCurveTo(-0.038, 0.382, 0, 0.352);
        g.quadraticCurveTo(0.038, 0.382, 0.075, 0.35); g.quadraticCurveTo(0.11, 0.375, 0.15, 0.34);
        g.lineTo(0.185, 0.18); g.lineTo(0.175, 0.03);
        g.lineTo(0.135, 0.042); g.quadraticCurveTo(0.098, 0.12, 0.062, 0.162);
        g.quadraticCurveTo(0, 0.17, -0.062, 0.162); g.quadraticCurveTo(-0.098, 0.12, -0.135, 0.042);
        g.closePath();
      };
      inkUnder(g, B, 0.5); g.beginPath(); B(); g.fillStyle = bCol; g.fill(); celBand(g, B, 0.028, 0.015, '#c9bccc');
      g.save(); g.beginPath(); B(); g.clip();
      g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,.18)';
      for (const y of [0.215, 0.265, 0.315]) { g.beginPath(); g.moveTo(-0.17, y); g.quadraticCurveTo(0, y + 0.012, 0.17, y); g.stroke(); }
      for (const x of [-0.09, -0.03, 0.03, 0.09]) { g.beginPath(); g.moveTo(x, 0.185); g.lineTo(x * 0.92, 0.355); g.stroke(); }
      g.restore(); g.beginPath(); B(); inkS(g, 0.0085);
    } else if (L.beard === 'bob') {
      // Bob Ross soft voluminous round beard framing warm cheeks and smile
      const B = () => {
        g.moveTo(-0.19, -0.02);
        g.quadraticCurveTo(-0.23, 0.12, -0.16, 0.22);
        g.quadraticCurveTo(-0.08, 0.28, 0, 0.285);
        g.quadraticCurveTo(0.08, 0.28, 0.16, 0.22);
        g.quadraticCurveTo(0.23, 0.12, 0.19, -0.02);
        g.lineTo(0.14, 0.01);
        g.quadraticCurveTo(0.10, 0.11, 0.065, 0.14);
        g.quadraticCurveTo(0, 0.15, -0.065, 0.14);
        g.quadraticCurveTo(-0.10, 0.11, -0.14, 0.01);
        g.closePath();
      };
      inkUnder(g, B, 0.5); g.beginPath(); B(); g.fillStyle = bCol; g.fill(); celBand(g, B, 0.03, 0.018, '#d4beaa');
      g.beginPath(); B(); inkS(g, 0.0085);
      for (const [cx, cy, r] of [[-0.12, 0.16, 0.035], [-0.05, 0.22, 0.038], [0.05, 0.22, 0.038], [0.12, 0.16, 0.035]]) {
        brush(g, [cx - r, cy], [cx, cy + r * 0.8], [cx + r, cy], 0.002, 0.006, 0.002, 'rgba(255,235,210,.18)');
      }
    }
    if (L.mustache) { const P = () => { g.moveTo(0, 0.045); g.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065); g.quadraticCurveTo(-0.035, 0.062, 0, 0.07); g.quadraticCurveTo(0.035, 0.062, 0.07, 0.065); g.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045); g.closePath(); };
      g.beginPath(); P(); fillInk(g, L.hair === '#dedbe4' ? '#bfbac6' : L.hair, 0.007); }
    if (L.glasses) { rawInk++; for (const s of [-1, 1]) {   /* v12: rawInk = plain solid ink rims (no ribbon/offset -> no grey double ring) */ g.beginPath(); g.arc(s * EX, 0.006, 0.043, 0, 7); g.lineWidth = 0.0105; g.strokeStyle = INK;   /* LINE-AGENT: RC rims ~12 % of rim diameter (was 0.0075) */ g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); }
      g.beginPath(); g.moveTo(-EX + 0.043, 0.001); g.quadraticCurveTo(0, -0.011, EX - 0.043, 0.001); g.lineWidth = 0.009; g.stroke(); rawInk--; }   // LINE-AGENT: bridge (was 0.0065)
  });
}
// ---------- props ----------
/** wicker basket hanging from the hand (anchor = top of the handle) */
export function basketTex(): PartTex {
  return mk('basket', 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath(); g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.012; g.strokeStyle = '#a8703a'; g.stroke();
    for (const [x, y, r, c] of [[-0.07, 0.115, 0.045, '#e8483a'], [0.05, 0.1, 0.05, '#f2b234'], [-0.01, 0.1, 0.04, '#7aa04a'], [0.1, 0.12, 0.035, '#d0532f']] as [number, number, number, string][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, c, 0.008); }
    g.beginPath(); g.moveTo(-0.07, 0.07); g.lineTo(-0.06, 0.045); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
    const P = () => { g.moveTo(-0.16, 0.13); g.lineTo(0.16, 0.13); g.lineTo(0.13, 0.3); g.quadraticCurveTo(0, 0.315, -0.13, 0.3); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#c8914a'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)';
    for (let y = 0.15; y < 0.31; y += 0.03) { g.beginPath(); for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006); g.stroke(); }
    for (let x = -0.15; x < 0.16; x += 0.04) { g.beginPath(); g.moveTo(x, 0.13); g.lineTo(x * 0.85, 0.31); g.stroke(); } g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath(); P(); inkS(g, 0.01);
    g.beginPath(); g.rect(-0.17, 0.12, 0.34, 0.03); fillInk(g, '#a8703a', 0.008);
  });
}
export function sweatTex(): PartTex {
  return mk('sweat', 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055); g.quadraticCurveTo(0, 0.07, -0.018, 0.055); g.quadraticCurveTo(-0.03, 0.035, 0, -0.008); g.closePath(); fillInk(g, '#9fd8f0', 0.007);
    g.beginPath(); ell(g, -0.007, 0.042, 0.005, 0.009); g.fillStyle = '#fff'; g.fill();
  });
}

export function paletteTex(): PartTex {
  return mk('palette_bob', 0.52, 0.44, 0.22, 0.22, 900, (g) => {
    // Kidney bean wooden palette silhouette
    const P = () => {
      g.moveTo(-0.18, 0.04);
      g.quadraticCurveTo(-0.24, -0.14, -0.08, -0.19);
      g.quadraticCurveTo(0.12, -0.22, 0.24, -0.06);
      g.quadraticCurveTo(0.28, 0.12, 0.14, 0.19);
      g.quadraticCurveTo(-0.02, 0.22, -0.12, 0.15);
      // thumb notch inner curve
      g.quadraticCurveTo(-0.04, 0.08, -0.06, 0.0);
      g.quadraticCurveTo(-0.12, -0.02, -0.18, 0.04);
      g.closePath();
    };
    inkUnder(g, P, 0.6);
    g.beginPath(); P(); g.fillStyle = '#c9965b'; g.fill();
    // subtle woodgrain lines
    g.save(); g.beginPath(); P(); g.clip();
    g.lineWidth = 0.004; g.strokeStyle = 'rgba(74,42,24,.25)';
    for (let r = 0.08; r < 0.32; r += 0.045) {
      g.beginPath(); g.ellipse(0.04, 0.0, r * 1.15, r * 0.8, -0.2, 0, 7); g.stroke();
    }
    g.restore();
    celBand(g, P, 0.035, -0.02, '#a8753a');
    g.beginPath(); P(); inkS(g, 0.009);
    // thumb cutout hole
    g.beginPath(); ell(g, -0.04, 0.04, 0.022, 0.03, 0.4); fillInk(g, FACE, 0.007);
    // Authentic Joy of Painting oil paint blobs along the outer rim:
    // Titanium White, Phthalo Blue, Prussian Blue, Midnight Black, Van Dyke Brown, Alizarin Crimson, Sap Green, Cadmium Yellow
    const blobs: [number, number, string, number][] = [
      [-0.14, -0.10, '#ffffff', 0.022],
      [-0.06, -0.15, '#1e3a8a', 0.020],
      [0.02, -0.17, '#0f2942', 0.021],
      [0.10, -0.16, '#18181b', 0.020],
      [0.18, -0.11, '#45281a', 0.021],
      [0.22, -0.03, '#831843', 0.022],
      [0.20, 0.07, '#15803d', 0.022],
      [0.12, 0.14, '#eab308', 0.023],
    ];
    for (const [bx, by, col, rad] of blobs) {
      g.beginPath(); ell(g, bx, by, rad, rad * 0.82, 0.2); fillInk(g, col, 0.005);
      // specular glint on wet paint dab
      g.beginPath(); ell(g, bx - rad * 0.25, by - rad * 0.25, rad * 0.25, rad * 0.18, 0); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill();
    }
  });
}

/** 2-inch wide fan brush / landscape brush held in right hand */
export function brushTex(): PartTex {
  return mk('brush_bob', 0.18, 0.42, 0.09, 0.06, 900, (g) => {
    // wooden handle
    g.beginPath();
    g.moveTo(-0.012, 0.04); g.lineTo(-0.008, 0.28); g.lineTo(0.008, 0.28); g.lineTo(0.012, 0.04);
    g.closePath(); fillInk(g, '#784620', 0.006);
    // silver metal ferrule
    g.beginPath(); g.rect(-0.018, 0.28, 0.036, 0.045); fillInk(g, '#94a3b8', 0.006);
    // fan bristles
    const F = () => {
      g.moveTo(-0.018, 0.325);
      g.lineTo(-0.045, 0.395);
      g.quadraticCurveTo(0, 0.415, 0.045, 0.395);
      g.lineTo(0.018, 0.325);
      g.closePath();
    };
    inkUnder(g, F, 0.5);
    g.beginPath(); F(); g.fillStyle = '#fef08a'; g.fill();
    // paint tip (wet snow-white / sap green on bristles)
    g.beginPath();
    g.moveTo(-0.045, 0.395); g.quadraticCurveTo(0, 0.415, 0.045, 0.395);
    g.lineTo(0.035, 0.375); g.quadraticCurveTo(0, 0.39, -0.035, 0.375);
    g.closePath(); fillInk(g, '#ffffff', 0.004);
    g.beginPath(); F(); inkS(g, 0.007);
  });
}

