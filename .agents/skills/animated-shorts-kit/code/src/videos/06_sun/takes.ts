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
  // Exact 3D world anchors matched to 06_sun/set.tsx geometry (all primary props within |X| <= 1.6)
  poof_sun: [[0.0, 2.75, 7.60], [0.85, 0.85, 0.40]],
  ocean_sparkles: [[0.0, 0.20, 2.50], [1.50, 0.50, 1.50]],
  cosmic_space: [[0.05, 1.25, 7.00], [1.20, 0.82, 0.85]],
  earth_globe: [[-0.08, 1.02, 6.80], [0.55, 0.55, 0.55]],
  earth_shoot_track: [[0.22, 1.08, 7.15], [0.85, 0.65, 0.65]],
  moon_focal: [[0.25, 1.15, 7.20], [0.82, 0.48, 0.55]],
  frozen_pond: [[0.25, 0.04, 6.95], [0.65, 0.25, 0.65]],
  thermometer: [[0.38, 0.92, 7.10], [0.35, 0.50, 0.25]],
  ocean_surface_ice: [[0.0, 2.15, 7.35], [1.15, 0.50, 0.85]],
  ocean_ice_blanket: [[0.0, 1.35, 7.30], [1.15, 1.10, 0.85]],
  hydrothermal_vent: [[0.05, 0.78, 7.28], [0.92, 0.75, 0.80]],
  vent_microbes: [[0.18, 0.86, 7.22], [0.72, 0.56, 0.48]],
  pocket_watch: [[0.32, 0.60, 7.36], [0.24, 0.24, 0.16]],
};

export const TAKES: Take[] = [
  // 1. Hook: If the Sun vanished right now, you'd keep tanning for eight minutes (0.000s)
  {
    name: 'hook_tan',
    why: 'establish relaxed beach lounger front-right, push in across tanning and punch in on eight minutes',
    keys: [
      K(R.hook_tan, 'youngman', 'MS', 18, 7, 46, {arc: -6, push: 1.06, ease: 'io'}),
      K(T('hook_tan', 'right'), 'youngman', 'MCU', 8, 4, 41, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -4,
        push: 1.08,
        ease: 'io',
      }),
      K(T('hook_tan', 'eight'), 'youngman', 'CU', 0, 2, 36, {
        move: 'dolly',
        lead: 0.50,
        dur: 0.80,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 2. Imagine you're lying on a beach, and the Sun just disappears (2.543s)
  {
    name: 'beach_imagine',
    why: 'contrasting high-left wide beach vista over towel and umbrella, descending onto beach lounger as Sun disappears',
    keys: [
      K(R.beach_imagine, 'youngman', 'WS', -28, 20, 48, {arc: 8, push: 1.06, ease: 'io'}),
      K(T('beach_imagine', 'beach,'), 'youngman', 'MS', -18, 12, 44, {
        move: 'arc',
        lead: 0.45,
        dur: 0.85,
        arc: 6,
        push: 1.06,
        ease: 'io',
      }),
      K(T('beach_imagine', 'disappears.'), 'youngman', 'MCU', -8, 4, 39, {
        move: 'dolly',
        lead: 0.40,
        dur: 0.80,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 3. Poof. Gone. (5.079s)
  {
    name: 'poof_gone',
    why: 'cosmic snap to vanishing Sun locus and comic POOF! cloud, deadpan punch-in on Gone',
    keys: [
      K(R.poof_gone, 'prop:poof_sun', 'MS', -10, 5, 46, {arc: 6, push: 1.06, ease: 'io'}),
      K(T('poof_gone', 'Gone.'), 'prop:poof_sun', 'CU', 2, 2, 36, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.78,
        push: 1.16,
        ease: 'io',
      }),
    ],
  },

  // 4. And you don't notice (6.807s)
  {
    name: 'dont_notice',
    why: 'whip back to beach lounger from steep right profile, oblivious and winking into camera',
    keys: [
      K(R.dont_notice, 'youngman', 'MCU', 24, 6, 44, {arc: -6, push: 1.05, ease: 'io'}),
      K(T('dont_notice', 'notice.'), 'youngman', 'CU', 8, 3, 37, {
        move: 'arc',
        lead: 0.38,
        dur: 0.75,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 5. The sky stays bright (7.793s)
  {
    name: 'sky_bright',
    why: 'low worm-eye tilt upward (negative elevation) past beach lounger and palm canopy into bright golden sky',
    keys: [
      K(R.sky_bright, 'youngman', 'MS', -16, -6, 48, {arc: 6, crane: -4, push: 1.06, ease: 'io'}),
      K(T('sky_bright', 'bright.'), 'youngman', 'MCU', -4, -12, 42, {
        move: 'arc',
        lead: 0.42,
        dur: 0.75,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 6. The sea sparkles (8.830s)
  {
    name: 'sea_sparkles',
    why: 'over-shoulder beach angle looking out over shimmering turquoise ocean waves and distant dunes',
    keys: [
      K(R.sea_sparkles, ['youngman', 'prop:ocean_sparkles'], 'MS', 4, 10, 48, {
        arc: -4,
        push: 1.04,
        ease: 'io',
      }),
      K(T('sea_sparkles', 'sparkles.'), ['youngman', 'prop:ocean_sparkles'], 'MS', -2, 7, 44, {
        move: 'arc',
        lead: 0.30,
        dur: 0.75,
        push: 1.06,
        ease: 'io',
      }),
    ],
  },

  // 7. Sunscreen guy two umbrellas down (9.851s)
  {
    name: 'sunscreen_guy',
    why: 'peek under striped umbrella onto yellow towel neighbor dabbing white sunscreen on nose',
    keys: [
      K(R.sunscreen_guy, 'arms:man', 'MS', -18, 6, 46, {arc: 8, push: 1.05, ease: 'io'}),
      K(T('sunscreen_guy', 'sunscreen,'), 'arms:man', 'MCU', -8, 4, 42, {
        move: 'arc',
        lead: 0.50,
        dur: 0.85,
        arc: 6,
        push: 1.06,
        ease: 'io',
      }),
      K(T('sunscreen_guy', 'there.'), 'man', 'CU', 0, 2, 35, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.78,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 8. Sunlight takes eight minutes and twenty seconds to reach Earth (13.181s)
  {
    name: 'sunlight_speed',
    why: 'astronomer alongside Earth in cosmos explaining 8m20s light transit before pushing onto Earth',
    keys: [
      K(R.sunlight_speed, ['goldman', 'prop:earth_globe'], 'MS', 4, 8, 50, {
        arc: -6,
        push: 1.03,
        ease: 'io',
      }),
      K(T('sunlight_speed', 'eight'), ['goldman', 'prop:earth_globe'], 'MCU', 0, 5, 45, {
        move: 'arc',
        lead: 0.40,
        dur: 0.85,
        push: 1.04,
        ease: 'io',
      }),
      K(T('sunlight_speed', 'Earth.'), 'goldman', 'MCU', -2, 3, 41, {
        move: 'dolly',
        lead: 0.65,
        dur: 0.90,
        push: 1.06,
        ease: 'io',
      }),
    ],
  },

  // 9. So everything you're seeing right now left the Sun eight minutes ago (15.878s)
  {
    name: 'eight_mins_ago',
    why: 'opposite high orbital arc gliding onto rotating Earth globe bathed in incoming sunlight',
    keys: [
      K(R.eight_mins_ago, 'prop:earth_globe', 'MS', -26, 16, 46, {
        arc: 10,
        crane: -4,
        push: 1.06,
        ease: 'io',
      }),
      K(T('eight_mins_ago', 'eight'), 'prop:earth_globe', 'CU', -6, 4, 36, {
        move: 'arc',
        lead: 0.65,
        dur: 0.95,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 10. But here's the weird part (18.198s)
  {
    name: 'weird_part',
    why: 'astronomer foreground conspiratorial MCU-to-CU lean in with deep cosmos behind',
    keys: [
      K(R.weird_part, 'goldman', 'MCU', 14, 3, 42, {arc: -6, push: 1.06, ease: 'io'}),
      K(T('weird_part', 'part.'), 'goldman', 'CU', 0, 1, 35, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.72,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 11. Gravity travels at the same speed (19.354s)
  {
    name: 'gravity_speed',
    why: 'astronomer pointing across empty solar locus and orbit trace as gravity ripples outward',
    keys: [
      K(R.gravity_speed, ['goldman', 'prop:cosmic_space'], 'MS', -10, 4, 46, {
        arc: 6,
        crane: 2,
        push: 1.04,
        ease: 'io',
      }),
      K(T('gravity_speed', 'speed.'), ['goldman', 'prop:cosmic_space'], 'MCU', 2, 6, 42, {
        move: 'arc',
        lead: 0.70,
        dur: 0.90,
        push: 1.06,
        ease: 'io',
      }),
    ],
  },

  // 12. So the Earth keeps going around the spot where the Sun used to be, like nothing happened (20.983s)
  {
    name: 'empty_orbit',
    why: 'high orbital crane looking steeply across orbital track around the vanished Sun locus and circling Earth',
    keys: [
      K(R.empty_orbit, 'prop:cosmic_space', 'WS', -16, 26, 48, {
        arc: 10,
        crane: -4,
        push: 1.05,
        ease: 'io',
      }),
      K(T('empty_orbit', 'spot'), 'prop:cosmic_space', 'MS', -2, 18, 44, {
        move: 'arc',
        lead: 0.60,
        dur: 1.10,
        push: 1.06,
        ease: 'io',
      }),
      K(T('empty_orbit', 'happened.'), 'prop:cosmic_space', 'MS', 8, 12, 42, {
        move: 'dolly',
        lead: 0.65,
        dur: 1.00,
        push: 1.06,
        ease: 'io',
      }),
    ],
  },

  // 13. For eight whole minutes, the entire planet is enjoying a Sun that's already gone (24.164s)
  {
    name: 'planet_enjoying',
    why: 'astronomer beside sunlit Earth globe before pushing tight on punchline gone',
    keys: [
      K(R.planet_enjoying, ['goldman', 'prop:earth_globe'], 'MS', 20, 6, 46, {
        arc: -8,
        push: 1.06,
        ease: 'io',
      }),
      K(T('planet_enjoying', 'enjoying'), ['goldman', 'prop:earth_globe'], 'MCU', 6, 4, 42, {
        move: 'arc',
        lead: 0.65,
        dur: 0.90,
        push: 1.08,
        ease: 'io',
      }),
      K(T('planet_enjoying', 'gone.'), 'goldman', 'MCU', -4, 2, 37, {
        move: 'dolly',
        lead: 0.72,
        dur: 0.94,
        push: 1.06,
        ease: 'io',
      }),
    ],
  },

  // 14. Then two things happen at once (27.266s)
  {
    name: 'two_things',
    why: 'back on beach with astronomer holding up finger in tense countdown push-in before instant blackout',
    keys: [
      K(R.two_things, 'goldman', 'MCU', -6, 5, 46, {arc: 6, push: 1.03, ease: 'io'}),
      K(T('two_things', 'once.'), 'goldman', 'MCU', 0, 3, 43, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.75,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 15. The light cuts out (28.676s)
  {
    name: 'light_cuts',
    why: 'instant pitch-black beach flash cut, tight shock push-in on startled beach lounger',
    keys: [
      K(R.light_cuts, 'youngman', 'MS', 10, 8, 48, {arc: -6, push: 1.04, ease: 'io'}),
      K(T('light_cuts', 'out.'), 'youngman', 'MCU', 0, 4, 38, {
        move: 'dolly',
        lead: 0.52,
        dur: 0.72,
        push: 1.08,
        ease: 'io',
      }),
    ],
  },

  // 16. And the Earth lets go (29.606s)
  {
    name: 'earth_lets_go',
    why: 'orbital ring vanishes in space as Earth breaks free from its circular path',
    keys: [
      K(R.earth_lets_go, 'prop:earth_globe', 'MS', -22, 10, 46, {arc: 10, push: 1.06, ease: 'io'}),
      K(T('earth_lets_go', 'go.'), 'prop:earth_globe', 'CU', 4, 4, 37, {
        move: 'arc',
        lead: 0.65,
        dur: 0.80,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 17. No sunset (30.709s)
  {
    name: 'no_sunset',
    why: 'low eerie blackout beach angle looking slightly upward past palm silhouettes as sunbather searches empty sky',
    keys: [
      K(R.no_sunset, 'youngman', 'MS', -24, -4, 46, {arc: 8, push: 1.05, ease: 'io'}),
      K(T('no_sunset', 'sunset.'), 'youngman', 'MCU', -10, -8, 40, {
        move: 'arc',
        lead: 0.10,
        dur: 0.72,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 18. Just total darkness (31.610s)
  {
    name: 'total_darkness',
    why: 'contrasting front-right tight shot on sunscreen guy fumbling blindly in pitch-black beach',
    keys: [
      K(R.total_darkness, 'man', 'MCU', 14, 6, 46, {arc: -6, push: 1.03, ease: 'io'}),
      K(T('total_darkness', 'darkness.'), 'man', 'MCU', 2, 3, 40, {
        move: 'arc',
        lead: 0.42,
        dur: 0.82,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 19. The Moon goes black too, because it only shines by reflecting the Sun (32.747s)
  {
    name: 'moon_black',
    why: 'sweeping orbital focus framing pitch-black Moon circling silent Earth',
    keys: [
      K(R.moon_black, 'prop:moon_focal', 'MS', 22, 16, 46, {arc: -12, push: 1.06, ease: 'io'}),
      K(T('moon_black', 'reflecting'), 'prop:moon_focal', 'CU', -6, 6, 37, {
        move: 'arc',
        lead: 0.70,
        dur: 1.05,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 20. Only the stars are left (35.609s)
  {
    name: 'stars_left',
    why: 'serene cosmic drift gliding into dark star-dusted void where sunlight vanished',
    keys: [
      K(R.stars_left, 'prop:cosmic_space', 'MS', -18, -4, 46, {
        arc: 8,
        crane: 4,
        push: 1.06,
        ease: 'io',
      }),
      K(T('stars_left', 'left.'), 'prop:cosmic_space', 'MCU', 0, 4, 40, {
        move: 'dolly',
        lead: 0.72,
        dur: 0.85,
        push: 1.12,
        ease: 'io',
      }),
    ],
  },

  // 21. And the Earth shoots off in a straight line at 30 km/s, like a ball when you let go of the string (36.871s)
  {
    name: 'earth_shoots',
    why: 'smooth diagonal cosmic chase looking down the straight launch vector as Earth rockets away into space',
    keys: [
      K(R.earth_shoots, ['prop:cosmic_space', 'prop:earth_globe'], 'MS', -10, 8, 48, {arc: 4, push: 1.04, ease: 'io'}),
      K(T('earth_shoots', 'thirty'), 'prop:earth_shoot_track', 'MS', -16, 6, 44, {
        move: 'arc',
        lead: 0.70,
        dur: 1.15,
        push: 1.06,
        ease: 'io',
      }),
      K(T('earth_shoots', 'string.'), 'prop:earth_shoot_track', 'MS', -10, 4, 40, {
        move: 'dolly',
        lead: 0.90,
        dur: 1.15,
        push: 1.08,
        ease: 'io',
      }),
    ],
  },

  // 22. Within a week, the average temperature is below freezing (41.046s)
  {
    name: 'week_freezing',
    why: 'frosted beach with icicle palms and freezing surf behind shivering beach lounger',
    keys: [
      K(R.week_freezing, 'youngman', 'MS', -18, 8, 46, {arc: 8, push: 1.05, ease: 'io'}),
      K(T('week_freezing', 'average'), 'youngman', 'MCU', -8, 5, 41, {
        move: 'arc',
        lead: 0.45,
        dur: 0.82,
        push: 1.05,
        ease: 'io',
      }),
      K(T('week_freezing', 'freezing.'), 'youngman', 'MCU', 0, 4, 40, {
        move: 'dolly',
        lead: 0.62,
        dur: 0.90,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 23. Small ponds freeze solid in days (43.438s)
  {
    name: 'ponds_freeze',
    why: 'steep overhead macro tilt down onto solid-frozen pond and comical wide-eyed fish trapped under ice',
    keys: [
      K(R.ponds_freeze, 'prop:frozen_pond', 'MS', 14, 32, 46, {
        arc: -8,
        crane: 6,
        push: 1.06,
        ease: 'io',
      }),
      K(T('ponds_freeze', 'days.'), 'prop:frozen_pond', 'CU', 0, 40, 38, {
        move: 'dolly',
        lead: 0.65,
        dur: 0.85,
        push: 1.10,
        ease: 'io',
      }),
    ],
  },

  // 24. By the end of the first year, it's around minus seventy-three Celsius (45.056s)
  {
    name: 'year_seventy_three',
    why: 'deep arctic snow wasteland framing shivering oldman alongside plummeted red thermometer bulb',
    keys: [
      K(R.year_seventy_three, ['arms:oldman', 'prop:thermometer'], 'MS', -8, 8, 46, {
        arc: 6,
        push: 1.04,
        ease: 'io',
      }),
      K(T('year_seventy_three', 'around'), ['arms:oldman', 'prop:thermometer'], 'MCU', -2, 5, 44, {
        move: 'arc',
        lead: 0.55,
        dur: 0.85,
        push: 1.02,
        ease: 'io',
      }),
      K(T('year_seventy_three', 'Celsius.'), ['arms:oldman', 'prop:thermometer'], 'MCU', 0, 4, 44, {
        move: 'dolly',
        lead: 0.45,
        dur: 0.80,
        push: 1.01,
        ease: 'io',
      }),
    ],
  },

  // 25. But the oceans? (47.848s)
  {
    name: 'oceans_question',
    why: 'plunge beneath the sea looking upward toward the frozen ocean surface crust',
    keys: [
      K(R.oceans_question, 'prop:ocean_surface_ice', 'MS', 16, -8, 46, {
        arc: -6,
        push: 1.06,
        ease: 'io',
      }),
      K(T('oceans_question', 'oceans?'), 'prop:ocean_surface_ice', 'MCU', 4, -14, 40, {
        move: 'arc',
        lead: 0.25,
        dur: 0.70,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 26. Only the surface freezes, and that ice works like a blanket, keeping the deep water liquid for hundreds of thousands of years (48.742s)
  {
    name: 'ice_blanket',
    why: 'deep ocean cutaway craning from floating ice blanket overhead down into dark liquid abyss around seafloor vents',
    keys: [
      K(R.ice_blanket, 'prop:ocean_ice_blanket', 'WS', -18, 10, 48, {
        arc: 8,
        crane: -4,
        push: 1.06,
        ease: 'io',
      }),
      K(T('ice_blanket', 'blanket,'), 'prop:ocean_ice_blanket', 'MS', -6, 4, 43, {
        move: 'arc',
        lead: 0.85,
        dur: 1.35,
        push: 1.08,
        ease: 'io',
      }),
      K(T('ice_blanket', 'years.'), 'prop:hydrothermal_vent', 'MCU', 6, 2, 38, {
        move: 'dolly',
        lead: 1.15,
        dur: 1.15,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 27. And bacteria around deep-sea vents don't need the Sun at all (53.585s)
  {
    name: 'vent_bacteria',
    why: 'front-side seafloor macro view framing glowing hydrothermal vents and party-hat microbes dancing in warm bubbles',
    keys: [
      K(R.vent_bacteria, 'prop:vent_microbes', 'MS', 20, 5, 44, {arc: -10, push: 1.06, ease: 'io'}),
      K(T('vent_bacteria', 'all.'), 'prop:vent_microbes', 'CU', 0, 1, 36, {
        move: 'dolly',
        lead: 0.85,
        dur: 0.95,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 28. So be honest (56.034s)
  {
    name: 'be_honest',
    why: 'flash back into bright morning beach daylight as lounger turns smugly into camera',
    keys: [
      K(R.be_honest, 'youngman', 'MCU', -14, 5, 44, {arc: 6, push: 1.06, ease: 'io'}),
      K(T('be_honest', 'honest.'), 'youngman', 'CU', 0, 2, 37, {
        move: 'dolly',
        lead: 0.21,
        dur: 0.65,
        push: 1.14,
        ease: 'io',
      }),
    ],
  },

  // 29. What would you do with your eight minutes? (56.912s)
  {
    name: 'eight_minutes_choice',
    why: 'tight two-subject ending punch-in framing smiling lounger pointing at ticking 07:58 brass pocket watch',
    keys: [
      K(R.eight_minutes_choice, ['arms:youngman', 'prop:pocket_watch'], 'MCU', 4, 5, 44, {
        arc: -4,
        push: 1.02,
        ease: 'io',
      }),
      K(T('eight_minutes_choice', 'minutes?'), ['arms:youngman', 'prop:pocket_watch'], 'MCU', 2, 3, 43, {
        move: 'dolly',
        lead: 0.68,
        dur: 0.88,
        push: 1.01,
        occOK: true,
        ease: 'io',
      }),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.poof_gone, a: 0.06, z: 0.035},          // Cosmic vanishing poof pop
  {t: R.light_cuts, a: 0.08, z: 0.045},         // Sudden blackout thud
  {t: R.earth_lets_go, a: 0.07, z: 0.04},       // Orbital tether snap
  {t: R.earth_shoots, a: 0.06, z: 0.035},       // Slingshot acceleration impulse
  {t: R.year_seventy_three + 1.15, a: 0.05, z: 0.03}, // Deep freeze snap on -73C
];

export const WHIPS: Whip[] = [
  {t: R.poof_gone, s: 1},          // Beach -> Cosmic poof
  {t: R.dont_notice, s: -1},       // Cosmic poof -> Oblivious beach
  {t: R.sunscreen_guy, s: 1},      // Sea -> Sunscreen neighbor
  {t: R.sunlight_speed, s: 1},     // Beach -> Cosmic explainer
  {t: R.weird_part, s: -1},        // Earth -> Astronomer lean-in
  {t: R.two_things, s: 1},         // Cosmic -> Beach countdown
  {t: R.earth_lets_go, s: 1},      // Blackout beach -> Orbit break
  {t: R.total_darkness, s: -1},    // No sunset -> Sunscreen guy in black
  {t: R.moon_black, s: 1},         // Darkness -> Blacked-out Moon
  {t: R.earth_shoots, s: 1},       // Stars -> Runaway Earth rush
  {t: R.week_freezing, s: -1},     // Deep space -> Frozen beach
  {t: R.ponds_freeze, s: 1},       // Shivering -> Cracked frozen pond
  {t: R.year_seventy_three, s: -1},// Frozen pond -> -73C wasteland
  {t: R.oceans_question, s: 1},    // Snow wasteland -> Beneath sea ice
  {t: R.be_honest, s: -1},         // Deep sea vents -> Sunny beach return
];

export const FLASHES: Flash[] = [
  {t: R.poof_gone, a: 0.55},       // Sun vanishes flash
  {t: R.sunlight_speed, a: 0.45},  // Beach -> Cosmic jump flash
  {t: R.light_cuts, a: 0.90},      // Blackout smash flash
  {t: R.earth_lets_go, a: 0.50},   // Orbit snap flash
  {t: R.earth_shoots, a: 0.45},    // Slingshot launch flash
  {t: R.week_freezing, a: 0.50},   // Frost freeze flash
  {t: R.oceans_question, a: 0.55}, // Ice surface plunge flash
  {t: R.be_honest, a: 0.75},       // Bright sunny return flash
];
