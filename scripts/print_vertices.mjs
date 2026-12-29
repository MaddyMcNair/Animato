import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  const mesh = gltf.scene.children[0];
  const pos = mesh.geometry.attributes.position;
  console.log('Total vertices:', pos.count);
  for (let i = 0; i < 20; i++) {
    console.log(`v${i}: x=${pos.getX(i).toFixed(1)}, y=${pos.getY(i).toFixed(1)}, z=${pos.getZ(i).toFixed(1)}`);
  }
});
