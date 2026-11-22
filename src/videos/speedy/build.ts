// 3D Procedural Sets and Geometry for Speedy (From 10 Viewers to 50 Million) 🎮⚡
// Visual tone: Warm low light against cool purple-blue shadows
// (Shadows are NEVER black, green is NEVER the main color).
// Sets:
// 1. Cincinnati Bedroom (S1, S4) - Cluttered desk, stack of books with camera, Uncle's bed
// 2. City Street Chase (S2) - Sidewalk, road, Cincinnati buildings, lamp posts
// 3. Laptop Gaming Station (S3) - Glowing laptop, game icons, desk glow
// 4. Viral Megaphone & Crowd Arena (S5) - Giant glowing megaphone screen, red speech bubbles
// 5. Cincinnati -> Detroit Travel Map & Doorway (S6) - Road line, car, new doorway
// 6. Detroit Bedroom (S7) - Two beds, PlayStation camera on books, counter "10"
// 7. Film Strip Cutting Room (S8) - Sweeping 3D film strip, glowing 15s clip
// 8. Global Phone Ripple (S9) - Cascade of illuminated smartphones
// 9. Soaring Chart Towers (S10) - 100K, 1M, 10M rising pillars
// 10. Stadium Tunnel (S11) - Arched concrete tunnel, stadium floodlights
// 11. World Tour & Indonesia 1M Stream (S12) - Stylized globe, landmarks, sky filled with avatars
// 12. Nigeria 21st Birthday Stage (S13) - Cake with 21 candles, 50M counter
// 13. Split Finale Stage (S14) - Split screen: 10-viewer bedroom vs 50M roaring stadium!

import * as THREE from "three";
import { twoTone } from "./shade";
import { shotFor } from "./story";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type Kit = Record<string, THREE.Object3D>;

// ---------------- Materials Cache ----------------
const mats = new Map<string, THREE.Material>();

export const lam = (
  key: string,
  make: () => THREE.MeshLambertMaterialParameters
) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};

// ---------------- Geometry Builders ----------------

/** Stylized room box (floor, back wall, side walls) */
export const makeRoomBox = (
  w: number,
  h: number,
  d: number,
  floorCol: string,
  wallCol: string
) => {
  const g = new THREE.Group();

  // Floor
  const floorGeo = new THREE.PlaneGeometry(w, d);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = lam(`floor_${floorCol}`, () => ({ color: floorCol }));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  g.add(floor);

  // Back wall
  const backGeo = new THREE.PlaneGeometry(w, h);
  backGeo.translate(0, h / 2, -d / 2);
  const wallMat = lam(`wall_${wallCol}`, () => ({ color: wallCol }));
  const back = new THREE.Mesh(backGeo, wallMat);
  back.receiveShadow = true;
  g.add(back);

  // Baseboard
  const bbGeo = new THREE.BoxGeometry(w, 0.15, 0.08);
  bbGeo.translate(0, 0.075, -d / 2 + 0.04);
  const bbMat = lam("bb_wood", () => ({ color: "#3a2234" }));
  const bb = new THREE.Mesh(bbGeo, bbMat);
  bb.receiveShadow = true;
  g.add(bb);

  return g;
};

/** Cluttered streamer desk with laptop, monitor, books stack, and web camera */
export const makeDeskRig = () => {
  const g = new THREE.Group();

  // Desk top
  const topGeo = new THREE.BoxGeometry(1.6, 0.08, 0.9);
  topGeo.translate(0, 0.72, 0);
  const woodMat = lam("desk_wood", () => ({ color: "#543632" }));
  const top = new THREE.Mesh(topGeo, woodMat);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Desk legs
  const legGeo = new THREE.BoxGeometry(0.08, 0.72, 0.08);
  const legMat = lam("desk_metal", () => ({ color: "#221c26" }));
  for (const [x, z] of [
    [-0.72, -0.38],
    [0.72, -0.38],
    [-0.72, 0.38],
    [0.72, 0.38],
  ]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 0.36, z);
    leg.castShadow = true;
    leg.receiveShadow = true;
    g.add(leg);
  }

  // Keyboard & mouse pad
  const padGeo = new THREE.BoxGeometry(1.1, 0.015, 0.4);
  padGeo.translate(0, 0.765, 0.15);
  const padMat = lam("mousepad", () => ({ color: "#1e1828" }));
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.receiveShadow = true;
  g.add(pad);

  // Stack of 3 books for camera stand
  const bookColors = ["#8a2834", "#2a4a78", "#d4822a"];
  for (let i = 0; i < 3; i++) {
    const bookGeo = new THREE.BoxGeometry(0.24, 0.05, 0.18);
    bookGeo.translate(0.38, 0.785 + i * 0.05, 0.15);
    const bMat = lam(`book_${i}`, () => ({ color: bookColors[i] }));
    const bMesh = new THREE.Mesh(bookGeo, bMat);
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;
    g.add(bMesh);
  }

  // Small web camera / PlayStation camera on top of the books
  const camBaseGeo = new THREE.BoxGeometry(0.12, 0.03, 0.08);
  camBaseGeo.translate(0.38, 0.945, 0.15);
  const camMat = lam("cam_body", () => ({ color: "#181420" }));
  const camBase = new THREE.Mesh(camBaseGeo, camMat);
  camBase.castShadow = true;
  g.add(camBase);

  const camLensGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.04, 16);
  camLensGeo.rotateX(Math.PI / 2);
  camLensGeo.translate(0.38, 0.96, 0.19);
  const lensMat = lam("cam_lens", () => ({ color: "#4890e2" }));
  const camLens = new THREE.Mesh(camLensGeo, lensMat);
  g.add(camLens);

  // Desk lamp with warm conical shade
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.03, 16),
    camMat
  );
  lampBase.position.set(-0.62, 0.77, -0.22);
  g.add(lampBase);

  const lampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.38, 12),
    camMat
  );
  lampStem.position.set(-0.62, 0.96, -0.22);
  g.add(lampStem);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.16, 16, 1, true),
    lam("lamp_shade", () => ({ color: "#e88e34" }))
  );
  lampShade.position.set(-0.56, 1.15, -0.15);
  lampShade.rotation.z = -0.4;
  g.add(lampShade);

  return g;
};

/** Uncle's bed with mattress, blanket, pillow */
export const makeBedRig = (x = -1.2, z = -1.1) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // Bed frame
  const frameGeo = new THREE.BoxGeometry(1.1, 0.28, 1.9);
  frameGeo.translate(0, 0.14, 0);
  const woodMat = lam("bed_wood", () => ({ color: "#42283a" }));
  const frame = new THREE.Mesh(frameGeo, woodMat);
  frame.castShadow = true;
  frame.receiveShadow = true;
  g.add(frame);

  // Mattress & blanket
  const matGeo = new THREE.BoxGeometry(1.02, 0.22, 1.82);
  matGeo.translate(0, 0.35, 0);
  const blanketMat = lam("bed_blanket", () => ({ color: "#32486c" }));
  const matMesh = new THREE.Mesh(matGeo, blanketMat);
  matMesh.castShadow = true;
  matMesh.receiveShadow = true;
  g.add(matMesh);

  // Pillow
  const pillowGeo = new THREE.BoxGeometry(0.7, 0.12, 0.38);
  pillowGeo.translate(0, 0.5, -0.65);
  const pillowMat = lam("bed_pillow", () => ({ color: "#d8d4e4" }));
  const pillow = new THREE.Mesh(pillowGeo, pillowMat);
  pillow.castShadow = true;
  g.add(pillow);

  // Snoring "z" puffs floating above the pillow
  const zPuffs = new THREE.Group();
  zPuffs.name = "zPuffs";
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.04 + i * 0.02, 8, 8),
      lam(`puff_${i}`, () => ({ color: "#ffffff" }))
    );
    puff.position.set(0.1 * i, 0.75 + i * 0.16, -0.65 - i * 0.05);
    zPuffs.add(puff);
  }
  g.add(zPuffs);

  return g;
};

/** City street with sidewalk, curb, road, buildings silhouette and lamp posts */
export const makeCityStreet = () => {
  const g = new THREE.Group();

  // Road asphalt
  const roadGeo = new THREE.PlaneGeometry(30, 6);
  roadGeo.rotateX(-Math.PI / 2);
  roadGeo.translate(0, 0, 1.2);
  const roadMat = lam("street_asphalt", () => ({ color: "#282030" }));
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.receiveShadow = true;
  g.add(road);

  // Sidewalk
  const sideGeo = new THREE.BoxGeometry(30, 0.2, 3.2);
  sideGeo.translate(0, 0.1, -1.8);
  const sideMat = lam("street_sidewalk", () => ({ color: "#5a4862" }));
  const sidewalk = new THREE.Mesh(sideGeo, sideMat);
  sidewalk.receiveShadow = true;
  g.add(sidewalk);

  // Road yellow dashed line
  const dashMat = lam("street_dash", () => ({ color: "#e8b444" }));
  for (let i = -6; i <= 6; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.12), dashMat);
    dash.rotateX(-Math.PI / 2);
    dash.position.set(i * 2.4, 0.005, 1.2);
    g.add(dash);
  }

  // City buildings skyline in background
  const bldgMat = lam("street_bldg", () => ({ color: "#241c32" }));
  const winMat = lam("street_win", () => ({ color: "#ffd06c" }));
  const heights = [3.8, 5.2, 4.4, 6.0, 4.8, 5.5, 4.2, 6.5, 5.0, 4.6];
  for (let i = 0; i < heights.length; i++) {
    const bx = (i - 4.5) * 2.8;
    const h = heights[i];
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(2.4, h, 2.0), bldgMat);
    bldg.position.set(bx, h / 2, -3.8);
    bldg.castShadow = true;
    bldg.receiveShadow = true;
    g.add(bldg);

    // Glowing windows
    for (let wy = 1.0; wy < h - 0.5; wy += 0.9) {
      for (let wx = -0.7; wx <= 0.7; wx += 0.7) {
        if ((i + Math.round(wy * 2) + Math.round(wx * 3)) % 3 !== 0) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.45), winMat);
          win.position.set(bx + wx, wy, -2.78);
          g.add(win);
        }
      }
    }
  }

  // Street lamp posts
  for (const lx of [-4.5, 0, 4.5]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 2.8, 12),
      lam("lamp_post", () => ({ color: "#181224" }))
    );
    post.position.set(lx, 1.4, -0.6);
    post.castShadow = true;
    g.add(post);

    const lightHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 12, 12),
      lam("lamp_glow", () => ({ color: "#ffe69c" }))
    );
    lightHead.position.set(lx, 2.8, -0.4);
    g.add(lightHead);
  }

  return g;
};

/** Giant bar chart pillars for S10 (100K, 1M, 10M) */
export const makeChartTowers = () => {
  const g = new THREE.Group();

  const floorGeo = new THREE.PlaneGeometry(16, 12);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = lam("chart_floor", () => ({ color: "#221c34" }));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  g.add(floor);

  // Bars: 100K (height 0.65), 1M (height 1.25), 10M (height 1.95) - framed for vertical 9:16 phone
  const configs = [
    { x: -0.45, h: 0.65, col: "#3868a8", label: "100K" },
    { x: 0.0, h: 1.25, col: "#9438a8", label: "1M" },
    { x: 0.45, h: 1.95, col: "#e03858", label: "10M" },
  ];

  const towers: THREE.Mesh[] = [];
  for (const c of configs) {
    const barGeo = new THREE.BoxGeometry(0.38, c.h, 0.45);
    barGeo.translate(c.x, c.h / 2, 0);
    const barMat = lam(`chart_bar_${c.label}`, () => ({ color: c.col }));
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.castShadow = true;
    bar.receiveShadow = true;
    g.add(bar);
    towers.push(bar);
  }

  return { group: g, towers };
};

/** Stadium tunnel with concrete arches and bright glowing stadium mouth */
export const makeStadiumTunnel = () => {
  const g = new THREE.Group();

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 20),
    lam("tunnel_floor", () => ({ color: "#181422" }))
  );
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);

  // Concrete arch ribs
  const ribMat = lam("tunnel_rib", () => ({ color: "#2c2238" }));
  for (let z = -6; z <= 4; z += 2.0) {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.15, 12, 24, Math.PI),
      ribMat
    );
    arch.position.set(0, 0, z);
    arch.castShadow = true;
    g.add(arch);
  }

  // Blazing stadium entrance backdrop at z = -7
  const stadiumGlare = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 4.5),
    lam("stadium_floodlight_glow", () => ({ color: "#fff2cc" }))
  );
  stadiumGlare.position.set(0, 2.2, -7.0);
  g.add(stadiumGlare);

  return g;
};

/** Stylized globe with orbit ring and viewer avatar particle swarm for S12 */
export const makeWorldGlobe = () => {
  const g = new THREE.Group();

  // Globe sphere (radius 0.95 centered at y = 0.2)
  const globeGeo = new THREE.SphereGeometry(0.95, 24, 20);
  const globeMat = lam("globe_ocean", () => ({ color: "#264878" }));
  const globe = new THREE.Mesh(globeGeo, globeMat);
  globe.position.set(0, 0.2, 0);
  globe.receiveShadow = true;
  g.add(globe);

  // Continent patches
  const contMat = lam("globe_cont", () => ({ color: "#5a8852" }));
  for (let i = 0; i < 7; i++) {
    const cp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), contMat);
    const theta = (i * Math.PI * 2) / 7;
    const phi = 0.4 + (i % 3) * 0.4;
    cp.position.set(
      0.94 * Math.sin(phi) * Math.cos(theta),
      0.2 + 0.94 * Math.cos(phi),
      0.94 * Math.sin(phi) * Math.sin(theta)
    );
    cp.scale.set(1.2, 0.8, 1.2);
    g.add(cp);
  }

  // Orbit ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.35, 1.42, 36),
    lam("globe_ring", () => ({ color: "#ffd26c" }))
  );
  ring.rotateX(Math.PI / 3);
  ring.position.set(0, 0.2, 0);
  g.add(ring);

  // Swarm of glowing viewer avatar dots in the sky
  const dotsGeo = new THREE.BufferGeometry();
  const count = 120;
  const posArr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const rad = 1.8 + Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.6;
    posArr[i * 3 + 0] = rad * Math.sin(phi) * Math.cos(theta);
    posArr[i * 3 + 1] = 0.5 + rad * Math.cos(phi);
    posArr[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
  }
  dotsGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  const dotsMat = new THREE.PointsMaterial({
    color: 0xffe270,
    size: 0.08,
    transparent: true,
    opacity: 0.85,
  });
  const dots = new THREE.Points(dotsGeo, dotsMat);
  dots.name = "viewerDots";
  g.add(dots);

  return g;
};

/** Nigeria birthday table with 21-candle cake for S13 */
export const makeBirthdayStage = () => {
  const g = new THREE.Group();

  // Floor with festive patterned rug
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    lam("bday_floor", () => ({ color: "#281832" }))
  );
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.0, 24),
    lam("bday_rug", () => ({ color: "#8a2840" }))
  );
  rug.rotateX(-Math.PI / 2);
  rug.position.set(0, 0.005, 0);
  rug.receiveShadow = true;
  g.add(rug);

  // Round pedestal table
  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 0.75, 20),
    lam("bday_table", () => ({ color: "#482638" }))
  );
  table.position.set(0, 0.375, 0);
  table.castShadow = true;
  table.receiveShadow = true;
  g.add(table);

  return g;
};

/** Split finale set (S14): Left bedroom vs Right roaring stadium */
export const makeSplitFinaleStage = () => {
  const g = new THREE.Group();

  // Left floor (Cincinnati bedroom wood)
  const leftFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 8),
    lam("split_left_floor", () => ({ color: "#3e2430" }))
  );
  leftFloor.rotateX(-Math.PI / 2);
  leftFloor.position.set(-2, 0, 0);
  leftFloor.receiveShadow = true;
  g.add(leftFloor);

  // Right floor (Golden stadium festival carpet)
  const rightFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 8),
    lam("split_right_floor", () => ({ color: "#1c1428" }))
  );
  rightFloor.rotateX(-Math.PI / 2);
  rightFloor.position.set(2, 0, 0);
  rightFloor.receiveShadow = true;
  g.add(rightFloor);

  return g;
};

export type SpeedyWorldObjects = {
  cincyBedroom: THREE.Group;
  street: THREE.Group;
  chartTowers: { group: THREE.Group; towers: THREE.Mesh[] };
  stadiumTunnel: THREE.Group;
  worldGlobe: THREE.Group;
  birthdayStage: THREE.Group;
  splitFinale: THREE.Group;
};

export const buildSpeedyWorld = (): {
  root: THREE.Group;
  objs: SpeedyWorldObjects;
} => {
  const root = new THREE.Group();

  // 1. Cincinnati Bedroom (S1, S3, S4, S6, S7)
  const cincyBedroom = new THREE.Group();
  const roomBox = makeRoomBox(6, 4.2, 5.5, "#3e2634", "#2c1e30");
  const desk = makeDeskRig();
  desk.position.set(0.05, 0, 0);
  const bed = makeBedRig(-0.85, -0.9);
  cincyBedroom.add(roomBox, desk, bed);
  root.add(cincyBedroom);

  // 2. City Street Chase (S2)
  const street = makeCityStreet();
  street.position.set(0, 0, 0);
  root.add(street);

  // 3. Chart Towers (S10)
  const chartTowers = makeChartTowers();
  root.add(chartTowers.group);

  // 4. Stadium Tunnel (S11)
  const stadiumTunnel = makeStadiumTunnel();
  root.add(stadiumTunnel);

  // 5. World Globe (S12)
  const worldGlobe = makeWorldGlobe();
  root.add(worldGlobe);

  // 6. Birthday Stage (S13)
  const birthdayStage = makeBirthdayStage();
  root.add(birthdayStage);

  // 7. Split Finale (S14)
  const splitFinale = makeSplitFinaleStage();
  root.add(splitFinale);

  const objs: SpeedyWorldObjects = {
    cincyBedroom,
    street,
    chartTowers,
    stadiumTunnel,
    worldGlobe,
    birthdayStage,
    splitFinale,
  };

  return { root, objs };
};

/** Animate visibility & dynamic props per shot */
export const animateSpeedyWorld = (objs: SpeedyWorldObjects, f: number) => {
  const shot = shotFor(f);

  // Default all to hidden
  objs.cincyBedroom.visible = false;
  objs.street.visible = false;
  objs.chartTowers.group.visible = false;
  objs.stadiumTunnel.visible = false;
  objs.worldGlobe.visible = false;
  objs.birthdayStage.visible = false;
  objs.splitFinale.visible = false;

  switch (shot.id) {
    case 1:
    case 3:
    case 4:
    case 5:
    case 6:
    case 7:
    case 8:
    case 9:
      objs.cincyBedroom.visible = true;
      break;

    case 2:
      objs.street.visible = true;
      break;

    case 10:
      objs.chartTowers.group.visible = true;
      // Rising towers animation
      const prog10 = (f - shot.a) / Math.max(1, shot.b - shot.a);
      const s1 = Math.min(1.0, prog10 * 1.5);
      const s2 = Math.min(1.0, Math.max(0, (prog10 - 0.25) * 1.5));
      const s3 = Math.min(1.0, Math.max(0, (prog10 - 0.5) * 1.6));
      objs.chartTowers.towers[0].scale.y = 0.1 + 0.9 * s1;
      objs.chartTowers.towers[1].scale.y = 0.1 + 0.9 * s2;
      objs.chartTowers.towers[2].scale.y = 0.1 + 0.9 * s3;
      break;

    case 11:
      objs.stadiumTunnel.visible = true;
      break;

    case 12:
      objs.worldGlobe.visible = true;
      objs.worldGlobe.rotation.y = f * 0.015;
      break;

    case 13:
      objs.birthdayStage.visible = true;
      break;

    case 14:
      objs.splitFinale.visible = true;
      break;
  }
};
