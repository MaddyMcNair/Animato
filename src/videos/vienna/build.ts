// 1900s Vienna Architectural Environment:
// Grand Neoclassical Academy of Fine Arts (Akademie der bildenden Künste Wien),
// classical colonnade, monumental stone steps, portico, grand carved entrance doors,
// examination room, cobblestone city square, Ringstraße imperial townhouses,
// back alley & homeless shelter exterior, cast-iron streetlamps, benches, proclamation column.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  academyFacadeHD, grandDoorHD, shelterWallHD, warPosterHD,
  cobbleHD, stoneHD, roofHD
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
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};

export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};

export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};

export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const x0 = Math.min(min.x, max.x), x1 = Math.max(min.x, max.x);
  const y0 = Math.min(min.y, max.y), y1 = Math.max(min.y, max.y);
  const z0 = Math.min(min.z, max.z), z1 = Math.max(min.z, max.z);
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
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
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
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

// ---------------- Vienna Scene Construction ----------------

export const buildViennaEnvironment = (root: THREE.Object3D) => {
  const b = new Batch();

  // Materials
  const M = {
    cobble: lam("cobbleHD", () => ({ map: cobbleHD() })),
    stone: lam("stoneHD", () => ({ map: stoneHD("viennaStoneHD") })),
    facade: lam("academyFacade", () => ({ map: academyFacadeHD() })),
    door: lam("grandDoor", () => ({ map: grandDoorHD() })),
    shelter: lam("shelterWall", () => ({ map: shelterWallHD() })),
    poster: lam("warPoster", () => ({ map: warPosterHD() })),
    iron: lam("ironBlack", () => ({ color: "#22262e" })),
    gold: lam("goldTrim", () => ({ color: "#cca848" })),
    lampGlass: lam("lampGlass", () => ({ color: "#fff3cc" })),
    benchWood: lam("benchWood", () => ({ color: "#264832" })), // Vienna dark green
    tableWood: lam("tableWood", () => ({ color: "#3c2a1c" })),
    roof: lam("slateRoof", () => ({ map: roofHD("#363d4a", true) })),
    trim: lam("trimStone", () => ({ color: "#ece2d2" })),
    wallCream: lam("wallCream", () => ({ color: "#eae0cf" })),
    wallOchre: lam("wallOchre", () => ({ color: "#dfc79b" })),
    mud: lam("mudTrench", () => ({ color: "#3a3024" })),
    sandbag: lam("sandbag", () => ({ color: "#8a7b62" })),
    beerWood: lam("beerWood", () => ({ color: "#422816" })),
    hospitalWall: lam("hospitalWall", () => ({ color: "#dbe3e6" })),
    hospitalBed: lam("hospitalBed", () => ({ color: "#eef2f5" })),
    flagRed: lam("flagRed", () => ({ color: "#a81616" })),
  };

  // 1. Central City Square & Courtyard Cobblestones
  // Wide plaza: extends under the steps and buildings to prevent any gaps
  const plazaGeo = quad(V(-80, 0, 70), V(80, 0, 70), V(80, 0, -35), V(-80, 0, -35), 32, 21);
  b.add(plazaGeo, M.cobble);

  // 2. Grand Neoclassical Academy Building (Akademie der bildenden Künste)
  // Base location: z = -14 to -28, x = -30 to 30, y = 0 to 18m
  const stepH = 0.2;
  const nSteps = 11;
  const stepW = 38;

  // Sweeping Grand Stone Steps (y: 0 to 2.2m, z: -4.5 to -13.8m)
  for (let s = 0; s < nSteps; s++) {
    const y0 = s * stepH, y1 = y0 + stepH;
    const z0 = -13.8, z1 = -4.5 - s * 0.85;
    const w = stepW + (nSteps - s) * 0.4;
    b.add(boxGeo(V(-w / 2, y0, z0), V(w / 2, y1, z1), 4), M.stone);
  }

  // Stone Balustrade pedestals flanking the steps
  for (const sx of [-1, 1]) {
    const bx = sx * (stepW / 2 + 1.2);
    b.add(boxGeo(V(bx - 1.2, 0, -14.0), V(bx + 1.2, 2.8, -4.5), 3), M.stone);
    // Pedestal caps & urns
    b.add(boxGeo(V(bx - 1.4, 2.8, -5.2), V(bx + 1.4, 3.2, -4.0), 1), M.trim);
    b.add(boxGeo(V(bx - 1.4, 2.8, -14.2), V(bx + 1.4, 3.2, -13.0), 1), M.trim);
  }

  // Portico Porch Platform (y = 2.0m to 2.5m, z = -22.0m to -13.8m, x = -26 to 26)
  b.add(boxGeo(V(-26, 2.0, -22.0), V(26, 2.5, -13.8), 4), M.stone);

  // 6 Monumental Classical Columns (Doric/Ionic fluted columns)
  const colX = [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5];
  const colZ = -14.5;
  const colH = 10.5;
  const colR = 0.55;

  for (const cx of colX) {
    // Square base plinth
    b.add(boxGeo(V(cx - 0.8, 2.5, colZ - 0.8), V(cx + 0.8, 3.1, colZ + 0.8), 1), M.trim);
    // Fluted column shaft
    const cyl = new THREE.CylinderGeometry(colR * 0.9, colR, colH, 16);
    cyl.translate(0, colH / 2, 0);
    b.add(cyl, M.trim, new THREE.Matrix4().makeTranslation(cx, 3.1, colZ));
    // Classical capital / abacus at top
    b.add(boxGeo(V(cx - 0.9, 3.1 + colH, colZ - 0.9), V(cx + 0.9, 3.1 + colH + 0.7, colZ + 0.9), 1), M.trim);
  }

  // Portico Entablature & Architrave beam (across x in [-20, 20], y: 14.3 to 15.6m, z: -14.5)
  b.add(boxGeo(V(-20, 14.3, colZ - 1.2), V(20, 15.6, colZ + 1.2), 3), M.trim);

  // Grand Triangular Pediment atop portico
  const pedZ = colZ + 0.2;
  const pedBase = 15.6;
  const pedPeak = 19.4;
  b.add(tri(V(-20, pedBase, pedZ), V(20, pedBase, pedZ), V(0, pedPeak, pedZ)), M.trim);
  b.add(tri(V(20, pedBase, pedZ - 0.6), V(-20, pedBase, pedZ - 0.6), V(0, pedPeak, pedZ - 0.6)), M.trim);
  // Cornice raking trim
  b.add(boxGeo(V(-20.5, pedBase - 0.2, pedZ - 0.8), V(20.5, pedBase + 0.2, pedZ + 0.6), 2), M.stone);

  // Academy Front Facade (at z = -22.0, x in [-32, 32], y: 2.5 to 19.0m)
  const facadeGeo = quad(V(-32, 2.5, -22.0), V(32, 2.5, -22.0), V(32, 19.0, -22.0), V(-32, 19.0, -22.0), 1, 1);
  b.add(facadeGeo, M.facade);

  // Academy Building Side Walls & Roof
  b.add(boxGeo(V(-32.5, 2.5, -34.0), V(-32.0, 19.0, -22.0), 4), M.wallCream);
  b.add(boxGeo(V(32.0, 2.5, -34.0), V(32.5, 19.0, -22.0), 4), M.wallCream);
  b.add(boxGeo(V(-32.5, 19.0, -34.0), V(32.5, 21.0, -22.0), 4), M.roof);

  // Grand Academy Entrance Doors (at x = 0, y = 2.5 to 7.8m, z = -21.8m)
  const doorGeo = quad(V(-2.4, 2.5, -21.8), V(2.4, 2.5, -21.8), V(2.4, 7.8, -21.8), V(-2.4, 7.8, -21.8), 1, 1);
  b.add(doorGeo, M.door);
  // Stone portal arch surround
  b.add(boxGeo(V(-2.9, 2.5, -21.9), V(-2.4, 8.2, -21.6), 1), M.trim);
  b.add(boxGeo(V(2.4, 2.5, -21.9), V(2.9, 8.2, -21.6), 1), M.trim);
  b.add(boxGeo(V(-3.1, 7.8, -21.9), V(3.1, 8.5, -21.6), 1), M.trim);

  // Inside Examination Hall Set (for Shot 4 & 5: behind/under the entrance portal)
  // Floor at y = 1.0m to 2.2m, z = -20 to -24, x = -8 to 8
  b.add(boxGeo(V(-10, 1.0, -26), V(10, 1.1, -19), 3), M.tableWood); // Dark wood parquet floor
  // Interior back wall (wainscoted)
  b.add(boxGeo(V(-10, 1.1, -26.0), V(10, 5.0, -25.8), 3), M.tableWood);
  b.add(boxGeo(V(-10, 5.0, -26.0), V(10, 9.0, -25.8), 3), M.wallCream);
  // Examination tables
  b.add(boxGeo(V(-3.5, 1.1, -21.6), V(3.5, 1.55, -20.6), 1), M.tableWood); // Master review table
  b.add(boxGeo(V(-3.8, 1.55, -21.8), V(3.8, 1.62, -20.4), 1), M.trim);

  // 3. Surrounding Viennese Townhouses (Ringstraße imperial 4-story architecture)
  // West Row (x in [-36, -65], z in [-8, 55])
  for (let cz = -4; cz < 52; cz += 14) {
    const h = 14 + (cz % 3) * 2;
    b.add(boxGeo(V(-48, 0, cz - 6), V(-34, h, cz + 6), 4), M.wallOchre);
    // Roof cornice and mansard roof
    b.add(boxGeo(V(-49, h, cz - 6.5), V(-33.5, h + 0.8, cz + 6.5), 2), M.trim);
    b.add(boxGeo(V(-48, h + 0.8, cz - 6), V(-36, h + 4.2, cz + 6), 3), M.roof);
  }

  // East Row (x in [34, 65], z in [-8, 22])
  for (let cz = -4; cz < 20; cz += 14) {
    const h = 15;
    b.add(boxGeo(V(34, 0, cz - 6), V(48, h, cz + 6), 4), M.wallCream);
    b.add(boxGeo(V(33.5, h, cz - 6.5), V(49, h + 0.8, cz + 6.5), 2), M.trim);
    b.add(boxGeo(V(36, h + 0.8, cz - 6), V(48, h + 4.2, cz + 6), 3), M.roof);
  }

  // 4. Homeless Shelter Exterior & Back Alley (x in [30, 56], z in [22, 55])
  // Weathered grim brick & stucco walls for the shelter
  const shelterGeo = quad(V(33.8, 0, 22), V(33.8, 0, 50), V(33.8, 10, 50), V(33.8, 10, 22), 6, 2);
  b.add(shelterGeo, M.shelter);
  b.add(boxGeo(V(34.0, 0, 22), V(48.0, 10, 50), 4), M.shelter);

  // Alley cobblestone floor
  const alleyFloor = quad(V(30, 0.01, 50), V(38, 0.01, 50), V(38, 0.01, 22), V(30, 0.01, 22), 2, 8);
  b.add(alleyFloor, M.cobble);

  // 5. Street Furniture: Viennese Streetlamps
  const lampPositions: [number, number][] = [
    [-18, 5], [18, 5],
    [-24, 25], [24, 25],
    [-24, 45], [24, 45],
    [32, 28], [32, 42], // In alleyway
  ];

  for (const [lx, lz] of lampPositions) {
    // Cast iron fluted base
    b.add(boxGeo(V(lx - 0.25, 0, lz - 0.25), V(lx + 0.25, 0.7, lz + 0.25), 0.5), M.iron);
    // Iron pole
    const pole = new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8);
    pole.translate(0, 1.8, 0);
    b.add(pole, M.iron, new THREE.Matrix4().makeTranslation(lx, 0.7, lz));
    // Lantern head housing
    b.add(boxGeo(V(lx - 0.28, 4.3, lz - 0.28), V(lx + 0.28, 4.9, lz + 0.28), 0.5), M.lampGlass);
    b.add(boxGeo(V(lx - 0.32, 4.9, lz - 0.32), V(lx + 0.32, 5.15, lz + 0.32), 0.5), M.iron);
  }

  // 6. Viennese Dark Green Park Benches
  const benchPositions: [number, number, number][] = [
    [-20, 15, Math.PI / 2],
    [20, 15, -Math.PI / 2],
    [32.8, 33.5, -Math.PI / 2], // The bench where Adolf sits selling postcards!
    [-20, 35, Math.PI / 2],
  ];

  for (const [bx, bz, byaw] of benchPositions) {
    const bm = new THREE.Matrix4().makeRotationY(byaw).setPosition(bx, 0, bz);
    // Cast iron legs
    for (const lx of [-0.9, 0.9]) {
      b.add(boxGeo(V(lx - 0.05, 0, -0.28), V(lx + 0.05, 0.55, 0.28)), M.iron, bm);
      b.add(boxGeo(V(lx - 0.05, 0.55, -0.28), V(lx + 0.05, 1.0, -0.22)), M.iron, bm);
    }
    // Wooden slats (seat)
    for (let sy = 0; sy < 4; sy++) {
      b.add(boxGeo(V(-1.05, 0.52, -0.22 + sy * 0.12), V(1.05, 0.57, -0.13 + sy * 0.12)), M.benchWood, bm);
    }
    // Wooden slats (backrest)
    for (let by = 0; by < 3; by++) {
      b.add(boxGeo(V(-1.05, 0.68 + by * 0.11, -0.25), V(1.05, 0.76 + by * 0.11, -0.21)), M.benchWood, bm);
    }
  }

  // 7. Imperial Proclamation Advertising Column (Litfaßsäule) for 1914 Outbreak
  // Positioned at x = 5.2, z = 9.0 (off-center so it never obstructs camera axes)
  const colCyl = new THREE.CylinderGeometry(1.0, 1.0, 3.8, 20);
  colCyl.translate(0, 1.9, 0);
  b.add(colCyl, M.stone, new THREE.Matrix4().makeTranslation(5.2, 0, 9.0));
  // Round cornice cap
  const capCyl = new THREE.CylinderGeometry(1.25, 1.1, 0.45, 20);
  capCyl.translate(0, 4.0, 0);
  b.add(capCyl, M.trim, new THREE.Matrix4().makeTranslation(5.2, 0, 9.0));
  // War poster mounted on the column facing the camera (z = 7.98)
  const posterGeo = quad(V(4.5, 1.2, 7.98), V(5.9, 1.2, 7.98), V(5.9, 3.2, 7.98), V(4.5, 3.2, 7.98), 1, 1);
  b.add(posterGeo, M.poster);

  // 8. WWI Trench Set (at x = -90, z in [18, 42])
  // Duckboard wooden floor
  b.add(boxGeo(V(-92.0, 0, 18), V(-88.0, 0.12, 42), 1), M.tableWood);
  // Trench mud walls
  b.add(boxGeo(V(-94.5, 0, 16), V(-92.0, 2.8, 44), 3), M.mud);
  b.add(boxGeo(V(-88.0, 0, 16), V(-85.5, 2.4, 44), 3), M.mud);
  // Sandbags lining trench parapet
  for (let sz = 18; sz < 42; sz += 1.2) {
    b.add(boxGeo(V(-92.4, 2.6, sz), V(-91.2, 3.0, sz + 1.0)), M.sandbag);
    b.add(boxGeo(V(-88.8, 2.2, sz), V(-87.6, 2.6, sz + 1.0)), M.sandbag);
  }

  // 9. Military Hospital Ward Set (at x = -90, z in [60, 80])
  // Clean wood floor
  b.add(boxGeo(V(-96, 0, 60), V(-84, 0.08, 80), 2), M.trim);
  // Hospital back & side walls
  b.add(boxGeo(V(-96, 0.08, 76), V(-84, 5.5, 76.5), 3), M.hospitalWall);
  b.add(boxGeo(V(-96.5, 0.08, 60), V(-96, 5.5, 76.5), 3), M.hospitalWall);
  // Hospital iron cot bed frame (at x = -90, z = 70)
  b.add(boxGeo(V(-91.1, 0, 68.2), V(-88.9, 0.55, 72.2)), M.iron);
  b.add(boxGeo(V(-91.0, 0.55, 68.3), V(-89.0, 0.78, 72.1)), M.hospitalBed); // mattress
  b.add(boxGeo(V(-90.7, 0.78, 71.0), V(-89.3, 0.90, 72.0)), M.hospitalBed); // pillow
  b.add(boxGeo(V(-91.1, 0, 72.2), V(-88.9, 1.4, 72.3)), M.iron); // headboard

  // 10. 1919 Munich Beer Hall Set (at x = 80, z in [-36, -5])
  // Dark tavern wood parquet floor
  b.add(boxGeo(V(70, 0, -36), V(92, 0.1, -5), 2), M.tableWood);
  // Dark timber walls
  b.add(boxGeo(V(70, 0.1, -36.5), V(92, 6.5, -36), 3), M.beerWood);
  b.add(boxGeo(V(69.5, 0.1, -36.5), V(70, 6.5, -5), 3), M.beerWood);
  b.add(boxGeo(V(92, 0.1, -36.5), V(92.5, 6.5, -5), 3), M.beerWood);
  // Heavy timber ceiling beams
  for (let bz = -32; bz < -8; bz += 8) {
    b.add(boxGeo(V(70, 6.0, bz - 0.4), V(92, 6.6, bz + 0.4), 2), M.beerWood);
  }
  // 3 Long wooden beer hall tables with benches
  const tableZ = [-28, -21, -14];
  for (const tz of tableZ) {
    // Tabletop
    b.add(boxGeo(V(75.5, 1.1, tz - 0.55), V(84.5, 1.22, tz + 0.55), 1), M.beerWood);
    // Table legs
    b.add(boxGeo(V(76.0, 0.1, tz - 0.45), V(76.4, 1.1, tz + 0.45)), M.beerWood);
    b.add(boxGeo(V(83.6, 0.1, tz - 0.45), V(84.0, 1.1, tz + 0.45)), M.beerWood);
    // Benches on both sides
    b.add(boxGeo(V(75.5, 0.65, tz - 1.15), V(84.5, 0.72, tz - 0.8)), M.beerWood);
    b.add(boxGeo(V(75.5, 0.65, tz + 0.8), V(84.5, 0.72, tz + 1.15)), M.beerWood);
    // Ceramic beer steins on table
    for (let bx = 76.8; bx < 84; bx += 1.4) {
      const stein = new THREE.CylinderGeometry(0.12, 0.14, 0.32, 12);
      stein.translate(0, 0.16, 0);
      b.add(stein, M.hospitalWall, new THREE.Matrix4().setPosition(bx, 1.22, tz - 0.15));
      // Foam top
      const foam = new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12);
      foam.translate(0, 0.33, 0);
      b.add(foam, M.hospitalBed, new THREE.Matrix4().setPosition(bx, 1.22, tz - 0.15));
    }
  }

  // 11. Climax Rally & Podium Set (at x = 80, z in [30, 52])
  // Raised speaker's podium dais
  b.add(boxGeo(V(75.0, 0, 32), V(85.0, 0.9, 44), 2), M.stone);
  b.add(boxGeo(V(77.5, 0.9, 34), V(82.5, 2.05, 35.5), 1), M.tableWood); // Rostrum
  // Back wall
  b.add(boxGeo(V(72, 0, 48), V(88, 14.0, 48.6), 4), M.wallCream);
  // Colossal red banner on wall behind podium
  b.add(boxGeo(V(76.0, 2.0, 47.8), V(84.0, 13.5, 47.9), 2), M.flagRed);

  // Build all batched geometries into the scene root
  b.build(root);
};
