// 3D Procedural Sets and Geometry for Speedy (From 10 Viewers to 50 Million) 🎮⚡
// Visual tone: Bright, sunny morning daylight with warm golden sunlight and soft cool lavender shadows.
// Rich 3D models populated generously throughout rooms (chairs, carpets, bookshelves, plants, beds, desks).
// Sets:
// 1. Cincinnati Bedroom (S1, S3, S4, S5) - Cluttered desk, stack of books with camera, Uncle's bed, bookshelf, armchair, round rug
// 2. City Street Chase (S2) - Sunny morning street, sidewalk, suburban houses, city buildings, lamp posts, traffic light
// 3. Cincinnati -> Detroit Travel Map & Doorway (S6) - Road line, car, Dad's Detroit house
// 4. Detroit Bedroom (S7, S8, S9) - Bright new bedroom, TWO beds (Uncle + Speedy), nightstand, PS camera, counter "10"
// 5. Soaring Chart Towers (S10) - 100K, 1M, 10M rising pillars
// 6. Stadium Tunnel (S11) - Arched tunnel, stadium floodlights
// 7. World Tour & Indonesia 1M Stream (S12) - Stylized globe, landmarks, sky filled with avatars
// 8. Nigeria 21st Birthday Stage (S13) - Cake with 21 candles, 50M counter
// 9. Split Finale Stage (S14) - Split screen: 10-viewer bedroom vs 50M roaring stadium!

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

/** Stylized bright room box (hardwood floor, cream back & side walls, white trim, sunny morning window) */
export const makeRoomBox = (
  w: number,
  h: number,
  d: number,
  floorCol = "#d2a472",
  wallCol = "#f8f6f0"
) => {
  const g = new THREE.Group();

  // 1. Warm Hardwood Floor
  const floorGeo = new THREE.PlaneGeometry(w, d);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = lam(`floor_${floorCol}`, () => ({ color: floorCol }));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  g.add(floor);

  // Subtle wooden floor plank seams
  const plankMat = lam("floor_seam", () => ({ color: "#b68a58" }));
  for (let x = -w / 2 + 0.6; x < w / 2; x += 0.6) {
    const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.015, d), plankMat);
    seam.rotateX(-Math.PI / 2);
    seam.position.set(x, 0.002, 0);
    seam.receiveShadow = true;
    g.add(seam);
  }

  // 2. Bright Warm Cream Back Wall
  const backGeo = new THREE.PlaneGeometry(w, h);
  backGeo.translate(0, h / 2, -d / 2);
  const wallMat = lam(`wall_${wallCol}`, () => ({ color: wallCol }));
  const back = new THREE.Mesh(backGeo, wallMat);
  back.receiveShadow = true;
  g.add(back);

  // 3. Left & Right Walls
  const sideGeo = new THREE.PlaneGeometry(d, h);
  const leftWall = new THREE.Mesh(sideGeo, wallMat);
  leftWall.rotateY(Math.PI / 2);
  leftWall.position.set(-w / 2, h / 2, 0);
  leftWall.receiveShadow = true;
  const rightWall = new THREE.Mesh(sideGeo, wallMat);
  rightWall.rotateY(-Math.PI / 2);
  rightWall.position.set(w / 2, h / 2, 0);
  rightWall.receiveShadow = true;
  g.add(leftWall, rightWall);

  // 4. White Baseboard Moulding
  const bbMat = lam("bb_white", () => ({ color: "#ffffff" }));
  const bbBack = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.06), bbMat);
  bbBack.position.set(0, 0.08, -d / 2 + 0.03);
  bbBack.receiveShadow = true;
  const bbLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, d), bbMat);
  bbLeft.position.set(-w / 2 + 0.03, 0.08, 0);
  bbLeft.receiveShadow = true;
  const bbRight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, d), bbMat);
  bbRight.position.set(w / 2 - 0.03, 0.08, 0);
  bbRight.receiveShadow = true;
  g.add(bbBack, bbLeft, bbRight);

  // 5. Large Bright Morning Window (Streams morning light into the room!)
  const winGroup = new THREE.Group();
  winGroup.position.set(0.4, 2.2, -d / 2 + 0.02);

  // Window Outer Frame (White wood)
  const frameMat = lam("win_frame_white", () => ({ color: "#ffffff" }));
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.06), frameMat);
  frameTop.position.set(0, 0.84, 0);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.06), frameMat);
  frameBot.position.set(0, -0.84, 0);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.06), frameMat);
  frameL.position.set(-0.76, 0, 0);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.06), frameMat);
  frameR.position.set(0.76, 0, 0);
  // Mullion Cross
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 0.04), frameMat);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.04, 0.04), frameMat);
  // Protruding Window Sill Shelf
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 0.16), frameMat);
  sill.position.set(0, -0.87, 0.06);

  // Glowing Morning Sky Window Pane
  const glassGeo = new THREE.PlaneGeometry(1.44, 1.6);
  const glassMat = lam("win_sky_glass", () => ({ color: "#bce4fc" }));
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.set(0, 0, -0.01);

  winGroup.add(frameTop, frameBot, frameL, frameR, mullV, mullH, sill, glass);
  g.add(winGroup);

  // 6. Warm Sunlight Beam Patch on Floor (Vibrant cinematic daylight pool!)
  const sunPatchGeo = new THREE.PlaneGeometry(1.8, 2.6);
  sunPatchGeo.rotateX(-Math.PI / 2);
  const sunPatchMat = lam("sun_floor_beam", () => ({ color: "#fff4d4" }));
  const sunPatch = new THREE.Mesh(sunPatchGeo, sunPatchMat);
  sunPatch.position.set(0.6, 0.003, -0.3);
  sunPatch.rotateY(0.18);
  sunPatch.receiveShadow = true;
  g.add(sunPatch);

  // 7. Framed Colorful Wall Posters
  const poster1 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.95),
    lam("poster_gaming", () => ({ color: "#e63946" }))
  );
  poster1.position.set(-1.8, 2.4, -d / 2 + 0.02);
  const poster1Border = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.01, 0.02),
    lam("poster_border", () => ({ color: "#222026" }))
  );
  poster1Border.position.set(-1.8, 2.4, -d / 2 + 0.01);
  g.add(poster1Border, poster1);

  const poster2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.65, 0.85),
    lam("poster_sports", () => ({ color: "#2a75d3" }))
  );
  poster2.position.set(1.9, 2.5, -d / 2 + 0.02);
  const poster2Border = new THREE.Mesh(
    new THREE.BoxGeometry(0.71, 0.91, 0.02),
    lam("poster_border", () => ({ color: "#222026" }))
  );
  poster2Border.position.set(1.9, 2.5, -d / 2 + 0.01);
  g.add(poster2Border, poster2);

  return g;
};

/** Streamer desk with 3D computer, 3D chair, 3D lamp, books stack, and webcam */
export const makeDeskRig = (kit?: Kit) => {
  const g = new THREE.Group();

  // Natural honey-oak desk top
  const topGeo = new THREE.BoxGeometry(1.6, 0.08, 0.9);
  topGeo.translate(0, 0.72, 0);
  const woodMat = lam("desk_honey_wood", () => ({ color: "#9e6c46" }));
  const top = new THREE.Mesh(topGeo, woodMat);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Sleek graphite desk legs
  const legGeo = new THREE.BoxGeometry(0.08, 0.72, 0.08);
  const legMat = lam("desk_leg_metal", () => ({ color: "#36323c" }));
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

  // 3D Computer Model - positioned on right side of desk
  if (kit?.computer) {
    const comp = kit.computer.clone(true);
    comp.position.set(0.46, 0.76, -0.12);
    comp.rotation.y = Math.PI - 0.25;
    g.add(comp);
  }

  // 3D Desk Chair - behind desk
  if (kit?.chair) {
    const ch = kit.chair.clone(true);
    ch.position.set(-0.05, 0.0, -0.28);
    ch.rotation.y = 0;
    g.add(ch);
  }

  // 3D Desk Lamp
  if (kit?.lightDesk) {
    const ld = kit.lightDesk.clone(true);
    ld.position.set(-0.62, 0.76, -0.15);
    g.add(ld);
  }

  // Keyboard & mouse pad
  const padGeo = new THREE.BoxGeometry(1.1, 0.015, 0.4);
  padGeo.translate(0, 0.765, 0.15);
  const padMat = lam("mousepad_dark", () => ({ color: "#22202c" }));
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.receiveShadow = true;
  g.add(pad);

  // Stack of 3 books for camera stand - centered in front of webcam
  const bookColors = ["#c83244", "#2c64b4", "#f4a228"];
  for (let i = 0; i < 3; i++) {
    const bookGeo = new THREE.BoxGeometry(0.24, 0.05, 0.18);
    bookGeo.translate(0.08, 0.785 + i * 0.05, 0.22);
    const bMat = lam(`book_${i}`, () => ({ color: bookColors[i] }));
    const bMesh = new THREE.Mesh(bookGeo, bMat);
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;
    g.add(bMesh);
  }

  // Web camera / PlayStation camera on top of the books
  const camBaseGeo = new THREE.BoxGeometry(0.12, 0.03, 0.08);
  camBaseGeo.translate(0.08, 0.945, 0.22);
  const camMat = lam("cam_body", () => ({ color: "#181420" }));
  const camBase = new THREE.Mesh(camBaseGeo, camMat);
  camBase.castShadow = true;
  g.add(camBase);

  const camLensGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.04, 16);
  camLensGeo.rotateX(Math.PI / 2);
  camLensGeo.translate(0.08, 0.96, 0.26);
  const lensMat = lam("cam_lens", () => ({ color: "#4890e2" }));
  const camLens = new THREE.Mesh(camLensGeo, lensMat);
  g.add(camLens);

  return g;
};

/** Bed with mattress, blanket, pillow or 3D GLB Bed Model */
export const makeBedRig = (
  kit?: Kit,
  x = -1.2,
  z = -1.1,
  blanketCol = "#3a5e98"
) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // 3D Bed Model if available in kit
  if (kit?.bedSingle) {
    const b = kit.bedSingle.clone(true);
    b.position.set(0, 0, 0);
    g.add(b);
  } else {
    // Procedural bed frame fallback
    const frameGeo = new THREE.BoxGeometry(1.1, 0.28, 1.9);
    frameGeo.translate(0, 0.14, 0);
    const woodMat = lam("bed_wood_oak", () => ({ color: "#684430" }));
    const frame = new THREE.Mesh(frameGeo, woodMat);
    frame.castShadow = true;
    frame.receiveShadow = true;
    g.add(frame);

    // Mattress & blanket
    const matGeo = new THREE.BoxGeometry(1.02, 0.22, 1.82);
    matGeo.translate(0, 0.35, 0);
    const blanketMat = lam(`bed_blanket_${blanketCol}`, () => ({
      color: blanketCol,
    }));
    const matMesh = new THREE.Mesh(matGeo, blanketMat);
    matMesh.castShadow = true;
    matMesh.receiveShadow = true;
    g.add(matMesh);

    // Pillow
    const pillowGeo = new THREE.BoxGeometry(0.7, 0.12, 0.38);
    pillowGeo.translate(0, 0.5, -0.65);
    const pillowMat = lam("bed_pillow_white", () => ({ color: "#f8f6f2" }));
    const pillow = new THREE.Mesh(pillowGeo, pillowMat);
    pillow.castShadow = true;
    g.add(pillow);
  }

  // 3D Nightstand if available
  if (kit?.nightstand) {
    const ns = kit.nightstand.clone(true);
    ns.position.set(0.68, 0, -0.55);
    g.add(ns);
  }

  // Snoring "z" puffs floating above the pillow (alive with motion!)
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

/** City street with sidewalk, curb, road, 3D houses, buildings, and lamp posts */
export const makeCityStreet = (kit?: Kit) => {
  const g = new THREE.Group();

  // Road asphalt - clean medium asphalt
  const roadGeo = new THREE.PlaneGeometry(36, 6.5);
  roadGeo.rotateX(-Math.PI / 2);
  roadGeo.translate(0, 0, 1.4);
  const roadMat = lam("street_asphalt_bright", () => ({ color: "#564e5e" }));
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.receiveShadow = true;
  g.add(road);

  // Sidewalk - bright clean stone
  const sideGeo = new THREE.BoxGeometry(36, 0.2, 3.4);
  sideGeo.translate(0, 0.1, -1.8);
  const sideMat = lam("street_sidewalk_light", () => ({ color: "#dedae4" }));
  const sidewalk = new THREE.Mesh(sideGeo, sideMat);
  sidewalk.receiveShadow = true;
  g.add(sidewalk);

  // Road yellow dashed line
  const dashMat = lam("street_dash_bright", () => ({ color: "#ffcc22" }));
  for (let i = -7; i <= 7; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.14), dashMat);
    dash.rotateX(-Math.PI / 2);
    dash.position.set(i * 2.4, 0.005, 1.4);
    g.add(dash);
  }

  // 3D City Buildings & Suburban Houses from kit
  if (kit?.house1) {
    const h1 = kit.house1.clone(true);
    h1.position.set(-4.0, 0.1, -3.2);
    g.add(h1);
  }
  if (kit?.house2) {
    const h2 = kit.house2.clone(true);
    h2.position.set(3.6, 0.1, -3.2);
    g.add(h2);
  }
  if (kit?.bldgSmall) {
    const bs = kit.bldgSmall.clone(true);
    bs.position.set(-1.0, 0.1, -3.8);
    g.add(bs);
  }
  if (kit?.bldgLarge) {
    const bl = kit.bldgLarge.clone(true);
    bl.position.set(-6.8, 0.1, -5.0);
    g.add(bl);
  }
  if (kit?.bldgModern) {
    const bm = kit.bldgModern.clone(true);
    bm.position.set(7.0, 0.1, -5.0);
    g.add(bm);
  }
  if (kit?.bldgBrick) {
    const bb = kit.bldgBrick.clone(true);
    bb.position.set(1.4, 0.1, -4.6);
    g.add(bb);
  }

  // 3D Streetlights and traffic lights from kit
  if (kit?.streetlight) {
    const sl1 = kit.streetlight.clone(true);
    sl1.position.set(-2.5, 0.1, -0.5);
    const sl2 = kit.streetlight.clone(true);
    sl2.position.set(2.0, 0.1, -0.5);
    g.add(sl1, sl2);
  }
  if (kit?.trafficLight) {
    const tl = kit.trafficLight.clone(true);
    tl.position.set(4.2, 0.1, -0.5);
    g.add(tl);
  }

  return g;
};

/** Cincinnati -> Detroit Travel Map and Doorway (S6) */
export const makeDetroitTravelStage = (kit?: Kit) => {
  const g = new THREE.Group();

  // Bright sunny outdoor ground
  const groundGeo = new THREE.PlaneGeometry(16, 12);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = lam("travel_ground", () => ({ color: "#d8dfc8" }));
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  g.add(ground);

  // Winding stylized highway road
  const roadGeo = new THREE.PlaneGeometry(16, 2.2);
  roadGeo.rotateX(-Math.PI / 2);
  roadGeo.translate(0, 0.005, 0.4);
  const roadMat = lam("travel_road", () => ({ color: "#544c5c" }));
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.receiveShadow = true;
  g.add(road);

  // Destination House at Detroit end (right side)
  if (kit?.house1) {
    const h = kit.house1.clone(true);
    h.position.set(2.4, 0.0, -1.8);
    h.scale.set(0.75, 0.75, 0.75);
    g.add(h);
  } else if (kit?.doorInterior) {
    const d = kit.doorInterior.clone(true);
    d.position.set(1.8, 0.0, 0.0);
    g.add(d);
  }

  return g;
};

/** Giant bar chart pillars for S10 (100K, 1M, 10M) */
export const makeChartTowers = () => {
  const g = new THREE.Group();

  const floorGeo = new THREE.PlaneGeometry(16, 12);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = lam("chart_floor_bright", () => ({ color: "#e6eef8" }));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  g.add(floor);

  // Bars: 100K (height 0.65), 1M (height 1.25), 10M (height 1.95) - vertical 9:16 phone framing
  const configs = [
    { x: -0.45, h: 0.65, col: "#2575fc", label: "100K" },
    { x: 0.0, h: 1.25, col: "#a838d8", label: "1M" },
    { x: 0.45, h: 1.95, col: "#ff3e64", label: "10M" },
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
    lam("tunnel_floor_bright", () => ({ color: "#343040" }))
  );
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);

  // Concrete arch ribs
  const ribMat = lam("tunnel_rib_clean", () => ({ color: "#585068" }));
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
    lam("stadium_floodlight_glow", () => ({ color: "#fffbe6" }))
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
  const globeMat = lam("globe_ocean_bright", () => ({ color: "#2578d0" }));
  const globe = new THREE.Mesh(globeGeo, globeMat);
  globe.position.set(0, 0.2, 0);
  globe.receiveShadow = true;
  g.add(globe);

  // Continent patches
  const contMat = lam("globe_cont_bright", () => ({ color: "#4ea854" }));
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
    lam("globe_ring_bright", () => ({ color: "#ffd444" }))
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
    opacity: 0.9,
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
    lam("bday_floor_bright", () => ({ color: "#d8a674" }))
  );
  floor.rotateX(-Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.0, 24),
    lam("bday_rug_bright", () => ({ color: "#c83256" }))
  );
  rug.rotateX(-Math.PI / 2);
  rug.position.set(0, 0.005, 0);
  rug.receiveShadow = true;
  g.add(rug);

  // Round pedestal table
  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 0.75, 20),
    lam("bday_table_cream", () => ({ color: "#f2ece4" }))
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

  // Left floor (Cincinnati bedroom warm wood)
  const leftFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 8),
    lam("split_left_floor_bright", () => ({ color: "#cca06e" }))
  );
  leftFloor.rotateX(-Math.PI / 2);
  leftFloor.position.set(-2, 0, 0);
  leftFloor.receiveShadow = true;
  g.add(leftFloor);

  // Right floor (Golden stadium festival carpet)
  const rightFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 8),
    lam("split_right_floor_bright", () => ({ color: "#241838" }))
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
  detroitTravel: THREE.Group;
  detroitBedroom: THREE.Group;
  chartTowers: { group: THREE.Group; towers: THREE.Mesh[] };
  stadiumTunnel: THREE.Group;
  worldGlobe: THREE.Group;
  birthdayStage: THREE.Group;
  splitFinale: THREE.Group;
};

export const buildSpeedyWorld = (
  kit?: Kit
): {
  root: THREE.Group;
  objs: SpeedyWorldObjects;
} => {
  const root = new THREE.Group();

  // 1. Cincinnati Bedroom (S1, S3, S4, S5) - Warm, bright, full of 3D props!
  const cincyBedroom = new THREE.Group();
  const roomBoxCincy = makeRoomBox(7.0, 4.4, 6.0, "#cca06e", "#f8f6f0");
  const deskCincy = makeDeskRig(kit);
  deskCincy.position.set(0.05, 0, 0);
  const bedCincy = makeBedRig(kit, -0.85, -0.9, "#3a5e98");
  cincyBedroom.add(roomBoxCincy, deskCincy, bedCincy);

  // Generous 3D models in Cincinnati Bedroom
  if (kit?.carpet) {
    const cp = kit.carpet.clone(true);
    cp.position.set(0.05, 0.005, 0.0);
    cp.scale.set(1.4, 1.0, 1.4);
    cincyBedroom.add(cp);
  }
  if (kit?.chairCozy) {
    const cc = kit.chairCozy.clone(true);
    cc.position.set(-1.8, 0, 0.8);
    cc.rotation.y = Math.PI / 4;
    cincyBedroom.add(cc);
  }
  if (kit?.tableRound) {
    const tr = kit.tableRound.clone(true);
    tr.position.set(-1.9, 0, 0.1);
    cincyBedroom.add(tr);
  }
  if (kit?.bookshelf) {
    const bs = kit.bookshelf.clone(true);
    bs.position.set(1.6, 0, -1.2);
    cincyBedroom.add(bs);
  }
  if (kit?.houseplant) {
    const hp = kit.houseplant.clone(true);
    hp.position.set(1.6, 0, 0.7);
    cincyBedroom.add(hp);
  }
  if (kit?.doorInterior) {
    const door = kit.doorInterior.clone(true);
    door.position.set(-2.2, 0, 1.4);
    door.rotation.y = Math.PI / 2;
    cincyBedroom.add(door);
  }
  root.add(cincyBedroom);

  // 2. City Street Chase (S2)
  const street = makeCityStreet(kit);
  street.position.set(0, 0, 0);
  root.add(street);

  // 3. Cincinnati -> Detroit Travel (S6)
  const detroitTravel = makeDetroitTravelStage(kit);
  root.add(detroitTravel);

  // 4. Detroit Bedroom (S7, S8, S9) - TWO BEDS, modern fresh new bedroom, rich 3D props!
  const detroitBedroom = new THREE.Group();
  const roomBoxDetroit = makeRoomBox(7.5, 4.4, 6.5, "#d6a876", "#f2f5f8");
  const deskDetroit = makeDeskRig(kit);
  deskDetroit.position.set(0.05, 0, 0);

  // Two beds in Detroit: Uncle's bed on left, Speedy's bed on right
  const bedUncleDetroit = makeBedRig(kit, -1.05, -0.95, "#344e78");
  const bedSpeedyDetroit = makeBedRig(kit, 1.25, -1.05, "#a83848");
  detroitBedroom.add(
    roomBoxDetroit,
    deskDetroit,
    bedUncleDetroit,
    bedSpeedyDetroit
  );

  if (kit?.carpet) {
    const cp = kit.carpet.clone(true);
    cp.position.set(0.05, 0.005, 0.1);
    cp.scale.set(1.5, 1.0, 1.5);
    detroitBedroom.add(cp);
  }
  if (kit?.chairCozy) {
    const cc = kit.chairCozy.clone(true);
    cc.position.set(-1.9, 0, 0.9);
    cc.rotation.y = Math.PI / 4;
    detroitBedroom.add(cc);
  }
  if (kit?.bookshelf) {
    const bs = kit.bookshelf.clone(true);
    bs.position.set(-1.8, 0, -2.1);
    detroitBedroom.add(bs);
  }
  if (kit?.houseplant) {
    const hp = kit.houseplant.clone(true);
    hp.position.set(1.9, 0, 0.8);
    detroitBedroom.add(hp);
  }
  root.add(detroitBedroom);

  // 5. Chart Towers (S10)
  const chartTowers = makeChartTowers();
  root.add(chartTowers.group);

  // 6. Stadium Tunnel (S11)
  const stadiumTunnel = makeStadiumTunnel();
  root.add(stadiumTunnel);

  // 7. World Globe (S12)
  const worldGlobe = makeWorldGlobe();
  root.add(worldGlobe);

  // 8. Birthday Stage (S13)
  const birthdayStage = makeBirthdayStage();
  root.add(birthdayStage);

  // 9. Split Finale (S14)
  const splitFinale = makeSplitFinaleStage();
  root.add(splitFinale);

  const objs: SpeedyWorldObjects = {
    cincyBedroom,
    street,
    detroitTravel,
    detroitBedroom,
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
  objs.detroitTravel.visible = false;
  objs.detroitBedroom.visible = false;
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
      objs.cincyBedroom.visible = true;
      // Animate floating & pulsing snoring "z" puffs
      const puffs = objs.cincyBedroom.getObjectByName("zPuffs");
      if (puffs) {
        for (let i = 0; i < puffs.children.length; i++) {
          const p = puffs.children[i];
          const cycle = (f * 0.04 + i * 0.33) % 1.0;
          p.position.y = 0.75 + i * 0.16 + cycle * 0.35;
          const sc = 0.7 + 0.5 * Math.sin(cycle * Math.PI);
          p.scale.set(sc, sc, sc);
        }
      }
      break;

    case 2:
      objs.street.visible = true;
      break;

    case 6:
      objs.detroitTravel.visible = true;
      break;

    case 7:
    case 8:
    case 9:
      objs.detroitBedroom.visible = true;
      // Animate snoring "z" puffs in Detroit bedroom as well
      const puffsD = objs.detroitBedroom.getObjectByName("zPuffs");
      if (puffsD) {
        for (let i = 0; i < puffsD.children.length; i++) {
          const p = puffsD.children[i];
          const cycle = (f * 0.04 + i * 0.33) % 1.0;
          p.position.y = 0.75 + i * 0.16 + cycle * 0.35;
          const sc = 0.7 + 0.5 * Math.sin(cycle * Math.PI);
          p.scale.set(sc, sc, sc);
        }
      }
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
