import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {SHOT_START as S} from './timeline';
import type {Stage} from './stage';

// Audio tracks (public/gravity/voice.wav & public/gravity/music.wav)
export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'gravity/voice.wav',
  bed: 'gravity/music.wav',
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
// Open half-cylinder (back-arc shell) for open-cutaway tunnel walls:
// Starts at Math.PI * 0.5 and spans Math.PI, creating a back hemisphere curved wall opening toward +Z
const HALF_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 1, true, Math.PI * 0.5, Math.PI);
const UNIT_CONE = new THREE.ConeGeometry(0.5, 1, 24);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const UNIT_CIRCLE = new THREE.CircleGeometry(0.5, 32);
const UNIT_SPHERE = new THREE.SphereGeometry(0.5, 20, 16);
const UNIT_HALF_SPHERE = new THREE.SphereGeometry(0.5, 24, 16, 0, Math.PI);
const UNIT_RING = new THREE.RingGeometry(0.35, 0.5, 24);
const OPEN_COLLAR = new THREE.RingGeometry(0.55, 0.75, 24);

// Materials with high saturation and distinct TwoTone styling
const INK_OUTLINE_MAT = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
const INK_MAT = new THREE.MeshBasicMaterial({color: INK});
const EARTH_LAND_MAT = new THREE.MeshBasicMaterial({color: '#22c55e'});

// Sci-fi & Industrial Materials
const OBS_FLOOR_MAT = new THREE.MeshBasicMaterial({color: '#1e293b'});
const OBS_TRIM_MAT = new THREE.MeshBasicMaterial({color: '#0f172a'});
const STEEL_GREY_MAT = new THREE.MeshBasicMaterial({color: '#475569'});
const STEEL_LIGHT_MAT = new THREE.MeshBasicMaterial({color: '#94a3b8'});
const HAZARD_YELLOW_MAT = new THREE.MeshBasicMaterial({color: '#eab308'});
const HAZARD_BLACK_MAT = new THREE.MeshBasicMaterial({color: '#18181b'});
const DRILL_RIG_MAT = new THREE.MeshBasicMaterial({color: '#f97316'});
const CONCRETE_PAD_MAT = new THREE.MeshBasicMaterial({color: '#334155'});
const DIRT_GROUND_MAT = new THREE.MeshBasicMaterial({color: '#5c4033'});
const ROCK_MANTLE_MAT = new THREE.MeshBasicMaterial({color: '#7c2d12', side: THREE.DoubleSide});
const ROCK_CRUST_MAT = new THREE.MeshBasicMaterial({color: '#3f3f46', side: THREE.DoubleSide});
const MAGMA_GLOW_MAT = new THREE.MeshBasicMaterial({color: '#ff4500'});
const VACUUM_WALL_MAT = new THREE.MeshBasicMaterial({color: '#1e1b4b', side: THREE.DoubleSide});
const HUD_CYAN_MAT = new THREE.MeshBasicMaterial({color: '#38bdf8'});
const HUD_ORANGE_MAT = new THREE.MeshBasicMaterial({color: '#fb923c'});
const HUD_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#ffffff'});
const HUD_GREEN_MAT = new THREE.MeshBasicMaterial({color: '#22c55e'});
const HUD_RED_MAT = new THREE.MeshBasicMaterial({color: '#ef4444'});
const SONIC_CONE_MAT = new THREE.MeshBasicMaterial({color: '#bae6fd', transparent: true, opacity: 0.35, depthWrite: false});

// Core Materials
const CRYSTAL_BLUE_MAT = new THREE.MeshBasicMaterial({color: '#06b6d4'});
const CRYSTAL_VIOLET_MAT = new THREE.MeshBasicMaterial({color: '#8b5cf6'});
const CRYSTAL_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#f8fafc'});

// Ocean Materials
const OCEAN_WATER_MAT = new THREE.MeshBasicMaterial({color: '#0284c7'});
const OCEAN_FOAM_MAT = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.85});
const BUOY_YELLOW_MAT = new THREE.MeshBasicMaterial({color: '#facc15'});
const BUOY_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#f8fafc'});
const SHARK_FIN_MAT = new THREE.MeshBasicMaterial({color: '#334155'});
const FLOATIE_DONUT_MAT = new THREE.MeshBasicMaterial({color: '#ec4899'});

// Classroom / Lab Materials
const WOOD_OAK_MAT = new THREE.MeshBasicMaterial({color: '#cca06e'});
const WOOD_DARK_MAT = new THREE.MeshBasicMaterial({color: '#451a03'});
const CHALKBOARD_MAT = new THREE.MeshBasicMaterial({color: '#14532d'});
const CHALK_WHITE_MAT = new THREE.MeshBasicMaterial({color: '#f8fafc'});
const CHALK_RED_MAT = new THREE.MeshBasicMaterial({color: '#ef4444'});
const CHALK_YELLOW_MAT = new THREE.MeshBasicMaterial({color: '#fef08a'});
const BRASS_SHINE_MAT = new THREE.MeshBasicMaterial({color: '#eab308'});
const LAB_WALL_MAT = new THREE.MeshBasicMaterial({color: '#f8f6f0'});

// Traffic Materials
const ROAD_ASPHALT_MAT = new THREE.MeshBasicMaterial({color: '#27272a'});
const ROAD_STRIPE_MAT = new THREE.MeshBasicMaterial({color: '#facc15'});
const CAR_RED_MAT = new THREE.MeshBasicMaterial({color: '#dc2626'});
const CAR_TEAL_MAT = new THREE.MeshBasicMaterial({color: '#0d9488'});
const CAR_YELLOW_MAT = new THREE.MeshBasicMaterial({color: '#ca8a04'});
const CAR_GLASS_MAT = new THREE.MeshBasicMaterial({color: '#93c5fd', transparent: true, opacity: 0.7});
const CAR_CHROME_MAT = new THREE.MeshBasicMaterial({color: '#e2e8f0'});
const CAR_TIRE_MAT = new THREE.MeshBasicMaterial({color: '#18181b'});
const TAIL_LIGHT_MAT = new THREE.MeshBasicMaterial({color: '#ef4444'});
const SIGN_POST_MAT = new THREE.MeshBasicMaterial({color: '#475569'});

// Contact shadow texture (feathered radial gradient)
let cachedShadowMat: THREE.MeshBasicMaterial | null = null;
export function getContactShadowMat(): THREE.MeshBasicMaterial {
  if (cachedShadowMat) return cachedShadowMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.40)');
    g.addColorStop(0.45, 'rgba(0, 0, 0, 0.20)');
    g.addColorStop(0.80, 'rgba(0, 0, 0, 0.05)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    cachedShadowMat = new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false});
  }
  return cachedShadowMat || new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.28, depthWrite: false});
}

// Canvas2D Billboard Texture ("PLANET CORE EXPRESS / 40 MIN TO ANTIPODES ↓")
let cachedBillboardMat: THREE.MeshBasicMaterial | null = null;
export function getBillboardMat(): THREE.MeshBasicMaterial {
  if (cachedBillboardMat) return cachedBillboardMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    // Navy blue background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 256);
    // Green border / highway shield header
    ctx.fillStyle = '#15803d';
    ctx.fillRect(12, 12, 488, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Archivo Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PLANET CORE EXPRESS', 256, 47);
    // Core instruction in glowing yellow & cyan
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 32px "Archivo Black", sans-serif';
    ctx.fillText('40 MINUTES TO ANTIPODES', 256, 115);
    // Glowing cyan downward arrow
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('↓↓↓', 256, 195);
    ctx.font = 'bold 18px "Archivo Black", sans-serif';
    ctx.fillText('NO ENGINE REQUIRED', 256, 235);
    const tex = new THREE.CanvasTexture(c);
    cachedBillboardMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedBillboardMat || new THREE.MeshBasicMaterial({color: '#1e3a8a'});
}

// Canvas2D Depth Plinth Texture ("12,742 KM — CORE DIAMETER")
let cachedPlinthMat: THREE.MeshBasicMaterial | null = null;
export function getPlinthMat(): THREE.MeshBasicMaterial {
  if (cachedPlinthMat) return cachedPlinthMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 44px "Archivo Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('12,742 KM', 256, 65);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 24px "Archivo Black", sans-serif';
    ctx.fillText('BOREHOLE DIAMETER', 256, 115);
    const tex = new THREE.CanvasTexture(c);
    cachedPlinthMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedPlinthMat || new THREE.MeshBasicMaterial({color: '#0284c7'});
}

// Canvas2D Earth Transit Telemetry Card ("PLANETARY TRANSIT / DEPTH / VELOCITY")
let cachedEarthHudMat: THREE.MeshBasicMaterial | null = null;
let cachedEarthBrakeHudMat: THREE.MeshBasicMaterial | null = null;
export function getEarthHudMat(braking = false): THREE.MeshBasicMaterial {
  if (braking && cachedEarthBrakeHudMat) return cachedEarthBrakeHudMat;
  if (!braking && cachedEarthHudMat) return cachedEarthHudMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 200;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 512, 200);
    ctx.strokeStyle = braking ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 188);
    ctx.textAlign = 'center';
    ctx.fillStyle = braking ? '#ef4444' : '#38bdf8';
    ctx.font = 'bold 28px "Archivo Black", sans-serif';
    ctx.fillText(braking ? 'GRAVITY BRAKING: ACTIVE' : 'PLANETARY FREEFALL TRANSIT', 256, 45);
    ctx.fillStyle = '#facc15';
    ctx.font = braking ? 'bold 26px "Archivo Black", sans-serif' : 'bold 36px "Archivo Black", sans-serif';
    ctx.fillText(braking ? 'VELOCITY: 28,000 -> 0 KM/H' : 'VELOCITY: 28,000 KM/H', 256, 105);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(braking ? 'ANTIPODAL ARRIVAL IN 19 MIN' : 'BOREHOLE DIAMETER: 12,742 KM', 256, 155);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({map: tex});
    if (braking) cachedEarthBrakeHudMat = mat;
    else cachedEarthHudMat = mat;
    return mat;
  }
  return new THREE.MeshBasicMaterial({color: braking ? '#b91c1c' : '#0284c7'});
}

// Canvas2D Speedometer HUD Ring Texture ("28,000 KM/H / MACH 23")
let cachedSpeedoHudMat: THREE.MeshBasicMaterial | null = null;
export function getSpeedoHudMat(): THREE.MeshBasicMaterial {
  if (cachedSpeedoHudMat) return cachedSpeedoHudMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 140;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 128);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 42px "Archivo Black", sans-serif';
    ctx.fillText('28,000 KM/H', 256, 55);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 26px "Archivo Black", sans-serif';
    ctx.fillText('MACH 23 HYPERSONIC', 256, 105);
    const tex = new THREE.CanvasTexture(c);
    cachedSpeedoHudMat = new THREE.MeshBasicMaterial({map: tex});
  }
  return cachedSpeedoHudMat || new THREE.MeshBasicMaterial({color: '#f97316'});
}

// Canvas2D Chalkboard Textures
let cachedChalkboardNormalMat: THREE.MeshBasicMaterial | null = null;
let cachedChalkboardRedXMat: THREE.MeshBasicMaterial | null = null;
export function getChalkboardMat(hasRedX = false): THREE.MeshBasicMaterial {
  if (hasRedX && cachedChalkboardRedXMat) return cachedChalkboardRedXMat;
  if (!hasRedX && cachedChalkboardNormalMat) return cachedChalkboardNormalMat;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d')!;
    // Chalkboard slate green
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 512, 320);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Draw Earth circle in white chalk
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 165, 105, 0, Math.PI * 2);
    ctx.stroke();
    // Diametrical line (through center)
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.4)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(256, 60);
    ctx.lineTo(256, 270);
    ctx.stroke();
    ctx.setLineDash([]);
    // Horizontal Chord tunnel in bright yellow chalk
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(175, 100);
    ctx.lineTo(337, 100);
    ctx.stroke();
    // City A and City B dots
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(175, 100, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(337, 100, 8, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('City A', 145, 82);
    ctx.fillText('City B', 367, 82);
    ctx.font = 'bold 24px "Archivo Black", sans-serif';
    ctx.fillText('SHORTER TUNNEL?', 256, 32);

    if (hasRedX) {
      // Big bold Red X over the chord tunnel
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(180, 50);
      ctx.lineTo(332, 140);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(332, 50);
      ctx.lineTo(180, 140);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 36px "Archivo Black", sans-serif';
      ctx.fillText("IT'S NOT!", 256, 220);
    }

    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({map: tex});
    if (hasRedX) cachedChalkboardRedXMat = mat;
    else cachedChalkboardNormalMat = mat;
    return mat;
  }
  return CHALKBOARD_MAT;
}

// Inverted-hull outlined primitives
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

// Cutaway Back-Arc Half-Cylinder Wall (Opens toward +Z camera so subjects inside are 100% visible)
export const OutlinedHalfCyl: React.FC<{
  p?: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  mat: THREE.Material;
  k?: number;
}> = ({p = [0, 0, 0], s, r = [0, 0, 0], mat, k = 0.02}) => (
  <group position={p} rotation={r}>
    <mesh geometry={HALF_CYL} material={INK_OUTLINE_MAT} scale={[s[0] + k, s[1] + k * 0.4, s[2] + k]} />
    <mesh geometry={HALF_CYL} material={mat} scale={s} />
  </group>
);

// =====================================================================
// MAIN SET BEFORE COMPONENT
// =====================================================================
export const SetBefore: React.FC<P> = ({f}) => {
  return (
    <>
      {/* ------------------------------------------------------------- */}
      {/* 1. CROSS PLANET: High-altitude observation deck (0..113) */}
      {/* ------------------------------------------------------------- */}
      {f < S.dig_hole && (
        <group>
          {/* Deck floor */}
          <mesh geometry={UNIT_PLANE} material={OBS_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Deck Railings behind hero at Z=6.0 */}
          <group position={[0, 0.45, 6.0]}>
            <OutlinedBox p={[0, 0.4, 0]} s={[4.2, 0.08, 0.08]} mat={STEEL_LIGHT_MAT} />
            {[-1.8, -0.9, 0, 0.9, 1.8].map((x, i) => (
              <OutlinedCyl key={i} p={[x, 0, 0]} s={[0.06, 0.8, 0.06]} mat={STEEL_LIGHT_MAT} />
            ))}
          </group>
          {/* Holographic Countdown Globe Plinth to the right */}
          <group position={[0.55, 0, 7.2]}>
            <OutlinedCyl p={[0, 0.45, 0]} s={[0.5, 0.9, 0.5]} mat={OBS_TRIM_MAT} />
            <OutlinedCyl p={[0, 0.92, 0]} s={[0.58, 0.06, 0.58]} mat={STEEL_LIGHT_MAT} />
            {/* Holographic Globe Sphere with dark contour */}
            <mesh geometry={UNIT_SPHERE} material={INK_OUTLINE_MAT} position={[0, 1.35, 0]} scale={[0.55, 0.55, 0.55]} />
            <mesh geometry={UNIT_SPHERE} material={HUD_CYAN_MAT} position={[0, 1.35, 0]} scale={[0.52, 0.52, 0.52]} />
          </group>
          <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 7.3]} scale={[1.2, 1.2, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. DIG HOLE: Planetary drill excavation site (113..202) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.dig_hole && f < S.twelve_thousand && (
        <group>
          {/* Dirt Ground */}
          <mesh geometry={UNIT_PLANE} material={DIRT_GROUND_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Heavy Steel Drill Rig Tower placed comfortably to the right (X=0.55) */}
          <group position={[0.55, 0, 7.15]}>
            <OutlinedBox p={[0, 1.4, 0]} s={[0.7, 2.8, 0.7]} mat={DRILL_RIG_MAT} />
            <OutlinedCyl p={[0, 0.4, 0]} s={[0.18, 0.8, 0.18]} mat={STEEL_GREY_MAT} />
            <OutlinedBox p={[0, 2.85, 0]} s={[0.95, 0.15, 0.95]} mat={HAZARD_YELLOW_MAT} />
          </group>
          {/* Borehole Opening with open annular collar */}
          <group position={[0.1, 0.02, 7.3]}>
            <mesh geometry={OPEN_COLLAR} material={HAZARD_YELLOW_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 1.2, 1]} />
            {/* Deep dark pit cylinder */}
            <mesh geometry={UNIT_CYL} material={INK_MAT} position={[0, -0.6, 0]} scale={[0.95, 1.2, 0.95]} />
          </group>
          <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[-0.38, 0.005, 7.3]} scale={[0.9, 0.9, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. TWELVE THOUSAND: Holographic cross-section plinth (202..258) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.twelve_thousand && f < S.ignore_molten && (
        <group>
          <mesh geometry={UNIT_PLANE} material={OBS_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Tech Display Plinth placed at X=0.28, perfectly framing alongside hero at X=-0.28 */}
          <group position={[0.28, 0, 7.2]}>
            <OutlinedBox p={[0, 0.4, 0]} s={[0.7, 0.8, 0.45]} mat={OBS_TRIM_MAT} />
            {/* Sliced Cutaway Earth Cross-Section facing camera (+Z) */}
            <group position={[0, 1.05, 0]}>
              {/* Outer Crust Shell */}
              <mesh geometry={UNIT_CIRCLE} material={ROCK_CRUST_MAT} position={[0, 0, 0]} scale={[0.74, 0.74, 1]} />
              <mesh geometry={UNIT_RING} material={INK_MAT} position={[0, 0, 0.002]} scale={[0.76, 0.76, 1]} />
              {/* Middle Mantle Layer */}
              <mesh geometry={UNIT_CIRCLE} material={ROCK_MANTLE_MAT} position={[0, 0, 0.004]} scale={[0.54, 0.54, 1]} />
              {/* Glowing Magma Core Disk */}
              <mesh geometry={UNIT_CIRCLE} material={MAGMA_GLOW_MAT} position={[0, 0, 0.008]} scale={[0.28, 0.28, 1]} />
              {/* Cyan Diameter Borehole Tunnel straight through center */}
              <OutlinedCyl p={[0, 0, 0.015]} s={[0.06, 0.78, 0.06]} mat={HUD_CYAN_MAT} />
            </group>
            {/* Canvas2D Digital Readout Board: "12,742 KM" positioned below eye level at Y=1.55 */}
            <group position={[0, 1.55, 0]}>
              <OutlinedBox p={[0, 0, 0]} s={[0.85, 0.26, 0.05]} mat={HAZARD_BLACK_MAT} />
              <mesh geometry={UNIT_PLANE} material={getPlinthMat()} position={[0, 0, 0.03]} scale={[0.82, 0.23, 1]} />
            </group>
          </group>
          <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[-0.28, 0.005, 7.3]} scale={[0.9, 0.9, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. IGNORE MOLTEN: Industrial vacuum ducting & magma vent (258..361) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.ignore_molten && f < S.being_nice && (
        <group>
          <mesh geometry={UNIT_PLANE} material={CONCRETE_PAD_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Giant Industrial Vacuum Ducts */}
          <group position={[-0.55, 0, 7.1]}>
            <OutlinedCyl p={[0, 1.1, 0]} s={[0.4, 2.2, 0.4]} mat={STEEL_GREY_MAT} />
            <OutlinedCyl p={[0, 2.1, 0.25]} s={[0.38, 0.5, 0.38]} r={[Math.PI / 2, 0, 0]} mat={STEEL_LIGHT_MAT} />
            <OutlinedCyl p={[0, 1.4, 0]} s={[0.48, 0.08, 0.48]} mat={HUD_CYAN_MAT} />
          </group>
          {/* Molten rock vent chamber behind blast shield */}
          <group position={[0.55, 0, 6.8]}>
            <OutlinedBox p={[0, 1.1, 0]} s={[1.1, 2.2, 0.35]} mat={ROCK_MANTLE_MAT} />
            <mesh geometry={UNIT_PLANE} material={MAGMA_GLOW_MAT} position={[0, 1.1, 0.19]} scale={[0.85, 1.6, 1]} />
          </group>
          <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0.25, 0.005, 7.3]} scale={[0.9, 0.9, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. BEING NICE: Comic console with giant toggle switches (361..401) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.being_nice && f < S.jump_in && (
        <group>
          <mesh geometry={UNIT_PLANE} material={OBS_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          <group position={[0.0, 0, 6.95]}>
            <OutlinedBox p={[0, 0.42, 0]} s={[1.1, 0.84, 0.45]} mat={STEEL_GREY_MAT} />
            <OutlinedBox p={[0, 0.88, -0.04]} s={[1.05, 0.14, 0.4]} r={[Math.PI / 8, 0, 0]} mat={OBS_TRIM_MAT} />
            <OutlinedCyl p={[-0.28, 1.05, -0.04]} s={[0.05, 0.22, 0.05]} mat={HUD_GREEN_MAT} />
            <OutlinedCyl p={[0.28, 1.05, -0.04]} s={[0.05, 0.22, 0.05]} mat={HUD_RED_MAT} />
          </group>
          <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.005, 7.25]} scale={[0.9, 0.9, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. JUMP IN: Top rim of the drop shaft with open dark pit (401..444) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.jump_in && f < S.just_fall && (
        <group>
          <mesh geometry={UNIT_PLANE} material={CONCRETE_PAD_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Annular Collar Ring (Open Center into Dark Pit) */}
          <group position={[0, 0.02, 7.3]}>
            <mesh geometry={OPEN_COLLAR} material={HAZARD_YELLOW_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1.4, 1]} />
            {/* Open Pit Abyss extending downward */}
            <mesh geometry={UNIT_CYL} material={INK_MAT} position={[0, -0.6, 0]} scale={[1.1, 1.2, 1.1]} />
            {[0.2, 0.5].map((d, idx) => (
              <mesh key={idx} geometry={UNIT_RING} material={HUD_CYAN_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -d, 0]} scale={[1.05, 1.05, 1]} />
            ))}
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. JUST FALL: HIGH-SPEED 3D BOREHOLE TRANSIT PIPE TRAVEL (444..500) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.just_fall && f < S.go_faster && (
        <group position={[0, 0, 7.3]}>
          <OutlinedHalfCyl p={[0, 0, 0]} s={[2.5, 8.0, 2.5]} mat={ROCK_CRUST_MAT} />
          {/* Continuous High-Speed Pipe Conduit Rings Scrolling Upward */}
          {(() => {
            const scroll = (f * 0.35) % 1.5;
            return (
              <>
                {[-3.0, -1.5, 0, 1.5, 3.0].map((baseY, idx) => {
                  const y = baseY + scroll;
                  return (
                    <group key={idx} position={[0, y, 0]}>
                      <mesh geometry={HALF_CYL} material={STEEL_LIGHT_MAT} scale={[2.48, 0.18, 2.48]} />
                      <mesh geometry={UNIT_RING} material={HUD_CYAN_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 1.2, 1]} />
                      <OutlinedBox p={[-1.15, 0, -0.2]} s={[0.12, 0.22, 0.1]} mat={HAZARD_YELLOW_MAT} />
                      <OutlinedBox p={[1.15, 0, -0.2]} s={[0.12, 0.22, 0.1]} mat={HAZARD_YELLOW_MAT} />
                    </group>
                  );
                })}
              </>
            );
          })()}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 8. GO FASTER: MACRO WHOLE EARTH MODEL TRANSIT (Top -> Core) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.go_faster && f < S.twenty_minutes && (
        <group position={[0, 0, 7.3]}>
          {/* Deep Space Background with Stars */}
          <mesh geometry={UNIT_PLANE} material={OBS_TRIM_MAT} position={[0, 0, -2.5]} scale={[16, 16, 1]} />
          
          {/* Whole Earth Globe with Sliced Cross-Section */}
          <group position={[0, 0.1, -0.2]}>
            {/* Outer Blue Ocean Hemisphere shell */}
            <mesh geometry={UNIT_HALF_SPHERE} material={OCEAN_WATER_MAT} rotation={[0, Math.PI / 2, 0]} scale={[2.4, 2.4, 2.4]} />
            {/* Continental landmass green patches on curved ocean hemisphere */}
            <mesh geometry={UNIT_CIRCLE} material={EARTH_LAND_MAT} position={[0.5, 0.4, 0.1]} rotation={[0, Math.PI / 6, 0]} scale={[0.7, 0.5, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={EARTH_LAND_MAT} position={[0.65, -0.3, 0.1]} rotation={[0, Math.PI / 4, 0]} scale={[0.6, 0.5, 1]} />
            
            {/* Sliced Cross-Section Facing Camera (+Z): */}
            <mesh geometry={UNIT_CIRCLE} material={ROCK_CRUST_MAT} position={[0, 0, 0]} scale={[2.36, 2.36, 1]} />
            <mesh geometry={UNIT_RING} material={INK_MAT} position={[0, 0, 0.002]} scale={[2.4, 2.4, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={ROCK_MANTLE_MAT} position={[0, 0, 0.004]} scale={[1.85, 1.85, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={MAGMA_GLOW_MAT} position={[0, 0, 0.007]} scale={[1.2, 1.2, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={CRYSTAL_WHITE_MAT} position={[0, 0, 0.01]} scale={[0.55, 0.55, 1]} />
            
            {/* Borehole Straight Through the Center (North Pole to South Pole) */}
            <OutlinedCyl p={[0, 0, 0.02]} s={[0.08, 2.5, 0.08]} mat={HUD_CYAN_MAT} />
            
            {/* Animated Transit Pod & Beacon Rocketing Downward */}
            {(() => {
              const transitK = interpolate(f, [S.go_faster, S.twenty_minutes], [0.10, 0.48], {extrapolateRight: 'clamp'});
              const podY = 1.2 - transitK * 2.4;
              return (
                <group position={[0, podY, 0.035]}>
                  <mesh geometry={UNIT_SPHERE} material={HUD_ORANGE_MAT} scale={[0.18, 0.28, 0.18]} />
                  <mesh geometry={UNIT_RING} material={CRYSTAL_WHITE_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[0.35, 0.35, 1]} />
                  {[0.12, 0.26, 0.42].map((dy, i) => (
                    <mesh key={i} geometry={UNIT_SPHERE} material={HUD_CYAN_MAT} position={[0, dy, 0]} scale={[0.10 - i * 0.025, 0.18, 0.10 - i * 0.025]} layers={NOINK} />
                  ))}
                </group>
              );
            })()}
          </group>

          {/* Floating Telemetry HUD Card Above the Earth at Y=1.62 (Clear of Earth Shell & Bottom Captions) */}
          <group position={[0, 1.62, 0.2]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.2, 0.65, 0.06]} mat={HAZARD_BLACK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getEarthHudMat(false)} position={[0, 0, 0.035]} scale={[2.1, 0.58, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 9. TWENTY MINUTES: HYPERSONIC SPEEDOMETER HUD RING & MANTLE FISSURES */}
      {/* ------------------------------------------------------------- */}
      {f >= S.twenty_minutes && f < S.mach_23 && (
        <group position={[0, 0, 7.3]}>
          <OutlinedHalfCyl p={[0, 0, 0]} s={[2.5, 8.0, 2.5]} mat={VACUUM_WALL_MAT} />
          {/* Boiling Orange Magma Flow Fissures on outer wall */}
          {[-2.0, 0.0, 2.0].map((y, idx) => (
            <mesh key={idx} geometry={HALF_CYL} material={MAGMA_GLOW_MAT} position={[0, y + ((f * 0.15) % 2.0), 0]} scale={[2.46, 0.25, 2.46]} />
          ))}
          {/* Glowing Speedometer Ring around hero */}
          <group position={[0, 0.0, 0]}>
            <mesh geometry={UNIT_RING} material={HUD_ORANGE_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[1.7, 1.7, 1]} />
            <group position={[0, 1.38, -0.8]}>
              <OutlinedBox p={[0, 0, 0]} s={[1.9, 0.42, 0.06]} mat={HAZARD_BLACK_MAT} />
              <mesh geometry={UNIT_PLANE} material={getSpeedoHudMat()} position={[0, 0, 0.035]} scale={[1.8, 0.35, 1]} />
            </group>
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 10. MACH 23: HYPERSONIC SHOCKWAVE CONE & COMPRESSION RINGS */}
      {/* ------------------------------------------------------------- */}
      {f >= S.mach_23 && f < S.not_in_rocket && (
        <group position={[0, 0, 7.3]}>
          <OutlinedHalfCyl p={[0, 0, 0]} s={[2.6, 8.0, 2.6]} mat={MAGMA_GLOW_MAT} />
          <mesh geometry={UNIT_CONE} material={SONIC_CONE_MAT} position={[0, -0.45, 0]} scale={[1.5, 2.8, 1.5]} layers={NOINK} />
          {(() => {
            const shockScroll = (f * 0.6) % 1.2;
            return (
              <>
                {[-1.2, 0.0, 1.2, 2.4].map((baseY, idx) => {
                  const y = baseY + shockScroll;
                  const ringScale = 1.0 + (idx % 3) * 0.35;
                  return (
                    <mesh key={idx} geometry={UNIT_RING} material={HUD_CYAN_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} scale={[ringScale, ringScale, 1]} />
                  );
                })}
              </>
            );
          })()}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 11. NOT IN ROCKET: Wide shaft with open cutaway (756..809) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.not_in_rocket && f < S.pass_center && (
        <group position={[0, 0, 7.3]}>
          <OutlinedHalfCyl p={[0, 0, 0]} s={[2.6, 8.0, 2.6]} mat={VACUUM_WALL_MAT} />
          {/* Ghost outline of a rocket fading out on right */}
          <group position={[0.65, 0.2, -0.2]}>
            <OutlinedCyl p={[0, 0, 0]} s={[0.28, 1.5, 0.28]} mat={STEEL_LIGHT_MAT} />
            <OutlinedBox p={[-0.16, -0.55, 0]} s={[0.12, 0.35, 0.05]} mat={HAZARD_YELLOW_MAT} />
            <OutlinedBox p={[0.16, -0.55, 0]} s={[0.12, 0.35, 0.05]} mat={HAZARD_YELLOW_MAT} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 12. PASS CENTER: Glowing crystalline inner core & gravity flip (809..919) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.pass_center && f < S.slow_down && (
        <group position={[0, 0, 7.3]}>
          <mesh geometry={UNIT_PLANE} material={VACUUM_WALL_MAT} position={[0, 0, -1.4]} scale={[8, 8, 1]} />
          {[-1.0, -0.55, 0.55, 1.0].map((x, idx) => (
            <OutlinedCyl key={idx} p={[x, 0.6 * (idx % 2 === 0 ? 1 : -1), -0.7]} s={[0.22, 2.0, 0.22]} r={[0.18, 0, 0.15 * idx]} mat={idx % 2 === 0 ? CRYSTAL_BLUE_MAT : CRYSTAL_VIOLET_MAT} />
          ))}
          <mesh geometry={UNIT_RING} material={CRYSTAL_WHITE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, -0.2]} scale={[1.6, 1.6, 1]} />
          <group position={[0, 1.25, -0.9]}>
            <OutlinedBox p={[0, 0, 0]} s={[1.4, 0.28, 0.06]} mat={HAZARD_BLACK_MAT} />
            <mesh geometry={UNIT_PLANE} material={HUD_ORANGE_MAT} position={[0, 0, 0.035]} scale={[1.25, 0.2, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 13. SLOW DOWN & 14. AND DOWN: WHOLE EARTH MODEL DECELERATION TRANSIT */}
      {/* ------------------------------------------------------------- */}
      {f >= S.slow_down && f < S.reach_other_side && (
        <group position={[0, 0, 7.3]}>
          <mesh geometry={UNIT_PLANE} material={OBS_TRIM_MAT} position={[0, 0, -2.5]} scale={[16, 16, 1]} />
          
          <group position={[0, 0.1, -0.2]}>
            <mesh geometry={UNIT_HALF_SPHERE} material={OCEAN_WATER_MAT} rotation={[0, Math.PI / 2, 0]} scale={[2.4, 2.4, 2.4]} />
            {/* Continental landmass green patches on curved ocean hemisphere */}
            <mesh geometry={UNIT_CIRCLE} material={EARTH_LAND_MAT} position={[0.5, 0.4, 0.1]} rotation={[0, Math.PI / 6, 0]} scale={[0.7, 0.5, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={EARTH_LAND_MAT} position={[0.65, -0.3, 0.1]} rotation={[0, Math.PI / 4, 0]} scale={[0.6, 0.5, 1]} />
            
            {/* Sliced Cross-Section: */}
            <mesh geometry={UNIT_CIRCLE} material={ROCK_CRUST_MAT} position={[0, 0, 0]} scale={[2.36, 2.36, 1]} />
            <mesh geometry={UNIT_RING} material={INK_MAT} position={[0, 0, 0.002]} scale={[2.4, 2.4, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={ROCK_MANTLE_MAT} position={[0, 0, 0.004]} scale={[1.85, 1.85, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={MAGMA_GLOW_MAT} position={[0, 0, 0.007]} scale={[1.2, 1.2, 1]} />
            <mesh geometry={UNIT_CIRCLE} material={CRYSTAL_WHITE_MAT} position={[0, 0, 0.01]} scale={[0.55, 0.55, 1]} />
            
            <OutlinedCyl p={[0, 0, 0.02]} s={[0.08, 2.5, 0.08]} mat={HUD_CYAN_MAT} />
            
            {/* Animated Transit Pod Shooting Upward Through Southern Hemisphere and Decelerating */}
            {(() => {
              const transitK = interpolate(f, [S.slow_down, S.reach_other_side], [0.52, 0.96], {extrapolateRight: 'clamp'});
              const podY = -1.2 + (transitK - 0.5) * 2.5;
              return (
                <group position={[0, podY, 0.035]}>
                  <mesh geometry={UNIT_SPHERE} material={HUD_RED_MAT} scale={[0.18, 0.28, 0.18]} />
                  <mesh geometry={UNIT_RING} material={HUD_ORANGE_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[0.35, 0.35, 1]} />
                  {[0.12, 0.24].map((dy, i) => (
                    <mesh key={i} geometry={UNIT_RING} material={HUD_RED_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -dy, 0]} scale={[0.32 - i * 0.06, 0.32 - i * 0.06, 1]} />
                  ))}
                </group>
              );
            })()}
          </group>

          {/* Floating Gravity Braking Telemetry Card Above the Earth at Y=1.62 (Clear of Earth Shell & Bottom Captions) */}
          <group position={[0, 1.62, 0.2]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.2, 0.65, 0.06]} mat={HAZARD_BLACK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getEarthHudMat(true)} position={[0, 0, 0.035]} scale={[2.1, 0.58, 1]} />
          </group>
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 15. REACH OTHER SIDE to 21. FOREVER: Antipodal Surface Exit & Ladder (991..1426) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.reach_other_side && f < S.pacific_ocean && (
        <group>
          {/* Surface concrete platform */}
          <mesh geometry={UNIT_PLANE} material={CONCRETE_PAD_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Surface Exit Hole with Open Collar */}
          <group position={[0, 0.02, 7.3]}>
            <mesh geometry={OPEN_COLLAR} material={HAZARD_YELLOW_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1.4, 1]} />
            <mesh geometry={UNIT_CYL} material={INK_MAT} position={[0, -0.5, 0]} scale={[1.1, 1.0, 1.1]} />
            {/* Safety grab ladder rungs along rim */}
            <group position={[0, 0.22, -0.45]}>
              <OutlinedBox p={[0, 0.18, 0]} s={[0.85, 0.08, 0.08]} mat={HAZARD_YELLOW_MAT} />
              <OutlinedCyl p={[-0.38, 0, 0]} s={[0.06, 0.44, 0.06]} mat={STEEL_LIGHT_MAT} />
              <OutlinedCyl p={[0.38, 0, 0]} s={[0.06, 0.44, 0.06]} mat={STEEL_LIGHT_MAT} />
            </group>
          </group>
          {/* Floating Zero-Speed HUD Checkmark banner */}
          {f >= S.zero_speed && f < S.hover_second && (
            <group position={[0, 1.25, 7.1]}>
              <OutlinedBox p={[0, 0, 0]} s={[1.5, 0.4, 0.08]} mat={HAZARD_BLACK_MAT} />
              <mesh geometry={UNIT_PLANE} material={HUD_GREEN_MAT} position={[0, 0, 0.045]} scale={[1.35, 0.3, 1]} />
            </group>
          )}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 22. PACIFIC OCEAN & 23. ENJOY SWIM: Ocean Surface & Buoy (1426..1586) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.pacific_ocean && f < S.weird_part && (
        <group>
          {/* Pacific Ocean water plane at Y=0.0 */}
          <mesh geometry={UNIT_PLANE} material={OCEAN_WATER_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[24, 24, 1]} />

          {/* Yellow Hatch Buoy Platform placed safely to the right (X=0.75), swimmer at X=-0.25 */}
          <group position={[0.75, 0.05, 7.35]}>
            <OutlinedCyl p={[0, 0.08, 0]} s={[0.8, 0.18, 0.8]} mat={BUOY_YELLOW_MAT} />
            <mesh geometry={UNIT_RING} material={BUOY_WHITE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.175, 0]} scale={[0.76, 0.76, 1]} />
            <OutlinedCyl p={[0.25, 0.5, 0]} s={[0.05, 0.8, 0.05]} mat={STEEL_LIGHT_MAT} />
            <mesh geometry={UNIT_SPHERE} material={HUD_ORANGE_MAT} position={[0.25, 0.92, 0]} scale={[0.14, 0.14, 0.14]} />
          </group>

          {/* Swimming Donut Floatie with hollow inner collar at X=-0.25 so swimmer sits cleanly inside! */}
          <group position={[-0.25, 0.04, 7.35]}>
            <mesh geometry={OPEN_COLLAR} material={FLOATIE_DONUT_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[0.75, 0.75, 1]} />
            <mesh geometry={UNIT_RING} material={OCEAN_FOAM_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[0.9, 0.9, 1]} />
          </group>

          {/* Curved Triangular Shark Fin in background (Scene 23) placed at X=0.35, Z=7.8 */}
          {f >= S.enjoy_swim && (
            <group position={[0.35, 0.02, 7.8]}>
              <mesh geometry={UNIT_CONE} material={SHARK_FIN_MAT} position={[0, 0.15, 0]} rotation={[0.2, -Math.PI / 4, -0.3]} scale={[0.12, 0.34, 0.22]} />
              <mesh geometry={UNIT_RING} material={OCEAN_FOAM_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.35, 0.35, 1]} />
            </group>
          )}
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 24. WEIRD PART to 31. SAME TIME: Physics Lecture Hall & Chalkboard (1586..2192) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.weird_part && f < S.traffic_jam && (
        <group>
          {/* Parquet hardwood floor */}
          <mesh geometry={UNIT_PLANE} material={WOOD_OAK_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Warm linen laboratory wall */}
          <mesh geometry={UNIT_PLANE} material={LAB_WALL_MAT} position={[0, 3.5, 6.2]} scale={[16, 8, 1]} />

          {/* Large Physics Chalkboard with Canvas2D Textured Diagrams at Z=7.0 */}
          <group position={[-0.1, 1.45, 7.0]}>
            <OutlinedBox p={[0, 0, 0]} s={[2.2, 1.4, 0.06]} mat={WOOD_DARK_MAT} />
            {/* Textured Canvas2D Chalkboard Surface */}
            <mesh
              geometry={UNIT_PLANE}
              material={getChalkboardMat(f >= S.its_not && f < S.next_town)}
              position={[0, 0, 0.035]}
              scale={[2.0, 1.2, 1]}
            />

            {/* Scene 28: Shallow Slope Incline Diagram Overlay */}
            {f >= S.tunnel_flat && f < S.tunnel_steep && (
              <group position={[0, -0.1, 0.04]}>
                <OutlinedBox p={[0, 0, 0]} s={[1.4, 0.04, 0.01]} r={[0, 0, Math.PI / 24]} mat={CHALK_WHITE_MAT} />
                <OutlinedBox p={[0.2, 0.12, 0]} s={[0.25, 0.03, 0.01]} mat={CHALK_YELLOW_MAT} />
              </group>
            )}

            {/* Scene 29: Steep Slope Incline Diagram Overlay */}
            {f >= S.tunnel_steep && f < S.cancel_out && (
              <group position={[0, -0.1, 0.04]}>
                <OutlinedBox p={[0, 0, 0]} s={[1.2, 0.04, 0.01]} r={[0, 0, Math.PI / 3.5]} mat={CHALK_WHITE_MAT} />
                <OutlinedBox p={[0.1, -0.2, 0]} s={[0.05, 0.65, 0.01]} mat={CHALK_RED_MAT} />
              </group>
            )}

            {/* Scene 30: Balance Beam Scale Overlay */}
            {f >= S.cancel_out && f < S.same_time && (
              <group position={[0, -0.1, 0.04]}>
                <OutlinedCyl p={[0, -0.25, 0]} s={[0.06, 0.5, 0.06]} mat={BRASS_SHINE_MAT} />
                <OutlinedBox p={[0, 0, 0]} s={[1.2, 0.04, 0.02]} mat={BRASS_SHINE_MAT} />
                <OutlinedBox p={[-0.5, -0.12, 0]} s={[0.3, 0.1, 0.02]} mat={HUD_CYAN_MAT} />
                <OutlinedBox p={[0.5, -0.12, 0]} s={[0.3, 0.1, 0.02]} mat={HUD_ORANGE_MAT} />
              </group>
            )}

            {/* Scene 31: Dual Synchronized Earth Spheres with 40:00 Readout */}
            {f >= S.same_time && (
              <group position={[0, 0, 0.04]}>
                <group position={[-0.45, 0, 0]}>
                  <mesh geometry={UNIT_RING} material={CHALK_WHITE_MAT} scale={[0.5, 0.5, 1]} />
                  <OutlinedBox p={[0, 0.15, 0]} s={[0.35, 0.02, 0.01]} mat={CHALK_YELLOW_MAT} />
                </group>
                <group position={[0.45, 0, 0]}>
                  <mesh geometry={UNIT_RING} material={CHALK_WHITE_MAT} scale={[0.5, 0.5, 1]} />
                  <OutlinedBox p={[0, 0, 0]} s={[0.02, 0.45, 0.01]} mat={CHALK_YELLOW_MAT} />
                </group>
              </group>
            )}
          </group>
          <mesh geometry={UNIT_PLANE} material={getContactShadowMat()} rotation={[-Math.PI / 2, 0, 0]} position={[-0.38, 0.005, 7.3]} scale={[0.9, 0.9, 1]} />
        </group>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 32. TRAFFIC JAM & 33. FORTY MINUTES: Multi-Lane Sunset Urban Gridlock (2192..2414) */}
      {/* ------------------------------------------------------------- */}
      {f >= S.traffic_jam && (
        <group>
          {/* Asphalt road */}
          <mesh geometry={UNIT_PLANE} material={ROAD_ASPHALT_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]} scale={[16, 16, 1]} />
          {/* Yellow Road Stripes */}
          <mesh geometry={UNIT_PLANE} material={ROAD_STRIPE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.005, 7.5]} scale={[0.1, 14, 1]} />
          <mesh geometry={UNIT_PLANE} material={ROAD_STRIPE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.005, 7.5]} scale={[0.1, 14, 1]} />

          {/* HERO CONVERTIBLE ROADSTER (Center Lane, Red) — Open cockpit around driver hips at Z=7.35 */}
          <group position={[0.0, 0, 7.15]}>
            {/* Lower Chassis */}
            <OutlinedBox p={[0, 0.22, 0]} s={[1.2, 0.32, 1.8]} mat={CAR_RED_MAT} />
            {/* Front Hood & Grille (in front of driver at local z > 0.4) */}
            <OutlinedBox p={[0, 0.42, 0.58]} s={[1.15, 0.22, 0.7]} mat={CAR_RED_MAT} />
            <OutlinedBox p={[0, 0.22, 0.92]} s={[1.15, 0.12, 0.1]} mat={CAR_CHROME_MAT} />
            {/* Rear Deck / Trunk (behind driver at local z < -0.3) */}
            <OutlinedBox p={[0, 0.46, -0.55]} s={[1.15, 0.26, 0.75]} mat={CAR_RED_MAT} />
            <OutlinedBox p={[0, 0.22, -0.92]} s={[1.15, 0.12, 0.1]} mat={CAR_CHROME_MAT} />
            <OutlinedBox p={[-0.42, 0.38, -0.91]} s={[0.18, 0.12, 0.04]} mat={TAIL_LIGHT_MAT} />
            <OutlinedBox p={[0.42, 0.38, -0.91]} s={[0.18, 0.12, 0.04]} mat={TAIL_LIGHT_MAT} />
            {/* Leather Seat Backrest directly behind driver hips (local z = 0.02) */}
            <OutlinedBox p={[0, 0.58, 0.02]} s={[0.7, 0.34, 0.12]} mat={OBS_TRIM_MAT} />
            {/* Dashboard & Steering Wheel right in front of driver (local z = 0.36) */}
            <OutlinedBox p={[0, 0.48, 0.36]} s={[0.9, 0.14, 0.16]} mat={OBS_TRIM_MAT} />
            <OutlinedCyl p={[0, 0.60, 0.34]} s={[0.28, 0.03, 0.28]} r={[Math.PI / 4, 0, 0]} mat={CAR_TIRE_MAT} />
            {/* Angled Aero Windshield in front of steering wheel (local z = 0.44) */}
            <mesh geometry={UNIT_PLANE} material={CAR_GLASS_MAT} position={[0, 0.66, 0.44]} rotation={[-Math.PI / 6, 0, 0]} scale={[0.95, 0.26, 1]} />
            {/* Chrome Mirror Caps */}
            <OutlinedBox p={[-0.6, 0.52, 0.36]} s={[0.1, 0.08, 0.06]} mat={CAR_CHROME_MAT} />
            <OutlinedBox p={[0.6, 0.52, 0.36]} s={[0.1, 0.08, 0.06]} mat={CAR_CHROME_MAT} />
            {/* 4 Wheels */}
            {[[-0.62, 0.55], [0.62, 0.55], [-0.62, -0.55], [0.62, -0.55]].map(([x, z], idx) => (
              <OutlinedCyl key={idx} p={[x, 0.22, z]} s={[0.38, 0.14, 0.38]} r={[0, 0, Math.PI / 2]} mat={CAR_TIRE_MAT} />
            ))}
          </group>

          {/* LEFT LANE CAR (Teal Coupe): Placed at X=-1.35, Z=7.4 (Flanking, NEVER blocking hero!) */}
          <group position={[-1.35, 0, 7.4]}>
            <OutlinedBox p={[0, 0.35, 0]} s={[1.15, 0.4, 1.7]} mat={CAR_TEAL_MAT} />
            <OutlinedBox p={[0, 0.72, -0.1]} s={[1.0, 0.42, 1.0]} mat={CAR_TEAL_MAT} />
            <OutlinedBox p={[-0.4, 0.38, -0.86]} s={[0.16, 0.1, 0.04]} mat={TAIL_LIGHT_MAT} />
            <OutlinedBox p={[0.4, 0.38, -0.86]} s={[0.16, 0.1, 0.04]} mat={TAIL_LIGHT_MAT} />
          </group>

          {/* RIGHT LANE CAR (Yellow Taxi): Placed at X=1.35, Z=7.4 (Flanking, authentic 3-lane gridlock!) */}
          <group position={[1.35, 0, 7.4]}>
            <OutlinedBox p={[0, 0.35, 0]} s={[1.15, 0.4, 1.7]} mat={CAR_YELLOW_MAT} />
            <OutlinedBox p={[0, 0.72, -0.1]} s={[1.0, 0.42, 1.0]} mat={CAR_YELLOW_MAT} />
            <OutlinedBox p={[-0.4, 0.38, -0.86]} s={[0.16, 0.1, 0.04]} mat={TAIL_LIGHT_MAT} />
            <OutlinedBox p={[0.4, 0.38, -0.86]} s={[0.16, 0.1, 0.04]} mat={TAIL_LIGHT_MAT} />
          </group>

          {/* Scene 33 Grand Finale Overhead Highway Gantry Billboard: PLANET CORE EXPRESS */}
          {/* Staged at Z=5.4 (behind traffic jam facing +Z toward camera), framing right above traffic! */}
          <group position={[0.0, 0, 5.4]}>
            <OutlinedCyl p={[-1.35, 1.35, 0]} s={[0.1, 2.7, 0.1]} mat={SIGN_POST_MAT} />
            <OutlinedCyl p={[1.35, 1.35, 0]} s={[0.1, 2.7, 0.1]} mat={SIGN_POST_MAT} />
            <OutlinedBox p={[0, 2.7, 0]} s={[2.9, 0.12, 0.12]} mat={SIGN_POST_MAT} />
            {/* Illuminated Canvas2D Billboard Signboard */}
            <OutlinedBox p={[0, 1.95, 0]} s={[2.4, 1.05, 0.08]} mat={HAZARD_BLACK_MAT} />
            <mesh geometry={UNIT_PLANE} material={getBillboardMat()} position={[0, 1.95, 0.045]} scale={[2.3, 0.98, 1]} />
          </group>
        </group>
      )}
    </>
  );
};

// =====================================================================
// SET AFTER COMPONENT (Overlays, Speed Lines, Dust Puffs)
// =====================================================================
export const SetAfter: React.FC<P> = ({f}) => {
  return (
    <>
      {/* Hypersonic falling wind streaks (only in pipe/borehole shots, never in deep space macro Earth) */}
      {((f >= S.just_fall && f < S.go_faster) || (f >= S.twenty_minutes && f < S.pass_center)) && (
        <group position={[0, 0, 7.3]}>
          {[-0.6, -0.3, 0.3, 0.6].map((x, i) => (
            <mesh
              key={i}
              geometry={UNIT_PLANE}
              material={HUD_CYAN_MAT}
              position={[x, ((f * 0.4 + i * 2) % 4) - 2, 0.2]}
              scale={[0.02, 0.8, 1]}
              layers={NOINK}
            />
          ))}
        </group>
      )}
    </>
  );
};
