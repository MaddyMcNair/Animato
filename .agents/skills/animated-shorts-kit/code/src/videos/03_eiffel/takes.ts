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

export const PROPS: Props = {};

export const TAKES: Take[] = [
  // Shot 1: The Hook (0.0s - 7.17s)
  {
    name: 'hook',
    why: 'establish master con artist Victor Lustig and his incredible Eiffel Tower heist',
    keys: [
      K(R.hook, 'youngman', 'MS', 0, -2, 48, {push: 1.05}),
      K(T('hook', 'convinced'), 'banker', 'MCU', -6, -1, 44, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.06,
      }),
      K(T('hook', 'suitcase'), 'youngman', 'MCU', 0, -1, 44, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.06,
      }),
    ],
  },

  // Shot 2: In 1925, Tower Rusting & Disliked (7.17s - 13.921s)
  {
    name: 'rust',
    why: 'citizens looking up at the expensive, rusting tower',
    keys: [
      K(R.rust, ['goldman', 'mechanic'], 'MS', -4, -3, 48, {push: 1.05}),
      K(T('rust', 'expensive'), 'mechanic', 'MCU', 4, -1, 44, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.06,
      }),
      K(T('rust', 'down'), 'goldman', 'MS', 0, -3, 48, {
        move: 'arc',
        lead: 0.3,
        dur: 0.8,
        push: 1.08,
      }),
    ],
  },

  // Shot 3: Posing as Government Official (13.921s - 20.808s)
  {
    name: 'hotel',
    why: 'secret luxury hotel suite meeting with top scrap dealers',
    keys: [
      K(R.hotel, ['youngman', 'banker'], 'MS', 0, 7, 44, {push: 1.05}),
      K(T('hotel', 'lustig'), 'youngman', 'MCU', 8, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.06,
      }),
      K(T('hotel', 'secret'), ['youngman', 'banker'], 'MS', 0, 6, 42, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.08,
      }),
    ],
  },

  // Shot 4: Secret Demolition Pitch (20.808s - 27.253s)
  {
    name: 'demolish',
    why: 'conspiratorial whisper about selling 7000 tons of iron',
    keys: [
      K(R.demolish, ['youngman', 'banker'], 'MS', 0, 6, 44, {push: 1.05}),
      K(T('demolish', 'demolish'), ['banker', 'youngman'], 'MCU', 4, 5, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.05,
      }),
      K(T('demolish', 'secrecy'), 'youngman', 'CU', 0, 4, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.8,
        push: 1.06,
      }),
    ],
  },

  // Shot 5: André Poisson Insecure Ambition (27.253s - 33.674s)
  {
    name: 'poisson',
    why: 'Poisson desperate for prestige offers $20,000',
    keys: [
      K(R.poisson, ['banker', 'youngman'], 'MS', 0, 6, 44, {push: 1.05}),
      K(T('poisson', 'desperately'), ['banker', 'youngman'], 'MCU', 4, 5, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.05,
      }),
      K(T('poisson', 'rights'), 'banker', 'MCU', 4, 5, 42, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.05,
      }),
    ],
  },

  // Shot 6: Lustig Demands a Bribe (33.674s - 40.172s)
  {
    name: 'bribe_ask',
    why: 'smelling a rat, Lustig complains about low salary and hints at bribe',
    keys: [
      K(R.bribe_ask, ['banker', 'youngman'], 'MS', 0, 6, 44, {push: 1.05}),
      K(T('bribe_ask', 'rat'), ['banker', 'youngman'], 'MCU', 4, 5, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.05,
      }),
      K(T('bribe_ask', 'bribe'), 'youngman', 'CU', 0, 4, 40, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.06,
      }),
    ],
  },

  // Shot 7: Bribe Closes the Con (40.172s - 46.845s)
  {
    name: 'bribe_pay',
    why: 'bribe proves Lustig is a genuine politician; pays cash on the spot',
    keys: [
      K(R.bribe_pay, ['banker', 'youngman'], 'MS', 0, 7, 44, {push: 1.05}),
      K(T('bribe_pay', 'convinced'), ['banker', 'youngman'], 'MCU', 4, 5, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.05,
      }),
      K(T('bribe_pay', 'paid'), ['banker', 'youngman'], 'MS', 0, 6, 42, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.08,
      }),
    ],
  },

  // Shot 8: The Midnight Escape to Vienna (46.845s - 52.243s)
  {
    name: 'escape',
    why: 'Lustig boards midnight express with $50,000 cash in suitcase',
    keys: [
      K(R.escape, 'youngman', 'MS', 0, 3, 44, {push: 1.04}),
      K(T('escape', 'suitcase'), 'youngman', 'MS', 0, 3, 44, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.04,
      }),
      K(T('escape', 'boarded'), 'youngman', 'MS', 0, 3, 44, {
        move: 'dolly',
        lead: 0.35,
        dur: 0.85,
        push: 1.04,
      }),
    ],
  },

  // Shot 9: Laughed Off Champ de Mars (52.243s - 58.087s)
  {
    name: 'laugh',
    why: 'Poisson arrives with trucks, city workers roar with laughter',
    keys: [
      K(R.laugh, ['cop', 'banker'], 'MS', 0, 7, 45, {push: 1.04}),
      K(T('laugh', 'laughed'), 'mechanic', 'MCU', -8, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.06,
      }),
      K(T('laugh', 'right'), 'banker', 'CU', 0, 4, 40, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.06,
      }),
    ],
  },

  // Shot 10: Humiliation and Silence (58.087s - 63.496s)
  {
    name: 'shame',
    why: 'Poisson terrified of looking like an idiot never tells police',
    keys: [
      K(R.shame, 'banker', 'MCU', 6, 6, 42, {push: 1.05}),
      K(T('shame', 'terrified'), 'banker', 'CU', 3, 4, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.06,
      }),
      K(T('shame', 'police'), 'banker', 'CU', 0, 4, 38, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.08,
      }),
    ],
  },

  // Shot 11: Return to Paris (63.496s - 70.241s)
  {
    name: 'return',
    why: 'no crime reported in papers; Lustig returns six months later',
    keys: [
      K(R.return, 'youngman', 'MS', 0, 0, 44, {push: 1.05}),
      K(T('return', 'realized'), 'youngman', 'MCU', 0, 2, 40, {
        move: 'push',
        lead: 0.3,
        dur: 0.7,
        push: 1.1,
      }),
      K(T('return', 'returned'), 'youngman', 'MS', 0, 0, 44, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.05,
      }),
    ],
  },

  // Shot 12: Sold All Over Again! (70.241s - 75.12s)
  {
    name: 'punchline',
    why: 'sells the Eiffel Tower all over again to a second victim for another suitcase',
    keys: [
      K(R.punchline, ['youngman', 'shopper2'], 'MS', 0, -2, 48, {push: 1.05}),
      K(T('punchline', 'again'), ['youngman', 'shopper2'], 'MS', 0, -2, 46, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.06,
      }),
      K(T('punchline', 'second'), 'youngman', 'MCU', -4, -1, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.08,
      }),
      K(T('punchline', 'cash'), 'youngman', 'MS', 0, -2, 46, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.1,
      }),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: 45.6, a: 0.04, z: 0.02}, // Cash handoff
  {t: 49.3, a: 0.04, z: 0.02}, // Suitcase click
  {t: 56.4, a: 0.05, z: 0.03}, // Laughter peak
  {t: 66.1, a: 0.04, z: 0.02}, // Newspaper revelation drop
  {t: 73.8, a: 0.05, z: 0.03}, // Punchline cash reveal
];

export const WHIPS: Whip[] = [
  {t: 7.17, s: 1}, // Hook -> Rusting tower
  {t: 20.808, s: -1}, // Hotel suite -> Secret demolition whisper
  {t: 27.253, s: 1}, // Demolish -> Poisson ambitious pitch
  {t: 33.674, s: -1}, // Poisson -> Casual bribe hint
  {t: 40.172, s: 1}, // Bribe ask -> Cash payment on the spot
  {t: 52.243, s: -1}, // Midnight train -> Foot of tower laugh
  {t: 58.087, s: 1}, // Laugh -> Poisson gloomy office
  {t: 63.496, s: -1}, // Shame -> Vienna cafe with newspaper
  {t: 70.241, s: 1}, // Vienna -> Paris punchline reveal!
];

export const FLASHES: Flash[] = [
  {t: 13.921, a: 0.85}, // Flash cut into luxury Hotel Crillon suite
  {t: 46.845, a: 0.90}, // Flash cut to Gare de l'Est midnight express
  {t: 70.241, a: 0.95}, // Flash cut back to Paris for the grand punchline
];
