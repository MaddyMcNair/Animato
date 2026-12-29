import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  // Parked cars on the road (far enough from sidewalk actors at z=7.4)
  K.push(
    {p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [-6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'}
  );

  switch (s.name) {
    case 'hook':
      // 1. Hook: Liston boastful present, assistant and spectator watching
      P.push({
        who: 'goldman',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'proud'],
          [20, 'proud', 'smug'],
          [W('hook', 'mortality'), 'eureka', 'grin'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
        p: [1.1, 0, 7.6],
        act: 'cheer',
        expr: 'happy',
      });
      P.push({
        who: 'magee',
        p: [-1.2, 0, 7.6],
        act: 'idle',
        expr: 'surprised',
      });
      break;

    case 'context':
      // 2. Before anesthesia: Liston looking grave over patient
      P.push({
        who: 'goldman',
        p: [-0.4, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('context', 'survival'), 'cross', 'angry'],
        ]),
        gaze: [-0.4, 0.75, 7.5],
      });
      P.push({
        who: 'youngman',
        p: [0.62, 0, 7.5],
        act: 'idle',
        expr: 'worried',
      });
      break;

    case 'stakes':
      // 3. 2-minute deadline: patient terrifies, Liston preps
      P.push({
        who: 'goldman',
        p: [-0.4, 0, 7.4],
        ...seq(lf, [
          [0, 'idle', 'angry'],
          [W('stakes', 'shock'), 'point', 'rage'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'oldman',
        p: [0.9, 0, 7.4],
        act: 'slump',
        expr: 'shock',
      });
      break;

    case 'liston':
      // 4. Enter Dr. Robert Liston hero boast
      P.push({
        who: 'goldman',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smug'],
          [W('liston', 'fastest'), 'flex', 'proud'],
          [W('liston', 'seconds'), 'proud', 'grin'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
        p: [-1.2, 0, 7.6],
        act: 'cheer',
        expr: 'happy',
      });
      break;

    case 'crowd':
      // 5. Spectators checking pocket watches, Liston shouting
      P.push({
        who: 'goldman',
        p: [-0.8, 0, 7.3],
        ...seq(lf, [
          [0, 'talk', 'proud'],
          [W('crowd', 'gentlemen'), 'cheer', 'rage'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'magee',
        p: [0.4, 0, 7.6],
        act: 'think',
        expr: 'smirk',
      });
      P.push({
        who: 'shopper2',
        p: [1.6, 0, 7.6],
        act: 'lookSide',
        expr: 'worried',
      });
      break;

    case 'frenzy':
      // 6. Blinding speed demonstration
      P.push({
        who: 'goldman',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'push', 'rage'],
          [W('frenzy', 'frantic'), 'bounce', 'rage'],
          [W('frenzy', 'blur'), 'flex', 'shock'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
        p: [1.2, 0, 7.6],
        act: 'idle',
        expr: 'worried',
      });
      break;

    case 'assistant':
      // 7. Slicing leg and assistant's fingers severed
      P.push({
        who: 'goldman',
        p: [-0.45, 0, 7.4],
        act: 'push',
        expr: 'rage',
      });
      P.push({
        who: 'youngman',
        p: [0.65, 0, 7.5],
        ...seq(lf, [
          [0, 'idle', 'worried'],
          [W('assistant', 'severed'), 'slump', 'shock'],
        ]),
      });
      break;

    case 'coat':
      // 8. Whip blade cuts spectator's coattails
      P.push({
        who: 'goldman',
        p: [-0.6, 0, 7.4],
        act: 'flex',
        expr: 'shock',
      });
      P.push({
        who: 'magee',
        p: [0.7, 0, 7.4],
        ...seq(lf, [
          [0, 'idle', 'surprised'],
          [W('coat', 'slashed'), 'shrug', 'shock'],
        ]),
      });
      break;

    case 'shock':
      // 9. Spectator looks down and collapses from fright
      P.push({
        who: 'magee',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'lookSide', 'shock'],
          [W('shock', 'dropped'), 'slump', 'closed'],
        ]),
      });
      P.push({
        who: 'shopper2',
        p: [1.3, 0, 7.6],
        act: 'idle',
        expr: 'shock',
      });
      break;

    case 'sepsis':
      // 10. Patient and assistant succumbed to blood poisoning
      P.push({
        who: 'youngman',
        p: [-0.6, 0, 7.5],
        act: 'slump',
        expr: 'closed',
      });
      P.push({
        who: 'oldman',
        p: [0.7, 0, 7.5],
        act: 'slump',
        expr: 'closed',
      });
      break;

    case 'tally':
      // 11. One operation. One patient. Three dead bodies.
      P.push({
        who: 'oldman',
        p: [-1.2, 0, 7.5],
        act: 'slump',
        expr: 'closed',
      });
      P.push({
        who: 'youngman',
        p: [0.0, 0, 7.5],
        act: 'slump',
        expr: 'closed',
      });
      P.push({
        who: 'magee',
        p: [1.2, 0, 7.5],
        act: 'slump',
        expr: 'closed',
      });
      break;

    case 'punchline':
      // 12. Liston ironic smug closing
      P.push({
        who: 'goldman',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smug'],
          [W('punchline', 'dangerous'), 'talk', 'smirk'],
          [W('punchline', 'fast'), 'proud', 'grin'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
        p: [-1.4, 0, 7.7],
        act: 'idle',
        expr: 'worried',
      });
      P.push({
        who: 'magee',
        p: [1.4, 0, 7.7],
        act: 'idle',
        expr: 'surprised',
      });
      break;
  }

  autoGaze(P, Mt);

  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: 10 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
