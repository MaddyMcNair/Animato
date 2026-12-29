import fs from 'fs';

const buf = fs.readFileSync('public/models/Horse.glb');
const b64 = buf.toString('base64');
console.log('Horse.glb base64 length:', b64.length);

const tsContent = `// Auto-generated synchronously embedded Three.js Horse model with 15 morph targets
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const B64_GLB = "${b64}";

let cachedGeom: THREE.BufferGeometry | null = null;

export function getHorseGeometry(): THREE.BufferGeometry {
  if (cachedGeom) return cachedGeom;
  
  // Decode base64 into ArrayBuffer synchronously
  const binStr = atob(B64_GLB);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  
  const loader = new GLTFLoader();
  loader.parse(bytes.buffer, '', (gltf) => {
    const mesh = gltf.scene.children[0] as THREE.Mesh;
    cachedGeom = mesh.geometry.clone();
  }, (err) => {
    console.error('Failed to parse embedded Horse geometry:', err);
  });
  
  return cachedGeom!;
}
`;

fs.writeFileSync('.agents/skills/animated-shorts-kit/code/src/videos/05_alexander/horseGeom.ts', tsContent);
console.log('Saved horseGeom.ts successfully!');
