import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const buf = fs.readFileSync('public/models/Horse.glb');
const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

const loader = new GLTFLoader();
loader.parse(arrayBuffer, '', (gltf) => {
  const mesh = gltf.scene.children[0];
  const geom = mesh.geometry;
  geom.computeVertexNormals();
  
  const posArray = Array.from(geom.attributes.position.array);
  const normArray = Array.from(geom.attributes.normal.array);
  const indexArray = Array.from(geom.index.array);
  const origCols = geom.attributes.color;
  
  const starIndices = new Set([88, 91, 92, 103, 105, 437, 438, 441, 450, 451]);
  
  // Custom Bucephalus vertex colors: rich obsidian stallion with white star
  const colArray = [];
  for (let i = 0; i < origCols.count; i++) {
    if (starIndices.has(i)) {
      // Iconic Bucephalus white star on forehead
      colArray.push(0.98, 0.98, 1.0);
      continue;
    }
    const r = origCols.getX(i);
    if (r > 0.45) {
      // Highlight/face/chest: lifted plum/lavender sheen
      colArray.push(0.16, 0.14, 0.22);
    } else if (r > 0.20) {
      // Main coat: obsidian black with rich purple undertone
      colArray.push(0.08, 0.07, 0.11);
    } else if (r > 0.08) {
      // Mane and tail: deep midnight
      colArray.push(0.04, 0.03, 0.06);
    } else {
      // Hooves and eyes: sharp glossy charcoal
      colArray.push(0.02, 0.02, 0.03);
    }
  }
  
  const morphs = geom.morphAttributes.position.map(attr => Array.from(attr.array));
  
  console.log(`Pos: ${posArray.length}, Norm: ${normArray.length}, Col: ${colArray.length}, Idx: ${indexArray.length}, Morphs: ${morphs.length} x ${morphs[0].length}`);
  
  const posBytes = new Float32Array(posArray).buffer;
  const normBytes = new Float32Array(normArray).buffer;
  const colBytes = new Float32Array(colArray).buffer;
  const indexBytes = new Uint16Array(indexArray).buffer;
  const morphBuffers = morphs.map(m => new Float32Array(m).buffer);
  
  const totalSize = 20 + posBytes.byteLength + normBytes.byteLength + colBytes.byteLength + indexBytes.byteLength + morphBuffers.reduce((a, b) => a + b.byteLength, 0);
  const outBuf = Buffer.alloc(totalSize);
  
  let offset = 0;
  outBuf.writeInt32LE(posArray.length, offset); offset += 4;
  outBuf.writeInt32LE(colArray.length, offset); offset += 4;
  outBuf.writeInt32LE(indexArray.length, offset); offset += 4;
  outBuf.writeInt32LE(morphs.length, offset); offset += 4;
  outBuf.writeInt32LE(morphs[0].length, offset); offset += 4;
  
  Buffer.from(posBytes).copy(outBuf, offset); offset += posBytes.byteLength;
  Buffer.from(normBytes).copy(outBuf, offset); offset += normBytes.byteLength;
  Buffer.from(colBytes).copy(outBuf, offset); offset += colBytes.byteLength;
  Buffer.from(indexBytes).copy(outBuf, offset); offset += indexBytes.byteLength;
  
  for (const mb of morphBuffers) {
    Buffer.from(mb).copy(outBuf, offset); offset += mb.byteLength;
  }
  
  const b64 = outBuf.toString('base64');
  console.log('Compact binary packed, base64 length:', b64.length);

  const tsContent = `// Synchronously parsed compact binary Three.js Horse Geometry with vertex colors & 15 morph targets
import * as THREE from 'three';

const DATA_B64 = "${b64}";

let geomCache: THREE.BufferGeometry | null = null;

export function getHorseGeometry(): THREE.BufferGeometry {
  if (geomCache) return geomCache;

  const binStr = atob(DATA_B64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }

  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  const posCount = dv.getInt32(offset, true); offset += 4;
  const colCount = dv.getInt32(offset, true); offset += 4;
  const indexCount = dv.getInt32(offset, true); offset += 4;
  const morphCount = dv.getInt32(offset, true); offset += 4;
  const morphItemCount = dv.getInt32(offset, true); offset += 4;

  const posArray = new Float32Array(bytes.buffer, bytes.byteOffset + offset, posCount);
  offset += posCount * 4;

  const normArray = new Float32Array(bytes.buffer, bytes.byteOffset + offset, posCount);
  offset += posCount * 4;

  const colArray = new Float32Array(bytes.buffer, bytes.byteOffset + offset, colCount);
  offset += colCount * 4;

  const indexArray = new Uint16Array(bytes.buffer, bytes.byteOffset + offset, indexCount);
  offset += indexCount * 2;

  const morphBuffers: Float32Array[] = [];
  for (let i = 0; i < morphCount; i++) {
    const mb = new Float32Array(bytes.buffer, bytes.byteOffset + offset, morphItemCount);
    offset += morphItemCount * 4;
    morphBuffers.push(mb);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posArray), 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normArray), 3));
  geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colArray), 3));
  geom.setIndex(new THREE.BufferAttribute(new Uint16Array(indexArray), 1));

  geom.morphAttributes.position = morphBuffers.map(
    (arr) => new THREE.BufferAttribute(new Float32Array(arr), 3)
  );
  geom.morphTargetsRelative = true;

  geomCache = geom;
  return geom;
}
`;

  const destPath = '.agents/skills/animated-shorts-kit/code/src/videos/05_alexander/horseGeom.ts';
  fs.writeFileSync(destPath, tsContent);
  console.log('Successfully wrote updated horseGeom.ts with obsidian colors & white star to', destPath);
});
