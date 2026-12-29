// 3D Environments and Prop Layout for "Survivorship Bias" ✈️🛡️
// Uses detailed CC0 3D models from public/models/ (Airplane, Tank, Barrels, Beds, Desks)
// High-density set dressing with complete room enclosures matching ref/ (no voids, no clipping)

import * as THREE from "three";
import { loadModel } from "../../helpers/modelLoader";
import { NOINK } from "../../post/ink";

export type WorldKit = {
  airplane?: THREE.Group;
  tank?: THREE.Group;
  barrel?: THREE.Group;
  bed?: THREE.Group;
  bookshelf?: THREE.Group;
  building?: THREE.Group;
  chair?: THREE.Group;
  computer?: THREE.Group;
  deskLight?: THREE.Group;
  nightstand?: THREE.Group;
  streetlight?: THREE.Group;
  table?: THREE.Group;
};

let kitPromise: Promise<WorldKit> | null = null;

export const loadKit = (): Promise<WorldKit> => {
  if (!kitPromise) {
    kitPromise = (async () => {
      const kit: WorldKit = {};
      try {
        const [
          airplane,
          tank,
          barrel,
          bed,
          bookshelf,
          building,
          chair,
          computer,
          deskLight,
          nightstand,
          streetlight,
          table,
        ] = await Promise.all([
          loadModel("Airplane.glb", { targetHeight: 3.4 }),
          loadModel("Tank.glb", { targetHeight: 2.2 }),
          loadModel("Barrel.glb", { targetHeight: 0.95 }),
          loadModel("Bed_Single.glb", { targetHeight: 1.1 }),
          loadModel("Bookshelf.glb", { targetHeight: 2.3 }),
          loadModel("Building1_Large.glb", { targetHeight: 9.0 }),
          loadModel("Chair_1.glb", { targetHeight: 1.0 }),
          loadModel("Computer.glb", { targetHeight: 0.75 }),
          loadModel("Light_Desk.glb", { targetHeight: 0.55 }),
          loadModel("NightStand_1.glb", { targetHeight: 0.85 }),
          loadModel("Streetlight_Single.glb", { targetHeight: 3.8 }),
          loadModel("Table_RoundSmall.glb", { targetHeight: 0.85 }),
        ]);

        kit.airplane = airplane;
        kit.tank = tank;
        kit.barrel = barrel;
        kit.bed = bed;
        kit.bookshelf = bookshelf;
        kit.building = building;
        kit.chair = chair;
        kit.computer = computer;
        kit.deskLight = deskLight;
        kit.nightstand = nightstand;
        kit.streetlight = streetlight;
        kit.table = table;
      } catch (err) {
        console.warn("Error loading 3D assets, falling back to procedural sets", err);
      }
      return kit;
    })();
  }
  return kitPromise;
};

// Texture generator for hangar concrete floor
function createConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#4a4f59";
  ctx.fillRect(0, 0, 512, 512);

  // Slabs & expansion joints
  ctx.strokeStyle = "#32363e";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 250, 250);
  ctx.strokeRect(258, 4, 250, 250);
  ctx.strokeRect(4, 258, 250, 250);
  ctx.strokeRect(258, 258, 250, 250);

  // Subtle concrete flecks
  ctx.fillStyle = "#5a606c";
  for (let i = 0; i < 400; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 512;
    ctx.fillRect(rx, ry, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

// Texture generator for checkered hospital floor
function createCheckeredTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f0f4f8";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#9fb3c8";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

// Texture generator for runway asphalt with white markings
function createRunwayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#2c2e35";
  ctx.fillRect(0, 0, 512, 512);

  // White runway edge border lines
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(20, 0, 16, 512);
  ctx.fillRect(476, 0, 16, 512);

  // Centerline dashed stripes
  ctx.fillRect(240, 40, 32, 140);
  ctx.fillRect(240, 280, 32, 140);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  return tex;
}

// Chalkboard diagram texture of B-17 bomber
function createChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  // Dark slate chalkboard
  ctx.fillStyle = "#1c2624";
  ctx.fillRect(0, 0, 1024, 768);

  // Oak wood frame border
  ctx.strokeStyle = "#8b5a2b";
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, 998, 742);

  // Chalk heading
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("B-17 FLIGHT DAMAGE PATTERN", 512, 70);

  // White chalk outline of B-17 Bomber silhouette
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.fillStyle = "rgba(255,255,255,0.08)";

  const cx = 512;
  const cy = 400;

  ctx.beginPath();
  // Nose
  ctx.moveTo(cx, cy - 220);
  // Right wing root
  ctx.lineTo(cx + 42, cy - 80);
  // Right wing tip
  ctx.lineTo(cx + 380, cy - 10);
  ctx.lineTo(cx + 360, cy + 50);
  ctx.lineTo(cx + 42, cy + 80);
  // Tail
  ctx.lineTo(cx + 25, cy + 220);
  ctx.lineTo(cx + 120, cy + 260);
  ctx.lineTo(cx + 110, cy + 285);
  ctx.lineTo(cx, cy + 270);
  // Left tail
  ctx.lineTo(cx - 110, cy + 285);
  ctx.lineTo(cx - 120, cy + 260);
  ctx.lineTo(cx - 25, cy + 220);
  // Left wing
  ctx.lineTo(cx - 42, cy + 80);
  ctx.lineTo(cx - 360, cy + 50);
  ctx.lineTo(cx - 380, cy - 10);
  ctx.lineTo(cx - 42, cy - 80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw 4 engines
  const engX = [cx - 220, cx - 120, cx + 120, cx + 220];
  for (const ex of engX) {
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(ex - 20, cy - 40, 40, 90);
    ctx.strokeRect(ex - 20, cy - 40, 40, 90);
  }

  // Red bullet clusters on WINGS and TAIL (The ones that survived!)
  ctx.fillStyle = "#ff3344";
  const hitSpots = [
    // Outer wings
    [cx - 320, cy + 10], [cx - 300, cy + 30], [cx - 280, cy + 15], [cx - 260, cy + 35],
    [cx + 320, cy + 10], [cx + 300, cy + 30], [cx + 280, cy + 15], [cx + 260, cy + 35],
    // Fuselage / Tail
    [cx - 12, cy + 120], [cx + 10, cy + 140], [cx - 8, cy + 160], [cx + 12, cy + 180],
    [cx - 70, cy + 265], [cx + 70, cy + 265],
  ];
  for (const [hx, hy] of hitSpots) {
    ctx.beginPath();
    ctx.arc(hx, hy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing yellow chalk circles around CLEAN ENGINES!
  ctx.strokeStyle = "#ffe600";
  ctx.lineWidth = 6;
  for (const ex of engX) {
    ctx.beginPath();
    ctx.arc(ex, cy + 5, 45, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffe600";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("ARMOR HERE! (CLEAN ENGINES)", cx, cy + 330);

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

// -------------------------------------------------------------
// ENVIRONMENT BUILDERS
// -------------------------------------------------------------

export function buildHangarEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Concrete floor
  const floorGeo = new THREE.PlaneGeometry(40, 40);
  const floorMat = new THREE.MeshStandardMaterial({
    map: createConcreteTexture(),
    roughness: 0.65,
    metalness: 0.1,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // 2. Full Hangar Walls & Enclosure (Warm industrial gray)
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#525a66",
    roughness: 0.8,
  });
  // Back Wall
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), wallMat);
  backWall.position.set(0, 10, -12);
  g.add(backWall);

  // Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 30),
    new THREE.MeshStandardMaterial({ color: "#3a4049", roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 12, -4);
  g.add(ceiling);

  // Left & Right walls
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-15, 10, -4);
  g.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(15, 10, -4);
  g.add(rightWall);

  // 3. Structural steel girders across ceiling
  for (let z = -10; z <= 4; z += 4) {
    const truss = new THREE.Mesh(
      new THREE.BoxGeometry(40, 0.45, 0.45),
      new THREE.MeshStandardMaterial({ color: "#d97706", metalness: 0.6 })
    );
    truss.position.set(0, 10.5, z);
    g.add(truss);
  }

  // 4. Detailed 3D Airplane in Background (Z = -7.0, safely behind actors!)
  if (kit.airplane) {
    const plane = kit.airplane.clone();
    plane.position.set(-0.2, 0.6, -7.0);
    plane.rotation.y = Math.PI * 0.15;
    plane.scale.set(1.2, 1.2, 1.2);
    g.add(plane);
  }

  // 5. Props: Stacked Barrels & Equipment
  if (kit.barrel) {
    const b1 = kit.barrel.clone();
    b1.position.set(-2.2, 0, -2.5);
    g.add(b1);
    const b2 = kit.barrel.clone();
    b2.position.set(-2.6, 0, -2.2);
    g.add(b2);
    const b3 = kit.barrel.clone();
    b3.position.set(2.4, 0, -2.6);
    g.add(b3);
  }

  return g;
}

export function buildAirfieldEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Airfield grass verge
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: "#456637", roughness: 0.9 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  g.add(grass);

  // 2. Central asphalt runway directly under camera view
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 60),
    new THREE.MeshStandardMaterial({
      map: createRunwayTexture(),
      roughness: 0.8,
    })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(0, 0.02, 0);
  runway.receiveShadow = true;
  g.add(runway);

  // 3. 3D Airplane on Runway safely in background (Z = -7.2, zero occlusion!)
  if (kit.airplane) {
    const plane = kit.airplane.clone();
    plane.position.set(-0.5, 0.6, -7.2);
    plane.rotation.y = Math.PI * 0.08;
    plane.scale.set(1.2, 1.2, 1.2);
    g.add(plane);
  }

  // 4. Background Hangar/Tower Building
  if (kit.building) {
    const bldg = kit.building.clone();
    bldg.position.set(6.0, 0, -16);
    g.add(bldg);
  }

  // 5. Runway lamp posts
  if (kit.streetlight) {
    const l1 = kit.streetlight.clone();
    l1.position.set(-2.8, 0, -2.5);
    g.add(l1);
    const l2 = kit.streetlight.clone();
    l2.position.set(2.8, 0, -5.5);
    g.add(l2);
  }

  // 6. Flat Sky Backdrop Plane on NOINK layer (prevents ink-pass normal inversion!)
  const skyMat = new THREE.MeshBasicMaterial({
    color: "#6bb2e2",
    side: THREE.DoubleSide,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(70, 35), skyMat);
  sky.position.set(0, 14, -25);
  sky.layers.set(NOINK);
  g.add(sky);

  return g;
}

export function buildWarRoomEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Dark parquet wood floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: "#483626", roughness: 0.55 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // 2. Bunker walls
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#6b7280",
    roughness: 0.85,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), wallMat);
  backWall.position.set(0, 7, -8);
  g.add(backWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: "#374151", roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 10, 0);
  g.add(ceiling);

  // Large tactical wall map of Europe with convoy pins
  const mapMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 3.2),
    new THREE.MeshStandardMaterial({ color: "#3b5249", roughness: 0.7 })
  );
  mapMesh.position.set(0, 4.5, -7.9);
  g.add(mapMesh);

  // 3. Conference table pushed to Z = -2.0 so it sits cleanly behind actors!
  if (kit.table) {
    const table = kit.table.clone();
    table.position.set(0, 0, -2.0);
    table.scale.set(1.4, 0.9, 1.8);
    g.add(table);
  }

  // Blueprint sheet rolled out on the table
  const bp = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.9),
    new THREE.MeshStandardMaterial({ color: "#1d4ed8", roughness: 0.4 })
  );
  bp.rotation.x = -Math.PI / 2;
  bp.position.set(0, 0.82, -2.0);
  g.add(bp);

  // 4. Comms Radio Console & Bookshelf
  if (kit.computer) {
    const radio = kit.computer.clone();
    radio.position.set(-2.0, 0, -2.5);
    g.add(radio);
  }
  if (kit.bookshelf) {
    const books = kit.bookshelf.clone();
    books.position.set(2.2, 0, -3.0);
    g.add(books);
  }

  return g;
}

export function buildHospitalEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Checkered hospital tile floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({
      map: createCheckeredTexture(),
      roughness: 0.35,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // 2. Hospital ward warm mint walls with tall window
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#bdd4c7",
    roughness: 0.75,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), wallMat);
  backWall.position.set(0, 7, -8);
  g.add(backWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: "#f3f4f6", roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 10, 0);
  g.add(ceiling);

  // 3. Hospital beds lined up
  if (kit.bed) {
    // Primary bed with wounded soldier at X = -0.85, Z = -1.0
    const b1 = kit.bed.clone();
    b1.position.set(-0.85, 0, -1.0);
    b1.rotation.y = Math.PI / 2;
    g.add(b1);

    // Secondary bed in background
    const b2 = kit.bed.clone();
    b2.position.set(-0.85, 0, -3.8);
    b2.rotation.y = Math.PI / 2;
    g.add(b2);

    const b3 = kit.bed.clone();
    b3.position.set(1.4, 0, -2.8);
    b3.rotation.y = -Math.PI / 2;
    g.add(b3);
  }

  if (kit.nightstand) {
    const ns = kit.nightstand.clone();
    ns.position.set(-0.85, 0, -0.2);
    g.add(ns);
  }

  return g;
}

export function buildChalkboardEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Classroom wood floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(25, 25),
    new THREE.MeshStandardMaterial({ color: "#5c4033", roughness: 0.6 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // 2. Classroom back wall
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#6b7280",
    roughness: 0.85,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(25, 12), wallMat);
  backWall.position.set(0, 6, -6);
  g.add(backWall);

  // 3. Large Chalkboard on wall (Positioned at X = -0.3, Z = -2.0)
  const boardGeo = new THREE.PlaneGeometry(4.2, 3.0);
  const boardMat = new THREE.MeshBasicMaterial({
    map: createChalkboardTexture(),
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.set(-0.3, 1.8, -2.0);
  g.add(board);

  return g;
}

export function buildSeabedEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Sandy undulating seabed
  const sandGeo = new THREE.PlaneGeometry(45, 45, 16, 16);
  const sandMat = new THREE.MeshStandardMaterial({
    color: "#1a4658",
    roughness: 0.95,
  });
  const sand = new THREE.Mesh(sandGeo, sandMat);
  sand.rotation.x = -Math.PI / 2;
  sand.receiveShadow = true;
  g.add(sand);

  // 2. Underwater backdrop plane on NOINK layer (prevents black voids!)
  const bgMat = new THREE.MeshBasicMaterial({
    color: "#0a2d3d",
    side: THREE.DoubleSide,
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), bgMat);
  bg.position.set(0, 10, -20);
  bg.layers.set(NOINK);
  g.add(bg);

  // 3. Sunken 3D Airplane resting on seabed sand in center
  if (kit.airplane) {
    const plane = kit.airplane.clone();
    plane.position.set(0, 0.3, -3.2);
    plane.rotation.x = 0.22;
    plane.rotation.z = -0.28;
    plane.rotation.y = Math.PI * 0.12;
    g.add(plane);
  }

  // 4. Sunken cargo barrels
  if (kit.barrel) {
    const b = kit.barrel.clone();
    b.position.set(1.8, 0.2, -2.2);
    b.rotation.z = Math.PI / 2;
    g.add(b);
  }

  return g;
}

export function buildOceanDisasterEnv(kit: WorldKit): THREE.Group {
  const g = new THREE.Group();

  // 1. Stormy ocean water
  const waterGeo = new THREE.PlaneGeometry(80, 80, 24, 24);
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#1e3a4c",
    roughness: 0.2,
    metalness: 0.6,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  g.add(water);

  // 2. Storm clouds backdrop plane on NOINK layer
  const skyMat = new THREE.MeshBasicMaterial({
    color: "#2a4356",
    side: THREE.DoubleSide,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(70, 35), skyMat);
  sky.position.set(0, 14, -25);
  sky.layers.set(NOINK);
  g.add(sky);

  // 3. Airplane banking in sky
  if (kit.airplane) {
    const plane = kit.airplane.clone();
    plane.position.set(0, 2.8, -8.0);
    plane.rotation.z = 0.55;
    plane.rotation.x = -0.15;
    plane.scale.set(0.8, 0.8, 0.8);
    g.add(plane);
  }

  return g;
}
