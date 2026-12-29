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
  decree: [[0.56, 0.75, 7.08], [0.32, 0.35, 0.24]],
  throne: [[0.0, 1.15, 5.35], [0.9, 1.15, 0.65]],
  watchtower: [[1.25, 1.2, 5.0], [0.55, 1.2, 0.55]],
  spyglass: [[0.56, 0.80, 7.05], [0.22, 0.55, 0.22]],
  fence_rifle: [[0.40, 0.90, 7.03], [0.22, 0.48, 0.16]],
  camp_tents: [[-1.50, 0.85, 5.45], [0.9, 0.85, 1.1]],
  campfire: [[0.0, 0.25, 7.22], [0.35, 0.25, 0.35]],
  trail_sign: [[-1.25, 1.22, 5.95], [0.36, 0.4, 0.1]],
  pack_pile: [[0.58, 0.45, 7.12], [0.26, 0.45, 0.22]],
  parade_banner: [[0.0, 2.22, 7.0], [1.06, 0.32, 0.1]],
  chalkboard: [[0.18, 1.24, 6.25], [0.32, 0.26, 0.06]],
  deckchair: [[0.22, 0.50, 6.925], [0.38, 0.50, 0.34]],
};

export const TAKES: Take[] = [
  // 1. SCENE 1: HOOK (0.000s) - Wide Panning Marching Column Shot
  {
    name: 'hook_friend',
    why: 'Wide tracking shot of green company marching along alpine trail, zooming into Alois',
    keys: [
      K(R.hook_friend, ['captain_alois', 'pos:-0.85,0.9,6.20,0.25', 'pos:0.80,0.9,6.20,0.25'], 'FS', -3, 10, 52, {arc: 2, push: 1.02, ease: 'io'}),
      K(T('hook_friend', 'friend.'), 'captain_alois', 'MCU', 0, 7, 54, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.0,
        ease: 'io',
      }),
    ],
  },

  // 2. SCENE 2: MOBILIZATION (7.600s) - Royal Throne Room
  {
    name: 'mobilization',
    why: 'Prince Johann beside royal decree desk in throne room, pushing in on war order',
    keys: [
      K(R.mobilization, ['prince_johann', 'prop:decree'], 'MS', 6, 8, 46, {arc: -2, push: 1.03, ease: 'io'}),
      K(T('mobilization', 'war,'), 'prince_johann', 'MCU', 3, 6, 44, {
        move: 'arc',
        lead: 0.30,
        dur: 0.75,
        arc: -2,
        push: 1.04,
        ease: 'io',
      }),
    ],
  },

  // 3. SCENE 3: INSPECTION / LEAVING (12.650s) - Wide Castle Courtyard Platoon Inspection Pan
  {
    name: 'inspection',
    why: 'Wide crane pan across 6-man military lineup in two ranks, zooming into Alois',
    keys: [
      K(R.inspection, ['captain_alois', 'pos:-1.05,0.9,6.85,0.22', 'pos:1.05,0.9,6.85,0.22'], 'FS', -2, 10, 52, {arc: 3, push: 1.02, ease: 'io'}),
      K(T('inspection', '80'), 'captain_alois', 'MCU', 0, 7, 54, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.75,
        arc: 1,
        push: 1.0,
        ease: 'io',
      }),
    ],
  },

  // 4. SCENE 4: MOUNTAIN PASS (18.520s) - High Alps Pass Ascent Wide Tracking Pan
  {
    name: 'mountain_pass',
    why: 'Wide tracking shot of squad ascending alpine pass towards pine forest',
    keys: [
      K(R.mountain_pass, ['captain_alois', 'soldier_franz'], 'FS', -5, 10, 50, {arc: 2, push: 1.02, ease: 'io'}),
      K(T('mountain_pass', 'Italian'), 'captain_alois', 'MCU', -9, 7, 46, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.03,
        ease: 'io',
      }),
    ],
  },

  // 5. SCENE 5: NO ITALIANS (23.070s) - Wide Comical Search Pan
  {
    name: 'no_italians',
    why: 'Wide panoramic view of soldiers comically searching behind rocks with ? marks',
    keys: [
      K(R.no_italians, ['soldier_franz', 'pos:-0.95,0.75,6.65,0.25', 'pos:0.98,0.75,6.60,0.25'], 'FS', -4, 9, 48, {arc: 2, push: 1.02, ease: 'io'}),
      K(T('no_italians', 'never'), 'soldier_franz', 'MCU', 3, 7, 43, {
        move: 'pullpush',
        lead: 0.30,
        dur: 0.75,
        arc: -2,
        push: 1.04,
        ease: 'io',
      }),
    ],
  },

  // 6. SCENE 6: NO SHOTS (26.730s) - Peaceful Meadow Fence Post (Flower in Musket)
  {
    name: 'no_shots',
    why: 'Peaceful pasture fence with daisy blooming in musket barrel',
    keys: [
      K(R.no_shots, ['soldier_franz', 'prop:fence_rifle'], 'MS', -4, 7, 46, {arc: 2, push: 1.04, ease: 'io'}),
      K(T('no_shots', 'spotted,'), 'soldier_franz', 'MCU', 3, 5, 41, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.05,
        ease: 'io',
      }),
    ],
  },

  // 7. SCENE 7: CAMPING TRIP (30.680s) - Huge Panoramic Sunset Encampment Pan-Out!
  {
    name: 'camping_trip',
    why: 'Panoramic wide pan across 6-tent sunset campsite, arcing smoothly into Alois',
    keys: [
      K(R.camping_trip, ['captain_alois', 'pos:-0.65,0.9,6.20,0.22', 'pos:0.65,0.9,6.20,0.22'], 'WS', -2, 10, 50, {arc: 2, push: 1.02, ease: 'io'}),
      K(T('camping_trip', 'six'), 'captain_alois', 'MCU', 4, 7, 44, {
        move: 'arc',
        lead: 0.25,
        dur: 0.75,
        arc: 2,
        push: 1.03,
        ease: 'io',
      }),
    ],
  },

  // 8. SCENE 8: BEER & CARDS (34.740s) - 100% Outdoor Campfire Feast
  {
    name: 'beer_cards',
    why: 'Outdoor campfire feast roasting sausages, playing cards & beer steins',
    keys: [
      K(R.beer_cards, ['captain_alois', 'soldier_franz'], 'MS', -6, 11, 46, {arc: 3, push: 1.04, ease: 'io'}),
      K(T('beer_cards', 'cold'), ['captain_alois', 'soldier_franz'], 'MCU', 5, 8, 41, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.75,
        arc: -2,
        push: 1.05,
        ease: 'io',
      }),
    ],
  },

  // 9. SCENE 9: AUSTRIAN OFFICER (40.460s) - Investigating from Outside Pine Grove
  {
    name: 'austrian_officer',
    why: 'Austrian liaison peeking from pine grove with spyglass, watching campsite',
    keys: [
      K(R.austrian_officer, ['officer_austrian', 'captain_alois'], 'MS', 9, 9, 46, {arc: -3, push: 1.04, ease: 'io'}),
      K(T('austrian_officer', 'greatest'), ['officer_austrian', 'captain_alois'], 'MCU', 2, 6, 41, {
        move: 'arc',
        lead: 0.25,
        dur: 0.75,
        arc: -2,
        push: 1.05,
        ease: 'io',
      }),
    ],
  },

  // 10. SCENE 10: PACK UP (45.380s) - Packing Gear
  {
    name: 'pack_up',
    why: 'Troops packing up crates and rolling bedrolls',
    keys: [
      K(R.pack_up, ['soldier_franz', 'prop:pack_pile'], 'MS', -6, 9, 48, {arc: 2, push: 1.03, ease: 'io'}),
      K(T('pack_up', 'packed'), 'soldier_franz', 'MCU', 8, 7, 42, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.75,
        arc: 2,
        push: 1.04,
        ease: 'io',
      }),
    ],
  },

  // 11. SCENE 11: TAG ALONG (49.260s) - Trail Crossroads
  {
    name: 'tag_along',
    why: 'Austrian officer asks to tag along at trail crossroads',
    keys: [
      K(R.tag_along, ['captain_alois', 'officer_austrian'], 'MS', 7, 8, 46, {arc: -3, push: 1.04, ease: 'io'}),
      K(T('tag_along', 'sure,'), ['captain_alois', 'officer_austrian'], 'MCU', -3, 5, 41, {
        move: 'pullpush',
        lead: 0.30,
        dur: 0.75,
        arc: 2,
        push: 1.05,
        ease: 'io',
      }),
    ],
  },

  // 12. SCENE 12: TRIUMPHANT RETURN (53.560s) - Wide Capital Victory March (81 Men!)
  {
    name: 'triumphant_return',
    why: 'Wide entrance pan as the 81 men march home through capital gate with confetti',
    keys: [
      K(R.triumphant_return, ['captain_alois', 'officer_austrian'], 'WS', -4, 9, 50, {arc: 2, push: 1.03, ease: 'io'}),
      K(T('triumphant_return', '81'), ['captain_alois', 'officer_austrian'], 'MS', 2, 8, 48, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.75,
        arc: -1,
        push: 1.015,
        ease: 'io',
      }),
    ],
  },

  // 13. SCENE 13: CASUALTY MATH (58.360s) - Rich Military Strategy War Room
  {
    name: 'casualty_math',
    why: 'Alois proudly presenting the -1.25% casualty chalkboard in war room',
    keys: [
      K(R.casualty_math, ['captain_alois', 'prop:chalkboard'], 'MS', 19, 8, 46, {arc: -2, push: 1.03, ease: 'io'}),
      K(T('casualty_math', 'negative'), ['captain_alois', 'prop:chalkboard'], 'MCU', 16, 6, 43, {
        move: 'arc',
        lead: 0.25,
        dur: 0.75,
        arc: -2,
        push: 1.03,
        ease: 'io',
      }),
    ],
  },

  // 14. SCENE 14: ABOLISHED ARMY (62.240s) - Alpine Sun Deckchair Terrace Finale
  {
    name: 'abolished_army',
    why: 'Prince Johann shocked by report while Franz relaxes in deckchair',
    keys: [
      K(R.abolished_army, ['prince_johann', 'soldier_franz'], 'MS', -6, 9, 46, {arc: 3, push: 1.04, ease: 'io'}),
      K(T('abolished_army', 'improve'), ['prince_johann', 'soldier_franz'], 'MCU', 3, 6, 41, {
        move: 'pullpush',
        lead: 0.45,
        dur: 0.75,
        arc: -2,
        push: 1.05,
        ease: 'io',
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
