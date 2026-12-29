import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE) if os.path.basename(HERE) == 'scripts' else HERE
SET_PATH = os.path.join(ROOT, '.agents', 'skills', 'animated-shorts-kit', 'code', 'src', 'videos', '10_rainmaker', 'set.tsx')

SET_TSX = '''// 3D Set & Environments for 10_rainmaker (The Rainmaker Who Drowned San Diego)
// Universal Rule 18: Literal narrative set theming & rich distinct environments
// Universal Rule 20: Inverted-hull dark plum outline shading (BackSide)
// Universal Rule 21: Seated character kinematics & seat depth staging
// Empirically calibrated against 165 reference frames in /ref (stone masonry, organic pine trees, dynamic weather, props)
import React, {useMemo} from 'react';
import * as THREE from 'three';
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
// SHARED GEOMETRIES & CONSTANTS
// =====================================================================
const NOINK = 3;
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
const UNIT_CONE = new THREE.ConeGeometry(0.5, 1, 24);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const UNIT_SPHERE = new THREE.SphereGeometry(0.5, 16, 16);

// =====================================================================
// LOOKTOON MATERIALS & INVERTED-HULL OUTLINE SHADER
// =====================================================================
const INK_OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: '#241726',
  side: THREE.BackSide,
});

const DESERT_DIRT_MAT = lookToon({color: '#c29b68'});
const PARCHED_CRACK_MAT = lookToon({color: '#a8794c'});
const DRY_CORN_MAT = lookToon({color: '#d97706'});
const RESERVOIR_STONE_MAT = lookToon({color: '#57534e'});
const RESERVOIR_MUD_MAT = lookToon({color: '#44403c'});
const WOOD_DARK_MAT = lookToon({color: '#451a03'});
const WOOD_LIGHT_MAT = lookToon({color: '#b45309'});
const BOARDWALK_MAT = lookToon({color: '#cca06e'});
const BRICK_MAT = lookToon({color: '#991b1b'});
const STOREFRONT_CREAM_MAT = lookToon({color: '#fef3c7'});
const STOREFRONT_TEAL_MAT = lookToon({color: '#0f766e'});
const OAK_FLOOR_MAT = lookToon({color: '#cca06e'});
const ROOM_WALL_MAT = lookToon({color: '#f8f6f0'});
const WAINSCOT_MAT = lookToon({color: '#78350f'});
const DESK_OAK_MAT = lookToon({color: '#78350f'});
const CHAIR_LEATHER_MAT = lookToon({color: '#7f1d1d'});
const BLUEPRINT_MAT = lookToon({color: '#1d4ed8'});
const TOWER_TIMBER_MAT = lookToon({color: '#78350f'});
const CAULDRON_IRON_MAT = lookToon({color: '#27272a'});
const TOXIC_BUBBLE_MAT = new THREE.MeshBasicMaterial({color: '#a3e635'});
const TOXIC_YELLOW_MAT = new THREE.MeshBasicMaterial({color: '#fde047'});
const STORM_SKY_MAT = lookToon({color: '#0f172a'});
const STORM_CLOUD_MAT = lookToon({color: '#334155'});
const DAM_STONE_MAT = lookToon({color: '#57534e'});
const WATER_RUSH_MAT = lookToon({color: '#38bdf8'});
const WATER_FOAM_MAT = new THREE.MeshBasicMaterial({color: '#f8fafc'});
const FLOOD_WATER_MAT = lookToon({color: '#0284c7'});
const ROWBOAT_WOOD_MAT = lookToon({color: '#92400e'});
const VINTAGE_CAR_MAT = lookToon({color: '#1e1b4b'});
const MARBLE_STEPS_MAT = lookToon({color: '#cbd5e1'});
const MARBLE_COLUMN_MAT = lookToon({color: '#e2e8f0'});
const LAWSUIT_PAPER_MAT = lookToon({color: '#fef9c3'});
const RED_STAMP_MAT = new THREE.MeshBasicMaterial({color: '#dc2626'});
const BRASS_LAMP_MAT = lookToon({color: '#d97706'});
const GREEN_SHADE_MAT = lookToon({color: '#15803d'});

// =====================================================================
// RICH DYNAMIC CANVAS2D TEXTURES (Painterly plum-ink style)
// =====================================================================

// 1. ORGANIC PINE TREE TEXTURE (Laguna Mountains)
let lagunaPineTex: THREE.CanvasTexture | null = null;
export function getLagunaPineMat(): THREE.MeshBasicMaterial {
  if (!lagunaPineTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 1024);
    const INK = '#241726';

    // Trunk
    g.beginPath();
    g.moveTo(236, 1020);
    g.lineTo(242, 520);
    g.lineTo(270, 520);
    g.lineTo(276, 1020);
    g.closePath();
    g.fillStyle = '#451a03';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = INK;
    g.stroke();

    // 5 Tiered pine boughs
    const tiers = [
      {topY: 80, botY: 280, w: 140},
      {topY: 200, botY: 430, w: 220},
      {topY: 340, botY: 590, w: 300},
      {topY: 480, botY: 750, w: 380},
      {topY: 630, botY: 910, w: 460},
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
        g.quadraticCurveTo((sx1 + sx2) * 0.5, botY + (s % 2 === 0 ? 14 : 7), sx2, botY);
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
      g.strokeStyle = INK;
      g.stroke();
    }

    lagunaPineTex = new THREE.CanvasTexture(c);
    lagunaPineTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: lagunaPineTex, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide});
}

// 2. PARCHED CRACKED DROUGHT TERRAIN TEXTURE (Scene 1 & 2)
let parchedDroughtTex: THREE.CanvasTexture | null = null;
export function getParchedDroughtMat(): THREE.MeshBasicMaterial {
  if (!parchedDroughtTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const INK = '#241726';

    // Sandy baked clay base
    g.fillStyle = '#c29b68';
    g.fillRect(0, 0, 1024, 1024);

    // Deep polygonal dried mud fissures
    g.strokeStyle = INK;
    g.lineWidth = 4;
    for (let i = 0; i < 40; i++) {
      let x = (i % 6) * 170 + 40 + (Math.random() - 0.5) * 50;
      let y = Math.floor(i / 6) * 160 + 40 + (Math.random() - 0.5) * 50;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (Math.random() - 0.5) * 90;
        y += (Math.random() - 0.5) * 90;
        g.lineTo(x, y);
      }
      g.stroke();
    }

    // Dry sand granules & pebble specks
    g.fillStyle = '#a8794c';
    for (let i = 0; i < 1200; i++) {
      g.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);
    }
    // Sunbaked bleach patches
    g.fillStyle = 'rgba(254, 240, 138, 0.12)';
    for (let i = 0; i < 25; i++) {
      g.beginPath();
      g.arc(Math.random() * 1024, Math.random() * 1024, 40 + Math.random() * 50, 0, Math.PI * 2);
      g.fill();
    }

    parchedDroughtTex = new THREE.CanvasTexture(c);
    parchedDroughtTex.colorSpace = THREE.SRGBColorSpace;
    parchedDroughtTex.wrapS = THREE.RepeatWrapping;
    parchedDroughtTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshBasicMaterial({map: parchedDroughtTex});
}

// 3. CYCLOPEAN STONE DAM MASONRY TEXTURE (Scene 2 & 8 - matching castle blocks from /ref)
let damMasonryTex: THREE.CanvasTexture | null = null;
export function getDamMasonryMat(): THREE.MeshBasicMaterial {
  if (!damMasonryTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const INK = '#241726';

    g.fillStyle = '#57534e';
    g.fillRect(0, 0, 1024, 1024);

    const rowH = 96;
    for (let y = 0; y < 1024; y += rowH) {
      g.strokeStyle = INK;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();

      const offset = (Math.floor(y / rowH) % 2) * 110;
      for (let x = offset; x < 1024; x += 220) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + rowH);
        g.stroke();

        // Stone bevel highlight
        g.strokeStyle = 'rgba(245, 245, 244, 0.22)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x + 4, y + 4);
        g.lineTo(x + 216, y + 4);
        g.stroke();

        // Stone shading bottom edge
        g.strokeStyle = 'rgba(28, 25, 23, 0.4)';
        g.beginPath();
        g.moveTo(x + 4, y + rowH - 4);
        g.lineTo(x + 216, y + rowH - 4);
        g.stroke();
      }
    }

    // Mineral water-stain streaks
    g.fillStyle = 'rgba(30, 41, 59, 0.28)';
    for (let i = 0; i < 18; i++) {
      const sx = Math.random() * 1024;
      g.fillRect(sx, 0, 12 + Math.random() * 20, 1024);
    }

    damMasonryTex = new THREE.CanvasTexture(c);
    damMasonryTex.colorSpace = THREE.SRGBColorSpace;
    damMasonryTex.wrapS = THREE.RepeatWrapping;
    damMasonryTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshBasicMaterial({map: damMasonryTex});
}

// 4. 1916 HISTORIC BRICK FACADE & STOREFRONT TEXTURE (Scene 3 & 6)
let brickFacadeTex: THREE.CanvasTexture | null = null;
export function getBrickFacadeMat(): THREE.MeshBasicMaterial {
  if (!brickFacadeTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const INK = '#241726';

    // Warm red-orange historic brick
    g.fillStyle = '#991b1b';
    g.fillRect(0, 0, 1024, 1024);

    const bH = 32;
    const bW = 80;
    for (let y = 0; y < 1024; y += bH) {
      g.strokeStyle = '#450a0a';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();

      const shift = (Math.floor(y / bH) % 2) * (bW / 2);
      for (let x = shift; x < 1024; x += bW) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + bH);
        g.stroke();
      }
    }

    // Large arched double-hung window
    g.fillStyle = '#0f172a';
    g.fillRect(280, 240, 464, 520);
    g.lineWidth = 14;
    g.strokeStyle = INK;
    g.strokeRect(280, 240, 464, 520);

    // Warm interior gaslamp glow through window panes
    g.fillStyle = '#fef08a';
    g.fillRect(300, 260, 200, 220);
    g.fillRect(524, 260, 200, 220);
    g.fillRect(300, 500, 200, 240);
    g.fillRect(524, 500, 200, 240);

    // Window muntin bars
    g.fillStyle = '#f8fafc';
    g.fillRect(500, 240, 24, 520);
    g.fillRect(280, 480, 464, 20);

    // Storefront Banner Sign
    g.fillStyle = '#1e293b';
    g.fillRect(100, 820, 824, 140);
    g.lineWidth = 8;
    g.strokeStyle = INK;
    g.strokeRect(100, 820, 824, 140);
    g.fillStyle = '#facc15';
    g.font = 'bold 44px sans-serif';
    g.textAlign = 'center';
    g.fillText('SAN DIEGO HARDWARE & FEED (1916)', 512, 905);

    brickFacadeTex = new THREE.CanvasTexture(c);
    brickFacadeTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: brickFacadeTex});
}

// 5. WET REFLECTIVE COBBLESTONE & RAIN PUDDLE TEXTURE (Scene 7 & 9 - matching ref 034.png)
let wetCobbleTex: THREE.CanvasTexture | null = null;
export function getWetCobbleMat(): THREE.MeshBasicMaterial {
  if (!wetCobbleTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d')!;
    const INK = '#241726';

    // Dark wet granite base
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 1024, 1024);

    // Cobblestone grid
    for (let y = 0; y < 1024; y += 48) {
      for (let x = 0; x < 1024; x += 64) {
        g.fillStyle = (x + y) % 128 === 0 ? '#334155' : '#0f172a';
        g.fillRect(x + 2, y + 2, 60, 44);
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.strokeRect(x + 2, y + 2, 60, 44);

        // Specular water sheen line on stone crown
        g.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + 8, y + 8);
        g.lineTo(x + 52, y + 8);
        g.stroke();
      }
    }

    // Large flooded puddle reflections with concentric rain ripple rings
    for (let p = 0; p < 6; p++) {
      const px = 180 + p * 150;
      const py = 200 + (p % 3) * 280;
      for (let r = 16; r <= 80; r += 20) {
        g.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(px, py, r, 0, Math.PI * 2);
        g.stroke();
      }
    }

    wetCobbleTex = new THREE.CanvasTexture(c);
    wetCobbleTex.colorSpace = THREE.SRGBColorSpace;
    wetCobbleTex.wrapS = THREE.RepeatWrapping;
    wetCobbleTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshBasicMaterial({map: wetCobbleTex});
}

// 6. VOLUMETRIC SMOKE / CLOUD PUFF TEXTURE
let toxicSmokeTex: THREE.CanvasTexture | null = null;
export function getToxicSmokeMat(): THREE.MeshBasicMaterial {
  if (!toxicSmokeTex && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 128, 128);

    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 60);
    grad.addColorStop(0, 'rgba(234, 179, 8, 0.95)');
    grad.addColorStop(0.5, 'rgba(132, 204, 22, 0.75)');
    grad.addColorStop(0.85, 'rgba(74, 222, 128, 0.35)');
    grad.addColorStop(1, 'rgba(74, 222, 128, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(64, 64, 60, 0, Math.PI * 2);
    g.fill();

    toxicSmokeTex = new THREE.CanvasTexture(c);
    toxicSmokeTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({
    map: toxicSmokeTex,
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

    contactShadowTex = new THREE.CanvasTexture(c);
    contactShadowTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

// =====================================================================
// MODULAR OUTLINED 3D PRIMITIVE HELPERS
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

export const OutlinedCone: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  mat: THREE.Material;
  rot?: [number, number, number];
  outline?: number;
}> = ({p, s, mat, rot = [0, 0, 0], outline = 0.024}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={UNIT_CONE} material={mat} scale={s} castShadow receiveShadow />
    <mesh
      geometry={UNIT_CONE}
      material={INK_OUTLINE_MAT}
      scale={[s[0] + outline, s[1] + outline, s[2] + outline]}
    />
  </group>
);

// High-detail 3D props matching /ref
export const WoodenBarrel: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1.0}) => (
  <group position={p} scale={[s, s, s]}>
    {/* Barrel Body */}
    <OutlinedCylinder p={[0, 0.22, 0]} s={[0.32, 0.44, 0.32]} mat={WOOD_LIGHT_MAT} />
    {/* Iron Hoops */}
    <OutlinedCylinder p={[0, 0.12, 0]} s={[0.33, 0.04, 0.33]} mat={CAULDRON_IRON_MAT} outline={0.012} />
    <OutlinedCylinder p={[0, 0.32, 0]} s={[0.33, 0.04, 0.33]} mat={CAULDRON_IRON_MAT} outline={0.012} />
  </group>
);

export const WoodenCartWheel: React.FC<{p: [number, number, number]; rot?: [number, number, number]}> = ({p, rot = [0, 0, 0]}) => (
  <group position={p} rotation={rot}>
    {/* Rim */}
    <OutlinedCylinder p={[0, 0, 0]} s={[0.55, 0.06, 0.55]} mat={WOOD_DARK_MAT} rot={[Math.PI / 2, 0, 0]} />
    {/* Hub */}
    <OutlinedCylinder p={[0, 0, 0]} s={[0.16, 0.10, 0.16]} mat={CAULDRON_IRON_MAT} rot={[Math.PI / 2, 0, 0]} />
    {/* Spokes */}
    {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang, i) => (
      <OutlinedBox key={i} p={[0, 0, 0]} s={[0.48, 0.03, 0.04]} mat={WOOD_LIGHT_MAT} rot={[0, 0, ang]} />
    ))}
  </group>
);

export const SplitRailFence: React.FC<{p: [number, number, number]; len?: number}> = ({p, len = 2.4}) => (
  <group position={p}>
    {/* Vertical Posts */}
    {[-len / 2, 0, len / 2].map((x, i) => (
      <OutlinedBox key={i} p={[x, 0.40, 0]} s={[0.10, 0.80, 0.10]} mat={WOOD_DARK_MAT} rot={[0, (i % 2) * 0.1, 0]} />
    ))}
    {/* Horizontal Split Rails */}
    <OutlinedBox p={[0, 0.28, 0.02]} s={[len + 0.1, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.02]} />
    <OutlinedBox p={[0, 0.58, -0.02]} s={[len + 0.1, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.01]} />
  </group>
);

export const DryCornstalk: React.FC<{p: [number, number, number]; scale?: number}> = ({p, scale = 1.0}) => (
  <group position={p} scale={[scale, scale, scale]}>
    {/* Main Stalk */}
    <OutlinedCylinder p={[0, 0.45, 0]} s={[0.04, 0.90, 0.04]} mat={DRY_CORN_MAT} rot={[0.05, 0, 0.05]} />
    {/* Curled Leaves */}
    <OutlinedBox p={[-0.14, 0.35, 0]} s={[0.24, 0.03, 0.06]} mat={DRY_CORN_MAT} rot={[0, 0, 0.45]} />
    <OutlinedBox p={[0.14, 0.55, 0]} s={[0.24, 0.03, 0.06]} mat={DRY_CORN_MAT} rot={[0, 0, -0.45]} />
    <OutlinedCone p={[0, 0.88, 0]} s={[0.10, 0.22, 0.10]} mat={DRY_CORN_MAT} />
  </group>
);

// =====================================================================
// MAIN 3D SET COMPONENT (Universal Rule 11 & Rule 18)
// =====================================================================
export const Set: React.FC<P> = ({f}) => {
  const parchedMat = useMemo(() => getParchedDroughtMat(), []);
  const damMat = useMemo(() => getDamMasonryMat(), []);
  const brickMat = useMemo(() => getBrickFacadeMat(), []);
  const wetCobbleMat = useMemo(() => getWetCobbleMat(), []);
  const pineMat = useMemo(() => getLagunaPineMat(), []);
  const shadowMat = useMemo(() => getContactShadowMat(), []);
  const smokeMat = useMemo(() => getToxicSmokeMat(), []);

  return (
    <group>
      {/* -------------------------------------------------------------
          SCENE 1: HOOK DROUGHT (0s - 5.60s)
          Baked parched desert, cracked clay earth, split-rail fence,
          dead corn rows, wooden water pump & trough, desert mesa
      -------------------------------------------------------------- */}
      {f >= S.hook_drought && f < S.empty_reservoirs && (
        <group>
          {/* Ground Terrain with Detailed Cracked Mud Texture */}
          <mesh geometry={UNIT_PLANE} material={parchedMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 7.2]} scale={[16, 16, 1]} receiveShadow />
          
          {/* Weathered Split-Rail Ranch Fence behind characters */}
          <SplitRailFence p={[0.0, 0.0, 6.7]} len={3.6} />

          {/* Row of Dead Curled Cornstalks flanking fence */}
          {[-1.3, -1.0, -0.7, 0.8, 1.1, 1.4].map((x, i) => (
            <DryCornstalk key={i} p={[x, 0.0, 6.55 + (i % 2) * 0.15]} scale={0.9 + (i % 3) * 0.12} />
          ))}

          {/* Rustic Wooden Water Well / Dry Trough (Left) */}
          <group position={[-1.0, 0, 7.15]}>
            <OutlinedBox p={[0, 0.18, 0]} s={[0.55, 0.36, 0.35]} mat={WOOD_DARK_MAT} />
            {/* Iron Hand Pump */}
            <OutlinedCylinder p={[0, 0.45, 0]} s={[0.08, 0.32, 0.08]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0.12, 0.52, 0]} s={[0.22, 0.04, 0.04]} mat={CAULDRON_IRON_MAT} rot={[0, 0, -0.3]} />
          </group>

          {/* Desert Saguaro Cactus (Right Foreground) */}
          <group position={[1.25, 0, 7.0]}>
            <OutlinedCylinder p={[0, 0.65, 0]} s={[0.14, 1.30, 0.14]} mat={lookToon({color: '#4d7c0f'})} />
            <OutlinedCylinder p={[-0.18, 0.75, 0]} s={[0.09, 0.35, 0.09]} mat={lookToon({color: '#4d7c0f'})} rot={[0, 0, 0.5]} />
            <OutlinedCylinder p={[0.18, 0.55, 0]} s={[0.09, 0.35, 0.09]} mat={lookToon({color: '#4d7c0f'})} rot={[0, 0, -0.5]} />
          </group>

          {/* Sunbaked Desert Mesa Ridge Vista (Far Z) */}
          <OutlinedBox p={[-2.8, 1.4, 3.8]} s={[4.2, 2.6, 0.8]} mat={PARCHED_CRACK_MAT} rot={[0, 0.25, 0.08]} />
          <OutlinedBox p={[2.8, 1.2, 3.8]} s={[4.4, 2.2, 0.8]} mat={PARCHED_CRACK_MAT} rot={[0, -0.25, -0.05]} />

          {/* Blazing Scorching Sun Disk */}
          <mesh position={[0.85, 3.3, 4.0]} layers={NOINK}>
            <circleGeometry args={[0.52, 32]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 2: EMPTY RESERVOIRS (5.60s - 11.97s)
          Massive Cyclopean Stone Dam Wall, Dry Mud Basin,
          Timber Gauge Measuring Tower, Dead Stumps, Surveyor Tripod
      -------------------------------------------------------------- */}
      {f >= S.empty_reservoirs && f < S.enter_hatfield && (
        <group>
          {/* Cracked Basin Mud Floor */}
          <mesh geometry={UNIT_PLANE} material={parchedMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 7.2]} scale={[16, 16, 1]} receiveShadow />
          
          {/* Massive Curved Stone Reservoir Dam Wall (Back Z = 5.6) with Stone Masonry Blocks */}
          <group position={[0, 1.2, 5.6]}>
            <mesh geometry={UNIT_PLANE} material={damMat} position={[-1.6, 0, 0]} scale={[3.4, 3.2, 1]} />
            <mesh geometry={UNIT_PLANE} material={damMat} position={[1.6, 0, 0]} scale={[3.4, 3.2, 1]} />
            <OutlinedBox p={[0, 1.5, 0]} s={[7.0, 0.25, 0.6]} mat={RESERVOIR_STONE_MAT} />
          </group>

          {/* Giant Wooden Water Depth Gauge Tower (Right, Z = 6.9) */}
          <group position={[0.65, 0, 6.95]}>
            <OutlinedBox p={[0, 0.80, 0]} s={[0.14, 1.60, 0.14]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.55, 0]} s={[0.42, 0.12, 0.42]} mat={WOOD_LIGHT_MAT} />
            {/* Gauge Marks */}
            {[0.2, 0.5, 0.8, 1.1, 1.4].map((y, idx) => (
              <OutlinedBox key={idx} p={[0, y, 0.08]} s={[0.24, 0.04, 0.02]} mat={STOREFRONT_CREAM_MAT} />
            ))}
            {/* 0% Empty Marker */}
            <OutlinedBox p={[0, 0.15, 0.09]} s={[0.28, 0.14, 0.04]} mat={RED_STAMP_MAT} />
          </group>

          {/* Dead Gnarled Tree Stump in Dried Lakebed */}
          <group position={[-0.85, 0, 7.3]}>
            <OutlinedCylinder p={[0, 0.22, 0]} s={[0.22, 0.44, 0.20]} mat={WOOD_DARK_MAT} rot={[0.1, 0.2, -0.15]} />
            <OutlinedBox p={[-0.18, 0.06, 0]} s={[0.25, 0.08, 0.08]} mat={WOOD_DARK_MAT} rot={[0, 0, 0.3]} />
          </group>

          {/* Surveyor's Brass Theodolite on Tripod (Left) */}
          <group position={[-0.45, 0, 7.15]}>
            {/* Tripod Legs */}
            <OutlinedBox p={[-0.12, 0.30, 0]} s={[0.04, 0.60, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, 0.25]} />
            <OutlinedBox p={[0.12, 0.30, 0]} s={[0.04, 0.60, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, -0.25]} />
            <OutlinedBox p={[0, 0.30, -0.12]} s={[0.04, 0.60, 0.04]} mat={WOOD_DARK_MAT} rot={[-0.25, 0, 0]} />
            {/* Brass Scope */}
            <OutlinedCylinder p={[0, 0.62, 0]} s={[0.07, 0.26, 0.07]} mat={BRASS_LAMP_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 3: ENTER HATFIELD (11.97s - 19.86s)
          1916 Downtown San Diego Streetscape: Raised Wooden Boardwalk,
          Brick Facade with Display Windows & Gold Lettering, Barrels, Cart Wheel
      -------------------------------------------------------------- */}
      {f >= S.enter_hatfield && f < S.the_bargain && (
        <group>
          {/* Raised Wooden Plank Boardwalk Sidewalk */}
          <OutlinedBox p={[0, -0.06, 7.2]} s={[14, 0.12, 3.2]} mat={BOARDWALK_MAT} />

          {/* 1916 Historic Brick Facade Wall with Shop Windows & Signage */}
          <mesh geometry={UNIT_PLANE} material={brickMat} position={[0, 1.5, 5.7]} scale={[5.2, 3.2, 1]} />

          {/* Striped Cloth Awning over Storefront */}
          <group position={[0, 2.3, 6.1]} rotation={[0.35, 0, 0]}>
            <OutlinedBox p={[0, 0, 0]} s={[4.2, 0.08, 0.85]} mat={lookToon({color: '#b91c1c'})} />
            {[-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((x, idx) => (
              <OutlinedBox key={idx} p={[x, 0.01, 0]} s={[0.25, 0.09, 0.85]} mat={STOREFRONT_CREAM_MAT} />
            ))}
          </group>

          {/* Wooden Barrels stacked on boardwalk */}
          <WoodenBarrel p={[-0.95, 0, 7.0]} s={1.1} />
          <WoodenBarrel p={[-1.25, 0, 7.15]} s={0.9} />

          {/* Leaning Wagon Wheel against wall */}
          <WoodenCartWheel p={[1.15, 0.26, 6.75]} rot={[0, -0.3, 0.15]} />

          {/* Ornate Cast-Iron Vintage Streetlight */}
          <group position={[0.88, 0, 7.1]}>
            <OutlinedCylinder p={[0, 1.15, 0]} s={[0.07, 2.30, 0.07]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0, 2.25, 0]} s={[0.26, 0.28, 0.26]} mat={BRASS_LAMP_MAT} />
            {/* Glowing Glass Globe */}
            <mesh position={[0, 2.25, 0]} layers={NOINK}>
              <sphereGeometry args={[0.11, 16, 16]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 4: THE BARGAIN (19.86s - 27.31s)
          Council Room, Oak Wainscoting, Tall Arched Windows with Sunny Sky,
          Executive Mahogany Desk, Brass Banker Lamp, Blueprints, Woodrow Wilson Portrait
      -------------------------------------------------------------- */}
      {f >= S.the_bargain && f < S.chemical_tower && (
        <group>
          {/* Polished Oak Hardwood Floor */}
          <OutlinedBox p={[0, -0.06, 6.8]} s={[10, 0.12, 6.5]} mat={OAK_FLOOR_MAT} />

          {/* Council Chamber Back Wall with Wainscoting & Tall Arched Windows */}
          <group position={[0, 1.6, 5.2]}>
            <OutlinedBox p={[0, 0, 0]} s={[9.0, 3.4, 0.3]} mat={ROOM_WALL_MAT} />
            {/* Dark Oak Wainscoting Panels */}
            <OutlinedBox p={[0, -1.0, 0.06]} s={[9.0, 1.1, 0.08]} mat={WAINSCOT_MAT} />
            <OutlinedBox p={[0, -0.45, 0.08]} s={[9.0, 0.08, 0.10]} mat={WOOD_DARK_MAT} />

            {/* Tall Arched Window showing sunny San Diego outside */}
            <group position={[1.4, 0.3, 0.1]}>
              <OutlinedBox p={[0, 0, 0]} s={[1.2, 1.8, 0.05]} mat={WOOD_DARK_MAT} />
              {/* Window Panes with Sky Blue View */}
              <mesh position={[0, 0, 0.03]} layers={NOINK}>
                <planeGeometry args={[1.05, 1.65]} />
                <meshBasicMaterial color="#7dd3fc" />
              </mesh>
              {/* Window Mullions */}
              <OutlinedBox p={[0, 0, 0.04]} s={[0.04, 1.65, 0.02]} mat={WOOD_DARK_MAT} />
              <OutlinedBox p={[0, 0, 0.04]} s={[1.05, 0.04, 0.02]} mat={WOOD_DARK_MAT} />
            </group>

            {/* Framed Civic Portrait / Map of San Diego County */}
            <group position={[-1.4, 0.4, 0.12]}>
              <OutlinedBox p={[0, 0, 0]} s={[1.10, 1.30, 0.06]} mat={WOOD_DARK_MAT} />
              <mesh position={[0, 0, 0.035]} layers={NOINK}>
                <planeGeometry args={[0.92, 1.12]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </group>
          </group>

          {/* Executive Mahogany Council Desk (Top at Y = 0.50m - Rule 21) */}
          <group position={[0.0, 0, 6.85]}>
            <OutlinedBox p={[0, 0.48, 0]} s={[1.35, 0.06, 0.70]} mat={DESK_OAK_MAT} />
            <OutlinedBox p={[-0.58, 0.22, -0.26]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.58, 0.22, -0.26]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.58, 0.22, 0.26]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.58, 0.22, 0.26]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />

            {/* Brass Banker Lamp with Green Glass Shade */}
            <group position={[-0.48, 0.51, 0.15]}>
              <OutlinedCylinder p={[0, 0.03, 0]} s={[0.12, 0.04, 0.12]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder p={[0, 0.16, 0]} s={[0.03, 0.24, 0.03]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder p={[0, 0.26, 0]} s={[0.18, 0.08, 0.10]} mat={GREEN_SHADE_MAT} rot={[0, 0, Math.PI / 2]} />
            </group>

            {/* Blueprints on Desk */}
            <OutlinedBox p={[-0.08, 0.515, 0]} s={[0.52, 0.01, 0.38]} mat={BLUEPRINT_MAT} />
            {/* $10,000 Contract Document */}
            <OutlinedBox p={[0.34, 0.52, 0.05]} s={[0.30, 0.015, 0.22]} mat={LAWSUIT_PAPER_MAT} />
          </group>

          {/* Mayor's Seating Chair (Positioned behind Mayor at Z = 6.45) (Rule 21) */}
          <group position={[0.0, 0, 6.45]}>
            <OutlinedBox p={[0, 0.48, 0]} s={[0.55, 0.06, 0.45]} mat={CHAIR_LEATHER_MAT} />
            <OutlinedBox p={[0, 0.88, -0.19]} s={[0.55, 0.74, 0.07]} mat={WOOD_DARK_MAT} />
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 5: CHEMICAL TOWER (27.31s - 35.68s)
          20-Foot Timber Trestle Tower in Laguna Mountains,
          Dense Pine Trees, Evaporator Trays, Toxic Chemical Cloud Particles
      -------------------------------------------------------------- */}
      {f >= S.chemical_tower && f < S.gathering_storm && (
        <group>
          {/* Mountain Ridge Terrain */}
          <OutlinedBox p={[0, -0.15, 7.2]} s={[14, 0.3, 14]} mat={DESERT_DIRT_MAT} outline={0.01} />

          {/* Dense Organic Pine Trees flanking tower (Matching /ref) */}
          <mesh geometry={UNIT_PLANE} material={pineMat} position={[-1.75, 1.4, 6.2]} scale={[1.6, 3.2, 1]} />
          <mesh geometry={UNIT_PLANE} material={pineMat} position={[1.85, 1.3, 6.1]} scale={[1.7, 3.4, 1]} />
          <mesh geometry={UNIT_PLANE} material={pineMat} position={[-2.3, 1.1, 5.4]} scale={[1.4, 2.8, 1]} />
          <mesh geometry={UNIT_PLANE} material={pineMat} position={[2.4, 1.0, 5.3]} scale={[1.5, 3.0, 1]} />

          {/* 20-Foot Heavy Timber Tower Structure (Platform top at Y = 1.85m) */}
          <group position={[0.0, 0, 7.35]}>
            {/* 4 Heavy Corner Timbers */}
            <OutlinedBox p={[-0.45, 0.92, -0.45]} s={[0.12, 1.85, 0.12]} mat={TOWER_TIMBER_MAT} />
            <OutlinedBox p={[0.45, 0.92, -0.45]} s={[0.12, 1.85, 0.12]} mat={TOWER_TIMBER_MAT} />
            <OutlinedBox p={[-0.45, 0.92, 0.45]} s={[0.12, 1.85, 0.12]} mat={TOWER_TIMBER_MAT} />
            <OutlinedBox p={[0.45, 0.92, 0.45]} s={[0.12, 1.85, 0.12]} mat={TOWER_TIMBER_MAT} />

            {/* Cross-Bracing Struts */}
            <OutlinedBox p={[0, 0.65, -0.45]} s={[1.05, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.35]} />
            <OutlinedBox p={[0, 0.65, -0.45]} s={[1.05, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.35]} />
            <OutlinedBox p={[0, 1.25, -0.45]} s={[1.05, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, 0.35]} />
            <OutlinedBox p={[0, 1.25, -0.45]} s={[1.05, 0.08, 0.06]} mat={WOOD_LIGHT_MAT} rot={[0, 0, -0.35]} />

            {/* Platform Floor (Hatfield stands at Y = 1.85m) */}
            <OutlinedBox p={[0, 1.85, 0]} s={[1.25, 0.08, 1.25]} mat={WOOD_DARK_MAT} />
            {/* Platform Safety Railings */}
            <OutlinedBox p={[0, 2.15, -0.58]} s={[1.25, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[0, 2.15, 0.58]} s={[1.25, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />

            {/* Galvanized Chemical Boiling Trays atop tower */}
            <OutlinedBox p={[-0.32, 1.95, -0.22]} s={[0.42, 0.12, 0.38]} mat={CAULDRON_IRON_MAT} />
            <OutlinedBox p={[0.32, 1.95, -0.22]} s={[0.42, 0.12, 0.38]} mat={CAULDRON_IRON_MAT} />
            {/* Boiling Toxic Liquid Surface */}
            <mesh position={[-0.32, 2.02, -0.22]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK}>
              <planeGeometry args={[0.38, 0.34]} />
              <meshBasicMaterial color="#a3e635" />
            </mesh>
            <mesh position={[0.32, 2.02, -0.22]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK}>
              <planeGeometry args={[0.38, 0.34]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>

            {/* Twin Smoking Stovepipes */}
            <OutlinedCylinder p={[-0.42, 2.25, 0.28]} s={[0.10, 0.65, 0.10]} mat={CAULDRON_IRON_MAT} />
            <OutlinedCylinder p={[0.42, 2.25, 0.28]} s={[0.10, 0.65, 0.10]} mat={CAULDRON_IRON_MAT} />
          </group>

          {/* Billowing Toxic Chemical Clouds drifting upward */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const phase = ((f * 1.5 + i * 28) % 150) / 150;
            const y = 2.4 + phase * 1.6;
            const x = (i % 2 === 0 ? -0.35 : 0.35) + Math.sin(phase * 4 + i) * 0.25;
            const scale = 0.5 + phase * 0.9;
            return (
              <mesh key={i} geometry={UNIT_PLANE} material={smokeMat} position={[x, y, 7.3]} scale={[scale, scale, 1]} layers={NOINK} />
            );
          })}
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 6: GATHERING STORM (35.68s - 40.17s)
          Twilight Town Square, Historic Buildings, Flickering Gaslamps,
          Dramatic Volumetric Storm Clouds Turning Pitch-Black
      -------------------------------------------------------------- */}
      {f >= S.gathering_storm && f < S.the_deluge && (
        <group>
          {/* Darkening Ground Cobblestone */}
          <mesh geometry={UNIT_PLANE} material={wetCobbleMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 7.2]} scale={[16, 16, 1]} receiveShadow />

          {/* Historic Downtown Buildings under Twilight */}
          <mesh geometry={UNIT_PLANE} material={brickMat} position={[-1.6, 1.4, 5.8]} scale={[3.8, 3.0, 1]} />
          <mesh geometry={UNIT_PLANE} material={brickMat} position={[1.6, 1.4, 5.8]} scale={[3.8, 3.0, 1]} />

          {/* Massive Pitch-Black Storm Clouds rolling across upper sky */}
          <group position={[0, 2.6, 5.0]}>
            {[-1.8, -0.9, 0, 0.9, 1.8].map((x, idx) => (
              <OutlinedBox key={idx} p={[x, 0.4 + (idx % 2) * 0.2, 0]} s={[1.6, 1.1, 0.6]} mat={STORM_CLOUD_MAT} />
            ))}
            {/* Flashes of lightning rim highlight */}
            {(f % 24 < 3) && (
              <mesh position={[0, 0.5, 0.4]} layers={NOINK}>
                <planeGeometry args={[6.0, 1.8]} />
                <meshBasicMaterial color="#e0f2fe" transparent opacity={0.65} />
              </mesh>
            )}
          </group>

          {/* Swaying Gas Streetlamp with warm amber light */}
          <group position={[0.95, 0, 6.95]}>
            <OutlinedCylinder p={[0, 1.15, 0]} s={[0.07, 2.30, 0.07]} mat={CAULDRON_IRON_MAT} />
            <mesh position={[0, 2.25, 0]} layers={NOINK}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 7: THE DELUGE (40.17s - 45.60s)
          29 Straight Days of Rain: Wet Reflective Cobblestones,
          Rain Sheets, Gushing Downspout with Water Foam, Swaying Lantern
      -------------------------------------------------------------- */}
      {f >= S.the_deluge && f < S.dam_burst && (
        <group>
          {/* Glossy Wet Puddled Cobblestone Surface */}
          <mesh geometry={UNIT_PLANE} material={wetCobbleMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 7.2]} scale={[16, 16, 1]} receiveShadow />

          {/* Waterlogged City Wall with Drain Spout */}
          <mesh geometry={UNIT_PLANE} material={brickMat} position={[0, 1.5, 5.7]} scale={[5.4, 3.2, 1]} />

          {/* Gushing Drainage Pipe pouring foaming water into gutter */}
          <group position={[-1.1, 1.2, 6.4]}>
            <OutlinedCylinder p={[0, 0, 0]} s={[0.14, 1.8, 0.14]} mat={CAULDRON_IRON_MAT} />
            {/* Water Cascade */}
            <mesh position={[0.08, -0.6, 0]} layers={NOINK}>
              <cylinderGeometry args={[0.08, 0.12, 1.2, 12]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
            </mesh>
            {/* Splash Foam */}
            <mesh position={[0.08, -1.18, 0]} layers={NOINK}>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Multi-plane Directional Rain Sheets */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const rx = -1.6 + (i * 0.45);
            const ry = 0.5 + Math.sin(f * 0.4 + i) * 0.2;
            return (
              <mesh key={i} position={[rx, ry, 6.8 + (i % 3) * 0.3]} rotation={[0, 0, -0.22]} layers={NOINK}>
                <planeGeometry args={[0.04, 2.4]} />
                <meshBasicMaterial color="#bae6fd" transparent opacity={0.55} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 8: DAM BURST (45.60s - 53.23s)
          Lower Otay Dam Cracks Wide Open: Massive Cyclopean Granite Blocks,
          Jagged Center Fracture, High-Pressure Water Jet Torrents, Warning Bell Shack
      -------------------------------------------------------------- */}
      {f >= S.dam_burst && f < S.flooded_city && (
        <group>
          {/* Lower Otay Dam Massive Granite Masonry Face (Matching /ref) */}
          <group position={[0, 1.1, 6.2]}>
            {/* Left Dam Wing */}
            <mesh geometry={UNIT_PLANE} material={damMat} position={[-1.6, 0, 0]} scale={[3.2, 2.8, 1]} />
            {/* Right Dam Wing */}
            <mesh geometry={UNIT_PLANE} material={damMat} position={[1.6, 0, 0]} scale={[3.2, 2.8, 1]} />
            {/* Dam Crest Walkway (Officer stationed at Y = 0.85m) */}
            <OutlinedBox p={[0, 0.82, 0.2]} s={[6.4, 0.18, 0.8]} mat={RESERVOIR_STONE_MAT} />
          </group>

          {/* Catastrophic Center Fracture Breach */}
          <group position={[0.0, 0.4, 6.4]}>
            <OutlinedBox p={[0, 0, 0]} s={[0.85, 1.8, 0.4]} mat={lookToon({color: '#1c1917'})} />
            {/* Roaring Wall of Water spraying forward from breach */}
            <mesh position={[0, -0.1, 0.35]} layers={NOINK}>
              <cylinderGeometry args={[0.35, 0.75, 1.4, 16]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
            </mesh>
            {/* Explosive Foaming Water Mist Spray */}
            <mesh position={[0, -0.65, 0.7]} layers={NOINK}>
              <sphereGeometry args={[0.65, 16, 16]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          </group>

          {/* Dam Guard Shack with Emergency Warning Bell (Left) */}
          <group position={[-1.25, 0.85, 6.3]}>
            <OutlinedBox p={[0, 0.35, 0]} s={[0.55, 0.70, 0.55]} mat={WOOD_DARK_MAT} />
            <OutlinedCone p={[0, 0.82, 0]} s={[0.65, 0.32, 0.65]} mat={WOOD_LIGHT_MAT} />
            {/* Warning Bell */}
            <OutlinedCylinder p={[0.32, 0.45, 0]} s={[0.12, 0.16, 0.12]} mat={BRASS_LAMP_MAT} />
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 9: FLOODED CITY (53.23s - 60.70s)
          Downtown San Diego Completely Submerged: Deep Water Reflections,
          Detailed Clinker Rowboat with Oars, Submerged Model T Car, Floating Crates
      -------------------------------------------------------------- */}
      {f >= S.flooded_city && f < S.payday_return && (
        <group>
          {/* Submerged City Water Surface with Wave Caustics */}
          <mesh geometry={UNIT_PLANE} material={FLOOD_WATER_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 7.2]} scale={[16, 16, 1]} receiveShadow />

          {/* Half-Submerged 1916 Downtown Storefronts */}
          <mesh geometry={UNIT_PLANE} material={brickMat} position={[0, 1.3, 5.7]} scale={[5.6, 2.6, 1]} />

          {/* Detailed Wooden Rowboat (Rowers at Y = 0.15m) */}
          <group position={[0.0, 0.08, 7.3]}>
            {/* Keel & Hull */}
            <OutlinedBox p={[0, 0.08, 0]} s={[1.35, 0.22, 0.65]} mat={ROWBOAT_WOOD_MAT} />
            <OutlinedBox p={[0, 0.19, -0.32]} s={[1.35, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[0, 0.19, 0.32]} s={[1.35, 0.06, 0.06]} mat={WOOD_LIGHT_MAT} />
            {/* Wooden Thwarts / Seats */}
            <OutlinedBox p={[-0.32, 0.14, 0]} s={[0.18, 0.04, 0.62]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.32, 0.14, 0]} s={[0.18, 0.04, 0.62]} mat={WOOD_DARK_MAT} />
            {/* Wooden Oars resting in brass oarlocks */}
            <OutlinedBox p={[-0.2, 0.22, 0.42]} s={[0.95, 0.04, 0.04]} mat={WOOD_LIGHT_MAT} rot={[0, 0.45, -0.25]} />
            <OutlinedBox p={[-0.2, 0.22, -0.42]} s={[0.95, 0.04, 0.04]} mat={WOOD_LIGHT_MAT} rot={[0, -0.45, 0.25]} />
          </group>

          {/* Half-Submerged Vintage 1916 Ford Model T Car (Right background) */}
          <group position={[1.15, -0.05, 6.7]} rotation={[0, -0.35, 0.12]}>
            {/* Cab Body */}
            <OutlinedBox p={[0, 0.32, 0]} s={[0.85, 0.55, 0.65]} mat={VINTAGE_CAR_MAT} />
            {/* Roof */}
            <OutlinedBox p={[0, 0.62, 0]} s={[0.90, 0.06, 0.70]} mat={WOOD_DARK_MAT} />
            {/* Brass Radiator & Headlights sticking out of water */}
            <OutlinedBox p={[-0.45, 0.25, 0]} s={[0.15, 0.38, 0.35]} mat={BRASS_LAMP_MAT} />
            <OutlinedCylinder p={[-0.48, 0.35, -0.16]} s={[0.08, 0.08, 0.08]} mat={STOREFRONT_CREAM_MAT} rot={[0, 0, Math.PI / 2]} />
            <OutlinedCylinder p={[-0.48, 0.35, 0.16]} s={[0.08, 0.08, 0.08]} mat={STOREFRONT_CREAM_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>

          {/* Floating Wooden Debris & Crates drifting in water */}
          <OutlinedBox p={[-1.15, 0.06, 7.1]} s={[0.32, 0.22, 0.32]} mat={WOOD_LIGHT_MAT} rot={[0.1, 0.3, 0.08]} />
          <WoodenBarrel p={[-0.75, -0.02, 6.8]} s={0.8} />
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 10: PAYDAY RETURN (60.70s - 67.31s)
          Classical Neoclassical City Hall Portico: Stone Steps,
          Grand Fluted Columns, Carved Pediment, Bronze Doors, Flower Urns
      -------------------------------------------------------------- */}
      {f >= S.payday_return && f < S.the_bill && (
        <group>
          {/* Broad Marble Entrance Plaza */}
          <OutlinedBox p={[0, -0.1, 7.2]} s={[12, 0.2, 10]} mat={MARBLE_STEPS_MAT} />

          {/* Tiered Classical Stone Steps (Y = 0.14m, Y = 0.28m) */}
          <OutlinedBox p={[0, 0.07, 7.2]} s={[3.2, 0.14, 1.4]} mat={MARBLE_STEPS_MAT} />
          <OutlinedBox p={[0, 0.21, 6.6]} s={[3.2, 0.14, 1.4]} mat={MARBLE_STEPS_MAT} />
          <OutlinedBox p={[0, 0.35, 6.0]} s={[3.2, 0.14, 1.4]} mat={MARBLE_STEPS_MAT} />

          {/* Grand Neoclassical Portico Columns & Pediment */}
          <group position={[0, 1.8, 5.8]}>
            {/* Fluted Stone Columns */}
            <OutlinedCylinder p={[-1.25, 0, 0]} s={[0.22, 2.8, 0.22]} mat={MARBLE_COLUMN_MAT} />
            <OutlinedCylinder p={[-0.45, 0, 0]} s={[0.22, 2.8, 0.22]} mat={MARBLE_COLUMN_MAT} />
            <OutlinedCylinder p={[0.45, 0, 0]} s={[0.22, 2.8, 0.22]} mat={MARBLE_COLUMN_MAT} />
            <OutlinedCylinder p={[1.25, 0, 0]} s={[0.22, 2.8, 0.22]} mat={MARBLE_COLUMN_MAT} />

            {/* Classical Entablature & Pediment */}
            <OutlinedBox p={[0, 1.48, 0]} s={[3.4, 0.24, 0.6]} mat={MARBLE_COLUMN_MAT} />
            <OutlinedBox p={[0, 1.72, 0]} s={[2.8, 0.24, 0.5]} mat={MARBLE_STEPS_MAT} />

            {/* Heavy Arched Bronze City Hall Entrance Doors */}
            <OutlinedBox p={[0, -0.2, -0.2]} s={[1.6, 2.2, 0.1]} mat={lookToon({color: '#78350f'})} />
            <OutlinedBox p={[-0.38, -0.2, -0.14]} s={[0.65, 2.0, 0.04]} mat={lookToon({color: '#b45309'})} />
            <OutlinedBox p={[0.38, -0.2, -0.14]} s={[0.65, 2.0, 0.04]} mat={lookToon({color: '#b45309'})} />
          </group>

          {/* Stone Balustrades and Flower Urns flanking steps */}
          <group position={[-1.6, 0.35, 6.8]}>
            <OutlinedBox p={[0, 0.2, 0]} s={[0.35, 0.65, 1.8]} mat={MARBLE_STEPS_MAT} />
            <OutlinedCone p={[0, 0.62, 0]} s={[0.42, 0.32, 0.42]} mat={lookToon({color: '#dc2626'})} />
          </group>
          <group position={[1.6, 0.35, 6.8]}>
            <OutlinedBox p={[0, 0.2, 0]} s={[0.35, 0.65, 1.8]} mat={MARBLE_STEPS_MAT} />
            <OutlinedCone p={[0, 0.62, 0]} s={[0.42, 0.32, 0.42]} mat={lookToon({color: '#dc2626'})} />
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          SCENE 11: THE BILL (67.31s - 74.40s)
          Mayor\'s Inner Executive Sanctum: Floor-to-Ceiling Mahogany Bookshelves,
          Persian Rug, Roll-Top Desk, $3.5 Million Lawsuit Document, Coat Rack
      -------------------------------------------------------------- */}
      {f >= S.the_bill && (
        <group>
          {/* Parquet Hardwood Floor */}
          <OutlinedBox p={[0, -0.06, 6.8]} s={[10, 0.12, 6.5]} mat={OAK_FLOOR_MAT} />

          {/* Persian Area Rug under meeting area */}
          <mesh position={[0, 0.01, 6.8]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK}>
            <planeGeometry args={[2.8, 2.4]} />
            <meshBasicMaterial color="#991b1b" />
          </mesh>

          {/* Back Wall with Tall Mahogany Bookshelves Lined with Legal Books */}
          <group position={[0, 1.6, 5.2]}>
            <OutlinedBox p={[0, 0, 0]} s={[9.0, 3.4, 0.3]} mat={ROOM_WALL_MAT} />

            {/* Large Bookshelf Unit (Right) */}
            <group position={[1.4, 0.1, 0.15]}>
              <OutlinedBox p={[0, 0, 0]} s={[1.8, 2.6, 0.45]} mat={WOOD_DARK_MAT} />
              {/* Colorful Book Spines */}
              {[-0.8, -0.3, 0.2, 0.7].map((y, rowIdx) => (
                <group key={rowIdx} position={[0, y, 0.1]}>
                  {[-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((x, colIdx) => (
                    <OutlinedBox
                      key={colIdx}
                      p={[x, 0, 0]}
                      s={[0.15, 0.35, 0.24]}
                      mat={lookToon({color: (colIdx + rowIdx) % 3 === 0 ? '#1e3a8a' : (colIdx + rowIdx) % 3 === 1 ? '#991b1b' : '#15803d'})}
                    />
                  ))}
                </group>
              ))}
            </group>

            {/* Framed Official Map of Flooded San Diego with Red Disaster Circles */}
            <group position={[-1.4, 0.4, 0.15]}>
              <OutlinedBox p={[0, 0, 0]} s={[1.30, 1.40, 0.06]} mat={WOOD_DARK_MAT} />
              <mesh position={[0, 0, 0.035]} layers={NOINK}>
                <planeGeometry args={[1.12, 1.22]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </group>
          </group>

          {/* Executive Mayor\'s Desk with the $3,500,000 Lawsuit */}
          <group position={[0.0, 0, 6.85]}>
            <OutlinedBox p={[0, 0.48, 0]} s={[1.45, 0.06, 0.75]} mat={DESK_OAK_MAT} />
            <OutlinedBox p={[-0.62, 0.22, -0.28]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.62, 0.22, -0.28]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.62, 0.22, 0.28]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.62, 0.22, 0.28]} s={[0.09, 0.44, 0.09]} mat={WOOD_DARK_MAT} />

            {/* Brass Banker Desk Lamp */}
            <group position={[-0.52, 0.51, 0.18]}>
              <OutlinedCylinder p={[0, 0.03, 0]} s={[0.12, 0.04, 0.12]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder p={[0, 0.16, 0]} s={[0.03, 0.24, 0.03]} mat={BRASS_LAMP_MAT} />
              <OutlinedCylinder p={[0, 0.26, 0]} s={[0.18, 0.08, 0.10]} mat={GREEN_SHADE_MAT} rot={[0, 0, Math.PI / 2]} />
            </group>

            {/* Giant $3,500,000 Lawsuit Document with Red "SUMMONS" Stamp */}
            <group position={[0.08, 0.52, 0.0]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.42, 0.015, 0.32]} mat={LAWSUIT_PAPER_MAT} />
              <OutlinedBox p={[0, 0.01, 0]} s={[0.26, 0.01, 0.12]} mat={RED_STAMP_MAT} />
            </group>
          </group>

          {/* Wooden Coat Stand with Hat & Trenchcoat (Left) */}
          <group position={[-1.25, 0, 6.7]}>
            <OutlinedCylinder p={[0, 0.95, 0]} s={[0.06, 1.90, 0.06]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.75, 0]} s={[0.32, 0.04, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, 0.35]} />
            <OutlinedBox p={[0, 1.75, 0]} s={[0.32, 0.04, 0.04]} mat={WOOD_DARK_MAT} rot={[0, 0, -0.35]} />
            {/* Fedora Hat */}
            <OutlinedCone p={[0, 1.95, 0]} s={[0.24, 0.18, 0.24]} mat={lookToon({color: '#1e293b'})} />
          </group>
        </group>
      )}

      {/* -------------------------------------------------------------
          CONTACT SHADOWS (Universal Visual Rule 5)
          Smooth feathered 5-stop radial gradient contact shadows
      -------------------------------------------------------------- */}
      {/* Dynamic contact shadow discs beneath characters and primary props */}
      <mesh position={[-0.45, 0.005, 7.45]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMat} scale={[0.55, 0.55, 1]} layers={NOINK} />
      <mesh position={[0.45, 0.005, 7.45]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMat} scale={[0.55, 0.55, 1]} layers={NOINK} />
    </group>
  );
};

export const SetBefore = Set;
export const SetAfter: React.FC<P> = () => null;
'''

with open(SET_PATH, 'w', encoding='utf-8') as f:
    f.write(SET_TSX)

print(f"Successfully wrote upgraded rich 3D set to {SET_PATH}")
