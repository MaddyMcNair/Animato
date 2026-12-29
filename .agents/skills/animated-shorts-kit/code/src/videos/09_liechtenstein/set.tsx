// 3D Set & Environments for 09_liechtenstein (The Army of Eighty-One)
// Universal Rule 18: Literal narrative set theming & rich distinct environments
// Universal Rule 20: Inverted-hull dark plum outline shading (BackSide)
// Universal Rule 21: Seated character kinematics & seat depth staging
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {SHOTS as S} from './timeline';

type P = {f: number};

export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'liechtenstein/voice.wav',
  bed: 'liechtenstein/music.wav',
  bedVolume: 0.22,
};

export const useSetData = () => null;

// =====================================================================
// SHARED GEOMETRIES & CONSTANTS
// =====================================================================
const NOINK = 3;
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
const UNIT_CONE = new THREE.ConeGeometry(0.5, 1, 24);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);

// =====================================================================
// LOOKTOON MATERIALS & INVERTED-HULL OUTLINE SHADER
// =====================================================================
const INK_OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: '#241726',
  side: THREE.BackSide,
});

const WOOD_DARK_MAT = lookToon({color: '#3e2723'});
const WOOD_LIGHT_MAT = lookToon({color: '#bcaaa4'});
const CANVAS_TENT_MAT = lookToon({color: '#f5f5dc'});
const RED_CARPET_MAT = lookToon({color: '#991b1b'});
const MARBLE_FLOOR_MAT = lookToon({color: '#f1f5f9'});
const THRONE_GOLD_MAT = lookToon({color: '#f59e0b'});
const ROYAL_BLUE_MAT = lookToon({color: '#1d4ed8'});
const BRASS_MAT = lookToon({color: '#fbbf24'});
const CASTLE_STONE_MAT = lookToon({color: '#64748b'});
const COBBLESTONE_MAT = lookToon({color: '#475569'});
const CAMPFIRE_EMBER_MAT = new THREE.MeshBasicMaterial({color: '#f97316'});
const SAUSAGE_MAT = lookToon({color: '#b91c1c'});
const FOAM_MAT = lookToon({color: '#f8fafc'});

// =====================================================================
// RICH ORGANIC PAINTERLY TEXTURES (Canvas2D Dynamic Textures)
// =====================================================================

// 1. ORGANIC PINE TREE TEXTURE
let organicPineTex: THREE.CanvasTexture | null = null;
export function getOrganicPineMat(): THREE.MeshBasicMaterial {
  if (!organicPineTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 1024);

    const INK = '#241726';

    // Trunk
    g.beginPath();
    g.moveTo(234, 1020);
    g.lineTo(240, 500);
    g.lineTo(272, 500);
    g.lineTo(278, 1020);
    g.closePath();
    g.fillStyle = '#4a2f20';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = INK;
    g.stroke();

    // Bark grain
    g.strokeStyle = '#2e1b10';
    g.lineWidth = 3;
    for (let y = 520; y < 1000; y += 32) {
      g.beginPath();
      g.moveTo(244, y);
      g.lineTo(268, y + 12);
      g.stroke();
    }

    // 5 Tiered scalloped pine boughs
    const tiers = [
      {topY: 80, botY: 280, w: 140},
      {topY: 200, botY: 420, w: 220},
      {topY: 340, botY: 580, w: 300},
      {topY: 480, botY: 740, w: 380},
      {topY: 620, botY: 900, w: 460},
    ];

    for (let i = tiers.length - 1; i >= 0; i--) {
      const {topY, botY, w} = tiers[i];
      const cx = 256;
      g.beginPath();
      g.moveTo(cx, topY);
      g.quadraticCurveTo(cx - w * 0.3, (topY + botY) * 0.5, cx - w * 0.5, botY);

      // Scalloped serrated needle fringe along the bottom edge
      const scallops = 8;
      const step = w / scallops;
      for (let s = 0; s < scallops; s++) {
        const sx1 = cx - w * 0.5 + s * step;
        const sx2 = sx1 + step;
        const midX = (sx1 + sx2) * 0.5;
        const midY = botY + (s % 2 === 0 ? 16 : 8);
        g.quadraticCurveTo(midX, midY, sx2, botY);
      }

      g.quadraticCurveTo(cx + w * 0.3, (topY + botY) * 0.5, cx, topY);
      g.closePath();

      // Multi-tone green gradient fill
      const grad = g.createLinearGradient(0, topY, 0, botY + 16);
      grad.addColorStop(0, '#2d6a4f');
      grad.addColorStop(0.5, '#1b4332');
      grad.addColorStop(1, '#0f291e');
      g.fillStyle = grad;
      g.fill();

      // Sharp plum ink contour
      g.lineWidth = 10;
      g.strokeStyle = INK;
      g.stroke();

      // Needle highlight fringe strokes
      g.strokeStyle = '#40916c';
      g.lineWidth = 3.5;
      for (let nx = cx - w * 0.45; nx <= cx + w * 0.45; nx += 18) {
        g.beginPath();
        g.moveTo(nx, botY - 10);
        g.lineTo(nx + (nx < cx ? -6 : 6), botY + 6);
        g.stroke();
      }
    }

    organicPineTex = new THREE.CanvasTexture(c);
    organicPineTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: organicPineTex!, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide});
}

// 2. ORGANIC DECIDUOUS ALPINE TREE TEXTURE
let organicDeciduousTex: THREE.CanvasTexture | null = null;
export function getOrganicDeciduousMat(): THREE.MeshBasicMaterial {
  if (!organicDeciduousTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 768);

    const INK = '#241726';

    // Gnarled organic trunk
    g.beginPath();
    g.moveTo(230, 760);
    g.quadraticCurveTo(240, 520, 220, 420);
    g.lineTo(290, 420);
    g.quadraticCurveTo(270, 520, 282, 760);
    g.closePath();
    g.fillStyle = '#5c3d28';
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.stroke();

    // Billowy foliage cloud lobes
    const lobes = [
      {x: 256, y: 220, r: 160, col: '#1b4332'},
      {x: 170, y: 290, r: 120, col: '#2d6a4f'},
      {x: 342, y: 280, r: 130, col: '#2d6a4f'},
      {x: 220, y: 350, r: 110, col: '#40916c'},
      {x: 300, y: 340, r: 115, col: '#52b788'},
      {x: 256, y: 170, r: 110, col: '#52b788'},
    ];

    for (const l of lobes) {
      g.beginPath();
      g.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      g.fillStyle = l.col;
      g.fill();
      g.lineWidth = 9;
      g.strokeStyle = INK;
      g.stroke();
    }

    organicDeciduousTex = new THREE.CanvasTexture(c);
    organicDeciduousTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: organicDeciduousTex!, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide});
}

// 3. JAGGED PAINTERLY ALPINE MOUNTAIN PANORAMA TEXTURE (Transparent sky above ridge!)
let alpinePanoramaTex: THREE.CanvasTexture | null = null;
export function getAlpinePanoramaMat(): THREE.MeshBasicMaterial {
  if (!alpinePanoramaTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 2048, 1024);

    const INK = '#241726';

    // Distant mountain ridge (Layer 1 - soft atmospheric slate-blue)
    g.beginPath();
    g.moveTo(0, 820);
    g.lineTo(240, 560);
    g.lineTo(520, 740);
    g.lineTo(810, 510);
    g.lineTo(1060, 720);
    g.lineTo(1380, 490);
    g.lineTo(1720, 730);
    g.lineTo(1960, 540);
    g.lineTo(2048, 660);
    g.lineTo(2048, 1024);
    g.lineTo(0, 1024);
    g.closePath();
    g.fillStyle = '#64748b';
    g.fill();

    // Foreground majestic alpine peaks (Layer 2 - balanced framing peaks with open center saddle)
    const peaks = [
      {x: 0, y: 780},
      {x: 240, y: 390},   // Peak 1 (Left)
      {x: 520, y: 690},
      {x: 780, y: 350},   // Peak 2 (Left-center)
      {x: 1024, y: 680},  // Open center valley saddle behind characters
      {x: 1290, y: 360},  // Peak 3 (Right-center)
      {x: 1560, y: 690},
      {x: 1840, y: 400},  // Peak 4 (Right)
      {x: 2048, y: 740},
    ];

    // Mountain rock body
    g.beginPath();
    g.moveTo(0, 1024);
    g.lineTo(peaks[0].x, peaks[0].y);
    for (let i = 1; i < peaks.length; i++) {
      g.lineTo(peaks[i].x, peaks[i].y);
    }
    g.lineTo(2048, 1024);
    g.closePath();
    g.fillStyle = '#475569';
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.stroke();

    // Dark rock couloirs & shadow facets
    g.fillStyle = '#334155';
    for (let i = 1; i < peaks.length; i += 2) {
      const p = peaks[i];
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x + 135, p.y + 380);
      g.lineTo(p.x + 15, p.y + 390);
      g.closePath();
      g.fill();
    }

    // Pure snowy peaks & glacier couloirs
    g.fillStyle = '#ffffff';
    for (let i = 1; i < peaks.length; i += 2) {
      const p = peaks[i];
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - 85, p.y + 170);
      g.quadraticCurveTo(p.x - 25, p.y + 145, p.x, p.y + 158);
      g.quadraticCurveTo(p.x + 35, p.y + 142, p.x + 82, p.y + 170);
      g.closePath();
      g.fill();
      g.lineWidth = 7;
      g.strokeStyle = INK;
      g.stroke();

      // Glacier snow streaks down mountain chutes
      g.strokeStyle = '#f8fafc';
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(p.x, p.y + 145);
      g.lineTo(p.x - 30, p.y + 300);
      g.stroke();
    }

    // Craggy plum ink fissures
    g.strokeStyle = INK;
    g.lineWidth = 5;
    for (let i = 1; i < peaks.length; i += 2) {
      const p = peaks[i];
      g.beginPath();
      g.moveTo(p.x, p.y + 165);
      g.lineTo(p.x + 12, p.y + 275);
      g.lineTo(p.x - 8, p.y + 390);
      g.stroke();
    }

    alpinePanoramaTex = new THREE.CanvasTexture(c);
    alpinePanoramaTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: alpinePanoramaTex!, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide});
}

// 4. NATURAL WILD MEADOW GRASS & GRAVEL TRAIL GROUND TEXTURE
let wildMeadowGroundTex: THREE.CanvasTexture | null = null;
export function getWildMeadowGroundMat(): THREE.MeshBasicMaterial {
  if (!wildMeadowGroundTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;

    // Alpine grass base
    g.fillStyle = '#2d6a4f';
    g.fillRect(0, 0, 1024, 1024);

    // Rich multi-tone grass blades
    g.strokeStyle = '#40916c';
    g.lineWidth = 3;
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const h = 8 + Math.random() * 14;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (Math.random() - 0.5) * 6, y - h);
      g.stroke();
    }

    // Lighter golden-green grass tufts
    g.strokeStyle = '#52b788';
    g.lineWidth = 2.5;
    for (let i = 0; i < 2200; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (Math.random() - 0.5) * 5, y - 10);
      g.stroke();
    }

    // Natural gravel / dirt trail down the center (X: 380 to 644)
    g.beginPath();
    g.moveTo(400, 0);
    g.quadraticCurveTo(440, 512, 380, 1024);
    g.lineTo(644, 1024);
    g.quadraticCurveTo(600, 512, 624, 0);
    g.closePath();
    g.fillStyle = '#785338';
    g.fill();

    // Packed gravel texture on trail
    g.fillStyle = '#966f4d';
    for (let i = 0; i < 1600; i++) {
      const rx = 420 + Math.random() * 184;
      const ry = Math.random() * 1024;
      g.fillRect(rx, ry, 3 + Math.random() * 4, 3 + Math.random() * 4);
    }

    // Rounded river pebbles along trail border
    for (let i = 0; i < 220; i++) {
      const px = (i % 2 === 0 ? 385 : 620) + (Math.random() - 0.5) * 35;
      const py = Math.random() * 1024;
      g.beginPath();
      g.ellipse(px, py, 6 + Math.random() * 5, 4 + Math.random() * 3, Math.random(), 0, Math.PI * 2);
      g.fillStyle = i % 3 === 0 ? '#475569' : i % 3 === 1 ? '#64748b' : '#334155';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#241726';
      g.stroke();
    }

    // Alpine wildflowers (daisies, blue gentians, buttercups)
    for (let i = 0; i < 180; i++) {
      const fx = Math.random() < 0.5 ? Math.random() * 340 : 660 + Math.random() * 340;
      const fy = Math.random() * 1024;
      const colType = i % 3;

      if (colType === 0) {
        // White daisy
        g.fillStyle = '#ffffff';
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          g.beginPath();
          g.arc(fx + Math.cos(ang) * 6, fy + Math.sin(ang) * 6, 4, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#facc15';
        g.beginPath();
        g.arc(fx, fy, 4, 0, Math.PI * 2);
        g.fill();
      } else if (colType === 1) {
        // Blue gentian
        g.fillStyle = '#2563eb';
        g.beginPath();
        g.arc(fx, fy, 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#93c5fd';
        g.beginPath();
        g.arc(fx, fy, 2.5, 0, Math.PI * 2);
        g.fill();
      } else {
        // Golden buttercup
        g.fillStyle = '#eab308';
        g.beginPath();
        g.arc(fx, fy, 5.5, 0, Math.PI * 2);
        g.fill();
      }
    }

    wildMeadowGroundTex = new THREE.CanvasTexture(c);
    wildMeadowGroundTex.colorSpace = THREE.SRGBColorSpace;
    wildMeadowGroundTex.wrapS = THREE.RepeatWrapping;
    wildMeadowGroundTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshBasicMaterial({map: wildMeadowGroundTex!});
}

// 5. RICH STRATEGY WAR ROOM STONE & ARCHED WINDOW WALL TEXTURE (Scene 13)
let warRoomWallTex: THREE.CanvasTexture | null = null;
export function getWarRoomWallMat(): THREE.MeshBasicMaterial {
  if (!warRoomWallTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;

    const INK = '#241726';

    // Dressed stone block wall
    g.fillStyle = '#475569';
    g.fillRect(0, 0, 1024, 1024);

    // Stone block mortar lines
    g.strokeStyle = '#1e293b';
    g.lineWidth = 4;
    for (let y = 0; y < 660; y += 66) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();

      const offset = (Math.floor(y / 66) % 2) * 70;
      for (let x = offset; x < 1024; x += 140) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + 66);
        g.stroke();
      }
    }

    // Arched Stone Mullioned Window on upper-left looking out over snowy Alps
    const wx = 140, wy = 210, ww = 230, wh = 340;
    g.save();
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx, wy + 115);
    g.quadraticCurveTo(wx + ww * 0.5, wy - 25, wx + ww, wy + 115);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.clip();

    // Daylight sky inside window
    const sky = g.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#60a5fa');
    sky.addColorStop(0.6, '#bfdbfe');
    sky.addColorStop(1, '#ffffff');
    g.fillStyle = sky;
    g.fillRect(wx, wy, ww, wh);

    // Snowy peaks outside window
    g.fillStyle = '#f8fafc';
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx + 55, wy + 180);
    g.lineTo(wx + 120, wy + 250);
    g.lineTo(wx + 180, wy + 145);
    g.lineTo(wx + ww, wy + 230);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.fill();
    g.restore();

    // Window stone frame & dark plum outline
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx, wy + 115);
    g.quadraticCurveTo(wx + ww * 0.5, wy - 25, wx + ww, wy + 115);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.stroke();

    // Window cross-mullions
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(wx + ww * 0.5, wy + 22);
    g.lineTo(wx + ww * 0.5, wy + wh);
    g.moveTo(wx, wy + 205);
    g.lineTo(wx + ww, wy + 205);
    g.stroke();

    // Pinned Austro-Prussian Tactical Map on upper-right (cleanly separated from window & Alois)
    const mx = 530, my = 225, mw = 270, mh = 310;
    g.fillStyle = '#fef3c7'; // Aged parchment
    g.fillRect(mx, my, mw, mh);
    g.lineWidth = 8;
    g.strokeStyle = '#92400e';
    g.strokeRect(mx, my, mw, mh);

    // Map contour lines & Austro-Prussian theater arrows
    g.fillStyle = '#7f1d1d';
    g.font = 'bold 17px "Archivo Black", serif';
    g.textAlign = 'center';
    g.fillText('AUSTRO-PRUSSIAN', mx + mw * 0.5, my + 34);
    g.fillText('FRONT 1866', mx + mw * 0.5, my + 56);

    g.strokeStyle = '#b45309';
    g.lineWidth = 2.5;
    for (let r = 0; r < 4; r++) {
      g.beginPath();
      g.ellipse(mx + 135, my + 175, 38 + r * 20, 26 + r * 14, 0.2, 0, Math.PI * 2);
      g.stroke();
    }

    // Tactical movement arrows
    g.strokeStyle = '#15803d';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(mx + 50, my + 260);
    g.lineTo(mx + 120, my + 175);
    g.stroke();
    g.fillStyle = '#15803d';
    g.beginPath();
    g.arc(mx + 120, my + 175, 8, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = '#b91c1c';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(mx + 220, my + 115);
    g.lineTo(mx + 160, my + 165);
    g.stroke();

    // Brass corner map pins
    g.fillStyle = '#fbbf24';
    for (const [px, py] of [[mx + 14, my + 14], [mx + mw - 14, my + 14], [mx + 14, my + mh - 14], [mx + mw - 14, my + mh - 14]]) {
      g.beginPath();
      g.arc(px, py, 7, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = INK;
      g.stroke();
    }

    // Oak wood wainscoting across lower wall
    g.fillStyle = '#5c3d28';
    g.fillRect(0, 660, 1024, 364);
    g.fillStyle = '#78472a';
    g.fillRect(0, 648, 1024, 18);
    g.lineWidth = 8;
    g.strokeStyle = INK;
    g.strokeRect(0, 660, 1024, 364);

    // Wood panels
    for (let px = 30; px < 1000; px += 240) {
      g.fillStyle = '#452a1b';
      g.fillRect(px, 690, 200, 300);
      g.lineWidth = 6;
      g.strokeStyle = '#2e1b10';
      g.strokeRect(px, 690, 200, 300);
    }

    warRoomWallTex = new THREE.CanvasTexture(c);
    warRoomWallTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: warRoomWallTex!});
}

// 6. DECREE & CHALKBOARD TEXTURES
let decreeTexture: THREE.CanvasTexture | null = null;
export function getDecreeMat(): THREE.MeshBasicMaterial {
  if (!decreeTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fef3c7';
    g.fillRect(0, 0, 512, 768);
    g.lineWidth = 14;
    g.strokeStyle = '#92400e';
    g.strokeRect(16, 16, 480, 736);
    g.strokeStyle = '#b45309';
    g.lineWidth = 4;
    g.strokeRect(28, 28, 456, 712);

    g.fillStyle = '#991b1b';
    g.font = 'bold 36px "Archivo Black", serif';
    g.textAlign = 'center';
    g.fillText('ROYAL DECREE', 256, 90);
    g.font = 'bold 24px "Archivo Black", serif';
    g.fillText('LIECHTENSTEIN 1866', 256, 130);

    g.fillStyle = '#1c1917';
    g.font = 'bold 20px serif';
    g.fillText('MOBILIZATION ORDER:', 256, 180);
    g.font = 'italic 18px serif';
    g.fillText('Send 80 brave soldiers to the high Alps.', 256, 230);
    g.fillText('Defend our sovereignty against Italy.', 256, 270);
    g.fillText('March with utmost honor & courage.', 256, 310);

    g.beginPath();
    g.arc(256, 600, 52, 0, Math.PI * 2);
    g.fillStyle = '#b91c1c';
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = '#7f1d1d';
    g.stroke();
    g.fillStyle = '#fef08a';
    g.font = 'bold 22px serif';
    g.fillText('SEAL', 256, 608);

    decreeTexture = new THREE.CanvasTexture(c);
    decreeTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: decreeTexture!, transparent: true});
}

let chalkboardTexture: THREE.CanvasTexture | null = null;
export function getChalkboardMat(): THREE.MeshBasicMaterial {
  if (!chalkboardTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 768;
    const g = c.getContext('2d')!;
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 1024, 768);
    g.lineWidth = 20;
    g.strokeStyle = '#78350f';
    g.strokeRect(10, 10, 1004, 748);

    g.fillStyle = '#facc15';
    g.font = 'bold 44px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('1866 WAR CASUALTY REPORT', 512, 100);

    g.fillStyle = '#f8fafc';
    g.font = 'bold 38px "Archivo Black", sans-serif';
    g.fillText('TROOPS DEPLOYED:  80 MEN', 512, 220);
    g.fillText('TROOPS RETURNED:  81 MEN', 512, 320);

    g.beginPath();
    g.moveTo(120, 390);
    g.lineTo(904, 390);
    g.lineWidth = 6;
    g.strokeStyle = '#94a3b8';
    g.stroke();

    g.fillStyle = '#4ade80';
    g.font = 'bold 52px "Archivo Black", sans-serif';
    g.fillText('CASUALTY RATE: -1.25%', 512, 490);

    g.fillStyle = '#e2e8f0';
    g.font = 'italic 30px serif';
    g.fillText('(One new Austrian friend included!)', 512, 600);

    chalkboardTexture = new THREE.CanvasTexture(c);
    chalkboardTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: chalkboardTexture!, transparent: true});
}

let paradeBannerTexture: THREE.CanvasTexture | null = null;
export function getBannerMat(): THREE.MeshBasicMaterial {
  if (!paradeBannerTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 320;
    const g = c.getContext('2d')!;
    g.fillStyle = '#b91c1c';
    g.fillRect(0, 0, 1024, 320);
    g.lineWidth = 14;
    g.strokeStyle = '#facc15';
    g.strokeRect(12, 12, 1000, 296);

    g.fillStyle = '#fef08a';
    g.font = 'bold 48px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('WELCOME HOME HEROES!', 512, 110);
    g.font = 'bold 36px "Archivo Black", sans-serif';
    g.fillText('80 WENT OUT -> 81 RETURNED!', 512, 210);

    paradeBannerTexture = new THREE.CanvasTexture(c);
    paradeBannerTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: paradeBannerTexture!, transparent: true});
}

let hookBannerTexture: THREE.CanvasTexture | null = null;
export function getHookBannerMat(): THREE.MeshBasicMaterial {
  if (!hookBannerTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 420;
    const g = c.getContext('2d')!;
    g.fillStyle = '#1e3a8a';
    g.fillRect(0, 0, 1024, 420);
    g.lineWidth = 16;
    g.strokeStyle = '#facc15';
    g.strokeRect(14, 14, 996, 392);

    g.fillStyle = '#facc15';
    g.font = 'bold 46px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('THE ARMY OF 81', 512, 110);

    g.fillStyle = '#ffffff';
    g.font = 'bold 34px "Archivo Black", sans-serif';
    g.fillText('80 MARCHED OUT TO WAR...', 512, 220);

    g.fillStyle = '#4ade80';
    g.font = 'bold 36px "Archivo Black", sans-serif';
    g.fillText('81 CAME HOME!', 512, 325);

    hookBannerTexture = new THREE.CanvasTexture(c);
    hookBannerTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: hookBannerTexture!, transparent: true});
}

let trailSignTexture: THREE.CanvasTexture | null = null;
export function getTrailSignMat(): THREE.MeshBasicMaterial {
  if (!trailSignTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#78350f';
    g.fillRect(0, 0, 512, 256);
    g.lineWidth = 12;
    g.strokeStyle = '#241726';
    g.strokeRect(8, 8, 496, 240);

    g.fillStyle = '#fef3c7';
    g.font = 'bold 34px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('<< VADUZ 12 KM', 256, 95);
    g.fillText('ITALY BORDER >>', 256, 175);

    trailSignTexture = new THREE.CanvasTexture(c);
    trailSignTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: trailSignTexture!, transparent: true});
}

let questionTexture: THREE.CanvasTexture | null = null;
export function getQuestionMarkMat(): THREE.MeshBasicMaterial {
  if (!questionTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = '#facc15';
    g.font = 'bold 150px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('?', 128, 180);
    g.lineWidth = 10;
    g.strokeStyle = '#241726';
    g.strokeText('?', 128, 180);

    questionTexture = new THREE.CanvasTexture(c);
    questionTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: questionTexture!, transparent: true});
}

let cloudTexture: THREE.CanvasTexture | null = null;
export function getCloudMat(): THREE.MeshBasicMaterial {
  if (!cloudTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 256);

    const lobes = [
      {x: 155, y: 150, r: 58},
      {x: 235, y: 118, r: 78},
      {x: 325, y: 132, r: 66},
      {x: 385, y: 162, r: 44},
      {x: 108, y: 170, r: 38},
    ];
    g.fillStyle = 'rgba(255,255,255,0.92)';
    for (const l of lobes) {
      g.beginPath();
      g.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(108, 152, 277, 56);

    cloudTexture = new THREE.CanvasTexture(c);
    cloudTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: cloudTexture!, transparent: true, depthWrite: false});
}

let smokeTexture: THREE.CanvasTexture | null = null;
export function getSmokePuffMat(): THREE.MeshBasicMaterial {
  if (!smokeTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 256);
    const grad = g.createRadialGradient(128, 128, 12, 128, 128, 112);
    grad.addColorStop(0, 'rgba(248, 250, 252, 0.78)');
    grad.addColorStop(0.6, 'rgba(226, 232, 240, 0.42)');
    grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(128, 128, 112, 0, Math.PI * 2);
    g.fill();

    smokeTexture = new THREE.CanvasTexture(c);
    smokeTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: smokeTexture!, transparent: true, depthWrite: false});
}

let tentFlapTexture: THREE.CanvasTexture | null = null;
export function getTentFlapMat(): THREE.MeshBasicMaterial {
  if (!tentFlapTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 384;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 256, 384);
    g.beginPath();
    g.moveTo(128, 24);
    g.lineTo(28, 370);
    g.lineTo(228, 370);
    g.closePath();
    g.fillStyle = '#241726';
    g.fill();

    tentFlapTexture = new THREE.CanvasTexture(c);
    tentFlapTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: tentFlapTexture!, transparent: true, alphaTest: 0.2});
}

// =====================================================================
// OUTLINED 3D PRIMITIVE HELPERS (Rule 20 Inverted-Hull Outlines)
// =====================================================================
export const OutlinedBox: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
}> = ({p, s, mat, rot = [0, 0, 0]}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_BOX} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_BOX}
      material={INK_OUTLINE_MAT}
      scale={[s[0] * 1.045, s[1] * 1.045, s[2] * 1.045]}
    />
  </group>
);

export const OutlinedCyl: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
}> = ({p, s, mat, rot = [0, 0, 0]}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_CYL} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_CYL}
      material={INK_OUTLINE_MAT}
      scale={[s[0] * 1.05, s[1] * 1.025, s[2] * 1.05]}
    />
  </group>
);

export const OutlinedCone: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
}> = ({p, s, mat, rot = [0, 0, 0]}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_CONE} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_CONE}
      material={INK_OUTLINE_MAT}
      scale={[s[0] * 1.05, s[1] * 1.025, s[2] * 1.05]}
    />
  </group>
);

// =====================================================================
// RICH 3D/2.5D ASSETS (Trees, Mountains, Clouds, Tents)
// =====================================================================
export const OrganicPineTree: React.FC<{p: [number, number, number]; scale?: number}> = ({
  p,
  scale = 1,
}) => {
  const mat = useMemo(() => getOrganicPineMat(), []);
  return (
    <group position={p} scale={scale}>
      {/* 3D ground contact trunk stub */}
      <OutlinedCyl p={[0, 0.35, 0]} s={[0.18, 0.70, 0.18]} mat={WOOD_DARK_MAT} />
      {/* Billboard Pine Card */}
      <mesh
        geometry={UNIT_PLANE}
        material={mat}
        position={[0, 1.9, 0]}
        scale={[2.2, 3.8, 1]}
        layers={NOINK}
      />
    </group>
  );
};

export const OrganicDeciduousTree: React.FC<{p: [number, number, number]; scale?: number}> = ({
  p,
  scale = 1,
}) => {
  const mat = useMemo(() => getOrganicDeciduousMat(), []);
  return (
    <group position={p} scale={scale}>
      <OutlinedCyl p={[0, 0.35, 0]} s={[0.22, 0.70, 0.22]} mat={WOOD_DARK_MAT} />
      <mesh
        geometry={UNIT_PLANE}
        material={mat}
        position={[0, 1.8, 0]}
        scale={[2.5, 3.6, 1]}
        layers={NOINK}
      />
    </group>
  );
};

export const DriftingClouds: React.FC<{f: number}> = ({f}) => {
  const mat = useMemo(() => getCloudMat(), []);
  return (
    <group position={[0, 0, 1.8]}>
      {[-4.0, -1.5, 1.2, 3.8].map((cx, i) => {
        const xDrift = ((cx + (f * 0.005) + i * 2.5) % 12.0) - 6.0;
        return (
          <mesh
            key={i}
            geometry={UNIT_PLANE}
            material={mat}
            position={[xDrift, 3.15 + (i % 2) * 0.45, 0]}
            scale={[2.2, 1.1, 1]}
            layers={NOINK}
          />
        );
      })}
    </group>
  );
};

export const CanvasTent: React.FC<{p: [number, number, number]; rot?: [number, number, number]; scale?: number}> = ({
  p,
  rot = [0, 0, 0],
  scale = 1.0,
}) => {
  const flapMat = useMemo(() => getTentFlapMat(), []);
  return (
    <group position={p} rotation={rot} scale={scale}>
      {/* Triangular tent wedge */}
      <OutlinedCone p={[0, 0.85, 0]} s={[1.8, 1.7, 2.4]} mat={CANVAS_TENT_MAT} rot={[0, 0, 0]} />
      {/* Center wooden ridge pole */}
      <OutlinedCyl p={[0, 1.7, 0]} s={[0.08, 2.5, 0.08]} mat={WOOD_DARK_MAT} rot={[Math.PI / 2, 0, 0]} />
      {/* Tapered triangular entrance shadow flush along front slope */}
      <mesh
        geometry={UNIT_PLANE}
        material={flapMat}
        position={[0, 0.48, 0.90]}
        rotation={[-0.58, 0, 0]}
        scale={[0.72, 1.02, 1]}
        layers={NOINK}
      />
    </group>
  );
};

// =====================================================================
// MAIN 3D SET COMPONENT (All 14 Narrative Scenes)
// =====================================================================
export const Set: React.FC<P> = ({f}) => {
  const panoMat = useMemo(() => getAlpinePanoramaMat(), []);
  const meadowMat = useMemo(() => getWildMeadowGroundMat(), []);
  const warRoomMat = useMemo(() => getWarRoomWallMat(), []);

  return (
    <group>
      {/* ------------------------------------------------------------- */}
      {/* 1. HOOK: Alpine Mountain Valley Marching Column                */}
      {/* (Universal character soldiers marching, NO Austrian officer!) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.hook_friend && f < S.mobilization && (
        <group>
          {/* Wild Meadow & Trail Ground Plane */}
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Majestic Jagged Alpine Panorama Backdrop */}
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Lush Organic Pine Trees framing valley edges */}
          <OrganicPineTree p={[-2.1, 0, 5.0]} scale={1.05} />
          <OrganicPineTree p={[2.1, 0, 4.9]} scale={1.08} />
          <OrganicDeciduousTree p={[-2.8, 0, 4.3]} scale={1.1} />

          {/* Wooden Milepost & Mystery Signboard offset right of marching column (clean X & Z clearance) */}
          <group position={[1.08, 0, 6.95]}>
            <OutlinedCyl p={[0, 0.72, -0.05]} s={[0.07, 1.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.18, 0]} s={[0.72, 0.36, 0.04]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getHookBannerMat()} position={[0, 1.18, 0.026]} scale={[0.68, 0.32, 1]} layers={NOINK} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. MOBILIZATION: Royal Vaduz Throne Room                       */}
      {/* (Prince Johann barking orders: "Go to War!")                  */}
      {/* ------------------------------------------------------------- */}
      {f >= S.mobilization && f < S.inspection && (
        <group>
          <mesh geometry={UNIT_PLANE} material={MARBLE_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={RED_CARPET_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 7.2]} scale={[2.2, 8.5, 1]} receiveShadow />

          {/* Royal Chamber Wood & Stone Architecture set back for breathing room */}
          <OutlinedBox p={[0, 2.5, 4.6]} s={[8.0, 5.0, 0.3]} mat={CASTLE_STONE_MAT} />
          {[-2.2, -1.35, 1.35, 2.2].map((cx, i) => (
            <OutlinedCyl key={i} p={[cx, 2.4, 4.85]} s={[0.32, 4.8, 0.32]} mat={MARBLE_FLOOR_MAT} />
          ))}

          {/* Royal Throne Dais & Ornate High-Backed Chair */}
          <group position={[0, 0, 5.35]}>
            <OutlinedBox p={[0, 0.18, 0]} s={[1.8, 0.36, 1.3]} mat={RED_CARPET_MAT} />
            <OutlinedBox p={[0, 1.30, -0.38]} s={[1.05, 1.75, 0.14]} mat={THRONE_GOLD_MAT} />
            <OutlinedBox p={[0, 0.54, -0.05]} s={[0.95, 0.36, 0.72]} mat={RED_CARPET_MAT} />
            <OutlinedCone p={[0, 2.30, -0.38]} s={[0.38, 0.42, 0.18]} mat={THRONE_GOLD_MAT} />
          </group>

          {/* Royal Council Desk cleanly offset right of Prince Johann */}
          <group position={[0.56, 0, 7.08]}>
            <OutlinedBox p={[0, 0.37, 0]} s={[0.62, 0.74, 0.44]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getDecreeMat()} position={[0.02, 0.745, -0.02]} rotation={[-Math.PI / 2, 0, -0.12]} scale={[0.36, 0.50, 1]} layers={NOINK} />
            <OutlinedCyl p={[-0.20, 0.81, -0.05]} s={[0.05, 0.12, 0.05]} mat={BRASS_MAT} />
            <OutlinedCone p={[-0.20, 0.92, -0.05]} s={[0.035, 0.20, 0.035]} mat={ROYAL_BLUE_MAT} />
          </group>

          {/* Royal Banners hanging cleanly between marble columns */}
          {[-0.85, 0.85].map((bx, i) => (
            <group key={i} position={[bx, 2.55, 4.78]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.65, 1.5, 0.04]} mat={i === 0 ? RED_CARPET_MAT : ROYAL_BLUE_MAT} />
              <OutlinedCone p={[0, -0.88, 0]} s={[0.65, 0.28, 0.04]} mat={THRONE_GOLD_MAT} rot={[Math.PI, 0, 0]} />
            </group>
          ))}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. INSPECTION: Castle Courtyard Platoon Lineup                */}
      {/* (Universal character soldiers in rank, castle gates behind)   */}
      {/* ------------------------------------------------------------- */}
      {f >= S.inspection && f < S.mountain_pass && (
        <group>
          <mesh geometry={UNIT_PLANE} material={COBBLESTONE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Vaduz Castle stone fortress wall & arched gate pushed back behind Z=5.4 soldiers */}
          <OutlinedBox p={[0, 2.2, 4.3]} s={[8.5, 4.4, 0.5]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[-2.1, 2.5, 4.4]} s={[1.3, 5.0, 0.8]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[2.1, 2.5, 4.4]} s={[1.3, 5.0, 0.8]} mat={CASTLE_STONE_MAT} />
          {/* Battlements along castle parapet */}
          {[-1.2, -0.6, 0, 0.6, 1.2].map((cx, i) => (
            <OutlinedBox key={i} p={[cx, 4.55, 4.3]} s={[0.38, 0.35, 0.52]} mat={CASTLE_STONE_MAT} />
          ))}
          {/* Iron portcullis gate in center */}
          <group position={[0, 1.2, 4.35]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.0, 2.4, 0.1]} mat={WOOD_DARK_MAT} />
            {[-0.7, -0.35, 0, 0.35, 0.7].map((gx, i) => (
              <OutlinedCyl key={i} p={[gx, 0, 0.04]} s={[0.04, 2.4, 0.04]} mat={CASTLE_STONE_MAT} />
            ))}
          </group>

          {/* Vaduz Principality Flag Fluttering on Mast */}
          <group position={[-0.95, 0, 6.55]}>
            <OutlinedCyl p={[0, 1.5, 0]} s={[0.07, 3.0, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.38, 2.6, 0]} s={[0.68, 0.42, 0.03]} mat={ROYAL_BLUE_MAT} />
            <OutlinedBox p={[0.38, 2.22, 0]} s={[0.68, 0.42, 0.03]} mat={RED_CARPET_MAT} />
            <OutlinedCone p={[0.20, 2.6, 0.03]} s={[0.14, 0.14, 0.03]} mat={THRONE_GOLD_MAT} />
          </group>

          {/* Weapon Racks with Resting Muskets */}
          <group position={[0.95, 0, 6.55]}>
            <OutlinedBox p={[0, 0.46, 0]} s={[0.52, 0.92, 0.24]} mat={WOOD_DARK_MAT} />
            {[-0.14, 0, 0.14].map((rx, i) => (
              <OutlinedCyl key={i} p={[rx, 0.52, 0.05]} s={[0.035, 1.05, 0.035]} mat={WOOD_LIGHT_MAT} />
            ))}
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. MOUNTAIN PASS: High Alps Border Ascent                      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.mountain_pass && f < S.no_italians && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Wooden Alpine Watchtower pushed back to scenic midground ridge */}
          <group position={[1.25, 0, 5.0]} scale={0.80}>
            <OutlinedBox p={[0, 0.8, 0]} s={[0.8, 1.6, 0.8]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.85, 0]} s={[1.1, 0.55, 1.1]} mat={WOOD_LIGHT_MAT} />
            <OutlinedCone p={[0, 2.45, 0]} s={[1.35, 0.75, 1.35]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Border stone marker */}
          <OutlinedBox p={[-0.68, 0.32, 7.05]} s={[0.24, 0.64, 0.24]} mat={CASTLE_STONE_MAT} />
          <OrganicPineTree p={[-1.85, 0, 4.8]} scale={1.08} />
          <OrganicPineTree p={[2.05, 0, 4.5]} scale={1.02} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. NO ITALIANS: Comical Search Scene!                          */}
      {/* (Soldiers comically looking behind boulders with question marks)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.no_italians && f < S.no_shots && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Brass Spyglass on Tripod offset cleanly clear of Soldier 3 */}
          <group position={[0.56, 0, 7.05]}>
            <OutlinedCyl p={[-0.10, 0.38, -0.07]} s={[0.035, 0.78, 0.035]} mat={WOOD_DARK_MAT} rot={[0.15, 0, -0.15]} />
            <OutlinedCyl p={[0.10, 0.38, -0.07]} s={[0.035, 0.78, 0.035]} mat={WOOD_DARK_MAT} rot={[0.15, 0, 0.15]} />
            <OutlinedCyl p={[0, 0.38, 0.11]} s={[0.035, 0.78, 0.035]} mat={WOOD_DARK_MAT} rot={[-0.2, 0, 0]} />
            <OutlinedCyl p={[0, 0.80, 0]} s={[0.07, 0.48, 0.07]} mat={BRASS_MAT} rot={[0, -0.4, 0.1]} />
          </group>

          {/* Compact alpine boulder clusters wide enough to keep peeking soldiers visible */}
          <group position={[-0.95, 0, 6.65]}>
            <OutlinedBox p={[0, 0.30, 0]} s={[0.62, 0.60, 0.55]} mat={CASTLE_STONE_MAT} />
            <OutlinedBox p={[-0.22, 0.18, 0.18]} s={[0.34, 0.36, 0.32]} mat={COBBLESTONE_MAT} />
            <mesh geometry={UNIT_PLANE} material={getQuestionMarkMat()} position={[0, 0.96, 0.1]} scale={[0.44, 0.44, 1]} layers={NOINK} />
          </group>

          <group position={[0.98, 0, 6.60]}>
            <OutlinedBox p={[0, 0.32, 0]} s={[0.64, 0.64, 0.55]} mat={CASTLE_STONE_MAT} />
            <OutlinedBox p={[0.22, 0.18, 0.18]} s={[0.34, 0.36, 0.32]} mat={COBBLESTONE_MAT} />
            <mesh geometry={UNIT_PLANE} material={getQuestionMarkMat()} position={[0, 1.00, 0.1]} scale={[0.44, 0.44, 1]} layers={NOINK} />
          </group>

          <OrganicPineTree p={[-1.95, 0, 4.9]} scale={1.1} />
          <OrganicDeciduousTree p={[1.95, 0, 4.8]} scale={1.08} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. NO SHOTS: Peaceful Alpine Pasture with Daisy in Musket      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.no_shots && f < S.camping_trip && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Wooden post-and-rail pasture fence with open meadow behind */}
          <group position={[0, 0, 6.95]}>
            <OutlinedCyl p={[-0.75, 0.5, 0]} s={[0.09, 1.0, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.45, 0.5, 0]} s={[0.09, 1.0, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.15, 0.35, 0]} s={[1.3, 0.09, 0.05]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[-0.15, 0.75, 0]} s={[1.3, 0.09, 0.05]} mat={WOOD_LIGHT_MAT} />

            {/* Musket leaning against fence post */}
            <group position={[0.40, 0.55, 0.08]} rotation={[0.05, 0, 0.18]}>
              <OutlinedCyl p={[0, 0, 0]} s={[0.035, 1.15, 0.035]} mat={WOOD_DARK_MAT} />
              <OutlinedCone p={[0, 0.65, 0]} s={[0.045, 0.18, 0.045]} mat={BRASS_MAT} />
              {/* Cheerful white daisy blooming out of musket barrel (layered in Z to avoid Z-fighting) */}
              <group position={[0, 0.78, 0]}>
                <mesh geometry={UNIT_PLANE} material={THRONE_GOLD_MAT} position={[0, 0, 0.01]} scale={[0.10, 0.10, 1]} layers={NOINK} />
                {[0, 45, 90, 135].map((deg, i) => (
                  <mesh key={i} geometry={UNIT_PLANE} material={FOAM_MAT} position={[0, 0, i * 0.002]} rotation={[0, 0, (deg * Math.PI) / 180]} scale={[0.22, 0.06, 1]} layers={NOINK} />
                ))}
              </group>
            </group>
          </group>

          <OrganicPineTree p={[-1.95, 0, 4.9]} scale={1.05} />
          <OrganicDeciduousTree p={[1.95, 0, 4.8]} scale={1.1} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. CAMPING TRIP: Huge Panoramic Sunset Campsite Pan-Out!       */}
      {/* (6 tents spaced at Z <= 5.5m, campfire clear of Alois)         */}
      {/* ------------------------------------------------------------- */}
      {f >= S.camping_trip && f < S.beer_cards && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />

          {/* 6 canvas A-frame tents cleanly spaced across depth (Z <= 5.5m) */}
          <CanvasTent p={[-1.50, 0, 5.45]} scale={0.84} rot={[0, 0.25, 0]} />
          <CanvasTent p={[1.50, 0, 5.35]} scale={0.84} rot={[0, -0.25, 0]} />
          <CanvasTent p={[-2.35, 0, 4.65]} scale={0.78} rot={[0, 0.38, 0]} />
          <CanvasTent p={[2.35, 0, 4.55]} scale={0.78} rot={[0, -0.38, 0]} />
          <CanvasTent p={[-1.00, 0, 3.85]} scale={0.72} rot={[0, 0.15, 0]} />
          <CanvasTent p={[1.00, 0, 3.75]} scale={0.72} rot={[0, -0.15, 0]} />

          {/* Low Stone Fire Pit & Simmering Kettle offset right, never blocking soldier faces */}
          <group position={[0.85, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.08, 0]} s={[0.46, 0.16, 0.46]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_CYL} material={CAMPFIRE_EMBER_MAT} position={[0, 0.12, 0]} scale={[0.35, 0.08, 0.35]} />
            <OutlinedCyl p={[0, 0.24, 0]} s={[0.20, 0.18, 0.20]} mat={CASTLE_STONE_MAT} />
          </group>

          {/* Supply crates & firewood pile offset left */}
          <group position={[-0.68, 0, 6.95]}>
            <OutlinedBox p={[0, 0.20, 0]} s={[0.42, 0.40, 0.38]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.32, 0.14, 0]} s={[0.16, 0.52, 0.16]} mat={WOOD_LIGHT_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>

          {/* Pine trees framing outer valley edges */}
          <OrganicPineTree p={[-2.8, 0, 4.7]} scale={1.18} />
          <OrganicPineTree p={[2.8, 0, 4.6]} scale={1.15} />
          <OrganicPineTree p={[-1.85, 0, 3.3]} scale={1.05} />
          <OrganicPineTree p={[1.85, 0, 3.2]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 8. BEER & CARDS: Sunset Campfire Feast (100% OUTDOOR LOGIC!)   */}
      {/* (Tents at Z <= 5.5m, clear fire/table/stool spacing)          */}
      {/* ------------------------------------------------------------- */}
      {f >= S.beer_cards && f < S.austrian_officer && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />

          {/* Tents cleanly pushed to background (Z <= 5.5m) */}
          <CanvasTent p={[-1.75, 0, 4.95]} scale={0.80} rot={[0, 0.35, 0]} />
          <CanvasTent p={[1.75, 0, 4.85]} scale={0.80} rot={[0, -0.30, 0]} />

          {/* Rule 21 Seating: Log Stools behind characters (top at Y=0.49, center at Z=7.04) */}
          <group position={[-0.45, 0, 7.04]}>
            <OutlinedCyl p={[0, 0.245, 0]} s={[0.42, 0.49, 0.42]} mat={WOOD_DARK_MAT} />
          </group>
          <group position={[0.45, 0, 7.04]}>
            <OutlinedCyl p={[0, 0.245, 0]} s={[0.42, 0.49, 0.42]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Low rustic wooden tree-stump table offset slightly left with cards & beer steins */}
          <group position={[-0.16, 0, 7.38]}>
            <OutlinedCyl p={[0, 0.19, 0]} s={[0.40, 0.38, 0.40]} mat={WOOD_DARK_MAT} />

            {/* Hand of playing cards laid out on tabletop */}
            <mesh geometry={UNIT_PLANE} material={FOAM_MAT} position={[-0.04, 0.39, 0.02]} rotation={[-Math.PI / 2, 0, 0.25]} scale={[0.12, 0.17, 1]} layers={NOINK} />
            <mesh geometry={UNIT_PLANE} material={RED_CARPET_MAT} position={[0.04, 0.391, -0.02]} rotation={[-Math.PI / 2, 0, -0.3]} scale={[0.12, 0.17, 1]} layers={NOINK} />

            {/* Beer Steins with foamy heads */}
            <OutlinedCyl p={[-0.10, 0.47, 0]} s={[0.08, 0.16, 0.08]} mat={THRONE_GOLD_MAT} />
            <mesh geometry={UNIT_CYL} material={FOAM_MAT} position={[-0.10, 0.56, 0]} scale={[0.09, 0.045, 0.09]} />
            <OutlinedCyl p={[0.10, 0.47, 0]} s={[0.08, 0.16, 0.08]} mat={THRONE_GOLD_MAT} />
            <mesh geometry={UNIT_CYL} material={FOAM_MAT} position={[0.10, 0.56, 0]} scale={[0.09, 0.045, 0.09]} />
          </group>

          {/* 100% VISIBLE Outdoor Campfire & Grill offset right in foreground (zero occlusion!) */}
          <group position={[0.22, 0, 7.52]}>
            <OutlinedCyl p={[0, 0.07, 0]} s={[0.38, 0.14, 0.38]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_CYL} material={CAMPFIRE_EMBER_MAT} position={[0, 0.10, 0]} scale={[0.29, 0.07, 0.29]} />

            {/* Iron Grill Grate roasting 3 sizzling sausages! */}
            <group position={[0, 0.19, 0]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.34, 0.02, 0.26]} mat={WOOD_DARK_MAT} />
              {[-0.08, 0, 0.08].map((sy, idx) => (
                <OutlinedCyl key={idx} p={[0, 0.035, sy]} s={[0.045, 0.20, 0.045]} mat={SAUSAGE_MAT} rot={[0, 0, Math.PI / 2]} />
              ))}
            </group>
          </group>

          <OrganicPineTree p={[-2.35, 0, 5.1]} scale={1.12} />
          <OrganicPineTree p={[2.35, 0, 5.0]} scale={1.10} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 9. AUSTRIAN OFFICER: Investigating from Outside Pine Grove     */}
      {/* (Tents at Z <= 5.5m, signpost clear of Alois, pines on edges) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.austrian_officer && f < S.pack_up && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />

          {/* Distant campsite tents in midground (Z <= 5.5m) */}
          <CanvasTent p={[-1.55, 0, 5.25]} scale={0.82} rot={[0, 0.30, 0]} />
          <CanvasTent p={[-0.55, 0, 4.65]} scale={0.75} rot={[0, -0.20, 0]} />

          {/* Pine grove & foreground tent framing outer right edge where Austrian officer peeks */}
          <CanvasTent p={[1.25, 0, 6.3]} scale={0.75} rot={[0, -0.32, 0]} />
          <OrganicPineTree p={[1.75, 0, 5.6]} scale={1.15} />
          <OrganicPineTree p={[2.35, 0, 4.9]} scale={1.12} />
          <OrganicPineTree p={[-2.35, 0, 5.0]} scale={1.15} />

          {/* Brass Spyglass on Tripod for the Austrian liaison officer peering at the campsite */}
          <group position={[0.22, 0, 7.12]}>
            <OutlinedCyl p={[-0.09, 0.38, -0.06]} s={[0.035, 0.78, 0.035]} mat={WOOD_DARK_MAT} rot={[0.15, 0, -0.15]} />
            <OutlinedCyl p={[0.09, 0.38, -0.06]} s={[0.035, 0.78, 0.035]} mat={WOOD_DARK_MAT} rot={[0.15, 0, 0.15]} />
            <OutlinedCyl p={[0, 0.38, 0.10]} s={[0.035, 0.78, 0.035]} mat={WOOD_DARK_MAT} rot={[-0.2, 0, 0]} />
            <OutlinedCyl p={[0, 0.80, 0]} s={[0.065, 0.46, 0.065]} mat={BRASS_MAT} rot={[0, -0.52, 0.08]} />
          </group>

          {/* Trail Signpost set back on left camp perimeter (post BEHIND board) */}
          <group position={[-1.25, 0, 5.95]}>
            <OutlinedCyl p={[0, 0.72, -0.05]} s={[0.07, 1.44, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.22, 0]} s={[0.68, 0.34, 0.04]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getTrailSignMat()} position={[0, 1.22, 0.026]} scale={[0.64, 0.30, 1]} layers={NOINK} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 10. PACK UP: Breaking Camp & Packing Gear                     */}
      {/* (Crates clear of both soldiers, distant tents at Z <= 5.5m)   */}
      {/* ------------------------------------------------------------- */}
      {f >= S.pack_up && f < S.tag_along && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Distant remaining tents across depth (Z <= 5.5m) */}
          <CanvasTent p={[-1.55, 0, 5.15]} scale={0.72} rot={[0, 0.25, 0]} />
          <CanvasTent p={[1.55, 0, 4.95]} scale={0.70} rot={[0, -0.25, 0]} />

          {/* Wooden transport crates & rolled canvas gear clear of both Franzes */}
          <group position={[0.58, 0, 7.12]}>
            <OutlinedBox p={[0, 0.23, 0]} s={[0.48, 0.46, 0.40]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.57, 0.02]} s={[0.38, 0.22, 0.32]} mat={WOOD_LIGHT_MAT} />
            {/* Rolled canvas sleeping bedroll */}
            <OutlinedCyl p={[0, 0.76, 0.02]} s={[0.18, 0.44, 0.18]} mat={CANVAS_TENT_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>

          {/* Folded tent frames */}
          <OutlinedCyl p={[-0.65, 0.45, 6.85]} s={[0.06, 1.15, 0.06]} mat={WOOD_DARK_MAT} rot={[0.1, 0, 0.2]} />
          <OrganicPineTree p={[-2.1, 0, 4.9]} scale={1.08} />
          <OrganicPineTree p={[2.1, 0, 4.8]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 11. TAG ALONG: Alpine Crossroads                               */}
      {/* (Signpost elevated cleanly above character hats)              */}
      {/* ------------------------------------------------------------- */}
      {f >= S.tag_along && f < S.triumphant_return && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />

          {/* Wooden Crossroads Signpost set back & elevated above hats (post BEHIND board) */}
          <group position={[0, 0, 6.35]}>
            <OutlinedCyl p={[0, 1.05, -0.05]} s={[0.08, 2.1, 0.08]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.92, 0]} s={[0.76, 0.38, 0.04]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getTrailSignMat()} position={[0, 1.92, 0.026]} scale={[0.72, 0.34, 1]} layers={NOINK} />
          </group>

          <OrganicPineTree p={[-1.95, 0, 5.0]} scale={1.08} />
          <OrganicPineTree p={[1.95, 0, 4.9]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 12. TRIUMPHANT RETURN: Capital Parade Victory Street           */}
      {/* (Universal character soldiers marching back through gates)    */}
      {/* ------------------------------------------------------------- */}
      {f >= S.triumphant_return && f < S.casualty_math && (
        <group>
          <mesh geometry={UNIT_PLANE} material={COBBLESTONE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />

          {/* Distant Vaduz town arch framing far end of street */}
          <OutlinedBox p={[-1.35, 1.5, 3.6]} s={[1.1, 3.0, 0.8]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[1.35, 1.5, 3.6]} s={[1.1, 3.0, 0.8]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[0, 2.75, 3.6]} s={[3.2, 0.65, 0.8]} mat={CASTLE_STONE_MAT} />

          {/* Alpine Houses lining the street with warm pitched roofs */}
          {[-2.05, 2.05].map((hx, idx) => (
            <group key={idx} position={[hx, 0, 6.2]}>
              <OutlinedBox p={[0, 1.8, 0]} s={[1.4, 3.6, 1.8]} mat={CASTLE_STONE_MAT} />
              <OutlinedCone p={[0, 4.05, 0]} s={[1.7, 1.0, 2.0]} mat={RED_CARPET_MAT} />
            </group>
          ))}

          {/* Overhead Welcome Banner supported by festival poles */}
          <group position={[0, 0, 7.0]}>
            <OutlinedCyl p={[-1.05, 1.15, 0]} s={[0.07, 2.3, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[1.05, 1.15, 0]} s={[0.07, 2.3, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 2.22, 0]} s={[2.12, 0.58, 0.06]} mat={RED_CARPET_MAT} />
            <mesh geometry={UNIT_PLANE} material={getBannerMat()} position={[0, 2.22, 0.04]} scale={[2.06, 0.52, 1]} layers={NOINK} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 13. CASUALTY MATH: Rich Military Strategy War Room             */}
      {/* (Clean separation: arched window left, map right, desk, board)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.casualty_math && f < S.abolished_army && (
        <group>
          {/* Parquet wood plank flooring */}
          <mesh geometry={UNIT_PLANE} material={WOOD_DARK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />

          {/* War Room Back Wall sized & positioned so Window (left) & Map (right) are both visible */}
          <mesh geometry={UNIT_PLANE} material={warRoomMat} position={[-0.20, 1.70, 4.6]} scale={[3.4, 3.4, 1]} layers={NOINK} />

          {/* Strategy Chalkboard on easel cleanly to the right of Captain Alois */}
          <group position={[0.18, 0, 6.25]} rotation={[0, -0.22, 0]}>
            <OutlinedBox p={[0, 1.24, 0]} s={[0.64, 0.52, 0.06]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getChalkboardMat()} position={[0, 1.24, 0.04]} scale={[0.60, 0.48, 1]} layers={NOINK} />
            {/* Wooden easel legs (side legs flush, rear strut extending BEHIND so chalkboard is 100% unobstructed) */}
            <OutlinedCyl p={[-0.26, 0.60, -0.01]} s={[0.035, 1.28, 0.035]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.12]} />
            <OutlinedCyl p={[0.26, 0.60, -0.01]} s={[0.035, 1.28, 0.035]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.12]} />
            <OutlinedCyl p={[0, 0.60, -0.18]} s={[0.035, 1.28, 0.035]} mat={WOOD_LIGHT_MAT} rot={[0.28, 0, 0]} />
          </group>

          {/* Ornate Oak Strategy War Table cleanly left & behind Alois (no overlap!) */}
          <group position={[-0.86, 0, 6.85]}>
            <OutlinedBox p={[0, 0.35, 0]} s={[0.56, 0.70, 0.44]} mat={WOOD_DARK_MAT} />
            {/* Wooden toy soldier division blocks */}
            <OutlinedBox p={[-0.12, 0.74, 0.04]} s={[0.10, 0.07, 0.14]} mat={ROYAL_BLUE_MAT} />
            <OutlinedBox p={[0.12, 0.74, -0.04]} s={[0.10, 0.07, 0.14]} mat={RED_CARPET_MAT} />
            {/* Brass calipers */}
            <OutlinedCyl p={[0, 0.72, 0]} s={[0.02, 0.18, 0.02]} mat={BRASS_MAT} rot={[0, 0, 0.5]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 14. ABOLISHED ARMY: Sunny Alpine Sun Deckchair Terrace Finale  */}
      {/* (Rule 21 Deckchair + Side Table next to Franz, clear of Prince)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.abolished_army && (
        <group>
          <mesh geometry={UNIT_PLANE} material={MARBLE_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 1.85, 1.2]} scale={[20, 6.4, 1]} layers={NOINK} />

          {/* Classical stone balustrade terrace set cleanly back */}
          <group position={[0, 0, 6.2]}>
            <OutlinedBox p={[0, 0.38, 0]} s={[4.5, 0.76, 0.26]} mat={CASTLE_STONE_MAT} />
            {[-1.5, -0.75, 0, 0.75, 1.5].map((bx, i) => (
              <OutlinedCyl key={i} p={[bx, 0.38, 0]} s={[0.16, 0.76, 0.16]} mat={MARBLE_FLOOR_MAT} />
            ))}
            <OutlinedBox p={[0, 0.80, 0]} s={[4.6, 0.10, 0.30]} mat={MARBLE_FLOOR_MAT} />
          </group>

          {/* Rule 21 Compliant Deckchair: Franz at Z=7.25 -> Center at Z=6.925, seat surface at Y=0.42 */}
          <group position={[0.22, 0, 6.925]}>
            {/* Slanted wooden chair back */}
            <OutlinedBox p={[0, 0.68, -0.28]} s={[0.72, 0.70, 0.08]} mat={RED_CARPET_MAT} rot={[-0.35, 0, 0]} />
            {/* Seat resting slab (top at Y=0.42, perfectly flush under Franz's tunic) */}
            <OutlinedBox p={[0, 0.38, 0]} s={[0.75, 0.08, 0.65]} mat={THRONE_GOLD_MAT} />
            {/* Wooden frame legs */}
            <OutlinedCyl p={[-0.34, 0.17, 0.25]} s={[0.06, 0.34, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.34, 0.17, 0.25]} s={[0.06, 0.34, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[-0.34, 0.17, -0.25]} s={[0.06, 0.34, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.34, 0.17, -0.25]} s={[0.06, 0.34, 0.06]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Round Terrace Side Table next to Franz's deckchair (completely clear of Prince Johann!) */}
          <group position={[0.76, 0, 6.98]}>
            <OutlinedCyl p={[0, 0.34, 0]} s={[0.26, 0.68, 0.26]} mat={CASTLE_STONE_MAT} />
            <OutlinedCyl p={[0, 0.69, 0]} s={[0.38, 0.05, 0.38]} mat={MARBLE_FLOOR_MAT} />
            {/* Tall Iced Lemonade glass */}
            <OutlinedCyl p={[-0.04, 0.81, 0]} s={[0.08, 0.20, 0.08]} mat={THRONE_GOLD_MAT} />
            {/* Yellow lemon slice */}
            <OutlinedCyl p={[-0.04, 0.92, 0.03]} s={[0.07, 0.02, 0.07]} mat={BRASS_MAT} rot={[Math.PI / 2, 0, 0]} />
            {/* Cocktail umbrella with PROPER WOODEN STEM */}
            <OutlinedCyl p={[0.05, 0.88, 0]} s={[0.015, 0.32, 0.015]} mat={WOOD_DARK_MAT} rot={[0.1, 0, -0.2]} />
            <OutlinedCone p={[0.08, 1.06, 0.01]} s={[0.20, 0.11, 0.20]} mat={ROYAL_BLUE_MAT} rot={[0.1, 0, -0.2]} />
          </group>
        </group>
      )}
    </group>
  );
};

// =====================================================================
// SET AFTER (Confetti, Soft Campfire Smoke Puffs)
// =====================================================================
export const SetAfter: React.FC<P> = ({f}) => {
  const smokeMat = useMemo(() => getSmokePuffMat(), []);
  const smokeOrigin: [number, number, number] | null =
    f >= S.camping_trip && f < S.beer_cards
      ? [0.85, 0, 7.15]
      : f >= S.beer_cards && f < S.austrian_officer
      ? [0.22, 0, 7.52]
      : null;

  return (
    <>
      {/* Soft Painterly Smoke Puffs rising gently from Campfire in Scenes 7 & 8 */}
      {smokeOrigin && (
        <group position={smokeOrigin}>
          {[0, 1, 2, 3].map((idx) => {
            const smokeLife = ((f * 0.035 + idx * 0.25) % 1.0);
            const y = 0.38 + smokeLife * 1.35;
            const x = Math.sin(f * 0.07 + idx) * 0.09 * smokeLife;
            const scale = 0.14 + smokeLife * 0.22;
            return (
              <mesh
                key={idx}
                geometry={UNIT_PLANE}
                material={smokeMat}
                position={[x, y, 0]}
                scale={[scale, scale, 1]}
                layers={NOINK}
              />
            );
          })}
        </group>
      )}

      {/* Multicolored Fluttering Confetti in Scene 12 */}
      {f >= S.triumphant_return && f < S.casualty_math && (
        <group position={[0, 0, 7.3]}>
          {[-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((x, i) => (
            <mesh
              key={i}
              geometry={UNIT_PLANE}
              material={i % 3 === 0 ? RED_CARPET_MAT : i % 3 === 1 ? THRONE_GOLD_MAT : ROYAL_BLUE_MAT}
              position={[x, (((f * 0.12 + i * 1.2) % 3.2)) - 0.5, 0.1]}
              rotation={[0, 0, (f * 0.08 + i) % Math.PI]}
              scale={[0.07, 0.07, 1]}
              layers={NOINK}
            />
          ))}
        </group>
      )}
    </>
  );
};

export const SetBefore = Set;
