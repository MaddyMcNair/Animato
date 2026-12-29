import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  const geom = gltf.scene.children[0].geometry;
  const pos = geom.attributes.position;
  let minZ = 9999, maxZ = -9999, minZY = 0, maxZY = 0;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const y = pos.getY(i);
    if (z < minZ) { minZ = z; minZY = y; }
    if (z > maxZ) { maxZ = z; maxZY = y; }
  }
  console.log(`Min Z = ${minZ} (Y=${minZY}) | Max Z = ${maxZ} (Y=${maxZY})`);
});
