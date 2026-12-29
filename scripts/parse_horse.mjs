import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

const loader = new GLTFLoader();
loader.parse(arrayBuffer, '', (gltf) => {
  console.log('GLTF loaded successfully!');
  console.log('Scene children count:', gltf.scene.children.length);
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      console.log('Mesh found:', child.name);
      console.log('Geometry vertices:', child.geometry.attributes.position.count);
      console.log('Morph targets:', child.geometry.morphAttributes);
      const box = new THREE.Box3().setFromObject(child);
      console.log('Bounding box:', box.min, box.max);
    }
  });
  console.log('Animations:', gltf.animations.map(a => a.name));
}, (err) => {
  console.error('Error parsing GLTF:', err);
});
