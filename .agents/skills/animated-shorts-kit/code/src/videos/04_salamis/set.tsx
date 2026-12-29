import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {charPts} from '../../engine/camera/camera';
import {setCharTint} from '../../engine/chars/rig';
import {SHOT_START as S} from './timeline';
import type {Stage} from './stage';

// Audio tracks
export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'salamis/voice.wav',
  bed: 'salamis/music.wav',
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

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Cached shared primitives for zero per-frame geometry allocation
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const UNIT_CYL_18 = new THREE.CylinderGeometry(1, 1, 1, 18);
const UNIT_CONE_6 = new THREE.ConeGeometry(1, 1, 6);
const UNIT_SPHERE_8 = new THREE.SphereGeometry(1, 8, 8);
const UNIT_RING_16 = new THREE.RingGeometry(0.76, 1.0, 16);

// -------------------------------------------------------------
// PROCEDURAL TEXTURES (Cached once via useMemo)
// -------------------------------------------------------------
function useParchmentTex(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;

    const grad = g.createRadialGradient(128, 128, 30, 128, 128, 165);
    grad.addColorStop(0, '#fbf3df');
    grad.addColorStop(0.75, '#f2e3c2');
    grad.addColorStop(1, '#dcc599');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);

    g.strokeStyle = 'rgba(130, 95, 50, 0.11)';
    g.lineWidth = 1;
    for (let i = 6; i < 256; i += 7) {
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(256, i + (i % 14 === 0 ? 1 : -1));
      g.stroke();
    }
    g.strokeStyle = 'rgba(120, 88, 45, 0.08)';
    for (let i = 8; i < 256; i += 9) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + (i % 18 === 0 ? 1 : -1), 256);
      g.stroke();
    }

    g.strokeStyle = 'rgba(148, 46, 36, 0.35)';
    g.lineWidth = 3;
    g.strokeRect(14, 10, 228, 236);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
}

function useDeckPlankTex(persian: boolean): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = persian ? '#593324' : '#735135';
    g.fillRect(0, 0, 256, 256);

    const cols = 8;
    const pw = 256 / cols;
    for (let i = 0; i < cols; i++) {
      g.fillStyle =
        i % 2 === 0
          ? persian
            ? 'rgba(120, 72, 46, 0.25)'
            : 'rgba(155, 112, 74, 0.25)'
          : 'rgba(30, 16, 10, 0.16)';
      g.fillRect(i * pw, 0, pw, 256);
      g.fillStyle = 'rgba(20, 12, 8, 0.65)';
      g.fillRect(i * pw, 0, 2.5, 256);
    }

    g.strokeStyle = 'rgba(28, 16, 10, 0.18)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 42; i++) {
      const x = (i * 23) % 256;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (i % 2 === 0 ? 2 : -2), 256);
      g.stroke();
    }
    for (let i = 0; i < cols; i++) {
      const jy = ((i * 83 + 37) % 200) + 28;
      g.fillStyle = 'rgba(18, 10, 6, 0.7)';
      g.fillRect(i * pw, jy, pw, 2.5);
      g.fillStyle = 'rgba(22, 14, 10, 0.6)';
      for (const dy of [-10, 10]) {
        g.beginPath();
        g.arc(i * pw + 8, jy + dy, 2, 0, Math.PI * 2);
        g.arc((i + 1) * pw - 8, jy + dy, 2, 0, Math.PI * 2);
        g.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }, [persian]);
}

function useStoneTex(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#c9bca3';
    g.fillRect(0, 0, 256, 256);

    const rows = 6;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 32;
      for (let col = -1; col < 5; col++) {
        const x = col * 64 + offset;
        const y = r * rh;
        const shade = ((r * 7 + col * 13) % 5) * 6 - 12;
        g.fillStyle = `rgb(${198 + shade}, ${184 + shade}, ${158 + shade})`;
        g.fillRect(x + 2, y + 2, 60, rh - 4);
      }
      g.fillStyle = 'rgba(72, 60, 44, 0.35)';
      g.fillRect(0, r * rh, 256, 2.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }, []);
}

type SkyMood = 'day' | 'dawn' | 'night';

function useSkyTextures(): Record<SkyMood, THREE.CanvasTexture> {
  return useMemo(() => {
    const makeSky = (stops: [number, string][], stars = false) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d')!;
      const grad = g.createLinearGradient(0, 0, 0, 256);
      for (const [pos, col] of stops) grad.addColorStop(pos, col);
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);

      if (stars) {
        for (let i = 0; i < 85; i++) {
          const sx = (i * 97 + 31) % 256;
          const sy = (i * 53 + 11) % 124;
          const r = (i % 3 === 0 ? 1.5 : 0.9);
          g.fillStyle = `rgba(235, 244, 255, ${0.45 + (i % 4) * 0.14})`;
          g.beginPath();
          g.arc(sx, sy, r, 0, Math.PI * 2);
          g.fill();
        }
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    return {
      day: makeSky([
        [0.0, '#1f74d4'],
        [0.34, '#59b2f5'],
        [0.52, '#c9ecff'],
        [0.64, '#1b6fa3'],
        [1.0, '#104973'],
      ]),
      dawn: makeSky([
        [0.0, '#366fb8'],
        [0.32, '#d1806b'],
        [0.50, '#ffcb7d'],
        [0.64, '#246694'],
        [1.0, '#113a5c'],
      ]),
      night: makeSky(
        [
          [0.0, '#061024'],
          [0.35, '#12294f'],
          [0.52, '#224678'],
          [0.64, '#0c1f38'],
          [1.0, '#050d1a'],
        ],
        true,
      ),
    };
  }, []);
}

// -------------------------------------------------------------
// GLOBAL SKY BACKDROP, CLOUDS, SUN/MOON & 3-POINT LIGHTING RIG
// -------------------------------------------------------------
const SkyAndLighting: React.FC<{f: number; mood: SkyMood; indoor?: boolean}> = ({
  f,
  mood,
  indoor = false,
}) => {
  const skies = useSkyTextures();
  const isNight = mood === 'night';
  const isDawn = mood === 'dawn';

  const sunIntensity = indoor ? 1.3 : isNight ? 0.9 : isDawn ? 1.6 : 2.6;
  const sunColor = indoor ? '#ffe2b8' : isNight ? '#9cc0ff' : isDawn ? '#ffcf8f' : '#fff4de';
  const rimIntensity = isNight ? 1.2 : 1.4;

  return (
    <>
      {/* Three-Tone Sky Dome surrounding the entire Aegean world */}
      {!indoor && (
        <mesh position={[0, 0, 0]} scale={[140, 140, 140]}>
          <sphereGeometry args={[1, 24, 18]} />
          <meshBasicMaterial map={skies[mood]} side={THREE.BackSide} depthWrite={false} fog={false} />
        </mesh>
      )}

      {/* Glowing Sun / Silver Moon Disc */}
      {!indoor && !isNight && (
        <group position={[isDawn ? -12 : 14, isDawn ? 12 : 24, -68]}>
          <mesh geometry={UNIT_SPHERE_8} scale={isDawn ? 3.8 : 3.0}>
            <meshBasicMaterial color={isDawn ? '#ffe299' : '#fff8d6'} fog={false} />
          </mesh>
          <mesh geometry={UNIT_SPHERE_8} scale={isDawn ? 6.2 : 4.8}>
            <meshBasicMaterial color={isDawn ? '#ffb559' : '#fff0b3'} transparent opacity={0.28} fog={false} />
          </mesh>
        </group>
      )}
      {!indoor && isNight && (
        <group position={[11, 20, -64]}>
          <mesh geometry={UNIT_SPHERE_8} scale={2.5}>
            <meshBasicMaterial color="#eef6ff" fog={false} />
          </mesh>
          <mesh geometry={UNIT_SPHERE_8} scale={4.6}>
            <meshBasicMaterial color="#7da8e6" transparent opacity={0.24} fog={false} />
          </mesh>
        </group>
      )}

      {/* Soft Puffy Sunlit Procedural 3D Clouds (Day & Dawn) */}
      {!indoor && !isNight && (
        <group>
          {[
            {bx: -14, by: 13, bz: -52, sc: 1.35, sp: 0.016},
            {bx: 2, by: 16, bz: -58, sc: 1.55, sp: 0.012},
            {bx: 17, by: 11, bz: -48, sc: 1.2, sp: 0.018},
            {bx: -26, by: 18, bz: -62, sc: 1.45, sp: 0.014},
          ].map((c, idx) => {
            const cx = ((c.bx + f * c.sp + 40) % 80) - 40;
            const col = isDawn ? '#ffe2c2' : '#ffffff';
            const shade = isDawn ? '#f2a885' : '#d6e9fa';
            return (
              <group key={idx} position={[cx, c.by, c.bz]} scale={c.sc}>
                <mesh geometry={UNIT_SPHERE_8} position={[0, 0.2, 0]} scale={[2.6, 1.35, 1.3]}>
                  <meshBasicMaterial color={col} transparent opacity={0.92} fog={false} />
                </mesh>
                <mesh geometry={UNIT_SPHERE_8} position={[-2.1, -0.1, 0.1]} scale={[1.8, 1.0, 1.1]}>
                  <meshBasicMaterial color={col} transparent opacity={0.9} fog={false} />
                </mesh>
                <mesh geometry={UNIT_SPHERE_8} position={[2.2, -0.15, 0.1]} scale={[1.9, 1.05, 1.1]}>
                  <meshBasicMaterial color={col} transparent opacity={0.9} fog={false} />
                </mesh>
                <mesh geometry={UNIT_SPHERE_8} position={[0, -0.45, 0.2]} scale={[3.4, 0.65, 1.0]}>
                  <meshBasicMaterial color={shade} transparent opacity={0.55} fog={false} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* 3-Point Cinematic Lighting Rig: Warm Key Sun + Cyan Rim Backlight */}
      <directionalLight position={[9, 12, 8]} intensity={sunIntensity} color={sunColor} />
      <directionalLight position={[-6, 7, -14]} intensity={rimIntensity} color="#7ae2ff" />
      <ambientLight intensity={isNight ? 0.35 : 0.45} color={isNight ? '#496da3' : '#fff7eb'} />

      {/* Warm Torch / Brazier PointLight Pools in Night & Tent Shots */}
      {(isNight || indoor) && (
        <>
          <pointLight position={[-1.4, 1.4, 6.2]} intensity={3.2} distance={9} color="#ff9d42" />
          <pointLight position={[1.4, 1.4, 6.2]} intensity={3.2} distance={9} color="#ff9d42" />
        </>
      )}
    </>
  );
};

// Calligraphic row definitions (y offset in meters when fully unrolled to 0.50m height)
const INK_ROWS: {y: number; segs: [number, number][]}[] = [
  {y: 0.165, segs: [[-0.145, 0.09], [-0.035, 0.11], [0.095, 0.08]]},
  {y: 0.125, segs: [[-0.15, 0.13], [0.0, 0.075], [0.095, 0.10]]},
  {y: 0.085, segs: [[-0.145, 0.08], [-0.045, 0.14], [0.115, 0.06]]},
  {y: 0.045, segs: [[-0.15, 0.11], [-0.02, 0.095], [0.095, 0.095]]},
  {y: 0.005, segs: [[-0.145, 0.07], [-0.055, 0.12], [0.085, 0.105]]},
  {y: -0.035, segs: [[-0.15, 0.12], [-0.01, 0.08], [0.09, 0.09]]},
  {y: -0.075, segs: [[-0.145, 0.095], [-0.03, 0.11], [0.10, 0.075]]},
  {y: -0.115, segs: [[-0.15, 0.10], [-0.03, 0.10], [0.09, 0.07]]},
  {y: -0.155, segs: [[-0.145, 0.085], [-0.04, 0.095]]},
];

// -------------------------------------------------------------
// 0. SECRET LETTER PROP (Animated unrolling papyrus scroll with wax seal)
// -------------------------------------------------------------
export const SecretLetter: React.FC<{
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: number;
  f?: number;
  unrollStart?: number;
  unrollEnd?: number;
  unfurled?: boolean;
}> = ({
  pos,
  rot = [0, 0, 0],
  scale = 1.0,
  f = 0,
  unrollStart,
  unrollEnd,
  unfurled = false,
}) => {
  const parchmentTex = useParchmentTex();

  const p =
    unrollStart !== undefined && unrollEnd !== undefined
      ? interpolate(f, [unrollStart, unrollEnd], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : unfurled
        ? 1
        : 0;

  const sheetW = 0.42;
  const sheetH = interpolate(p, [0, 1], [0.05, 0.50]);
  const halfH = sheetH * 0.5;

  const rollY = interpolate(p, [0, 0.15, 1], [0.0, 0.05875, 0.25]);
  const rollR = interpolate(p, [0, 1], [0.044, 0.022]);
  const rollZ = interpolate(p, [0, 0.2, 1], [0.0, 0.014, 0.018]);
  const rollSpin = interpolate(p, [0, 1], [0, Math.PI * 2.5]);

  const sealT = interpolate(p, [0.0, 0.42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ribbonScale = interpolate(sealT, [0, 0.28], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sealScale = interpolate(sealT, [0, 0.72, 1], [1, 0.92, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sealX = interpolate(sealT, [0, 1], [0, 0.17]);
  const sealY = interpolate(sealT, [0, 0.3, 1], [0, 0.12, -0.26]);
  const sealZ = interpolate(sealT, [0, 0.35, 1], [rollR + 0.008, 0.16, 0.12]);
  const sealRotX = interpolate(sealT, [0, 1], [Math.PI / 2, Math.PI / 2 + 2.1]);
  const sealRotZ = interpolate(sealT, [0, 1], [0, 2.6]);

  const headerReveal = cl((halfH - 0.202 - 0.012) / 0.024, 0, 1);
  const sigReveal = cl((halfH - 0.195 - 0.012) / 0.024, 0, 1);

  const renderRoll = (side: 1 | -1) => {
    const rRoll = rollR * (side === 1 ? 1 : cl(0.992 + p * 0.08, 0.992, 1));
    return (
      <group position={[0, side * rollY, rollZ]} rotation={[side * rollSpin, 0, 0]}>
        <mesh
          geometry={UNIT_CYL_18}
          rotation={[0, 0, Math.PI / 2]}
          scale={[rRoll, sheetW, rRoll]}
          castShadow
        >
          <meshStandardMaterial map={parchmentTex} color="#f6ecd4" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0, -side * rRoll * 0.94]}>
          <boxGeometry args={[sheetW - 0.012, 0.005, 0.004]} />
          <meshStandardMaterial color="#d8c092" roughness={0.85} />
        </mesh>
        {([-1, 1] as const).map((endSide) => (
          <group key={endSide} position={[endSide * (sheetW * 0.5), 0, 0]}>
            <mesh
              geometry={UNIT_CYL_18}
              position={[endSide * 0.001, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              scale={[rRoll * 0.78, 0.003, rRoll * 0.78]}
            >
              <meshStandardMaterial color="#b3986a" roughness={0.88} />
            </mesh>
            <mesh
              geometry={UNIT_CYL_18}
              position={[endSide * 0.002, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              scale={[rRoll * 0.46, 0.003, rRoll * 0.46]}
            >
              <meshStandardMaterial color="#6e5232" roughness={0.9} />
            </mesh>
            <mesh
              geometry={UNIT_CYL_18}
              position={[endSide * 0.025, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              scale={[0.013, 0.052, 0.013]}
            >
              <meshStandardMaterial color="#54331b" roughness={0.68} />
            </mesh>
            <mesh
              geometry={UNIT_CYL_18}
              position={[endSide * 0.053, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              scale={[0.016, 0.012, 0.016]}
            >
              <meshStandardMaterial color="#dba93b" metalness={0.75} roughness={0.28} />
            </mesh>
          </group>
        ))}
      </group>
    );
  };

  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh
        geometry={UNIT_PLANE}
        position={[0, 0, 0]}
        scale={[sheetW, sheetH, 1]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={parchmentTex}
          color="#f8efe0"
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {renderRoll(1)}
      {renderRoll(-1)}

      {headerReveal > 0.02 && (
        <group position={[0, 0.202, 0.0025]} scale={[1, headerReveal, 1]}>
          <mesh position={[-0.125, 0, 0]}>
            <circleGeometry args={[0.015, 12]} />
            <meshBasicMaterial color="#961e1e" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.03, 0, 0]}>
            <planeGeometry args={[0.24, 0.011]} />
            <meshBasicMaterial color="#961e1e" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {INK_ROWS.map((row, rIdx) => {
        const reveal = cl((halfH - Math.abs(row.y) - 0.016) / 0.026, 0, 1);
        if (reveal <= 0.02) return null;
        return (
          <group key={rIdx} position={[0, row.y, 0.0025]} scale={[1, reveal, 1]}>
            {row.segs.map(([sx, sw], sIdx) => (
              <mesh key={sIdx} position={[sx + sw * 0.5, 0, 0]}>
                <planeGeometry args={[sw, 0.012]} />
                <meshBasicMaterial color="#2b1910" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );
      })}

      {sigReveal > 0.02 && (
        <mesh position={[0.08, -0.195, 0.0025]} scale={[1, sigReveal, 1]}>
          <planeGeometry args={[0.14, 0.014]} />
          <meshBasicMaterial color="#7d1919" side={THREE.DoubleSide} />
        </mesh>
      )}

      {ribbonScale > 0.01 && (
        <mesh
          position={[0, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[ribbonScale, ribbonScale, ribbonScale]}
        >
          <cylinderGeometry args={[0.0465, 0.0465, 0.024, 18, 1, true]} />
          <meshStandardMaterial
            color="#e5ba42"
            metalness={0.72}
            roughness={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {sealScale > 0.01 && (
        <group
          position={[sealX, sealY, sealZ]}
          rotation={[sealRotX, 0, sealRotZ]}
          scale={sealScale}
        >
          <mesh>
            <cylinderGeometry args={[0.036, 0.039, 0.014, 14]} />
            <meshStandardMaterial color="#8f1818" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.004, 12]} />
            <meshStandardMaterial color="#e5ba42" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// -------------------------------------------------------------
// 0B. ROYAL GOLDEN SCROLL LECTERN (Physical support in Shot 7)
// -------------------------------------------------------------
const RoyalScrollLectern: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.14, 0.18, 0.04, 12]} />
      <meshStandardMaterial color="#8c5f26" metalness={0.78} roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.185, -0.005]} castShadow>
      <cylinderGeometry args={[0.018, 0.026, 0.33, 10]} />
      <meshStandardMaterial color="#d4a337" metalness={0.82} roughness={0.26} />
    </mesh>
    <mesh position={[0, 0.325, 0.015]} castShadow>
      <boxGeometry args={[0.38, 0.024, 0.07]} />
      <meshStandardMaterial color="#d4a337" metalness={0.8} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.339, 0.015]}>
      <boxGeometry args={[0.35, 0.01, 0.055]} />
      <meshStandardMaterial color="#6e162e" roughness={0.85} />
    </mesh>
    {[-0.16, 0.16].map((rx, idx) => (
      <mesh key={idx} position={[rx, 0.56, -0.012]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.46, 8]} />
        <meshStandardMaterial color="#d4a337" metalness={0.82} roughness={0.25} />
      </mesh>
    ))}
    <mesh position={[0, 0.545, -0.002]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.008, 0.008, 0.33, 8]} />
      <meshStandardMaterial color="#d4a337" metalness={0.82} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.79, -0.006]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.01, 0.01, 0.36, 8]} />
      <meshStandardMaterial color="#d4a337" metalness={0.82} roughness={0.25} />
    </mesh>
  </group>
);

// -------------------------------------------------------------
// 1. MEDITERRANEAN SEA, WAKES & HARBOR WAVES
// -------------------------------------------------------------
export const MediterraneanSea: React.FC<{
  f?: number;
  night?: boolean;
  y?: number;
  scrollZ?: number;
}> = ({f = 0, night = false, y = -0.22, scrollZ = 0}) => {
  const waterCol = night ? '#0a1829' : '#1875ab';
  const shallowCol = night ? '#10243b' : '#2696cc';
  const foamCol = night ? '#3c5e85' : '#ccf2ff';
  const waveY = Math.sin(f * 0.08) * 0.018;

  return (
    <group position={[0, y + waveY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -4]}>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial color={waterCol} roughness={0.28} metalness={0.12} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -2]}>
        <planeGeometry args={[14, 36]} />
        <meshStandardMaterial color={shallowCol} roughness={0.35} transparent opacity={0.44} />
      </mesh>

      {[-22, -16, -11, -7, -3.5, -0.5, 2.5, 5.5, 8.5].map((bz, idx) => {
        const z = ((bz + scrollZ + 30) % 34) - 24;
        const offX = Math.sin(f * 0.055 + idx * 1.37) * 0.9;
        const wLen = 8 + (idx % 3) * 6;
        return (
          <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[offX, 0.012, z]}>
            <planeGeometry args={[wLen, 0.16]} />
            <meshBasicMaterial color={foamCol} transparent opacity={night ? 0.36 : 0.58} />
          </mesh>
        );
      })}
    </group>
  );
};

const WakeTrail: React.FC<{
  f: number;
  length?: number;
  width?: number;
  night?: boolean;
}> = ({f, length = 3.6, width = 1.6, night = false}) => {
  const foamCol = night ? '#4c7399' : '#e6f9ff';
  const pulse = 0.85 + Math.sin(f * 0.25) * 0.15;
  return (
    <group position={[0, 0.04, 0]}>
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          {[0, 1, 2].map((ring) => {
            const zOff = -1.2 - ring * (length * 0.34);
            const xOff = side * (width * 0.26 + ring * width * 0.24);
            const op = (night ? 0.35 : 0.72) * (1 - ring * 0.26) * pulse;
            return (
              <mesh
                key={ring}
                position={[xOff, 0.03, zOff]}
                rotation={[-Math.PI / 2, 0, side * 0.34]}
              >
                <planeGeometry args={[0.18 + ring * 0.06, length * 0.42]} />
                <meshBasicMaterial color={foamCol} transparent opacity={op} />
              </mesh>
            );
          })}
        </group>
      ))}
      <mesh position={[0, 0.025, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.55 * pulse, length * 0.75]} />
        <meshBasicMaterial color={foamCol} transparent opacity={night ? 0.25 : 0.5} />
      </mesh>
    </group>
  );
};

// -------------------------------------------------------------
// 2. GREEK TRIREME (Sculpted bow, bronze ram, elliptical rowing & wake)
// -------------------------------------------------------------
export const GreekTrireme: React.FC<{
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: number;
  f?: number;
  ramming?: boolean;
  rowing?: boolean;
  speed?: number;
  phaseOffset?: number;
}> = ({
  pos,
  rot = [0, 0, 0],
  scale = 1.0,
  f = 0,
  ramming = false,
  rowing = true,
  speed = 0,
  phaseOffset = 0,
}) => {
  const ph = f * 0.28 + pos[0] * 0.4 + phaseOffset;
  const sweep = rowing ? Math.sin(ph) * 0.38 : 0;
  const dip = rowing ? Math.cos(ph) * 0.22 : 0;
  const bobY = Math.sin(f * 0.08 + pos[0] * 0.7 + pos[2] * 0.3) * 0.025;
  const pitch = rowing ? Math.sin(ph) * 0.025 : 0;

  return (
    <group
      position={[pos[0], pos[1] + bobY, pos[2]]}
      rotation={[rot[0] + pitch, rot[1], rot[2]]}
      scale={scale}
    >
      {/* Central Keel Timber running from ram to stern post */}
      <mesh position={[0, 0.08, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.18, 7.2]} />
        <meshStandardMaterial color="#2d1b10" roughness={0.88} />
      </mesh>

      {/* Midship Hull: Tapered floor + Flared curved bilge strakes (classic U/V trireme hull) */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.36, 3.8]} />
        <meshStandardMaterial color="#4a301d" roughness={0.8} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`bilge-${side}`}>
          <mesh
            position={[side * 0.52, 0.42, 0]}
            rotation={[0, 0, -side * 0.38]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.10, 0.46, 3.85]} />
            <meshStandardMaterial color="#5c3c24" roughness={0.78} />
          </mesh>
          <mesh
            position={[side * 0.68, 0.68, 0]}
            rotation={[0, 0, -side * 0.14]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.08, 0.38, 3.82]} />
            <meshStandardMaterial color="#6a4529" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Converging Bow Planking: curves inward and upward toward the prow */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`bow-plank-${side}`}
          position={[side * 0.34, 0.56, 2.55]}
          rotation={[0.12, -side * 0.35, -side * 0.24]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.10, 0.64, 1.65]} />
          <meshStandardMaterial color="#5c3c24" roughness={0.78} />
        </mesh>
      ))}

      {/* Forward Cutwater Stempost Rising into Acrostolion */}
      <mesh position={[0, 0.95, 3.25]} rotation={[0.48, 0, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.14, 1.45, 8]} />
        <meshStandardMaterial color="#3d2718" roughness={0.8} />
      </mesh>
      {/* Carved Lotus / Spiral Prow Finial */}
      <mesh position={[0, 1.68, 3.55]} rotation={[0.22, 0, 0]} castShadow>
        <torusGeometry args={[0.14, 0.045, 6, 12, Math.PI * 1.5]} />
        <meshStandardMaterial color="#d49b38" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Main Bronze Ram (Embolos) at Waterline with Cutting Fins */}
      <group position={[0, 0.18, 3.75]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.32, 1.15, 6]} />
          <meshStandardMaterial color="#e0a43b" metalness={0.85} roughness={0.24} />
        </mesh>
        {[-1, 1].map((fside) => (
          <mesh key={fside} position={[fside * 0.22, 0, 0.2]} rotation={[0, 0, fside * 0.2]}>
            <boxGeometry args={[0.18, 0.05, 0.55]} />
            <meshStandardMaterial color="#c9902e" metalness={0.88} roughness={0.22} />
          </mesh>
        ))}
      </group>
      {/* Proembolion (Auxiliary Ram Spur) */}
      <mesh position={[0, 0.62, 3.42]} rotation={[Math.PI / 2.3, 0, 0]} castShadow>
        <coneGeometry args={[0.16, 0.65, 5]} />
        <meshStandardMaterial color="#d49b38" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Painted Ceramic Ophthalmoi (Eyes of the Trireme) on Bow Cheeks */}
      {([-1, 1] as const).map((s) => (
        <group key={`eye-${s}`} position={[s * 0.44, 0.76, 2.72]} rotation={[0, s * 1.22, 0]}>
          <mesh>
            <circleGeometry args={[0.16, 16]} />
            <meshBasicMaterial color="#f8f4ea" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <circleGeometry args={[0.09, 14]} />
            <meshBasicMaterial color="#1d4068" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[s * 0.02, 0.015, 0.01]}>
            <circleGeometry args={[0.04, 10]} />
            <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Converging Stern Planking: curves inward and aft */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`stern-plank-${side}`}
          position={[side * 0.32, 0.62, -2.45]}
          rotation={[-0.14, side * 0.32, -side * 0.22]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.10, 0.64, 1.55]} />
          <meshStandardMaterial color="#5c3c24" roughness={0.78} />
        </mesh>
      ))}

      {/* Sweeping Curved Aphlaston (Swan-Neck Fan Tail) rising over stern */}
      <group position={[0, 1.15, -2.85]}>
        <mesh rotation={[-0.52, 0, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.16, 1.45, 8]} />
          <meshStandardMaterial color="#3d2718" roughness={0.8} />
        </mesh>
        {[-0.14, 0.0, 0.14].map((fanRot, fidx) => (
          <mesh
            key={fidx}
            position={[0, 0.72 + fidx * 0.08, -0.42 - fidx * 0.12]}
            rotation={[-0.85 + fanRot, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.022, 0.042, 0.75, 6]} />
            <meshStandardMaterial color="#d49b38" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Dual Steering Oars (Pedalia) on the Quarters */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`pedal-${side}`}
          position={[side * 0.58, 0.52, -2.65]}
          rotation={[-0.45, side * 0.22, side * -0.32]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.032, 2.1, 6]} />
            <meshStandardMaterial color="#5c3c24" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.92, 0]}>
            <boxGeometry args={[0.16, 0.65, 0.025]} />
            <meshStandardMaterial color="#7a4e2d" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Upper Catwalk Floor & Outrigger Galleries (Parexeiresia) */}
      <mesh position={[0, 0.88, 0]}>
        <boxGeometry args={[0.96, 0.06, 4.8]} />
        <meshStandardMaterial color="#362215" roughness={0.82} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`outrigger-${side}`} position={[side * 0.78, 0.82, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.12, 0.08, 4.2]} />
            <meshStandardMaterial color="#3d2718" roughness={0.85} />
          </mesh>
          {[-1.6, -0.8, 0.0, 0.8, 1.6].map((bz, bidx) => (
            <mesh
              key={bidx}
              position={[-side * 0.12, -0.15, bz]}
              rotation={[0, 0, side * 0.58]}
            >
              <boxGeometry args={[0.24, 0.04, 0.05]} />
              <meshStandardMaterial color="#2b1a10" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {[-2.0, -1.2, -0.4, 0.4, 1.2, 2.0].map((z, idx) => (
        <group key={idx}>
          <mesh position={[-0.66, 0.86, z]} rotation={[0, -Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.23, 0.23, 0.045, 12]} />
            <meshStandardMaterial color="#c9902e" metalness={0.72} roughness={0.36} />
          </mesh>
          <mesh position={[0.66, 0.86, z]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.23, 0.23, 0.045, 12]} />
            <meshStandardMaterial color="#c9902e" metalness={0.72} roughness={0.36} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 2.75, 0.2]} castShadow>
        <cylinderGeometry args={[0.06, 0.085, 4.6, 8]} />
        <meshStandardMaterial color="#5c432d" roughness={0.72} />
      </mesh>
      <mesh position={[0, 4.55, 0.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 3.4, 8]} />
        <meshStandardMaterial color="#5c432d" roughness={0.72} />
      </mesh>
      <mesh position={[0, 3.45, 0.24]} rotation={[0.08, 0, 0]} castShadow>
        <planeGeometry args={[3.0, 2.15]} />
        <meshStandardMaterial color="#f7f2e6" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.45, 0.25]} rotation={[0.08, 0, 0]}>
        <planeGeometry args={[2.8, 0.48]} />
        <meshBasicMaterial color="#1d4b7a" side={THREE.DoubleSide} />
      </mesh>

      {[-1.8, -1.0, -0.2, 0.6, 1.4].map((z, idx) => (
        <group key={`oar-${idx}`}>
          <group position={[-0.6, 0.36, z]} rotation={[0.18, sweep, 0.44 - dip]}>
            <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.032, 1.85, 6]} />
              <meshStandardMaterial color="#875d3b" roughness={0.8} />
            </mesh>
            <mesh position={[-1.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.09, 0.34, 0.018]} />
              <meshStandardMaterial color="#9c6c45" roughness={0.8} />
            </mesh>
          </group>
          <group position={[0.6, 0.36, z]} rotation={[0.18, -sweep, -0.44 + dip]}>
            <mesh position={[0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.032, 1.85, 6]} />
              <meshStandardMaterial color="#875d3b" roughness={0.8} />
            </mesh>
            <mesh position={[1.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.09, 0.34, 0.018]} />
              <meshStandardMaterial color="#9c6c45" roughness={0.8} />
            </mesh>
          </group>
        </group>
      ))}

      {(rowing || speed > 0) && <WakeTrail f={f} length={3.2 + speed * 0.4} width={1.4} />}

      {ramming && (
        <group position={[0, 0.35, 4.15]}>
          {[0, 1, 2, 3, 4, 5, 6].map((sp) => {
            const sx = (sp - 3) * 0.28;
            const sy = 0.25 + Math.abs(Math.sin(f * 0.35 + sp * 0.9)) * 0.95;
            return (
              <mesh key={sp} geometry={UNIT_SPHERE_8} position={[sx, sy, 0.2]} scale={0.18}>
                <meshBasicMaterial color="#ebfbff" transparent opacity={0.88} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

// -------------------------------------------------------------
// 3. PERSIAN IMPERIAL WAR GALLEY (Lanterns, rowing, wakes, burning mode)
// -------------------------------------------------------------
export const PersianWarGalley: React.FC<{
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: number;
  f?: number;
  jammed?: boolean;
  rowing?: boolean;
  speed?: number;
  night?: boolean;
  burning?: boolean;
  phaseOffset?: number;
}> = ({
  pos,
  rot = [0, 0, 0],
  scale = 1.0,
  f = 0,
  jammed = false,
  rowing = false,
  speed = 0,
  night = false,
  burning = false,
  phaseOffset = 0,
}) => {
  const ph = f * 0.24 + pos[0] * 0.35 + phaseOffset;
  const sweep = rowing && !jammed ? Math.sin(ph) * 0.34 : 0;
  const dip = rowing && !jammed ? Math.cos(ph) * 0.2 : 0;
  const bobY = Math.sin(f * 0.07 + pos[0] * 0.5 + pos[2] * 0.25) * 0.025;

  return (
    <group position={[pos[0], pos[1] + bobY, pos[2]]} rotation={rot} scale={scale}>
      {/* Central Keel Timber */}
      <mesh position={[0, 0.12, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.22, 9.0]} />
        <meshStandardMaterial color="#221115" roughness={0.9} />
      </mesh>

      {/* Midship Hull: Tapered floor + Flared curved bilge strakes (Rich Royal Maroon) */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.55, 5.2]} />
        <meshStandardMaterial color={burning ? '#2e161b' : '#5c1a2e'} roughness={0.74} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`p-bilge-${side}`}>
          <mesh
            position={[side * 0.74, 0.65, 0]}
            rotation={[0, 0, -side * 0.42]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.14, 0.68, 5.25]} />
            <meshStandardMaterial color={burning ? '#261318' : '#4a1425'} roughness={0.76} />
          </mesh>
          <mesh
            position={[side * 0.95, 1.05, 0]}
            rotation={[0, 0, -side * 0.18]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.12, 0.55, 5.22]} />
            <meshStandardMaterial color={burning ? '#200f14' : '#68172c'} roughness={0.72} />
          </mesh>
          {/* Gilded Royal Rubbing Strake */}
          <mesh position={[side * 1.02, 1.28, 0]}>
            <boxGeometry args={[0.08, 0.10, 5.3]} />
            <meshStandardMaterial color="#d4a337" metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Converging Bow Planking: curves inward and upward toward the prow */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`p-bow-plank-${side}`}
          position={[side * 0.48, 0.88, 3.45]}
          rotation={[0.15, -side * 0.38, -side * 0.22]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.14, 0.92, 2.2]} />
          <meshStandardMaterial color={burning ? '#261318' : '#4a1425'} roughness={0.76} />
        </mesh>
      ))}

      {/* Massive Persian Bronze Ram (Embolos) at Waterline with Golden Teeth */}
      <group position={[0, 0.28, 4.75]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.45, 1.55, 6]} />
          <meshStandardMaterial color="#c9902e" metalness={0.88} roughness={0.22} />
        </mesh>
        {[-1, 1].map((fside) => (
          <mesh key={fside} position={[fside * 0.32, 0, 0.25]} rotation={[0, 0, fside * 0.25]}>
            <boxGeometry args={[0.24, 0.08, 0.75]} />
            <meshStandardMaterial color="#d4a337" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>
      {/* Persian Secondary Ram Spur (Proembolion) */}
      <mesh position={[0, 0.88, 4.35]} rotation={[Math.PI / 2.2, 0, 0]} castShadow>
        <coneGeometry args={[0.22, 0.85, 5]} />
        <meshStandardMaterial color="#d4a337" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Imperial Golden Lion / Winged-Creature Stempost Peak */}
      <mesh position={[0, 1.55, 4.15]} rotation={[0.42, 0, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.20, 1.85, 8]} />
        <meshStandardMaterial color="#d4a337" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.35, 4.48]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.22, 0.36, 0.42]} />
        <meshStandardMaterial color="#d4a337" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Gilded Solar Eye Discs on Bow Cheeks */}
      {([-1, 1] as const).map((s) => (
        <group key={`p-eye-${s}`} position={[s * 0.62, 1.15, 3.65]} rotation={[0, s * 1.25, 0]}>
          <mesh>
            <circleGeometry args={[0.22, 16]} />
            <meshStandardMaterial color="#d4a337" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <circleGeometry args={[0.11, 12]} />
            <meshBasicMaterial color="#68142e" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Converging Stern Planking: curves inward and aft */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`p-stern-plank-${side}`}
          position={[side * 0.45, 0.95, -3.35]}
          rotation={[-0.16, side * 0.35, -side * 0.20]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.14, 0.95, 2.1]} />
          <meshStandardMaterial color={burning ? '#261318' : '#4a1425'} roughness={0.76} />
        </mesh>
      ))}

      {/* High Curved Golden Persian Aphlaston over Stern */}
      <mesh position={[0, 1.95, -4.15]} rotation={[-0.48, 0, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.25, 2.4, 8]} />
        <meshStandardMaterial color="#d4a337" metalness={0.75} roughness={0.3} />
      </mesh>
      {[-0.18, 0.0, 0.18].map((frot, fidx) => (
        <mesh
          key={`p-fan-${fidx}`}
          position={[0, 2.65 + fidx * 0.12, -4.55 - fidx * 0.16]}
          rotation={[-0.92 + frot, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.035, 0.065, 1.1, 6]} />
          <meshStandardMaterial color="#d4a337" metalness={0.82} roughness={0.25} />
        </mesh>
      ))}

      {/* Raised Poop Deck Pavilion (Royal Aft Castle) */}
      <group position={[0, 1.62, -2.6]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[1.5, 0.32, 1.8]} />
          <meshStandardMaterial color="#421422" roughness={0.8} />
        </mesh>
        {/* Slender Gilded Pavilion Pillars & Arching Canopy */}
        {[-0.62, 0.62].map((px) =>
          [-0.75, 0.75].map((pz) => (
            <mesh key={`pil-${px}-${pz}`} position={[px, 0.72, pz]} castShadow>
              <cylinderGeometry args={[0.032, 0.038, 0.85, 8]} />
              <meshStandardMaterial color="#d4a337" metalness={0.78} roughness={0.28} />
            </mesh>
          ))
        )}
        <mesh position={[0, 1.18, 0]} rotation={[0.08, 0, 0]} castShadow>
          <cylinderGeometry args={[0.82, 0.88, 0.16, 6]} />
          <meshStandardMaterial color="#68142e" roughness={0.65} />
        </mesh>
      </group>

      {/* Dual Heavy Steering Oars (Pedalia) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`p-pedal-${side}`}
          position={[side * 0.78, 0.75, -3.65]}
          rotation={[-0.45, side * 0.24, side * -0.32]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.045, 2.8, 6]} />
            <meshStandardMaterial color="#4a2515" roughness={0.8} />
          </mesh>
          <mesh position={[0, -1.25, 0]}>
            <boxGeometry args={[0.22, 0.95, 0.035]} />
            <meshStandardMaterial color="#5c301c" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Upper Catwalk Floor & Gilded Bulwarks */}
      <mesh position={[0, 1.38, 0]}>
        <boxGeometry args={[1.45, 0.08, 6.2]} />
        <meshStandardMaterial color="#301018" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.44, 0]}>
        <boxGeometry args={[1.52, 0.05, 6.3]} />
        <meshStandardMaterial color="#d4a337" metalness={0.72} roughness={0.3} />
      </mesh>

      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 5.0, 8]} />
        <meshStandardMaterial color="#3a2517" roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 4.2, 8]} />
        <meshStandardMaterial color="#3a2517" roughness={0.8} />
      </mesh>
      {!burning && (
        <>
          <mesh position={[0, 3.7, 0.05]} castShadow>
            <planeGeometry args={[3.8, 3.0]} />
            <meshStandardMaterial color="#7a1f3d" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 3.7, 0.07]}>
            <circleGeometry args={[0.7, 16]} />
            <meshBasicMaterial color="#e5ba42" side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      {night && (
        <>
          {[
            [0, 1.65, 3.75],
            [-0.95, 1.55, 0.8],
            [0.95, 1.55, 0.8],
            [0, 2.48, -2.85],
          ].map(([lx, ly, lz], idx) => (
            <group key={idx} position={[lx, ly, lz]}>
              <mesh>
                <boxGeometry args={[0.2, 0.26, 0.2]} />
                <meshStandardMaterial color="#754f24" metalness={0.7} />
              </mesh>
              <mesh geometry={UNIT_SPHERE_8} scale={0.14}>
                <meshBasicMaterial color="#ffca52" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {burning && (
        <group position={[0, 1.5, 0]}>
          {[-1.6, 0.2, 1.8].map((fz, i) => {
            const fl = 0.8 + Math.sin(f * 0.42 + i * 2.1 + pos[0]) * 0.28;
            return (
              <group key={i} position={[0, 0, fz]}>
                <mesh geometry={UNIT_CONE_6} position={[0, 0.65 * fl, 0]} scale={[0.62, 1.5 * fl, 0.62]}>
                  <meshBasicMaterial color="#ff6a14" />
                </mesh>
                <mesh geometry={UNIT_CONE_6} position={[0, 0.45 * fl, 0]} scale={[0.38, 1.0 * fl, 0.38]}>
                  <meshBasicMaterial color="#ffd23f" />
                </mesh>
                {[0, 1, 2].map((smIdx) => {
                  const sy = 1.6 + ((f * 0.08 + smIdx * 1.4 + i) % 3.6);
                  const sx = Math.sin(f * 0.07 + smIdx + i) * 0.35;
                  return (
                    <mesh
                      key={smIdx}
                      geometry={UNIT_SPHERE_8}
                      position={[sx, sy, 0]}
                      scale={0.45 + sy * 0.14}
                    >
                      <meshBasicMaterial color="#2b2628" transparent opacity={0.62} />
                    </mesh>
                  );
                })}
              </group>
            );
          })}
        </group>
      )}

      {[-2.4, -1.4, -0.4, 0.6, 1.6, 2.6].map((z, idx) => {
        const jPort = jammed ? (idx % 2 === 0 ? 0.65 : -0.35) : sweep;
        const jStbd = jammed ? (idx % 2 === 1 ? -0.6 : 0.4) : -sweep;
        const pRoll = jammed ? 0.45 : 0.50 - dip;
        const sRoll = jammed ? -0.45 : -0.50 + dip;
        return (
          <group key={`p-oar-${idx}`}>
            <group position={[-0.9, 0.55, z]} rotation={[0.2, jPort, pRoll]}>
              <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.035, jammed ? 1.45 : 2.15, 6]} />
                <meshStandardMaterial color="#5e4129" roughness={0.8} />
              </mesh>
            </group>
            <group position={[0.9, 0.55, z]} rotation={[0.2, jStbd, sRoll]}>
              <mesh position={[0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.035, jammed ? 1.4 : 2.15, 6]} />
                <meshStandardMaterial color="#5e4129" roughness={0.8} />
              </mesh>
            </group>
          </group>
        );
      })}

      {(rowing || speed > 0) && !jammed && (
        <WakeTrail f={f} length={4.0 + speed * 0.4} width={1.9} night={night} />
      )}
    </group>
  );
};

// -------------------------------------------------------------
// 4. STEEP LIMESTONE STRAIT CLIFFS (Salamis & Attica Canyon Walls)
// -------------------------------------------------------------
const SalamisStraitCliffs: React.FC<{
  narrowX?: number;
  funnel?: boolean;
  night?: boolean;
  seaY?: number;
}> = ({narrowX = 4.5, funnel = false, night = false, seaY = -0.25}) => {
  const rockMain = night ? '#262b38' : '#8a7860';
  const rockLight = night ? '#323a4d' : '#a8957a';
  const foliageCol = night ? '#14261f' : '#355936';

  const slices = [
    {z: 3.5, xOff: 0, h: 4.4, r: 2.2},
    {z: 0.0, xOff: funnel ? 0.5 : 0.2, h: 5.4, r: 2.6},
    {z: -4.2, xOff: funnel ? 1.2 : 0.3, h: 6.4, r: 3.0},
    {z: -9.5, xOff: funnel ? 2.0 : 0.6, h: 7.5, r: 3.5},
  ];

  return (
    <group position={[0, seaY, 0]}>
      {slices.map((sl, i) => (
        <React.Fragment key={i}>
          {([-1, 1] as const).map((side) => {
            const cx = side * (narrowX + sl.xOff);
            return (
              <group key={side} position={[cx, 0, sl.z]}>
                <mesh position={[0, sl.h * 0.45, 0]} rotation={[0, i * 0.6 + side, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[sl.r * 0.62, sl.r, sl.h, 7]} />
                  <meshStandardMaterial color={rockMain} roughness={0.92} />
                </mesh>
                <mesh
                  position={[-side * sl.r * 0.45, sl.h * 0.25, 0.5]}
                  rotation={[0.15, i * 0.4, side * -0.18]}
                  castShadow
                  receiveShadow
                >
                  <cylinderGeometry args={[sl.r * 0.36, sl.r * 0.65, sl.h * 0.6, 6]} />
                  <meshStandardMaterial color={rockLight} roughness={0.9} />
                </mesh>
                <mesh
                  geometry={UNIT_SPHERE_8}
                  position={[-side * sl.r * 0.35, sl.h * 0.56, 0.2]}
                  scale={[0.65, 0.45, 0.65]}
                >
                  <meshStandardMaterial color={foliageCol} roughness={0.9} />
                </mesh>
                {night && i === 1 && (
                  <group position={[-side * sl.r * 0.45, sl.h * 0.58, 0.4]}>
                    <mesh geometry={UNIT_CONE_6} position={[0, 0.24, 0]} scale={[0.25, 0.5, 0.25]}>
                      <meshBasicMaterial color="#ff7f24" />
                    </mesh>
                  </group>
                )}
              </group>
            );
          })}
        </React.Fragment>
      ))}
    </group>
  );
};

// -------------------------------------------------------------
// 5. MOUNT AIGALEO & GOLDEN THRONE (Throne at z=7.05, cushion top y=0.47)
// -------------------------------------------------------------
export const MountAigaleoThrone: React.FC<{
  f?: number;
  showScribes?: boolean;
  indoor?: boolean;
  despair?: boolean;
}> = ({f = 0, showScribes = false, indoor = false, despair = false}) => {
  const stoneTex = useStoneTex();

  return (
    <group position={[0, 0, 0]}>
      {/* TOWERING MULTI-TIERED CRAGGY MOUNTAIN PEAK (y = -6.0 up to summit y = 0.0) */}
      {!indoor && (
        <group>
          <mesh position={[0, -1.18, 7.2]} castShadow receiveShadow>
            <cylinderGeometry args={[3.4, 4.6, 2.36, 9]} />
            <meshStandardMaterial color="#87735a" roughness={0.92} />
          </mesh>
          <mesh position={[0, -3.2, 5.2]} castShadow receiveShadow>
            <cylinderGeometry args={[3.8, 6.2, 3.8, 8]} />
            <meshStandardMaterial color="#75634d" roughness={0.94} />
          </mesh>
          <mesh position={[0, -5.0, 3.6]} receiveShadow>
            <cylinderGeometry args={[5.4, 8.6, 2.6, 8]} />
            <meshStandardMaterial color="#665541" roughness={0.95} />
          </mesh>
          {[
            {p: [-2.4, -1.7, 4.5], s: [1.3, 3.2, 1.5], r: [0.15, 0.4, 0.12]},
            {p: [2.5, -1.9, 4.3], s: [1.4, 3.5, 1.4], r: [0.18, -0.3, -0.14]},
            {p: [-3.2, -3.6, 2.5], s: [1.9, 3.8, 1.9], r: [0.1, 0.8, 0.08]},
            {p: [3.3, -3.7, 2.2], s: [2.0, 4.0, 1.8], r: [0.12, -0.7, -0.1]},
          ].map((crag, idx) => (
            <mesh
              key={idx}
              position={crag.p as [number, number, number]}
              rotation={crag.r as [number, number, number]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[crag.s[0] * 0.55, crag.s[0], crag.s[1], 6]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#7d6b54' : '#6e5c47'} roughness={0.93} />
            </mesh>
          ))}

          {/* Carved Winding Stone Steps Descending Cliffside (x = -3.2..-1.2) */}
          {Array.from({length: 14}, (_, step) => {
            const t = step / 13;
            const sx = interpolate(t, [0, 0.5, 1], [-1.35, -2.55, -3.1]);
            const sy = -0.22 - t * 4.65;
            const sz = 5.45 - t * 3.85;
            return (
              <mesh key={step} position={[sx, sy, sz]} rotation={[0, 0.35 - t * 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.92, 0.24, 0.56]} />
                <meshStandardMaterial map={stoneTex} color="#cbbba0" roughness={0.85} />
              </mesh>
            );
          })}

          {/* Mediterranean Cypress & Olive Shrubs Clinging to Cliff Ledges */}
          {[
            [-2.05, -0.05, 5.65, 1.0],
            [2.15, -0.1, 5.55, 0.95],
            [-2.85, -1.8, 3.85, 1.15],
            [2.75, -2.0, 3.65, 1.1],
          ].map(([tx, ty, tz, sc], idx) => (
            <group key={idx} position={[tx, ty, tz]} scale={sc}>
              <mesh position={[0, 0.2, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.07, 0.4, 6]} />
                <meshStandardMaterial color="#4a3420" roughness={0.9} />
              </mesh>
              <mesh geometry={UNIT_CONE_6} position={[0, 0.85, 0]} scale={[0.26, 1.1, 0.26]} castShadow>
                <meshStandardMaterial color="#2e5430" roughness={0.88} />
              </mesh>
              <mesh geometry={UNIT_SPHERE_8} position={[0.24, 0.28, 0.14]} scale={[0.28, 0.22, 0.28]}>
                <meshStandardMaterial color="#446b3e" roughness={0.9} />
              </mesh>
            </group>
          ))}

          {/* Low Stepped Carved Stone Cliff Parapet (leaves center vista open to Strait below) */}
          {[-1.55, -0.98, 0.98, 1.55].map((px, idx) => (
            <mesh key={idx} position={[px, 0.14, 5.45]} castShadow receiveShadow>
              <boxGeometry args={[0.52, 0.28, 0.24]} />
              <meshStandardMaterial map={stoneTex} color="#d6cab4" roughness={0.75} />
            </mesh>
          ))}
        </group>
      )}

      {/* Chiseled White Marble Summit Terrace (top flush at y = 0.0) */}
      <mesh position={[0, -0.125, 7.4]} receiveShadow>
        <boxGeometry args={[5.8, 0.25, 4.2]} />
        <meshStandardMaterial map={stoneTex} color="#ebe2d5" roughness={0.62} />
      </mesh>

      {/* Imperial Crimson Carpet Runner */}
      <mesh position={[0, 0.004, 7.45]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.55, 3.8]} />
        <meshStandardMaterial color="#6e1732" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.005, 7.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.25, 3.55]} />
        <meshStandardMaterial color="#851c3c" roughness={0.9} />
      </mesh>

      {/* Indoor Royal Tent Crimson & Gold Backdrop Curtains (Shot 7) */}
      {indoor && (
        <group position={[0, 0, 5.35]}>
          <mesh position={[0, 1.5, 0]} receiveShadow>
            <boxGeometry args={[6.6, 3.0, 0.12]} />
            <meshStandardMaterial color="#5c1428" roughness={0.85} />
          </mesh>
          {[-2.2, -1.1, 0, 1.1, 2.2].map((dx, i) => (
            <mesh key={i} position={[dx, 1.5, 0.07]}>
              <cylinderGeometry args={[0.11, 0.13, 2.9, 8]} />
              <meshStandardMaterial color="#4a0f20" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 2.85, 0.10]}>
            <boxGeometry args={[6.6, 0.28, 0.08]} />
            <meshStandardMaterial color="#d4a337" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.85, 0.12]}>
            <circleGeometry args={[0.26, 16]} />
            <meshBasicMaterial color="#f0c243" />
          </mesh>
        </group>
      )}

      {/* Royal Stone Canopy Pillars (wide at x = ±1.48) */}
      {[-1.48, 1.48].map((cx, idx) => (
        <group key={idx} position={[cx, 0, 6.15]}>
          <mesh castShadow position={[0, 0.08, 0]}>
            <boxGeometry args={[0.42, 0.16, 0.42]} />
            <meshStandardMaterial color="#d5cbb9" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, 1.30, 0]}>
            <cylinderGeometry args={[0.15, 0.18, 2.3, 14]} />
            <meshStandardMaterial color="#ded5c5" roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[0.44, 0.14, 0.44]} />
            <meshStandardMaterial color="#ded5c5" roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.64, 6.15]} castShadow>
        <boxGeometry args={[3.4, 0.16, 0.34]} />
        <meshStandardMaterial color="#d4a337" metalness={0.75} roughness={0.32} />
      </mesh>

      {/* THE IMPERIAL GOLDEN THRONE (Clean front-seated depth: base & cushion behind character front, zero torso clipping!) */}
      <group position={[0, 0, 7.08]}>
        {/* Ornate Gilded Seat Base (spans world z = 6.98..7.26, stops behind seated character) */}
        <mesh position={[0, 0.18, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.36, 0.28]} />
          <meshStandardMaterial color="#dba332" metalness={0.85} roughness={0.24} />
        </mesh>
        {/* Plush Crimson Velvet Seat Cushion (top surface at y = 0.44, spans world z = 6.98..7.26) */}
        <mesh position={[0, 0.40, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 0.08, 0.28]} />
          <meshStandardMaterial color="#751635" roughness={0.88} />
        </mesh>
        {/* Carved Imperial Golden Footstool beneath Seated Emperor's Boots (top at y = 0.29, world z = 7.24) */}
        <group position={[0, 0, 0.16]}>
          <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.54, 0.26, 0.28]} />
            <meshStandardMaterial color="#c9932c" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.50, 0.05, 0.26]} />
            <meshStandardMaterial color="#751635" roughness={0.88} />
          </mesh>
          {[-0.22, 0.22].map((fx, i) => (
            <mesh key={i} position={[fx, 0.06, 0.13]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#e5b140" metalness={0.88} roughness={0.2} />
            </mesh>
          ))}
        </group>
        {/* High Gilded Backrest at world z = 6.93 (local z = -0.15) */}
        <mesh position={[0, 0.98, -0.15]} castShadow>
          <boxGeometry args={[0.96, 1.18, 0.10]} />
          <meshStandardMaterial color="#e0a93a" metalness={0.85} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.96, -0.09]}>
          <boxGeometry args={[0.76, 0.90, 0.03]} />
          <meshStandardMaterial color="#681836" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.64, -0.15]}>
          <circleGeometry args={[0.28, 16]} />
          <meshBasicMaterial color="#f7cf54" side={THREE.DoubleSide} />
        </mesh>
        {/* Flanking Gilded Lion-Armrests at x = ±0.38 (comfortably framing Emperor's torso) */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.38, 0.65, 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[0.10, 0.08, 0.32]} />
              <meshStandardMaterial color="#e5b140" metalness={0.85} roughness={0.24} />
            </mesh>
            <mesh position={[0, -0.18, 0.12]} castShadow>
              <boxGeometry args={[0.09, 0.28, 0.08]} />
              <meshStandardMaterial color="#c9932c" metalness={0.85} roughness={0.26} />
            </mesh>
            <mesh geometry={UNIT_SPHERE_8} position={[0, 0.04, 0.16]} scale={0.075}>
              <meshStandardMaterial color="#f5c956" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Royal Gold Braziers with Bronze Fire Bowls (Grounded at y = 0) */}
      {[-1.28, 1.28].map((bx, idx) => {
        const flameScale = 0.85 + Math.sin(f * 0.4 + idx) * 0.2;
        return (
          <group key={`brazier-${idx}`} position={[bx, 0, 6.25]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.11, 0.84, 8]} />
              <meshStandardMaterial color="#94632b" metalness={0.72} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.87, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.13, 0.12, 10]} />
              <meshStandardMaterial color="#b37b36" metalness={0.75} roughness={0.34} />
            </mesh>
            <mesh geometry={UNIT_SPHERE_8} position={[0, 0.96, 0]} scale={0.14 * flameScale}>
              <meshBasicMaterial color="#ff841f" />
            </mesh>
            <mesh
              geometry={UNIT_SPHERE_8}
              position={[0, 1.32 + Math.sin(f * 0.1 + idx) * 0.1, 0]}
              scale={0.11}
            >
              <meshBasicMaterial color="#d4c8b8" transparent opacity={0.38} />
            </mesh>
          </group>
        );
      })}

      {/* Scribes Table, Very Long Unrolled Scroll & Inkpot (Shot 10, grounded at y = 0) */}
      {showScribes && (
        <group position={[0.92, 0, 7.25]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.7, 0.48]} />
            <meshStandardMaterial color="#54371f" roughness={0.8} />
          </mesh>
          <mesh position={[-0.06, 0.74, 0.05]} rotation={[0, 0.15, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.38, 10]} />
            <meshStandardMaterial color="#f0d592" roughness={0.7} />
          </mesh>
          <mesh position={[0.14, 0.735, -0.08]} rotation={[0, 0.45, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.32, 10]} />
            <meshStandardMaterial color="#f0d592" roughness={0.7} />
          </mesh>
          {/* Draped Long Papyrus Scroll Tail hanging off table edge */}
          <mesh position={[-0.04, 0.56, 0.25]} rotation={[0.15, 0, 0]}>
            <planeGeometry args={[0.32, 0.42]} />
            <meshStandardMaterial color="#f5e6c4" roughness={0.82} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[-0.22, 0.735, -0.10]}>
            <cylinderGeometry args={[0.03, 0.035, 0.07, 8]} />
            <meshStandardMaterial color="#2b211a" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Miniature Fleets Far Below in the Strait at y = -5.7 (Shots 9, 10, 14) */}
      {!indoor && !despair && (
        <group position={[0, -5.7, 0]}>
          <GreekTrireme pos={[-3.0, 0, -10.5]} rot={[0, 0.6, 0]} scale={0.36} f={f} rowing />
          <GreekTrireme pos={[-2.2, 0, -12.8]} rot={[0, 0.55, 0]} scale={0.35} f={f} rowing />
          <GreekTrireme pos={[-3.6, 0, -14.5]} rot={[0, 0.5, 0]} scale={0.34} f={f} rowing />
          <PersianWarGalley pos={[1.6, 0, -10.0]} rot={[0, -0.45, 0]} scale={0.38} f={f} rowing />
          <PersianWarGalley pos={[3.4, 0, -12.0]} rot={[0, -0.5, 0]} scale={0.38} f={f} rowing />
          <PersianWarGalley pos={[0.2, 0, -14.0]} rot={[0, -0.3, 0]} scale={0.36} f={f} rowing />
          <PersianWarGalley pos={[2.6, 0, -16.5]} rot={[0, -0.4, 0]} scale={0.35} f={f} rowing />
          <PersianWarGalley pos={[-0.8, 0, -18.5]} rot={[0, -0.25, 0]} scale={0.34} f={f} rowing />
        </group>
      )}

      {/* Shot 14 (king_despair): Burning, Tilted, Sinking Persian Ships & Wreckage Below! */}
      {!indoor && despair && (
        <group position={[0, -5.7, 0]}>
          <PersianWarGalley
            pos={[1.2, -0.18, -9.8]}
            rot={[0.22, -0.65, 0.36]}
            scale={0.40}
            f={f}
            jammed
            burning
          />
          <PersianWarGalley
            pos={[-1.6, -0.22, -12.2]}
            rot={[-0.18, 0.45, -0.42]}
            scale={0.38}
            f={f}
            jammed
            burning
          />
          <PersianWarGalley
            pos={[2.8, -0.14, -14.5]}
            rot={[0.14, -0.9, 0.28]}
            scale={0.36}
            f={f}
            jammed
            burning
          />
          <PersianWarGalley
            pos={[0.0, -0.26, -16.8]}
            rot={[0.28, 0.2, -0.38]}
            scale={0.35}
            f={f}
            jammed
            burning
          />
          <GreekTrireme pos={[-2.9, 0, -9.2]} rot={[0, 0.85, 0]} scale={0.37} f={f} rowing ramming />
          <GreekTrireme pos={[-0.2, 0, -11.4]} rot={[0, 0.4, 0]} scale={0.36} f={f} rowing />
          {[-2.1, -0.6, 0.5, 2.0, -1.1, 1.5].map((wx, i) => (
            <mesh key={i} position={[wx, 0.05, -8.5 - i * 1.4]} rotation={[0, i * 0.9, 0.08]}>
              <boxGeometry args={[0.55, 0.08, 0.16]} />
              <meshStandardMaterial color="#3b2316" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// -------------------------------------------------------------
// 6. HARBOR QUAY STAGE (Shot 1 hook - rich rocky Aegean quay)
// -------------------------------------------------------------
const HarborQuayStage: React.FC<{f: number}> = ({f}) => {
  const stoneTex = useStoneTex();
  const flameScale = 0.88 + Math.sin(f * 0.42) * 0.14;

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.16, 7.25]} receiveShadow>
        <boxGeometry args={[7.4, 0.32, 4.3]} />
        <meshStandardMaterial map={stoneTex} color="#d6c8b2" roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.42, 7.25]} receiveShadow>
        <boxGeometry args={[7.6, 0.32, 4.45]} />
        <meshStandardMaterial color="#7d6e58" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.04, 5.18]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 0.09, 0.24]} />
        <meshStandardMaterial color="#dfd4c0" roughness={0.75} />
      </mesh>
      <mesh position={[Math.sin(f * 0.09) * 0.25, -0.20, 4.92]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.2, 0.28]} />
        <meshBasicMaterial color="#d4f4ff" transparent opacity={0.62} />
      </mesh>

      {[-1.18, 1.18].map((bx, idx) => (
        <group key={idx} position={[bx, 0, 5.38]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.14, 0.36, 10]} />
            <meshStandardMaterial color="#b8ab96" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.11, 0.07, 10]} />
            <meshStandardMaterial color="#c9bca6" roughness={0.82} />
          </mesh>
          <mesh position={[0.24 * (idx === 0 ? 1 : -1), 0.035, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.032, 6, 14]} />
            <meshStandardMaterial color="#b89358" roughness={0.92} />
          </mesh>
        </group>
      ))}

      <group position={[-1.35, 0, 5.95]}>
        <mesh position={[0, 0.20, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.40, 0.22]} />
          <meshStandardMaterial map={stoneTex} color="#cbbba2" roughness={0.82} />
        </mesh>
        {[0, 1].map((si) => (
          <mesh
            key={si}
            position={[-0.18 + si * 0.32, 0.24, 0.18]}
            rotation={[-0.32, 0.2 * (si === 0 ? 1 : -1), 0]}
            castShadow
          >
            <cylinderGeometry args={[0.24, 0.24, 0.04, 14]} />
            <meshStandardMaterial color="#cf9736" metalness={0.75} roughness={0.32} />
          </mesh>
        ))}
      </group>

      <group position={[-1.22, 0, 6.72]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.10, 0.07, 0.44, 10]} />
          <meshStandardMaterial color="#b36239" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.10, 8]} />
          <meshStandardMaterial color="#9e532e" roughness={0.86} />
        </mesh>
      </group>

      <group position={[1.26, 0, 6.32]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.10, 0.84, 8]} />
          <meshStandardMaterial color="#94632b" metalness={0.72} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.87, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.13, 0.12, 10]} />
          <meshStandardMaterial color="#b37b36" metalness={0.75} roughness={0.34} />
        </mesh>
        <mesh geometry={UNIT_SPHERE_8} position={[0, 0.96, 0]} scale={0.14 * flameScale}>
          <meshBasicMaterial color="#ff841f" />
        </mesh>
        <mesh
          geometry={UNIT_SPHERE_8}
          position={[0, 1.32 + Math.sin(f * 0.12) * 0.08, 0]}
          scale={0.10}
        >
          <meshBasicMaterial color="#d8cbb8" transparent opacity={0.38} />
        </mesh>
      </group>

      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 2.55, -0.05, 4.95]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.55, 0.82, 0.72, 7]} />
            <meshStandardMaterial color="#87735a" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 0.55, 6]} />
            <meshStandardMaterial color="#4a331e" roughness={0.9} />
          </mesh>
          <mesh geometry={UNIT_CONE_6} position={[0, 1.55, 0]} scale={[0.38, 1.35, 0.38]} castShadow>
            <meshStandardMaterial color="#2c5430" roughness={0.88} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// -------------------------------------------------------------
// 7. SLEEK ANCIENT GREEK WOODEN SKIFF (StealthRowboat overhaul)
//    Pointed upturned prow & stern, angled curved strake planking,
//    interior ribs, rowing thwart at y=0.45, oarlocks, rudder & active oars!
// -------------------------------------------------------------
export const StealthRowboat: React.FC<{
  f?: number;
  pos?: [number, number, number];
  rot?: [number, number, number];
  rowing?: boolean;
  night?: boolean;
}> = ({f = 0, pos = [0, 0, 7.4], rot = [0, 0, 0], rowing = false, night = false}) => {
  const deckTex = useDeckPlankTex(false);
  const rowRock = Math.sin(f * 0.16) * 0.024;
  const ph = f * 0.30;
  const sweep = rowing ? Math.sin(ph) * 0.56 : 0.14;
  const dip = rowing ? Math.cos(ph) * 0.28 : 0.04;

  // Seat bench top sits at world y = 0.45 (for seated Sicinnus whose hips are at 0.50m)
  const seatY = 0.45 - pos[1] - 0.025;

  return (
    <group
      position={[pos[0], pos[1] + rowRock, pos[2]]}
      rotation={[rot[0] + rowRock * 0.45, rot[1], rot[2] + rowRock * 0.65]}
    >
      {/* Central Keel Beam & Upturned Curved Stem / Stern Posts (±1.35m long) */}
      <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.20, 0.10, 2.25]} />
        <meshStandardMaterial color="#362214" roughness={0.85} />
      </mesh>
      {/* Upturned Pointed Bow Stempost (+Z) */}
      <mesh position={[0, 0.24, 1.24]} rotation={[0.56, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.085, 0.78, 8]} />
        <meshStandardMaterial color="#3d2718" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.58, 1.44]} rotation={[0.18, 0, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.045, 0.28, 8]} />
        <meshStandardMaterial color="#b8832a" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Upturned Pointed Stern Post (-Z) */}
      <mesh position={[0, 0.20, -1.24]} rotation={[-0.52, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.08, 0.72, 8]} />
        <meshStandardMaterial color="#3d2718" roughness={0.82} />
      </mesh>

      {/* Tapered Bottom Bilge Floor & Interior Plank Grating */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.42, 0.28, 0.10, 6]} />
        <meshStandardMaterial color="#422a1a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.0, 0]} scale={[0.74, 0.025, 1.85]} receiveShadow>
        <cylinderGeometry args={[0.5, 0.5, 1, 10]} />
        <meshStandardMaterial map={deckTex} color="#cfa97e" roughness={0.84} />
      </mesh>

      {/* Angled Curved Hull Planking Sides (Mid-hull + Converging Fore & Aft Strakes) */}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          {/* Lower Flared Bilge Strake */}
          <mesh
            position={[side * 0.36, 0.07, 0]}
            rotation={[0, 0, -side * 0.48]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.055, 0.28, 1.45]} />
            <meshStandardMaterial color="#593a24" roughness={0.8} />
          </mesh>
          {/* Upper Mid-Hull Strake */}
          <mesh
            position={[side * 0.50, 0.25, 0]}
            rotation={[0, 0, -side * 0.22]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.055, 0.26, 1.42]} />
            <meshStandardMaterial color="#69452b" roughness={0.78} />
          </mesh>
          {/* Fore Converging Bow Strake */}
          <mesh
            position={[side * 0.29, 0.22, 0.94]}
            rotation={[0.08, -side * 0.44, -side * 0.24]}
            castShadow
          >
            <boxGeometry args={[0.055, 0.38, 0.72]} />
            <meshStandardMaterial color="#593a24" roughness={0.8} />
          </mesh>
          {/* Aft Converging Stern Strake */}
          <mesh
            position={[side * 0.29, 0.20, -0.94]}
            rotation={[-0.08, side * 0.44, -side * 0.24]}
            castShadow
          >
            <boxGeometry args={[0.055, 0.36, 0.72]} />
            <meshStandardMaterial color="#4f331f" roughness={0.8} />
          </mesh>
          {/* Curved Top Gunwale Cap Rail */}
          <mesh position={[side * 0.54, 0.37, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.075, 0.045, 1.42]} />
            <meshStandardMaterial color="#362214" roughness={0.76} />
          </mesh>
          {/* Bronze Oarlock Mounted on Curved Gunwale */}
          <mesh position={[side * 0.55, 0.42, 0.22]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.042, 0.012, 6, 10, Math.PI * 1.4]} />
            <meshStandardMaterial color="#d49b38" metalness={0.8} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Curved Interior Hull Frame Ribs */}
      {[-0.68, -0.34, 0.0, 0.34, 0.68].map((rz, i) => (
        <mesh key={i} position={[0, 0.14, rz]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.42 - Math.abs(rz) * 0.12, 0.022, 5, 10, Math.PI]} />
          <meshStandardMaterial color="#3a2517" roughness={0.86} />
        </mesh>
      ))}

      {/* Crosswise Planked Wooden Rowing Thwart Seat Bench (top flush at world y = 0.45) */}
      <group position={[0, seatY, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.05, 0.28]} />
          <meshStandardMaterial map={deckTex} color="#b88d5e" roughness={0.78} />
        </mesh>
        {/* Bench Knee Braces to Hull Sides */}
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.44, -0.06, 0]}>
            <boxGeometry args={[0.08, 0.12, 0.20]} />
            <meshStandardMaterial color="#4a301d" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Coiled Hemp Rope at Bow */}
      <mesh position={[0.14, 0.05, 0.84]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.026, 6, 12]} />
        <meshStandardMaterial color="#b89358" roughness={0.92} />
      </mesh>

      {/* Warm Bronze Oil Lantern at Prow */}
      <group position={[-0.18, 0.48, 1.18]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.075, 0.14, 8]} />
          <meshStandardMaterial color="#8f6129" metalness={0.75} roughness={0.32} />
        </mesh>
        <mesh geometry={UNIT_SPHERE_8} scale={0.055}>
          <meshBasicMaterial color="#ffc954" />
        </mesh>
      </group>

      {/* Carved Wooden Steering Rudder Paddle off Stern */}
      <group position={[-0.24, 0.24, -1.16]} rotation={[-0.45, 0.18, -0.15]}>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.02, 0.024, 0.95, 6]} />
          <meshStandardMaterial color="#6e4a2b" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.78, 0]}>
          <boxGeometry args={[0.02, 0.34, 0.16]} />
          <meshStandardMaterial color="#825835" roughness={0.82} />
        </mesh>
      </group>

      {/* Long Tapered Wooden Rowing Oars with Wide Flat Blades */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.55, 0.41, 0.22]}
          rotation={[0.08, side * sweep, side * (-0.42 + dip)]}
        >
          {/* Inboard Loom Handle */}
          <mesh position={[-side * 0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.026, 0.46, 6]} />
            <meshStandardMaterial color="#593a24" roughness={0.8} />
          </mesh>
          {/* Tapered Outboard Shaft */}
          <mesh position={[side * 0.65, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.028, 1.35, 6]} />
            <meshStandardMaterial color="#875d3b" roughness={0.8} />
          </mesh>
          {/* Wide Flat Oar Blade */}
          <mesh position={[side * 1.38, 0, 0]} rotation={[0.25, 0, Math.PI / 2]}>
            <boxGeometry args={[0.12, 0.36, 0.018]} />
            <meshStandardMaterial color="#a67549" roughness={0.8} />
          </mesh>
          {rowing && dip > 0.04 && (
            <mesh
              geometry={UNIT_SPHERE_8}
              position={[side * 1.35, -0.28, 0]}
              scale={0.12 * (dip * 3.4)}
            >
              <meshBasicMaterial color={night ? '#5e88b5' : '#e6f9ff'} transparent opacity={0.75} />
            </mesh>
          )}
        </group>
      ))}

      {rowing && <WakeTrail f={f} length={2.8} width={0.95} night={night} />}
    </group>
  );
};

// -------------------------------------------------------------
// 7B. TORCHLIT PERSIAN NIGHT BEACH CAMP SHORELINE (Shot 5 background!)
// -------------------------------------------------------------
const PersianNightCampShoreline: React.FC<{f: number}> = ({f}) => {
  const flame = 0.85 + Math.sin(f * 0.38) * 0.18;
  return (
    <group position={[0, -0.22, 0]}>
      {/* Moonlit Sandy Beach Shoreline ahead along z = -5.5..+0.8 */}
      <mesh position={[0, 0.04, -2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 5.2]} />
        <meshStandardMaterial color="#423d3c" roughness={0.95} />
      </mesh>
      {/* Gentle Shoreline Surf Rim */}
      <mesh position={[0, 0.03, 0.42]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 0.28]} />
        <meshBasicMaterial color="#3c5e85" transparent opacity={0.45} />
      </mesh>

      {/* Royal Crimson & Gold Persian Pavilion Tent on Shore (z = -2.2) */}
      <group position={[0, 0.05, -2.2]}>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[1.35, 1.55, 1.4, 8]} />
          <meshStandardMaterial color="#591528" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.85, 0]} castShadow>
          <coneGeometry args={[1.65, 1.05, 8]} />
          <meshStandardMaterial color="#751c36" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.42, 0]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial color="#e5ba42" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Warm Lantern Glow from Tent Entrance */}
        <mesh geometry={UNIT_SPHERE_8} position={[0, 0.65, 1.48]} scale={0.24 * flame}>
          <meshBasicMaterial color="#ffb03b" />
        </mesh>
      </group>

      {/* Row of Flickering Beach Torches & Campfires along Shoreline */}
      {[
        [-2.3, 0.05, -0.2],
        [-1.15, 0.05, -0.55],
        [1.15, 0.05, -0.55],
        [2.3, 0.05, -0.2],
      ].map(([tx, ty, tz], idx) => {
        const fl = 0.85 + Math.sin(f * 0.42 + idx * 1.7) * 0.2;
        return (
          <group key={idx} position={[tx, ty, tz]}>
            <mesh position={[0, 0.52, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.05, 1.04, 6]} />
              <meshStandardMaterial color="#3a2517" roughness={0.88} />
            </mesh>
            <mesh geometry={UNIT_CONE_6} position={[0, 1.14, 0]} scale={[0.16 * fl, 0.34 * fl, 0.16 * fl]}>
              <meshBasicMaterial color="#ff841f" />
            </mesh>
            <mesh geometry={UNIT_SPHERE_8} position={[0, 1.06, 0]} scale={0.11 * fl}>
              <meshBasicMaterial color="#ffd559" />
            </mesh>
          </group>
        );
      })}

      {/* Moored Persian War Galleys with Warm Lanterns along the Camp Bay */}
      <PersianWarGalley pos={[-2.6, 0, 1.1]} rot={[0, 0.38, 0]} scale={0.58} f={f} night />
      <PersianWarGalley pos={[2.6, 0, 0.9]} rot={[0, -0.42, 0]} scale={0.58} f={f} night />
      <PersianWarGalley pos={[1.5, 0, -4.6]} rot={[0, -0.2, 0]} scale={0.52} f={f} night />
    </group>
  );
};

// -------------------------------------------------------------
// 8. WARSHIP DECK STAGE (Clean woodwork, curved prow, shields, oars, mast, NO mannequin dummies!)
// -------------------------------------------------------------
const WarshipDeckStage: React.FC<{
  f?: number;
  persian?: boolean;
  night?: boolean;
  rowing?: boolean;
  showChartCrate?: boolean;
  heelZ?: number;
}> = ({
  f = 0,
  persian = false,
  night = false,
  rowing = true,
  showChartCrate = false,
  heelZ = 0,
}) => {
  const deckTex = useDeckPlankTex(persian);
  const hullCol = persian ? '#401423' : '#4a3220';
  const trimCol = persian ? '#d4a337' : '#b8832a';
  const shieldCol = persian ? '#d4a337' : '#c9902e';
  const sailCol = persian ? '#7a1f3d' : '#f4efe2';

  const ph = f * 0.28;
  const sweep = rowing ? Math.sin(ph) * 0.35 : 0;
  const dip = rowing ? Math.cos(ph) * 0.20 : 0;
  const rock = Math.sin(f * 0.08) * 0.008;

  return (
    <group position={[0, 0, 7.4]} rotation={[0, 0, heelZ + rock]}>
      {/* Central Keel Timber */}
      <mesh position={[0, -0.32, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.30, 0.22, 4.3]} />
        <meshStandardMaterial color="#24140b" roughness={0.9} />
      </mesh>

      {/* Curved Flared Bilge Strakes Under the Deck (smooth carvel hull under-structure) */}
      <mesh position={[0, -0.22, -0.05]} receiveShadow>
        <boxGeometry args={[1.72, 0.36, 4.1]} />
        <meshStandardMaterial color={hullCol} roughness={0.84} />
      </mesh>
      {/* Center Transom Bottom Closure */}
      <mesh position={[0, -0.22, 2.10]} receiveShadow>
        <boxGeometry args={[0.66, 0.36, 0.16]} />
        <meshStandardMaterial color={hullCol} roughness={0.84} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`stage-bilge-${side}`}>
          <mesh
            position={[side * 0.94, -0.18, 0]}
            rotation={[0, 0, -side * 0.44]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.12, 0.40, 4.2]} />
            <meshStandardMaterial color={hullCol} roughness={0.82} />
          </mesh>
          <mesh
            position={[side * 1.06, -0.05, 0]}
            rotation={[0, 0, -side * 0.16]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.10, 0.32, 4.2]} />
            <meshStandardMaterial color={hullCol} roughness={0.8} />
          </mesh>
          {/* Aft Curved Transom Under-Hull Floor (Smooth rounded closure) */}
          <mesh
            position={[side * 0.48, -0.22, 2.02]}
            rotation={[0, -side * 0.22, 0]}
            receiveShadow
          >
            <boxGeometry args={[0.54, 0.36, 0.16]} />
            <meshStandardMaterial color={hullCol} roughness={0.84} />
          </mesh>
          <mesh
            position={[side * 0.88, -0.22, 1.90]}
            rotation={[0, -side * 0.48, 0]}
            receiveShadow
          >
            <boxGeometry args={[0.48, 0.36, 0.16]} />
            <meshStandardMaterial color={hullCol} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Deck Floor & Planking */}
      <mesh position={[0, -0.005, 0]} receiveShadow>
        <boxGeometry args={[2.14, 0.01, 4.2]} />
        <meshStandardMaterial map={deckTex} color="#ffffff" roughness={0.82} />
      </mesh>

      {/* Dark Oak Deck Cross-Beams */}
      {[-1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8].map((rz, idx) => (
        <mesh key={idx} position={[0, 0.005, rz]} receiveShadow>
          <boxGeometry args={[2.12, 0.01, 0.05]} />
          <meshStandardMaterial color="#2b1b11" roughness={0.9} />
        </mesh>
      ))}

      {/* Sculpted Curved Wooden Warship Prow/Bow Rising Forward (world z = 5.2..5.6) */}
      <group position={[0, 0, -2.1]}>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={side}
            position={[side * 0.54, 0.06, -0.52]}
            rotation={[0, side * 0.48, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.20, 0.62, 1.35]} />
            <meshStandardMaterial color={hullCol} roughness={0.82} />
          </mesh>
        ))}
        <mesh position={[0, 0.08, -0.42]} rotation={[-0.10, 0, 0]} receiveShadow>
          <cylinderGeometry args={[0.08, 1.15, 0.06, 3]} />
          <meshStandardMaterial map={deckTex} color="#ffffff" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.72, -1.02]} rotation={[-0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 1.40, 0.26]} />
          <meshStandardMaterial color="#3b2618" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.42, -1.22]} rotation={[-0.18, 0, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.13, 0.48, 8]} />
          <meshStandardMaterial color={trimCol} metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Painted Ceramic Ophthalmoi (Eyes) on the Bow of WarshipDeckStage */}
        {([-1, 1] as const).map((s) => (
          <group key={`stage-eye-${s}`} position={[s * 0.46, 0.48, -0.65]} rotation={[0, s * 1.15, 0]}>
            <mesh>
              <circleGeometry args={[0.14, 16]} />
              <meshBasicMaterial color="#f8f4ea" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <circleGeometry args={[0.08, 14]} />
              <meshBasicMaterial color={persian ? '#68142e' : '#1d4068'} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[s * 0.015, 0.015, 0.01]}>
              <circleGeometry args={[0.035, 10]} />
              <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Prominently Visible Flanking Gunwales & Bolted Bronze Shields (at x = ±1.08 inside 9:16 frame!) */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 1.08, 0, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.10, 0.48, 4.2]} />
            <meshStandardMaterial color={hullCol} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.50, 0]}>
            <boxGeometry args={[0.14, 0.06, 4.25]} />
            <meshStandardMaterial color={trimCol} metalness={0.7} roughness={0.35} />
          </mesh>
          {/* Vertical Timber Upright Stanchions */}
          {[-1.6, -1.0, -0.4, 0.2, 0.8, 1.4].map((rz, i) => (
            <mesh key={i} position={[-side * 0.06, 0.22, rz]} castShadow>
              <boxGeometry args={[0.07, 0.44, 0.07]} />
              <meshStandardMaterial color="#362215" roughness={0.85} />
            </mesh>
          ))}
          {/* Polished Hoplite / Persian Bronze Shields lining the Gunwales */}
          {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((sz, i) => (
            <group key={i} position={[-side * 0.07, 0.35, sz]}>
              <mesh rotation={[0, side * Math.PI / 2, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.22, 0.042, 14]} />
                <meshStandardMaterial color={shieldCol} metalness={0.76} roughness={0.32} />
              </mesh>
              <mesh position={[-side * 0.026, 0, 0]} rotation={[0, side * Math.PI / 2, 0]}>
                <cylinderGeometry args={[0.06, 0.08, 0.026, 10]} />
                <meshStandardMaterial color={persian ? '#7a1f3d' : '#1d4b7a'} roughness={0.6} />
              </mesh>
            </group>
          ))}
          {/* Bronze Oarlock Sockets on Top of Gunwale Cap Rail */}
          {[-1.25, -0.65, 0.0].map((oz, idx) => (
            <mesh key={`lock-${idx}`} position={[0, 0.54, oz]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.038, 0.012, 6, 10, Math.PI * 1.4]} />
              <meshStandardMaterial color="#d49b38" metalness={0.8} roughness={0.28} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Crosswise Wooden Rowing Thwarts (Benches) where the Sailors Sit */}
      {rowing &&
        [-1, 1].map((side) => (
          <group key={`bench-${side}`} position={[side * 0.88, 0, -1.35]}>
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.42, 0.05, 0.26]} />
              <meshStandardMaterial color="#5c3c24" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.10, 0]}>
              <boxGeometry args={[0.08, 0.20, 0.20]} />
              <meshStandardMaterial color="#422916" roughness={0.88} />
            </mesh>
          </group>
        ))}

      {/* Sweeping Curved Horseshoe Stern Bulwark (Curved multi-segment arc with gold/bronze trim!) */}
      <group position={[0, 0, 2.05]}>
        {/* 1. Center Transom Plank */}
        <mesh position={[0, 0.22, 0.16]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.44, 0.10]} />
          <meshStandardMaterial color={hullCol} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.46, 0.16]}>
          <boxGeometry args={[0.70, 0.06, 0.14]} />
          <meshStandardMaterial color={trimCol} metalness={0.7} roughness={0.35} />
        </mesh>

        {/* 2. Quarter Transom Planks (Angled forward into horseshoe curve) */}
        {([-1, 1] as const).map((side) => (
          <group key={`transom-q-${side}`}>
            <mesh
              position={[side * 0.48, 0.22, 0.09]}
              rotation={[0, -side * 0.22, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.54, 0.44, 0.10]} />
              <meshStandardMaterial color={hullCol} roughness={0.82} />
            </mesh>
            <mesh position={[side * 0.48, 0.46, 0.09]} rotation={[0, -side * 0.22, 0]}>
              <boxGeometry args={[0.56, 0.06, 0.14]} />
              <meshStandardMaterial color={trimCol} metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* 3. Outer Quarter Wings (Angled forward to meet the gunwales) */}
        {([-1, 1] as const).map((side) => (
          <group key={`transom-w-${side}`}>
            <mesh
              position={[side * 0.88, 0.22, -0.06]}
              rotation={[0, -side * 0.48, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.48, 0.44, 0.10]} />
              <meshStandardMaterial color={hullCol} roughness={0.82} />
            </mesh>
            <mesh position={[side * 0.88, 0.46, -0.06]} rotation={[0, -side * 0.48, 0]}>
              <boxGeometry args={[0.50, 0.06, 0.14]} />
              <meshStandardMaterial color={trimCol} metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Carved Corner Finials at x = ±1.02 */}
        {[-1.02, 1.02].map((fx, i) => (
          <group key={i} position={[fx, 0.62, -0.06]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.045, 0.065, 0.32, 8]} />
              <meshStandardMaterial color={trimCol} metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh geometry={UNIT_SPHERE_8} position={[0, 0.18, 0]} scale={0.065}>
              <meshStandardMaterial color={trimCol} metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        ))}

        {/* Dual Massive Quarter Steering Oars (Pedalia) Jutting Aft into the Sea */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`deck-pedal-${side}`}
            position={[side * 0.82, 0.44, 0.08]}
            rotation={[0.38, side * 0.22, side * -0.35]}
          >
            {/* Oar Loom Shaft */}
            <mesh position={[0, -0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.038, 2.2, 8]} />
              <meshStandardMaterial color="#5c3c24" roughness={0.8} />
            </mesh>
            {/* Broad Carved Steering Blade */}
            <mesh position={[0, -1.35, 0]}>
              <boxGeometry args={[0.18, 0.72, 0.026]} />
              <meshStandardMaterial color="#7a4e2d" roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Coiled Mooring Ropes on Stern Deck */}
        {[-0.65, 0.65].map((sx, i) => (
          <mesh key={i} position={[sx, 0.035, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.13, 0.03, 6, 14]} />
            <meshStandardMaterial color="#b89358" roughness={0.92} />
          </mesh>
        ))}
      </group>

      {/* PHYSICAL WOODEN ROWING OARS IN THE ROWERS' HANDS (Passing through x=±0.92 to oarlock at x=±1.08) */}
      {rowing &&
        [-1, 1].map((side) => (
          <group
            key={`crew-oar-${side}`}
            position={[side * 1.08, 0.54, -1.35]}
            rotation={[0.16, side * sweep, side * (-0.36 + dip)]}
          >
            {/* Inboard Loom Handle Passing Directly Through Rower's Hands at x=±0.90 */}
            <mesh position={[-side * 0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.024, 0.028, 0.60, 8]} />
              <meshStandardMaterial color="#8a5a35" roughness={0.8} />
            </mesh>
            {/* Outboard Tapered Shaft Extending to the Sea */}
            <mesh position={[side * 0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.030, 1.55, 8]} />
              <meshStandardMaterial color="#8a5a35" roughness={0.8} />
            </mesh>
            {/* Broad Carved Oar Blade Dipping in Waves */}
            <mesh position={[side * 1.58, 0, 0]} rotation={[0.22, 0, Math.PI / 2]}>
              <boxGeometry args={[0.11, 0.38, 0.02]} />
              <meshStandardMaterial color="#a67245" roughness={0.8} />
            </mesh>
          </group>
        ))}

      {/* Additional Secondary Oar Pairs Along the Hull */}
      {[-0.65, 0.0].map((oz, idx) => (
        <React.Fragment key={`oar-pair-${idx}`}>
          {([-1, 1] as const).map((side) => (
            <group
              key={side}
              position={[side * 1.08, 0.54, oz]}
              rotation={[0.16, side * sweep, side * (-0.36 + dip)]}
            >
              <mesh position={[-side * 0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.022, 0.026, 0.52, 6]} />
                <meshStandardMaterial color="#875d3b" roughness={0.8} />
              </mesh>
              <mesh position={[side * 0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.020, 0.028, 1.55, 6]} />
                <meshStandardMaterial color="#875d3b" roughness={0.8} />
              </mesh>
              <mesh position={[side * 1.56, 0, 0]} rotation={[0.22, 0, Math.PI / 2]}>
                <boxGeometry args={[0.10, 0.36, 0.018]} />
                <meshStandardMaterial color="#9c6c45" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* Tall Wooden Mast, Rigging Lines & Overhead Sail Edge */}
      <group position={[0.04, 0, -2.05]}>
        <mesh position={[0, 2.25, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.11, 4.5, 10]} />
          <meshStandardMaterial color="#523924" roughness={0.76} />
        </mesh>
        <mesh position={[0, 3.65, 0.06]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 3.8, 8]} />
          <meshStandardMaterial color="#523924" roughness={0.76} />
        </mesh>
        <mesh position={[0, 2.88, 0.10]} rotation={[0.12, 0, 0]} castShadow>
          <planeGeometry args={[3.4, 1.55]} />
          <meshStandardMaterial color={sailCol} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 2.38, 0.12]} rotation={[0.12, 0, 0]}>
          <planeGeometry args={[3.3, 0.36]} />
          <meshBasicMaterial color={persian ? '#e5ba42' : '#1d4b7a'} side={THREE.DoubleSide} />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.72, 1.9, 0.42]} rotation={[0.24, 0, side * 0.40]}>
            <cylinderGeometry args={[0.012, 0.012, 3.6, 5]} />
            <meshStandardMaterial color="#a68452" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Coiled Hemp Rope, Water Barrel & Cleats on Deck */}
      <group position={[-1.26, 0, -1.42]}>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.15, 0.034, 7, 16]} />
          <meshStandardMaterial color="#b89358" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.10, 0.03, 7, 14]} />
          <meshStandardMaterial color="#c49f64" roughness={0.92} />
        </mesh>
      </group>
      <group position={[1.28, 0, -1.35]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.13, 0.44, 10]} />
          <meshStandardMaterial color="#6e4a2b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.04, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.028, 6, 14]} />
          <meshStandardMaterial color="#b89358" roughness={0.92} />
        </mesh>
      </group>

      {/* Optional Deck Chart Crate (Shot 3 War Council on Ships!) */}
      {showChartCrate && (
        <group position={[0.0, 0, -1.25]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 0.44, 0.54]} />
            <meshStandardMaterial color="#4f341f" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.82, 0.02, 0.40]} />
            <meshStandardMaterial color="#e6ce9e" roughness={0.88} />
          </mesh>
          {[-0.18, 0, 0.18].map((mx, i) => (
            <mesh key={i} position={[mx, 0.49, i % 2 === 0 ? 0.05 : -0.05]}>
              <coneGeometry args={[0.03, 0.07, 4]} />
              <meshStandardMaterial color={i < 2 ? '#244569' : '#872336'} />
            </mesh>
          ))}
        </group>
      )}

      {/* Water Waves Visibly Lapping Right Beside the Hull */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * (1.72 + Math.sin(f * 0.14 + side) * 0.05), -0.19, -0.3]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.28, 4.6]} />
          <meshBasicMaterial color={night ? '#46698c' : '#d6f5ff'} transparent opacity={night ? 0.45 : 0.72} />
        </mesh>
      ))}

      {night &&
        [-1.52, 1.52].map((lx, idx) => (
          <group key={idx} position={[lx, 0.58, -0.9]}>
            <mesh>
              <boxGeometry args={[0.13, 0.17, 0.13]} />
              <meshStandardMaterial color="#7a552b" metalness={0.7} />
            </mesh>
            <mesh geometry={UNIT_SPHERE_8} scale={0.065}>
              <meshBasicMaterial color="#ffc44d" />
            </mesh>
          </group>
        ))}
    </group>
  );
};

// -------------------------------------------------------------
// 9. TWILIGHT COVE JETTY (Shot 4) & PERSIAN CAMP SHORE (Shot 6)
// -------------------------------------------------------------
const TwilightCoveJetty: React.FC<{f: number}> = ({f}) => {
  const deckTex = useDeckPlankTex(false);
  const stoneTex = useStoneTex();
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.14, 7.25]} receiveShadow>
        <boxGeometry args={[5.8, 0.28, 4.3]} />
        <meshStandardMaterial map={deckTex} color="#cbb699" roughness={0.85} />
      </mesh>
      {[-1.3, 1.3].map((bx, i) => (
        <mesh key={i} position={[bx, 0.16, 5.45]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.34, 8]} />
          <meshStandardMaterial map={stoneTex} color="#a69780" roughness={0.88} />
        </mesh>
      ))}
      <group position={[-1.3, 0, 5.8]}>
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 1.36, 7]} />
          <meshStandardMaterial color="#4a311c" roughness={0.85} />
        </mesh>
        <mesh geometry={UNIT_SPHERE_8} position={[0.12, 1.24, 0]} scale={0.075 * (0.9 + Math.sin(f * 0.35) * 0.1)}>
          <meshBasicMaterial color="#ffb845" />
        </mesh>
      </group>
      <group position={[0.0, 0, 6.15]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.44, 0.55]} />
          <meshStandardMaterial color="#472f1b" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.8, 0.02, 0.4]} />
          <meshStandardMaterial color="#d4b37f" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

const PersianCampShore: React.FC<{f: number}> = ({f}) => {
  const stoneTex = useStoneTex();
  const flameScale = 0.85 + Math.sin(f * 0.4) * 0.15;
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.15, 7.25]} receiveShadow>
        <boxGeometry args={[7.0, 0.30, 4.4]} />
        <meshStandardMaterial map={stoneTex} color="#968166" roughness={0.92} />
      </mesh>
      <mesh position={[Math.sin(f * 0.09) * 0.2, -0.20, 4.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.8, 0.25]} />
        <meshBasicMaterial color="#43658a" transparent opacity={0.45} />
      </mesh>
      <group position={[-1.32, 0, 6.15]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.84, 8]} />
          <meshStandardMaterial color="#8a5c28" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.87, 0]}>
          <cylinderGeometry args={[0.22, 0.14, 0.1, 10]} />
          <meshStandardMaterial color="#a67232" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh geometry={UNIT_SPHERE_8} position={[0, 0.96, 0]} scale={0.13 * flameScale}>
          <meshBasicMaterial color="#ff8c29" />
        </mesh>
      </group>
      <group position={[1.38, 0, 6.15]}>
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 2.6, 8]} />
          <meshStandardMaterial color="#4a311c" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.1, 0.04]}>
          <planeGeometry args={[0.75, 1.0]} />
          <meshStandardMaterial color="#7a1f3d" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

// -------------------------------------------------------------
// 10. RAMMING STRIKE SPLINTERS, FLYING SHIELDS & WATER SPLASH RINGS (Shot 13)
//     (Zero dummy humanoid shapes — real Characters are staged in stage.ts!)
// -------------------------------------------------------------
const RammingImpactEffects: React.FC<{f: number; impactFrame: number}> = ({f, impactFrame}) => {
  if (f < impactFrame) return null;
  const t = (f - impactFrame) / 30;

  const planks = [
    {x0: 0.4, vx: -1.4, vy: 3.8, vz: 1.2, w: 0.55},
    {x0: 0.6, vx: 0.9, vy: 4.3, vz: 1.6, w: 0.65},
    {x0: 0.5, vx: -0.6, vy: 4.6, vz: 2.0, w: 0.48},
    {x0: 0.8, vx: 1.8, vy: 3.4, vz: 0.8, w: 0.60},
    {x0: 0.3, vx: -1.9, vy: 3.1, vz: 1.5, w: 0.52},
    {x0: 0.7, vx: 0.3, vy: 4.1, vz: -0.9, w: 0.58},
    {x0: 0.5, vx: -1.1, vy: 3.5, vz: 2.3, w: 0.45},
    {x0: 0.9, vx: 1.4, vy: 3.9, vz: 1.9, w: 0.50},
  ];

  // Splash rings placed under the real swimming Characters from stage.ts (z = 3.3..3.7)
  const swimSplashPts: [number, number][] = [
    [0.35, 3.4],
    [-0.45, 3.3],
    [1.05, 3.7],
  ];

  const seaY = -0.22;
  const g = 9.2;

  return (
    <group>
      {/* Huge White Splash Geyser Eruption at Impact Point */}
      {t < 1.35 && (
        <group position={[0.55, -0.15, 1.85]}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((gi) => {
            const angle = (gi / 8) * Math.PI * 2;
            const spread = t * 1.45;
            const gy = Math.max(0, 3.2 * t - 2.6 * t * t);
            const fade = cl(1 - t / 1.35, 0, 1);
            return (
              <mesh
                key={gi}
                geometry={UNIT_SPHERE_8}
                position={[Math.cos(angle) * spread * 0.6, gy, Math.sin(angle) * spread * 0.6]}
                scale={(0.22 + (gi % 3) * 0.08) * fade}
              >
                <meshBasicMaterial color="#eefbff" transparent opacity={0.85 * fade} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Splintering Wooden Planks & Flying Bronze Shields */}
      {planks.map((pl, idx) => {
        const yRaw = 0.45 + pl.vy * t - 0.5 * g * t * t;
        const landed = yRaw <= seaY + 0.04;
        const y = landed ? seaY + 0.04 + Math.sin(f * 0.1 + idx) * 0.025 : yRaw;
        const px =
          pl.x0 +
          pl.vx *
            (landed
              ? Math.sqrt(((0.45 + (pl.vy * pl.vy) / (2 * g) - seaY) * 2) / g) * 0.7
              : t);
        const pz = 1.85 + pl.vz * Math.min(t, 1.0);
        return (
          <group
            key={`plank-${idx}`}
            position={[px, y, pz]}
            rotation={landed ? [0.05, idx * 1.1, 0.04] : [t * 7 + idx, t * 5, t * 6]}
          >
            {idx % 3 === 0 ? (
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.20, 0.20, 0.04, 10]} />
                <meshStandardMaterial color="#d49c35" metalness={0.75} roughness={0.32} />
              </mesh>
            ) : (
              <mesh castShadow>
                <boxGeometry args={[pl.w, 0.05, 0.12]} />
                <meshStandardMaterial color="#593520" roughness={0.86} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Expanding White Water Splash Rings Around Swimming Characters */}
      {swimSplashPts.map(([sx, sz], idx) => {
        const phase = ((t + idx * 0.35) % 1.1) / 1.1;
        return (
          <mesh
            key={`ring-${idx}`}
            geometry={UNIT_RING_16}
            position={[sx, seaY + 0.03, sz]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={0.22 + phase * 0.58}
          >
            <meshBasicMaterial
              color="#eefbff"
              transparent
              opacity={(1 - phase) * 0.82}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};

// -------------------------------------------------------------
// 11. SUNLIT COASTAL CLIFF OVERLOOK & GLOSSY EMERALD BOTTLE (Shots 16 & 17)
// -------------------------------------------------------------
const CoastalCliffOverlook: React.FC<{showXerxesSeat?: boolean}> = ({showXerxesSeat = false}) => {
  const stoneTex = useStoneTex();
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.18, 7.25]} receiveShadow>
        <boxGeometry args={[5.8, 0.36, 4.3]} />
        <meshStandardMaterial map={stoneTex} color="#e0d5c1" roughness={0.76} />
      </mesh>
      <mesh position={[0, -1.95, 6.2]} receiveShadow>
        <cylinderGeometry args={[3.6, 5.6, 3.5, 8]} />
        <meshStandardMaterial color="#968166" roughness={0.9} />
      </mesh>
      {[-1.55, 1.55].map((px, i) => (
        <group key={i} position={[px, 0, 5.45]}>
          <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.32, 0.24]} />
            <meshStandardMaterial map={stoneTex} color="#d6cab4" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.24, 0.16]} rotation={[-0.25, 0, 0]} castShadow>
            <cylinderGeometry args={[0.23, 0.23, 0.04, 14]} />
            <meshStandardMaterial color="#cf9736" metalness={0.75} roughness={0.32} />
          </mesh>
        </group>
      ))}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 2.2, -0.05, 5.5]}>
          <mesh geometry={UNIT_CONE_6} position={[0, 0.85, 0]} scale={[0.32, 1.25, 0.32]} castShadow>
            <meshStandardMaterial color="#2e5430" roughness={0.88} />
          </mesh>
          <mesh geometry={UNIT_SPHERE_8} position={[-side * 0.28, 0.22, 0.15]} scale={[0.32, 0.24, 0.32]}>
            <meshStandardMaterial color="#446b3e" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* Carved Coastal Stone Bench under Seated Defeated Xerxes in Shot 17 */}
      {showXerxesSeat && (
        <mesh position={[0.55, 0.23, 7.36]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.46, 0.48]} />
          <meshStandardMaterial map={stoneTex} color="#c2b49b" roughness={0.82} />
        </mesh>
      )}
    </group>
  );
};

export const BottleFunnelLandscape: React.FC<{f?: number; seaY?: number}> = ({
  f = 0,
  seaY = -3.4,
}) => {
  // 12 tiny Persian ships hilariously wedged inside the bottle belly & bottleneck!
  const trappedFleet: {p: [number, number, number]; r: [number, number, number]; sc?: number}[] = [
    {p: [-0.85, 0.06, -0.3], r: [0.06, 0.35, 0.22]},
    {p: [0.85, 0.06, -0.2], r: [-0.08, -0.42, -0.26]},
    {p: [0.0, 0.06, 0.2], r: [0.04, 0.16, -0.18]},
    {p: [-1.25, 0.06, -1.1], r: [0.1, 0.52, 0.28]},
    {p: [1.22, 0.06, -1.0], r: [-0.1, -0.48, -0.24]},
    {p: [-0.42, 0.06, -0.9], r: [0.05, -0.22, 0.18]},
    {p: [0.45, 0.06, -0.9], r: [-0.06, 0.26, -0.16]},
    {p: [-0.95, 0.06, -1.8], r: [0.08, 0.32, 0.16]},
    {p: [0.95, 0.06, -1.7], r: [-0.07, -0.28, -0.20]},
    {p: [0.0, 0.06, -1.5], r: [0.03, 0.12, 0.14]},
    // Two wedged right up inside the bottleneck!
    {p: [-0.25, 1.35, 0.1], r: [0.42, 0.28, 0.35], sc: 0.26},
    {p: [0.28, 1.85, -0.05], r: [-0.36, -0.24, -0.32], sc: 0.26},
  ];

  const bob = Math.sin(f * 0.07) * 0.04;

  return (
    <group position={[0, seaY, -3.5]}>
      {/* Bright Sunlit Limestone Strait Cliffs Framing the Bay */}
      <SalamisStraitCliffs narrowX={4.5} funnel seaY={-0.1} />

      {/* 12 Tiny Persian Ships Wedged Inside the Glossy Green Bottle */}
      <group position={[0, 0.05 + bob, 0.55]}>
        {trappedFleet.map((s, idx) => (
          <PersianWarGalley
            key={idx}
            pos={s.p}
            rot={s.r}
            scale={s.sc ?? 0.30}
            f={f}
            jammed
          />
        ))}
      </group>

      {/* Nimble Greek Triremes Casually Guarding the Bottle Neck */}
      <GreekTrireme pos={[-1.45, 0.06, 2.75]} rot={[0, 0.42, 0]} scale={0.34} f={f} rowing />
      <GreekTrireme pos={[1.45, 0.06, 2.85]} rot={[0, -0.42, 0]} scale={0.34} f={f} rowing />
      <GreekTrireme pos={[0.0, 0.06, 3.35]} rot={[0, 0.05, 0]} scale={0.35} f={f} rowing />

      {/* CRISP, GLOSSY STYLIZED GIANT GREEN GLASS WINE BOTTLE (No murky wireframes!) */}
      <group position={[0, bob, 0]} scale={1.18}>
        {/* Smooth Glossy Emerald Glass Belly */}
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[2.18, 2.26, 2.3, 28, 1, true]} />
          <meshStandardMaterial
            color="#1ea874"
            roughness={0.12}
            metalness={0.18}
            transparent
            opacity={0.38}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Rounded Emerald Glass Shoulder */}
        <mesh position={[0, 2.72, 0]}>
          <cylinderGeometry args={[0.78, 2.18, 0.88, 28, 1, true]} />
          <meshStandardMaterial
            color="#24bf84"
            roughness={0.10}
            metalness={0.18}
            transparent
            opacity={0.44}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Tall Glossy Bottle Neck */}
        <mesh position={[0, 3.82, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 1.35, 24, 1, true]} />
          <meshStandardMaterial
            color="#26cf8f"
            roughness={0.10}
            metalness={0.20}
            transparent
            opacity={0.48}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Bold Dark Emerald Glass Rim Collar & Cork Lip */}
        <mesh position={[0, 4.50, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.82, 0.085, 10, 28]} />
          <meshStandardMaterial color="#0e593e" roughness={0.18} metalness={0.25} />
        </mesh>
        <mesh position={[0, 4.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.84, 0.04, 8, 28]} />
          <meshStandardMaterial color="#b58952" roughness={0.85} />
        </mesh>

        {/* Bold Bright Glass Specular Highlight Streaks (Cartoon Glass Sheen!) */}
        <mesh position={[-1.42, 1.18, 1.58]} rotation={[0, -0.58, 0]}>
          <planeGeometry args={[0.24, 1.95]} />
          <meshBasicMaterial color="#e8fff5" transparent opacity={0.78} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-1.08, 2.74, 1.18]} rotation={[-0.95, -0.52, 0]}>
          <planeGeometry args={[0.18, 0.82]} />
          <meshBasicMaterial color="#e8fff5" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.48, 3.84, 0.62]} rotation={[0, -0.52, 0]}>
          <planeGeometry args={[0.14, 1.15]} />
          <meshBasicMaterial color="#e8fff5" transparent opacity={0.82} side={THREE.DoubleSide} />
        </mesh>
        {/* Secondary Rim Sheen on Right Edge */}
        <mesh position={[1.65, 1.18, 1.32]} rotation={[0, 0.68, 0]}>
          <planeGeometry args={[0.12, 1.85]} />
          <meshBasicMaterial color="#9ff5d4" transparent opacity={0.48} side={THREE.DoubleSide} />
        </mesh>

        {/* Crisp Emerald Base Waterline Splash Ring */}
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.28, 0.06, 8, 32]} />
          <meshBasicMaterial color="#cff7ff" transparent opacity={0.82} />
        </mesh>
      </group>
    </group>
  );
};

// -------------------------------------------------------------
// HAND-ANCHORED LETTER HELPER (Zero floating: tracks character FK hand)
// -------------------------------------------------------------
function handPosFor(
  st: Stage,
  who: string | string[],
  hand: 'handL' | 'handR',
  f: number,
  cam: THREE.Vector3,
  vel: (THREE.Vector3 | null)[],
): THREE.Vector3 | null {
  const candidates = Array.isArray(who) ? who : [who];
  const idx = st.people.findIndex((p) => candidates.includes(p.who as string));
  if (idx < 0) return null;
  const q = charPts(st.people[idx], f, cam, vel[idx]);
  const pt = q[hand].clone();
  const toCam = cam.clone().sub(pt).setY(0);
  if (toCam.lengthSq() > 1e-6) toCam.normalize();
  pt.addScaledVector(toCam, 0.045);
  return pt;
}

const NAMES_THEMISTOCLES = ['themistocles', 'youngman'];
const NAMES_XERXES = ['xerxes', 'banker'];
const NAMES_SICINNUS = ['sicinnus', 'paperboy'];

// -------------------------------------------------------------
// MAIN SET DISPATCHER (Uses SHOT_START from timeline.ts — never hardcoded!)
// -------------------------------------------------------------
export const SetBefore: React.FC<P> = ({d, f, st, cam, vel, tod}) => {
  void d;
  void tod;

  // Mood & Global Character Light Tint per Shot
  const isIndoor = f >= S.king_laughs && f < S.night_blockade;
  const isNight =
    (f >= S.messenger && f < S.king_laughs) ||
    (f >= S.night_blockade && f < S.mountain_throne);
  const isDawn =
    (f >= S.mountain_throne && f < S.greek_advance) ||
    (f >= S.king_despair && f < S.never_panicking);

  const skyMood: SkyMood = isNight ? 'night' : isDawn ? 'dawn' : 'day';
  const charTintHex = isIndoor
    ? '#ffe6c4'
    : isNight
      ? '#b9cff2'
      : isDawn
        ? '#fff1db'
        : '#ffffff';
  setCharTint(useMemo(() => new THREE.Color(charTintHex), [charTintHex]));

  // Hand-anchored letter coordinates for Shots 1, 4, 5, 6
  let shot1Letter: {pos: [number, number, number]; rot: [number, number, number]} | null = null;
  if (f < S.persia_fleet) {
    const hT = handPosFor(st, NAMES_THEMISTOCLES, 'handR', f, cam, vel);
    const hX = handPosFor(st, NAMES_XERXES, 'handL', f, cam, vel);
    if (hT && hX) {
      const handoff = interpolate(f, [S.hook + 48, S.hook + 60], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      const lp = hT.clone().lerp(hX, handoff);
      const lift = cl((lp.y - 0.38) / 0.20, 0, 1);
      const tiltZ = interpolate(lift, [0, 1], [handoff > 0.5 ? -1.18 : 1.18, 0.14]);
      shot1Letter = {pos: [lp.x, lp.y, lp.z], rot: [0.12, -0.15, tiltZ]};
    }
  }

  let shot4Letter: {pos: [number, number, number]; rot: [number, number, number]} | null = null;
  if (f >= S.messenger && f < S.panicking) {
    const hT = handPosFor(st, NAMES_THEMISTOCLES, 'handR', f, cam, vel);
    const hS = handPosFor(st, NAMES_SICINNUS, 'handR', f, cam, vel);
    if (hT && hS) {
      const handoff = interpolate(f, [S.messenger + 64, S.messenger + 76], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      const lp = hT.clone().lerp(hS, handoff);
      lp.x -= 0.14 * handoff;
      lp.y -= 0.03 * handoff;
      shot4Letter = {pos: [lp.x, lp.y, lp.z], rot: [0.15, -0.1, 0.42]};
    }
  }

  let shot5Letter: {pos: [number, number, number]; rot: [number, number, number]} | null = null;
  if (f >= S.panicking && f < S.block_exits) {
    const hS = handPosFor(st, NAMES_SICINNUS, 'handR', f, cam, vel);
    if (hS) {
      const lift = cl((hS.y - 0.30) / 0.15, 0, 1);
      const tiltZ = interpolate(lift, [0, 1], [1.15, 0.36]);
      shot5Letter = {pos: [hS.x - 0.13, hS.y + 0.01, hS.z], rot: [0.15, -0.1, tiltZ]};
    }
  }

  let shot6Letter: {pos: [number, number, number]; rot: [number, number, number]} | null = null;
  if (f >= S.block_exits && f < S.king_laughs) {
    const hS = handPosFor(st, NAMES_SICINNUS, 'handR', f, cam, vel);
    if (hS) {
      const lift = cl((hS.y - 0.32) / 0.18, 0, 1);
      const tiltZ = interpolate(lift, [0, 1], [1.15, 0.15]);
      shot6Letter = {pos: [hS.x, hS.y, hS.z], rot: [0.1, 0.25, tiltZ]};
    }
  }

  // Shot 5: Sicinnus StealthRowboat glides forward matching stage.ts (z: 7.12 -> 7.66)
  const s5Dur = S.block_exits - S.panicking;
  const s5Glide =
    f >= S.panicking && f < S.block_exits
      ? interpolate(f, [S.panicking, S.panicking + s5Dur], [7.12, 7.66], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 7.4;
  const s5Scroll =
    f >= S.panicking && f < S.block_exits
      ? interpolate(f, [S.panicking, S.block_exits], [0, -4.5])
      : 0;

  // Shot 8: 10 moonlit Persian galleys gliding forward +3.6m
  const s8Slide =
    f >= S.night_blockade && f < S.mountain_throne
      ? interpolate(f, [S.night_blockade, S.mountain_throne], [0, 3.6], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Shot 11: Wedge of 7 Greek Triremes surging forward +3.8m
  const s11Surge =
    f >= S.greek_advance && f < S.traffic_jam
      ? interpolate(f, [S.greek_advance, S.traffic_jam], [0, 3.8], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Shot 12: Rear Persian ships physically push forward crashing into jammed front ships
  const s12Push =
    f >= S.traffic_jam && f < S.ramming_strike
      ? interpolate(f, [S.traffic_jam, S.ramming_strike], [0, 2.2], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const s12Impact = cl((f - (S.traffic_jam + 77)) / 18, 0, 1);

  // Shot 13: Nimble Greek Trireme accelerates and rams Persian galley side at S.ramming_strike + 56
  const ramFrame = S.ramming_strike + 56;
  const s13RamT = interpolate(f, [S.ramming_strike, ramFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const s13Recoil =
    f > ramFrame
      ? interpolate(f, [ramFrame, ramFrame + 35], [0, -0.22], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : 0;
  const s13GreekX = interpolate(s13RamT, [0, 1], [-3.1, -0.22]) + s13Recoil * 0.8;
  const s13GreekZ = interpolate(s13RamT, [0, 1], [0.25, 1.65]) + s13Recoil * 0.55;
  const s13Heel =
    f >= ramFrame
      ? interpolate(f, [ramFrame, ramFrame + 14], [0, 0.42], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.2)),
        }) +
        Math.sin((f - ramFrame) * 0.45) * 0.04 * Math.exp(-(f - ramFrame) * 0.06)
      : 0;

  return (
    <>
      {/* Global Sky Dome, Clouds, Sun/Moon & 3-Point Lighting Rig */}
      <SkyAndLighting f={f} mood={skyMood} indoor={isIndoor} />

      {/* Shot 1: Hook (0..persia_fleet) - Royal Flagship Trireme with Prow, Sail & Shields */}
      {f < S.persia_fleet && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <WarshipDeckStage f={f} rowing={false} />
          <PersianWarGalley pos={[2.8, -0.22, 1.4]} rot={[0, -0.45, 0]} scale={0.70} f={f} rowing={false} />
          {shot1Letter && (
            <SecretLetter pos={shot1Letter.pos} rot={shot1Letter.rot} scale={0.82} f={f} />
          )}
        </>
      )}

      {/* Shot 2: Persia's Navy Far Bigger */}
      {f >= S.persia_fleet && f < S.council_panic && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <WarshipDeckStage f={f} persian rowing />
          <PersianWarGalley pos={[-2.2, -0.22, 1.8]} rot={[0, 0.22, 0]} scale={0.68} f={f} rowing speed={1} />
          <PersianWarGalley pos={[2.2, -0.22, 1.2]} rot={[0, -0.22, 0]} scale={0.68} f={f} rowing speed={1} />
          <PersianWarGalley pos={[0.0, -0.22, -2.5]} rot={[0, 0.05, 0]} scale={0.58} f={f} rowing speed={1} />
          <PersianWarGalley pos={[-3.4, -0.22, -5.5]} rot={[0, 0.2, 0]} scale={0.52} f={f} rowing speed={1} />
          <PersianWarGalley pos={[3.4, -0.22, -6.0]} rot={[0, -0.2, 0]} scale={0.52} f={f} rowing speed={1} />
          <PersianWarGalley pos={[-1.4, -0.22, -9.5]} rot={[0, 0.1, 0]} scale={0.44} f={f} rowing speed={1} />
          <PersianWarGalley pos={[1.6, -0.22, -10.5]} rot={[0, -0.1, 0]} scale={0.44} f={f} rowing speed={1} />
          <PersianWarGalley pos={[0.0, -0.22, -14.0]} rot={[0, 0, 0]} scale={0.38} f={f} rowing speed={1} />
        </>
      )}

      {/* Shot 3: Council Panic on Ships in Narrow Strait */}
      {f >= S.council_panic && f < S.messenger && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <SalamisStraitCliffs narrowX={4.5} seaY={-0.25} />
          <WarshipDeckStage f={f} rowing={false} showChartCrate />
          <GreekTrireme pos={[-2.1, -0.22, 2.2]} rot={[0, 0.18, 0]} scale={0.68} f={f} rowing={false} />
          <GreekTrireme pos={[2.1, -0.22, 2.1]} rot={[0, -0.18, 0]} scale={0.68} f={f} rowing={false} />
          <GreekTrireme pos={[-0.75, -0.22, -0.6]} rot={[0, 0.08, 0]} scale={0.64} f={f} rowing={false} />
          <GreekTrireme pos={[0.85, -0.22, -0.8]} rot={[0, -0.1, 0]} scale={0.64} f={f} rowing={false} />
          <GreekTrireme pos={[-2.35, -0.22, -3.2]} rot={[0, 0.12, 0]} scale={0.58} f={f} rowing={false} />
          <GreekTrireme pos={[2.35, -0.22, -3.4]} rot={[0, -0.12, 0]} scale={0.58} f={f} rowing={false} />
          <GreekTrireme pos={[-0.85, -0.22, -5.6]} rot={[0, 0.05, 0]} scale={0.52} f={f} rowing={false} />
          <GreekTrireme pos={[0.95, -0.22, -5.8]} rot={[0, -0.05, 0]} scale={0.52} f={f} rowing={false} />
        </>
      )}

      {/* Shot 4: Messenger - Twilight Cove Jetty with moored StealthRowboat */}
      {f >= S.messenger && f < S.panicking && (
        <>
          <MediterraneanSea f={f} night y={-0.24} />
          <TwilightCoveJetty f={f} />
          <StealthRowboat f={f} pos={[0.25, -0.14, 2.75]} rot={[0, 0.45, 0]} rowing={false} night />
          <GreekTrireme pos={[-2.4, -0.22, 1.2]} rot={[0, 0.4, 0]} scale={0.65} f={f} rowing={false} />
          {shot4Letter && (
            <SecretLetter pos={shot4Letter.pos} rot={shot4Letter.rot} scale={0.70} f={f} />
          )}
        </>
      )}

      {/* Shot 5: Panicking - Sicinnus rows sleek Greek skiff toward torchlit Persian camp */}
      {f >= S.panicking && f < S.block_exits && (
        <>
          <MediterraneanSea f={f} night y={-0.22} scrollZ={s5Scroll} />
          <PersianNightCampShoreline f={f} />
          <StealthRowboat f={f} pos={[0, 0, s5Glide]} rot={[0, 0.18, 0]} rowing night />
          {shot5Letter && (
            <SecretLetter pos={shot5Letter.pos} rot={shot5Letter.rot} scale={0.68} f={f} />
          )}
        </>
      )}

      {/* Shot 6: Block Exits - Persian night camp shore */}
      {f >= S.block_exits && f < S.king_laughs && (
        <>
          <MediterraneanSea f={f} night y={-0.24} />
          <PersianCampShore f={f} />
          <PersianWarGalley pos={[2.45, -0.22, 2.9]} rot={[0, -0.48, 0]} scale={0.74} f={f} night />
          <PersianWarGalley pos={[-2.75, -0.22, 0.8]} rot={[0, 0.35, 0]} scale={0.65} f={f} night />
          {shot6Letter && (
            <SecretLetter pos={shot6Letter.pos} rot={shot6Letter.rot} scale={0.78} f={f} />
          )}
        </>
      )}

      {/* Shot 7: King Laughs - Royal pavilion + SecretLetter unrolling on lectern */}
      {f >= S.king_laughs && f < S.night_blockade && (
        <>
          <MountAigaleoThrone f={f} indoor />
          <RoyalScrollLectern pos={[0.0, 0.0, 7.465]} />
          <SecretLetter
            pos={[0.0, 0.56, 7.47]}
            rot={[-0.04, 0, 0]}
            scale={0.92}
            f={f}
            unrollStart={S.king_laughs + 6}
            unrollEnd={S.king_laughs + 50}
          />
        </>
      )}

      {/* Shot 8: Night Blockade - 10 moonlit Persian galleys gliding forward between dark cliffs */}
      {f >= S.night_blockade && f < S.mountain_throne && (
        <>
          <MediterraneanSea f={f} night y={-0.22} />
          <SalamisStraitCliffs narrowX={4.7} night seaY={-0.25} />
          <WarshipDeckStage f={f} persian night rowing />
          {[
            {x: -2.0, z: -1.4, r: 0.14, sc: 0.68},
            {x: 2.0, z: -1.6, r: -0.14, sc: 0.68},
            {x: -0.65, z: -3.6, r: 0.08, sc: 0.64},
            {x: 0.75, z: -3.8, r: -0.08, sc: 0.64},
            {x: -2.7, z: -5.8, r: 0.18, sc: 0.60},
            {x: 2.7, z: -6.0, r: -0.18, sc: 0.60},
            {x: -1.1, z: -8.2, r: 0.06, sc: 0.55},
            {x: 1.2, z: -8.5, r: -0.06, sc: 0.55},
            {x: -2.4, z: -10.8, r: 0.12, sc: 0.50},
            {x: 2.4, z: -11.0, r: -0.12, sc: 0.50},
          ].map((g, idx) => (
            <PersianWarGalley
              key={idx}
              pos={[g.x, -0.22, g.z + s8Slide]}
              rot={[0, g.r, 0]}
              scale={g.sc}
              f={f}
              rowing
              speed={1.2}
              night
              phaseOffset={idx * 0.4}
            />
          ))}
        </>
      )}

      {/* Shot 9: Mountain Throne - Towering Mount Aigaleo, seated throne at z=7.05, sea at y=-5.8 */}
      {f >= S.mountain_throne && f < S.scribes && (
        <>
          <MountAigaleoThrone f={f} showScribes={false} />
          <MediterraneanSea f={f} y={-5.8} />
        </>
      )}

      {/* Shot 10: Scribes - Mount Aigaleo overlook + scribes table & very long scroll */}
      {f >= S.scribes && f < S.greek_advance && (
        <>
          <MountAigaleoThrone f={f} showScribes />
          <MediterraneanSea f={f} y={-5.8} />
        </>
      )}

      {/* Shot 11: Greek Advance - Wedge of 7 Greek Triremes surging forward at dawn */}
      {f >= S.greek_advance && f < S.traffic_jam && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <WarshipDeckStage f={f} rowing />
          {[
            {x: 0.0, z: -2.8, r: 0.0, sc: 0.72},
            {x: -1.65, z: -4.8, r: 0.08, sc: 0.68},
            {x: 1.65, z: -4.8, r: -0.08, sc: 0.68},
            {x: -2.95, z: -7.2, r: 0.12, sc: 0.62},
            {x: 2.95, z: -7.2, r: -0.12, sc: 0.62},
            {x: -1.25, z: -9.5, r: 0.05, sc: 0.56},
            {x: 1.25, z: -9.5, r: -0.05, sc: 0.56},
          ].map((t, idx) => (
            <GreekTrireme
              key={idx}
              pos={[t.x, -0.22, t.z + s11Surge]}
              rot={[0, t.r, 0]}
              scale={t.sc}
              f={f}
              rowing
              speed={1.5}
              phaseOffset={idx * 0.3}
            />
          ))}
        </>
      )}

      {/* Shot 12: Traffic Jam - Narrow V-canyon + 14 Persian galleys crashing wall-to-wall */}
      {f >= S.traffic_jam && f < S.ramming_strike && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <SalamisStraitCliffs narrowX={2.35} funnel seaY={-0.25} />
          <WarshipDeckStage f={f} persian rowing={false} heelZ={s12Impact * 0.05} />
          {[
            {x: -1.05, z: 2.4, rx: 0.12, ry: 0.42, rz: 0.34, sc: 0.68, push: 0.25},
            {x: 1.05, z: 2.1, rx: -0.10, ry: -0.48, rz: -0.38, sc: 0.68, push: 0.2},
            {x: 0.0, z: 0.9, rx: 0.08, ry: 0.24, rz: -0.28, sc: 0.66, push: 0.35},
            {x: -1.45, z: -0.4, rx: 0.14, ry: 0.55, rz: 0.42, sc: 0.64, push: 0.4},
            {x: 1.38, z: -0.6, rx: -0.12, ry: -0.52, rz: -0.35, sc: 0.64, push: 0.45},
            {x: -0.2, z: -1.9, rx: 0.09, ry: -0.3, rz: 0.30, sc: 0.62, push: 0.55},
            {x: 1.1, z: -2.4, rx: -0.08, ry: 0.36, rz: -0.32, sc: 0.60, push: 0.65},
            {x: -1.25, z: -4.0, rx: 0.04, ry: 0.22, rz: 0.18, sc: 0.58, push: 0.85},
            {x: 0.35, z: -4.4, rx: -0.05, ry: -0.18, rz: -0.20, sc: 0.58, push: 0.95},
            {x: -0.65, z: -6.2, rx: 0.03, ry: 0.12, rz: 0.14, sc: 0.55, push: 1.05},
            {x: 1.15, z: -6.5, rx: -0.04, ry: -0.16, rz: -0.16, sc: 0.55, push: 1.1},
            {x: -1.5, z: -8.2, rx: 0.02, ry: 0.15, rz: 0.10, sc: 0.52, push: 1.25},
            {x: 0.1, z: -8.8, rx: 0.0, ry: -0.08, rz: -0.12, sc: 0.50, push: 1.35},
            {x: 1.6, z: -9.2, rx: -0.02, ry: -0.14, rz: 0.12, sc: 0.50, push: 1.35},
          ].map((j, idx) => (
            <PersianWarGalley
              key={idx}
              pos={[j.x, -0.22, j.z + s12Push * j.push]}
              rot={[j.rx, j.ry, j.rz * (0.7 + 0.3 * s12Impact)]}
              scale={j.sc}
              f={f}
              jammed
            />
          ))}
          {[
            [-0.4, -0.12, 1.4],
            [0.55, -0.12, 0.2],
            [-0.75, -0.12, -1.2],
            [0.4, -0.12, -2.1],
          ].map(([fx, fy, fz], idx) => {
            const pulse = 0.7 + Math.abs(Math.sin(f * 0.28 + idx * 1.4)) * 0.55;
            return (
              <mesh key={idx} geometry={UNIT_SPHERE_8} position={[fx, fy, fz]} scale={0.32 * pulse}>
                <meshBasicMaterial color="#e8faff" transparent opacity={0.82} />
              </mesh>
            );
          })}
        </>
      )}

      {/* Shot 13: Ramming Strike - Impact at S.ramming_strike + 56 */}
      {f >= S.ramming_strike && f < S.king_despair && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <WarshipDeckStage f={f} rowing />
          <GreekTrireme
            pos={[s13GreekX, -0.20, s13GreekZ]}
            rot={[0, 0.96, 0]}
            scale={0.78}
            f={f}
            rowing
            speed={f < ramFrame ? 2.0 : 0.4}
            ramming={f >= ramFrame}
          />
          <PersianWarGalley
            pos={[1.05, -0.22, 1.9]}
            rot={[s13Heel * 0.3, -1.22, s13Heel]}
            scale={0.76}
            f={f}
            jammed
          />
          <RammingImpactEffects f={f} impactFrame={ramFrame} />
        </>
      )}

      {/* Shot 14: King Despair - Mountain throne + burning/sinking Persian fleet below */}
      {f >= S.king_despair && f < S.never_panicking && (
        <>
          <MountAigaleoThrone f={f} despair />
          <MediterraneanSea f={f} y={-5.8} />
        </>
      )}

      {/* Shot 15: Never Panicking - Triumphant Greek deck & cruising fleet */}
      {f >= S.never_panicking && f < S.numbers_lesson && (
        <>
          <MediterraneanSea f={f} y={-0.22} />
          <WarshipDeckStage f={f} rowing />
          <GreekTrireme pos={[-1.4, -0.20, 1.4]} rot={[0, 0.14, 0]} scale={0.76} f={f} rowing speed={1.2} />
          <GreekTrireme pos={[1.5, -0.20, 0.6]} rot={[0, -0.14, 0]} scale={0.74} f={f} rowing speed={1.2} />
          <GreekTrireme pos={[0.0, -0.20, -3.0]} rot={[0, 0.04, 0]} scale={0.62} f={f} rowing speed={1.0} />
        </>
      )}

      {/* Shot 16: Numbers Lesson - Sunlit cliff overlook + glossy green bottle in bay */}
      {f >= S.numbers_lesson && f < S.punchline && (
        <>
          <CoastalCliffOverlook />
          <MediterraneanSea f={f} y={-3.4} />
          <BottleFunnelLandscape f={f} seaY={-3.4} />
        </>
      )}

      {/* Shot 17: Punchline - Parked his own fleet straight into a bottle! */}
      {f >= S.punchline && (
        <>
          <CoastalCliffOverlook showXerxesSeat />
          <MediterraneanSea f={f} y={-3.4} />
          <BottleFunnelLandscape f={f} seaY={-3.4} />
        </>
      )}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
