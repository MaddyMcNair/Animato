import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';

// Audio tracks
export const AUDIO: {voice: string | null; bed: string | null; bedVolume?: number} = {
  voice: 'eiffel/voice.wav',
  bed: 'eiffel/music.wav',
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

// -------------------------------------------------------------
// 1. THE ICONIC EIFFEL TOWER (Colossal, unmistakable, prominently framed)
// -------------------------------------------------------------
export const EiffelTower: React.FC<{pos: [number, number, number]; scale?: number; rusting?: boolean}> = ({
  pos,
  scale = 1.0,
  rusting = false,
}) => {
  const ironColor = rusting ? '#6b4123' : '#2b2620';
  const latticeColor = rusting ? '#8a4b26' : '#3d362e';

  return (
    <group position={pos} scale={scale}>
      {/* 4 Massive Curving Pylons / Legs */}
      <mesh position={[-2.4, 2.2, -1.5]} rotation={[0.25, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.35, 0.85, 4.8, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>
      <mesh position={[2.4, 2.2, -1.5]} rotation={[0.25, 0, 0.25]} castShadow>
        <cylinderGeometry args={[0.35, 0.85, 4.8, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>
      <mesh position={[-2.4, 2.2, 1.5]} rotation={[-0.25, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.35, 0.85, 4.8, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>
      <mesh position={[2.4, 2.2, 1.5]} rotation={[-0.25, 0, 0.25]} castShadow>
        <cylinderGeometry args={[0.35, 0.85, 4.8, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>

      {/* Iconic Grand Base Arch (Frames the characters perfectly) */}
      <mesh position={[0, 2.1, 1.4]} rotation={[0, 0, 0]}>
        <torusGeometry args={[2.0, 0.18, 8, 32, Math.PI]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>

      {/* Cross-Brace Lattice Girders across front */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 2.3, 1.5]} rotation={[0, 0, 0.62]}>
            <boxGeometry args={[0.08, 2.6, 0.08]} />
            <meshStandardMaterial color={latticeColor} roughness={0.8} />
          </mesh>
          <mesh position={[x, 2.3, 1.5]} rotation={[0, 0, -0.62]}>
            <boxGeometry args={[0.08, 2.6, 0.08]} />
            <meshStandardMaterial color={latticeColor} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Platform 1 (Main Observation Deck with Gilded Railing) at y = 4.4 */}
      <mesh position={[0, 4.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.5, 3.8]} />
        <meshStandardMaterial color="#211d19" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position={[0, 4.75, 0]}>
        <boxGeometry args={[4.6, 0.2, 3.6]} />
        <meshStandardMaterial color="#4a4036" roughness={0.5} />
      </mesh>

      {/* Mid Tower Section Tapering Pylons */}
      <mesh position={[-1.1, 7.5, -0.8]} rotation={[0.12, 0, -0.12]} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 6.0, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>
      <mesh position={[1.1, 7.5, -0.8]} rotation={[0.12, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 6.0, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>
      <mesh position={[-1.1, 7.5, 0.8]} rotation={[-0.12, 0, -0.12]} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 6.0, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>
      <mesh position={[1.1, 7.5, 0.8]} rotation={[-0.12, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 6.0, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>

      {/* Platform 2 at y = 10.6 */}
      <mesh position={[0, 10.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.4, 2.4]} />
        <meshStandardMaterial color="#211d19" roughness={0.5} metalness={0.7} />
      </mesh>

      {/* Upper Spire Pillar */}
      <mesh position={[0, 15.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.9, 9.5, 4]} />
        <meshStandardMaterial color={ironColor} roughness={0.7} metalness={0.6} />
      </mesh>

      {/* Spire Top Beacon / Dome */}
      <mesh position={[0, 20.5, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.25, 2.0, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 21.6, 0]}>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshBasicMaterial color="#fff4cc" />
      </mesh>

      {/* Rusting scaffolding & demolition sign for Shot 2 */}
      {rusting && (
        <group position={[0.8, 2.4, 1.8]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.8, 2.8, 0.4]} />
            <meshStandardMaterial color="#8b5a2b" wireframe />
          </mesh>
          <mesh position={[0, 0.6, 0.22]}>
            <boxGeometry args={[1.6, 0.45, 0.04]} />
            <meshStandardMaterial color="#b22222" roughness={0.8} />
          </mesh>
          <mesh position={[-0.3, -0.4, 0.2]}>
            <boxGeometry args={[0.3, 1.2, 0.02]} />
            <meshStandardMaterial color="#8b3a1a" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// -------------------------------------------------------------
// 2. PARIS OUTDOOR PROMENADE / CHAMP DE MARS (Shots 1, 2, 12)
// -------------------------------------------------------------
const ParisOutdoorPromenade: React.FC<{rusting?: boolean}> = ({rusting = false}) => (
  <group>
    {/* Cobblestone Promenade Floor (HORIZONTAL, extending to Eiffel Tower base) */}
    <mesh position={[0, 0, -5.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 50]} />
      <meshStandardMaterial color="#d4cbbe" roughness={0.9} />
    </mesh>

    {/* Champ de Mars Green Lawns on sides stretching into horizon */}
    <mesh position={[-5.5, 0.01, -5.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[7.0, 50]} />
      <meshStandardMaterial color="#446a40" roughness={0.9} />
    </mesh>
    <mesh position={[5.5, 0.01, -5.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[7.0, 50]} />
      <meshStandardMaterial color="#446a40" roughness={0.9} />
    </mesh>

    {/* Parisian Chestnut Trees (Stylized rounded foliage lining promenade) */}
    {[-3.8, 3.8].map((x, i) => (
      <React.Fragment key={i}>
        <group position={[x, 0, 4.5]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.18, 2.8, 8]} />
            <meshStandardMaterial color="#4a3525" roughness={0.8} />
          </mesh>
          <mesh position={[0, 3.2, 0]} castShadow>
            <dodecahedronGeometry args={[1.3]} />
            <meshStandardMaterial color="#386b3b" roughness={0.8} />
          </mesh>
        </group>
        <group position={[x * 1.1, 0, -1.5]}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.16, 2.4, 8]} />
            <meshStandardMaterial color="#4a3525" roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow>
            <dodecahedronGeometry args={[1.1]} />
            <meshStandardMaterial color="#386b3b" roughness={0.8} />
          </mesh>
        </group>
      </React.Fragment>
    ))}

    {/* Paris Street Lamps (Curved wrought iron with warm glowing lantern) */}
    {[-2.0, 2.0].map((x, i) => (
      <group key={i} position={[x, 0, 6.8]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#1f2c24" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <octahedronGeometry args={[0.18]} />
          <meshBasicMaterial color="#ffea9f" />
        </mesh>
      </group>
    ))}

    {/* THE ICONIC FULL EIFFEL TOWER (Complete silhouette visible from base to spire beside actors) */}
    <EiffelTower pos={[2.9, 0, -14.0]} scale={0.52} rusting={rusting} />
  </group>
);

// -------------------------------------------------------------
// 3. HÔTEL DE CRILLON LUXURY SUITE (Shots 3 to 7)
// -------------------------------------------------------------
const HotelCrillonSuite: React.FC = () => (
  <group>
    {/* Versailles Parquet Oak Floor (HORIZONTAL) */}
    <mesh position={[0, 0, 7.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 10]} />
      <meshStandardMaterial color="#b3824f" roughness={0.5} />
    </mesh>

    {/* Back Wall with Cream & Gold Boiserie Panelling */}
    <mesh position={[0, 2.5, 4.8]} receiveShadow>
      <boxGeometry args={[14, 5.2, 0.1]} />
      <meshStandardMaterial color="#f8f5ee" roughness={0.6} />
    </mesh>

    {/* Gilded Moulding Frames on Wall */}
    {[-2.4, 0, 2.4].map((x, i) => (
      <mesh key={i} position={[x, 2.5, 4.86]}>
        <boxGeometry args={[1.8, 2.8, 0.02]} />
        <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} wireframe />
      </mesh>
    ))}

    {/* Large Arched French Window overlooking Paris */}
    <group position={[2.4, 2.6, 4.84]}>
      {/* Window Sky Glow */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[1.6, 2.6]} />
        <meshBasicMaterial color="#bfe3f7" />
      </mesh>
      {/* Distant Eiffel Silhouette through Window */}
      <mesh position={[0.2, 0.2, 0.01]}>
        <cylinderGeometry args={[0.02, 0.15, 1.2, 4]} />
        <meshBasicMaterial color="#6a8296" />
      </mesh>
      {/* Golden Velvet Curtains */}
      <mesh position={[-0.9, 0, 0.05]}>
        <boxGeometry args={[0.3, 2.8, 0.08]} />
        <meshStandardMaterial color="#8b1c2b" roughness={0.7} />
      </mesh>
      <mesh position={[0.9, 0, 0.05]}>
        <boxGeometry args={[0.3, 2.8, 0.08]} />
        <meshStandardMaterial color="#8b1c2b" roughness={0.7} />
      </mesh>
    </group>

    {/* Framed 19th Century French Oil Portrait */}
    <group position={[-2.4, 2.6, 4.87]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.3, 1.6, 0.04]} />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.1, 1.4]} />
        <meshStandardMaterial color="#3a271d" roughness={0.8} />
      </mesh>
    </group>

    {/* Crystal Chandelier overhead */}
    <group position={[0, 3.2, 6.4]}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.6, 0.5, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} wireframe />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial color="#fff1b8" />
      </mesh>
    </group>

    {/* Mahogany Conference Table with Blueprints & Cash */}
    <group position={[0, 0, 6.2]}>
      {/* Table Top */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.06, 0.75]} />
        <meshStandardMaterial color="#35170d" roughness={0.3} />
      </mesh>
      {/* Gilded Table Legs */}
      {[-0.8, 0.8].map((x) =>
        [-0.28, 0.28].map((z, j) => (
          <mesh key={`${x}-${j}`} position={[x, 0.225, z]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.45]} />
            <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} />
          </mesh>
        ))
      )}

      {/* Large Rolled Eiffel Tower Blueprint ("TOUR EIFFEL") */}
      <mesh position={[-0.3, 0.49, 0]} rotation={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[0.55, 0.015, 0.42]} />
        <meshStandardMaterial color="#1a3b5c" roughness={0.8} />
      </mesh>
      <mesh position={[-0.3, 0.50, 0]} rotation={[-Math.PI / 2, 0, 0.1]}>
        <planeGeometry args={[0.5, 0.38]} />
        <meshStandardMaterial color="#e8eff5" roughness={0.9} />
      </mesh>

      {/* Red Wax-Sealed French Government Dossier */}
      <mesh position={[0.25, 0.49, -0.05]} rotation={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[0.35, 0.02, 0.45]} />
        <meshStandardMaterial color="#8b1c2b" roughness={0.8} />
      </mesh>
      {/* Red Wax Seal */}
      <mesh position={[0.25, 0.505, -0.05]}>
        <cylinderGeometry args={[0.03, 0.03, 0.015, 12]} />
        <meshStandardMaterial color="#c0392b" roughness={0.4} />
      </mesh>

      {/* Stacks of French Franc Cash Banknotes */}
      <mesh position={[0.45, 0.50, 0.12]} rotation={[0, 0.05, 0]} castShadow>
        <boxGeometry args={[0.25, 0.03, 0.18]} />
        <meshStandardMaterial color="#4a7c59" roughness={0.7} />
      </mesh>
      <mesh position={[0.42, 0.53, 0.14]} rotation={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[0.25, 0.03, 0.18]} />
        <meshStandardMaterial color="#558b6e" roughness={0.7} />
      </mesh>

      {/* Wine Decanter & Crystal Glass */}
      <mesh position={[0.7, 0.62, -0.1]} castShadow>
        <cylinderGeometry args={[0.03, 0.05, 0.26]} />
        <meshStandardMaterial color="#2d4030" roughness={0.2} transparent opacity={0.85} />
      </mesh>
    </group>
  </group>
);

// -------------------------------------------------------------
// 4. MIDNIGHT TRAIN STATION (GARE DE L'EST) (Shot 8)
// -------------------------------------------------------------
const MidnightTrainStation: React.FC<{f: number}> = ({f}) => {
  const t = f / 30;
  const trainDepart = t >= 49.5;
  const trainX = trainDepart ? Math.min(0.65, Math.pow(t - 49.5, 1.4) * 0.55) : 0;
  const steamPuff = (t * 3.5) % 1;

  return (
    <group>
      {/* Dark Stone Platform Floor (HORIZONTAL) */}
      <mesh position={[0, 0, 6.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color="#2d323b" roughness={0.85} />
      </mesh>

      {/* Railway Track Beds (Gravel & Steel Rails at z = 3.8) */}
      <mesh position={[0, 0.02, 3.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 2.4]} />
        <meshStandardMaterial color="#181614" roughness={0.95} />
      </mesh>
      {/* Steel Rails */}
      {[-0.55, 0.55].map((rz, i) => (
        <mesh key={i} position={[0, 0.06, 3.8 + rz]}>
          <boxGeometry args={[30, 0.05, 0.05]} />
          <meshStandardMaterial color="#888" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* The Moving Midnight Express Train at z = 3.8 (moves along +X by trainX) */}
      <group position={[trainX, 0, 3.8]}>
        {/* Passenger Carriage Body (front face at z = 4.4) */}
        <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[16, 3.0, 1.2]} />
          <meshStandardMaterial color="#1a3322" roughness={0.5} metalness={0.4} />
        </mesh>
        {/* Curved Carriage Roof */}
        <mesh position={[0, 3.2, 0]}>
          <cylinderGeometry args={[0.65, 0.65, 16, 16]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#0f1a12" roughness={0.7} />
        </mesh>
        {/* Gold Trim Lettering Line */}
        <mesh position={[0, 2.6, 0.62]}>
          <boxGeometry args={[15.8, 0.08, 0.02]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} />
        </mesh>

        {/* Glowing Warm Passenger Windows */}
        {[-4.5, -3.0, -1.5, 0.2, 1.8, 3.4, 5.0].map((x, i) => (
          <group key={i} position={[x, 1.8, 0.61]}>
            <mesh>
              <planeGeometry args={[1.05, 0.85]} />
              <meshBasicMaterial color="#ffe599" />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <boxGeometry args={[1.1, 0.9, 0.02]} />
              <meshStandardMaterial color="#d4af37" wireframe />
            </mesh>
          </group>
        ))}

        {/* Billowing Steam Clouds from Locomotive */}
        {trainDepart && (
          <group position={[6.2 - (t - 49.5) * 1.5, 3.5 + steamPuff * 1.2, -0.2]}>
            <mesh scale={0.4 + steamPuff * 0.8}>
              <sphereGeometry args={[0.6, 12, 12]} />
              <meshBasicMaterial color="#e6edf2" transparent opacity={Math.max(0, 0.7 - steamPuff * 0.7)} />
            </mesh>
          </group>
        )}
      </group>

      {/* Platform Enamel Sign: "PARIS - VIENNE" */}
      <group position={[0, 2.7, 6.2]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[2.8, 0.5, 0.06]} />
          <meshStandardMaterial color="#0f2b48" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[2.7, 0.42]} />
          <meshStandardMaterial color="#f0f4f8" roughness={0.8} />
        </mesh>
      </group>

      {/* Hanging Station Lanterns illuminating platform */}
      {[-2.2, 0.5, 3.2].map((x, i) => (
        <group key={i} position={[x, 2.6, 6.0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.4]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <octahedronGeometry args={[0.2]} />
            <meshBasicMaterial color="#ffe699" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// -------------------------------------------------------------
// 5. CHAMP DE MARS DISMANTLING SITE WITH TRUCK (Shot 9)
// -------------------------------------------------------------
const DismantlingSite: React.FC = () => (
  <group>
    {/* Ground (HORIZONTAL) */}
    <mesh position={[0, 0, 7.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 12]} />
      <meshStandardMaterial color="#c2b8a3" roughness={0.9} />
    </mesh>

    {/* Foot of the Eiffel Tower right beside them at x = -2.8 */}
    <EiffelTower pos={[-2.5, 0, 2.2]} scale={1.25} rusting={true} />

    {/* André Poisson's Vintage Scrap Truck parked at x = 2.0, z = 6.4 */}
    <group position={[2.0, 0, 6.4]} rotation={[0, -0.25, 0]}>
      {/* Truck Cab */}
      <mesh position={[0.8, 0.7, 0]} castShadow>
        <boxGeometry args={[1.1, 1.2, 1.1]} />
        <meshStandardMaterial color="#223a5e" roughness={0.6} />
      </mesh>
      {/* Truck Engine Hood */}
      <mesh position={[1.5, 0.45, 0]} castShadow>
        <boxGeometry args={[0.8, 0.7, 0.9]} />
        <meshStandardMaterial color="#223a5e" roughness={0.6} />
      </mesh>
      {/* Wooden Flatbed */}
      <mesh position={[-0.8, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.2, 1.2]} />
        <meshStandardMaterial color="#6a4b2c" roughness={0.8} />
      </mesh>
      {/* Scrap Crates & Cutting Tools on Bed */}
      <mesh position={[-0.6, 0.8, 0]} castShadow>
        <boxGeometry args={[0.8, 0.5, 0.8]} />
        <meshStandardMaterial color="#8a6843" roughness={0.9} />
      </mesh>
      <mesh position={[-1.3, 0.75, 0.2]} castShadow>
        <boxGeometry args={[0.5, 0.4, 0.5]} />
        <meshStandardMaterial color="#444" metalness={0.7} />
      </mesh>
      {/* Wheels */}
      {[-1.2, 1.2].map((wx, i) =>
        [-0.6, 0.6].map((wz, j) => (
          <mesh key={`${i}-${j}`} position={[wx, 0.25, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.15, 12]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
        ))
      )}
    </group>

    {/* Wooden Sawhorses / Road Barriers: "TRAVAUX DE DEMOLITION" */}
    <group position={[-0.5, 0, 6.2]}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.6, 0.15, 0.06]} />
        <meshStandardMaterial color="#d9534f" roughness={0.7} />
      </mesh>
      <mesh position={[-0.6, 0.2, 0]} rotation={[0, 0, 0.25]}>
        <cylinderGeometry args={[0.03, 0.03, 0.45]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
      <mesh position={[0.6, 0.2, 0]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.03, 0.03, 0.45]} />
        <meshStandardMaterial color="#fff" />
      </mesh>
    </group>
  </group>
);

// -------------------------------------------------------------
// 6. POISSON'S PRIVATE OFFICE (Shot 10 - Shame & Silence)
// -------------------------------------------------------------
const PoissonOffice: React.FC = () => (
  <group>
    {/* Dark Wood Floor (HORIZONTAL) */}
    <mesh position={[0, 0, 7.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#2d1c14" roughness={0.6} />
    </mesh>

    {/* Dark Mahogany Panelled Wall */}
    <mesh position={[0, 2.5, 5.0]} receiveShadow>
      <boxGeometry args={[12, 5.2, 0.1]} />
      <meshStandardMaterial color="#1e110b" roughness={0.7} />
    </mesh>

    {/* Grandfather Clock in corner */}
    <group position={[-2.2, 0, 5.5]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <boxGeometry args={[0.6, 2.8, 0.4]} />
        <meshStandardMaterial color="#2d170f" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.2, 0.21]}>
        <circleGeometry args={[0.18, 16]} />
        <meshBasicMaterial color="#fff7e6" />
      </mesh>
    </group>

    {/* Heavy Dark Oak Banker's Desk */}
    <group position={[0, 0, 6.2]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.06, 0.7]} />
        <meshStandardMaterial color="#2a140d" roughness={0.4} />
      </mesh>
      {[-0.7, 0.7].map((x, i) => (
        <mesh key={i} position={[x, 0.22, 0]} castShadow>
          <boxGeometry args={[0.25, 0.44, 0.65]} />
          <meshStandardMaterial color="#2a140d" roughness={0.4} />
        </mesh>
      ))}

      {/* Classic Green Glass Banker's Desk Lamp */}
      <group position={[-0.45, 0.48, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.015, 0.03, 0.24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.18, 12]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1b4d2e" roughness={0.2} transparent opacity={0.9} />
        </mesh>
        {/* Lamp Glow */}
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.04]} />
          <meshBasicMaterial color="#ffffa0" />
        </mesh>
      </group>

      {/* Scattered Open Ledgers & Crumpled Papers */}
      <mesh position={[0.2, 0.49, 0]} rotation={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[0.42, 0.02, 0.32]} />
        <meshStandardMaterial color="#f4efe1" roughness={0.9} />
      </mesh>
      <mesh position={[0.45, 0.49, 0.12]} rotation={[0, 0.3, 0]}>
        <dodecahedronGeometry args={[0.04]} />
        <meshStandardMaterial color="#fff" roughness={0.9} />
      </mesh>
    </group>
  </group>
);

// -------------------------------------------------------------
// 7. VIENNESE GRAND CAFÉ (Shot 11 - Return)
// -------------------------------------------------------------
const VienneseCafe: React.FC<{f: number}> = ({f}) => {
  const t = f / 30;
  const isReading = t < 66.2; // Reading newspaper during first half of shot

  return (
    <group>
      {/* European Stone Sidewalk (HORIZONTAL) */}
      <mesh position={[0, 0, 7.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color="#d8d0c2" roughness={0.8} />
      </mesh>

      {/* Cafe Facade Wall at z = 5.0 */}
      <mesh position={[0, 2.5, 5.0]} receiveShadow>
        <boxGeometry args={[16, 5.2, 0.1]} />
        <meshStandardMaterial color="#f0e6d6" roughness={0.6} />
      </mesh>

      {/* Arched Cafe Windows with warm amber interior glow */}
      {[-2.8, 2.8].map((x, i) => (
        <group key={i} position={[x, 2.4, 5.06]}>
          <mesh>
            <planeGeometry args={[1.8, 2.4]} />
            <meshStandardMaterial color="#1a2e22" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[1.6, 2.2]} />
            <meshBasicMaterial color="#ffeaa7" opacity={0.6} transparent />
          </mesh>
        </group>
      ))}

      {/* Striped Burgundy & Cream Cafe Awning */}
      <mesh position={[0, 3.4, 6.0]} rotation={[0.3, 0, 0]} castShadow>
        <boxGeometry args={[9.0, 0.05, 2.0]} />
        <meshStandardMaterial color="#7a1c2d" roughness={0.7} />
      </mesh>

      {/* Round Marble Bistro Table at [0.35, 0, 6.8] */}
      <group position={[0.35, 0, 6.8]}>
        {/* Cast Iron Ornate Base */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.16, 0.44]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} />
        </mesh>
        {/* White Marble Top with Brass Rim */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.03, 24]} />
          <meshStandardMaterial color="#f8f8f8" roughness={0.3} />
        </mesh>

        {/* Porcelain Coffee Cup & Saucer */}
        <mesh position={[-0.15, 0.47, -0.1]} castShadow>
          <cylinderGeometry args={[0.05, 0.035, 0.06, 12]} />
          <meshStandardMaterial color="#fff" roughness={0.2} />
        </mesh>

        {/* Folded Newspaper on Table AFTER reading (folded flat on marble) */}
        {!isReading && (
          <group position={[0.08, 0.475, 0.05]} rotation={[0, 0.25, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[0.38, 0.015, 0.3]} />
              <meshStandardMaterial color="#f0ead6" roughness={0.9} />
            </mesh>
            {/* Headline bar */}
            <mesh position={[0, 0.01, -0.08]}>
              <planeGeometry args={[0.32, 0.04]} />
              <meshBasicMaterial color="#1a1a1a" />
            </mesh>
          </group>
        )}
      </group>

      {/* OPEN 3D NEWSPAPER PROP HELD IN LUSTIG'S HANDS WHILE READING (IN FRONT OF CHEST AT Z=7.36) */}
      {isReading && (
        <group position={[0.0, 0.58, 7.36]} rotation={[0.32, 0, 0]} scale={0.82}>
          {/* Left Broadsheet Page */}
          <group position={[-0.2, 0, 0]} rotation={[0, -0.28, 0]}>
            <mesh castShadow receiveShadow>
              <planeGeometry args={[0.38, 0.48]} />
              <meshStandardMaterial color="#f2ecd9" roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
            {/* Header: WIENER ZEITUNG */}
            <mesh position={[0, 0.18, 0.002]}>
              <planeGeometry args={[0.32, 0.06]} />
              <meshBasicMaterial color="#111" />
            </mesh>
            {/* News Columns */}
            {[-0.1, 0.0, 0.1].map((cx, idx) => (
              <mesh key={idx} position={[cx, -0.05, 0.002]}>
                <planeGeometry args={[0.07, 0.28]} />
                <meshBasicMaterial color="#444" />
              </mesh>
            ))}
          </group>

          {/* Right Broadsheet Page */}
          <group position={[0.2, 0, 0]} rotation={[0, 0.28, 0]}>
            <mesh castShadow receiveShadow>
              <planeGeometry args={[0.38, 0.48]} />
              <meshStandardMaterial color="#f2ecd9" roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
            {/* Sub-headline */}
            <mesh position={[0, 0.18, 0.002]}>
              <planeGeometry args={[0.3, 0.05]} />
              <meshBasicMaterial color="#222" />
            </mesh>
            {/* News Columns */}
            {[-0.1, 0.0, 0.1].map((cx, idx) => (
              <mesh key={idx} position={[cx, -0.05, 0.002]}>
                <planeGeometry args={[0.07, 0.28]} />
                <meshBasicMaterial color="#444" />
              </mesh>
            ))}
          </group>

          {/* Wooden Newspaper Cane Spine */}
          <mesh position={[0, 0, -0.01]}>
            <cylinderGeometry args={[0.01, 0.01, 0.52, 8]} />
            <meshStandardMaterial color="#4a2e18" roughness={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// -------------------------------------------------------------
// MAIN SET DISPATCHER (Switch environment dynamically by scene)
// -------------------------------------------------------------
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  return (
    <>
      {/* Shots 1 & 2: Outdoor Paris overlooking Eiffel Tower */}
      {f < 418 && <ParisOutdoorPromenade rusting={f >= 215} />}

      {/* Shots 3, 4, 5, 6, 7: Luxury Suite at Hôtel de Crillon */}
      {f >= 418 && f < 1405 && <HotelCrillonSuite />}

      {/* Shot 8: Midnight Express Train Station to Vienna */}
      {f >= 1405 && f < 1567 && <MidnightTrainStation f={f} />}

      {/* Shot 9: Champ de Mars Dismantling Site with Scrap Truck */}
      {f >= 1567 && f < 1743 && <DismantlingSite />}

      {/* Shot 10: Poisson's Gloomy Private Study */}
      {f >= 1743 && f < 1905 && <PoissonOffice />}

      {/* Shot 11: Viennese Grand Café */}
      {f >= 1905 && f < 2107 && <VienneseCafe f={f} />}

      {/* Shot 12: Triumphant Paris Street Punchline in front of the Eiffel Tower */}
      {f >= 2107 && <ParisOutdoorPromenade rusting={false} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
