import {TOTAL, shotAt, W} from '../../engine/core/clock';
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

  switch (s.name) {
    case 'hook':
      // 1. Hook: Themistocles (Greek Admiral) secretly informing King Xerxes
      P.push({
        who: 'themistocles',
        p: [-0.36, 0, 7.36],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [W('hook', 'secretly'), 'talk', 'fake'],
          [W('hook', 'attack'), 'proud', 'wink'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'xerxes',
        p: [0.42, 0, 7.42],
        ...seq(lf, [
          [0, 'think', 'surprised'],
          [W('hook', 'Persian'), 'present', 'happy'],
          [W('hook', 'best'), 'proud', 'smug'],
        ]),
      });
      P.push(
        {who: 'sicinnus', p: [-0.78, 0, 6.1], act: 'idle', expr: 'neutral', bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.1], act: 'idle', expr: 'neutral', bg: true}
      );
      break;

    case 'persia_fleet':
      // 2. 480 BC vast Persian armada vista: Persian admiral & warrior boasting on flagship deck
      P.push({
        who: 'persian_general',
        p: [-0.38, 0, 7.45],
        ...seq(lf, [
          [0, 'proud', 'proud'],
          [W('persia_fleet', 'bigger'), 'present', 'smug'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'persian_soldier',
        p: [0.46, 0, 7.40],
        ...seq(lf, [
          [0, 'point', 'proud'],
          [W('persia_fleet', 'bigger'), 'flex', 'happy'],
        ]),
      });
      P.push(
        {who: 'persian_soldier', p: [-0.78, 0, 6.1], act: 'row', expr: 'neutral', sit: true, bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.1], act: 'row', expr: 'neutral', sit: true, bg: true}
      );
      break;

    case 'council_panic':
      // 3. Greek war council on flagship trireme deck in the narrow strait
      P.push({
        who: 'greek_captain',
        p: [-0.38, 0, 7.42],
        ...seq(lf, [
          [0, 'shrug', 'worried'],
          [W('council_panic', 'arguing'), 'talk', 'angry'],
        ]),
      });
      P.push({
        who: 'themistocles',
        p: [0.38, 0, 7.45],
        ...seq(lf, [
          [0, 'cross', 'worried'],
          [W('council_panic', 'run'), 'talk', 'surprised'],
        ]),
      });
      P.push(
        {who: 'greek_sailor', p: [-0.78, 0, 6.1], act: 'lookSide', expr: 'worried', bg: true},
        {who: 'greek_sailor', p: [0.78, 0, 6.1], act: 'cross', expr: 'worried', bg: true}
      );
      break;

    case 'messenger':
      // 4. Themistocles dispatching servant Sicinnus to Persian camp
      P.push({
        who: 'themistocles',
        p: [-0.45, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [W('messenger', 'sends'), 'talk', 'smug'],
        ]),
      });
      P.push({
        who: 'sicinnus',
        p: [0.45, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'neutral'],
          [W('messenger', 'message'), 'bounce', 'happy'],
        ]),
      });
      P.push({who: 'greek_sailor', p: [-0.78, 0, 6.1], act: 'lookSide', expr: 'neutral', bg: true});
      break;

    case 'panicking':
      // 5. Sicinnus stealth-rowing forward in StealthRowboat (z = 7.12 -> 7.66)
      P.push({
        who: 'sicinnus',
        p: [0.0, 0, 7.12 + (lf / Math.max(1, s.len)) * 0.54],
        sit: true,
        view: 'side',
        dir: 1,
        ...seq(lf, [
          [0, 'row', 'worried'],
          [W('panicking', 'sneak'), 'present', 'fake'],
        ]),
        gaze: 'cam',
      });
      break;

    case 'block_exits':
      // 6. Block exits tonight and catch them all (Persian camp shore)
      P.push({
        who: 'sicinnus',
        p: [-0.35, 0, 7.4],
        ...seq(lf, [
          [0, 'point', 'happy'],
          [W('block_exits', 'catch'), 'proud', 'proud'],
        ]),
      });
      P.push({
        who: 'persian_general',
        p: [0.48, 0, 7.48],
        ...seq(lf, [
          [0, 'think', 'surprised'],
          [W('block_exits', 'tonight'), 'flex', 'happy'],
        ]),
      });
      P.push(
        {who: 'persian_soldier', p: [-0.78, 0, 6.1], act: 'proud', expr: 'neutral', bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.1], act: 'lookSide', expr: 'neutral', bg: true}
      );
      break;

    case 'king_laughs':
      // 7. Xerxes reads the unrolling scroll (lf=0..57) then throws arms up laughing (lf>=58)
      P.push({
        who: 'xerxes',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'readScroll', 'smirk'],
          [58, 'cheer', 'happy'],
          [W('king_laughs', 'scared'), 'talk', 'smug'],
          [W('king_laughs', 'win'), 'proud', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push(
        {who: 'persian_soldier', p: [-0.78, 0, 6.1], act: 'proud', expr: 'neutral', bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.1], act: 'proud', expr: 'neutral', bg: true}
      );
      break;

    case 'night_blockade':
      // 8. Night blockade: Persian admiral & rowing crew sealing every channel exit
      P.push({
        who: 'persian_general',
        p: [0.0, 0, 7.45],
        ...seq(lf, [
          [0, 'lookSide', 'neutral'],
          [W('night_blockade', 'seals'), 'point', 'proud'],
        ]),
      });
      P.push(
        {who: 'persian_soldier', p: [-0.78, 0, 6.1], act: 'row', expr: 'neutral', sit: true, bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.1], act: 'row', expr: 'neutral', sit: true, bg: true}
      );
      break;

    case 'mountain_throne':
      // 9. Xerxes seated on the golden throne on Mount Aigaleo overlooking the strait
      P.push({
        who: 'xerxes',
        p: [0.0, 0, 7.28],
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'proud'],
          [W('mountain_throne', 'victory'), 'present', 'happy'],
        ]),
        gaze: 'cam',
      });
      P.push(
        {who: 'persian_soldier', p: [-0.78, 0, 6.2], act: 'proud', expr: 'proud', bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.2], act: 'proud', expr: 'proud', bg: true},
        {who: 'persian_scribe', p: [0.75, 0, 7.3], act: 'idle', expr: 'neutral', bg: true}
      );
      break;

    case 'scribes':
      // 10. Persian scribes ready to write down bravest captains (clean two-shot with table & endless scroll)
      P.push({
        who: 'persian_scribe',
        p: [-0.55, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'neutral'],
          [W('scribes', 'write'), 'talk', 'happy'],
        ]),
      });
      P.push({
        who: 'persian_general',
        p: [0.45, 0, 7.42],
        ...seq(lf, [
          [0, 'present', 'happy'],
          [W('scribes', 'bravest'), 'eureka', 'proud'],
        ]),
      });
      P.push(
        {who: 'persian_soldier', p: [-0.85, 0, 6.1], act: 'proud', expr: 'neutral', bg: true}
      );
      break;

    case 'greek_advance':
      // 11. Dawn: Greek triremes row out to meet him (Themistocles & Captain commanding; sailors rowing at benches)
      P.push({
        who: 'themistocles',
        p: [-0.35, 0, 7.42],
        ...seq(lf, [
          [0, 'point', 'angry'],
          [W('greek_advance', 'meet'), 'flex', 'proud'],
        ]),
      });
      P.push({
        who: 'greek_captain',
        p: [0.38, 0, 7.42],
        ...seq(lf, [
          [0, 'cheer', 'proud'],
          [W('greek_advance', 'dawn'), 'flex', 'proud'],
        ]),
      });
      P.push(
        {who: 'greek_sailor', p: [-0.88, 0, 6.05], act: 'row', expr: 'neutral', sit: true, view: 'side', dir: 1, bg: true},
        {who: 'greek_sailor', p: [0.88, 0, 6.05], act: 'row', expr: 'neutral', sit: true, view: 'side', dir: -1, bg: true}
      );
      break;

    case 'traffic_jam':
      // 12. Persian armada jammed too tight to turn
      P.push({
        who: 'persian_general',
        p: [-0.42, 0, 7.42],
        ...seq(lf, [
          [0, 'shrug', 'worried'],
          [W('traffic_jam', 'tight'), 'slump', 'worried'],
        ]),
      });
      P.push({
        who: 'persian_soldier',
        p: [0.42, 0, 7.45],
        ...seq(lf, [
          [0, 'cross', 'angry'],
          [W('traffic_jam', 'turn'), 'slump', 'worried'],
        ]),
      });
      P.push(
        {who: 'persian_soldier', p: [-0.78, 0, 6.1], act: 'lookSide', expr: 'worried', bg: true},
        {who: 'persian_soldier', p: [0.78, 0, 6.1], act: 'shrug', expr: 'worried', bg: true}
      );
      break;

    case 'ramming_strike':
      // 13. Greeks ram them one at a time + falling & swimming Persian soldiers in the water
      P.push({
        who: 'themistocles',
        p: [-0.35, 0, 7.45],
        ...seq(lf, [
          [0, 'point', 'angry'],
          [W('ramming_strike', 'ram'), 'flex', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'greek_captain',
        p: [0.45, 0, 7.45],
        ...seq(lf, [
          [0, 'cheer', 'happy'],
          [W('ramming_strike', 'ram'), 'flex', 'proud'],
        ]),
      });
      P.push(
        {who: 'persian_soldier', p: [0.35, 0, 3.4], ...seq(lf, [[0, 'lookSide', 'worried'], [57, 'swim', 'shock']]), bg: true},
        {who: 'persian_soldier', p: [-0.45, 0, 3.3], ...seq(lf, [[0, 'lookSide', 'worried'], [57, 'swim', 'shock']]), bg: true},
        {who: 'persian_soldier', p: [1.05, 0, 3.7], ...seq(lf, [[0, 'lookSide', 'worried'], [57, 'swim', 'shock']]), bg: true}
      );
      break;

    case 'king_despair': {
      // 14. Xerxes initially seated in the golden throne, then jumps up scared/frightened as fleet falls apart!
      const jumpLf = W('king_despair', 'jumps');
      const hasJumped = lf >= jumpLf;
      const jumpZ = hasJumped ? Math.min(7.58, 7.28 + ((lf - jumpLf) / 6) * 0.30) : 7.28;
      P.push({
        who: 'xerxes',
        p: [0.0, 0, jumpZ],
        sit: !hasJumped,
        ...seq(lf, [
          [0, 'slump', 'worried'],
          [jumpLf, 'jumpShock', 'shock'],
          [W('king_despair', 'falls'), 'tired', 'sad'],
        ]),
        gaze: 'cam',
      });
      P.push(
        {who: 'persian_general', p: [-0.78, 0, 6.3], act: 'slump', expr: 'shock', bg: true},
        {who: 'persian_scribe', p: [0.78, 0, 6.3], act: 'tired', expr: 'worried', bg: true}
      );
      break;
    }

    case 'never_panicking':
      // 15. Themistocles & victorious Greek crew: never panicking!
      P.push({
        who: 'themistocles',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smug'],
          [W('never_panicking', 'panicking'), 'proud', 'wink'],
        ]),
        gaze: 'cam',
      });
      P.push(
        {who: 'greek_captain', p: [-0.78, 0, 6.2], act: 'cheer', expr: 'happy', bg: true},
        {who: 'greek_sailor', p: [0.78, 0, 6.2], act: 'cheer', expr: 'happy', bg: true}
      );
      break;

    case 'numbers_lesson':
      // 16. Numbers only matter if you have room to use them
      P.push({
        who: 'themistocles',
        p: [0.0, 0, 7.4],
        ...seq(lf, [
          [0, 'think', 'smirk'],
          [W('numbers_lesson', 'picked'), 'point', 'proud'],
          [W('numbers_lesson', 'useless'), 'present', 'smug'],
        ]),
        gaze: 'cam',
      });
      P.push({who: 'greek_captain', p: [-0.78, 0, 6.2], act: 'proud', expr: 'proud', bg: true});
      break;

    case 'punchline':
      // 17. Walked his own fleet into a bottle!
      P.push({
        who: 'themistocles',
        p: [-0.35, 0, 7.4],
        ...seq(lf, [
          [0, 'present', 'smug'],
          [W('punchline', 'bottle'), 'cheer', 'wink'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'xerxes',
        p: [0.55, 0, 7.48],
        sit: true,
        ...seq(lf, [
          [0, 'slump', 'sad'],
          [W('punchline', 'parked'), 'tired', 'worried'],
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
    things: {} as Things,
    clock: 0,
    nStoryCars: 0,
  };
}
