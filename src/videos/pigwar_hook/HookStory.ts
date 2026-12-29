// Dynamic Cinematography & Story Timeline for The Pig War 5-Second Hook 🥔🐖⚔️
// 150 Frames (5.00s @ 30 fps)
// Starts in Extreme Close-Up on pig's face chewing potato (filling ~70% of frame height),
// then dynamically eases back and tilts up to reveal the vast potato garden, cabin,
// ocean bay, and the two armies confronting each other on the horizon!

import * as THREE from "three";

export const HOOK_FRAMES = 150;
export const FPS = 30;

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// Smooth quintic easing curve for ultra-organic camera deceleration
export const easeInOutQuint = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

// Smooth cubic easing curve
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const lerpV3 = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export type HookCamState = {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  focusTarget: THREE.Vector3;
};

export const getHookCameraAt = (frame: number): HookCamState => {
  const f = Math.max(0, Math.min(HOOK_FRAMES - 1, frame));

  // Extreme Close-Up start state (fills ~70% of frame height)
  const ecuPos: V3 = [0.05, 0.45, 1.06];
  const ecuTgt: V3 = [0.05, 0.44, 0.0];

  // Epic Wide Shot end state (reveals vast patch, cabin, warships, and encampments)
  const widePos: V3 = [0.0, 1.85, 4.85];
  const wideTgt: V3 = [0.0, 0.72, -1.80];

  // Camera Motion Phases:
  // Phase 1 (f0 - f18): Close-up punch hold with subtle micro-push (+1.2% zoom)
  // Phase 2 (f18 - f132): Dynamic crane pull-back & upward tilt
  // Phase 3 (f132 - f150): Gentle wide vista hold as empires are revealed
  let prog = 0;
  if (f < 18) {
    // Subtle hold on ECU
    prog = 0.0;
  } else if (f >= 132) {
    prog = 1.0;
  } else {
    // Dynamic transition over frames 18 to 132 (114 frames = 3.8s)
    const rawT = (f - 18) / (132 - 18);
    prog = easeInOutCubic(rawT);
  }

  // Micro-motion breathing on camera position
  const camBreathY = Math.sin((f / 30) * Math.PI * 1.2) * 0.003;
  const camBreathX = Math.cos((f / 30) * Math.PI * 0.8) * 0.002;

  const currentPos = lerpV3(ecuPos, widePos, prog);
  currentPos[0] += camBreathX;
  currentPos[1] += camBreathY;

  const currentTgt = lerpV3(ecuTgt, wideTgt, prog);

  // Focus target stays pinned to the pig's 3D position [0.05, 0.44, 0.0]
  // so the foreground remains pin-sharp throughout the entire pull-out
  const focusTarget = new THREE.Vector3(0.05, 0.44, 0.0);

  const fov = 36 + prog * 2.0;

  return {
    pos: new THREE.Vector3(...currentPos),
    target: new THREE.Vector3(...currentTgt),
    fov,
    focusTarget,
  };
};
