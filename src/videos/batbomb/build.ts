// 3D Procedural Sets and Geometry for Project X-Ray: The Bat Bomb 🦇💥
// Visual tone: Warm low sun against cool purple-blue shadows
// (Shadows are NEVER black, green is NEVER the main color).
// Sets:
// 1. Oval Office (S1, S5)
// 2. Carlsbad Caverns Desert Sunset (S2)
// 3. Cozy Wooden Attic (S3)
// 4. Letter-writing Desk (S4)
// 5. Desert Highway & Vintage 1940s Truck (S6)
// 6. 1940s Research Lab & Retro Fridge (S7)
// 7. Sky Environment, Parachute, Bomb Casing & Village House (S8, S9)
// 8. New Mexico Army Air Base: Hangar, Fuel Tank, Staff Car, Bunker (S10-S12)

import * as THREE from "three";
import {
  ovalOfficeDeskHD,
  ovalOfficeFloorHD,
  americanFlagHD,
  sandstoneCliffHD,
  desertGroundHD,
  atticWoodHD,
  letterDeskHD,
  vintageTruckHD,
  retroFridgeHD,
  frostyTrayHD,
  bombCasingHD,
  parachuteSilkHD,
  hangarCorrugatedHD,
  fuelTankHD,
  staffCarHD,
  bunkerConcreteHD,
} from "./paint";
import { twoTone } from "./shade";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type Kit = Record<string, THREE.Object3D>;

// ---------------- Materials Cache ----------------
const mats = new Map<string, THREE.Material>();

export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};

// ---------------- Geometry Helpers ----------------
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

export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3) => {
  const x0 = Math.min(min.x, max.x),
    x1 = Math.max(min.x, max.x);
  const y0 = Math.min(min.y, max.y),
    y1 = Math.max(min.y, max.y);
  const z0 = Math.min(min.z, max.z),
    z1 = Math.max(min.z, max.z);
  const w = x1 - x0,
    h = y1 - y0,
    d = z1 - z0;
  return new THREE.BoxGeometry(w, h, d);
};

export type BatBombWorldObjects = {
  s1Group: THREE.Group;
  s2Group: THREE.Group;
  s3Group: THREE.Group;
  s4Group: THREE.Group;
  s6Group: THREE.Group;
  s7Group: THREE.Group;
  s8Group: THREE.Group;
  s10Group: THREE.Group;
  truckGroup: THREE.Group;
  truckWheels: THREE.Mesh[];
  bunkerDoor: THREE.Mesh;
  bombDropGroup: THREE.Group;
  houseGroup: THREE.Group;
  bedroomGroup: THREE.Group;
};

export const buildBatBombWorld = (root: THREE.Group): BatBombWorldObjects => {
  // =========================================================================
  // SET 1: WHITE HOUSE OVAL OFFICE (Origin: 0, 0, 0)
  // Used in S1 (Dentist with bat & bomb; President at desk) & S5 (Stamp)
  // =========================================================================
  const s1Group = new THREE.Group();
  s1Group.position.set(0, 0, 0);

  // Parquet floor
  const s1FloorMat = lam("s1Floor", () => ({
    map: ovalOfficeFloorHD(),
  }));
  const s1Floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), s1FloorMat);
  s1Floor.rotation.x = -Math.PI / 2;
  s1Floor.receiveShadow = true;
  s1Group.add(s1Floor);

  // Oval office walls (warm stately cream with purple-indigo shadows)
  const s1WallMat = lam("s1Wall", () => ({
    color: new THREE.Color("#483652"),
  }));
  const s1BackWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), s1WallMat);
  s1BackWall.position.set(0, 6, -8);
  s1BackWall.receiveShadow = true;
  s1Group.add(s1BackWall);

  // Executive Mahogany Resolute Desk
  // Scaled realistically (height ~0.75m) and positioned on right-center with modesty panel
  // so President is visible from waist-up without occluding face, and Dentist is unblocked on left
  const deskMat = lam("resoluteDesk", () => ({
    map: ovalOfficeDeskHD(),
  }));
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.5), deskMat);
  deskTop.position.set(0.32, 0.75, -0.1);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  s1Group.add(deskTop);

  // Front modesty panel (encloses desk front so no floating stick legs!)
  const modestyPanel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.68, 0.08), deskMat);
  modestyPanel.position.set(0.32, 0.35, 0.6);
  modestyPanel.castShadow = true;
  s1Group.add(modestyPanel);

  // Desk pedestals (legs)
  const leftPed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.68, 1.4), deskMat);
  leftPed.position.set(-0.55, 0.35, -0.1);
  leftPed.castShadow = true;
  s1Group.add(leftPed);

  const rightPed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.68, 1.4), deskMat);
  rightPed.position.set(1.2, 0.35, -0.1);
  rightPed.castShadow = true;
  s1Group.add(rightPed);

  // Brass Banker's Desk Lamp (positioned on right side so left is open for Dentist!)
  const brassMat = lam("brassLamp", () => ({
    color: new THREE.Color("#d4af37"),
  }));
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.4, 12), brassMat);
  lampPole.position.set(1.15, 1.0, -0.2);
  lampPole.castShadow = true;
  s1Group.add(lampPole);

  const lampShadeMat = lam("lampShade", () => ({
    color: new THREE.Color("#2a5c38"),
    emissive: new THREE.Color("#4a8c54"),
    emissiveIntensity: 0.5,
  }));
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.16, 16), lampShadeMat);
  lampShade.position.set(1.15, 1.2, -0.2);
  lampShade.rotation.z = Math.PI / 2;
  s1Group.add(lampShade);

  // Warm lamp point light
  const deskLampLight = new THREE.PointLight(0xffeaad, 1.6, 5);
  deskLampLight.position.set(1.15, 1.15, -0.2);
  s1Group.add(deskLampLight);

  // Presidential Leather High-Back Chair (seated behind desk)
  const chairMat = lam("leatherChair", () => ({
    color: new THREE.Color("#2a1618"),
  }));
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 0.22), chairMat);
  chairBack.position.set(0.32, 1.2, -0.9);
  chairBack.castShadow = true;
  s1Group.add(chairBack);

  // American Flags on golden brass stands
  const flagMat = lam("americanFlag", () => ({
    map: americanFlagHD(),
  }));
  const flag1 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), flagMat);
  flag1.position.set(-2.2, 2.6, -2.0);
  flag1.rotation.y = 0.4;
  flag1.castShadow = true;
  s1Group.add(flag1);

  const flagPole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.0, 12), brassMat);
  flagPole1.position.set(-2.2, 2.0, -2.0);
  s1Group.add(flagPole1);

  const flag2 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), flagMat);
  flag2.position.set(2.6, 2.6, -2.0);
  flag2.rotation.y = -0.4;
  flag2.castShadow = true;
  s1Group.add(flag2);

  const flagPole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.0, 12), brassMat);
  flagPole2.position.set(2.6, 2.0, -2.0);
  s1Group.add(flagPole2);

  root.add(s1Group);

  // =========================================================================
  // SET 2: CARLSBAD CAVERNS DESERT SUNSET (Origin: 60, 0, 0)
  // Used in S2 (Desert sunset, sandstone cliffs, glowing cave mouth, 35+ bats)
  // =========================================================================
  const s2Group = new THREE.Group();
  s2Group.position.set(60, 0, 0);

  // Desert ground
  const desertGroundMat = lam("desertGround", () => ({
    map: desertGroundHD(),
  }));
  const s2Ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), desertGroundMat);
  s2Ground.rotation.x = -Math.PI / 2;
  s2Ground.receiveShadow = true;
  s2Group.add(s2Ground);

  // Sandstone Red-Purple Cliffs
  const cliffMat = lam("sandstoneCliff", () => ({
    map: sandstoneCliffHD(),
  }));
  const leftCliff = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 6), cliffMat);
  leftCliff.position.set(-6.5, 6, -3.5);
  leftCliff.castShadow = true;
  s2Group.add(leftCliff);

  const rightCliff = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 6), cliffMat);
  rightCliff.position.set(6.5, 6, -3.5);
  rightCliff.castShadow = true;
  s2Group.add(rightCliff);

  // Cave mouth archway over center
  const archCliff = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 6), cliffMat);
  archCliff.position.set(0, 7.5, -3.5);
  archCliff.castShadow = true;
  s2Group.add(archCliff);

  // Glowing Cave Interior Entrance (Clearly visible in background behind Dentist!)
  const caveGlowMat = lam("caveGlow", () => ({
    color: new THREE.Color("#14081c"),
    emissive: new THREE.Color("#683468"),
    emissiveIntensity: 0.8,
  }));
  const caveBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), caveGlowMat);
  caveBackdrop.position.set(0, 3.2, -5.5);
  s2Group.add(caveBackdrop);

  // Dramatic warm cave mouth rim light
  const caveLight = new THREE.PointLight(0xff8844, 2.5, 12);
  caveLight.position.set(0, 3.2, -4.5);
  s2Group.add(caveLight);

  root.add(s2Group);

  // =========================================================================
  // SET 3: COZY WOODEN ATTIC (Origin: 0, 0, -60)
  // Used in S3 (Attic corner with bats, slanted roof rafters, floorboards)
  // =========================================================================
  const s3Group = new THREE.Group();
  s3Group.position.set(0, 0, -60);

  const atticWoodMat = lam("atticWood", () => ({
    map: atticWoodHD(),
  }));

  // Attic floor
  const atticFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), atticWoodMat);
  atticFloor.rotation.x = -Math.PI / 2;
  atticFloor.receiveShadow = true;
  s3Group.add(atticFloor);

  // Slanted A-Frame Roof Rafters (Positioned at visible height y = 2.4 - 2.8m!)
  const leftRoof = new THREE.Mesh(new THREE.BoxGeometry(8, 0.35, 10), atticWoodMat);
  leftRoof.position.set(-2.4, 2.6, 0);
  leftRoof.rotation.z = Math.PI / 4.2;
  leftRoof.castShadow = true;
  s3Group.add(leftRoof);

  const rightRoof = new THREE.Mesh(new THREE.BoxGeometry(8, 0.35, 10), atticWoodMat);
  rightRoof.position.set(2.4, 2.6, 0);
  rightRoof.rotation.z = -Math.PI / 4.2;
  rightRoof.castShadow = true;
  s3Group.add(rightRoof);

  // Cross timber beams (prominently in camera view for roosting bats!)
  for (let z = -4; z <= 4; z += 2.5) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.25, 0.25), atticWoodMat);
    beam.position.set(0, 2.3, z);
    beam.castShadow = true;
    s3Group.add(beam);
  }

  // Dormer window frame with moonlit blue light
  const windowGlowMat = lam("windowMoonlight", () => ({
    color: new THREE.Color("#4a689c"),
    emissive: new THREE.Color("#6088c4"),
    emissiveIntensity: 0.8,
  }));
  const dormerWindow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.4), windowGlowMat);
  dormerWindow.position.set(0, 2.3, 3.5);
  dormerWindow.rotation.y = Math.PI;
  s3Group.add(dormerWindow);

  // Cool moon light beam into attic
  const moonLight = new THREE.SpotLight(0xa6c8ff, 3.2, 15, Math.PI / 5, 0.5);
  moonLight.position.set(0, 4.0, 6.0);
  moonLight.target.position.set(0, 0.5, 0);
  s3Group.add(moonLight);
  s3Group.add(moonLight.target);

  // Wooden storage trunks & packing boxes
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.2), atticWoodMat);
  box1.position.set(-3.2, 0.5, -2.5);
  box1.castShadow = true;
  s3Group.add(box1);

  const box2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.0), atticWoodMat);
  box2.position.set(-3.0, 1.4, -2.3);
  box2.castShadow = true;
  s3Group.add(box2);

  root.add(s3Group);

  // =========================================================================
  // SET 4: LETTER WRITING DESK (Origin: 0, 0, 60)
  // Used in S4 (Dentist writing letter by candlelight; Colonel laughing)
  // =========================================================================
  const s4Group = new THREE.Group();
  s4Group.position.set(0, 0, 60);

  const letterDeskMat = lam("letterDesk", () => ({
    map: letterDeskHD(),
  }));
  // Lower desk (~0.65m) placed at z=-0.5 so it doesn't block Colonel or Dentist
  const writingDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.4), letterDeskMat);
  writingDesk.position.set(0, 0.65, -0.4);
  writingDesk.castShadow = true;
  writingDesk.receiveShadow = true;
  s4Group.add(writingDesk);

  // Desk legs
  for (const [lx, lz] of [
    [-1.1, -0.9],
    [1.1, -0.9],
    [-1.1, 0.1],
    [1.1, 0.1],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 8), letterDeskMat);
    leg.position.set(lx, 0.32, lz);
    leg.castShadow = true;
    s4Group.add(leg);
  }

  // Candlestick light
  const candleLight = new THREE.PointLight(0xffa836, 2.6, 6);
  candleLight.position.set(0.4, 1.05, -0.2);
  candleLight.castShadow = true;
  s4Group.add(candleLight);

  root.add(s4Group);

  // =========================================================================
  // SET 5: DESERT HIGHWAY & VINTAGE 1940s TRUCK (Origin: -60, 0, 0)
  // Used in S6 (Moving vintage truck across desert with spinning wheels & dust)
  // =========================================================================
  const s6Group = new THREE.Group();
  s6Group.position.set(-60, 0, 0);

  // Desert road terrain
  const roadGround = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), desertGroundMat);
  roadGround.rotation.x = -Math.PI / 2;
  roadGround.receiveShadow = true;
  s6Group.add(roadGround);

  // Asphalt road strip
  const asphaltMat = lam("asphaltRoad", () => ({
    color: new THREE.Color("#362c38"),
  }));
  const roadStrip = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), asphaltMat);
  roadStrip.rotation.x = -Math.PI / 2;
  roadStrip.position.set(0, 0.02, 0);
  roadStrip.receiveShadow = true;
  s6Group.add(roadStrip);

  // Telegraph poles along road (Positioned on FAR side at x = -4.5 so they NEVER occlude truck!)
  const poleMat = lam("telegraphPole", () => ({
    color: new THREE.Color("#3a2218"),
  }));
  for (let z = -25; z <= 25; z += 12) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.5, 8), poleMat);
    pole.position.set(-4.5, 3.25, z);
    pole.castShadow = true;
    s6Group.add(pole);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), poleMat);
    cross.position.set(-4.5, 5.8, z);
    s6Group.add(cross);
  }

  // 1940s Vintage Pickup Truck 3D Model (Animated!)
  const truckGroup = new THREE.Group();
  truckGroup.position.set(0, 0, 0);

  const truckMat = lam("vintageTruck", () => ({
    map: vintageTruckHD(),
  }));

  // Truck Cab
  const truckCab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 2.4), truckMat);
  truckCab.position.set(0, 1.6, -0.6);
  truckCab.castShadow = true;
  truckGroup.add(truckCab);

  // Front Windshield & Side Windows
  const glassMat = lam("truckGlass", () => ({
    color: new THREE.Color("#98c8f0"),
    transparent: true,
    opacity: 0.82,
  }));
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.85), glassMat);
  windshield.position.set(0, 1.95, -1.82);
  windshield.rotation.x = -0.15;
  truckGroup.add(windshield);

  const leftWin = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), glassMat);
  leftWin.position.set(-1.12, 1.95, -0.6);
  leftWin.rotation.y = -Math.PI / 2;
  truckGroup.add(leftWin);

  const rightWin = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), glassMat);
  rightWin.position.set(1.12, 1.95, -0.6);
  rightWin.rotation.y = Math.PI / 2;
  truckGroup.add(rightWin);

  // Truck Hood / Engine (pointing forward in -Z direction of travel)
  const truckHood = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 2.0), truckMat);
  truckHood.position.set(0, 1.25, -2.7);
  truckHood.castShadow = true;
  truckGroup.add(truckHood);

  // Front Chrome Grille
  const grilleMat = lam("chromeGrille", () => ({
    color: new THREE.Color("#dce4ec"),
  }));
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 0.08), grilleMat);
  grille.position.set(0, 1.15, -3.72);
  truckGroup.add(grille);

  // Dual Round Headlights with Warm Amber Glow
  const lampMat = lam("headlamp", () => ({
    color: new THREE.Color("#fff2b8"),
    emissive: new THREE.Color("#ffea75"),
    emissiveIntensity: 0.8,
  }));
  const hlL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.15, 16), lampMat);
  hlL.rotation.x = Math.PI / 2;
  hlL.position.set(-0.75, 1.25, -3.72);
  truckGroup.add(hlL);

  const hlR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.15, 16), lampMat);
  hlR.rotation.x = Math.PI / 2;
  hlR.position.set(0.75, 1.25, -3.72);
  truckGroup.add(hlR);

  // Front & Rear Chrome Bumpers
  const truckBumperMat = lam("truckBumper", () => ({
    color: new THREE.Color("#ccd8e4"),
  }));
  const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 0.15), truckBumperMat);
  fBumper.position.set(0, 0.6, -3.8);
  truckGroup.add(fBumper);

  const rBumper = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 0.15), truckBumperMat);
  rBumper.position.set(0, 0.6, 3.8);
  truckGroup.add(rBumper);

  // Slatted Wooden Bed (trailing behind in +Z direction)
  const truckBed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 3.4), truckMat);
  truckBed.position.set(0, 1.2, 2.1);
  truckBed.castShadow = true;
  truckGroup.add(truckBed);

  // Bat Cages stacked high in the truck bed!
  const cageMat = lam("batCage", () => ({
    color: new THREE.Color("#5a4028"),
  }));
  for (const [cz, cy] of [
    [1.1, 1.8],
    [2.1, 1.8],
    [3.1, 1.8],
    [1.6, 2.4],
    [2.6, 2.4],
  ]) {
    const cage = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 0.85), cageMat);
    cage.position.set(0, cy, cz);
    cage.castShadow = true;
    truckGroup.add(cage);
  }

  // 4 Wheels with Chrome Hubcaps
  const wheelMat = lam("truckWheel", () => ({
    color: new THREE.Color("#18181c"),
  }));
  const hubMat = lam("hubcap", () => ({
    color: new THREE.Color("#e6eef8"),
  }));
  const truckWheels: THREE.Mesh[] = [];
  for (const [wx, wz] of [
    [-1.25, -2.3],
    [1.25, -2.3],
    [-1.25, 2.1],
    [1.25, 2.1],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 16), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.55, wz);
    wheel.castShadow = true;
    truckGroup.add(wheel);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.48, 16), hubMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(wx, 0.55, wz);
    truckGroup.add(cap);

    truckWheels.push(wheel);
  }

  s6Group.add(truckGroup);
  root.add(s6Group);

  // =========================================================================
  // SET 6: 1940s RESEARCH LAB & RETRO REFRIGERATOR (Origin: -60, 0, 60)
  // Used in S7 (Bat shakes off bomb; Dentist tucks bats in fridge; Colonel howls)
  // =========================================================================
  const s7Group = new THREE.Group();
  s7Group.position.set(-60, 0, 60);

  // Lab floor tiles
  const labFloorMat = lam("labFloor", () => ({
    color: new THREE.Color("#3a3e4e"),
  }));
  const labFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), labFloorMat);
  labFloor.rotation.x = -Math.PI / 2;
  labFloor.receiveShadow = true;
  s7Group.add(labFloor);

  // Lab back wall (blocks view through to desert road!)
  const labWallMat = lam("labWall", () => ({
    color: new THREE.Color("#4a5266"),
  }));
  const labBackWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), labWallMat);
  labBackWall.position.set(0, 5, -2.5);
  labBackWall.receiveShadow = true;
  s7Group.add(labBackWall);

  // Large Rounded Vintage 1940s Refrigerator
  const fridgeMat = lam("retroFridge", () => ({
    map: retroFridgeHD(),
  }));
  const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.8, 1.8), fridgeMat);
  fridgeBody.position.set(0.6, 1.9, -0.6);
  fridgeBody.castShadow = true;
  s7Group.add(fridgeBody);

  // Open fridge door
  const fridgeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 1.8), fridgeMat);
  fridgeDoor.position.set(-0.6, 1.9, 0.3);
  fridgeDoor.rotation.y = -Math.PI / 3.5;
  fridgeDoor.castShadow = true;
  s7Group.add(fridgeDoor);

  // Frosty blue interior light spilling from open fridge
  const fridgeGlow = new THREE.PointLight(0xa6d4ff, 3.2, 7);
  fridgeGlow.position.set(0.3, 2.0, 0.2);
  s7Group.add(fridgeGlow);

  // Lab Bench positioned cleanly on the left (x = -0.65, z = 1.4) so Dentist standing
  // beside it at x = -0.05 is NEVER blocked or cut off!
  const trayMat = lam("frostyTray", () => ({
    map: frostyTrayHD(),
  }));
  const labBench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.52, 1.0), labFloorMat);
  labBench.position.set(-0.65, 0.26, 1.4);
  labBench.castShadow = true;
  s7Group.add(labBench);

  const iceTray1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.5), trayMat);
  iceTray1.position.set(-0.65, 0.58, 1.4);
  s7Group.add(iceTray1);

  root.add(s7Group);

  // =========================================================================
  // SET 7: SKY ENVIRONMENT, PARACHUTE, BOMB CASING & VILLAGE (Origin: 0, 60, 0)
  // Used in S8 (Bomb drop) & S9 (Bomb casing pops open, village rooftops, cat)
  // =========================================================================
  const s8Group = new THREE.Group();
  s8Group.position.set(0, 60, 0);

  const bombDropGroup = new THREE.Group();
  bombDropGroup.position.set(0, 0, 0);

  // Parachute Canopy
  const chuteMat = lam("parachuteSilk", () => ({
    map: parachuteSilkHD(),
  }));
  const parachute = new THREE.Mesh(
    new THREE.SphereGeometry(3.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    chuteMat
  );
  parachute.position.set(0, 6.0, 0);
  bombDropGroup.add(parachute);

  // Bomb Casing Body
  const casingMat = lam("bombCasing", () => ({
    map: bombCasingHD(),
  }));
  const bombBody = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 3.8, 18), casingMat);
  bombBody.position.set(0, 1.2, 0);
  bombBody.castShadow = true;
  bombDropGroup.add(bombBody);

  // Stabilizer tail fins
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.8), casingMat);
    fin.position.set(Math.cos(a) * 0.9, 2.8, Math.sin(a) * 0.9);
    bombDropGroup.add(fin);
  }

  s8Group.add(bombDropGroup);

  // Village House Roof Below (Visible in S9)
  const houseGroup = new THREE.Group();
  houseGroup.position.set(0, -35, 0);

  const houseMat = lam("villageHouse", () => ({
    map: atticWoodHD(),
  }));
  const houseRoofL = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 20), houseMat);
  houseRoofL.position.set(-5.5, 12, 0);
  houseRoofL.rotation.z = Math.PI / 3.8;
  houseGroup.add(houseRoofL);

  const houseRoofR = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 20), houseMat);
  houseRoofR.position.set(5.5, 12, 0);
  houseRoofR.rotation.z = -Math.PI / 3.8;
  houseGroup.add(houseRoofR);

  // Glowing warm attic windows in the village
  const windowLitMat = lam("villageWindowLit", () => ({
    color: new THREE.Color("#ffa636"),
    emissive: new THREE.Color("#ffb444"),
    emissiveIntensity: 1.2,
  }));
  for (const [wx, wz] of [
    [-3.0, -4.0],
    [-3.0, 4.0],
    [3.0, -4.0],
    [3.0, 4.0],
  ]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), windowLitMat);
    win.position.set(wx, 8.5, wz);
    win.rotation.y = wx < 0 ? -Math.PI / 2 : Math.PI / 2;
    houseGroup.add(win);
  }

  // Bedroom Set for Cat Dive (S9: f1860-1950)
  const bedroomGroup = new THREE.Group();
  bedroomGroup.position.set(0, -35.2, 0); // World height 24.8!
  const bedWoodMat = lam("atticWood", () => ({
    map: atticWoodHD(),
  }));

  // Bedroom Floor
  const bedFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), bedWoodMat);
  bedFloor.rotation.x = -Math.PI / 2;
  bedFloor.position.set(0, -0.05, 0);
  bedFloor.receiveShadow = true;
  bedroomGroup.add(bedFloor);

  // Bedroom Back Wall
  const wallMat = lam("bedroomWall", () => ({
    color: new THREE.Color("#4a3e54"),
  }));
  const bedWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), wallMat);
  bedWall.position.set(0, 3.5, -3.5);
  bedroomGroup.add(bedWall);

  // Slatted Wooden Bed
  const bedHead = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.2), bedWoodMat);
  bedHead.position.set(0, 0.85, -1.8);
  bedHead.castShadow = true;
  bedroomGroup.add(bedHead);

  const bedFoot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 0.2), bedWoodMat);
  bedFoot.position.set(0, 0.4, 1.8);
  bedFoot.castShadow = true;
  bedroomGroup.add(bedFoot);

  // Mattress & Quilt Blanket
  const quiltMat = lam("quiltMat", () => ({
    color: new THREE.Color("#885068"),
  }));
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.45, 3.4), quiltMat);
  mattress.position.set(0, 0.65, 0);
  mattress.castShadow = true;
  bedroomGroup.add(mattress);

  // 4 Wooden Bed Posts
  for (const [bx, bz] of [
    [-1.6, -1.8],
    [1.6, -1.8],
    [-1.6, 1.8],
    [1.6, 1.8],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8), bedWoodMat);
    post.position.set(bx, 0.9, bz);
    post.castShadow = true;
    bedroomGroup.add(post);
  }

  bedroomGroup.visible = false;
  s8Group.add(bedroomGroup);

  s8Group.add(houseGroup);
  root.add(s8Group);

  // =========================================================================
  // SET 8: NEW MEXICO ARMY AIR BASE (Origin: 100, 0, 0)
  // Used in S10 (General beside car), S11 (Swarm escaping), S12 (Flames & shock)
  // =========================================================================
  const s10Group = new THREE.Group();
  s10Group.position.set(100, 0, 0);

  // Airfield tarmac & desert apron
  const tarmacMat = lam("baseTarmac", () => ({
    color: new THREE.Color("#4a3e46"),
  }));
  const tarmac = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), tarmacMat);
  tarmac.rotation.x = -Math.PI / 2;
  tarmac.receiveShadow = true;
  s10Group.add(tarmac);

  // Quonset Aircraft Hangar (Positioned cleanly on left at x = -5.8, so cylinder does NOT occlude camera at x = 0!)
  const hangarMat = lam("hangarCorrugated", () => ({
    map: hangarCorrugatedHD(),
  }));
  const hangarArch = new THREE.Mesh(
    new THREE.CylinderGeometry(4.0, 4.0, 14, 24, 1, false, 0, Math.PI),
    hangarMat
  );
  hangarArch.position.set(-5.8, 0, -1.0);
  hangarArch.rotation.x = Math.PI / 2;
  hangarArch.castShadow = true;
  s10Group.add(hangarArch);

  // Open hangar doors
  const hangarInteriorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 3.8),
    lam("hangarInterior", () => ({ color: new THREE.Color("#181024") }))
  );
  hangarInteriorGlow.position.set(-5.8, 1.9, 4.0);
  s10Group.add(hangarInteriorGlow);

  // Cylindrical Aviation Fuel Storage Tank on right at x = 4.8
  const fuelTankMat = lam("fuelTank", () => ({
    map: fuelTankHD(),
  }));
  const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 5.0, 24), fuelTankMat);
  fuelTank.position.set(4.8, 2.5, -1.5);
  fuelTank.castShadow = true;
  s10Group.add(fuelTank);

  // Fuel tank pipeline
  const pipeMat = lam("fuelPipe", () => ({
    color: new THREE.Color("#2a2a30"),
  }));
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.5, 12), pipeMat);
  pipe.position.set(3.2, 0.6, -1.5);
  pipe.rotation.z = Math.PI / 2;
  s10Group.add(pipe);

  // General's Shiny Black Staff Car (1940s Sedan)
  // Positioned proudly beside and slightly behind General (x=0.65, z=0.8, scale=0.72)
  // so General is 100% visible in foreground and both fit cleanly in the vertical 9:16 frame!
  const carGroup = new THREE.Group();
  carGroup.position.set(0.65, 0, 0.8);
  carGroup.scale.set(0.72, 0.72, 0.72);
  carGroup.rotation.y = -0.15;

  const carMat = lam("staffCar", () => ({
    map: staffCarHD(),
  }));

  // Sedan Body
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 3.6), carMat);
  carBody.position.set(0, 0.95, 0);
  carBody.castShadow = true;
  carGroup.add(carBody);

  // Sedan Roof & Cabin
  const carCabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.9), carMat);
  carCabin.position.set(0, 1.65, -0.2);
  carCabin.castShadow = true;
  carGroup.add(carCabin);

  // Chrome bumpers
  const bumperMat = lam("carChrome", () => ({
    color: new THREE.Color("#dce4ec"),
  }));
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.2), bumperMat);
  frontBumper.position.set(0, 0.48, 1.9);
  carGroup.add(frontBumper);

  // Car Wheels
  for (const [cx, cz] of [
    [-0.95, 1.2],
    [0.95, 1.2],
    [-0.95, -1.2],
    [0.95, -1.2],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(cx, 0.36, cz);
    wheel.castShadow = true;
    carGroup.add(wheel);
  }

  s10Group.add(carGroup);

  // Concrete Test Bunker & Open Heavy Blast Door
  const bunkerMat = lam("bunkerConcrete", () => ({
    map: bunkerConcreteHD(),
  }));
  const bunker = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.5, 3.5), bunkerMat);
  bunker.position.set(-0.2, 1.25, -6.5);
  bunker.castShadow = true;
  s10Group.add(bunker);

  // Bunker Blast Door (Animated: ajar in S10, swings wide in S11!)
  const bunkerDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.18), bunkerMat);
  bunkerDoor.position.set(0.2, 1.05, -4.6);
  bunkerDoor.rotation.y = -Math.PI / 8; // initially slightly ajar
  bunkerDoor.castShadow = true;
  s10Group.add(bunkerDoor);

  root.add(s10Group);

  return {
    s1Group,
    s2Group,
    s3Group,
    s4Group,
    s6Group,
    s7Group,
    s8Group,
    s10Group,
    truckGroup,
    truckWheels,
    bunkerDoor,
    bombDropGroup,
    houseGroup,
    bedroomGroup,
  };
};

/** Animate procedural world objects dynamically */
export const animateBatBombWorld = (
  objs: BatBombWorldObjects,
  f: number,
  shotId: number
) => {
  // Set visibility per shot to prevent background set bleed
  objs.s1Group.visible = shotId === 1 || shotId === 5;
  objs.s2Group.visible = shotId === 2;
  objs.s3Group.visible = shotId === 3;
  objs.s4Group.visible = shotId === 4;
  objs.s6Group.visible = shotId === 6;
  objs.s7Group.visible = shotId === 7;
  objs.s8Group.visible = shotId === 8 || shotId === 9;
  objs.s10Group.visible = shotId >= 10;

  // S6: Truck driving across desert road with spinning wheels & bouncing suspension
  if (shotId === 6) {
    const truckProgress = (f - 1006) / 112;
    objs.truckGroup.position.z = 8.0 - truckProgress * 16.0;
    objs.truckGroup.position.y = Math.sin(f * 0.6) * 0.035;
    for (const w of objs.truckWheels) {
      w.rotation.x = -(f - 1006) * 0.35;
    }
  }

  // S8: Bomb parachute drop swaying
  if (shotId === 8) {
    objs.bombDropGroup.rotation.z = Math.sin(f * 0.12) * 0.08;
    objs.bombDropGroup.rotation.x = Math.cos(f * 0.09) * 0.05;
  }

  // S9: Village house vs Cat bedroom dive
  if (shotId === 9) {
    const isCatDive = f >= 1860 && f < 1950;
    objs.houseGroup.visible = !isCatDive;
    objs.bedroomGroup.visible = isCatDive;
  }

  // S10 & S11: Bunker Door
  if (shotId === 10) {
    objs.bunkerDoor.rotation.y = -Math.PI / 8; // ajar
  } else if (shotId === 11) {
    const burstProg = Math.min(1, (f - 2278) / 15);
    objs.bunkerDoor.rotation.y = -Math.PI / 8 - burstProg * (Math.PI * 0.45); // burst wide open!
  }
};
