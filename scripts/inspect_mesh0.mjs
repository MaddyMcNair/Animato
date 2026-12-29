import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

const loader = new GLTFLoader();
loader.parse(arrayBuffer, '', (gltf) => {
  const mesh = gltf.scene.children[0];
  console.log('Mesh name:', mesh.name);
  console.log('Material:', mesh.material.name, mesh.material.type);
  console.log('MorphTargetInfluences length:', mesh.morphTargetInfluences?.length);
  console.log('MorphTargetDictionary:', mesh.morphTargetDictionary);
  console.log('Position count:', mesh.geometry.attributes.position.count);
  console.log('Index count:', mesh.geometry.index?.count);
});
