import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';

// Audio tracks
export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'surgery/voice.wav',
  bed: null,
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

// Operating table / furniture props
const OperatingTable: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    {/* Table Top */}
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.8, 0.08, 0.8]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.7} />
    </mesh>
    {/* Table Legs */}
    <mesh position={[-0.75, 0.225, -0.3]} castShadow>
      <cylinderGeometry args={[0.04, 0.04, 0.45]} />
      <meshStandardMaterial color="#4a2418" />
    </mesh>
    <mesh position={[0.75, 0.225, -0.3]} castShadow>
      <cylinderGeometry args={[0.04, 0.04, 0.45]} />
      <meshStandardMaterial color="#4a2418" />
    </mesh>
    <mesh position={[-0.75, 0.225, 0.3]} castShadow>
      <cylinderGeometry args={[0.04, 0.04, 0.45]} />
      <meshStandardMaterial color="#4a2418" />
    </mesh>
    <mesh position={[0.75, 0.225, 0.3]} castShadow>
      <cylinderGeometry args={[0.04, 0.04, 0.45]} />
      <meshStandardMaterial color="#4a2418" />
    </mesh>
    {/* Sheet / Linen */}
    <mesh position={[0, 0.50, 0]} receiveShadow>
      <boxGeometry args={[1.6, 0.04, 0.7]} />
      <meshStandardMaterial color="#e8eff4" roughness={0.9} />
    </mesh>
  </group>
);

export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (
  <>
    <Town tod={tod} />
    <StreetClock hours={st.clock} />
    {st.cars.map((c, i) => (
      <Car key={i} c={c} />
    ))}
    <OperatingTable pos={[0, 0, 6.2]} />
  </>
);

export const SetAfter: React.FC<P> = () => null;
