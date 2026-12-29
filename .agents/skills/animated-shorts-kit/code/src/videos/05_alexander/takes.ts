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
  // Paddock & pavilion focal anchors (matched to set.tsx geometry, within |X| <= 1.6)
  arena_center: [[0.0, 0.9, 7.0], [1.1, 1.0, 1.1]],
  royal_pavilion: [[0.1, 1.4, 7.6], [1.3, 1.5, 1.5]],
  horse_focal: [[0.0, 0.95, 6.95], [1.0, 1.0, 1.0]],
  horse_shadow: [[-1.00, 0.22, 7.05], [1.56, 0.50, 1.00]],
  gallop_track: [[0.0, 1.0, 6.95], [1.1, 1.0, 1.0]],
};

export const TAKES: Take[] = [
  // 1. Hook: 12-year-old bet a king (0.0s)
  {
    name: 'hook_bet',
    why: 'establish Young Alexander and King Philip II in the royal paddock, punch-in onto Alexander on nobody could',
    keys: [
      K(R.hook_bet, ['alexander', 'philip'], 'MS', -10, 6, 48, {arc: 8, push: 1.06}),
      K(T('hook_bet', 'bet'), 'alexander', 'MCU', -5, 3, 43, {move: 'arc', lead: 0.40, dur: 0.70, push: 1.08}),
      K(T('hook_bet', 'nobody'), 'alexander', 'CU', 0, 1, 38, {move: 'dolly', lead: 0.45, dur: 0.75, push: 1.12}),
    ],
  },

  // 2. Horse dealer brings stallion (3.03s)
  {
    name: 'dealer_stallion',
    why: 'dealer Philonicus presenting the black stallion Bucephalus to King Philip, punching into Philip on fortune',
    keys: [
      K(R.dealer_stallion, ['dealer', 'philip'], 'WS', 10, 8, 48, {arc: -8, push: 1.07}),
      K(T('dealer_stallion', 'dealer'), 'dealer', 'MCU', 5, 4, 44, {move: 'arc', lead: 0.40, dur: 0.80, push: 1.08}),
      K(T('dealer_stallion', 'stallion'), 'prop:horse_focal', 'MS', -6, 5, 44, {move: 'arc', lead: 0.35, dur: 0.75, push: 1.08}),
      K(T('dealer_stallion', 'fortune'), 'philip', 'CU', -3, 2, 38, {move: 'dolly', lead: 0.45, dur: 0.75, push: 1.12}),
    ],
  },

  // 3. But the horse is wild (7.22s)
  {
    name: 'wild_horse',
    why: 'dramatic push-in on wild rearing stallion snorting in rage on wild',
    keys: [
      K(R.wild_horse, 'prop:horse_focal', 'MS', -8, 8, 46, {arc: 8, push: 1.04}),
      K(T('wild_horse', 'wild'), 'prop:horse_focal', 'CU', 0, 3, 38, {move: 'dolly', lead: 0.45, dur: 0.60, push: 1.12}),
    ],
  },

  // 4. King's best horsemen try to climb on (7.13s - 10.15s)
  {
    name: 'horsemen_thrown',
    why: 'tight framing on champion royal rider attempting to mount bucking stallion and getting thrown crashing into dirt',
    keys: [
      K(R.horsemen_thrown, ['rider', 'prop:horse_focal'], 'MS', 6, 6, 44, {arc: -8, push: 1.08}),
      K(T('horsemen_thrown', 'climb'), ['rider', 'prop:horse_focal'], 'MCU', 2, 4, 40, {move: 'arc', lead: 0.35, dur: 0.65, push: 1.12}),
      K(T('horsemen_thrown', 'packing'), 'rider', 'MS', -4, 6, 42, {move: 'dolly', lead: 0.40, dur: 0.65, push: 1.10, sy: 0.05}),
    ],
  },

  // 5. King orders it taken away (12.49s)
  {
    name: 'king_dismissal',
    why: 'King Philip waving dismissive hand in frustration, landing CU on away',
    keys: [
      K(R.king_dismissal, 'philip', 'MCU', -8, 4, 42, {arc: 8, push: 1.06}),
      K(T('king_dismissal', 'away'), 'philip', 'CU', -2, 2, 38, {move: 'dolly', lead: 0.45, dur: 0.65, push: 1.12}),
    ],
  },

  // 6. That's when his son speaks up (14.12s)
  {
    name: 'son_steps_up',
    why: 'Young Alexander stepping forward from royal pavilion shadows',
    keys: [
      K(R.son_steps_up, 'alexander', 'MS', 10, 4, 46, {arc: -8, push: 1.06}),
      K(T('son_steps_up', 'speaks'), 'alexander', 'MCU', 2, 2, 42, {move: 'dolly', lead: 0.38, dur: 0.65, push: 1.12}),
    ],
  },

  // 7. What a horse they're losing, boy says (15.49s)
  {
    name: 'boy_speaks',
    why: 'escalating push-in on young Alexander calling out the court through handle him',
    keys: [
      K(R.boy_speaks, 'alexander', 'MS', -8, 4, 46, {arc: 8, push: 1.05}),
      K(T('boy_speaks', 'losing'), 'alexander', 'MCU', -3, 2, 42, {move: 'arc', lead: 0.45, dur: 0.75, push: 1.08}),
      K(T('boy_speaks', 'nobody'), 'alexander', 'MCU', 4, 2, 40, {move: 'arc', lead: 0.45, dur: 0.75, push: 1.08}),
      K(T('boy_speaks', 'handle'), 'alexander', 'CU', 0, 1, 36, {move: 'dolly', lead: 0.40, dur: 0.65, push: 1.12}),
    ],
  },

  // 8. Whole court bursts out laughing (19.24s)
  {
    name: 'court_laughs',
    why: 'wide pan across courtiers and King pushing onto hysterical courtier on laughing',
    keys: [
      K(R.court_laughs, ['courtier', 'philip'], 'WS', 10, 8, 50, {arc: -10, push: 1.06}),
      K(T('court_laughs', 'laughing'), 'courtier', 'MCU', 4, 3, 42, {move: 'arc', lead: 0.40, dur: 0.65, push: 1.12}),
    ],
  },

  // 9. King asks what boy will pay (20.75s)
  {
    name: 'king_challenge',
    why: 'King Philip grinning and challenging the boy, punching into Philip on fails',
    keys: [
      K(R.king_challenge, ['philip', 'alexander'], 'WS', -10, 6, 48, {arc: 8, push: 1.06}),
      K(T('king_challenge', 'boy'), ['philip', 'alexander'], 'MS', -5, 4, 44, {move: 'arc', lead: 0.35, dur: 0.65, push: 1.06}),
      K(T('king_challenge', 'fails'), 'philip', 'CU', 0, 2, 38, {move: 'dolly', lead: 0.35, dur: 0.65, push: 1.12}),
    ],
  },

  // 10. The price of the horse (23.05s)
  {
    name: 'boy_wager',
    why: 'deadpan punch-in on Alexander declaring the full fortune wager on horse',
    keys: [
      K(R.boy_wager, 'alexander', 'MCU', -6, 3, 42, {arc: 6, push: 1.06}),
      K(T('boy_wager', 'horse'), 'alexander', 'CU', 0, 1, 36, {move: 'dolly', lead: 0.55, dur: 0.80, push: 1.14}),
    ],
  },

  // 11. Sure kid courtier snorts (25.20s)
  {
    name: 'courtier_sneer',
    why: 'pompous courtier snickering and mocking the boy, punching in on ocean',
    keys: [
      K(R.courtier_sneer, 'courtier', 'MS', 10, 5, 46, {arc: -8, push: 1.05}),
      K(T('courtier_sneer', 'snorts'), 'courtier', 'MCU', 5, 3, 42, {move: 'arc', lead: 0.45, dur: 0.75, push: 1.08}),
      K(T('courtier_sneer', 'ocean'), 'courtier', 'CU', 0, 2, 38, {move: 'dolly', lead: 0.50, dur: 0.80, push: 1.12}),
    ],
  },

  // 12. Courtiers thrilled, betting 2 seconds or 3 (29.04s)
  {
    name: 'crowd_bets',
    why: 'crowd buzzing with wagers and escalating countdown punch-in onto Three',
    keys: [
      K(R.crowd_bets, ['courtier', 'dealer'], 'WS', -10, 8, 50, {arc: 10, push: 1.06}),
      K(T('crowd_bets', 'thrilled'), ['courtier', 'dealer'], 'MS', -6, 5, 46, {move: 'arc', lead: 0.45, dur: 0.75, push: 1.08}),
      K(T('crowd_bets', 'long'), 'courtier', 'MCU', -2, 3, 42, {move: 'arc', lead: 0.40, dur: 0.70, push: 1.08}),
      K(T('crowd_bets', 'Three'), 'courtier', 'CU', 0, 2, 40, {move: 'dolly', lead: 0.40, dur: 0.65, push: 1.08}),
    ],
  },

  // 13. But the boy doesn't charge (33.89s)
  {
    name: 'boy_calm_walk',
    why: 'deliberate, slow walking tracking push-in on calm young Alexander',
    keys: [
      K(R.boy_calm_walk, 'alexander', 'MS', 8, 4, 46, {arc: -6, push: 1.05}),
      K(T('boy_calm_walk', 'charge'), 'alexander', 'MCU', 2, 2, 42, {move: 'dolly', lead: 0.40, dur: 0.65, push: 1.10}),
    ],
  },

  // 14. Turns horse to face the sun (31.42s - 34.21s)
  {
    name: 'face_the_sun',
    why: 'Alexander walks up slowly, takes the reins, and turns Bucephalus into the bright golden morning sun',
    keys: [
      K(R.face_the_sun, ['alexander', 'prop:horse_focal'], 'MS', -6, 5, 45, {arc: 6, push: 1.06}),
      K(T('face_the_sun', 'slowly'), ['alexander', 'prop:horse_focal'], 'MS', -4, 4, 44, {move: 'arc', lead: 0.35, dur: 0.65, push: 1.06}),
      K(T('face_the_sun', 'reins'), ['alexander', 'prop:horse_focal'], 'MS', -2, 4, 43, {move: 'arc', lead: 0.35, dur: 0.70, push: 1.08}),
      K(T('face_the_sun', 'sun'), ['alexander', 'prop:horse_focal'], 'MS', 2, 4, 42, {move: 'dolly', lead: 0.55, dur: 0.75, push: 1.12}),
    ],
  },

  // 15. Strokes neck, drops cloak, jumps on (34.21s - 36.34s)
  {
    name: 'mount_horse',
    why: 'Alexander gently caresses Bucephalus, sheds cloak, and leaps smoothly into saddle',
    keys: [
      K(R.mount_horse, ['alexander', 'prop:horse_focal'], 'MS', 5, 4, 44, {arc: -6, push: 1.06}),
      K(T('mount_horse', 'neck'), ['alexander', 'prop:horse_focal'], 'MCU', 2, 3, 41, {move: 'dolly', lead: 0.35, dur: 0.55, push: 1.08}),
      K(T('mount_horse', 'jumps'), ['alexander', 'prop:horse_focal'], 'MCU', -2, 2, 38, {move: 'arc', lead: 0.40, dur: 0.60, push: 1.14}),
    ],
  },

  // 16. Horse doesn't throw him, it runs! (36.35s - 38.56s)
  {
    name: 'horse_gallop',
    why: 'high-speed dynamic tracking push-in alongside Alexander and Bucephalus, 40% velocity peak landing on runs',
    keys: [
      K(R.horse_gallop, 'alexander', 'WS', -14, 0, 41, {arc: 6, crane: 0, fov1: 38, push: 1.02, sy: 0.27, track: 6}),
      K(T('horse_gallop', 'throw'), 'alexander', 'WS', -3, -1, 37, {move: 'arc', lead: 0.42, dur: 0.65, arc: 5, push: 1.05, sy: 0.27, track: 6}),
      K(T('horse_gallop', 'runs'), 'alexander', 'WS', 14, -1, 35, {move: 'arc', lead: 0.24, dur: 0.68, arc: 2, fov1: 30, push: 1.08, sx: -0.04, sy: 0.26, track: 6}),
    ],
  },

  // 17. Laughing stops, court goes silent (44.29s)
  {
    name: 'court_silent',
    why: 'deadpan stunned reaction: jaws drop, King Philip awestruck CU on silent',
    keys: [
      K(R.court_silent, ['philip', 'courtier'], 'MS', 10, 6, 48, {arc: -8, push: 1.05}),
      K(T('court_silent', 'stops'), 'courtier', 'MCU', 5, 3, 42, {move: 'arc', lead: 0.45, dur: 0.70, push: 1.08}),
      K(T('court_silent', 'silent'), 'philip', 'CU', -2, 1, 36, {move: 'dolly', lead: 0.50, dur: 0.75, push: 1.14}),
    ],
  },

  // 18. You see, horse was never wild (47.43s)
  {
    name: 'never_wild',
    why: 'philosophical reveal, gentle camera drift pushing onto serene stallion on wild',
    keys: [
      K(R.never_wild, ['alexander', 'prop:horse_focal'], 'MS', -8, 4, 46, {arc: 8, push: 1.05}),
      K(T('never_wild', 'wild'), 'prop:horse_focal', 'CU', 0, 2, 38, {move: 'dolly', lead: 0.55, dur: 0.75, push: 1.12}),
    ],
  },

  // 19. Scared of its own shadow jumping around (42.99s - 46.25s)
  {
    name: 'shadow_fear',
    why: 'steep camera tilt down onto the dirt plane framing Bucephalus front hooves and its thrashing shadow clearly in the 9:16 cone',
    keys: [
      K(R.shadow_fear, 'prop:horse_shadow', 'WS', 24, 24, 46, {arc: -2, crane: 4, push: 1.04, sy: 0.00}),
      K(T('shadow_fear', 'shadow'), 'prop:horse_shadow', 'FS', 26, 34, 43, {move: 'arc', lead: 0.45, dur: 0.90, arc: -2, push: 1.03, sy: 0.02}),
      K(T('shadow_fear', 'front'), 'prop:horse_shadow', 'FS', 24, 38, 41, {move: 'dolly', lead: 0.40, dur: 0.95, arc: -4, fov1: 38, push: 1.05, sy: 0.03}),
    ],
  },

  // 20. Beat it vs turned it around (54.01s)
  {
    name: 'turn_around',
    why: 'contrast beat: arc from defeated brute rider to Alexander gentle confidence on around',
    keys: [
      K(R.turn_around, ['rider', 'alexander'], 'MS', -10, 6, 48, {arc: 8, push: 1.05}),
      K(T('turn_around', 'beat'), 'rider', 'MCU', -5, 3, 42, {move: 'arc', lead: 0.40, dur: 0.65, push: 1.08}),
      K(T('turn_around', 'around'), 'alexander', 'CU', 2, 1, 38, {move: 'dolly', lead: 0.45, dur: 0.70, push: 1.12}),
    ],
  },

  // 21. His name was Alexander, Alexander the Great (56.69s)
  {
    name: 'alexander_reveal',
    why: 'iconic hero close-up: Young Alexander catching morning light, ECU push-in on Great',
    keys: [
      K(R.alexander_reveal, 'alexander', 'MCU', 6, 4, 42, {arc: -6, push: 1.08}),
      K(T('alexander_reveal', 'Alexander'), 'alexander', 'CU', 0, 2, 38, {move: 'arc', lead: 0.35, dur: 0.65, push: 1.12}),
      K(T('alexander_reveal', 'Great'), 'alexander', 'ECU', 0, 1, 34, {move: 'dolly', lead: 0.40, dur: 0.65, push: 1.15, ecu: true}),
    ],
  },

  // 22. Carried him across known world (51.52s - 53.17s)
  {
    name: 'conquer_world',
    why: 'two-beat world travel montage: low-angle tracking through forest & mountain wilderness smoothly sweeping into majestic wide-medium vista of ancient empire fortress walls & monuments',
    keys: [
      K(R.conquer_world, 'alexander', 'WS', -12, -1, 37, {arc: 7, crane: 1, fov1: 35, push: 1.06, sx: -0.04, sy: 0.27, track: 6}),
      K(T('conquer_world', 'known'), 'alexander', 'WS', 12, 0, 36, {move: 'arc', lead: 0.34, dur: 0.72, arc: 3, fov1: 32, push: 1.07, sx: -0.04, sy: 0.28, track: 6}),
    ],
  },

  // 23. Named a city after it (61.83s)
  {
    name: 'bucephala_city',
    why: 'legendary ancient city of Bucephala with commemorative bronze monument and Alexander in proud remembrance, gentle final push',
    keys: [
      K(R.bucephala_city, ['alexander', 'prop:arena_center'], 'MS', -6, 5, 46, {arc: 6, push: 1.05}),
      K(T('bucephala_city', 'died'), ['alexander', 'prop:arena_center'], 'MS', -2, 4, 44, {move: 'arc', lead: 0.40, dur: 0.70, push: 1.08}),
      K(T('bucephala_city', 'city'), ['alexander', 'prop:arena_center'], 'MS', 2, 3, 42, {move: 'dolly', lead: 0.45, dur: 0.80, push: 1.10}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('wild_horse', 'wild') + 0.05, a: 0.06, z: 0.035},          // Bucephalus violent rear
  {t: T('horsemen_thrown', 'packing') + 0.05, a: 0.07, z: 0.04},   // Rider thrown into dust
  {t: T('mount_horse', 'jumps') + 0.08, a: 0.05, z: 0.03},         // Alexander leaps into saddle
  {t: T('horse_gallop', 'runs') + 0.05, a: 0.05, z: 0.03},         // Full-speed gallop burst
  {t: T('alexander_reveal', 'Great') + 0.05, a: 0.04, z: 0.025},   // Heroic punchline kick
];

export const WHIPS: Whip[] = [
  {t: R.wild_horse, s: 1},
  {t: R.horsemen_thrown, s: -1},
  {t: R.court_laughs, s: 1},
  {t: R.boy_wager, s: -1},
  {t: R.crowd_bets, s: 1},
  {t: R.horse_gallop, s: -1},
  {t: R.court_silent, s: 1},
  {t: R.shadow_fear, s: -1},
  {t: R.conquer_world, s: 1},
  {t: R.bucephala_city, s: -1},
];

export const FLASHES: Flash[] = [
  {t: R.face_the_sun, a: 0.75},     // Golden morning sun reveal
  {t: R.alexander_reveal, a: 0.85}, // Iconic Alexander the Great reveal
  {t: R.conquer_world, a: 0.80},    // Epic known world vista
];
