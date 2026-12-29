import {interpolate} from 'remotion';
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

// Anchors within vertical frustum (|X| <= 1.6)
const SERGEANT_POS: [number, number, number] = [0.0, 0.0, 7.25];
const BARRACKS_BED_POS: [number, number, number] = [0.05, 0.0, 7.38];
const YOUNG_BOB_POS: [number, number, number] = [-0.36, 0.0, 7.42];
const FATHER_POS: [number, number, number] = [0.36, 0.0, 7.42];
const WILLIAM_ALEXANDER_POS: [number, number, number] = [-0.35, 0.0, 7.2];
const STUDENT_POS: [number, number, number] = [0.42, 0.0, 7.3];
const BOB_TEACHING_POS: [number, number, number] = [-0.28, 0.0, 7.25];
const BARBERSHOP_POS: [number, number, number] = [0.0, 0.0, 7.35];
const BOB_STUDIO_POS: [number, number, number] = [0.24, 0.0, 7.32];
const VIEWER_POS: [number, number, number] = [-0.35, 0.0, 7.25];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  switch (s.name) {
    // -------------------------------------------------------------
    // 1. THE QUESTION: Dramatic spotlight fades up on empty chair (no actors)
    // -------------------------------------------------------------
    case 'story_man':
      // Empty chair on stage under single spotlight as scripted
      break;

    // -------------------------------------------------------------
    // 2. FOR TWENTY YEARS: Known for his loud impossible voice
    // -------------------------------------------------------------
    case 'twenty_years':
      P.push({
        who: 'sergeant',
        p: [0.0, 0.0, 7.25],
        ...seq(lf, [
          [0, 'proud', 'angry'],
          [W('twenty_years', 'voice.'), 'talk', 'angry'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 3. WHEN SOMETHING WENT WRONG: Stern confrontation on drill field
    // -------------------------------------------------------------
    case 'went_wrong':
      P.push({
        who: 'sergeant',
        p: [-0.3, 0.0, 7.25],
        ...seq(lf, [
          [0, 'talk', 'angry'],
          [W('went_wrong', 'wrong,'), 'point', 'rage'],
          [W('went_wrong', 'heard.'), 'cross', 'angry'],
        ]),
        pointUp: true,
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 4. LOUD. FIRM. IMPOSSIBLE TO IGNORE: Formation inspection
    // -------------------------------------------------------------
    case 'loud_firm':
      P.push({
        who: 'sergeant',
        p: [-0.35, 0.0, 7.25],
        ...seq(lf, [
          [0, 'talk', 'rage'],
          [W('loud_firm', 'Firm.'), 'cross', 'angry'],
          [W('loud_firm', 'ignore.'), 'point', 'angry'],
        ]),
        talk: true,
        gaze: [0.42, 1.2, 7.30],
      });
      P.push({
        who: 'youngman',
        p: [0.42, 0.0, 7.30],
        dir: -1,
        act: 'idle',
        expr: 'worried',
        gaze: [-0.35, 1.3, 7.25],
      });
      break;

    // -------------------------------------------------------------
    // 5. AND YET HE HATED IT: Quiet barracks bedroom at night
    // -------------------------------------------------------------
    case 'hated_it':
      P.push({
        who: 'sergeant',
        p: BARRACKS_BED_POS,
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'sad'],
          [W('hated_it', 'hated'), 'slump', 'sad'],
        ]),
        gaze: [0.05, 0.2, 7.0],
      });
      break;

    // -------------------------------------------------------------
    // 6. BORN IN FLORIDA / DAYTONA BEACH & CARPENTER (1942)
    // -------------------------------------------------------------
    case 'born_florida': {
      const orlandoFrame = W('born_florida', 'Orlando,');
      if (lf < orlandoFrame) {
        // Walking cheerfully along Daytona Beach elevated boardwalk
        const beachWalkX = interpolate(lf, [0, orlandoFrame], [-0.48, 0.25], {
          extrapolateRight: 'clamp',
        });
        P.push({
          who: 'bob_young',
          p: [beachWalkX, 0.0, 7.35],
          dir: 1,
          act: 'walk',
          expr: 'happy',
          gaze: [beachWalkX + 0.4, 1.35, 7.35],
        });
      } else {
        // Orlando Carpenter woodshop alongside father
        P.push({
          who: 'bob_young',
          p: YOUNG_BOB_POS,
          dir: 1,
          ...seq(lf - orlandoFrame, [
            [0, 'idle', 'happy'],
            [W('born_florida', 'carpenter.') - orlandoFrame, 'think', 'happy'],
          ]),
          gaze: [0.36, 1.1, 7.42],
        });
        P.push({
          who: 'man',
          p: FATHER_POS,
          dir: -1,
          act: 'talk',
          expr: 'neutral',
          gaze: [-0.36, 1.0, 7.42],
        });
      }
      break;
    }

    // -------------------------------------------------------------
    // 7. AT EIGHTEEN: Enlisted in United States Air Force
    // -------------------------------------------------------------
    case 'enlisted_airforce':
      P.push({
        who: 'bob_soldier',
        p: [0.0, 0.0, 7.3],
        ...seq(lf, [
          [0, 'idle', 'proud'],
          [W('enlisted_airforce', 'Air'), 'proud', 'happy'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 8. ROSE THROUGH RANKS TO MASTER SERGEANT
    // -------------------------------------------------------------
    case 'rose_ranks':
      P.push({
        who: 'sergeant',
        p: [0.32, 0.0, 7.3],
        ...seq(lf, [
          [0, 'point', 'proud'],
          [W('rose_ranks', 'master'), 'proud', 'grin'],
        ]),
        gaze: [-0.35, 1.35, 7.2],
      });
      break;

    // -------------------------------------------------------------
    // 9. THE JOB DEMANDED DISCIPLINE AND A HARD EDGE
    // -------------------------------------------------------------
    case 'demanded_discipline':
      P.push({
        who: 'sergeant',
        p: [-0.15, 0.0, 7.25],
        ...seq(lf, [
          [0, 'cross', 'angry'],
          [W('demanded_discipline', 'hard'), 'point', 'angry'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 10. HE WAS THE PERSON WHO HAD TO BE TOUGH
    // -------------------------------------------------------------
    case 'person_tough':
      P.push({
        who: 'sergeant',
        p: [0.0, 0.0, 7.25],
        ...seq(lf, [
          [0, 'talk', 'angry'],
          [W('person_tough', 'tough.'), 'cross', 'angry'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 11. HE DID IT FOR TWO DECADES: Time passage
    // -------------------------------------------------------------
    case 'two_decades':
      P.push({
        who: 'sergeant',
        p: [0.25, 0.0, 7.3],
        dir: -1,
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('two_decades', 'decades.'), 'idle', 'sad'],
        ]),
        gaze: [-0.45, 1.5, 7.1],
      });
      break;

    // -------------------------------------------------------------
    // 12. THEN HE MADE HIMSELF A PROMISE
    // -------------------------------------------------------------
    case 'made_promise':
      P.push({
        who: 'sergeant',
        p: [0.0, 0.0, 7.25],
        ...seq(lf, [
          [0, 'think', 'neutral'],
          [W('made_promise', 'promise.'), 'proud', 'smirk'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 13. HIS POSTINGS TOOK HIM TO ALASKA
    // -------------------------------------------------------------
    case 'postings_alaska':
      P.push({
        who: 'bob_alaska',
        p: [0.0, 0.0, 7.35],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [W('postings_alaska', 'Alaska.'), 'idle', 'happy'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 14. THE LANDSCAPE WAS COLD AND QUIET
    // -------------------------------------------------------------
    case 'cold_quiet':
      P.push({
        who: 'bob_alaska',
        p: [0.0, 0.0, 7.35],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('cold_quiet', 'quiet,'), 'think', 'happy'],
          [W('cold_quiet', 'him.'), 'present', 'happy'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 15. WILLIAM ALEXANDER & WET-ON-WET DISCOVERY
    // -------------------------------------------------------------
    case 'william_alexander':
      P.push({
        who: 'alexander_william',
        p: [-0.42, 0.0, 7.25],
        brush: true,
        palette: true,
        ...seq(lf, [
          [0, 'paint', 'happy'],
          [W('william_alexander', 'wet-on-wet:'), 'present', 'grin'],
          [W('william_alexander', 'sitting.'), 'paint', 'happy'],
        ]),
        talk: true,
        gaze: [0.05, 1.05, 7.35],
      });
      P.push({
        who: 'bob_alaska',
        p: [0.46, 0.0, 7.35],
        dir: -1,
        ...seq(lf, [
          [0, 'idle', 'surprised'],
          [W('william_alexander', 'landscape'), 'present', 'happy'],
        ]),
        gaze: [-0.42, 1.25, 7.25],
      });
      break;

    // -------------------------------------------------------------
    // 16. FOR A MAN WITH LITTLE FREE TIME
    // -------------------------------------------------------------
    case 'little_freetime':
      P.push({
        who: 'bob_alaska',
        p: [-0.42, 0.0, 7.3],
        ...seq(lf, [
          [0, 'think', 'neutral'],
          [W('little_freetime', 'right.'), 'cheer', 'happy'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 17. IN HIS SPARE HOURS, HE PAINTED
    // -------------------------------------------------------------
    case 'spare_hours':
      P.push({
        who: 'bob_alaska',
        p: [-0.35, 0.0, 7.25],
        palette: true,
        brush: true,
        act: 'paint',
        expr: 'happy',
        gaze: [-0.05, 1.32, 7.2],
      });
      break;

    // -------------------------------------------------------------
    // 18. MOUNTAINS. PINES. SNOW.
    // -------------------------------------------------------------
    case 'mountains_pines':
      P.push({
        who: 'bob_alaska',
        p: [-0.35, 0.0, 7.25],
        palette: true,
        brush: true,
        act: 'paint',
        expr: 'happy',
        gaze: [-0.05, 1.32, 7.2],
      });
      break;

    // -------------------------------------------------------------
    // 19. PEOPLE BEGAN BUYING THEM
    // -------------------------------------------------------------
    case 'buying_them':
      P.push({
        who: 'bob_alaska',
        p: [-0.42, 0.0, 7.3],
        ...seq(lf, [
          [0, 'present', 'happy'],
          [W('buying_them', 'buying'), 'wave', 'grin'],
        ]),
        gaze: [0.45, 1.2, 7.35],
      });
      P.push({
        who: 'shopper',
        p: [0.45, 0.0, 7.35],
        dir: -1,
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('buying_them', 'them.'), 'present', 'grin'],
        ]),
        gaze: [-0.42, 1.2, 7.3],
      });
      break;

    // -------------------------------------------------------------
    // 20. EARNED MORE THAN MILITARY PAY
    // -------------------------------------------------------------
    case 'earned_more':
      P.push({
        who: 'bob_alaska',
        p: [-0.25, 0.0, 7.3],
        ...seq(lf, [
          [0, 'idle', 'surprised'],
          [W('earned_more', 'military'), 'proud', 'grin'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 21. PROMISE: NEVER RAISE HIS VOICE AGAIN
    // -------------------------------------------------------------
    case 'never_shout':
      P.push({
        who: 'bob_alaska',
        p: [0.0, 0.0, 7.35],
        ...seq(lf, [
          [0, 'think', 'neutral'],
          [W('never_shout', 'never'), 'cross', 'neutral'],
          [W('never_shout', 'again.'), 'proud', 'smirk'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 22. IN 1981 HE RETIRED
    // -------------------------------------------------------------
    case 'retired_1981':
      P.push({
        who: 'bob_soldier',
        p: [-0.15, 0.0, 7.3],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('retired_1981', 'retired'), 'wave', 'happy'],
          [W('retired_1981', 'life.'), 'proud', 'grin'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 23. HE BEGAN TEACHING
    // -------------------------------------------------------------
    case 'began_teaching':
      P.push({
        who: 'bob_iconic',
        p: BOB_TEACHING_POS,
        brush: true,
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('began_teaching', 'teaching.'), 'present', 'grin'],
        ]),
        talk: true,
        gaze: [0.42, 1.2, 7.3],
      });
      P.push({
        who: 'student',
        p: STUDENT_POS,
        dir: -1,
        act: 'paint',
        expr: 'happy',
        gaze: [-0.28, 1.25, 7.25],
      });
      break;

    // -------------------------------------------------------------
    // 24. THE OLD AUTHORITY WAS GONE
    // -------------------------------------------------------------
    case 'authority_gone':
      P.push({
        who: 'bob_iconic',
        p: BOB_TEACHING_POS,
        brush: true,
        ...seq(lf, [
          [0, 'present', 'happy'],
          [W('authority_gone', 'gone.'), 'talk', 'grin'],
        ]),
        talk: true,
        gaze: [0.42, 1.2, 7.3],
      });
      P.push({
        who: 'student',
        p: STUDENT_POS,
        dir: -1,
        act: 'paint',
        expr: 'happy',
        gaze: [0.0, 1.3, 7.3],
      });
      break;

    // -------------------------------------------------------------
    // 25. PATIENCE, A QUIET VOICE, NO MISTAKES JUST HAPPY ACCIDENTS
    // -------------------------------------------------------------
    case 'patience_voice':
      P.push({
        who: 'bob_iconic',
        p: BOB_TEACHING_POS,
        brush: true,
        ...seq(lf, [
          [0, 'talk', 'happy'],
          [W('patience_voice', 'voice,'), 'present', 'happy'],
          [W('patience_voice', 'mistake'), 'paint', 'grin'],
          [W('patience_voice', 'else.'), 'proud', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      P.push({
        who: 'student',
        p: STUDENT_POS,
        dir: -1,
        act: 'idle',
        expr: 'happy',
        gaze: [-0.28, 1.25, 7.25],
      });
      break;

    // -------------------------------------------------------------
    // 26. THE PERM HAIRCUT
    // -------------------------------------------------------------
    case 'perm_haircut':
      P.push({
        who: 'bob_iconic',
        p: BARBERSHOP_POS,
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('perm_haircut', 'perm,'), 'wink', 'wink'],
          [W('perm_haircut', 'haircuts.'), 'present', 'grin'],
        ]),
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 27. 1983: APPEARED ON PUBLIC TELEVISION
    // -------------------------------------------------------------
    case 'public_tv':
      P.push({
        who: 'bob_iconic',
        p: BOB_STUDIO_POS,
        palette: true,
        brush: true,
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('public_tv', 'public'), 'wave', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 28. VIEWERS WATCHED HIM TURN BLANK CANVAS INTO MOUNTAINS
    // -------------------------------------------------------------
    case 'half_hour':
      P.push({
        who: 'bob_iconic',
        p: BOB_STUDIO_POS,
        palette: true,
        brush: true,
        act: 'paint',
        expr: 'happy',
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 29. THE SHOW RAN FOR MORE THAN A DECADE
    // -------------------------------------------------------------
    case 'decade_run':
      P.push({
        who: 'bob_iconic',
        p: BOB_STUDIO_POS,
        palette: true,
        brush: true,
        act: 'paint',
        expr: 'happy',
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 30. PEOPLE WATCHED BECAUSE HIS VOICE MADE THEM FEEL CALM
    // -------------------------------------------------------------
    case 'feel_calm':
      P.push({
        who: 'grandma',
        p: VIEWER_POS,
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('feel_calm', 'calm.'), 'proud', 'happy'],
        ]),
        gaze: [0.65, 1.15, 7.1],
      });
      break;

    // -------------------------------------------------------------
    // 31. THE MAN WHO SPENT YEARS BEING THE LOUDEST VOICE...
    // -------------------------------------------------------------
    case 'gentlest_one':
      // Bob Ross at easel, starting with back/side view during camera orbit
      P.push({
        who: 'bob_iconic',
        p: BOB_STUDIO_POS,
        palette: true,
        brush: true,
        view: 'front',
        ...seq(lf, [
          [0, 'paint', 'happy'],
          [W('gentlest_one', 'gentlest'), 'present', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 32. THE REVEAL: HIS NAME WAS BOB ROSS
    // -------------------------------------------------------------
    case 'name_bobross':
      // The iconic smiling Bob Ross facing camera with palette & fan brush
      P.push({
        who: 'bob_iconic',
        p: BOB_STUDIO_POS,
        palette: true,
        brush: true,
        act: 'present',
        expr: 'grin',
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 33. DIED IN 1995 AT AGE 52 (Memorial gallery plaque)
    // -------------------------------------------------------------
    case 'died_1995':
      break;

    // -------------------------------------------------------------
    // 34. FINALE: EVERY HAPPY LITTLE CLOUD (Full landscape world)
    // -------------------------------------------------------------
    case 'happy_clouds':
      P.push({
        who: 'bob_iconic',
        p: [-0.65, 0.0, 7.35],
        palette: true,
        brush: true,
        ...seq(lf, [
          [0, 'present', 'grin'],
          [W('happy_clouds', 'happy'), 'wave', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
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
    clock: 9 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
