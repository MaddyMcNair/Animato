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

export const PROPS: Props = {
  obs_globe: [[0.42, 1.35, 7.15], [0.35, 0.35, 0.35]],
  drill_rig: [[0.45, 1.6, 7.2], [0.5, 1.6, 0.5]],
  holo_plinth: [[0.28, 1.25, 7.2], [0.55, 0.65, 0.35]],
  vacuum_ducts: [[-0.45, 1.2, 7.1], [0.4, 1.2, 0.4]],
  console_switch: [[0.0, 0.9, 7.0], [0.6, 0.5, 0.3]],
  launch_hatch: [[0.0, 0.05, 7.3], [0.7, 0.2, 0.7]],
  crust_shaft: [[0.0, 1.2, 7.3], [1.1, 2.0, 1.1]],
  mantle_shaft: [[0.0, 1.2, 7.3], [1.2, 2.0, 1.2]],
  speedo_hud: [[0.0, 1.2, 7.3], [0.8, 0.5, 0.5]],
  mach_cone: [[0.0, 1.0, 7.3], [0.8, 1.0, 0.8]],
  crystal_core: [[0.0, 1.2, 7.3], [1.0, 1.2, 1.0]],
  exit_rim: [[0.0, 0.25, 7.3], [0.7, 0.3, 0.7]],
  ocean_buoy: [[0.75, 0.05, 7.35], [0.8, 0.8, 0.8]],
  shark_fin: [[0.35, 0.02, 7.8], [0.35, 0.35, 0.35]],
  chalkboard: [[-0.1, 1.45, 7.0], [1.1, 0.7, 0.1]],
  traffic_cars: [[0.0, 0.5, 7.2], [0.7, 0.5, 1.2]],
  core_billboard: [[0.0, 1.95, 5.4], [2.4, 1.05, 0.2]],
  macro_earth: [[0.0, 0.45, 7.3], [1.3, 1.55, 0.5]],
};

export const TAKES: Take[] = [
  // 1. SCENE 1: CROSS PLANET (0.000s)
  {
    name: 'cross_planet',
    why: 'establish observation deck and countdown globe, push in on premise',
    keys: [
      K(R.cross_planet, 'tunnel_hero', 'MS', -8, 6, 44, {push: 1.06, ease: 'io'}),
      K(T('cross_planet', 'minutes,'), 'tunnel_hero', 'MCU', 0, 4, 38, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.6,
        push: 1.15,
      }),
    ],
  },

  // 2. SCENE 2: DIG HOLE (3.758s)
  {
    name: 'dig_hole',
    why: 'low angle looking up from edge of borehole',
    keys: [
      K(R.dig_hole, 'tunnel_hero', 'MS', 12, 4, 42, {push: 1.06, ease: 'io'}),
      K(T('dig_hole', 'Earth.'), 'tunnel_hero', 'MCU', 4, 2, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 3. SCENE 3: TWELVE THOUSAND (6.723s)
  {
    name: 'twelve_thousand',
    why: 'punch-in on 12,742 km holographic cross section',
    keys: [
      K(R.twelve_thousand, ['tunnel_hero', 'prop:holo_plinth'], 'MS', -4, 6, 44, {push: 1.05}),
      K(T('twelve_thousand', 'kilometers.'), ['tunnel_hero', 'prop:holo_plinth'], 'MCU', 0, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.15,
      }),
    ],
  },

  // 4. SCENE 4: IGNORE MOLTEN (8.605s)
  {
    name: 'ignore_molten',
    why: 'dynamic side angle beside vacuum duct and glowing magma vent',
    keys: [
      K(R.ignore_molten, 'tunnel_hero', 'MS', 14, 6, 42, {push: 1.06}),
      K(T('ignore_molten', 'air.'), 'tunnel_hero', 'MCU', 6, 4, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 5. SCENE 5: BEING NICE (12.030s)
  {
    name: 'being_nice',
    why: 'tight MCU comic punch-in on character wink',
    keys: [
      K(R.being_nice, 'tunnel_hero', 'MCU', 0, 4, 38, {push: 1.08}),
      K(T('being_nice', 'nice.'), 'tunnel_hero', 'CU', 0, 2, 34, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.25,
      }),
    ],
  },

  // 6. SCENE 6: JUMP IN (13.383s)
  {
    name: 'jump_in',
    why: 'downward tilt tracking leap into the vertical shaft',
    keys: [
      K(R.jump_in, 'tunnel_hero', 'MS', 0, 10, 46, {push: 1.02, sy: -0.13}),
      K(T('jump_in', 'in.'), 'tunnel_hero', 'MCU', 0, 18, 42, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.12,
      }),
    ],
  },

  // 7. SCENE 7: JUST FALL (14.791s)
  {
    name: 'just_fall',
    why: 'vertically moving camera following skydive descent through upper crust',
    keys: [
      K(R.just_fall, 'tunnel_hero', 'MS', -8, 8, 42, {push: 1.06}),
      K(T('just_fall', 'fall.'), 'tunnel_hero', 'MCU', -2, 4, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.65,
        push: 1.15,
      }),
    ],
  },

  // 8. SCENE 8: GO FASTER (16.000s)
  {
    name: 'go_faster',
    why: 'macro view of planet Earth as transit capsule accelerates through sliced crust into mantle',
    keys: [
      K(R.go_faster, 'prop:macro_earth', 'FS', 0, 8, 46, {push: 1.08, ease: 'io'}),
      K(T('go_faster', 'faster.'), 'prop:macro_earth', 'FS', 0, 6, 44, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 9. SCENE 9: TWENTY MINUTES (18.959s)
  {
    name: 'twenty_minutes',
    why: 'high-angle push-down through 28,000 km/h HUD ring',
    keys: [
      K(R.twenty_minutes, 'tunnel_hero', 'MS', 0, 12, 44, {push: 1.08}),
      K(T('twenty_minutes', 'hour.'), 'tunnel_hero', 'MCU', 0, 8, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.2,
      }),
    ],
  },

  // 10. SCENE 10: MACH 23 (22.792s)
  {
    name: 'mach_23',
    why: 'dramatic tight MCU punch-in on sonic shockwave cone',
    keys: [
      K(R.mach_23, 'tunnel_hero', 'MCU', -4, 6, 40, {push: 1.08}),
      K(T('mach_23', 'sound.'), 'tunnel_hero', 'CU', 0, 4, 34, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.25,
        ecu: true,
      }),
    ],
  },

  // 11. SCENE 11: NOT IN ROCKET (25.199s)
  {
    name: 'not_in_rocket',
    why: 'wide vertical shaft showing pure jumpsuit freefall beside empty space',
    keys: [
      K(R.not_in_rocket, 'tunnel_hero', 'MS', 10, 6, 44, {push: 1.06}),
      K(T('not_in_rocket', 'rocket.'), 'tunnel_hero', 'MCU', 4, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.6,
        push: 1.18,
      }),
    ],
  },

  // 12. SCENE 12: PASS CENTER (26.973s)
  {
    name: 'pass_center',
    why: 'majestic orbiting arc around glowing crystalline core and gravity flip',
    keys: [
      K(R.pass_center, 'tunnel_hero', 'MS', -14, 8, 44, {push: 1.06}),
      K(T('pass_center', 'back.'), 'tunnel_hero', 'MCU', 4, 4, 38, {
        move: 'arc',
        lead: 0.45,
        dur: 0.9,
        push: 1.15,
      }),
    ],
  },

  // 13. SCENE 13: SLOW DOWN (28.907s)
  {
    name: 'slow_down',
    why: 'macro view of planet Earth as transit capsule enters southern hemisphere braking phase',
    keys: [
      K(R.slow_down, 'prop:macro_earth', 'FS', 0, 8, 46, {push: 1.06, ease: 'io'}),
      K(T('slow_down', 'down.'), 'prop:macro_earth', 'FS', 0, 6, 44, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.12,
      }),
    ],
  },

  // 14. SCENE 14: AND DOWN (30.138s)
  {
    name: 'and_down',
    why: 'tighter push-in on southern borehole exit as capsule decelerates toward surface',
    keys: [
      K(R.and_down, 'prop:macro_earth', 'FS', 0, 8, 44, {push: 1.06}),
      K(T('and_down', 'down.'), 'prop:macro_earth', 'FS', 0, 6, 42, {
        move: 'pullpush',
        lead: 0.2,
        dur: 0.45,
        push: 1.15,
      }),
    ],
  },

  // 15. SCENE 15: REACH OTHER SIDE (33.027s)
  {
    name: 'reach_other_side',
    why: 'cresting the exit rim at daylight',
    keys: [
      K(R.reach_other_side, 'tunnel_hero', 'MS', -8, 6, 42, {push: 1.06}),
      K(T('reach_other_side', 'stop.'), 'tunnel_hero', 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.7,
        push: 1.22,
      }),
    ],
  },

  // 16. SCENE 16: ZERO SPEED (35.712s)
  {
    name: 'zero_speed',
    why: 'freeze-frame style MCU punch-in on motionless zero-g levitation',
    keys: [
      K(R.zero_speed, 'tunnel_hero', 'MCU', 0, 4, 38, {push: 1.08}),
      K(T('zero_speed', 'speed.'), 'tunnel_hero', 'CU', 0, 2, 32, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.28,
      }),
    ],
  },

  // 17. SCENE 17: HOVER SECOND (38.444s)
  {
    name: 'hover_second',
    why: 'dramatic tilt down tracking character slipping backward into abyss',
    keys: [
      K(R.hover_second, 'tunnel_hero', 'MS', 0, 10, 46, {push: 1.02, sy: -0.13}),
      K(T('hover_second', 'in.'), 'tunnel_hero', 'MCU', 0, 14, 40, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.12,
      }),
    ],
  },

  // 18. SCENE 18: GRAB EDGE (41.922s)
  {
    name: 'grab_edge',
    why: 'dynamic high angle showing hands lunging for safety rung',
    keys: [
      K(R.grab_edge, 'tunnel_hero', 'MS', 0, 20, 42, {push: 1.1}),
      K(T('grab_edge', 'edge.'), 'tunnel_hero', 'MCU', 0, 24, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.55,
        push: 1.25,
      }),
    ],
  },

  // 19. SCENE 19: FAST (43.483s)
  {
    name: 'fast',
    why: 'extreme ECU punch-in on white-knuckle grip (+45% zoom)',
    keys: [
      K(R.fast, 'tunnel_hero', 'CU', 0, 10, 36, {push: 1.12}),
      K(T('fast', 'Fast.'), 'tunnel_hero', 'ECU', 0, 8, 30, {
        move: 'pullpush',
        lead: 0.15,
        dur: 0.35,
        push: 1.4,
        ecu: true,
      }),
    ],
  },

  // 20. SCENE 20: DO AGAIN (44.489s)
  {
    name: 'do_again',
    why: 'bird-eye camera showing bottomless drop beneath character boots',
    keys: [
      K(R.do_again, 'tunnel_hero', 'MS', 0, 32, 44, {push: 1.08}),
      K(T('do_again', 'again.'), 'tunnel_hero', 'MCU', 0, 28, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.2,
      }),
    ],
  },

  // 21. SCENE 21: FOREVER (46.554s)
  {
    name: 'forever',
    why: 'comic punch-in on exhausted relief',
    keys: [
      K(R.forever, 'tunnel_hero', 'MCU', 0, 6, 38, {push: 1.1}),
      K(T('forever', 'Forever.'), 'tunnel_hero', 'CU', 0, 4, 32, {
        move: 'pullpush',
        lead: 0.2,
        dur: 0.45,
        push: 1.3,
      }),
    ],
  },

  // 22. SCENE 22: PACIFIC OCEAN (47.536s)
  {
    name: 'pacific_ocean',
    why: 'wide panoramic push-in over turquoise ocean toward isolated buoy',
    keys: [
      K(R.pacific_ocean, 'swimmer_hero', 'MS', 0, 8, 44, {push: 1.04}),
      K(T('pacific_ocean', 'Ocean.'), 'swimmer_hero', 'MS', 0, 6, 42, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.1,
      }),
    ],
  },

  // 23. SCENE 23: ENJOY SWIM (51.385s)
  {
    name: 'enjoy_swim',
    why: 'comic MCU on swimmer waving with circling shark fin behind',
    keys: [
      K(R.enjoy_swim, 'swimmer_hero', 'MS', 6, 6, 42, {push: 1.08}),
      K(T('enjoy_swim', 'swim.'), 'swimmer_hero', 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.55,
        push: 1.25,
      }),
    ],
  },

  // 24. SCENE 24: WEIRD PART (52.853s)
  {
    name: 'weird_part',
    why: 'warm oak physics lecture hall, intriguing premise',
    keys: [
      K(R.weird_part, 'tunnel_hero', 'MS', -8, 6, 42, {push: 1.06}),
      K(T('weird_part', 'part.'), 'tunnel_hero', 'MCU', -2, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.6,
        push: 1.15,
      }),
    ],
  },

  // 25. SCENE 25: SHORTER TUNNEL (54.612s)
  {
    name: 'shorter_tunnel',
    why: 'push-in on chalkboard chord tunnel diagram',
    keys: [
      K(R.shorter_tunnel, ['tunnel_hero', 'prop:chalkboard'], 'MS', -4, 6, 44, {push: 1.05}),
      K(T('shorter_tunnel', 'faster.'), ['tunnel_hero', 'prop:chalkboard'], 'MCU', 0, 4, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 26. SCENE 26: IT'S NOT (56.830s)
  {
    name: 'its_not',
    why: 'rapid zoom punch-in (+35%) on direct eye-contact statement',
    keys: [
      K(R.its_not, 'tunnel_hero', 'MCU', 0, 4, 38, {push: 1.12}),
      K(T('its_not', 'not.'), 'tunnel_hero', 'CU', 0, 2, 32, {
        move: 'pullpush',
        lead: 0.15,
        dur: 0.4,
        push: 1.35,
      }),
    ],
  },

  // 27. SCENE 27: NEXT TOWN (57.877s)
  {
    name: 'next_town',
    why: 'subway departure timetable: 42 minutes',
    keys: [
      K(R.next_town, 'tunnel_hero', 'MS', -6, 6, 42, {push: 1.08}),
      K(T('next_town', 'too.'), 'tunnel_hero', 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.2,
      }),
    ],
  },

  // 28. SCENE 28: TUNNEL FLAT (60.847s)
  {
    name: 'tunnel_flat',
    why: 'low tilt on flat incline and tiny gravity vector arrow',
    keys: [
      K(R.tunnel_flat, 'tunnel_hero', 'MS', 10, 4, 42, {push: 1.06}),
      K(T('tunnel_flat', 'it.'), 'tunnel_hero', 'MCU', 4, 2, 38, {
        move: 'arc',
        lead: 0.45,
        dur: 0.85,
        push: 1.15,
      }),
    ],
  },

  // 29. SCENE 29: TUNNEL STEEP (65.350s)
  {
    name: 'tunnel_steep',
    why: 'dynamic tilt following steep 60-degree downward slope',
    keys: [
      K(R.tunnel_steep, 'tunnel_hero', 'MS', -10, 8, 42, {push: 1.08}),
      K(T('tunnel_steep', 'hard.'), 'tunnel_hero', 'MCU', -2, 4, 36, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.7,
        push: 1.22,
      }),
    ],
  },

  // 30. SCENE 30: CANCEL OUT (68.355s)
  {
    name: 'cancel_out',
    why: 'smooth push-in centering the balanced scale beam',
    keys: [
      K(R.cancel_out, 'tunnel_hero', 'MS', 6, 6, 42, {push: 1.08}),
      K(T('cancel_out', 'out.'), 'tunnel_hero', 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.2,
      }),
    ],
  },

  // 31. SCENE 31: SAME TIME (71.100s)
  {
    name: 'same_time',
    why: 'centered MCU on dual synchronized Earth spheres hitting 40:00',
    keys: [
      K(R.same_time, 'tunnel_hero', 'MS', 0, 6, 42, {push: 1.08}),
      K(T('same_time', 'time.'), 'tunnel_hero', 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.6,
        push: 1.2,
      }),
    ],
  },

  // 32. SCENE 32: TRAFFIC JAM (73.052s)
  {
    name: 'traffic_jam',
    why: 'commuter drumming fingers on steering wheel in sunset traffic gridlock',
    keys: [
      K(R.traffic_jam, 'driver_hero', 'MS', -10, 6, 44, {push: 1.08}),
      K(T('traffic_jam', 'remember.'), 'driver_hero', 'MCU', -2, 4, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.2,
      }),
    ],
  },

  // 33. SCENE 33: FORTY MINUTES (76.483s)
  {
    name: 'forty_minutes',
    why: 'majestic framing showing convertible driver and illuminated overhead planet express sign',
    keys: [
      K(R.forty_minutes, ['driver_hero', 'prop:core_billboard'], 'WS', 0, 8, 48, {push: 1.05}),
      K(T('forty_minutes', 'away.'), ['driver_hero', 'prop:core_billboard'], 'FS', 0, 14, 42, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.8,
        push: 1.14,
      }),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
