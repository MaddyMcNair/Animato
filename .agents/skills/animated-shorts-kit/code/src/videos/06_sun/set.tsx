import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {setCharTint} from '../../engine/chars/rig';
import {SHOT_START as S} from './timeline';
import type {Stage} from './stage';

// Audio tracks (public/sun/voice.wav & public/sun/music.wav)
export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'sun/voice.wav',
  bed: 'sun/music.wav',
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
// CONSTANTS & SHARED CACHED PRIMITIVES
// =====================================================================
const NOINK = 3;
const INK = '#241726';

const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 16);
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_SPHERE = new THREE.SphereGeometry(1, 20, 16);
const UNIT_DOME = new THREE.SphereGeometry(1, 24, 16);
const UNIT_CONE = new THREE.ConeGeometry(1, 1, 16);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const UNIT_RING = new THREE.RingGeometry(0.92, 1.0, 48);

// =====================================================================
// CACHED CEL & UNLIT MATERIALS (Zero per-frame allocation)
// =====================================================================
const SAND_MAT = new THREE.MeshLambertMaterial({color: '#f4d28c'});
const SAND_DUNE_MAT = new THREE.MeshLambertMaterial({color: '#e6bc6e'});
const WOOD_MAT = new THREE.MeshLambertMaterial({color: '#8b5a2b'});
const WOOD_LIGHT_MAT = new THREE.MeshLambertMaterial({color: '#b07b46'});
const PALM_TRUNK_MAT = new THREE.MeshLambertMaterial({color: '#784e2c'});
const COCONUT_MAT = new THREE.MeshLambertMaterial({color: '#543018'});
const UMBRELLA_POLE_MAT = new THREE.MeshLambertMaterial({color: '#d9c6a5'});
const UMBRELLA_RED_MAT = new THREE.MeshLambertMaterial({color: '#e64833'});
const UMBRELLA_CREAM_MAT = new THREE.MeshLambertMaterial({color: '#fdf6e3'});
const UMBRELLA_TEAL_MAT = new THREE.MeshLambertMaterial({color: '#2a9d8f'});
const UMBRELLA_GOLD_MAT = new THREE.MeshLambertMaterial({color: '#f4a261'});
const LOUNGER_SLING_MAT = new THREE.MeshLambertMaterial({color: '#2a9d8f'});
const OCEAN_SURFACE_MAT = new THREE.MeshLambertMaterial({color: '#19b5c9', emissive: '#073c4a'});

// Sunlit sky Sun materials (unlit)
const SUN_CORE_MAT = new THREE.MeshBasicMaterial({color: '#fff9d6'});
const SUN_RAY_MAT = new THREE.MeshBasicMaterial({color: '#fde68a', transparent: true, opacity: 0.36, depthWrite: false});

// Pitch-black blackout materials (MeshBasicMaterial so engine directionalLight never lights them!)
const BLACK_SKY_MAT = new THREE.MeshBasicMaterial({color: '#020206', side: THREE.BackSide});
const BLACK_SAND_MAT = new THREE.MeshBasicMaterial({color: '#06060c'});
const BLACK_SEA_MAT = new THREE.MeshBasicMaterial({color: '#03050b'});
const BLACK_SILHOUETTE_MAT = new THREE.MeshBasicMaterial({color: '#090a14'});
const BLACK_RIM_MAT = new THREE.MeshBasicMaterial({color: '#182038'});

// Freezing & Winter Wasteland materials
const FROST_SAND_MAT = new THREE.MeshLambertMaterial({color: '#bce4f2'});
const SNOW_DRIFT_MAT = new THREE.MeshLambertMaterial({color: '#edf6fc'});
const ICE_SOLID_MAT = new THREE.MeshLambertMaterial({color: '#7dd3fc', emissive: '#0e3a5c'});
const FROZEN_SEA_MAT = new THREE.MeshLambertMaterial({color: '#3c7a96', emissive: '#0b2236'});
const FROZEN_TRUNK_MAT = new THREE.MeshLambertMaterial({color: '#516375'});
const ICICLE_MAT = new THREE.MeshBasicMaterial({color: '#d8f4ff', transparent: true, opacity: 0.88});

// Deep Ocean Cutaway & Hydrothermal Vent materials
const ABYSS_FLOOR_MAT = new THREE.MeshBasicMaterial({color: '#071426'});
const VENT_ROCK_MAT = new THREE.MeshBasicMaterial({color: '#1b1926'});
const VENT_ROCK_LIT_MAT = new THREE.MeshBasicMaterial({color: '#2d283d'});
const VENT_GLOW_MAT = new THREE.MeshBasicMaterial({color: '#ff6d1f'});
const ICE_BLANKET_TOP_MAT = new THREE.MeshBasicMaterial({color: '#eef8ff'});
const ICE_BLANKET_SIDE_MAT = new THREE.MeshBasicMaterial({color: '#72c8eb'});
const DEEP_WATER_BAND_MAT = new THREE.MeshBasicMaterial({color: '#092e5c', transparent: true, opacity: 0.55, depthWrite: false});

// Cosmic materials
const TETHER_GLOW_MAT = new THREE.MeshBasicMaterial({color: '#38bdf8', transparent: true, opacity: 0.82, depthWrite: false});
const ORBIT_RING_MAT = new THREE.MeshBasicMaterial({color: '#67e8f9', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false});
const MOON_DARK_MAT = new THREE.MeshBasicMaterial({color: '#070810'});
const MOON_RIM_MAT = new THREE.MeshBasicMaterial({color: '#1e2842', side: THREE.BackSide});

// Thermometer mercury materials
const MERCURY_RED_MAT = new THREE.MeshBasicMaterial({color: '#ef4444'});
const MERCURY_COLD_MAT = new THREE.MeshBasicMaterial({color: '#0284c7'});

// =====================================================================
// CACHED 2.5D PROCEDURAL TEXTURE PAINTERS (Canvas2D -> NOINK Planes)
// =====================================================================
type EnvTex = {
  key: string;
  tex: THREE.CanvasTexture;
  w: number;
  h: number;
  ax: number;
  ay: number;
};

const ENV_TEX_CACHE = new Map<string, EnvTex>();
const ENV_MAT_CACHE = new Map<string, THREE.MeshBasicMaterial>();

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getEnvTex(
  key: string,
  w: number,
  h: number,
  ax: number,
  ay: number,
  ppm: number,
  draw: (g: CanvasRenderingContext2D) => void
): EnvTex {
  const hit = ENV_TEX_CACHE.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = Math.max(8, Math.ceil(w * ppm));
  c.height = Math.max(8, Math.ceil(h * ppm));
  const g = c.getContext('2d')!;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.translate(ax * ppm, ay * ppm);
  g.scale(ppm, ppm);

  draw(g);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const entry: EnvTex = {key, tex, w, h, ax, ay};
  ENV_TEX_CACHE.set(key, entry);
  return entry;
}

function getEnvMat(t: EnvTex, softAlpha = false): THREE.MeshBasicMaterial {
  const mk = `${t.key}#${softAlpha ? 'soft' : 'cut'}`;
  const hit = ENV_MAT_CACHE.get(mk);
  if (hit) return hit;

  const mat = new THREE.MeshBasicMaterial({
    map: t.tex,
    transparent: true,
    alphaTest: softAlpha ? 0.01 : 0.22,
    depthWrite: !softAlpha,
    side: THREE.DoubleSide,
  });
  ENV_MAT_CACHE.set(mk, mat);
  return mat;
}

function wrapX(x: number, minX: number, span: number): number {
  const m = (((x - minX) % span) + span) % span;
  return minX + m;
}

/** Draw crisp pixel-sized text inside a meter-scaled Canvas2D context (avoids <1px font clamping in Chromium). */
function drawScaledText(
  g: CanvasRenderingContext2D,
  ppm: number,
  text: string,
  mx: number,
  my: number,
  pxSize: number,
  fontSpec: string,
  color: string,
  align: CanvasTextAlign = 'center'
) {
  g.save();
  g.translate(mx, my);
  g.scale(1 / ppm, 1 / ppm);
  g.fillStyle = color;
  g.font = `900 ${pxSize}px ${fontSpec}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(text, 0, 0);
  g.restore();
}

/** Render a cached 2.5D EnvTex plane strictly on layer NOINK */
const EnvPlane: React.FC<{
  t: EnvTex;
  x?: number;
  y?: number;
  z?: number;
  sx?: number;
  sy?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  softAlpha?: boolean;
  opacity?: number;
}> = ({
  t,
  x = 0,
  y = 0,
  z = 0,
  sx = 1,
  sy = 1,
  rx = 0,
  ry = 0,
  rz = 0,
  softAlpha = false,
  opacity,
}) => {
  const baseMat = useMemo(() => getEnvMat(t, softAlpha), [t, softAlpha]);
  const hasDynamicOpacity = opacity !== undefined;
  const mat = useMemo(
    () => (hasDynamicOpacity ? baseMat.clone() : baseMat),
    [baseMat, hasDynamicOpacity]
  );
  if (hasDynamicOpacity && mat.opacity !== opacity) {
    mat.opacity = opacity;
  }

  return (
    <group position={[x, y, z]} rotation={[rx, ry, rz]}>
      <mesh
        geometry={UNIT_PLANE}
        material={mat}
        position={[(t.w / 2 - t.ax) * sx, (t.ay - t.h / 2) * sy, 0]}
        scale={[t.w * sx, t.h * sy, 1]}
        layers={NOINK}
      />
    </group>
  );
};

// =====================================================================
// 5-STOP FEATHERED RADIAL CONTACT SHADOW (Lazy inside useMemo)
// =====================================================================
function useShadowMat(): THREE.MeshBasicMaterial {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(28, 16, 32, 0.72)');
    grad.addColorStop(0.35, 'rgba(28, 16, 32, 0.50)');
    grad.addColorStop(0.65, 'rgba(28, 16, 32, 0.24)');
    grad.addColorStop(0.85, 'rgba(28, 16, 32, 0.08)');
    grad.addColorStop(1, 'rgba(28, 16, 32, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(c);
    return new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
  }, []);
}

const ContactShadow: React.FC<{
  x: number;
  z: number;
  rx: number;
  rz: number;
  y?: number;
}> = ({x, z, rx, rz, y = 0.005}) => {
  const mat = useShadowMat();
  return (
    <mesh
      geometry={UNIT_PLANE}
      material={mat}
      position={[x, y, z]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[rx * 2, rz * 2, 1]}
      layers={NOINK}
    />
  );
};

// =====================================================================
// SKY & ENVIRONMENT DOME TEXTURES (Guaranteed zero sky leak)
// =====================================================================
function useBiomeDomeMat(kind: 'tropical' | 'space' | 'frost' | 'abyss'): THREE.MeshBasicMaterial {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;

    if (kind === 'tropical') {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, '#1e6fd9');
      grad.addColorStop(0.38, '#4cb8f0');
      grad.addColorStop(0.60, '#b9eefc');
      grad.addColorStop(0.74, '#ffebc2');
      grad.addColorStop(1.0, '#f4d28c');
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 256);
    } else if (kind === 'space') {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, '#040511');
      grad.addColorStop(0.45, '#090d24');
      grad.addColorStop(0.75, '#120f2e');
      grad.addColorStop(1.0, '#050612');
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 256);

      const nebulae: [number, number, number, string][] = [
        [130, 100, 95, 'rgba(139, 92, 246, 0.28)'],
        [240, 130, 110, 'rgba(34, 211, 238, 0.22)'],
        [370, 90, 90, 'rgba(192, 38, 211, 0.24)'],
        [430, 145, 80, 'rgba(56, 189, 248, 0.20)'],
      ];
      for (const [nx, ny, nr, col] of nebulae) {
        const ng = g.createRadialGradient(nx, ny, 4, nx, ny, nr);
        ng.addColorStop(0, col);
        ng.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = ng;
        g.fillRect(0, 0, 512, 256);
      }
      // Zero baked pixel-stars on the 512x256 dome — all stars are rendered as crisp 2.5D hero star planes!
    } else if (kind === 'frost') {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, '#10243e');
      grad.addColorStop(0.42, '#2d5c82');
      grad.addColorStop(0.68, '#7eb8d6');
      grad.addColorStop(1.0, '#c8e6f5');
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 256);
    } else {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, '#165a8a');
      grad.addColorStop(0.35, '#0b355e');
      grad.addColorStop(0.72, '#051a36');
      grad.addColorStop(1.0, '#030b1a');
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 256);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({map: tex, side: THREE.BackSide});
  }, [kind]);
}

// =====================================================================
// PROCEDURAL 2.5D TEXTURES
// =====================================================================
function cloudTex(variant: 0 | 1): EnvTex {
  return getEnvTex(`sun_cloud_${variant}`, 4.6, 2.0, 2.3, 1.0, 90, (g) => {
    const puffs = variant === 0
      ? [[-1.1, 0.15, 0.72, 0.50], [-0.35, -0.15, 0.92, 0.68], [0.55, -0.02, 0.85, 0.60], [1.25, 0.20, 0.65, 0.46]]
      : [[-1.0, 0.12, 0.68, 0.48], [-0.15, -0.18, 0.98, 0.66], [0.85, 0.06, 0.76, 0.54]];

    g.fillStyle = '#c8e4f7';
    for (const [px, py, rx, ry] of puffs) {
      g.beginPath();
      g.ellipse(px, py + 0.12, rx, ry * 0.9, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#ffffff';
    for (const [px, py, rx, ry] of puffs) {
      g.beginPath();
      g.ellipse(px, py, rx * 0.96, ry * 0.88, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
}

function palmFrondTex(mode: 'tropical' | 'blackout' | 'frozen'): EnvTex {
  return getEnvTex(`palm_frond_${mode}`, 2.6, 1.3, 0.25, 0.65, 160, (g) => {
    const baseC = mode === 'tropical' ? '#1e824c' : mode === 'frozen' ? '#67b8d6' : '#090a14';
    const litC = mode === 'tropical' ? '#4ad470' : mode === 'frozen' ? '#b8ebff' : '#13182b';
    const strokeC = mode === 'blackout' ? '#04040a' : INK;

    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(1.15, -0.45, 2.20, 0.18);
    g.quadraticCurveTo(1.90, 0.26, 1.68, 0.14);
    g.lineTo(1.52, 0.36);
    g.lineTo(1.32, 0.12);
    g.lineTo(1.10, 0.42);
    g.lineTo(0.88, 0.10);
    g.lineTo(0.62, 0.38);
    g.lineTo(0.42, 0.06);
    g.lineTo(0.16, 0.22);
    g.closePath();

    g.fillStyle = baseC;
    g.fill();

    g.save();
    g.clip();
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(1.15, -0.45, 2.20, 0.18);
    g.lineTo(2.20, -0.55);
    g.lineTo(0, -0.55);
    g.closePath();
    g.fillStyle = litC;
    g.fill();
    g.restore();

    g.strokeStyle = strokeC;
    g.lineWidth = 0.032;
    g.stroke();

    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(1.05, -0.30, 2.05, 0.12);
    g.strokeStyle = strokeC;
    g.lineWidth = 0.022;
    g.stroke();
  });
}

function beachTowelTex(variant: 0 | 1): EnvTex {
  return getEnvTex(`beach_towel_${variant}`, 1.25, 2.1, 0.625, 1.05, 180, (g) => {
    const c1 = variant === 0 ? '#ff6b6b' : '#2ec4b6';
    const c2 = variant === 0 ? '#ffe66d' : '#ff9f1c';
    const c3 = '#fdf8ec';

    g.fillStyle = c3;
    g.fillRect(-0.54, -0.96, 1.08, 1.92);

    const stripes = [-0.96, -0.64, -0.32, 0.0, 0.32, 0.64];
    stripes.forEach((sy, idx) => {
      g.fillStyle = idx % 2 === 0 ? c1 : c2;
      g.fillRect(-0.54, sy, 1.08, 0.16);
    });

    const shade = g.createLinearGradient(-0.54, 0, 0.54, 0);
    shade.addColorStop(0, 'rgba(36, 23, 38, 0.14)');
    shade.addColorStop(0.5, 'rgba(255, 255, 255, 0.10)');
    shade.addColorStop(1, 'rgba(36, 23, 38, 0.18)');
    g.fillStyle = shade;
    g.fillRect(-0.54, -0.96, 1.08, 1.92);

    g.strokeStyle = INK;
    g.lineWidth = 0.028;
    g.strokeRect(-0.54, -0.96, 1.08, 1.92);

    g.strokeStyle = '#e5dcc5';
    g.lineWidth = 0.016;
    for (let x = -0.50; x <= 0.50; x += 0.08) {
      g.beginPath();
      g.moveTo(x, -0.96);
      g.lineTo(x, -1.03);
      g.moveTo(x, 0.96);
      g.lineTo(x, 1.03);
      g.stroke();
    }
  });
}

function sunscreenBottleTex(): EnvTex {
  return getEnvTex('sunscreen_bottle', 0.75, 0.95, 0.375, 0.85, 280, (g) => {
    g.save();
    g.rotate(-0.35);

    const grad = g.createLinearGradient(-0.18, 0, 0.18, 0);
    grad.addColorStop(0, '#ff9f1c');
    grad.addColorStop(0.55, '#ffca3a');
    grad.addColorStop(1, '#e07a00');

    g.beginPath();
    g.moveTo(-0.14, -0.58);
    g.quadraticCurveTo(-0.20, -0.26, -0.15, -0.08);
    g.lineTo(0.15, -0.08);
    g.quadraticCurveTo(0.20, -0.26, 0.14, -0.58);
    g.closePath();
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.024;
    g.stroke();

    g.fillStyle = '#06b6d4';
    g.fillRect(-0.08, -0.08, 0.16, 0.09);
    g.strokeRect(-0.08, -0.08, 0.16, 0.09);

    g.fillStyle = 'rgba(255, 255, 255, 0.48)';
    g.fillRect(-0.10, -0.52, 0.045, 0.38);

    g.fillStyle = '#ffffff';
    g.fillRect(-0.12, -0.46, 0.24, 0.24);
    g.strokeStyle = INK;
    g.lineWidth = 0.015;
    g.strokeRect(-0.12, -0.46, 0.24, 0.24);

    g.fillStyle = '#f59e0b';
    g.beginPath();
    g.arc(0, -0.39, 0.045, 0, Math.PI * 2);
    g.fill();

    drawScaledText(g, 280, 'SPF50', 0, -0.28, 18, '"Archivo Black", Impact, sans-serif', INK, 'center');
    g.restore();

    // Glossy white sunscreen dollop at nozzle
    g.beginPath();
    g.moveTo(0.02, 0.01);
    g.bezierCurveTo(0.16, -0.06, 0.28, 0.06, 0.18, 0.10);
    g.bezierCurveTo(0.06, 0.13, -0.08, 0.08, 0.02, 0.01);
    g.closePath();
    g.fillStyle = '#ffffff';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();

    g.beginPath();
    g.arc(0.11, 0.04, 0.032, 0, Math.PI * 2);
    g.fillStyle = '#e0f2fe';
    g.fill();
  });
}

function waveCrestTex(): EnvTex {
  return getEnvTex('wave_crest', 6.0, 0.55, 3.0, 0.275, 110, (g) => {
    const grad = g.createLinearGradient(0, -0.2, 0, 0.2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.45, 'rgba(214, 250, 255, 0.85)');
    grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;

    g.beginPath();
    g.moveTo(-3.0, 0.02);
    for (let x = -3.0; x <= 3.0; x += 0.3) {
      const y = Math.sin(x * 3.14) * 0.06 - 0.04;
      g.lineTo(x, y);
    }
    for (let x = 3.0; x >= -3.0; x -= 0.3) {
      const y = Math.sin(x * 3.14) * 0.05 + 0.10;
      g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
  });
}

function sparkleTex(): EnvTex {
  return getEnvTex('sea_sparkle', 0.45, 0.45, 0.225, 0.225, 180, (g) => {
    const glow = g.createRadialGradient(0, 0, 0.01, 0, 0, 0.20);
    glow.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
    glow.addColorStop(0.45, 'rgba(254, 240, 138, 0.45)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    g.fillStyle = glow;
    g.fillRect(-0.22, -0.22, 0.44, 0.44);

    g.beginPath();
    g.moveTo(0, -0.18);
    g.lineTo(0.035, -0.035);
    g.lineTo(0.18, 0);
    g.lineTo(0.035, 0.035);
    g.lineTo(0, 0.18);
    g.lineTo(-0.035, 0.035);
    g.lineTo(-0.18, 0);
    g.lineTo(-0.035, -0.035);
    g.closePath();
    g.fillStyle = '#ffffff';
    g.fill();
  });
}

function poofCloudTex(): EnvTex {
  return getEnvTex('poof_cloud_v2', 2.4, 2.4, 1.2, 1.2, 180, (g) => {
    const lobes = [
      [-0.45, -0.22, 0.48],
      [0.38, -0.30, 0.44],
      [0.52, 0.24, 0.42],
      [-0.36, 0.34, 0.44],
      [0.0, 0.0, 0.56],
      [-0.08, -0.48, 0.36],
    ];
    g.fillStyle = '#d8d4e8';
    for (const [lx, ly, r] of lobes) {
      g.beginPath();
      g.arc(lx, ly + 0.06, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#fffdf7';
    for (const [lx, ly, r] of lobes) {
      g.beginPath();
      g.arc(lx, ly, r * 0.94, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = INK;
    g.lineWidth = 0.032;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * 0.78, Math.sin(a) * 0.78);
      g.lineTo(Math.cos(a) * 1.02, Math.sin(a) * 1.02);
      g.stroke();
    }
    drawScaledText(g, 180, 'POOF!', 0, 0.02, 54, '"Archivo Black", Impact, sans-serif', '#ef4444', 'center');
  });
}

function dottedLocusTex(mode: 'sky' | 'space'): EnvTex {
  return getEnvTex(`dotted_locus_${mode}`, 1.6, 1.6, 0.8, 0.8, 200, (g) => {
    const grad = g.createRadialGradient(0, 0, 0.05, 0, 0, 0.65);
    if (mode === 'sky') {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      grad.addColorStop(0.6, 'rgba(139, 92, 246, 0.12)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    g.fillStyle = grad;
    g.fillRect(-0.8, -0.8, 1.6, 1.6);

    g.save();
    g.setLineDash([0.11, 0.09]);
    g.strokeStyle = mode === 'sky' ? 'rgba(36, 23, 38, 0.70)' : '#67e8f9';
    g.lineWidth = 0.042;
    g.beginPath();
    g.arc(0, 0, 0.48, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    g.save();
    g.setLineDash([0.06, 0.08]);
    g.strokeStyle = mode === 'sky' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(253, 224, 71, 0.55)';
    g.lineWidth = 0.022;
    g.beginPath();
    g.arc(0, 0, 0.38, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  });
}

function sunCoronaTex(): EnvTex {
  return getEnvTex('sun_corona_v2', 2.4, 2.4, 1.2, 1.2, 180, (g) => {
    const glow = g.createRadialGradient(0, 0, 0.22, 0, 0, 1.15);
    glow.addColorStop(0, 'rgba(255, 247, 178, 0.95)');
    glow.addColorStop(0.35, 'rgba(251, 191, 36, 0.68)');
    glow.addColorStop(0.68, 'rgba(249, 115, 22, 0.28)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    g.fillStyle = glow;
    g.fillRect(-1.2, -1.2, 2.4, 2.4);

    g.fillStyle = 'rgba(254, 240, 138, 0.75)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.save();
      g.rotate(a);
      g.beginPath();
      g.moveTo(0.42, -0.09);
      g.lineTo(i % 2 === 0 ? 0.95 : 0.76, 0);
      g.lineTo(0.42, 0.09);
      g.closePath();
      g.fill();
      g.restore();
    }
  });
}

function sunBeamTex(): EnvTex {
  return getEnvTex('sun_beam', 3.4, 5.2, 1.7, 0.2, 90, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 5.0);
    grad.addColorStop(0, 'rgba(255, 248, 204, 0.42)');
    grad.addColorStop(0.6, 'rgba(255, 244, 184, 0.16)');
    grad.addColorStop(1, 'rgba(255, 244, 184, 0)');
    g.fillStyle = grad;

    g.beginPath();
    g.moveTo(-0.35, 0);
    g.lineTo(0.35, 0);
    g.lineTo(1.55, 5.0);
    g.lineTo(-1.55, 5.0);
    g.closePath();
    g.fill();
  });
}

function photonTex(): EnvTex {
  return getEnvTex('photon_packet', 0.55, 0.26, 0.275, 0.13, 180, (g) => {
    const glow = g.createRadialGradient(0.08, 0, 0.01, 0.04, 0, 0.24);
    glow.addColorStop(0, 'rgba(255, 255, 235, 1)');
    glow.addColorStop(0.4, 'rgba(253, 224, 71, 0.78)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    g.fillStyle = glow;
    g.fillRect(-0.27, -0.13, 0.54, 0.26);

    g.beginPath();
    g.ellipse(0.04, 0, 0.14, 0.045, 0, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
  });
}

function velocityStreakTex(): EnvTex {
  return getEnvTex('space_vel_streak', 2.4, 0.22, 1.2, 0.11, 140, (g) => {
    const grad = g.createLinearGradient(-1.2, 0, 1.2, 0);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    grad.addColorStop(0.35, 'rgba(103, 232, 249, 0.72)');
    grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(0, 0, 1.16, 0.045, 0, 0, Math.PI * 2);
    g.fill();
  });
}

function starTex(): EnvTex {
  return getEnvTex('twinkle_star', 0.36, 0.36, 0.18, 0.18, 160, (g) => {
    const glow = g.createRadialGradient(0, 0, 0.01, 0, 0, 0.16);
    glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
    glow.addColorStop(0.4, 'rgba(186, 230, 253, 0.55)');
    glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
    g.fillStyle = glow;
    g.fillRect(-0.18, -0.18, 0.36, 0.36);

    g.beginPath();
    g.moveTo(0, -0.14);
    g.lineTo(0.025, -0.025);
    g.lineTo(0.14, 0);
    g.lineTo(0.025, 0.025);
    g.lineTo(0, 0.14);
    g.lineTo(-0.025, 0.025);
    g.lineTo(-0.14, 0);
    g.lineTo(-0.025, -0.025);
    g.closePath();
    g.fillStyle = '#ffffff';
    g.fill();
  });
}

function sparkBurstTex(): EnvTex {
  return getEnvTex('tether_snap_spark', 1.1, 1.1, 0.55, 0.55, 180, (g) => {
    const glow = g.createRadialGradient(0, 0, 0.02, 0, 0, 0.48);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    glow.addColorStop(0.35, 'rgba(56, 189, 248, 0.72)');
    glow.addColorStop(0.75, 'rgba(192, 132, 252, 0.35)');
    glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
    g.fillStyle = glow;
    g.fillRect(-0.55, -0.55, 1.1, 1.1);

    g.strokeStyle = '#ffffff';
    g.lineWidth = 0.03;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      g.beginPath();
      g.moveTo(Math.cos(a) * 0.12, Math.sin(a) * 0.12);
      g.lineTo(Math.cos(a) * 0.45, Math.sin(a) * 0.45);
      g.stroke();
    }
  });
}

// =====================================================================
// CELESTIAL PROCEDURAL SPHERE TEXTURES (SUN, EARTH, MOON)
// =====================================================================
function useEarthTex(darkMode: boolean): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;

    g.fillStyle = darkMode ? '#09152b' : '#1474c4';
    g.fillRect(0, 0, 512, 256);

    g.fillStyle = darkMode ? 'rgba(20, 40, 80, 0.35)' : 'rgba(56, 189, 248, 0.25)';
    g.fillRect(0, 85, 512, 86);

    const landFill = darkMode ? '#14262e' : '#3fb950';
    const landShade = darkMode ? '#0e1b22' : '#26843c';
    const coastStroke = darkMode ? '#22384a' : '#7dd3fc';

    const continents: [number, number, number, number, number][] = [
      [115, 92, 46, 36, -0.3],
      [148, 160, 28, 44, 0.2],
      [285, 86, 68, 34, 0.1],
      [272, 144, 34, 46, -0.1],
      [395, 168, 30, 22, 0.25],
    ];

    for (const [cx, cy, rx, ry, rot] of continents) {
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fillStyle = landFill;
      g.fill();

      g.beginPath();
      g.ellipse(rx * 0.15, ry * 0.20, rx * 0.65, ry * 0.55, 0, 0, Math.PI * 2);
      g.fillStyle = landShade;
      g.fill();

      g.strokeStyle = coastStroke;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    g.fillStyle = darkMode ? '#334c66' : '#f0f9ff';
    g.fillRect(0, 0, 512, 24);
    g.fillRect(0, 232, 512, 24);

    if (!darkMode) {
      g.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (const [x, y, w, h] of [[80, 68, 52, 12], [210, 118, 70, 14], [340, 74, 62, 12], [430, 138, 48, 10]]) {
        g.beginPath();
        g.ellipse(x, y, w, h, 0.12, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      const rnd = makeRng(404);
      g.fillStyle = 'rgba(253, 224, 71, 0.85)';
      for (let i = 0; i < 36; i++) {
        const lx = 70 + rnd() * 340;
        const ly = 55 + rnd() * 140;
        g.beginPath();
        g.arc(lx, ly, 1.5, 0, Math.PI * 2);
        g.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }, [darkMode]);
}

function useSunSphereTex(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#facc15');
    grad.addColorStop(1, '#f97316');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 128);

    const rnd = makeRng(991);
    for (let i = 0; i < 45; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255, 251, 214, 0.45)' : 'rgba(234, 88, 12, 0.35)';
      g.beginPath();
      g.ellipse(rnd() * 256, rnd() * 128, 10 + rnd() * 18, 5 + rnd() * 10, 0, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }, []);
}

function useMoonLitTex(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;

    g.fillStyle = '#101322';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#e2e8f0';
    g.fillRect(0, 0, 128, 128);

    const term = g.createLinearGradient(112, 0, 144, 0);
    term.addColorStop(0, '#e2e8f0');
    term.addColorStop(1, '#101322');
    g.fillStyle = term;
    g.fillRect(112, 0, 32, 128);

    const craters: [number, number, number][] = [
      [42, 46, 14], [78, 84, 18], [94, 38, 10], [54, 96, 11], [160, 62, 15], [198, 92, 12],
    ];
    for (const [cx, cy, r] of craters) {
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = cx < 128 ? '#cbd5e1' : '#0b0d18';
      g.fill();
      g.strokeStyle = cx < 128 ? '#94a3b8' : '#1e293b';
      g.lineWidth = 2;
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

// =====================================================================
// FREEZING, POND, THERMOMETER, OCEAN CUTAWAY & WATCH TEXTURES
// =====================================================================
function groundFogTex(): EnvTex {
  return getEnvTex('frost_fog', 5.2, 1.4, 2.6, 0.7, 90, (g) => {
    const grad = g.createRadialGradient(0, 0, 0.2, 0, 0, 2.4);
    grad.addColorStop(0, 'rgba(219, 244, 255, 0.65)');
    grad.addColorStop(0.55, 'rgba(186, 230, 253, 0.34)');
    grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    g.fillStyle = grad;
    g.fillRect(-2.6, -0.7, 5.2, 1.4);
  });
}

function frozenPondSurfaceTex(): EnvTex {
  return getEnvTex('frozen_pond_surface', 2.8, 2.2, 1.4, 1.1, 180, (g) => {
    g.beginPath();
    g.ellipse(0, 0, 1.32, 1.00, 0, 0, Math.PI * 2);
    g.fillStyle = '#e0f2fe';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.03;
    g.stroke();

    const iceGrad = g.createRadialGradient(-0.2, -0.15, 0.08, 0, 0, 1.25);
    iceGrad.addColorStop(0, 'rgba(103, 232, 249, 0.72)');
    iceGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.85)');
    iceGrad.addColorStop(1, 'rgba(125, 211, 252, 0.95)');
    g.beginPath();
    g.ellipse(0, 0, 1.18, 0.86, 0, 0, Math.PI * 2);
    g.fillStyle = iceGrad;
    g.fill();
    g.strokeStyle = '#0e7490';
    g.lineWidth = 0.025;
    g.stroke();

    g.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    g.lineWidth = 0.022;
    const cracks: [number, number, number, number, number, number][] = [
      [-0.85, -0.35, -0.25, -0.12, 0.15, -0.05],
      [0.82, 0.25, 0.35, 0.12, -0.08, 0.22],
      [-0.45, 0.58, -0.15, 0.24, 0.12, 0.05],
      [0.42, -0.58, 0.18, -0.26, -0.04, -0.04],
      [-0.18, -0.72, -0.04, -0.32, 0.08, -0.16],
    ];
    for (const [x0, y0, x1, y1, x2, y2] of cracks) {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }

    const glare = g.createRadialGradient(-0.25, -0.15, 0.05, -0.25, -0.15, 0.55);
    glare.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    glare.addColorStop(0.5, 'rgba(235, 248, 255, 0.22)');
    glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = glare;
    g.beginPath();
    g.ellipse(-0.25, -0.15, 0.65, 0.32, -0.28, 0, Math.PI * 2);
    g.fill();
  });
}

function frozenFishTex(): EnvTex {
  return getEnvTex('frozen_fish', 0.95, 0.65, 0.475, 0.325, 240, (g) => {
    g.beginPath();
    g.ellipse(0, 0, 0.42, 0.27, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(224, 247, 255, 0.48)';
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    g.lineWidth = 0.018;
    g.stroke();

    g.beginPath();
    g.moveTo(-0.18, 0);
    g.lineTo(-0.35, -0.14);
    g.quadraticCurveTo(-0.29, 0, -0.35, 0.14);
    g.closePath();
    g.fillStyle = '#fb923c';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.02;
    g.stroke();

    const bodyGrad = g.createLinearGradient(0, -0.14, 0, 0.14);
    bodyGrad.addColorStop(0, '#fdba74');
    bodyGrad.addColorStop(0.55, '#fb923c');
    bodyGrad.addColorStop(1, '#ea580c');
    g.beginPath();
    g.ellipse(0.02, 0, 0.24, 0.15, 0, 0, Math.PI * 2);
    g.fillStyle = bodyGrad;
    g.fill();
    g.stroke();

    g.beginPath();
    g.moveTo(-0.04, -0.14);
    g.quadraticCurveTo(0.02, -0.23, 0.10, -0.13);
    g.closePath();
    g.fillStyle = '#fde047';
    g.fill();
    g.stroke();

    for (const [ex, ey] of [[0.10, -0.06], [0.18, -0.03]]) {
      g.beginPath();
      g.arc(ex, ey, 0.052, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.014;
      g.stroke();

      g.beginPath();
      g.arc(ex + 0.01, ey - 0.012, 0.022, 0, Math.PI * 2);
      g.fillStyle = INK;
      g.fill();

      g.beginPath();
      g.arc(ex + 0.02, ey - 0.022, 0.008, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.fill();
    }

    g.beginPath();
    g.ellipse(0.22, 0.04, 0.026, 0.034, 0, 0, Math.PI * 2);
    g.fillStyle = '#7f1d1d';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.014;
    g.stroke();
  });
}

function thermometerFrameTex(): EnvTex {
  return getEnvTex('thermometer_frame', 0.92, 1.75, 0.46, 0.875, 240, (g) => {
    const bgGrad = g.createLinearGradient(-0.29, -0.78, 0.29, 0.78);
    bgGrad.addColorStop(0, '#f8fafc');
    bgGrad.addColorStop(0.65, '#e2e8f0');
    bgGrad.addColorStop(1, '#bae6fd');

    g.beginPath();
    g.roundRect(-0.29, -0.76, 0.58, 1.52, 0.24);
    g.fillStyle = bgGrad;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.028;
    g.stroke();

    g.beginPath();
    g.roundRect(-0.08, -0.58, 0.14, 0.96, 0.07);
    g.fillStyle = '#cbd5e1';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();

    g.beginPath();
    g.arc(-0.01, 0.46, 0.15, 0, Math.PI * 2);
    g.fillStyle = '#0ea5e9';
    g.fill();
    g.stroke();

    g.beginPath();
    g.arc(-0.06, 0.41, 0.038, 0, Math.PI * 2);
    g.fillStyle = '#e0f2fe';
    g.fill();

    g.strokeStyle = INK;
    g.lineWidth = 0.016;
    const ticks: [number, string][] = [
      [-0.46, '20°'],
      [-0.24, '0°'],
      [-0.02, '-25°'],
      [0.18, '-50°'],
      [0.32, '-73°'],
    ];
    for (const [ty, label] of ticks) {
      g.beginPath();
      g.moveTo(0.05, ty);
      g.lineTo(0.10, ty);
      g.stroke();
      drawScaledText(
        g,
        240,
        label,
        0.115,
        ty,
        13.5,
        '"Archivo Black", Impact, sans-serif',
        ty > 0.25 ? '#0284c7' : INK,
        'left'
      );
    }

    g.fillStyle = '#bae6fd';
    g.strokeStyle = INK;
    g.lineWidth = 0.014;
    for (const [ix, ih] of [[-0.14, 0.18], [0.0, 0.26], [0.14, 0.15]]) {
      g.beginPath();
      g.moveTo(ix - 0.04, 0.72);
      g.lineTo(ix, 0.72 + ih);
      g.lineTo(ix + 0.04, 0.72);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });
}

function thermometerBadgeTex(): EnvTex {
  return getEnvTex('thermometer_73_badge', 0.80, 0.36, 0.40, 0.18, 240, (g) => {
    g.beginPath();
    g.roundRect(-0.36, -0.15, 0.72, 0.30, 0.09);
    g.fillStyle = '#0284c7';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.024;
    g.stroke();

    drawScaledText(g, 240, '-73°C', 0, 0.005, 40, '"Archivo Black", Impact, sans-serif', '#ffffff', 'center');
  });
}

function ventSmokeTex(): EnvTex {
  return getEnvTex('vent_mineral_smoke', 1.1, 1.1, 0.55, 0.55, 140, (g) => {
    const lobes = [[-0.18, 0.08, 0.24], [0.16, 0.04, 0.22], [0.0, -0.12, 0.28], [0.02, 0.14, 0.26]];
    g.fillStyle = 'rgba(51, 65, 85, 0.72)';
    for (const [lx, ly, r] of lobes) {
      g.beginPath();
      g.arc(lx, ly, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(148, 163, 184, 0.48)';
    for (const [lx, ly, r] of lobes) {
      g.beginPath();
      g.arc(lx - 0.03, ly - 0.04, r * 0.65, 0, Math.PI * 2);
      g.fill();
    }
  });
}

function bubbleTex(): EnvTex {
  return getEnvTex('ocean_bubble', 0.28, 0.28, 0.14, 0.14, 200, (g) => {
    g.beginPath();
    g.arc(0, 0, 0.11, 0, Math.PI * 2);
    g.fillStyle = 'rgba(186, 230, 253, 0.40)';
    g.fill();
    g.strokeStyle = 'rgba(224, 242, 254, 0.90)';
    g.lineWidth = 0.016;
    g.stroke();

    g.beginPath();
    g.arc(-0.04, -0.04, 0.032, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
  });
}

function causticRayTex(): EnvTex {
  return getEnvTex('ocean_caustic_ray', 2.4, 3.2, 1.2, 0, 90, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 3.2);
    grad.addColorStop(0, 'rgba(125, 211, 252, 0.32)');
    grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-0.32, 0);
    g.lineTo(0.32, 0);
    g.lineTo(1.05, 3.2);
    g.lineTo(-1.05, 3.2);
    g.closePath();
    g.fill();
  });
}

function microbeTex(variant: 0 | 1 | 2 | 3, blink: boolean): EnvTex {
  const palettes = [
    {body: '#4ade80', shade: '#16a34a', glow: 'rgba(74, 222, 128, 0.42)'},
    {body: '#22d3ee', shade: '#0891b2', glow: 'rgba(34, 211, 238, 0.42)'},
    {body: '#fb7185', shade: '#e11d48', glow: 'rgba(251, 113, 133, 0.42)'},
    {body: '#facc15', shade: '#ca8a04', glow: 'rgba(250, 204, 21, 0.42)'},
  ];
  const pal = palettes[variant];

  return getEnvTex(`vent_microbe_${variant}_${blink ? 'b' : 'o'}`, 0.72, 0.65, 0.36, 0.325, 240, (g) => {
    const aura = g.createRadialGradient(0, 0, 0.05, 0, 0, 0.33);
    aura.addColorStop(0, pal.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = aura;
    g.fillRect(-0.36, -0.32, 0.72, 0.64);

    g.strokeStyle = pal.body;
    g.lineWidth = 0.024;
    for (const [sx, sy, cx, cy, ex, ey] of [
      [-0.17, -0.02, -0.26, -0.10, -0.29, -0.02],
      [0.17, -0.02, 0.26, -0.10, 0.29, -0.02],
      [-0.10, 0.13, -0.14, 0.22, -0.08, 0.26],
      [0.10, 0.13, 0.14, 0.22, 0.08, 0.26],
    ]) {
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(cx, cy, ex, ey);
      g.stroke();
    }

    const grad = g.createLinearGradient(0, -0.16, 0, 0.16);
    grad.addColorStop(0, pal.body);
    grad.addColorStop(1, pal.shade);
    g.beginPath();
    g.ellipse(0, 0, 0.19, 0.14, 0, 0, Math.PI * 2);
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.024;
    g.stroke();

    g.beginPath();
    g.ellipse(-0.07, -0.08, 0.055, 0.025, -0.35, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    g.fill();

    for (const ex of [-0.065, 0.065]) {
      if (blink) {
        g.beginPath();
        g.moveTo(ex - 0.032, -0.01);
        g.quadraticCurveTo(ex, 0.015, ex + 0.032, -0.01);
        g.strokeStyle = INK;
        g.lineWidth = 0.018;
        g.stroke();
      } else {
        g.beginPath();
        g.arc(ex, -0.02, 0.042, 0, Math.PI * 2);
        g.fillStyle = '#ffffff';
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 0.014;
        g.stroke();

        g.beginPath();
        g.arc(ex + 0.008, -0.018, 0.020, 0, Math.PI * 2);
        g.fillStyle = INK;
        g.fill();

        g.beginPath();
        g.arc(ex + 0.015, -0.030, 0.008, 0, Math.PI * 2);
        g.fillStyle = '#ffffff';
        g.fill();
      }
    }

    g.beginPath();
    g.arc(0, 0.035, 0.052, 0.15 * Math.PI, 0.85 * Math.PI);
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();
  });
}

function pocketWatchTex(timeText: '7:59' | '7:58'): EnvTex {
  return getEnvTex(`pocket_watch_${timeText}`, 1.0, 1.15, 0.5, 0.65, 280, (g) => {
    g.strokeStyle = '#d97706';
    g.lineWidth = 0.035;
    g.beginPath();
    g.arc(0, -0.46, 0.09, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 0.016;
    g.stroke();

    g.fillStyle = '#fbbf24';
    g.fillRect(-0.045, -0.41, 0.09, 0.07);
    g.strokeRect(-0.045, -0.41, 0.09, 0.07);

    const brass = g.createLinearGradient(-0.36, -0.36, 0.36, 0.36);
    brass.addColorStop(0, '#fde047');
    brass.addColorStop(0.5, '#f59e0b');
    brass.addColorStop(1, '#b45309');

    g.beginPath();
    g.arc(0, 0, 0.37, 0, Math.PI * 2);
    g.fillStyle = brass;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.028;
    g.stroke();

    g.beginPath();
    g.arc(0, 0, 0.30, 0, Math.PI * 2);
    g.fillStyle = '#fffdf5';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();

    g.strokeStyle = INK;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.lineWidth = i % 3 === 0 ? 0.020 : 0.010;
      g.beginPath();
      g.moveTo(Math.cos(a) * 0.24, Math.sin(a) * 0.24);
      g.lineTo(Math.cos(a) * 0.28, Math.sin(a) * 0.28);
      g.stroke();
    }

    g.beginPath();
    g.roundRect(-0.20, -0.09, 0.40, 0.18, 0.04);
    g.fillStyle = '#1e1b2e';
    g.fill();
    g.strokeStyle = '#d97706';
    g.lineWidth = 0.014;
    g.stroke();

    drawScaledText(
      g,
      280,
      timeText,
      0,
      0.005,
      36,
      'monospace',
      timeText === '7:58' ? '#fb7185' : '#fde047',
      'center'
    );

    g.beginPath();
    g.arc(-0.08, -0.10, 0.20, Math.PI * 1.1, Math.PI * 1.65);
    g.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    g.lineWidth = 0.026;
    g.stroke();
  });
}

// =====================================================================
// REUSABLE 3D / 2.5D SET COMPONENTS
// =====================================================================

const StripedBeachUmbrella: React.FC<{
  x: number;
  z: number;
  scale?: number;
  tiltZ?: number;
  variant?: 'red' | 'teal' | 'gold';
  blackout?: boolean;
  frozen?: boolean;
}> = ({x, z, scale = 1, tiltZ = 0.06, variant = 'red', blackout = false, frozen = false}) => {
  const accentMat = blackout
    ? BLACK_SILHOUETTE_MAT
    : frozen
      ? ICE_SOLID_MAT
      : variant === 'teal'
        ? UMBRELLA_TEAL_MAT
        : variant === 'gold'
          ? UMBRELLA_GOLD_MAT
          : UMBRELLA_RED_MAT;
  const lightMat = blackout ? BLACK_RIM_MAT : frozen ? ICE_BLANKET_TOP_MAT : UMBRELLA_CREAM_MAT;
  const poleMat = blackout ? BLACK_SILHOUETTE_MAT : UMBRELLA_POLE_MAT;

  return (
    <group position={[x, 0, z]} scale={scale}>
      {!blackout && <ContactShadow x={0} z={0} rx={0.72} rz={0.55} />}
      <group rotation={[0, 0, tiltZ]}>
        <mesh geometry={UNIT_CYL} material={poleMat} position={[0, 0.95, 0]} scale={[0.032, 1.9, 0.032]} />
        <mesh geometry={UNIT_SPHERE} material={accentMat} position={[0, 2.02, 0]} scale={0.05} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const ang = (i / 8) * Math.PI * 2;
          return (
            <group key={i} position={[0, 1.78, 0]} rotation={[0, ang, 0]}>
              <mesh
                geometry={UNIT_CONE}
                material={i % 2 === 0 ? accentMat : lightMat}
                scale={[0.88, 0.42, 0.38]}
                position={[0, 0, 0.16]}
                rotation={[0.22, 0, 0]}
              />
            </group>
          );
        })}
        <mesh geometry={UNIT_CYL} material={accentMat} position={[0, 1.59, 0]} scale={[0.86, 0.06, 0.86]} />
      </group>
    </group>
  );
};

const WoodenDeckchairLounger: React.FC<{
  x: number;
  z: number;
  ry?: number;
  blackout?: boolean;
  frozen?: boolean;
}> = ({x, z, ry = 0.25, blackout = false, frozen = false}) => {
  const frameMat = blackout ? BLACK_SILHOUETTE_MAT : WOOD_MAT;
  const slingMat = blackout ? BLACK_RIM_MAT : frozen ? ICE_SOLID_MAT : LOUNGER_SLING_MAT;
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      {!blackout && <ContactShadow x={0} z={0} rx={0.48} rz={0.68} />}
      {[-0.25, 0.25].map((sx, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={frameMat} position={[sx, 0.26, 0.05]} rotation={[-0.36, 0, 0]} scale={[0.045, 0.05, 1.05]} />
          <mesh geometry={UNIT_BOX} material={frameMat} position={[sx, 0.42, -0.30]} rotation={[0.82, 0, 0]} scale={[0.045, 0.05, 0.72]} />
          <mesh geometry={UNIT_BOX} material={frameMat} position={[sx, 0.24, 0.36]} scale={[0.04, 0.48, 0.04]} />
        </group>
      ))}
      <mesh geometry={UNIT_BOX} material={slingMat} position={[0, 0.28, 0.08]} rotation={[-0.32, 0, 0]} scale={[0.46, 0.03, 0.76]} />
      <mesh geometry={UNIT_BOX} material={slingMat} position={[0, 0.56, -0.34]} rotation={[0.78, 0, 0]} scale={[0.46, 0.03, 0.58]} />
    </group>
  );
};

const PalmTree: React.FC<{
  x: number;
  z: number;
  f: number;
  scale?: number;
  flipX?: boolean;
  mode?: 'tropical' | 'blackout' | 'frozen';
}> = ({x, z, f, scale = 1, flipX = false, mode = 'tropical'}) => {
  const frond = useMemo(() => palmFrondTex(mode), [mode]);
  const trunkMat = mode === 'blackout' ? BLACK_SILHOUETTE_MAT : mode === 'frozen' ? FROZEN_TRUNK_MAT : PALM_TRUNK_MAT;
  const cocoMat = mode === 'blackout' ? BLACK_SILHOUETTE_MAT : COCONUT_MAT;
  const dir = flipX ? -1 : 1;
  const shiver = mode === 'frozen' ? Math.sin(f * 1.9 + x * 4) * 0.035 : Math.sin(f * 0.07 + x) * 0.025;

  const segments = [
    {y: 0.32, dx: 0.04 * dir, r: 0.11, rz: -0.06 * dir},
    {y: 0.92, dx: 0.14 * dir, r: 0.095, rz: -0.14 * dir},
    {y: 1.50, dx: 0.28 * dir, r: 0.082, rz: -0.20 * dir},
    {y: 2.04, dx: 0.44 * dir, r: 0.070, rz: -0.24 * dir},
  ];
  const crownX = 0.52 * dir;
  const crownY = 2.34;

  return (
    <group position={[x, 0, z]} scale={scale}>
      {mode !== 'blackout' && <ContactShadow x={0.2 * dir} z={0} rx={0.62} rz={0.44} />}
      <group rotation={[0, 0, shiver]}>
        {segments.map((sg, idx) => (
          <mesh
            key={idx}
            geometry={UNIT_CYL}
            material={trunkMat}
            position={[sg.dx, sg.y, 0]}
            rotation={[0, 0, sg.rz]}
            scale={[sg.r, 0.68, sg.r]}
          />
        ))}

        {[
          [crownX - 0.10, crownY - 0.08, 0.08],
          [crownX + 0.08, crownY - 0.10, 0.10],
          [crownX + 0.0, crownY - 0.14, -0.06],
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} geometry={UNIT_SPHERE} material={cocoMat} position={[cx, cy, cz]} scale={0.085} />
        ))}

        {[
          {rz: 0.24, sx: 0.72, sy: 0.72},
          {rz: -0.15, sx: 0.80, sy: 0.80},
          {rz: -0.58, sx: 0.68, sy: 0.68},
          {rz: 2.85, sx: 0.74, sy: -0.74},
          {rz: 3.30, sx: 0.78, sy: -0.78},
        ].map((fr, idx) => (
          <group key={idx} position={[crownX, crownY, 0.02 + idx * 0.005]}>
            <EnvPlane
              t={frond}
              sx={fr.sx}
              sy={fr.sy}
              rz={fr.rz + Math.sin(f * 0.09 + idx * 1.3) * (mode === 'frozen' ? 0.015 : 0.05)}
            />
          </group>
        ))}

        {mode === 'frozen' &&
          [-0.55, -0.25, 0.18, 0.48].map((ix, idx) => (
            <mesh
              key={idx}
              geometry={UNIT_CONE}
              material={ICICLE_MAT}
              position={[crownX + ix, crownY - 0.22 - (idx % 2) * 0.06, 0.08]}
              rotation={[Math.PI, 0, 0]}
              scale={[0.045, 0.28 + (idx % 2) * 0.10, 0.045]}
            />
          ))}
      </group>
    </group>
  );
};

// =====================================================================
// SET 1: TROPICAL BEACH SET (Shots 1, 2, 4-7, 28, 29)
// =====================================================================
const TropicalBeachSet: React.FC<{
  f: number;
  sparkleBoost: boolean;
  showSunscreenProp: boolean;
  showPocketWatch: boolean;
  isSkyBrightBeat: boolean;
}> = ({f, sparkleBoost, showSunscreenProp, showPocketWatch, isSkyBrightBeat}) => {
  const skyDomeMat = useBiomeDomeMat('tropical');
  const cloud0 = useMemo(() => cloudTex(0), []);
  const cloud1 = useMemo(() => cloudTex(1), []);
  const towel0 = useMemo(() => beachTowelTex(0), []);
  const towel1 = useMemo(() => beachTowelTex(1), []);
  const waveCrest = useMemo(() => waveCrestTex(), []);
  const sparkle = useMemo(() => sparkleTex(), []);
  const dottedSky = useMemo(() => dottedLocusTex('sky'), []);
  const sunCorona = useMemo(() => sunCoronaTex(), []);
  const sunBeam = useMemo(() => sunBeamTex(), []);
  const sunscreen = useMemo(() => sunscreenBottleTex(), []);

  const watch59 = useMemo(() => pocketWatchTex('7:59'), []);
  const watch58 = useMemo(() => pocketWatchTex('7:58'), []);
  const watchTex = f >= S.eight_minutes_choice + 24 ? watch58 : watch59;

  // Sun vanish timing in beach_imagine ("disappears." starts at f=133)
  const isFinale = f >= S.be_honest;
  const sunGone = f >= S.poof_gone && !isFinale;
  const sunShrink =
    isFinale
      ? 1.0
      : f >= 133 && f < S.poof_gone
        ? interpolate(f, [133, 151], [1.0, 0.02], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
        : sunGone
          ? 0
          : 1;

  // Align sky locus with `prop:beach_sun` ([0.0, 2.8, 8.0] in takes.ts) during sky_bright (el: 22..25)!
  const skySunPos: [number, number, number] = isSkyBrightBeat ? [0.0, 3.0, 4.2] : [0.55, 3.60, -2.50];

  return (
    <group>
      <mesh geometry={UNIT_DOME} material={skyDomeMat} position={[0, 0, 7]} scale={120} layers={NOINK} />

      {/* Drifting Fluffy Clouds */}
      {[
        {bx: -4.5, y: 5.4, z: -14, sp: 0.018, v: 0 as const, sc: 1.15},
        {bx: 1.8, y: 6.2, z: -15, sp: 0.014, v: 1 as const, sc: 1.25},
        {bx: 0.0, y: 3.8, z: -3.0, sp: 0.016, v: 0 as const, sc: 0.95},
        {bx: 6.5, y: 4.8, z: -12, sp: 0.022, v: 0 as const, sc: 0.95},
        {bx: -2.0, y: 4.4, z: -10, sp: 0.016, v: 1 as const, sc: 0.85},
      ].map((c, idx) => (
        <EnvPlane
          key={idx}
          t={c.v === 0 ? cloud0 : cloud1}
          x={wrapX(c.bx + f * c.sp, -10, 20)}
          y={c.y}
          z={c.z}
          sx={c.sc}
          sy={c.sc}
          softAlpha
        />
      ))}

      {/* Sun OR Vanished Dotted Sun Locus + Sunny Photons */}
      <group position={skySunPos}>
        {sunShrink > 0.01 && (
          <group scale={sunShrink}>
            <mesh geometry={UNIT_SPHERE} material={SUN_CORE_MAT} scale={0.46} />
            <EnvPlane t={sunCorona} x={0} y={0} z={-0.02} sx={1.1} sy={1.1} rz={f * 0.02} softAlpha />
            <mesh geometry={UNIT_PLANE} material={SUN_RAY_MAT} scale={[2.1, 2.1, 1]} rotation={[0, 0, f * 0.015]} layers={NOINK} />
          </group>
        )}

        {sunGone && (
          <EnvPlane t={dottedSky} x={0} y={0} z={0} sx={1.05} sy={1.05} rz={-f * 0.012} softAlpha opacity={0.92} />
        )}

        <EnvPlane t={sunBeam} x={-0.25} y={-0.2} z={0.2} sx={1.45} sy={1.25} rz={0.14} softAlpha opacity={0.52} />
      </group>

      {/* Golden Sand Beach Floor (Y = 0) */}
      <mesh geometry={UNIT_PLANE} material={SAND_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} scale={[55, 22, 1]} />
      <mesh geometry={UNIT_SPHERE} material={SAND_DUNE_MAT} position={[-3.2, -0.45, 3.6]} scale={[3.4, 0.95, 1.8]} />
      <mesh geometry={UNIT_SPHERE} material={SAND_DUNE_MAT} position={[3.4, -0.42, 3.8]} scale={[3.8, 0.90, 1.9]} />

      {/* Animated Turquoise Ocean Plane (in background Z = -22 .. 4.35, camera looks -Z) */}
      <mesh geometry={UNIT_PLANE} material={OCEAN_SURFACE_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -9]} scale={[65, 26.5, 1]} />

      {/* Rolling Wave Crests & Shoreline Surf Foam */}
      {[0, 1, 2, 3].map((i) => {
        const mappedZ = 4.25 - i * 1.65 + Math.sin(f * 0.09 + i * 1.4) * 0.24;
        return (
          <EnvPlane
            key={`wave-${i}`}
            t={waveCrest}
            x={Math.sin(f * 0.04 + i) * 0.35}
            y={0.015}
            z={mappedZ}
            sx={1.8}
            sy={1.0}
            rx={-Math.PI / 2}
            softAlpha
            opacity={0.78}
          />
        );
      })}

      {/* Sun Shimmer Sparkles on Ocean Surface */}
      {Array.from({length: sparkleBoost ? 16 : 8}, (_, i) => {
        const sx = -1.35 + ((i * 0.67) % 2.7);
        const sz = 4.10 - (i % 5) * 0.85;
        const pulse = Math.max(0, Math.sin(f * 0.26 + i * 1.7));
        return (
          <EnvPlane
            key={`spk-${i}`}
            t={sparkle}
            x={sx}
            y={0.08 + (i % 2) * 0.03}
            z={sz}
            sx={0.55 + pulse * (sparkleBoost ? 0.95 : 0.45)}
            sy={0.55 + pulse * (sparkleBoost ? 0.95 : 0.45)}
            softAlpha
            opacity={0.35 + pulse * 0.65}
          />
        );
      })}

      {/* Striped Canvas Beach Umbrellas (3 umbrellas within |X| <= 1.25) */}
      <StripedBeachUmbrella x={-1.22} z={6.35} scale={0.95} tiltZ={0.07} variant="red" />
      <StripedBeachUmbrella x={0.48} z={6.15} scale={0.92} tiltZ={-0.05} variant="teal" />
      <StripedBeachUmbrella x={1.22} z={6.45} scale={0.94} tiltZ={-0.08} variant="gold" />

      {/* Beach Towels & Loungers (supporting youngman [0, 0.02, 7.3] & sunscreen guy [-0.86, 0.02, 7.28]) */}
      <WoodenDeckchairLounger x={0.0} z={7.28} ry={-0.08} />
      <WoodenDeckchairLounger x={-0.86} z={7.28} ry={0.14} />
      <EnvPlane t={towel0} x={0.0} y={0.012} z={7.28} sx={0.85} sy={0.85} rx={-Math.PI / 2} rz={0.05} />
      <EnvPlane t={towel1} x={-0.86} y={0.012} z={7.28} sx={0.82} sy={0.82} rx={-Math.PI / 2} rz={-0.14} />

      {/* Palm Trees with Coconut Clusters */}
      <PalmTree x={-1.85} z={5.40} f={f} scale={1.15} flipX={false} mode="tropical" />
      <PalmTree x={1.95} z={5.60} f={f} scale={1.12} flipX={true} mode="tropical" />

      {/* Shot 7: Sunscreen Squeeze Bottle on side table next to sunscreen guy [-0.86, 0.02, 7.28] */}
      {showSunscreenProp && (
        <group position={[-0.46, 0, 7.15]}>
          <ContactShadow x={0} z={0} rx={0.24} rz={0.20} />
          <mesh geometry={UNIT_BOX} material={WOOD_LIGHT_MAT} position={[0, 0.15, 0]} scale={[0.32, 0.30, 0.28]} />
          <EnvPlane t={sunscreen} x={0.0} y={0.36} z={0.04} sx={0.58} sy={0.58} />
        </group>
      )}

      {/* Shot 29 Finale: Ornate Brass Pocket Watch ticking 7:59 -> 7:58 inside prop:pocket_watch */}
      {showPocketWatch && (
        <group position={[0.32, 0.60, 7.36]}>
          <EnvPlane
            t={watchTex}
            x={0}
            y={Math.sin(f * 0.16) * 0.02}
            z={0}
            sx={0.68}
            sy={0.68}
            rz={Math.sin(f * 0.32) * 0.04}
          />
          {/* Ticking sweep second hand */}
          <group position={[0, 0.03 + Math.sin(f * 0.16) * 0.02, 0.02]} rotation={[0, 0, -((f - S.eight_minutes_choice) / 30) * (Math.PI / 6)]}>
            <mesh geometry={UNIT_PLANE} position={[0, 0.08, 0]} scale={[0.012, 0.16, 1]} layers={NOINK}>
              <meshBasicMaterial color="#dc2626" />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

// =====================================================================
// SET 2: COSMIC SPACE SET (Shots 3, 8-14, 16, 19-21)
// =====================================================================
const CosmicSpaceSet: React.FC<{f: number}> = ({f}) => {
  const spaceDomeMat = useBiomeDomeMat('space');
  const sunSphereTex = useSunSphereTex();
  const earthLitTex = useEarthTex(false);
  const earthDarkTex = useEarthTex(true);
  const moonLitTex = useMoonLitTex();

  const sunCorona = useMemo(() => sunCoronaTex(), []);
  const dottedSpace = useMemo(() => dottedLocusTex('space'), []);
  const poofTex = useMemo(() => poofCloudTex(), []);
  const photon = useMemo(() => photonTex(), []);
  const velStreak = useMemo(() => velocityStreakTex(), []);
  const star = useMemo(() => starTex(), []);
  const spark = useMemo(() => sparkBurstTex(), []);
  const towelMini = useMemo(() => beachTowelTex(0), []);

  const earthLitMat = useMemo(() => new THREE.MeshBasicMaterial({map: earthLitTex}), [earthLitTex]);
  const earthDarkMat = useMemo(() => new THREE.MeshBasicMaterial({map: earthDarkTex}), [earthDarkTex]);
  const sunMat = useMemo(() => new THREE.MeshBasicMaterial({map: sunSphereTex}), [sunSphereTex]);
  const moonMat = useMemo(() => new THREE.MeshBasicMaterial({map: moonLitTex}), [moonLitTex]);

  const isPoofGone = f >= S.poof_gone && f < S.dont_notice;
  const isSunlightSpeed = f >= S.sunlight_speed && f < S.eight_mins_ago;
  const isEightMinsAgo = f >= S.eight_mins_ago && f < S.weird_part;
  const isWeirdPart = f >= S.weird_part && f < S.gravity_speed;
  const isGravitySpeed = f >= S.gravity_speed && f < S.empty_orbit;
  const isEmptyOrbit = f >= S.empty_orbit && f < S.planet_enjoying;
  const isPlanetEnjoying = f >= S.planet_enjoying && f < S.two_things;
  const isTwoThings = f >= S.two_things && f < S.light_cuts;
  const isEarthLetsGo = f >= S.earth_lets_go && f < S.no_sunset;
  const isMoonBlack = f >= S.moon_black && f < S.stars_left;
  const isStarsLeft = f >= S.stars_left && f < S.earth_shoots;
  const isEarthShoots = f >= S.earth_shoots && f < S.week_freezing;

  const isEarthDark = isEarthLetsGo || isMoonBlack || isStarsLeft || isEarthShoots;
  const earthMat = isEarthDark ? earthDarkMat : earthLitMat;

  // Moon snaps pitch black on "black" (frame ~1000) in moon_black
  const moonBlackout = isMoonBlack ? f >= S.moon_black + 16 : isStarsLeft || isEarthShoots;

  // Aligned strictly with `takes.ts` PROPS (`beach_sun`, `cosmic_space`, `earth_globe`, `moon_focal`)
  // and keeping goldman [0.72, 0, 7.42] completely unobstructed!
  let sunPos: [number, number, number] | null = [-0.36, 1.62, 6.65];
  let showSunSolid = isSunlightSpeed;
  let earthPos: [number, number, number] | null = [-0.08, 1.02, 6.80];
  let earthScale = 0.24;
  let showTether = false;
  let tetherSnapT = 0;

  if (isPoofGone) {
    // Centered in `prop:beach_sun` ([0.0, 2.8, 8.0])
    sunPos = [0.0, 2.75, 7.60];
    earthPos = null;
  } else if (isEightMinsAgo) {
    sunPos = [-0.36, 1.62, 6.65];
    earthPos = [-0.08, 1.02, 6.85];
    earthScale = 0.25;
  } else if (isWeirdPart) {
    sunPos = [0.45, 1.45, 6.55];
    earthPos = [0.85, 1.05, 6.35];
    earthScale = 0.22;
  } else if (isGravitySpeed) {
    sunPos = [-0.42, 1.45, 6.65];
    earthPos = [0.22, 1.12, 6.95];
    showTether = true;
  } else if (isEmptyOrbit) {
    sunPos = [0.0, 1.25, 6.95];
    const orbAng = (f - S.empty_orbit) * 0.048 - 0.75;
    earthPos = [
      Math.cos(orbAng) * 1.25,
      1.25 - Math.sin(orbAng) * 0.42,
      6.95 + Math.sin(orbAng) * 0.75,
    ];
    earthScale = 0.30;
    showTether = true;
  } else if (isPlanetEnjoying) {
    sunPos = [-0.42, 1.48, 6.65];
    earthPos = [0.12, 1.05, 6.85];
    earthScale = 0.32;
  } else if (isTwoThings) {
    sunPos = [-0.85, 1.48, 6.65];
    earthPos = [-0.55, 1.05, 6.85];
    earthScale = 0.22;
    showTether = true;
  } else if (isEarthLetsGo) {
    sunPos = [-0.42, 1.35, 6.80];
    const drift = interpolate(f, [S.earth_lets_go, S.no_sunset], [0, 0.30], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    earthPos = [0.22 + drift, 1.08 + drift * 0.28, 6.95];
    earthScale = 0.30;
    showTether = true;
    const snapA = S.earth_lets_go + (S.no_sunset - S.earth_lets_go) * 0.15;
    const snapB = S.earth_lets_go + (S.no_sunset - S.earth_lets_go) * 0.90;
    tetherSnapT = interpolate(f, [snapA, snapB], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  } else if (isMoonBlack) {
    sunPos = null;
    earthPos = [-0.45, 0.98, 7.00];
    earthScale = 0.32;
  } else if (isStarsLeft) {
    sunPos = null;
    earthPos = [-0.40, 0.72, 6.55];
    earthScale = 0.22;
  } else if (isEarthShoots) {
    sunPos = [-0.95, 1.15, 6.85];
    const uShoot = interpolate(f, [S.earth_shoots, S.week_freezing], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    earthPos = [-0.25 + uShoot * 0.95, 0.95 + uShoot * 0.25, 7.15];
    earthScale = 0.34;
  }

  const poofMid = S.poof_gone + (S.dont_notice - S.poof_gone) * 0.45;
  const poofLate = S.poof_gone + (S.dont_notice - S.poof_gone) * 0.85;
  const poofScale = isPoofGone
    ? interpolate(f, [S.poof_gone, poofMid, S.dont_notice], [0.3, 1.35, 0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;
  const poofOpacity = isPoofGone
    ? interpolate(f, [S.poof_gone, poofLate, S.dont_notice], [1, 0.92, 0.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;

  const starPositions = useMemo(() => {
    const rnd = makeRng(202606);
    return Array.from({length: 160}, (_, i) => ({
      x: (rnd() - 0.5) * 16,
      y: -2.5 + rnd() * 12.5,
      z: -4 - rnd() * 18,
      sc: 0.35 + rnd() * 0.95,
      sp: 0.12 + rnd() * 0.22,
      ph: i * 1.3,
    }));
  }, []);

  const tetherMidX = sunPos && earthPos ? (sunPos[0] + earthPos[0]) / 2 : 0;
  const tetherMidY = sunPos && earthPos ? (sunPos[1] + earthPos[1]) / 2 : 0;
  const tetherMidZ = sunPos && earthPos ? (sunPos[2] + earthPos[2]) / 2 : 0;
  const tetherLen = sunPos && earthPos
    ? Math.hypot(earthPos[0] - sunPos[0], earthPos[1] - sunPos[1], earthPos[2] - sunPos[2])
    : 0;
  const tetherRotZ = sunPos && earthPos ? Math.atan2(earthPos[1] - sunPos[1], earthPos[0] - sunPos[0]) : 0;

  return (
    <group>
      {/* Deep Space Starfield & Purple/Cyan Nebula Dome */}
      <mesh geometry={UNIT_DOME} material={spaceDomeMat} position={[0, 1, 7]} scale={135} layers={NOINK} />

      {/* 2.5D Twinkling Hero Stars */}
      {starPositions.map((st, idx) => {
        const tw = 0.45 + 0.55 * Math.sin(f * st.sp + st.ph);
        return (
          <EnvPlane
            key={`star-${idx}`}
            t={star}
            x={st.x}
            y={st.y}
            z={st.z}
            sx={st.sc * tw}
            sy={st.sc * tw}
            softAlpha
            opacity={0.4 + tw * 0.6}
          />
        );
      })}

      {/* Sun Sphere OR Vanished Dotted Sun Locus + Poof Smoke Puff */}
      {sunPos && (
        <group position={sunPos}>
          {showSunSolid ? (
            <>
              <mesh geometry={UNIT_SPHERE} material={sunMat} scale={0.40} rotation={[0, f * 0.02, 0]} />
              <EnvPlane t={sunCorona} x={0} y={0} z={-0.05} sx={1.12} sy={1.12} rz={f * 0.025} softAlpha />
            </>
          ) : (
            <EnvPlane
              t={dottedSpace}
              x={0}
              y={0}
              z={0}
              sx={0.95 + Math.sin(f * 0.14) * 0.04}
              sy={0.95 + Math.sin(f * 0.14) * 0.04}
              rz={f * 0.015}
              softAlpha
            />
          )}
          {isPoofGone && (
            <EnvPlane t={poofTex} x={0} y={0} z={0.14} sx={poofScale} sy={poofScale} softAlpha opacity={poofOpacity} />
          )}
        </group>
      )}

      {/* Photon Stream from Sun / Locus -> Earth */}
      {(isSunlightSpeed || isEightMinsAgo || isTwoThings) && sunPos && earthPos && (
        <group>
          {[0, 1, 2, 3, 4].map((i) => {
            const pT = ((f * 0.045 + i * 0.2) % 1);
            const px = interpolate(pT, [0, 1], [sunPos[0] + 0.2, earthPos[0] - 0.15]);
            const py = interpolate(pT, [0, 1], [sunPos[1], earthPos[1]]);
            const pz = interpolate(pT, [0, 1], [sunPos[2], earthPos[2]]);
            return <EnvPlane key={`ph-${i}`} t={photon} x={px} y={py} z={pz} sx={0.88} sy={0.88} softAlpha />;
          })}
        </group>
      )}

      {/* Curved Orbital Trace Ring around Empty Sun Spot */}
      {(isEmptyOrbit || isEarthShoots) && sunPos && (
        <mesh
          geometry={UNIT_RING}
          material={ORBIT_RING_MAT}
          position={sunPos}
          rotation={[Math.PI / 2 - 0.35, 0, 0]}
          scale={[1.35, 1.35, 1]}
          layers={NOINK}
        />
      )}

      {/* Gravitational Orbit Tether + Snap Recoil */}
      {showTether && sunPos && earthPos && (
        <group>
          {tetherSnapT <= 0.02 ? (
            <group position={[tetherMidX, tetherMidY, tetherMidZ]} rotation={[0, 0, tetherRotZ]}>
              <mesh geometry={UNIT_BOX} material={TETHER_GLOW_MAT} scale={[tetherLen, 0.028, 0.028]} layers={NOINK} />
              {isGravitySpeed && (
                <mesh
                  geometry={UNIT_SPHERE}
                  material={TETHER_GLOW_MAT}
                  position={[(((f * 0.06) % 1) - 0.5) * tetherLen, 0, 0]}
                  scale={0.065}
                  layers={NOINK}
                />
              )}
            </group>
          ) : (
            <group>
              <group
                position={[sunPos[0] + 0.20 * (1 - tetherSnapT), sunPos[1], sunPos[2]]}
                rotation={[0, 0, tetherRotZ + tetherSnapT * 0.45]}
              >
                <mesh
                  geometry={UNIT_BOX}
                  material={TETHER_GLOW_MAT}
                  scale={[tetherLen * 0.38 * (1 - tetherSnapT * 0.7), 0.026, 0.026]}
                  layers={NOINK}
                />
              </group>
              <group
                position={[earthPos[0] - 0.20 * (1 - tetherSnapT), earthPos[1], earthPos[2]]}
                rotation={[0, 0, tetherRotZ - tetherSnapT * 0.45]}
              >
                <mesh
                  geometry={UNIT_BOX}
                  material={TETHER_GLOW_MAT}
                  scale={[tetherLen * 0.38 * (1 - tetherSnapT * 0.7), 0.026, 0.026]}
                  layers={NOINK}
                />
              </group>
              <EnvPlane
                t={spark}
                x={tetherMidX}
                y={tetherMidY}
                z={tetherMidZ + 0.05}
                sx={0.6 + tetherSnapT * 0.8}
                sy={0.6 + tetherSnapT * 0.8}
                softAlpha
                opacity={1 - tetherSnapT}
              />
            </group>
          )}
        </group>
      )}

      {/* Earth Globe tilted 23.5 deg (0.410 rad) with smooth rotation */}
      {earthPos && (
        <group position={earthPos} rotation={[0.12, 0, -0.410]}>
          <mesh geometry={UNIT_SPHERE} material={earthMat} scale={earthScale} rotation={[0, f * 0.045, 0]} />
          {/* Tiny beach umbrella + towel atop Earth during Shot 13 (planet_enjoying) */}
          {isPlanetEnjoying && (
            <group position={[0, earthScale * 0.96, 0]} scale={0.28}>
              <mesh geometry={UNIT_CYL} material={UMBRELLA_POLE_MAT} position={[0, 0.45, 0]} scale={[0.04, 0.9, 0.04]} />
              <mesh geometry={UNIT_CONE} material={UMBRELLA_RED_MAT} position={[0, 0.92, 0]} scale={[0.65, 0.30, 0.65]} />
              <EnvPlane t={towelMini} x={0.45} y={0.05} z={0.1} sx={0.45} sy={0.45} rx={-Math.PI / 2} />
            </group>
          )}
        </group>
      )}

      {/* Slingshot Velocity Streaks trailing Earth at 30 km/s (Shot 21) */}
      {isEarthShoots && earthPos && (
        <group position={earthPos} rotation={[0, 0, 0.24]}>
          {[-0.22, -0.08, 0.06, 0.20].map((oy, idx) => {
            const slide = ((f * 0.14 + idx * 0.35) % 1.0) * 0.45;
            return (
              <EnvPlane
                key={`vel-${idx}`}
                t={velStreak}
                x={-0.65 - slide}
                y={oy}
                z={-0.04}
                sx={0.75}
                sy={0.85}
                softAlpha
                opacity={0.85}
              />
            );
          })}
        </group>
      )}

      {/* Moon Sphere orbiting Earth (Shot 19: centered at prop:moon_focal [0.35, 1.3, 7.2]) */}
      {(isMoonBlack || isEmptyOrbit) && earthPos && (
        <group
          position={
            isMoonBlack
              ? [0.35, 1.30, 7.15]
              : [
                  earthPos[0] + Math.cos(f * 0.12) * 0.42,
                  earthPos[1] + 0.12,
                  earthPos[2] + Math.sin(f * 0.12) * 0.30,
                ]
          }
        >
          {moonBlackout ? (
            <>
              <mesh geometry={UNIT_SPHERE} material={MOON_DARK_MAT} scale={0.16} />
              <mesh geometry={UNIT_SPHERE} material={MOON_RIM_MAT} scale={0.168} layers={NOINK} />
            </>
          ) : (
            <mesh geometry={UNIT_SPHERE} material={moonMat} scale={isMoonBlack ? 0.16 : 0.09} />
          )}
        </group>
      )}
    </group>
  );
};

// =====================================================================
// SET 3: BLACKOUT & FREEZING SETS (Shots 15, 17, 18, 22, 23, 24)
// =====================================================================
const PitchBlackBeachSet: React.FC<{horizonFocus?: boolean}> = ({horizonFocus = false}) => (
  <group>
    <mesh geometry={UNIT_DOME} material={BLACK_SKY_MAT} position={[0, 0, 7]} scale={120} layers={NOINK} />
    <mesh geometry={UNIT_PLANE} material={BLACK_SAND_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} scale={[55, 22, 1]} />
    <mesh geometry={UNIT_PLANE} material={BLACK_SEA_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -9]} scale={[65, 26.5, 1]} />

    {!horizonFocus && (
      <>
        <StripedBeachUmbrella x={-1.22} z={6.35} scale={0.95} tiltZ={0.07} blackout />
        <StripedBeachUmbrella x={1.22} z={6.45} scale={0.94} tiltZ={-0.08} blackout />
        <WoodenDeckchairLounger x={0.0} z={7.28} ry={-0.08} blackout />
        <WoodenDeckchairLounger x={-0.86} z={7.28} ry={0.14} blackout />
      </>
    )}
    <PalmTree x={-1.85} z={5.40} f={0} scale={1.12} flipX={false} mode="blackout" />
    <PalmTree x={1.85} z={5.60} f={0} scale={1.10} flipX={true} mode="blackout" />
  </group>
);

const FreezingAndWastelandSet: React.FC<{
  f: number;
  isPondBeat: boolean;
  isYearBeat: boolean;
}> = ({f, isPondBeat, isYearBeat}) => {
  const frostDomeMat = useBiomeDomeMat('frost');
  const fog = useMemo(() => groundFogTex(), []);
  const pondSurface = useMemo(() => frozenPondSurfaceTex(), []);
  const fish = useMemo(() => frozenFishTex(), []);
  const thermFrame = useMemo(() => thermometerFrameTex(), []);
  const thermBadge = useMemo(() => thermometerBadgeTex(), []);

  const mercuryFrac = isYearBeat
    ? interpolate(f, [S.year_seventy_three + 4, S.year_seventy_three + 54], [0.68, 0.14], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0.68;
  const show73Badge = isYearBeat && f >= S.year_seventy_three + 46;

  return (
    <group>
      <mesh geometry={UNIT_DOME} material={frostDomeMat} position={[0, 0, 7]} scale={120} layers={NOINK} />

      <mesh
        geometry={UNIT_PLANE}
        material={isYearBeat ? SNOW_DRIFT_MAT : FROST_SAND_MAT}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 10]}
        scale={[55, 22, 1]}
      />
      <mesh
        geometry={UNIT_PLANE}
        material={FROZEN_SEA_MAT}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, -9]}
        scale={[65, 26.5, 1]}
      />

      {!isPondBeat && (
        <>
          <mesh geometry={UNIT_SPHERE} material={SNOW_DRIFT_MAT} position={[-3.6, -0.45, 3.6]} scale={[2.8, 0.85, 1.8]} />
          <mesh geometry={UNIT_SPHERE} material={SNOW_DRIFT_MAT} position={[3.6, -0.42, 3.8]} scale={[3.0, 0.90, 1.8]} />
        </>
      )}

      {[-1.4, 0.2, 1.5].map((fx, idx) => (
        <EnvPlane
          key={`fog-${idx}`}
          t={fog}
          x={wrapX(fx + f * (0.015 + idx * 0.004), -4, 8)}
          y={0.28 + idx * 0.08}
          z={5.8 + idx * 0.35}
          sx={0.95}
          sy={0.85}
          softAlpha
          opacity={0.62}
        />
      ))}

      <PalmTree x={-1.75} z={5.40} f={f} scale={1.12} flipX={false} mode="frozen" />
      <PalmTree x={1.85} z={5.50} f={f} scale={1.10} flipX={true} mode="frozen" />
      {!isPondBeat && !isYearBeat && (
        <>
          <StripedBeachUmbrella x={-1.15} z={6.42} scale={0.92} tiltZ={0.07} frozen />
          <WoodenDeckchairLounger x={0.0} z={7.28} ry={-0.08} frozen />
        </>
      )}

      {/* Shot 23: Frozen Pond aligned with `prop:frozen_pond` ([0.25, 0.04, 6.95]) beside youngman [-0.4, 0.02, 7.3] */}
      {isPondBeat && (
        <group position={[0.25, 0.02, 6.95]}>
          <EnvPlane
            t={fish}
            x={0.04}
            y={0.008}
            z={0.06}
            sx={0.95}
            sy={0.95}
            rx={-Math.PI / 2}
            rz={0.18}
            softAlpha
          />
          <EnvPlane
            t={pondSurface}
            x={0}
            y={0.024}
            z={0}
            sx={0.96}
            sy={0.96}
            rx={-Math.PI / 2}
            softAlpha
            opacity={0.86}
          />
        </group>
      )}

      {/* Shot 24: Extreme Winter Wasteland Thermometer plunging to -73°C beside oldman [-0.22, 0.02, 7.25] */}
      {isYearBeat && (
        <group>
          <ContactShadow x={0.38} z={7.10} rx={0.28} rz={0.22} y={0.01} />
          <group position={[0.38, 0.92, 7.10]}>
            <EnvPlane t={thermFrame} x={0} y={0} z={0} sx={0.85} sy={0.85} />
            <mesh
              geometry={UNIT_PLANE}
              material={mercuryFrac < 0.25 ? MERCURY_COLD_MAT : MERCURY_RED_MAT}
              position={[0.0, -0.33 + (mercuryFrac * 0.78) / 2, 0.02]}
              scale={[0.062, mercuryFrac * 0.78, 1]}
              layers={NOINK}
            />
            {show73Badge && <EnvPlane t={thermBadge} x={-0.36} y={-0.24} z={0.04} sx={1.0} sy={1.0} />}
          </group>
        </group>
      )}
    </group>
  );
};

// =====================================================================
// SET 4: DEEP OCEAN & HYDROTHERMAL VENT SET (Shots 25, 26, 27)
// =====================================================================
const DeepOceanCutawaySet: React.FC<{f: number; isVentBeat: boolean}> = ({f, isVentBeat}) => {
  const abyssDomeMat = useBiomeDomeMat('abyss');
  const cloud0 = useMemo(() => cloudTex(0), []);
  const cloud1 = useMemo(() => cloudTex(1), []);
  const arcticSkyMat = useMemo(() => new THREE.MeshBasicMaterial({color: 0xcee8f8}), []);
  const caustic = useMemo(() => causticRayTex(), []);
  const smoke = useMemo(() => ventSmokeTex(), []);
  const bubble = useMemo(() => bubbleTex(), []);

  const microbeOpen = [
    useMemo(() => microbeTex(0, false), []),
    useMemo(() => microbeTex(1, false), []),
    useMemo(() => microbeTex(2, false), []),
    useMemo(() => microbeTex(3, false), []),
  ];
  const microbeBlink = [
    useMemo(() => microbeTex(0, true), []),
    useMemo(() => microbeTex(1, true), []),
    useMemo(() => microbeTex(2, true), []),
    useMemo(() => microbeTex(3, true), []),
  ];

  const iceY = isVentBeat ? 2.65 : 1.95;

  const microbes = [
    {bx: -0.65, by: 1.18, z: 7.28, v: 0, sp: 0.14, sc: 0.80},
    {bx: -0.36, by: 1.05, z: 7.30, v: 1, sp: 0.16, sc: 0.72},
    {bx: 0.28, by: 1.45, z: 7.28, v: 2, sp: 0.16, sc: 0.80},
    {bx: 0.65, by: 1.18, z: 7.26, v: 3, sp: 0.15, sc: 0.78},
    {bx: -0.05, by: 1.68, z: 7.32, v: 1, sp: 0.20, sc: 0.68},
    {bx: 0.12, by: 0.76, z: 7.28, v: 0, sp: 0.17, sc: 0.74},
  ];

  return (
    <group>
      <mesh geometry={UNIT_DOME} material={abyssDomeMat} position={[0, 1.5, 7]} scale={120} layers={NOINK} />
      <mesh geometry={UNIT_PLANE} material={ABYSS_FLOOR_MAT} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7]} scale={[45, 45, 1]} />

      {/* Cold Frozen Arctic Sky above the Ice Blanket crust */}
      {!isVentBeat && (
        <group position={[0, iceY + 1.25, 6.7]}>
          <mesh geometry={UNIT_PLANE} material={arcticSkyMat} scale={[18, 3.2, 1]} layers={NOINK} />
          {[-1.2, 0.2, 1.4].map((sx, idx) => (
            <EnvPlane
              key={`cloud-${idx}`}
              t={idx % 2 === 0 ? cloud0 : cloud1}
              x={sx}
              y={0.25 + (idx % 2) * 0.1}
              z={0.02}
              sx={0.9}
              sy={0.9}
              softAlpha
              opacity={0.85}
            />
          ))}
        </group>
      )}

      {/* Top White/Cyan Insulating Ice Blanket Cross-Section (thickness ~0.18m) */}
      <group position={[0, iceY, 6.8]}>
        <mesh geometry={UNIT_BOX} material={ICE_BLANKET_TOP_MAT} position={[0, 0.06, 0]} scale={[14, 0.09, 6.5]} />
        <mesh geometry={UNIT_BOX} material={ICE_BLANKET_SIDE_MAT} position={[0, -0.04, 0]} scale={[14, 0.09, 6.5]} />
        {[-1.3, -0.7, -0.1, 0.5, 1.1].map((ix, idx) => (
          <mesh
            key={`stal-${idx}`}
            geometry={UNIT_CONE}
            material={ICE_BLANKET_SIDE_MAT}
            position={[ix, -0.20 - (idx % 2) * 0.06, 0.4]}
            rotation={[Math.PI, 0, 0]}
            scale={[0.14, 0.24 + (idx % 2) * 0.12, 0.14]}
          />
        ))}
      </group>

      {/* Deep Blue Liquid Ocean Band & Caustic Rays */}
      <mesh geometry={UNIT_PLANE} material={DEEP_WATER_BAND_MAT} position={[0, 1.1, 4.0]} scale={[20, 3.4, 1]} layers={NOINK} />
      {[-0.95, 0.0, 0.95].map((rx, idx) => (
        <EnvPlane
          key={`ray-${idx}`}
          t={caustic}
          x={rx + Math.sin(f * 0.04 + idx) * 0.15}
          y={iceY - 0.08}
          z={5.8}
          sx={0.85}
          sy={0.85}
          softAlpha
          opacity={0.45 + Math.sin(f * 0.06 + idx * 1.3) * 0.12}
        />
      ))}

      {/* Seafloor Hydrothermal Vent Black Smoker Chimneys (aligned to prop:hydrothermal_vent [0, 0.85, 7.1]) */}
      <group position={[0, 0, 7.0]}>
        <mesh geometry={UNIT_CONE} material={VENT_ROCK_MAT} position={[0, 0.52, 0]} scale={[0.42, 1.05, 0.42]} />
        <mesh geometry={UNIT_CYL} material={VENT_ROCK_LIT_MAT} position={[0, 0.92, 0]} scale={[0.16, 0.36, 0.16]} />
        <mesh geometry={UNIT_SPHERE} material={VENT_GLOW_MAT} position={[0, 1.08, 0.02]} scale={[0.11, 0.05, 0.11]} />

        <mesh geometry={UNIT_CONE} material={VENT_ROCK_MAT} position={[-0.78, 0.32, 0.12]} scale={[0.30, 0.65, 0.30]} />
        <mesh geometry={UNIT_SPHERE} material={VENT_GLOW_MAT} position={[-0.78, 0.62, 0.12]} scale={[0.07, 0.035, 0.07]} />

        <mesh geometry={UNIT_CONE} material={VENT_ROCK_MAT} position={[0.78, 0.36, 0.08]} scale={[0.32, 0.72, 0.32]} />
        <mesh geometry={UNIT_SPHERE} material={VENT_GLOW_MAT} position={[0.78, 0.69, 0.08]} scale={[0.075, 0.035, 0.075]} />

        {[0, 1, 2, 3, 4].map((i) => {
          const cycle = ((f * 0.028 + i * 0.2) % 1);
          const py = 1.08 + cycle * 1.25;
          const px = Math.sin(f * 0.08 + i * 1.9) * 0.16;
          return (
            <EnvPlane
              key={`plume-${i}`}
              t={smoke}
              x={px}
              y={py}
              z={0.04}
              sx={0.42 + cycle * 0.75}
              sy={0.42 + cycle * 0.75}
              softAlpha
              opacity={(1 - cycle) * 0.75}
            />
          );
        })}
      </group>

      {Array.from({length: 12}, (_, i) => {
        const cycle = ((f * 0.024 + i * 0.083) % 1);
        const bx = -1.2 + ((i * 0.47) % 2.4) + Math.sin(f * 0.12 + i) * 0.08;
        const by = 0.25 + cycle * (iceY - 0.35);
        return (
          <EnvPlane
            key={`bub-${i}`}
            t={bubble}
            x={bx}
            y={by}
            z={7.08}
            sx={0.55 + (i % 3) * 0.2}
            sy={0.55 + (i % 3) * 0.2}
            softAlpha
            opacity={0.78}
          />
        );
      })}

      {/* Shot 27: Adorable 2.5D Glowing Microbes Dancing in Warm Vent Current */}
      {isVentBeat &&
        microbes.map((m, idx) => {
          const isBlinking = ((f + idx * 19) % 72) < 4;
          const tex = isBlinking ? microbeBlink[m.v] : microbeOpen[m.v];
          const dx = Math.sin(f * m.sp + idx * 2.1) * 0.12;
          const dy = Math.cos(f * m.sp * 1.3 + idx) * 0.09;
          const danceRot = Math.sin(f * 0.22 + idx * 1.5) * 0.20;
          return (
            <EnvPlane
              key={`mic-${idx}`}
              t={tex}
              x={m.bx + dx}
              y={m.by + dy}
              z={m.z}
              sx={m.sc}
              sy={m.sc}
              rz={danceRot}
              softAlpha
            />
          );
        })}
    </group>
  );
};

// =====================================================================
// SET BEFORE & SET AFTER EXPORTS
// =====================================================================
export const SetBefore: React.FC<P> = ({f}) => {
  // Tropical Beach shots: 1, 2, 4-7, 28, 29
  const isBeach =
    f < S.poof_gone ||
    (f >= S.dont_notice && f < S.sunlight_speed) ||
    f >= S.be_honest;

  // Cosmic Space shots: 3 (poof_gone), 8-14, 16, 19-21
  const isSpace =
    (f >= S.poof_gone && f < S.dont_notice) ||
    (f >= S.sunlight_speed && f < S.light_cuts) ||
    (f >= S.earth_lets_go && f < S.no_sunset) ||
    (f >= S.moon_black && f < S.week_freezing);

  // Pitch-Black Beach shots: 15, 17, 18
  const isBlackout =
    (f >= S.light_cuts && f < S.earth_lets_go) ||
    (f >= S.no_sunset && f < S.moon_black);

  // Freezing & Winter Wasteland shots: 22, 23, 24
  const isFreezing = f >= S.week_freezing && f < S.oceans_question;

  // Deep Ocean & Hydrothermal Vent shots: 25, 26, 27
  const isOcean = f >= S.oceans_question && f < S.be_honest;

  // Synchronous per-frame character atmosphere tinting (body & face)
  if (isBlackout) {
    setCharTint(new THREE.Color('#282c3e'), 0.82); // Midnight blackout silhouette (face dimmed naturally)
  } else if (isSpace) {
    setCharTint(new THREE.Color('#94a3b8'), 0.25); // Crisp cool cosmic ambient
  } else if (isFreezing) {
    setCharTint(new THREE.Color('#9cc2de'), 0.30); // Chilled frostbitten pale cyan
  } else if (isOcean) {
    setCharTint(new THREE.Color('#689cb8'), 0.35); // Submerged oceanic tint
  } else {
    setCharTint(new THREE.Color('#ffffff'), 0.20); // Sunlit morning daylight
  }

  if (isBeach) {
    return (
      <TropicalBeachSet
        f={f}
        sparkleBoost={f >= S.sea_sparkles && f < S.sunscreen_guy}
        showSunscreenProp={f >= S.sunscreen_guy && f < S.sunlight_speed}
        showPocketWatch={f >= S.eight_minutes_choice}
        isSkyBrightBeat={f >= S.sky_bright && f < S.sea_sparkles}
      />
    );
  }

  if (isSpace) {
    return <CosmicSpaceSet f={f} />;
  }

  if (isBlackout) {
    return <PitchBlackBeachSet horizonFocus={f >= S.no_sunset && f < S.total_darkness} />;
  }

  if (isFreezing) {
    return (
      <FreezingAndWastelandSet
        f={f}
        isPondBeat={f >= S.ponds_freeze && f < S.year_seventy_three}
        isYearBeat={f >= S.year_seventy_three}
      />
    );
  }

  if (isOcean) {
    return <DeepOceanCutawaySet f={f} isVentBeat={f >= S.vent_bacteria} />;
  }

  return null;
};

export const SetAfter: React.FC<P> = ({f}) => {
  const isFreezing = f >= S.week_freezing && f < S.oceans_question;
  const flake = useMemo(() => starTex(), []);

  if (!isFreezing) return null;

  return (
    <group>
      {Array.from({length: 14}, (_, i) => {
        const fx = (i % 2 === 0 ? -1.45 : 1.45) + Math.sin(f * 0.08 + i * 2.1) * 0.25;
        const fy = 2.6 - ((f * (0.045 + (i % 3) * 0.01) + i * 0.45) % 2.8);
        return (
          <EnvPlane
            key={`snow-${i}`}
            t={flake}
            x={fx}
            y={fy}
            z={7.45}
            sx={0.38}
            sy={0.38}
            softAlpha
            opacity={0.72}
          />
        );
      })}
    </group>
  );
};
