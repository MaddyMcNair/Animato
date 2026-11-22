import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import fs from "fs";

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
};

const scene = new THREE.Scene();
const room = new THREE.Group();
room.name = "RoomProps";

// Table
const woodMat = new THREE.MeshStandardMaterial({ color: 0x82542e, roughness: 0.8 });
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.4), woodMat);
tableTop.position.set(0, 1.0, 0);
room.add(tableTop);

[[-0.95, 0.5, -0.55], [0.95, 0.5, -0.55], [-0.95, 0.5, 0.55], [0.95, 0.5, 0.55]].forEach(([x, y, z]) => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.0, 12), woodMat);
  leg.position.set(x, y, z);
  room.add(leg);
});

// Stool / Chair
const chair = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.7), woodMat);
chair.position.set(-0.3, 0.55, 1.3);
room.add(chair);

// Bookshelf
const shelfMat = new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.9 });
const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.6), shelfMat);
shelf.position.set(-2.2, 1.2, -1.8);
room.add(shelf);

// Books on shelf
const bookColors = [0x992222, 0x225599, 0x228833, 0xcc8822];
for (let i = 0; i < 4; i++) {
  const bMat = new THREE.MeshStandardMaterial({ color: bookColors[i] });
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.4), bMat);
  book.position.set(-2.6 + i * 0.18, 1.4, -1.75);
  room.add(book);
}

// Vintage Lamp on table
const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.3 });
const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 16), brassMat);
lampBase.position.set(0.6, 1.08, -0.2);
room.add(lampBase);

const lampRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), brassMat);
lampRod.position.set(0.6, 1.42, -0.2);
room.add(lampRod);

const shadeMat = new THREE.MeshStandardMaterial({ color: 0x245533, roughness: 0.6 });
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.35, 16, 1, true), shadeMat);
lampShade.position.set(0.6, 1.7, -0.2);
lampShade.rotation.x = Math.PI;
room.add(lampShade);

scene.add(room);

const exporter = new GLTFExporter();
exporter.parse(
  scene,
  (gltf) => {
    const buffer = Buffer.from(gltf);
    fs.mkdirSync("public/models", { recursive: true });
    fs.writeFileSync("public/models/room_props.glb", buffer);
    console.log("SUCCESS! Created public/models/room_props.glb, size:", buffer.length, "bytes");
  },
  (err) => console.error("Export error:", err),
  { binary: true }
);
