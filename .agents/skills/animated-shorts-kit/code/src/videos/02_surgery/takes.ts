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
  // Shot 1: The Hook (0.0s - 5.64s)
  {
    name: 'hook',
    why: 'establish hero surgeon, push in on 300% mortality contradiction',
    keys: [
      K(R.hook, 'goldman', 'MCU', 15, 6, 42, {push: 1.06}),
      K(T('hook', 'mortality'), 'goldman', 'CU', 8, 4, 38, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.10,
      }),
    ],
  },

  // Shot 2: Before Anesthesia (5.64s - 9.745s)
  {
    name: 'context',
    why: 'operating table and survival stakes',
    keys: [
      K(R.context, 'goldman', 'MS', -18, 8, 44, {push: 1.05}),
      K(T('context', 'survival'), 'goldman', 'MCU', -10, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.08,
      }),
    ],
  },

  // Shot 3: Two-Minute Deadline (9.745s - 13.888s)
  {
    name: 'stakes',
    why: 'patient shock and panic',
    keys: [
      K(R.stakes, 'oldman', 'MCU', 20, 6, 42, {push: 1.06}),
      K(T('stakes', 'shock'), 'oldman', 'CU', 12, 4, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.8,
        push: 1.10,
      }),
    ],
  },

  // Shot 4: Enter Doctor Robert Liston (13.888s - 19.734s)
  {
    name: 'liston',
    why: 'hero reveal, fastest blade boast',
    keys: [
      K(R.liston, 'goldman', 'MS', 15, 7, 44, {push: 1.05}),
      K(T('liston', 'femur'), 'goldman', 'MCU', 10, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.08,
      }),
      K(T('liston', 'seconds'), 'goldman', 'CU', 5, 4, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.8,
        push: 1.10,
      }),
    ],
  },

  // Shot 5: Amphitheater Crowd (19.734s - 26.07s)
  {
    name: 'crowd',
    why: 'pocket watches ticking and Time Me shout',
    keys: [
      K(R.crowd, 'magee', 'MCU', -15, 6, 42, {push: 1.05}),
      K(T('crowd', 'watches'), 'shopper2', 'MCU', 18, 5, 40, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.08,
      }),
      K(T('crowd', 'gentlemen'), 'goldman', 'CU', -10, 5, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.12,
      }),
    ],
  },

  // Shot 6: Supersonic Blade Blur (26.07s - 31.808s)
  {
    name: 'frenzy',
    why: 'frantic sawing action velocity',
    keys: [
      K(R.frenzy, 'goldman', 'MCU', 15, 8, 42, {push: 1.08}),
      K(T('frenzy', 'blur'), 'goldman', 'CU', 6, 4, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.12,
      }),
    ],
  },

  // Shot 7: Assistant's Fingers (31.808s - 37.18s)
  {
    name: 'assistant',
    why: 'blade misses and severs fingers',
    keys: [
      K(R.assistant, 'goldman', 'MS', -18, 6, 44, {push: 1.05}),
      K(T('assistant', 'severed'), 'youngman', 'MCU', 16, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.10,
      }),
    ],
  },

  // Shot 8: Coattails Slashed (37.18s - 42.325s)
  {
    name: 'coat',
    why: 'backswing slashes front row spectator',
    keys: [
      K(R.coat, 'goldman', 'MS', 15, 6, 44, {push: 1.05}),
      K(T('coat', 'slashed'), 'magee', 'MCU', -14, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.8,
        push: 1.10,
      }),
    ],
  },

  // Shot 9: Spectator Drops Dead (42.325s - 47.155s)
  {
    name: 'shock',
    why: 'spectator faints dead from sheer fright',
    keys: [
      K(R.shock, 'magee', 'MCU', 15, 6, 40, {push: 1.06}),
      K(T('shock', 'dropped'), 'magee', 'MS', 12, 12, 44, {
        move: 'arc',
        lead: 0.3,
        dur: 0.85,
        push: 1.08,
      }),
    ],
  },

  // Shot 10: Blood Poisoning Sepsis (47.155s - 50.758s)
  {
    name: 'sepsis',
    why: 'somber hospital ward aftermath',
    keys: [
      K(R.sepsis, ['youngman', 'oldman'], 'MS', 0, 8, 44, {push: 1.06}),
      K(T('sepsis', 'poisoning'), 'youngman', 'MCU', -10, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.8,
        push: 1.10,
      }),
    ],
  },

  // Shot 11: The Tally - Three Dead Bodies (50.758s - 55.789s)
  {
    name: 'tally',
    why: 'one operation, one patient, three corpses',
    keys: [
      K(R.tally, ['oldman', 'youngman', 'magee'], 'MS', 0, 10, 46, {push: 1.05}),
      K(T('tally', 'bodies'), 'youngman', 'MCU', 0, 6, 40, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.12,
      }),
    ],
  },

  // Shot 12: Ironic Punchline (55.789s - 61.81s)
  {
    name: 'punchline',
    why: 'Liston smug closing punchline',
    keys: [
      K(R.punchline, 'goldman', 'MS', 15, 7, 44, {push: 1.05}),
      K(T('punchline', 'dangerous'), 'goldman', 'MCU', 10, 5, 40, {
        move: 'arc',
        lead: 0.3,
        dur: 0.75,
        push: 1.08,
      }),
      K(T('punchline', 'fast'), 'goldman', 'CU', 5, 4, 36, {
        move: 'arc',
        lead: 0.35,
        dur: 0.8,
        push: 1.14,
      }),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: 36.3, a: 0.04, z: 0.02}, // Snip kick on fingers
  {t: 39.2, a: 0.05, z: 0.03}, // Slash kick on coat
];

export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
