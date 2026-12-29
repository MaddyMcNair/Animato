import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {SHOT_START as S} from './timeline';
import type {Stage} from './stage';
import {
  horseTorsoTex,
  horseLegFrontUpperTex,
  horseLegFrontLowerTex,
  horseLegRearUpperTex,
  horseLegRearLowerTex,
  horseTailTex,
  horseShadowTex,
  HorsePartMesh,
} from './horseParts';

// Audio tracks
export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'alexander/voice.wav',
  bed: 'alexander/music.wav',
  bedVolume: 0.20,
};

export const useSetData = () => useMats();

type P = {
  d: Mats;
  f: number;
  st: Stage;
  cam: THREE.Vector3;
  vel: (THREE.Vector3 | null)[];
  tod: Tod;
};

// Cached shared primitives
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 16);
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_SPHERE = new THREE.SphereGeometry(1, 14, 14);
const UNIT_CONE = new THREE.ConeGeometry(1, 1, 14);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);

const NOINK = 3;
const INK = '#241726';

// Cel materials with lifted shadows and warm Mediterranean morning sun
const DIRT_MAT = new THREE.MeshLambertMaterial({color: '#c8a472'});
const FOREST_GROUND_MAT = new THREE.MeshLambertMaterial({color: '#2c683b'});
const DESERT_GROUND_MAT = new THREE.MeshLambertMaterial({color: '#d8a660'});
const STONE_MAT = new THREE.MeshLambertMaterial({color: '#e4d8c2'});
const MARBLE_MAT = new THREE.MeshLambertMaterial({color: '#f5efe0'});
const GOLD_MAT = new THREE.MeshLambertMaterial({color: '#d4a23b'});
const ROYAL_PURPLE = new THREE.MeshLambertMaterial({color: '#52163b'}); // Authentic Tyrian royal purple
const WOOD_MAT = new THREE.MeshLambertMaterial({color: '#6e4a2a'});
const CLOAK_MAT = new THREE.MeshLambertMaterial({color: '#8b1d2c'}); // Alexander's royal crimson cloak
const DUST_MAT = new THREE.MeshBasicMaterial({color: '#dfcaa8', transparent: true, opacity: 0.55});
const BRONZE_STATUE = new THREE.MeshLambertMaterial({color: '#a8782a', emissive: '#2a1a08'});

// Sun materials
const SUN_CORE_MAT = new THREE.MeshBasicMaterial({color: '#fff7c2'});
const SUN_CORONA_MAT = new THREE.MeshBasicMaterial({color: '#fcd34d', transparent: true, opacity: 0.65});
const SUN_RAY_MAT = new THREE.MeshBasicMaterial({color: '#fde68a', transparent: true, opacity: 0.35});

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

/** Deterministic seamless horizontal wrapping in [minX, minX + span) */
function wrapX(x: number, minX: number, span: number): number {
  const m = (((x - minX) % span) + span) % span;
  return minX + m;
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

// --- 1. Three-Tone Sky Backdrops & Clouds ---
function skyBackdropTex(kind: 'arena' | 'forest' | 'empire'): EnvTex {
  return getEnvTex(`sky_${kind}`, 44, 24, 22, 16, 20, (g) => {
    const grad = g.createLinearGradient(0, -16, 0, 8);
    if (kind === 'arena') {
      grad.addColorStop(0.0, '#2a6ec4');
      grad.addColorStop(0.55, '#6cb7ec');
      grad.addColorStop(0.88, '#d4eefb');
      grad.addColorStop(1.0, '#f3e5cb');
    } else if (kind === 'forest') {
      grad.addColorStop(0.0, '#2160b6');
      grad.addColorStop(0.50, '#5fb0e2');
      grad.addColorStop(0.85, '#bfe9df');
      grad.addColorStop(1.0, '#dff5ea');
    } else {
      grad.addColorStop(0.0, '#1e5ab2');
      grad.addColorStop(0.48, '#66a9e2');
      grad.addColorStop(0.82, '#fad69b');
      grad.addColorStop(1.0, '#ffe4ad');
    }
    g.fillStyle = grad;
    g.fillRect(-22, -16, 44, 24);

    // Subtle sunlit upper-right atmospheric bloom
    const sunGrad = g.createRadialGradient(8, -11, 0.5, 8, -11, 14);
    sunGrad.addColorStop(0, kind === 'empire' ? 'rgba(255, 242, 185, 0.65)' : 'rgba(255, 250, 220, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 250, 220, 0)');
    g.fillStyle = sunGrad;
    g.fillRect(-22, -16, 44, 24);
  });
}

function cloudTex(variant: 0 | 1): EnvTex {
  return getEnvTex(`cloud_${variant}`, 4.6, 2.0, 2.3, 1.0, 90, (g) => {
    const puffs = variant === 0
      ? [[-1.1, 0.15, 0.72, 0.50], [-0.35, -0.15, 0.92, 0.68], [0.55, -0.02, 0.85, 0.60], [1.25, 0.20, 0.65, 0.46]]
      : [[-1.0, 0.12, 0.68, 0.48], [-0.15, -0.18, 0.98, 0.66], [0.85, 0.06, 0.76, 0.54]];

    // Cool lavender-blue lower shade
    g.fillStyle = '#c8dff4';
    for (const [px, py, rx, ry] of puffs) {
      g.beginPath();
      g.ellipse(px, py + 0.12, rx, ry * 0.9, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Bright sunlit white puff tops
    g.fillStyle = '#ffffff';
    for (const [px, py, rx, ry] of puffs) {
      g.beginPath();
      g.ellipse(px, py, rx * 0.96, ry * 0.88, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
}

// --- 2. Shot 16 Macedonian Arena Background Elements ---
function macedoniaHillsTex(): EnvTex {
  return getEnvTex('macedonia_hills', 12.0, 4.0, 6.0, 4.0, 90, (g) => {
    const traceFarRidge = () => {
      g.beginPath();
      g.moveTo(-6, -1.75);
      g.bezierCurveTo(-4.2, -2.85, -2.5, -2.65, -0.8, -1.95);
      g.bezierCurveTo(1.1, -1.25, 2.8, -3.10, 4.4, -2.35);
      g.bezierCurveTo(5.2, -1.95, 5.6, -1.80, 6, -1.75);
    };

    // Far violet-blue ridge (open ridge crest stroke only, no tile-edge borders)
    traceFarRidge();
    g.lineTo(6, 0);
    g.lineTo(-6, 0);
    g.closePath();
    g.fillStyle = '#7390bc';
    g.fill();

    traceFarRidge();
    g.strokeStyle = INK;
    g.lineWidth = 0.03;
    g.stroke();

    const traceMidHills = () => {
      g.beginPath();
      g.moveTo(-6, -1.15);
      g.bezierCurveTo(-4.4, -1.80, -2.8, -0.95, -1.2, -1.45);
      g.bezierCurveTo(0.4, -1.95, 2.1, -0.90, 3.8, -1.55);
      g.bezierCurveTo(4.9, -1.95, 5.5, -1.30, 6, -1.15);
    };

    // Closer sunlit Mediterranean olive hills
    traceMidHills();
    g.lineTo(6, 0);
    g.lineTo(-6, 0);
    g.closePath();
    g.fillStyle = '#6c914d';
    g.fill();

    // Sunlit upper slope band (clipped inside hill silhouette)
    g.save();
    g.clip();
    g.beginPath();
    g.moveTo(-6, -0.70);
    g.bezierCurveTo(-3.5, -1.25, -0.8, -0.60, 2.0, -1.15);
    g.bezierCurveTo(4.0, -1.45, 5.2, -0.95, 6, -0.75);
    g.lineTo(6, -3.0);
    g.lineTo(-6, -3.0);
    g.closePath();
    g.fillStyle = '#8cb163';
    g.fill();
    g.restore();

    // Re-trace ONLY the open top contour so no horizontal clip line or tile border is drawn
    traceMidHills();
    g.strokeStyle = INK;
    g.lineWidth = 0.035;
    g.stroke();

    // Distant stylized cypress spires along ridge
    for (const [cx, cy, h] of [[-4.2, -1.40, 0.95], [-1.3, -1.40, 1.15], [1.9, -1.15, 0.85], [4.1, -1.48, 1.05]]) {
      g.beginPath();
      g.moveTo(cx - 0.16, cy);
      g.quadraticCurveTo(cx - 0.18, cy - h * 0.55, cx, cy - h);
      g.quadraticCurveTo(cx + 0.18, cy - h * 0.55, cx + 0.16, cy);
      g.closePath();
      g.fillStyle = '#2d5c3e';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.024;
      g.stroke();
    }
  });
}

function arenaColonnadeTex(): EnvTex {
  return getEnvTex('arena_colonnade_v2', 6.4, 5.6, 3.2, 5.6, 120, (g) => {
    // Ashlar stone terrace wall along bottom (0..0.52m, matched to 3D Royal Pavilion terrace)
    g.fillStyle = '#e4d8c2';
    g.fillRect(-3.22, -0.52, 6.44, 0.52);
    g.fillStyle = '#efe4cf';
    g.fillRect(-3.22, -0.56, 6.44, 0.10);

    // Subtle ashlar stone joints (no hard outer vertical seam edges)
    g.strokeStyle = 'rgba(36, 23, 38, 0.18)';
    g.lineWidth = 0.016;
    g.beginPath();
    g.moveTo(-3.2, -0.26);
    g.lineTo(3.2, -0.26);
    g.stroke();
    for (let c = -2.4; c <= 2.4; c += 0.8) {
      g.beginPath();
      g.moveTo(c, -0.52);
      g.lineTo(c, 0);
      g.stroke();
    }
    // Top terrace lip outline only
    g.strokeStyle = INK;
    g.lineWidth = 0.026;
    g.beginPath();
    g.moveTo(-3.22, -0.56);
    g.lineTo(3.22, -0.56);
    g.stroke();

    // Two Doric marble columns + Tyrian purple banner between them (matched height 0.5..4.7m)
    const colXs = [-1.6, 1.6];
    for (const cx of colXs) {
      // Plinth
      g.fillStyle = '#e4d8c2';
      g.fillRect(cx - 0.38, -0.74, 0.76, 0.24);
      g.strokeStyle = INK;
      g.lineWidth = 0.026;
      g.strokeRect(cx - 0.38, -0.74, 0.76, 0.24);

      // Column shaft with sunlit/shaded side
      g.fillStyle = '#f5efe0';
      g.fillRect(cx - 0.24, -4.46, 0.48, 3.72);
      g.fillStyle = '#d4c8b2';
      g.fillRect(cx - 0.24, -4.46, 0.15, 3.72);
      g.strokeStyle = INK;
      g.lineWidth = 0.028;
      g.strokeRect(cx - 0.24, -4.46, 0.48, 3.72);

      // Capital
      g.fillStyle = '#e4d8c2';
      g.fillRect(cx - 0.35, -4.70, 0.70, 0.24);
      g.strokeRect(cx - 0.35, -4.70, 0.70, 0.24);
    }

    // Continuous classical architrave frieze + gold trim across top (open left/right seams)
    g.fillStyle = '#f5efe0';
    g.fillRect(-3.22, -5.20, 6.44, 0.50);
    g.fillStyle = '#d4a23b';
    g.fillRect(-3.22, -5.32, 6.44, 0.12);
    g.strokeStyle = INK;
    g.lineWidth = 0.026;
    for (const fy of [-5.32, -5.20, -4.70]) {
      g.beginPath();
      g.moveTo(-3.22, fy);
      g.lineTo(3.22, fy);
      g.stroke();
    }

    // Royal Purple Silk Banner with Golden Vergina Sun at center (x = 0)
    g.fillStyle = '#52163b';
    g.fillRect(-0.64, -4.10, 1.28, 2.80);
    g.fillStyle = '#3b0e2a';
    g.fillRect(-0.64, -4.10, 0.34, 2.80);
    g.fillStyle = '#d4a23b';
    g.fillRect(-0.64, -1.36, 1.28, 0.12);
    g.strokeStyle = INK;
    g.lineWidth = 0.026;
    g.strokeRect(-0.64, -4.10, 1.28, 2.86);

    g.beginPath();
    g.arc(0, -3.15, 0.22, 0, Math.PI * 2);
    g.fillStyle = '#dca538';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.02;
    g.stroke();
  });
}

function cypressTex(): EnvTex {
  return getEnvTex('med_cypress_v2', 1.4, 4.6, 0.7, 4.6, 130, (g) => {
    // Trunk
    g.fillStyle = '#4f3022';
    g.fillRect(-0.08, -0.9, 0.16, 0.9);
    g.strokeStyle = INK;
    g.lineWidth = 0.026;
    g.strokeRect(-0.08, -0.9, 0.16, 0.9);

    const traceCypress = () => {
      g.beginPath();
      g.moveTo(0, -4.45);
      g.bezierCurveTo(0.44, -3.50, 0.56, -2.10, 0.42, -0.85);
      g.quadraticCurveTo(0, -0.62, -0.42, -0.85);
      g.bezierCurveTo(-0.56, -2.10, -0.44, -3.50, 0, -4.45);
      g.closePath();
    };

    traceCypress();
    g.fillStyle = '#245836';
    g.fill();

    g.save();
    g.clip();
    // Sunlit right foliage mass
    g.beginPath();
    g.ellipse(0.18, -2.4, 0.34, 1.65, 0, 0, Math.PI * 2);
    g.fillStyle = '#3d7d4a';
    g.fill();
    g.restore();

    // Re-trace the cypress outline explicitly after restore()
    traceCypress();
    g.strokeStyle = INK;
    g.lineWidth = 0.032;
    g.stroke();
  });
}

// --- 3. Shot 22 Biome A: Forest Wilderness Textures ---
function mountainRidgeTex(layer: 'far' | 'mid'): EnvTex {
  if (layer === 'far') {
    return getEnvTex('mountain_far_v2', 14.0, 7.6, 7.0, 7.6, 90, (g) => {
      const traceFar = () => {
        g.beginPath();
        g.moveTo(-7, -2.6);
        g.lineTo(-5.2, -5.2);
        g.lineTo(-3.6, -3.8);
        g.lineTo(-1.3, -6.9);
        g.lineTo(0.9, -4.4);
        g.lineTo(3.2, -6.3);
        g.lineTo(5.1, -4.2);
        g.lineTo(7, -2.6);
      };

      traceFar();
      g.lineTo(7, 0);
      g.lineTo(-7, 0);
      g.closePath();
      g.fillStyle = '#58719c';
      g.fill();

      // Sunlit right slopes & snow caps
      g.save();
      g.clip();
      g.fillStyle = '#7b97c4';
      for (const [px, py, rx] of [[-5.2, -5.2, 2.2], [-1.3, -6.9, 2.5], [3.2, -6.3, 2.4]]) {
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + rx, 0);
        g.lineTo(px, 0);
        g.closePath();
        g.fill();
      }
      g.fillStyle = '#f2f7ff';
      for (const [px, py, w, h] of [[-5.2, -5.2, 0.95, 1.2], [-1.3, -6.9, 1.15, 1.55], [3.2, -6.3, 1.05, 1.4]]) {
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + w, py + h);
        g.lineTo(px + w * 0.3, py + h * 0.8);
        g.lineTo(px, py + h * 1.1);
        g.lineTo(px - w * 0.4, py + h * 0.78);
        g.lineTo(px - w * 0.9, py + h * 0.95);
        g.closePath();
        g.fill();
      }
      g.restore();

      // Thick plum ridge outline along upper mountain crest only
      traceFar();
      g.strokeStyle = INK;
      g.lineWidth = 0.045;
      g.stroke();

      // Soft misty forest valley fog along lower half
      const mist = g.createLinearGradient(0, -3.2, 0, 0);
      mist.addColorStop(0, 'rgba(202, 238, 228, 0)');
      mist.addColorStop(0.65, 'rgba(202, 238, 228, 0.52)');
      mist.addColorStop(1, 'rgba(202, 238, 228, 0.85)');
      g.fillStyle = mist;
      g.fillRect(-7, -3.2, 14, 3.2);
    });
  }

  return getEnvTex('mountain_mid_v2', 11.0, 4.5, 5.5, 4.5, 95, (g) => {
    const traceMid = () => {
      g.beginPath();
      g.moveTo(-5.5, -2.2);
      g.bezierCurveTo(-4.0, -3.3, -2.4, -3.1, -1.1, -2.4);
      g.bezierCurveTo(0.2, -1.8, 1.8, -3.6, 3.4, -2.9);
      g.bezierCurveTo(4.4, -2.4, 5.0, -2.3, 5.5, -2.2);
    };

    traceMid();
    g.lineTo(5.5, 0);
    g.lineTo(-5.5, 0);
    g.closePath();
    g.fillStyle = '#24584c';
    g.fill();

    // Sunlit teal-emerald upper contour
    g.save();
    g.clip();
    g.beginPath();
    g.moveTo(-5.5, -1.4);
    g.bezierCurveTo(-3.5, -2.6, -1.0, -1.5, 1.5, -2.5);
    g.bezierCurveTo(3.5, -3.2, 4.7, -1.8, 5.5, -1.4);
    g.lineTo(5.5, -4.2);
    g.lineTo(-5.5, -4.2);
    g.closePath();
    g.fillStyle = '#367862';
    g.fill();
    g.restore();

    // Re-trace ONLY the curved ridge top after restore()
    traceMid();
    g.strokeStyle = INK;
    g.lineWidth = 0.04;
    g.stroke();

    // Subtle valley haze
    const mist = g.createLinearGradient(0, -1.4, 0, 0);
    mist.addColorStop(0, 'rgba(182, 228, 212, 0)');
    mist.addColorStop(1, 'rgba(182, 228, 212, 0.55)');
    g.fillStyle = mist;
    g.fillRect(-5.5, -1.4, 11, 1.4);
  });
}

function pineTreeTex(variant: 0 | 1 | 2): EnvTex {
  const specs = [
    {w: 2.5, h: 5.0, tiers: 5, baseC: '#1f6c3e', litC: '#4ab85c', shadeC: '#144432'},
    {w: 2.7, h: 4.5, tiers: 4, baseC: '#247846', litC: '#58c464', shadeC: '#164a35'},
    {w: 2.0, h: 3.9, tiers: 4, baseC: '#1b5d3b', litC: '#3ea454', shadeC: '#113a2d'},
  ][variant];

  return getEnvTex(`pine_tree_${variant}`, specs.w, specs.h, specs.w / 2, specs.h, 150, (g) => {
    const {h, tiers, baseC, litC, shadeC} = specs;
    const trunkH = h * 0.24;
    const trunkW = variant === 1 ? 0.28 : 0.22;

    // Trunk
    g.fillStyle = '#4c2c22';
    g.fillRect(-trunkW / 2, -trunkH, trunkW, trunkH);
    g.fillStyle = '#734535';
    g.fillRect(0, -trunkH, trunkW * 0.42, trunkH);
    g.strokeStyle = INK;
    g.lineWidth = 0.032;
    g.strokeRect(-trunkW / 2, -trunkH, trunkW, trunkH);

    // Layered scalloped evergreen boughs from bottom to top
    const crownBot = trunkH * 0.72;
    const crownTop = h - 0.16;
    const crownSpan = crownTop - crownBot;

    for (let i = 0; i < tiers; i++) {
      const u0 = i / tiers;
      const u1 = (i + 1.22) / tiers;
      const yBot = -(crownBot + crownSpan * u0);
      const yTop = -(crownBot + crownSpan * Math.min(1.03, u1));
      const halfW = (specs.w * 0.44) * (1 - u0 * 0.62);

      // Scalloped tier silhouette
      g.beginPath();
      g.moveTo(0, yTop);
      g.quadraticCurveTo(halfW * 0.55, yTop + (yBot - yTop) * 0.48, halfW, yBot);
      g.quadraticCurveTo(halfW * 0.52, yBot - 0.14, halfW * 0.22, yBot + 0.06);
      g.quadraticCurveTo(0, yBot - 0.12, -halfW * 0.22, yBot + 0.06);
      g.quadraticCurveTo(-halfW * 0.52, yBot - 0.14, -halfW, yBot);
      g.quadraticCurveTo(-halfW * 0.55, yTop + (yBot - yTop) * 0.48, 0, yTop);
      g.closePath();

      // Base emerald fill
      g.fillStyle = baseC;
      g.fill();

      g.save();
      g.clip();
      // Left/bottom cool lifted shadow
      g.fillStyle = shadeC;
      g.fillRect(-halfW * 1.1, yTop, halfW * 0.85, yBot - yTop + 0.2);

      // Right sunlit cel highlight
      g.beginPath();
      g.moveTo(0.02, yTop);
      g.quadraticCurveTo(halfW * 0.58, yTop + (yBot - yTop) * 0.45, halfW, yBot);
      g.lineTo(0.05, yBot - 0.06);
      g.closePath();
      g.fillStyle = litC;
      g.fill();
      g.restore();

      // Thick plum ink outline
      g.strokeStyle = INK;
      g.lineWidth = 0.036;
      g.stroke();
    }
  });
}

function pineNeedleTex(): EnvTex {
  return getEnvTex('pine_needle', 0.36, 0.18, 0.18, 0.09, 240, (g) => {
    const blades = [
      {a: -0.25, c: '#38a654', l: 0.15},
      {a: 0.05, c: '#54c462', l: 0.16},
      {a: 0.32, c: '#1f6c3e', l: 0.14},
    ];
    for (const b of blades) {
      g.save();
      g.rotate(b.a);
      g.beginPath();
      g.ellipse(0, 0, b.l, 0.024, 0, 0, Math.PI * 2);
      g.fillStyle = b.c;
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.012;
      g.stroke();
      g.restore();
    }
  });
}

// --- 4. Shot 22 Biome B: Ancient Empire Cities & Desert Monuments ---
function desertDunesTex(): EnvTex {
  return getEnvTex('desert_dunes_v2', 14.0, 7.2, 7.0, 7.2, 90, (g) => {
    // Distant Monuments rising clearly behind rolling dunes (Ziggurat, Pyramids, Obelisk)
    // 1) Stepped Mesopotamian Ziggurat (left: x = -4.2)
    g.strokeStyle = INK;
    g.lineWidth = 0.036;
    for (const [w, h, y] of [[3.2, 0.95, -3.1], [2.4, 0.85, -3.9], [1.65, 0.75, -4.6], [0.9, 0.6, -5.15]]) {
      g.fillStyle = '#deaa64';
      g.fillRect(-4.2 - w / 2, y, w, h);
      g.fillStyle = '#b47d44';
      g.fillRect(-4.2 - w / 2, y, w * 0.36, h);
      g.strokeRect(-4.2 - w / 2, y, w, h);
    }

    // 2) Twin Golden Pyramids & Obelisk (center-right: x = +0.5..+5.0)
    const drawPyramid = (px: number, bw: number, ph: number) => {
      g.beginPath();
      g.moveTo(px - bw / 2, -2.0);
      g.lineTo(px, -2.0 - ph);
      g.lineTo(px + bw / 2, -2.0);
      g.closePath();
      g.fillStyle = '#efc472';
      g.fill();
      // Left shaded face
      g.beginPath();
      g.moveTo(px - bw / 2, -2.0);
      g.lineTo(px, -2.0 - ph);
      g.lineTo(px - bw * 0.08, -2.0);
      g.closePath();
      g.fillStyle = '#be864a';
      g.fill();
      g.beginPath();
      g.moveTo(px - bw / 2, -2.0);
      g.lineTo(px, -2.0 - ph);
      g.lineTo(px + bw / 2, -2.0);
      g.closePath();
      g.strokeStyle = INK;
      g.lineWidth = 0.038;
      g.stroke();
    };
    drawPyramid(0.5, 4.0, 3.7);
    drawPyramid(3.0, 2.7, 2.65);

    // Tall Stone Obelisk with Golden Tip (x = +4.8)
    g.beginPath();
    g.moveTo(4.60, -2.0);
    g.lineTo(4.66, -5.3);
    g.lineTo(4.80, -5.85);
    g.lineTo(4.94, -5.3);
    g.lineTo(5.00, -2.0);
    g.closePath();
    g.fillStyle = '#ebcf9e';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.034;
    g.stroke();
    g.beginPath();
    g.moveTo(4.66, -5.3);
    g.lineTo(4.80, -5.85);
    g.lineTo(4.94, -5.3);
    g.closePath();
    g.fillStyle = '#f5c43d';
    g.fill();
    g.stroke();

    // Sweeping Golden Desert Dunes (seamless horizontal wrap at y = -2.25)
    const traceDunes = () => {
      g.beginPath();
      g.moveTo(-7, -2.25);
      g.bezierCurveTo(-4.8, -3.15, -2.6, -1.85, -0.4, -2.85);
      g.bezierCurveTo(1.8, -3.65, 3.9, -1.95, 5.6, -2.55);
      g.bezierCurveTo(6.3, -2.75, 6.7, -2.35, 7, -2.25);
    };

    traceDunes();
    g.lineTo(7, 0);
    g.lineTo(-7, 0);
    g.closePath();
    g.fillStyle = '#ecc06e';
    g.fill();

    g.save();
    g.clip();
    g.fillStyle = '#c4864a';
    g.beginPath();
    g.moveTo(-4.8, -3.15);
    g.quadraticCurveTo(-4.2, -1.6, -3.5, 0);
    g.lineTo(-7, 0);
    g.lineTo(-7, -2.6);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(1.8, -3.65);
    g.quadraticCurveTo(0.8, -1.8, 0.2, 0);
    g.lineTo(-1.2, 0);
    g.closePath();
    g.fill();
    g.restore();

    // Stroke ONLY the top undulating dune crest
    traceDunes();
    g.strokeStyle = INK;
    g.lineWidth = 0.038;
    g.stroke();

    // Soft golden sand haze near bottom
    const haze = g.createLinearGradient(0, -1.4, 0, 0);
    haze.addColorStop(0, 'rgba(255, 224, 165, 0)');
    haze.addColorStop(1, 'rgba(255, 224, 165, 0.50)');
    g.fillStyle = haze;
    g.fillRect(-7, -1.4, 14, 1.4);
  });
}

function ancientCityTex(variant: 0 | 1 | 2): EnvTex {
  if (variant === 0) {
    // Persian Battlement Curtain Wall + Open Archways + Flanking Bastion Turrets
    // Lower profile between turrets leaves open vista windows to see desert dunes & pyramids!
    return getEnvTex('city_persian_wall_v2', 4.8, 3.8, 2.4, 3.8, 140, (g) => {
      g.strokeStyle = INK;
      g.lineWidth = 0.036;

      // Low Curtain Battlement Wall (height 1.85m, letting dunes & sky breathe above!)
      g.fillStyle = '#e5c188';
      g.fillRect(-2.2, -1.85, 4.4, 1.85);
      g.fillStyle = '#bd9058';
      g.fillRect(-2.2, -1.85, 0.55, 1.85);
      g.strokeRect(-2.2, -1.85, 4.4, 1.85);

      // Lapis-lazuli blue & gold Persian rosette frieze
      g.fillStyle = '#1f589c';
      g.fillRect(-2.2, -1.62, 4.4, 0.28);
      g.strokeRect(-2.2, -1.62, 4.4, 0.28);
      g.fillStyle = '#e6b23e';
      for (let rx = -1.90; rx <= 1.90; rx += 0.38) {
        g.beginPath();
        g.arc(rx, -1.48, 0.068, 0, Math.PI * 2);
        g.fill();
      }

      // Merlons across the low wall
      for (let mx = -1.25; mx <= 1.05; mx += 0.45) {
        g.fillStyle = '#edd09c';
        g.fillRect(mx, -2.14, 0.28, 0.29);
        g.strokeRect(mx, -2.14, 0.28, 0.29);
      }

      // Central Grand Arched Gateway
      g.beginPath();
      g.arc(0, -0.78, 0.46, Math.PI, 0);
      g.lineTo(0.46, 0);
      g.lineTo(-0.46, 0);
      g.closePath();
      g.fillStyle = '#2c1824';
      g.fill();
      g.stroke();

      // Flanking Bastion Towers at x = ±1.75 (height 3.1m, merlons 3.4m)
      for (const tx of [-1.75, 1.75]) {
        g.fillStyle = '#e8c790';
        g.fillRect(tx - 0.50, -3.05, 1.00, 3.05);
        g.fillStyle = '#ba8c56';
        g.fillRect(tx - 0.50, -3.05, 0.28, 3.05);
        g.strokeRect(tx - 0.50, -3.05, 1.00, 3.05);

        g.fillStyle = '#1f589c';
        g.fillRect(tx - 0.54, -3.05, 1.08, 0.22);
        g.strokeRect(tx - 0.54, -3.05, 1.08, 0.22);
        for (const ox of [-0.42, -0.10, 0.22]) {
          g.fillStyle = '#edd09c';
          g.fillRect(tx + ox, -3.34, 0.22, 0.29);
          g.strokeRect(tx + ox, -3.34, 0.22, 0.29);
        }

        // Arched slit window
        g.beginPath();
        g.arc(tx, -2.35, 0.12, Math.PI, 0);
        g.lineTo(tx + 0.12, -1.85);
        g.lineTo(tx - 0.12, -1.85);
        g.closePath();
        g.fillStyle = '#2d1a28';
        g.fill();
        g.stroke();
      }
    });
  }

  if (variant === 1) {
    // Classical Citadel with Terracotta Tiled Roofs, Arched Loggia & Cupola (w: 3.4, h: 4.3)
    return getEnvTex('city_classical_terracotta_v2', 3.4, 4.3, 1.7, 4.3, 140, (g) => {
      g.strokeStyle = INK;
      g.lineWidth = 0.036;

      // Limestone Citadel Base
      g.fillStyle = '#f2e3c6';
      g.fillRect(-1.42, -2.55, 2.84, 2.55);
      g.fillStyle = '#c9b390';
      g.fillRect(-1.42, -2.55, 0.62, 2.55);
      g.strokeRect(-1.42, -2.55, 2.84, 2.55);

      // Arched Classical Windows
      for (const ax of [-0.82, 0, 0.82]) {
        g.beginPath();
        g.arc(ax, -1.25, 0.19, Math.PI, 0);
        g.lineTo(ax + 0.19, -0.35);
        g.lineTo(ax - 0.19, -0.35);
        g.closePath();
        g.fillStyle = '#33202c';
        g.fill();
        g.stroke();
      }

      // Main Terracotta Hipped Roof
      g.beginPath();
      g.moveTo(-1.60, -2.55);
      g.lineTo(-1.05, -3.28);
      g.lineTo(1.05, -3.28);
      g.lineTo(1.60, -2.55);
      g.closePath();
      g.fillStyle = '#cf5232';
      g.fill();
      g.fillStyle = '#993220';
      g.beginPath();
      g.moveTo(-1.60, -2.55);
      g.lineTo(-1.05, -3.28);
      g.lineTo(-0.35, -2.55);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(-1.60, -2.55);
      g.lineTo(-1.05, -3.28);
      g.lineTo(1.05, -3.28);
      g.lineTo(1.60, -2.55);
      g.closePath();
      g.stroke();

      // Upper Cupola Tower with Terracotta Peak (apex y = -4.18)
      g.fillStyle = '#f2e3c6';
      g.fillRect(-0.56, -3.72, 1.12, 0.44);
      g.strokeRect(-0.56, -3.72, 1.12, 0.44);
      g.beginPath();
      g.moveTo(-0.74, -3.72);
      g.lineTo(0, -4.18);
      g.lineTo(0.74, -3.72);
      g.closePath();
      g.fillStyle = '#cf5232';
      g.fill();
      g.stroke();

      // Golden rooftop cornice
      g.fillStyle = '#e4ae38';
      g.fillRect(-1.42, -2.55, 2.84, 0.12);
      g.strokeRect(-1.42, -2.55, 2.84, 0.12);
    });
  }

  // Variant 2: Tall Imperial Watchtower & Side Battlements (slimmer silhouette so vista shines!)
  return getEnvTex('city_watchtower_v2', 3.0, 4.9, 1.5, 4.9, 140, (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 0.035;

    // Flanking Low Stone Battlement Wings
    g.fillStyle = '#dec08e';
    g.fillRect(-1.40, -1.65, 2.80, 1.65);
    g.strokeRect(-1.40, -1.65, 2.80, 1.65);
    for (const mx of [-1.32, -0.94, 0.68, 1.06]) {
      g.fillStyle = '#ebd1a1';
      g.fillRect(mx, -1.94, 0.24, 0.29);
      g.strokeRect(mx, -1.94, 0.24, 0.29);
    }

    // Tall Central Citadel Watchtower (apex -4.75)
    g.fillStyle = '#ecd3a4';
    g.fillRect(-0.68, -3.85, 1.36, 3.85);
    g.fillStyle = '#be935e';
    g.fillRect(-0.68, -3.85, 0.40, 3.85);
    g.strokeRect(-0.68, -3.85, 1.36, 3.85);

    g.fillStyle = '#1f589c';
    g.fillRect(-0.76, -3.85, 1.52, 0.20);
    g.strokeRect(-0.76, -3.85, 1.52, 0.20);

    // Steep Terracotta Tower Roof
    g.beginPath();
    g.moveTo(-0.84, -3.85);
    g.lineTo(0, -4.72);
    g.lineTo(0.84, -3.85);
    g.closePath();
    g.fillStyle = '#cf5232';
    g.fill();
    g.beginPath();
    g.moveTo(-0.84, -3.85);
    g.lineTo(0, -4.72);
    g.lineTo(-0.18, -3.85);
    g.closePath();
    g.fillStyle = '#993220';
    g.fill();
    g.beginPath();
    g.moveTo(-0.84, -3.85);
    g.lineTo(0, -4.72);
    g.lineTo(0.84, -3.85);
    g.closePath();
    g.stroke();

    // Arched Observation Windows
    for (const wx of [-0.24, 0.24]) {
      g.beginPath();
      g.arc(wx, -3.22, 0.12, Math.PI, 0);
      g.lineTo(wx + 0.12, -2.72);
      g.lineTo(wx - 0.12, -2.72);
      g.closePath();
      g.fillStyle = '#2d1a28';
      g.fill();
      g.stroke();
    }

    // Golden Finial Ball
    g.beginPath();
    g.arc(0, -4.75, 0.08, 0, Math.PI * 2);
    g.fillStyle = '#f0bf3d';
    g.fill();
    g.stroke();
  });
}

function crimsonBannerTex(): EnvTex {
  // Anchored at flagpole base (x = 0, y = +0.55) so pole plants directly into roofs/towers!
  return getEnvTex('crimson_banner_v2', 1.5, 1.3, 1.40, 1.25, 160, (g) => {
    // Tall bronze flagpole rooted at (0, 0) extending upward to -1.12
    g.beginPath();
    g.moveTo(0, 0.02);
    g.lineTo(0, -1.12);
    g.strokeStyle = '#dca538';
    g.lineWidth = 0.055;
    g.stroke();
    g.beginPath();
    g.arc(0, -1.14, 0.055, 0, Math.PI * 2);
    g.fillStyle = '#f4c442';
    g.fill();

    const traceFlag = () => {
      g.beginPath();
      g.moveTo(0, -1.04);
      g.bezierCurveTo(-0.42, -1.14, -0.92, -0.90, -1.34, -1.06);
      g.lineTo(-1.05, -0.78);
      g.lineTo(-1.32, -0.52);
      g.bezierCurveTo(-0.88, -0.44, -0.42, -0.66, 0, -0.56);
      g.closePath();
    };

    traceFlag();
    g.fillStyle = '#be1c2e';
    g.fill();

    g.save();
    g.clip();
    g.beginPath();
    g.ellipse(-0.55, -0.84, 0.48, 0.14, 0.1, 0, Math.PI * 2);
    g.fillStyle = '#e03444';
    g.fill();
    g.restore();

    // Outline the banner pennant explicitly after restore()
    traceFlag();
    g.strokeStyle = INK;
    g.lineWidth = 0.032;
    g.stroke();

    // Golden sun emblem
    g.beginPath();
    g.arc(-0.34, -0.80, 0.11, 0, Math.PI * 2);
    g.fillStyle = '#eab840';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.018;
    g.stroke();
  });
}

// --- 5. Ground Decals, Foliage Tufts, Dust Puffs & Speed Streaks ---
function groundDecalTex(kind: 'arena' | 'forest' | 'empire'): EnvTex {
  return getEnvTex(`ground_decal_${kind}_v2`, 6.0, 2.4, 3.0, 1.2, 110, (g) => {
    const rnd = makeRng(kind === 'arena' ? 101 : kind === 'forest' ? 202 : 303);

    if (kind === 'forest') {
      // Packed earthy bridle path through lush emerald grass (seamless across [-3, +3])
      const pathGrad = g.createLinearGradient(0, -0.85, 0, 0.85);
      pathGrad.addColorStop(0, 'rgba(35, 92, 48, 0)');
      pathGrad.addColorStop(0.24, '#8c663e');
      pathGrad.addColorStop(0.50, '#9e764a');
      pathGrad.addColorStop(0.76, '#8c663e');
      pathGrad.addColorStop(1, 'rgba(35, 92, 48, 0)');
      g.fillStyle = pathGrad;
      g.fillRect(-3.04, -0.85, 6.08, 1.70);

      // Emerald moss & fallen pine needle clusters wrapped seamlessly across tile edges
      for (let i = 0; i < 34; i++) {
        const px = (rnd() - 0.5) * 6.0;
        const py = (rnd() > 0.5 ? 1 : -1) * (0.48 + rnd() * 0.62);
        const rx = 0.16 + rnd() * 0.24;
        const ry = 0.05 + rnd() * 0.08;
        g.fillStyle = i % 2 === 0 ? 'rgba(42, 118, 56, 0.72)' : 'rgba(72, 148, 72, 0.62)';
        for (const ox of [-6, 0, 6]) {
          if (px + ox > -3.4 && px + ox < 3.4) {
            g.beginPath();
            g.ellipse(px + ox, py, rx, ry, 0, 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      // Track stones wrapped across seams
      for (let i = 0; i < 18; i++) {
        const px = (rnd() - 0.5) * 6.0;
        const py = (rnd() - 0.5) * 1.05;
        const rx = 0.06 + rnd() * 0.08;
        const ry = 0.03 + rnd() * 0.04;
        g.fillStyle = 'rgba(84, 72, 64, 0.62)';
        for (const ox of [-6, 0, 6]) {
          if (px + ox > -3.3 && px + ox < 3.3) {
            g.beginPath();
            g.ellipse(px + ox, py, rx, ry, 0, 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      return;
    }

    if (kind === 'empire') {
      // Imperial stone highway pavers (exact 1.0m pitch divides 6.0m evenly -> zero tile seam!)
      const roadGrad = g.createLinearGradient(0, -0.95, 0, 0.95);
      roadGrad.addColorStop(0, 'rgba(216, 166, 96, 0)');
      roadGrad.addColorStop(0.18, '#c6a476');
      roadGrad.addColorStop(0.82, '#c6a476');
      roadGrad.addColorStop(1, 'rgba(216, 166, 96, 0)');
      g.fillStyle = roadGrad;
      g.fillRect(-3.04, -0.95, 6.08, 1.9);

      // Flagstone masonry slabs repeating seamlessly at exact 1.0m columns
      for (let row = -1; row <= 1; row++) {
        const y0 = row * 0.42 - 0.18;
        const offset = Math.abs(row % 2) * 0.5;
        for (let col = -3; col <= 3; col++) {
          const x = col + offset;
          g.fillStyle = (col + row) % 2 === 0 ? 'rgba(228, 198, 150, 0.72)' : 'rgba(212, 178, 128, 0.68)';
          g.fillRect(x + 0.04, y0, 0.92, 0.34);
          g.strokeStyle = 'rgba(72, 48, 32, 0.30)';
          g.lineWidth = 0.02;
          g.strokeRect(x + 0.04, y0, 0.92, 0.34);
        }
      }
      // Golden sand streaks wrapped seamlessly across tile edges
      for (let i = 0; i < 16; i++) {
        const px = (rnd() - 0.5) * 6.0;
        const py = (rnd() - 0.5) * 1.7;
        const w = 0.45 + rnd() * 0.55;
        g.fillStyle = 'rgba(242, 200, 126, 0.46)';
        for (const ox of [-6, 0, 6]) {
          if (px + ox + w > -3.2 && px + ox < 3.2) {
            g.fillRect(px + ox, py, w, 0.05);
          }
        }
      }
      return;
    }

    // 'arena' — sunlit dirt ruts, hoof marks & golden straw/pebble streaks
    for (let i = 0; i < 24; i++) {
      const px = (rnd() - 0.5) * 5.4;
      const py = (rnd() - 0.5) * 1.8;
      g.fillStyle = i % 2 === 0 ? 'rgba(154, 114, 66, 0.48)' : 'rgba(232, 202, 152, 0.52)';
      g.beginPath();
      g.ellipse(px, py, 0.35 + rnd() * 0.45, 0.04 + rnd() * 0.05, 0, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 20; i++) {
      const px = (rnd() - 0.5) * 5.4;
      const py = (rnd() - 0.5) * 1.9;
      g.fillStyle = 'rgba(104, 76, 44, 0.58)';
      g.beginPath();
      g.ellipse(px, py, 0.06 + rnd() * 0.06, 0.03 + rnd() * 0.03, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
}

function groundTuftTex(kind: 'arena' | 'forest' | 'empire'): EnvTex {
  return getEnvTex(`ground_tuft_${kind}_v2`, 0.9, 0.55, 0.45, 0.55, 200, (g) => {
    if (kind === 'forest') {
      // Mossy rock + lush emerald fern fronds
      g.fillStyle = '#687674';
      g.beginPath();
      g.ellipse(-0.12, -0.06, 0.16, 0.09, 0, Math.PI, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.022;
      g.stroke();

      for (const [bx, rot, h] of [[-0.08, -0.45, 0.36], [0.04, -0.1, 0.44], [0.16, 0.38, 0.34]]) {
        g.save();
        g.translate(bx, 0);
        g.rotate(rot);
        g.beginPath();
        g.moveTo(-0.05, 0);
        g.quadraticCurveTo(0, -h, 0.05, 0);
        g.closePath();
        g.fillStyle = rot > 0 ? '#4cb85e' : '#267842';
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 0.02;
        g.stroke();
        g.restore();
      }
      return;
    }

    if (kind === 'empire') {
      // Smooth rounded sandstone rock + golden desert sage grass tuft (organic silhouette)
      g.fillStyle = '#c89b62';
      g.beginPath();
      g.ellipse(-0.12, -0.06, 0.15, 0.08, 0, Math.PI, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.022;
      g.stroke();

      for (const [bx, rot, h] of [[0.02, -0.35, 0.28], [0.10, 0.05, 0.34], [0.18, 0.38, 0.26]]) {
        g.save();
        g.translate(bx, 0);
        g.rotate(rot);
        g.beginPath();
        g.moveTo(-0.04, 0);
        g.quadraticCurveTo(0, -h, 0.04, 0);
        g.closePath();
        g.fillStyle = '#9aa854';
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 0.018;
        g.stroke();
        g.restore();
      }
      return;
    }

    // 'arena' — sunlit dry grass & pebble
    g.fillStyle = '#947e68';
    g.beginPath();
    g.ellipse(-0.14, -0.06, 0.12, 0.07, 0, Math.PI, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.02;
    g.stroke();

    for (const [bx, rot, h] of [[0.0, -0.35, 0.32], [0.08, 0.05, 0.38], [0.16, 0.42, 0.28]]) {
      g.save();
      g.translate(bx, 0);
      g.rotate(rot);
      g.beginPath();
      g.moveTo(-0.04, 0);
      g.quadraticCurveTo(0, -h, 0.04, 0);
      g.closePath();
      g.fillStyle = '#8aa24c';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.018;
      g.stroke();
      g.restore();
    }
  });
}

function dustPuffTex(variant: 0 | 1): EnvTex {
  return getEnvTex(`dust_puff_${variant}_v2`, 1.25, 0.9, 0.625, 0.45, 160, (g) => {
    const lobes = variant === 0
      ? [[-0.25, 0.05, 0.26, 0.20], [0.0, -0.06, 0.32, 0.26], [0.26, 0.04, 0.25, 0.19], [0.04, 0.12, 0.34, 0.18]]
      : [[-0.22, 0.02, 0.24, 0.22], [0.06, -0.08, 0.30, 0.25], [0.28, 0.08, 0.22, 0.18], [-0.04, 0.14, 0.30, 0.17]];

    // Soft warm-taupe shaded lower belly
    g.fillStyle = 'rgba(184, 152, 114, 0.72)';
    for (const [lx, ly, rx, ry] of lobes) {
      g.beginPath();
      g.ellipse(lx, ly + 0.06, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Bright creamy-tan puffs
    g.fillStyle = 'rgba(246, 228, 194, 0.92)';
    for (const [lx, ly, rx, ry] of lobes) {
      g.beginPath();
      g.ellipse(lx, ly, rx * 0.92, ry * 0.88, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
}

function speedStreakTex(): EnvTex {
  return getEnvTex('speed_streak', 2.4, 0.16, 1.2, 0.08, 120, (g) => {
    const grad = g.createLinearGradient(-1.2, 0, 1.2, 0);
    grad.addColorStop(0, 'rgba(255, 250, 230, 0)');
    grad.addColorStop(0.25, 'rgba(255, 250, 230, 0.65)');
    grad.addColorStop(0.75, 'rgba(255, 250, 230, 0.65)');
    grad.addColorStop(1, 'rgba(255, 250, 230, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(0, 0, 1.18, 0.045, 0, 0, Math.PI * 2);
    g.fill();
  });
}

// =====================================================================
// 5-STOP FEATHERED CONTACT SHADOW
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

/** 2.5D Articulated Stylized Hero Horse: Bucephalus */
const Bucephalus: React.FC<{f: number}> = ({f}) => {
  const shadowMat = useShadowMat();

  // Cached 2D illustrated textures
  const torsoOpen = useMemo(() => horseTorsoTex(false), []);
  const torsoBlink = useMemo(() => horseTorsoTex(true), []);
  const shadowTex = useMemo(() => horseShadowTex(), []);
  const fuNear = useMemo(() => horseLegFrontUpperTex(false), []);
  const fuFar = useMemo(() => horseLegFrontUpperTex(true), []);
  const flNear = useMemo(() => horseLegFrontLowerTex(false), []);
  const flFar = useMemo(() => horseLegFrontLowerTex(true), []);
  const ruNear = useMemo(() => horseLegRearUpperTex(false), []);
  const ruFar = useMemo(() => horseLegRearUpperTex(true), []);
  const rlNear = useMemo(() => horseLegRearLowerTex(false), []);
  const rlFar = useMemo(() => horseLegRearLowerTex(true), []);
  const tailTex = useMemo(() => horseTailTex(), []);

  // Story beat flags
  const isWild = (f >= S.wild_horse && f < S.king_dismissal);
  const isHorsemenThrown = (f >= S.horsemen_thrown && f < S.king_dismissal);
  const isTurningSun = (f >= S.face_the_sun && f < S.mount_horse);
  const isMounted = (f >= S.mount_horse && f < S.court_silent) || (f >= S.conquer_world && f < S.bucephala_city);
  const isGalloping = (f >= S.horse_gallop && f < S.court_silent) || (f >= S.conquer_world && f < S.bucephala_city);
  const isShadowBeat = (f >= S.shadow_fear && f < S.turn_around);
  const isTurnAroundBeat = (f >= S.turn_around && f < S.alexander_reveal);

  // Arena plane coordinates
  let horseX = 1.20;
  let horseZ = 6.95;
  let isFacingSun = false;
  let rearAngle = 0; // Positive = front rears up, negative = hind bucks up
  let breatheY = 0;

  // Leg joint rotations
  let lf_sh = 0, lf_kn = 0;
  let rf_sh = 0, rf_kn = 0;
  let lr_hip = 0, lr_hock = 0;
  let rr_hip = 0, rr_hock = 0;

  let neckPitch = 0;
  let headNod = 0;
  let tailPitch = 0.15;

  const isBlinking = (f % 84 < 4);

  if (isHorsemenThrown) {
    // 4. Champion horseman thrown: stallion violently bucks hind legs into sky!
    horseX = -0.15;
    horseZ = 6.95;
    isFacingSun = false;
    const buckCycle = (f - S.horsemen_thrown) * 0.35;
    const buckPhase = Math.sin(buckCycle);
    rearAngle = -0.42 * buckPhase; // negative = front dips down, hind kicks skyward!

    // Front legs plant or kick down
    lf_sh = -0.25 * buckPhase;
    lf_kn = -0.15;
    rf_sh = -0.25 * buckPhase;
    rf_kn = -0.15;

    // Rear legs kick violently up and back
    lr_hip = -0.65 * buckPhase;
    lr_hock = 0.22;
    rr_hip = -0.65 * buckPhase;
    rr_hock = 0.22;

    neckPitch = -0.35 * Math.max(0, buckPhase);
    headNod = -0.25 * Math.max(0, buckPhase);
    tailPitch = 0.65 * Math.max(0, buckPhase);
  } else if (isWild) {
    // 3. Wild stallion rearing proudly high on hind legs
    horseX = -0.22;
    horseZ = 6.95;
    isFacingSun = false;
    rearAngle = 0.48 + 0.10 * Math.sin(f * 0.40); // front body tilts up into the sky!

    // Front legs paw and kick in mid-air
    lf_sh = 0.65 + 0.25 * Math.sin(f * 0.55);
    lf_kn = -0.85 + 0.25 * Math.cos(f * 0.55);
    rf_sh = 0.55 + 0.25 * Math.sin(f * 0.55 + Math.PI);
    rf_kn = -0.75 + 0.25 * Math.cos(f * 0.55 + Math.PI);

    // Rear legs planted bearing weight
    lr_hip = -0.15 + 0.05 * Math.sin(f * 0.40);
    lr_hock = 0.25;
    rr_hip = -0.15 + 0.05 * Math.sin(f * 0.40);
    rr_hock = 0.25;

    neckPitch = 0.25 + 0.10 * Math.sin(f * 0.40);
    headNod = 0.20;
    tailPitch = -0.30 + 0.20 * Math.sin(f * 0.35);
  } else if (isGalloping) {
    // 16 & 22. Galloping across arena in 4-beat rotary stride
    const gallopLf = f >= S.conquer_world ? (f - S.conquer_world) : (f - S.horse_gallop);
    const gallopPhase = gallopLf * 0.70;
    horseX = Math.sin(gallopLf * 0.08) * 0.45;
    horseZ = 6.95;
    isFacingSun = true; // galloping right across the screen
    breatheY = Math.sin(gallopPhase * 2) * 0.06;
    rearAngle = Math.sin(gallopPhase) * 0.14;

    const fl_p = Math.sin(gallopPhase);
    const fr_p = Math.sin(gallopPhase + 0.9);
    const rl_p = Math.sin(gallopPhase + 2.5);
    const rr_p = Math.sin(gallopPhase + 3.4);

    lf_sh = fl_p * 0.45;
    lf_kn = -Math.max(0, fl_p) * 0.85;
    rf_sh = fr_p * 0.45;
    rf_kn = -Math.max(0, fr_p) * 0.85;

    lr_hip = rl_p * 0.50;
    lr_hock = Math.max(0, rl_p) * 0.80;
    rr_hip = rr_p * 0.50;
    rr_hock = Math.max(0, rr_p) * 0.80;

    tailPitch = -0.55 + 0.15 * Math.sin(gallopPhase);
    neckPitch = 0.12 + 0.06 * Math.sin(gallopPhase);
    headNod = 0.08 * Math.sin(gallopPhase * 2);
  } else if (isTurningSun) {
    // 14. Smoothly turning 180 degrees from west to morning sun
    horseX = 0.35;
    horseZ = 7.15;
    const turnAlpha = interpolate(f, [S.face_the_sun + 8, S.face_the_sun + 65], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    isFacingSun = turnAlpha >= 0.5;

    // Natural stepping cycle as horse turns
    const step = turnAlpha * 14.0;
    lf_sh = Math.sin(step) * 0.22;
    lf_kn = -Math.max(0, Math.sin(step)) * 0.35;
    rf_sh = Math.sin(step + Math.PI) * 0.22;
    rf_kn = -Math.max(0, Math.sin(step + Math.PI)) * 0.35;

    lr_hip = Math.sin(step + 1.5) * 0.20;
    lr_hock = Math.max(0, Math.sin(step + 1.5)) * 0.30;
    rr_hip = Math.sin(step + 4.5) * 0.20;
    rr_hock = Math.max(0, Math.sin(step + 4.5)) * 0.30;

    neckPitch = -0.10;
    headNod = -0.15;
    tailPitch = 0.20 + 0.15 * Math.sin(f * 0.2);
  } else if (isMounted) {
    // 15. Mounted, calm facing sun
    horseX = 0.15;
    horseZ = 6.95;
    isFacingSun = true;
    breatheY = 0.01 * Math.sin(f * 0.15);
    tailPitch = 0.20 + 0.10 * Math.sin(f * 0.15);
    headNod = 0.04 * Math.sin(f * 0.18);
  } else if (isShadowBeat) {
    // 19. Terrified of shadow: stamping in place, facing west directly at its jittering shadow!
    horseX = -0.10;
    horseZ = 6.95;
    isFacingSun = false;
    rearAngle = 0.04 * Math.sin(f * 0.8);

    // Nervous stomping hooves
    lf_sh = Math.abs(Math.sin(f * 0.85)) * 0.20;
    lf_kn = -Math.abs(Math.sin(f * 0.85)) * 0.35;
    rf_sh = Math.abs(Math.sin(f * 0.85 + Math.PI)) * 0.20;
    rf_kn = -Math.abs(Math.sin(f * 0.85 + Math.PI)) * 0.35;

    neckPitch = -0.22 + 0.08 * Math.sin(f * 0.6);
    headNod = -0.20 + 0.06 * Math.sin(f * 0.7);
  } else if (isTurnAroundBeat) {
    // 20. Boy turned it around: facing warm morning light
    horseX = 0.25;
    horseZ = 6.95;
    isFacingSun = true;
    breatheY = 0.01 * Math.sin(f * 0.15);
  } else if (f >= S.son_steps_up && f < S.court_laughs) {
    horseX = 1.25;
    horseZ = 6.95;
    isFacingSun = false;
    breatheY = 0.01 * Math.sin(f * 0.15);
  } else {
    // Default idle with natural breathing & subtle micro-motion
    horseX = 1.20;
    horseZ = 6.95;
    isFacingSun = false;
    breatheY = 0.01 * Math.sin(f * 0.15);
    tailPitch = 0.18 + 0.10 * Math.sin(f * 0.18);
    headNod = 0.04 * Math.sin(f * 0.15);
    lf_sh = Math.pow(Math.max(0, Math.sin(f * 0.12)), 3) * 0.15;
  }

  // Direction flip:
  const dir = isFacingSun ? 1 : -1;
  let turnScaleX = dir;
  if (isTurningSun) {
    // Quick, natural stepping turn as Alexander turns the reins (f44 to f58)
    const turnAlpha = interpolate(f, [S.face_the_sun + 44, S.face_the_sun + 58], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    turnScaleX = turnAlpha < 0.5 ? -interpolate(turnAlpha, [0, 0.5], [1, 0.65]) : interpolate(turnAlpha, [0.5, 1], [0.65, 1]);
    isFacingSun = turnAlpha >= 0.5;
  }

  // Dynamic ground shadow calculation:
  // In morning sun (east = +X), a horse facing west (-X) casts its shadow in FRONT of it at negative X.
  const shadowBaseX = isShadowBeat
    ? horseX - 0.95
    : (isFacingSun ? horseX - 0.55 : horseX + 0.55);
  const shadowBaseZ = isShadowBeat ? horseZ + 0.15 : horseZ + 0.05;
  const jitterX = isShadowBeat ? Math.sin(f * 0.85) * 0.22 : 0;
  const jitterZ = isShadowBeat ? Math.cos(f * 0.70) * 0.16 : 0;

  // Alexander dropped cloak in Shot 15 (mount_horse); in Shot 16 it streams behind along -X!
  const isCloakShot = (f >= S.mount_horse && f < S.court_silent);
  const cloakScrollOffset = f >= S.horse_gallop ? -(f - S.horse_gallop) * 0.38 : 0;
  const cloakRelX = f >= S.horse_gallop
    ? -0.30 - horseX + cloakScrollOffset
    : -0.45;
  const showCloak = isCloakShot && (horseX + cloakRelX > -5.5);
  const cloakY = interpolate(f, [S.mount_horse + 10, S.mount_horse + 35], [0.85, 0.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Unused kinematic variables kept explicit for rig consistency
  void neckPitch;
  void headNod;

  return (
    <group position={[horseX, 0, horseZ]}>
      {/* Dynamic Feathered Contact Ground Shadow */}
      <group position={[shadowBaseX - horseX + jitterX, 0.015, shadowBaseZ - horseZ + jitterZ]}>
        <mesh
          geometry={UNIT_PLANE}
          material={shadowMat}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[2.6 + Math.abs(rearAngle) * 0.8, 1.8, 1]}
          layers={NOINK}
        />
        {/* Real Stallion Shadow silhouette projection jumping on dirt during Shot 19 */}
        {isShadowBeat && (
          <group position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <HorsePartMesh p={shadowTex} sx={1.2 + jitterX * 1.5} sy={1.2 + jitterZ * 1.5} />
          </group>
        )}
      </group>

      {/* Dropped Cloak on Ground in Shot 15 (streams backward along -X when galloping in Shot 16) */}
      {showCloak && (
        <group position={[cloakRelX, cloakY, 0.40]} rotation={[0.08, 0.25, 0]}>
          <mesh geometry={UNIT_PLANE} material={CLOAK_MAT} rotation={[-Math.PI / 2, 0, 0]} scale={[0.85, 0.70, 1]} layers={NOINK} />
        </group>
      )}

      {/* Main 2.5D Articulated Stylized Hero Horse Rig */}
      <group position={[0, 0, 0]} scale={[turnScaleX, 1, 1]}>
        {/* Pivot rearing around rear hooves (at X = -0.38) */}
        <group position={[-0.38, 0, 0]}>
          <group rotation={[0, 0, rearAngle]}>
            <group position={[0.38, 0, 0]}>

              {/* Far Legs (rendered behind body at z = -0.04) */}
              {/* Far Front Leg */}
              <group position={[0.32, 0.70 + breatheY, -0.04]} rotation={[0, 0, rf_sh]}>
                <HorsePartMesh p={fuFar} />
                <group position={[0, -0.34, -0.005]} rotation={[0, 0, rf_kn]}>
                  <HorsePartMesh p={flFar} />
                </group>
              </group>
              {/* Far Rear Leg */}
              <group position={[-0.38, 0.72 + breatheY, -0.04]} rotation={[0, 0, rr_hip]}>
                <HorsePartMesh p={ruFar} />
                <group position={[0, -0.36, -0.005]} rotation={[0, 0, rr_hock]}>
                  <HorsePartMesh p={rlFar} />
                </group>
              </group>

              {/* Flowing Tail (rendered behind body at z = -0.02) */}
              <group position={[-0.50, 0.80 + breatheY, -0.02]} rotation={[0, 0, tailPitch]}>
                <HorsePartMesh p={tailTex} />
              </group>

              {/* Main Torso, Saddle & Head (rendered at z = 0) */}
              {/* Local origin is the saddle center on the back at Y = 0.85 */}
              <group position={[0, 0.85 + breatheY, 0]}>
                <HorsePartMesh p={isBlinking ? torsoBlink : torsoOpen} />
              </group>

              {/* Near Legs (rendered in front of body at z = +0.04) */}
              {/* Near Rear Leg */}
              <group position={[-0.38, 0.72 + breatheY, 0.04]} rotation={[0, 0, lr_hip]}>
                <HorsePartMesh p={ruNear} />
                <group position={[0, -0.36, 0.005]} rotation={[0, 0, lr_hock]}>
                  <HorsePartMesh p={rlNear} />
                </group>
              </group>
              {/* Near Front Leg */}
              <group position={[0.32, 0.70 + breatheY, 0.04]} rotation={[0, 0, lf_sh]}>
                <HorsePartMesh p={fuNear} />
                <group position={[0, -0.34, 0.005]} rotation={[0, 0, lf_kn]}>
                  <HorsePartMesh p={flNear} />
                </group>
              </group>

            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// =====================================================================
// SHARED GALLOP DUST PUFFS & SPEED LINES (Shots 16 & 22)
// =====================================================================
const GallopDustAndStreaks: React.FC<{lf: number; horseX: number; speedMult?: number}> = ({
  lf,
  horseX,
  speedMult = 1,
}) => {
  const puff0 = useMemo(() => dustPuffTex(0), []);
  const puff1 = useMemo(() => dustPuffTex(1), []);
  const streak = useMemo(() => speedStreakTex(), []);

  // 8 deterministic looping hoof dust puffs streaming backward along -X
  const puffs = [
    {offset: 0, startX: -0.42, z: 6.86, baseScale: 0.78},
    {offset: 2.2, startX: 0.28, z: 7.04, baseScale: 0.65},
    {offset: 4.5, startX: -0.35, z: 7.08, baseScale: 0.86},
    {offset: 6.8, startX: 0.22, z: 6.84, baseScale: 0.70},
    {offset: 9.0, startX: -0.45, z: 6.90, baseScale: 0.82},
    {offset: 11.2, startX: 0.18, z: 7.06, baseScale: 0.62},
  ];
  const cycle = 13;

  // 5 aerodynamic horizontal wind streaks streaming across -X
  const streaks = [
    {offset: 0, y: 1.75, z: 6.1, sy: 0.9, sp: 0.75},
    {offset: 3.1, y: 0.95, z: 5.8, sy: 1.1, sp: 0.82},
    {offset: 5.7, y: 2.15, z: 6.4, sy: 0.8, sp: 0.68},
    {offset: 8.2, y: 0.45, z: 6.3, sy: 1.0, sp: 0.88},
    {offset: 10.6, y: 1.35, z: 5.5, sy: 0.85, sp: 0.72},
  ];
  const streakSpan = 16;

  return (
    <group>
      {puffs.map((p, idx) => {
        const age = (lf + p.offset) % cycle;
        const u = age / cycle;
        const px = horseX + p.startX - age * 0.34 * speedMult;
        const py = 0.14 + u * 0.34;
        const sc = p.baseScale * (0.35 + u * 1.15);
        const op = interpolate(u, [0, 0.18, 0.75, 1], [0.25, 0.88, 0.45, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <EnvPlane
            key={`puff-${idx}`}
            t={idx % 2 === 0 ? puff0 : puff1}
            x={px}
            y={py}
            z={p.z}
            sx={sc}
            sy={sc}
            rz={u * (idx % 2 === 0 ? 0.35 : -0.35)}
            softAlpha
            opacity={op}
          />
        );
      })}

      {streaks.map((s, idx) => {
        const sxPos = wrapX(4.5 - (lf * s.sp * speedMult + idx * 3.1), -8.0, streakSpan);
        return (
          <EnvPlane
            key={`streak-${idx}`}
            t={streak}
            x={sxPos}
            y={s.y}
            z={s.z}
            sx={0.9 + (idx % 2) * 0.3}
            sy={s.sy}
            softAlpha
            opacity={0.55}
          />
        );
      })}
    </group>
  );
};

// =====================================================================
// SHOT 16: PARALLAX SCROLLING ARENA (horse_gallop)
// =====================================================================
const GallopScrollingArena: React.FC<{lf: number}> = ({lf}) => {
  const sky = useMemo(() => skyBackdropTex('arena'), []);
  const cloud0 = useMemo(() => cloudTex(0), []);
  const cloud1 = useMemo(() => cloudTex(1), []);
  const hills = useMemo(() => macedoniaHillsTex(), []);
  const colonnade = useMemo(() => arenaColonnadeTex(), []);
  const cypress = useMemo(() => cypressTex(), []);
  const decal = useMemo(() => groundDecalTex('arena'), []);
  const tuft = useMemo(() => groundTuftTex('arena'), []);

  const horseGallopX = Math.sin(lf * 0.08) * 0.45;
  const fenceSpan = 25.6; // 16 posts spaced 1.6m apart
  const postIndices = Array.from({length: 16}, (_, i) => i);

  // Pavilion scrolls off smoothly along -X from its Shot 15 position (0.4),
  // seamlessly joined by repeating Macedonian stadium colonnade bays
  const pavScrollX = 0.4 - lf * 0.18;

  return (
    <group>
      {/* Morning Sky Backdrop + Drifting Clouds */}
      <EnvPlane t={sky} x={1.0} y={0} z={-22} softAlpha />
      {[
        {bx: -4.5, y: 6.2, z: -18, sp: 0.03, v: 0 as const},
        {bx: 2.2, y: 7.4, z: -17.5, sp: 0.04, v: 1 as const},
        {bx: 8.5, y: 5.8, z: -18.2, sp: 0.025, v: 0 as const},
      ].map((c, idx) => (
        <EnvPlane
          key={`acld-${idx}`}
          t={c.v === 0 ? cloud0 : cloud1}
          x={wrapX(c.bx - lf * c.sp, -10, 22)}
          y={c.y}
          z={c.z}
          sx={1.15}
          sy={1.15}
          softAlpha
        />
      ))}

      {/* Distant Macedonian Hills & Cypress Ridges (z = -10.5) */}
      {[-12, 0, 12].map((bx, idx) => (
        <EnvPlane
          key={`mh-${idx}`}
          t={hills}
          x={wrapX(bx - lf * 0.07, -18, 36)}
          y={0}
          z={-10.5}
          sx={1}
          sy={1.1}
        />
      ))}

      {/* Original Royal Macedonian Pavilion smoothly sweeping left off-screen */}
      {pavScrollX > -12 && (
        <group position={[pavScrollX, 0, 1.6]}>
          <mesh geometry={UNIT_BOX} material={STONE_MAT} position={[0, 0.25, 0]} scale={[9.2, 0.5, 3.8]} />
          <GreekColumn pos={[-3.4, 0.5, 0]} height={4.2} />
          <GreekColumn pos={[-1.15, 0.5, 0]} height={4.2} />
          <GreekColumn pos={[1.15, 0.5, 0]} height={4.2} />
          <GreekColumn pos={[3.4, 0.5, 0]} height={4.2} />
          <mesh geometry={UNIT_BOX} material={MARBLE_MAT} position={[0, 4.95, 0]} scale={[8.2, 0.5, 1.0]} />
          <mesh geometry={UNIT_BOX} material={GOLD_MAT} position={[0, 5.25, 0]} scale={[7.8, 0.12, 0.9]} />
          <group position={[-2.25, 2.7, 0.05]}>
            <mesh geometry={UNIT_PLANE} material={ROYAL_PURPLE} scale={[1.3, 2.8, 1]} />
            <mesh geometry={UNIT_SPHERE} material={GOLD_MAT} position={[0, 0.5, 0.02]} scale={[0.22, 0.22, 0.04]} />
            <mesh geometry={UNIT_PLANE} material={GOLD_MAT} position={[0, -1.45, 0.02]} scale={[1.3, 0.12, 1]} />
          </group>
          <group position={[2.25, 2.7, 0.05]}>
            <mesh geometry={UNIT_PLANE} material={ROYAL_PURPLE} scale={[1.3, 2.8, 1]} />
            <mesh geometry={UNIT_SPHERE} material={GOLD_MAT} position={[0, 0.5, 0.02]} scale={[0.22, 0.22, 0.04]} />
            <mesh geometry={UNIT_PLANE} material={GOLD_MAT} position={[0, -1.45, 0.02]} scale={[1.3, 0.12, 1]} />
          </group>
        </group>
      )}

      {/* Extended Macedonian Arena Colonnade + Cypress Trees streaming along -X (z = 1.6..2.8) */}
      {[0, 1, 2, 3].map((i) => {
        const cx = 8.2 + i * 6.4 - lf * 0.18;
        return (
          <React.Fragment key={`col-${i}`}>
            <EnvPlane t={colonnade} x={cx} y={0} z={1.6} />
            <EnvPlane t={cypress} x={cx - 2.6} y={0} z={0.4} sx={1.1} sy={1.1} />
            <EnvPlane t={cypress} x={cx + 2.6} y={0} z={0.5} sx={0.95} sy={0.95} />
          </React.Fragment>
        );
      })}

      {/* Parallax Scrolling Wooden Paddock Fence (z = 4.8) */}
      <group position={[0, 0, 4.8]}>
        {postIndices.map((i) => {
          const px = wrapX(i * 1.6 - lf * 0.30, -12.8, fenceSpan);
          return (
            <mesh
              key={`post-${i}`}
              geometry={UNIT_CYL}
              material={WOOD_MAT}
              position={[px, 0.45, 0]}
              scale={[0.075, 0.9, 0.075]}
            />
          );
        })}
        {/* Continuous Horizontal Rails */}
        <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[0, 0.65, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.045, 26, 0.045]} />
        <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[0, 0.32, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.045, 26, 0.045]} />
      </group>

      {/* Scrolling Arena Ground Decals & Grass/Pebble Tufts */}
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={`gd-${i}`}>
          <EnvPlane
            t={decal}
            x={wrapX(i * 6.0 - lf * 0.36, -12.0, 24.0)}
            y={0.009}
            z={6.2}
            rx={-Math.PI / 2}
            softAlpha
          />
          <EnvPlane
            t={decal}
            x={wrapX(i * 6.0 + 2.5 - lf * 0.44, -12.0, 24.0)}
            y={0.011}
            z={7.75}
            rx={-Math.PI / 2}
            softAlpha
          />
        </React.Fragment>
      ))}
      {Array.from({length: 10}, (_, i) => {
        const near = i % 2 === 0;
        const speed = near ? 0.46 : 0.34;
        const z = near ? 7.85 + (i % 3) * 0.14 : 5.35 + (i % 3) * 0.18;
        const tx = wrapX(i * 2.2 - lf * speed, -10.0, 22.0);
        return <EnvPlane key={`tf-${i}`} t={tuft} x={tx} y={0.01} z={z} sx={near ? 0.85 : 1.0} sy={near ? 0.85 : 1.0} />;
      })}

      {/* Billowing Hoof Dust Puffs & Speed Streaks */}
      <GallopDustAndStreaks lf={lf} horseX={horseGallopX} speedMult={1.0} />
    </group>
  );
};

// =====================================================================
// SHOT 22: WORLD TRAVEL MONTAGE (conquer_world)
//   Half A: Forest Wilderness Biome
//   Half B: Ancient Empire Cities Biome
// =====================================================================
const ForestWildernessBiome: React.FC<{lf: number}> = ({lf}) => {
  const sky = useMemo(() => skyBackdropTex('forest'), []);
  const cloud0 = useMemo(() => cloudTex(0), []);
  const cloud1 = useMemo(() => cloudTex(1), []);
  const farMtn = useMemo(() => mountainRidgeTex('far'), []);
  const midMtn = useMemo(() => mountainRidgeTex('mid'), []);
  const pine0 = useMemo(() => pineTreeTex(0), []);
  const pine1 = useMemo(() => pineTreeTex(1), []);
  const pine2 = useMemo(() => pineTreeTex(2), []);
  const pines = [pine0, pine1, pine2];
  const forestTrail = useMemo(() => groundDecalTex('forest'), []);
  const fern = useMemo(() => groundTuftTex('forest'), []);
  const needle = useMemo(() => pineNeedleTex(), []);

  const horseGallopX = Math.sin(lf * 0.08) * 0.45;

  // Carefully staggered tree positions so frame 0 already frames Bucephalus lushly!
  const midTrees = [
    {bx: -8.0, v: 2, z: -1.4, sc: 1.15},
    {bx: -5.4, v: 0, z: 0.2, sc: 1.05},
    {bx: -2.8, v: 1, z: -0.9, sc: 1.20},
    {bx: -0.4, v: 2, z: 1.2, sc: 0.95},
    {bx: 1.8, v: 0, z: -0.4, sc: 1.18},
    {bx: 4.1, v: 1, z: 1.5, sc: 1.02},
    {bx: 6.5, v: 2, z: -0.8, sc: 1.12},
    {bx: 8.9, v: 0, z: 0.8, sc: 1.08},
    {bx: 11.4, v: 1, z: -1.2, sc: 1.22},
    {bx: 13.8, v: 2, z: 0.4, sc: 1.00},
  ];
  const nearTrees = [
    {bx: -6.8, v: 1, z: 4.2, sc: 0.95},
    {bx: -3.9, v: 0, z: 4.9, sc: 0.88},
    {bx: -1.2, v: 1, z: 5.2, sc: 0.90},
    {bx: 1.6, v: 0, z: 4.7, sc: 0.96},
    {bx: 4.4, v: 2, z: 5.3, sc: 0.86},
    {bx: 7.2, v: 1, z: 4.5, sc: 0.92},
    {bx: 10.1, v: 0, z: 5.1, sc: 0.90},
    {bx: 12.9, v: 2, z: 4.8, sc: 0.94},
  ];

  return (
    <group>
      {/* Cool Morning Forest Sky + Drifting Clouds */}
      <EnvPlane t={sky} x={1.0} y={0} z={-24} softAlpha />
      {[
        {bx: -3.5, y: 7.2, z: -19, sp: 0.03, v: 0 as const},
        {bx: 3.4, y: 8.1, z: -18.5, sp: 0.04, v: 1 as const},
        {bx: 10.0, y: 6.8, z: -19.2, sp: 0.035, v: 0 as const},
      ].map((c, idx) => (
        <EnvPlane
          key={`fcld-${idx}`}
          t={c.v === 0 ? cloud0 : cloud1}
          x={wrapX(c.bx - lf * c.sp, -10, 24)}
          y={c.y}
          z={c.z}
          sx={1.25}
          sy={1.25}
          softAlpha
        />
      ))}

      {/* Distant Misty Alpine Mountain Ridges (z = -15) */}
      {[-14, 0, 14].map((bx, idx) => (
        <EnvPlane
          key={`fmtn-${idx}`}
          t={farMtn}
          x={wrapX(bx - lf * 0.07, -18, 42)}
          y={0}
          z={-15}
        />
      ))}

      {/* Midground Forested Foothill Ridges (z = -9) */}
      {[-11, 0, 11].map((bx, idx) => (
        <EnvPlane
          key={`mmtn-${idx}`}
          t={midMtn}
          x={wrapX(bx - lf * 0.13, -15, 33)}
          y={0}
          z={-9}
        />
      ))}

      {/* Midground Layered 2.5D Stylized Pine Trees (z = -1.4..1.5) */}
      {midTrees.map((tr, idx) => (
        <EnvPlane
          key={`mtree-${idx}`}
          t={pines[tr.v]}
          x={wrapX(tr.bx - lf * 0.23, -10, 24)}
          y={0}
          z={tr.z}
          sx={tr.sc}
          sy={tr.sc}
        />
      ))}

      {/* Trackside / Foreground-Depth 2.5D Stylized Pine Trees (z = 4.2..5.3) */}
      {nearTrees.map((tr, idx) => (
        <EnvPlane
          key={`ntree-${idx}`}
          t={pines[tr.v]}
          x={wrapX(tr.bx - lf * 0.36, -9, 22)}
          y={0}
          z={tr.z}
          sx={tr.sc}
          sy={tr.sc}
        />
      ))}

      {/* Scrolling Forest Bridle Trail & Mossy Ground Decals (contiguous edge-to-edge tiles) */}
      {[0, 1, 2, 3].map((i) => (
        <EnvPlane
          key={`ftrail-${i}`}
          t={forestTrail}
          x={wrapX(i * 6.0 - lf * 0.40, -12, 24)}
          y={0.009}
          z={6.95}
          sx={1.005}
          rx={-Math.PI / 2}
          softAlpha
        />
      ))}

      {/* Low Foreground Ferns & Mossy Rocks whipping past beneath hooves (z = 7.78..8.15) */}
      {Array.from({length: 10}, (_, i) => (
        <EnvPlane
          key={`ffern-${i}`}
          t={fern}
          x={wrapX(i * 2.0 - lf * 0.52, -9, 20)}
          y={0.01}
          z={7.78 + (i % 3) * 0.14}
          sx={0.85 + (i % 2) * 0.2}
          sy={0.85 + (i % 2) * 0.2}
        />
      ))}

      {/* Flying Pine Needles Tumbling in the Slipstream */}
      {Array.from({length: 14}, (_, i) => {
        const speed = 0.54 + (i % 3) * 0.12;
        const nx = wrapX(i * 1.2 - lf * speed, -7.5, 16.8);
        const ny = 0.42 + ((i * 0.37) % 2.15) + Math.sin(lf * 0.28 + i) * 0.14;
        const nz = i % 3 === 0 ? 6.3 : 5.4 + (i % 3) * 0.5;
        return (
          <EnvPlane
            key={`needle-${i}`}
            t={needle}
            x={nx}
            y={ny}
            z={nz}
            rz={lf * 0.28 * (i % 2 === 0 ? 1 : -1) + i}
            sx={1.25}
            sy={1.25}
          />
        );
      })}

      {/* Dust Puffs & Speed Lines */}
      <GallopDustAndStreaks lf={lf} horseX={horseGallopX} speedMult={1.1} />
    </group>
  );
};

const AncientEmpireCitiesBiome: React.FC<{lf: number; biomeLf: number}> = ({lf, biomeLf}) => {
  const sky = useMemo(() => skyBackdropTex('empire'), []);
  const cloud0 = useMemo(() => cloudTex(0), []);
  const cloud1 = useMemo(() => cloudTex(1), []);
  const dunes = useMemo(() => desertDunesTex(), []);
  const city0 = useMemo(() => ancientCityTex(0), []);
  const city1 = useMemo(() => ancientCityTex(1), []);
  const city2 = useMemo(() => ancientCityTex(2), []);
  const cities = [city0, city1, city2];
  const banner = useMemo(() => crimsonBannerTex(), []);
  const road = useMemo(() => groundDecalTex('empire'), []);
  const scrub = useMemo(() => groundTuftTex('empire'), []);

  const horseGallopX = Math.sin(lf * 0.08) * 0.45;

  // Midground Imperial City Skyline with deliberate horizon openings for Pyramids/Dunes (z = -3.6..-2.4)
  const midBuildings = [
    {bx: -7.5, v: 2, z: -3.2, sc: 0.85, poles: [{ox: 0, y: 4.50}]},
    {bx: 1.6, v: 0, z: -3.8, sc: 0.82, poles: [{ox: -1.75, y: 3.12}, {ox: 1.75, y: 3.12}]},
    {bx: 10.2, v: 1, z: -3.0, sc: 0.86, poles: [{ox: 0, y: 3.98}]},
  ];

  // Trackside Fortress Walls, Terracotta Citadels & Watchtowers spaced with vista gaps (z = 3.5..4.2)
  const nearFortresses = [
    {bx: -6.0, v: 0, z: 4.0, sc: 0.90, poles: [{ox: -1.75, y: 3.12}, {ox: 0.70, y: 1.84}, {ox: 1.75, y: 3.12}]},
    {bx: 0.7, v: 1, z: 3.6, sc: 0.90, poles: [{ox: 0, y: 4.02}]},
    {bx: 7.4, v: 0, z: 4.1, sc: 0.92, poles: [{ox: -1.75, y: 3.12}, {ox: -0.68, y: 1.84}, {ox: 0.68, y: 1.84}, {ox: 1.75, y: 3.12}]},
    {bx: 14.2, v: 2, z: 3.5, sc: 0.88, poles: [{ox: 0, y: 4.52}, {ox: -1.10, y: 1.68}]},
  ];

  return (
    <group>
      {/* Radiant Imperial Sun Sky + Warm Clouds */}
      <EnvPlane t={sky} x={1.0} y={0} z={-24} softAlpha />
      {[
        {bx: -3.2, y: 7.3, z: -19, sp: 0.03, v: 1 as const},
        {bx: 3.8, y: 8.0, z: -18.5, sp: 0.04, v: 0 as const},
        {bx: 10.4, y: 6.9, z: -19.2, sp: 0.03, v: 1 as const},
      ].map((c, idx) => (
        <EnvPlane
          key={`ecld-${idx}`}
          t={c.v === 0 ? cloud0 : cloud1}
          x={wrapX(c.bx - biomeLf * c.sp, -10, 24)}
          y={c.y}
          z={c.z}
          sx={1.2}
          sy={1.2}
          softAlpha
        />
      ))}

      {/* Distant Golden Desert Dunes, Ziggurat, Pyramids, Obelisk (z = -15) */}
      {[-14, 0, 14].map((bx, idx) => (
        <EnvPlane
          key={`dune-${idx}`}
          t={dunes}
          x={wrapX(bx - biomeLf * 0.07, -18, 42)}
          y={0}
          z={-15}
          sx={1}
          sy={1.15}
        />
      ))}

      {/* Midground Classical / Persian City Skyline + Anchored Crimson Banners */}
      {midBuildings.map((b, idx) => {
        const cx = wrapX(b.bx - biomeLf * 0.16, -11, 26.5);
        return (
          <group key={`mcity-${idx}`}>
            <EnvPlane t={cities[b.v]} x={cx} y={0} z={b.z} sx={b.sc} sy={b.sc} />
            {b.poles.map((pl, pIdx) => {
              const flutter = -0.04 + Math.sin(lf * 0.55 + idx * 1.4 + pIdx) * 0.12;
              const stretch = 1.0 + Math.cos(lf * 0.68 + idx + pIdx) * 0.08;
              return (
                <EnvPlane
                  key={`mban-${pIdx}`}
                  t={banner}
                  x={cx + pl.ox * b.sc}
                  y={pl.y * b.sc}
                  z={b.z - 0.04}
                  sx={0.9 * stretch}
                  sy={0.9}
                  rz={flutter}
                />
              );
            })}
          </group>
        );
      })}

      {/* Trackside Fortress Walls, Battlements, Terracotta Roofs & Anchored Crimson Banners */}
      {nearFortresses.map((b, idx) => {
        const cx = wrapX(b.bx - biomeLf * 0.32, -10, 27.0);
        return (
          <group key={`ncity-${idx}`}>
            <EnvPlane t={cities[b.v]} x={cx} y={0} z={b.z} sx={b.sc} sy={b.sc} />
            {b.poles.map((pl, pIdx) => {
              const flutter = -0.06 + Math.sin(lf * 0.62 + idx * 1.7 + pIdx * 1.2) * 0.14;
              const stretch = 1.0 + Math.sin(lf * 0.75 + idx + pIdx) * 0.09;
              return (
                <EnvPlane
                  key={`nban-${pIdx}`}
                  t={banner}
                  x={cx + pl.ox * b.sc}
                  y={pl.y * b.sc}
                  z={b.z - 0.04}
                  sx={0.85 * stretch}
                  sy={0.85}
                  rz={flutter}
                />
              );
            })}
          </group>
        );
      })}

      {/* Imperial Stone Highway Road Decals (contiguous seamless tiles) */}
      {[0, 1, 2, 3].map((i) => (
        <EnvPlane
          key={`eroad-${i}`}
          t={road}
          x={wrapX(i * 6.0 - biomeLf * 0.42, -12, 24)}
          y={0.009}
          z={6.95}
          sx={1.005}
          rx={-Math.PI / 2}
          softAlpha
        />
      ))}

      {/* Foreground Sandstone Boulders & Desert Scrub rushing past beneath hooves */}
      {Array.from({length: 10}, (_, i) => (
        <EnvPlane
          key={`escrub-${i}`}
          t={scrub}
          x={wrapX(i * 2.0 - biomeLf * 0.52, -9, 20)}
          y={0.01}
          z={7.78 + (i % 3) * 0.14}
          sx={0.85 + (i % 2) * 0.15}
          sy={0.85 + (i % 2) * 0.15}
        />
      ))}

      {/* Desert Hoof Dust Puffs & Speed Streaks */}
      <GallopDustAndStreaks lf={lf} horseX={horseGallopX} speedMult={1.15} />
    </group>
  );
};

const WorldTravelMontage: React.FC<{f: number}> = ({f}) => {
  const lf = f - S.conquer_world;
  const totalWorldFrames = S.bucephala_city - S.conquer_world;
  const midLf = Math.floor(totalWorldFrames / 2);

  if (lf < midLf) {
    return <ForestWildernessBiome lf={lf} />;
  }
  return <AncientEmpireCitiesBiome lf={lf} biomeLf={lf - midLf} />;
};

/** Greek Classical Column */
const GreekColumn: React.FC<{pos: [number, number, number]; height?: number}> = ({pos, height = 3.8}) => (
  <group position={pos}>
    <mesh geometry={UNIT_BOX} material={STONE_MAT} position={[0, 0.12, 0]} scale={[0.75, 0.24, 0.75]} />
    <mesh geometry={UNIT_CYL} material={MARBLE_MAT} position={[0, height / 2 + 0.24, 0]} scale={[0.26, height, 0.26]} />
    <mesh geometry={UNIT_BOX} material={STONE_MAT} position={[0, height + 0.36, 0]} scale={[0.7, 0.24, 0.7]} />
  </group>
);

function bronzeStatueTex(): EnvTex {
  return getEnvTex('bronze_bucephala_statue', 1.8, 1.8, 0.9, 1.6, 240, (g) => {
    // 2.5D illustrated rearing stallion statue in classical antique bronze
    // Plinth contact base
    g.fillStyle = '#2d241c';
    g.fillRect(-0.65, 0.0, 1.3, 0.08);
    g.strokeStyle = '#18120c';
    g.lineWidth = 0.016;
    g.strokeRect(-0.65, 0.0, 1.3, 0.08);

    // Antique bronze cel gradient
    const bronze = g.createLinearGradient(0, -1.6, 0, 0);
    bronze.addColorStop(0, '#644a2b');   // Lit golden-bronze
    bronze.addColorStop(0.5, '#48351e'); // Rich bronze
    bronze.addColorStop(1, '#2c2013');   // Shadowed patina

    g.fillStyle = bronze;
    g.strokeStyle = '#18120c';
    g.lineWidth = 0.022;

    // Sculpted Bucephalus rearing silhouette with hind legs planted on base
    g.beginPath();
    g.moveTo(-0.35, 0.0); // Left rear hoof planted
    g.lineTo(-0.42, -0.28); // Hock
    g.lineTo(-0.38, -0.65); // Rump
    // Tail sweeping down to plinth
    g.bezierCurveTo(-0.70, -0.45, -0.65, -0.15, -0.45, 0.0);
    g.lineTo(-0.35, 0.0);
    // Back and withers
    g.moveTo(-0.38, -0.65);
    g.bezierCurveTo(-0.35, -0.85, -0.20, -1.05, 0.05, -1.15);
    g.bezierCurveTo(0.12, -1.35, 0.22, -1.55, 0.35, -1.60); // Crest
    // Pricked ears
    g.lineTo(0.38, -1.68);
    g.lineTo(0.42, -1.60);
    g.lineTo(0.45, -1.68);
    g.lineTo(0.48, -1.58);
    // Head and snout
    g.bezierCurveTo(0.60, -1.50, 0.68, -1.40, 0.64, -1.32);
    g.lineTo(0.52, -1.30);
    g.bezierCurveTo(0.42, -1.25, 0.35, -1.15, 0.32, -0.98);
    // Pawing front legs in mid-air
    g.bezierCurveTo(0.45, -0.85, 0.58, -0.75, 0.62, -0.62);
    g.lineTo(0.68, -0.72);
    g.lineTo(0.62, -0.78);
    g.lineTo(0.52, -0.70);
    g.bezierCurveTo(0.40, -0.75, 0.30, -0.80, 0.18, -0.78);
    // Second pawing leg
    g.lineTo(0.32, -0.55);
    g.lineTo(0.38, -0.62);
    g.lineTo(0.28, -0.50);
    // Underbelly down to right rear leg
    g.bezierCurveTo(0.08, -0.70, -0.05, -0.62, -0.18, -0.55);
    g.lineTo(-0.15, -0.22);
    g.lineTo(-0.18, 0.0); // Right rear hoof planted
    g.lineTo(-0.28, 0.0);
    g.lineTo(-0.25, -0.26);
    g.closePath();
    g.fill();
    g.stroke();

    // Golden bronze specular highlights
    g.strokeStyle = '#cda250';
    g.lineWidth = 0.010;
    g.beginPath();
    g.moveTo(0.12, -1.35);
    g.bezierCurveTo(0.22, -1.55, 0.35, -1.60, 0.38, -1.68);
    g.moveTo(0.48, -1.58);
    g.bezierCurveTo(0.60, -1.50, 0.68, -1.40, 0.64, -1.32);
    g.moveTo(-0.38, -0.65);
    g.bezierCurveTo(-0.35, -0.85, -0.20, -1.05, 0.05, -1.15);
    g.stroke();
  });
}

function bucephalaPlaqueTex(): EnvTex {
  return getEnvTex('bucephala_plaque', 1.0, 0.36, 0.5, 0.18, 240, (g) => {
    // Golden bronze plaque with classical inscribed BUCEPHALA text
    g.fillStyle = '#b88628';
    g.fillRect(-0.45, -0.14, 0.90, 0.28);
    g.strokeStyle = '#624208';
    g.lineWidth = 0.016;
    g.strokeRect(-0.45, -0.14, 0.90, 0.28);
    g.strokeStyle = '#ffd875';
    g.lineWidth = 0.008;
    g.strokeRect(-0.42, -0.11, 0.84, 0.22);

    g.fillStyle = '#2c1c04';
    g.font = 'bold 36px serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('BUCEPHALA', 0, -0.01);
  });
}

/** Bucephala Memorial Monument (Shot 23) */
const BucephalaMonument: React.FC = () => {
  const statue = useMemo(() => bronzeStatueTex(), []);
  const plaque = useMemo(() => bucephalaPlaqueTex(), []);
  return (
    <group position={[0.38, 0, 7.05]}>
      {/* Stepped Marble Pedestal */}
      <mesh geometry={UNIT_BOX} material={STONE_MAT} position={[0, 0.12, 0]} scale={[0.75, 0.24, 0.75]} />
      <mesh geometry={UNIT_BOX} material={MARBLE_MAT} position={[0, 0.65, 0]} scale={[0.62, 0.82, 0.62]} />
      <mesh geometry={UNIT_BOX} material={GOLD_MAT} position={[0, 1.08, 0]} scale={[0.68, 0.05, 0.68]} />

      {/* Commemorative Plaque on front face */}
      <EnvPlane t={plaque} x={0} y={0.65} z={0.32} sx={0.62} sy={0.62} />

      {/* 2.5D Illustrated Antique Bronze Statue of Bucephalus Rearing */}
      <EnvPlane t={statue} x={0} y={1.12} z={0.0} sx={0.85} sy={0.85} />
    </group>
  );
};

export const SetBefore: React.FC<P> = ({f}) => {
  const isGallopShot = (f >= S.horse_gallop && f < S.court_silent);
  const isWorldShot = (f >= S.conquer_world && f < S.bucephala_city);
  const isCityShot = (f >= S.bucephala_city);

  const worldLf = f - S.conquer_world;
  const worldMidLf = Math.floor((S.bucephala_city - S.conquer_world) / 2);
  const groundMat = isWorldShot
    ? (worldLf < worldMidLf ? FOREST_GROUND_MAT : DESERT_GROUND_MAT)
    : DIRT_MAT;

  // Dust puff at crash site during Shot 4 (horsemen_thrown)
  const crashPuff = useMemo(() => dustPuffTex(0), []);
  const isDustThrown = (f >= S.horsemen_thrown + 50 && f < S.horsemen_thrown + 115);
  const dustScale = interpolate(f, [S.horsemen_thrown + 50, S.horsemen_thrown + 75, S.horsemen_thrown + 115], [0.1, 1.4, 0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <group>
      {/* Biome-Matched Ground Plane */}
      <mesh geometry={UNIT_PLANE} material={groundMat} rotation={[-Math.PI / 2, 0, 0]} scale={[45, 45, 1]} position={[0, 0, 5]} />

      {/* Radiant Glowing Morning Sun in the Sky */}
      <group position={[6.8, 8.5, 8.5]}>
        {/* Core Glowing Sun Disk */}
        <mesh geometry={UNIT_SPHERE} material={SUN_CORE_MAT} scale={[0.95, 0.95, 0.2]} />
        {/* Outer Corona Glow */}
        <mesh geometry={UNIT_PLANE} material={SUN_CORONA_MAT} scale={[2.6, 2.6, 1]} layers={NOINK} />
        {/* Cel Sunburst Diamond Rays */}
        <mesh geometry={UNIT_PLANE} material={SUN_RAY_MAT} rotation={[0, 0, Math.PI / 4]} scale={[3.6, 3.6, 1]} layers={NOINK} />
      </group>

      {/* Static Royal Macedonian Pavilion & Paddock Fence (hidden during Shot 16 scroll, Shot 22 world montage & Shot 23 city monument) */}
      {!isGallopShot && !isWorldShot && !isCityShot && (
        <>
          {/* Royal Macedonian Pavilion in background (z = 1.6) */}
          <group position={[0.4, 0, 1.6]}>
            {/* Ashlar Stone Terrace */}
            <mesh geometry={UNIT_BOX} material={STONE_MAT} position={[0, 0.25, 0]} scale={[9.2, 0.5, 3.8]} />

            {/* Doric Limestone Columns */}
            <GreekColumn pos={[-3.4, 0.5, 0]} height={4.2} />
            <GreekColumn pos={[-1.15, 0.5, 0]} height={4.2} />
            <GreekColumn pos={[1.15, 0.5, 0]} height={4.2} />
            <GreekColumn pos={[3.4, 0.5, 0]} height={4.2} />

            {/* Classical Frieze & Pediment */}
            <mesh geometry={UNIT_BOX} material={MARBLE_MAT} position={[0, 4.95, 0]} scale={[8.2, 0.5, 1.0]} />
            <mesh geometry={UNIT_BOX} material={GOLD_MAT} position={[0, 5.25, 0]} scale={[7.8, 0.12, 0.9]} />

            {/* Authentic Tyrian Royal Purple Silk Banners with Vergina Golden Sun */}
            <group position={[-2.25, 2.7, 0.05]}>
              <mesh geometry={UNIT_PLANE} material={ROYAL_PURPLE} scale={[1.3, 2.8, 1]} />
              <mesh geometry={UNIT_SPHERE} material={GOLD_MAT} position={[0, 0.5, 0.02]} scale={[0.22, 0.22, 0.04]} />
              <mesh geometry={UNIT_PLANE} material={GOLD_MAT} position={[0, -1.45, 0.02]} scale={[1.3, 0.12, 1]} />
            </group>

            <group position={[2.25, 2.7, 0.05]}>
              <mesh geometry={UNIT_PLANE} material={ROYAL_PURPLE} scale={[1.3, 2.8, 1]} />
              <mesh geometry={UNIT_SPHERE} material={GOLD_MAT} position={[0, 0.5, 0.02]} scale={[0.22, 0.22, 0.04]} />
              <mesh geometry={UNIT_PLANE} material={GOLD_MAT} position={[0, -1.45, 0.02]} scale={[1.3, 0.12, 1]} />
            </group>
          </group>

          {/* Paddock Perimeter Wooden Fence behind actors at z = 4.8 */}
          <group position={[0, 0, 4.8]}>
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[-3.2, 0.45, 0]} scale={[0.07, 0.9, 0.07]} />
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[-1.6, 0.45, 0]} scale={[0.07, 0.9, 0.07]} />
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[0, 0.45, 0]} scale={[0.07, 0.9, 0.07]} />
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[1.6, 0.45, 0]} scale={[0.07, 0.9, 0.07]} />
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[3.2, 0.45, 0]} scale={[0.07, 0.9, 0.07]} />

            {/* Continuous Horizontal Rails */}
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[0, 0.65, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.045, 6.4, 0.045]} />
            <mesh geometry={UNIT_CYL} material={WOOD_MAT} position={[0, 0.32, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.045, 6.4, 0.045]} />
          </group>
        </>
      )}

      {/* Shot 16: Parallax Scrolling Macedonian Arena */}
      {isGallopShot && <GallopScrollingArena lf={f - S.horse_gallop} />}

      {/* Shot 22: World Travel Montage Biomes (Forest Wilderness -> Ancient Empire Cities) */}
      {isWorldShot && <WorldTravelMontage f={f} />}

      {/* Comedic Dust Cloud at Crash Site (Shot 4) */}
      {isDustThrown && (
        <group position={[-1.25, 0.05, 7.10]}>
          <EnvPlane t={crashPuff} x={-0.35} y={0.0} z={0.02} sx={dustScale * 0.9} sy={dustScale * 0.8} />
          <EnvPlane t={crashPuff} x={0.35} y={0.0} z={-0.02} sx={dustScale * 0.75} sy={dustScale * 0.7} />
          <EnvPlane t={crashPuff} x={0.0} y={0.0} z={-0.05} sx={dustScale * 1.1} sy={dustScale * 0.9} />
        </group>
      )}

      {/* Hero Bucephalus Stallion (Active in Shots 1-22) */}
      {!isCityShot && <Bucephalus f={f} />}

      {/* Shot 23: Bucephala City Monument & Ancient City Portico */}
      {isCityShot && (
        <>
          {/* Classical Hellenistic Portico in background (z = 1.6) */}
          <group position={[0, 0, 1.6]}>
            <mesh geometry={UNIT_BOX} material={STONE_MAT} position={[0, 0.25, 0]} scale={[11, 0.5, 3.8]} />
            <GreekColumn pos={[-4.2, 0.5, 0]} height={4.4} />
            <GreekColumn pos={[-2.1, 0.5, 0]} height={4.4} />
            <GreekColumn pos={[2.1, 0.5, 0]} height={4.4} />
            <GreekColumn pos={[4.2, 0.5, 0]} height={4.4} />
            <mesh geometry={UNIT_BOX} material={MARBLE_MAT} position={[0, 5.15, 0]} scale={[10.2, 0.5, 1.0]} />
            <mesh geometry={UNIT_BOX} material={GOLD_MAT} position={[0, 5.45, 0]} scale={[9.8, 0.12, 0.9]} />
          </group>
          <BucephalaMonument />
        </>
      )}
    </group>
  );
};

export const SetAfter: React.FC<P> = () => {
  return null;
};
