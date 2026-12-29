// 3D Set Environment Builders for "The Great Moon Hoax of 1835" 🌙🦇📰
import * as THREE from "three";
import { twoTone } from "./shade";
import { paintCobble, paintWood, paintBrick, paintLunar } from "./paint";

export type WorldKit = Record<string, THREE.Group>;

export function buildMoonHoaxEnvironment(kit: WorldKit) {
  const root = new THREE.Group();

  // 1. Cobblestone Ground (New York Street)
  const cobbleTex = paintCobble();
  const streetGeo = new THREE.PlaneGeometry(80, 80);
  const streetMat = twoTone(
    new THREE.MeshLambertMaterial({
      map: cobbleTex,
      color: "#c8beaa",
    })
  );
  const street = new THREE.Mesh(streetGeo, streetMat);
  street.rotation.x = -Math.PI / 2;
  street.position.set(0, 0, 0);
  street.receiveShadow = true;
  root.add(street);

  // 2. Hardwood Floor (Newsroom & Print Shop Interior)
  const woodTex = paintWood();
  const floorGeo = new THREE.PlaneGeometry(24, 24);
  const floorMat = twoTone(
    new THREE.MeshLambertMaterial({
      map: woodTex,
      color: "#d8a876",
    })
  );
  const woodFloor = new THREE.Mesh(floorGeo, floorMat);
  woodFloor.rotation.x = -Math.PI / 2;
  woodFloor.position.set(0, 0.01, -4.5);
  woodFloor.receiveShadow = true;
  root.add(woodFloor);

  // 3. Interior Brick & Plaster Walls
  const brickTex = paintBrick();
  const backWallGeo = new THREE.PlaneGeometry(24, 12);
  const wallMat = twoTone(
    new THREE.MeshLambertMaterial({
      map: brickTex,
      color: "#c25e4a",
    })
  );
  const backWall = new THREE.Mesh(backWallGeo, wallMat);
  backWall.position.set(0, 6, -8.5);
  root.add(backWall);

  // Left & Right Interior Partition Walls
  const sideWallGeo = new THREE.PlaneGeometry(16, 12);
  const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-6, 6, -4.5);
  root.add(leftWall);

  const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(6, 6, -4.5);
  root.add(rightWall);

  // 4. Cloned Kit Models Dressing
  // Streetlights
  if (kit.streetlight) {
    const s1 = kit.streetlight.clone();
    s1.position.set(-2.8, 0, 2.5);
    root.add(s1);

    const s2 = kit.streetlight.clone();
    s2.position.set(2.8, 0, 2.5);
    root.add(s2);
  }

  // Wooden Barrels & Crates in foreground
  if (kit.barrel) {
    const b1 = kit.barrel.clone();
    b1.position.set(-2.2, 0, -3.8);
    b1.scale.set(1.1, 1.1, 1.1);
    root.add(b1);

    const b2 = kit.barrel.clone();
    b2.position.set(2.3, 0, -3.6);
    b2.scale.set(0.9, 0.9, 0.9);
    root.add(b2);
  }

  // Large Victorian Buildings framing the street
  if (kit.building_large) {
    const bld1 = kit.building_large.clone();
    bld1.position.set(-9.5, 0, 0);
    bld1.rotation.y = Math.PI / 2;
    root.add(bld1);

    const bld2 = kit.building_large.clone();
    bld2.position.set(9.5, 0, 0);
    bld2.rotation.y = -Math.PI / 2;
    root.add(bld2);
  }

  // Furniture in Print Shop / Newsroom
  if (kit.table) {
    const tbl = kit.table.clone();
    tbl.position.set(0, 0, -4.8);
    tbl.scale.set(1.2, 1.1, 1.2);
    root.add(tbl);
  }

  if (kit.chair) {
    const ch1 = kit.chair.clone();
    ch1.position.set(-1.1, 0, -4.8);
    ch1.rotation.y = Math.PI / 4;
    root.add(ch1);
  }

  if (kit.bookshelf) {
    const bks = kit.bookshelf.clone();
    bks.position.set(-4.5, 0, -8.2);
    root.add(bks);
  }

  // Candelabrum for newsroom
  if (kit.candelabrum) {
    const cand = kit.candelabrum.clone();
    cand.position.set(1.8, 0, -5.5);
    root.add(cand);
  }

  // Sailing ship for S7 ocean view
  if (kit.ship) {
    const ship = kit.ship.clone();
    ship.position.set(-5.5, 0, -18);
    ship.scale.set(1.8, 1.8, 1.8);
    root.add(ship);
  }

  // 5. Fantastical Moon Landscape Elements (S4)
  const lunarGroup = new THREE.Group();
  lunarGroup.position.set(0, 0, -12);

  const lunarTex = paintLunar();
  const lunarMat = twoTone(
    new THREE.MeshLambertMaterial({
      map: lunarTex,
      color: "#d48866",
    })
  );

  // Amethyst Crystal Spires
  const crystalGeo = new THREE.ConeGeometry(0.5, 3.2, 6);
  const crystalMat = new THREE.MeshLambertMaterial({
    color: "#b05ce6",
    emissive: "#4a1278",
    emissiveIntensity: 0.4,
  });

  const crys1 = new THREE.Mesh(crystalGeo, crystalMat);
  crys1.position.set(-2.5, 1.6, -2);
  lunarGroup.add(crys1);

  const crys2 = new THREE.Mesh(crystalGeo, crystalMat);
  crys2.position.set(2.4, 1.8, -1.8);
  crys2.rotation.z = -0.15;
  lunarGroup.add(crys2);

  // Ancient Lunar Temple Columns
  if (kit.stone_column) {
    const col1 = kit.stone_column.clone();
    col1.position.set(-4.0, 0, -6);
    lunarGroup.add(col1);

    const col2 = kit.stone_column.clone();
    col2.position.set(4.0, 0, -6);
    lunarGroup.add(col2);
  }

  root.add(lunarGroup);

  return root;
}
