/**
 * CharacterCard.tsx - React Three Fiber billboard component for 2.5D flat bean characters.
 *
 * Requirements:
 * - Deterministic animation ONLY: Animate using `useCurrentFrame()` and `interpolate()` (never `useFrame`).
 * - Billboard plane with character texture on layer 1 (`NOINK`).
 * - Faces camera (yaw-only or full camera look) or locked orientation with slight 3/4 turn.
 * - Material receives scene light (`MeshStandardMaterial` with `roughness={0.9}`).
 * - Soft cast shadow:
 *   - Soft contact shadow plane on floor beneath feet (radial gradient blur oval).
 *   - Soft shadow cast on the back wall.
 */

import React, { useMemo, useRef, useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, interpolate } from "remotion";
import * as THREE from "three";
import {
  CharacterExpression,
  PropType,
  CharacterOutfit,
  CharacterDrawOptions,
  NOINK,
  getCharacterTexture,
  createContactShadowTexture,
  createWallShadowTexture,
} from "./toon";

export interface CharacterCardProps {
  /** 14-expression face system selector */
  expression?: CharacterExpression;
  /** Vintage held prop: magnifying glass, pocket watch, or none */
  prop?: PropType;
  /** World position [x, y, z] */
  position?: [number, number, number];
  /** World rotation offsets [x, y, z] in radians */
  rotation?: [number, number, number];
  /** Uniform scale or [scaleX, scaleY, scaleZ] */
  scale?: number | [number, number, number];
  /** Height of character billboard in world meters (default: 2.0m) */
  height?: number;
  /** Width of character billboard in world meters (default: 2.0m) */
  width?: number;
  /** Billboard camera tracking mode: 'yaw' (facing camera horizontally), 'camera' (full lookAt), or 'fixed' */
  billboard?: "yaw" | "camera" | "fixed";
  /** Character horizontal facing turn: -1 (left), 0 (front), 1 (right) - default: 0.2 (slight 3/4 turn) */
  facing?: number;
  /** Eye gaze horizontal direction: -1 to 1 */
  look?: number;
  /** Eye blink override: boolean or 0 to 1 */
  blink?: boolean | number;
  /** Custom outfit colors (jacket, vest, shirt, pants, boots, etc.) */
  outfit?: Partial<CharacterOutfit>;
  /** Key light direction in radians for 2D baked shading (default: -120 deg) */
  lightAngle?: number;
  /** Whether the character card casts shadows in Three.js shadow maps */
  castShadow?: boolean;
  /** Whether the character card receives shadows from scene lights */
  receiveShadow?: boolean;
  /** Render soft radial contact shadow oval on floor beneath feet */
  showContactShadow?: boolean;
  /** Scale multiplier for contact floor shadow oval */
  contactShadowScale?: number;
  /** Opacity for contact floor shadow (default: 0.65) */
  contactShadowOpacity?: number;
  /** Render soft cast shadow on the back wall */
  showWallShadow?: boolean;
  /** Z coordinate of the back wall (default: -1.8) */
  wallZ?: number;
  /** Offset [x, y] of wall shadow projection relative to character */
  wallShadowOffset?: [number, number];
  /** Opacity of the back wall shadow (default: 0.35) */
  wallShadowOpacity?: number;
  /** Enable subtle deterministic breathing animation (scale/grounding) */
  animateBreathing?: boolean;
  /** Enable subtle deterministic weight sway */
  animateSway?: boolean;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  expression = "neutral",
  prop = "magnifying_glass",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  height = 2.0,
  width = 2.0,
  billboard = "yaw",
  facing = 0.2,
  look = 0,
  blink,
  outfit,
  lightAngle,
  castShadow = true,
  receiveShadow = true,
  showContactShadow = true,
  contactShadowScale = 0.85,
  contactShadowOpacity = 0.40,
  showWallShadow = true,
  wallZ = -1.8,
  wallShadowOffset = [0.35, -0.05],
  wallShadowOpacity = 0.35,
  animateBreathing = true,
  animateSway = true,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const cardMeshRef = useRef<THREE.Mesh>(null);

  // Deterministic animation frame from Remotion (NEVER useFrame)
  const frame = useCurrentFrame();

  // Access camera for deterministic billboard calculations
  const { camera } = useThree();

  // Deterministic breathing oscillation (approx 2-second breathing cycle at 30 fps)
  const breathProgress = Math.sin((frame / 30) * Math.PI * 1.5);
  const breathScaleY = animateBreathing
    ? interpolate(breathProgress, [-1, 1], [0.992, 1.008])
    : 1;
  const breathPosY = animateBreathing
    ? interpolate(breathProgress, [-1, 1], [-0.004, 0.004])
    : 0;

  // Subtle deterministic weight-shift sway (approx 3-second cycle)
  const swayProgress = Math.sin((frame / 45) * Math.PI);
  const swayAngleZ = animateSway
    ? interpolate(swayProgress, [-1, 1], [-0.007, 0.007])
    : 0;

  // Pocket watch second hand ticking calculation
  const tickingSec = (frame / 30) % 60;

  // Drawing options
  const drawOptions: CharacterDrawOptions = useMemo(
    () => ({
      outfit,
      prop,
      facing,
      look,
      blink,
      lightAngle,
      tickingSec,
    }),
    [outfit, prop, facing, look, blink, lightAngle, tickingSec]
  );

  // Retrieve cached texture
  const characterTexture = useMemo(() => {
    return getCharacterTexture(expression, frame, drawOptions, 1024, 1024);
  }, [expression, frame, drawOptions]);

  // Soft shadow textures
  const contactShadowTex = useMemo(() => createContactShadowTexture(256), []);
  const wallShadowTex = useMemo(() => createWallShadowTexture(256, 512), []);

  // Guarantee all meshes and materials are strictly assigned to NOINK layer (Layer 1)
  useLayoutEffect(() => {
    if (groupRef.current) {
      groupRef.current.traverse((child) => {
        child.layers.set(NOINK);
      });
    }
  }, []);

  // Compute billboard rotation
  const [posX, posY, posZ] = position;
  const computedRotation = useMemo((): [number, number, number] => {
    if (billboard === "yaw") {
      // Rotate around Y axis to face camera
      const dx = camera.position.x - posX;
      const dz = camera.position.z - posZ;
      const yawAngle = Math.atan2(dx, dz);
      return [rotation[0], rotation[1] + yawAngle, rotation[2] + swayAngleZ];
    } else if (billboard === "camera") {
      // Look directly at camera position
      const dir = new THREE.Vector3().subVectors(camera.position, new THREE.Vector3(posX, posY, posZ)).normalize();
      const yaw = Math.atan2(dir.x, dir.z);
      const pitch = -Math.asin(dir.y);
      return [rotation[0] + pitch, rotation[1] + yaw, rotation[2] + swayAngleZ];
    } else {
      // Fixed rotation (forward / 3/4 turn)
      return [rotation[0], rotation[1], rotation[2] + swayAngleZ];
    }
  }, [billboard, camera.position, posX, posY, posZ, rotation, swayAngleZ]);

  // Scale resolution
  const finalScale: [number, number, number] = useMemo(() => {
    const baseScale: [number, number, number] =
      typeof scale === "number" ? [scale, scale, scale] : scale;
    return [baseScale[0], baseScale[1] * breathScaleY, baseScale[2]];
  }, [scale, breathScaleY]);

  // Feet anchoring:
  // On a 1000-unit design canvas, character soles sit at y = 940 (6% above canvas bottom).
  // Aligning card center at y = 0.44 * height ensures character soles land exactly at y = 0.
  const cardCenterY = height * 0.44 + breathPosY;

  // Custom depth material for accurate Three.js shadow casting through transparency
  const customDepthMat = useMemo(() => {
    return new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: characterTexture,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });
  }, [characterTexture]);

  return (
    <group ref={groupRef} position={position} layers={NOINK}>
      {/* 1. Floor Contact Shadow Oval (beneath feet at y = 0) */}
      {showContactShadow && (
        <mesh
          position={[0, 0.003, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          layers={NOINK}
          renderOrder={0}
        >
          <planeGeometry
            args={[
              width * 0.55 * contactShadowScale,
              width * 0.32 * contactShadowScale,
            ]}
          />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent={true}
            opacity={contactShadowOpacity}
            depthWrite={false}
            polygonOffset={true}
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      )}

      {/* 2. Soft Cast Shadow on the Back Wall */}
      {showWallShadow && (
        <mesh
          position={[
            wallShadowOffset[0],
            height * 0.45 + wallShadowOffset[1],
            wallZ - posZ,
          ]}
          rotation={[0, 0, 0]}
          layers={NOINK}
          renderOrder={0}
        >
          <planeGeometry args={[width * 0.7, height * 0.95]} />
          <meshBasicMaterial
            map={wallShadowTex}
            transparent={true}
            opacity={wallShadowOpacity}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* 3. Main Character Billboard Mesh */}
      <mesh
        ref={cardMeshRef}
        position={[0, cardCenterY, 0]}
        rotation={computedRotation}
        scale={finalScale}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
        customDepthMaterial={customDepthMat}
        layers={NOINK}
        renderOrder={1}
      >
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={characterTexture}
          transparent={true}
          alphaTest={0.05}
          roughness={0.9}
          metalness={0.0}
          side={THREE.DoubleSide}
          shadowSide={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
