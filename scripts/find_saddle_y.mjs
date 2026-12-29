import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  const geom = gltf.scene.children[0].geometry;
  const pos = geom.attributes.position;
  // Saddle is around Z = -20 to 0 (mid-torso)
  let saddleY = 0, count = 0;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const y = pos.getY(i);
    if (z > -40 && z < 10 && y > 80) {
      if (y > saddleY) saddleY = y;
    }
  }
  console.log('Horse back / saddle top: Y =', saddleY);
});
