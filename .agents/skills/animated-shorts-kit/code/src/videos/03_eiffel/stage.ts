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
      // 1. Hook: Lustig proud con artist reveal, Poisson mesmerized, spectator stunned
      P.push({
        who: 'youngman',
        p: [-0.45, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [W('hook', 'convinced'), 'talk', 'fake'],
          [W('hook', 'suitcase'), 'proud', 'wink'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'banker',
        p: [-1.0, 0, 7.6],
        ...seq(lf, [
          [0, 'think', 'surprised'],
          [W('hook', 'buy'), 'eureka', 'happy'],
        ]),
      });
      break;

    case 'rust':
      // 2. 1925 Eiffel Tower rusting & expensive: Parisian citizen & worker annoyed
      P.push({
        who: 'goldman',
        p: [-0.4, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('rust', 'expensive'), 'cross', 'angry'],
          [W('rust', 'down'), 'point', 'rage'],
        ]),
        gaze: [0, 8, -26], // looking up at Eiffel Tower
      });
      P.push({
        who: 'mechanic',
        p: [0.75, 0, 7.5],
        ...seq(lf, [
          [0, 'tired', 'tired'],
          [W('rust', 'maintain'), 'slump', 'sad'],
        ]),
      });
      break;

    case 'hotel':
      // 3. Luxury hotel suite meeting: Lustig aristocrat persona, Poisson listening
      P.push({
        who: 'youngman',
        p: [-0.45, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'fake'],
          [W('hotel', 'lustig'), 'proud', 'smug'],
          [W('hotel', 'secret'), 'talk', 'smirk'],
        ]),
        gaze: [0.65, 1.4, 7.5],
      });
      P.push({
        who: 'banker',
        p: [0.65, 0, 7.5],
        ...seq(lf, [
          [0, 'idle', 'surprised'],
          [W('hotel', 'invited'), 'think', 'worried'],
        ]),
      });
      break;

    case 'demolish':
      // 4. Conspiratorial whisper: Lustig leans in, Poisson's jaw drops
      P.push({
        who: 'youngman',
        p: [-0.4, 0, 7.4],
        ...seq(lf, [
          [0, 'talk', 'smirk'],
          [W('demolish', 'demolish'), 'push', 'smug'],
          [W('demolish', 'secrecy'), 'cross', 'fake'],
        ]),
      });
      P.push({
        who: 'banker',
        p: [0.55, 0, 7.5],
        ...seq(lf, [
          [0, 'think', 'surprised'],
          [W('demolish', 'demolish'), 'bounce', 'shock'],
          [W('demolish', 'iron'), 'eureka', 'grin'],
        ]),
      });
      break;

    case 'poisson':
      // 5. Insecure Poisson desperate for prestige, offers $20,000
      P.push({
        who: 'banker',
        p: [0.35, 0, 7.4],
        sweat: true,
        ...seq(lf, [
          [0, 'idle', 'worried'],
          [W('poisson', 'desperately'), 'cheer', 'happy'],
          [W('poisson', 'offered'), 'present', 'proud'],
          [W('poisson', 'rights'), 'cheer', 'grin'],
        ]),
      });
      P.push({
        who: 'youngman',
        p: [-0.65, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'smirk'],
          [W('poisson', 'offered'), 'proud', 'smug'],
        ]),
      });
      break;

    case 'bribe_ask':
      // 6. Poisson smells a rat, Lustig feigns meager bureaucrat salary asking bribe
      P.push({
        who: 'banker',
        p: [0.5, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('bribe_ask', 'rat'), 'cross', 'angry'],
          [W('bribe_ask', 'hinting'), 'lookSide', 'surprised'],
        ]),
      });
      P.push({
        who: 'youngman',
        p: [-0.5, 0, 7.4],
        ...seq(lf, [
          [0, 'talk', 'fake'],
          [W('bribe_ask', 'salary'), 'shrug', 'sad'],
          [W('bribe_ask', 'bribe'), 'wink', 'smirk'],
        ]),
      });
      break;

    case 'bribe_pay':
      // 7. Bribe convinces Poisson Lustig is a genuine politician; pays cash on spot
      P.push({
        who: 'banker',
        p: [0.45, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('bribe_pay', 'convinced'), 'eureka', 'happy'],
          [W('bribe_pay', 'politician'), 'cheer', 'grin'],
          [W('bribe_pay', 'paid'), 'present', 'proud'],
        ]),
      });
      P.push({
        who: 'youngman',
        p: [-0.55, 0, 7.4],
        ...seq(lf, [
          [0, 'idle', 'smirk'],
          [W('bribe_pay', 'convinced'), 'talk', 'fake'],
          [W('bribe_pay', 'cash'), 'proud', 'grin'],
        ]),
      });
      break;

    case 'escape':
      // 8. Lustig stuffs $50,000 into suitcase and escapes on midnight express
      const tEsc = f / 30;
      const trainDepart = tEsc >= 49.5;
      const trainX = trainDepart ? Math.min(0.65, Math.pow(tEsc - 49.5, 1.4) * 0.55) : 0;

      if (!trainDepart) {
        // Walking briskly across the dark station platform towards open train door
        const prog = Math.min(1, Math.max(0, (tEsc - 46.845) / 2.6));
        const px = -0.5 + prog * 0.9;
        P.push({
          who: 'youngman',
          p: [px, 0, 6.2],
          act: 'walk',
          expr: 'smirk',
          gaze: [px + 0.8, 1.4, 5.0],
        });
      } else {
        // Boarded the train! Standing in doorway of moving carriage, waving goodbye to Paris
        P.push({
          who: 'youngman',
          p: [0.4 + trainX, 0, 5.6],
          act: 'wave',
          expr: 'grin',
          gaze: 'cam',
        });
      }
      break;

    case 'laugh':
      // 9. Poisson arrives with trucks; city workers roar with laughter
      P.push({
        who: 'mechanic',
        p: [-0.55, 0, 7.4],
        ...seq(lf, [
          [0, 'idle', 'surprised'],
          [W('laugh', 'laughed'), 'cheer', 'grin'],
          [W('laugh', 'right'), 'point', 'happy'],
        ]),
      });
      P.push({
        who: 'cop',
        p: [-1.02, 0, 7.6],
        act: 'flex',
        expr: 'grin',
      });
      P.push({
        who: 'banker',
        p: [0.65, 0, 7.4],
        sweat: true,
        ...seq(lf, [
          [0, 'idle', 'worried'],
          [W('laugh', 'laughed'), 'slump', 'shock'],
          [W('laugh', 'mars'), 'slump', 'closed'],
        ]),
      });
      break;

    case 'shame':
      // 10. Utterly humiliated Poisson terrified of looking like idiot, stays silent
      P.push({
        who: 'banker',
        p: [0.0, 0, 7.4],
        sweat: true,
        ...seq(lf, [
          [0, 'slump', 'shock'],
          [W('shame', 'terrified'), 'slump', 'worried'],
          [W('shame', 'idiot'), 'slump', 'closed'],
          [W('shame', 'police'), 'tired', 'sad'],
        ]),
        gaze: [0, 0, 8.5], // staring at ground in shame
      });
      break;

    case 'return':
      // 11. Reading newspapers in Vienna: no crime reported, Lustig returns to Paris
      const tRet = f / 30;
      if (tRet < 66.2) {
        // Seated at bistro table, holding and reading the Austrian newspaper
        P.push({
          who: 'youngman',
          p: [0.0, 0, 7.1],
          act: 'think',
          expr: 'neutral',
          gaze: [0.0, 0.98, 7.35], // looking down reading the paper!
        });
      } else if (tRet < 68.2) {
        // Newspaper lowered onto table, eureka grin: "No crime was ever reported!"
        P.push({
          who: 'youngman',
          p: [0.0, 0, 7.1],
          act: 'eureka',
          expr: 'grin',
          gaze: 'cam',
        });
      } else {
        // Confident con artist swagger returning to Paris
        P.push({
          who: 'youngman',
          p: [0.0, 0, 7.1],
          act: 'walk',
          expr: 'grin',
          gaze: 'cam',
        });
      }
      P.push({
        who: 'magee',
        p: [1.3, 0, 7.6],
        act: 'idle',
        expr: 'happy',
        gaze: [0.0, 1.4, 7.1],
      });
      break;

    case 'punchline':
      // 12. Lustig sells the Eiffel Tower all over again to a second victim!
      P.push({
        who: 'youngman',
        p: [-0.35, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [W('punchline', 'again'), 'cheer', 'proud'],
          [W('punchline', 'second'), 'talk', 'smug'],
          [W('punchline', 'cash'), 'proud', 'wink'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'shopper2',
        p: [0.75, 0, 7.5],
        ...seq(lf, [
          [0, 'think', 'surprised'],
          [W('punchline', 'again'), 'eureka', 'happy'],
          [W('punchline', 'second'), 'cheer', 'grin'],
        ]),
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
