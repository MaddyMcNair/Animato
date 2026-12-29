// Card Material & 5-Stop Feathered Contact Shadows for 3D Remotion 🛡️
import * as THREE from "three";
import { NOINK } from "../../post/ink";

// 5-stop feathered smooth radial contact shadow (UNIVERSAL VISUAL RULES #5)
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0.0, "rgba(20, 16, 28, 0.72)");
  grad.addColorStop(0.25, "rgba(24, 18, 34, 0.52)");
  grad.addColorStop(0.5, "rgba(32, 22, 42, 0.30)");
  grad.addColorStop(0.75, "rgba(40, 28, 50, 0.10)");
  grad.addColorStop(1.0, "rgba(40, 28, 50, 0.0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 128, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function contactShadowMaterial(map: THREE.Texture): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  return mat;
}

export function characterCardMaterial(texture: THREE.CanvasTexture): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
  return mat;
}
