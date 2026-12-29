import React, {useMemo} from 'react';
import * as THREE from 'three';

// Universal Cel & Character Palette
const INK = '#241726';          // Universal plum outline
const COAT = '#181422';         // Obsidian stallion coat
const COAT_FAR = '#110d18';     // Shadowed / far coat
const COAT_LIT = '#2d233c';     // Spine cel highlight
const MANE = '#09070e';         // Midnight flowing mane
const HOOF = '#2c2235';         // Charcoal hoof
const GOLD = '#dca538';         // Macedonian gold trim / horseshoe
const WHITE = '#ffffff';        // Star diamond blaze & eye specular
const SADDLE_BROWN = '#8a4822'; // Royal leather saddle
const SADDLE_DARK = '#5c2d12';  // Saddle shadow
const NOSTRIL = '#24101d';      // Flaring nostril
const EYE_PUPIL = '#140e1c';    // Glossy cartoon eye

export type PartTex = {
  key: string;
  tex: THREE.CanvasTexture;
  w: number;
  h: number;
  ax: number;
  ay: number;
};

const cache = new Map<string, PartTex>();
const ppm = 300; // 300 pixels per meter for sharp 2K linework

function makePart(
  key: string,
  w: number,
  h: number,
  ax: number,
  ay: number,
  draw: (g: CanvasRenderingContext2D) => void
): PartTex {
  const hit = cache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = Math.ceil(w * ppm);
  c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.translate(ax * ppm, ay * ppm);
  g.scale(ppm, ppm);

  draw(g);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay};
  cache.set(key, p);
  return p;
}

/**
 * 1. Bucephalus Complete Torso & Head
 * Continuous, gapless 2.5D cut-out character art facing +X (RIGHT).
 * Local origin (0, 0) is placed EXACTLY at the center top of the saddle seat.
 * Width: 2.10m, Height: 1.45m.
 */
export function horseTorsoTex(isBlink = false): PartTex {
  const key = isBlink ? 'bucephalus_torso_blink' : 'bucephalus_torso_open';
  return makePart(key, 2.10, 1.45, 0.85, 0.65, (g) => {
    // Coordinate Standard:
    // (0, 0) = Saddle center on horse's back.
    // +X = Forward (chest, neck, head).
    // -X = Backward (loin, croup, rump, tail dock).
    // -Y = Upward in 3D (canvas negative Y is 3D +Y).
    // +Y = Downward in 3D (canvas positive Y is 3D -Y).

    // --- MAIN CONTINUOUS TORSO & NECK SILHOUETTE ---
    g.beginPath();
    // Start at wither (front of saddle)
    g.moveTo(0.20, -0.06);
    // Neck crest curving up and forward to poll
    g.bezierCurveTo(0.28, -0.32, 0.42, -0.58, 0.58, -0.72);
    // Poll / crown
    g.lineTo(0.66, -0.70);
    // Forehead and bridge of nose
    g.bezierCurveTo(0.78, -0.66, 0.90, -0.58, 0.98, -0.44);
    // Snout / muzzle tip
    g.bezierCurveTo(1.04, -0.36, 1.00, -0.28, 0.92, -0.26);
    // Chin and jaw curve
    g.bezierCurveTo(0.82, -0.24, 0.74, -0.30, 0.64, -0.36);
    // Throat latch down front of neck to chest
    g.bezierCurveTo(0.55, -0.20, 0.48, 0.05, 0.46, 0.22);
    // Breast / chest curving down
    g.bezierCurveTo(0.44, 0.38, 0.34, 0.44, 0.18, 0.44);
    // Underbelly curving back to flank
    g.bezierCurveTo(0.00, 0.44, -0.22, 0.42, -0.40, 0.36);
    // Lower flank up to rump
    g.bezierCurveTo(-0.52, 0.30, -0.58, 0.15, -0.62, 0.02);
    // Rump curve / dock
    g.bezierCurveTo(-0.64, -0.10, -0.58, -0.18, -0.46, -0.16);
    // Croup, loin, and back returning to saddle
    g.bezierCurveTo(-0.35, -0.15, -0.18, -0.05, 0.00, -0.04);
    g.lineTo(0.20, -0.06);
    g.closePath();

    // Fill Coat
    g.fillStyle = COAT;
    g.fill();

    // TwoTone Spine Highlight
    g.save();
    g.clip();
    g.beginPath();
    g.moveTo(-0.50, -0.18);
    g.bezierCurveTo(-0.25, -0.08, 0.10, -0.10, 0.30, -0.25);
    g.bezierCurveTo(0.42, -0.45, 0.54, -0.62, 0.62, -0.72);
    g.lineTo(0.66, -0.70);
    g.bezierCurveTo(0.54, -0.55, 0.38, -0.35, 0.22, -0.04);
    g.bezierCurveTo(0.00, 0.02, -0.30, -0.02, -0.50, -0.10);
    g.closePath();
    g.fillStyle = COAT_LIT;
    g.fill();
    g.restore();

    // Plum Ink Stroke for Outer Silhouette
    g.strokeStyle = INK;
    g.lineWidth = 0.022;
    g.stroke();

    // --- ALERT POINTED EARS ---
    // Far Ear
    g.beginPath();
    g.moveTo(0.58, -0.70);
    g.lineTo(0.56, -0.88);
    g.lineTo(0.63, -0.74);
    g.closePath();
    g.fillStyle = COAT_FAR;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.016;
    g.stroke();

    // Near Ear
    g.beginPath();
    g.moveTo(0.63, -0.72);
    g.lineTo(0.64, -0.92);
    g.lineTo(0.70, -0.73);
    g.closePath();
    g.fillStyle = COAT;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();
    // Inner ear notch
    g.beginPath();
    g.moveTo(0.64, -0.74);
    g.lineTo(0.65, -0.87);
    g.lineTo(0.68, -0.75);
    g.closePath();
    g.fillStyle = COAT_LIT;
    g.fill();

    // --- FLOWING MIDNIGHT MANE ALONG CREST ---
    g.beginPath();
    g.moveTo(0.62, -0.72);
    // Crest tufts billowing backward
    g.bezierCurveTo(0.52, -0.76, 0.44, -0.68, 0.40, -0.56);
    g.bezierCurveTo(0.32, -0.60, 0.28, -0.48, 0.22, -0.36);
    g.bezierCurveTo(0.16, -0.40, 0.12, -0.28, 0.08, -0.16);
    g.lineTo(0.18, -0.06);
    g.bezierCurveTo(0.24, -0.20, 0.32, -0.40, 0.44, -0.56);
    g.bezierCurveTo(0.50, -0.64, 0.58, -0.68, 0.62, -0.72);
    g.closePath();
    g.fillStyle = MANE;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();

    // Forelock tuft between ears
    g.beginPath();
    g.moveTo(0.68, -0.72);
    g.bezierCurveTo(0.75, -0.76, 0.78, -0.70, 0.74, -0.62);
    g.closePath();
    g.fillStyle = MANE;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.014;
    g.stroke();

    // --- ICONIC WHITE STAR DIAMOND BLAZE ---
    // (Alexander's Bucephalus was named for his forehead star / ox-head mark)
    g.beginPath();
    g.moveTo(0.78, -0.54);
    g.lineTo(0.83, -0.60);
    g.lineTo(0.88, -0.54);
    g.lineTo(0.83, -0.48);
    g.closePath();
    g.fillStyle = WHITE;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.008;
    g.stroke();

    // --- CARTOON REFLECTIVE EYE / 4-FRAME BLINK ---
    if (!isBlink) {
      // Sclera
      g.beginPath();
      g.ellipse(0.72, -0.50, 0.045, 0.038, 0.12, 0, Math.PI * 2);
      g.fillStyle = WHITE;
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.010;
      g.stroke();

      // Pupil
      g.beginPath();
      g.arc(0.73, -0.50, 0.026, 0, Math.PI * 2);
      g.fillStyle = EYE_PUPIL;
      g.fill();

      // Specular Highlight Dot
      g.beginPath();
      g.arc(0.742, -0.512, 0.010, 0, Math.PI * 2);
      g.fillStyle = WHITE;
      g.fill();
    } else {
      // Natural expressive curved blink eyelid line
      g.beginPath();
      g.arc(0.72, -0.50, 0.040, 0.2, Math.PI - 0.2);
      g.strokeStyle = INK;
      g.lineWidth = 0.016;
      g.stroke();
    }

    // --- NOSTRIL & SNOUT ---
    g.beginPath();
    g.ellipse(0.96, -0.32, 0.024, 0.016, -0.25, 0, Math.PI * 2);
    g.fillStyle = NOSTRIL;
    g.fill();

    // Subtle gentle smile line
    g.beginPath();
    g.moveTo(0.92, -0.27);
    g.bezierCurveTo(0.88, -0.26, 0.84, -0.28, 0.82, -0.30);
    g.strokeStyle = INK;
    g.lineWidth = 0.010;
    g.stroke();

    // --- MACEDONIAN BRIDLE & GOLD BIT ---
    // Cheek strap
    g.beginPath();
    g.moveTo(0.67, -0.68);
    g.lineTo(0.86, -0.29);
    g.strokeStyle = SADDLE_DARK;
    g.lineWidth = 0.012;
    g.stroke();

    // Noseband
    g.beginPath();
    g.moveTo(0.82, -0.42);
    g.lineTo(0.89, -0.34);
    g.strokeStyle = SADDLE_DARK;
    g.lineWidth = 0.010;
    g.stroke();

    // Gold Bit Ring
    g.beginPath();
    g.arc(0.86, -0.29, 0.022, 0, Math.PI * 2);
    g.strokeStyle = GOLD;
    g.lineWidth = 0.010;
    g.stroke();

    // --- LEATHER SADDLE & STIRRUP ---
    // Saddle Pad (felt under-cloth)
    g.beginPath();
    g.roundRect(-0.24, -0.08, 0.44, 0.32, 0.06);
    g.fillStyle = SADDLE_DARK;
    g.fill();
    g.strokeStyle = GOLD;
    g.lineWidth = 0.010;
    g.stroke();

    // Saddle Seat (rich brown leather)
    g.beginPath();
    g.roundRect(-0.18, -0.10, 0.36, 0.24, 0.05);
    g.fillStyle = SADDLE_BROWN;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.014;
    g.stroke();

    // Cantle (raised rear backrest)
    g.beginPath();
    g.arc(-0.14, -0.10, 0.045, Math.PI * 0.8, Math.PI * 2.1);
    g.fillStyle = SADDLE_BROWN;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.012;
    g.stroke();

    // Pommel / Horn (front)
    g.beginPath();
    g.arc(0.14, -0.09, 0.040, 0, Math.PI * 2);
    g.fillStyle = SADDLE_BROWN;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.012;
    g.stroke();

    // Stirrup Leather Strap
    g.beginPath();
    g.moveTo(0.00, 0.06);
    g.lineTo(0.00, 0.36);
    g.strokeStyle = INK;
    g.lineWidth = 0.012;
    g.stroke();

    // Golden Horseshoe Stirrup Iron
    g.beginPath();
    g.arc(0.00, 0.38, 0.042, 0, Math.PI, false);
    g.strokeStyle = GOLD;
    g.lineWidth = 0.014;
    g.stroke();
  });
}

/**
 * 2. Upper Front Leg (Shoulder to Knee)
 * Pivot (0, 0) is at shoulder.
 * Width: 0.30m, Height: 0.46m.
 */
export function horseLegFrontUpperTex(far = false): PartTex {
  const key = far ? 'horse_fu_far' : 'horse_fu_near';
  return makePart(key, 0.34, 0.48, 0.17, 0.08, (g) => {
    g.beginPath();
    g.moveTo(-0.06, 0.00);
    g.bezierCurveTo(-0.08, 0.14, -0.06, 0.28, -0.04, 0.36);
    g.lineTo(0.04, 0.36);
    g.bezierCurveTo(0.06, 0.28, 0.08, 0.14, 0.06, 0.00);
    g.closePath();
    g.fillStyle = far ? COAT_FAR : COAT;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.016;
    g.stroke();
  });
}

/**
 * 3. Lower Front Leg (Knee, Cannon bone, Ankle & Hoof)
 * Pivot (0, 0) is at knee.
 * Width: 0.26m, Height: 0.52m.
 */
export function horseLegFrontLowerTex(far = false): PartTex {
  const key = far ? 'horse_fl_far' : 'horse_fl_near';
  return makePart(key, 0.30, 0.54, 0.15, 0.06, (g) => {
    // Cannon bone
    g.beginPath();
    g.moveTo(-0.035, 0.00);
    g.lineTo(-0.030, 0.34);
    g.lineTo(0.030, 0.34);
    g.lineTo(0.035, 0.00);
    g.closePath();
    g.fillStyle = far ? COAT_FAR : COAT;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.015;
    g.stroke();

    // Solid Hoof
    g.beginPath();
    g.moveTo(-0.042, 0.34);
    g.lineTo(-0.058, 0.42);
    g.lineTo(0.058, 0.42);
    g.lineTo(0.042, 0.34);
    g.closePath();
    g.fillStyle = HOOF;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.015;
    g.stroke();

    // Golden Horseshoe bottom rim
    g.beginPath();
    g.moveTo(-0.058, 0.42);
    g.lineTo(0.058, 0.42);
    g.strokeStyle = GOLD;
    g.lineWidth = 0.009;
    g.stroke();
  });
}

/**
 * 4. Upper Rear Leg (Haunch & Thigh)
 * Pivot (0, 0) is at hip joint.
 * Width: 0.38m, Height: 0.52m.
 */
export function horseLegRearUpperTex(far = false): PartTex {
  const key = far ? 'horse_ru_far' : 'horse_ru_near';
  return makePart(key, 0.42, 0.54, 0.20, 0.08, (g) => {
    g.beginPath();
    g.moveTo(-0.11, 0.00);
    g.bezierCurveTo(-0.15, 0.16, -0.13, 0.32, -0.06, 0.40);
    g.lineTo(0.06, 0.40);
    g.bezierCurveTo(0.12, 0.28, 0.14, 0.14, 0.09, 0.00);
    g.closePath();
    g.fillStyle = far ? COAT_FAR : COAT;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();
  });
}

/**
 * 5. Lower Rear Leg (Hock point, Cannon bone & Hoof)
 * Pivot (0, 0) is at hock joint.
 * Width: 0.28m, Height: 0.54m.
 */
export function horseLegRearLowerTex(far = false): PartTex {
  const key = far ? 'horse_rl_far' : 'horse_rl_near';
  return makePart(key, 0.32, 0.56, 0.15, 0.06, (g) => {
    // Hock & Cannon bone
    g.beginPath();
    g.moveTo(-0.045, 0.00);
    g.lineTo(-0.075, 0.07); // backward hock point
    g.lineTo(-0.030, 0.36);
    g.lineTo(0.030, 0.36);
    g.lineTo(0.045, 0.00);
    g.closePath();
    g.fillStyle = far ? COAT_FAR : COAT;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.015;
    g.stroke();

    // Hoof
    g.beginPath();
    g.moveTo(-0.042, 0.36);
    g.lineTo(-0.058, 0.44);
    g.lineTo(0.058, 0.44);
    g.lineTo(0.042, 0.36);
    g.closePath();
    g.fillStyle = HOOF;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.015;
    g.stroke();

    // Golden Horseshoe
    g.beginPath();
    g.moveTo(-0.058, 0.44);
    g.lineTo(0.058, 0.44);
    g.strokeStyle = GOLD;
    g.lineWidth = 0.009;
    g.stroke();
  });
}

/**
 * 6. Flowing Multi-Strand Tail
 * Pivot (0, 0) is at rump dock.
 * Width: 0.55m, Height: 0.95m.
 */
export function horseTailTex(): PartTex {
  return makePart('horse_tail', 0.58, 0.98, 0.15, 0.10, (g) => {
    g.beginPath();
    g.moveTo(0.00, 0.00);
    g.bezierCurveTo(-0.16, 0.10, -0.28, 0.32, -0.24, 0.54);
    g.bezierCurveTo(-0.20, 0.72, -0.10, 0.82, 0.04, 0.86);
    g.bezierCurveTo(-0.02, 0.68, -0.06, 0.46, -0.04, 0.26);
    g.closePath();
    g.fillStyle = MANE;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();

    // Inner hair highlight strands
    g.beginPath();
    g.moveTo(-0.09, 0.20);
    g.bezierCurveTo(-0.20, 0.38, -0.16, 0.58, -0.03, 0.76);
    g.strokeStyle = COAT_LIT;
    g.lineWidth = 0.010;
    g.stroke();
  });
}

/**
 * 7. Dramatic Ground Shadow Silhouette (Shot 19: "scared of its own shadow")
 * Drawn on an offscreen opaque canvas and composited once onto the ground texture
 * so intersecting anatomical shapes never double-darken into weird polygon seams.
 * Orientation under rotation=[-PI/2, 0, 0]:
 *   -X = west (stretched out in front of horse away from eastern morning sun)
 *   +X = east (connecting back toward the horse's hooves)
 *   -Y (-Z world) = upper profile (ears, flaring mane crest, arched back, tail)
 *   +Y (+Z world) = lower ground line (belly, planted & pawing hooves)
 */
export function horseShadowTex(): PartTex {
  const w = 2.60;
  const h = 1.70;
  const ax = 1.30;
  const ay = 0.85;
  return makePart('horse_ground_shadow', w, h, ax, ay, (g) => {
    const sil = document.createElement('canvas');
    sil.width = g.canvas.width;
    sil.height = g.canvas.height;
    const s = sil.getContext('2d')!;
    s.lineJoin = 'round';
    s.lineCap = 'round';
    s.translate(ax * ppm, ay * ppm);
    s.scale(ppm, ppm);
    s.fillStyle = '#14091d';

    // 1. Continuous Stallion Silhouette: back -> tail -> primary hind leg -> belly -> chest -> neck -> parted snout -> ears -> flaring mane
    s.beginPath();
    // Withers & arched back
    s.moveTo(0.06, -0.28);
    s.bezierCurveTo(0.28, -0.26, 0.50, -0.32, 0.72, -0.28);
    // Croup & billowing horsehair tail streaming backward (+X)
    s.bezierCurveTo(0.86, -0.26, 1.00, -0.32, 1.15, -0.14);
    s.bezierCurveTo(1.20, -0.05, 1.19, 0.04, 1.14, 0.08);
    s.bezierCurveTo(1.10, -0.02, 1.02, -0.10, 0.94, -0.12);
    // Rear haunch, pointed hock, cannon, & hoof anchored toward horse
    s.bezierCurveTo(0.98, 0.02, 0.98, 0.14, 1.05, 0.25);
    s.lineTo(1.06, 0.42);
    s.lineTo(1.13, 0.47);
    s.lineTo(1.01, 0.48);
    s.lineTo(0.97, 0.42);
    s.lineTo(0.93, 0.27);
    s.bezierCurveTo(0.84, 0.19, 0.78, 0.13, 0.70, 0.09);
    // Tight flank & muscular underbelly
    s.bezierCurveTo(0.46, 0.14, 0.22, 0.14, 0.02, 0.07);
    // Deep breast & throat latch curving up-forward (-X)
    s.bezierCurveTo(-0.14, 0.02, -0.28, -0.06, -0.44, -0.20);
    s.bezierCurveTo(-0.56, -0.30, -0.66, -0.35, -0.74, -0.34);
    // Terrified open mouth: lower jaw -> cleft -> upper muzzle -> flared nostril -> nasal bridge
    s.lineTo(-0.92, -0.20);
    s.lineTo(-0.96, -0.23);
    s.lineTo(-0.82, -0.31);
    s.lineTo(-1.05, -0.26);
    s.bezierCurveTo(-1.10, -0.29, -1.10, -0.36, -1.03, -0.40);
    s.bezierCurveTo(-0.91, -0.47, -0.79, -0.54, -0.68, -0.56);
    // Forelock spike + Alert Pointed Ears (twin crisp peaks)
    s.lineTo(-0.77, -0.60);
    s.lineTo(-0.67, -0.58);
    s.lineTo(-0.77, -0.76); // front ear tip
    s.lineTo(-0.62, -0.61);
    s.lineTo(-0.63, -0.78); // back ear tip
    s.lineTo(-0.53, -0.59);
    // Four wild billowing mane locks flying off the panicked neck crest
    s.bezierCurveTo(-0.46, -0.67, -0.43, -0.71, -0.39, -0.73);
    s.lineTo(-0.41, -0.57);
    s.bezierCurveTo(-0.33, -0.64, -0.28, -0.67, -0.23, -0.67);
    s.lineTo(-0.27, -0.49);
    s.bezierCurveTo(-0.19, -0.56, -0.14, -0.57, -0.08, -0.56);
    s.lineTo(-0.12, -0.39);
    s.bezierCurveTo(-0.04, -0.45, 0.01, -0.44, 0.06, -0.42);
    s.closePath();
    s.fill();

    // 2. Second Rear Leg (stamping slightly forward-left)
    s.beginPath();
    s.moveTo(0.76, 0.05);
    s.bezierCurveTo(0.78, 0.16, 0.80, 0.24, 0.82, 0.28);
    s.lineTo(0.75, 0.43);
    s.lineTo(0.66, 0.45);
    s.lineTo(0.66, 0.40);
    s.lineTo(0.72, 0.27);
    s.bezierCurveTo(0.68, 0.19, 0.63, 0.12, 0.58, 0.08);
    s.closePath();
    s.fill();

    // 3. Braced Right Front Leg (touching dirt under shoulder)
    s.beginPath();
    s.moveTo(0.14, 0.02);
    s.bezierCurveTo(0.20, 0.14, 0.24, 0.24, 0.25, 0.31);
    s.lineTo(0.30, 0.45);
    s.lineTo(0.21, 0.47);
    s.lineTo(0.19, 0.42);
    s.lineTo(0.16, 0.28);
    s.bezierCurveTo(0.10, 0.18, 0.04, 0.10, 0.00, 0.06);
    s.closePath();
    s.fill();

    // 4. Dynamic Pawing Left Foreleg (muscular shoulder -> bent knee -> uncrossed cannon & hoof kicking -X)
    s.beginPath();
    s.moveTo(-0.04, -0.05);
    s.bezierCurveTo(-0.18, 0.04, -0.33, 0.14, -0.45, 0.24); // front edge down to bent knee
    s.bezierCurveTo(-0.47, 0.28, -0.45, 0.32, -0.41, 0.34); // rounded knee cap
    s.lineTo(-0.34, 0.41); // front edge of bent cannon bone
    s.lineTo(-0.33, 0.48); // hoof front toe
    s.lineTo(-0.20, 0.47); // hoof sole & heel
    s.lineTo(-0.23, 0.40); // back edge of fetlock
    s.lineTo(-0.31, 0.30); // back edge of cannon behind knee
    s.bezierCurveTo(-0.25, 0.23, -0.13, 0.15, 0.04, 0.06); // back of forearm rooted cleanly in chest
    s.closePath();
    s.fill();

    // Composite unified offscreen silhouette once onto g (zero overlapping alpha seams!)
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if ('filter' in g) g.filter = 'blur(3.5px)';
    g.globalAlpha = 0.22;
    g.drawImage(sil, 0, 0);
    if ('filter' in g) g.filter = 'blur(1.2px)';
    g.globalAlpha = 0.64;
    g.drawImage(sil, 0, 0);
    if ('filter' in g) g.filter = 'none';
    g.restore();
  });
}

const unitPlane = new THREE.PlaneGeometry(1, 1);
const NOINK = 3;

/** Render a single 2.5D planar part */
export const HorsePartMesh: React.FC<{
  p: PartTex;
  x?: number;
  y?: number;
  z?: number;
  sx?: number;
  sy?: number;
}> = ({p, x = 0, y = 0, z = 0, sx = 1, sy = 1}) => {
  const mat = useMemo(() => {
    const isShadow = p.key === 'horse_ground_shadow';
    return new THREE.MeshBasicMaterial({
      map: p.tex,
      transparent: true,
      alphaTest: isShadow ? 0.02 : 0.2,
      depthWrite: !isShadow,
      side: THREE.DoubleSide,
    });
  }, [p.key]);

  return (
    <mesh
      geometry={unitPlane}
      material={mat}
      position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]}
      scale={[p.w * sx, p.h * sy, 1]}
      layers={NOINK}
    />
  );
};
