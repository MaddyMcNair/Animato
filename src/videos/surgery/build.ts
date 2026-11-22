// 3D Victorian Operating Amphitheater Environment:
// Floorboards with painted seams, 4 semicircular tiered balconies,
// mahogany railings, brass gas lamps with warm glows, grandfather clock,
// central surgical operating table with leather cushion & restraints, instrument stand with scalpels & bone saw.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  amphitheaterFloorHD,
  balconyWoodHD,
  grandfatherClockHD,
  leatherTableHD,
  surgicalTrayHD,
  brassGasLampHD,
  anatomyChartHD,
  amphitheaterWallHD,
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
const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++)
    for (let k = 0; k < a.itemSize; k++)
      out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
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

export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0) => {
  const x0 = Math.min(min.x, max.x),
    x1 = Math.max(min.x, max.x);
  const y0 = Math.min(min.y, max.y),
    y1 = Math.max(min.y, max.y);
  const z0 = Math.min(min.z, max.z),
    z1 = Math.max(min.z, max.z);
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0,
    h = y1 - y0,
    d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
    quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)),
  ];
  return mergeGeometries(faces, false);
};

export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();

  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal));
    else x.computeVertexNormals();
    x.setAttribute(
      "uv",
      src.attributes.uv
        ? f32(src.attributes.uv)
        : new THREE.Float32BufferAttribute(
            new Float32Array(src.attributes.position.count * 2),
            2
          )
    );
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x);
    else this.g.set(mat, [x]);
  }

  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      if (!list.length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

/** Build the Complete Victorian Operating Amphitheater */
export const buildSurgeryWorld = (root: THREE.Object3D) => {
  const b = new Batch();

  // Materials
  const mFloor = lam("amphitheaterFloor", () => ({
    map: amphitheaterFloorHD(),
  }));
  const mBalcony = lam("balconyWood", () => ({
    map: balconyWoodHD(),
  }));
  const mWall = lam("amphitheaterWall", () => ({
    map: amphitheaterWallHD(),
  }));
  const mClock = lam("grandfatherClock", () => ({
    map: grandfatherClockHD(),
  }));
  const mTable = lam("leatherTable", () => ({
    map: leatherTableHD(),
  }));
  const mTray = lam("surgicalTray", () => ({
    map: surgicalTrayHD(),
  }));
  const mBrass = lam("brassLamp", () => ({
    map: brassGasLampHD(),
  }));
  const mChart = lam("anatomyChart", () => ({
    map: anatomyChartHD(),
  }));
  const mDarkWood = lam("darkWood", () => ({
    color: new THREE.Color("#2d180f"),
  }));
  const mBrassMetal = lam("brassMetal", () => ({
    color: new THREE.Color("#d4af37"),
  }));

  // 1. Operating Arena Central Floor (Octagonal / Round arena: 18m diameter)
  const floorGeo = new THREE.CylinderGeometry(10.5, 10.5, 0.4, 24);
  const mF = new THREE.Matrix4().makeTranslation(0, -0.2, 0);
  b.add(floorGeo, mFloor, mF);

  // 2. Semicircular Curved Tiered Balconies (4 Tiers rising backwards from z = -1.5m to z = -9.0m)
  const numTiers = 4;
  const segments = 20;
  for (let tier = 0; tier < numTiers; tier++) {
    const rInner = 3.6 + tier * 1.35;
    const rOuter = rInner + 1.25;
    const yBottom = 0.0;
    const yTop = 0.5 + tier * 0.55;

    // Build curved tier step as arc of quads (from angle PI to 2*PI, i.e. northern curved amphitheater)
    for (let s = 0; s < segments; s++) {
      const a0 = Math.PI * (0.95 + (s / segments) * 1.1);
      const a1 = Math.PI * (0.95 + ((s + 1) / segments) * 1.1);

      // Tread surface (sitting/standing bench floor)
      const p00 = V(Math.cos(a0) * rInner, yTop, Math.sin(a0) * rInner * 0.9 - 1.0);
      const p10 = V(Math.cos(a1) * rInner, yTop, Math.sin(a1) * rInner * 0.9 - 1.0);
      const p11 = V(Math.cos(a1) * rOuter, yTop, Math.sin(a1) * rOuter * 0.9 - 1.0);
      const p01 = V(Math.cos(a0) * rOuter, yTop, Math.sin(a0) * rOuter * 0.9 - 1.0);
      b.add(quad(p00, p10, p11, p01, 1, 1), mBalcony);

      // Riser front face (vertical wooden facade of tier)
      const pr0 = V(Math.cos(a0) * rInner, yBottom, Math.sin(a0) * rInner * 0.9 - 1.0);
      const pr1 = V(Math.cos(a1) * rInner, yBottom, Math.sin(a1) * rInner * 0.9 - 1.0);
      b.add(quad(pr0, pr1, p10, p00, 1, 1), mBalcony);

      // Wooden Balustrade Handrail along front of tier
      const hRail = yTop + 0.65;
      const rRail = rInner + 0.08;
      const rh0 = V(Math.cos(a0) * rRail, hRail, Math.sin(a0) * rRail * 0.9 - 1.0);
      const rh1 = V(Math.cos(a1) * rRail, hRail, Math.sin(a1) * rRail * 0.9 - 1.0);
      const railGeo = boxGeo(V(-0.06, -0.04, -0.06), V(0.06, 0.04, 0.06));
      const mRail = new THREE.Matrix4().makeTranslation(
        (rh0.x + rh1.x) / 2,
        hRail,
        (rh0.z + rh1.z) / 2
      );
      b.add(railGeo, mDarkWood, mRail);

      // Balustrade vertical posts
      if (s % 2 === 0) {
        const postGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.65, 8);
        const mPost = new THREE.Matrix4().makeTranslation(
          rh0.x,
          yTop + 0.325,
          rh0.z
        );
        b.add(postGeo, mDarkWood, mPost);
      }
    }
  }

  // 3. Amphitheater Outer Curved Wall (Semi-cylinder at radius 9.8m)
  const wallGeo = new THREE.CylinderGeometry(
    9.8,
    9.8,
    7.5,
    28,
    1,
    true,
    Math.PI * 0.85,
    Math.PI * 1.3
  );
  const mWallMat = new THREE.Matrix4().makeTranslation(0, 3.5, -1.0);
  b.add(wallGeo, mWall, mWallMat);

  // 4. Victorian Anatomy Charts on Walls
  for (const angle of [Math.PI * 1.15, Math.PI * 1.45, Math.PI * 1.75]) {
    const cx = Math.cos(angle) * 9.5;
    const cz = Math.sin(angle) * 9.5 * 0.9 - 1.0;
    const chartGeo = boxGeo(V(-0.9, -0.9, -0.04), V(0.9, 0.9, 0.04));
    const mChartObj = new THREE.Matrix4()
      .makeTranslation(cx, 3.8, cz)
      .multiply(new THREE.Matrix4().makeRotationY(-angle + Math.PI / 2));
    b.add(chartGeo, mChart, mChartObj);
  }

  // 5. Grandfather Clock (Standing proud in amphitheater corner at x = -2.4, z = -4.5)
  const clockBody = boxGeo(V(-0.55, 0, -0.3), V(0.55, 3.6, 0.3));
  const mClockObj = new THREE.Matrix4()
    .makeTranslation(-2.4, 0.0, -4.5)
    .multiply(new THREE.Matrix4().makeRotationY(0.25));
  b.add(clockBody, mClock, mClockObj);

  // Top clock pediment
  const pediment = boxGeo(V(-0.65, 3.55, -0.35), V(0.65, 3.85, 0.35));
  b.add(
    pediment,
    mDarkWood,
    new THREE.Matrix4()
      .makeTranslation(-2.4, 0.0, -4.5)
      .multiply(new THREE.Matrix4().makeRotationY(0.25))
  );

  // 6. Central Surgical Operating Table (At center x = 0, y = 0.82, z = 0)
  // Table Top: Padded leather cushion with restraint belts (2.2m long along X, 0.9m wide along Z, 0.16m deep)
  const tableTop = boxGeo(V(-1.1, 0.74, -0.45), V(1.1, 0.90, 0.45));
  b.add(tableTop, mTable, new THREE.Matrix4());

  // Table Heavy Carved Mahogany Legs (4 turned legs + stretchers)
  const legGeo = new THREE.CylinderGeometry(0.065, 0.05, 0.74, 12);
  for (const lx of [-0.95, 0.95]) {
    for (const lz of [-0.38, 0.38]) {
      const mLeg = new THREE.Matrix4().makeTranslation(lx, 0.37, lz);
      b.add(legGeo, mDarkWood, mLeg);
    }
  }
  // Bottom wooden stretcher frame
  const stretcherX1 = boxGeo(V(-0.95, 0.15, -0.38), V(0.95, 0.22, -0.34));
  const stretcherX2 = boxGeo(V(-0.95, 0.15, 0.34), V(0.95, 0.22, 0.38));
  const stretcherZ = boxGeo(V(-0.04, 0.15, -0.36), V(0.04, 0.22, 0.36));
  b.add(stretcherX1, mDarkWood, new THREE.Matrix4());
  b.add(stretcherX2, mDarkWood, new THREE.Matrix4());
  b.add(stretcherZ, mDarkWood, new THREE.Matrix4());

  // Sawdust tray/box on floor under table
  const sawdustBox = boxGeo(V(-0.75, 0.0, -0.35), V(0.75, 0.10, 0.35));
  const mSawdust = lam("sawdustWood", () => ({
    color: new THREE.Color("#4a321e"),
  }));
  b.add(sawdustBox, mSawdust, new THREE.Matrix4());

  // 7. Surgical Instrument Stand & Tray (At x = 1.35, y = 0.92, z = 0.0)
  // Polished Stainless Instrument Tray (0.7m x 0.5m)
  const trayGeo = boxGeo(V(-0.35, 0.90, -0.25), V(0.35, 0.96, 0.25));
  const mTrayStand = new THREE.Matrix4().makeTranslation(1.35, 0.0, 0.1);
  b.add(trayGeo, mTray, mTrayStand);

  // Metal Stand pillar & tripod base
  const standPole = new THREE.CylinderGeometry(0.03, 0.03, 0.90, 8);
  b.add(standPole, mBrassMetal, new THREE.Matrix4().makeTranslation(1.35, 0.45, 0.1));
  const standBase = new THREE.CylinderGeometry(0.28, 0.32, 0.06, 12);
  b.add(standBase, mBrassMetal, new THREE.Matrix4().makeTranslation(1.35, 0.03, 0.1));

  // 8. Victorian Brass Gas Lamps on Columns (Warm amber glow)
  const lampPositions: [number, number, number][] = [
    [-4.2, 2.8, -2.4],
    [4.2, 2.8, -2.4],
    [-6.2, 3.5, -5.5],
    [6.2, 3.5, -5.5],
    [0.0, 4.2, -6.8],
  ];

  for (const pos of lampPositions) {
    // Sconce bracket
    const bracketGeo = boxGeo(V(-0.06, -0.06, -0.25), V(0.06, 0.06, 0.05));
    b.add(bracketGeo, mBrassMetal, new THREE.Matrix4().makeTranslation(...pos));

    // Glass lantern body
    const lanternGeo = boxGeo(V(-0.18, -0.25, -0.18), V(0.18, 0.35, 0.18));
    const mLantern = new THREE.Matrix4().makeTranslation(
      pos[0],
      pos[1] + 0.1,
      pos[2] + 0.25
    );
    b.add(lanternGeo, mBrass, mLantern);
  }

  // 9. Overhead Victorian Skylight Dome Arch (At height y = 6.5m)
  const domeRing = new THREE.TorusGeometry(5.2, 0.15, 8, 24);
  const mDome = new THREE.Matrix4()
    .makeTranslation(0, 6.5, -0.5)
    .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
  b.add(domeRing, mDarkWood, mDome);

  // Build merged meshes
  b.build(root);

  // Add warm point lights for the brass gas lamps!
  for (const pos of lampPositions) {
    const lampLight = new THREE.PointLight("#ffaa44", 2.2, 10.0, 1.8);
    lampLight.position.set(pos[0], pos[1] + 0.15, pos[2] + 0.35);
    lampLight.castShadow = false;
    root.add(lampLight);
  }

  // Central warm chandelier spotlight over the surgical table
  const centerSpot = new THREE.SpotLight("#fff4e0", 4.5, 14.0, Math.PI / 4, 0.3, 1.2);
  centerSpot.position.set(0, 6.2, 0.2);
  centerSpot.target.position.set(0, 0.85, 0);
  centerSpot.castShadow = false;
  root.add(centerSpot);
  root.add(centerSpot.target);
};
