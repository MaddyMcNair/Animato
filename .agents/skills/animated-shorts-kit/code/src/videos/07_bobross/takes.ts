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
  empty_chair: [[0.0, 0.59, 7.3], [0.42, 0.62, 0.36]],
  barracks_drill: [[0.0, 1.2, 7.5], [1.2, 1.2, 0.8]],
  alarm_beacon: [[-1.2, 2.8, 9.8], [0.3, 0.4, 0.3]],
  bunk_bed: [[0.25, 0.55, 7.05], [0.75, 0.55, 0.38]],
  carpenter_bench: [[0.05, 0.48, 6.95], [0.72, 0.50, 0.32]],
  command_desk: [[0.3, 0.52, 7.4], [1.2, 0.6, 0.65]],
  rank_board: [[-0.35, 1.35, 7.2], [1.1, 0.75, 0.2]],
  calendar_wall: [[-0.45, 1.5, 7.1], [0.55, 0.65, 0.2]],
  alaska_vista: [[0.0, 1.6, 8.5], [2.2, 1.8, 1.5]],
  alexander_easel: [[0.02, 1.05, 7.35], [0.85, 1.2, 0.6]],
  quarters_easel: [[0.30, 0.98, 7.2], [0.85, 1.2, 0.6]],
  mountain_canvas: [[0.30, 0.98, 7.2], [0.76, 0.58, 0.1]],
  art_market_table: [[0.1, 0.58, 7.3], [1.3, 0.6, 0.65]],
  retirement_podium: [[0.35, 0.8, 7.3], [0.6, 1.3, 0.5]],
  teaching_easels: [[0.0, 1.2, 7.3], [1.6, 1.4, 0.8]],
  barbershop_mirror: [[0.0, 1.45, 7.8], [1.1, 1.4, 0.2]],
  tv_camera_focal: [[-0.85, 1.28, 6.2], [0.6, 1.3, 0.6]],
  studio_easel_focal: [[0.0, 1.25, 7.2], [0.85, 1.4, 0.6]],
  crt_monitor: [[0.85, 1.35, 7.1], [0.48, 0.38, 0.38]],
  viewer_lounge: [[-0.35, 0.65, 7.25], [0.65, 0.75, 0.65]],
  memorial_plaque: [[0.0, 1.35, 7.4], [1.1, 0.85, 0.2]],
  happy_clouds_pan: [[0.0, 2.2, 8.5], [2.6, 2.2, 2.0]],
};

export const TAKES: Take[] = [
  // 1. SCENE 1: THE QUESTION (0.000s) - Single light on empty chair
  {
    name: 'story_man',
    why: 'establish dark spotlight room on empty chair, slow push-in',
    keys: [
      K(R.story_man, 'prop:empty_chair', 'MS', 0, 8, 42, {push: 1.05, ease: 'io'}),
      K(T('story_man', 'story'), 'prop:empty_chair', 'MCU', 0, 6, 38, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.6,
        push: 1.10,
      }),
    ],
  },

  // 2. SCENE 2: FOR TWENTY YEARS (1.253s) - Master sergeant known for his voice
  {
    name: 'twenty_years',
    why: 'medium shot of stern drill leader silhouette, push in on loud voice',
    keys: [
      K(R.twenty_years, 'sergeant', 'MS', -12, 6, 44, {push: 1.08, ease: 'io'}),
      K(T('twenty_years', 'voice.'), 'sergeant', 'MCU', -6, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.75,
        push: 1.15,
      }),
    ],
  },

  // 3. SCENE 3: WHEN SOMETHING WENT WRONG (4.626s) - Drill field confrontation
  {
    name: 'went_wrong',
    why: 'dramatic low-angle push in on stern drill sergeant pointing forward',
    keys: [
      K(R.went_wrong, 'sergeant', 'MS', 16, 4, 42, {push: 1.08, ease: 'io'}),
      K(T('went_wrong', 'heard.'), 'sergeant', 'MCU', 8, 2, 38, {
        move: 'arc',
        lead: 0.35,
        dur: 0.7,
        push: 1.15,
      }),
    ],
  },

  // 4. SCENE 4: LOUD. FIRM. IMPOSSIBLE TO IGNORE (6.808s) - Tight inspection
  {
    name: 'loud_firm',
    why: 'two-shot sergeant and recruit, punch-ins on each staccato beat',
    keys: [
      K(R.loud_firm, ['sergeant', 'youngman'], 'MS', -12, 6, 46, {push: 1.06}),
      K(T('loud_firm', 'Firm.'), ['sergeant', 'youngman'], 'MCU', -8, 4, 42, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.10,
      }),
      K(T('loud_firm', 'ignore.'), 'sergeant', 'CU', 10, 2, 36, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.20,
      }),
    ],
  },

  // 5. SCENE 5: AND YET HE HATED IT (8.986s) - Quiet barracks at night
  {
    name: 'hated_it',
    why: 'melancholic medium close-up on sergeant slumped on bunk looking down',
    keys: [
      K(R.hated_it, 'sergeant', 'MS', 14, 7, 44, {push: 1.05}),
      K(T('hated_it', 'hated'), 'sergeant', 'MCU', 10, 5, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
    ],
  },

  // 6A. SCENE 6A: BORN IN FLORIDA / DAYTONA BEACH (11.214s)
  {
    name: 'born_florida',
    why: 'sunny Daytona Beach boardwalk walk',
    keys: [
      K(R.born_florida, 'bob_young', 'FS', -12, 6, 44, {push: 1.06}),
      K(T('born_florida', 'Daytona'), 'bob_young', 'MS', -8, 5, 42, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.6,
        push: 1.12,
      }),
    ],
  },

  // 6B. SCENE 6B: ORLANDO CARPENTER WOODSHOP
  {
    name: 'born_orlando',
    why: 'warm Orlando woodshop alongside carpenter father',
    keys: [
      K(T('born_florida', 'Orlando,'), ['bob_young', 'man'], 'MS', -10, 6, 46, {
        push: 1.06,
        track: 0,
      }),
      K(T('born_florida', 'carpenter.'), ['bob_young', 'man'], 'MCU', -4, 4, 40, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.65,
        push: 1.12,
      }),
    ],
  },

  // 7. SCENE 7: AT EIGHTEEN ENLISTED (16.214s) - USAF recruit standing proud
  {
    name: 'enlisted_airforce',
    why: 'heroic push-in on 18-year-old Bob in Air Force uniform',
    keys: [
      K(R.enlisted_airforce, 'bob_soldier', 'MS', 14, 5, 44, {push: 1.08}),
      K(T('enlisted_airforce', 'Air'), 'bob_soldier', 'MCU', 6, 3, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.7,
        push: 1.18,
      }),
    ],
  },

  // 8. SCENE 8: ROSE TO MASTER SERGEANT (19.143s) - Promotion ceremony
  {
    name: 'rose_ranks',
    why: 'commanding MCU framing of promotion board and first sergeant stripes',
    keys: [
      K(R.rose_ranks, ['prop:rank_board', 'sergeant'], 'MS', -10, 6, 44, {push: 1.08}),
      K(T('rose_ranks', 'master'), 'sergeant', 'MCU', -4, 3, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.2,
      }),
    ],
  },

  // 9. SCENE 9: DEMANDED DISCIPLINE (23.778s) - Office authority
  {
    name: 'demanded_discipline',
    why: 'stern office pacing with push in on hard edge',
    keys: [
      K(R.demanded_discipline, 'sergeant', 'MS', 16, 7, 44, {push: 1.06}),
      K(T('demanded_discipline', 'hard'), 'sergeant', 'MCU', 8, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.15,
      }),
    ],
  },

  // 10. SCENE 10: PERSON WHO HAD TO BE TOUGH (26.163s) - Intense MCU
  {
    name: 'person_tough',
    why: 'tight framing on drill sergeant demanding perfection',
    keys: [
      K(R.person_tough, 'sergeant', 'MCU', -10, 4, 40, {push: 1.1}),
      K(T('person_tough', 'tough.'), 'sergeant', 'CU', -4, 2, 35, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.55,
        push: 1.25,
      }),
    ],
  },

  // 11. SCENE 11: TWO DECADES (27.828s) - Calendar years passing
  {
    name: 'two_decades',
    why: 'framing passage of 20 years on military calendar wall',
    keys: [
      K(R.two_decades, 'prop:calendar_wall', 'MS', 14, 8, 44, {push: 1.08}),
      K(T('two_decades', 'decades.'), 'prop:calendar_wall', 'MCU', 6, 5, 38, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.55,
        push: 1.15,
      }),
    ],
  },

  // 12. SCENE 12: THEN HE MADE A PROMISE (29.108s) - Solemn vow
  {
    name: 'made_promise',
    why: 'sunset window reflection, gentle inward push',
    keys: [
      K(R.made_promise, 'sergeant', 'MS', -14, 6, 42, {push: 1.08}),
      K(T('made_promise', 'promise.'), 'sergeant', 'MCU', -6, 3, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.7,
        push: 1.2,
      }),
    ],
  },

  // 13. SCENE 13: POSTINGS TO ALASKA (30.486s) - Snow tarmac arrival
  {
    name: 'postings_alaska',
    why: 'wide snowy Alaskan air base vista',
    keys: [
      K(R.postings_alaska, 'bob_alaska', 'FS', 18, 8, 48, {push: 1.06}),
      K(T('postings_alaska', 'Alaska.'), 'bob_alaska', 'MS', 10, 5, 42, {
        move: 'arc',
        lead: 0.3,
        dur: 0.7,
        push: 1.12,
      }),
    ],
  },

  // 14. SCENE 14: COLD AND QUIET (32.116s) - Pristine pine wilderness
  {
    name: 'cold_quiet',
    why: 'serene winter landscape, falling snow, deep quiet peace',
    keys: [
      K(R.cold_quiet, 'bob_alaska', 'MS', -16, 7, 44, {push: 1.08}),
      K(T('cold_quiet', 'quiet,'), 'bob_alaska', 'MCU', -8, 4, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
    ],
  },

  // 15. SCENE 15: WILLIAM ALEXANDER WET-ON-WET (35.232s) - Art class revelation
  {
    name: 'william_alexander',
    why: 'frontal balanced two-shot Alexander demonstrating wet-on-wet to Bob',
    keys: [
      K(R.william_alexander, ['alexander_william', 'bob_alaska'], 'MS', 0, 6, 46, {push: 1.06}),
      K(T('william_alexander', 'Alexander,'), 'alexander_william', 'MCU', -6, 4, 38, {
        move: 'arc',
        lead: 0.4,
        dur: 0.8,
        push: 1.12,
      }),
      K(T('william_alexander', 'wet-on-wet:'), ['alexander_william', 'prop:alexander_easel'], 'MCU', 0, 4, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
      K(T('william_alexander', 'sitting.'), 'bob_alaska', 'MCU', 6, 4, 38, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
    ],
  },

  // 16. SCENE 16: FOR A MAN WITH LITTLE FREE TIME (49.984s) - Perfect fit
  {
    name: 'little_freetime',
    why: 'eureka realization in night quarters',
    keys: [
      K(R.little_freetime, 'bob_alaska', 'MS', -14, 6, 42, {push: 1.08}),
      K(T('little_freetime', 'right.'), 'bob_alaska', 'MCU', -6, 3, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.2,
      }),
    ],
  },

  // 17. SCENE 17: IN HIS SPARE HOURS HE PAINTED (52.630s) - Dedicated artist
  {
    name: 'spare_hours',
    why: 'close on Bob painting rhythmically at easel under desk lamp',
    keys: [
      K(R.spare_hours, 'bob_alaska', 'MCU', 14, 5, 40, {push: 1.1}),
      K(T('spare_hours', 'painted.'), 'prop:quarters_easel', 'MCU', 6, 4, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.18,
      }),
    ],
  },

  // 18. SCENE 18: MOUNTAINS. PINES. SNOW. (54.217s) - Macro landscape canvas
  {
    name: 'mountains_pines',
    why: 'extreme close-up on wet-on-wet canvas crags and pines',
    keys: [
      K(R.mountains_pines, 'prop:mountain_canvas', 'MCU', 4, 4, 38, {push: 1.08}),
      K(T('mountains_pines', 'Snow.'), 'prop:mountain_canvas', 'CU', 0, 2, 32, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.25,
      }),
    ],
  },

  // 19. SCENE 19: PEOPLE BEGAN BUYING THEM (56.373s) - Gold pan art market
  {
    name: 'buying_them',
    why: 'two-shot customer buying Alaskan gold-pan painting from rustic table',
    keys: [
      K(R.buying_them, ['bob_alaska', 'shopper'], 'MS', -16, 7, 46, {push: 1.06}),
      K(T('buying_them', 'them.'), 'prop:art_market_table', 'MCU', -6, 4, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.65,
        push: 1.14,
      }),
    ],
  },

  // 20. SCENE 20: EARNED MORE THAN MILITARY PAY (57.764s) - Stacks of income
  {
    name: 'earned_more',
    why: 'push-in on painting earnings exceeding modest pay envelope',
    keys: [
      K(R.earned_more, 'prop:art_market_table', 'MS', 15, 8, 44, {push: 1.08}),
      K(T('earned_more', 'military'), 'bob_alaska', 'MCU', 6, 4, 38, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.2,
      }),
    ],
  },

  // 21. SCENE 21: SOLEMN OATH NEVER RAISE VOICE (61.416s) - Mountain ridge
  {
    name: 'never_shout',
    why: 'dramatic Alaska mountain outlook, personal vow to the quiet sky',
    keys: [
      K(R.never_shout, 'bob_alaska', 'MS', -18, 7, 44, {push: 1.08}),
      K(T('never_shout', 'never'), 'bob_alaska', 'MCU', -10, 4, 38, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
      K(T('never_shout', 'again.'), 'bob_alaska', 'CU', -4, 2, 34, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.25,
      }),
    ],
  },

  // 22. SCENE 22: RETIRED 1981 (66.986s) - Hanging up uniform
  {
    name: 'retired_1981',
    why: 'service cap resting on podium, stepping into bright civilian life',
    keys: [
      K(R.retired_1981, 'bob_soldier', 'MS', 16, 7, 44, {push: 1.08}),
      K(T('retired_1981', 'different'), 'bob_soldier', 'MCU', 8, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.7,
        push: 1.18,
      }),
    ],
  },

  // 23. SCENE 23: HE BEGAN TEACHING (70.419s) - Community art studio
  {
    name: 'began_teaching',
    why: 'bright cheerful sunlit classroom with easels',
    keys: [
      K(R.began_teaching, 'prop:teaching_easels', 'MS', -15, 6, 46, {push: 1.08}),
      K(T('began_teaching', 'teaching.'), ['bob_iconic', 'student'], 'MCU', -8, 4, 40, {
        move: 'arc',
        lead: 0.25,
        dur: 0.55,
        push: 1.15,
      }),
    ],
  },

  // 24. SCENE 24: THE OLD AUTHORITY WAS GONE (71.390s) - Gentle guidance
  {
    name: 'authority_gone',
    why: 'close on Bob gently guiding student brush with a warm reassuring smile',
    keys: [
      K(R.authority_gone, ['bob_iconic', 'student'], 'MCU', 12, 5, 40, {push: 1.08}),
      K(T('authority_gone', 'gone.'), 'bob_iconic', 'CU', 6, 3, 35, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.18,
      }),
    ],
  },

  // 25. SCENE 25: PATIENCE, A QUIET VOICE, NO MISTAKES (72.671s) - Philosophy
  {
    name: 'patience_voice',
    why: 'philosophical heart of the piece: transforming mistakes into happy accidents',
    keys: [
      K(R.patience_voice, 'bob_iconic', 'MS', -14, 6, 42, {push: 1.06}),
      K(T('patience_voice', 'voice,'), 'bob_iconic', 'MCU', -8, 4, 38, {
        move: 'arc',
        lead: 0.3,
        dur: 0.7,
        push: 1.12,
      }),
      K(T('patience_voice', 'mistake'), 'prop:teaching_easels', 'MCU', 2, 5, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.15,
      }),
      K(T('patience_voice', 'something'), 'bob_iconic', 'MCU', -4, 3, 34, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.25,
      }),
    ],
  },

  // 26. SCENE 26: THE PERM HAIRCUT (79.554s) - Practical choice
  {
    name: 'perm_haircut',
    why: 'retro barbershop mirror framing curlers and playful wink',
    keys: [
      K(R.perm_haircut, 'prop:barbershop_mirror', 'MS', 16, 7, 44, {push: 1.08}),
      K(T('perm_haircut', 'perm,'), 'bob_iconic', 'MCU', 8, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.18,
      }),
      K(T('perm_haircut', 'haircuts.'), 'bob_iconic', 'CU', 4, 2, 34, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.55,
        push: 1.25,
      }),
    ],
  },

  // 27. SCENE 27: 1983 PUBLIC TELEVISION (84.867s) - Studio broadcast begins
  {
    name: 'public_tv',
    why: 'broadcast camera tally light glows red, studio lights come up',
    keys: [
      K(R.public_tv, 'prop:tv_camera_focal', 'MS', -18, 7, 44, {push: 1.08}),
      K(T('public_tv', 'television.'), 'prop:studio_easel_focal', 'MCU', -8, 4, 38, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
    ],
  },

  // 28. SCENE 28: HALF AN HOUR AT A TIME (87.853s) - Transforming blank canvas
  {
    name: 'half_hour',
    why: 'watching the mountain, winding stream, and snow cabin come to life',
    keys: [
      K(R.half_hour, 'prop:studio_easel_focal', 'MS', 15, 6, 42, {push: 1.08}),
      K(T('half_hour', 'mountain'), 'prop:studio_easel_focal', 'MCU', 6, 4, 36, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.15,
      }),
      K(T('half_hour', 'cabin'), 'bob_iconic', 'MCU', -8, 4, 36, {
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        push: 1.18,
      }),
    ],
  },

  // 29. SCENE 29: SHOW RAN FOR A DECADE (95.629s) - CRT screens glowing
  {
    name: 'decade_run',
    why: 'TV screens and studio broadcast enduring over 10 years',
    keys: [
      K(R.decade_run, ['prop:crt_monitor', 'bob_iconic'], 'MS', -10, 6, 42, {push: 1.08}),
      K(T('decade_run', 'decade.'), 'bob_iconic', 'MCU', -6, 3, 36, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.7,
        push: 1.16,
      }),
    ],
  },

  // 30. SCENE 30: PEOPLE WATCHED BECAUSE VOICE MADE THEM FEEL CALM (97.403s)
  {
    name: 'feel_calm',
    why: 'cozy evening living room, tired viewer relaxed by the gentle voice',
    keys: [
      K(R.feel_calm, ['grandma', 'prop:viewer_lounge'], 'MS', 12, 6, 44, {push: 1.06}),
      K(T('feel_calm', 'voice'), 'grandma', 'MCU', 6, 4, 38, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.14,
      }),
      K(T('feel_calm', 'calm.'), 'grandma', 'CU', 2, 3, 34, {
        move: 'pullpush',
        lead: 0.3,
        dur: 0.65,
        push: 1.25,
      }),
    ],
  },

  // 31. SCENE 31: THE GENTLEST ONE (101.969s) - 360° REVEAL CIRCLE BEGINS
  // 4-key continuous circular arc to prevent angLerp 180° cancellation
  {
    name: 'gentlest_one',
    why: 'camera orbits 360 degrees around the easel spiraling in from back to front',
    keys: [
      K(R.gentlest_one, 'bob_iconic', 'MS', 150, 7, 44, {push: 1.05}),
      K(R.gentlest_one + 1.2, 'bob_iconic', 'MCU', 240, 6, 42, {
        move: 'arc',
        lead: 0.8,
        dur: 0.8,
        arc: 60,
        smooth: 6,
      }),
      K(R.gentlest_one + 2.4, 'bob_iconic', 'MCU', 300, 5, 40, {
        move: 'arc',
        lead: 0.8,
        dur: 0.8,
        arc: 60,
        smooth: 6,
      }),
      K(T('gentlest_one', 'gentlest'), 'bob_iconic', 'MCU', 350, 4, 36, {
        move: 'arc',
        lead: 0.8,
        dur: 0.8,
        push: 1.2,
        ease: 'out',
      }),
    ],
  },

  // 32. SCENE 32: THE REVEAL - HIS NAME WAS BOB ROSS (107.313s)
  {
    name: 'name_bobross',
    why: 'the iconic full reveal: afro, beard, kindest smile, palette and brush',
    keys: [
      K(R.name_bobross, 'bob_iconic', 'MCU', 0, 4, 35, {push: 1.15}),
      K(T('name_bobross', 'Bob'), 'bob_iconic', 'CU', 0, 3, 32, {
        move: 'pullpush',
        lead: 0.25,
        dur: 0.5,
        push: 1.35,
        ease: 'out',
      }),
    ],
  },

  // 33. SCENE 33: DIED IN 1995 (108.728s) - Memorial gallery plaque
  {
    name: 'died_1995',
    why: 'quiet respectful push-in on memorial frame under gallery spotlight',
    keys: [
      K(R.died_1995, 'prop:memorial_plaque', 'MS', 6, 8, 44, {push: 1.08}),
      K(T('died_1995', '52.'), 'prop:memorial_plaque', 'MCU', 0, 4, 36, {
        move: 'pullpush',
        lead: 0.35,
        dur: 0.75,
        push: 1.2,
      }),
    ],
  },

  // 34. SCENE 34: EVERY HAPPY LITTLE CLOUD (111.278s) - Grand Finale Landscape
  {
    name: 'happy_clouds',
    why: 'sweeping cinematic pan across the full Bob Ross Alaskan world and clouds',
    keys: [
      K(R.happy_clouds, ['bob_iconic', 'prop:happy_clouds_pan'], 'FS', -12, 10, 48, {push: 1.04}),
      K(T('happy_clouds', 'rerun'), ['bob_iconic', 'prop:happy_clouds_pan'], 'MS', -6, 8, 44, {
        move: 'arc',
        lead: 0.45,
        dur: 0.9,
        push: 1.06,
      }),
      K(T('happy_clouds', 'happy'), 'bob_iconic', 'MCU', 2, 6, 40, {
        move: 'pullpush',
        lead: 0.45,
        dur: 0.9,
        push: 1.12,
      }),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: T('born_florida', 'Orlando,'), a: 0.35, dur: 0.2}];
