// 3D Set Construction for "The Great Stink of 1858"
// Combines high-density procedural architecture and CC0 Victorian GLB assets:
// 1. Parliament Gothic Chamber with arches, red velvet curtains, wood benches, brass candelabra.
// 2. Thames riverbank with cracked mud flats, tilted barges, lime barrels, and sacks.
// 3. Bazalgette's drafting office with drafting table, cobwebbed shelf, and iron safe.
// 4. Night London gaslit street with cobblestones and rowhouses.
// 5. Monumental Victorian brick sewer tunnel with curved arch and lantern glow.
// 6. Broad Street corner with cast-iron water pump, cobblestones, and barrels.

import * as THREE from "three";
import {
  parliamentWoodFloor,
  parliamentWallHD,
  thamesMudHD,
  londonCobbleHD,
  sewerBrickHD,
} from "./paint";
import { twoTone } from "./shade";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const mats = new Map<string, THREE.Material>();

export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};

export const quad = (
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  d: THREE.Vector3,
  u1 = 1,
  v1 = 1,
  u0 = 0,
  v0 = 0
) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3()
    .subVectors(b, a)
    .cross(new THREE.Vector3().subVectors(d, a))
    .normalize();
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]),
      3
    )
  );
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      [0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]),
      3
    )
  );
  g.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      [u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1],
      2
    )
  );
  return g;
};

/**
 * Builds the complete 3D environment with dedicated coordinate zones for all scenes:
 * - Parliament Chamber: around [0, 0, 0]
 * - Thames River & Mud Flats: around [0, 0, -40]
 * - Bazalgette Drafting Office: around [40, 0, 0]
 * - Night Victorian Gaslit Street: around [0, 0, 40]
 * - Brick Sewer Tunnel: around [-40, 0, 0]
 * - Broad Street Pump Corner: around [40, 0, 40]
 */
export function buildStinkEnvironment(models: Record<string, THREE.Group>): THREE.Group {
  const env = new THREE.Group();

  // =========================================================================
  // ZONE 1: PARLIAMENT GOTHIC CHAMBER (around [0, 0, 0])
  // =========================================================================
  const parlGroup = new THREE.Group();
  parlGroup.position.set(0, 0, 0);

  // Hardwood floor
  const parlFloorMat = lam("parlFloor", () => ({
    map: parliamentWoodFloor(),
  }));
  const parlFloorGeo = new THREE.PlaneGeometry(30, 30);
  parlFloorGeo.rotateX(-Math.PI / 2);
  const parlFloor = new THREE.Mesh(parlFloorGeo, parlFloorMat);
  parlFloor.receiveShadow = true;
  parlGroup.add(parlFloor);

  // Back Wall with Burgundy Damask
  const parlWallMat = lam("parlWall", () => ({
    map: parliamentWallHD(),
  }));
  const parlWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), parlWallMat);
  parlWall.position.set(0, 9, -15);
  parlWall.receiveShadow = true;
  parlGroup.add(parlWall);

  // Gothic Arched Windows in Back Wall (Centered at x = 0 for 9:16 framing)
  const stoneMat = lam("stoneMat", () => ({
    color: "#63584e",
  }));
  for (const wx of [0, -4.5, 4.5]) {
    const archPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 12, 0.4), stoneMat);
    archPillarL.position.set(wx - 1.5, 7, -14.8);
    archPillarL.castShadow = true;
    archPillarL.receiveShadow = true;
    parlGroup.add(archPillarL);

    const archPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 12, 0.4), stoneMat);
    archPillarR.position.set(wx + 1.5, 7, -14.8);
    archPillarR.castShadow = true;
    archPillarR.receiveShadow = true;
    parlGroup.add(archPillarR);

    // Arch top
    const archTop = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.4, 16, 1, false, 0, Math.PI), stoneMat);
    archTop.rotation.z = Math.PI;
    archTop.position.set(wx, 13, -14.8);
    parlGroup.add(archTop);

    // River vista behind window (tinted green/sepia)
    const glassMat = new THREE.MeshBasicMaterial({
      color: "#9db882",
      transparent: true,
      opacity: 0.55,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(3, 10), glassMat);
    glass.position.set(wx, 8, -14.9);
    parlGroup.add(glass);

    // Dripping Red Velvet Curtains flanking window
    const curtainMat = lam("curtainMat", () => ({
      color: "#7e1a24",
    }));
    const curL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11, 0.3), curtainMat);
    curL.position.set(wx - 1.8, 7, -14.5);
    curL.castShadow = true;
    parlGroup.add(curL);

    const curR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11, 0.3), curtainMat);
    curR.position.set(wx + 1.8, 7, -14.5);
    curR.castShadow = true;
    parlGroup.add(curR);
  }

  // Parliament Benches from GLB (Placed comfortably inside 9:16 view)
  if (models.bench_wood) {
    const bLeft = models.bench_wood.clone();
    bLeft.position.set(-1.8, 0, -8);
    bLeft.scale.set(1.4, 1.4, 1.4);
    bLeft.rotation.y = Math.PI / 2;
    parlGroup.add(bLeft);

    const bRight = models.bench_wood.clone();
    bRight.position.set(1.8, 0, -8);
    bRight.scale.set(1.4, 1.4, 1.4);
    bRight.rotation.y = -Math.PI / 2;
    parlGroup.add(bRight);
  }

  // Brass Candelabra from GLB
  if (models.candelabrum) {
    const c1 = models.candelabrum.clone();
    c1.position.set(-2.2, 0, -11);
    c1.scale.set(1.5, 1.5, 1.5);
    parlGroup.add(c1);

    const c2 = models.candelabrum.clone();
    c2.position.set(2.2, 0, -11);
    c2.scale.set(1.5, 1.5, 1.5);
    parlGroup.add(c2);
  }

  // Stone Columns from GLB
  if (models.stone_column) {
    const colL = models.stone_column.clone();
    colL.position.set(-12, 0, -14);
    colL.scale.set(2.2, 2.8, 2.2);
    parlGroup.add(colL);

    const colR = models.stone_column.clone();
    colR.position.set(12, 0, -14);
    colR.scale.set(2.2, 2.8, 2.2);
    parlGroup.add(colR);
  }

  // Dispatch Box Table & Gavel
  const tableMat = lam("tableMat", () => ({
    color: "#3a2214",
  }));
  const dispatchBox = new THREE.Mesh(new THREE.BoxGeometry(4, 2.2, 2.5), tableMat);
  dispatchBox.position.set(0, 1.1, -4);
  dispatchBox.castShadow = true;
  dispatchBox.receiveShadow = true;
  parlGroup.add(dispatchBox);

  // Red leather document dispatch boxes on table
  const redBoxMat = lam("redBoxMat", () => ({ color: "#9e2a2b" }));
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.9), redBoxMat);
  box1.position.set(-0.8, 2.4, -4);
  box1.castShadow = true;
  parlGroup.add(box1);

  env.add(parlGroup);

  // =========================================================================
  // ZONE 2: THAMES RIVER & CRACKED MUD FLATS (around [0, 0, -50])
  // =========================================================================
  const riverGroup = new THREE.Group();
  riverGroup.position.set(0, 0, -50);

  // Cracked Mud Flats Ground
  const mudMat = lam("mudMat", () => ({
    map: thamesMudHD(),
  }));
  const mudGeo = new THREE.PlaneGeometry(60, 40);
  mudGeo.rotateX(-Math.PI / 2);
  const mudFloor = new THREE.Mesh(mudGeo, mudMat);
  mudFloor.receiveShadow = true;
  riverGroup.add(mudFloor);

  // Muddy Thames Water Plane
  const waterMat = lam("thamesWaterMat", () => ({
    color: "#3b3420",
    transparent: true,
    opacity: 0.85,
  }));
  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), waterMat);
  waterPlane.rotateX(-Math.PI / 2);
  waterPlane.position.set(0, 0.2, 10);
  riverGroup.add(waterPlane);

  // Tilted Victorian Barge in the mud
  if (models.barge_boat) {
    const barge = models.barge_boat.clone();
    barge.position.set(2, 0.4, 0);
    barge.scale.set(3.5, 3.5, 3.5);
    barge.rotation.set(0.12, -0.4, 0.18); // Tilted in mud
    riverGroup.add(barge);
  }

  // Barrels and Lime Sacks around barge
  if (models.barrel) {
    for (let i = 0; i < 6; i++) {
      const b = models.barrel.clone();
      b.position.set(-3 + i * 1.6, 0.6, -2 + (i % 2) * 1.5);
      b.scale.set(1.4, 1.4, 1.4);
      b.rotation.y = i * 0.8;
      riverGroup.add(b);
    }
  }

  if (models.bags) {
    for (let i = 0; i < 4; i++) {
      const sack = models.bags.clone();
      sack.position.set(4 + i * 1.5, 0.3, 1 + (i % 2) * 1.2);
      sack.scale.set(1.5, 1.5, 1.5);
      riverGroup.add(sack);
    }
  }

  // Background Victorian London Skyline on far riverbank
  if (models.building_large) {
    const bld1 = models.building_large.clone();
    bld1.position.set(-18, 0, -18);
    bld1.scale.set(4.5, 4.5, 4.5);
    riverGroup.add(bld1);

    const bld2 = models.building_large.clone();
    bld2.position.set(18, 0, -18);
    bld2.scale.set(4.5, 4.5, 4.5);
    riverGroup.add(bld2);
  }

  env.add(riverGroup);

  // =========================================================================
  // ZONE 3: BAZALGETTE'S DRAFTING OFFICE (around [50, 0, 0])
  // =========================================================================
  const officeGroup = new THREE.Group();
  officeGroup.position.set(50, 0, 0);

  // Wood floor
  const offFloor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), parlFloorMat);
  offFloor.rotateX(-Math.PI / 2);
  offFloor.receiveShadow = true;
  officeGroup.add(offFloor);

  // Back Office Wall
  const offWallMat = lam("offWall", () => ({ color: "#d8c4a8" }));
  const offWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), offWallMat);
  offWall.position.set(0, 7, -6.5);
  offWall.receiveShadow = true;
  officeGroup.add(offWall);

  // London Map with Red Sewer Lines on Wall
  const mapMat = lam("mapMat", () => ({ color: "#f0e6d2" }));
  const wallMap = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.0), mapMat);
  wallMap.position.set(0, 4.2, -6.4);
  officeGroup.add(wallMap);

  // Red sewer network veins on map
  const redVeinMat = new THREE.MeshBasicMaterial({ color: "#c1121f" });
  for (let k = -2.2; k <= 2.2; k += 0.9) {
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 0.04), redVeinMat);
    vein.position.set(k, 4.2, -6.35);
    vein.rotation.z = k * 0.2;
    officeGroup.add(vein);
  }

  // High Cobwebbed Shelf
  const shelfMat = lam("shelfMat", () => ({ color: "#452d1d" }));
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 1.2), shelfMat);
  shelf.position.set(0, 6.2, -5.8);
  shelf.castShadow = true;
  officeGroup.add(shelf);

  // Ribbon-tied sewer rolled scrolls on the shelf
  const scrollMat = lam("scrollMat", () => ({ color: "#ded1be" }));
  for (let s = -2.2; s <= 2.2; s += 1.1) {
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 12), scrollMat);
    scroll.rotation.x = Math.PI / 2;
    scroll.position.set(s, 6.5, -5.8);
    officeGroup.add(scroll);
  }

  // Engineer Drafting Table in front of Bazalgette
  const draftTable = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.15, 1.6), shelfMat);
  draftTable.position.set(0, 1.1, -2.4);
  draftTable.castShadow = true;
  draftTable.receiveShadow = true;
  officeGroup.add(draftTable);

  // Desk legs
  const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.1);
  for (const lx of [-1.6, 1.6]) {
    for (const lz of [-3.0, -1.8]) {
      const leg = new THREE.Mesh(legGeo, shelfMat);
      leg.position.set(lx, 0.55, lz);
      officeGroup.add(leg);
    }
  }

  // Heavy Iron Safe in corner
  const safeMat = lam("safeMat", () => ({ color: "#1e2229" }));
  const ironSafe = new THREE.Mesh(new THREE.BoxGeometry(2, 2.6, 2), safeMat);
  ironSafe.position.set(2.8, 1.3, -4.5);
  ironSafe.castShadow = true;
  officeGroup.add(ironSafe);

  env.add(officeGroup);

  // =========================================================================
  // ZONE 4: NIGHT VICTORIAN GASLIT STREET (around [0, 0, 50])
  // =========================================================================
  const nightGroup = new THREE.Group();
  nightGroup.position.set(0, 0, 50);

  // Cobblestone ground
  const cobbleMat = lam("cobbleMat", () => ({
    map: londonCobbleHD(),
  }));
  const cobbleFloor = new THREE.Mesh(new THREE.PlaneGeometry(35, 35), cobbleMat);
  cobbleFloor.rotateX(-Math.PI / 2);
  cobbleFloor.receiveShadow = true;
  nightGroup.add(cobbleFloor);

  // Row of Victorian Houses
  if (models.house_1) {
    const h1 = models.house_1.clone();
    h1.position.set(-12, 0, -10);
    h1.scale.set(3.5, 3.5, 3.5);
    nightGroup.add(h1);
  }
  if (models.house_2) {
    const h2 = models.house_2.clone();
    h2.position.set(12, 0, -10);
    h2.scale.set(3.5, 3.5, 3.5);
    nightGroup.add(h2);
  }

  // Cast-Iron Gas Streetlights
  if (models.streetlight) {
    const sl1 = models.streetlight.clone();
    sl1.position.set(-6, 0, 2);
    sl1.scale.set(2.2, 2.2, 2.2);
    nightGroup.add(sl1);

    const sl2 = models.streetlight.clone();
    sl2.position.set(6, 0, 2);
    sl2.scale.set(2.2, 2.2, 2.2);
    nightGroup.add(sl2);
  }

  // Warm Gas Lamp Glow Lights
  const gasLight1 = new THREE.PointLight("#ffb040", 2.5, 18, 1.2);
  gasLight1.position.set(-6, 7.5, 2);
  nightGroup.add(gasLight1);

  const gasLight2 = new THREE.PointLight("#ffb040", 2.5, 18, 1.2);
  gasLight2.position.set(6, 7.5, 2);
  nightGroup.add(gasLight2);

  env.add(nightGroup);

  // =========================================================================
  // ZONE 5: MONUMENTAL BRICK SEWER TUNNEL (around [-50, 0, 0])
  // =========================================================================
  const sewerGroup = new THREE.Group();
  sewerGroup.position.set(-50, 0, 0);

  // Curved Egg-Shaped Brick Sewer Arch
  const sewerMat = lam("sewerMat", () => ({
    map: sewerBrickHD(),
  }));
  // Cylinder arch open at ends
  const archGeo = new THREE.CylinderGeometry(8, 8, 30, 24, 1, true, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  archGeo.rotateX(Math.PI);
  const sewerArch = new THREE.Mesh(archGeo, sewerMat);
  sewerArch.position.set(0, 4, 0);
  sewerArch.receiveShadow = true;
  sewerGroup.add(sewerArch);

  // Sewer walkway ledge
  const ledgeMat = lam("ledgeMat", () => ({ color: "#4a3c36" }));
  const ledgeL = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 30), ledgeMat);
  ledgeL.position.set(-4.5, 0.75, 0);
  sewerGroup.add(ledgeL);

  const ledgeR = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 30), ledgeMat);
  ledgeR.position.set(4.5, 0.75, 0);
  sewerGroup.add(ledgeR);

  // Sewer Water Flowing Flume in center
  const sewerWaterMat = lam("sewerWaterMat", () => ({
    color: "#283424",
    transparent: true,
    opacity: 0.9,
  }));
  const sewerWater = new THREE.Mesh(new THREE.BoxGeometry(6, 0.8, 30), sewerWaterMat);
  sewerWater.position.set(0, 0.3, 0);
  sewerGroup.add(sewerWater);

  // Wall-mounted Victorian Iron Lanterns in tunnel
  const lanternMat = new THREE.MeshBasicMaterial({ color: "#ffa533" });
  for (let lz = -10; lz <= 10; lz += 8) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), lanternMat);
    lantern.position.set(-3.2, 3.8, lz);
    sewerGroup.add(lantern);

    const lLight = new THREE.PointLight("#ff9d24", 2.2, 14, 1.5);
    lLight.position.set(-3.2, 3.8, lz);
    sewerGroup.add(lLight);
  }

  // Giant Brick Pyramid ("318M" bricks) outside sewer
  const brickPyramidMat = lam("brickPyramidMat", () => ({
    map: sewerBrickHD(),
  }));
  const pyramid = new THREE.Mesh(new THREE.ConeGeometry(9, 12, 4), brickPyramidMat);
  pyramid.position.set(0, 6, 22);
  pyramid.rotation.y = Math.PI / 4;
  pyramid.castShadow = true;
  pyramid.receiveShadow = true;
  sewerGroup.add(pyramid);

  env.add(sewerGroup);

  // =========================================================================
  // ZONE 6: BROAD STREET WATER PUMP CORNER (around [50, 0, 50])
  // =========================================================================
  const pumpGroup = new THREE.Group();
  pumpGroup.position.set(50, 0, 50);

  // Cobblestone ground
  const pumpCobble = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), cobbleMat);
  pumpCobble.rotateX(-Math.PI / 2);
  pumpCobble.receiveShadow = true;
  pumpGroup.add(pumpCobble);

  // The Historic Broad Street Cast-Iron Water Pump (Authentic scale)
  const ironMat = lam("ironMat", () => ({ color: "#1a1f1d" }));
  const pumpColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.8, 16), ironMat);
  pumpColumn.position.set(0.6, 0.9, 0);
  pumpColumn.castShadow = true;
  pumpColumn.receiveShadow = true;
  pumpGroup.add(pumpColumn);

  // Pump Cap
  const pumpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.15, 16), ironMat);
  pumpCap.position.set(0.6, 1.85, 0);
  pumpGroup.add(pumpCap);

  // Cast-Iron Pump Handle
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 0.05), ironMat);
  handle.position.set(0.95, 1.4, 0);
  handle.rotation.z = -0.55;
  handle.castShadow = true;
  pumpGroup.add(handle);

  // Water Spout
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.35, 8), ironMat);
  spout.position.set(0.35, 0.9, 0);
  spout.rotation.z = Math.PI / 2;
  pumpGroup.add(spout);

  // Wooden Cart and Barrels by the street corner
  if (models.cart_wood) {
    const cart = models.cart_wood.clone();
    cart.position.set(-4.5, 0, -2);
    cart.scale.set(1.6, 1.6, 1.6);
    cart.rotation.y = 0.5;
    pumpGroup.add(cart);
  }

  if (models.barrel) {
    const b1 = models.barrel.clone();
    b1.position.set(2.8, 0, -2.5);
    b1.scale.set(1.3, 1.3, 1.3);
    pumpGroup.add(b1);
  }

  env.add(pumpGroup);

  return env;
}
