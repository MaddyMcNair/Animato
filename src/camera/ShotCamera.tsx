import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { useCurrentFrame } from "remotion";
import {
  CameraShotConfig,
  CameraState,
  getCameraState as defaultGetCameraState,
  Vector3Tuple,
} from "./camera";

export interface ShotCameraProps {
  /**
   * Optional manual frame number override.
   * If omitted, reads deterministically from Remotion's useCurrentFrame().
   */
  frame?: number;

  /**
   * Optional manual camera position override [x, y, z].
   */
  position?: Vector3Tuple;

  /**
   * Optional manual lookAt target override [x, y, z].
   */
  target?: Vector3Tuple;

  /**
   * Optional manual FOV override (in degrees).
   */
  fov?: number;

  /**
   * Optional camera roll angle (in radians).
   */
  roll?: number;

  /**
   * Near clipping plane distance in world units (default: 0.1).
   */
  near?: number;

  /**
   * Far clipping plane distance in world units (default: 1000).
   */
  far?: number;

  /**
   * Whether to register this camera as the primary default camera in R3F (default: true).
   */
  makeDefault?: boolean;

  /**
   * Configuration options for the default getCameraState calculation.
   */
  config?: CameraShotConfig;

  /**
   * Custom camera trajectory function mapping frame number to CameraState.
   * Overrides the default 5-second test shot trajectory.
   */
  getCameraState?: (frame: number) => CameraState;

  /**
   * Callback fired each frame after camera matrices and lookAt are updated.
   */
  onUpdate?: (state: CameraState, camera: THREE.PerspectiveCamera) => void;
}

/**
 * Deterministic React Three Fiber camera controller component.
 *
 * Universal Rules compliant:
 * - Deterministic animation ONLY: Computes all motion from useCurrentFrame() and interpolate().
 * - NEVER uses useFrame or requestAnimationFrame.
 * - Handles camera positioning, target lookAt tracking, FOV, and projection updates.
 */
export const ShotCamera: React.FC<ShotCameraProps> = ({
  frame: frameProp,
  position: positionOverride,
  target: targetOverride,
  fov: fovOverride,
  roll: rollOverride,
  near = 0.1,
  far = 1000,
  makeDefault = true,
  config,
  getCameraState: customGetCameraState,
  onUpdate,
}) => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { camera: r3fCamera } = useThree();
  const frameFromRemotion = useCurrentFrame();

  // Resolve current frame deterministically
  const currentFrame = frameProp ?? frameFromRemotion;

  // Calculate camera state for the current frame
  const state = customGetCameraState
    ? customGetCameraState(currentFrame)
    : defaultGetCameraState(currentFrame, config);

  const finalPosition = positionOverride ?? state.position;
  const finalTarget = targetOverride ?? state.target;
  const finalFov = fovOverride ?? state.fov;
  const finalRoll = rollOverride ?? state.roll;

  // Helper to synchronize Three.js camera position, orientation, and matrices
  const applyCameraTransform = (cam: THREE.PerspectiveCamera) => {
    cam.position.set(finalPosition[0], finalPosition[1], finalPosition[2]);
    cam.fov = finalFov;
    cam.lookAt(finalTarget[0], finalTarget[1], finalTarget[2]);
    if (finalRoll !== undefined && finalRoll !== 0) {
      cam.rotation.z = finalRoll;
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  };

  // 1. Synchronously update available camera during render pass so child objects and passes see correct matrices
  if (cameraRef.current) {
    applyCameraTransform(cameraRef.current);
  } else if (r3fCamera instanceof THREE.PerspectiveCamera) {
    applyCameraTransform(r3fCamera);
  }

  // 2. Synchronously ensure post-reconciliation alignment via useLayoutEffect
  useLayoutEffect(() => {
    const cam =
      cameraRef.current ??
      (r3fCamera instanceof THREE.PerspectiveCamera ? r3fCamera : null);

    if (cam) {
      applyCameraTransform(cam);
      onUpdate?.(state, cam);
    }
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault={makeDefault}
      position={finalPosition}
      fov={finalFov}
      near={near}
      far={far}
    />
  );
};
