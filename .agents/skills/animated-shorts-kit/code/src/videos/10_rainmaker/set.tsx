// 3D Set & Environments for 10_rainmaker (The Rainmaker Who Drowned San Diego)
// Universal Rule 18: Literal narrative set theming, rich distinct environments, & STRICT BAN on raw primitive flora/buildings
// Universal Rule 20: Inverted-hull dark plum outline shading (BackSide #241726)
// Universal Rule 21: Seated character kinematics & seat depth staging
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import {lookToon} from '../../engine/look/look';
import {SHOTS as S} from './timeline';

type P = {f: number; [key: string]: any};

export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'rainmaker/voice.wav',
  bed: 'rainmaker/music.wav',
  bedVolume: 0.22,
};

export const useSetData = () => null;

// =====================================================================
// SHARED GEOMETRIES, DETERMINISTIC PRNG & CONSTANTS
// =====================================================================
const NOINK = 3;
const INK_HEX = '#241726';
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const UNIT_TORUS = new THREE.TorusGeometry(0.46, 0.055, 10, 28);

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvasTex(c: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  return t;
}

// =====================================================================
// LOOKTOON MATERIALS & INVERTED-HULL OUTLINE SHADER
// =====================================================================
const INK_OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: INK_HEX,
  side: THREE.BackSide,
});

const DESERT_DIRT_MAT = lookToon({color: '#c29b68'});
const RESERVOIR_STONE_MAT = lookToon({color: '#64748b'});
const WOOD_DARK_MAT = lookToon({color: '#451a03'});
const WOOD_LIGHT_MAT = lookToon({color: '#b45309'});
const BOARDWALK_MAT = lookToon({color: '#cca06e'});
const BRICK_TRIM_MAT = lookToon({color: '#d6d3d1'});
const STOREFRONT_CREAM_MAT = lookToon({color: '#fef3c7'});
const STOREFRONT_TEAL_MAT = lookToon({color: '#0f766e'});
const AWNING_RED_MAT = lookToon({color: '#b91c1c'});
const AWNING_BLUE_MAT = lookToon({color: '#1e3a8a'});
const ROOM_WALL_MAT = lookToon({color: '#f8f6f0'});
const WAINSCOT_MAT = lookToon({color: '#78350f'});
const DESK_OAK_MAT = lookToon({color: '#78350f'});
const CHAIR_LEATHER_MAT = lookToon({color: '#7f1d1d'});
const BLUEPRINT_MAT = lookToon({color: '#1d4ed8'});
const TOWER_TIMBER_MAT = lookToon({color: '#78350f'});
const CAULDRON_IRON_MAT = lookToon({color: '#27272a'});
const ROWBOAT_WOOD_MAT = lookToon({color: '#92400e'});
const VINTAGE_CAR_MAT = lookToon({color: '#1e1b4b'});
const MARBLE_STEPS_MAT = lookToon({color: '#cbd5e1'});
const MARBLE_COLUMN_MAT = lookToon({color: '#e2e8f0'});
const BRONZE_DOOR_MAT = lookToon({color: '#78350f'});
const BRONZE_PANEL_MAT = lookToon({color: '#b45309'});
const LAWSUIT_PAPER_MAT = lookToon({color: '#fef9c3'});
const BRASS_LAMP_MAT = lookToon({color: '#d97706'});
const GREEN_SHADE_MAT = lookToon({color: '#15803d'});
const SHINGLE_ROOF_MAT = lookToon({color: '#475569'});
const SANDBAG_MAT = lookToon({color: '#a8a29e'});
const FEDORA_MAT = lookToon({color: '#1e293b'});

// =====================================================================
// RICH DYNAMIC CANVAS2D TEXTURES (Painterly plum-ink style)
// =====================================================================

// 1. ORGANIC PINE TREE TEXTURE (Laguna Mountains - Scalloped Boughs, Bark Grain & Needle Fringe)
let lagunaPineTex: THREE.CanvasTexture | null = null;
export function getLagunaPineMat(): THREE.MeshBasicMaterial {
  if (!lagunaPineTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 1024);

    // Trunk with flared root base
    g.beginPath();
    g.moveTo(222, 1020);
    g.quadraticCurveTo(234, 880, 240, 520);
    g.lineTo(272, 520);
    g.quadraticCurveTo(278, 880, 290, 1020);
    g.closePath();
    g.fillStyle = '#4a2f20';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = INK_HEX;
    g.stroke();

    // Bark grain texture strokes
    g.strokeStyle = '#2e1b10';
    g.lineWidth = 3;
    for (let y = 540; y < 1000; y += 28) {
      g.beginPath();
      g.moveTo(244, y);
      g.lineTo(268, y + 12);
      g.stroke();
    }

    // 5 Tiered scalloped pine boughs
    const tiers = [
      {topY: 75, botY: 280, w: 145},
      {topY: 195, botY: 430, w: 225},
      {topY: 335, botY: 590, w: 305},
      {topY: 475, botY: 750, w: 385},
      {topY: 625, botY: 910, w: 465},
    ];

    for (let i = tiers.length - 1; i >= 0; i--) {
      const {topY, botY, w} = tiers[i];
      const cx = 256;
      g.beginPath();
      g.moveTo(cx, topY);
      g.quadraticCurveTo(cx - w * 0.3, (topY + botY) * 0.5, cx - w * 0.5, botY);
      const scallops = 8;
      const step = w / scallops;
      for (let s = 0; s < scallops; s++) {
        const sx1 = cx - w * 0.5 + s * step;
        const sx2 = sx1 + step;
        g.quadraticCurveTo((sx1 + sx2) * 0.5, botY + (s % 2 === 0 ? 16 : 8), sx2, botY);
      }
      g.quadraticCurveTo(cx + w * 0.3, (topY + botY) * 0.5, cx, topY);
      g.closePath();

      const grad = g.createLinearGradient(0, topY, 0, botY + 16);
      grad.addColorStop(0, '#2d6a4f');
      grad.addColorStop(0.5, '#1b4332');
      grad.addColorStop(1, '#0f291e');
      g.fillStyle = grad;
      g.fill();
      g.lineWidth = 10;
      g.strokeStyle = INK_HEX;
      g.stroke();

      // Multi-tone needle fringe strokes along bough bottom
      g.strokeStyle = '#52b788';
      g.lineWidth = 3.5;
      for (let nx = cx - w * 0.44; nx <= cx + w * 0.44; nx += 18) {
        g.beginPath();
        g.moveTo(nx, botY - 12);
        g.lineTo(nx + (nx < cx ? -6 : 6), botY + 6);
        g.stroke();
      }
    }

    lagunaPineTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: lagunaPineTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 1B. CALIFORNIA FAN PALM TEXTURE (1916 San Diego Boulevards & Plaza)
let palmTex: THREE.CanvasTexture | null = null;
export function getPalmMat(): THREE.MeshBasicMaterial {
  if (!palmTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 1024);

    // Gently curved palm trunk
    g.beginPath();
    g.moveTo(234, 1020);
    g.quadraticCurveTo(215, 650, 246, 260);
    g.lineTo(272, 260);
    g.quadraticCurveTo(250, 650, 278, 1020);
    g.closePath();
    const tGrad = g.createLinearGradient(220, 260, 285, 1020);
    tGrad.addColorStop(0, '#92400e');
    tGrad.addColorStop(0.5, '#78350f');
    tGrad.addColorStop(1, '#451a03');
    g.fillStyle = tGrad;
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = INK_HEX;
    g.stroke();

    // Diamond ring scars along trunk
    g.strokeStyle = '#2e1b10';
    g.lineWidth = 3;
    for (let y = 300; y < 990; y += 30) {
      const cx = 256 - Math.sin((y / 1024) * Math.PI) * 14;
      g.beginPath();
      g.moveTo(cx - 16, y);
      g.quadraticCurveTo(cx, y + 8, cx + 16, y);
      g.stroke();
    }

    // Radiating serrated palm fronds
    const fronds = [
      {ang: -2.4, len: 210, col: '#1b4332'},
      {ang: -0.7, len: 210, col: '#1b4332'},
      {ang: -2.9, len: 195, col: '#2d6a4f'},
      {ang: -0.2, len: 195, col: '#2d6a4f'},
      {ang: -1.9, len: 220, col: '#40916c'},
      {ang: -1.2, len: 220, col: '#40916c'},
      {ang: -1.55, len: 190, col: '#52b788'},
    ];

    const cx = 258;
    const cy = 260;
    for (const fr of fronds) {
      g.save();
      g.translate(cx, cy);
      g.rotate(fr.ang);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(fr.len * 0.45, -45, fr.len, 28);
      for (let s = 10; s >= 1; s--) {
        const lx = (s / 10) * fr.len;
        const ly = 28 * (s / 10) + (s % 2 === 0 ? 18 : 6);
        g.lineTo(lx, ly);
      }
      g.closePath();
      g.fillStyle = fr.col;
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = INK_HEX;
      g.stroke();

      // Central frond rib
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(fr.len * 0.45, -24, fr.len * 0.92, 16);
      g.lineWidth = 4;
      g.strokeStyle = '#a3e635';
      g.stroke();
      g.restore();
    }

    palmTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: palmTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 1C. ORGANIC SAGUARO CACTUS TEXTURE (Scene 1 - Zero raw cylinders!)
let saguaroTex: THREE.CanvasTexture | null = null;
export function getSaguaroMat(): THREE.MeshBasicMaterial {
  if (!saguaroTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 768);

    const drawArm = (pts: [number, number][], width: number) => {
      g.lineCap = 'round';
      g.lineJoin = 'round';
      // Ink outline pass
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.lineWidth = width + 18;
      g.strokeStyle = INK_HEX;
      g.stroke();

      // Main cactus green gradient body
      const grad = g.createLinearGradient(120, 80, 390, 740);
      grad.addColorStop(0, '#84cc16');
      grad.addColorStop(0.5, '#4d7c0f');
      grad.addColorStop(1, '#365314');
      g.lineWidth = width;
      g.strokeStyle = grad;
      g.stroke();

      // Vertical pleated rib lines
      g.lineWidth = 3;
      g.strokeStyle = '#1a2e05';
      for (const off of [-width * 0.24, 0, width * 0.24]) {
        g.beginPath();
        g.moveTo(pts[0][0] + off, pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] + off, pts[i][1]);
        g.stroke();
      }
    };

    // Left bent arm
    drawArm(
      [
        [256, 430],
        [156, 430],
        [146, 395],
        [146, 220],
      ],
      56,
    );
    // Right bent arm
    drawArm(
      [
        [256, 360],
        [360, 360],
        [372, 325],
        [372, 165],
      ],
      52,
    );
    // Main center trunk
    drawArm(
      [
        [256, 750],
        [256, 110],
      ],
      76,
    );

    // Cactus spine ticks along silhouettes
    g.strokeStyle = '#fef3c7';
    g.lineWidth = 2.5;
    for (let y = 140; y < 720; y += 36) {
      g.beginPath();
      g.moveTo(212, y);
      g.lineTo(198, y - 6);
      g.moveTo(300, y);
      g.lineTo(314, y - 6);
      g.stroke();
    }

    // Small blooming desert bud on crown
    g.beginPath();
    g.arc(256, 72, 14, 0, Math.PI * 2);
    g.fillStyle = '#fef08a';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK_HEX;
    g.stroke();

    saguaroTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: saguaroTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 1D. WITHERED DRY CORNSTALK TEXTURE (Scene 1 - Zero cones/cylinders!)
let dryCornTex: THREE.CanvasTexture | null = null;
export function getDryCornstalkMat(): THREE.MeshBasicMaterial {
  if (!dryCornTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 512);

    // Bent segmented stalk
    g.beginPath();
    g.moveTo(122, 508);
    g.quadraticCurveTo(116, 300, 142, 95);
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.strokeStyle = INK_HEX;
    g.stroke();
    g.lineWidth = 10;
    g.strokeStyle = '#b45309';
    g.stroke();

    // Drooping withered curled leaves
    const leaves = [
      {y: 400, dir: -1, len: 86},
      {y: 325, dir: 1, len: 92},
      {y: 250, dir: -1, len: 78},
      {y: 180, dir: 1, len: 70},
    ];
    for (const lf of leaves) {
      const sx = 128 + (lf.y < 250 ? 6 : 0);
      g.beginPath();
      g.moveTo(sx, lf.y);
      g.quadraticCurveTo(sx + lf.dir * lf.len * 0.6, lf.y - 35, sx + lf.dir * lf.len, lf.y + 42);
      g.quadraticCurveTo(sx + lf.dir * lf.len * 0.5, lf.y - 5, sx, lf.y + 14);
      g.closePath();
      g.fillStyle = lf.dir > 0 ? '#d97706' : '#a16207';
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    // Dry drooping tassel at top
    for (let t = -2; t <= 2; t++) {
      g.beginPath();
      g.moveTo(142, 95);
      g.quadraticCurveTo(142 + t * 18, 45, 142 + t * 28, 70);
      g.lineWidth = 4;
      g.strokeStyle = '#ca8a04';
      g.stroke();
    }

    dryCornTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: dryCornTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 1E. GNARLED DEAD LAKEBED STUMP TEXTURE (Scene 2 - Zero raw cylinders!)
let deadStumpTex: THREE.CanvasTexture | null = null;
export function getDeadStumpMat(): THREE.MeshBasicMaterial {
  if (!deadStumpTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 512);

    g.beginPath();
    g.moveTo(90, 495);
    g.quadraticCurveTo(175, 430, 185, 220);
    g.lineTo(145, 140);
    g.lineTo(185, 155);
    g.lineTo(225, 95);
    g.lineTo(260, 195);
    g.lineTo(315, 130);
    g.lineTo(335, 165);
    g.lineTo(310, 260);
    g.quadraticCurveTo(330, 430, 425, 495);
    g.closePath();

    const grad = g.createLinearGradient(130, 120, 390, 495);
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.5, '#5c3d28');
    grad.addColorStop(1, '#3e2723');
    g.fillStyle = grad;
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = INK_HEX;
    g.stroke();

    // Bark cracks & hollow knot
    g.strokeStyle = '#241726';
    g.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      const bx = 190 + i * 22;
      g.beginPath();
      g.moveTo(bx, 240 + (i % 2) * 30);
      g.quadraticCurveTo(bx - 10, 360, bx + (i - 3) * 14, 480);
      g.stroke();
    }
    g.beginPath();
    g.ellipse(250, 320, 22, 34, 0.1, 0, Math.PI * 2);
    g.fillStyle = '#1c1917';
    g.fill();
    g.stroke();

    deadStumpTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: deadStumpTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 1F. FOREGROUND GRASS & DESERT SCRUB TUFTS (matching /ref/002.png grass richness)
let mountainGrassTex: THREE.CanvasTexture | null = null;
export function getMountainGrassMat(): THREE.MeshBasicMaterial {
  if (!mountainGrassTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 256);
    const rnd = mulberry32(901);

    for (let i = 0; i < 18; i++) {
      const bx = 36 + (i / 17) * 184 + (rnd() - 0.5) * 12;
      const h = 95 + rnd() * 115;
      const lean = (bx - 128) * 0.48 + (rnd() - 0.5) * 28;
      g.beginPath();
      g.moveTo(bx - 10, 252);
      g.quadraticCurveTo(bx + lean * 0.35, 252 - h * 0.55, bx + lean, 252 - h);
      g.quadraticCurveTo(bx + lean * 0.45 + 10, 252 - h * 0.5, bx + 10, 252);
      g.closePath();
      g.fillStyle = i % 3 === 0 ? '#84cc16' : i % 3 === 1 ? '#4d7c0f' : '#22c55e';
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    mountainGrassTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: mountainGrassTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

let dryScrubTex: THREE.CanvasTexture | null = null;
export function getDryScrubMat(): THREE.MeshBasicMaterial {
  if (!dryScrubTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 256);
    const rnd = mulberry32(417);

    for (let i = 0; i < 16; i++) {
      const bx = 40 + (i / 15) * 176 + (rnd() - 0.5) * 12;
      const h = 70 + rnd() * 95;
      const lean = (bx - 128) * 0.55 + (rnd() - 0.5) * 32;
      g.beginPath();
      g.moveTo(bx - 7, 250);
      g.quadraticCurveTo(bx + lean * 0.4, 250 - h * 0.6, bx + lean, 250 - h);
      g.quadraticCurveTo(bx + lean * 0.5 + 7, 250 - h * 0.5, bx + 7, 250);
      g.closePath();
      g.fillStyle = i % 3 === 0 ? '#ca8a04' : i % 3 === 1 ? '#a16207' : '#d97706';
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    dryScrubTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: dryScrubTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 1G. CITY HALL ORNAMENTAL URN FOLIAGE (Replaces raw red cones in Scene 10!)
let urnFoliageTex: THREE.CanvasTexture | null = null;
export function getUrnFoliageMat(): THREE.MeshBasicMaterial {
  if (!urnFoliageTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 256);

    // Cascading green fern fronds
    const fronds = [-1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1];
    for (const ang of fronds) {
      g.save();
      g.translate(128, 225);
      g.rotate(ang);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-22, -70, 0, -135);
      g.quadraticCurveTo(22, -70, 0, 0);
      g.fillStyle = '#15803d';
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = INK_HEX;
      g.stroke();
      g.restore();
    }

    // Lush crimson & gold blossom clusters
    const blooms = [
      {x: 128, y: 115, r: 28, col: '#dc2626'},
      {x: 90, y: 145, r: 24, col: '#b91c1c'},
      {x: 166, y: 145, r: 24, col: '#b91c1c'},
      {x: 112, y: 168, r: 22, col: '#ef4444'},
      {x: 146, y: 168, r: 22, col: '#ef4444'},
      {x: 128, y: 88, r: 18, col: '#facc15'},
    ];
    for (const b of blooms) {
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      g.fillStyle = b.col;
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    urnFoliageTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: urnFoliageTex!,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
}

// 2. PARCHED CRACKED DROUGHT TERRAIN TEXTURE (Scene 1 & 2)
let parchedDroughtTex: THREE.CanvasTexture | null = null;
export function getParchedDroughtMat(): THREE.MeshToonMaterial {
  if (!parchedDroughtTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(101);

    g.fillStyle = '#c89f6d';
    g.fillRect(0, 0, 1024, 1024);

    // Sunbaked bleach patches
    g.fillStyle = 'rgba(254, 240, 138, 0.18)';
    for (let i = 0; i < 28; i++) {
      g.beginPath();
      g.arc(rnd() * 1024, rnd() * 1024, 40 + rnd() * 65, 0, Math.PI * 2);
      g.fill();
    }

    // Deep polygonal dried mud fissures
    g.strokeStyle = '#3b2416';
    g.lineWidth = 4.5;
    for (let i = 0; i < 48; i++) {
      let x = (i % 7) * 150 + 30 + (rnd() - 0.5) * 45;
      let y = Math.floor(i / 7) * 150 + 30 + (rnd() - 0.5) * 45;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rnd() - 0.5) * 95;
        y += (rnd() - 0.5) * 95;
        g.lineTo(x, y);
      }
      g.stroke();
    }

    // Dry sand granules & pebble specks
    g.fillStyle = '#9c6e41';
    for (let i = 0; i < 1400; i++) {
      g.fillRect(rnd() * 1024, rnd() * 1024, 3 + rnd() * 3, 3 + rnd() * 3);
    }

    parchedDroughtTex = makeCanvasTex(c, true);
    parchedDroughtTex.repeat.set(6, 6);
  }
  return lookToon({map: parchedDroughtTex!});
}

// 2B. MOUNTAIN MEADOW & DIRT CLEARING GROUND (Scene 5)
let mountainGroundTex: THREE.CanvasTexture | null = null;
export function getMountainGroundMat(): THREE.MeshToonMaterial {
  if (!mountainGroundTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(505);

    g.fillStyle = '#3f6212';
    g.fillRect(0, 0, 1024, 1024);

    // Grass strokes
    g.strokeStyle = '#65a30d';
    g.lineWidth = 3;
    for (let i = 0; i < 3200; i++) {
      const x = rnd() * 1024;
      const y = rnd() * 1024;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 7, y - (8 + rnd() * 12));
      g.stroke();
    }

    // Packed dirt clearing around tower center
    g.beginPath();
    g.ellipse(512, 512, 235, 340, 0, 0, Math.PI * 2);
    g.fillStyle = '#9a7148';
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = '#5c3d28';
    g.stroke();

    // Scattered pebbles
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 === 0 ? '#78716c' : '#57534e';
      g.beginPath();
      g.arc(330 + rnd() * 364, 220 + rnd() * 584, 3 + rnd() * 5, 0, Math.PI * 2);
      g.fill();
    }

    mountainGroundTex = makeCanvasTex(c, true);
  }
  return lookToon({map: mountainGroundTex!});
}

// 3. CYCLOPEAN STONE DAM MASONRY TEXTURE (Scene 2 & 8 - matching castle masonry in /ref/002.png)
let damMasonryTex: THREE.CanvasTexture | null = null;
export function getDamMasonryMat(): THREE.MeshToonMaterial {
  if (!damMasonryTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(208);

    g.fillStyle = '#78716c';
    g.fillRect(0, 0, 1024, 1024);

    const rowH = 96;
    const blockW = 220;
    const tones = ['#78716c', '#827c75', '#6b6661', '#8d8780', '#706b65'];
    for (let y = 0; y < 1024; y += rowH) {
      const offset = (Math.floor(y / rowH) % 2) * 110;
      for (let x = offset - blockW; x < 1024; x += blockW) {
        g.fillStyle = tones[Math.floor(rnd() * tones.length)];
        g.fillRect(x, y, blockW, rowH);

        // Chiseled mortar border
        g.strokeStyle = INK_HEX;
        g.lineWidth = 6;
        g.strokeRect(x, y, blockW, rowH);

        // Sunlit stone top-left bevel highlight
        g.strokeStyle = 'rgba(245, 245, 244, 0.28)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x + 5, y + rowH - 6);
        g.lineTo(x + 5, y + 5);
        g.lineTo(x + blockW - 6, y + 5);
        g.stroke();

        // Shadow bottom-right bevel
        g.strokeStyle = 'rgba(28, 25, 23, 0.42)';
        g.beginPath();
        g.moveTo(x + 6, y + rowH - 5);
        g.lineTo(x + blockW - 5, y + rowH - 5);
        g.lineTo(x + blockW - 5, y + 6);
        g.stroke();
      }
    }

    // Mineral water-stain streaks & weathered damp patches
    g.fillStyle = 'rgba(30, 41, 59, 0.26)';
    for (let i = 0; i < 20; i++) {
      const sx = rnd() * 1024;
      g.fillRect(sx, 0, 10 + rnd() * 22, 1024);
    }

    damMasonryTex = makeCanvasTex(c, true);
  }
  return lookToon({map: damMasonryTex!});
}

// 4. 1916 HISTORIC BRICK MASONRY TEXTURE (Used on 3D HistoricBuilding walls)
let brickFacadeTex: THREE.CanvasTexture | null = null;
export function getBrickFacadeMat(): THREE.MeshToonMaterial {
  if (!brickFacadeTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(316);

    g.fillStyle = '#a33226';
    g.fillRect(0, 0, 512, 512);

    const bH = 24;
    const bW = 64;
    const brickCols = ['#a33226', '#b33b2c', '#912a20', '#ba4832', '#9c3224'];
    for (let y = 0; y < 512; y += bH) {
      const shift = (Math.floor(y / bH) % 2) * (bW / 2);
      for (let x = shift - bW; x < 512; x += bW) {
        g.fillStyle = brickCols[Math.floor(rnd() * brickCols.length)];
        g.fillRect(x + 2, y + 2, bW - 4, bH - 4);
        g.strokeStyle = '#5c1914';
        g.lineWidth = 2.5;
        g.strokeRect(x, y, bW, bH);
      }
    }

    brickFacadeTex = makeCanvasTex(c, true);
    brickFacadeTex.repeat.set(2, 2);
  }
  return lookToon({map: brickFacadeTex!});
}

// 4B. WOODEN BOARDWALK & OAK HARDWOOD FLOOR TEXTURES
let boardwalkTex: THREE.CanvasTexture | null = null;
export function getBoardwalkMat(): THREE.MeshToonMaterial {
  if (!boardwalkTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(412);

    g.fillStyle = '#cca06e';
    g.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = rnd() > 0.5 ? '#c89864' : '#d2a878';
      g.fillRect(x, 0, 62, 512);
      g.strokeStyle = '#5c3d28';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
      // Nail heads
      g.fillStyle = '#241726';
      for (let y = 32; y < 512; y += 128) {
        g.beginPath();
        g.arc(x + 12, y, 3, 0, Math.PI * 2);
        g.arc(x + 50, y, 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    boardwalkTex = makeCanvasTex(c, true);
    boardwalkTex.repeat.set(6, 2);
  }
  return lookToon({map: boardwalkTex!});
}

let oakFloorTex: THREE.CanvasTexture | null = null;
export function getOakFloorMat(): THREE.MeshToonMaterial {
  if (!oakFloorTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(499);

    g.fillStyle = '#cca06e';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 42) {
      g.fillStyle = rnd() > 0.5 ? '#d0a574' : '#c69966';
      g.fillRect(0, y, 512, 40);
      g.strokeStyle = '#78350f';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
      const jx = ((y * 7) % 380) + 60;
      g.beginPath();
      g.moveTo(jx, y);
      g.lineTo(jx, y + 42);
      g.stroke();
    }
    oakFloorTex = makeCanvasTex(c, true);
    oakFloorTex.repeat.set(4, 3);
  }
  return lookToon({map: oakFloorTex!});
}

// 5. WET REFLECTIVE COBBLESTONE & RAIN PUDDLE TEXTURE (Scene 6 & 7 - matching /ref/034.png)
let wetCobbleTex: THREE.CanvasTexture | null = null;
export function getWetCobbleMat(): THREE.MeshToonMaterial {
  if (!wetCobbleTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(707);

    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 1024, 1024);

    for (let y = 0; y < 1024; y += 48) {
      const shift = (Math.floor(y / 48) % 2) * 32;
      for (let x = shift - 64; x < 1024; x += 64) {
        g.fillStyle = rnd() > 0.5 ? '#334155' : '#1e293b';
        g.fillRect(x + 2, y + 2, 60, 44);
        g.strokeStyle = INK_HEX;
        g.lineWidth = 3;
        g.strokeRect(x + 2, y + 2, 60, 44);

        // Specular water sheen line on stone crown
        g.strokeStyle = 'rgba(125, 211, 252, 0.5)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x + 8, y + 8);
        g.lineTo(x + 52, y + 8);
        g.stroke();
      }
    }

    // Flooded puddle reflections with concentric rain ripple rings
    for (let p = 0; p < 8; p++) {
      const px = 120 + (p % 4) * 240 + rnd() * 60;
      const py = 180 + Math.floor(p / 4) * 480 + rnd() * 80;
      g.fillStyle = 'rgba(56, 189, 248, 0.20)';
      g.beginPath();
      g.ellipse(px, py, 95, 65, 0, 0, Math.PI * 2);
      g.fill();
      for (let r = 18; r <= 78; r += 20) {
        g.strokeStyle = 'rgba(186, 230, 253, 0.5)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(px, py, r, 0, Math.PI * 2);
        g.stroke();
      }
    }

    wetCobbleTex = makeCanvasTex(c, true);
    wetCobbleTex.repeat.set(3, 3);
  }
  return lookToon({map: wetCobbleTex!}, 0.5);
}

// 5B. FLOODED DOWNTOWN WATER SURFACE (Scene 9)
let floodWaterTex: THREE.CanvasTexture | null = null;
export function getFloodWaterMat(): THREE.MeshToonMaterial {
  if (!floodWaterTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(909);

    g.fillStyle = '#0284c7';
    g.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 65; i++) {
      const wx = rnd() * 512;
      const wy = rnd() * 512;
      g.strokeStyle = i % 3 === 0 ? 'rgba(224, 242, 254, 0.45)' : 'rgba(56, 189, 248, 0.55)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(wx, wy);
      g.quadraticCurveTo(wx + 24, wy - 6, wx + 48, wy);
      g.stroke();
    }

    floodWaterTex = makeCanvasTex(c, true);
    floodWaterTex.repeat.set(6, 6);
  }
  return lookToon({map: floodWaterTex!}, 0.8);
}

// 5C. MARBLE CITY HALL PLAZA WITH PUDDLES (Scene 10)
let marblePlazaTex: THREE.CanvasTexture | null = null;
export function getMarblePlazaMat(): THREE.MeshToonMaterial {
  if (!marblePlazaTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;

    g.fillStyle = '#e2e8f0';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        g.fillStyle = ((x + y) / 64) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
        g.fillRect(x, y, 64, 64);
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 2;
        g.strokeRect(x, y, 64, 64);
      }
    }
    // Sunlit post-storm puddles
    g.fillStyle = 'rgba(125, 211, 252, 0.45)';
    g.beginPath();
    g.ellipse(170, 210, 68, 42, 0.2, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(360, 340, 56, 36, -0.3, 0, Math.PI * 2);
    g.fill();

    marblePlazaTex = makeCanvasTex(c, true);
    marblePlazaTex.repeat.set(6, 5);
  }
  return lookToon({map: marblePlazaTex!}, 0.3);
}

// 6. VOLUMETRIC CEL-SHADED SMOKE / CLOUD PUFF TEXTURE (Crisp plum ink outline!)
let toxicSmokeTex: THREE.CanvasTexture | null = null;
export function getToxicSmokeMat(): THREE.MeshBasicMaterial {
  if (!toxicSmokeTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 256);

    const lobes: [number, number, number][] = [
      [128, 134, 54],
      [82, 144, 40],
      [174, 144, 40],
      [98, 98, 42],
      [158, 98, 42],
      [128, 80, 38],
    ];
    // Plum ink outer silhouette
    g.fillStyle = INK_HEX;
    for (const [cx, cy, r] of lobes) {
      g.beginPath();
      g.arc(cx, cy, r + 8, 0, Math.PI * 2);
      g.fill();
    }
    // Shaded lavender-sage underbelly
    g.fillStyle = '#84cc16';
    for (const [cx, cy, r] of lobes) {
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    }
    // Bright cel-shaded upper highlight
    g.fillStyle = '#d9f99d';
    for (const [cx, cy, r] of lobes) {
      g.beginPath();
      g.arc(cx - 5, cy - 8, r * 0.78, 0, Math.PI * 2);
      g.fill();
    }

    toxicSmokeTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: toxicSmokeTex!,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

// 7. SMOOTH CONTACT SHADOW MATERIAL (Universal Visual Rule 5)
let contactShadowTex: THREE.CanvasTexture | null = null;
export function getContactShadowMat(): THREE.MeshBasicMaterial {
  if (!contactShadowTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 128, 128);

    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 60);
    grad.addColorStop(0.0, 'rgba(24, 16, 28, 0.75)');
    grad.addColorStop(0.35, 'rgba(24, 16, 28, 0.50)');
    grad.addColorStop(0.65, 'rgba(24, 16, 28, 0.25)');
    grad.addColorStop(0.85, 'rgba(24, 16, 28, 0.08)');
    grad.addColorStop(1.0, 'rgba(24, 16, 28, 0.0)');

    g.fillStyle = grad;
    g.beginPath();
    g.arc(64, 64, 60, 0, Math.PI * 2);
    g.fill();

    contactShadowTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: contactShadowTex!,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

// 8. PAINTERLY HORIZON PANORAMAS (Desert Mesa, Laguna Mountains, 1916 Town Skyline)
let desertMesaTex: THREE.CanvasTexture | null = null;
function getDesertMesaPanoramaMat(): THREE.MeshBasicMaterial {
  if (!desertMesaTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 768;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 2048, 768);

    // Distant hazy desert ridge
    g.beginPath();
    g.moveTo(0, 768);
    g.lineTo(0, 420);
    g.lineTo(280, 350);
    g.lineTo(540, 350);
    g.lineTo(760, 440);
    g.lineTo(1180, 390);
    g.lineTo(1480, 320);
    g.lineTo(1760, 320);
    g.lineTo(2048, 430);
    g.lineTo(2048, 768);
    g.closePath();
    g.fillStyle = '#d99b66';
    g.fill();

    // Foreground flat-top terraced mesas with sedimentary strata
    const mesas = [
      {pts: [[0, 768], [0, 460], [180, 290], [490, 290], [640, 480], [840, 520], [840, 768]], col: '#b4693a'},
      {pts: [[1220, 768], [1220, 500], [1410, 310], [1740, 310], [1920, 460], [2048, 480], [2048, 768]], col: '#a85d32'},
    ];
    for (const m of mesas) {
      g.beginPath();
      g.moveTo(m.pts[0][0], m.pts[0][1]);
      for (let i = 1; i < m.pts.length; i++) g.lineTo(m.pts[i][0], m.pts[i][1]);
      g.closePath();
      g.fillStyle = m.col;
      g.fill();
      g.lineWidth = 8;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    // Sedimentary strata bands
    g.fillStyle = 'rgba(254, 240, 138, 0.22)';
    g.fillRect(140, 360, 420, 18);
    g.fillRect(1360, 380, 440, 20);

    desertMesaTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: desertMesaTex!,
    transparent: true,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
  });
}

let lagunaMountainTex: THREE.CanvasTexture | null = null;
function getLagunaMountainPanoramaMat(): THREE.MeshBasicMaterial {
  if (!lagunaMountainTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 768;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 2048, 768);

    // Distant blue-slate mountain range
    g.beginPath();
    g.moveTo(0, 768);
    g.lineTo(0, 470);
    g.lineTo(310, 290);
    g.lineTo(680, 440);
    g.lineTo(1024, 340);
    g.lineTo(1380, 450);
    g.lineTo(1710, 270);
    g.lineTo(2048, 440);
    g.lineTo(2048, 768);
    g.closePath();
    g.fillStyle = '#64748b';
    g.fill();

    // Midground forested green ridges
    g.beginPath();
    g.moveTo(0, 768);
    g.lineTo(0, 540);
    g.quadraticCurveTo(320, 370, 620, 510);
    g.quadraticCurveTo(1024, 590, 1420, 490);
    g.quadraticCurveTo(1750, 350, 2048, 520);
    g.lineTo(2048, 768);
    g.closePath();
    g.fillStyle = '#2d6a4f';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = INK_HEX;
    g.stroke();

    lagunaMountainTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: lagunaMountainTex!,
    transparent: true,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
  });
}

let townSkylineTex: THREE.CanvasTexture | null = null;
function getTownSkylinePanoramaMat(): THREE.MeshBasicMaterial {
  if (!townSkylineTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 640;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(1916);
    g.clearRect(0, 0, 2048, 640);

    // Hazy distant San Diego harbor hills
    g.beginPath();
    g.moveTo(0, 640);
    g.lineTo(0, 360);
    g.quadraticCurveTo(500, 260, 1024, 340);
    g.quadraticCurveTo(1600, 250, 2048, 370);
    g.lineTo(2048, 640);
    g.closePath();
    g.fillStyle = '#94a3b8';
    g.fill();

    // Distant historic rooftops & towers
    let x = 20;
    while (x < 2020) {
      const w = 70 + rnd() * 110;
      const h = 110 + rnd() * 160;
      g.fillStyle = rnd() > 0.5 ? '#64748b' : '#78716c';
      g.fillRect(x, 640 - h, w, h);
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(36, 23, 38, 0.55)';
      g.strokeRect(x, 640 - h, w, h);
      x += w + 12 + rnd() * 25;
    }

    townSkylineTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: townSkylineTex!,
    transparent: true,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
  });
}

// 9. CLOUDS, STORM SKY, LIGHTNING, RAIN & WATER EFFECTS (NOINK)
let cloudTex: THREE.CanvasTexture | null = null;
function getCloudMat(): THREE.MeshBasicMaterial {
  if (!cloudTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 256);

    const lobes = [
      {x: 115, y: 165, r: 42},
      {x: 170, y: 145, r: 58},
      {x: 245, y: 118, r: 74},
      {x: 330, y: 135, r: 62},
      {x: 392, y: 162, r: 44},
    ];
    g.fillStyle = 'rgba(255, 255, 255, 0.94)';
    for (const l of lobes) {
      g.beginPath();
      g.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(115, 148, 277, 58);

    cloudTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({map: cloudTex!, transparent: true, depthWrite: false});
}

let stormCloudTex: THREE.CanvasTexture | null = null;
function getStormCloudMat(): THREE.MeshBasicMaterial {
  if (!stormCloudTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 256);

    const lobes = [
      {x: 95, y: 165, r: 52, col: '#1e293b'},
      {x: 165, y: 130, r: 74, col: '#0f172a'},
      {x: 256, y: 105, r: 88, col: '#1e293b'},
      {x: 348, y: 132, r: 72, col: '#0f172a'},
      {x: 418, y: 165, r: 50, col: '#334155'},
    ];
    for (const l of lobes) {
      g.beginPath();
      g.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      g.fillStyle = l.col;
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }
    g.fillStyle = '#0f172a';
    g.fillRect(95, 145, 323, 66);

    // Silver-violet storm highlight rim
    g.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(256, 105, 80, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();

    stormCloudTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({map: stormCloudTex!, transparent: true, depthWrite: false});
}

let stormSkyTex: THREE.CanvasTexture | null = null;
function getStormSkyMat(): THREE.MeshBasicMaterial {
  if (!stormSkyTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.45, '#0f172a');
    grad.addColorStop(0.78, '#1e293b');
    grad.addColorStop(1, '#334155');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    stormSkyTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({map: stormSkyTex!, side: THREE.DoubleSide});
}

let lightningTex: THREE.CanvasTexture | null = null;
function getLightningMat(): THREE.MeshBasicMaterial {
  if (!lightningTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 512);

    g.beginPath();
    g.moveTo(145, 10);
    g.lineTo(95, 185);
    g.lineTo(155, 195);
    g.lineTo(80, 385);
    g.lineTo(135, 390);
    g.lineTo(65, 505);
    g.lineWidth = 24;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    g.stroke();
    g.lineWidth = 10;
    g.strokeStyle = '#f8fafc';
    g.stroke();

    lightningTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({map: lightningTex!, transparent: true, depthWrite: false});
}

let rainSheetTex: THREE.CanvasTexture | null = null;
function getRainSheetMat(): THREE.MeshBasicMaterial {
  if (!rainSheetTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(777);
    g.clearRect(0, 0, 512, 512);

    for (let i = 0; i < 160; i++) {
      const rx = rnd() * 512;
      const ry = rnd() * 512;
      const len = 32 + rnd() * 48;
      g.strokeStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.65)' : 'rgba(224, 242, 254, 0.40)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - len * 0.24, ry + len);
      g.stroke();
    }

    rainSheetTex = makeCanvasTex(c, true);
  }
  return new THREE.MeshBasicMaterial({
    map: rainSheetTex!,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

let waterfallTex: THREE.CanvasTexture | null = null;
function getWaterfallMat(): THREE.MeshBasicMaterial {
  if (!waterfallTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    const rnd = mulberry32(808);
    g.clearRect(0, 0, 512, 512);

    // Tapered rushing torrent silhouette
    g.beginPath();
    g.moveTo(150, 12);
    g.lineTo(362, 12);
    g.quadraticCurveTo(445, 256, 495, 505);
    g.lineTo(17, 505);
    g.quadraticCurveTo(67, 256, 150, 12);
    g.closePath();

    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#0ea5e9');
    grad.addColorStop(0.55, '#38bdf8');
    grad.addColorStop(1, '#e0f2fe');
    g.fillStyle = grad;
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = INK_HEX;
    g.stroke();

    // High-speed foam streaks
    for (let i = 0; i < 42; i++) {
      const sx = 120 + rnd() * 272;
      const sy = 25 + rnd() * 380;
      g.strokeStyle = i % 2 === 0 ? '#f8fafc' : '#bae6fd';
      g.lineWidth = 4 + rnd() * 6;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + (sx - 256) * 0.18, sy + 75 + rnd() * 60);
      g.stroke();
    }

    waterfallTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: waterfallTex!,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

let waterSplashTex: THREE.CanvasTexture | null = null;
function getWaterSplashMat(): THREE.MeshBasicMaterial {
  if (!waterSplashTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 384);

    const puffs = [
      {x: 115, y: 260, r: 78, col: '#bae6fd'},
      {x: 397, y: 260, r: 78, col: '#bae6fd'},
      {x: 185, y: 215, r: 95, col: '#e0f2fe'},
      {x: 327, y: 215, r: 95, col: '#e0f2fe'},
      {x: 256, y: 205, r: 115, col: '#ffffff'},
      {x: 145, y: 295, r: 65, col: '#ffffff'},
      {x: 367, y: 295, r: 65, col: '#ffffff'},
    ];
    for (const p of puffs) {
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fillStyle = p.col;
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    // Flying water droplets
    g.fillStyle = '#e0f2fe';
    for (const [dx, dy, dr] of [
      [60, 130, 12],
      [140, 85, 10],
      [256, 60, 14],
      [372, 85, 10],
      [452, 130, 12],
    ]) {
      g.beginPath();
      g.arc(dx, dy, dr, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = INK_HEX;
      g.stroke();
    }

    waterSplashTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    map: waterSplashTex!,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

let glowHaloTex: THREE.CanvasTexture | null = null;
function getGlowHaloMat(color: string): THREE.MeshBasicMaterial {
  if (!glowHaloTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.5)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    glowHaloTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({
    color,
    map: glowHaloTex!,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// 10. VINTAGE SIGNAGE, SHOP WINDOWS, MAPS, RUGS & LAWSUIT GRAPHICS
const signMatCache = new Map<string, THREE.MeshBasicMaterial>();
function getSignMat(
  line1: string,
  line2 = '',
  bg = '#1e293b',
  fg = '#facc15',
): THREE.MeshBasicMaterial {
  const key = `${line1}|${line2}|${bg}|${fg}`;
  if (signMatCache.has(key)) return signMatCache.get(key)!;
  if (typeof document === 'undefined') return new THREE.MeshBasicMaterial({color: bg});

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 192);
  g.lineWidth = 10;
  g.strokeStyle = fg;
  g.strokeRect(10, 10, 492, 172);
  g.lineWidth = 5;
  g.strokeStyle = INK_HEX;
  g.strokeRect(2, 2, 508, 188);

  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 ${line2 ? 38 : 44}px "Archivo Black", sans-serif`;
  g.fillText(line1, 256, line2 ? 68 : 96, 460);
  if (line2) {
    g.font = 'bold 30px "Archivo Black", sans-serif';
    g.fillStyle = '#fef3c7';
    g.fillText(line2, 256, 128, 460);
  }

  const mat = new THREE.MeshBasicMaterial({map: makeCanvasTex(c)});
  signMatCache.set(key, mat);
  return mat;
}

const shopWinCache = new Map<number, THREE.MeshBasicMaterial>();
function getShopWindowMat(variant: number): THREE.MeshBasicMaterial {
  if (shopWinCache.has(variant)) return shopWinCache.get(variant)!;
  if (typeof document === 'undefined') return new THREE.MeshBasicMaterial({color: '#fef08a'});

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const g = c.getContext('2d')!;

  const grad = g.createLinearGradient(0, 0, 0, 384);
  if (variant === 2) {
    // Flooded dark interior window
    grad.addColorStop(0, '#334155');
    grad.addColorStop(0.6, '#1e293b');
    grad.addColorStop(1, '#0284c7');
  } else {
    // Warm sunlit/gaslit 1916 display interior
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.35, '#fef08a');
    grad.addColorStop(1, '#d97706');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 384);

  // Silhouette wares inside shop
  g.fillStyle = '#451a03';
  g.fillRect(18, 280, 220, 22);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = ['#991b1b', '#0f766e', '#1e3a8a', '#b45309'][(i + variant) % 4];
    g.fillRect(32 + i * 52, 215 + (i % 2) * 18, 34, 65 - (i % 2) * 18);
  }

  // Diagonal glass reflection
  g.fillStyle = 'rgba(255, 255, 255, 0.25)';
  g.beginPath();
  g.moveTo(130, 0);
  g.lineTo(185, 0);
  g.lineTo(75, 384);
  g.lineTo(20, 384);
  g.closePath();
  g.fill();

  // Muntin window mullions & heavy plum ink frame
  g.fillStyle = '#f8fafc';
  g.fillRect(122, 0, 12, 384);
  g.fillRect(0, 178, 256, 12);
  g.lineWidth = 14;
  g.strokeStyle = INK_HEX;
  g.strokeRect(0, 0, 256, 384);

  const mat = new THREE.MeshBasicMaterial({map: makeCanvasTex(c)});
  shopWinCache.set(variant, mat);
  return mat;
}

const mapCache = new Map<boolean, THREE.MeshBasicMaterial>();
function getSanDiegoMapMat(flooded: boolean): THREE.MeshBasicMaterial {
  if (mapCache.has(flooded)) return mapCache.get(flooded)!;
  if (typeof document === 'undefined') return new THREE.MeshBasicMaterial({color: '#fef3c7'});

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fef3c7';
  g.fillRect(0, 0, 512, 512);

  // Title
  g.fillStyle = INK_HEX;
  g.font = 'bold 30px "Archivo Black", sans-serif';
  g.textAlign = 'center';
  g.fillText(flooded ? '1916 FLOOD DAMAGE' : 'SAN DIEGO RESERVOIRS', 256, 52);

  // Coastline & city grid
  g.fillStyle = '#7dd3fc';
  g.beginPath();
  g.moveTo(0, 90);
  g.quadraticCurveTo(150, 250, 110, 512);
  g.lineTo(0, 512);
  g.closePath();
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK_HEX;
  g.stroke();

  g.strokeStyle = '#92400e';
  g.lineWidth = 3;
  for (let gx = 160; gx < 470; gx += 60) {
    g.beginPath();
    g.moveTo(gx, 95);
    g.lineTo(gx, 470);
    g.stroke();
  }
  for (let gy = 110; gy < 470; gy += 60) {
    g.beginPath();
    g.moveTo(140, gy);
    g.lineTo(475, gy);
    g.stroke();
  }

  if (flooded) {
    // Flooded zones & red X disaster circles
    g.fillStyle = 'rgba(2, 132, 199, 0.45)';
    g.beginPath();
    g.arc(285, 290, 130, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#dc2626';
    g.lineWidth = 10;
    for (const [cx, cy] of [
      [230, 230],
      [330, 290],
      [260, 370],
    ]) {
      g.beginPath();
      g.arc(cx, cy, 30, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(cx - 18, cy - 18);
      g.lineTo(cx + 18, cy + 18);
      g.moveTo(cx + 18, cy - 18);
      g.lineTo(cx - 18, cy + 18);
      g.stroke();
    }
  } else {
    // Empty drought reservoir markers
    g.strokeStyle = '#dc2626';
    g.lineWidth = 7;
    for (const [cx, cy] of [
      [350, 180],
      [390, 340],
    ]) {
      g.beginPath();
      g.arc(cx, cy, 28, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = '#dc2626';
    g.font = 'bold 24px sans-serif';
    g.fillText('0% FULL', 350, 235);
    g.fillText('OTAY DRY', 385, 395);
  }

  g.lineWidth = 10;
  g.strokeStyle = INK_HEX;
  g.strokeRect(8, 8, 496, 496);

  const mat = new THREE.MeshBasicMaterial({map: makeCanvasTex(c)});
  mapCache.set(flooded, mat);
  return mat;
}

let persianRugTex: THREE.CanvasTexture | null = null;
function getPersianRugMat(): THREE.MeshToonMaterial {
  if (!persianRugTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    g.fillStyle = '#991b1b';
    g.fillRect(0, 0, 512, 512);
    g.lineWidth = 22;
    g.strokeStyle = '#facc15';
    g.strokeRect(24, 24, 464, 464);
    g.lineWidth = 14;
    g.strokeStyle = '#1e3a8a';
    g.strokeRect(48, 48, 416, 416);

    // Central medallion
    g.beginPath();
    g.ellipse(256, 256, 110, 82, 0, 0, Math.PI * 2);
    g.fillStyle = '#1e3a8a';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = '#facc15';
    g.stroke();

    persianRugTex = makeCanvasTex(c);
  }
  return lookToon({map: persianRugTex!});
}

let lawsuitTex: THREE.CanvasTexture | null = null;
function getLawsuitMat(): THREE.MeshBasicMaterial {
  if (!lawsuitTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fef9c3';
    g.fillRect(0, 0, 512, 384);
    g.lineWidth = 10;
    g.strokeStyle = INK_HEX;
    g.strokeRect(6, 6, 500, 372);

    g.fillStyle = INK_HEX;
    g.font = 'bold 34px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('CITY OF SAN DIEGO', 256, 58);
    g.font = 'bold 42px "Archivo Black", sans-serif';
    g.fillStyle = '#991b1b';
    g.fillText('$3,500,000', 256, 128);

    // Legal text lines
    g.fillStyle = '#475569';
    for (let y = 175; y < 275; y += 26) {
      g.fillRect(60, y, 392, 8);
    }

    // Bold angled red stamp
    g.save();
    g.translate(256, 285);
    g.rotate(-0.14);
    g.strokeStyle = '#dc2626';
    g.lineWidth = 10;
    g.strokeRect(-145, -36, 290, 72);
    g.fillStyle = '#dc2626';
    g.font = '900 40px "Archivo Black", sans-serif';
    g.fillText('LAWSUIT!', 0, 14);
    g.restore();

    lawsuitTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({map: lawsuitTex!});
}

let gaugeBoardTex: THREE.CanvasTexture | null = null;
function getGaugeBoardMat(): THREE.MeshBasicMaterial {
  if (!gaugeBoardTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fef3c7';
    g.fillRect(0, 0, 256, 1024);
    g.lineWidth = 12;
    g.strokeStyle = INK_HEX;
    g.strokeRect(6, 6, 244, 1012);

    // Water depth tick marks
    g.fillStyle = INK_HEX;
    g.font = 'bold 36px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
      const y = 110 + i * 165;
      g.fillRect(24, y, 60, 10);
      g.fillRect(172, y, 60, 10);
      g.fillText(`${100 - i * 20}%`, 128, y + 12);
    }

    // Bright red 0% EMPTY banner at bottom
    g.fillStyle = '#dc2626';
    g.fillRect(18, 860, 220, 128);
    g.lineWidth = 6;
    g.strokeRect(18, 860, 220, 128);
    g.fillStyle = '#ffffff';
    g.font = '900 44px "Archivo Black", sans-serif';
    g.fillText('0% DRY', 128, 940);

    gaugeBoardTex = makeCanvasTex(c);
  }
  return new THREE.MeshBasicMaterial({map: gaugeBoardTex!});
}

// =====================================================================
// MODULAR OUTLINED 3D PRIMITIVE HELPERS (Rule 20 BackSide Ink Outlines)
// =====================================================================
export const OutlinedBox: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
  outline?: number;
}> = ({p, s, mat, rot = [0, 0, 0], outline = 0.024}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_BOX} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_BOX}
      material={INK_OUTLINE_MAT}
      scale={[s[0] + outline, s[1] + outline, s[2] + outline]}
    />
  </group>
);

export const OutlinedCylinder: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
  outline?: number;
}> = ({p, s, mat, rot = [0, 0, 0], outline = 0.024}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_CYL} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_CYL}
      material={INK_OUTLINE_MAT}
      scale={[s[0] + outline, s[1] + outline, s[2] + outline]}
    />
  </group>
);

const OutlinedTorus: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
  outline?: number;
}> = ({p, s, mat, rot = [0, 0, 0], outline = 0.03}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_TORUS} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_TORUS}
      material={INK_OUTLINE_MAT}
      scale={[s[0] + outline, s[1] + outline, s[2] + outline]}
    />
  </group>
);

// Contact shadow helper beneath props (Universal Visual Rule 5)
const PropShadow: React.FC<{
  p: [number, number, number];
  s: [number, number];
  mat: THREE.Material;
}> = ({p, s, mat}) => (
  <mesh
    geometry={UNIT_PLANE}
    material={mat}
    position={p}
    rotation={[-Math.PI / 2, 0, 0]}
    scale={[s[0], s[1], 1]}
    layers={NOINK}
  />
);

// =====================================================================
// AUTHENTIC 2.5D FLORA & SKY COMPONENTS (Zero Raw Cones/Cylinders!)
// =====================================================================
const OrganicTree: React.FC<{
  p: [number, number, number];
  mat: THREE.Material;
  shadowMat: THREE.Material;
  w?: number;
  h?: number;
  rotY?: number;
}> = ({p, mat, shadowMat, w = 1.65, h = 3.3, rotY = 0}) => (
  <group position={p}>
    <mesh
      geometry={UNIT_PLANE}
      material={mat}
      position={[0, h * 0.5, 0]}
      rotation={[0, rotY, 0]}
      scale={[w, h, 1]}
      layers={NOINK}
    />
    <PropShadow p={[0, 0.006, 0]} s={[w * 0.55, w * 0.35]} mat={shadowMat} />
  </group>
);

const GrassPatch: React.FC<{
  positions: [number, number, number, number][];
  mat: THREE.Material;
}> = ({positions, mat}) => (
  <group>
    {positions.map(([x, y, z, s], i) => (
      <group key={i} position={[x, y, z]} scale={[s, s, s]}>
        <mesh
          geometry={UNIT_PLANE}
          material={mat}
          position={[0, 0.16, 0]}
          rotation={[0, (i % 3) * 0.25 - 0.25, 0]}
          scale={[0.38, 0.36, 1]}
          layers={NOINK}
        />
        <mesh
          geometry={UNIT_PLANE}
          material={mat}
          position={[0, 0.16, 0]}
          rotation={[0, Math.PI * 0.42 + (i % 2) * 0.2, 0]}
          scale={[0.36, 0.34, 1]}
          layers={NOINK}
        />
      </group>
    ))}
  </group>
);

export const DryCornstalk: React.FC<{p: [number, number, number]; scale?: number}> = ({
  p,
  scale = 1.0,
}) => {
  const mat = useMemo(() => getDryCornstalkMat(), []);
  return (
    <group position={p} scale={[scale, scale, scale]}>
      <mesh
        geometry={UNIT_PLANE}
        material={mat}
        position={[0, 0.52, 0]}
        scale={[0.58, 1.08, 1]}
        layers={NOINK}
      />
    </group>
  );
};

const DriftingClouds: React.FC<{f: number; z?: number; yBase?: number}> = ({
  f,
  z = 2.0,
  yBase = 3.25,
}) => {
  const cloudMat = useMemo(() => getCloudMat(), []);
  return (
    <group position={[0, 0, z]}>
      {[-3.8, -1.3, 1.3, 3.8].map((cx, i) => {
        const xDrift = ((cx + f * 0.0045 + i * 1.9 + 12) % 10) - 5.0;
        return (
          <mesh
            key={i}
            geometry={UNIT_PLANE}
            material={cloudMat}
            position={[xDrift, yBase + (i % 2) * 0.42, 0]}
            scale={[2.2, 1.05, 1]}
            layers={NOINK}
          />
        );
      })}
    </group>
  );
};

const StormSkyBackdrop: React.FC<{f: number; showLightning?: boolean}> = ({
  f,
  showLightning = true,
}) => {
  const skyMat = useMemo(() => getStormSkyMat(), []);
  const stormCloudMat = useMemo(() => getStormCloudMat(), []);
  const boltMat = useMemo(() => getLightningMat(), []);
  return (
    <group>
      {/* Full dark storm sky backdrop overriding default daylight/golden clear */}
      <mesh
        geometry={UNIT_PLANE}
        material={skyMat}
        position={[0, 2.2, 1.2]}
        scale={[22, 10, 1]}
        layers={NOINK}
      />
      {/* Churning multi-lobe Canvas2D thunderhead formations */}
      {[-2.4, -0.8, 0.8, 2.4].map((cx, idx) => {
        const drift = Math.sin(f * 0.02 + idx) * 0.18;
        return (
          <mesh
            key={idx}
            geometry={UNIT_PLANE}
            material={stormCloudMat}
            position={[cx + drift, 2.95 + (idx % 2) * 0.25, 4.3 + (idx % 2) * 0.2]}
            scale={[2.4, 1.3, 1]}
            layers={NOINK}
          />
        );
      })}
      {/* Periodic jagged lightning flash */}
      {showLightning && f % 26 < 3 && (
        <>
          <mesh
            geometry={UNIT_PLANE}
            material={boltMat}
            position={[0.75, 2.15, 4.1]}
            scale={[1.05, 2.1, 1]}
            layers={NOINK}
          />
          <mesh
            geometry={UNIT_PLANE}
            material={boltMat}
            position={[-0.95, 2.25, 4.15]}
            rotation={[0, Math.PI, 0]}
            scale={[0.85, 1.85, 1]}
            layers={NOINK}
          />
        </>
      )}
    </group>
  );
};

// =====================================================================
// AUTHENTIC 3D OUTLINED PROPS & ARCHITECTURE
// =====================================================================
export const WoodenBarrel: React.FC<{
  p: [number, number, number];
  s?: number;
  shadowMat?: THREE.Material;
}> = ({p, s = 1.0, shadowMat}) => (
  <group position={p} scale={[s, s, s]}>
    {/* Barrel Stave Body */}
    <OutlinedCylinder p={[0, 0.22, 0]} s={[0.32, 0.44, 0.32]} mat={WOOD_LIGHT_MAT} />
    {/* Recessed Top Lid */}
    <OutlinedCylinder p={[0, 0.44, 0]} s={[0.27, 0.02, 0.27]} mat={WOOD_DARK_MAT} outline={0.012} />
    {/* Riveted Iron Hoops */}
    <OutlinedCylinder p={[0, 0.09, 0]} s={[0.335, 0.04, 0.335]} mat={CAULDRON_IRON_MAT} outline={0.014} />
    <OutlinedCylinder p={[0, 0.22, 0]} s={[0.34, 0.035, 0.34]} mat={CAULDRON_IRON_MAT} outline={0.014} />
    <OutlinedCylinder p={[0, 0.35, 0]} s={[0.335, 0.04, 0.335]} mat={CAULDRON_IRON_MAT} outline={0.014} />
    {shadowMat && <PropShadow p={[0, 0.005, 0]} s={[0.52, 0.42]} mat={shadowMat} />}
  </group>
);

export const WoodenCartWheel: React.FC<{
  p: [number, number, number];
  rot?: [number, number, number];
}> = ({p, rot = [0, 0, 0]}) => (
  <group position={p} rotation={rot}>
    {/* Hollow Wooden Felloe Rim */}
    <OutlinedTorus p={[0, 0, 0]} s={[0.56, 0.56, 0.56]} mat={WOOD_DARK_MAT} />
    {/* Outer Iron Tire Rim */}
    <OutlinedTorus p={[0, 0, 0]} s={[0.60, 0.60, 0.48]} mat={CAULDRON_IRON_MAT} outline={0.02} />
    {/* Iron & Wood Hub */}
    <OutlinedCylinder
      p={[0, 0, 0]}
      s={[0.14, 0.11, 0.14]}
      mat={CAULDRON_IRON_MAT}
      rot={[Math.PI / 2, 0, 0]}
    />
    {/* 8 Radial Wooden Spokes */}
    {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang, i) => (
      <OutlinedBox
        key={i}
        p={[0, 0, 0]}
        s={[0.48, 0.03, 0.035]}
        mat={WOOD_LIGHT_MAT}
        rot={[0, 0, ang]}
      />
    ))}
  </group>
);

export const SplitRailFence: React.FC<{p: [number, number, number]; len?: number}> = ({
  p,
  len = 2.4,
}) => (
  <group position={p}>
    {[-len / 2, -len / 6, len / 6, len / 2].map((x, i) => (
      <group key={i} position={[x, 0, 0]}>
        <OutlinedBox
          p={[0, 0.40, 0]}
          s={[0.10, 0.80, 0.10]}
          mat={WOOD_DARK_MAT}
          rot={[0, (i % 2) * 0.1, (i % 2 === 0 ? 1 : -1) * 0.03]}
        />
        {/* Stone footing around post */}
        <OutlinedBox p={[0, 0.04, 0]} s={[0.18, 0.08, 0.18]} mat={RESERVOIR_STONE_MAT} outline={0.015} />
      </group>
    ))}
    <OutlinedBox p={[0, 0.28, 0.025]} s={[len + 0.12, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.015]} />
    <OutlinedBox p={[0, 0.56, -0.02]} s={[len + 0.12, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.012]} />
  </group>
);

const VintageStreetlamp: React.FC<{
  p: [number, number, number];
  glowColor?: string;
  shadowMat?: THREE.Material;
}> = ({p, glowColor = '#fef08a', shadowMat}) => {
  const haloMat = useMemo(() => getGlowHaloMat(glowColor), [glowColor]);
  return (
    <group position={p}>
      {/* Stepped octagonal cast-iron pedestal */}
      <OutlinedCylinder p={[0, 0.08, 0]} s={[0.24, 0.16, 0.24]} mat={CAULDRON_IRON_MAT} />
      <OutlinedCylinder p={[0, 0.28, 0]} s={[0.14, 0.26, 0.14]} mat={CAULDRON_IRON_MAT} />
      {/* Tapered lamp post */}
      <OutlinedCylinder p={[0, 1.25, 0]} s={[0.075, 1.9, 0.075]} mat={CAULDRON_IRON_MAT} />
      {/* Decorative cross-bar */}
      <OutlinedBox p={[0, 2.02, 0]} s={[0.32, 0.04, 0.04]} mat={CAULDRON_IRON_MAT} />
      {/* Brass Lantern Frame & Cap */}
      <OutlinedBox p={[0, 2.26, 0]} s={[0.24, 0.28, 0.24]} mat={BRASS_LAMP_MAT} />
      <OutlinedCylinder p={[0, 2.44, 0]} s={[0.28, 0.08, 0.28]} mat={CAULDRON_IRON_MAT} />
      {/* Glowing Glass Globe + Halo */}
      <mesh position={[0, 2.26, 0]} layers={NOINK}>
        <sphereGeometry args={[0.10, 14, 14]} />
        <meshBasicMaterial color={glowColor} />
      </mesh>
      <mesh
        geometry={UNIT_PLANE}
        material={haloMat}
        position={[0, 2.26, 0.16]}
        scale={[0.85, 0.85, 1]}
        layers={NOINK}
      />
      {shadowMat && <PropShadow p={[0, 0.005, 0]} s={[0.45, 0.35]} mat={shadowMat} />}
    </group>
  );
};

// Multi-Part 3D Historic 1916 Brick Storefront (Zero flat bare planes/boxes!)
const HistoricBuilding: React.FC<{
  p: [number, number, number];
  w: number;
  h: number;
  brickMat: THREE.Material;
  signLine1: string;
  signLine2?: string;
  awningMat?: THREE.Material;
  winVariant?: number;
}> = ({
  p,
  w,
  h,
  brickMat,
  signLine1,
  signLine2 = '',
  awningMat = AWNING_RED_MAT,
  winVariant = 0,
}) => {
  const signMat = useMemo(
    () => getSignMat(signLine1, signLine2, '#1e293b', '#facc15'),
    [signLine1, signLine2],
  );
  const winMat = useMemo(() => getShopWindowMat(winVariant), [winVariant]);
  const stripePositions = useMemo(() => {
    const count = Math.max(3, Math.floor(w / 0.45));
    return Array.from({length: count}, (_, i) => -w * 0.38 + (i / (count - 1)) * w * 0.76);
  }, [w]);

  return (
    <group position={p}>
      {/* Main 3D Brick Structure */}
      <OutlinedBox p={[0, h * 0.5, 0]} s={[w, h, 0.8]} mat={brickMat} />
      {/* Stone Base Plinth */}
      <OutlinedBox p={[0, 0.18, 0.04]} s={[w + 0.06, 0.36, 0.84]} mat={BRICK_TRIM_MAT} />
      {/* Left & Right Corner Brick Pilasters */}
      <OutlinedBox p={[-w * 0.46, h * 0.5, 0.42]} s={[0.18, h, 0.08]} mat={BRICK_TRIM_MAT} />
      <OutlinedBox p={[w * 0.46, h * 0.5, 0.42]} s={[0.18, h, 0.08]} mat={BRICK_TRIM_MAT} />
      {/* Projecting Stone Cornice & Roof Parapet */}
      <OutlinedBox p={[0, h + 0.08, 0.08]} s={[w + 0.22, 0.18, 0.96]} mat={BRICK_TRIM_MAT} />
      <OutlinedBox p={[0, h + 0.24, 0.04]} s={[w * 0.65, 0.18, 0.86]} mat={brickMat} />
      {/* Stone Belt Course between floors */}
      <OutlinedBox p={[0, 1.95, 0.42]} s={[w + 0.08, 0.10, 0.08]} mat={BRICK_TRIM_MAT} />

      {/* Ground-Floor Storefront Display Window & Recessed Entry Door */}
      <OutlinedBox p={[-w * 0.16, 1.0, 0.41]} s={[w * 0.46, 1.15, 0.06]} mat={WOOD_DARK_MAT} />
      <mesh
        geometry={UNIT_PLANE}
        material={winMat}
        position={[-w * 0.16, 1.0, 0.45]}
        scale={[w * 0.40, 1.02, 1]}
        layers={NOINK}
      />
      {/* Panelled Timber Shop Door */}
      <OutlinedBox p={[w * 0.26, 0.96, 0.41]} s={[0.52, 1.25, 0.06]} mat={WOOD_DARK_MAT} />
      <OutlinedBox p={[w * 0.26, 1.12, 0.445]} s={[0.34, 0.48, 0.02]} mat={STOREFRONT_CREAM_MAT} outline={0.01} />
      <OutlinedCylinder p={[w * 0.26 - 0.16, 0.92, 0.46]} s={[0.04, 0.04, 0.04]} mat={BRASS_LAMP_MAT} />

      {/* Second-Floor Upper Windows with Stone Lintels & Sills */}
      {[-w * 0.26, w * 0.26].map((wx, idx) => (
        <group key={idx} position={[wx, 2.65, 0.42]}>
          <OutlinedBox p={[0, 0, 0]} s={[0.48, 0.72, 0.06]} mat={WOOD_DARK_MAT} />
          <mesh
            geometry={UNIT_PLANE}
            material={winMat}
            position={[0, 0, 0.04]}
            scale={[0.38, 0.60, 1]}
            layers={NOINK}
          />
          <OutlinedBox p={[0, 0.40, 0.03]} s={[0.58, 0.09, 0.09]} mat={BRICK_TRIM_MAT} />
          <OutlinedBox p={[0, -0.39, 0.03]} s={[0.56, 0.07, 0.09]} mat={BRICK_TRIM_MAT} />
        </group>
      ))}

      {/* Storefront Vintage Signboard */}
      <OutlinedBox p={[0, 2.02, 0.47]} s={[w * 0.78, 0.42, 0.06]} mat={WOOD_DARK_MAT} />
      <mesh
        geometry={UNIT_PLANE}
        material={signMat}
        position={[0, 2.02, 0.51]}
        scale={[w * 0.74, 0.36, 1]}
        layers={NOINK}
      />

      {/* Striped Canvas Awning */}
      <group position={[0, 1.68, 0.76]} rotation={[0.38, 0, 0]}>
        <OutlinedBox p={[0, 0, 0]} s={[w * 0.86, 0.06, 0.72]} mat={awningMat} />
        {stripePositions.map((sx, i) => (
          <OutlinedBox
            key={i}
            p={[sx, 0.01, 0]}
            s={[0.14, 0.065, 0.72]}
            mat={STOREFRONT_CREAM_MAT}
            outline={0.012}
          />
        ))}
      </group>
    </group>
  );
};

// Shared 1916 City Hall Interior Room Shell (Scenes 4 & 11)
const CouncilRoomShell: React.FC<{
  oakFloorMat: THREE.Material;
  rugMat: THREE.Material;
  mapMat: THREE.Material;
  palmMat: THREE.Material;
}> = ({oakFloorMat, rugMat, mapMat, palmMat}) => (
  <group>
    {/* Polished Oak Plank Hardwood Floor */}
    <OutlinedBox p={[0, -0.06, 6.8]} s={[10.5, 0.12, 6.6]} mat={oakFloorMat} />

    {/* Ornate Woven Persian Council Rug */}
    <mesh
      geometry={UNIT_PLANE}
      material={rugMat}
      position={[0, 0.008, 6.75]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[2.6, 2.2, 1]}
      receiveShadow
    />

    {/* Back Wall with Wainscoting, Crown Molding & Trim */}
    <group position={[0, 1.6, 5.15]}>
      <OutlinedBox p={[0, 0, 0]} s={[9.2, 3.4, 0.3]} mat={ROOM_WALL_MAT} />
      <OutlinedBox p={[0, -1.0, 0.08]} s={[9.2, 1.15, 0.08]} mat={WAINSCOT_MAT} />
      <OutlinedBox p={[0, -0.40, 0.11]} s={[9.2, 0.09, 0.12]} mat={WOOD_DARK_MAT} />
      <OutlinedBox p={[0, 1.62, 0.11]} s={[9.2, 0.12, 0.14]} mat={WOOD_DARK_MAT} />

      {/* Tall Arched Window showing sunny San Diego palm trees outside */}
      <group position={[1.18, 0.32, 0.14]}>
        <OutlinedBox p={[0, 0, 0]} s={[1.15, 1.75, 0.06]} mat={WOOD_DARK_MAT} />
        <mesh position={[0, 0, 0.032]} layers={NOINK}>
          <planeGeometry args={[1.0, 1.6]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>
        <mesh
          geometry={UNIT_PLANE}
          material={palmMat}
          position={[0.16, -0.18, 0.036]}
          scale={[0.72, 1.25, 1]}
          layers={NOINK}
        />
        <OutlinedBox p={[0, 0, 0.04]} s={[0.045, 1.6, 0.02]} mat={WOOD_DARK_MAT} outline={0.01} />
        <OutlinedBox p={[0, 0, 0.04]} s={[1.0, 0.045, 0.02]} mat={WOOD_DARK_MAT} outline={0.01} />
        <OutlinedBox p={[0, -0.92, 0.05]} s={[1.28, 0.09, 0.14]} mat={WOOD_DARK_MAT} />
      </group>

      {/* Framed Official San Diego County Map */}
      <group position={[-1.18, 0.36, 0.14]}>
        <OutlinedBox p={[0, 0, 0]} s={[1.15, 1.25, 0.06]} mat={WOOD_DARK_MAT} />
        <mesh
          geometry={UNIT_PLANE}
          material={mapMat}
          position={[0, 0, 0.036]}
          scale={[0.98, 1.08, 1]}
          layers={NOINK}
        />
      </group>
    </group>

    {/* Tall Mahogany Bookshelf Unit (Right side of chamber) */}
    <group position={[1.95, 1.35, 5.45]}>
      <OutlinedBox p={[0, 0, 0]} s={[1.35, 2.55, 0.42]} mat={WOOD_DARK_MAT} />
      <OutlinedBox p={[0, 1.32, 0.02]} s={[1.44, 0.10, 0.48]} mat={WAINSCOT_MAT} />
      {[-0.75, -0.25, 0.25, 0.75].map((by, rowIdx) => (
        <group key={rowIdx} position={[0, by, 0.08]}>
          <OutlinedBox p={[0, -0.20, 0.02]} s={[1.25, 0.04, 0.36]} mat={WAINSCOT_MAT} outline={0.01} />
          {[-0.44, -0.26, -0.08, 0.10, 0.28, 0.46].map((bx, colIdx) => (
            <OutlinedBox
              key={colIdx}
              p={[bx, 0, 0]}
              s={[0.13, 0.34, 0.24]}
              mat={
                (colIdx + rowIdx) % 3 === 0
                  ? BLUEPRINT_MAT
                  : (colIdx + rowIdx) % 3 === 1
                    ? AWNING_RED_MAT
                    : GREEN_SHADE_MAT
              }
              outline={0.014}
            />
          ))}
        </group>
      ))}
    </group>
  </group>
);

// =====================================================================
// MAIN 3D SET COMPONENT (Universal Rule 11 & Rule 18)
// =====================================================================
export const Set: React.FC<P> = ({f}) => {
  const parchedMat = useMemo(() => getParchedDroughtMat(), []);
  const mountainGroundMat = useMemo(() => getMountainGroundMat(), []);
  const damMat = useMemo(() => getDamMasonryMat(), []);
  const brickMat = useMemo(() => getBrickFacadeMat(), []);
  const boardwalkMat = useMemo(() => getBoardwalkMat(), []);
  const oakFloorMat = useMemo(() => getOakFloorMat(), []);
  const wetCobbleMat = useMemo(() => getWetCobbleMat(), []);
  const floodWaterMat = useMemo(() => getFloodWaterMat(), []);
  const marblePlazaMat = useMemo(() => getMarblePlazaMat(), []);
  const pineMat = useMemo(() => getLagunaPineMat(), []);
  const palmMat = useMemo(() => getPalmMat(), []);
  const saguaroMat = useMemo(() => getSaguaroMat(), []);
  const deadStumpMat = useMemo(() => getDeadStumpMat(), []);
  const mtnGrassMat = useMemo(() => getMountainGrassMat(), []);
  const dryScrubMat = useMemo(() => getDryScrubMat(), []);
  const urnFoliageMat = useMemo(() => getUrnFoliageMat(), []);
  const mesaPanoMat = useMemo(() => getDesertMesaPanoramaMat(), []);
  const lagunaPanoMat = useMemo(() => getLagunaMountainPanoramaMat(), []);
  const townPanoMat = useMemo(() => getTownSkylinePanoramaMat(), []);
  const shadowMat = useMemo(() => getContactShadowMat(), []);
  const smokeMat = useMemo(() => getToxicSmokeMat(), []);
  const rainSheetMat = useMemo(() => getRainSheetMat(), []);
  const waterfallMat = useMemo(() => getWaterfallMat(), []);
  const splashMat = useMemo(() => getWaterSplashMat(), []);
  const persianRugMat = useMemo(() => getPersianRugMat(), []);
  const lawsuitMat = useMemo(() => getLawsuitMat(), []);
  const gaugeBoardMat = useMemo(() => getGaugeBoardMat(), []);
  const dryMapMat = useMemo(() => getSanDiegoMapMat(false), []);
  const floodMapMat = useMemo(() => getSanDiegoMapMat(true), []);
  const sunGlowMat = useMemo(() => getGlowHaloMat('#fde047'), []);
  const ranchSignMat = useMemo(
    () => getSignMat('SAN DIEGO COUNTY', 'DROUGHT EMERGENCY', '#451a03', '#facc15'),
    [],
  );
  const cityHallSignMat = useMemo(
    () => getSignMat('CITY HALL ->', 'WATER BOARD', '#0f766e', '#fef3c7'),
    [],
  );
  const towerSignMat = useMemo(
    () => getSignMat('HATFIELD', 'RAIN CO.', '#1e293b', '#fde047'),
    [],
  );
  const fifthStSignMat = useMemo(
    () => getSignMat('FIFTH ST.', 'DOWNTOWN', '#1e3a8a', '#ffffff'),
    [],
  );
  const cityHallHeaderMat = useMemo(
    () => getSignMat('SAN DIEGO CITY HALL', 'EST. 1889', '#334155', '#fef3c7'),
    [],
  );

  // Scene 9 synchronized rowboat & hand-on-oar kinematics matching stage.ts (seed: 0)
  const boatLf = Math.max(0, f - S.flooded_city);
  const boatDX = interpolate(boatLf, [0, 150], [-0.85, 0.45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const boatBobY = Math.sin(f * 0.16) * 0.015;
  const rowPh = Math.PI * 2 * 1.45 * (f / 30);
  const rowThrust = Math.sin(rowPh);
  const rowDip = Math.cos(rowPh);
  // Hand grip inside boat group [boatDX - 0.06, 0.03 + boatBobY, 7.15]
  const oarHx = 0.01 + 0.13 * rowThrust;
  const oarHy = 0.43 + 0.04 * rowDip;
  const oarLockX = -0.08;
  const oarLockY = 0.22;
  const oarDx = oarLockX - oarHx;
  const oarDy = oarLockY - oarHy;
  const oarDz = 0.35 - 0.14;
  const oarYaw = Math.atan2(oarDx, oarDz);
  const oarPitch = -Math.atan2(oarDy, Math.hypot(oarDx, oarDz));

  return (
    <group>
      {/* -------------------------------------------------------------
          SCENE 1: HOOK DROUGHT (0s - 5.60s)
          Baked parched clay, layered desert mesa panorama, split-rail ranch fence,
          organic Canvas2D cornstalks & saguaro cactus, dry scrub, hand pump & trough
      -------------------------------------------------------------- */}
      {f >= S.hook_drought && f < S.empty_reservoirs && (
        <group>
          <mesh
            geometry={UNIT_PLANE}
            material={parchedMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* Layered Canvas2D Desert Mesa & Scrub Panorama */}
          <mesh
            geometry={UNIT_PLANE}
            material={mesaPanoMat}
            position={[0, 1.55, 2.2]}
            scale={[16, 4.6, 1]}
            layers={NOINK}
          />

          {/* Scorching Sun Disk with Radial Heat Corona */}
          <mesh position={[0.85, 3.3, 2.8]} layers={NOINK}>
            <circleGeometry args={[0.46, 32]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh
            geometry={UNIT_PLANE}
            material={sunGlowMat}
            position={[0.85, 3.3, 2.75]}
            scale={[2.2, 2.2, 1]}
            layers={NOINK}
          />

          {/* Weathered Split-Rail Ranch Fence & Drought Warning Sign */}
          <SplitRailFence p={[0.0, 0.0, 6.55]} len={3.8} />
          <group position={[-0.65, 0, 6.62]}>
            <OutlinedBox p={[0, 0.48, 0]} s={[0.07, 0.96, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.88, 0.04]} s={[0.68, 0.28, 0.04]} mat={WOOD_DARK_MAT} />
            <mesh
              geometry={UNIT_PLANE}
              material={ranchSignMat}
              position={[0, 0.88, 0.068]}
              scale={[0.64, 0.24, 1]}
              layers={NOINK}
            />
          </group>

          {/* Row of Organic Canvas2D Withered Cornstalks swaying gently in dry desert breeze */}
          {[-1.35, -1.08, -0.82, 0.78, 1.05, 1.32].map((x, i) => (
            <group
              key={i}
              position={[x, 0.0, 6.45 + (i % 2) * 0.14]}
              rotation={[0, 0, Math.sin(f * 0.07 + i * 1.3) * 0.045]}
            >
              <DryCornstalk p={[0, 0, 0]} scale={0.9 + (i % 3) * 0.12} />
            </group>
          ))}

          {/* Dry Desert Scrub Tufts across foreground & midground */}
          <GrassPatch
            positions={[
              [-1.15, 0, 7.65, 1.05],
              [-0.78, 0, 7.05, 0.9],
              [0.72, 0, 7.25, 0.95],
              [1.08, 0, 7.65, 1.1],
              [-1.35, 0, 6.75, 1.0],
              [1.35, 0, 6.65, 1.0],
            ]}
            mat={dryScrubMat}
          />

          {/* Rustic Wooden Water Trough & Iron Hand Pump (Left) */}
          <group position={[-1.02, 0, 7.12]}>
            <OutlinedBox p={[0, 0.16, 0]} s={[0.58, 0.32, 0.36]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.31, 0]} s={[0.50, 0.04, 0.28]} mat={DESERT_DIRT_MAT} outline={0.01} />
            {/* Cast-Iron Hand Pump */}
            <OutlinedCylinder p={[-0.18, 0.48, 0]} s={[0.08, 0.38, 0.08]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0.02, 0.52, 0]} s={[0.24, 0.05, 0.05]} mat={CAULDRON_IRON_MAT} rot={[0, 0, -0.3]} />
            <OutlinedBox p={[-0.08, 0.44, 0]} s={[0.14, 0.04, 0.04]} mat={CAULDRON_IRON_MAT} />
            <PropShadow p={[0, 0.005, 0]} s={[0.75, 0.48]} mat={shadowMat} />
          </group>

          {/* Hollow Spoked Cart Wheel & Dry Barrel leaning against fence (Right) */}
          <WoodenCartWheel p={[0.72, 0.28, 6.66]} rot={[0.12, -0.35, 0.08]} />
          <WoodenBarrel p={[1.18, 0, 7.25]} s={0.95} shadowMat={shadowMat} />

          {/* Organic Canvas2D Saguaro Cactus (Zero raw cylinders!) */}
          <OrganicTree p={[1.22, 0, 6.85]} mat={saguaroMat} shadowMat={shadowMat} w={1.15} h={1.65} />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 2: EMPTY RESERVOIRS (5.60s - 11.97s)
          Massive 3D Cyclopean Stone Dam with Buttresses & Spillway Gate,
          Cracked Dry Basin, Depth Gauge Tower, Organic Dead Stump, Brass Theodolite
      -------------------------------------------------------------- */}
      {f >= S.empty_reservoirs && f < S.enter_hatfield && (
        <group>
          <mesh
            geometry={UNIT_PLANE}
            material={parchedMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* Distant Laguna Foothills behind Dam */}
          <mesh
            geometry={UNIT_PLANE}
            material={lagunaPanoMat}
            position={[0, 2.35, 2.2]}
            scale={[18, 4.4, 1]}
            layers={NOINK}
          />

          {/* Massive 3D Cyclopean Granite Reservoir Dam Wall */}
          <group position={[0, 0, 5.45]}>
            <OutlinedBox p={[0, 1.35, 0]} s={[7.4, 2.7, 0.7]} mat={damMat} />
            {/* Stepped Masonry Buttresses */}
            {[-2.2, -1.1, 1.1, 2.2].map((bx, i) => (
              <OutlinedBox key={i} p={[bx, 1.25, 0.42]} s={[0.38, 2.5, 0.34]} mat={damMat} />
            ))}
            {/* Stone Coping Parapet */}
            <OutlinedBox p={[0, 2.74, 0.12]} s={[7.6, 0.22, 0.95]} mat={RESERVOIR_STONE_MAT} />
            {/* Recessed Iron Spillway Sluice Gate */}
            <OutlinedBox p={[0, 0.85, 0.38]} s={[1.05, 1.65, 0.12]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0, 0.85, 0.45]} s={[0.85, 1.45, 0.04]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Giant Wooden Water Depth Gauge Tower (Right, Z = 6.95) */}
          <group position={[0.62, 0, 6.95]}>
            <OutlinedBox p={[0, 0.82, -0.04]} s={[0.14, 1.64, 0.12]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.64, 0]} s={[0.42, 0.10, 0.42]} mat={WOOD_LIGHT_MAT} />
            {/* Painted Depth Gauge Board (100% down to 0% DRY) */}
            <mesh
              geometry={UNIT_PLANE}
              material={gaugeBoardMat}
              position={[0, 0.82, 0.035]}
              scale={[0.32, 1.44, 1]}
              layers={NOINK}
            />
            <PropShadow p={[0, 0.005, 0]} s={[0.52, 0.35]} mat={shadowMat} />
          </group>

          {/* Organic Canvas2D Dead Gnarled Lakebed Stump & Dry Scrub */}
          <OrganicTree p={[-1.02, 0, 7.12]} mat={deadStumpMat} shadowMat={shadowMat} w={0.95} h={0.95} />
          <GrassPatch
            positions={[
              [-1.25, 0, 6.75, 0.95],
              [-0.78, 0, 6.65, 0.85],
              [1.08, 0, 7.15, 0.95],
            ]}
            mat={dryScrubMat}
          />

          {/* Surveyor's Brass Theodolite on Timber Tripod (Left, clear of characters) */}
          <group position={[-0.55, 0, 6.88]}>
            <OutlinedBox p={[-0.12, 0.30, 0]} s={[0.04, 0.62, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, 0.25]} />
            <OutlinedBox p={[0.12, 0.30, 0]} s={[0.04, 0.62, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, -0.25]} />
            <OutlinedBox p={[0, 0.30, -0.12]} s={[0.04, 0.62, 0.04]} mat={WOOD_DARK_MAT} rot={[-0.25, 0, 0]} />
            <OutlinedCylinder
              p={[0, 0.62, 0]}
              s={[0.075, 0.28, 0.075]}
              mat={BRASS_LAMP_MAT}
              rot={[0, 0, Math.PI / 2]}
            />
            <PropShadow p={[0, 0.005, 0]} s={[0.42, 0.35]} mat={shadowMat} />
          </group>

          <WoodenBarrel p={[1.18, 0, 6.82]} s={0.88} shadowMat={shadowMat} />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 3: ENTER HATFIELD (11.97s - 19.86s)
          1916 Downtown San Diego Streetscape: Plank Boardwalk, 3D Brick Storefronts,
          California Palms, Drifting Clouds, Hollow Cart Wheel, Barrels, Streetlamp
      -------------------------------------------------------------- */}
      {f >= S.enter_hatfield && f < S.the_bargain && (
        <group>
          <mesh
            geometry={UNIT_PLANE}
            material={townPanoMat}
            position={[0, 1.55, 2.2]}
            scale={[18, 4.8, 1]}
            layers={NOINK}
          />
          <DriftingClouds f={f} />

          {/* Raised Wooden Plank Boardwalk & Granite Street Curb */}
          <OutlinedBox p={[0, -0.06, 7.2]} s={[14, 0.12, 3.2]} mat={boardwalkMat} />
          <OutlinedBox p={[0, -0.10, 8.88]} s={[14, 0.14, 0.24]} mat={RESERVOIR_STONE_MAT} />

          {/* 3D Historic 1916 Brick Storefronts */}
          <HistoricBuilding
            p={[0.0, 0, 5.45]}
            w={2.75}
            h={3.25}
            brickMat={brickMat}
            signLine1="SAN DIEGO HARDWARE"
            signLine2="& FEED (1916)"
            awningMat={AWNING_RED_MAT}
            winVariant={0}
          />
          <HistoricBuilding
            p={[-2.95, 0, 5.55]}
            w={2.6}
            h={3.05}
            brickMat={brickMat}
            signLine1="PACIFIC GENERAL"
            signLine2="GOODS"
            awningMat={AWNING_BLUE_MAT}
            winVariant={1}
          />
          <HistoricBuilding
            p={[2.95, 0, 5.55]}
            w={2.6}
            h={3.15}
            brickMat={brickMat}
            signLine1="GRAND HOTEL"
            signLine2="ROOMS 50¢"
            awningMat={STOREFRONT_TEAL_MAT}
            winVariant={0}
          />

          {/* Hanging Municipal Street Signboard */}
          <group position={[0.0, 2.25, 6.65]}>
            <OutlinedBox p={[0, 0.22, -0.15]} s={[0.06, 0.06, 0.35]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0, 0, 0]} s={[1.10, 0.34, 0.05]} mat={WOOD_DARK_MAT} />
            <mesh
              geometry={UNIT_PLANE}
              material={cityHallSignMat}
              position={[0, 0, 0.032]}
              scale={[1.04, 0.29, 1]}
              layers={NOINK}
            />
          </group>

          {/* San Diego California Palms */}
          <OrganicTree p={[-1.45, 0, 6.25]} mat={palmMat} shadowMat={shadowMat} w={1.6} h={3.3} />
          <OrganicTree p={[1.45, 0, 6.25]} mat={palmMat} shadowMat={shadowMat} w={1.6} h={3.4} />

          {/* Stacked Coopered Wooden Barrels & Shipping Crate */}
          <WoodenBarrel p={[-1.02, 0, 6.82]} s={1.05} shadowMat={shadowMat} />
          <WoodenBarrel p={[-1.34, 0, 6.98]} s={0.88} shadowMat={shadowMat} />
          <OutlinedBox p={[-0.78, 0.16, 6.65]} s={[0.34, 0.32, 0.34]} mat={WOOD_LIGHT_MAT} />

          {/* Hollow Spoked Cart Wheel & Vintage Streetlight */}
          <WoodenCartWheel p={[1.15, 0.28, 6.68]} rot={[0, -0.32, 0.12]} />
          <VintageStreetlamp p={[0.88, 0, 6.95]} shadowMat={shadowMat} />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 4: THE BARGAIN (19.86s - 27.31s)
          Council Room: Oak Hardwood Floor, Persian Rug, Wainscoting,
          Arched Palm-View Window, Chair (Rule 21), Compact Council Desk, Banker Lamp
      -------------------------------------------------------------- */}
      {f >= S.the_bargain && f < S.chemical_tower && (
        <group>
          <CouncilRoomShell
            oakFloorMat={oakFloorMat}
            rugMat={persianRugMat}
            mapMat={dryMapMat}
            palmMat={palmMat}
          />

          {/* Mayor's Seated Chair positioned behind Mayor at [-0.30, 0, 6.75] (Rule 21) */}
          <group position={[-0.30, 0, 6.52]}>
            <OutlinedBox p={[0, 0.46, 0]} s={[0.52, 0.07, 0.45]} mat={CHAIR_LEATHER_MAT} />
            <OutlinedBox p={[0, 0.86, -0.19]} s={[0.52, 0.76, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.86, -0.14]} s={[0.42, 0.62, 0.04]} mat={CHAIR_LEATHER_MAT} outline={0.012} />
            <OutlinedBox p={[-0.20, 0.22, -0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.20, 0.22, -0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.20, 0.22, 0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.20, 0.22, 0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Compact Executive Council Table between Mayor (-0.30) and Hatfield (+0.30) */}
          <group position={[0.0, 0, 6.86]}>
            <OutlinedBox p={[0, 0.48, 0]} s={[0.46, 0.06, 0.52]} mat={DESK_OAK_MAT} />
            <OutlinedBox p={[-0.18, 0.22, -0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.18, 0.22, -0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.18, 0.22, 0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.18, 0.22, 0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />

            {/* Brass Banker Lamp with Green Glass Shade */}
            <group position={[-0.12, 0.51, -0.14]}>
              <OutlinedCylinder p={[0, 0.025, 0]} s={[0.11, 0.04, 0.11]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder p={[0, 0.14, 0]} s={[0.03, 0.22, 0.03]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder
                p={[0, 0.24, 0]}
                s={[0.16, 0.08, 0.09]}
                mat={GREEN_SHADE_MAT}
                rot={[0, 0, Math.PI / 2]}
              />
            </group>

            {/* Blueprints & $10,000 Contract */}
            <OutlinedBox p={[-0.04, 0.515, 0.12]} s={[0.28, 0.012, 0.20]} mat={BLUEPRINT_MAT} outline={0.01} />
            <OutlinedBox p={[0.08, 0.522, -0.02]} s={[0.24, 0.015, 0.18]} mat={LAWSUIT_PAPER_MAT} outline={0.01} />
            <PropShadow p={[0, 0.006, 0]} s={[0.68, 0.68]} mat={shadowMat} />
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 5: CHEMICAL TOWER (27.31s - 35.68s)
          20-Foot Timber Trestle Tower in Laguna Mountains,
          Organic Laguna Pines, Lush Mountain Grass Tufts, Granite Boulders, Chemical Barrels
      -------------------------------------------------------------- */}
      {f >= S.chemical_tower && f < S.gathering_storm && (
        <group>
          <mesh
            geometry={UNIT_PLANE}
            material={mountainGroundMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* Laguna Mountain Panorama & Drifting Clouds */}
          <mesh
            geometry={UNIT_PLANE}
            material={lagunaPanoMat}
            position={[0, 1.9, 2.0]}
            scale={[18, 4.8, 1]}
            layers={NOINK}
          />
          <DriftingClouds f={f} />

          {/* Dense Organic Laguna Pine Trees (Scalloped Boughs + Bark Grain) */}
          <OrganicTree p={[-1.72, 0, 6.15]} mat={pineMat} shadowMat={shadowMat} w={1.65} h={3.3} />
          <OrganicTree p={[1.78, 0, 6.08]} mat={pineMat} shadowMat={shadowMat} w={1.75} h={3.5} />
          <OrganicTree p={[-2.35, 0, 5.35]} mat={pineMat} shadowMat={shadowMat} w={1.5} h={3.0} />
          <OrganicTree p={[2.42, 0, 5.25]} mat={pineMat} shadowMat={shadowMat} w={1.55} h={3.1} />

          {/* Lush Foreground & Midground Mountain Grass Tufts */}
          <GrassPatch
            positions={[
              [-1.25, 0, 7.45, 1.1],
              [-0.88, 0, 7.75, 1.0],
              [0.88, 0, 7.70, 1.05],
              [1.25, 0, 7.35, 1.15],
              [-1.45, 0, 6.65, 1.2],
              [1.45, 0, 6.65, 1.2],
            ]}
            mat={mtnGrassMat}
          />

          {/* Chemical Supply Barrels & Crates near tower base */}
          <WoodenBarrel p={[-0.92, 0, 7.05]} s={0.95} shadowMat={shadowMat} />
          <WoodenBarrel p={[-1.22, 0, 7.18]} s={0.85} shadowMat={shadowMat} />
          <OutlinedBox p={[0.92, 0.22, 6.95]} s={[0.42, 0.44, 0.42]} mat={WOOD_LIGHT_MAT} />

          {/* 20-Foot Heavy Timber Trestle Tower (Platform top at Y = 3.25m — truly towering!) */}
          <group position={[0.0, 0, 7.35]}>
            {/* 4 Tall Corner Timbers (3.25m tall, flared base stability) */}
            <OutlinedBox p={[-0.64, 1.625, -0.56]} s={[0.14, 3.25, 0.14]} mat={TOWER_TIMBER_MAT} />
            <OutlinedBox p={[0.64, 1.625, -0.56]} s={[0.14, 3.25, 0.14]} mat={TOWER_TIMBER_MAT} />
            <OutlinedBox p={[-0.64, 1.625, 0.56]} s={[0.14, 3.25, 0.14]} mat={TOWER_TIMBER_MAT} />
            <OutlinedBox p={[0.64, 1.625, 0.56]} s={[0.14, 3.25, 0.14]} mat={TOWER_TIMBER_MAT} />

            {/* Mid-tier Horizontal Girts (Y = 1.60m) */}
            <OutlinedBox p={[0, 1.60, -0.56]} s={[1.38, 0.10, 0.10]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.60, 0.56]} s={[1.38, 0.10, 0.10]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.64, 1.60, 0]} s={[0.10, 0.10, 1.22]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.64, 1.60, 0]} s={[0.10, 0.10, 1.22]} mat={WOOD_DARK_MAT} />

            {/* Diagonal X-Bracing Struts across BOTH Tiers (0..1.6m & 1.6..3.25m) */}
            {[0.80, 2.40].map((ty, tIdx) => (
              <group key={tIdx}>
                <OutlinedBox p={[0, ty, -0.56]} s={[1.45, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.65]} />
                <OutlinedBox p={[0, ty, -0.56]} s={[1.45, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.65]} />
                <OutlinedBox p={[0, ty, 0.56]} s={[1.45, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.65]} />
                <OutlinedBox p={[0, ty, 0.56]} s={[1.45, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.65]} />
              </group>
            ))}

            {/* 10-Rung Side Access Ladder (Left) */}
            {[0.30, 0.62, 0.94, 1.26, 1.58, 1.90, 2.22, 2.54, 2.86, 3.12].map((ly, idx) => (
              <OutlinedBox key={idx} p={[-0.64, ly, 0]} s={[0.06, 0.06, 1.04]} mat={WOOD_LIGHT_MAT} />
            ))}

            {/* Tower Signboard */}
            <OutlinedBox p={[0, 2.55, 0.59]} s={[0.80, 0.30, 0.05]} mat={WOOD_DARK_MAT} />
            <mesh
              geometry={UNIT_PLANE}
              material={towerSignMat}
              position={[0, 2.55, 0.622]}
              scale={[0.74, 0.25, 1]}
              layers={NOINK}
            />

            {/* Platform Deck (Top at Y = 3.25m) & Safety Railings */}
            <OutlinedBox p={[0, 3.21, 0]} s={[1.56, 0.08, 1.42]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 3.55, -0.65]} s={[1.56, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[-0.72, 3.55, 0]} s={[0.06, 0.06, 1.34]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[0.72, 3.55, 0]} s={[0.06, 0.06, 1.34]} mat={WOOD_LIGHT_MAT} />

            {/* Galvanized Chemical Boiling Trays flanking Hatfield */}
            <OutlinedBox p={[-0.45, 3.33, -0.32]} s={[0.42, 0.14, 0.38]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0.45, 3.33, -0.32]} s={[0.42, 0.14, 0.38]} mat={CAULDRON_IRON_MAT} />
            <mesh position={[-0.45, 3.41, -0.32]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK}>
              <planeGeometry args={[0.36, 0.32]} />
              <meshBasicMaterial color="#a3e635" />
            </mesh>
            <mesh position={[0.45, 3.41, -0.32]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK}>
              <planeGeometry args={[0.36, 0.32]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>

            {/* Twin Tall Smoking Stovepipes with Rain Caps */}
            <OutlinedCylinder p={[-0.50, 3.75, 0.25]} s={[0.10, 0.85, 0.10]} mat={CAULDRON_IRON_MAT} />
            <OutlinedCylinder p={[-0.50, 4.22, 0.25]} s={[0.18, 0.04, 0.18]} mat={CAULDRON_IRON_MAT} />
            <OutlinedCylinder p={[0.50, 3.75, 0.25]} s={[0.10, 0.85, 0.10]} mat={CAULDRON_IRON_MAT} />
            <OutlinedCylinder p={[0.50, 4.22, 0.25]} s={[0.18, 0.04, 0.18]} mat={CAULDRON_IRON_MAT} />
            <PropShadow p={[0, 0.005, 0]} s={[1.85, 1.65]} mat={shadowMat} />
          </group>

          {/* Billowing Cel-Shaded Chemical Smoke Clouds drifting high into sky */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const phase = ((f * 1.4 + i * 22) % 160) / 160;
            const y = 4.15 + phase * 2.15;
            const x = (i % 2 === 0 ? -0.50 : 0.50) + Math.sin(phase * 5 + i) * 0.32;
            const scale = (0.48 + phase * 0.85) * (1 - phase * 0.25);
            return (
              <mesh
                key={i}
                geometry={UNIT_PLANE}
                material={smokeMat}
                position={[x, y, 7.35]}
                scale={[scale, scale, 1]}
                layers={NOINK}
              />
            );
          })}
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 6: GATHERING STORM (35.68s - 40.17s)
          Twilight Town Square, 3D Brick Buildings, Rolling Canvas2D Storm Clouds
          with Lightning Bolts (Zero bare box clouds!), Glowing Gaslamps, Palms
      -------------------------------------------------------------- */}
      {f >= S.gathering_storm && f < S.the_deluge && (
        <group>
          <StormSkyBackdrop f={f} showLightning={true} />

          {/* Wetting Cobblestone Town Square */}
          <mesh
            geometry={UNIT_PLANE}
            material={wetCobbleMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* 3D Historic Downtown Buildings under Twilight */}
          <HistoricBuilding
            p={[-1.65, 0, 5.5]}
            w={2.8}
            h={3.15}
            brickMat={brickMat}
            signLine1="SAN DIEGO GAZETTE"
            signLine2="1916"
            awningMat={AWNING_BLUE_MAT}
            winVariant={1}
          />
          <HistoricBuilding
            p={[1.65, 0, 5.5]}
            w={2.8}
            h={3.15}
            brickMat={brickMat}
            signLine1="PLAZA MERCANTILE"
            signLine2="DRY GOODS"
            awningMat={AWNING_RED_MAT}
            winVariant={0}
          />

          {/* San Diego Palms & Street Props */}
          <OrganicTree p={[0.0, 0, 5.85]} mat={palmMat} shadowMat={shadowMat} w={1.5} h={3.2} />
          <VintageStreetlamp p={[-0.98, 0, 6.85]} glowColor="#f59e0b" shadowMat={shadowMat} />
          <VintageStreetlamp p={[0.98, 0, 6.85]} glowColor="#f59e0b" shadowMat={shadowMat} />
          <WoodenBarrel p={[-1.28, 0, 7.12]} s={0.92} shadowMat={shadowMat} />
          <WoodenCartWheel p={[1.25, 0.28, 6.72]} rot={[0, -0.4, 0.1]} />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 7: THE DELUGE (40.17s - 45.60s)
          29 Straight Days of Rain: Wet Reflective Cobblestones, 3D Brick Streetscape,
          Gushing Cast-Iron Downspout & Rain Barrel with Painterly Water Cascade & Splash Foam
      -------------------------------------------------------------- */}
      {f >= S.the_deluge && f < S.dam_burst && (
        <group>
          <StormSkyBackdrop f={f} showLightning={false} />

          {/* Glossy Wet Puddled Cobblestone Surface */}
          <mesh
            geometry={UNIT_PLANE}
            material={wetCobbleMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* 3D Waterlogged 1916 City Storefronts */}
          <HistoricBuilding
            p={[0.0, 0, 5.45]}
            w={3.2}
            h={3.25}
            brickMat={brickMat}
            signLine1="CITY WATER BOARD"
            signLine2="FLOOD ALERT"
            awningMat={AWNING_BLUE_MAT}
            winVariant={1}
          />
          <HistoricBuilding
            p={[-3.2, 0, 5.55]}
            w={2.8}
            h={3.1}
            brickMat={brickMat}
            signLine1="FIFTH ST. MARKET"
            awningMat={AWNING_RED_MAT}
            winVariant={2}
          />

          {/* Gushing Cast-Iron Downspout & Overflowing Wooden Rain Barrel */}
          <group position={[-1.08, 0, 6.45]}>
            <OutlinedCylinder p={[0, 1.35, 0]} s={[0.14, 2.3, 0.14]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0, 1.85, -0.08]} s={[0.24, 0.06, 0.14]} mat={CAULDRON_IRON_MAT} />
            <OutlinedCylinder
              p={[0.08, 0.56, 0]}
              s={[0.12, 0.24, 0.12]}
              mat={CAULDRON_IRON_MAT}
              rot={[0, 0, -0.6]}
            />
            <WoodenBarrel p={[0.25, 0, 0.06]} s={0.95} shadowMat={shadowMat} />
            {/* Painterly Water Cascade & Splash Foam (NOINK cards) */}
            <mesh
              geometry={UNIT_PLANE}
              material={waterfallMat}
              position={[0.22, 0.42, 0.16]}
              scale={[0.35, 0.85, 1]}
              layers={NOINK}
            />
            <mesh
              geometry={UNIT_PLANE}
              material={splashMat}
              position={[0.22, 0.22 + Math.sin(f * 0.5) * 0.03, 0.22]}
              scale={[0.68, 0.48, 1]}
              layers={NOINK}
            />
          </group>

          {/* Flood Sandbags & Warm Glowing Gas Streetlamp */}
          <group position={[-1.25, 0, 7.2]}>
            <OutlinedBox p={[0, 0.10, 0]} s={[0.42, 0.16, 0.22]} mat={SANDBAG_MAT} />
            <OutlinedBox p={[0.22, 0.10, 0.14]} s={[0.38, 0.16, 0.22]} mat={SANDBAG_MAT} rot={[0, 0.3, 0]} />
            <OutlinedBox p={[0.10, 0.24, 0.06]} s={[0.38, 0.15, 0.22]} mat={SANDBAG_MAT} rot={[0, -0.15, 0]} />
          </group>
          <VintageStreetlamp p={[1.05, 0, 6.85]} glowColor="#f59e0b" shadowMat={shadowMat} />

          {/* Multi-plane Diagonal Rain Sheets */}
          {[0, 1, 2, 3].map((i) => {
            const rx = -1.5 + i * 1.0;
            const ry = 1.3 - ((f * 0.08 + i * 0.4) % 0.8);
            return (
              <mesh
                key={i}
                geometry={UNIT_PLANE}
                material={rainSheetMat}
                position={[rx, ry, 6.6 + (i % 2) * 0.6]}
                scale={[1.8, 3.2, 1]}
                layers={NOINK}
              />
            );
          })}
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 8: DAM BURST (45.60s - 53.23s)
          Lower Otay Dam Cracks Wide Open: Massive Cyclopean Granite Blocks,
          Fractured Breach, Roaring Painterly Waterfall Torrent, Gabled Guard Shack (No Cones!)
      -------------------------------------------------------------- */}
      {f >= S.dam_burst && f < S.flooded_city && (
        <group>
          <StormSkyBackdrop f={f} showLightning={true} />

          {/* Laguna Mountain Panorama */}
          <mesh
            geometry={UNIT_PLANE}
            material={lagunaPanoMat}
            position={[0, 2.25, 2.0]}
            scale={[18, 4.6, 1]}
            layers={NOINK}
          />

          {/* Rushing Flood Basin below Dam */}
          <mesh
            geometry={UNIT_PLANE}
            material={floodWaterMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.05, 7.4]}
            scale={[18, 12, 1]}
            receiveShadow
          />

          {/* Lower Otay Dam 3D Cyclopean Granite Wings (Split around center breach) */}
          <group position={[0, 0, 6.15]}>
            {/* Left & Right Battered Dam Wings */}
            <OutlinedBox p={[-2.15, 0.90, 0]} s={[3.2, 2.2, 0.85]} mat={damMat} />
            <OutlinedBox p={[2.15, 0.90, 0]} s={[3.2, 2.2, 0.85]} mat={damMat} />
            {/* Massive Stone Buttresses */}
            <OutlinedBox p={[-1.15, 0.82, 0.42]} s={[0.42, 2.0, 0.36]} mat={damMat} />
            <OutlinedBox p={[1.15, 0.82, 0.42]} s={[0.42, 2.0, 0.36]} mat={damMat} />

            {/* Dam Crest Walkway at Y = 0.85m supporting Officer at Z = 6.95 */}
            <OutlinedBox p={[-2.1, 0.76, 0.55]} s={[3.4, 0.18, 1.05]} mat={RESERVOIR_STONE_MAT} />
            <OutlinedBox p={[2.1, 0.76, 0.55]} s={[3.4, 0.18, 1.05]} mat={RESERVOIR_STONE_MAT} />
            {/* Iron Safety Railing Posts along Dam Crest */}
            {[-1.7, -1.2, -0.7].map((rx, idx) => (
              <OutlinedCylinder key={idx} p={[rx, 1.02, 0.12]} s={[0.04, 0.38, 0.04]} mat={CAULDRON_IRON_MAT} />
            ))}
            <OutlinedBox p={[-1.2, 1.18, 0.12]} s={[1.15, 0.04, 0.04]} mat={CAULDRON_IRON_MAT} />
          </group>

          {/* Catastrophic Jagged Center Breach & Roaring Water Torrent */}
          <group position={[0.05, 0.45, 6.35]}>
            {/* Fractured Broken Granite Shards flanking the breach */}
            <OutlinedBox
              p={[-0.48, 0.25, 0.12]}
              s={[0.38, 1.1, 0.52]}
              mat={damMat}
              rot={[0.1, 0.15, -0.22]}
            />
            <OutlinedBox
              p={[0.48, 0.25, 0.12]}
              s={[0.38, 1.1, 0.52]}
              mat={damMat}
              rot={[0.1, -0.15, 0.22]}
            />
            {/* Dark Abyssal Breach Cavity */}
            <OutlinedBox p={[0, 0.1, -0.15]} s={[0.85, 1.85, 0.35]} mat={CAULDRON_IRON_MAT} />

            {/* Painterly Roaring Waterfall & Explosive Mist Spray (NOINK cards) */}
            <mesh
              geometry={UNIT_PLANE}
              material={waterfallMat}
              position={[0, -0.05, 0.35]}
              scale={[1.25 + Math.sin(f * 0.4) * 0.06, 1.65, 1]}
              layers={NOINK}
            />
            <mesh
              geometry={UNIT_PLANE}
              material={splashMat}
              position={[0, -0.35 + Math.sin(f * 0.6) * 0.04, 0.58]}
              scale={[1.65, 1.15, 1]}
              layers={NOINK}
            />
          </group>

          {/* Dam Guard Shack with Authentic Pitched Gabled Shingle Roof & Warning Bell */}
          <group position={[-1.48, 0.85, 6.32]}>
            <OutlinedBox p={[0, 0.36, 0]} s={[0.56, 0.72, 0.56]} mat={WOOD_DARK_MAT} />
            {/* Gabled Shingle Roof Slopes (Zero cones!) */}
            <OutlinedBox
              p={[-0.18, 0.80, 0]}
              s={[0.44, 0.06, 0.68]}
              mat={SHINGLE_ROOF_MAT}
              rot={[0, 0, 0.48]}
            />
            <OutlinedBox
              p={[0.18, 0.80, 0]}
              s={[0.44, 0.06, 0.68]}
              mat={SHINGLE_ROOF_MAT}
              rot={[0, 0, -0.48]}
            />
            <OutlinedBox p={[0, 0.88, 0]} s={[0.08, 0.08, 0.70]} mat={WOOD_LIGHT_MAT} />
            {/* Glowing Lookout Window */}
            <OutlinedBox p={[0, 0.42, 0.29]} s={[0.24, 0.24, 0.03]} mat={LAWSUIT_PAPER_MAT} outline={0.012} />
            {/* Brass Emergency Warning Bell */}
            <OutlinedBox p={[0.34, 0.58, 0]} s={[0.16, 0.04, 0.04]} mat={CAULDRON_IRON_MAT} />
            <OutlinedCylinder p={[0.38, 0.48, 0]} s={[0.14, 0.16, 0.14]} mat={BRASS_LAMP_MAT} />
          </group>

          {/* Driving Rain Sheets */}
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              geometry={UNIT_PLANE}
              material={rainSheetMat}
              position={[-1.0 + i * 1.0, 1.3 - ((f * 0.08 + i * 0.3) % 0.7), 7.0]}
              scale={[1.8, 3.2, 1]}
              layers={NOINK}
            />
          ))}
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 9: FLOODED CITY (53.23s - 60.70s)
          Downtown San Diego Completely Submerged: Rippling Floodwater,
          3D Half-Submerged Brick Storefronts, Moving Rowboat synced to dX, Model T Car
      -------------------------------------------------------------- */}
      {f >= S.flooded_city && f < S.payday_return && (
        <group>
          <mesh
            geometry={UNIT_PLANE}
            material={townPanoMat}
            position={[0, 1.65, 2.2]}
            scale={[18, 4.8, 1]}
            layers={NOINK}
          />
          <DriftingClouds f={f} />

          {/* Rippling Submerged Downtown Water Surface */}
          <mesh
            geometry={UNIT_PLANE}
            material={floodWaterMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.04, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* Half-Submerged 1916 Downtown Brick Storefronts */}
          <HistoricBuilding
            p={[0.0, -0.35, 5.45]}
            w={2.85}
            h={3.2}
            brickMat={brickMat}
            signLine1="SAN DIEGO BANK"
            signLine2="1916"
            awningMat={AWNING_BLUE_MAT}
            winVariant={2}
          />
          <HistoricBuilding
            p={[-2.95, -0.35, 5.55]}
            w={2.6}
            h={3.1}
            brickMat={brickMat}
            signLine1="GRAND EMPORIUM"
            awningMat={AWNING_RED_MAT}
            winVariant={2}
          />
          <HistoricBuilding
            p={[2.95, -0.35, 5.55]}
            w={2.6}
            h={3.1}
            brickMat={brickMat}
            signLine1="BROADWAY CAFE"
            awningMat={STOREFRONT_TEAL_MAT}
            winVariant={2}
          />

          {/* Partially Submerged Palms & Street Sign */}
          <OrganicTree p={[-1.55, -0.15, 6.15]} mat={palmMat} shadowMat={shadowMat} w={1.5} h={3.1} />
          <group position={[-1.08, 0, 6.65]}>
            <OutlinedCylinder p={[0, 0.65, 0]} s={[0.07, 1.45, 0.07]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0, 1.32, 0]} s={[0.62, 0.24, 0.05]} mat={BLUEPRINT_MAT} />
            <mesh
              geometry={UNIT_PLANE}
              material={fifthStSignMat}
              position={[0, 1.32, 0.032]}
              scale={[0.58, 0.20, 1]}
              layers={NOINK}
            />
          </group>

          {/* Clinker-Built Wooden Rowboat Synchronized with Characters' dX & Hand-on-Oar Grip */}
          <group position={[boatDX - 0.06, 0.03 + boatBobY, 7.15]} rotation={[0, 0, rowThrust * 0.02]}>
            {/* Keel & Tapered Hull */}
            <OutlinedBox p={[0, 0.08, 0]} s={[1.38, 0.22, 0.68]} mat={ROWBOAT_WOOD_MAT} />
            <OutlinedBox p={[0, 0.20, -0.34]} s={[1.42, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[0, 0.20, 0.34]} s={[1.42, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[-0.72, 0.14, 0]} s={[0.24, 0.20, 0.32]} mat={ROWBOAT_WOOD_MAT} rot={[0, Math.PI / 4, 0]} />
            <OutlinedBox p={[0.72, 0.14, 0]} s={[0.24, 0.20, 0.32]} mat={ROWBOAT_WOOD_MAT} rot={[0, Math.PI / 4, 0]} />
            {/* Wooden Thwart Seats */}
            <OutlinedBox p={[-0.24, 0.14, 0]} s={[0.18, 0.04, 0.64]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.36, 0.14, 0]} s={[0.18, 0.04, 0.64]} mat={WOOD_DARK_MAT} />
            {/* Brass Oarlocks on Gunwales */}
            <OutlinedCylinder p={[oarLockX, oarLockY, 0.35]} s={[0.04, 0.06, 0.04]} mat={BRASS_LAMP_MAT} />
            <OutlinedCylinder p={[oarLockX, oarLockY, -0.35]} s={[0.04, 0.06, 0.04]} mat={BRASS_LAMP_MAT} />

            {/* Starboard & Port Oars — Handle locked directly inside rower's fists [oarHx, oarHy, ±0.14] */}
            {([1, -1] as const).map((zS) => (
              <group key={zS} position={[oarHx, oarHy, zS * 0.14]}>
                <group rotation={[0, zS * oarYaw, 0]}>
                  <group rotation={[zS * oarPitch, 0, 0]}>
                    {/* Shaft from fist (z=0) through oarlock out into water */}
                    <OutlinedBox
                      p={[0, 0, zS * 0.44]}
                      s={[0.045, 0.045, 0.94]}
                      mat={WOOD_LIGHT_MAT}
                    />
                    {/* Wide Paddle Blade at end */}
                    <OutlinedBox
                      p={[0, 0, zS * 0.90]}
                      s={[0.13, 0.025, 0.28]}
                      mat={WOOD_DARK_MAT}
                    />
                  </group>
                </group>
              </group>
            ))}

            {/* Animated Oar-Entry Water Ripples */}
            <mesh position={[oarLockX - 0.18, -0.01, 0.65]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK}>
              <ringGeometry args={[0.08 + ((f * 0.012) % 0.18), 0.12 + ((f * 0.012) % 0.18), 24]} />
              <meshBasicMaterial color="#e0f2fe" transparent opacity={0.65} />
            </mesh>
          </group>

          {/* Half-Submerged Vintage 1916 Ford Model T Car (Right) */}
          <group position={[1.18, -0.05, 6.65]} rotation={[0, -0.35, 0.10]}>
            <OutlinedBox p={[0, 0.30, 0]} s={[0.88, 0.50, 0.66]} mat={VINTAGE_CAR_MAT} />
            <OutlinedBox p={[0, 0.60, 0]} s={[0.92, 0.06, 0.70]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.44, 0.48, 0]} s={[0.04, 0.26, 0.60]} mat={BRICK_TRIM_MAT} />
            <OutlinedBox p={[-0.46, 0.24, 0]} s={[0.18, 0.36, 0.38]} mat={BRASS_LAMP_MAT} />
            <OutlinedCylinder
              p={[-0.50, 0.34, -0.17]}
              s={[0.09, 0.08, 0.09]}
              mat={STOREFRONT_CREAM_MAT}
              rot={[0, 0, Math.PI / 2]}
            />
            <OutlinedCylinder
              p={[-0.50, 0.34, 0.17]}
              s={[0.09, 0.08, 0.09]}
              mat={STOREFRONT_CREAM_MAT}
              rot={[0, 0, Math.PI / 2]}
            />
          </group>

          {/* Bobbing Floating Debris Crates & Barrels */}
          <OutlinedBox
            p={[-1.18, 0.06 + boatBobY, 7.12]}
            s={[0.32, 0.22, 0.32]}
            mat={WOOD_LIGHT_MAT}
            rot={[0.1, 0.3, 0.08]}
          />
          <WoodenBarrel p={[-0.78, -0.04 + boatBobY, 6.72]} s={0.82} />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 10: PAYDAY RETURN (60.70s - 67.31s)
          Classical Neoclassical City Hall Portico: Sunlit Puddled Marble Plaza,
          Fluted Columns with Capitals, Triangular Pediment, Marble Urns with Painterly Blooms
      -------------------------------------------------------------- */}
      {f >= S.payday_return && f < S.the_bill && (
        <group>
          <mesh
            geometry={UNIT_PLANE}
            material={townPanoMat}
            position={[0, 1.75, 2.0]}
            scale={[18, 4.8, 1]}
            layers={NOINK}
          />
          <DriftingClouds f={f} />

          {/* Sunlit Marble Plaza with Post-Storm Puddles */}
          <mesh
            geometry={UNIT_PLANE}
            material={marblePlazaMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 7.2]}
            scale={[18, 18, 1]}
            receiveShadow
          />

          {/* Tiered Classical Marble Steps (aligned to Hatfield's Y climb) */}
          <OutlinedBox p={[0, 0.07, 7.35]} s={[3.2, 0.14, 1.3]} mat={MARBLE_STEPS_MAT} />
          <OutlinedBox p={[0, 0.21, 6.75]} s={[3.2, 0.14, 1.3]} mat={MARBLE_STEPS_MAT} />
          <OutlinedBox p={[0, 0.35, 6.15]} s={[3.2, 0.14, 1.3]} mat={MARBLE_STEPS_MAT} />

          {/* Grand Neoclassical City Hall Portico */}
          <group position={[0, 1.85, 5.75]}>
            {/* Back Limestone Wall */}
            <OutlinedBox p={[0, 0.1, -0.45]} s={[5.2, 3.3, 0.4]} mat={MARBLE_STEPS_MAT} />

            {/* 4 Classical Columns with Plinth Bases & Capitals */}
            {[-1.32, -0.46, 0.46, 1.32].map((cx, i) => (
              <group key={i} position={[cx, 0, 0]}>
                <OutlinedBox p={[0, -1.36, 0]} s={[0.32, 0.14, 0.32]} mat={MARBLE_STEPS_MAT} />
                <OutlinedCylinder p={[0, -0.02, 0]} s={[0.22, 2.6, 0.22]} mat={MARBLE_COLUMN_MAT} />
                <OutlinedBox p={[0, 1.32, 0]} s={[0.34, 0.14, 0.34]} mat={MARBLE_STEPS_MAT} />
              </group>
            ))}

            {/* Classical Entablature & Carved Triangular Pediment */}
            <OutlinedBox p={[0, 1.50, 0.04]} s={[3.4, 0.24, 0.62]} mat={MARBLE_COLUMN_MAT} />
            <mesh
              geometry={UNIT_PLANE}
              material={cityHallHeaderMat}
              position={[0, 1.50, 0.365]}
              scale={[1.85, 0.20, 1]}
              layers={NOINK}
            />
            <OutlinedBox p={[0, 1.72, 0.04]} s={[2.8, 0.16, 0.54]} mat={MARBLE_STEPS_MAT} />
            <OutlinedBox p={[0, 1.88, 0.04]} s={[1.8, 0.16, 0.48]} mat={MARBLE_COLUMN_MAT} />

            {/* Heavy Bronze City Hall Entrance Doors */}
            <OutlinedBox p={[0, -0.25, -0.24]} s={[1.55, 2.2, 0.1]} mat={BRONZE_DOOR_MAT} />
            <OutlinedBox p={[-0.36, -0.25, -0.18]} s={[0.62, 1.95, 0.04]} mat={BRONZE_PANEL_MAT} />
            <OutlinedBox p={[0.36, -0.25, -0.18]} s={[0.62, 1.95, 0.04]} mat={BRONZE_PANEL_MAT} />
          </group>

          {/* Stone Balustrades & Sculpted Marble Urns with Painterly Blooms (Zero cones!) */}
          {[-1.58, 1.58].map((bx, idx) => (
            <group key={idx} position={[bx, 0.32, 6.82]}>
              <OutlinedBox p={[0, 0.15, 0]} s={[0.38, 0.58, 1.7]} mat={MARBLE_STEPS_MAT} />
              {/* Sculpted Stone Urn Vessel */}
              <OutlinedCylinder p={[0, 0.56, 0]} s={[0.24, 0.26, 0.24]} mat={MARBLE_COLUMN_MAT} />
              <OutlinedCylinder p={[0, 0.70, 0]} s={[0.32, 0.07, 0.32]} mat={MARBLE_STEPS_MAT} />
              {/* Canvas2D Ornamental Fern & Crimson Blooms */}
              <mesh
                geometry={UNIT_PLANE}
                material={urnFoliageMat}
                position={[0, 0.98, 0]}
                scale={[0.62, 0.62, 1]}
                layers={NOINK}
              />
            </group>
          ))}

          {/* Flanking San Diego Palms & Lush Grass Borders */}
          <OrganicTree p={[-2.15, 0, 6.25]} mat={palmMat} shadowMat={shadowMat} w={1.65} h={3.4} />
          <OrganicTree p={[2.15, 0, 6.25]} mat={palmMat} shadowMat={shadowMat} w={1.65} h={3.4} />
          <GrassPatch
            positions={[
              [-1.45, 0, 7.65, 1.0],
              [1.45, 0, 7.65, 1.0],
            ]}
            mat={mtnGrassMat}
          />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 11: THE BILL (67.31s - 74.40s)
          Mayor's Inner Executive Sanctum: Bookshelves, Flooded Disaster Map,
          Persian Rug, Seated Mayor's Chair (Rule 21), Compact Desk, $3.5M Lawsuit, Coat Stand
      -------------------------------------------------------------- */}
      {f >= S.the_bill && (
        <group>
          <CouncilRoomShell
            oakFloorMat={oakFloorMat}
            rugMat={persianRugMat}
            mapMat={floodMapMat}
            palmMat={palmMat}
          />

          {/* Mayor's Leather Armchair positioned behind Mayor at [-0.35, 0, 6.52] (Rule 21) */}
          <group position={[-0.35, 0, 6.52]}>
            <OutlinedBox p={[0, 0.46, 0]} s={[0.52, 0.07, 0.45]} mat={CHAIR_LEATHER_MAT} />
            <OutlinedBox p={[0, 0.86, -0.19]} s={[0.52, 0.76, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.86, -0.14]} s={[0.42, 0.62, 0.04]} mat={CHAIR_LEATHER_MAT} outline={0.012} />
            <OutlinedBox p={[-0.20, 0.22, -0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.20, 0.22, -0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.20, 0.22, 0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.20, 0.22, 0.17]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Compact Executive Desk between Mayor (-0.35) and Hatfield (+0.25..+0.85) */}
          <group position={[-0.04, 0, 6.86]}>
            <OutlinedBox p={[0, 0.48, 0]} s={[0.44, 0.06, 0.52]} mat={DESK_OAK_MAT} />
            <OutlinedBox p={[-0.17, 0.22, -0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.17, 0.22, -0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.17, 0.22, 0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.17, 0.22, 0.20]} s={[0.07, 0.44, 0.07]} mat={WOOD_DARK_MAT} />

            {/* Brass Banker Desk Lamp */}
            <group position={[-0.10, 0.51, -0.14]}>
              <OutlinedCylinder p={[0, 0.025, 0]} s={[0.11, 0.04, 0.11]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder p={[0, 0.14, 0]} s={[0.03, 0.22, 0.03]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder
                p={[0, 0.24, 0]}
                s={[0.16, 0.08, 0.09]}
                mat={GREEN_SHADE_MAT}
                rot={[0, 0, Math.PI / 2]}
              />
            </group>

            {/* Giant $3,500,000 Lawsuit Summons */}
            <group position={[0.04, 0.52, 0.06]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.32, 0.015, 0.24]} mat={LAWSUIT_PAPER_MAT} outline={0.01} />
              <mesh
                geometry={UNIT_PLANE}
                material={lawsuitMat}
                position={[0, 0.01, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[0.30, 0.22, 1]}
                layers={NOINK}
              />
            </group>
            <PropShadow p={[0, 0.006, 0]} s={[0.68, 0.68]} mat={shadowMat} />
          </group>

          {/* Wooden Coat Stand with Proper Brimmed Fedora Hat (Zero cones!) */}
          <group position={[-1.22, 0, 6.65]}>
            <OutlinedCylinder p={[0, 0.04, 0]} s={[0.34, 0.06, 0.34]} mat={WOOD_DARK_MAT} />
            <OutlinedCylinder p={[0, 0.95, 0]} s={[0.06, 1.88, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.74, 0]} s={[0.32, 0.04, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, 0.35]} />
            <OutlinedBox p={[0, 1.74, 0]} s={[0.32, 0.04, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, -0.35]} />
            {/* Brimmed Fedora: flat disk brim + pinched cylinder crown */}
            <OutlinedCylinder p={[0, 1.90, 0]} s={[0.28, 0.025, 0.28]} mat={FEDORA_MAT} />
            <OutlinedCylinder p={[0, 1.97, 0]} s={[0.16, 0.13, 0.18]} mat={FEDORA_MAT} />
            <OutlinedCylinder p={[0, 1.92, 0]} s={[0.17, 0.03, 0.19]} mat={AWNING_RED_MAT} outline={0.01} />
            <PropShadow p={[0, 0.005, 0]} s={[0.48, 0.38]} mat={shadowMat} />
          </group>
        </group>
      )}
    </group>
  );
};

export const SetBefore = Set;
export const SetAfter: React.FC<P> = () => null;
