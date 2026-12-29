import {
  K,
  type Take,
  type Kick,
  type Whip,
  type Flash,
  type Props,
} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  // Shot 1: Flagship trireme deck + nearby anchored Persian warship
  harbor_start: [[0.4, 0.8, 4.8], [2.4, 1.6, 3.2]],
  // Shot 2: Vast Persian armada of 8 warships sweeping across the sea + flagship bow
  persian_armada: [[0, 0.8, -1.5], [2.6, 1.5, 3.6]],
  // Shot 3: 8 Greek triremes crammed between steep Salamis strait cliffs
  strait_ships: [[0, 0.8, 1.2], [2.6, 1.5, 3.6]],
  // Shot 5: Sicinnus rowing sleek Greek wooden skiff across moonlit strait toward torchlit Persian camp
  rowboat_water: [[0, 0.45, 7.2], [1.4, 0.9, 1.4]],
  // Shot 8: 10 moonlit lantern-lit Persian galleys gliding forward between dark cliffs
  night_fleet: [[0, 0.9, -2.5], [2.6, 1.5, 3.8]],
  // Shots 9 & 14: Towering Mount Aigaleo cliff + golden throne summit + strait fleet below (y = -5.8)
  mountain_vista: [[0, -1.2, 2.2], [2.6, 2.8, 3.2]],
  // Shot 11: Wedge of 7 Greek triremes surging forward at dawn with fast oars & V-wakes
  greek_charge: [[0, 0.9, -2.5], [2.6, 1.5, 3.8]],
  // Shot 12: Narrow V-canyon choked wall-to-wall with 14 crashing Persian hulls
  jam_canyon: [[0, 0.9, -1.0], [2.2, 1.4, 3.2]],
  // Shot 13: Trireme accelerating & ramming Persian galley side + splashing planks & swimming soldiers
  ram_battle: [[0.2, 0.4, 1.8], [2.4, 1.4, 2.2]],
  // Shots 16 & 17: Sunlit coastal cliff overlook + giant glossy emerald bottle trapping Persian fleet below
  bottle_strait: [[0, -0.8, -2.0], [2.4, 2.0, 3.2]],
};

export const TAKES: Take[] = [
  // Shot 1: The Hook (0.0s - 3.647s)
  {
    name: 'hook',
    why: 'establish flagship deck & nearby Persian galley with Themistocles and Xerxes, arc onto secret letter handoff',
    keys: [
      K(R.hook, ['themistocles', 'xerxes'], 'MS', -14, 8, 50, {push: 1.04}),
      K(T('hook', 'secretly'), 'themistocles', 'CU', -6, 2, 42, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.04,
      }),
      K(T('hook', 'Persian'), 'xerxes', 'CU', 6, 2, 42, {
        move: 'arc',
        lead: 0.35,
        dur: 1.0,
        push: 1.04,
      }),
      K(T('hook', 'attack'), ['themistocles', 'xerxes'], 'MCU', 0, 4, 44, {
        move: 'dolly',
        lead: 0.35,
        dur: 0.75,
        push: 1.1,
      }),
    ],
  },

  // Shot 2: 480 BC, Persia's Navy Far Bigger (3.647s - 8.047s)
  {
    name: 'persia_fleet',
    why: 'high wide naval pan across the massive 8-galley Persian armada before dollying onto flagship bow commanders',
    keys: [
      K(R.persia_fleet, 'prop:persian_armada', 'WS', -22, 22, 50, {
        arc: 14,
        push: 1.06,
      }),
      K(T('persia_fleet', 'navy'), ['persian_general', 'persian_soldier'], 'MCU', 4, 4, 44, {
        move: 'dolly',
        lead: 0.3,
        dur: 1.1,
        push: 1.06,
      }),
      K(T('persia_fleet', 'greeces'), 'persian_general', 'CU', -4, 2, 40, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.1,
      }),
    ],
  },

  // Shot 3: Greek Council Panic on Ships in Narrow Strait (8.047s - 13.815s)
  {
    name: 'council_panic',
    why: 'high wide reveal showing 8 Greek triremes packed inside the narrow rocky strait, dollying down onto arguing captains on deck',
    keys: [
      K(R.council_panic, 'prop:strait_ships', 'WS', 16, 24, 48, {
        arc: -10,
        push: 1.08,
      }),
      K(T('council_panic', 'captains'), ['greek_captain', 'themistocles'], 'MCU', -10, 5, 44, {
        move: 'dolly',
        lead: 0.3,
        dur: 1.05,
        push: 1.06,
      }),
      K(T('council_panic', 'arguing'), ['greek_captain', 'themistocles'], 'MCU', 10, 4, 42, {
        move: 'arc',
        lead: 0.25,
        dur: 0.9,
        push: 1.1,
      }),
    ],
  },

  // Shot 4: Secret Servant Sent (13.815s - 17.017s)
  {
    name: 'messenger',
    why: 'cove jetty & waiting rowboat wide shot, arcing onto Sicinnus as he receives the secret scroll',
    keys: [
      K(R.messenger, ['themistocles', 'sicinnus'], 'MS', -10, 8, 48, {push: 1.05}),
      K(T('messenger', 'camp'), 'sicinnus', 'MCU', 6, 4, 42, {
        move: 'arc',
        lead: 0.45,
        dur: 0.95,
        push: 1.08,
      }),
    ],
  },

  // Shot 5: Sicinnus Rowing Toward Torchlit Persian Camp (17.017s - 19.412s)
  {
    name: 'panicking',
    why: 'wide 3/4 tracking shot of Sicinnus rowing his sleek skiff toward the torchlit Persian camp ahead, dollying in as he lifts the scroll',
    keys: [
      K(R.panicking, 'prop:rowboat_water', 'WS', -36, 15, 50, {
        arc: 18,
        push: 1.06,
      }),
      K(T('panicking', 'sneak'), 'sicinnus', 'MCU', -4, 5, 44, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.8,
        push: 1.08,
      }),
    ],
  },

  // Shot 6: Block Exits Tonight (19.412s - 22.058s)
  {
    name: 'block_exits',
    why: 'torchlit Persian camp shore with anchored galleys, arcing onto Persian general taking the bait',
    keys: [
      K(R.block_exits, ['sicinnus', 'persian_general'], 'MS', 12, 7, 48, {push: 1.05}),
      K(T('block_exits', 'catch'), 'persian_general', 'MCU', -6, 4, 42, {
        move: 'arc',
        lead: 0.4,
        dur: 0.85,
        push: 1.08,
      }),
    ],
  },

  // Shot 7: King Laughs (22.058s - 28.404s)
  {
    name: 'king_laughs',
    why: 'show Xerxes unrolling scroll at royal lectern in MS, arc around as he throws arms up laughing, then tight push-in',
    keys: [
      K(R.king_laughs, 'xerxes', 'MS', -8, 6, 46, {push: 1.05}),
      K(T('king_laughs', 'scared'), 'xerxes', 'MCU', 6, 2, 44, {
        move: 'arc',
        lead: 0.45,
        dur: 0.9,
        push: 1.08,
      }),
      K(T('king_laughs', 'slip'), 'xerxes', 'CU', 0, 0, 38, {
        move: 'dolly',
        lead: 0.35,
        dur: 0.9,
        push: 1.14,
      }),
    ],
  },

  // Shot 8: Night Fleet Blockade (28.404s - 31.973s)
  {
    name: 'night_blockade',
    why: 'high sweeping aerial pan tracking 10 moonlit Persian galleys gliding across the strait before dollying onto deck commander',
    keys: [
      K(R.night_blockade, 'prop:night_fleet', 'WS', -18, 20, 50, {
        arc: 26,
        push: 1.06,
      }),
      K(T('night_blockade', 'seals'), 'persian_general', 'MCU', 6, 5, 44, {
        move: 'dolly',
        lead: 0.4,
        dur: 1.0,
        push: 1.08,
      }),
    ],
  },

  // Shot 9: Golden Throne on Mount Aigaleo (31.973s - 37.956s)
  {
    name: 'mountain_throne',
    why: 'dramatic high mountain cliff reveal showing seated Xerxes above the distant strait fleets, zooming up to throne CU',
    keys: [
      K(R.mountain_throne, 'prop:mountain_vista', 'WS', -18, 20, 50, {
        arc: 12,
        push: 1.08,
      }),
      K(T('mountain_throne', 'above'), 'xerxes', 'MCU', -6, 4, 44, {
        move: 'dolly',
        lead: 0.25,
        dur: 1.15,
        push: 1.06,
      }),
      K(T('mountain_throne', 'victory'), 'xerxes', 'CU', 2, 2, 38, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.8,
        push: 1.12,
      }),
    ],
  },

  // Shot 10: Scribes Ready with Very Long Scroll (37.956s - 43.545s)
  {
    name: 'scribes',
    why: 'cliffside overlook with scribes table and draped long scroll, arcing onto scribe and back to table on very long scroll',
    keys: [
      K(R.scribes, ['persian_scribe', 'persian_general'], 'MS', 12, 9, 48, {push: 1.05}),
      K(T('scribes', 'bravest'), 'persian_scribe', 'MCU', -6, 4, 42, {
        move: 'arc',
        lead: 0.35,
        dur: 0.9,
        push: 1.08,
      }),
      K(T('scribes', 'long'), ['persian_scribe', 'persian_general'], 'MS', 14, 10, 44, {
        move: 'arc',
        lead: 0.35,
        dur: 0.85,
        push: 1.08,
      }),
    ],
  },

  // Shot 11: Greek Ships Row Out to Meet Him (43.545s - 47.74s)
  {
    name: 'greek_advance',
    why: 'dynamic sweeping fleet track following the 7-trireme Greek wedge surging forward at dawn, then dollying onto Themistocles',
    keys: [
      K(R.greek_advance, 'prop:greek_charge', 'WS', 18, 16, 50, {
        arc: -24,
        push: 1.08,
      }),
      K(T('greek_advance', 'row'), ['themistocles', 'greek_captain'], 'MCU', -4, 4, 44, {
        move: 'dolly',
        lead: 0.4,
        dur: 0.95,
        push: 1.06,
      }),
      K(T('greek_advance', 'meet'), 'themistocles', 'CU', 0, 2, 40, {
        move: 'dolly',
        lead: 0.05,
        dur: 0.7,
        push: 1.12,
      }),
    ],
  },

  // Shot 12: High Aerial Bird's-Eye Traffic Jam (47.74s - 54.062s)
  {
    name: 'traffic_jam',
    why: 'true high aerial bird-eye establishing shot looking steeply down into V-canyon choked with 14 crashing Persian hulls, then craning down onto deck',
    keys: [
      K(R.traffic_jam, 'prop:jam_canyon', 'EWS', -6, 54, 50, {
        arc: 12,
        push: 1.08,
      }),
      K(T('traffic_jam', 'instant'), ['persian_general', 'persian_soldier'], 'MCU', -6, 6, 44, {
        move: 'dolly',
        lead: 0.4,
        dur: 1.2,
        push: 1.06,
      }),
      K(T('traffic_jam', 'tight'), 'persian_general', 'CU', 4, 2, 40, {
        move: 'arc',
        lead: 0.25,
        dur: 0.7,
        push: 1.12,
      }),
    ],
  },

  // Shot 13: Ramming Strike One at a Time (54.062s - 58.62s)
  {
    name: 'ramming_strike',
    why: 'wide naval broadside capturing Greek trireme accelerating and ramming Persian galley with erupting splash and swimming soldiers, dollying onto Themistocles',
    keys: [
      K(R.ramming_strike, 'prop:ram_battle', 'FS', -30, 18, 48, {
        arc: 10,
        push: 1.06,
      }),
      K(T('ramming_strike', 'ram'), ['themistocles', 'greek_captain'], 'MCU', 4, 4, 42, {
        move: 'dolly',
        lead: 0.25,
        dur: 0.95,
        push: 1.1,
      }),
    ],
  },

  // Shot 14: King Jumps Up From Mountain Throne in Despair (58.62s - 61.704s)
  {
    name: 'king_despair',
    why: 'high cliff overlook showing seated Xerxes above burning sinking fleet, swift dolly onto Xerxes leaping out of his seat scared into CU on falls apart',
    keys: [
      K(R.king_despair, 'prop:mountain_vista', 'WS', 18, 18, 48, {
        push: 1.06,
      }),
      K(T('king_despair', 'from'), 'xerxes', 'MCU', 4, 2, 42, {
        move: 'dolly',
        lead: 0.42,
        dur: 0.78,
        push: 1.08,
      }),
      K(T('king_despair', 'falls'), 'xerxes', 'CU', 0, 0, 38, {
        move: 'dolly',
        lead: 0.35,
        dur: 0.7,
        push: 1.14,
      }),
    ],
  },

  // Shot 15: Greeks Never Panicking (61.704s - 64.085s)
  {
    name: 'never_panicking',
    why: 'triumphant Themistocles arcing across deck into tight smug CU',
    keys: [
      K(R.never_panicking, 'themistocles', 'MCU', -12, 4, 44, {
        arc: 16,
        push: 1.06,
      }),
      K(T('never_panicking', 'never'), 'themistocles', 'CU', 4, 1, 38, {
        move: 'dolly',
        lead: 0.3,
        dur: 0.7,
        push: 1.12,
      }),
    ],
  },

  // Shot 16: Numbers Lesson (64.085s - 69.743s)
  {
    name: 'numbers_lesson',
    why: 'high coastal cliff overlook down into giant green bottle strait funnel, dollying up onto Themistocles lecturing',
    keys: [
      K(R.numbers_lesson, 'prop:bottle_strait', 'WS', -16, 22, 48, {
        arc: 12,
        push: 1.08,
      }),
      K(T('numbers_lesson', 'picked'), 'themistocles', 'MCU', 6, 4, 44, {
        move: 'dolly',
        lead: 0.35,
        dur: 1.05,
        push: 1.06,
      }),
      K(T('numbers_lesson', 'useless'), 'themistocles', 'CU', -4, 1, 40, {
        move: 'arc',
        lead: 0.45,
        dur: 0.85,
        push: 1.12,
      }),
    ],
  },

  // Shot 17: Parked His Own Fleet Straight Into a Bottle (69.743s - 75.77s)
  {
    name: 'punchline',
    why: 'sunlit cliff overlook framing both characters and glossy giant emerald wine bottle below, dollying to two-shot MCU and smash push-in on bottle',
    keys: [
      K(R.punchline, 'prop:bottle_strait', 'WS', 14, 18, 46, {
        arc: -10,
        push: 1.06,
      }),
      K(T('punchline', 'parked'), ['themistocles', 'xerxes'], 'MCU', -4, 5, 44, {
        move: 'dolly',
        lead: 0.65,
        dur: 1.05,
        push: 1.06,
      }),
      K(T('punchline', 'bottle'), 'themistocles', 'CU', 0, 2, 36, {
        move: 'dolly',
        lead: 0.4,
        dur: 0.85,
        push: 1.24,
      }),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('king_laughs', 'laughs') + 0.15, a: 0.05, z: 0.03}, // Xerxes laughter peak
  {t: R.traffic_jam + 77 / 30, a: 0.05, z: 0.03}, // Jam collision crunch in canyon
  {t: R.ramming_strike + 56 / 30, a: 0.08, z: 0.045}, // Bronze ramming strike impact (S.ramming_strike + 56)
  {t: T('king_despair', 'jumps') + 0.08, a: 0.06, z: 0.035}, // Xerxes leaps out of throne scared
  {t: T('punchline', 'bottle') + 0.05, a: 0.06, z: 0.04}, // Punchline bottle slam
];

export const WHIPS: Whip[] = [
  {t: R.persia_fleet, s: 1}, // Hook -> Persian armada vista
  {t: R.council_panic, s: -1}, // Armada -> Council panic on strait ships
  {t: R.messenger, s: 1}, // Council -> Messenger dispatch
  {t: R.panicking, s: -1}, // Messenger -> Sicinnus rowing skiff
  {t: R.block_exits, s: 1}, // Rowing skiff -> Persian camp shore
  {t: R.king_laughs, s: -1}, // Block exits -> Xerxes laughing
  {t: R.night_blockade, s: 1}, // Laughing -> Night blockade
  {t: R.mountain_throne, s: -1}, // Night blockade -> Mountain throne
  {t: R.scribes, s: 1}, // Mountain throne -> Scribes
  {t: R.greek_advance, s: -1}, // Scribes -> Greek advance
  {t: R.traffic_jam, s: 1}, // Greek advance -> Aerial traffic jam
  {t: R.ramming_strike, s: -1}, // Traffic jam -> Ramming strike
  {t: R.king_despair, s: 1}, // Ramming strike -> King jumps in despair
  {t: R.never_panicking, s: -1}, // King despair -> Never panicking
  {t: R.numbers_lesson, s: 1}, // Never panicking -> Numbers lesson
  {t: R.punchline, s: -1}, // Numbers lesson -> Punchline bottle
];

export const FLASHES: Flash[] = [
  {t: R.king_laughs, a: 0.85}, // Flash cut into Xerxes royal golden pavilion
  {t: R.mountain_throne, a: 0.90}, // Flash cut to Mount Aigaleo dawn overlook
  {t: R.greek_advance, a: 0.90}, // Flash cut to dawn naval charge
  {t: R.punchline, a: 0.95}, // Flash cut into grand emerald bottle punchline
];
