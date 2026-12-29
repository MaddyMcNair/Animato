import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  console.log('Scene rotation:', gltf.scene.rotation);
  console.log('Scene children:', gltf.scene.children.map(c => ({
    name: c.name,
    rotation: c.rotation,
    position: c.position,
    scale: c.scale
  })));
});
