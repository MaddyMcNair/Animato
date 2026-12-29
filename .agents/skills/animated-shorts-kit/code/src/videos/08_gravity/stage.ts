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

// Frustum-aligned anchors (|X| <= 1.6, Y = 0.0 for floor gate compliance)
const CENTER_ANCHOR: [number, number, number] = [0.0, 0.0, 7.3];
const LEFT_ANCHOR: [number, number, number] = [-0.28, 0.0, 7.3];
const RIGHT_ANCHOR: [number, number, number] = [0.28, 0.0, 7.3];
const AIR_ANCHOR: [number, number, number] = [0.0, 0.0, 7.3];
const WATER_ANCHOR: [number, number, number] = [-0.25, 0.0, 7.35];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  switch (s.name) {
    // -------------------------------------------------------------
    // 1. CROSS PLANET: Confident adventurer explains 38-minute premise
    // -------------------------------------------------------------
    case 'cross_planet':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'talk', 'smug'],
          [W('cross_planet', 'planet'), 'present', 'grin'],
          [W('cross_planet', 'thirty-eight'), 'point', 'proud'],
          [W('cross_planet', 'engine.'), 'talk', 'smirk'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 2. DIG HOLE: Looking down into borehole
    // -------------------------------------------------------------
    case 'dig_hole':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'talk', 'smirk'],
          [W('dig_hole', 'hole'), 'point', 'neutral'],
          [W('dig_hole', 'Earth.'), 'talk', 'proud'],
        ]),
        talk: true,
        pointUp: false,
        gaze: [0.15, 0.0, 7.3],
      });
      break;

    // -------------------------------------------------------------
    // 3. TWELVE THOUSAND: Presenting the 12,742 km holographic plinth
    // -------------------------------------------------------------
    case 'twelve_thousand':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'present', 'shock'],
          [W('twelve_thousand', 'thousand'), 'point', 'surprised'],
          [W('twelve_thousand', 'kilometers.'), 'talk', 'proud'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 4. IGNORE MOLTEN: Industrial vacuum ducting & comedic shrug
    // -------------------------------------------------------------
    case 'ignore_molten':
      P.push({
        who: 'tunnel_hero',
        p: [0.25, 0.0, 7.3],
        ...seq(lf, [
          [0, 'talk', 'wink'],
          [W('ignore_molten', 'molten'), 'shrug', 'fake'],
          [W('ignore_molten', 'pumped'), 'point', 'smirk'],
          [W('ignore_molten', 'air.'), 'talk', 'happy'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 5. BEING NICE: Comedic wink close-up
    // -------------------------------------------------------------
    case 'being_nice':
      P.push({
        who: 'tunnel_hero',
        p: [0.0, 0.0, 7.25],
        ...seq(lf, [
          [0, 'talk', 'grin'],
          [W('being_nice', 'nice.'), 'wink', 'smug'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 6. JUMP IN: Leaping into the vertical vacuum shaft
    // -------------------------------------------------------------
    case 'jump_in':
      P.push({
        who: 'tunnel_hero',
        p: AIR_ANCHOR,
        ...seq(lf, [
          [0, 'jumpShock', 'worried'],
          [W('jump_in', 'jump'), 'skydive', 'shock'],
          [W('jump_in', 'in.'), 'skydive', 'surprised'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 7. JUST FALL: Upper crust freefall pipe travel
    // -------------------------------------------------------------
    case 'just_fall':
      P.push({
        who: 'tunnel_hero',
        p: AIR_ANCHOR,
        ...seq(lf, [
          [0, 'skydive', 'closed'],
          [W('just_fall', 'just'), 'skydive', 'surprised'],
          [W('just_fall', 'fall.'), 'skydive', 'shock'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 8. GO FASTER: MACRO WHOLE EARTH MODEL TRANSIT (Hero is transit pod)
    // -------------------------------------------------------------
    case 'go_faster':
      // Cinematic macro view of entire planet Earth transit
      break;

    // -------------------------------------------------------------
    // 9. TWENTY MINUTES: Passing the 28,000 km/h HUD ring
    // -------------------------------------------------------------
    case 'twenty_minutes':
      P.push({
        who: 'tunnel_hero',
        p: AIR_ANCHOR,
        ...seq(lf, [
          [0, 'skydive', 'shock'],
          [W('twenty_minutes', 'twenty-eight'), 'skydive', 'surprised'],
          [W('twenty_minutes', 'hour.'), 'skydive', 'rage'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 10. MACH 23: Hypersonic shockwave cone
    // -------------------------------------------------------------
    case 'mach_23':
      P.push({
        who: 'tunnel_hero',
        p: AIR_ANCHOR,
        ...seq(lf, [
          [0, 'skydive', 'shock'],
          [W('mach_23', 'speed'), 'skydive', 'rage'],
          [W('mach_23', 'sound.'), 'skydive', 'shock'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 11. NOT IN ROCKET: Wide shaft showing pure jumpsuit freefall
    // -------------------------------------------------------------
    case 'not_in_rocket':
      P.push({
        who: 'tunnel_hero',
        p: [-0.15, 0.0, 7.3],
        ...seq(lf, [
          [0, 'talk', 'smirk'],
          [W('not_in_rocket', 'rocket.'), 'shrug', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 12. PASS CENTER: Center core gravity flip
    // -------------------------------------------------------------
    case 'pass_center':
      P.push({
        who: 'tunnel_hero',
        p: AIR_ANCHOR,
        ...seq(lf, [
          [0, 'skydive', 'surprised'],
          [W('pass_center', 'center,'), 'floatZeroG', 'shock'],
          [W('pass_center', 'pulling'), 'floatZeroG', 'worried'],
          [W('pass_center', 'back.'), 'floatZeroG', 'surprised'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 13. SLOW DOWN & 14. AND DOWN: WHOLE EARTH MODEL DECELERATION TRANSIT
    // -------------------------------------------------------------
    case 'slow_down':
    case 'and_down':
      // Cinematic macro view of entire planet Earth gravitational braking
      break;

    // -------------------------------------------------------------
    // 15. REACH OTHER SIDE: Stopping right at the antipodal surface
    // -------------------------------------------------------------
    case 'reach_other_side':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'floatZeroG', 'surprised'],
          [W('reach_other_side', 'other'), 'idle', 'shock'],
          [W('reach_other_side', 'stop.'), 'idle', 'closed'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 16. ZERO SPEED: Motionless levitation above rim
    // -------------------------------------------------------------
    case 'zero_speed':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'idle', 'closed'],
          [W('zero_speed', 'Zero'), 'idle', 'smug'],
          [W('zero_speed', 'speed.'), 'talk', 'neutral'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 17. HOVER SECOND: Comic realization and falling back in
    // -------------------------------------------------------------
    case 'hover_second':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'idle', 'worried'],
          [W('hover_second', 'falling'), 'jumpShock', 'shock'],
          [W('hover_second', 'in.'), 'jumpShock', 'rage'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 18. GRAB EDGE: Urgently lunging for rim ladder
    // -------------------------------------------------------------
    case 'grab_edge':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'grabLedge', 'shock'],
          [W('grab_edge', 'edge.'), 'grabLedge', 'rage'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 19. FAST: ECU punch-in on locked grip
    // -------------------------------------------------------------
    case 'fast':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'grabLedge', 'rage'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 20. DO AGAIN: Dangling over 12,000 km abyss
    // -------------------------------------------------------------
    case 'do_again':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'grabLedge', 'worried'],
          [W('do_again', 'again.'), 'grabLedge', 'fake'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 21. FOREVER: Comic yo-yo exhaustion
    // -------------------------------------------------------------
    case 'forever':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'grabLedge', 'tired'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 22. PACIFIC OCEAN: Popping up in the Pacific
    // -------------------------------------------------------------
    case 'pacific_ocean':
      P.push({
        who: 'swimmer_hero',
        p: WATER_ANCHOR,
        ...seq(lf, [
          [0, 'swim', 'surprised'],
          [W('pacific_ocean', 'middle'), 'talk', 'happy'],
          [W('pacific_ocean', 'Pacific'), 'talk', 'neutral'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 23. ENJOY SWIM: Cheerful wave with shark fin behind
    // -------------------------------------------------------------
    case 'enjoy_swim':
      P.push({
        who: 'swimmer_hero',
        p: WATER_ANCHOR,
        ...seq(lf, [
          [0, 'wave', 'happy'],
          [W('enjoy_swim', 'swim.'), 'wave', 'shock'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 24. WEIRD PART: Physics lecture hall
    // -------------------------------------------------------------
    case 'weird_part':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'talk', 'smirk'],
          [W('weird_part', 'weird'), 'present', 'grin'],
          [W('weird_part', 'part.'), 'talk', 'smug'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 25. SHORTER TUNNEL: Pointing at chord diagram on chalkboard
    // -------------------------------------------------------------
    case 'shorter_tunnel':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'point', 'fake'],
          [W('shorter_tunnel', 'tunnel'), 'point', 'smug'],
          [W('shorter_tunnel', 'faster.'), 'talk', 'smirk'],
        ]),
        pointUp: true,
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 26. IT'S NOT: Comic head shake with chalk
    // -------------------------------------------------------------
    case 'its_not':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'cross', 'shock'],
          [W('its_not', 'not.'), 'shrug', 'smirk'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 27. NEXT TOWN: Subway platform timetable
    // -------------------------------------------------------------
    case 'next_town':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'present', 'surprised'],
          [W('next_town', 'forty'), 'point', 'proud'],
          [W('next_town', 'too.'), 'talk', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 28. TUNNEL FLAT: Demonstrating shallow angle
    // -------------------------------------------------------------
    case 'tunnel_flat':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'talk', 'neutral'],
          [W('tunnel_flat', 'flat,'), 'present', 'worried'],
          [W('tunnel_flat', 'gravity'), 'point', 'smirk'],
          [W('tunnel_flat', 'it.'), 'talk', 'neutral'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 29. TUNNEL STEEP: Demonstrating steep incline
    // -------------------------------------------------------------
    case 'tunnel_steep':
      P.push({
        who: 'tunnel_hero',
        p: LEFT_ANCHOR,
        ...seq(lf, [
          [0, 'talk', 'smirk'],
          [W('tunnel_steep', 'steep,'), 'present', 'shock'],
          [W('tunnel_steep', 'hard.'), 'point', 'proud'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 30. CANCEL OUT: Balance beam scale demonstration
    // -------------------------------------------------------------
    case 'cancel_out':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'shrug', 'happy'],
          [W('cancel_out', 'cancel'), 'point', 'grin'],
          [W('cancel_out', 'out.'), 'talk', 'proud'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 31. SAME TIME: Final rule declaration
    // -------------------------------------------------------------
    case 'same_time':
      P.push({
        who: 'tunnel_hero',
        p: CENTER_ANCHOR,
        ...seq(lf, [
          [0, 'point', 'smug'],
          [W('same_time', 'every'), 'present', 'proud'],
          [W('same_time', 'time.'), 'talk', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 32. TRAFFIC JAM: Commuter in gridlock at sunset
    // -------------------------------------------------------------
    case 'traffic_jam':
      P.push({
        who: 'driver_hero',
        p: [0.0, 0.0, 7.35],
        sit: true,
        inCar: true,
        ...seq(lf, [
          [0, 'drive', 'tired'],
          [W('traffic_jam', 'traffic'), 'drive', 'rage'],
          [W('traffic_jam', 'remember.'), 'talk', 'angry'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    // -------------------------------------------------------------
    // 33. FORTY MINUTES: Looking past traffic toward planet core sign
    // -------------------------------------------------------------
    case 'forty_minutes':
      P.push({
        who: 'driver_hero',
        p: [0.0, 0.0, 7.35],
        sit: true,
        inCar: true,
        ...seq(lf, [
          [0, 'talk', 'smug'],
          [W('forty_minutes', 'forty'), 'drive', 'proud'],
          [W('forty_minutes', 'away.'), 'drive', 'grin'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;
  }

  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: f,
    nStoryCars: 0,
  };
}
