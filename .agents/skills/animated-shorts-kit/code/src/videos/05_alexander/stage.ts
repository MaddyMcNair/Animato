import {interpolate} from 'remotion';
import {TOTAL, shotAt, W, cl} from '../../engine/core/clock';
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

/**
 * Shared saddle-synchronized gallop kinematics matching Bucephalus in set.tsx.
 * Coordinates Alexander's mounted hip position with horseX, vertical gallop bob (breatheY),
 * and rider hip-suspension follow-through on the rear-hoof pitch (rearAngle) so Alexander
 * remains seated firmly in the saddle with clean headroom across Shot 16 and Shot 22.
 */
export function gallopSaddlePose(lf: number) {
  const gallopPhase = lf * 0.70;
  const horseX = Math.sin(lf * 0.08) * 0.45;
  const breatheY = Math.sin(gallopPhase * 2) * 0.06;
  const rearAngle = Math.sin(gallopPhase) * 0.14;
  // Bucephalus pivots around local [-0.38, 0, 0] with saddle center at [0, 0.85 + breatheY, 0].
  // Seated rider pelvis tracks horse stride and absorbs pitch smoothly inside the saddle cup.
  const dx = -0.38 * (1 - Math.cos(rearAngle)) - (0.85 + breatheY) * Math.sin(rearAngle) * 0.65;
  const dy = breatheY * 0.45 + 0.08 * Math.sin(rearAngle);
  return {
    horseX,
    breatheY,
    rearAngle,
    saddleX: horseX + dx,
    saddleY: 0.40 + dy,
  };
}

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  switch (s.name) {
    case 'hook_bet':
      // 1. Hook: Young Alexander confident, King Philip skeptical
      P.push({
        who: 'alexander',
        p: [-0.36, 0, 7.18],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [W('hook_bet', 'bet'), 'talk', 'proud'],
          [W('hook_bet', 'nobody'), 'proud', 'wink'],
        ]),
        talk: lf >= W('hook_bet', 'bet') && lf < W('hook_bet', 'nobody'),
        gaze: 'cam',
      });
      P.push({
        who: 'philip',
        p: [0.46, 0, 7.22],
        ...seq(lf, [
          [0, 'think', 'smirk'],
          [W('hook_bet', 'king'), 'cross', 'worried'],
          [W('hook_bet', 'could'), 'proud', 'smug'],
        ]),
        gaze: [-0.36, 1, 7.18],
      });
      P.push({who: 'courtier', p: [1.80, 0, 6.75], act: 'idle', expr: 'neutral', bg: true});
      break;

    case 'dealer_stallion':
      // 2. Dealer presenting Bucephalus to King Philip (clear of horse_focal [0, 6.2])
      P.push({
        who: 'dealer',
        p: [-0.85, 0, 7.10],
        ...seq(lf, [
          [0, 'present', 'happy'],
          [W('dealer_stallion', 'stallion'), 'talk', 'proud'],
          [W('dealer_stallion', 'fortune'), 'present', 'happy'],
        ]),
        talk: lf >= W('dealer_stallion', 'stallion'),
        gaze: [0.55, 1, 7.14],
      });
      P.push({
        who: 'philip',
        p: [0.55, 0, 7.14],
        ...seq(lf, [
          [0, 'cross', 'neutral'],
          [W('dealer_stallion', 'talents'), 'think', 'surprised'],
          [W('dealer_stallion', 'fortune'), 'cross', 'neutral'],
        ]),
        gaze: [-0.85, 1, 7.10],
      });
      P.push({who: 'alexander', p: [-1.75, 0, 6.75], act: 'idle', expr: 'surprised', bg: true});
      break;

    case 'wild_horse':
      // 3. The horse is wild: Dealer in shock, Philip reacting grimly, flanking rearing stallion cleanly
      P.push({
        who: 'dealer',
        p: [-1.75, 0, 7.10],
        ...seq(lf, [
          [0, 'shrug', 'shock'],
          [W('wild_horse', 'wild'), 'jumpShock', 'rage'],
        ]),
        gaze: [-0.20, 1.2, 6.95],
      });
      P.push({
        who: 'philip',
        p: [1.80, 0, 7.10],
        ...seq(lf, [
          [0, 'cross', 'angry'],
          [W('wild_horse', 'wild'), 'jumpShock', 'surprised'],
        ]),
        gaze: [-0.20, 1.2, 6.95],
      });
      break;

    case 'horsemen_thrown': {
      // 4. Champion horseman trying to mount bucking stallion and getting thrown crashing into dirt
      const tClimb = Math.max(1, W('horsemen_thrown', 'climb'));
      const tPack = Math.max(tClimb + 1, W('horsemen_thrown', 'packing'));
      // Bucephalus is at [-0.15, 0, 6.95]
      let riderX = -0.15;
      let riderY = 0.52; // With sit: true, hip sits directly on the saddle
      let riderZ = 6.95;
      let isSitting = true;
      let isAirborne = false;
      if (lf >= tClimb && lf < tPack) {
        const uThrow = cl((lf - tClimb) / (tPack - tClimb));
        // Catapult arc: flings backwards-left into the air (apex Y = 1.30m, clean headroom), then drops to dirt
        riderX = interpolate(uThrow, [0, 0.45, 1], [-0.15, -0.70, -1.25]);
        riderY = interpolate(uThrow, [0, 0.38, 1], [0.95, 1.30, 0.0]);
        riderZ = interpolate(uThrow, [0, 1], [6.95, 7.20]);
        isSitting = false;
        isAirborne = true;
      } else if (lf >= tPack) {
        riderX = -1.25;
        riderY = 0.02;
        riderZ = 7.18;
        isSitting = true; // Seated / slumped on dirt floor with legs forward
        isAirborne = false;
      }
      P.push({
        who: 'rider',
        p: [riderX, riderY, riderZ],
        sit: isSitting,
        inCar: isAirborne,
        ...seq(lf, [
          [0, 'bounce', 'shock'],
          [tClimb, 'jumpShock', 'shock'],
          [tPack, 'slump', 'tired'],
        ]),
        dir: lf >= tPack ? -1 : 1,
        gaze: lf >= tPack ? [-0.15, 0.8, 6.95] : 'cam',
      });
      P.push({
        who: 'dealer',
        p: [0.75, 0, 7.15],
        ...seq(lf, [
          [0, 'shrug', 'worried'],
          [tClimb, 'jumpShock', 'shock'],
          [tPack, 'slump', 'shock'],
        ]),
        gaze: [riderX, 1, riderZ],
      });
      break;
    }

    case 'king_dismissal':
      // 5. King Philip waving dismissive hand
      P.push({
        who: 'philip',
        p: [0.0, 0, 7.22],
        ...seq(lf, [
          [0, 'cross', 'angry'],
          [W('king_dismissal', 'orders'), 'point', 'rage'],
          [W('king_dismissal', 'away'), 'shrug', 'smug'],
        ]),
        gaze: 'cam',
      });
      P.push({who: 'courtier', p: [1.30, 0, 7.00], act: 'idle', expr: 'smirk', bg: true});
      break;

    case 'son_steps_up': {
      // 6. Alexander stepping forward
      const tSpeaks = Math.max(1, W('son_steps_up', 'speaks'));
      const uStep = cl(lf / tSpeaks);
      P.push({
        who: 'alexander',
        p: [-0.42 + 0.30 * uStep, 0, 7.22 - 0.04 * uStep],
        ...seq(lf, [
          [0, 'walk', 'surprised'],
          [W('son_steps_up', 'speaks'), 'present', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push({who: 'philip', p: [0.62, 0, 7.20], act: 'think', expr: 'surprised', bg: true});
      break;
    }

    case 'boy_speaks':
      // 7. What a horse they're losing!
      P.push({
        who: 'alexander',
        p: [0.0, 0, 7.20],
        ...seq(lf, [
          [0, 'talk', 'proud'],
          [W('boy_speaks', 'losing'), 'present', 'proud'],
          [W('boy_speaks', 'handle'), 'proud', 'smirk'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      P.push({who: 'courtier', p: [1.32, 0, 7.00], act: 'idle', expr: 'smirk', bg: true});
      break;

    case 'court_laughs':
      // 8. Whole court bursts out laughing
      P.push({
        who: 'courtier',
        p: [-0.40, 0, 7.18],
        ...seq(lf, [
          [0, 'bounce', 'grin'],
          [W('court_laughs', 'laughing'), 'point', 'grin'],
        ]),
        gaze: [-2.10, 1, 6.70],
      });
      P.push({
        who: 'philip',
        p: [0.42, 0, 7.22],
        ...seq(lf, [
          [0, 'cheer', 'grin'],
          [W('court_laughs', 'bursts'), 'talk', 'grin'],
        ]),
        gaze: [-0.40, 1, 7.18],
      });
      P.push({who: 'alexander', p: [-2.10, 0, 6.70], act: 'cross', expr: 'smug', bg: true});
      break;

    case 'king_challenge':
      // 9. King asks what the boy will pay if he fails
      P.push({
        who: 'philip',
        p: [0.40, 0, 7.22],
        ...seq(lf, [
          [0, 'cross', 'grin'],
          [W('king_challenge', 'pay'), 'talk', 'smug'],
          [W('king_challenge', 'fails'), 'point', 'smug'],
        ]),
        talk: lf >= W('king_challenge', 'pay'),
        gaze: [-0.40, 1, 7.18],
      });
      P.push({
        who: 'alexander',
        p: [-0.40, 0, 7.18],
        ...seq(lf, [
          [0, 'idle', 'neutral'],
          [W('king_challenge', 'fails'), 'proud', 'proud'],
        ]),
        gaze: [0.40, 1, 7.22],
      });
      break;

    case 'boy_wager':
      // 10. The price of the horse!
      P.push({
        who: 'alexander',
        p: [0.0, 0, 7.20],
        ...seq(lf, [
          [0, 'talk', 'neutral'],
          [W('boy_wager', 'price'), 'present', 'proud'],
          [W('boy_wager', 'horse'), 'proud', 'proud'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      P.push({who: 'philip', p: [1.18, 0, 7.05], act: 'think', expr: 'shock', bg: true});
      break;

    case 'courtier_sneer':
      // 11. Sure, kid... next you'll tame the ocean!
      P.push({
        who: 'courtier',
        p: [0.0, 0, 7.20],
        ...seq(lf, [
          [0, 'wink', 'smirk'],
          [W('courtier_sneer', 'snorts'), 'point', 'smug'],
          [W('courtier_sneer', 'ocean'), 'shrug', 'smirk'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    case 'crowd_bets':
      // 12. Courtiers betting on how long: 2 seconds? 3?
      P.push({
        who: 'courtier',
        p: [-0.38, 0, 7.20],
        ...seq(lf, [
          [0, 'talk', 'happy'],
          [W('crowd_bets', 'seconds'), 'point', 'grin'],
          [W('crowd_bets', 'Three'), 'cheer', 'grin'],
        ]),
        talk: true,
        gaze: lf >= W('crowd_bets', 'Three') ? 'cam' : [0.42, 1, 7.18],
      });
      P.push({
        who: 'dealer',
        p: [0.42, 0, 7.18],
        ...seq(lf, [
          [0, 'think', 'worried'],
          [W('crowd_bets', 'last'), 'talk', 'worried'],
        ]),
        gaze: [-0.38, 1, 7.20],
      });
      break;

    case 'boy_calm_walk': {
      // 13. But the boy doesn't charge. Calm walk
      const tCharge = Math.max(1, W('boy_calm_walk', 'charge'));
      const uWalk = cl(lf / tCharge);
      P.push({
        who: 'alexander',
        p: [0.0, 0, 7.26 - 0.14 * uWalk],
        ...seq(lf, [
          [0, 'walk', 'neutral'],
          [W('boy_calm_walk', 'charge'), 'idle', 'proud'],
        ]),
        pace: 0.9,
        gaze: [-0.1, 0.95, 6.2],
      });
      break;
    }

    case 'face_the_sun': {
      // 14. Alexander walks up, takes reins, turns horse to face the sun
      const tReins = Math.max(1, W('face_the_sun', 'reins'));
      const tSun = Math.max(tReins + 1, W('face_the_sun', 'sun'));
      const uTurn = cl((lf - tReins) / Math.max(1, tSun - tReins));
      const alexX = lf < tReins
        ? interpolate(cl(lf / tReins), [0, 1], [-0.60, -0.38])
        : interpolate(uTurn, [0, 1], [-0.38, -0.30]);
      P.push({
        who: 'alexander',
        p: [alexX, 0, 7.28],
        ...seq(lf, [
          [0, 'walk', 'neutral'],
          [tReins, 'pull', 'happy'],
          [tSun, 'present', 'proud'],
        ]),
        pace: 1.0,
        gaze: lf >= tSun ? [6.8, 8.5, 8.5] : [0.40, 1.3, 7.20],
      });
      break;
    }

    case 'mount_horse': {
      // 15. Strokes neck, drops cloak, jumps smoothly onto Bucephalus saddle (X = 0.15, Y = 0.44 + breatheY)
      const tCloak = Math.max(1, W('mount_horse', 'cloak'));
      const tJumps = Math.max(tCloak + 1, W('mount_horse', 'jumps'));
      const isMounted = lf >= tJumps;
      const uJump = cl((lf - tCloak) / Math.max(1, tJumps - tCloak));
      const saddleBobY = 0.01 * Math.sin(f * 0.15);
      // Keep mounted rider at Z = 7.04 so billboard yaw never slices behind horse torso (Z = 6.95)
      const alexX = isMounted ? 0.15 : interpolate(uJump, [0, 1], [-0.35, 0.15]);
      const alexY = isMounted ? 0.44 + saddleBobY : interpolate(uJump, [0, 0.5, 1], [0, 1.30, 0.44 + saddleBobY]);
      const alexZ = isMounted ? 7.04 : interpolate(uJump, [0, 1], [7.35, 7.04]);
      P.push({
        who: 'alexander',
        p: [alexX, alexY, alexZ],
        sit: isMounted,
        inCar: !isMounted && lf > tCloak,
        view: isMounted ? 'front' : 'auto',
        dir: 1,
        ...seq(lf, [
          [0, 'present', 'happy'],
          [tCloak, 'jumpShock', 'proud'],
          [tJumps, 'proud', 'proud'],
        ]),
        gaze: isMounted ? [alexX + 1.8, 1.25, 7.04] : [6.8, 8.5, 8.5],
      });
      break;
    }

    case 'horse_gallop': {
      // 16. The horse doesn't throw him. It runs! Alexander mounted firmly in saddle astride Bucephalus
      const g = gallopSaddlePose(lf);
      P.push({
        who: 'alexander',
        p: [g.saddleX, g.saddleY, 7.04],
        sit: true,
        view: 'front',
        dir: 1,
        ...seq(lf, [
          [0, 'proud', 'proud'],
          [W('horse_gallop', 'runs'), 'point', 'proud'],
        ]),
        gaze: [g.saddleX + 1.8, 1.25, 7.04],
      });
      break;
    }

    case 'court_silent':
      // 17. Laughing stops, whole court goes silent
      P.push({
        who: 'philip',
        p: [-0.40, 0, 7.20],
        ...seq(lf, [
          [0, 'cross', 'shock'],
          [W('court_silent', 'silent'), 'think', 'surprised'],
        ]),
        gaze: [0.42, 1, 7.18],
      });
      P.push({
        who: 'courtier',
        p: [0.42, 0, 7.18],
        ...seq(lf, [
          [0, 'jumpShock', 'shock'],
          [W('court_silent', 'silent'), 'slump', 'surprised'],
        ]),
        gaze: [-0.40, 1, 7.20],
      });
      break;

    case 'never_wild':
      // 18. You see, horse was never wild
      P.push({
        who: 'alexander',
        p: [-0.35, 0, 7.16],
        ...seq(lf, [
          [0, 'wave', 'happy'],
          [W('never_wild', 'wild'), 'talk', 'happy'],
        ]),
        talk: true,
        gaze: 'cam',
      });
      break;

    case 'shadow_fear':
      // 19. It was scared of its own shadow jumping around in front of its hooves (-X)
      P.push({
        who: 'alexander',
        p: [1.28, 0, 6.85],
        view: 'front',
        dir: -1,
        ...seq(lf, [
          [0, 'point', 'proud'],
          [W('shadow_fear', 'shadow'), 'talk', 'smirk'],
          [W('shadow_fear', 'moved'), 'point', 'proud'],
        ]),
        gaze: [-0.95, 0.05, 7.10],
      });
      break;

    case 'turn_around':
      // 20. Everyone tried to beat it. Boy just turned it around
      P.push({
        who: 'alexander',
        p: [-0.38, 0, 7.20],
        ...seq(lf, [
          [0, 'present', 'proud'],
          [W('turn_around', 'turned'), 'proud', 'happy'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'rider',
        p: [0.55, 0, 7.16],
        ...seq(lf, [
          [0, 'shrug', 'sad'],
          [W('turn_around', 'turned'), 'slump', 'sad'],
        ]),
        gaze: [-0.38, 1, 7.20],
      });
      break;

    case 'alexander_reveal':
      // 21. His name was Alexander, Alexander the Great!
      P.push({
        who: 'alexander',
        p: [0.0, 0, 7.20],
        ...seq(lf, [
          [0, 'proud', 'proud'],
          [W('alexander_reveal', 'Alexander'), 'present', 'proud'],
          [W('alexander_reveal', 'Great'), 'cheer', 'proud'],
        ]),
        gaze: 'cam',
      });
      break;

    case 'conquer_world': {
      // 22. That horse carried him across the known world (mounted firmly in saddle astride Bucephalus)
      const g = gallopSaddlePose(lf);
      const tKnown = Math.max(1, W('conquer_world', 'known'));
      P.push({
        who: 'alexander',
        p: [g.saddleX, g.saddleY, 7.04],
        sit: true,
        view: 'front',
        dir: 1,
        ...seq(lf, [
          [0, 'proud', 'proud'],
          [W('conquer_world', 'carried'), 'point', 'proud'],
          [tKnown, 'cheer', 'proud'],
        ]),
        gaze: [g.saddleX + 1.8, 1.25, 7.04],
      });
      break;
    }

    case 'bucephala_city':
      // 23. And when it died, he named a city after it (Alexander standing proudly beside the Bucephala monument)
      P.push({
        who: 'alexander',
        p: [-0.35, 0, 7.15],
        view: 'front',
        dir: 1,
        ...seq(lf, [
          [0, 'cross', 'closed'],
          [W('bucephala_city', 'city'), 'present', 'happy'],
        ]),
        gaze: [0.38, 1.2, 7.05],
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
    clock: 0,
    nStoryCars: 0,
  };
}
