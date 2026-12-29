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
    // 1. HOOK: Drought Heatwave in San Diego
    // -------------------------------------------------------------
    case 'hook_drought': {
      const sanF = W('hook_drought', 'San');
      const dX = interpolate(lf, [0, sanF], [0.85, 0.15], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'charles_hatfield',
        p: [dX, 0.0, 7.15],
        ...seq(lf, [
          [0, 'tiredWalk', 'worried'],
          [sanF, 'think', 'neutral'],
          [W('hook_drought', 'brutal'), 'eureka', 'smug'],
          [W('hook_drought', 'drought.'), 'present', 'smug'],
        ]),
        talk: false,
        pointUp: true,
        gaze: [-0.55, 1.2, 6.95],
      });

      P.push({
        who: 'rancher',
        p: [-0.55, 0.0, 6.95],
        ...seq(lf, [
          [0, 'tired', 'tired'],
          [W('hook_drought', 'bone'), 'slump', 'worried'],
        ]),
        talk: false,
        sweat: true,
        bg: true,
        gaze: [0.15, 1.2, 7.15],
      });
      break;
    }

    // -------------------------------------------------------------
    // 2. EMPTY RESERVOIRS: Councilman Despair
    // -------------------------------------------------------------
    case 'empty_reservoirs': {
      const emptyF = W('empty_reservoirs', 'empty,');
      const dX = interpolate(lf, [0, emptyF], [1.05, 0.15], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'councilman_clerk',
        p: [dX, 0.0, 7.20],
        ...seq(lf, [
          [0, 'tiredWalk', 'worried'],
          [emptyF, 'readScroll', 'sad'],
          [W('empty_reservoirs', 'crops'), 'shrug', 'worried'],
          [W('empty_reservoirs', 'desperate.'), 'jumpShock', 'shock'],
        ]),
        talk: false,
        sweat: true,
        gaze: [0.52, 0.70, 7.15],
      });

      P.push({
        who: 'man',
        p: [-0.35, 0.0, 6.55],
        ...seq(lf, [
          [0, 'think', 'sad'],
          [W('empty_reservoirs', 'dying,'), 'slump', 'tired'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.15, 0.8, 7.20],
      });
      break;
    }

    // -------------------------------------------------------------
    // 3. ENTER HATFIELD: Strutting with Briefcase
    // -------------------------------------------------------------
    case 'enter_hatfield': {
      const salesF = W('enter_hatfield', 'salesman');
      const dX = interpolate(lf, [0, salesF], [-1.40, -0.25], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'charles_hatfield',
        p: [dX, 0.0, 7.45],
        ...seq(lf, [
          [0, 'walk', 'smug'],
          [W('enter_hatfield', 'Hatfield,'), 'walk', 'grin'],
          [salesF, 'wink', 'wink'],
          [W('enter_hatfield', 'secret'), 'eureka', 'smug'],
          [W('enter_hatfield', 'sky.'), 'point', 'grin'],
        ]),
        talk: false,
        pointUp: true,
        gaze: 'cam',
      });

      P.push({
        who: 'woman',
        p: [0.42, 0.0, 7.25],
        ...seq(lf, [
          [0, 'lookSide', 'smirk'],
          [W('enter_hatfield', 'formula'), 'think', 'surprised'],
        ]),
        talk: false,
        bg: true,
        gaze: [dX, 1.2, 7.45],
      });
      break;
    }

    // -------------------------------------------------------------
    // 4. THE BARGAIN: Mayor Dupee & Contract
    // -------------------------------------------------------------
    case 'the_bargain': {
      // Mayor seated on chair at [-0.30, 0, 6.52], clear of compact table X=[-0.23, 0.23]
      P.push({
        who: 'mayor_dupee',
        p: [-0.30, 0.0, 6.68],
        sit: true,
        ...seq(lf, [
          [0, 'cross', 'smirk'],
          [W('the_bargain', 'deal.'), 'talk', 'neutral'],
          [W('the_bargain', 'brim.'), 'present', 'grin'],
        ]),
        talk: false,
        gaze: [0.38, 1.1, 6.95],
      });

      // Hatfield standing to the right of the compact table presenting the deal
      P.push({
        who: 'charles_hatfield',
        p: [0.38, 0.0, 6.95],
        ...seq(lf, [
          [0, 'present', 'smug'],
          [W('the_bargain', '$10'), 'point', 'grin'],
          [W('the_bargain', 'brim.'), 'flex', 'grin'],
        ]),
        talk: false,
        gaze: [-0.30, 1.1, 6.68],
      });

      // Council clerk standing deep behind mayor
      P.push({
        who: 'councilman_clerk',
        p: [-0.65, 0.0, 5.90],
        ...seq(lf, [
          [0, 'readScroll', 'worried'],
          [W('the_bargain', 'when'), 'readScroll', 'neutral'],
        ]),
        talk: false,
        bg: true,
        gaze: [-0.30, 1.0, 6.68],
      });
      break;
    }

    // -------------------------------------------------------------
    // 5. CHEMICAL TOWER: Boiling Chemicals into Clouds (True 20-ft Tower!)
    // -------------------------------------------------------------
    case 'chemical_tower': {
      // Hatfield atop the genuinely tall 20-ft timber tower platform (Y = 3.25m)
      P.push({
        who: 'charles_hatfield',
        p: [0.0, 3.25, 7.35],
        ...seq(lf, [
          [0, 'pull', 'smug'],
          [W('chemical_tower', 'tower'), 'eureka', 'grin'],
          [W('chemical_tower', 'boiling'), 'pull', 'grin'],
          [W('chemical_tower', 'clouds.'), 'point', 'smug'],
        ]),
        talk: false,
        pointUp: true,
        gaze: [0, 5.2, 9.0],
      });

      // Helper far below on ground gazing way up at the towering 20-ft trestle
      P.push({
        who: 'youngman',
        p: [-0.95, 0.0, 7.10],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [W('chemical_tower', 'mysterious'), 'think', 'worried'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.0, 3.6, 7.35],
      });
      break;
    }

    // -------------------------------------------------------------
    // 6. GATHERING STORM: Townsfolk Mocking & Laughing AT Hatfield!
    // -------------------------------------------------------------
    case 'gathering_storm': {
      // Hatfield standing awkwardly to the left while townsfolk point & laugh directly at him
      P.push({
        who: 'charles_hatfield',
        p: [-0.78, 0.0, 6.55],
        ...seq(lf, [
          [0, 'cross', 'worried'],
          [W('gathering_storm', 'laughed'), 'shrug', 'sad'],
          [W('gathering_storm', 'sky'), 'lookSide', 'surprised'],
          [W('gathering_storm', '-black.'), 'eureka', 'smug'],
        ]),
        talk: false,
        bg: true,
        gaze: [0.25, 1.0, 7.15],
      });

      // Mocking citizen #1 pointing & laughing directly at Hatfield (-0.78)
      P.push({
        who: 'shopper2',
        p: [0.12, 0.0, 7.15],
        dir: -1,
        ...seq(lf, [
          [0, 'point', 'grin'],
          [W('gathering_storm', 'laughed'), 'point', 'grin'],
          [W('gathering_storm', 'sky'), 'jumpShock', 'shock'],
          [W('gathering_storm', '-black.'), 'slump', 'worried'],
        ]),
        talk: false,
        gaze: [-0.78, 1.0, 6.55],
      });

      // Mocking citizen #2 pointing & laughing at Hatfield before sky turns pitch-black
      P.push({
        who: 'rancher',
        p: [0.58, 0.0, 7.20],
        dir: -1,
        ...seq(lf, [
          [0, 'shrug', 'grin'],
          [W('gathering_storm', 'laughed'), 'point', 'grin'],
          [W('gathering_storm', 'turned'), 'jumpShock', 'shock'],
          [W('gathering_storm', '-black.'), 'lookSide', 'worried'],
        ]),
        talk: false,
        gaze: [-0.78, 1.0, 6.55],
      });
      break;
    }

    // -------------------------------------------------------------
    // 7. THE DELUGE: 29 Straight Days of Rain
    // -------------------------------------------------------------
    case 'the_deluge': {
      const pouredF = W('the_deluge', 'poured');
      const dX = interpolate(lf, [pouredF, 162], [0.45, -1.35], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'youngman',
        p: [dX, 0.0, 7.60],
        ...seq(lf, [
          [0, 'jumpShock', 'shock'],
          [pouredF, 'walk', 'shock'],
          [W('the_deluge', 'stopping.'), 'walk', 'worried'],
        ]),
        talk: false,
        pace: 2.1,
        gaze: [-1.0, 1.0, 7.60],
      });

      P.push({
        who: 'woman',
        p: [-0.55, 0.0, 6.55],
        ...seq(lf, [
          [0, 'wave', 'worried'],
          [W('the_deluge', '29'), 'slump', 'shock'],
        ]),
        talk: false,
        bg: true,
        gaze: [0, 2.5, 9.0],
      });
      break;
    }

    // -------------------------------------------------------------
    // 8. DAM BURST: Lower Otay Dam Wall Rupture
    // -------------------------------------------------------------
    case 'dam_burst': {
      const crackedF = W('dam_burst', 'cracked');
      const dX = interpolate(lf, [crackedF, 228], [-0.45, -1.95], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'cop',
        p: [dX, 0.85, 6.95],
        ...seq(lf, [
          [0, 'wave', 'shock'],
          [crackedF, 'walk', 'shock'],
          [W('dam_burst', 'water.'), 'walk', 'shock'],
        ]),
        talk: false,
        pace: 1.8,
        gaze: [0.0, 0.6, 6.8],
      });
      break;
    }

    // -------------------------------------------------------------
    // 9. FLOODED CITY: Wooden Rowboats Down Downtown Streets
    // -------------------------------------------------------------
    case 'flooded_city': {
      // Synchronized with rowboat animation in set.tsx (boatDX at [boatDX - 0.06, 0.03 + boatBobY, 7.15])
      const dX = interpolate(lf, [0, 150], [-0.85, 0.45], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const boatBobY = Math.sin(f * 0.16) * 0.015;

      // Rower seated on left thwart inside moving rowboat, side view gripping oars (seed: 0 -> exact phase sync)
      P.push({
        who: 'man',
        p: [-0.30 + dX, -0.32 + boatBobY, 7.15],
        sit: true,
        view: 'side',
        dir: 1,
        seed: 0,
        ...seq(lf, [
          [0, 'row', 'tired'],
          [W('flooded_city', 'rowing'), 'row', 'worried'],
          [W('flooded_city', 'floating'), 'row', 'shock'],
          [W('flooded_city', 'cars.'), 'row', 'shock'],
        ]),
        talk: false,
        gaze: [0.5, 0.5, 7.15],
      });

      // Passenger seated on right thwart inside moving rowboat facing rower
      P.push({
        who: 'grandma',
        p: [0.30 + dX, -0.32 + boatBobY, 7.15],
        sit: true,
        view: 'side',
        dir: -1,
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('flooded_city', 'submerged,'), 'jumpShock', 'shock'],
        ]),
        talk: false,
        bg: true,
        gaze: [-0.30 + dX, 0.5, 7.15],
      });
      break;
    }

    // -------------------------------------------------------------
    // 10. PAYDAY RETURN: Sun Returns & Hatfield Walks Up Steps
    // -------------------------------------------------------------
    case 'payday_return': {
      const walkStartF = W('payday_return', 'Hatfield');
      const collectF = W('payday_return', 'collect');
      const dX = interpolate(lf, [walkStartF, collectF], [-0.82, -0.10], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const dZ = interpolate(lf, [walkStartF, collectF], [7.95, 6.95], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const dY = interpolate(lf, [walkStartF, collectF], [0.0, 0.28], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      P.push({
        who: 'charles_hatfield',
        p: [dX, dY, dZ],
        ...seq(lf, [
          [0, 'proud', 'grin'],
          [walkStartF, 'walk', 'grin'],
          [W('payday_return', 'proudly'), 'walk', 'smug'],
          [collectF, 'flex', 'grin'],
          [W('payday_return', 'paycheck,'), 'present', 'smug'],
        ]),
        talk: false,
        gaze: 'cam',
      });

      P.push({
        who: 'shopper',
        p: [0.62, 0.0, 8.05],
        ...seq(lf, [
          [0, 'slump', 'tired'],
          [W('payday_return', 'came'), 'wave', 'surprised'],
        ]),
        talk: false,
        bg: true,
        gaze: [dX, 0.8 + dY, dZ],
      });
      break;
    }

    // -------------------------------------------------------------
    // 11. THE BILL: $3.5M Lawsuit Slam & Escape!
    // -------------------------------------------------------------
    case 'the_bill': {
      const ranF = W('the_bill', 'ran');
      const escapeX = interpolate(lf, [ranF, 212], [0.35, 1.45], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

      // Mayor Dupee seated on chair [-0.35, 0, 6.52] clear of desk X=[-0.26, 0.18] (planted, stride: 0)
      P.push({
        who: 'mayor_dupee',
        p: [-0.35, 0.0, 6.68],
        sit: true,
        ...seq(lf, [
          [0, 'cross', 'angry'],
          [W('the_bill', 'lawsuit'), 'shrug', 'rage'],
          [W('the_bill', 'damage.'), 'point', 'rage'],
        ]),
        talk: false,
        gaze: [0.35, 1.1, 7.18],
      });

      // Hatfield standing clear to the right of desk, gasping in horror and dashing for his life
      P.push({
        who: 'charles_hatfield',
        p: [escapeX, 0.0, 7.18],
        ...seq(lf, [
          [0, 'proud', 'smug'],
          [W('the_bill', 'lawsuit'), 'jumpShock', 'shock'],
          [W('the_bill', 'damage.'), 'jumpShock', 'shock'],
          [ranF, 'walk', 'shock'],
          [W('the_bill', 'life.'), 'walk', 'shock'],
        ]),
        talk: false,
        pace: 2.3,
        gaze: [2.0, 1.2, 7.18],
      });
      break;
    }
  }

  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: f / 30,
    nStoryCars: 0,
  };
}
