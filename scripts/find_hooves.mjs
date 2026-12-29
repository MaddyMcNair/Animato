import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  const mesh = gltf.scene.children[0];
  const pos = mesh.geometry.attributes.position;
  // Let's sort vertices by Y
  const verts = [];
  for (let i = 0; i < pos.count; i++) {
    verts.push({ id: i, x: pos.getX(i), y: pos.getY(i), z: pos.getZ(i) });
  }
  verts.sort((a, b) => a.y - b.y);
  console.log('Lowest 5 vertices (hooves):');
  console.log(verts.slice(0, 5));
  console.log('Highest 5 vertices (ears/head):');
  console.log(verts.slice(-5));
});
