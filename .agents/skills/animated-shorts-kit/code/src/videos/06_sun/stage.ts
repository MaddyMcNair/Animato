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

// World anchors shared with set.tsx (within |X| <= 1.6, zero prop intersection)
const LOUNGER_P: [number, number, number] = [0.0, 0.02, 7.3];     // Blue beach towel center
const SUNSCREEN_P: [number, number, number] = [-0.86, 0.02, 7.28]; // Yellow towel under Umbrella 1
const ASTRO_SPACE_P: [number, number, number] = [0.72, 0.0, 7.42]; // Right of Earth in cosmic zone
const ASTRO_CLOSE_P: [number, number, number] = [0.0, 0.0, 9.20];  // Foreground cosmic explainer mark
const OLDMAN_P: [number, number, number] = [-0.22, 0.02, 7.25];     // Left of -73C thermometer [0.38, 0.92, 7.1]

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  switch (s.name) {
    case 'hook_tan': {
      // 1. Hook: Beach lounger sunbathing smugly on blue towel
      const leanSway = Math.sin(lf * 0.08) * 0.02;
      P.push({
        who: 'youngman',
        p: [LOUNGER_P[0] + leanSway, LOUNGER_P[1], LOUNGER_P[2]],
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'smug'],
          [W('hook_tan', 'tanning'), 'present', 'happy'],
          [W('hook_tan', 'eight'), 'wink', 'wink'],
        ]),
        gaze: 'cam',
      });
      break;
    }

    case 'beach_imagine': {
      // 2. Beach premise: Lounging peacefully before noticing Sun suddenly vanish
      const tDis = Math.max(1, W('beach_imagine', 'disappears.'));
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('beach_imagine', 'lying'), 'present', 'smug'],
          [tDis, 'lookSide', 'surprised'],
        ]),
        gaze: lf >= tDis ? [-1.2, 1.4, 7.8] : 'cam',
      });
      break;
    }

    case 'poof_gone':
      // 3. Cosmic vanishing Sun locus with comic POOF! cloud
      break;

    case 'dont_notice':
      // 4. Completely oblivious lounger smiling smugly and winking
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'smug'],
          [W('dont_notice', 'notice.'), 'proud', 'wink'],
        ]),
        gaze: 'cam',
      });
      break;

    case 'sky_bright':
      // 5. Looking upward excitedly at the still-bright morning sky
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'present', 'happy'],
          [W('sky_bright', 'bright.'), 'eureka', 'grin'],
        ]),
        gaze: [0.0, 2.8, 7.4],
      });
      break;

    case 'sea_sparkles':
      // 6. Seen from behind gazing out across the sparkling turquoise sea waves
      P.push({
        who: 'youngman',
        p: [0.0, 0.02, 7.15],
        sit: true,
        view: 'back',
        act: 'idle',
        expr: 'happy',
      });
      break;

    case 'sunscreen_guy': {
      // 7. Neighbor under Umbrella 1 on yellow towel squeezing/dabbing sunscreen on nose
      const tPut = Math.max(1, W('sunscreen_guy', 'putting'));
      const tSun = Math.max(tPut + 1, W('sunscreen_guy', 'sunscreen,'));
      const tThere = Math.max(tSun + 1, W('sunscreen_guy', 'there.'));
      P.push({
        who: 'man',
        p: SUNSCREEN_P,
        sit: true,
        ...seq(lf, [
          [0, 'present', 'happy'],
          [tPut, 'point', 'neutral'],
          [tSun, 'point', 'grin'],
          [tThere, 'think', 'smug'],
        ]),
        gaze: 'cam',
      });
      break;
    }

    case 'sunlight_speed': {
      // 8. Astronomer beside cosmic Earth explaining 8m 20s photon transit
      const tLight = Math.max(1, W('sunlight_speed', 'sunlight'));
      const tTwenty = Math.max(tLight + 1, W('sunlight_speed', 'twenty'));
      const tEarth = Math.max(tTwenty + 1, W('sunlight_speed', 'Earth.'));
      P.push({
        who: 'goldman',
        p: ASTRO_SPACE_P,
        dir: -1,
        ...seq(lf, [
          [0, 'present', 'neutral'],
          [tLight, 'point', 'happy'],
          [tTwenty, 'talk', 'proud'],
          [tEarth, 'proud', 'smug'],
        ]),
        talk: true,
        gaze: lf >= tEarth ? 'cam' : [0.25, 1.0, 7.2],
      });
      break;
    }

    case 'eight_mins_ago':
      // 9. Rotating sunlit Earth globe macro beat
      break;

    case 'weird_part':
      // 10. Astronomer foreground close-up with intriguing brow raise
      P.push({
        who: 'goldman',
        p: ASTRO_CLOSE_P,
        ...seq(lf, [
          [0, 'think', 'smirk'],
          [W('weird_part', 'part.'), 'present', 'wink'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    case 'gravity_speed':
      // 11. Astronomer pointing across empty solar locus as gravity travels at lightspeed
      P.push({
        who: 'goldman',
        p: ASTRO_SPACE_P,
        dir: -1,
        ...seq(lf, [
          [0, 'talk', 'neutral'],
          [W('gravity_speed', 'speed.'), 'point', 'proud'],
        ]),
        talk: true,
        gaze: [-1.2, 1.4, 7.8],
      });
      break;

    case 'empty_orbit':
      // 12. Pure cosmic orbital trace view around vanished Sun locus
      break;

    case 'planet_enjoying': {
      // 13. Astronomer smiling beside sunlit Earth enjoying a vanished Sun
      const tEnj = Math.max(1, W('planet_enjoying', 'enjoying'));
      const tGone = Math.max(tEnj + 1, W('planet_enjoying', 'gone.'));
      P.push({
        who: 'goldman',
        p: ASTRO_SPACE_P,
        dir: -1,
        ...seq(lf, [
          [0, 'present', 'happy'],
          [tEnj, 'talk', 'proud'],
          [tGone, 'shrug', 'smirk'],
        ]),
        talk: true,
        gaze: lf >= tGone ? 'cam' : [0.25, 1.0, 7.2],
      });
      break;
    }

    case 'two_things':
      // 14. Sunny beach countdown right before instant darkness: finger raised in warning
      P.push({
        who: 'goldman',
        p: [0.32, 0.0, 7.15],
        ...seq(lf, [
          [0, 'eureka', 'neutral'],
          [W('two_things', 'once.'), 'present', 'worried'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    case 'light_cuts':
      // 15. Instant blackout on beach: startled hop and tremble in shock
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'jumpShock', 'shock'],
          [W('light_cuts', 'out.'), 'slump', 'shock'],
        ]),
        sweat: true,
        gaze: 'cam',
      });
      break;

    case 'earth_lets_go':
      // 16. Orbital ring disappears in space as Earth breaks tangential path
      break;

    case 'no_sunset': {
      // 17. Pitch-black beach horizon: looking around in disbelief
      const tSunset = Math.max(1, W('no_sunset', 'sunset.'));
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        dir: -1,
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [tSunset, 'shrug', 'worried'],
        ]),
        gaze: [-0.8, 1.5, 8.2],
      });
      break;
    }

    case 'total_darkness': {
      // 18. Sunscreen guy fumbling blindly on yellow towel in total darkness
      const tDark = Math.max(1, W('total_darkness', 'darkness.'));
      P.push({
        who: 'man',
        p: SUNSCREEN_P,
        sit: true,
        ...seq(lf, [
          [0, 'lookSide', 'worried'],
          [tDark, 'shrug', 'shock'],
        ]),
        sweat: true,
        gaze: 'cam',
      });
      break;
    }

    case 'moon_black':
      // 19. Moon turns black orbiting silent Earth
      break;

    case 'stars_left':
      // 20. Deep star-dusted cosmic void
      break;

    case 'earth_shoots':
      // 21. Earth hurtling along straight tangential line at 30 km/s
      break;

    case 'week_freezing': {
      // 22. Frosted beach after a week: hunched and trembling below freezing
      const tFreeze = Math.max(1, W('week_freezing', 'freezing.'));
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'slump', 'sad'],
          [W('week_freezing', 'average'), 'tired', 'worried'],
          [tFreeze, 'shrug', 'worried'],
        ]),
        sweat: true,
        gaze: 'cam',
      });
      break;
    }

    case 'ponds_freeze':
      // 23. Macro close-up of solid frozen pond and trapped cartoon fish
      break;

    case 'year_seventy_three': {
      // 24. Deep snow wasteland: oldman shivering violently beside -73C thermometer [0.42, 0, 7.1]
      const tSeventy = Math.max(1, W('year_seventy_three', 'around'));
      const tCelsius = Math.max(tSeventy + 1, W('year_seventy_three', 'Celsius.'));
      P.push({
        who: 'oldman',
        p: OLDMAN_P,
        sit: false,
        ...seq(lf, [
          [0, 'tired', 'worried'],
          [tSeventy, 'jumpShock', 'shock'],
          [tCelsius, 'slump', 'shock'],
        ]),
        sweat: true,
        gaze: lf >= tCelsius ? 'cam' : [0.42, 0.55, 7.1],
      });
      break;
    }

    case 'oceans_question':
      // 25. Submerging beneath the frozen ocean ice crust
      break;

    case 'ice_blanket':
      // 26. Cutaway cross-section: insulating surface ice blanket over liquid abyss
      break;

    case 'vent_bacteria':
      // 27. Joyful microbes with party hats thriving around hydrothermal vents
      break;

    case 'be_honest': {
      // 28. Warm sunny beach return: lounger looking straight into lens
      const tHon = Math.max(1, W('be_honest', 'honest.'));
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'smug'],
          [tHon, 'present', 'wink'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;
    }

    case 'eight_minutes_choice': {
      // 29. Punchline: lounger tapping/pointing at ticking 07:58 brass pocket watch [0.26, 0.65, 7.0]
      const tEight = Math.max(1, W('eight_minutes_choice', 'eight'));
      const tMin = Math.max(tEight + 1, W('eight_minutes_choice', 'minutes?'));
      P.push({
        who: 'youngman',
        p: LOUNGER_P,
        sit: true,
        ...seq(lf, [
          [0, 'present', 'smug'],
          [tEight, 'point', 'proud'],
          [tMin, 'wink', 'wink'],
        ]),
        talk: true,
        gaze: lf >= tMin ? 'cam' : [0.26, 0.65, 7.0],
      });
      break;
    }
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
