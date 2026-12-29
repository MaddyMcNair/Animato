import os

SET_PATH = r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\src\videos\09_liechtenstein\set.tsx"

CODE = '''// 3D Set & Environments for 09_liechtenstein (The Army of Eighty-One)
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

// 3. JAGGED PAINTERLY ALPINE MOUNTAIN PANORAMA TEXTURE
let alpinePanoramaTex: THREE.CanvasTexture | null = null;
export function getAlpinePanoramaMat(): THREE.MeshBasicMaterial {
  if (!alpinePanoramaTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 2048, 1024);

    const INK = '#241726';

    // Sky base gradient in panorama
    const skyGrad = g.createLinearGradient(0, 0, 0, 1024);
    skyGrad.addColorStop(0, '#93c5fd');
    skyGrad.addColorStop(0.55, '#dbeafe');
    skyGrad.addColorStop(1, '#f1f5f9');
    g.fillStyle = skyGrad;
    g.fillRect(0, 0, 2048, 1024);

    // Distant mountain ridge (Layer 1 - soft slate)
    g.beginPath();
    g.moveTo(0, 680);
    g.lineTo(260, 420);
    g.lineTo(540, 610);
    g.lineTo(820, 360);
    g.lineTo(1100, 560);
    g.lineTo(1420, 320);
    g.lineTo(1760, 580);
    g.lineTo(2048, 440);
    g.lineTo(2048, 1024);
    g.lineTo(0, 1024);
    g.closePath();
    g.fillStyle = '#64748b';
    g.fill();

    // Foreground majestic alpine peaks (Layer 2 - sharp crags with snow)
    const peaks = [
      {x: 0, y: 720},
      {x: 220, y: 240},   // Peak 1
      {x: 480, y: 640},
      {x: 750, y: 180},   // Peak 2 (Highest Matterhorn-style horn)
      {x: 1040, y: 590},
      {x: 1360, y: 210},  // Peak 3
      {x: 1680, y: 620},
      {x: 1920, y: 280},  // Peak 4
      {x: 2048, y: 680},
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
    g.fillStyle = '#334155';
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = INK;
    g.stroke();

    // Dark rock couloirs & shadow facets
    g.fillStyle = '#1e293b';
    for (let i = 1; i < peaks.length; i += 2) {
      const p = peaks[i];
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x + 140, p.y + 420);
      g.lineTo(p.x + 20, p.y + 440);
      g.closePath();
      g.fill();
    }

    // Pure snowy peaks & glacier couloirs
    g.fillStyle = '#ffffff';
    for (let i = 1; i < peaks.length; i += 2) {
      const p = peaks[i];
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - 90, p.y + 190);
      g.quadraticCurveTo(p.x - 30, p.y + 160, p.x, p.y + 175);
      g.quadraticCurveTo(p.x + 40, p.y + 155, p.x + 85, p.y + 190);
      g.closePath();
      g.fill();
      g.lineWidth = 8;
      g.strokeStyle = INK;
      g.stroke();

      // Glacier snow streaks down mountain chutes
      g.strokeStyle = '#f8fafc';
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(p.x, p.y + 160);
      g.lineTo(p.x - 35, p.y + 360);
      g.stroke();
    }

    // Craggy plum ink fissures
    g.strokeStyle = INK;
    g.lineWidth = 6;
    for (let i = 1; i < peaks.length; i += 2) {
      const p = peaks[i];
      g.beginPath();
      g.moveTo(p.x, p.y + 180);
      g.lineTo(p.x + 15, p.y + 320);
      g.lineTo(p.x - 10, p.y + 460);
      g.stroke();
    }

    alpinePanoramaTex = new THREE.CanvasTexture(c);
    alpinePanoramaTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: alpinePanoramaTex!, side: THREE.DoubleSide});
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
    g.lineWidth = 5;
    for (let y = 0; y < 650; y += 75) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();

      const offset = (Math.floor(y / 75) % 2) * 80;
      for (let x = offset; x < 1024; x += 160) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + 75);
        g.stroke();
      }
    }

    // Large Arched Stone Mullioned Window looking out over snowy Alps
    const wx = 80, wy = 70, ww = 380, wh = 520;
    // Window opening background (Sky & mountain view)
    g.save();
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx, wy + 160);
    g.quadraticCurveTo(wx + ww * 0.5, wy - 40, wx + ww, wy + 160);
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
    g.lineTo(wx + 80, wy + 260);
    g.lineTo(wx + 200, wy + 380);
    g.lineTo(wx + 300, wy + 210);
    g.lineTo(wx + ww, wy + 350);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.fill();
    g.restore();

    // Window stone frame & dark plum outline
    g.lineWidth = 14;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx, wy + 160);
    g.quadraticCurveTo(wx + ww * 0.5, wy - 40, wx + ww, wy + 160);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.stroke();

    // Window cross-mullions
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(wx + ww * 0.5, wy);
    g.lineTo(wx + ww * 0.5, wy + wh);
    g.moveTo(wx, wy + 280);
    g.lineTo(wx + ww, wy + 280);
    g.stroke();

    // Pinned Tactical Battle Map on right side
    const mx = 540, my = 90, mw = 420, mh = 480;
    g.fillStyle = '#fef3c7'; // Aged parchment
    g.fillRect(mx, my, mw, mh);
    g.lineWidth = 10;
    g.strokeStyle = '#92400e';
    g.strokeRect(mx, my, mw, mh);

    // Map contour lines & battle arrows
    g.fillStyle = '#7f1d1d';
    g.font = 'bold 24px "Archivo Black", serif';
    g.textAlign = 'center';
    g.fillText('THEATRE OF WAR 1866', mx + mw * 0.5, my + 45);

    g.strokeStyle = '#b45309';
    g.lineWidth = 3;
    for (let r = 0; r < 5; r++) {
      g.beginPath();
      g.ellipse(mx + 210, my + 260, 60 + r * 28, 40 + r * 20, 0.2, 0, Math.PI * 2);
      g.stroke();
    }

    // Red & green tactical movement arrows
    g.strokeStyle = '#15803d';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(mx + 80, my + 400);
    g.lineTo(mx + 170, my + 260);
    g.stroke();
    g.fillStyle = '#15803d';
    g.beginPath();
    g.arc(mx + 170, my + 260, 10, 0, Math.PI * 2);
    g.fill();

    // Brass corner map pins
    g.fillStyle = '#fbbf24';
    for (const [px, py] of [[mx + 15, my + 15], [mx + mw - 15, my + 15], [mx + 15, my + mh - 15], [mx + mw - 15, my + mh - 15]]) {
      g.beginPath();
      g.arc(px, py, 9, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = INK;
      g.stroke();
    }

    // Oak wood wainscoting across lower wall
    g.fillStyle = '#5c3d28';
    g.fillRect(0, 650, 1024, 374);
    g.fillStyle = '#78472a';
    g.fillRect(0, 640, 1024, 18);
    g.lineWidth = 8;
    g.strokeStyle = INK;
    g.strokeRect(0, 650, 1024, 374);

    // Wood panels
    for (let px = 30; px < 1000; px += 240) {
      g.fillStyle = '#452a1b';
      g.fillRect(px, 680, 200, 310);
      g.lineWidth = 6;
      g.strokeStyle = '#2e1b10';
      g.strokeRect(px, 680, 200, 310);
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
  return (
    <group position={[0, 0, 3.0]}>
      {[-4.0, -1.5, 1.2, 3.8].map((cx, i) => {
        const xDrift = ((cx + (f * 0.005) + i * 2.5) % 12.0) - 6.0;
        return (
          <group key={i} position={[xDrift, 3.8 + (i % 2) * 0.4, 0]}>
            <mesh geometry={UNIT_CONE} material={FOAM_MAT} scale={[1.8, 0.7, 0.8]} />
            <mesh geometry={UNIT_CONE} material={FOAM_MAT} position={[0.6, 0.15, 0.1]} scale={[1.2, 0.8, 0.8]} />
            <mesh geometry={UNIT_CONE} material={FOAM_MAT} position={[-0.6, 0.1, 0.1]} scale={[1.3, 0.75, 0.8]} />
          </group>
        );
      })}
    </group>
  );
};

export const CanvasTent: React.FC<{p: [number, number, number]; rot?: [number, number, number]; scale?: number}> = ({
  p,
  rot = [0, 0, 0],
  scale = 1.0,
}) => (
  <group position={p} rotation={rot} scale={scale}>
    {/* Triangular tent wedge */}
    <OutlinedCone p={[0, 0.85, 0]} s={[1.8, 1.7, 2.4]} mat={CANVAS_TENT_MAT} rot={[0, 0, 0]} />
    {/* Center wooden ridge pole */}
    <OutlinedCyl p={[0, 1.7, 0]} s={[0.08, 2.5, 0.08]} mat={WOOD_DARK_MAT} rot={[Math.PI / 2, 0, 0]} />
    {/* Flap entrance shadow */}
    <mesh geometry={UNIT_PLANE} material={INK_OUTLINE_MAT} position={[0, 0.7, 1.15]} scale={[0.7, 1.2, 1]} />
  </group>
);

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
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.4]} scale={[24, 12, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Lush Organic Pine Trees */}
          <OrganicPineTree p={[-1.4, 0, 6.8]} scale={1.05} />
          <OrganicPineTree p={[1.4, 0, 6.7]} scale={1.12} />
          <OrganicDeciduousTree p={[-2.4, 0, 6.2]} scale={1.2} />

          {/* Wooden Milepost & Mystery Signboard ("80 WENT OUT -> 81 RETURNED?") */}
          <group position={[0.42, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.8, 0]} s={[0.08, 1.6, 0.08]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getHookBannerMat()} position={[0, 1.25, 0.05]} scale={[0.85, 0.42, 1]} />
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
          <mesh geometry={UNIT_PLANE} material={RED_CARPET_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 7.4]} scale={[2.4, 8.0, 1]} receiveShadow />

          {/* Royal Chamber Wood & Stone Architecture */}
          <OutlinedBox p={[0, 2.5, 5.6]} s={[8.0, 5.0, 0.3]} mat={CASTLE_STONE_MAT} />
          {[-2.2, -1.1, 1.1, 2.2].map((cx, i) => (
            <OutlinedCyl key={i} p={[cx, 2.4, 5.8]} s={[0.35, 4.8, 0.35]} mat={MARBLE_FLOOR_MAT} />
          ))}

          {/* Royal Throne Dais & Ornate High-Backed Chair */}
          <group position={[0, 0, 6.2]}>
            <OutlinedBox p={[0, 0.22, 0]} s={[2.4, 0.44, 1.8]} mat={RED_CARPET_MAT} />
            <OutlinedBox p={[0, 1.45, -0.45]} s={[1.2, 1.9, 0.16]} mat={THRONE_GOLD_MAT} />
            <OutlinedBox p={[0, 0.65, -0.05]} s={[1.1, 0.42, 0.85]} mat={RED_CARPET_MAT} />
            <OutlinedCone p={[0, 2.55, -0.45]} s={[0.42, 0.48, 0.2]} mat={THRONE_GOLD_MAT} />
          </group>

          {/* Royal Council Desk with Mobilization Decree */}
          <group position={[0.40, 0, 7.15]}>
            <OutlinedBox p={[0, 0.44, 0]} s={[0.92, 0.88, 0.55]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getDecreeMat()} position={[0, 0.89, 0]} rotation={[-Math.PI / 2 + 0.1, 0, 0.08]} scale={[0.45, 0.65, 1]} />
            <OutlinedCyl p={[-0.28, 0.95, -0.05]} s={[0.06, 0.14, 0.06]} mat={BRASS_MAT} />
            <OutlinedCone p={[-0.28, 1.08, -0.05]} s={[0.04, 0.24, 0.04]} mat={ROYAL_BLUE_MAT} />
          </group>

          {/* Royal Banners hanging from wall */}
          {[-1.6, 1.6].map((bx, i) => (
            <group key={i} position={[bx, 2.8, 5.75]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.85, 2.0, 0.04]} mat={i === 0 ? RED_CARPET_MAT : ROYAL_BLUE_MAT} />
              <OutlinedCone p={[0, -1.15, 0]} s={[0.85, 0.35, 0.04]} mat={THRONE_GOLD_MAT} rot={[Math.PI, 0, 0]} />
            </group>
          ))}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. INSPECTION: Castle Courtyard Platoon Lineup                */}
      {/* (Universal character soldiers in rank, castle gates)          */}
      {/* ------------------------------------------------------------- */}
      {f >= S.inspection && f < S.mountain_pass && (
        <group>
          <mesh geometry={UNIT_PLANE} material={COBBLESTONE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Vaduz Castle stone fortress wall & arched gate */}
          <OutlinedBox p={[0, 2.6, 5.8]} s={[8.5, 5.2, 0.5]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[-2.4, 2.8, 5.9]} s={[1.4, 5.6, 0.8]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[2.4, 2.8, 5.9]} s={[1.4, 5.6, 0.8]} mat={CASTLE_STONE_MAT} />
          {/* Iron portcullis gate in center */}
          <group position={[0, 1.4, 5.85]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.2, 2.8, 0.1]} mat={INK_OUTLINE_MAT} />
            {[-0.8, -0.4, 0, 0.4, 0.8].map((gx, i) => (
              <OutlinedCyl key={i} p={[gx, 0, 0]} s={[0.04, 2.8, 0.04]} mat={CASTLE_STONE_MAT} />
            ))}
          </group>

          {/* Vaduz Principality Flag Fluttering on Mast */}
          <group position={[-0.85, 0, 7.15]}>
            <OutlinedCyl p={[0, 1.6, 0]} s={[0.07, 3.2, 0.07]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.42, 2.8, 0]} s={[0.75, 0.48, 0.03]} mat={ROYAL_BLUE_MAT} />
            <OutlinedBox p={[0.42, 2.4, 0]} s={[0.75, 0.48, 0.03]} mat={RED_CARPET_MAT} />
            <OutlinedCone p={[0.22, 2.8, 0.03]} s={[0.16, 0.16, 0.03]} mat={THRONE_GOLD_MAT} />
          </group>

          {/* Weapon Racks with Resting Muskets */}
          <group position={[0.85, 0, 7.15]}>
            <OutlinedBox p={[0, 0.5, 0]} s={[0.6, 1.0, 0.25]} mat={WOOD_DARK_MAT} />
            {[-0.15, 0, 0.15].map((rx, i) => (
              <OutlinedCyl key={i} p={[rx, 0.55, 0.05]} s={[0.035, 1.1, 0.035]} mat={WOOD_LIGHT_MAT} />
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
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.2]} scale={[24, 12, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Wooden Alpine Watchtower on crag */}
          <group position={[0.75, 0, 7.1]}>
            <OutlinedBox p={[0, 0.8, 0]} s={[0.8, 1.6, 0.8]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.85, 0]} s={[1.1, 0.55, 1.1]} mat={WOOD_LIGHT_MAT} />
            <OutlinedCone p={[0, 2.45, 0]} s={[1.35, 0.75, 1.35]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Border stone marker */}
          <OutlinedBox p={[-0.52, 0.35, 7.2]} s={[0.28, 0.70, 0.28]} mat={CASTLE_STONE_MAT} />
          <OrganicPineTree p={[-1.4, 0, 6.7]} scale={1.1} />
          <OrganicPineTree p={[1.5, 0, 6.6]} scale={1.0} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. NO ITALIANS: Comical Search Scene!                          */}
      {/* (Soldiers comically looking behind boulders with question marks)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.no_italians && f < S.no_shots && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.1]} scale={[24, 12, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Brass Spyglass on Tripod */}
          <group position={[0.35, 0, 7.15]}>
            <OutlinedCyl p={[-0.12, 0.5, -0.08]} s={[0.04, 1.0, 0.04]} mat={WOOD_DARK_MAT} rot={[0.15, 0, -0.15]} />
            <OutlinedCyl p={[0.12, 0.5, -0.08]} s={[0.04, 1.0, 0.04]} mat={WOOD_DARK_MAT} rot={[0.15, 0, 0.15]} />
            <OutlinedCyl p={[0, 0.5, 0.14]} s={[0.04, 1.0, 0.04]} mat={WOOD_DARK_MAT} rot={[-0.2, 0, 0]} />
            <OutlinedCyl p={[0, 1.02, 0]} s={[0.08, 0.55, 0.08]} mat={BRASS_MAT} rot={[0, -0.4, 0.1]} />
          </group>

          {/* Giant mossy boulders where soldiers peek */}
          <group position={[-0.75, 0, 7.1]}>
            <OutlinedBox p={[0, 0.45, 0]} s={[0.85, 0.9, 0.75]} mat={CASTLE_STONE_MAT} />
            {/* Floating question mark card above rock */}
            <mesh geometry={UNIT_PLANE} material={getQuestionMarkMat()} position={[0, 1.25, 0.1]} scale={[0.55, 0.55, 1]} layers={NOINK} />
          </group>

          <group position={[0.85, 0, 6.9]}>
            <OutlinedBox p={[0, 0.5, 0]} s={[0.95, 1.0, 0.8]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_PLANE} material={getQuestionMarkMat()} position={[0, 1.35, 0.1]} scale={[0.55, 0.55, 1]} layers={NOINK} />
          </group>

          <OrganicPineTree p={[-1.5, 0, 6.6]} scale={1.15} />
          <OrganicDeciduousTree p={[1.6, 0, 6.5]} scale={1.1} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. NO SHOTS: Peaceful Alpine Pasture with Daisy in Musket      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.no_shots && f < S.camping_trip && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.3]} scale={[24, 12, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Wooden post-and-rail pasture fence */}
          <group position={[0, 0, 7.1]}>
            <OutlinedCyl p={[-0.7, 0.5, 0]} s={[0.09, 1.0, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.42, 0.5, 0]} s={[0.09, 1.0, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.14, 0.35, 0]} s={[1.2, 0.09, 0.05]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[-0.14, 0.75, 0]} s={[1.2, 0.09, 0.05]} mat={WOOD_LIGHT_MAT} />

            {/* Musket leaning against fence post */}
            <group position={[0.40, 0.55, 0.08]} rotation={[0.05, 0, 0.18]}>
              <OutlinedCyl p={[0, 0, 0]} s={[0.035, 1.15, 0.035]} mat={WOOD_DARK_MAT} />
              <OutlinedCone p={[0, 0.65, 0]} s={[0.045, 0.18, 0.045]} mat={BRASS_MAT} />
              {/* Cheerful white daisy blooming out of musket barrel! */}
              <group position={[0, 0.78, 0]}>
                <mesh geometry={UNIT_PLANE} material={THRONE_GOLD_MAT} scale={[0.10, 0.10, 1]} layers={NOINK} />
                {[0, 45, 90, 135].map((deg, i) => (
                  <mesh key={i} geometry={UNIT_PLANE} material={FOAM_MAT} rotation={[0, 0, (deg * Math.PI) / 180]} scale={[0.22, 0.06, 1]} layers={NOINK} />
                ))}
              </group>
            </group>
          </group>

          <OrganicPineTree p={[-1.3, 0, 6.8]} scale={1.05} />
          <OrganicDeciduousTree p={[1.35, 0, 6.7]} scale={1.12} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. CAMPING TRIP: Huge Panoramic Sunset Campsite Pan-Out!       */}
      {/* (6 tents, campfire, supply crates, bustling army meadow)      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.camping_trip && f < S.beer_cards && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.2]} scale={[24, 12, 1]} layers={NOINK} />

          {/* Multiple canvas A-frame tents arranged across alpine meadow */}
          <CanvasTent p={[-1.25, 0, 6.6]} scale={1.0} rot={[0, 0.25, 0]} />
          <CanvasTent p={[1.25, 0, 6.5]} scale={0.98} rot={[0, -0.30, 0]} />
          <CanvasTent p={[-2.1, 0, 6.0]} scale={0.88} rot={[0, 0.45, 0]} />
          <CanvasTent p={[2.0, 0, 5.9]} scale={0.85} rot={[0, -0.40, 0]} />
          <CanvasTent p={[-0.8, 0, 5.4]} scale={0.78} rot={[0, 0.15, 0]} />
          <CanvasTent p={[0.8, 0, 5.3]} scale={0.75} rot={[0, -0.20, 0]} />

          {/* Center Stone Fire Pit with Glowing Embers */}
          <group position={[0.05, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.08, 0]} s={[0.55, 0.16, 0.55]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_CYL} material={CAMPFIRE_EMBER_MAT} position={[0, 0.12, 0]} scale={[0.42, 0.08, 0.42]} />
            {/* Iron cooking tripod & hanging kettle */}
            <OutlinedCyl p={[-0.18, 0.6, -0.12]} s={[0.03, 1.25, 0.03]} mat={WOOD_DARK_MAT} rot={[0.2, 0, -0.2]} />
            <OutlinedCyl p={[0.18, 0.6, -0.12]} s={[0.03, 1.25, 0.03]} mat={WOOD_DARK_MAT} rot={[0.2, 0, 0.2]} />
            <OutlinedCyl p={[0, 0.6, 0.18]} s={[0.03, 1.25, 0.03]} mat={WOOD_DARK_MAT} rot={[-0.25, 0, 0]} />
            <OutlinedCyl p={[0, 0.65, 0]} s={[0.22, 0.22, 0.22]} mat={CASTLE_STONE_MAT} />
          </group>

          {/* Supply crates & firewood pile */}
          <group position={[-0.45, 0, 6.8]}>
            <OutlinedBox p={[0, 0.22, 0]} s={[0.45, 0.44, 0.40]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.35, 0.15, 0]} s={[0.18, 0.60, 0.18]} mat={WOOD_LIGHT_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>

          <OrganicPineTree p={[-2.6, 0, 5.8]} scale={1.25} />
          <OrganicPineTree p={[2.5, 0, 5.7]} scale={1.2} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 8. BEER & CARDS: Sunset Campfire Feast (100% OUTDOOR LOGIC!)   */}
      {/* (No tent enclosing fire! Log stools behind, Rule 21 compliant)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.beer_cards && f < S.austrian_officer && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.3]} scale={[24, 12, 1]} layers={NOINK} />

          {/* Tents are pushed to distant background (Z=5.5m), NOT around the campfire! */}
          <CanvasTent p={[-1.6, 0, 5.6]} scale={0.85} rot={[0, 0.35, 0]} />
          <CanvasTent p={[1.5, 0, 5.5]} scale={0.82} rot={[0, -0.30, 0]} />

          {/* Rule 21 Seating: Log Stools behind characters (top at Y=0.49, center at Z=7.09) */}
          <group position={[-0.42, 0, 7.09]}>
            <OutlinedCyl p={[0, 0.245, 0]} s={[0.42, 0.49, 0.42]} mat={WOOD_DARK_MAT} />
          </group>
          <group position={[0.42, 0, 7.09]}>
            <OutlinedCyl p={[0, 0.245, 0]} s={[0.42, 0.49, 0.42]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Outdoor Center Campfire with Ring of River Stones */}
          <group position={[0, 0, 7.35]}>
            <OutlinedCyl p={[0, 0.08, 0]} s={[0.55, 0.16, 0.55]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_CYL} material={CAMPFIRE_EMBER_MAT} position={[0, 0.12, 0]} scale={[0.42, 0.08, 0.42]} />

            {/* Iron Grill Grate roasting 3 sizzling sausages! */}
            <group position={[0, 0.22, 0]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.45, 0.02, 0.35]} mat={INK_OUTLINE_MAT} />
              {[-0.10, 0, 0.10].map((sy, idx) => (
                <OutlinedCyl key={idx} p={[0, 0.04, sy]} s={[0.06, 0.24, 0.06]} mat={SAUSAGE_MAT} rot={[0, 0, Math.PI / 2]} />
              ))}
            </group>
          </group>

          {/* Low rustic wooden tree-stump table with playing cards & foaming beer steins */}
          <group position={[0, 0, 7.55]}>
            <OutlinedCyl p={[0, 0.22, 0]} s={[0.55, 0.44, 0.55]} mat={WOOD_DARK_MAT} />

            {/* Hand of playing cards laid out on tabletop */}
            <mesh geometry={UNIT_PLANE} material={FOAM_MAT} position={[-0.04, 0.45, 0.02]} rotation={[-Math.PI / 2, 0, 0.25]} scale={[0.14, 0.20, 1]} layers={NOINK} />
            <mesh geometry={UNIT_PLANE} material={RED_CARPET_MAT} position={[0.04, 0.451, -0.02]} rotation={[-Math.PI / 2, 0, -0.3]} scale={[0.14, 0.20, 1]} layers={NOINK} />

            {/* Beer Steins with foamy heads */}
            <OutlinedCyl p={[-0.15, 0.54, 0]} s={[0.09, 0.18, 0.09]} mat={THRONE_GOLD_MAT} />
            <mesh geometry={UNIT_CYL} material={FOAM_MAT} position={[-0.15, 0.64, 0]} scale={[0.10, 0.05, 0.10]} />
            <OutlinedCyl p={[0.15, 0.54, 0]} s={[0.09, 0.18, 0.09]} mat={THRONE_GOLD_MAT} />
            <mesh geometry={UNIT_CYL} material={FOAM_MAT} position={[0.15, 0.64, 0]} scale={[0.10, 0.05, 0.10]} />
          </group>

          <OrganicPineTree p={[-2.2, 0, 6.2]} scale={1.15} />
          <OrganicPineTree p={[2.1, 0, 6.1]} scale={1.1} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 9. AUSTRIAN OFFICER: Investigating from Outside Pine Grove     */}
      {/* (NO tent covering officer! Standing outside with spyglass)    */}
      {/* ------------------------------------------------------------- */}
      {f >= S.austrian_officer && f < S.pack_up && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.2]} scale={[24, 12, 1]} layers={NOINK} />

          {/* Campsite in midground (distant tents & campfire) */}
          <CanvasTent p={[-1.2, 0, 6.3]} scale={0.92} rot={[0, 0.30, 0]} />
          <CanvasTent p={[-0.4, 0, 5.8]} scale={0.85} rot={[0, -0.20, 0]} />

          {/* Pine grove on the right where Austrian officer stands outside */}
          <OrganicPineTree p={[1.1, 0, 6.8]} scale={1.25} />
          <OrganicPineTree p={[1.8, 0, 6.5]} scale={1.15} />

          {/* Trail Signpost ("<- VADUZ / ITALY ->") */}
          <group position={[-0.52, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.75, 0]} s={[0.08, 1.5, 0.08]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getTrailSignMat()} position={[0, 1.25, 0.05]} scale={[0.75, 0.38, 1]} />
          </group>

          <OrganicPineTree p={[-2.2, 0, 6.4]} scale={1.2} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 10. PACK UP: Breaking Camp & Packing Gear                     */}
      {/* ------------------------------------------------------------- */}
      {f >= S.pack_up && f < S.tag_along && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.2]} scale={[24, 12, 1]} layers={NOINK} />
          <DriftingClouds f={f} />

          {/* Wooden transport crates & rolled canvas gear */}
          <group position={[0.38, 0, 7.15]}>
            <OutlinedBox p={[0, 0.28, 0]} s={[0.60, 0.56, 0.50]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.68, 0.02]} s={[0.48, 0.25, 0.40]} mat={WOOD_LIGHT_MAT} />
            {/* Rolled canvas sleeping bedroll */}
            <OutlinedCyl p={[0, 0.88, 0.02]} s={[0.22, 0.52, 0.22]} mat={CANVAS_TENT_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>

          {/* Folded tent frames */}
          <OutlinedCyl p={[-0.55, 0.45, 7.0]} s={[0.06, 1.2, 0.06]} mat={WOOD_DARK_MAT} rot={[0.1, 0, 0.2]} />
          <OrganicPineTree p={[-1.4, 0, 6.7]} scale={1.1} />
          <OrganicPineTree p={[1.4, 0, 6.6]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 11. TAG ALONG: Alpine Crossroads                               */}
      {/* ------------------------------------------------------------- */}
      {f >= S.tag_along && f < S.triumphant_return && (
        <group>
          <mesh geometry={UNIT_PLANE} material={meadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.2]} scale={[24, 12, 1]} layers={NOINK} />

          {/* Wooden Crossroads Signpost */}
          <group position={[0, 0, 7.1]}>
            <OutlinedCyl p={[0, 0.8, 0]} s={[0.09, 1.6, 0.09]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getTrailSignMat()} position={[0, 1.35, 0.06]} scale={[0.82, 0.42, 1]} />
          </group>

          <OrganicPineTree p={[-1.4, 0, 6.7]} scale={1.1} />
          <OrganicPineTree p={[1.35, 0, 6.6]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 12. TRIUMPHANT RETURN: Capital Parade Victory Street           */}
      {/* (Universal character soldiers marching back through gates)    */}
      {/* ------------------------------------------------------------- */}
      {f >= S.triumphant_return && f < S.casualty_math && (
        <group>
          <mesh geometry={UNIT_PLANE} material={COBBLESTONE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Alpine Houses lining the street */}
          <OutlinedBox p={[-1.85, 2.2, 6.8]} s={[1.4, 4.4, 1.8]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[1.85, 2.2, 6.8]} s={[1.4, 4.4, 1.8]} mat={CASTLE_STONE_MAT} />

          {/* Overhead Welcome Banner */}
          <group position={[0, 2.15, 7.0]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.2, 0.65, 0.06]} mat={RED_CARPET_MAT} />
            <mesh geometry={UNIT_PLANE} material={getBannerMat()} position={[0, 0, 0.04]} scale={[2.15, 0.60, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 13. CASUALTY MATH: Rich Military Strategy War Room             */}
      {/* (Arched window to Alps, tactical battle maps, oak desk, board)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.casualty_math && f < S.abolished_army && (
        <group>
          {/* Parquet wood plank flooring */}
          <mesh geometry={UNIT_PLANE} material={WOOD_DARK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />

          {/* Detailed War Room Wall with Arched Window & Pinned Tactical Map */}
          <mesh geometry={UNIT_PLANE} material={warRoomMat} position={[0, 2.3, 5.7]} scale={[8.2, 5.2, 1]} layers={NOINK} />

          {/* Large Strategy Chalkboard on wooden easel at X=0.38 */}
          <group position={[0.38, 0, 7.1]}>
            <OutlinedBox p={[0, 1.35, 0]} s={[0.92, 0.72, 0.08]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getChalkboardMat()} position={[0, 1.35, 0.05]} scale={[0.88, 0.68, 1]} />
            {/* Wooden easel legs */}
            <OutlinedCyl p={[-0.38, 0.65, -0.05]} s={[0.04, 1.4, 0.04]} mat={WOOD_LIGHT_MAT} rot={[0.1, 0, -0.15]} />
            <OutlinedCyl p={[0.38, 0.65, -0.05]} s={[0.04, 1.4, 0.04]} mat={WOOD_LIGHT_MAT} rot={[0.1, 0, 0.15]} />
            <OutlinedCyl p={[0, 0.65, 0.25]} s={[0.04, 1.4, 0.04]} mat={WOOD_LIGHT_MAT} rot={[-0.25, 0, 0]} />
          </group>

          {/* Ornate Oak Strategy War Table with regiment figurines */}
          <group position={[-0.72, 0, 7.0]}>
            <OutlinedBox p={[0, 0.38, 0]} s={[0.85, 0.76, 0.65]} mat={WOOD_DARK_MAT} />
            {/* Wooden toy soldier division blocks */}
            <OutlinedBox p={[-0.15, 0.81, 0.05]} s={[0.12, 0.08, 0.18]} mat={ROYAL_BLUE_MAT} />
            <OutlinedBox p={[0.15, 0.81, -0.05]} s={[0.12, 0.08, 0.18]} mat={RED_CARPET_MAT} />
            {/* Brass calipers */}
            <OutlinedCyl p={[0, 0.78, 0]} s={[0.02, 0.22, 0.02]} mat={BRASS_MAT} rot={[0, 0, 0.5]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 14. ABOLISHED ARMY: Sunny Alpine Sun Deckchair Terrace Finale  */}
      {/* (Rule 21 Compliant Deckchair + Lemonade with Wooden Stem)      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.abolished_army && (
        <group>
          <mesh geometry={UNIT_PLANE} material={MARBLE_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={panoMat} position={[0, 4.2, 1.4]} scale={[24, 12, 1]} layers={NOINK} />

          {/* Classical stone balustrade terrace */}
          <group position={[0, 0, 6.7]}>
            <OutlinedBox p={[0, 0.42, 0]} s={[4.5, 0.84, 0.28]} mat={CASTLE_STONE_MAT} />
            {[-1.5, -0.75, 0, 0.75, 1.5].map((bx, i) => (
              <OutlinedCyl key={i} p={[bx, 0.42, 0]} s={[0.18, 0.84, 0.18]} mat={MARBLE_FLOOR_MAT} />
            ))}
            <OutlinedBox p={[0, 0.88, 0]} s={[4.6, 0.12, 0.32]} mat={MARBLE_FLOOR_MAT} />
          </group>

          {/* Rule 21 Compliant Deckchair: Franz at Z=7.25 -> Center at Z=6.925, top surface at Y=0.49 */}
          <group position={[0.22, 0, 6.925]}>
            {/* Slanted wooden chair back */}
            <OutlinedBox p={[0, 0.75, -0.28]} s={[0.72, 0.80, 0.08]} mat={RED_CARPET_MAT} rot={[-0.35, 0, 0]} />
            {/* Seat resting slab */}
            <OutlinedBox p={[0, 0.45, 0]} s={[0.75, 0.08, 0.65]} mat={THRONE_GOLD_MAT} />
            {/* Wooden frame legs */}
            <OutlinedCyl p={[-0.34, 0.22, 0.25]} s={[0.06, 0.44, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.34, 0.22, 0.25]} s={[0.06, 0.44, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[-0.34, 0.22, -0.25]} s={[0.06, 0.44, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0.34, 0.22, -0.25]} s={[0.06, 0.44, 0.06]} mat={WOOD_DARK_MAT} />
          </group>

          {/* Round Terrace Side Table with Cold Lemonade & Umbrella with Real Wooden Stem */}
          <group position={[-0.38, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.42, 0]} s={[0.44, 0.84, 0.44]} mat={CASTLE_STONE_MAT} />
            <OutlinedCyl p={[0, 0.85, 0]} s={[0.55, 0.06, 0.55]} mat={MARBLE_FLOOR_MAT} />
            {/* Tall Iced Lemonade glass */}
            <OutlinedCyl p={[-0.05, 0.98, 0]} s={[0.10, 0.24, 0.10]} mat={THRONE_GOLD_MAT} />
            {/* Yellow lemon slice */}
            <OutlinedCyl p={[-0.05, 1.12, 0.04]} s={[0.08, 0.02, 0.08]} mat={BRASS_MAT} rot={[Math.PI / 2, 0, 0]} />
            {/* Cocktail umbrella with PROPER WOODEN STEM! */}
            <OutlinedCyl p={[0.06, 1.05, 0]} s={[0.015, 0.35, 0.015]} mat={WOOD_DARK_MAT} rot={[0.1, 0, -0.2]} />
            <OutlinedCone p={[0.09, 1.25, 0.01]} s={[0.22, 0.12, 0.22]} mat={ROYAL_BLUE_MAT} rot={[0.1, 0, -0.2]} />
          </group>
        </group>
      )}
    </group>
  );
};

// =====================================================================
// SET AFTER (Confetti, Sunlight Dust, Campfire Smoke Puffs)
// =====================================================================
export const SetAfter: React.FC<P> = ({f}) => {
  return (
    <>
      {/* Procedural Smoke Puffs rising from Campfire in Scenes 7 & 8 */}
      {f >= S.camping_trip && f < S.austrian_officer && (
        <group position={[0.05, 0, 7.15]}>
          {[0, 1, 2, 3].map((idx) => {
            const smokeLife = ((f * 0.04 + idx * 0.25) % 1.0);
            const y = 0.4 + smokeLife * 1.8;
            const x = Math.sin(f * 0.08 + idx) * 0.12 * smokeLife;
            const scale = 0.12 + smokeLife * 0.28;
            return (
              <mesh
                key={idx}
                geometry={UNIT_CONE}
                material={FOAM_MAT}
                position={[x, y, 0]}
                scale={[scale, scale * 0.8, scale]}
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
'''

with open(SET_PATH, 'w', encoding='utf-8') as f:
    f.write(CODE)

print(f"Successfully wrote {len(CODE)} bytes to {SET_PATH}")
