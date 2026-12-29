import {interpolate} from 'remotion';
import {TOTAL, shotAt, W} from '../../engine/core/clock';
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
    // -------------------------------------------------------------
    // 1. HOOK: Alpine Mountain Valley Marching Column
    // (Physical forward displacement along mountain pass trail!)
    // -------------------------------------------------------------
    case 'hook_friend': {
      const marchEndF = W('hook_friend', '81,');
      const dZ = interpolate(lf, [0, marchEndF], [-1.20, 0.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'captain_alois',
        p: [-0.22, 0.0, 7.25 + dZ],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('hook_friend', 'marched'), 'walk', 'proud'],
          [W('hook_friend', 'casualties,'), 'walk', 'smirk'],
          [W('hook_friend', '81,'), 'cheer', 'grin'],
          [W('hook_friend', 'friend.'), 'wave', 'happy'],
        ]),
        talk: false,
        gaze: [0, 1.2, 9.0],
      });

      // 6 Universal infantrymen in perspective-tapered diagonal marching column
      [
        [-0.52, 6.20],
        [0.52, 6.20],
        [-0.46, 5.30],
        [0.46, 5.30],
        [-0.42, 4.40],
        [0.42, 4.40],
      ].forEach(([x, z]) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, z + dZ],
          ...seq(lf, [
            [0, 'walk', 'proud'],
            [W('hook_friend', '81,'), 'cheer', 'grin'],
            [W('hook_friend', 'friend.'), 'proud', 'happy'],
          ]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 9.0],
        });
      });
      break;
    }

    // -------------------------------------------------------------
    // 2. MOBILIZATION: Prince Johann in Throne Room
    // (Angry, pompous, slamming desk, barking orders: "Go to war!")
    // -------------------------------------------------------------
    case 'mobilization':
      P.push({
        who: 'prince_johann',
        p: [-0.32, 0.0, 7.3],
        ...seq(lf, [
          [0, 'point', 'angry'],
          [W('mobilization', 'tiny'), 'shrug', 'angry'],
          [W('mobilization', 'ordered'), 'point', 'rage'],
          [W('mobilization', 'war,'), 'point', 'angry'],
        ]),
        talk: false,
        gaze: [0.56, 0.75, 7.08],
      });
      break;

    // -------------------------------------------------------------
    // 3. INSPECTION / LEAVING: Castle Courtyard Platoon Lineup
    // (Captain Alois actively pacing & inspecting the platoon formation)
    // -------------------------------------------------------------
    case 'inspection': {
      const tEntire = W('inspection', 'entire');
      const tLit = W('inspection', 'literally');
      const t80 = W('inspection', '80');
      let aloisX = -0.40;
      if (lf < tEntire) {
        aloisX = interpolate(lf, [0, tEntire], [-0.40, -0.08], {extrapolateRight: 'clamp'});
      } else if (lf < tLit) {
        aloisX = -0.08;
      } else if (lf < t80) {
        aloisX = interpolate(lf, [tLit, t80], [-0.08, 0.32], {extrapolateRight: 'clamp'});
      } else {
        aloisX = 0.32;
      }

      P.push({
        who: 'captain_alois',
        p: [aloisX, 0.0, 7.95],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('inspection', 'entire'), 'present', 'proud'],
          [W('inspection', 'literally'), 'walk', 'smirk'],
          [W('inspection', '80'), 'proud', 'grin'],
          [W('inspection', 'coats.'), 'present', 'smug'],
        ]),
        talk: false,
        gaze: [-0.45, 1.2, 6.45],
      });

      // 6 Soldiers in staggered courtyard inspection formation (in front of Z=6.05 castle wall)
      [
        [-0.72, 6.85],
        [0.72, 6.85],
        [-0.38, 6.45],
        [0.38, 6.45],
        [-0.82, 6.22],
        [0.82, 6.22],
      ].forEach(([x, z]) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, z],
          ...seq(lf, [
            [0, 'idle', 'proud'],
            [W('inspection', 'coats.'), 'present', 'proud'],
          ]),
          talk: false,
          bg: true,
          gaze: [aloisX, 1.2, 7.95],
        });
      });
      break;
    }

    // -------------------------------------------------------------
    // 4. MOUNTAIN PASS: Marching into High Alps Pass
    // (Physical forward displacement ascending the alpine pass trail)
    // -------------------------------------------------------------
    case 'mountain_pass': {
      const dZ = interpolate(lf, [0, 136], [-0.90, 0.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const dX = interpolate(lf, [0, 136], [-0.15, 0.10], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'captain_alois',
        p: [-0.08 + dX, 0.0, 7.25 + dZ],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('mountain_pass', 'high'), 'walk', 'proud'],
          [W('mountain_pass', 'guard'), 'present', 'smug'],
          [W('mountain_pass', 'Italian'), 'walk', 'proud'],
        ]),
        talk: false,
        gaze: [0, 1.6, 9.0],
      });

      // 6 Soldiers ascending alpine trail in readable diagonal stagger
      [
        [-0.95, 6.20],
        [-0.35, 5.45],
        [0.25, 5.20],
        [-1.15, 4.85],
        [-0.65, 4.35],
        [0.05, 4.20],
      ].forEach(([x, z]) => {
        P.push({
          who: 'soldier_franz',
          p: [x + dX, 0.0, z + dZ],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.6, 9.0],
        });
      });
      break;
    }

    // -------------------------------------------------------------
    // 5. NO ITALIANS: Comical Search Scene!
    // (Distinct depth/horizontal positions & clear sightlines around boulders & spyglass)
    // -------------------------------------------------------------
    case 'no_italians':
      P.push({
        who: 'soldier_franz',
        p: [0.05, 0.0, 7.25],
        ...seq(lf, [
          [0, 'shrug', 'surprised'],
          [W('no_italians', 'Italians'), 'point', 'worried'],
          [W('no_italians', 'never'), 'shrug', 'smirk'],
          [W('no_italians', 'up.'), 'shrug', 'grin'],
        ]),
        talk: false,
        gaze: [0.56, 0.80, 7.05],
      });

      // Soldier 2 peeking past left mossy boulder ([-0.95, 0, 6.65])
      P.push({
        who: 'soldier_franz',
        p: [-0.42, 0.0, 5.50],
        ...seq(lf, [
          [0, 'slump', 'surprised'],
          [W('no_italians', 'never'), 'shrug', 'worried'],
        ]),
        talk: false,
        bg: true,
        gaze: [-0.95, 0.55, 6.65],
      });

      // Soldier 3 peeking past right mossy boulder ([0.98, 0, 6.60])
      P.push({
        who: 'soldier_franz',
        p: [0.78, 0.0, 5.25],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [W('no_italians', 'never'), 'shrug', 'smirk'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.98, 0.6, 6.60],
      });
      break;

    // -------------------------------------------------------------
    // 6. NO SHOTS: Peaceful Alpine Pasture (Flower in Musket)
    // -------------------------------------------------------------
    case 'no_shots':
      P.push({
        who: 'soldier_franz',
        p: [-0.15, 0.0, 7.28],
        ...seq(lf, [
          [0, 'shrug', 'smirk'],
          [W('no_shots', 'shot'), 'shrug', 'smirk'],
          [W('no_shots', 'fired,'), 'proud', 'grin'],
          [W('no_shots', 'enemy'), 'shrug', 'smug'],
          [W('no_shots', 'spotted,'), 'cheer', 'grin'],
        ]),
        talk: false,
        gaze: [0.40, 0.78, 7.18],
      });
      break;

    // -------------------------------------------------------------
    // 7. CAMPING TRIP: Huge Panoramic Sunset Campsite Pan-Out!
    // (Spread naturally across tents, fire pit [0.85, 7.15], crates [-0.68, 6.95] & meadow clearings)
    // -------------------------------------------------------------
    case 'camping_trip':
      P.push({
        who: 'captain_alois',
        p: [0.0, 0.0, 7.68],
        ...seq(lf, [
          [0, 'cheer', 'happy'],
          [W('camping_trip', 'turned'), 'walk', 'proud'],
          [W('camping_trip', 'six'), 'present', 'grin'],
          [W('camping_trip', 'trip.'), 'cheer', 'grin'],
        ]),
        talk: false,
        gaze: [0.85, 0.8, 7.15],
      });

      // Soldier tending fire pit ([0.85, 7.15]) from behind-left
      P.push({
        who: 'soldier_franz',
        p: [0.62, 0.0, 6.20],
        ...seq(lf, [[0, 'point', 'happy']]),
        talk: false,
        bg: true,
        gaze: [0.85, 0.35, 7.15],
      });

      // Soldier checking supply crates ([-0.68, 6.95]) from behind
      P.push({
        who: 'soldier_franz',
        p: [-0.58, 0.0, 6.15],
        ...seq(lf, [[0, 'idle', 'happy']]),
        talk: false,
        bg: true,
        gaze: [-0.68, 0.35, 6.95],
      });

      // Soldiers walking & idling across central & deep camp clearings (with real displacement)
      [
        [0.05, 5.45, 'walk', 'happy', 0.22],
        [-0.85, 5.05, 'idle', 'happy', 0.0],
        [0.75, 4.95, 'walk', 'proud', -0.20],
        [-0.15, 4.35, 'walk', 'happy', -0.18],
      ].forEach(([x, z, act, expr, dx]) => {
        const dWalkX = (act === 'walk' && dx)
          ? interpolate(lf, [0, 122], [0, dx as number], {extrapolateRight: 'clamp'})
          : 0;
        P.push({
          who: 'soldier_franz',
          p: [(x as number) + dWalkX, 0.0, z as number],
          ...seq(lf, [[0, act as any, expr as any]]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 7.15],
        });
      });
      break;

    // -------------------------------------------------------------
    // 8. BEER & CARDS: Sunset Campfire Feast (100% Outdoor Logic!)
    // -------------------------------------------------------------
    case 'beer_cards':
      P.push({
        who: 'captain_alois',
        p: [-0.45, 0.0, 7.25],
        sit: true,
        ...seq(lf, [
          [0, 'talk', 'grin'],
          [W('beer_cards', 'sausages,'), 'cheer', 'happy'],
          [W('beer_cards', 'cards'), 'present', 'grin'],
          [W('beer_cards', 'beer'), 'cheer', 'grin'],
          [W('beer_cards', 'sun.'), 'talk', 'happy'],
        ]),
        talk: false,
        gaze: [0.45, 1.0, 7.25],
      });

      P.push({
        who: 'soldier_franz',
        p: [0.45, 0.0, 7.25],
        sit: true,
        ...seq(lf, [
          [0, 'cheer', 'happy'],
          [W('beer_cards', 'sausages,'), 'talk', 'grin'],
          [W('beer_cards', 'grass,'), 'present', 'grin'],
          [W('beer_cards', 'mountain'), 'cheer', 'happy'],
        ]),
        talk: false,
        gaze: [-0.45, 1.0, 7.25],
      });
      break;

    // -------------------------------------------------------------
    // 9. AUSTRIAN OFFICER: Investigating from Outside Pine Grove with Spyglass
    // -------------------------------------------------------------
    case 'austrian_officer':
      P.push({
        who: 'officer_austrian',
        p: [0.38, 0.0, 7.05],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [W('austrian_officer', 'watch'), 'point', 'smirk'],
          [W('austrian_officer', 'greatest'), 'wave', 'grin'],
          [W('austrian_officer', 'earth.'), 'cheer', 'happy'],
        ]),
        talk: false,
        gaze: [-0.85, 1.0, 5.2],
      });

      // Alois seen in the distant camp having fun (clean 9:16 frustum & zero collision)
      P.push({
        who: 'captain_alois',
        p: [-0.48, 0.0, 5.1],
        bg: true,
        ...seq(lf, [
          [0, 'cheer', 'grin'],
          [W('austrian_officer', 'squad'), 'wave', 'happy'],
        ]),
        talk: false,
        gaze: [0.38, 1.0, 7.05],
      });
      break;

    // -------------------------------------------------------------
    // 10. PACK UP: Breaking Camp & Packing Gear
    // -------------------------------------------------------------
    case 'pack_up':
      P.push({
        who: 'soldier_franz',
        p: [-0.22, 0.0, 7.25],
        ...seq(lf, [
          [0, 'point', 'happy'],
          [W('pack_up', 'packed'), 'point', 'proud'],
          [W('pack_up', 'home.'), 'wave', 'grin'],
        ]),
        talk: false,
        gaze: [0.58, 0.45, 7.12],
      });

      P.push({
        who: 'soldier_franz',
        p: [0.75, 0.0, 5.55],
        ...seq(lf, [
          [0, 'slump', 'happy'],
          [W('pack_up', 'home.'), 'cheer', 'grin'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.58, 0.45, 7.12],
      });
      break;

    // -------------------------------------------------------------
    // 11. TAG ALONG: Alpine Crossroads Invitation
    // -------------------------------------------------------------
    case 'tag_along':
      P.push({
        who: 'captain_alois',
        p: [-0.42, 0.0, 7.38],
        ...seq(lf, [
          [0, 'idle', 'proud'],
          [W('tag_along', 'asked'), 'lookSide', 'surprised'],
          [W('tag_along', 'sure,'), 'wave', 'grin'],
          [W('tag_along', 'not?'), 'shrug', 'happy'],
        ]),
        talk: false,
        gaze: [0.42, 1.2, 7.38],
      });

      P.push({
        who: 'officer_austrian',
        p: [0.42, 0.0, 7.38],
        ...seq(lf, [
          [0, 'wave', 'happy'],
          [W('tag_along', 'tag'), 'shrug', 'grin'],
          [W('tag_along', 'sure,'), 'cheer', 'happy'],
        ]),
        talk: false,
        gaze: [-0.42, 1.2, 7.38],
      });
      break;

    // -------------------------------------------------------------
    // 12. TRIUMPHANT RETURN: Capital Parade Victory Street (81 Men!)
    // (Physical forward displacement through the capital gateway!)
    // -------------------------------------------------------------
    case 'triumphant_return': {
      const returnEndF = W('triumphant_return', '81');
      const returnDZ = interpolate(lf, [0, returnEndF], [-1.05, 0.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'captain_alois',
        p: [-0.36, 0.0, 7.25 + returnDZ],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('triumphant_return', '80'), 'walk', 'proud'],
          [W('triumphant_return', '81'), 'cheer', 'grin'],
          [W('triumphant_return', 'capital.'), 'wave', 'happy'],
        ]),
        talk: false,
        gaze: [0, 1.2, 6.0],
      });

      P.push({
        who: 'officer_austrian',
        p: [0.36, 0.0, 7.25 + returnDZ],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('triumphant_return', '81'), 'cheer', 'happy'],
          [W('triumphant_return', 'capital.'), 'wave', 'grin'],
        ]),
        talk: false,
        gaze: [0, 1.2, 6.0],
      });

      // 6 Soldiers marching in staggered diagonal formation along victory street
      [
        [-0.80, 6.35],
        [0.80, 6.35],
        [-0.45, 5.45],
        [0.45, 5.45],
        [-0.95, 4.55],
        [0.95, 4.55],
      ].forEach(([x, z]) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, z + returnDZ],
          ...seq(lf, [
            [0, 'walk', 'proud'],
            [W('triumphant_return', '81'), 'cheer', 'grin'],
            [W('triumphant_return', 'capital.'), 'proud', 'happy'],
          ]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.0],
        });
      });
      break;
    }

    // -------------------------------------------------------------
    // 13. CASUALTY MATH: Rich Military Strategy War Room
    // (Clear of oak desk [-0.86, 6.85] & chalkboard easel at [0.18, 6.25])
    // -------------------------------------------------------------
    case 'casualty_math':
      P.push({
        who: 'captain_alois',
        p: [-0.22, 0.0, 7.38],
        ...seq(lf, [
          [0, 'present', 'proud'],
          [W('casualty_math', 'official'), 'point', 'proud'],
          [W('casualty_math', 'negative'), 'present', 'grin'],
          [W('casualty_math', '1.2%'), 'cheer', 'smug'],
          [W('casualty_math', 'percent.'), 'proud', 'grin'],
        ]),
        talk: false,
        gaze: [0.18, 1.24, 6.25],
      });
      break;

    // -------------------------------------------------------------
    // 14. ABOLISHED ARMY: Sunny Alpine Sun Deckchair Terrace Finale
    // (Prince Johann clear left of deckchair; Franz seated on deckchair; lemonade table at [0.76, 6.98])
    // -------------------------------------------------------------
    case 'abolished_army':
      P.push({
        who: 'prince_johann',
        p: [-0.45, 0.0, 7.25],
        ...seq(lf, [
          [0, 'point', 'shock'],
          [W('abolished_army', 'Liechtenstein'), 'shrug', 'surprised'],
          [W('abolished_army', 'forever,'), 'point', 'shock'],
          [W('abolished_army', 'perfection.'), 'cheer', 'grin'],
        ]),
        talk: false,
        gaze: [0.22, 1.0, 7.25],
      });

      P.push({
        who: 'soldier_franz',
        p: [0.22, 0.0, 7.25],
        sit: true,
        ...seq(lf, [
          [0, 'idle', 'smug'],
          [W('abolished_army', 'abolished'), 'wave', 'happy'],
          [W('abolished_army', 'improve'), 'cheer', 'grin'],
          [W('abolished_army', 'perfection.'), 'cheer', 'smug'],
        ]),
        talk: false,
        gaze: [-0.45, 1.0, 7.25],
      });
      break;
  }

  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {
      grocery: false,
      storeSign: false,
    },
    clock: 0,
    nStoryCars: 0,
  };
}
