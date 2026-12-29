import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  const mesh = gltf.scene.children[0];
  console.log('Mesh rotation:', mesh.rotation);
  console.log('Mesh position:', mesh.position);
  console.log('Mesh scale:', mesh.scale);
  console.log('Mesh up:', mesh.up);
  
  // Find hooves (min Y)
  const pos = mesh.geometry.attributes.position;
  let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999, minZ = 9999, maxZ = -9999;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  console.log(`X: [${minX}, ${maxX}] span=${maxX - minX}`);
  console.log(`Y: [${minY}, ${maxY}] span=${maxY - minY}`);
  console.log(`Z: [${minZ}, ${maxZ}] span=${maxZ - minZ}`);
});
