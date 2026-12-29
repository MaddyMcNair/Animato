import os

TAKES_PATH = r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\src\videos\09_liechtenstein\takes.ts"

CODE = '''import {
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
  decree: [[0.40, 0.9, 7.15], [0.45, 0.55, 0.1]],
  throne: [[0.0, 1.0, 6.2], [0.6, 0.8, 0.5]],
  watchtower: [[0.75, 1.4, 7.1], [0.5, 1.2, 0.5]],
  spyglass: [[0.35, 1.0, 7.15], [0.35, 0.6, 0.35]],
  fence_rifle: [[0.40, 0.6, 7.1], [0.3, 0.5, 0.2]],
  camp_tents: [[-1.25, 0.85, 6.6], [0.8, 0.8, 0.6]],
  campfire: [[0.0, 0.25, 7.35], [0.45, 0.3, 0.45]],
  trail_sign: [[-0.52, 1.1, 7.15], [0.35, 0.7, 0.1]],
  pack_pile: [[0.38, 0.5, 7.15], [0.4, 0.4, 0.3]],
  parade_banner: [[0.0, 2.15, 7.0], [1.6, 0.45, 0.1]],
  chalkboard: [[0.38, 1.35, 7.1], [0.7, 0.5, 0.1]],
  deckchair: [[0.22, 0.55, 7.0], [0.45, 0.5, 0.4]],
};

export const TAKES: Take[] = [
  // 1. SCENE 1: HOOK (0.000s) - Wide Panning Marching Column Shot
  {
    name: 'hook_friend',
    why: 'Wide tracking shot of green company marching along alpine trail, zooming into Alois',
    keys: [
      K(R.hook_friend, 'captain_alois', 'WS', -6, 5, 46, {push: 1.06, ease: 'io'}),
      K(T('hook_friend', 'friend.'), 'captain_alois', 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 2. SCENE 2: MOBILIZATION (7.600s) - Royal Throne Room
  {
    name: 'mobilization',
    why: 'Prince Johann in royal throne room barking war orders',
    keys: [
      K(R.mobilization, 'prince_johann', 'MS', 8, 4, 42, {push: 1.06, ease: 'io'}),
      K(T('mobilization', 'war,'), 'prince_johann', 'MCU', 0, 3, 36, {
        move: 'arc',
        lead: 0.25,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 3. SCENE 3: INSPECTION / LEAVING (12.650s) - Wide Castle Courtyard Platoon Inspection Pan
  {
    name: 'inspection',
    why: 'Wide crane pan across 6-man military lineup in two ranks, zooming into Alois',
    keys: [
      K(R.inspection, 'captain_alois', 'WS', -6, 6, 48, {push: 1.06, ease: 'io'}),
      K(T('inspection', '80'), 'captain_alois', 'MCU', 2, 3, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 4. SCENE 4: MOUNTAIN PASS (18.520s) - High Alps Pass Ascent Wide Tracking Pan
  {
    name: 'mountain_pass',
    why: 'Wide tracking shot of squad ascending alpine pass towards pine forest',
    keys: [
      K(R.mountain_pass, 'captain_alois', 'WS', 6, 7, 48, {push: 1.08, ease: 'io'}),
      K(T('mountain_pass', 'Italian'), 'captain_alois', 'MCU', -2, 4, 36, {
        move: 'arc',
        lead: 0.3,
        dur: 0.7,
        push: 1.18,
      }),
    ],
  },

  // 5. SCENE 5: NO ITALIANS (23.070s) - Wide Comical Search Pan
  {
    name: 'no_italians',
    why: 'Wide panoramic view of soldiers comically searching behind rocks with ? marks',
    keys: [
      K(R.no_italians, 'soldier_franz', 'MS', -8, 4, 42, {push: 1.08, ease: 'io'}),
      K(T('no_italians', 'never'), 'soldier_franz', 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.2,
        dur: 0.6,
        push: 1.15,
      }),
    ],
  },

  // 6. SCENE 6: NO SHOTS (26.730s) - Peaceful Meadow Fence Post (Flower in Musket)
  {
    name: 'no_shots',
    why: 'Peaceful pasture fence with daisy blooming in musket barrel',
    keys: [
      K(R.no_shots, 'soldier_franz', 'MS', 8, 4, 42, {push: 1.06, ease: 'io'}),
      K(T('no_shots', 'spotted,'), 'soldier_franz', 'MCU', 0, 3, 36, {
        move: 'arc',
        lead: 0.3,
        dur: 0.7,
        push: 1.18,
      }),
    ],
  },

  // 7. SCENE 7: CAMPING TRIP (30.680s) - Huge Panoramic Sunset Encampment Pan-Out!
  {
    name: 'camping_trip',
    why: 'Huge panoramic wide pan across 6-tent sunset campsite with soldiers milling around',
    keys: [
      K(R.camping_trip, 'captain_alois', 'WS', -8, 6, 48, {push: 1.08, ease: 'io'}),
      K(T('camping_trip', 'six'), 'captain_alois', 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 8. SCENE 8: BEER & CARDS (34.740s) - 100% Outdoor Campfire Feast
  {
    name: 'beer_cards',
    why: 'Outdoor campfire feast roasting sausages, playing cards & beer steins',
    keys: [
      K(R.beer_cards, ['captain_alois', 'soldier_franz'], 'MS', 0, 6, 42, {push: 1.08, ease: 'io'}),
      K(T('beer_cards', 'cold'), ['captain_alois', 'soldier_franz'], 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 9. SCENE 9: AUSTRIAN OFFICER (40.460s) - Investigating from Outside Pine Grove
  {
    name: 'austrian_officer',
    why: 'Austrian liaison peeking from pine grove with spyglass, watching campsite',
    keys: [
      K(R.austrian_officer, ['officer_austrian', 'captain_alois'], 'MS', 6, 4, 42, {push: 1.06, ease: 'io'}),
      K(T('austrian_officer', 'greatest'), ['officer_austrian', 'captain_alois'], 'MCU', 0, 3, 36, {
        move: 'arc',
        lead: 0.25,
        dur: 0.65,
        push: 1.15,
      }),
    ],
  },

  // 10. SCENE 10: PACK UP (45.380s) - Packing Gear
  {
    name: 'pack_up',
    why: 'Troops packing up crates and rolling bedrolls',
    keys: [
      K(R.pack_up, 'soldier_franz', 'MS', -8, 4, 42, {push: 1.06, ease: 'io'}),
      K(T('pack_up', 'packed'), 'soldier_franz', 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 11. SCENE 11: TAG ALONG (49.260s) - Trail Crossroads
  {
    name: 'tag_along',
    why: 'Austrian officer asks to tag along at trail crossroads',
    keys: [
      K(R.tag_along, ['captain_alois', 'officer_austrian'], 'MS', 6, 4, 42, {push: 1.08, ease: 'io'}),
      K(T('tag_along', 'sure,'), ['captain_alois', 'officer_austrian'], 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.65,
        push: 1.15,
      }),
    ],
  },

  // 12. SCENE 12: TRIUMPHANT RETURN (53.560s) - Wide Capital Victory March (81 Men!)
  {
    name: 'triumphant_return',
    why: 'Wide entrance pan as the 81 men march home through capital gate with confetti',
    keys: [
      K(R.triumphant_return, ['captain_alois', 'officer_austrian'], 'WS', -4, 6, 48, {push: 1.08, ease: 'io'}),
      K(T('triumphant_return', '81'), ['captain_alois', 'officer_austrian'], 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 13. SCENE 13: CASUALTY MATH (58.360s) - Rich Military Strategy War Room
  {
    name: 'casualty_math',
    why: 'Alois proudly presenting the -1.25% casualty chalkboard in war room',
    keys: [
      K(R.casualty_math, 'captain_alois', 'MS', 4, 4, 40, {push: 1.08, ease: 'io'}),
      K(T('casualty_math', 'negative'), 'captain_alois', 'MCU', 0, 3, 35, {
        move: 'arc',
        lead: 0.25,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 14. SCENE 14: ABOLISHED ARMY (62.240s) - Alpine Sun Deckchair Terrace Finale
  {
    name: 'abolished_army',
    why: 'Prince Johann shocked by report while Franz relaxes in deckchair',
    keys: [
      K(R.abolished_army, ['soldier_franz', 'prince_johann'], 'MS', -4, 4, 42, {push: 1.06, ease: 'io'}),
      K(T('abolished_army', 'perfection.'), ['soldier_franz', 'prince_johann'], 'MCU', 0, 3, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },
];

export const KICKS: Kick[] = [];

// Dynamic transitions between all consecutive scenes
export const WHIPS: Whip[] = [
  {t: 7.60, s: 1.0},
  {t: 12.65, s: -1.0},
  {t: 18.52, s: 1.0},
  {t: 23.07, s: -1.0},
  {t: 26.73, s: 1.0},
  {t: 30.68, s: 1.0},
  {t: 34.74, s: -1.0},
  {t: 40.46, s: 1.0},
  {t: 45.38, s: -1.0},
  {t: 49.26, s: 1.0},
  {t: 53.56, s: -1.0},
  {t: 58.36, s: 1.0},
  {t: 62.24, s: -1.0},
];

export const FLASHES: Flash[] = [
  {t: 7.60, a: 0.12},
  {t: 12.65, a: 0.14},
  {t: 18.52, a: 0.12},
  {t: 23.07, a: 0.12},
  {t: 26.73, a: 0.10},
  {t: 30.68, a: 0.15},
  {t: 34.74, a: 0.12},
  {t: 40.46, a: 0.12},
  {t: 45.38, a: 0.12},
  {t: 49.26, a: 0.12},
  {t: 53.56, a: 0.16},
  {t: 58.36, a: 0.14},
  {t: 62.24, a: 0.15},
];
'''

with open(TAKES_PATH, 'w', encoding='utf-8') as f:
    f.write(CODE)

print(f"Successfully wrote {len(CODE)} bytes to {TAKES_PATH}")
