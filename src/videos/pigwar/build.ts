// 3D Procedural Sets and Geometry for The Pig War of 1859 🥔🐖⚔️
// Rich 3D models populated generously throughout scenes (sailing warships, cabins, fences, cannons, maps, tables).
// Implements Universal Visual Rules:
// - Real 3D geometry with black ink outlines on every edge
// - Hand-painted textures (wood grain, grass, dirt, canvas, map parchment)
// - Saturated colors, warm highlights, cool blue shadows

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { twoTone } from "./shade";
import { NOINK } from "../../post";
import {
  potatoGardenTexture,
  hillsideGrassTexture,
  cedarWoodTexture,
  vintageMapTexture,
  polishedMahoganyTexture,
  canvasTentTexture,
  smokePuffTexture,
  muzzleFlashTexture,
  americanFlagTexture,
  britishFlagTexture,
} from "./paint";

export type Kit = Record<string, THREE.Object3D>;

// ---------------- Waving Flag Mesh Helper ----------------
export const makeWavingFlag = (
  type: "us" | "uk",
  width = 0.6,
  height = 0.38,
  segmentsX = 10,
  segmentsY = 4
) => {
  const geo = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
  geo.translate(width / 2, 0, 0); // pivot at flagpole edge
  const map = type === "us" ? americanFlagTexture() : britishFlagTexture();
  const mat = new THREE.MeshBasicMaterial({
    map,
    side: THREE.DoubleSide,
    transparent: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.isWavingFlag = true;
  mesh.userData.flagWidth = width;
  mesh.layers.set(NOINK);
  return mesh;
};

// ---------------- Materials Cache ----------------
const mats = new Map<string, THREE.Material>();

export const lam = (
  key: string,
  make: () => THREE.MeshLambertMaterialParameters,
  liftK = 2.0
) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()), liftK);
    mats.set(key, m);
  }
  return m;
};

// ---------------- Model Loader ----------------
export const loadKit = async (): Promise<Kit> => {
  const loader = new GLTFLoader();
  const models = [
    { name: "ship", file: "models/Sail_ship.glb" },
    { name: "cabin", file: "models/House1.glb" },
    { name: "barn", file: "models/House2.glb" },
    { name: "table", file: "models/Table_RoundSmall.glb" },
    { name: "chair", file: "models/Chair_1.glb" },
    { name: "bookshelf", file: "models/Bookshelf.glb" },
  ];

  const kit: Kit = {};
  await Promise.all(
    models.map(async (m) => {
      try {
        const gltf = await loader.loadAsync(staticFile(m.file));
        gltf.scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (mesh.material) {
              const convert = (orig: THREE.Material) => {
                const std = orig as THREE.MeshStandardMaterial;
                let color = std.color ? std.color.clone() : new THREE.Color(0xffffff);
                if (color.r < 0.15 && color.g < 0.12) {
                  color = new THREE.Color("#8a5432"); // warm mahogany wood
                }
                const lambert = new THREE.MeshLambertMaterial({
                  color,
                  map: std.map ?? null,
                  transparent: orig.transparent,
                  opacity: orig.opacity,
                  alphaTest: orig.alphaTest,
                });
                return twoTone(lambert);
              };
              if (Array.isArray(mesh.material)) {
                mesh.material = mesh.material.map(convert);
              } else {
                mesh.material = convert(mesh.material);
              }
            }
          }
        });
        kit[m.name] = gltf.scene;
      } catch (err) {
        console.warn(`Failed to load ${m.file}:`, err);
      }
    })
  );
  return kit;
};

// ---------------- Procedural Set Builders ----------------

/** S1, S3, S4, S5, S20: Potato Garden & Grassy Hillside */
export const makePotatoGardenSet = (kit: Kit) => {
  const g = new THREE.Group();
  g.name = "PotatoGardenSet";

  // 1. Grassy Hillside Ground
  const grassMat = lam("hillsideGrass", () => ({
    map: hillsideGrassTexture(),
    color: "#5da632",
  }));
  const grassGeo = new THREE.PlaneGeometry(16, 16, 16, 16);
  grassGeo.rotateX(-Math.PI / 2);
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.receiveShadow = true;
  g.add(grass);

  // 2. Contoured 3D Tilled Soil Patch with Physical Ridge Furrows
  const soilMat = lam("potatoSoil", () => ({
    map: potatoGardenTexture(),
    color: "#e2c5a8",
  }));
  const soilGeo = new THREE.PlaneGeometry(5.4, 4.2, 40, 32);
  soilGeo.rotateX(-Math.PI / 2);
  const posAttr = soilGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const z = posAttr.getZ(i);
    const x = posAttr.getX(i);
    const ridgeY = Math.sin((z + 0.3) * 4.8) * 0.055 + Math.cos(x * 1.5) * 0.015;
    posAttr.setY(i, Math.max(0.002, ridgeY + 0.03));
  }
  soilGeo.computeVertexNormals();

  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.set(-0.2, 0.0, 0.15);
  soil.receiveShadow = true;
  soil.castShadow = true;
  g.add(soil);

  // 3. 3D Pebbles & Small Earth Clods Scattered on Furrows
  const pebbleMat = lam("pebbleRock", () => ({ color: "#7a7066" }));
  const pebbleGeo = new THREE.DodecahedronGeometry(0.038, 0);
  for (let i = 0; i < 35; i++) {
    const pMesh = new THREE.Mesh(pebbleGeo, pebbleMat);
    const px = -2.2 + (i % 7) * 0.65 + ((i * 13) % 17) * 0.02 - 0.15;
    const pz = -1.6 + Math.floor(i / 7) * 0.75 + ((i * 19) % 23) * 0.02 - 0.2;
    const sc = 0.5 + ((i * 7) % 11) * 0.08;
    pMesh.position.set(px, 0.025, pz);
    pMesh.scale.set(sc, sc * 0.65, sc * 0.9);
    pMesh.rotation.set(i * 0.7, i * 1.3, i * 0.4);
    pMesh.castShadow = true;
    pMesh.receiveShadow = true;
    g.add(pMesh);
  }

  // 4. Multi-Layered 3D Potato Plants with Green Leaves & Purple Flowers
  const leafMat = lam("potatoLeaf", () => ({
    color: "#387820",
    side: THREE.DoubleSide,
  }));
  const flowerMat = lam("potatoFlower", () => ({
    color: "#a46edb",
    side: THREE.DoubleSide,
  }));
  const stamenMat = lam("flowerStamen", () => ({ color: "#ffc818" }));
  const stemMat = lam("plantStem", () => ({ color: "#2c5c1a" }));

  const plantLocations = [
    [-1.8, 0.05, 0.6],
    [-1.1, 0.05, 0.65],
    [-0.4, 0.05, 0.7],
    [0.6, 0.05, 0.65],
    [1.3, 0.05, 0.6],
    [1.9, 0.05, 0.55],
    [-1.9, 0.05, -0.2],
    [-1.2, 0.05, -0.15],
    [0.9, 0.05, -0.15],
    [1.7, 0.05, -0.2],
    [-1.5, 0.05, -1.0],
    [-0.7, 0.05, -0.95],
    [0.4, 0.05, -0.95],
    [1.4, 0.05, -1.0],
  ];

  for (let idx = 0; idx < plantLocations.length; idx++) {
    const [px, py, pz] = plantLocations[idx];
    const plantGrp = new THREE.Group();
    plantGrp.position.set(px, py, pz);
    plantGrp.userData = { isPotatoPlant: true, plantIndex: idx };

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.28, 5), stemMat);
    stem.position.y = 0.14;
    stem.castShadow = true;
    plantGrp.add(stem);

    for (let l = 0; l < 7; l++) {
      const leafGeo = new THREE.PlaneGeometry(0.14, 0.08);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const lAngle = (l / 7) * Math.PI * 2 + idx * 0.4;
      const lRad = 0.11;
      leaf.position.set(Math.cos(lAngle) * lRad, 0.16 + (l % 3) * 0.04, Math.sin(lAngle) * lRad);
      leaf.rotation.x = Math.PI / 3;
      leaf.rotation.y = lAngle;
      leaf.castShadow = true;
      plantGrp.add(leaf);
    }

    for (let fl = 0; fl < 2; fl++) {
      const flowerGrp = new THREE.Group();
      flowerGrp.position.set(fl === 0 ? -0.06 : 0.06, 0.26 + fl * 0.03, fl === 0 ? 0.04 : -0.04);
      for (let p = 0; p < 5; p++) {
        const petal = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.05), flowerMat);
        petal.rotation.z = (p / 5) * Math.PI * 2;
        petal.position.y = 0.025;
        flowerGrp.add(petal);
      }
      const stamen = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.03, 5), stamenMat);
      stamen.position.z = 0.015;
      flowerGrp.add(stamen);
      plantGrp.add(flowerGrp);
    }
    g.add(plantGrp);
  }

  // 5. Wooden Split Rail Fence
  const woodMat = lam("fenceWood", () => ({
    map: cedarWoodTexture(),
    color: "#f0dfcc",
  }));
  for (let x = -4.0; x <= 4.0; x += 1.8) {
    // Fence post
    const postGeo = new THREE.CylinderGeometry(0.06, 0.07, 1.2, 6);
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(x, 0.6, -1.8);
    post.castShadow = true;
    post.receiveShadow = true;
    g.add(post);

    // Horizontal rails
    if (x < 4.0) {
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.08), woodMat);
      rail1.position.set(x + 0.9, 0.9, -1.8);
      rail1.castShadow = true;
      g.add(rail1);

      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.08), woodMat);
      rail2.position.set(x + 0.9, 0.45, -1.8);
      rail2.castShadow = true;
      g.add(rail2);
    }
  }

  // 4. Crooked Scarecrow with tiny hat
  const scGroup = new THREE.Group();
  scGroup.position.set(-2.2, 0, -0.6);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 6), woodMat);
  pole.position.y = 1.0;
  pole.castShadow = true;
  scGroup.add(pole);
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), woodMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = 1.5;
  crossbar.castShadow = true;
  scGroup.add(crossbar);
  // Straw hat on scarecrow
  const scHat = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.22, 8),
    lam("scHat", () => ({ color: "#d2a855" }))
  );
  scHat.position.set(0.05, 2.05, 0);
  scHat.rotation.z = 0.2;
  scHat.castShadow = true;
  scGroup.add(scHat);
  g.add(scGroup);

  // 5. 3D Log Cabin in background
  if (kit.cabin) {
    const cabin = kit.cabin.clone();
    cabin.position.set(-3.6, 0, -3.8);
    cabin.scale.set(0.7, 0.7, 0.7);
    cabin.rotation.y = 0.4;
    g.add(cabin);
  }

  // Living World Detail: Cabin Chimney Smoke Puffs (rising, expanding, drifting)
  const chimneyGroup = new THREE.Group();
  chimneyGroup.name = "ChimneySmoke";
  chimneyGroup.position.set(-3.4, 2.45, -3.6);
  chimneyGroup.userData.isChimneySmoke = true;
  chimneyGroup.layers.set(NOINK);
  const smokeTex = smokePuffTexture();
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    puff.userData.puffIndex = i;
    puff.layers.set(NOINK);
    chimneyGroup.add(puff);
  }
  g.add(chimneyGroup);

  // Living World Detail: S5 Rifle Muzzle Smoke & Gunshot Particles
  const muzzleGroup = new THREE.Group();
  muzzleGroup.name = "MuzzleSmoke";
  muzzleGroup.position.set(-0.013, 1.12, 0.15);
  muzzleGroup.userData.isMuzzleSmoke = true;
  muzzleGroup.visible = false;
  muzzleGroup.layers.set(NOINK);

  // Muzzle flash starburst
  const flash = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.55),
    new THREE.MeshBasicMaterial({
      map: muzzleFlashTexture(),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  flash.name = "MuzzleFlash";
  flash.layers.set(NOINK);
  muzzleGroup.add(flash);

  // Expanding muzzle smoke puffs
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.45),
      new THREE.MeshBasicMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    puff.name = `MuzzlePuff_${i}`;
    puff.userData.puffIndex = i;
    puff.layers.set(NOINK);
    muzzleGroup.add(puff);
  }
  g.add(muzzleGroup);

  // 6. Central Split-Rail Fence (dividing American garden on left from British sheep ranch on right)
  for (let z = -2.4; z <= 1.8; z += 1.4) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 6), woodMat);
    post.position.set(-0.05, 0.55, z);
    post.castShadow = true;
    post.receiveShadow = true;
    g.add(post);

    if (z < 1.8) {
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.45), woodMat);
      railTop.position.set(-0.05, 0.85, z + 0.7);
      railTop.castShadow = true;
      g.add(railTop);

      // Bottom rail (loose gap at center where pig squeezes under)
      const railBottom = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.45), woodMat);
      railBottom.position.set(-0.05, z > -0.5 && z < 0.8 ? 0.65 : 0.42, z + 0.7);
      railBottom.castShadow = true;
      g.add(railBottom);
    }
  }

  // 7. British Sheep Ranch on the Right (x > 0.5)
  const sheepWoolMat = lam("sheepWool", () => ({ color: "#f5f3ec" }));
  const sheepSkinMat = lam("sheepSkin", () => ({ color: "#362a24" }));
  const sheepLocs = [
    [1.8, 0.22, -0.6],
    [2.3, 0.22, 0.5],
  ];

  for (let sIdx = 0; sIdx < sheepLocs.length; sIdx++) {
    const [sx, sy, sz] = sheepLocs[sIdx];
    const sheepGrp = new THREE.Group();
    sheepGrp.position.set(sx, sy, sz);

    // Fluffy cloud wool body
    const wool = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), sheepWoolMat);
    wool.scale.set(1.25, 0.95, 0.95);
    wool.castShadow = true;
    sheepGrp.add(wool);

    // Dark cute face
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), sheepSkinMat);
    face.position.set(-0.25, 0.04, 0.0);
    face.scale.set(0.9, 0.85, 0.85);
    face.castShadow = true;
    sheepGrp.add(face);

    // Little ears
    const ear1 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 5), sheepSkinMat);
    ear1.position.set(-0.24, 0.12, 0.08);
    ear1.rotation.z = -0.5;
    sheepGrp.add(ear1);

    const ear2 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 5), sheepSkinMat);
    ear2.position.set(-0.24, 0.12, -0.08);
    ear2.rotation.z = -0.5;
    sheepGrp.add(ear2);

    // 4 Stick legs
    for (let lx = -1; lx <= 1; lx += 2) {
      for (let lz = -1; lz <= 1; lz += 2) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 5), sheepSkinMat);
        leg.position.set(lx * 0.14, -0.16, lz * 0.12);
        leg.castShadow = true;
        sheepGrp.add(leg);
      }
    }
    g.add(sheepGrp);
  }

  // Living World Detail: S5 Coffee Mug Drop & Shatter on Porch
  const mugGroup = new THREE.Group();
  mugGroup.name = "CoffeeMug";
  mugGroup.position.set(-0.25, 0.95, 0.25);
  mugGroup.userData.isCoffeeMug = true;
  mugGroup.visible = false;
  mugGroup.layers.set(NOINK);

  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.10, 10),
    lam("mugCeramic", () => ({ color: "#ffffff" }))
  );
  mugBody.name = "MugBody";
  mugBody.castShadow = true;
  mugGroup.add(mugBody);

  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.035, 0.012, 6, 10, Math.PI),
    lam("mugCeramic", () => ({ color: "#ffffff" }))
  );
  mugHandle.name = "MugHandle";
  mugHandle.position.set(-0.048, 0, 0);
  mugHandle.rotation.y = Math.PI / 2;
  mugHandle.castShadow = true;
  mugGroup.add(mugHandle);

  const shardMat = lam("mugShard", () => ({ color: "#ffffff" }));
  const shardGroup = new THREE.Group();
  shardGroup.name = "MugShards";
  shardGroup.visible = false;
  for (let s = 0; s < 6; s++) {
    const shard = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.015, 0.035), shardMat);
    shard.name = `Shard_${s}`;
    shard.castShadow = true;
    shardGroup.add(shard);
  }
  mugGroup.add(shardGroup);
  g.add(mugGroup);

  // 8. Sparkling Blue Ocean in distance
  const oceanMat = lam("oceanWater", () => ({ color: "#2b5e8c" }));
  const oceanGeo = new THREE.PlaneGeometry(30, 20);
  oceanGeo.rotateX(-Math.PI / 2);
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.set(0, -0.15, -10);
  g.add(ocean);

  // Distant green islands
  const islandMat = lam("distantIsland", () => ({ color: "#3e6432" }));
  for (let i = 0; i < 4; i++) {
    const isGeo = new THREE.SphereGeometry(1.6, 8, 6);
    isGeo.scale(2.5, 0.5, 1.5);
    const island = new THREE.Mesh(isGeo, islandMat);
    island.position.set(-8 + i * 5.2, -0.2, -14);
    g.add(island);
  }

  // Distant sailing warships anchored in the bay
  if (kit.ship) {
    const ship1 = kit.ship.clone();
    ship1.position.set(2.4, -0.2, -8.5);
    ship1.scale.set(0.48, 0.48, 0.48);
    ship1.rotation.y = 0.35;
    ship1.userData.isWarship = true;
    ship1.userData.baseY = -0.2;
    ship1.userData.shipIndex = 0;
    g.add(ship1);

    const ship2 = kit.ship.clone();
    ship2.position.set(-2.8, -0.2, -9.8);
    ship2.scale.set(0.42, 0.42, 0.42);
    ship2.rotation.y = -0.25;
    ship2.userData.isWarship = true;
    ship2.userData.baseY = -0.2;
    ship2.userData.shipIndex = 1;
    g.add(ship2);
  }

  return g;
};

/** S2: Glowing 3D Diorama Map Room */
export const makeDioramaMapRoomSet = () => {
  const g = new THREE.Group();
  g.name = "DioramaMapRoomSet";

  // 1. Dark Wood Room Walls & Floor
  const wallMat = lam("darkWoodWall", () => ({ color: "#181014" }));
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), wallMat);
  backWall.position.set(0, 4, -4);
  g.add(backWall);

  const floorMat = lam("darkWoodFloor", () => ({ color: "#140e12" }));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), floorMat);
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);

  // 2. Map Table
  const tableMat = lam("dioramaTable", () => ({
    map: vintageMapTexture(),
    color: "#d4ba94",
  }));
  const tableGeo = new THREE.CylinderGeometry(0.9, 0.95, 0.2, 32);
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.set(0, 0.8, 0);
  table.receiveShadow = true;
  g.add(table);

  // Table base pedestal
  const pedMat = lam("pedestal", () => ({ color: "#281a18" }));
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.8, 16), pedMat);
  ped.position.set(0, 0.4, 0);
  g.add(ped);

  // 3. Glowing 3D Island Model in Center of Table
  const islandMat = lam("dioramaIsland", () => ({ color: "#4d8836" }));
  const isGeo = new THREE.CylinderGeometry(0.35, 0.45, 0.2, 12);
  const island = new THREE.Mesh(isGeo, islandMat);
  island.position.set(0, 0.98, 0);
  island.castShadow = true;
  g.add(island);

  // Tiny British Flag on Left Shore
  const ukPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6),
    lam("ukPole", () => ({ color: "#d4af37" }))
  );
  ukPole.position.set(-0.35, 1.15, 0);
  g.add(ukPole);
  const ukFlag = makeWavingFlag("uk", 0.22, 0.14);
  ukFlag.position.set(-0.35, 1.25, 0);
  g.add(ukFlag);

  // Tiny American Flag on Right Shore
  const usPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6),
    lam("usPole", () => ({ color: "#d4af37" }))
  );
  usPole.position.set(0.35, 1.15, 0);
  g.add(usPole);
  const usFlag = makeWavingFlag("us", 0.22, 0.14);
  usFlag.position.set(0.35, 1.25, 0);
  g.add(usFlag);

  // Two Water Channels (Lighter Blue Bands on Left & Right)
  const channelMat = lam("waterChannel", () => ({ color: "#4890d8" }));
  const ch1 = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.15, 24, 1, 0.8, 1.5), channelMat);
  ch1.rotateX(-Math.PI / 2);
  ch1.position.set(0, 0.91, 0);
  g.add(ch1);

  const ch2 = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.15, 24, 1, 3.9, 1.5), channelMat);
  ch2.rotateX(-Math.PI / 2);
  ch2.position.set(0, 0.91, 0);
  g.add(ch2);

  // Red Boundary Ropes Snapping Down Channels
  const ropeMat = lam("ropeRed", () => ({ color: "#e62828" }));
  const rope1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 8), ropeMat);
  rope1.position.set(-0.95, 0.95, 0);
  rope1.rotation.z = Math.PI / 2;
  g.add(rope1);

  const rope2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 8), ropeMat);
  rope2.position.set(0.95, 0.95, 0);
  rope2.rotation.z = Math.PI / 2;
  g.add(rope2);

  // Floating Glowing Question Mark Above Island
  const qMat = lam("qMark", () => ({ color: "#ffdd44" }));
  const qTop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16, Math.PI * 1.5), qMat);
  qTop.position.set(0, 1.85, 0);
  g.add(qTop);
  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), qMat);
  qDot.position.set(0, 1.55, 0);
  g.add(qDot);

  return g;
};

/** S8, S10, S11: Coastal Harbor Bay with Warships & Cannons */
export const makeHarborBaySet = (kit: Kit, warshipCount = 3) => {
  const g = new THREE.Group();
  g.name = "HarborBaySet";

  // Pebble Beach Bluff Ground
  const beachMat = lam("beachBluff", () => ({ color: "#ba9e82" }));
  const beachGeo = new THREE.PlaneGeometry(16, 8);
  beachGeo.rotateX(-Math.PI / 2);
  const beach = new THREE.Mesh(beachGeo, beachMat);
  beach.position.set(0, 0, 1.5);
  beach.receiveShadow = true;
  g.add(beach);

  // Ocean Water
  const waterMat = lam("harborWater", () => ({ color: "#3d78a8" }));
  const waterGeo = new THREE.PlaneGeometry(24, 20);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(0, -0.2, -6);
  water.receiveShadow = true;
  g.add(water);

  // 3 to 5 British Sailing Warships Anchored in the Bay
  if (kit.ship) {
    const shipPositions: [number, number, number][] = [
      [1.8, -0.2, -3.8],
      [-1.8, -0.2, -4.5],
      [0.2, -0.2, -5.8],
      [-3.2, -0.2, -6.8],
      [3.0, -0.2, -7.2],
    ];

    for (let s = 0; s < Math.min(warshipCount, shipPositions.length); s++) {
      const ship = kit.ship.clone();
      ship.position.set(...shipPositions[s]);
      ship.scale.set(0.65, 0.65, 0.65);
      ship.rotation.y = 0.3 + s * 0.15;
      // Tag for gentle wave bobbing animation
      ship.userData.isWarship = true;
      ship.userData.baseY = shipPositions[s][1];
      ship.userData.shipIndex = s;

      // Waving British White Ensign flag at ship mainmast top
      const mastFlag = makeWavingFlag("uk", 0.55, 0.35);
      mastFlag.position.set(0, 3.2, 0);
      mastFlag.rotation.y = Math.PI / 2;
      ship.add(mastFlag);

      g.add(ship);
    }
  }

  // Waving American & British flags on the shore bluff / redoubt
  const woodMat = lam("poleWood", () => ({
    map: cedarWoodTexture(),
    color: "#f0dfcc",
  }));

  // American Flag on Redoubt (Left side of beach)
  const usPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 8), woodMat);
  usPole.position.set(-2.2, 1.6, 0.2);
  usPole.castShadow = true;
  g.add(usPole);

  const usFlag = makeWavingFlag("us", 0.75, 0.48);
  usFlag.position.set(-2.2, 2.9, 0.2);
  g.add(usFlag);

  // British Royal Union Flag on Bluff (Right side of beach)
  const ukPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 8), woodMat);
  ukPole.position.set(2.2, 1.6, 0.2);
  ukPole.castShadow = true;
  g.add(ukPole);

  const ukFlag = makeWavingFlag("uk", 0.75, 0.48);
  ukFlag.position.set(2.2, 2.9, 0.2);
  g.add(ukFlag);

  // Brass Cannons on Wooden Carriages on Bluff
  const brassMat = lam("cannonBrass", () => ({ color: "#c89438" }));
  const cartMat = lam("cannonCarriage", () => ({ color: "#6a4828" }));

  for (let c = 0; c < 3; c++) {
    const cannon = new THREE.Group();
    cannon.position.set(-1.8 + c * 1.6, 0.15, 0.8);
    // Barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.0, 10), brassMat);
    barrel.rotation.x = Math.PI / 2 - 0.1;
    barrel.castShadow = true;
    cannon.add(barrel);
    // Carriage
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.7), cartMat);
    carriage.position.y = -0.12;
    carriage.castShadow = true;
    cannon.add(carriage);
    g.add(cannon);
  }

  return g;
};

/** S12: Deadpan Pig Grave Marker Set */
export const makeGraveSet = () => {
  const g = new THREE.Group();
  g.name = "GraveSet";

  // Quiet misty potato dirt
  const groundMat = lam("graveGround", () => ({
    map: potatoGardenTexture(),
    color: "#cca06e",
  }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), groundMat);
  ground.rotateX(-Math.PI / 2);
  ground.receiveShadow = true;
  ground.castShadow = false;
  g.add(ground);

  // Dark earthen soil mound around grave cross
  const moundMat = lam("graveMound", () => ({ color: "#3a2618" }));
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.12, 16), moundMat);
  mound.position.set(0, 0.06, 0);
  mound.receiveShadow = true;
  g.add(mound);

  // Tiny rustic wooden cross headstone
  const woodMat = lam("crossWood", () => ({ color: "#7a5435" }));
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), woodMat);
  post.position.set(0, 0.35, 0);
  post.rotation.z = 0.05; // slightly crooked
  post.castShadow = true;
  g.add(post);

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.08), woodMat);
  crossbar.position.set(0, 0.52, 0);
  crossbar.castShadow = true;
  g.add(crossbar);

  // Potato Wreath adorned with small potatoes hanging on cross (Universal Visual Rule: S6 Grave marker with potato wreath)
  const wreathGrp = new THREE.Group();
  wreathGrp.position.set(0, 0.52, 0.05);
  const wreathRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.035, 8, 16),
    lam("wreathVine", () => ({ color: "#34681c" }))
  );
  wreathRing.castShadow = true;
  wreathGrp.add(wreathRing);

  const wPotMat = lam("wreathPotato", () => ({ color: "#c4924a" }));
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const wp = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), wPotMat);
    wp.scale.set(1.3, 0.9, 0.9);
    wp.position.set(Math.cos(ang) * 0.15, Math.sin(ang) * 0.15, 0.02);
    wp.castShadow = true;
    wreathGrp.add(wp);
  }
  g.add(wreathGrp);

  // Small potato placed on grave mound
  const potatoMat = lam("gravePotato", () => ({ color: "#b88a48" }));
  const potato = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), potatoMat);
  potato.scale.set(1.4, 0.9, 0.9);
  potato.position.set(0.12, 0.06, 0.15);
  potato.castShadow = true;
  g.add(potato);

  return g;
};

/** S14: Admiral's Stateroom Set */
export const makeAdmiralCabinSet = (kit: Kit) => {
  const g = new THREE.Group();
  g.name = "AdmiralCabinSet";

  // Polished mahogany wood floor & paneled walls
  const floorMat = lam("cabinFloor", () => ({
    map: polishedMahoganyTexture(),
    color: "#ffffff",
  }));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), floorMat);
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  floor.castShadow = false;
  g.add(floor);

  const wallMat = lam("cabinWall", () => ({ color: "#f8f6f0" }));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), wallMat);
  wall.position.set(0, 3, -3);
  wall.receiveShadow = true;
  wall.castShadow = false;
  g.add(wall);

  // White baseboard moulding
  const mouldingMat = lam("cabinMoulding", () => ({ color: "#ffffff" }));
  const moulding = new THREE.Mesh(new THREE.BoxGeometry(8, 0.15, 0.05), mouldingMat);
  moulding.position.set(0, 0.075, -2.97);
  g.add(moulding);

  // Large bright window streaming morning sunlight (Universal Visual Rule 3)
  const winMat = lam("cabinWindowFrame", () => ({ color: "#ffffff" }));
  const winGlassMat = lam("cabinWindowGlass", () => ({ color: "#dbeffd" }));
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 0.08), winMat);
  winFrame.position.set(-1.8, 3.2, -2.96);
  g.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), winGlassMat);
  winGlass.position.set(-1.8, 3.2, -2.91);
  g.add(winGlass);

  // Round mahogany table & armchair
  if (kit.table) {
    const table = kit.table.clone();
    table.position.set(0.3, -0.15, -0.3);
    table.scale.set(0.75, 0.75, 0.75);
    g.add(table);
  }
  if (kit.chair) {
    const chair = kit.chair.clone();
    chair.position.set(-0.5, 0, -0.3);
    chair.rotation.y = 0.4;
    g.add(chair);
  }
  if (kit.bookshelf) {
    const shelf = kit.bookshelf.clone();
    shelf.position.set(2.2, 0, -2.6);
    shelf.scale.set(0.9, 0.9, 0.9);
    g.add(shelf);
  }

  // Delicate gold-rimmed porcelain teacup on table
  const cupMat = lam("teaCupMat", () => ({ color: "#ffffff" }));
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.12, 12), cupMat);
  cup.position.set(0.3, 0.45, -0.25);
  cup.castShadow = true;
  g.add(cup);

  return g;
};

/** S17: 12-Year Peace Camps Set */
export const makePeaceCampSet = () => {
  const g = new THREE.Group();
  g.name = "PeaceCampSet";

  // Grassy island ground
  const grassMat = lam("campGrass", () => ({
    map: hillsideGrassTexture(),
    color: "#54982a",
  }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), grassMat);
  ground.rotateX(-Math.PI / 2);
  ground.receiveShadow = true;
  g.add(ground);

  // American Canvas Tent on Left
  const tentMat = lam("usTent", () => ({
    map: canvasTentTexture(),
    color: "#e2d8b8",
  }));
  const usTent = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 4), tentMat);
  usTent.position.set(-2.8, 1.1, -1.5);
  usTent.rotation.y = Math.PI / 4;
  usTent.castShadow = true;
  g.add(usTent);

  // Waving American flag on US camp
  const usCampFlag = makeWavingFlag("us", 0.6, 0.38);
  usCampFlag.position.set(-2.8, 2.3, -1.5);
  g.add(usCampFlag);

  // British Royal Marine Pavilion on Right
  const ukTent = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 4), tentMat);
  ukTent.position.set(2.8, 1.1, -1.5);
  ukTent.rotation.y = Math.PI / 4;
  ukTent.castShadow = true;
  g.add(ukTent);

  // Waving British flag on UK camp
  const ukCampFlag = makeWavingFlag("uk", 0.6, 0.38);
  ukCampFlag.position.set(2.8, 2.3, -1.5);
  g.add(ukCampFlag);

  // Center Rustic Wooden Signpost: "12 YEARS OF CAMPING"
  const woodMat = lam("signWood", () => ({ color: "#8a5832" }));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.2, 8), woodMat);
  post.position.set(0, 1.1, 0.2);
  post.castShadow = true;
  g.add(post);

  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.08), woodMat);
  signBoard.position.set(0, 1.8, 0.2);
  signBoard.castShadow = true;
  g.add(signBoard);

  // Living World Detail: S17 Flying Calendar Pages (12 years fluttering by)
  const calGroup = new THREE.Group();
  calGroup.name = "CalendarPages";
  calGroup.userData.isCalendarPages = true;
  calGroup.layers.set(NOINK);

  const calPaperMat = new THREE.MeshBasicMaterial({
    color: "#fbfaf6",
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const calHeaderMat = new THREE.MeshBasicMaterial({
    color: "#c82828",
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });

  for (let i = 0; i < 10; i++) {
    const pageGrp = new THREE.Group();
    pageGrp.userData.pageIndex = i;

    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), calPaperMat);
    paper.layers.set(NOINK);
    pageGrp.add(paper);

    const redBar = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.08), calHeaderMat);
    redBar.position.set(0, 0.12, 0.005);
    redBar.layers.set(NOINK);
    pageGrp.add(redBar);

    pageGrp.layers.set(NOINK);
    calGroup.add(pageGrp);
  }
  g.add(calGroup);

  return g;
};

/** S16: Rolling Stormy Ocean Ship Deck */
export const makeShipDeckSet = (kit: Kit) => {
  const g = new THREE.Group();
  g.name = "ShipDeckSet";

  // 1. Stormy Ocean Swell all around
  const waterMat = lam("stormyWater", () => ({ color: "#1a3854" }));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(36, 36, 16, 16), waterMat);
  water.rotateX(-Math.PI / 2);
  water.position.set(0, -0.6, 0);
  water.receiveShadow = true;
  g.add(water);

  // 2. Wooden Ship Deck Platform
  const deckGroup = new THREE.Group();
  deckGroup.name = "RockingDeckPlatform";
  deckGroup.userData.isShipDeck = true;

  const woodMat = lam("shipDeckWood", () => ({
    map: polishedMahoganyTexture(),
    color: "#a4784a",
  }));
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.4, 6.0), woodMat);
  deck.position.set(0, -0.2, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  deckGroup.add(deck);

  // Curved ship bulwarks / railings
  const railMat = lam("shipRailing", () => ({ color: "#6a4828" }));
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 5.8), railMat);
  leftRail.position.set(-2.2, 0.45, 0);
  leftRail.castShadow = true;
  deckGroup.add(leftRail);

  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 5.8), railMat);
  rightRail.position.set(2.2, 0.45, 0);
  rightRail.castShadow = true;
  deckGroup.add(rightRail);

  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 0.12), railMat);
  frontRail.position.set(0, 0.45, -2.9);
  frontRail.castShadow = true;
  deckGroup.add(frontRail);

  // Tall wooden ship mainmast with cross-spar & rigging
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 5.5, 8),
    lam("shipMast", () => ({ color: "#8a5832" }))
  );
  mast.position.set(0, 2.6, -1.8);
  mast.castShadow = true;
  deckGroup.add(mast);

  const yardArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6),
    lam("shipYardArm", () => ({ color: "#8a5832" }))
  );
  yardArm.rotation.z = Math.PI / 2;
  yardArm.position.set(0, 4.2, -1.8);
  yardArm.castShadow = true;
  deckGroup.add(yardArm);

  // Waving British White Ensign flag on mast
  const mastFlag = makeWavingFlag("uk", 0.65, 0.42);
  mastFlag.position.set(0, 5.1, -1.8);
  mastFlag.rotation.y = Math.PI / 2;
  deckGroup.add(mastFlag);

  // Brass ship bell
  const bell = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.16, 8),
    lam("shipBell", () => ({ color: "#d8a838" }))
  );
  bell.position.set(0, 1.8, -1.6);
  bell.castShadow = true;
  deckGroup.add(bell);

  g.add(deckGroup);
  return g;
};

/** S18, S19: German Emperor's Imperial Court */
export const makeImperialCourtSet = (kit: Kit) => {
  const g = new THREE.Group();
  g.name = "ImperialCourtSet";

  // Polished mahogany court floor
  const floorMat = lam("courtFloor", () => ({
    map: polishedMahoganyTexture(),
    color: "#ffffff",
  }));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), floorMat);
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);

  // Grand Imperial Prussian Blue Wall with Gold Moulding
  const wallMat = lam("courtWall", () => ({ color: "#182436" }));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), wallMat);
  wall.position.set(0, 3.5, -3.2);
  wall.receiveShadow = true;
  g.add(wall);

  // Gold moulding
  const goldMat = lam("courtGold", () => ({ color: "#d4af37" }));
  const mould1 = new THREE.Mesh(new THREE.BoxGeometry(10, 0.15, 0.05), goldMat);
  mould1.position.set(0, 0.08, -3.17);
  g.add(mould1);
  const mould2 = new THREE.Mesh(new THREE.BoxGeometry(10, 0.15, 0.05), goldMat);
  mould2.position.set(0, 4.2, -3.17);
  g.add(mould2);

  // Two Imperial Red & Gold Banners hanging on wall
  const bannerMat = lam("courtBanner", () => ({ color: "#a81e28" }));
  for (let b = 0; b < 2; b++) {
    const bx = b === 0 ? -2.2 : 2.2;
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.6), bannerMat);
    banner.position.set(bx, 2.8, -3.15);
    banner.castShadow = true;
    g.add(banner);

    const eagle = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), goldMat);
    eagle.position.set(bx, 2.9, -3.14);
    g.add(eagle);
  }

  // Grand Imperial Court Desk / Table
  if (kit.table) {
    const table = kit.table.clone();
    table.position.set(0.0, -0.15, -0.2);
    table.scale.set(0.85, 0.75, 0.85);
    g.add(table);
  }

  // Antique Parchment Map of San Juan Island unrolled on table
  const mapMat = lam("courtMap", () => ({
    map: vintageMapTexture(),
    color: "#f2e4c8",
  }));
  const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.45), mapMat);
  mapMesh.rotateX(-Math.PI / 2);
  mapMesh.position.set(0.0, 0.46, -0.2);
  mapMesh.receiveShadow = true;
  g.add(mapMesh);

  // Brass Calipers and Magnifying Glass on table
  const brassMat = lam("courtBrass", () => ({ color: "#e2b542" }));
  const cal1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), brassMat);
  cal1.rotation.z = 0.4;
  cal1.position.set(-0.16, 0.48, -0.18);
  g.add(cal1);
  const cal2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), brassMat);
  cal2.rotation.z = -0.4;
  cal2.position.set(-0.12, 0.48, -0.18);
  g.add(cal2);

  // Kaiser's Inkwell and Quill
  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 8), lam("courtInk", () => ({ color: "#141414" })));
  inkwell.position.set(0.22, 0.50, -0.22);
  g.add(inkwell);

  const feather = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.25, 4), lam("courtFeather", () => ({ color: "#ffffff" })));
  feather.position.set(0.22, 0.62, -0.22);
  feather.rotation.z = 0.25;
  g.add(feather);

  return g;
};
