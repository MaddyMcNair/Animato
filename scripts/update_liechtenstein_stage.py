import os

STAGE_PATH = r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\src\videos\09_liechtenstein\stage.ts"

CODE = '''import {TOTAL, shotAt, W} from '../../engine/core/clock';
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
    // (Universal character platoon in 2x3 column, Austrian KEPT SECRET!)
    // -------------------------------------------------------------
    case 'hook_friend':
      P.push({
        who: 'captain_alois',
        p: [0.0, 0.0, 7.2],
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

      // 6 Universal infantrymen in double column (|X| = 0.22m, sep=0.44m > 0.41m)
      [-0.22, 0.22].forEach((x) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.6],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 9.0],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.0],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 9.0],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 5.4],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 9.0],
        });
      });
      break;

    // -------------------------------------------------------------
    // 2. MOBILIZATION: Prince Johann in Throne Room
    // (Angry, pompous, slamming desk, barking orders: "Go to war!")
    // -------------------------------------------------------------
    case 'mobilization':
      P.push({
        who: 'prince_johann',
        p: [-0.24, 0.0, 7.3],
        ...seq(lf, [
          [0, 'point', 'angry'],
          [W('mobilization', 'tiny'), 'shrug', 'angry'],
          [W('mobilization', 'ordered'), 'point', 'rage'],
          [W('mobilization', 'war,'), 'point', 'angry'],
        ]),
        talk: false,
        gaze: [0.40, 0.9, 7.15],
      });
      break;

    // -------------------------------------------------------------
    // 3. INSPECTION / LEAVING: Castle Courtyard Platoon Lineup
    // -------------------------------------------------------------
    case 'inspection':
      P.push({
        who: 'captain_alois',
        p: [0.0, 0.0, 7.2],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('inspection', 'entire'), 'present', 'proud'],
          [W('inspection', 'literally'), 'walk', 'smirk'],
          [W('inspection', '80'), 'proud', 'grin'],
          [W('inspection', 'coats.'), 'present', 'smug'],
        ]),
        talk: false,
        gaze: [-0.22, 1.2, 6.6],
      });

      // 6 Soldiers in inspection column (|X|=0.22m, Z=6.6, 6.0, 5.4)
      [-0.22, 0.22].forEach((x) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.6],
          ...seq(lf, [
            [0, 'idle', 'proud'],
            [W('inspection', 'coats.'), 'present', 'proud'],
          ]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 7.5],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.0],
          ...seq(lf, [
            [0, 'idle', 'proud'],
            [W('inspection', 'coats.'), 'present', 'proud'],
          ]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 7.5],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 5.4],
          ...seq(lf, [
            [0, 'idle', 'proud'],
            [W('inspection', 'coats.'), 'present', 'proud'],
          ]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 7.5],
        });
      });
      break;

    // -------------------------------------------------------------
    // 4. MOUNTAIN PASS: Marching into High Alps Pass
    // -------------------------------------------------------------
    case 'mountain_pass':
      P.push({
        who: 'captain_alois',
        p: [0.0, 0.0, 7.2],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('mountain_pass', 'high'), 'walk', 'proud'],
          [W('mountain_pass', 'guard'), 'present', 'smug'],
          [W('mountain_pass', 'Italian'), 'walk', 'proud'],
        ]),
        talk: false,
        gaze: [0, 1.6, 9.0],
      });

      // 6 Soldiers climbing the alpine pass (|X|=0.22m)
      [-0.22, 0.22].forEach((x) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.6],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.6, 9.0],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.0],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.6, 9.0],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 5.4],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.6, 9.0],
        });
      });
      break;

    // -------------------------------------------------------------
    // 5. NO ITALIANS: Comical Search Scene!
    // -------------------------------------------------------------
    case 'no_italians':
      P.push({
        who: 'soldier_franz',
        p: [0.0, 0.0, 7.2],
        ...seq(lf, [
          [0, 'shrug', 'surprised'],
          [W('no_italians', 'Italians'), 'point', 'worried'],
          [W('no_italians', 'never'), 'shrug', 'smirk'],
          [W('no_italians', 'up.'), 'shrug', 'grin'],
        ]),
        talk: false,
        gaze: [0.35, 1.0, 7.15],
      });

      // Soldier 2 behind boulder on left
      P.push({
        who: 'soldier_franz',
        p: [-0.24, 0.0, 6.7],
        ...seq(lf, [
          [0, 'slump', 'surprised'],
          [W('no_italians', 'never'), 'shrug', 'worried'],
        ]),
        talk: false,
        bg: true,
        gaze: [-0.48, 0.45, 7.1],
      });

      // Soldier 3 behind tree on right
      P.push({
        who: 'soldier_franz',
        p: [0.24, 0.0, 6.7],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [W('no_italians', 'never'), 'shrug', 'smirk'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.48, 0.5, 6.9],
      });
      break;

    // -------------------------------------------------------------
    // 6. NO SHOTS: Peaceful Alpine Pasture (Flower in Musket)
    // -------------------------------------------------------------
    case 'no_shots':
      P.push({
        who: 'soldier_franz',
        p: [-0.15, 0.0, 7.2],
        ...seq(lf, [
          [0, 'shrug', 'smirk'],
          [W('no_shots', 'shot'), 'shrug', 'smirk'],
          [W('no_shots', 'fired,'), 'proud', 'grin'],
          [W('no_shots', 'enemy'), 'shrug', 'smug'],
          [W('no_shots', 'spotted,'), 'cheer', 'grin'],
        ]),
        talk: false,
        gaze: [0.40, 0.78, 7.15],
      });
      break;

    // -------------------------------------------------------------
    // 7. CAMPING TRIP: Huge Panoramic Sunset Campsite Pan-Out!
    // -------------------------------------------------------------
    case 'camping_trip':
      P.push({
        who: 'captain_alois',
        p: [0.0, 0.0, 7.1],
        ...seq(lf, [
          [0, 'cheer', 'happy'],
          [W('camping_trip', 'turned'), 'walk', 'proud'],
          [W('camping_trip', 'six'), 'present', 'grin'],
          [W('camping_trip', 'trip.'), 'cheer', 'grin'],
        ]),
        talk: false,
        gaze: [0, 1.2, 6.5],
      });

      // Soldiers in encampment
      [-0.22, 0.22].forEach((x) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.4],
          ...seq(lf, [[0, 'walk', 'happy']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.5],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 5.8],
          ...seq(lf, [[0, 'idle', 'happy']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.5],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 5.2],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.5],
        });
      });
      break;

    // -------------------------------------------------------------
    // 8. BEER & CARDS: Sunset Campfire Feast (100% Outdoor Logic!)
    // -------------------------------------------------------------
    case 'beer_cards':
      P.push({
        who: 'captain_alois',
        p: [-0.42, 0.0, 7.3],
        sit: true,
        ...seq(lf, [
          [0, 'point', 'grin'],
          [W('beer_cards', 'sausages,'), 'point', 'happy'],
          [W('beer_cards', 'cards'), 'point', 'grin'],
          [W('beer_cards', 'beer'), 'cheer', 'grin'],
          [W('beer_cards', 'sun.'), 'cheer', 'happy'],
        ]),
        talk: false,
        gaze: [0.42, 1.0, 7.3],
      });

      P.push({
        who: 'soldier_franz',
        p: [0.42, 0.0, 7.3],
        sit: true,
        ...seq(lf, [
          [0, 'point', 'grin'],
          [W('beer_cards', 'sausages,'), 'point', 'happy'],
          [W('beer_cards', 'grass,'), 'point', 'grin'],
          [W('beer_cards', 'mountain'), 'cheer', 'grin'],
        ]),
        talk: false,
        gaze: [-0.42, 1.0, 7.3],
      });
      break;

    // -------------------------------------------------------------
    // 9. AUSTRIAN OFFICER: Investigating from Outside Pine Grove
    // -------------------------------------------------------------
    case 'austrian_officer':
      P.push({
        who: 'officer_austrian',
        p: [0.40, 0.0, 7.0],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [W('austrian_officer', 'watch'), 'point', 'smirk'],
          [W('austrian_officer', 'greatest'), 'wave', 'grin'],
          [W('austrian_officer', 'earth.'), 'cheer', 'happy'],
        ]),
        talk: false,
        gaze: [-0.38, 1.0, 7.2],
      });

      P.push({
        who: 'captain_alois',
        p: [-0.38, 0.0, 7.2],
        ...seq(lf, [
          [0, 'cheer', 'grin'],
          [W('austrian_officer', 'squad'), 'wave', 'happy'],
        ]),
        talk: false,
        gaze: [0.40, 1.2, 7.0],
      });
      break;

    // -------------------------------------------------------------
    // 10. PACK UP: Breaking Camp & Packing Gear
    // -------------------------------------------------------------
    case 'pack_up':
      P.push({
        who: 'soldier_franz',
        p: [-0.15, 0.0, 7.2],
        ...seq(lf, [
          [0, 'point', 'happy'],
          [W('pack_up', 'packed'), 'point', 'proud'],
          [W('pack_up', 'home.'), 'wave', 'grin'],
        ]),
        talk: false,
        gaze: [0.38, 0.5, 7.15],
      });

      P.push({
        who: 'soldier_franz',
        p: [0.24, 0.0, 6.6],
        ...seq(lf, [
          [0, 'slump', 'happy'],
          [W('pack_up', 'home.'), 'cheer', 'grin'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.38, 0.5, 7.15],
      });
      break;

    // -------------------------------------------------------------
    // 11. TAG ALONG: Alpine Crossroads Invitation
    // -------------------------------------------------------------
    case 'tag_along':
      P.push({
        who: 'captain_alois',
        p: [-0.30, 0.0, 7.2],
        ...seq(lf, [
          [0, 'idle', 'proud'],
          [W('tag_along', 'asked'), 'lookSide', 'surprised'],
          [W('tag_along', 'sure,'), 'wave', 'grin'],
          [W('tag_along', 'not?'), 'shrug', 'happy'],
        ]),
        talk: false,
        gaze: [0.35, 1.2, 7.2],
      });

      P.push({
        who: 'officer_austrian',
        p: [0.35, 0.0, 7.2],
        ...seq(lf, [
          [0, 'wave', 'happy'],
          [W('tag_along', 'tag'), 'shrug', 'grin'],
          [W('tag_along', 'sure,'), 'cheer', 'happy'],
        ]),
        talk: false,
        gaze: [-0.30, 1.2, 7.2],
      });
      break;

    // -------------------------------------------------------------
    // 12. TRIUMPHANT RETURN: Capital Parade Victory Street (81 Men!)
    // -------------------------------------------------------------
    case 'triumphant_return':
      P.push({
        who: 'captain_alois',
        p: [-0.22, 0.0, 7.2],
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
        p: [0.22, 0.0, 7.2],
        ...seq(lf, [
          [0, 'walk', 'proud'],
          [W('triumphant_return', '81'), 'cheer', 'happy'],
          [W('triumphant_return', 'capital.'), 'wave', 'grin'],
        ]),
        talk: false,
        gaze: [0, 1.2, 6.0],
      });

      // 6 Soldiers marching in double column (|X|=0.22m, Z=6.6, 6.0, 5.4)
      [-0.22, 0.22].forEach((x) => {
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.6],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.0],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 6.0],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.0],
        });
        P.push({
          who: 'soldier_franz',
          p: [x, 0.0, 5.4],
          ...seq(lf, [[0, 'walk', 'proud']]),
          talk: false,
          bg: true,
          gaze: [0, 1.2, 6.0],
        });
      });
      break;

    // -------------------------------------------------------------
    // 13. CASUALTY MATH: Rich Military Strategy War Room
    // -------------------------------------------------------------
    case 'casualty_math':
      P.push({
        who: 'captain_alois',
        p: [-0.35, 0.0, 7.2],
        ...seq(lf, [
          [0, 'present', 'proud'],
          [W('casualty_math', 'official'), 'point', 'proud'],
          [W('casualty_math', 'negative'), 'present', 'grin'],
          [W('casualty_math', '1'), 'cheer', 'smug'],
          [W('casualty_math', '.2%.'), 'proud', 'grin'],
        ]),
        talk: false,
        gaze: [0.38, 1.35, 7.1],
      });
      break;

    // -------------------------------------------------------------
    // 14. ABOLISHED ARMY: Sunny Alpine Sun Deckchair Terrace Finale
    // -------------------------------------------------------------
    case 'abolished_army':
      P.push({
        who: 'prince_johann',
        p: [-0.24, 0.0, 7.25],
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
        gaze: [-0.24, 1.0, 7.25],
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
'''

with open(STAGE_PATH, 'w', encoding='utf-8') as f:
    f.write(CODE)

print(f"Successfully wrote {len(CODE)} bytes to {STAGE_PATH}")
