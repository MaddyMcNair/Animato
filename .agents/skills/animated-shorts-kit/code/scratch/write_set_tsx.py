import os

ROOT = r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato"
SET_TSX_PATH = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "09_liechtenstein", "set.tsx")

content = '''// 3D Set & Environments for 09_liechtenstein (The Army of Eighty-One)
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

const DIRT_PATH_MAT = lookToon({color: '#785338'});
const GRASS_ALPINE_MAT = lookToon({color: '#2d6a4f'});
const PINE_FOLIAGE_MAT = lookToon({color: '#1b4332'});
const PINE_DARK_MAT = lookToon({color: '#0f291e'});
const PINE_TRUNK_MAT = lookToon({color: '#4a2f20'});
const MOUNTAIN_ROCK_MAT = lookToon({color: '#455a64'});
const MOUNTAIN_DARK_MAT = lookToon({color: '#263238'});
const SNOW_PEAK_MAT = lookToon({color: '#f8fafc'});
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

// =====================================================================
// CANVAS2D DYNAMIC TEXTURES (Headlines, Decrees, Signposts, Soldiers)
// =====================================================================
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
    g.strokeRect(10, 10, 1004, 300);

    g.fillStyle = '#facc15';
    g.font = 'bold 54px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('WELCOME HOME HEROES!', 512, 115);

    g.fillStyle = '#ffffff';
    g.font = 'bold 36px "Archivo Black", sans-serif';
    g.fillText('80 DEPARTED -> 81 RETURNED!', 512, 215);

    paradeBannerTexture = new THREE.CanvasTexture(c);
    paradeBannerTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: paradeBannerTexture!, transparent: true});
}

let hookBannerTexture: THREE.CanvasTexture | null = null;
export function getHookBannerMat(): THREE.MeshBasicMaterial {
  if (!hookBannerTexture && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fef3c7';
    g.fillRect(0, 0, 512, 320);
    g.lineWidth = 10;
    g.strokeStyle = '#78350f';
    g.strokeRect(8, 8, 496, 304);

    g.fillStyle = '#78350f';
    g.font = 'bold 36px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('LIECHTENSTEIN', 256, 75);
    g.fillStyle = '#15803d';
    g.font = 'bold 44px "Archivo Black", sans-serif';
    g.fillText('80 WENT OUT', 256, 155);
    g.fillStyle = '#b91c1c';
    g.font = 'bold 44px "Archivo Black", sans-serif';
    g.fillText('81 RETURNED ?', 256, 235);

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
    g.fillStyle = '#d7ccc8';
    g.fillRect(0, 0, 512, 256);
    g.lineWidth = 8;
    g.strokeStyle = '#4e342e';
    g.strokeRect(6, 6, 500, 244);

    g.fillStyle = '#3e2723';
    g.font = 'bold 38px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('<- VADUZ (HOME)', 256, 90);
    g.fillText('ITALY / ALPS ->', 256, 180);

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
    g.font = 'bold 180px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 18;
    g.strokeStyle = '#241726';
    g.strokeText('?', 128, 200);
    g.fillStyle = '#facc15';
    g.fillText('?', 128, 200);
    questionTexture = new THREE.CanvasTexture(c);
    questionTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({map: questionTexture!, transparent: true});
}

// 2.5D SOLDIER CUTOUT TEXTURE (Genuine character art style: NO CYLINDERS!)
let soldierFranzTex: THREE.CanvasTexture | null = null;
let soldierAustrianTex: THREE.CanvasTexture | null = null;

function makeSoldierTex(isAustrian: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, 512, 1024);

  const coat = isAustrian ? '#1e40af' : '#15803d';
  const pants = isAustrian ? '#1e3a8a' : '#14532d';
  const INK = '#241726';

  // Torso / Coat
  g.beginPath();
  g.rect(176, 420, 160, 250);
  g.fillStyle = coat;
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = INK;
  g.stroke();

  // Cross-belts & brass buttons
  g.fillStyle = '#f8fafc';
  g.fillRect(190, 420, 24, 250);
  g.fillRect(298, 420, 24, 250);
  g.fillStyle = '#facc15';
  for (let y = 460; y <= 620; y += 45) {
    g.beginPath();
    g.arc(256, y, 10, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
  }

  // Trousers
  g.beginPath();
  g.rect(186, 670, 65, 230);
  g.rect(261, 670, 65, 230);
  g.fillStyle = pants;
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = INK;
  g.stroke();

  // Boots
  g.beginPath();
  g.rect(176, 900, 75, 80);
  g.rect(261, 900, 75, 80);
  g.fillStyle = '#18181b';
  g.fill();
  g.stroke();

  // Head (ball shape)
  g.beginPath();
  g.arc(256, 310, 95, 0, Math.PI * 2);
  g.fillStyle = '#f8d7be';
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = INK;
  g.stroke();

  // Glossy Eyes with white specular dot
  for (const ex of [220, 292]) {
    g.beginPath();
    g.ellipse(ex, 305, 12, 16, 0, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
    g.beginPath();
    g.arc(ex - 4, 301, 4, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
  }

  // Heavy Wedge Eyebrows
  for (const [bx0, bx1] of [[195, 240], [317, 272]]) {
    g.beginPath();
    g.moveTo(bx0, 280);
    g.lineTo(bx1, 268);
    g.lineTo(bx1, 285);
    g.closePath();
    g.fillStyle = INK;
    g.fill();
  }

  // Mustache
  g.beginPath();
  g.moveTo(256, 345);
  g.quadraticCurveTo(230, 340, 210, 360);
  g.quadraticCurveTo(240, 370, 256, 355);
  g.quadraticCurveTo(272, 370, 302, 360);
  g.quadraticCurveTo(282, 340, 256, 345);
  g.closePath();
  g.fillStyle = '#3a241a';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();

  // Cap with gold band
  g.beginPath();
  g.ellipse(256, 235, 110, 45, 0, 0, Math.PI * 2);
  g.fillStyle = coat;
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = '#facc15';
  g.fillRect(150, 235, 212, 18);

  // Slung Musket with bayonet
  g.fillStyle = '#3e2723';
  g.fillRect(360, 180, 16, 680);
  g.fillStyle = '#94a3b8';
  g.fillRect(362, 90, 12, 110);
  g.fillStyle = '#facc15';
  g.fillRect(358, 200, 20, 15);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function getSoldierMat(isAustrian = false): THREE.MeshBasicMaterial {
  if (typeof document === 'undefined') return new THREE.MeshBasicMaterial();
  if (isAustrian) {
    if (!soldierAustrianTex) soldierAustrianTex = makeSoldierTex(true);
    return new THREE.MeshBasicMaterial({map: soldierAustrianTex, transparent: true, side: THREE.DoubleSide});
  } else {
    if (!soldierFranzTex) soldierFranzTex = makeSoldierTex(false);
    return new THREE.MeshBasicMaterial({map: soldierFranzTex, transparent: true, side: THREE.DoubleSide});
  }
}

// 2.5D SOLDIER RIG INSTANCE
export const Soldier2D: React.FC<{
  p: [number, number, number];
  scale?: number;
  f?: number;
  isAustrian?: boolean;
  peeking?: boolean;
}> = ({p, scale = 1.0, f = 0, isAustrian = false, peeking = false}) => {
  const bob = f > 0 ? Math.abs(Math.sin((f + p[0] * 10) * 0.35)) * 0.03 : 0;
  const mat = useMemo(() => getSoldierMat(isAustrian), [isAustrian]);
  return (
    <group position={[p[0], p[1] + bob, p[2]]} scale={[scale * 0.85, scale * 1.7, 1]}>
      <mesh geometry={UNIT_PLANE} material={mat} layers={NOINK} position={[0, 0.5, 0]} />
      {peeking && (
        <mesh
          geometry={UNIT_PLANE}
          material={getQuestionMarkMat()}
          position={[0, 1.15, 0.05]}
          scale={[0.5, 0.5, 1]}
          layers={NOINK}
        />
      )}
    </group>
  );
};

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
export const PineTree: React.FC<{p: [number, number, number]; scale?: number}> = ({
  p,
  scale = 1,
}) => (
  <group position={p} scale={scale}>
    {/* Trunk */}
    <OutlinedCyl p={[0, 0.6, 0]} s={[0.22, 1.2, 0.22]} mat={PINE_TRUNK_MAT} />
    {/* Tiered boughs with plum inverted-hull outlines */}
    <OutlinedCone p={[0, 1.5, 0]} s={[1.8, 1.4, 1.8]} mat={PINE_FOLIAGE_MAT} />
    <OutlinedCone p={[0, 2.3, 0]} s={[1.45, 1.3, 1.45]} mat={PINE_FOLIAGE_MAT} />
    <OutlinedCone p={[0, 3.0, 0]} s={[1.1, 1.15, 1.1]} mat={PINE_DARK_MAT} />
    <OutlinedCone p={[0, 3.65, 0]} s={[0.7, 0.95, 0.7]} mat={PINE_FOLIAGE_MAT} />
  </group>
);

export const AlpineMountains: React.FC<{z?: number}> = ({z = 1.0}) => (
  <group position={[0, 0, z]}>
    {[-5.0, -2.5, 0.0, 2.5, 5.0].map((x, i) => (
      <group key={i} position={[x, 0, (i % 2) * -0.6]}>
        <OutlinedCone
          p={[0, 3.0 + (i % 3) * 0.6, 0]}
          s={[3.8, 6.0 + (i % 2) * 1.2, 2.2]}
          mat={i % 2 === 0 ? MOUNTAIN_ROCK_MAT : MOUNTAIN_DARK_MAT}
        />
        <mesh
          geometry={UNIT_CONE}
          material={SNOW_PEAK_MAT}
          position={[0, 4.8 + (i % 3) * 0.6, 0.05]}
          scale={[1.5, 2.2, 1.5]}
        />
      </group>
    ))}
  </group>
);

export const DriftingClouds: React.FC<{f: number}> = ({f}) => {
  return (
    <group position={[0, 0, 3.0]}>
      {[-4.0, -1.5, 1.2, 3.8].map((cx, i) => {
        const xDrift = ((cx + (f * 0.005) + i * 2.5) % 12.0) - 6.0;
        return (
          <group key={i} position={[xDrift, 3.8 + (i % 2) * 0.4, 0]}>
            <mesh geometry={UNIT_CONE} material={SNOW_PEAK_MAT} scale={[1.8, 0.7, 0.8]} />
            <mesh geometry={UNIT_CONE} material={SNOW_PEAK_MAT} position={[0.6, 0.15, 0.1]} scale={[1.2, 0.8, 0.8]} />
            <mesh geometry={UNIT_CONE} material={SNOW_PEAK_MAT} position={[-0.6, 0.1, 0.1]} scale={[1.3, 0.75, 0.8]} />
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
// PROCEDURAL MARCHING ARMY COLUMN (Real 2.5D Characters!)
// =====================================================================
export const MarchingArmyColumn: React.FC<{
  f: number;
  positions: [number, number, number][];
  includeAustrian?: boolean;
}> = ({f, positions, includeAustrian = false}) => (
  <group>
    {positions.map(([x, y, z], idx) => {
      const isAustrian = includeAustrian && idx === positions.length - 1;
      return (
        <Soldier2D
          key={idx}
          p={[x, y, z]}
          scale={0.92}
          f={f + idx * 6}
          isAustrian={isAustrian}
        />
      );
    })}
  </group>
);

// =====================================================================
// MAIN 3D SET COMPONENT (All 14 Narrative Scenes)
// =====================================================================
export const Set: React.FC<P> = ({f}) => {
  return (
    <group>
      {/* ------------------------------------------------------------- */}
      {/* 1. HOOK: Alpine Mountain Valley Marching Column                */}
      {/* (Real 2.5D soldiers marching, NO Austrian blue soldier!)       */}
      {/* ------------------------------------------------------------- */}
      {f >= S.hook_friend && f < S.mobilization && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={DIRT_PATH_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.003, 7.3]} scale={[1.6, 8.0, 1]} receiveShadow />
          <AlpineMountains z={1.8} />
          <DriftingClouds f={f} />

          <PineTree p={[-1.4, 0, 6.8]} scale={0.95} />
          <PineTree p={[1.35, 0, 6.7]} scale={1.05} />

          {/* Real 2.5D soldier platoon marching in formation */}
          <MarchingArmyColumn
            f={f}
            positions={[
              [-0.68, 0, 7.0],
              [-1.02, 0, 6.8],
              [-1.38, 0, 6.6],
              [0.68, 0, 7.0],
              [1.02, 0, 6.8],
              [1.38, 0, 6.6],
            ]}
            includeAustrian={false}
          />

          {/* Wooden Milepost & Mystery Signboard ("80 WENT OUT -> 81 RETURNED?") */}
          <group position={[0.42, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.8, 0]} s={[0.08, 1.6, 0.08]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 1.35, 0.05]} s={[0.85, 0.52, 0.06]} mat={WOOD_LIGHT_MAT} />
            <mesh geometry={UNIT_PLANE} material={getHookBannerMat()} position={[0, 1.35, 0.09]} scale={[0.82, 0.48, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. MOBILIZATION: Vaduz Royal Throne Room                       */}
      {/* ------------------------------------------------------------- */}
      {f >= S.mobilization && f < S.inspection && (
        <group>
          <mesh geometry={UNIT_PLANE} material={MARBLE_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={RED_CARPET_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 7.3]} scale={[1.4, 6.0, 1]} receiveShadow />

          {/* Royal Palace Stone Arched Wall & Velvet Drapes */}
          <OutlinedBox p={[0, 2.2, 5.8]} s={[6.5, 4.4, 0.3]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[-1.2, 2.4, 5.9]} s={[0.8, 3.8, 0.15]} mat={RED_CARPET_MAT} />
          <OutlinedBox p={[1.2, 2.4, 5.9]} s={[0.8, 3.8, 0.15]} mat={RED_CARPET_MAT} />

          {/* Royal Golden Throne */}
          <group position={[0, 0, 6.4]}>
            <OutlinedBox p={[0, 0.35, 0]} s={[1.2, 0.7, 0.9]} mat={THRONE_GOLD_MAT} />
            <OutlinedBox p={[0, 1.3, -0.38]} s={[1.1, 1.4, 0.2]} mat={RED_CARPET_MAT} />
            <OutlinedBox p={[0, 1.95, -0.38]} s={[0.7, 0.4, 0.22]} mat={THRONE_GOLD_MAT} />
          </group>

          {/* Ornate Royal Desk with War Decree (Framed cleanly inside 9:16 at X=0.35) */}
          <group position={[0.35, 0, 7.15]}>
            <OutlinedBox p={[0, 0.42, 0]} s={[0.75, 0.84, 0.55]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.86, 0]} s={[0.82, 0.06, 0.62]} mat={WOOD_LIGHT_MAT} />
            {/* Stand holding the decree towards camera */}
            <mesh geometry={UNIT_PLANE} material={getDecreeMat()} position={[0, 1.25, 0.08]} scale={[0.70, 0.85, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. INSPECTION: Castle Courtyard Inspection                     */}
      {/* ------------------------------------------------------------- */}
      {f >= S.inspection && f < S.mountain_pass && (
        <group>
          <mesh geometry={UNIT_PLANE} material={COBBLESTONE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Castle Wall & Battlement Ramparts */}
          <OutlinedBox p={[0, 2.0, 5.8]} s={[7.0, 4.0, 0.4]} mat={CASTLE_STONE_MAT} />
          {[-2.0, -1.0, 0.0, 1.0, 2.0].map((bx, i) => (
            <OutlinedBox key={i} p={[bx, 4.2, 5.8]} s={[0.6, 0.6, 0.45]} mat={CASTLE_STONE_MAT} />
          ))}

          {/* Castle Watchtower */}
          <OutlinedCyl p={[1.5, 2.6, 6.2]} s={[1.1, 5.2, 1.1]} mat={CASTLE_STONE_MAT} />
          <OutlinedCone p={[1.5, 5.6, 6.2]} s={[1.5, 1.6, 1.5]} mat={MOUNTAIN_DARK_MAT} />

          {/* Inspection ranks of 2.5D soldiers standing at attention */}
          <Soldier2D p={[-0.75, 0, 7.1]} scale={0.92} />
          <Soldier2D p={[-1.15, 0, 7.0]} scale={0.90} />
          <Soldier2D p={[-1.55, 0, 6.9]} scale={0.88} />
          <Soldier2D p={[0.75, 0, 7.1]} scale={0.92} />
          <Soldier2D p={[1.15, 0, 7.0]} scale={0.90} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. MOUNTAIN PASS: High Alps Border Pass                        */}
      {/* ------------------------------------------------------------- */}
      {f >= S.mountain_pass && f < S.no_italians && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={DIRT_PATH_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 7.3]} scale={[1.8, 8.0, 1]} receiveShadow />
          <AlpineMountains z={1.4} />
          <DriftingClouds f={f} />

          {/* Alpine Border Watchtower (Framed inside |X| <= 0.65 at X=0.48) */}
          <group position={[0.48, 0, 7.0]}>
            <OutlinedBox p={[-0.2, 1.0, -0.2]} s={[0.08, 2.0, 0.08]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.2, 1.0, -0.2]} s={[0.08, 2.0, 0.08]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[-0.2, 1.0, 0.2]} s={[0.08, 2.0, 0.08]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0.2, 1.0, 0.2]} s={[0.08, 2.0, 0.08]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 2.0, 0]} s={[0.65, 0.08, 0.65]} mat={WOOD_LIGHT_MAT} />
            <OutlinedBox p={[0, 2.4, 0]} s={[0.62, 0.75, 0.62]} mat={WOOD_LIGHT_MAT} />
            <OutlinedCone p={[0, 3.1, 0]} s={[0.9, 0.85, 0.9]} mat={PINE_FOLIAGE_MAT} />
          </group>

          {/* Border stone marker */}
          <OutlinedBox p={[-0.52, 0.35, 7.2]} s={[0.28, 0.70, 0.28]} mat={CASTLE_STONE_MAT} />
          <PineTree p={[-1.3, 0, 6.7]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. NO ITALIANS: Comical Search Scene!                          */}
      {/* (Soldiers comically looking behind boulders with question marks)*/}
      {/* ------------------------------------------------------------- */}
      {f >= S.no_italians && f < S.no_shots && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.2} />
          <DriftingClouds f={f} />

          {/* Brass Spyglass on Tripod (Framed cleanly at X=0.35) */}
          <group position={[0.35, 0, 7.15]}>
            <OutlinedCyl p={[-0.12, 0.5, -0.08]} s={[0.04, 1.0, 0.04]} mat={WOOD_DARK_MAT} rot={[0.15, 0, -0.15]} />
            <OutlinedCyl p={[0.12, 0.5, -0.08]} s={[0.04, 1.0, 0.04]} mat={WOOD_DARK_MAT} rot={[0.15, 0, 0.15]} />
            <OutlinedCyl p={[0, 0.5, 0.14]} s={[0.04, 1.0, 0.04]} mat={WOOD_DARK_MAT} rot={[-0.2, 0, 0]} />
            <OutlinedCyl p={[0, 1.02, 0]} s={[0.08, 0.55, 0.08]} mat={BRASS_MAT} rot={[0, -0.4, 0.1]} />
          </group>

          {/* Giant mossy boulders with soldiers comically peering behind them! */}
          <group position={[-0.75, 0, 7.1]}>
            <OutlinedBox p={[0, 0.45, 0]} s={[0.75, 0.9, 0.65]} mat={MOUNTAIN_ROCK_MAT} />
            {/* Small soldier ducking behind rock with question mark */}
            <Soldier2D p={[-0.12, 0, -0.15]} scale={0.72} peeking={true} />
          </group>

          <group position={[0.85, 0, 6.9]}>
            <OutlinedBox p={[0, 0.5, 0]} s={[0.85, 1.0, 0.7]} mat={MOUNTAIN_DARK_MAT} />
            <Soldier2D p={[0.15, 0, -0.15]} scale={0.70} peeking={true} />
          </group>

          <PineTree p={[-1.4, 0, 6.6]} scale={1.1} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. NO SHOTS: Peaceful Alpine Fence with Daisy in Musket        */}
      {/* ------------------------------------------------------------- */}
      {f >= S.no_shots && f < S.camping_trip && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.5} />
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
                  <mesh key={i} geometry={UNIT_PLANE} material={SNOW_PEAK_MAT} rotation={[0, 0, (deg * Math.PI) / 180]} scale={[0.22, 0.06, 1]} layers={NOINK} />
                ))}
              </group>
            </group>
          </group>

          <PineTree p={[-1.3, 0, 6.8]} scale={0.95} />
          <PineTree p={[1.25, 0, 6.7]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. CAMPING TRIP: Huge Panoramic Sunset Campsite Pan-Out!       */}
      {/* (Multiple tents, smoking campfire, bustling encampment)        */}
      {/* ------------------------------------------------------------- */}
      {f >= S.camping_trip && f < S.beer_cards && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.4} />

          {/* Multiple canvas A-frame tents across the alpine plateau */}
          <CanvasTent p={[-1.15, 0, 6.9]} scale={0.95} rot={[0, 0.25, 0]} />
          <CanvasTent p={[1.15, 0, 6.8]} scale={0.92} rot={[0, -0.30, 0]} />
          <CanvasTent p={[-1.85, 0, 6.3]} scale={0.85} rot={[0, 0.45, 0]} />
          <CanvasTent p={[1.75, 0, 6.2]} scale={0.82} rot={[0, -0.40, 0]} />

          {/* Center Stone Fire Pit with Glowing Embers */}
          <group position={[0.08, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.08, 0]} s={[0.55, 0.16, 0.55]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_CYL} material={CAMPFIRE_EMBER_MAT} position={[0, 0.12, 0]} scale={[0.42, 0.08, 0.42]} />
            {/* Iron cooking tripod & hanging kettle */}
            <OutlinedCyl p={[-0.18, 0.6, -0.12]} s={[0.03, 1.25, 0.03]} mat={WOOD_DARK_MAT} rot={[0.2, 0, -0.2]} />
            <OutlinedCyl p={[0.18, 0.6, -0.12]} s={[0.03, 1.25, 0.03]} mat={WOOD_DARK_MAT} rot={[0.2, 0, 0.2]} />
            <OutlinedCyl p={[0, 0.6, 0.18]} s={[0.03, 1.25, 0.03]} mat={WOOD_DARK_MAT} rot={[-0.25, 0, 0]} />
            <OutlinedCyl p={[0, 0.65, 0]} s={[0.22, 0.22, 0.22]} mat={CASTLE_STONE_MAT} />
          </group>

          {/* Soldiers walking around, relaxing, carrying wood */}
          <Soldier2D p={[-0.75, 0, 6.8]} scale={0.88} />
          <Soldier2D p={[0.82, 0, 6.7]} scale={0.85} />

          <PineTree p={[-2.4, 0, 6.0]} scale={1.2} />
          <PineTree p={[2.3, 0, 5.9]} scale={1.15} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 8. BEER & CARDS: Sunset Campfire Feast (Rule 21 Compliant!)    */}
      {/* ------------------------------------------------------------- */}
      {f >= S.beer_cards && f < S.austrian_officer && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.5} />

          {/* Canvas tent visible behind soldiers */}
          <CanvasTent p={[0, 0, 6.3]} scale={1.1} />

          {/* Rule 21 Seating: Log Stools behind characters (top at Y=0.49, center at Z=7.09) */}
          <group position={[-0.42, 0, 7.09]}>
            <OutlinedCyl p={[0, 0.245, 0]} s={[0.42, 0.49, 0.42]} mat={PINE_TRUNK_MAT} />
          </group>
          <group position={[0.42, 0, 7.09]}>
            <OutlinedCyl p={[0, 0.245, 0]} s={[0.42, 0.49, 0.42]} mat={PINE_TRUNK_MAT} />
          </group>

          {/* Center Campfire */}
          <group position={[0, 0, 7.35]}>
            <OutlinedCyl p={[0, 0.08, 0]} s={[0.55, 0.16, 0.55]} mat={CASTLE_STONE_MAT} />
            <mesh geometry={UNIT_CYL} material={CAMPFIRE_EMBER_MAT} position={[0, 0.12, 0]} scale={[0.42, 0.08, 0.42]} />
            {/* Long roasting stick holding sizzling sausages */}
            <group position={[0.15, 0.52, -0.05]} rotation={[-0.25, 0, 0.35]}>
              <OutlinedCyl p={[0, 0, 0]} s={[0.02, 0.95, 0.02]} mat={WOOD_DARK_MAT} />
              <OutlinedCyl p={[0, 0.45, 0.02]} s={[0.07, 0.22, 0.07]} mat={RED_CARPET_MAT} rot={[0, 0, Math.PI / 2]} />
            </group>
          </group>

          {/* Low wooden table in reachable arm space with beer steins & playing cards */}
          <group position={[0, 0, 7.55]}>
            <OutlinedCyl p={[0, 0.22, 0]} s={[0.55, 0.44, 0.55]} mat={WOOD_DARK_MAT} />
            {/* Beer Steins with foamy tops */}
            <OutlinedCyl p={[-0.14, 0.52, 0]} s={[0.08, 0.16, 0.08]} mat={THRONE_GOLD_MAT} />
            <mesh geometry={UNIT_CYL} material={SNOW_PEAK_MAT} position={[-0.14, 0.61, 0]} scale={[0.09, 0.04, 0.09]} />
            <OutlinedCyl p={[0.14, 0.52, 0]} s={[0.08, 0.16, 0.08]} mat={THRONE_GOLD_MAT} />
            <mesh geometry={UNIT_CYL} material={SNOW_PEAK_MAT} position={[0.14, 0.61, 0]} scale={[0.09, 0.04, 0.09]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 9. AUSTRIAN OFFICER: Peeking curiously from behind tent/tree!  */}
      {/* ------------------------------------------------------------- */}
      {f >= S.austrian_officer && f < S.pack_up && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.4} />

          {/* Campsite edge tent and pine tree where Austrian friend peeks */}
          <CanvasTent p={[0.65, 0, 6.9]} scale={1.05} rot={[0, -0.35, 0]} />
          <PineTree p={[1.2, 0, 6.7]} scale={1.15} />

          {/* Signpost ("<- VADUZ / ITALY ->") */}
          <group position={[-0.52, 0, 7.15]}>
            <OutlinedCyl p={[0, 0.75, 0]} s={[0.08, 1.5, 0.08]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getTrailSignMat()} position={[0, 1.25, 0.05]} scale={[0.75, 0.38, 1]} />
          </group>

          <PineTree p={[-1.4, 0, 6.6]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 10. PACK UP: Breaking Camp & Packing Gear                     */}
      {/* ------------------------------------------------------------- */}
      {f >= S.pack_up && f < S.tag_along && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.4} />
          <DriftingClouds f={f} />

          {/* Wooden transport crates & rolled canvas gear (Clearly framed at X=0.38) */}
          <group position={[0.38, 0, 7.15]}>
            <OutlinedBox p={[0, 0.28, 0]} s={[0.60, 0.56, 0.50]} mat={WOOD_DARK_MAT} />
            <OutlinedBox p={[0, 0.68, 0.02]} s={[0.48, 0.25, 0.40]} mat={WOOD_LIGHT_MAT} />
            {/* Rolled canvas sleeping bedroll */}
            <OutlinedCyl p={[0, 0.88, 0.02]} s={[0.22, 0.52, 0.22]} mat={CANVAS_TENT_MAT} rot={[0, 0, Math.PI / 2]} />
          </group>

          {/* Folded tent frames */}
          <OutlinedCyl p={[-0.55, 0.45, 7.0]} s={[0.06, 1.2, 0.06]} mat={WOOD_DARK_MAT} rot={[0.1, 0, 0.2]} />
          <PineTree p={[-1.3, 0, 6.7]} scale={1.0} />
          <PineTree p={[1.25, 0, 6.6]} scale={1.1} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 11. TAG ALONG: Alpine Crossroads                               */}
      {/* ------------------------------------------------------------- */}
      {f >= S.tag_along && f < S.triumphant_return && (
        <group>
          <mesh geometry={UNIT_PLANE} material={GRASS_ALPINE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={DIRT_PATH_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, 0.003, 7.3]} scale={[1.6, 8.0, 1]} receiveShadow />
          <mesh geometry={UNIT_PLANE} material={DIRT_PATH_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.003, 7.3]} scale={[1.6, 8.0, 1]} receiveShadow />
          <AlpineMountains z={1.4} />

          {/* Wooden Crossroads Signpost */}
          <group position={[0, 0, 7.1]}>
            <OutlinedCyl p={[0, 0.8, 0]} s={[0.09, 1.6, 0.09]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getTrailSignMat()} position={[0, 1.35, 0.06]} scale={[0.82, 0.42, 1]} />
          </group>

          <PineTree p={[-1.4, 0, 6.7]} scale={1.1} />
          <PineTree p={[1.35, 0, 6.6]} scale={1.05} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 12. TRIUMPHANT RETURN: Capital Parade Victory Street           */}
      {/* ------------------------------------------------------------- */}
      {f >= S.triumphant_return && f < S.casualty_math && (
        <group>
          <mesh geometry={UNIT_PLANE} material={COBBLESTONE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Alpine Houses lining the street */}
          <OutlinedBox p={[-1.85, 2.2, 6.8]} s={[1.4, 4.4, 1.8]} mat={CASTLE_STONE_MAT} />
          <OutlinedBox p={[1.85, 2.2, 6.8]} s={[1.4, 4.4, 1.8]} mat={CASTLE_STONE_MAT} />

          {/* Overhead Welcome Banner (Lowered to Y=2.15 to fit cleanly in 9:16!) */}
          <group position={[0, 2.15, 7.0]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.2, 0.65, 0.06]} mat={RED_CARPET_MAT} />
            <mesh geometry={UNIT_PLANE} material={getBannerMat()} position={[0, 0, 0.04]} scale={[2.15, 0.60, 1]} />
          </group>

          {/* Flanking ranks of 2.5D cheering green soldiers */}
          <Soldier2D p={[-0.85, 0, 7.1]} scale={0.92} f={f} />
          <Soldier2D p={[-1.25, 0, 6.9]} scale={0.88} f={f + 5} />
          <Soldier2D p={[0.85, 0, 7.1]} scale={0.92} f={f} />
          <Soldier2D p={[1.25, 0, 6.9]} scale={0.88} f={f + 5} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 13. CASUALTY MATH: Military Strategy Room                      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.casualty_math && f < S.abolished_army && (
        <group>
          <mesh geometry={UNIT_PLANE} material={WOOD_DARK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          {/* Strategy Room Wood Panelled Wall */}
          <OutlinedBox p={[0, 2.2, 5.8]} s={[6.5, 4.4, 0.3]} mat={WOOD_DARK_MAT} />

          {/* Large Strategy Chalkboard at X=0.38 (Alois at X=-0.38, completely unblocked!) */}
          <group position={[0.38, 0, 7.1]}>
            <OutlinedBox p={[0, 1.35, 0]} s={[0.92, 0.72, 0.08]} mat={WOOD_DARK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getChalkboardMat()} position={[0, 1.35, 0.05]} scale={[0.88, 0.68, 1]} />
          </group>

          {/* Wooden desk & strategy maps */}
          <OutlinedBox p={[-0.7, 0.38, 7.0]} s={[0.8, 0.76, 0.55]} mat={WOOD_DARK_MAT} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 14. ABOLISHED ARMY: Sunny Alpine Sun Deckchair Terrace Finale  */}
      {/* (Rule 21 Compliant Deckchair + Lemonade with Wooden Stem)      */}
      {/* ------------------------------------------------------------- */}
      {f >= S.abolished_army && (
        <group>
          <mesh geometry={UNIT_PLANE} material={MARBLE_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} receiveShadow />
          <AlpineMountains z={1.4} />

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
            {/* Seat resting slab (top at Y=0.49, depth=0.65 -> front edge at Z=7.25) */}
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
        <group position={[0.08, 0, 7.15]}>
          {[0, 1, 2, 3].map((idx) => {
            const smokeLife = ((f * 0.04 + idx * 0.25) % 1.0);
            const y = 0.4 + smokeLife * 1.8;
            const x = Math.sin(f * 0.08 + idx) * 0.12 * smokeLife;
            const scale = 0.12 + smokeLife * 0.28;
            return (
              <mesh
                key={idx}
                geometry={UNIT_CONE}
                material={SNOW_PEAK_MAT}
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

with open(SET_TSX_PATH, 'w', encoding='utf-8') as f:
    f.write(content)

print(f"Successfully wrote redesigned set.tsx ({len(content)} bytes)")
