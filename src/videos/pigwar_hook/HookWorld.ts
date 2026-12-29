// Master 3D Environment & World for The Pig War 5-Second Hook 🥔🐖⚔️
// Implements COMPETITOR_ANALYSIS_AND_ROADMAP Upgrades:
// 1. High-Density 3D Environment:
//    - Contoured tilled soil mounds with ridges, furrows, and scattered 3D pebbles
//    - Multi-layered 3D green potato plants with leaves and purple flowers (Solanum tuberosum)
//    - Weathered cedar split-rail fence with rough grain
//    - 3D Log cabin with smoking stone chimney
//    - Lush wildflower meadow (daisies, poppies, buttercups)
//    - Sparkling ocean bay with green misty islands
//    - Distant British sailing warships anchored in the bay with Union Jack pennants
//    - Opposing American & British military encampments (tents, waving flags, soldiers)
// 2. Atmospheric Living Elements:
//    - Fluffy drifting clouds across sky dome
//    - Volumetric golden sunbeams / god rays
//    - Soaring animated seagulls across the bay
//    - Continuous rising chimney smoke puffs
// 3. Cinematic Multi-Point Lighting:
//    - Warm golden key sun (345° azimuth, 28° elevation, intensity 5.8)
//    - Sharp cyan rim light (intensity 4.2) for crisp silhouette separation
//    - Lifted lavender ambient shadows (hue ~298°)

import * as THREE from "three";
import { Kit } from "../pigwar/build";
import { twoTone, TONE, CHAR } from "../pigwar/shade";
import { NOINK } from "../../post";
import {
  potatoGardenTexture,
  hillsideGrassTexture,
  cedarWoodTexture,
  canvasTentTexture,
  smokePuffTexture,
  cloudHD,
  CLOUD_DAY,
  seagullFlapTexture,
} from "../pigwar/paint";
import { makeWavingFlag } from "../pigwar/build";
import { HookPigActor } from "./HookPig";
import { getHookCameraAt } from "./HookStory";
import { getCharacterTexture } from "../pigwar/toon";
import { getContactShadowTexture } from "../pigwar/cast";
import { cardShade } from "../pigwar/cardshade";

// Materials cache helper with twoTone shadow lift
const matCache = new Map<string, THREE.Material>();
const getLam = (
  key: string,
  fn: () => THREE.MeshLambertMaterialParameters,
  lift = 2.0
): THREE.Material => {
  let m = matCache.get(key);
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(fn()), lift);
    matCache.set(key, m);
  }
  return m;
};

// Procedural God Ray Texture (soft feathered golden light shaft)
let godRayTex: THREE.CanvasTexture | null = null;
const getGodRayTexture = (): THREE.CanvasTexture => {
  if (!godRayTex) {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 1024;
    const g = cv.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0.0, "rgba(255, 240, 200, 0.7)");
    grad.addColorStop(0.2, "rgba(255, 230, 180, 0.45)");
    grad.addColorStop(0.7, "rgba(255, 220, 160, 0.15)");
    grad.addColorStop(1.0, "rgba(255, 210, 140, 0.0)");

    // Horizontal feathering
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 1024);

    // Soft horizontal mask
    const hGrad = g.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0.0, "rgba(0,0,0,1)");
    hGrad.addColorStop(0.25, "rgba(0,0,0,0)");
    hGrad.addColorStop(0.75, "rgba(0,0,0,0)");
    hGrad.addColorStop(1.0, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = hGrad;
    g.fillRect(0, 0, 256, 1024);

    godRayTex = new THREE.CanvasTexture(cv);
    godRayTex.colorSpace = THREE.SRGBColorSpace;
  }
  return godRayTex;
};

export class HookWorld {
  public group = new THREE.Group();
  public pig: HookPigActor;

  // Lighting rig
  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;

  // Sky, clouds, seagulls, god rays
  private skyMesh: THREE.Mesh;
  private clouds: THREE.Mesh[] = [];
  private seagulls: THREE.Mesh[] = [];
  private seagullTextures: THREE.CanvasTexture[];
  private chimneyPuffs: THREE.Mesh[] = [];
  private wavingFlags: THREE.Mesh[] = [];
  private potatoPlants: THREE.Group[] = [];
  private warships: THREE.Object3D[] = [];
  private soldiers: { root: THREE.Group; card: THREE.Mesh; id: string }[] = [];

  constructor(kit: Kit) {
    this.group.name = "HookWorld";

    // Setup Two-Tone Lighting Uniforms & Lifted Lavender Shadow Floor (STYLE.md 298° target)
    TONE.uLitCol.value.set(2.1, 1.95, 1.7);
    TONE.uShadeCol.value.set(0.75, 0.65, 0.88);
    TONE.uShadeLift.value.set(0.37, 0.22, 0.38);
    TONE.uLambert.value = 0.38;
    TONE.uSideK.value = 0.85;
    TONE.uTerm.value = 0.22;

    // -----------------------------------------------------------------------
    // 1. Vibrant Sky Dome
    // -----------------------------------------------------------------------
    const skyGeo = new THREE.SphereGeometry(75, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        topCol: { value: new THREE.Color("#186cd2") },
        midCol: { value: new THREE.Color("#6ba6e8") },
        horCol: { value: new THREE.Color("#e8f2fc") },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 topCol;
        uniform vec3 midCol;
        uniform vec3 horCol;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = clamp(h * 1.5, 0.0, 1.0);
          vec3 c = mix(horCol, midCol, smoothstep(0.0, 0.35, t));
          c = mix(c, topCol, smoothstep(0.35, 1.0, t));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.renderOrder = -10;
    this.skyMesh.frustumCulled = false;
    this.skyMesh.layers.set(NOINK);
    this.group.add(this.skyMesh);

    // -----------------------------------------------------------------------
    // 2. Cinematic Multi-Point Lighting Rig
    // -----------------------------------------------------------------------
    // A. Warm Golden Key Sun (345° azimuth, 28° elevation)
    const sunAzRad = (345 * Math.PI) / 180;
    const sunElRad = (28 * Math.PI) / 180;
    const sunDist = 14;
    const sunX = Math.sin(sunAzRad) * Math.cos(sunElRad) * sunDist;
    const sunY = Math.sin(sunElRad) * sunDist;
    const sunZ = Math.cos(sunAzRad) * Math.cos(sunElRad) * sunDist;

    this.sunLight = new THREE.DirectionalLight(0xffedd2, 5.8);
    this.sunLight.position.set(sunX, sunY, sunZ);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 40;
    this.sunLight.shadow.camera.left = -6;
    this.sunLight.shadow.camera.right = 6;
    this.sunLight.shadow.camera.top = 6;
    this.sunLight.shadow.camera.bottom = -6;
    this.sunLight.shadow.bias = -0.0003;
    this.sunLight.shadow.normalBias = 0.02;
    this.group.add(this.sunLight);
    this.group.add(this.sunLight.target);

    // B. Sharp Cyan/Sky Rim Light (silhouette separation pop)
    this.rimLight = new THREE.DirectionalLight(0x70d8ff, 4.2);
    this.rimLight.position.set(2.5, 4.5, -4.5);
    this.rimLight.target.position.set(0.05, 0.45, 0.0);
    this.group.add(this.rimLight);
    this.group.add(this.rimLight.target);

    // C. Lifted Soft Lavender Ambient Fill (hue 298°)
    this.hemiLight = new THREE.HemisphereLight(0xffeed8, 0x48285a, 1.95);
    this.group.add(this.hemiLight);

    // -----------------------------------------------------------------------
    // 3. Volumetric Sunbeams / God Rays
    // -----------------------------------------------------------------------
    const godRayGroup = new THREE.Group();
    godRayGroup.name = "GodRays";
    godRayGroup.layers.set(NOINK);
    const grMat = new THREE.MeshBasicMaterial({
      map: getGodRayTexture(),
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i++) {
      const rayGeo = new THREE.PlaneGeometry(1.8 + i * 0.4, 9.0);
      const ray = new THREE.Mesh(rayGeo, grMat);
      ray.position.set(-2.5 + i * 1.6, 3.8, -1.0 - i * 0.8);
      ray.rotation.z = -0.32;
      ray.rotation.y = 0.25;
      ray.layers.set(NOINK);
      godRayGroup.add(ray);
    }
    this.group.add(godRayGroup);

    // -----------------------------------------------------------------------
    // 4. Drifting Fluffy Clouds Spanning Entire Sky Dome
    // -----------------------------------------------------------------------
    const cloudCount = 8;
    for (let i = 0; i < cloudCount; i++) {
      const distZ = -14 - (i % 3) * 2.5;
      const w = 8.5 + (i % 3) * 2.5;
      const h = w * 0.52;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: cloudHD(i, CLOUD_DAY),
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        })
      );
      const baseX = -10.0 + i * 2.8;
      const baseY = 2.8 + (i % 3) * 0.8;
      mesh.position.set(baseX, baseY, distZ);
      mesh.scale.set(w, h, 1);
      mesh.userData = { baseX, speed: 0.006 + (i % 3) * 0.003 };
      mesh.layers.set(NOINK);
      this.clouds.push(mesh);
      this.group.add(mesh);
    }

    // -----------------------------------------------------------------------
    // 5. Flapping Soaring Seagulls
    // -----------------------------------------------------------------------
    this.seagullTextures = [0, 1, 2, 3].map((p) => seagullFlapTexture(p));
    const seagullCount = 3;
    for (let i = 0; i < seagullCount; i++) {
      const sMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.42),
        new THREE.MeshBasicMaterial({
          map: this.seagullTextures[0],
          transparent: true,
          depthWrite: false,
        })
      );
      sMesh.position.set(-2.5 + i * 3.2, 2.8 + i * 0.6, -9.5 - i * 1.8);
      sMesh.userData = { index: i, baseX: -2.5 + i * 3.2, baseY: 2.8 + i * 0.6 };
      sMesh.layers.set(NOINK);
      this.seagulls.push(sMesh);
      this.group.add(sMesh);
    }

    // -----------------------------------------------------------------------
    // 6. Terrain: Contoured Tilled Soil Mounds (Potato Ridges) & Hillside
    // -----------------------------------------------------------------------
    // A. Surrounding Grassy Meadow
    const grassMat = getLam("hillGrass", () => ({
      map: hillsideGrassTexture(),
      color: "#528c30",
    }));
    const grassGeo = new THREE.PlaneGeometry(24, 20, 16, 16);
    grassGeo.rotateX(-Math.PI / 2);
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.position.set(0, -0.005, -3.0);
    grass.receiveShadow = true;
    this.group.add(grass);

    // B. Contoured 3D Tilled Soil Patch with Physical Ridge Furrows
    const soilMat = getLam("tilledSoil", () => ({
      map: potatoGardenTexture(),
      color: "#e2c5a8",
    }));
    // High-resolution plane to sculpt physical mounds
    const soilGeo = new THREE.PlaneGeometry(5.4, 4.2, 40, 32);
    soilGeo.rotateX(-Math.PI / 2);
    // Displace vertices into 4 sinusoidal soil ridges running along X
    const posAttr = soilGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const z = posAttr.getZ(i);
      const x = posAttr.getX(i);
      // Sinusoidal furrow waves (crests and valleys)
      const ridgeY = Math.sin((z + 0.3) * 4.8) * 0.055 + Math.cos(x * 1.5) * 0.015;
      posAttr.setY(i, Math.max(0.002, ridgeY + 0.03));
    }
    soilGeo.computeVertexNormals();

    const soilMesh = new THREE.Mesh(soilGeo, soilMat);
    soilMesh.position.set(-0.2, 0.0, 0.15);
    soilMesh.receiveShadow = true;
    soilMesh.castShadow = true;
    this.group.add(soilMesh);

    // C. 3D Pebbles & Small Earth Clods Scattered on Furrows
    const pebbleMat = getLam("pebbleRock", () => ({ color: "#7a7066" }));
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
      this.group.add(pMesh);
    }

    // -----------------------------------------------------------------------
    // 7. Multi-Layered 3D Potato Plants with Green Leaves & Purple Flowers
    // -----------------------------------------------------------------------
    this.buildPotatoPlants();

    // -----------------------------------------------------------------------
    // 8. Wildflowers in the Grassy Meadow (Daisies, Buttercups, Poppies)
    // -----------------------------------------------------------------------
    this.buildWildflowers();

    // -----------------------------------------------------------------------
    // 9. Weathered Cedar Split-Rail Fence
    // -----------------------------------------------------------------------
    const woodMat = getLam("fenceWood", () => ({
      map: cedarWoodTexture(),
      color: "#ecd6c0",
    }));
    for (let x = -4.2; x <= 4.2; x += 1.8) {
      // Upright post
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.075, 1.25, 6),
        woodMat
      );
      post.position.set(x, 0.62, -1.85);
      post.castShadow = true;
      post.receiveShadow = true;
      this.group.add(post);

      // Horizontal rails
      if (x < 4.0) {
        const rail1 = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.08, 0.08),
          woodMat
        );
        rail1.position.set(x + 0.9, 0.92, -1.85);
        rail1.castShadow = true;
        this.group.add(rail1);

        const rail2 = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.08, 0.08),
          woodMat
        );
        rail2.position.set(x + 0.9, 0.46, -1.85);
        rail2.castShadow = true;
        this.group.add(rail2);
      }
    }

    // -----------------------------------------------------------------------
    // 10. Log Cabin with Stone Chimney & Animated Smoke Puffs
    // -----------------------------------------------------------------------
    if (kit.cabin) {
      const cabin = kit.cabin.clone();
      cabin.position.set(-1.55, 0.0, -3.6);
      cabin.scale.set(0.68, 0.68, 0.68);
      cabin.rotation.y = 0.55;
      this.group.add(cabin);
    }

    // Volumetric Chimney Smoke Puffs
    const chimneyGroup = new THREE.Group();
    chimneyGroup.name = "ChimneySmoke";
    chimneyGroup.position.set(-1.42, 2.38, -3.4);
    chimneyGroup.layers.set(NOINK);
    const smokeTex = smokePuffTexture();
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(
        new THREE.PlaneGeometry(0.55, 0.55),
        new THREE.MeshBasicMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      puff.userData = { puffIndex: i };
      puff.layers.set(NOINK);
      this.chimneyPuffs.push(puff);
      chimneyGroup.add(puff);
    }
    this.group.add(chimneyGroup);

    // Crooked scarecrow
    const scGroup = new THREE.Group();
    scGroup.position.set(-2.3, 0, -0.6);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6),
      woodMat
    );
    pole.position.y = 0.95;
    pole.castShadow = true;
    scGroup.add(pole);

    const crossbar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.05, 6),
      woodMat
    );
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.y = 1.45;
    crossbar.castShadow = true;
    scGroup.add(crossbar);

    const scHat = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.22, 8),
      getLam("scHat", () => ({ color: "#d2a855" }))
    );
    scHat.position.set(0.04, 1.98, 0);
    scHat.rotation.z = 0.22;
    scHat.castShadow = true;
    scGroup.add(scHat);
    this.group.add(scGroup);

    // -----------------------------------------------------------------------
    // 11. Sparkling Ocean Bay & Misty Islands
    // -----------------------------------------------------------------------
    const oceanMat = getLam("oceanWater", () => ({ color: "#24608f" }), 1.6);
    const oceanGeo = new THREE.PlaneGeometry(36, 24);
    oceanGeo.rotateX(-Math.PI / 2);
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.set(0, -0.18, -12);
    ocean.receiveShadow = true;
    this.group.add(ocean);

    // Distant green misty islands
    const islandMat = getLam("mistyIsland", () => ({ color: "#3a6032" }), 1.4);
    for (let i = 0; i < 4; i++) {
      const isGeo = new THREE.SphereGeometry(2.0, 10, 8);
      isGeo.scale(2.8, 0.55, 1.6);
      const island = new THREE.Mesh(isGeo, islandMat);
      island.position.set(-10 + i * 6.8, -0.22, -16 - (i % 2) * 3);
      this.group.add(island);
    }

    // -----------------------------------------------------------------------
    // 12. Distant British Warships Anchored in Bay
    // -----------------------------------------------------------------------
    if (kit.ship) {
      // Ship 1: Flagship
      const ship1 = kit.ship.clone();
      ship1.position.set(0.95, -0.15, -11.5);
      ship1.scale.set(0.46, 0.46, 0.46);
      ship1.rotation.y = -0.50;
      ship1.userData = { baseY: -0.15, shipIndex: 0 };
      this.warships.push(ship1);
      this.group.add(ship1);

      // Ship 2: Frigate
      const ship2 = kit.ship.clone();
      ship2.position.set(-0.95, -0.15, -12.8);
      ship2.scale.set(0.40, 0.40, 0.40);
      ship2.rotation.y = 0.60;
      ship2.userData = { baseY: -0.15, shipIndex: 1 };
      this.warships.push(ship2);
      this.group.add(ship2);

      // Ship 3: Sloop
      const ship3 = kit.ship.clone();
      ship3.position.set(0.12, -0.15, -14.2);
      ship3.scale.set(0.35, 0.35, 0.35);
      ship3.rotation.y = -0.30;
      ship3.userData = { baseY: -0.15, shipIndex: 2 };
      this.warships.push(ship3);
      this.group.add(ship3);
    }

    // -----------------------------------------------------------------------
    // 13. Opposing Military Encampments on the Horizon
    // -----------------------------------------------------------------------
    // A. American Soldier Encampment (Left Bluff, Z ≈ -3.3)
    const tentMat = getLam("canvasTent", () => ({
      map: canvasTentTexture(),
      color: "#f5edd8",
    }));
    for (let i = 0; i < 2; i++) {
      const tentGeo = new THREE.ConeGeometry(0.42, 0.62, 4);
      tentGeo.rotateY(Math.PI / 4);
      const tent = new THREE.Mesh(tentGeo, tentMat);
      tent.position.set(-1.25 - i * 0.30, 0.30, -3.3 - i * 0.45);
      tent.castShadow = true;
      tent.receiveShadow = true;
      this.group.add(tent);
    }
    // US Flagpole
    const usPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6),
      woodMat
    );
    usPole.position.set(-0.95, 0.65, -3.2);
    usPole.castShadow = true;
    this.group.add(usPole);
    const usFlag = makeWavingFlag("us", 0.45, 0.28);
    usFlag.position.set(-0.95, 1.20, -3.2);
    this.wavingFlags.push(usFlag);
    this.group.add(usFlag);

    // US Soldiers standing on the left bluff facing right
    this.group.add(this.createSoldier("us_soldier", [-0.82, 0.02, -3.1], 0.2, 0.35));
    this.group.add(this.createSoldier("us_soldier", [-1.10, 0.02, -3.5], 0.1, 0.25));

    // B. British Military Encampment (Right Bluff, Z ≈ -3.8)
    for (let i = 0; i < 2; i++) {
      const tentGeo = new THREE.ConeGeometry(0.42, 0.62, 4);
      tentGeo.rotateY(Math.PI / 4);
      const tent = new THREE.Mesh(tentGeo, tentMat);
      tent.position.set(1.25 + i * 0.30, 0.30, -3.8 - i * 0.45);
      tent.castShadow = true;
      tent.receiveShadow = true;
      this.group.add(tent);
    }
    // UK Flagpole
    const ukPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6),
      woodMat
    );
    ukPole.position.set(0.95, 0.65, -3.7);
    ukPole.castShadow = true;
    this.group.add(ukPole);
    const ukFlag = makeWavingFlag("uk", 0.45, 0.28);
    ukFlag.position.set(0.95, 1.20, -3.7);
    this.wavingFlags.push(ukFlag);
    this.group.add(ukFlag);

    // British Redcoat Soldiers standing on the right bluff facing left
    this.group.add(this.createSoldier("british_soldier", [0.80, 0.02, -3.6], -0.2, -0.35));
    this.group.add(this.createSoldier("british_soldier", [1.08, 0.02, -4.0], -0.1, -0.25));

    // -----------------------------------------------------------------------
    // 14. Volumetric Pig Actor (Center Stage)
    // -----------------------------------------------------------------------
    this.pig = new HookPigActor();
    this.group.add(this.pig.root);
  }

  // -------------------------------------------------------------------------
  // Helper: Build Multi-Layered Potato Plants with Leaves & Purple Flowers
  // -------------------------------------------------------------------------
  private buildPotatoPlants() {
    const leafMat = getLam("potatoLeaf", () => ({
      color: "#387820",
      side: THREE.DoubleSide,
    }));
    const flowerMat = getLam("potatoFlower", () => ({
      color: "#a46edb",
      side: THREE.DoubleSide,
    }));
    const stamenMat = getLam("flowerStamen", () => ({ color: "#ffc818" }));
    const stemMat = getLam("plantStem", () => ({ color: "#2c5c1a" }));

    // Plant 14 dense potato plant clusters along the tilled mounds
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
      plantGrp.userData = { seed: idx * 1.7 };

      // Central stem
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.024, 0.28, 5),
        stemMat
      );
      stem.position.y = 0.14;
      stem.castShadow = true;
      plantGrp.add(stem);

      // Layered compound green leaves (7 leaves per bush)
      for (let l = 0; l < 7; l++) {
        const leafGeo = new THREE.PlaneGeometry(0.14, 0.08);
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const lAngle = (l / 7) * Math.PI * 2 + (idx * 0.4);
        const lRad = 0.11;
        leaf.position.set(
          Math.cos(lAngle) * lRad,
          0.16 + (l % 3) * 0.04,
          Math.sin(lAngle) * lRad
        );
        leaf.rotation.x = Math.PI / 3;
        leaf.rotation.y = lAngle;
        leaf.castShadow = true;
        plantGrp.add(leaf);
      }

      // Purple potato flowers with yellow stamen (2 flowers per plant)
      for (let fl = 0; fl < 2; fl++) {
        const flowerGrp = new THREE.Group();
        flowerGrp.position.set(
          (fl === 0 ? -0.06 : 0.06),
          0.26 + fl * 0.03,
          (fl === 0 ? 0.04 : -0.04)
        );

        // 5-petaled star flower
        for (let p = 0; p < 5; p++) {
          const petal = new THREE.Mesh(
            new THREE.PlaneGeometry(0.035, 0.05),
            flowerMat
          );
          petal.rotation.z = (p / 5) * Math.PI * 2;
          petal.position.y = 0.025;
          flowerGrp.add(petal);
        }

        // Yellow central stamen cone
        const stamen = new THREE.Mesh(
          new THREE.ConeGeometry(0.016, 0.03, 5),
          stamenMat
        );
        stamen.position.z = 0.01;
        stamen.rotation.x = Math.PI / 2;
        flowerGrp.add(stamen);

        plantGrp.add(flowerGrp);
      }

      this.potatoPlants.push(plantGrp);
      this.group.add(plantGrp);
    }
  }

  // -------------------------------------------------------------------------
  // Helper: Build Colorful Wildflowers in the Grassy Meadow
  // -------------------------------------------------------------------------
  private buildWildflowers() {
    const daisyMat = getLam("daisyPetal", () => ({ color: "#ffffff" }));
    const buttercupMat = getLam("buttercupPetal", () => ({ color: "#ffdb24" }));
    const poppyMat = getLam("poppyPetal", () => ({ color: "#e83428" }));
    const centerMat = getLam("flowerCenter", () => ({ color: "#ffaa00" }));

    const flowerCoords: [number, number, "daisy" | "buttercup" | "poppy"][] = [
      [-3.0, 0.4, "daisy"],
      [-2.8, -0.4, "buttercup"],
      [-3.4, -1.2, "poppy"],
      [-2.6, 1.2, "daisy"],
      [-1.5, 1.4, "buttercup"],
      [2.4, 0.8, "poppy"],
      [2.9, 0.2, "daisy"],
      [3.2, -0.6, "buttercup"],
      [2.6, 1.4, "daisy"],
      [1.8, 1.5, "poppy"],
      [-0.8, 1.5, "buttercup"],
      [0.8, 1.5, "daisy"],
      [-3.2, -2.4, "buttercup"],
      [3.0, -2.2, "poppy"],
    ];

    for (let i = 0; i < flowerCoords.length; i++) {
      const [fx, fz, type] = flowerCoords[i];
      const flGrp = new THREE.Group();
      flGrp.position.set(fx, 0.05, fz);

      const petalMat =
        type === "daisy"
          ? daisyMat
          : type === "buttercup"
          ? buttercupMat
          : poppyMat;

      // Petal disc
      const petals = new THREE.Mesh(
        new THREE.CircleGeometry(0.045, 6),
        petalMat
      );
      petals.rotation.x = -Math.PI / 2;
      flGrp.add(petals);

      // Yellow center
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 6, 4),
        centerMat
      );
      center.position.y = 0.01;
      flGrp.add(center);

      this.group.add(flGrp);
    }
  }

  // -------------------------------------------------------------------------
  // Helper: Create 2.5D Animated Soldiers for the Military Encampments
  // -------------------------------------------------------------------------
  private createSoldier(
    type: "us_soldier" | "british_soldier",
    pos: [number, number, number],
    rotY = 0,
    facing = 0.2
  ): THREE.Group {
    const root = new THREE.Group();
    root.name = `Actor_${type}_${this.soldiers.length}`;
    root.position.set(...pos);
    root.rotation.y = rotY;
    root.layers.set(NOINK);

    // Smooth feathered radial contact shadow
    const shadowGeo = new THREE.PlaneGeometry(0.85, 0.48);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.005;
    shadow.layers.set(NOINK);
    root.add(shadow);

    // Character billboard card
    const cardGeo = new THREE.PlaneGeometry(0.92, 1.38);
    cardGeo.translate(0, 0.69, 0); // pivot at base
    const tex = getCharacterTexture({
      character: type,
      expression: "focused",
      prop: "rifle",
      facing,
    });
    const cardMat = cardShade(
      new THREE.MeshLambertMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.05,
        side: THREE.DoubleSide,
      })
    );
    const card = new THREE.Mesh(cardGeo, cardMat);
    card.position.y = -0.15;
    card.layers.set(NOINK);
    root.add(card);

    this.soldiers.push({ root, card, id: type });
    return root;
  }

  // -------------------------------------------------------------------------
  // Master Deterministic Update Loop
  // -------------------------------------------------------------------------
  public update(frame: number, camera: THREE.PerspectiveCamera) {
    const camState = getHookCameraAt(frame);
    camera.position.copy(camState.pos);
    camera.lookAt(camState.target);
    camera.fov = camState.fov;
    camera.updateProjectionMatrix();

    // 0. Sync Two-Tone Lighting Uniforms & Lifted Lavender Shadow Floor (STYLE.md 298° target)
    TONE.uLitCol.value.set(2.1, 1.95, 1.7);
    TONE.uShadeCol.value.set(0.75, 0.65, 0.88);
    TONE.uShadeLift.value.set(0.37, 0.22, 0.38);
    TONE.uLambert.value = 0.38;
    TONE.uSideK.value = 0.85;
    TONE.uTerm.value = 0.22;

    // 1. Update Volumetric Pig Character
    this.pig.update(frame);

    // 2. Micro-motion wind sway on Potato Plants
    for (const p of this.potatoPlants) {
      const seed = p.userData.seed || 0;
      p.rotation.z = Math.sin((frame / 30) * 2.2 + seed) * 0.035;
      p.rotation.x = Math.cos((frame / 30) * 1.8 + seed) * 0.025;
    }

    // 3. Waving Military Flags (sinusoidal vertex ripple)
    for (const flag of this.wavingFlags) {
      const geo = flag.geometry as THREE.PlaneGeometry;
      const pos = geo.attributes.position;
      const width = flag.userData.flagWidth || 0.48;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) / width;
        const wave = Math.sin((frame * 0.32) + u * 6.0) * 0.035 * u;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    // 4. Chimney Smoke Puffs Rising & Drifting
    for (const puff of this.chimneyPuffs) {
      const idx = puff.userData.puffIndex || 0;
      // Cycle every 40 frames
      const cycle = ((frame + idx * 8) % 48) / 48;
      const py = cycle * 1.1;
      const px = Math.sin(cycle * Math.PI) * 0.35 + cycle * 0.25;
      const sc = 0.35 + cycle * 0.75;
      puff.position.set(px, py, 0);
      puff.scale.set(sc, sc, 1);
      const mat = puff.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.55;
    }

    // 5. Drifting Clouds Across Horizon
    for (const c of this.clouds) {
      const speed = c.userData.speed || 0.01;
      const baseX = c.userData.baseX || 0;
      c.position.x = baseX + ((frame * speed * 2.5) % 24) - 4;
    }

    // 6. Seagulls Gliding & Wing Flap Animation
    const flapPhase = Math.floor((frame % 16) / 4);
    for (const s of this.seagulls) {
      (s.material as THREE.MeshBasicMaterial).map = this.seagullTextures[flapPhase];
      // Slow gliding motion across the bay
      const baseX = s.userData.baseX || 0;
      const baseY = s.userData.baseY || 2.8;
      s.position.x = baseX + Math.sin(frame * 0.02 + s.userData.index) * 0.45;
      s.position.y = baseY + Math.cos(frame * 0.03 + s.userData.index) * 0.08;
    }

    // 7. Warships Gentle Wave Bobbing & Rocking
    for (let i = 0; i < this.warships.length; i++) {
      const ship = this.warships[i];
      const baseY = ship.userData.baseY ?? -0.15;
      ship.position.y = baseY + Math.sin(frame * 0.09 + i * 1.5) * 0.025;
      ship.rotation.z = Math.sin(frame * 0.07 + i * 1.2) * 0.015;
      ship.rotation.x = Math.cos(frame * 0.06 + i * 0.8) * 0.012;
    }

    // 8. Soldiers Living Micro-Motion (breathing squash & stretch)
    for (let i = 0; i < this.soldiers.length; i++) {
      const s = this.soldiers[i];
      const breath = Math.sin((frame / 30) * Math.PI * 1.5 + i * 1.1) * 0.012;
      s.card.scale.set(1.0 - breath * 0.3, 1.0 + breath, 1.0);
    }
  }
}
