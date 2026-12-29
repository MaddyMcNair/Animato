import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {SHOT_START as S} from './timeline';
import type {Stage} from './stage';

// Audio tracks (public/bobross/voice.wav & public/bobross/music.wav)
export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'bobross/voice.wav',
  bed: 'bobross/music.wav',
  bedVolume: 0.20,
};

export const useSetData = () => null;

type P = {
  d: null;
  f: number;
  st: Stage;
  cam: THREE.Vector3;
  vel: (THREE.Vector3 | null)[];
  tod: Tod;
};

// =====================================================================
// CONSTANTS & SHARED PRIMITIVES
// =====================================================================
const NOINK = 3;
const INK = '#241726';

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
const UNIT_CONE = new THREE.ConeGeometry(0.5, 1, 24);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const UNIT_SPHERE = new THREE.SphereGeometry(0.5, 20, 16);
const UNIT_RING = new THREE.RingGeometry(0.35, 0.5, 24);

// Materials
const DARK_STAGE_MAT = new THREE.MeshBasicMaterial({color: '#121016'});
const LIGHT_POOL_MAT = new THREE.MeshBasicMaterial({color: '#fffbeb', transparent: true, opacity: 0.38, depthWrite: false});
const WOOD_CHAIR_MAT = new THREE.MeshBasicMaterial({color: '#78350f'});
const WOOD_FLOOR_MAT = new THREE.MeshBasicMaterial({color: '#b45309'});
const WOOD_DARK_MAT = new THREE.MeshBasicMaterial({color: '#451a03'});
const WOOD_OAK_MAT = new THREE.MeshBasicMaterial({color: '#cca06e'});
const WALNUT_WALL_MAT = new THREE.MeshBasicMaterial({color: '#3e2010'});
const TARMAC_MAT = new THREE.MeshBasicMaterial({color: '#27272a'});
const RUNWAY_LINE_MAT = new THREE.MeshBasicMaterial({color: '#facc15'});
const RUNWAY_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#f8fafc'});
const BARRACKS_WALL_MAT = new THREE.MeshBasicMaterial({color: '#365314'});
const BARRACKS_TRIM_MAT = new THREE.MeshBasicMaterial({color: '#1c1917'});
const RED_BEACON_MAT = new THREE.MeshBasicMaterial({color: '#dc2626'});
const FLAG_RED_MAT = new THREE.MeshBasicMaterial({color: '#b91c1c'});
const FLAG_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#f8fafc'});
const FLAG_BLUE_MAT = new THREE.MeshBasicMaterial({color: '#1d4ed8'});
const TIMBER_WALL_MAT = new THREE.MeshBasicMaterial({color: '#713f12'});
const WORKBENCH_MAT = new THREE.MeshBasicMaterial({color: '#92400e'});
const SAWDUST_MAT = new THREE.MeshBasicMaterial({color: '#fef08a', transparent: true, opacity: 0.7});
const WALL_CREAM_MAT = new THREE.MeshBasicMaterial({color: '#fef3c7'});
const WALL_STUDIO_MAT = new THREE.MeshBasicMaterial({color: '#fde68a'});
const METAL_GREY_MAT = new THREE.MeshBasicMaterial({color: '#64748b'});
const CAMERA_BODY_MAT = new THREE.MeshBasicMaterial({color: '#cbd5e1'});
const METAL_CHROME_MAT = new THREE.MeshBasicMaterial({color: '#e2e8f0'});
const SNOW_GROUND_MAT = new THREE.MeshBasicMaterial({color: '#f1f5f9'});
const SNOW_DRIFT_MAT = new THREE.MeshBasicMaterial({color: '#e2e8f0'});
const PINE_TRUNK_MAT = new THREE.MeshBasicMaterial({color: '#3e2723'});
const PINE_NEEDLE_MAT = new THREE.MeshBasicMaterial({color: '#1b4332'});
const PINE_NEEDLE_SNOW_MAT = new THREE.MeshBasicMaterial({color: '#2d6a4f'});
const MOUNTAIN_ROCK_MAT = new THREE.MeshBasicMaterial({color: '#334155'});
const MOUNTAIN_SNOW_MAT = new THREE.MeshBasicMaterial({color: '#ffffff'});
const ICE_STREAM_MAT = new THREE.MeshBasicMaterial({color: '#38bdf8'});
const EASEL_WOOD_MAT = new THREE.MeshBasicMaterial({color: '#a16207'});
const FRAME_GOLD_MAT = new THREE.MeshBasicMaterial({color: '#eab308'});
const STUDIO_BLACK_MAT = new THREE.MeshBasicMaterial({color: '#09090b'});
const CAMERA_PEDESTAL_MAT = new THREE.MeshBasicMaterial({color: '#18181b'});
const CRT_GLOW_MAT = new THREE.MeshBasicMaterial({color: '#93c5fd'});
const LENS_GLASS_MAT = new THREE.MeshBasicMaterial({color: '#0284c7'});
const RUG_BURGUNDY_MAT = new THREE.MeshBasicMaterial({color: '#9f1239'});
const SOFA_CRIMSON_MAT = new THREE.MeshBasicMaterial({color: '#be123c'});
const LAMPSHADE_CREAM_MAT = new THREE.MeshBasicMaterial({color: '#fef08a'});
const BRASS_SHINE_MAT = new THREE.MeshBasicMaterial({color: '#eab308'});
const SAND_BEACH_MAT = new THREE.MeshBasicMaterial({color: '#f5d087'});
const OCEAN_TURQUOISE_MAT = new THREE.MeshBasicMaterial({color: '#0284c7'});
const FOAM_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.85});
const SKY_FLORIDA_MAT = new THREE.MeshBasicMaterial({color: '#7dd3fc'});
const SUN_GOLD_MAT = new THREE.MeshBasicMaterial({color: '#fde047'});
const INK_OUTLINE_MAT = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
const INK_MAT = new THREE.MeshBasicMaterial({color: INK});
const CONTACT_SHADOW_MAT = new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.28, depthWrite: false});

// Feathered circular contact shadow (Canvas2D soft radial gradient)
let cachedShadowMat: THREE.MeshBasicMaterial | null = null;
export function getContactShadowMat(): THREE.MeshBasicMaterial {
  if (cachedShadowMat) return cachedShadowMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.38)');
    g.addColorStop(0.45, 'rgba(0, 0, 0, 0.20)');
    g.addColorStop(0.80, 'rgba(0, 0, 0, 0.05)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    cachedShadowMat = new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false});
  }
  return cachedShadowMat || new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.24, depthWrite: false});
}

// Feathered circular spotlight pool
let cachedLightPoolMat: THREE.MeshBasicMaterial | null = null;
export function getLightPoolMat(): THREE.MeshBasicMaterial {
  if (cachedLightPoolMat) return cachedLightPoolMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    g.addColorStop(0.45, 'rgba(254, 243, 199, 0.32)');
    g.addColorStop(0.80, 'rgba(254, 249, 195, 0.10)');
    g.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    cachedLightPoolMat = new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false});
  }
  return cachedLightPoolMat || new THREE.MeshBasicMaterial({color: '#fffbeb', transparent: true, opacity: 0.38, depthWrite: false});
}

// Storybook 2.5D Outlined Primitives (Gives every object a crisp dark plum #241726 ink contour)
export const OutlinedBox: React.FC<{
  p?: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  mat: THREE.Material;
  k?: number;
}> = ({p = [0, 0, 0], s, r = [0, 0, 0], mat, k = 0.024}) => (
  <group position={p} rotation={r}>
    <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[s[0] + k, s[1] + k, s[2] + k]} />
    <mesh geometry={UNIT_BOX} material={mat} scale={s} />
  </group>
);

export const OutlinedCyl: React.FC<{
  p?: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  mat: THREE.Material;
  k?: number;
}> = ({p = [0, 0, 0], s, r = [0, 0, 0], mat, k = 0.02}) => (
  <group position={p} rotation={r}>
    <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} scale={[s[0] + k, s[1] + k * 0.4, s[2] + k]} />
    <mesh geometry={UNIT_CYL} material={mat} scale={s} />
  </group>
);

// =====================================================================
// CANVAS2D PROCEDURAL TEXTURES
// =====================================================================

// ---------------------------------------------------------------------
// 1. DYNAMIC 8-STEP WET-ON-WET MOUNTAIN CANVAS TEXTURE
// ---------------------------------------------------------------------
const MOUNTAIN_STEP_MATS: (THREE.MeshBasicMaterial | null)[] = new Array(8).fill(null);

export function getMountainCanvasStepMat(step: number): THREE.MeshBasicMaterial {
  const s = Math.max(0, Math.min(7, Math.floor(step)));
  if (MOUNTAIN_STEP_MATS[s]) return MOUNTAIN_STEP_MATS[s]!;

  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext('2d')!;

    // STEP 0: Blank Liquid White Canvas with subtle canvas weave
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 384);

    // Subtle canvas weave texture
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 384);
      ctx.stroke();
    }
    for (let y = 0; y < 384; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Canvas outer border
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 380);

    // STEP 1: Soft Prussian Blue / Lavender Sky Gradient swept down
    if (s >= 1) {
      const skyG = ctx.createLinearGradient(0, 0, 0, 240);
      skyG.addColorStop(0, '#1e3a8a');    // Deep Prussian Blue at top
      skyG.addColorStop(0.35, '#3b82f6'); // Sky Blue
      skyG.addColorStop(0.70, '#93c5fd'); // Soft Lavender Blue
      skyG.addColorStop(1, '#fef08a');    // Golden warm horizon
      ctx.fillStyle = skyG;
      ctx.fillRect(4, 4, 504, 236);

      // Horizontal brush blend strokes
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(10, 80, 492, 14);
      ctx.fillRect(20, 140, 472, 12);
    }

    // STEP 2: Soft Fluffy Titanium White Clouds
    if (s >= 2) {
      const drawCloud = (cx: number, cy: number, r: number) => {
        // Shadow base
        ctx.fillStyle = 'rgba(191, 219, 254, 0.7)';
        ctx.beginPath();
        ctx.arc(cx, cy + 5, r * 0.9, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.7, cy + 3, r * 0.75, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.6, cy + 4, r * 0.65, 0, Math.PI * 2);
        ctx.fill();

        // Bright white top puffs
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.7, cy - r * 0.2, r * 0.8, 0, Math.PI * 2);
        ctx.arc(cx + r * 1.3, cy, r * 0.65, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.6, cy - r * 0.1, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(95, 75, 28);
      drawCloud(260, 55, 24);
      drawCloud(380, 70, 32);
    }

    // STEP 3: Sharp Dark Mountain Peaks sliced in with palette knife
    if (s >= 3) {
      ctx.fillStyle = '#0f172a'; // Deep mountain slate
      ctx.beginPath();
      ctx.moveTo(80, 240);
      ctx.lineTo(210, 75);  // Peak 1
      ctx.lineTo(270, 140);
      ctx.lineTo(330, 95);  // Peak 2
      ctx.lineTo(390, 150);
      ctx.lineTo(440, 115); // Peak 3
      ctx.lineTo(504, 240);
      ctx.closePath();
      ctx.fill();

      // Sharp palette knife chisel angles
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(210, 75);
      ctx.lineTo(250, 150);
      ctx.lineTo(210, 240);
      ctx.lineTo(160, 240);
      ctx.closePath();
      ctx.fill();
    }

    // STEP 4: Titanium White Snow Highlights breaking down ridges
    if (s >= 4) {
      // Sunlit right slopes (dry knife roll)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(210, 75);
      ctx.lineTo(260, 140);
      ctx.lineTo(240, 180);
      ctx.lineTo(280, 240);
      ctx.lineTo(225, 240);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(330, 95);
      ctx.lineTo(375, 160);
      ctx.lineTo(360, 195);
      ctx.lineTo(395, 240);
      ctx.lineTo(340, 240);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(440, 115);
      ctx.lineTo(485, 175);
      ctx.lineTo(470, 210);
      ctx.lineTo(500, 240);
      ctx.lineTo(450, 240);
      ctx.closePath();
      ctx.fill();

      // Soft blue shadow on left slopes
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(210, 75);
      ctx.lineTo(185, 140);
      ctx.lineTo(195, 190);
      ctx.lineTo(160, 240);
      ctx.lineTo(210, 240);
      ctx.closePath();
      ctx.fill();

      // Base mist tapping
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(80, 220, 424, 20);
    }

    // STEP 5: Sap Green Pine Trees & Foothills tapped into base
    if (s >= 5) {
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(4, 235, 504, 55);

      const drawPine = (x: number, y: number, h: number) => {
        ctx.fillStyle = '#022c22';
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x + h * 0.28, y);
        ctx.lineTo(x - h * 0.28, y);
        ctx.closePath();
        ctx.fill();

        // Tip highlight
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x + h * 0.12, y - h * 0.5);
        ctx.lineTo(x - h * 0.12, y - h * 0.5);
        ctx.closePath();
        ctx.fill();
      };

      for (let x = 12; x < 500; x += 16) {
        drawPine(x, 265, 36 + (x % 16));
      }
      for (let x = 8; x < 505; x += 20) {
        drawPine(x, 288, 48 + (x % 20));
      }
    }

    // STEP 6: Winding Glistening Blue River with Waterlines & Reflections
    if (s >= 6) {
      // River channel
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(220, 280);
      ctx.bezierCurveTo(240, 310, 190, 340, 260, 380);
      ctx.lineTo(335, 380);
      ctx.bezierCurveTo(260, 340, 295, 310, 268, 280);
      ctx.closePath();
      ctx.fill();

      // Reflections & Waterline cuts
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(235, 305, 32, 4);
      ctx.fillRect(215, 335, 48, 5);
      ctx.fillRect(265, 362, 60, 5);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(225, 285, 42, 2);
      ctx.fillRect(210, 320, 55, 2);
      ctx.fillRect(245, 350, 68, 2.5);

      // Snowy riverbanks
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(4, 280, 208, 100);
      ctx.fillRect(328, 280, 180, 100);

      // Riverbank shadow lines
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(212, 280);
      ctx.bezierCurveTo(232, 310, 182, 340, 252, 380);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(268, 280);
      ctx.bezierCurveTo(295, 310, 260, 340, 335, 380);
      ctx.stroke();
    }

    // STEP 7: Completed Painting with Bob Ross Red Script Signature
    if (s >= 7) {
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold italic 18px Georgia, serif';
      ctx.fillText('Bob Ross', 395, 368);

      // Red flourish underline
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(395, 372);
      ctx.quadraticCurveTo(440, 376, 480, 372);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    MOUNTAIN_STEP_MATS[s] = new THREE.MeshBasicMaterial({map: tex});
  }

  return MOUNTAIN_STEP_MATS[s] || new THREE.MeshBasicMaterial({color: '#bae6fd'});
}

// ---------------------------------------------------------------------
// 2. USAF ENLISTED ADVANCEMENT BOARD TEXTURE (Scene 8: rose_ranks)
// ---------------------------------------------------------------------
let cachedPromotionBoardMat: THREE.MeshBasicMaterial | null = null;
export function getPromotionBoardMat(): THREE.MeshBasicMaterial {
  if (cachedPromotionBoardMat) return cachedPromotionBoardMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 400;
    const ctx = c.getContext('2d')!;

    // Deep military blue background with subtle gradient
    const bgG = ctx.createLinearGradient(0, 0, 0, 400);
    bgG.addColorStop(0, '#0f172a');
    bgG.addColorStop(1, '#1e293b');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, 640, 400);

    // Ornate gold border with dark plum #241726 ink outline
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 626, 386);

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 604, 364);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 636, 396);

    // Header Banner
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(24, 24, 592, 70);

    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 592, 70);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UNITED STATES AIR FORCE', 320, 54);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ENLISTED CAREER ADVANCEMENT', 320, 80);

    // LEFT: AIRMAN (E-2) - 1961
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(140, 195, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Single silver chevron on blue shield
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(105, 195);
    ctx.lineTo(140, 160);
    ctx.lineTo(175, 195);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('AIRMAN (E-2)', 140, 285);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('ENLISTED 1961', 140, 310);

    // CENTER: GLOWING GOLD ADVANCEMENT ARROW & PIPS
    const arrowG = ctx.createLinearGradient(210, 0, 430, 0);
    arrowG.addColorStop(0, '#eab308');
    arrowG.addColorStop(0.5, '#fef08a');
    arrowG.addColorStop(1, '#eab308');
    ctx.fillStyle = arrowG;

    // Arrow shaft
    ctx.fillRect(225, 185, 160, 20);
    // Arrow head
    ctx.beginPath();
    ctx.moveTo(385, 165);
    ctx.lineTo(425, 195);
    ctx.lineTo(385, 225);
    ctx.closePath();
    ctx.fill();

    // Rank advancement progress pips
    const pips = ['E-3', 'E-4', 'E-5', 'E-6'];
    for (let i = 0; i < 4; i++) {
      const px = 245 + i * 38;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, 195, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(pips[i], px, 168);
    }

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('20 YEARS OF SERVICE', 315, 238);

    // RIGHT: FIRST SERGEANT / MASTER SERGEANT (E-7)
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(495, 195, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.stroke();

    // 3 Inverted Chevrons below
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const cy = 205 + cIdx * 9;
      ctx.beginPath();
      ctx.moveTo(465, cy - 10);
      ctx.lineTo(495, cy + 12);
      ctx.lineTo(525, cy - 10);
      ctx.stroke();
    }

    // 3 Upper Rockers above
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const ry = 185 - rIdx * 8;
      ctx.beginPath();
      ctx.arc(495, ry + 20, 26 + rIdx * 6, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    // FIRST SERGEANT DIAMOND STAR IN CENTER
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(495, 180);
    ctx.lineTo(504, 192);
    ctx.lineTo(495, 204);
    ctx.lineTo(486, 192);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('FIRST SERGEANT', 495, 285);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('MASTER SGT (E-7)', 495, 310);

    // Bottom footer
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 12px sans-serif';
    ctx.fillText('"The highest standard of discipline and leadership"', 320, 360);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedPromotionBoardMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedPromotionBoardMat || new THREE.MeshBasicMaterial({color: '#1e293b'});
}

// ---------------------------------------------------------------------
// 3. USAF 20-YEAR CALENDAR WALL TEXTURE (Scene 11: two_decades)
// ---------------------------------------------------------------------
let cachedCalendarMat: THREE.MeshBasicMaterial | null = null;
function getCalendarMat(): THREE.MeshBasicMaterial {
  if (cachedCalendarMat) return cachedCalendarMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, 256, 320);

    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, 256, 75);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('U.S. AIR FORCE', 128, 34);
    ctx.font = '16px sans-serif';
    ctx.fillText('1961 — 1981', 128, 60);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 14px sans-serif';
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = 0; i < 7; i++) {
      ctx.fillText(days[i], 24 + i * 35, 105);
    }

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, 115);
    ctx.lineTo(246, 115);
    ctx.stroke();

    ctx.font = '14px sans-serif';
    let d = 1;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 7; col++) {
        if (d > 31) break;
        const x = 24 + col * 35;
        const y = 142 + row * 34;
        if (d === 20) {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(x, y - 4, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(d.toString(), x, y);
        } else {
          ctx.fillStyle = '#475569';
          ctx.fillText(d.toString(), x, y);
        }
        d++;
      }
    }

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, 256, 320);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedCalendarMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedCalendarMat || new THREE.MeshBasicMaterial({color: '#ffffff'});
}

// ---------------------------------------------------------------------
// 4. MEMORIAL GALLERY PLAQUE TEXTURE (Scene 33: died_1995)
// ---------------------------------------------------------------------
let cachedMemorialMat: THREE.MeshBasicMaterial | null = null;
function getMemorialMat(): THREE.MeshBasicMaterial {
  if (cachedMemorialMat) return cachedMemorialMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, 512, 384);

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 360);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 464, 336);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText('BOB ROSS', 256, 110);

    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('1942 — 1995', 256, 155);

    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('"We don\'t make mistakes,', 256, 225);
    ctx.fillText('just happy little accidents."', 256, 255);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Master Sergeant, USAF  •  Artist  •  Teacher', 256, 320);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedMemorialMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedMemorialMat || new THREE.MeshBasicMaterial({color: '#1c1917'});
}

// ---------------------------------------------------------------------
// 5. ORNATE PERSIAN RUG TEXTURE (Scene 30: feel_calm)
// ---------------------------------------------------------------------
let cachedPersianRugMat: THREE.MeshBasicMaterial | null = null;
function getPersianRugMat(): THREE.MeshBasicMaterial {
  if (cachedPersianRugMat) return cachedPersianRugMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext('2d')!;

    // Rich ruby/crimson base
    ctx.fillStyle = '#831843';
    ctx.fillRect(0, 0, 512, 384);

    // Ornate gold border
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 476, 348);

    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 456, 328);

    // Inner navy border with floral motifs
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(36, 36, 440, 312);

    // Center ivory medallion
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.ellipse(256, 192, 110, 75, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(256, 192, 70, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corner decorative medallions
    const corners = [[65, 65], [447, 65], [65, 319], [447, 319]];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fringe tassels on left and right edges
    ctx.fillStyle = '#f8fafc';
    for (let y = 10; y < 375; y += 8) {
      ctx.fillRect(2, y, 10, 4);
      ctx.fillRect(500, y, 10, 4);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedPersianRugMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedPersianRugMat || new THREE.MeshBasicMaterial({color: '#831843'});
}

// ---------------------------------------------------------------------
// 6. TUFTED CRIMSON VELVET ARMCHAIR TEXTURE (Scene 30: feel_calm)
// ---------------------------------------------------------------------
let cachedTuftedVelvetMat: THREE.MeshBasicMaterial | null = null;
function getTuftedVelvetMat(): THREE.MeshBasicMaterial {
  if (cachedTuftedVelvetMat) return cachedTuftedVelvetMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#be123c';
    ctx.fillRect(0, 0, 256, 256);

    // Quilted diamond seams
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 2.5;
    for (let offset = -256; offset < 512; offset += 48) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + 256, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(offset, 256);
      ctx.lineTo(offset + 256, 0);
      ctx.stroke();
    }

    // Tufted button dimples
    for (let y = 24; y < 256; y += 48) {
      for (let x = 24; x < 256; x += 48) {
        ctx.fillStyle = '#24000c';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(x - 1.5, y - 1.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedTuftedVelvetMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedTuftedVelvetMat || new THREE.MeshBasicMaterial({color: '#831843'});
}

// ---------------------------------------------------------------------
// 7. WIPB / PBS BROADCAST STATION DECAL TEXTURE (Scenes 27, 28, 31)
// ---------------------------------------------------------------------
let cachedStationDecalMat: THREE.MeshBasicMaterial | null = null;
function getStationDecalMat(): THREE.MeshBasicMaterial {
  if (cachedStationDecalMat) return cachedStationDecalMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 128);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 250, 122);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(10, 10, 75, 45);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PBS', 47, 42);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WIPB-TV', 95, 42);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('CHANNEL 49 • MUNCIE', 20, 85);
    ctx.font = 'italic 12px sans-serif';
    ctx.fillText('PUBLIC TELEVISION STUDIO', 20, 110);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedStationDecalMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedStationDecalMat || new THREE.MeshBasicMaterial({color: '#ffffff'});
}

// 7B. DAYTONA BEACH 1942 VINTAGE BOARDWALK SIGN
let cachedDaytonaSignMat: THREE.MeshBasicMaterial | null = null;
export function getDaytonaSignMat(): THREE.MeshBasicMaterial {
  if (cachedDaytonaSignMat) return cachedDaytonaSignMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 118);

    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 100);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(20, 20, 472, 88);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 464, 80);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAYTONA BEACH', 256, 58);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('EST. 1942 · BOARDWALK', 256, 88);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedDaytonaSignMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedDaytonaSignMat || new THREE.MeshBasicMaterial({color: '#0284c7'});
}

// 7C. ORLANDO CARPENTER SUNLIT WORKSHOP WINDOW
let cachedWorkshopWindowMat: THREE.MeshBasicMaterial | null = null;
export function getWorkshopWindowMat(): THREE.MeshBasicMaterial {
  if (cachedWorkshopWindowMat) return cachedWorkshopWindowMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 384;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, 384, 384);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 372, 372);

    const skyG = ctx.createLinearGradient(0, 20, 0, 364);
    skyG.addColorStop(0, '#38bdf8');
    skyG.addColorStop(0.7, '#93c5fd');
    skyG.addColorStop(1, '#fde047');
    ctx.fillStyle = skyG;
    ctx.fillRect(20, 20, 344, 344);

    // Distant palm frond silhouettes outside
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(80, 364, 90, Math.PI, 0);
    ctx.fill();

    // 6-pane window grid with plum ink
    ctx.fillStyle = INK;
    ctx.fillRect(186, 20, 12, 344);
    ctx.fillRect(20, 130, 344, 10);
    ctx.fillRect(20, 240, 344, 10);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedWorkshopWindowMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedWorkshopWindowMat || new THREE.MeshBasicMaterial({color: '#93c5fd'});
}

// 7D. NIGHTTIME BARRACKS WINDOW WITH CRESCENT MOON (Scene 5)
let cachedNightWindowMat: THREE.MeshBasicMaterial | null = null;
export function getNightWindowMat(): THREE.MeshBasicMaterial {
  if (cachedNightWindowMat) return cachedNightWindowMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 384;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, 384, 384);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 372, 372);

    const skyG = ctx.createLinearGradient(0, 20, 0, 364);
    skyG.addColorStop(0, '#090d16');
    skyG.addColorStop(0.7, '#0f172a');
    skyG.addColorStop(1, '#1e293b');
    ctx.fillStyle = skyG;
    ctx.fillRect(20, 20, 344, 344);

    // Glowing crescent moon
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(260, 110, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(242, 102, 42, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars
    ctx.fillStyle = '#ffffff';
    [[80, 70], [140, 110], [95, 180], [310, 190], [180, 260], [290, 290]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4-pane cross grid
    ctx.fillStyle = INK;
    ctx.fillRect(186, 20, 12, 344);
    ctx.fillRect(20, 186, 344, 12);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedNightWindowMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedNightWindowMat || new THREE.MeshBasicMaterial({color: '#0f172a'});
}

// ---------------------------------------------------------------------
// 8. TROPICAL PALM TREE TEXTURE (Scene 6: Daytona Beach)
// ---------------------------------------------------------------------
let cachedPalmMat: THREE.MeshBasicMaterial | null = null;
function getPalmMat(): THREE.MeshBasicMaterial {
  if (cachedPalmMat) return cachedPalmMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    ctx.clearRect(0, 0, 256, 512);

    // Curved Trunk with Bark Rings
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(100, 510);
    ctx.quadraticCurveTo(150, 300, 128, 120);
    ctx.stroke();

    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(100, 510);
    ctx.quadraticCurveTo(150, 300, 128, 120);
    ctx.stroke();

    // Trunk ridges
    ctx.fillStyle = '#78350f';
    for (let y = 140; y < 500; y += 22) {
      const tx = 100 + (1 - (y - 140) / 360) * 35;
      ctx.beginPath();
      ctx.ellipse(tx, y, 9, 3.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Coconut cluster
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(120, 118, 9, 0, Math.PI * 2);
    ctx.arc(135, 116, 8, 0, Math.PI * 2);
    ctx.arc(128, 128, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Arched fronds with dark plum ink outlines
    const drawFrond = (cx: number, cy: number, ex: number, ey: number, cpx: number, cpy: number) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Frond leaflets
      ctx.fillStyle = '#22c55e';
      for (let t = 0.2; t <= 0.95; t += 0.08) {
        const lx = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * cpx + t * t * ex;
        const ly = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * cpy + t * t * ey;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 14, 4, Math.atan2(ey - cy, ex - cx) + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawFrond(128, 115, 20, 80, 50, 40);
    drawFrond(128, 115, 235, 85, 200, 45);
    drawFrond(128, 115, 15, 160, 40, 120);
    drawFrond(128, 115, 240, 165, 210, 125);
    drawFrond(128, 115, 60, 40, 85, 10);
    drawFrond(128, 115, 195, 45, 170, 15);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedPalmMat = new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.15});
  }
  return cachedPalmMat || new THREE.MeshBasicMaterial({color: '#15803d'});
}

// ---------------------------------------------------------------------
// 9. USAF HANGAR INSIGNIA ROUNDEL TEXTURE (Scene 7: enlisted_airforce)
// ---------------------------------------------------------------------
let cachedHangarInsigniaMat: THREE.MeshBasicMaterial | null = null;
function getHangarInsigniaMat(): THREE.MeshBasicMaterial {
  if (cachedHangarInsigniaMat) return cachedHangarInsigniaMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;

    ctx.clearRect(0, 0, 256, 128);

    // Blue circle
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(128, 64, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // White horizontal wings
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(15, 52, 70, 24);
    ctx.fillRect(171, 52, 70, 24);

    // Red center stripe
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(15, 60, 70, 8);
    ctx.fillRect(171, 60, 70, 8);

    // Five-pointed white star
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const x = 128 + 36 * Math.cos(a);
      const y = 64 + 36 * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedHangarInsigniaMat = new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.15});
  }
  return cachedHangarInsigniaMat || new THREE.MeshBasicMaterial({color: '#1e3a8a'});
}

// ---------------------------------------------------------------------
// 10. THEATRICAL ACOUSTIC DRAPERY TEXTURE (Scene 1: story_man)
// ---------------------------------------------------------------------
let cachedAcousticDrapeMat: THREE.MeshBasicMaterial | null = null;
function getAcousticDrapeMat(): THREE.MeshBasicMaterial {
  if (cachedAcousticDrapeMat) return cachedAcousticDrapeMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Deep theatrical charcoal velvet backdrop
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, 512, 512);

    // Vertical velvety drape folds with rich shadows and satin highlights
    for (let x = 0; x < 512; x += 32) {
      const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(0.3, '#1c1917');
      grad.addColorStop(0.5, '#292524');
      grad.addColorStop(0.7, '#1c1917');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 32, 512);

      // Dark plum fold seam
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedAcousticDrapeMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedAcousticDrapeMat || new THREE.MeshBasicMaterial({color: '#18181b'});
}

// ---------------------------------------------------------------------
// 11. POLISHED MAHOGANY STAGE FLOOR TEXTURE (Scene 1: story_man)
// ---------------------------------------------------------------------
let cachedMahoganyFloorMat: THREE.MeshBasicMaterial | null = null;
function getMahoganyFloorMat(): THREE.MeshBasicMaterial {
  if (cachedMahoganyFloorMat) return cachedMahoganyFloorMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Warm deep mahogany base
    ctx.fillStyle = '#291408';
    ctx.fillRect(0, 0, 512, 512);

    // Horizontal polished floorboard planks
    for (let y = 0; y < 512; y += 48) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 48);
      grad.addColorStop(0, '#3f1d0b');
      grad.addColorStop(0.4, '#451a03');
      grad.addColorStop(0.8, '#582106');
      grad.addColorStop(1, '#331507');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 512, 48);

      // Fine wood grain lines
      ctx.strokeStyle = '#270e04';
      ctx.lineWidth = 1;
      for (let g = y + 8; g < y + 48; g += 12) {
        ctx.beginPath();
        ctx.moveTo(0, g + Math.sin(g) * 3);
        ctx.bezierCurveTo(150, g - 2, 350, g + 4, 512, g);
        ctx.stroke();
      }

      // Dark plum plank border seam
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();

      // Staggered vertical plank joints
      const stagger = (y / 48) % 2 === 0 ? 180 : 360;
      ctx.beginPath();
      ctx.moveTo(stagger, y);
      ctx.lineTo(stagger, y + 48);
      ctx.stroke();

      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(stagger - 12, y + 8, 2, 0, Math.PI * 2);
      ctx.arc(stagger + 12, y + 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedMahoganyFloorMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedMahoganyFloorMat || new THREE.MeshBasicMaterial({color: '#451a03'});
}

// ---------------------------------------------------------------------
// 12. BARRACKS WAXED PINE FLOORING (Scenes 2, 3, 4, 5)
// ---------------------------------------------------------------------
let cachedBarracksFloorMat: THREE.MeshBasicMaterial | null = null;
function getBarracksFloorMat(): THREE.MeshBasicMaterial {
  if (cachedBarracksFloorMat) return cachedBarracksFloorMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Golden honey-pine base
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 40) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 40);
      grad.addColorStop(0, '#d97706');
      grad.addColorStop(0.5, '#b45309');
      grad.addColorStop(1, '#92400e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 512, 40);

      // Plank seam
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedBarracksFloorMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedBarracksFloorMat || new THREE.MeshBasicMaterial({color: '#b45309'});
}

// ---------------------------------------------------------------------
// 13. BARRACKS WALL WITH ARCHED SUNLIT WINDOWS (Scenes 2, 3, 4, 5)
// ---------------------------------------------------------------------
let cachedBarracksWallMat: THREE.MeshBasicMaterial | null = null;
function getBarracksWallMat(): THREE.MeshBasicMaterial {
  if (cachedBarracksWallMat) return cachedBarracksWallMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Upper warm cream wall
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 512, 360);

    // Lower olive wainscoting
    ctx.fillStyle = '#365314';
    ctx.fillRect(0, 360, 512, 152);

    // Dark walnut chair rail moulding
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 350, 512, 16);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 354, 512, 8);

    // Arched military barracks window in center
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(170, 40, 172, 260);
    // Sky / sunlight glow inside window
    const winG = ctx.createLinearGradient(176, 46, 176, 294);
    winG.addColorStop(0, '#38bdf8');
    winG.addColorStop(0.6, '#bae6fd');
    winG.addColorStop(1, '#fef08a');
    ctx.fillStyle = winG;
    ctx.fillRect(176, 46, 160, 248);

    // Window muntin grid with dark plum ink
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(253, 46, 6, 248);
    ctx.fillRect(176, 110, 160, 5);
    ctx.fillRect(176, 175, 160, 5);
    ctx.fillRect(176, 240, 160, 5);

    // Sunlight streaming rays across wall
    ctx.fillStyle = 'rgba(254, 240, 138, 0.18)';
    ctx.beginPath();
    ctx.moveTo(176, 46);
    ctx.lineTo(40, 512);
    ctx.lineTo(240, 512);
    ctx.lineTo(336, 46);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedBarracksWallMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedBarracksWallMat || new THREE.MeshBasicMaterial({color: '#365314'});
}

// ---------------------------------------------------------------------
// 14. CARPENTER TOOL PEGBOARD WALL (Scene 6B: Orlando Woodshop)
// ---------------------------------------------------------------------
let cachedWoodshopPegboardMat: THREE.MeshBasicMaterial | null = null;
function getWoodshopPegboardMat(): THREE.MeshBasicMaterial {
  if (cachedWoodshopPegboardMat) return cachedWoodshopPegboardMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Warm tan perforated pegboard
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(0, 0, 512, 512);

    // Pegboard hole grid
    ctx.fillStyle = '#8d5b4c';
    for (let x = 16; x < 512; x += 24) {
      for (let y = 16; y < 512; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tools on pegboard:
    // 1. Handsaw
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(80, 80);
    ctx.lineTo(130, 80);
    ctx.lineTo(110, 320);
    ctx.lineTo(80, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.fillRect(75, 60, 60, 30);

    // 2. Claw hammer
    ctx.fillStyle = '#92400e';
    ctx.fillRect(240, 90, 16, 200);
    ctx.fillStyle = '#334155';
    ctx.fillRect(215, 75, 65, 30);

    // 3. Carpenter's try-square
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(350, 90);
    ctx.lineTo(350, 260);
    ctx.lineTo(460, 260);
    ctx.stroke();

    // 4. Shelf with wooden chisels
    ctx.fillStyle = '#78350f';
    ctx.fillRect(60, 380, 392, 16);
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 380, 392, 16);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedWoodshopPegboardMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedWoodshopPegboardMat || new THREE.MeshBasicMaterial({color: '#713f12'});
}

// ---------------------------------------------------------------------
// 15. ALASKAN MOUNTAIN WILDERNESS PANORAMA (Scene 14: alaska_snow)
// ---------------------------------------------------------------------
let cachedAlaskanPanoramaMat: THREE.MeshBasicMaterial | null = null;
function getAlaskanPanoramaMat(): THREE.MeshBasicMaterial {
  if (cachedAlaskanPanoramaMat) return cachedAlaskanPanoramaMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Soft subarctic morning sky gradient
    const skyG = ctx.createLinearGradient(0, 0, 0, 360);
    skyG.addColorStop(0, '#38bdf8');
    skyG.addColorStop(0.5, '#bae6fd');
    skyG.addColorStop(0.85, '#fef08a');
    skyG.addColorStop(1, '#fed7aa');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, 1024, 512);

    // Distant mountain ridge (subtle lavender)
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(180, 140);
    ctx.lineTo(380, 260);
    ctx.lineTo(560, 90);
    ctx.lineTo(760, 230);
    ctx.lineTo(920, 120);
    ctx.lineTo(1024, 250);
    ctx.lineTo(1024, 512);
    ctx.lineTo(0, 512);
    ctx.closePath();
    ctx.fill();

    // Midground craggy mountain peaks with dark rock & snow slopes
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(160, 180);
    ctx.lineTo(290, 290);
    ctx.lineTo(480, 130);
    ctx.lineTo(650, 310);
    ctx.lineTo(840, 160);
    ctx.lineTo(1024, 320);
    ctx.lineTo(1024, 512);
    ctx.lineTo(0, 512);
    ctx.closePath();
    ctx.fill();

    // Snow caps & highlights on peaks
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(160, 180);
    ctx.lineTo(210, 240);
    ctx.lineTo(160, 230);
    ctx.lineTo(120, 250);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(480, 130);
    ctx.lineTo(540, 220);
    ctx.lineTo(470, 210);
    ctx.lineTo(430, 240);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(840, 160);
    ctx.lineTo(900, 240);
    ctx.lineTo(840, 220);
    ctx.lineTo(790, 250);
    ctx.closePath();
    ctx.fill();

    // Pine tree silhouettes along foothills
    ctx.fillStyle = '#0f3a24';
    for (let x = 0; x < 1024; x += 14) {
      const ph = 40 + Math.sin(x * 0.05) * 15;
      ctx.beginPath();
      ctx.moveTo(x, 420);
      ctx.lineTo(x + 7, 420 - ph);
      ctx.lineTo(x + 14, 420);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedAlaskanPanoramaMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedAlaskanPanoramaMat || new THREE.MeshBasicMaterial({color: '#38bdf8'});
}

// ---------------------------------------------------------------------
// 16. CHECKERED BARBERSHOP TILE FLOOR (Scene 26: perm_haircut)
// ---------------------------------------------------------------------
let cachedCheckeredTileMat: THREE.MeshBasicMaterial | null = null;
function getCheckeredTileMat(): THREE.MeshBasicMaterial {
  if (cachedCheckeredTileMat) return cachedCheckeredTileMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const tileSize = 64;
    for (let y = 0; y < 512; y += tileSize) {
      for (let x = 0; x < 512; x += tileSize) {
        const isBlack = (Math.floor(x / tileSize) + Math.floor(y / tileSize)) % 2 === 0;
        ctx.fillStyle = isBlack ? '#1e293b' : '#f8fafc';
        ctx.fillRect(x, y, tileSize, tileSize);
        // Grout line
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, tileSize, tileSize);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    cachedCheckeredTileMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedCheckeredTileMat || new THREE.MeshBasicMaterial({color: '#0f172a'});
}

// ---------------------------------------------------------------------
// 17. BARBERSHOP VANITY WALL & MIRROR (Scene 26: perm_haircut)
// ---------------------------------------------------------------------
let cachedBarbershopVanityMat: THREE.MeshBasicMaterial | null = null;
function getBarbershopVanityMat(): THREE.MeshBasicMaterial {
  if (cachedBarbershopVanityMat) return cachedBarbershopVanityMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Soft retro mint/cream wall background
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect(0, 0, 1024, 512);

    // Dark walnut wainscoting bottom
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 360, 1024, 152);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 350, 1024, 14);

    // Large Vanity Mirror in center (centered around x = 512, y = 180)
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(280, 24, 464, 326);
    // Mirror glass with soft blue sheen and reflection bevel
    const mirG = ctx.createLinearGradient(290, 30, 730, 340);
    mirG.addColorStop(0, '#e0f2fe');
    mirG.addColorStop(0.4, '#bae6fd');
    mirG.addColorStop(0.6, '#7dd3fc');
    mirG.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = mirG;
    ctx.fillRect(290, 34, 444, 306);

    // Glowing round Hollywood vanity bulb border around mirror
    for (let x = 305; x <= 720; x += 46) {
      // Top & bottom rows
      [34, 340].forEach((by) => {
        ctx.beginPath();
        ctx.arc(x, by, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }
    for (let y = 60; y <= 320; y += 42) {
      // Left and right columns
      [290, 734].forEach((bx) => {
        ctx.beginPath();
        ctx.arc(bx, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }

    // Shelf with colorful hair tonic bottles and barber combs below mirror
    ctx.fillStyle = '#92400e';
    ctx.fillRect(260, 340, 504, 20);

    // Green tonic bottle
    ctx.fillStyle = '#10b981';
    ctx.fillRect(320, 290, 28, 48);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(326, 280, 16, 10);

    // Amber tonic bottle
    ctx.fillStyle = '#d97706';
    ctx.fillRect(360, 285, 30, 53);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(368, 276, 14, 9);

    // Blue barbicide jar with combs
    ctx.fillStyle = 'rgba(14, 165, 233, 0.85)';
    ctx.fillRect(630, 275, 42, 63);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(626, 267, 50, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(642, 250, 4, 28);
    ctx.fillRect(652, 245, 5, 34);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedBarbershopVanityMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedBarbershopVanityMat || new THREE.MeshBasicMaterial({color: '#ccfbf1'});
}

// ---------------------------------------------------------------------
// 18. ART TEACHING STUDIO BLACKBOARD (Scene 23-25: began_teaching)
// ---------------------------------------------------------------------
let cachedTeachingStudioBoardMat: THREE.MeshBasicMaterial | null = null;
function getTeachingStudioBoardMat(): THREE.MeshBasicMaterial {
  if (cachedTeachingStudioBoardMat) return cachedTeachingStudioBoardMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Warm sunlit studio wall behind board
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 512, 512);

    // Heavy dark oak chalkboard frame
    ctx.fillStyle = '#451a03';
    ctx.fillRect(32, 40, 448, 432);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(44, 52, 424, 408);

    // Chalk tray
    ctx.fillStyle = '#78350f';
    ctx.fillRect(28, 460, 456, 16);
    // Pieces of chalk in tray
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(60, 454, 20, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(90, 454, 18, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(120, 454, 22, 6);

    // Hand-drawn chalk illustrations & quotes
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NO MISTAKES...', 256, 120);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('ONLY HAPPY ACCIDENTS!', 256, 170);

    // Chalk diagram: Color blending wheel
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(150, 310, 60, 0, Math.PI * 2);
    ctx.stroke();

    // Primary/secondary color swatches on chalkboard
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(120, 270, 24, 24);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(156, 270, 24, 24);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(138, 304, 24, 24);

    // Mountain chalk sketch on board
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(270, 360);
    ctx.lineTo(330, 250);
    ctx.lineTo(370, 310);
    ctx.lineTo(410, 230);
    ctx.lineTo(450, 360);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedTeachingStudioBoardMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedTeachingStudioBoardMat || new THREE.MeshBasicMaterial({color: '#1e293b'});
}

// ---------------------------------------------------------------------
// 19. ALASKAN FRONTIER TRADING POST WALL (Scene 19-20: buying_them)
// ---------------------------------------------------------------------
let cachedAlaskanTradingPostMat: THREE.MeshBasicMaterial | null = null;
function getAlaskanTradingPostMat(): THREE.MeshBasicMaterial {
  if (cachedAlaskanTradingPostMat) return cachedAlaskanTradingPostMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Warm horizontal cedar log planking
    for (let y = 0; y < 512; y += 48) {
      const g = ctx.createLinearGradient(0, y, 0, y + 48);
      g.addColorStop(0, '#78350f');
      g.addColorStop(0.5, '#92400e');
      g.addColorStop(1, '#451a03');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, 1024, 48);
      // Chinking white/grey mortar line
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, y + 44, 1024, 4);
    }

    // Wooden shop sign: "ALASKA GOLD RUSH TRADING POST"
    ctx.fillStyle = '#292524';
    ctx.fillRect(180, 24, 664, 66);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.strokeRect(186, 28, 652, 58);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 24px serif';
    ctx.textAlign = 'center';
    ctx.fillText('ALASKA GOLD RUSH TRADING POST', 512, 66);

    // Display wall shelves with golden pans & landscape paintings
    ctx.fillStyle = '#451a03';
    ctx.fillRect(120, 200, 784, 18);
    ctx.fillRect(120, 340, 784, 18);

    // Gold pans on top shelf
    for (let px = 200; px <= 820; px += 150) {
      ctx.beginPath();
      ctx.arc(px, 155, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#ca8a04';
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Painted mountain scene inside pan
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, 155, 30, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(px - 28, 155);
      ctx.lineTo(px, 136);
      ctx.lineTo(px + 28, 155);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px - 8, 142);
      ctx.lineTo(px, 136);
      ctx.lineTo(px + 8, 142);
      ctx.closePath();
      ctx.fill();
    }

    // Small framed landscape paintings on bottom shelf
    for (let px = 230; px <= 780; px += 180) {
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(px - 44, 255, 88, 75);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px - 38, 261, 76, 63);
      // Tiny mountain
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(px - 35, 324);
      ctx.lineTo(px, 280);
      ctx.lineTo(px + 35, 324);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px - 8, 290);
      ctx.lineTo(px, 280);
      ctx.lineTo(px + 8, 290);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedAlaskanTradingPostMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedAlaskanTradingPostMat || new THREE.MeshBasicMaterial({color: '#78350f'});
}

// ---------------------------------------------------------------------
// 20. MILITARY COMMAND OFFICE CITATIONS WALL (Scene 9-12: demanded_discipline)
// ---------------------------------------------------------------------
let cachedMilitaryCommandWallMat: THREE.MeshBasicMaterial | null = null;
function getMilitaryCommandWallMat(): THREE.MeshBasicMaterial {
  if (cachedMilitaryCommandWallMat) return cachedMilitaryCommandWallMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Cream executive wall
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 512);

    // Deep walnut wainscoting lower third
    const wg = ctx.createLinearGradient(0, 320, 0, 512);
    wg.addColorStop(0, '#312e81');
    wg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 320, 512, 192);

    // Heavy walnut chair rail moulding
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 310, 512, 14);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, 307, 512, 3);

    // Framed Military Commendation Certificate #1
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(40, 50, 190, 230);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(48, 58, 174, 214);
    // Eagle crest & gold seal
    ctx.beginPath();
    ctx.arc(135, 105, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#d97706';
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 12px serif';
    ctx.textAlign = 'center';
    ctx.fillText('UNITED STATES', 135, 150);
    ctx.fillText('AIR FORCE', 135, 168);
    ctx.fillStyle = '#475569';
    ctx.font = 'italic 10px serif';
    ctx.fillText('Distinguished Service', 135, 195);
    ctx.fillText('Master Sergeant', 135, 215);

    // Framed Award Plaque #2 with service ribbons
    ctx.fillStyle = '#451a03';
    ctx.fillRect(280, 70, 190, 200);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(288, 78, 174, 184);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COMMAND LEADERSHIP', 375, 115);

    // Ribbon bar rack
    const rColors = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04', '#9333ea', '#0284c7'];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = rColors[(row * 3 + col) % rColors.length];
        ctx.fillRect(320 + col * 36, 140 + row * 20, 32, 14);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1;
        ctx.strokeRect(320 + col * 36, 140 + row * 20, 32, 14);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cachedMilitaryCommandWallMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedMilitaryCommandWallMat || new THREE.MeshBasicMaterial({color: '#f8fafc'});
}

// ---------------------------------------------------------------------
// 21. ACOUSTIC SOUND BAFFLE STUDIO MAT (Scene 27-29: public_tv)
// ---------------------------------------------------------------------
let cachedStudioSoundBaffleMat: THREE.MeshBasicMaterial | null = null;
function getStudioSoundBaffleMat(): THREE.MeshBasicMaterial {
  if (cachedStudioSoundBaffleMat) return cachedStudioSoundBaffleMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Dark charcoal studio wall
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 512);

    // Acoustic pyramid foam pattern
    const sz = 32;
    for (let y = 0; y < 512; y += sz) {
      for (let x = 0; x < 512; x += sz) {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + sz / 2, y + sz / 2);
        ctx.lineTo(x, y + sz);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + sz, y);
        ctx.lineTo(x + sz / 2, y + sz / 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.moveTo(x + sz, y);
        ctx.lineTo(x + sz, y + sz);
        ctx.lineTo(x + sz / 2, y + sz / 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#05070a';
        ctx.beginPath();
        ctx.moveTo(x, y + sz);
        ctx.lineTo(x + sz / 2, y + sz / 2);
        ctx.lineTo(x + sz, y + sz);
        ctx.closePath();
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    cachedStudioSoundBaffleMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedStudioSoundBaffleMat || new THREE.MeshBasicMaterial({color: '#0f172a'});
}

// ---------------------------------------------------------------------
// 22. MEMORIAL GALLERY HERRINGBONE PARQUET (Scene 33: died_1995)
// ---------------------------------------------------------------------
let cachedGalleryParquetMat: THREE.MeshBasicMaterial | null = null;
function getGalleryParquetMat(): THREE.MeshBasicMaterial {
  if (cachedGalleryParquetMat) return cachedGalleryParquetMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Polished museum dark walnut herringbone
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, 512, 512);

    const pw = 48;
    const ph = 96;
    for (let y = 0; y < 512; y += ph) {
      for (let x = 0; x < 512; x += pw * 2) {
        const hg = ctx.createLinearGradient(x, y, x + pw, y + ph);
        hg.addColorStop(0, '#292524');
        hg.addColorStop(0.5, '#44403c');
        hg.addColorStop(1, '#1c1917');
        ctx.fillStyle = hg;
        ctx.fillRect(x, y, pw, ph);

        const vg = ctx.createLinearGradient(x + pw, y, x + pw * 2, y + ph);
        vg.addColorStop(0, '#3f3f46');
        vg.addColorStop(0.5, '#27272a');
        vg.addColorStop(1, '#18181b');
        ctx.fillStyle = vg;
        ctx.fillRect(x + pw, y, pw, ph);

        ctx.strokeStyle = '#0c0a09';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, pw, ph);
        ctx.strokeRect(x + pw, y, pw, ph);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    cachedGalleryParquetMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedGalleryParquetMat || new THREE.MeshBasicMaterial({color: '#1c1917'});
}

// =====================================================================
// COMPONENT 1: STUDIO EASEL WITH DYNAMIC WET-ON-WET CANVAS
// =====================================================================
export const StudioEasel: React.FC<{
  p: [number, number, number];
  ry?: number;
  step?: number;
  canvasMat?: THREE.Material;
}> = ({p, ry = 0, step = 7, canvasMat}) => {
  const mat = canvasMat || getMountainCanvasStepMat(step);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* Front legs with dark plum ink outlines */}
      <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} position={[-0.30, 0.78, 0.08]} rotation={[-0.08, 0, 0.12]} scale={[0.042, 1.62, 0.042]} />
      <mesh geometry={UNIT_CYL} material={EASEL_WOOD_MAT} position={[-0.30, 0.78, 0.08]} rotation={[-0.08, 0, 0.12]} scale={[0.034, 1.6, 0.034]} />

      <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} position={[0.30, 0.78, 0.08]} rotation={[-0.08, 0, -0.12]} scale={[0.042, 1.62, 0.042]} />
      <mesh geometry={UNIT_CYL} material={EASEL_WOOD_MAT} position={[0.30, 0.78, 0.08]} rotation={[-0.08, 0, -0.12]} scale={[0.034, 1.6, 0.034]} />

      {/* Rear brace leg points BACKWARDS to -Z */}
      <mesh geometry={UNIT_CYL} material={EASEL_WOOD_MAT} position={[0.0, 0.76, -0.34]} rotation={[0.26, 0, 0]} scale={[0.03, 1.55, 0.03]} />

      {/* Horizontal canvas shelf placed at comfortable waist height */}
      <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0.0, 0.62, 0.08]} scale={[0.76, 0.065, 0.13]} />
      <mesh geometry={UNIT_BOX} material={EASEL_WOOD_MAT} position={[0.0, 0.62, 0.08]} scale={[0.72, 0.05, 0.11]} />

      {/* Central spine mast */}
      <mesh geometry={UNIT_BOX} material={EASEL_WOOD_MAT} position={[0.0, 0.98, 0.04]} scale={[0.05, 1.45, 0.04]} />

      {/* Canvas board facing camera (positioned low enough so character face & eyes remain 100% visible!) */}
      <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0.0, 0.88, 0.085]} rotation={[0.06, 0, 0]} scale={[0.66, 0.48, 0.032]} />
      <mesh geometry={UNIT_BOX} material={mat} position={[0.0, 0.88, 0.09]} rotation={[0.06, 0, 0]} scale={[0.64, 0.46, 0.024]} />

      {/* Contact shadow */}
      <mesh geometry={UNIT_PLANE} material={CONTACT_SHADOW_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.005, -0.1]} scale={[0.85, 0.75, 1]} />
    </group>
  );
};

// =====================================================================
// COMPONENT 2: ILLUSTRATED VINTAGE BROADCAST CAMERA (WIPB Style)
// =====================================================================
export const BroadcastStudioCamera: React.FC<{
  p: [number, number, number];
  ry?: number;
  tallyOn?: boolean;
}> = ({p, ry = 0, tallyOn = true}) => {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* 3-Caster Spider Rolling Base */}
      <mesh geometry={UNIT_CYL} material={CAMERA_PEDESTAL_MAT} position={[0, 0.04, 0]} scale={[0.75, 0.06, 0.75]} />
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, idx) => (
        <group key={idx} position={[Math.cos(angle) * 0.38, 0.03, Math.sin(angle) * 0.38]}>
          <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} scale={[0.08, 0.06, 0.08]} />
        </group>
      ))}

      {/* Circular Steering Wheel Ring */}
      <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[0, 0.52, 0]} scale={[0.65, 0.035, 0.65]} />

      {/* Heavy Pneumatic Pedestal Column */}
      <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} position={[0, 0.65, 0]} scale={[0.26, 1.22, 0.26]} />
      <mesh geometry={UNIT_CYL} material={CAMERA_PEDESTAL_MAT} position={[0, 0.65, 0]} scale={[0.22, 1.2, 0.22]} />

      {/* Camera Body Chassis with Plum Outline & WIPB Decal */}
      <group position={[0, 1.34, 0]}>
        <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[0.40, 0.38, 0.62]} />
        <mesh geometry={UNIT_BOX} material={CAMERA_BODY_MAT} scale={[0.36, 0.34, 0.58]} />

        {/* Side WIPB station decal */}
        <mesh geometry={UNIT_PLANE} material={getStationDecalMat()} position={[-0.185, 0.02, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.38, 0.20, 1]} />
        <mesh geometry={UNIT_PLANE} material={getStationDecalMat()} position={[0.185, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.38, 0.20, 1]} />

        {/* Broadcast Zoom Lens Barrel pointing toward -Z */}
        <group position={[0, 0, -0.42]}>
          <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} rotation={[Math.PI / 2, 0, 0]} scale={[0.22, 0.28, 0.22]} />
          <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[0.23, 0.04, 0.23]} />
          {/* Rectangular Matte Sun Hood */}
          <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0, 0, -0.22]} scale={[0.28, 0.24, 0.14]} />
          <mesh geometry={UNIT_BOX} material={STUDIO_BLACK_MAT} position={[0, 0, -0.22]} scale={[0.25, 0.21, 0.13]} />
          {/* Cyan optical glass reflection inside hood */}
          <mesh geometry={UNIT_PLANE} material={LENS_GLASS_MAT} position={[0, 0, -0.16]} scale={[0.18, 0.16, 1]} />
        </group>

        {/* CRT Electronic Viewfinder on Top */}
        <group position={[0.08, 0.28, 0.08]} rotation={[-0.12, 0, 0]}>
          <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[0.18, 0.18, 0.26]} />
          <mesh geometry={UNIT_BOX} material={CAMERA_PEDESTAL_MAT} scale={[0.15, 0.15, 0.24]} />
          {/* Eyepiece hood at back (+Z) */}
          <mesh geometry={UNIT_CONE} material={STUDIO_BLACK_MAT} position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} scale={[0.10, 0.08, 0.10]} />
        </group>

        {/* Glowing Red 'ON AIR' Tally Light Dome */}
        {tallyOn && (
          <group position={[0, 0.26, -0.22]}>
            <mesh geometry={UNIT_CYL} material={CAMERA_PEDESTAL_MAT} scale={[0.08, 0.04, 0.08]} />
            <mesh geometry={UNIT_SPHERE} material={RED_BEACON_MAT} position={[0, 0.05, 0]} scale={[0.07, 0.09, 0.07]} />
          </group>
        )}

        {/* Dual Pan Handles at back (+Z) */}
        <group position={[-0.14, -0.06, 0.32]} rotation={[0.4, -0.15, 0]}>
          <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} scale={[0.02, 0.35, 0.02]} />
          <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} position={[0, 0.14, 0]} scale={[0.035, 0.12, 0.035]} />
        </group>
        <group position={[0.14, -0.06, 0.32]} rotation={[0.4, 0.15, 0]}>
          <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} scale={[0.02, 0.35, 0.02]} />
          <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} position={[0, 0.14, 0]} scale={[0.035, 0.12, 0.035]} />
        </group>
      </group>

      {/* Coiled Floor Cable trailing onto the stage floor */}
      <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} position={[0.12, 0.015, 0.45]} scale={[0.14, 0.025, 0.14]} />
      {/* Contact shadow */}
      <mesh geometry={UNIT_PLANE} material={CONTACT_SHADOW_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.85, 0.85, 1]} />
    </group>
  );
};

// =====================================================================
// COMPONENT 3: COZY CRIMSON TUFTED ARMCHAIR (Scene 30: feel_calm)
// =====================================================================
export const CozyArmchair: React.FC<{p: [number, number, number]}> = ({p}) => {
  return (
    <group position={p}>
      {/* 4 Turned Dark Walnut Carved Legs with Brass Casters */}
      {[[-0.30, -0.24], [0.30, -0.24], [-0.30, 0.24], [0.30, 0.24]].map(([x, z], idx) => (
        <group key={idx} position={[x, 0.10, z]}>
          <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} scale={[0.045, 0.20, 0.045]} />
          <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, -0.08, 0]} scale={[0.05, 0.04, 0.05]} />
        </group>
      ))}

      {/* Plump Crimson Velvet Seat Cushion (Low enough for Grandma to sit naturally!) */}
      <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0, 0.26, 0]} scale={[0.74, 0.18, 0.66]} />
      <mesh geometry={UNIT_BOX} material={SOFA_CRIMSON_MAT} position={[0, 0.26, 0]} scale={[0.70, 0.16, 0.62]} />

      {/* Tufted Diamond Backrest rising behind her */}
      <group position={[0, 0.66, -0.26]}>
        <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[0.74, 0.66, 0.18]} />
        <mesh geometry={UNIT_BOX} material={SOFA_CRIMSON_MAT} scale={[0.70, 0.62, 0.15]} />
        {/* Tufted texture panel */}
        <mesh geometry={UNIT_PLANE} material={getTuftedVelvetMat()} position={[0, 0, 0.08]} scale={[0.66, 0.58, 1]} />
      </group>

      {/* Left Rolled Armrest with Plum Outline */}
      <group position={[-0.38, 0.44, 0]}>
        <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} rotation={[Math.PI / 2, 0, 0]} scale={[0.15, 0.62, 0.15]} />
        <mesh geometry={UNIT_CYL} material={SOFA_CRIMSON_MAT} rotation={[Math.PI / 2, 0, 0]} scale={[0.13, 0.60, 0.13]} />
        {/* Front scroll cap */}
        <mesh geometry={UNIT_SPHERE} material={BRASS_SHINE_MAT} position={[0, 0, 0.31]} scale={[0.05, 0.05, 0.05]} />
      </group>

      {/* Right Rolled Armrest with Plum Outline */}
      <group position={[0.38, 0.44, 0]}>
        <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} rotation={[Math.PI / 2, 0, 0]} scale={[0.15, 0.62, 0.15]} />
        <mesh geometry={UNIT_CYL} material={SOFA_CRIMSON_MAT} rotation={[Math.PI / 2, 0, 0]} scale={[0.13, 0.60, 0.13]} />
        {/* Front scroll cap */}
        <mesh geometry={UNIT_SPHERE} material={BRASS_SHINE_MAT} position={[0, 0, 0.31]} scale={[0.05, 0.05, 0.05]} />
      </group>

      {/* Contact shadow */}
      <mesh geometry={UNIT_PLANE} material={CONTACT_SHADOW_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.95, 0.85, 1]} />
    </group>
  );
};

// =====================================================================
// COMPONENT 4: VINTAGE FLUTED BRASS FLOOR LAMP (Scene 30: feel_calm)
// =====================================================================
export const VintageBrassFloorLamp: React.FC<{p: [number, number, number]}> = ({p}) => {
  return (
    <group position={p}>
      {/* Weighted Brass Disc Base with Ink Outline */}
      <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} position={[0, 0.02, 0]} scale={[0.42, 0.045, 0.42]} />
      <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.025, 0]} scale={[0.38, 0.04, 0.38]} />

      {/* Fluted Polished Brass Pole with Decorative Turned Knobs */}
      <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.85, 0]} scale={[0.035, 1.65, 0.035]} />
      <mesh geometry={UNIT_SPHERE} material={BRASS_SHINE_MAT} position={[0, 0.45, 0]} scale={[0.07, 0.07, 0.07]} />
      <mesh geometry={UNIT_SPHERE} material={BRASS_SHINE_MAT} position={[0, 0.95, 0]} scale={[0.07, 0.07, 0.07]} />
      <mesh geometry={UNIT_SPHERE} material={BRASS_SHINE_MAT} position={[0, 1.45, 0]} scale={[0.07, 0.07, 0.07]} />

      {/* Pleated Bell Lampshade in Cream with Scalloped Edge & Gold Fringe */}
      <group position={[0, 1.68, 0]}>
        {/* Dark plum rim band on top */}
        <mesh geometry={UNIT_CYL} material={INK_OUTLINE_MAT} position={[0, 0.16, 0]} scale={[0.22, 0.025, 0.22]} />
        {/* Bell shade body with ink outline (upright cone: narrow top, wide bottom) */}
        <mesh geometry={UNIT_CONE} material={INK_OUTLINE_MAT} position={[0, 0, 0]} scale={[0.48, 0.35, 0.48]} />
        <mesh geometry={UNIT_CONE} material={LAMPSHADE_CREAM_MAT} position={[0, 0, 0]} scale={[0.46, 0.34, 0.46]} />
        {/* Scalloped hem with gold fringe tassels */}
        <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, -0.17, 0]} scale={[0.48, 0.03, 0.48]} />
        {/* Brass finial on top */}
        <mesh geometry={UNIT_CONE} material={BRASS_SHINE_MAT} position={[0, 0.21, 0]} scale={[0.04, 0.08, 0.04]} />
      </group>

      {/* Warm Golden Light Pool on Floor & Rug */}
      <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.15]} scale={[1.9, 1.9, 1]} />
    </group>
  );
};

// =====================================================================
// COMPONENT 5: RETRO 1980s TV CONSOLE (Scene 30: feel_calm)
// =====================================================================
export const RetroTVConsole: React.FC<{p: [number, number, number]; step?: number}> = ({p, step = 7}) => {
  return (
    <group position={p}>
      {/* Dark Walnut Wooden Cabinet with Plum Outlines */}
      <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0, 0.54, 0]} scale={[0.66, 1.04, 0.48]} />
      <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 0.54, 0]} scale={[0.62, 1.0, 0.44]} />

      {/* Upper CRT Screen Housing */}
      <mesh geometry={UNIT_BOX} material={STUDIO_BLACK_MAT} position={[0, 0.74, 0.18]} scale={[0.54, 0.42, 0.10]} />
      {/* Screen displaying Bob Ross's Joy of Painting */}
      <mesh geometry={UNIT_PLANE} material={getMountainCanvasStepMat(step)} position={[0, 0.74, 0.235]} scale={[0.48, 0.36, 1]} />

      {/* Lower Speaker Grille & Tuning Dials */}
      <group position={[0, 0.28, 0.22]}>
        {/* Speaker horizontal slats */}
        <mesh geometry={UNIT_BOX} material={WALNUT_WALL_MAT} position={[-0.10, 0, 0]} scale={[0.32, 0.28, 0.02]} />
        {/* VHF & UHF Channel Rotary Dials */}
        <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0.16, 0.06, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[0.045, 0.025, 0.045]} />
        <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0.16, -0.06, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[0.045, 0.025, 0.045]} />
      </group>

      {/* Top Chrome Rabbit-Ear Antenna V-Shape */}
      <group position={[0, 1.05, 0]}>
        <mesh geometry={UNIT_SPHERE} material={METAL_CHROME_MAT} scale={[0.04, 0.04, 0.04]} />
        <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[-0.14, 0.18, 0]} rotation={[0, 0, 0.45]} scale={[0.012, 0.42, 0.012]} />
        <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[0.14, 0.18, 0]} rotation={[0, 0, -0.45]} scale={[0.012, 0.42, 0.012]} />
      </group>

      {/* Contact shadow */}
      <mesh geometry={UNIT_PLANE} material={CONTACT_SHADOW_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.85, 0.75, 1]} />
    </group>
  );
};

// =====================================================================
// COMPONENT 6: EVERGREEN PINE TREE & LOG CABIN
// =====================================================================
const PineTree: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={[s, s, s]}>
    <mesh geometry={UNIT_CYL} material={PINE_TRUNK_MAT} position={[0, 0.6, 0]} scale={[0.09, 1.2, 0.09]} />
    <mesh geometry={UNIT_CONE} material={PINE_NEEDLE_MAT} position={[0, 1.25, 0]} scale={[0.75, 0.95, 0.75]} />
    <mesh geometry={UNIT_CONE} material={PINE_NEEDLE_MAT} position={[0, 1.85, 0]} scale={[0.62, 0.88, 0.62]} />
    <mesh geometry={UNIT_CONE} material={PINE_NEEDLE_SNOW_MAT} position={[0, 2.42, 0]} scale={[0.48, 0.82, 0.48]} />
    <mesh geometry={UNIT_PLANE} material={CONTACT_SHADOW_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[1.1, 1.1, 1]} />
  </group>
);

const HappyCloud: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={[s, s, s]}>
    <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[0, 0, 0]} scale={[0.9, 0.55, 0.6]} />
    <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[-0.6, -0.05, 0]} scale={[0.65, 0.42, 0.45]} />
    <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[0.55, -0.04, 0]} scale={[0.7, 0.45, 0.5]} />
    <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[0.2, 0.22, 0]} scale={[0.55, 0.45, 0.45]} />
  </group>
);

const LogCabin: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={[s, s, s]}>
    <mesh geometry={UNIT_BOX} material={TIMBER_WALL_MAT} position={[0, 0.9, 0]} scale={[1.8, 1.8, 1.8]} />
    <mesh geometry={UNIT_CONE} material={SNOW_DRIFT_MAT} position={[0, 2.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[2.2, 1.2, 2.2]} />
    <mesh geometry={UNIT_BOX} material={MOUNTAIN_ROCK_MAT} position={[0.65, 2.2, -0.3]} scale={[0.32, 1.4, 0.32]} />
    <mesh geometry={UNIT_PLANE} material={WALL_CREAM_MAT} position={[0, 0.9, 0.91]} scale={[0.45, 0.45, 1]} />
    <mesh geometry={UNIT_PLANE} material={CONTACT_SHADOW_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[2.4, 2.4, 1]} />
  </group>
);

// =====================================================================
// COMPONENT 7: DAYTONA BEACH BOARDWALK SET (Scene 6 Take A: f336 - f432)
// =====================================================================
const DaytonaBeachSet: React.FC<{f: number}> = ({f}) => {
  const waveZ = Math.sin(f * 0.08) * 0.08;
  return (
    <group>
      {/* Florida Sunny Morning Sky Backdrop */}
      <mesh geometry={UNIT_PLANE} material={SKY_FLORIDA_MAT} position={[0, 4.0, 4.2]} scale={[24, 10, 1]} />

      {/* Warm Golden Sun Disc with Light Glow */}
      <group position={[1.8, 3.8, 4.6]}>
        <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} scale={[0.7, 0.7, 0.2]} />
        <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} scale={[1.8, 1.8, 1]} layers={NOINK} />
      </group>

      {/* Drifting cartoon clouds */}
      <HappyCloud p={[-1.2 + (f - 336) * 0.005, 4.3, 5.0]} s={0.75} />
      <HappyCloud p={[0.9 + (f - 336) * 0.004, 4.6, 5.2]} s={0.60} />

      {/* Pushed-back Turquoise Ocean (Z = 0.1, Y = -0.45 -- 3.2 meters behind Bob!) */}
      <mesh geometry={UNIT_PLANE} material={OCEAN_TURQUOISE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0.1]} scale={[32, 8.2, 1]} />
      {/* Dynamic white surf foam line along shore */}
      <mesh geometry={UNIT_PLANE} material={FOAM_WHITE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.43, 4.15 + waveZ]} scale={[26, 0.25, 1]} />

      {/* Lower Golden Sand Beach Plane (Y = -0.35, Z = 5.4) */}
      <mesh geometry={UNIT_PLANE} material={SAND_BEACH_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 5.4]} scale={[24, 2.5, 1]} />

      {/* Raised Wooden Boardwalk Deck where Bob walks at Z = 7.35, Y = 0.0 */}
      <mesh geometry={UNIT_PLANE} material={WOOD_OAK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 7.4]} scale={[22, 1.6, 1]} />
      {/* Boardwalk front edge fascia */}
      <OutlinedBox p={[0, -0.12, 6.6]} s={[22, 0.24, 0.08]} mat={WOOD_DARK_MAT} />

      {/* Boardwalk Guardrail along Z = 6.62 separating Bob from the beach below */}
      <group position={[0, 0, 6.62]}>
        {/* Top rail */}
        <OutlinedBox p={[0, 0.65, 0]} s={[22, 0.06, 0.08]} mat={WOOD_DARK_MAT} />
        {/* Mid rail */}
        <OutlinedBox p={[0, 0.32, 0]} s={[22, 0.04, 0.06]} mat={WOOD_DARK_MAT} />
        {/* Upright guardrail posts */}
        {[-2.4, -1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8, 2.4].map((px, i) => (
          <OutlinedBox key={i} p={[px, 0.32, 0]} s={[0.07, 0.68, 0.07]} mat={WOOD_DARK_MAT} />
        ))}
        {/* Vintage Daytona Beach 1942 Boardwalk Sign mounted to rail in view */}
        <group position={[0.0, 0.88, 0.02]}>
          <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.44, 0.38, 0.04]} />
          <mesh geometry={UNIT_PLANE} material={getDaytonaSignMat()} position={[0, 0, 0.025]} scale={[1.40, 0.34, 1]} />
        </group>
      </group>

      {/* Tropical Palm Trees framed on boardwalk edges */}
      <mesh geometry={UNIT_PLANE} material={getPalmMat()} position={[-1.25, 1.2, 6.8]} scale={[1.3, 2.1, 1]} layers={NOINK} />
      <mesh geometry={UNIT_PLANE} material={getPalmMat()} position={[1.35, 1.25, 6.8]} scale={[-1.3, 2.1, 1]} layers={NOINK} />

      {/* Vintage Cast Iron Streetlamp on boardwalk at X = 0.95 */}
      <group position={[0.95, 0, 7.0]}>
        <OutlinedCyl p={[0, 0.04, 0]} s={[0.16, 0.08, 0.16]} mat={STUDIO_BLACK_MAT} />
        <OutlinedCyl p={[0, 0.95, 0]} s={[0.04, 1.8, 0.04]} mat={STUDIO_BLACK_MAT} />
        <OutlinedBox p={[0, 1.88, 0]} s={[0.22, 0.28, 0.22]} mat={STUDIO_BLACK_MAT} />
        <mesh geometry={UNIT_BOX} material={SUN_GOLD_MAT} position={[0, 1.88, 0]} scale={[0.18, 0.22, 0.18]} />
        {/* Warm light pool on boardwalk */}
        <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.8, 0.8, 1]} layers={NOINK} />
      </group>

      {/* Boardwalk Park Bench at X = -0.92 */}
      <group position={[-0.92, 0, 7.05]}>
        <OutlinedBox p={[0, 0.22, 0]} s={[0.65, 0.05, 0.28]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[0, 0.45, -0.12]} s={[0.65, 0.35, 0.04]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[-0.28, 0.11, 0]} s={[0.05, 0.22, 0.26]} mat={STUDIO_BLACK_MAT} />
        <OutlinedBox p={[0.28, 0.11, 0]} s={[0.05, 0.22, 0.26]} mat={STUDIO_BLACK_MAT} />
        <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.8, 0.5, 1]} />
      </group>
    </group>
  );
};

// =====================================================================
// COMPONENT 7B: ORLANDO CARPENTER WOODSHOP SET (Scene 6 Take B: f433 - f486)
// =====================================================================
const OrlandoWoodshopSet: React.FC<{f: number}> = ({f}) => {
  return (
    <group>
      {/* Polished Pine Workshop Floor */}
      <mesh geometry={UNIT_PLANE} material={WOOD_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

      {/* Sawdust and Wood Shaving Patches on Floor */}
      <mesh geometry={UNIT_PLANE} material={SAWDUST_MAT} rotation={[-Math.PI / 2, 0, 0.2]} position={[-0.25, 0.005, 7.35]} scale={[1.8, 1.2, 1]} />
      <mesh geometry={UNIT_PLANE} material={SAWDUST_MAT} rotation={[-Math.PI / 2, 0, -0.3]} position={[0.35, 0.005, 7.4]} scale={[1.4, 0.9, 1]} />

      {/* Woodshop Back Wall at Z = 5.05 */}
      <mesh geometry={UNIT_PLANE} material={TIMBER_WALL_MAT} position={[0, 2.5, 5.0]} scale={[16, 5.0, 1]} />

      {/* Sunlit Workshop Window with Garden Palm Silhouettes at X = -1.0, Z = 5.05 */}
      <group position={[-1.0, 1.55, 5.05]}>
        <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.24, 1.24, 0.04]} />
        <mesh geometry={UNIT_PLANE} material={getWorkshopWindowMat()} position={[0, 0, 0.025]} scale={[1.20, 1.20, 1]} />
        {/* Warm Sunlight Streaming across room */}
        <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} rotation={[-Math.PI / 2.3, 0, 0.35]} position={[0.5, -0.6, 1.2]} scale={[1.6, 2.6, 1]} layers={NOINK} />
      </group>

      {/* Detailed Tool Pegboard Wall at X = 0.10, Z = 5.05 */}
      <group position={[0.10, 1.55, 5.05]}>
        <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.84, 1.24, 0.04]} />
        <mesh geometry={UNIT_PLANE} material={getWoodshopPegboardMat()} position={[0, 0, 0.025]} scale={[1.80, 1.20, 1]} />
      </group>

      {/* Lumber Storage Rack on Right Wall at X = 1.25, Z = 5.8 */}
      <group position={[1.25, 0.9, 5.8]} rotation={[0, -0.35, 0]}>
        <OutlinedBox p={[-0.25, 0, 0]} s={[0.06, 1.8, 0.06]} mat={METAL_GREY_MAT} />
        <OutlinedBox p={[0.25, 0, 0]} s={[0.06, 1.8, 0.06]} mat={METAL_GREY_MAT} />
        {/* Horizontal wood boards stacked on rack */}
        <OutlinedBox p={[0, -0.4, 0.1]} s={[1.2, 0.12, 0.35]} mat={WOOD_OAK_MAT} />
        <OutlinedBox p={[0.05, -0.1, 0.1]} s={[1.3, 0.14, 0.32]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[-0.05, 0.2, 0.1]} s={[1.1, 0.10, 0.30]} mat={WOOD_OAK_MAT} />
        <OutlinedBox p={[0, 0.5, 0.1]} s={[1.0, 0.08, 0.25]} mat={WOOD_DARK_MAT} />
      </group>

      {/* Heavy Carpenter's Workbench placed at Z = 6.95 (in front of Young Bob at X=-0.36 and Father at X=+0.36) */}
      <group position={[0.05, 0, 6.95]}>
        {/* Thick solid maple benchtop */}
        <OutlinedBox p={[0, 0.52, 0]} s={[1.35, 0.10, 0.52]} mat={WORKBENCH_MAT} />
        {/* 4 Heavy timber workbench legs */}
        {[[-0.56, -0.20], [0.56, -0.20], [-0.56, 0.20], [0.56, 0.20]].map(([lx, lz], idx) => (
          <OutlinedBox key={idx} p={[lx, 0.23, lz]} s={[0.09, 0.46, 0.09]} mat={WOOD_DARK_MAT} />
        ))}
        {/* Lower tool shelf */}
        <OutlinedBox p={[0, 0.12, 0]} s={[1.1, 0.04, 0.42]} mat={WOOD_DARK_MAT} />

        {/* Cast Iron Carpenter Vise mounted to left end */}
        <OutlinedBox p={[-0.62, 0.53, 0.12]} s={[0.14, 0.16, 0.18]} mat={METAL_GREY_MAT} />
        <OutlinedCyl p={[-0.72, 0.53, 0.12]} s={[0.02, 0.22, 0.02]} r={[0, 0, Math.PI / 2]} mat={BRASS_SHINE_MAT} />

        {/* Wooden Hand Plane on Bench with curly wood shavings */}
        <OutlinedBox p={[-0.10, 0.61, 0.02]} s={[0.26, 0.08, 0.10]} mat={WOOD_DARK_MAT} />
        <OutlinedCyl p={[-0.02, 0.67, 0.02]} s={[0.03, 0.07, 0.03]} mat={WOOD_DARK_MAT} />
        <OutlinedBox p={[0.26, 0.58, 0.05]} s={[0.34, 0.02, 0.06]} mat={METAL_CHROME_MAT} />

        {/* Feathered contact shadow under workbench */}
        <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.6, 0.8, 1]} />
      </group>
    </group>
  );
};


// =====================================================================
// COMPONENT 8: USAF AIR FORCE BASE & RUNWAY (Scene 7: enlisted_airforce)
// =====================================================================
const AirForceBaseSet: React.FC<{f: number}> = ({f}) => {
  return (
    <group>
      {/* Asphalt Runway Tarmac Ground */}
      <mesh geometry={UNIT_PLANE} material={TARMAC_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[20, 16, 1]} />

      {/* Runway White Threshold Stripes (Piano Keys) */}
      {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((x, idx) => (
        <mesh key={idx} geometry={UNIT_PLANE} material={RUNWAY_WHITE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, 6.4]} scale={[0.18, 0.85, 1]} />
      ))}
      {/* Yellow Runway Centerline */}
      <mesh geometry={UNIT_PLANE} material={RUNWAY_LINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 7.5]} scale={[0.12, 6.0, 1]} />

      {/* Background Military Hangar at Z = 4.8 */}
      <group position={[0, 0, 4.8]}>
        {/* Corrugated Arch Hangar Roof */}
        <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[2.8, 16.0, 2.8]} />
        {/* Hangar Front Facade Wall */}
        <mesh geometry={UNIT_BOX} material={BARRACKS_WALL_MAT} position={[0, 1.4, 0]} scale={[16.0, 2.8, 0.4]} />
        {/* Hangar Sliding Doors */}
        <mesh geometry={UNIT_BOX} material={BARRACKS_TRIM_MAT} position={[0, 1.1, 0.22]} scale={[3.4, 2.2, 0.08]} />
        {/* USAF Star Roundel Insignia above hangar doors */}
        <mesh geometry={UNIT_PLANE} material={getHangarInsigniaMat()} position={[0, 2.65, 0.26]} scale={[1.8, 0.9, 1]} layers={NOINK} />
      </group>

      {/* Air Traffic Control Tower with Rotating Radar Dish at X = -1.6, Z = 5.4 */}
      <group position={[-1.6, 0, 5.4]}>
        {/* Concrete Tower Shaft */}
        <mesh geometry={UNIT_CYL} material={SNOW_DRIFT_MAT} position={[0, 2.2, 0]} scale={[0.38, 4.4, 0.38]} />
        {/* Glass Control Cab */}
        <mesh geometry={UNIT_CYL} material={LENS_GLASS_MAT} position={[0, 4.4, 0]} scale={[0.75, 0.65, 0.75]} />
        <mesh geometry={UNIT_CONE} material={BARRACKS_TRIM_MAT} position={[0, 4.85, 0]} scale={[0.85, 0.35, 0.85]} />
        {/* Rotating Radar Dish */}
        <group position={[0, 5.2, 0]} rotation={[0, f * 0.05, 0]}>
          <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[0, 0.1, 0]} scale={[0.04, 0.2, 0.04]} />
          <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[0, 0.25, 0]} scale={[0.35, 0.12, 0.08]} />
          <mesh geometry={UNIT_SPHERE} material={RED_BEACON_MAT} position={[0, 0.35, 0]} scale={[0.06, 0.08, 0.06]} />
        </group>
      </group>

      {/* Flagpole with US Flag at X = 1.35, Z = 6.2 */}
      <group position={[1.35, 0, 6.2]}>
        <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[0, 2.6, 0]} scale={[0.045, 5.2, 0.045]} />
        <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 5.22, 0]} scale={[0.1, 0.1, 0.1]} />
        {/* US Flag waving gently */}
        <mesh geometry={UNIT_BOX} material={FLAG_RED_MAT} position={[-0.45, 4.6, 0]} scale={[0.85, 0.52, 0.02]} />
        <mesh geometry={UNIT_BOX} material={FLAG_BLUE_MAT} position={[-0.62, 4.72, 0.015]} scale={[0.42, 0.28, 0.02]} />
      </group>
    </group>
  );
};

// =====================================================================
// COMPONENT 9: ANCHORAGE ART STUDIO SET (Scene 15: william_alexander)
// =====================================================================
const AnchorageArtStudioSet: React.FC<{f: number}> = ({f}) => {
  // Dynamic painting progress over Scene 15 (f1057 to f1500)
  const prog = Math.max(0, Math.min(1, (f - 1057) / (1500 - 1057)));
  const step = Math.min(7, Math.floor(prog * 8));

  return (
    <group>
      {/* Warm Golden-Oak Hardwood Studio Floor */}
      <mesh geometry={UNIT_PLANE} material={WOOD_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

      {/* Warm Studio Plaster Wall at Z = 5.2 */}
      <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[0, 2.2, 5.2]} scale={[16, 4.4, 0.4]} />

      {/* Arched Studio Window looking out at snowy Anchorage evergreens & snowfall */}
      <group position={[-0.75, 2.2, 5.38]}>
        {/* Deep blue winter sky through window */}
        <mesh geometry={UNIT_PLANE} material={SKY_FLORIDA_MAT} scale={[1.4, 2.0, 1]} />
        {/* Distant snowy pines visible through window glass */}
        <PineTree p={[-0.3, -0.6, 0.05]} s={0.7} />
        <PineTree p={[0.35, -0.5, 0.04]} s={0.8} />
        {/* Falling animated snow flakes */}
        {[-0.4, -0.1, 0.2, 0.5].map((sx, idx) => (
          <mesh
            key={idx}
            geometry={UNIT_SPHERE}
            material={FLAG_WHITE_MAT}
            position={[sx, 0.8 - (((f * 0.015 + idx * 0.3) % 1.6) - 0.8), 0.08]}
            scale={[0.035, 0.035, 0.035]}
          />
        ))}
        {/* Wooden window mullion frame */}
        <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[1.44, 2.04, 0.06]} />
        <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[0.05, 2.04, 0.08]} />
        <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[1.44, 0.05, 0.08]} />
      </group>

      {/* Shelves with Oil Paint Tubes, Brush Jars, and Color Wheel Chart at X = 0.85 */}
      <group position={[0.85, 2.0, 5.38]}>
        {/* Wooden Wall Shelf */}
        <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, -0.1, 0]} scale={[1.2, 0.06, 0.24]} />
        {/* Paint tubes */}
        {[-0.4, -0.28, -0.16, -0.04, 0.08].map((px, idx) => {
          const cols = [RED_BEACON_MAT, FLAG_BLUE_MAT, PINE_NEEDLE_MAT, RUNWAY_LINE_MAT, FLAG_WHITE_MAT];
          return (
            <mesh key={idx} geometry={UNIT_CYL} material={cols[idx]} position={[px, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.024, 0.08, 0.024]} />
          );
        })}
        {/* Jar of brushes */}
        <group position={[0.32, 0.08, 0]}>
          <mesh geometry={UNIT_CYL} material={CRT_GLOW_MAT} scale={[0.08, 0.16, 0.08]} />
          <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[-0.02, 0.14, 0]} rotation={[0, 0, 0.12]} scale={[0.012, 0.28, 0.012]} />
          <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[0.02, 0.14, 0]} rotation={[0, 0, -0.15]} scale={[0.012, 0.28, 0.012]} />
        </group>
        {/* Color Wheel Poster on wall */}
        <group position={[0, 0.55, 0]}>
          <mesh geometry={UNIT_RING} material={RUNWAY_LINE_MAT} scale={[0.32, 0.32, 1]} />
          <mesh geometry={UNIT_RING} material={RED_BEACON_MAT} rotation={[0, 0, 1.0]} scale={[0.32, 0.32, 1]} />
          <mesh geometry={UNIT_RING} material={FLAG_BLUE_MAT} rotation={[0, 0, 2.1]} scale={[0.32, 0.32, 1]} />
          <mesh geometry={UNIT_RING} material={PINE_NEEDLE_MAT} rotation={[0, 0, 3.2]} scale={[0.32, 0.32, 1]} />
        </group>
      </group>

      {/* William Alexander's Demonstration Easel (Positioned at X = 0.06 so BOTH Alexander at X = -0.35 and Bob at X = 0.48 are 100% UNBLOCKED!) */}
      <StudioEasel p={[0.06, 0, 7.15]} ry={-0.10} step={step} />

      {/* Palette table on side */}
      <group position={[0.82, 0, 7.3]}>
        <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 0.46, 0]} scale={[0.42, 0.04, 0.42]} />
        <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[0, 0.23, 0]} scale={[0.06, 0.46, 0.06]} />
        <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[0, 0.54, 0]} scale={[0.06, 0.14, 0.06]} />
      </group>
    </group>
  );
};

// =====================================================================
// MAIN SET COMPONENT
// =====================================================================
export const SetBefore: React.FC<P> = ({f}) => {
  return (
    <>
      {/* ------------------------------------------------------------- */}
      {/* SCENE 1: THE QUESTION (0..38) - Theatrical Spotlight on Empty Chair */}
      {/* ------------------------------------------------------------- */}
      {f < S.twenty_years && (
        <group>
          {/* Deep Charcoal / Velvet Acoustic Drapery Backdrop at Z=4.8 */}
          <mesh geometry={UNIT_PLANE} material={getAcousticDrapeMat()} position={[0, 3.8, 4.8]} scale={[20, 10, 1]} />

          {/* Polished Mahogany Hardwood Stage Floor */}
          <mesh geometry={UNIT_PLANE} material={getMahoganyFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Overhead Theatrical Spotlight Fixture */}
          <group position={[0, 4.2, 6.2]}>
            <OutlinedCyl p={[0, 0, 0]} s={[0.35, 0.45, 0.35]} r={[Math.PI / 2, 0, 0]} mat={STUDIO_BLACK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.35, 0.35, 1]} layers={NOINK} />
          </group>

          {/* Soft Golden Spotlight Beam Cone radiating down to floor */}
          <mesh geometry={UNIT_CONE} material={getLightPoolMat()} position={[0, 2.3, 7.3]} rotation={[0, 0, 0]} scale={[2.6, 4.4, 2.6]} layers={NOINK} />

          {/* Bright Feathered Circular Spotlight Pool on Floor */}
          <mesh geometry={UNIT_PLANE} material={getLightPoolMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7.3]} scale={[2.2, 2.2, 1]} layers={NOINK} />

          {/* Vintage Carved Wooden Artist Armchair under Spotlight */}
          <group position={[0.0, 0, 7.3]}>
            {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], idx) => (
              <group key={idx} position={[x, 0.22, z]}>
                <OutlinedCyl s={[0.045, 0.44, 0.045]} mat={WOOD_OAK_MAT} />
                <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, -0.20, 0]} scale={[0.048, 0.04, 0.048]} />
              </group>
            ))}
            {/* Chair Seat with Crimson Velvet Cushion */}
            <OutlinedBox p={[0, 0.44, 0]} s={[0.56, 0.08, 0.48]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.485, 0]} s={[0.50, 0.04, 0.42]} mat={SOFA_CRIMSON_MAT} />

            {/* Armrests & Front Support Posts */}
            <OutlinedBox p={[-0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0.26, 0.64, 0]} s={[0.06, 0.04, 0.44]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[-0.26, 0.55, 0.18]} s={[0.035, 0.16, 0.035]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.26, 0.55, 0.18]} s={[0.035, 0.16, 0.035]} mat={WOOD_OAK_MAT} />

            {/* Continuous Back Posts firmly rooted to the seat */}
            <OutlinedCyl p={[-0.24, 0.80, -0.20]} s={[0.04, 0.65, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.24, 0.80, -0.20]} s={[0.04, 0.65, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0, 0.80, -0.20]} s={[0.028, 0.48, 0.028]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[-0.12, 0.80, -0.20]} s={[0.024, 0.48, 0.024]} mat={WOOD_OAK_MAT} />
            <OutlinedCyl p={[0.12, 0.80, -0.20]} s={[0.024, 0.48, 0.024]} mat={WOOD_OAK_MAT} />

            {/* Crest Rail and Back Slats */}
            <OutlinedBox p={[0, 1.12, -0.20]} s={[0.56, 0.10, 0.04]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.94, -0.20]} s={[0.48, 0.04, 0.03]} mat={WOOD_OAK_MAT} />
            <OutlinedBox p={[0, 0.68, -0.20]} s={[0.48, 0.04, 0.03]} mat={WOOD_OAK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.9, 0.9, 1]} />
          </group>

          {/* Mystery Artist Side Table flanking the chair */}
          <group position={[0.46, 0, 7.3]}>
            <OutlinedCyl p={[0, 0.02, 0]} s={[0.28, 0.04, 0.28]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0, 0.22, 0]} s={[0.04, 0.44, 0.04]} mat={WOOD_DARK_MAT} />
            <OutlinedCyl p={[0, 0.44, 0]} s={[0.34, 0.03, 0.34]} mat={WOOD_OAK_MAT} />

            {/* Wooden painter palette with colorful oil paint dabs */}
            <group position={[0.02, 0.46, 0]} rotation={[0, 0.25, 0]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.22, 0.015, 0.16]} mat={WOOD_OAK_MAT} />
              <mesh geometry={UNIT_SPHERE} material={RED_BEACON_MAT} position={[-0.06, 0.012, -0.04]} scale={[0.025, 0.01, 0.025]} />
              <mesh geometry={UNIT_SPHERE} material={ICE_STREAM_MAT} position={[-0.02, 0.012, -0.05]} scale={[0.025, 0.01, 0.025]} />
              <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} position={[0.03, 0.012, -0.04]} scale={[0.025, 0.01, 0.025]} />
              <mesh geometry={UNIT_SPHERE} material={FLAG_WHITE_MAT} position={[0.07, 0.012, -0.02]} scale={[0.025, 0.01, 0.025]} />
            </group>

            {/* Paintbrush jar with brushes */}
            <group position={[-0.06, 0.46, 0.05]}>
              <OutlinedCyl p={[0, 0.07, 0]} s={[0.08, 0.14, 0.08]} mat={METAL_GREY_MAT} />
              <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[-0.01, 0.18, 0]} rotation={[0, 0, 0.15]} scale={[0.012, 0.24, 0.012]} />
              <mesh geometry={UNIT_CYL} material={WOOD_CHAIR_MAT} position={[0.01, 0.18, 0]} rotation={[0, 0, -0.18]} scale={[0.012, 0.24, 0.012]} />
            </group>

            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.45, 0.45, 1]} />
          </group>
        </group>
      )}
      
      {/* ------------------------------------------------------------- */}
      {/* SCENE 2-4: MILITARY DRILL GROUND & BARRACKS (38..270) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.twenty_years && f < S.hated_it && (
        <group>
          {/* Waxed Pine Barracks Floor with Yellow Formation Line */}
          <mesh geometry={UNIT_PLANE} material={getBarracksFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[18, 18, 1]} />
          <mesh geometry={UNIT_PLANE} material={RUNWAY_LINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 7.2]} scale={[12.0, 0.12, 1]} />

          {/* Authentic Barracks Wall lowered to Y=1.8 at Z=5.0 so windows are visible in 9:16 */}
          <mesh geometry={UNIT_PLANE} material={getBarracksWallMat()} position={[0, 1.8, 5.0]} scale={[6.4, 3.6, 1]} />

          {/* Heavy Timber Rafters along ceiling */}
          <OutlinedBox p={[0, 3.2, 5.5]} s={[8.0, 0.25, 0.3]} mat={TIMBER_WALL_MAT} />

          {/* Industrial Green Enamel Pendant Lamps hanging from rafters */}
          {[-0.8, 0.8].map((lx, i) => (
            <group key={i} position={[lx, 2.6, 5.8]}>
              <OutlinedCyl p={[0, 0.3, 0]} s={[0.015, 0.6, 0.015]} mat={STUDIO_BLACK_MAT} />
              <mesh geometry={UNIT_CONE} material={BARRACKS_WALL_MAT} scale={[0.38, 0.18, 0.38]} />
              <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} position={[0, -0.05, 0]} scale={[0.10, 0.10, 0.10]} />
            </group>
          ))}

          {/* Military Double Bunk Bed along left wall */}
          <group position={[-1.25, 0, 6.8]}>
            {[[-0.28, -0.65], [0.28, -0.65], [-0.28, 0.65], [0.28, 0.65]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 1.0, bz]} s={[0.038, 2.0, 0.038]} mat={METAL_GREY_MAT} />
            ))}
            <OutlinedBox p={[0, 0.42, 0]} s={[0.58, 0.10, 1.32]} mat={BARRACKS_WALL_MAT} />
            <OutlinedBox p={[0, 0.49, 0.45]} s={[0.46, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            <OutlinedBox p={[0, 1.45, 0]} s={[0.58, 0.10, 1.32]} mat={BARRACKS_WALL_MAT} />
            <OutlinedBox p={[0, 1.52, 0.45]} s={[0.46, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            <OutlinedBox p={[0, 0.16, 0.85]} s={[0.52, 0.30, 0.35]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.8, 1.6, 1]} />
          </group>

          {/* Duty Roster Board on wall */}
          <group position={[-0.85, 1.85, 5.05]}>
            <OutlinedBox p={[0, 0, 0]} s={[0.9, 0.65, 0.04]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[-0.2, 0.05, 0.025]} scale={[0.35, 0.45, 0.01]} />
            <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[0.2, 0.05, 0.025]} scale={[0.35, 0.45, 0.01]} />
          </group>

          {/* Alarm beacon on wall */}
          {f >= S.went_wrong && (
            <group position={[0.95, 2.2, 5.05]}>
              <OutlinedCyl p={[0, 0, 0]} s={[0.10, 0.14, 0.10]} mat={METAL_GREY_MAT} />
              <mesh geometry={UNIT_SPHERE} material={RED_BEACON_MAT} position={[0, 0.11, 0]} scale={[0.09, 0.11, 0.09]} />
            </group>
          )}

          {/* US Flag on stanchion */}
          <group position={[1.35, 0, 6.4]}>
            <OutlinedCyl p={[0, 2.4, 0]} s={[0.04, 4.8, 0.04]} mat={BRASS_SHINE_MAT} />
            <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 4.82, 0]} scale={[0.08, 0.08, 0.08]} />
            <mesh geometry={UNIT_BOX} material={FLAG_RED_MAT} position={[-0.42, 4.2, 0]} scale={[0.80, 0.50, 0.02]} />
            <mesh geometry={UNIT_BOX} material={FLAG_BLUE_MAT} position={[-0.58, 4.32, 0.015]} scale={[0.40, 0.26, 0.02]} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.4, 0.4, 1]} />
          </group>
        </group>
      )}
      
      {/* ------------------------------------------------------------- */}
      {/* SCENE 5: HATED IT (270..336) - Nighttime Barracks Bunk */}
      {/* ------------------------------------------------------------- */}
      {f >= S.hated_it && f < S.born_florida && (
        <group>
          {/* Wood floor */}
          <mesh geometry={UNIT_PLANE} material={getBarracksFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[14, 14, 1]} />
          {/* Barracks Wall */}
          <mesh geometry={UNIT_PLANE} material={TIMBER_WALL_MAT} position={[0, 2.0, 4.9]} scale={[12, 4.0, 1]} />

          {/* Night window with deep blue sky, crescent moon and stars right behind Bob's shoulder */}
          <group position={[-0.60, 1.45, 4.95]}>
            <mesh geometry={UNIT_BOX} material={INK_MAT} scale={[1.14, 1.14, 0.04]} />
            <mesh geometry={UNIT_PLANE} material={getNightWindowMat()} position={[0, 0, 0.025]} scale={[1.10, 1.10, 1]} />
          </group>

          {/* Horizontal Bunk Bed positioned behind Sergeant so he sits on the front edge at Z = 7.38 */}
          <group position={[0.05, 0, 7.08]}>
            {/* 4 Sturdy Dark Iron Corner Posts */}
            {[[-0.62, -0.30], [0.62, -0.30], [-0.62, 0.30], [0.62, 0.30]].map(([bx, bz], bi) => (
              <OutlinedCyl key={bi} p={[bx, 0.45, bz]} s={[0.045, 0.90, 0.045]} mat={STUDIO_BLACK_MAT} />
            ))}
            {/* Mattress Frame */}
            <OutlinedBox p={[0, 0.38, 0]} s={[1.25, 0.08, 0.60]} mat={BARRACKS_TRIM_MAT} />
            {/* Olive Green Military Blanket Mattress Top at Y = 0.48 */}
            <OutlinedBox p={[-0.04, 0.44, 0]} s={[1.18, 0.08, 0.56]} mat={BARRACKS_WALL_MAT} />
            {/* White Pillow at back head of bed */}
            <OutlinedBox p={[-0.44, 0.52, -0.15]} s={[0.28, 0.08, 0.28]} mat={FLAG_WHITE_MAT} />
            {/* Contact shadow under bed */}
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.15]} scale={[1.8, 1.2, 1]} />
          </group>

          {/* Footlocker trunk beside bed */}
          <group position={[0.88, 0, 7.15]}>
            <OutlinedBox p={[0, 0.16, 0]} s={[0.34, 0.30, 0.52]} mat={BARRACKS_TRIM_MAT} />
            <mesh geometry={UNIT_BOX} material={BRASS_SHINE_MAT} position={[-0.17, 0.18, 0]} scale={[0.02, 0.06, 0.06]} />
            <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.5, 0.65, 1]} />
          </group>
        </group>
      )}
      
      {/* ------------------------------------------------------------- */}
      {/* SCENE 6: BORN IN FLORIDA / DAYTONA BEACH & CARPENTER (336..486) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.born_florida && f < S.enlisted_airforce && (
        <>
          {f < 433 ? (
            <DaytonaBeachSet f={f} />
          ) : (
            <OrlandoWoodshopSet f={f} />
          )}
        </>
      )}
      
      {/* ------------------------------------------------------------- */}
      {/* SCENE 7: AIR FORCE BASE & RUNWAY (486..574) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.enlisted_airforce && f < S.rose_ranks && (
        <AirForceBaseSet f={f} />
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 8: ROSE THROUGH THE RANKS TO MASTER SERGEANT (574..713) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.rose_ranks && f < S.demanded_discipline && (
        <group>
          {/* Polished headquarters hardwood floor */}
          <mesh geometry={UNIT_PLANE} material={WOOD_DARK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Walnut Wainscoting Wall behind Sergeant at Z = 5.2 */}
          <mesh geometry={UNIT_BOX} material={WALNUT_WALL_MAT} position={[0, 1.0, 5.2]} scale={[16, 2.0, 0.4]} />
          <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[0, 3.2, 5.2]} scale={[16, 2.4, 0.4]} />
          <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 2.02, 5.22]} scale={[16.2, 0.06, 0.44]} />

          {/* High-Resolution Canvas2D USAF Rank Promotion Board */}
          <group position={[0.0, 1.55, 6.2]}>
            <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[1.44, 0.94, 0.06]} />
            <mesh geometry={UNIT_BOX} material={FRAME_GOLD_MAT} scale={[1.40, 0.90, 0.05]} />
            <mesh geometry={UNIT_PLANE} material={getPromotionBoardMat()} position={[0, 0, 0.03]} scale={[1.34, 0.84, 1]} />
          </group>

          {/* Side military flags flanking the board */}
          <group position={[-1.2, 0, 6.4]}>
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0, 1.6, 0]} scale={[0.03, 3.2, 0.03]} />
            <mesh geometry={UNIT_BOX} material={FLAG_BLUE_MAT} position={[0.25, 2.6, 0]} scale={[0.5, 0.8, 0.02]} />
          </group>
          <group position={[1.2, 0, 6.4]}>
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0, 1.6, 0]} scale={[0.03, 3.2, 0.03]} />
            <mesh geometry={UNIT_BOX} material={FLAG_RED_MAT} position={[-0.25, 2.6, 0]} scale={[0.5, 0.8, 0.02]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 9-12: DISCIPLINE, TOUGH, 2 DECADES & PROMISE (713..915) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.demanded_discipline && f < S.postings_alaska && (
        <group>
          {/* Polished executive mahogany office floor */}
          <mesh geometry={UNIT_PLANE} material={getMahoganyFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Headquarters Command Wall Backdrop at Z = 4.9 with USAF citations & medals */}
          <mesh geometry={UNIT_PLANE} material={getMilitaryCommandWallMat()} position={[0, 3.2, 4.9]} scale={[16, 6.5, 1]} />

          {/* Heavy Executive Walnut Desk */}
          <group position={[0.45, 0, 7.4]}>
            <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0, 0.48, 0]} scale={[1.24, 0.10, 0.69]} />
            <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 0.48, 0]} scale={[1.2, 0.08, 0.65]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[-0.52, 0.22, 0]} scale={[0.06, 0.44, 0.06]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0.52, 0.22, 0]} scale={[0.06, 0.44, 0.06]} />

            {/* Vintage Banker's Desk Lamp with Emerald Green Glass Shade */}
            <group position={[-0.42, 0.52, 0.15]}>
              <mesh geometry={UNIT_CYL} material={FRAME_GOLD_MAT} scale={[0.09, 0.02, 0.09]} />
              <mesh geometry={UNIT_CYL} material={FRAME_GOLD_MAT} position={[0, 0.11, 0]} scale={[0.016, 0.22, 0.016]} />
              <mesh geometry={UNIT_CYL} material={PINE_NEEDLE_MAT} position={[0, 0.20, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.16, 0.05]} />
              {/* Lamp light pool on desk */}
              <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.06, 0.02, 0]} scale={[0.35, 0.35, 1]} />
            </group>

            {/* Military rotary desk phone & intercom */}
            <mesh geometry={UNIT_BOX} material={STUDIO_BLACK_MAT} position={[-0.15, 0.56, 0.08]} scale={[0.16, 0.08, 0.14]} />
            <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} position={[-0.15, 0.62, 0.08]} rotation={[0, 0, 0.3]} scale={[0.03, 0.18, 0.03]} />

            {/* Brass Desk Nameplate: "1st SGT BOB ROSS" */}
            <mesh geometry={UNIT_BOX} material={FRAME_GOLD_MAT} position={[0.15, 0.54, 0.18]} scale={[0.26, 0.05, 0.05]} />
            {/* Stack of official military files */}
            <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[0.38, 0.54, 0.05]} scale={[0.22, 0.04, 0.28]} />
            <mesh geometry={UNIT_BOX} material={BARRACKS_WALL_MAT} position={[0.39, 0.57, 0.04]} rotation={[0, 0.08, 0]} scale={[0.22, 0.03, 0.28]} />
          </group>

          {/* Real Canvas2D 20-Year Calendar wall (Scene 11) */}
          {f >= S.two_decades && (
            <group position={[-0.45, 1.55, 7.0]}>
              <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[0.69, 0.86, 0.05]} />
              <mesh geometry={UNIT_BOX} material={getCalendarMat()} scale={[0.65, 0.82, 0.04]} />
            </group>
          )}

          {/* Sunset window glowing through office with Venetian Blinds (Scene 12) */}
          {f >= S.made_promise && (
            <group position={[0.85, 2.3, 5.0]}>
              <mesh geometry={UNIT_PLANE} material={SUN_GOLD_MAT} scale={[1.1, 1.4, 1]} />
              <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[1.16, 1.46, 0.06]} />
              {/* Venetian blind slats */}
              {[0.5, 0.3, 0.1, -0.1, -0.3, -0.5].map((y, idx) => (
                <mesh key={idx} geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, y, 0.03]} scale={[1.12, 0.03, 0.04]} />
              ))}
              {/* Warm sunset beam into room */}
              <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0.2]} position={[-0.4, -2.2, 1.8]} scale={[2.0, 3.5, 1]} layers={NOINK} />
            </group>
          )}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 13-14: ALASKA POSTINGS & COLD WILDERNESS (915..1057) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.postings_alaska && f < S.william_alexander && (
        <group>
          {/* Alaskan Mountain Wilderness Panorama Backdrop at Z = 3.2 */}
          <mesh geometry={UNIT_PLANE} material={getAlaskanPanoramaMat()} position={[0, 4.0, 3.2]} scale={[22, 11, 1]} />

          {/* Snowy ground plane */}
          <mesh geometry={UNIT_PLANE} material={SNOW_GROUND_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[22, 16, 1]} />

          {/* Winding frozen stream with turquoise ice reflections */}
          <mesh geometry={UNIT_PLANE} material={ICE_STREAM_MAT} rotation={[-Math.PI / 2, 0, -0.15]} position={[0.7, 0.005, 7.5]} scale={[1.3, 16.0, 1]} />

          {/* Snowdrifts pulled to the sides */}
          <mesh geometry={UNIT_SPHERE} material={SNOW_DRIFT_MAT} position={[-1.5, 0.04, 7.5]} scale={[1.4, 0.25, 1.2]} />
          <mesh geometry={UNIT_SPHERE} material={SNOW_DRIFT_MAT} position={[1.4, 0.04, 7.5]} scale={[1.5, 0.25, 1.1]} />

          {/* Pine trees on sides (clear vertical center) */}
          <PineTree p={[-1.4, 0, 7.5]} s={1.15} />
          <PineTree p={[1.35, 0, 7.6]} s={1.25} />
          <PineTree p={[-0.8, 0, 5.2]} s={0.85} />
          <PineTree p={[0.9, 0, 5.0]} s={0.9} />

          {/* Flanking distant 3D mountain peaks pushed to sides so the panorama shows in the center */}
          <group position={[0, 2.5, 3.8]}>
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_ROCK_MAT} position={[-3.4, 0, 0]} scale={[3.8, 5.0, 1.8]} />
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_SNOW_MAT} position={[-3.4, 1.5, 0.05]} scale={[1.9, 2.5, 1.7]} />
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_ROCK_MAT} position={[3.4, 0.5, -0.5]} scale={[4.2, 5.8, 2.0]} />
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_SNOW_MAT} position={[3.4, 2.1, -0.45]} scale={[2.1, 2.8, 1.8]} />
          </group>

          {/* Drifting subarctic snowfall */}
          {[-1.2, -0.6, 0.0, 0.7, 1.3].map((sx, idx) => (
            <mesh
              key={idx}
              geometry={UNIT_SPHERE}
              material={FLAG_WHITE_MAT}
              position={[sx, 3.2 - (((f * 0.02 + idx * 0.4) % 3.6) - 1.8), 6.5 + (idx % 3) * 0.4]}
              scale={[0.04, 0.04, 0.04]}
            />
          ))}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 15: ANCHORAGE ART CLASS & WILLIAM ALEXANDER (1057..1500) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.william_alexander && f < S.little_freetime && (
        <AnchorageArtStudioSet f={f} />
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 16-18: SECRET HOBBY & MOUNTAINS PINES (1500..1691) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.little_freetime && f < S.buying_them && (
        <group>
          {/* Warm Pine Floorboards */}
          <mesh geometry={UNIT_PLANE} material={WOOD_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Rustic Timber Log Cabin Wall Backdrop at Z = 5.0 */}
          <mesh geometry={UNIT_BOX} material={TIMBER_WALL_MAT} position={[0, 2.6, 5.0]} scale={[16, 5.4, 0.4]} />

          {/* Frosted Night Window showing subarctic moonlit mountains and snow */}
          <group position={[-0.85, 2.3, 5.22]}>
            <mesh geometry={UNIT_PLANE} material={STUDIO_BLACK_MAT} scale={[1.2, 1.6, 1]} />
            {/* Mountain peak visible through window */}
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_SNOW_MAT} position={[0.1, -0.3, 0.01]} scale={[1.1, 1.2, 0.5]} />
            {/* Glowing moon */}
            <mesh geometry={UNIT_SPHERE} material={SUN_GOLD_MAT} position={[-0.3, 0.45, 0.02]} scale={[0.18, 0.18, 0.05]} />
            {/* Window frame & mullions */}
            <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[1.26, 1.66, 0.06]} />
            <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[0.04, 1.66, 0.08]} />
            <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} scale={[1.26, 0.04, 0.08]} />
          </group>

          {/* Warm pool of lamplight on floor */}
          <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.005, 7.2]} scale={[3.0, 3.0, 1]} />

          {/* Wet-on-wet mountain canvas on easel beside Bob (X=0.22, Bob is at X=-0.35 -> 100% UNBLOCKED!) */}
          {(() => {
            const p = Math.max(0, Math.min(1, (f - 1500) / (1691 - 1500)));
            const step = Math.min(7, Math.floor(p * 8));
            return <StudioEasel p={[0.22, 0, 7.2]} ry={-0.14} step={step} />;
          })()}

          {/* Painter's Supply Table with glowing kerosene lamp & paint tubes */}
          <group position={[-0.82, 0, 7.3]}>
            <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 0.42, 0]} scale={[0.55, 0.04, 0.45]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[-0.22, 0.21, 0]} scale={[0.04, 0.42, 0.04]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0.22, 0.21, 0]} scale={[0.04, 0.42, 0.04]} />

            {/* Glowing Kerosene Lantern */}
            <group position={[-0.15, 0.44, 0]}>
              <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.03, 0]} scale={[0.08, 0.06, 0.08]} />
              <mesh geometry={UNIT_CYL} material={SUN_GOLD_MAT} position={[0, 0.12, 0]} scale={[0.06, 0.12, 0.06]} />
              <mesh geometry={UNIT_CONE} material={BRASS_SHINE_MAT} position={[0, 0.21, 0]} scale={[0.08, 0.06, 0.08]} />
            </group>

            {/* Oil Paint Tubes */}
            <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[0.04, 0.46, 0.04]} rotation={[0, 0, Math.PI / 2]} scale={[0.018, 0.09, 0.018]} />
            <mesh geometry={UNIT_CYL} material={RED_BEACON_MAT} position={[0.16, 0.46, -0.04]} rotation={[0, 0, Math.PI / 2]} scale={[0.018, 0.09, 0.018]} />
            <mesh geometry={UNIT_CYL} material={FLAG_BLUE_MAT} position={[0.14, 0.46, 0.06]} rotation={[0, 0, Math.PI / 2]} scale={[0.018, 0.09, 0.018]} />
          </group>

          {/* Stacked completed mountain canvases drying against the log wall */}
          <group position={[0.95, 0, 6.2]} rotation={[0, -0.3, 0]}>
            <mesh geometry={UNIT_BOX} material={getMountainCanvasStepMat(7)} position={[0, 0.45, 0]} rotation={[-0.15, 0, 0]} scale={[0.65, 0.5, 0.04]} />
            <mesh geometry={UNIT_BOX} material={getMountainCanvasStepMat(6)} position={[0.08, 0.45, 0.08]} rotation={[-0.15, 0, 0]} scale={[0.65, 0.5, 0.04]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 19-20: PEOPLE BUYING & EARNED MORE PAY (1691..1842) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.buying_them && f < S.never_shout && (
        <group>
          {/* Polished Cedar Wood Floor */}
          <mesh geometry={UNIT_PLANE} material={WOOD_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Alaskan Gold Rush Trading Post Wall Backdrop with Shelves & Painted Gold Pans */}
          <mesh geometry={UNIT_PLANE} material={getAlaskanTradingPostMat()} position={[0, 2.1, 5.0]} scale={[11, 5.5, 1]} />

          {/* Frontier Trading Counter with painted gold pans and canvases */}
          <group position={[0.1, 0, 7.3]}>
            <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0, 0.52, 0]} scale={[1.34, 0.10, 0.69]} />
            <mesh geometry={UNIT_BOX} material={WORKBENCH_MAT} position={[0, 0.52, 0]} scale={[1.3, 0.08, 0.65]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[-0.55, 0.24, 0]} scale={[0.05, 0.48, 0.05]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0.55, 0.24, 0]} scale={[0.05, 0.48, 0.05]} />

            {/* Hand-painted gold pans for sale */}
            <mesh geometry={UNIT_CYL} material={FRAME_GOLD_MAT} position={[-0.32, 0.62, 0]} rotation={[0.3, 0, 0]} scale={[0.18, 0.02, 0.18]} />
            <mesh geometry={UNIT_CYL} material={FRAME_GOLD_MAT} position={[0.0, 0.64, -0.08]} rotation={[0.3, 0, 0]} scale={[0.20, 0.02, 0.20]} />
            {/* Miniature mountain canvas */}
            <mesh geometry={UNIT_BOX} material={getMountainCanvasStepMat(7)} position={[0.36, 0.64, 0.05]} scale={[0.22, 0.16, 0.04]} />
            {/* Stacks of dollar bills earned */}
            <mesh geometry={UNIT_BOX} material={PINE_NEEDLE_MAT} position={[0.22, 0.58, 0.12]} scale={[0.14, 0.05, 0.09]} />
            <mesh geometry={UNIT_BOX} material={RUNWAY_LINE_MAT} position={[0.22, 0.61, 0.12]} scale={[0.13, 0.02, 0.08]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 21-22: THE PROMISE & RETIREMENT 1981 (1842..2113) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.never_shout && f < S.began_teaching && (
        <group>
          {f < S.retired_1981 ? (
            /* Scene 21: Bob in Alaska reflecting on his promise to never shout */
            <group>
              <mesh geometry={UNIT_PLANE} material={getAlaskanPanoramaMat()} position={[0, 4.0, 3.2]} scale={[22, 11, 1]} />
              <mesh geometry={UNIT_PLANE} material={SNOW_GROUND_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[20, 16, 1]} />
              <PineTree p={[-1.3, 0, 7.6]} s={1.2} />
              <PineTree p={[1.25, 0, 7.8]} s={1.15} />
              {/* Gentle snow particles */}
              {[-0.8, -0.2, 0.4, 1.0].map((sx, idx) => (
                <mesh
                  key={idx}
                  geometry={UNIT_SPHERE}
                  material={FLAG_WHITE_MAT}
                  position={[sx, 2.8 - (((f * 0.02 + idx * 0.4) % 3.0) - 1.5), 6.8]}
                  scale={[0.035, 0.035, 0.035]}
                />
              ))}
            </group>
          ) : (
            /* Scene 22: Military Retirement Ceremony 1981 */
            <group>
              {/* Polished Mahogany Stage Floor */}
              <mesh geometry={UNIT_PLANE} material={getMahoganyFloorMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

              {/* Ceremonial Deep Navy Drapery Backdrop with Gold Trim at Z = 5.0 */}
              <mesh geometry={UNIT_PLANE} material={getAcousticDrapeMat()} position={[0, 3.5, 5.0]} scale={[16, 7.0, 1]} />
              <mesh geometry={UNIT_BOX} material={FRAME_GOLD_MAT} position={[0, 1.2, 5.15]} scale={[16, 0.06, 0.04]} />

              {/* Flanking US Flag and USAF Flag on brass stanchion poles */}
              <group position={[-1.2, 0, 6.4]}>
                <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 1.8, 0]} scale={[0.03, 3.6, 0.03]} />
                <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 3.62, 0]} scale={[0.08, 0.08, 0.08]} />
                <mesh geometry={UNIT_BOX} material={FLAG_RED_MAT} position={[0.3, 3.0, 0]} scale={[0.6, 0.85, 0.02]} />
              </group>
              <group position={[1.2, 0, 6.4]}>
                <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 1.8, 0]} scale={[0.03, 3.6, 0.03]} />
                <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 3.62, 0]} scale={[0.08, 0.08, 0.08]} />
                <mesh geometry={UNIT_BOX} material={FLAG_BLUE_MAT} position={[-0.3, 3.0, 0]} scale={[0.6, 0.85, 0.02]} />
              </group>

              {/* Retirement ceremony podium */}
              <group position={[0.65, 0, 7.3]}>
                <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} position={[0, 0.6, 0]} scale={[0.54, 1.24, 0.44]} />
                <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 0.6, 0]} scale={[0.5, 1.2, 0.4]} />
                <mesh geometry={UNIT_BOX} material={BARRACKS_TRIM_MAT} position={[0, 1.22, 0]} scale={[0.56, 0.06, 0.46]} />
                {/* Brass microphones on gooseneck */}
                <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[-0.1, 1.35, 0.08]} rotation={[0.2, 0, 0]} scale={[0.012, 0.22, 0.012]} />
                <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[0.1, 1.35, 0.08]} rotation={[0.2, 0, 0]} scale={[0.012, 0.22, 0.012]} />
                {/* USAF Officer Service Cap resting on podium */}
                <mesh geometry={UNIT_CYL} material={BARRACKS_WALL_MAT} position={[0, 1.28, -0.05]} scale={[0.14, 0.06, 0.14]} />
                <mesh geometry={UNIT_BOX} material={STUDIO_BLACK_MAT} position={[0, 1.26, 0.06]} scale={[0.12, 0.02, 0.08]} />
              </group>
            </group>
          )}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 23-25: BEGAN TEACHING & HAPPY ACCIDENTS (2113..2387) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.began_teaching && f < S.perm_haircut && (
        <group>
          {/* Polished Warm Studio Hardwood Floor */}
          <mesh geometry={UNIT_PLANE} material={WOOD_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Studio Teaching Chalkboard Backdrop with "NO MISTAKES... HAPPY ACCIDENTS!" at Z = 5.0 */}
          <mesh geometry={UNIT_PLANE} material={getTeachingStudioBoardMat()} position={[0, 3.2, 5.0]} scale={[16, 6.5, 1]} />

          {/* Classroom student easels flanking the scene */}
          <StudioEasel p={[-0.95, 0, 7.3]} ry={0.25} step={5} />
          <StudioEasel p={[0.95, 0, 7.3]} ry={-0.25} step={6} />

          {/* Stool with jar of brushes and oil paint tubes */}
          <group position={[-0.45, 0, 7.4]}>
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0, 0.38, 0]} scale={[0.28, 0.04, 0.28]} />
            <mesh geometry={UNIT_CYL} material={WOOD_DARK_MAT} position={[0, 0.18, 0]} scale={[0.04, 0.38, 0.04]} />
            <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} position={[0, 0.46, 0]} scale={[0.06, 0.14, 0.06]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 26: THE PERM HAIRCUT (2387..2546) - Retro Barbershop */}
      {/* ------------------------------------------------------------- */}
      {f >= S.perm_haircut && f < S.public_tv && (
        <group>
          {/* Classic Black & White Checkered Tile Floor */}
          <mesh geometry={UNIT_PLANE} material={getCheckeredTileMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Barbershop Vanity Mirror & Wall with Hollywood lights and tonics at Z = 5.0 */}
          <mesh geometry={UNIT_PLANE} material={getBarbershopVanityMat()} position={[0, 1.85, 5.0]} scale={[11, 5.5, 1]} />

          {/* Classic illuminated spinning barbershop pole at X = 1.25, Z = 6.8 */}
          <group position={[1.25, 0, 6.8]}>
            <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[0, 0.08, 0]} scale={[0.18, 0.16, 0.18]} />
            <mesh geometry={UNIT_CYL} material={METAL_CHROME_MAT} position={[0, 2.2, 0]} scale={[0.18, 0.16, 0.18]} />
            <mesh geometry={UNIT_SPHERE} material={BRASS_SHINE_MAT} position={[0, 2.32, 0]} scale={[0.1, 0.1, 0.1]} />
            {/* Spinning barber cylinder */}
            <mesh geometry={UNIT_CYL} material={FLAG_WHITE_MAT} position={[0, 1.15, 0]} scale={[0.12, 1.8, 0.12]} />
            <mesh geometry={UNIT_CYL} material={FLAG_RED_MAT} position={[0, 1.35, 0.005]} rotation={[0, f * 0.1, 0]} scale={[0.125, 0.4, 0.125]} />
            <mesh geometry={UNIT_CYL} material={FLAG_BLUE_MAT} position={[0, 0.75, 0.005]} rotation={[0, f * 0.1, 0]} scale={[0.125, 0.4, 0.125]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 27-29: PUBLIC TV STUDIO (WIPB) (2546..2922) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.public_tv && f < S.feel_calm && (
        <group>
          {/* Studio dark floor */}
          <mesh geometry={UNIT_PLANE} material={STUDIO_BLACK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[18, 18, 1]} />

          {/* Acoustic Sound Baffle Foam Backdrop Wall at Z = 4.8 */}
          <mesh geometry={UNIT_PLANE} material={getStudioSoundBaffleMat()} position={[0, 3.5, 4.8]} scale={[18, 7.5, 1]} />

          {/* Overhead Studio Lighting Truss with Clamp Spotlights */}
          <group position={[0, 4.4, 5.8]}>
            <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 14.0, 0.04]} />
            <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} position={[0, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 14.0, 0.04]} />
            {/* Studio Floodlights clamped to truss */}
            {[-1.2, 0, 1.2].map((lx, idx) => (
              <group key={idx} position={[lx, 0, 0]}>
                <mesh geometry={UNIT_CYL} material={STUDIO_BLACK_MAT} rotation={[0.4, 0, 0]} scale={[0.18, 0.24, 0.18]} />
                <mesh geometry={UNIT_PLANE} material={SUN_GOLD_MAT} position={[0, -0.1, 0.06]} rotation={[-Math.PI / 3, 0, 0]} scale={[0.16, 0.16, 1]} />
              </group>
            ))}
          </group>

          {/* Glowing "ON AIR" studio light box at X = -1.2, Y = 3.2, Z = 5.0 */}
          <group position={[-1.2, 3.2, 5.0]}>
            <mesh geometry={UNIT_BOX} material={STUDIO_BLACK_MAT} scale={[0.52, 0.24, 0.1]} />
            <mesh geometry={UNIT_BOX} material={RED_BEACON_MAT} position={[0, 0, 0.05]} scale={[0.48, 0.20, 0.02]} />
          </group>

          {/* Warm pool of keylight under easel & Bob */}
          <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.005, 7.2]} scale={[3.0, 3.0, 1]} />

          {/* The Joy of Painting Easel positioned at X = -0.30 so Bob at X = +0.24 is 100% UNBLOCKED! */}
          {(() => {
            let step = 7;
            if (f < S.half_hour) {
              step = 0;
            } else if (f < S.decade_run) {
              const p = Math.max(0, Math.min(1, (f - S.half_hour) / (S.decade_run - S.half_hour)));
              step = Math.min(7, Math.floor(p * 8));
            }
            return <StudioEasel p={[-0.30, 0, 7.18]} ry={0.0} step={step} />;
          })()}

          {/* Illustrated Vintage Broadcast Camera with WIPB Decal & Tally Light */}
          <BroadcastStudioCamera p={[-0.85, 0, 6.2]} ry={0.45} tallyOn={true} />

          {/* CRT TV monitor on side rolling cart */}
          <group position={[0.95, 0, 7.1]}>
            <mesh geometry={UNIT_BOX} material={CAMERA_PEDESTAL_MAT} position={[0, 0.6, 0]} scale={[0.42, 1.2, 0.38]} />
            <mesh geometry={UNIT_BOX} material={METAL_GREY_MAT} position={[0, 1.35, 0]} scale={[0.48, 0.38, 0.38]} />
            <mesh geometry={UNIT_PLANE} material={getMountainCanvasStepMat(7)} position={[0, 1.35, -0.195]} scale={[0.38, 0.28, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 30: COZY LIVING ROOM (2922..3059) - Viewers feeling calm */}
      {/* ------------------------------------------------------------- */}
      {f >= S.feel_calm && f < S.gentlest_one && (
        <group>
          {/* Polished Hardwood Floor */}
          <mesh geometry={UNIT_PLANE} material={WOOD_OAK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[14, 14, 1]} />
          {/* Warm Striped Wallpaper Wall with Moulding at Z = 5.2 */}
          <mesh geometry={UNIT_BOX} material={WALL_CREAM_MAT} position={[0, 2.2, 5.2]} scale={[14, 4.4, 0.4]} />
          <mesh geometry={UNIT_BOX} material={WOOD_DARK_MAT} position={[0, 1.2, 5.38]} scale={[14, 0.06, 0.04]} />

          {/* Ornate Canvas2D Persian Rug */}
          <mesh geometry={UNIT_PLANE} material={getPersianRugMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7.2]} scale={[3.8, 2.8, 1]} />

          {/* Illustrated Cozy Armchair (Grandma sits visibly & comfortably!) */}
          <CozyArmchair p={[-0.35, 0, 7.25]} />

          {/* Vintage Fluted Brass Floor Lamp with Cream Pleated Shade & Gold Fringe */}
          <VintageBrassFloorLamp p={[-1.05, 0, 7.0]} />

          {/* Retro 1980s TV Console with Rabbit-Ear Antenna displaying Joy of Painting */}
          <RetroTVConsole p={[0.55, 0, 7.1]} step={7} />

          {/* Framed Landscape Painting on Living Room Wall */}
          <group position={[0.0, 2.3, 5.38]}>
            <mesh geometry={UNIT_BOX} material={FRAME_GOLD_MAT} scale={[1.2, 0.8, 0.06]} />
            <mesh geometry={UNIT_PLANE} material={getMountainCanvasStepMat(7)} position={[0, 0, 0.035]} scale={[1.1, 0.7, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 31-32: THE REVEAL & BOB ROSS (3059..3262) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.gentlest_one && f < S.died_1995 && (
        <group>
          <mesh geometry={UNIT_PLANE} material={STUDIO_BLACK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Acoustic Sound Baffle Studio Backdrop at Z = 4.8 */}
          <mesh geometry={UNIT_PLANE} material={getStudioSoundBaffleMat()} position={[0, 3.5, 4.8]} scale={[18, 7.5, 1]} />

          {/* Overhead Studio Lighting Truss */}
          <group position={[0, 4.4, 5.8]}>
            <mesh geometry={UNIT_CYL} material={METAL_GREY_MAT} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 14.0, 0.04]} />
          </group>

          {/* Warm pool of keylight */}
          <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.005, 7.2]} scale={[3.0, 3.0, 1]} />
          {/* The Joy of Painting Easel (Placed at X=-0.30 so Bob Ross at X=0.24 is 100% UNBLOCKED!) */}
          <StudioEasel p={[-0.30, 0, 7.18]} ry={0.0} step={7} />
          {/* Vintage Broadcast Camera */}
          <BroadcastStudioCamera p={[-0.85, 0, 6.2]} ry={0.45} tallyOn={true} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 33: MEMORIAL GALLERY (3262..3338) - "BOB ROSS, 1942-1995" */}
      {/* ------------------------------------------------------------- */}
      {f >= S.died_1995 && f < S.happy_clouds && (
        <group>
          {/* Polished Herringbone Museum Parquet Floor */}
          <mesh geometry={UNIT_PLANE} material={getGalleryParquetMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />

          {/* Museum Navy Gallery Wall Backdrop at Z = 5.0 */}
          <mesh geometry={UNIT_PLANE} material={getAcousticDrapeMat()} position={[0, 3.5, 5.0]} scale={[16, 7.0, 1]} />

          {/* Overhead Museum Brass Picture Spotlight */}
          <group position={[0, 2.3, 6.8]}>
            <mesh geometry={UNIT_BOX} material={FRAME_GOLD_MAT} scale={[0.45, 0.04, 0.12]} />
            <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[-0.12, 0.06, -0.06]} rotation={[0.4, 0, 0]} scale={[0.015, 0.16, 0.015]} />
            <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0.12, 0.06, -0.06]} rotation={[0.4, 0, 0]} scale={[0.015, 0.16, 0.015]} />
            <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} position={[0, -0.7, 0.3]} rotation={[-Math.PI / 3, 0, 0]} scale={[1.4, 1.4, 1]} layers={NOINK} />
          </group>

          {/* Memorial gallery plaque with golden frame */}
          <group position={[0, 1.35, 7.1]}>
            <mesh geometry={UNIT_BOX} material={INK_OUTLINE_MAT} scale={[1.26, 1.01, 0.07]} />
            <mesh geometry={UNIT_BOX} material={FRAME_GOLD_MAT} scale={[1.2, 0.95, 0.05]} />
            <mesh geometry={UNIT_BOX} material={getMemorialMat()} position={[0, 0, 0.026]} scale={[1.12, 0.88, 0.03]} />
          </group>

          {/* Brass velvet rope stanchions flanking the memorial plaque */}
          <group position={[-0.9, 0, 7.2]}>
            <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.45, 0]} scale={[0.03, 0.9, 0.03]} />
            <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.02, 0]} scale={[0.18, 0.04, 0.18]} />
            <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 0.92, 0]} scale={[0.06, 0.06, 0.06]} />
          </group>
          <group position={[0.9, 0, 7.2]}>
            <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.45, 0]} scale={[0.03, 0.9, 0.03]} />
            <mesh geometry={UNIT_CYL} material={BRASS_SHINE_MAT} position={[0, 0.02, 0]} scale={[0.18, 0.04, 0.18]} />
            <mesh geometry={UNIT_SPHERE} material={FRAME_GOLD_MAT} position={[0, 0.92, 0]} scale={[0.06, 0.06, 0.06]} />
          </group>

          {/* Warm memorial floor light pool */}
          <mesh geometry={UNIT_PLANE} material={LIGHT_POOL_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7.1]} scale={[2.4, 2.4, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SCENE 34: FINALE - "HAPPY LITTLE CLOUDS" ALASKAN WORLD (3338..3515) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.happy_clouds && (
        <group>
          {/* Alaskan Mountain Wilderness Panorama Backdrop in distant sky */}
          <mesh geometry={UNIT_PLANE} material={getAlaskanPanoramaMat()} position={[0, 4.2, 2.8]} scale={[26, 12, 1]} />

          {/* Vast continuous landscape snow ground */}
          <mesh geometry={UNIT_PLANE} material={SNOW_GROUND_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6.0]} scale={[35, 35, 1]} />
          {/* Winding blue glistening stream flowing toward foreground */}
          <mesh geometry={UNIT_PLANE} material={ICE_STREAM_MAT} rotation={[-Math.PI / 2, 0, -0.12]} position={[0.65, 0.006, 6.5]} scale={[1.4, 16.0, 1]} />
          {/* Rustic log cabin with smoking chimney */}
          <LogCabin p={[1.8, 0, 6.5]} s={0.9} />
          {/* Bob Ross's outdoor painting easel (Positioned at X=0.20, Bob is at X=-0.65 -> 100% UNBLOCKED!) */}
          <StudioEasel p={[0.20, 0, 7.15]} ry={-0.12} step={7} />
          {/* Majestic mountain range BEHIND at Z=3.5 */}
          <group position={[0, 2.8, 3.5]}>
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_ROCK_MAT} position={[-2.4, 0, 0]} scale={[4.2, 5.6, 2.0]} />
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_SNOW_MAT} position={[-2.4, 1.6, 0.05]} scale={[2.1, 2.7, 1.9]} />
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_ROCK_MAT} position={[1.2, 0.6, -0.5]} scale={[4.6, 6.2, 2.2]} />
            <mesh geometry={UNIT_CONE} material={MOUNTAIN_SNOW_MAT} position={[1.2, 2.2, -0.45]} scale={[2.3, 3.0, 2.0]} />
          </group>
          {/* Dense pine forest */}
          <PineTree p={[-1.6, 0, 7.2]} s={1.25} />
          <PineTree p={[-0.85, 0, 5.8]} s={1.05} />
          <PineTree p={[0.75, 0, 5.5]} s={1.4} />
          <PineTree p={[1.2, 0, 7.4]} s={1.15} />
          {/* Drifting "happy little clouds" across morning sky */}
          {(() => {
            const drift = (f - S.happy_clouds) * 0.008;
            return (
              <>
                <HappyCloud p={[-1.2 + drift, 3.4, 5.0]} s={1.15} />
                <HappyCloud p={[0.6 + drift * 0.8, 3.6, 5.2]} s={0.95} />
                <HappyCloud p={[0.0 + drift * 1.1, 3.0, 4.8]} s={0.8} />
                <HappyCloud p={[-2.2 + drift * 0.9, 3.2, 5.4]} s={0.85} />
                <HappyCloud p={[1.8 + drift * 0.7, 3.5, 4.9]} s={1.0} />
              </>
            );
          })()}
        </group>
      )}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
