// Master 3D World for "The Great Stink of 1858"
// Orchestrates 3D sets, CC0 GLB Victorian models, two-tone lighting rig,
// sky dome, camera motion, drifting stink vapor particles, and 2.5D cast.

import * as THREE from "three";
import { buildStinkEnvironment } from "./build";
import { LIGHTS } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { camAt, getShot, ShotDef } from "./story";
import { CastStage } from "./cast";
import { loadModel } from "../../helpers/modelLoader";

export type Kit = Record<string, THREE.Group>;

let kitPromise: Promise<Kit> | null = null;
export const loadKit = (): Promise<Kit> => {
  if (!kitPromise) {
    kitPromise = (async () => {
      const kit: Kit = {};
      try {
        const [
          barrel,
          bags,
          bench_wood,
          cart_wood,
          water_well,
          barge_boat,
          candelabrum,
          stone_column,
          house_1,
          house_2,
          streetlight,
          building_large,
        ] = await Promise.all([
          loadModel("Barrel.glb", { targetHeight: 1.0 }),
          loadModel("Bags.glb", { targetHeight: 0.8 }),
          loadModel("Bench_1.glb", { targetHeight: 0.9 }),
          loadModel("Cart.glb", { targetHeight: 1.2 }),
          loadModel("Well.glb", { targetHeight: 1.8 }),
          loadModel("Boat.glb", { targetHeight: 2.5 }),
          loadModel("Candelabrum_tall.glb", { targetHeight: 2.2 }),
          loadModel("Column.glb", { targetHeight: 4.5 }),
          loadModel("House1.glb", { targetHeight: 4.5 }),
          loadModel("House2.glb", { targetHeight: 4.2 }),
          loadModel("Streetlight_Single.glb", { targetHeight: 3.2 }),
          loadModel("Building1_Large.glb", { targetHeight: 7.5 }),
        ]);

        // Apply twoTone shaders with lifted shadows to all loaded GLBs
        [
          barrel,
          bags,
          bench_wood,
          cart_wood,
          water_well,
          barge_boat,
          candelabrum,
          stone_column,
          house_1,
          house_2,
          streetlight,
          building_large,
        ].forEach((grp) => {
          if (!grp) return;
          grp.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              if (mesh.material) {
                const convert = (orig: THREE.Material) => {
                  const std = orig as THREE.MeshStandardMaterial;
                  let color = std.color ? std.color.clone() : new THREE.Color(0xffffff);
                  return twoTone(
                    new THREE.MeshLambertMaterial({
                      color,
                      map: std.map ?? null,
                      transparent: orig.transparent,
                      opacity: orig.opacity,
                      alphaTest: orig.alphaTest,
                    }),
                    1.8
                  );
                };
                if (Array.isArray(mesh.material)) {
                  mesh.material = mesh.material.map(convert);
                } else {
                  mesh.material = convert(mesh.material);
                }
              }
            }
          });
        });

        kit.barrel = barrel;
        kit.bags = bags;
        kit.bench_wood = bench_wood;
        kit.cart_wood = cart_wood;
        kit.water_well = water_well;
        kit.barge_boat = barge_boat;
        kit.candelabrum = candelabrum;
        kit.stone_column = stone_column;
        kit.house_1 = house_1;
        kit.house_2 = house_2;
        kit.streetlight = streetlight;
        kit.building_large = building_large;
      } catch (e) {
        console.warn("Model load warning in stink world:", e);
      }
      return kit;
    })();
  }
  return kitPromise;
};

export class World {
  group = new THREE.Group();
  cast = new CastStage();

  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#cfd68f", 30, 260);

  // Stink Vapor Drift Particles
  private stinkParticles: THREE.Points;

  constructor(kit: Kit) {
    const root = this.group;

    // 1. Procedural Sky Dome
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color("#6e8048") },
        bottomColor: { value: new THREE.Color("#d4db88") },
        offset: { value: 33 },
        exponent: { value: 0.6 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), this.skyMat);
    this.sky.layers.set(NOINK);
    root.add(this.sky);

    // 2. Dynamic Lighting Rig
    this.hemi = new THREE.HemisphereLight("#d8e0a8", "#736b4e", 0.6);
    this.sun = new THREE.DirectionalLight("#ffdf85", 3.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 120;
    const d = 25;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0003;
    root.add(this.hemi);
    root.add(this.sun);
    root.add(this.sun.target);

    // 3. Stink Vapor Smoke Particles (drifting green puffs)
    const pCount = 120;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3 + 0] = (Math.random() - 0.5) * 30;
      pPos[i * 3 + 1] = Math.random() * 8 + 0.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 30 - 20;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: "#a6e372",
      size: 1.2,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    this.stinkParticles = new THREE.Points(pGeo, pMat);
    this.stinkParticles.layers.set(NOINK);
    root.add(this.stinkParticles);

    // 4. Build 3D sets
    const env = buildStinkEnvironment(kit);
    root.add(env);

    // 5. Cast stage
    root.add(this.cast.root);
  }

  update(frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = camAt(frame);
    const shot = getShot(frame);
    const L = LIGHTS[shot.preset];

    // Camera transform
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
    cam.lookAt(c.target[0], c.target[1], c.target[2]);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();

    // Move Sky Dome with Camera
    this.sky.position.copy(cam.position);

    // Update Lighting Rig
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;

    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;

    // Sun direction relative to camera / scene center
    const focus = new THREE.Vector3(c.target[0], c.target[1], c.target[2]);
    const sunAzRad = THREE.MathUtils.degToRad(L.az);
    const sunElRad = THREE.MathUtils.degToRad(L.el);
    const sunDir = new THREE.Vector3(
      Math.sin(sunAzRad) * Math.cos(sunElRad),
      Math.sin(sunElRad),
      Math.cos(sunAzRad) * Math.cos(sunElRad)
    );
    this.sun.position.copy(focus).addScaledVector(sunDir, 45);
    this.sun.target.position.copy(focus);

    // Update Two-Tone Uniforms
    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    // Update Sky Shader Colors
    this.skyMat.uniforms.topColor.value.set(L.top);
    this.skyMat.uniforms.bottomColor.value.set(L.hor);

    // Update Fog
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog;

    // Animate Stink Vapor Particles
    const posAttr = this.stinkParticles.geometry.attributes.position as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const isStinkScene = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"].includes(shot.id);
    this.stinkParticles.visible = isStinkScene;
    if (isStinkScene) {
      for (let i = 0; i < posArr.length; i += 3) {
        posArr[i + 1] += 0.03; // Drift upwards
        posArr[i + 0] += Math.sin(frame * 0.05 + i) * 0.015; // Wavy drift
        if (posArr[i + 1] > 9.0) {
          posArr[i + 1] = 0.5;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Update Cast Stage Actors
    this.cast.update(frame, [cam.position.x, cam.position.y, cam.position.z]);
  }
}
