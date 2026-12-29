import React, { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { staticFile } from "remotion";
import { getTileTexture, getWallTexture, getWoodTexture } from "./textures";
import { twoTone } from "./shade";

export interface RoomPropsModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
}

const ROOM_PROPS_PATH = staticFile("models/room_props.glb");

/**
 * Preload the room_props GLB model so it is ready immediately during render.
 */
useGLTF.preload(ROOM_PROPS_PATH);

/**
 * Loads and renders the room_props GLB model (table, chair, bookshelf with books, vintage lamp).
 * Configures shadow flags and applies two-tone cel shading to all materials.
 */
export const RoomPropsModel: React.FC<RoomPropsModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const gltf = useGLTF(ROOM_PROPS_PATH);

  const scene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((mat) => twoTone(mat.clone()));
          } else {
            mesh.material = twoTone(mesh.material.clone());
          }
        }
      }
    });
    return cloned;
  }, [gltf.scene]);

  const scaleVec: [number, number, number] = Array.isArray(scale)
    ? scale
    : [scale, scale, scale];

  return (
    <primitive
      object={scene}
      position={position}
      rotation={rotation}
      scale={scaleVec}
    />
  );
};

export interface RoomProps {
  showProps?: boolean;
  propsPosition?: [number, number, number];
  propsRotation?: [number, number, number];
  propsScale?: number | [number, number, number];
  roomWidth?: number;
  roomDepth?: number;
  roomHeight?: number;
  showFloor?: boolean;
  showBackWall?: boolean;
  showLeftWall?: boolean;
  showRightWall?: boolean;
  showBaseboards?: boolean;
  showCrownMolding?: boolean;
  floorTexture?: THREE.CanvasTexture;
  wallTexture?: THREE.CanvasTexture;
  woodTexture?: THREE.CanvasTexture;
  children?: React.ReactNode;
}

/**
 * Room Component:
 * Stylized 3D interior bedroom environment matching the project style:
 * - Floor plane with painted tile texture (receiving shadows)
 * - Back and side walls with painted plaster and warm wood wainscoting
 * - Baseboards and crown molding along walls
 * - Table, chair, bookshelf with books, and vintage lamp loaded from room_props.glb
 * - Table centered at [0, 0, 0] with surface at y = 1.0
 */
export const Room: React.FC<RoomProps> = ({
  showProps = true,
  propsPosition = [0, 0, 0],
  propsRotation = [0, 0, 0],
  propsScale = 1,
  roomWidth = 9,
  roomDepth = 8,
  roomHeight = 4.2,
  showFloor = true,
  showBackWall = true,
  showLeftWall = true,
  showRightWall = true,
  showBaseboards = true,
  showCrownMolding = true,
  floorTexture,
  wallTexture,
  woodTexture,
  children,
}) => {
  // 1. Textures & Cel-Shaded Materials
  const materials = useMemo(() => {
    const tileTex = floorTexture ?? getTileTexture({ style: "slate", repeatX: 2, repeatY: 2, gridSize: 4 });
    const wallTex = wallTexture ?? getWallTexture({ repeatX: 4, repeatY: 2 });
    const woodTex = woodTexture ?? getWoodTexture({ tone: "plum", repeatX: 4, repeatY: 1 });
    const darkWoodTex = getWoodTexture({ tone: "dark", repeatX: 4, repeatY: 1 });

    const floorMat = twoTone(
      new THREE.MeshLambertMaterial({
        map: tileTex,
      }),
      { liftK: 2.0 }
    );

    const frameMat = twoTone(
      new THREE.MeshLambertMaterial({
        color: "#5a3a28",
      }),
      { liftK: 1.4 }
    );

    const upperWallMat = twoTone(
      new THREE.MeshLambertMaterial({
        map: wallTex,
      })
    );

    const wainscotMat = twoTone(
      new THREE.MeshLambertMaterial({
        map: woodTex,
      })
    );

    const trimMat = twoTone(
      new THREE.MeshLambertMaterial({
        map: woodTex,
        color: "#ffffff",
      })
    );

    return { floorMat, frameMat, upperWallMat, wainscotMat, trimMat };
  }, [floorTexture, wallTexture, woodTexture]);

  const halfW = roomWidth * 0.5;
  const backZ = -roomDepth * 0.5 + 1.0; // Back wall positioned around z = -3.0
  const wainscotH = 1.15;
  const upperH = roomHeight - wainscotH;
  const baseboardH = 0.18;
  const baseboardThick = 0.04;
  const dadoH = 0.06;
  const crownH = 0.1;

  return (
    <group name="room-environment">
      {/* ================= FLOOR ================= */}
      {showFloor && (
        <mesh
          name="room-floor"
          rotation={[-Math.PI * 0.5, 0, 0]}
          position={[0, 0, 0.5]}
          receiveShadow
        >
          <planeGeometry args={[roomWidth + 2, roomDepth + 2]} />
          <primitive object={materials.floorMat} attach="material" />
        </mesh>
      )}

      {/* ================= CEILING ================= */}
      <mesh
        name="room-ceiling"
        rotation={[Math.PI * 0.5, 0, 0]}
        position={[0, roomHeight, 0.5]}
      >
        <planeGeometry args={[roomWidth + 2, roomDepth + 2]} />
        <meshBasicMaterial color="#f0e4e6" />
      </mesh>

      {/* ================= BACK WALL ================= */}
      {showBackWall && (
        <group name="back-wall" position={[0, 0, backZ]}>
          {/* Lower Wainscoting */}
          <mesh
            position={[0, wainscotH * 0.5, 0]}
            receiveShadow
            castShadow
          >
            <planeGeometry args={[roomWidth, wainscotH]} />
            <primitive object={materials.wainscotMat} attach="material" />
          </mesh>

          {/* Dado Rail Molding */}
          <mesh
            position={[0, wainscotH, 0.02]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[roomWidth, dadoH, 0.04]} />
            <primitive object={materials.trimMat} attach="material" />
          </mesh>

          {/* Upper Plaster Wall */}
          <mesh
            position={[0, wainscotH + upperH * 0.5, 0]}
            receiveShadow
          >
            <planeGeometry args={[roomWidth, upperH]} />
            <primitive object={materials.upperWallMat} attach="material" />
          </mesh>

          {/* Baseboard */}
          {showBaseboards && (
            <mesh
              position={[0, baseboardH * 0.5, baseboardThick * 0.5]}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[roomWidth, baseboardH, baseboardThick]} />
              <primitive object={materials.trimMat} attach="material" />
            </mesh>
          )}

          {/* Crown Molding */}
          {showCrownMolding && (
            <mesh
              position={[0, roomHeight - crownH * 0.5, 0.04]}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[roomWidth, crownH, 0.08]} />
              <primitive object={materials.trimMat} attach="material" />
            </mesh>
          )}

          {/* Left Upper Decor: Framed Painting */}
          <group position={[-0.85, 2.15, 0.03]} name="framed-painting">
            {/* Dark wood outer frame */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.75, 0.95, 0.04]} />
              <primitive object={materials.frameMat} attach="material" />
            </mesh>
            {/* Inner art canvas */}
            <mesh position={[0, 0, 0.025]}>
              <planeGeometry args={[0.62, 0.82]} />
              <meshBasicMaterial color="#d8c8b4" />
            </mesh>
          </group>

          {/* Right Upper Decor: Multi-pane Window */}
          <group position={[0.85, 2.15, 0.03]} name="wall-window">
            {/* Outer window frame */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.75, 0.95, 0.04]} />
              <primitive object={materials.frameMat} attach="material" />
            </mesh>
            {/* Glass plane showing evening plum sky */}
            <mesh position={[0, 0, 0.022]}>
              <planeGeometry args={[0.62, 0.82]} />
              <meshBasicMaterial color="#82729a" />
            </mesh>
            {/* Horizontal mullion bars (6-pane window) */}
            <mesh position={[0, 0.18, 0.026]} castShadow receiveShadow>
              <boxGeometry args={[0.62, 0.03, 0.015]} />
              <primitive object={materials.frameMat} attach="material" />
            </mesh>
            <mesh position={[0, -0.18, 0.026]} castShadow receiveShadow>
              <boxGeometry args={[0.62, 0.03, 0.015]} />
              <primitive object={materials.frameMat} attach="material" />
            </mesh>
            {/* Vertical mullion bar */}
            <mesh position={[0, 0, 0.026]} castShadow receiveShadow>
              <boxGeometry args={[0.03, 0.82, 0.015]} />
              <primitive object={materials.frameMat} attach="material" />
            </mesh>
          </group>
        </group>
      )}

      {/* ================= LEFT WALL ================= */}
      {showLeftWall && (
        <group
          name="left-wall"
          position={[-halfW, 0, backZ + roomDepth * 0.5]}
          rotation={[0, Math.PI * 0.5, 0]}
        >
          {/* Lower Wainscoting */}
          <mesh
            position={[0, wainscotH * 0.5, 0]}
            receiveShadow
            castShadow
          >
            <planeGeometry args={[roomDepth, wainscotH]} />
            <primitive object={materials.wainscotMat} attach="material" />
          </mesh>

          {/* Dado Rail */}
          <mesh
            position={[0, wainscotH, 0.02]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[roomDepth, dadoH, 0.04]} />
            <primitive object={materials.trimMat} attach="material" />
          </mesh>

          {/* Upper Plaster Wall */}
          <mesh
            position={[0, wainscotH + upperH * 0.5, 0]}
            receiveShadow
          >
            <planeGeometry args={[roomDepth, upperH]} />
            <primitive object={materials.upperWallMat} attach="material" />
          </mesh>

          {/* Baseboard */}
          {showBaseboards && (
            <mesh
              position={[0, baseboardH * 0.5, baseboardThick * 0.5]}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[roomDepth, baseboardH, baseboardThick]} />
              <primitive object={materials.trimMat} attach="material" />
            </mesh>
          )}

          {/* Crown Molding */}
          {showCrownMolding && (
            <mesh
              position={[0, roomHeight - crownH * 0.5, 0.04]}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[roomDepth, crownH, 0.08]} />
              <primitive object={materials.trimMat} attach="material" />
            </mesh>
          )}
        </group>
      )}

      {/* ================= RIGHT WALL ================= */}
      {showRightWall && (
        <group
          name="right-wall"
          position={[halfW, 0, backZ + roomDepth * 0.5]}
          rotation={[0, -Math.PI * 0.5, 0]}
        >
          {/* Lower Wainscoting */}
          <mesh
            position={[0, wainscotH * 0.5, 0]}
            receiveShadow
            castShadow
          >
            <planeGeometry args={[roomDepth, wainscotH]} />
            <primitive object={materials.wainscotMat} attach="material" />
          </mesh>

          {/* Dado Rail */}
          <mesh
            position={[0, wainscotH, 0.02]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[roomDepth, dadoH, 0.04]} />
            <primitive object={materials.trimMat} attach="material" />
          </mesh>

          {/* Upper Plaster Wall */}
          <mesh
            position={[0, wainscotH + upperH * 0.5, 0]}
            receiveShadow
          >
            <planeGeometry args={[roomDepth, upperH]} />
            <primitive object={materials.upperWallMat} attach="material" />
          </mesh>

          {/* Baseboard */}
          {showBaseboards && (
            <mesh
              position={[0, baseboardH * 0.5, baseboardThick * 0.5]}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[roomDepth, baseboardH, baseboardThick]} />
              <primitive object={materials.trimMat} attach="material" />
            </mesh>
          )}

          {/* Crown Molding */}
          {showCrownMolding && (
            <mesh
              position={[0, roomHeight - crownH * 0.5, 0.04]}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[roomDepth, crownH, 0.08]} />
              <primitive object={materials.trimMat} attach="material" />
            </mesh>
          )}
        </group>
      )}

      {/* ================= ROOM PROPS (Table, Chair, Bookshelf, Lamp) ================= */}
      {showProps && (
        <React.Suspense fallback={null}>
          <RoomPropsModel
            position={propsPosition}
            rotation={propsRotation}
            scale={propsScale}
          />
        </React.Suspense>
      )}

      {/* Optional additional custom scene content */}
      {children}
    </group>
  );
};
