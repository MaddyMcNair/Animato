import { interpolate } from "remotion";

/**
 * 3D Vector represented as [x, y, z] coordinates.
 */
export type Vector3Tuple = [number, number, number];

/**
 * Camera state defining position, lookAt target, field of view, and optional roll.
 */
export interface CameraState {
  position: Vector3Tuple;
  target: Vector3Tuple;
  fov: number;
  roll?: number;
}

/**
 * Options for configuring shot camera trajectory.
 */
export interface CameraShotConfig {
  /** Start position of the push [x, y, z] (default: [0, 1.45, 5.2]) */
  startPosition?: Vector3Tuple;
  /** Target position after push [x, y, z] (default: [0, 1.42, 4.3]) */
  targetPosition?: Vector3Tuple;
  /** Camera lookAt target [x, y, z] (default: [0, 1.35, 0]) */
  lookAtTarget?: Vector3Tuple;
  /** Field of view in degrees (default: 40) */
  fov?: number;
  /** Frame at which camera push starts (default: 0) */
  pushStartFrame?: number;
  /** Duration of push in frames (default: 23) */
  pushDuration?: number;
  /** Enable subtle micro-breathing drift after push (default: true) */
  enableBreathing?: boolean;
  /** Breathing drift amplitude multiplier (default: 0.015) */
  breathingAmplitude?: number;
  /** Breathing drift frequency (default: 0.05) */
  breathingFrequency?: number;
}

// Default constants for the 5-second test shot (150 frames @ 30 fps)
export const DEFAULT_CAMERA_FPS = 30;
export const DEFAULT_TOTAL_FRAMES = 150;
export const DEFAULT_PUSH_START_FRAME = 0;
export const DEFAULT_PUSH_FRAMES = 23;
export const DEFAULT_START_POSITION: Vector3Tuple = [0, 1.45, 5.2];
export const DEFAULT_TARGET_POSITION: Vector3Tuple = [0, 1.42, 4.3];
export const DEFAULT_CAMERA_TARGET: Vector3Tuple = [0, 1.35, 0];
export const DEFAULT_CAMERA_FOV = 40; // ~40mm perspective from STYLE.md

/**
 * Clamps input value between 0 and 1.
 */
export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

/**
 * Standard smoothstep easing (Hermite polynomial 3x^2 - 2x^3).
 * C1 continuous easing with zero first derivatives at endpoints.
 */
export const smoothstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/**
 * Smootherstep easing (Ken Perlin's 6x^5 - 15x^4 + 10x^3).
 * C2 continuous easing with zero first and second derivatives at endpoints.
 * Perfectly symmetric ease-in / ease-out glide.
 */
export const smootherstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * x * (x * (6 * x - 15) + 10);
};

/**
 * Ease-out cubic curve (deceleration curve).
 */
export const easeOutCubic = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
};

/**
 * Ease-out quartic curve.
 */
export const easeOutQuart = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
};

/**
 * Linear vector interpolation between two Vector3Tuples.
 */
export const lerpVector = (
  a: Vector3Tuple,
  b: Vector3Tuple,
  t: number
): Vector3Tuple => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/**
 * Dolly push utility: slides a position toward a target by factor k.
 */
export const dolly = (
  pos: Vector3Tuple,
  target: Vector3Tuple,
  k: number
): Vector3Tuple => [
  target[0] + (pos[0] - target[0]) * k,
  target[1] + (pos[1] - target[1]) * k,
  target[2] + (pos[2] - target[2]) * k,
];

/**
 * Calculates subtle micro-breathing drift after frame 23.
 * Uses Math.sin(frame * frequency) * amplitude, blended in after the push completes
 * to avoid abrupt motion discontinuities.
 */
export const getBreathingDrift = (
  frame: number,
  pushEndFrame: number = DEFAULT_PUSH_FRAMES,
  amplitude: number = 0.015,
  frequency: number = 0.05
): number => {
  if (frame <= pushEndFrame) {
    return 0;
  }
  // Softly blend in the breathing oscillation over ~12 frames
  const blend = interpolate(
    frame,
    [pushEndFrame, pushEndFrame + 12],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: smoothstep,
    }
  );
  return Math.sin(frame * frequency) * amplitude * blend;
};

/**
 * Computes deterministic camera state for a given frame.
 *
 * For the default 5-second test shot (150 frames @ 30 fps):
 * - Frames 0 to 23: Slow ease-in / ease-out camera push from start [0, 1.45, 5.2] to target [0, 1.42, 4.3].
 * - Frame 23 onwards: Holds with subtle micro-breathing drift (Math.sin(frame * 0.05) * 0.015).
 * - Target: Locked on character chest/head [0, 1.35, 0].
 * - FOV: 40° (~40mm equivalent).
 */
export const getCameraState = (
  frame: number,
  config?: CameraShotConfig
): CameraState => {
  const startPos = config?.startPosition ?? DEFAULT_START_POSITION;
  const targetPos = config?.targetPosition ?? DEFAULT_TARGET_POSITION;
  const lookAt = config?.lookAtTarget ?? DEFAULT_CAMERA_TARGET;
  const fov = config?.fov ?? DEFAULT_CAMERA_FOV;
  const pushStart = config?.pushStartFrame ?? DEFAULT_PUSH_START_FRAME;
  const pushDuration = config?.pushDuration ?? DEFAULT_PUSH_FRAMES;
  const pushEnd = pushStart + pushDuration;
  const enableBreathing = config?.enableBreathing ?? true;
  const breathingAmp = config?.breathingAmplitude ?? 0.015;
  const breathingFreq = config?.breathingFrequency ?? 0.05;

  // 1. Calculate push progress with smoothstep / smootherstep ease-in / ease-out
  const progress = interpolate(frame, [pushStart, pushEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: smootherstep,
  });

  // 2. Base camera position along push trajectory
  const baseX = interpolate(progress, [0, 1], [startPos[0], targetPos[0]]);
  const baseY = interpolate(progress, [0, 1], [startPos[1], targetPos[1]]);
  const baseZ = interpolate(progress, [0, 1], [startPos[2], targetPos[2]]);

  // 3. Subtle micro-breathing drift after push completes (applied to vertical Y axis)
  const drift = enableBreathing
    ? getBreathingDrift(frame, pushEnd, breathingAmp, breathingFreq)
    : 0;

  return {
    position: [baseX, baseY + drift, baseZ],
    target: [lookAt[0], lookAt[1], lookAt[2]],
    fov,
  };
};
