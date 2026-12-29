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
  // Ground & set-aligned framing anchors (matching exact set.tsx geometry)
  dry_bush: [[-0.18, 0.14, 7.05], [0.46, 0.14, 0.22]],
  reservoir_gauge: [[0.42, 0.30, 6.95], [0.42, 0.30, 0.12]],
  stacked_barrels: [[-0.95, 0.24, 6.85], [0.28, 0.24, 0.22]],
  city_hall_sign: [[0.0, 2.25, 6.65], [0.55, 0.17, 0.05]],
  boardwalk_planks: [[0.08, 0.10, 7.35], [0.64, 0.10, 0.25]],
  contract_desk: [[0.0, 0.26, 6.86], [0.72, 0.26, 0.26]],
  chemical_tower: [[0.0, 2.25, 7.35], [0.78, 2.25, 0.45]],
  cauldron_smoke: [[0.0, 4.10, 7.35], [0.58, 0.44, 0.32]],
  storm_clouds: [[0.0, 2.95, 4.30], [1.20, 0.65, 0.35]],
  cobble_square: [[0.0, 0.08, 7.18], [0.72, 0.08, 0.25]],
  rain_gutters: [[-0.24, 0.45, 7.05], [0.72, 0.45, 0.22]],
  flood_sandbags: [[-1.18, 0.18, 7.35], [0.60, 0.18, 0.22]],
  dam_wall: [[0.0, 1.05, 6.35], [0.75, 0.65, 0.35]],
  water_rush: [[-0.38, 1.05, 6.70], [0.66, 0.48, 0.35]],
  rowboat: [[0.38, 0.10, 7.15], [0.68, 0.18, 0.34]],
  city_hall_steps: [[0.15, 0.20, 7.90], [0.64, 0.20, 0.45]],
  lawsuit_bill: [[0.0, 0.35, 6.90], [0.70, 0.30, 0.22]],
};

export const TAKES: Take[] = [
  // 1. SCENE 1: HOOK DROUGHT (0.000s) - 3/4 Ranch Diagonal
  {
    name: 'hook_drought',
    why: '3/4 diagonal two-shot across scorched ranch showing sweating rancher, warning sign, and Hatfield walking in',
    keys: [
      K(R.hook_drought, ['charles_hatfield', 'rancher', 'prop:dry_bush'], 'FS', -18, 6, 70, {
        fov1: 60,
        sy: 0.01,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.015,
        ease: 'io',
      }),
      K(T('hook_drought', 'drought.'), ['charles_hatfield', 'rancher', 'prop:dry_bush'], 'CU', -8, 3, 57, {
        sy: -0.11,
        move: 'arc',
        lead: 0.30,
        dur: 0.75,
        arc: -2,
        push: 1.015,
        ease: 'io',
      }),
    ],
  },

  // 2. SCENE 2: EMPTY RESERVOIRS (5.600s) - High-Angle Basin Lookdown
  {
    name: 'empty_reservoirs',
    why: 'Elevated high-angle looking down into cracked dry lakebed showing 0% DRY gauge tower and clerk',
    keys: [
      K(R.empty_reservoirs, ['councilman_clerk', 'prop:reservoir_gauge'], 'FS', 16, 16, 68, {
        fov1: 59,
        sy: 0.01,
        settle: [0.02, 0.45],
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
      K(T('empty_reservoirs', 'desperate.'), ['councilman_clerk', 'prop:reservoir_gauge'], 'FS', 8, 10, 58, {
        sy: -0.01,
        move: 'arc',
        lead: 0.30,
        dur: 0.75,
        arc: 2,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 3. SCENE 3: ENTER HATFIELD (11.970s) - Side-3/4 Street Tracking
  {
    name: 'enter_hatfield',
    why: 'Side-3/4 boardwalk tracking as Hatfield struts into town before arcing to reveal bystander and sky pitch',
    keys: [
      K(R.enter_hatfield, 'arms:charles_hatfield', 'FS', -22, 4, 59, {
        sx: 0.10,
        sy: -0.17,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.02,
        ease: 'io',
      }),
      K(T('enter_hatfield', 'a'), ['charles_hatfield', 'woman', 'prop:boardwalk_planks'], 'FS', -10, 2, 59, {
        sy: 0.0,
        move: 'arc',
        lead: 0.68,
        dur: 0.75,
        arc: 2,
        push: 1.015,
        ease: 'io',
      }),
      K(T('enter_hatfield', 'sky.'), ['charles_hatfield', 'woman', 'prop:boardwalk_planks'], 'FS', 4, 4, 56, {
        sy: -0.01,
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.03,
        ease: 'io',
      }),
    ],
  },

  // 4. SCENE 4: THE BARGAIN (19.860s) - Angled 3/4 Council Table
  {
    name: 'the_bargain',
    why: 'Angled 3/4 two-shot inside City Hall framing Mayor Dupee and Hatfield across contract desk',
    keys: [
      K(R.the_bargain, ['mayor_dupee', 'charles_hatfield', 'prop:contract_desk'], 'FS', 20, 8, 60, {
        fov1: 58,
        sy: 0.01,
        settle: [0.02, 0.45],
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
      K(T('the_bargain', 'brim.'), ['mayor_dupee', 'charles_hatfield', 'prop:contract_desk'], 'CU', 12, 5, 58, {
        sy: -0.10,
        move: 'arc',
        lead: 0.25,
        dur: 0.75,
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 5. SCENE 5: CHEMICAL TOWER (27.310s) - Dramatic Low-Angle Looking UP at 20-ft Tower
  {
    name: 'chemical_tower',
    why: 'Dramatic low-angle worm-eye view looking UP at the towering 20-ft timber trestle and Hatfield boiling clouds',
    keys: [
      K(R.chemical_tower, ['charles_hatfield', 'prop:chemical_tower'], 'FS', -16, -14, 68, {
        sy: 0.05,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.03,
        ease: 'io',
      }),
      K(T('chemical_tower', 'clouds.'), ['charles_hatfield', 'prop:cauldron_smoke'], 'MS', 10, -18, 60, {
        sx: 0.04,
        sy: -0.05,
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 6. SCENE 6: GATHERING STORM (35.680s) - Low 3/4 Angle Mocking Hatfield
  {
    name: 'gathering_storm',
    why: 'Low 3/4 street angle framing mocking townsfolk pointing and laughing at Hatfield before sky turns pitch-black',
    keys: [
      K(R.gathering_storm, ['charles_hatfield', 'shopper2', 'rancher', 'prop:cobble_square'], 'FS', 18, -6, 62, {
        fov1: 60,
        sy: 0.01,
        settle: [0.02, 0.45],
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
      K(T('gathering_storm', '-black.'), ['charles_hatfield', 'shopper2', 'rancher', 'prop:cobble_square'], 'FS', 10, -10, 58, {
        sy: 0.0,
        move: 'arc',
        lead: 0.30,
        dur: 0.75,
        arc: 2,
        push: 1.03,
        ease: 'io',
      }),
    ],
  },

  // 7. SCENE 7: THE DELUGE (40.170s) - Diagonal Storm Chase
  {
    name: 'the_deluge',
    why: 'Diagonal storm chase across wet cobblestones as fleeing citizen bolts past gushing gutters and sandbags',
    keys: [
      K(R.the_deluge, ['youngman', 'prop:rain_gutters'], 'FS', -20, 8, 62, {
        sy: 0.0,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.02,
        ease: 'io',
      }),
      K(T('the_deluge', 'stopping.'), 'arms:youngman', 'FS', 14, 5, 60, {
        sx: 0.18,
        sy: -0.14,
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 8. SCENE 8: DAM BURST (45.600s) - Low-to-High Dam Rupture Sweep
  {
    name: 'dam_burst',
    why: 'Low-angle dam base sweeping up to the fractured breach and roaring wall of water',
    keys: [
      K(R.dam_burst, ['cop', 'prop:water_rush'], 'MS', -18, -6, 62, {
        fov1: 65,
        sy: -0.02,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.01,
        ease: 'io',
      }),
      K(T('dam_burst', 'unleashing'), ['prop:dam_wall', 'prop:water_rush'], 'FS', 12, 10, 64, {
        sy: -0.02,
        move: 'arc',
        lead: 0.45,
        dur: 0.75,
        arc: -2,
        push: 1.03,
        ease: 'io',
      }),
    ],
  },

  // 9. SCENE 9: FLOODED CITY (53.230s) - Elevated 3/4 Canal Angle
  {
    name: 'flooded_city',
    why: 'Elevated 3/4 canal angle looking down at seated rower gripping oars and shocked passenger past submerged Model T',
    keys: [
      K(R.flooded_city, ['man', 'grandma'], 'FS', -8, 16, 58, {
        sy: 0.02,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.015,
        ease: 'io',
      }),
      K(T('flooded_city', 'cars.'), ['man', 'grandma'], 'MS', -12, 12, 58, {
        sy: -0.05,
        move: 'arc',
        lead: 0.35,
        dur: 0.75,
        arc: -2,
        push: 1.015,
        ease: 'io',
      }),
    ],
  },

  // 10. SCENE 10: PAYDAY RETURN (60.700s) - Low-Angle Portico Climb
  {
    name: 'payday_return',
    why: 'Low-angle 3/4 portico framing as Hatfield strides diagonally up marble steps before pushing onto paycheck pose',
    keys: [
      K(R.payday_return, ['charles_hatfield', 'shopper', 'prop:city_hall_steps'], 'FS', -20, -6, 62, {
        sy: 0.01,
        settle: [0.02, 0.45],
        arc: 2,
        push: 1.01,
        ease: 'io',
      }),
      K(T('payday_return', '$10'), 'arms:charles_hatfield', 'FS', -8, -2, 59, {
        sx: 0.14,
        sy: -0.15,
        move: 'arc',
        lead: 0.25,
        dur: 0.75,
        arc: 2,
        push: 1.02,
        ease: 'io',
      }),
    ],
  },

  // 11. SCENE 11: THE BILL (67.310s) - Opposite-Side 3/4 Reverse Angle
  {
    name: 'the_bill',
    why: 'Opposite-side 3/4 reverse angle over $3.5M lawsuit desk before 0.75s follow as Hatfield bolts right',
    keys: [
      K(R.the_bill, ['mayor_dupee', 'charles_hatfield', 'prop:lawsuit_bill'], 'FS', -22, 10, 62, {
        fov1: 60,
        sy: 0.0,
        settle: [0.02, 0.45],
        arc: -2,
        push: 1.02,
        ease: 'io',
      }),
      K(T('the_bill', 'damage.'), ['mayor_dupee', 'charles_hatfield', 'prop:lawsuit_bill'], 'CU', -12, 6, 58, {
        sy: -0.10,
        move: 'arc',
        lead: 0.25,
        dur: 0.75,
        arc: -2,
        push: 1.015,
        ease: 'io',
      }),
      K(T('the_bill', 'his'), 'arms:charles_hatfield', 'FS', 14, 4, 58, {
        sx: 0.06,
        sy: -0.16,
        move: 'arc',
        lead: 0.45,
        dur: 0.75,
        arc: 2,
        push: 1.015,
        ease: 'io',
      }),
    ],
  },
];

export const KICKS: Kick[] = [];

export const WHIPS: Whip[] = [
  {t: R.empty_reservoirs, s: 1.0},
  {t: R.enter_hatfield, s: -1.0},
  {t: R.the_bargain, s: 1.0},
  {t: R.chemical_tower, s: -1.0},
  {t: R.gathering_storm, s: 1.0},
  {t: R.the_deluge, s: 1.0},
  {t: R.dam_burst, s: -1.0},
  {t: R.flooded_city, s: 1.0},
  {t: R.payday_return, s: -1.0},
  {t: R.the_bill, s: 1.0},
];

export const FLASHES: Flash[] = [
  {t: R.empty_reservoirs, a: 0.12},
  {t: R.enter_hatfield, a: 0.12},
  {t: R.the_bargain, a: 0.12},
  {t: R.chemical_tower, a: 0.14},
  {t: R.gathering_storm, a: 0.12},
  {t: R.the_deluge, a: 0.14},
  {t: R.dam_burst, a: 0.15},
  {t: R.flooded_city, a: 0.12},
  {t: R.payday_return, a: 0.14},
  {t: R.the_bill, a: 0.12},
];
