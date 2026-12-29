// Master 3D World for The Pig War of 1859 🥔🐖⚔️
// Orchestrates 3D sets, dynamic lighting rig, sky dome, camera motion, and 2.5D cast.

import * as THREE from "three";
import {
  Kit,
  makePotatoGardenSet,
  makeDioramaMapRoomSet,
  makeHarborBaySet,
  makeGraveSet,
  makeAdmiralCabinSet,
  makePeaceCampSet,
  makeShipDeckSet,
  makeImperialCourtSet,
} from "./build";
import { LIGHTS } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "../../post";
import { SHOTS, cameraAt, shotFor } from "./story";
import { Cast } from "./cast";
import { loadModel } from "../../helpers/modelLoader";
import { cloudHD, CLOUD_DAY, seagullFlapTexture } from "./paint";

let kitPromise: Promise<Kit> | null = null;
export const loadKit = (): Promise<Kit> => {
  if (!kitPromise) {
    kitPromise = (async () => {
      const kit: Kit = {};
      try {
        const [ship, cabin, barn, table, chair, bookshelf] = await Promise.all([
          loadModel("Sail_ship.glb", { targetHeight: 3.8 }),
          loadModel("House1.glb", { targetHeight: 3.5 }),
          loadModel("House2.glb", { targetHeight: 3.2 }),
          loadModel("Table_RoundSmall.glb", { targetHeight: 0.8 }),
          loadModel("Chair_1.glb", { targetHeight: 0.85 }),
          loadModel("Bookshelf.glb", { targetHeight: 1.8 }),
        ]);

        // Lift shadows on GLB models using twoTone shader (liftK = 2.0)
        [ship, cabin, barn, table, chair, bookshelf].forEach((grp) => {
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
                  if (color.r < 0.15 && color.g < 0.12) {
                    color = new THREE.Color("#8a5432"); // warm mahogany wood
                  }
                  return twoTone(
                    new THREE.MeshLambertMaterial({
                      color,
                      map: std.map ?? null,
                      transparent: orig.transparent,
                      opacity: orig.opacity,
                      alphaTest: orig.alphaTest,
                    }),
                    2.0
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

        kit.ship = ship;
        kit.cabin = cabin;
        kit.barn = barn;
        kit.table = table;
        kit.chair = chair;
        kit.bookshelf = bookshelf;
      } catch (e) {
        console.warn("Model load warning:", e);
      }
      return kit;
    })();
  }
  return kitPromise;
};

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

    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 1024);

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

export class World {
  public group = new THREE.Group();
  public cast: Cast;

  // Lighting rig
  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private skyMesh: THREE.Mesh;
  private godRayGroup: THREE.Group;

  // Living World: Drifting Clouds & Flapping Birds
  private cloudGroup: THREE.Group;
  private clouds: THREE.Mesh[] = [];
  private seagullGroup: THREE.Group;
  private seagulls: THREE.Mesh[] = [];
  private seagullTextures: THREE.CanvasTexture[];

  // 3D Sets
  private sets: Record<string, THREE.Group> = {};

  constructor(kit: Kit) {
    this.group.name = "PigWarWorld";

    // 1. Sky Dome Sphere with Vibrant Daylight Gradient Shader
    const skyGeo = new THREE.SphereGeometry(75, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        topCol: { value: new THREE.Color("#1e70d6") }, // Vibrant rich blue daylight
        midCol: { value: new THREE.Color("#6ba8e8") },
        horCol: { value: new THREE.Color("#e4f1fc") }, // Soft horizon daylight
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
      fog: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.renderOrder = -1;
    this.skyMesh.frustumCulled = false;
    this.skyMesh.layers.set(NOINK);
    this.group.add(this.skyMesh);

    // 2. Procedural Drifting Clouds Group (drifting across sky dome)
    this.cloudGroup = new THREE.Group();
    this.cloudGroup.name = "SkyClouds";
    this.cloudGroup.layers.set(NOINK);

    const cloudCount = 6;
    for (let i = 0; i < cloudCount; i++) {
      const distZ = -22 - (i % 3) * 5;
      const w = 14 + (i % 3) * 4;
      const h = w * 0.52;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: cloudHD(i, CLOUD_DAY),
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
          fog: false,
        })
      );
      const baseX = -10 + i * 4.2;
      const baseY = 4.2 + (i % 3) * 1.6;
      const baseZ = distZ;
      mesh.position.set(baseX, baseY, baseZ);
      mesh.scale.set(w, h, 1);
      mesh.userData = {
        baseX,
        baseY,
        baseZ,
        speedMult: 0.65 + (i % 3) * 0.25,
      };
      mesh.layers.set(NOINK);
      this.clouds.push(mesh);
      this.cloudGroup.add(mesh);
    }
    this.group.add(this.cloudGroup);

    // 3. Volumetric Sunbeams / God Rays
    this.godRayGroup = new THREE.Group();
    this.godRayGroup.name = "GodRays";
    this.godRayGroup.layers.set(NOINK);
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
      this.godRayGroup.add(ray);
    }
    this.group.add(this.godRayGroup);

    // 4. Flapping Seagull Flock Sprites (S1, S3, S7, S8, S16, S20)
    this.seagullGroup = new THREE.Group();
    this.seagullGroup.name = "Seagulls";
    this.seagullGroup.layers.set(NOINK);
    this.seagullTextures = [0, 1, 2, 3].map((p) => seagullFlapTexture(p));

    const seagullCount = 3;
    for (let i = 0; i < seagullCount; i++) {
      const sMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.42),
        new THREE.MeshBasicMaterial({
          map: this.seagullTextures[0],
          transparent: true,
          depthWrite: false,
          fog: false,
        })
      );
      sMesh.userData = { index: i };
      sMesh.layers.set(NOINK);
      this.seagulls.push(sMesh);
      this.seagullGroup.add(sMesh);
    }
    this.group.add(this.seagullGroup);

    // 5. Sun Directional Light (The shadow caster)
    this.sunLight = new THREE.DirectionalLight(0xffeedd, 5.0);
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

    // 6. Sharp Cyan/Sky Rim Light (Universal Visual Rule 8: silhouette separation pop)
    this.rimLight = new THREE.DirectionalLight(0x70d8ff, 4.2);
    this.group.add(this.rimLight);
    this.group.add(this.rimLight.target);

    // 7. Hemisphere Ambient Fill Light
    this.hemiLight = new THREE.HemisphereLight(0xffeedd, 0x332244, 1.8);
    this.group.add(this.hemiLight);

    // 8. Instantiate 3D Sets
    this.sets.potato = makePotatoGardenSet(kit);
    this.sets.diorama = makeDioramaMapRoomSet();
    this.sets.harbor3 = makeHarborBaySet(kit, 3);
    this.sets.harbor5 = makeHarborBaySet(kit, 5);
    this.sets.grave = makeGraveSet();
    this.sets.admiral = makeAdmiralCabinSet(kit);
    this.sets.peace = makePeaceCampSet();
    this.sets.shipDeck = makeShipDeckSet(kit);
    this.sets.imperial = makeImperialCourtSet(kit);

    for (const s of Object.values(this.sets)) {
      this.group.add(s);
    }

    // 9. Instantiate Cast (on NOINK layer)
    this.cast = new Cast();
    this.cast.group.layers.set(NOINK);
    this.cast.group.traverse((c) => c.layers.set(NOINK));
    this.group.add(this.cast.group);
  }

  /** Update world, camera, active set, lights, and cast for current frame */
  public update(frame: number, camera: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const shot = shotFor(frame);
    const light = LIGHTS[shot.light];

    // 1. Update Camera Path
    const cam = cameraAt(frame);
    camera.position.copy(cam.pos);
    camera.lookAt(cam.target);
    if (cam.fov && camera.fov !== cam.fov) {
      camera.fov = cam.fov;
      camera.updateProjectionMatrix();
    }

    // 2. Update Lighting Rig
    const az = (light.az * Math.PI) / 180;
    const el = (light.el * Math.PI) / 180;
    const dist = 12.0;
    const sunX = Math.sin(az) * Math.cos(el) * dist;
    const sunY = Math.sin(el) * dist;
    const sunZ = Math.cos(az) * Math.cos(el) * dist;

    this.sunLight.position.set(sunX + cam.target.x, sunY, sunZ + cam.target.z);
    this.sunLight.target.position.copy(cam.target);
    this.sunLight.color.set(light.sunCol);
    this.sunLight.intensity = light.sunI;

    // Sharp cyan rim light popping character and foliage contours
    this.rimLight.position.set(-sunX * 0.7 + cam.target.x, sunY * 0.5, -sunZ * 0.7 + cam.target.z);
    this.rimLight.target.position.copy(cam.target);
    this.rimLight.intensity = shot.light === "night_blue" ? 2.5 : 4.2;

    this.hemiLight.color.set(light.sky);
    this.hemiLight.groundColor.set(light.ground);
    this.hemiLight.intensity = light.hemiI;

    // Fog
    if (!scene.fog) {
      scene.fog = new THREE.Fog(light.fog, light.fogNear, light.fogFar);
    } else {
      (scene.fog as THREE.Fog).color.set(light.fog);
      (scene.fog as THREE.Fog).near = light.fogNear;
      (scene.fog as THREE.Fog).far = light.fogFar;
    }

    // Sky Dome Center & Dynamic Color Gradient
    this.skyMesh.position.copy(cam.pos);
    const skyShaderMat = this.skyMesh.material as THREE.ShaderMaterial;
    if (shot.light === "night_blue") {
      skyShaderMat.uniforms.topCol.value.set("#060a16");
      skyShaderMat.uniforms.midCol.value.set("#101830");
      skyShaderMat.uniforms.horCol.value.set("#141e3a");
    } else if (shot.light === "warm_sunset") {
      skyShaderMat.uniforms.topCol.value.set("#c85a32");
      skyShaderMat.uniforms.midCol.value.set("#f09248");
      skyShaderMat.uniforms.horCol.value.set("#fed89a");
    } else if (shot.light === "misty_dawn") {
      skyShaderMat.uniforms.topCol.value.set("#6b88b4");
      skyShaderMat.uniforms.midCol.value.set("#9cb2cf");
      skyShaderMat.uniforms.horCol.value.set("#dce4f0");
    } else if (shot.light === "warm_gold" || shot.light === "amber_escalation" || shot.light === "timelapse") {
      skyShaderMat.uniforms.topCol.value.set("#2e78d2");
      skyShaderMat.uniforms.midCol.value.set("#78b2ea");
      skyShaderMat.uniforms.horCol.value.set("#fff2da");
    } else {
      // Vibrant blue daylight gradient for bright, cheerful storybook daylight
      skyShaderMat.uniforms.topCol.value.set("#2274d4");
      skyShaderMat.uniforms.midCol.value.set("#70ace8");
      skyShaderMat.uniforms.horCol.value.set("#e8f4fc");
    }

    // 3. Update Two-Tone Shader Uniforms
    TONE.uLitCol.value.set(...light.lit);
    TONE.uShadeCol.value.set(...light.shade);
    TONE.uShadeLift.value.set(...light.lift);
    TONE.uLambert.value = light.lambert;
    TONE.uSideK.value = light.sideK;
    TONE.uTerm.value = light.term;

    CHAR.uCharTint.value.set(...light.charTint);
    CHAR.uCharShade.value = light.charShade;
    CHAR.uGrad.value = light.charGrad;
    CHAR.uBodyGrad.value = light.bodyGrad;
    CHAR.uSideTint.value.set(...light.sideTint);

    // 4. Toggle Active Set
    const activeSetName = this.getActiveSetForShot(shot.id);
    for (const [name, setObj] of Object.entries(this.sets)) {
      setObj.visible = name === activeSetName;
    }

    // 5. Living World Details: Clouds & Birds
    const isOutdoor = activeSetName !== "diorama" && activeSetName !== "admiral";
    this.cloudGroup.visible = isOutdoor;
    this.godRayGroup.visible = isOutdoor && (shot.light === "warm_gold" || shot.light === "warm_day" || shot.light === "warm_sunset");
    if (isOutdoor) {
      const time = frame / 30;
      for (const c of this.clouds) {
        const { baseX, baseY, baseZ, speedMult } = c.userData;
        // Drifts smoothly across x across 36-unit span
        const drift = ((baseX + time * 0.55 * speedMult + 18) % 36) - 18;
        c.position.set(drift, baseY, baseZ);
        c.quaternion.copy(camera.quaternion);
      }
    }

    // Flapping Seagulls: gliding across sky in coastal and farm outdoor scenes (S1, S3, S7, S8, S16, S20)
    const showSeagulls = [1, 3, 7, 8, 16, 20].includes(shot.id);
    this.seagullGroup.visible = showSeagulls;
    if (showSeagulls) {
      const span = 7.0;
      for (let i = 0; i < this.seagulls.length; i++) {
        const s = this.seagulls[i];
        // Flight trajectory across visible upper sky
        const progress = ((frame * 0.045 + i * 1.5) % span) - (span / 2);
        const y = 2.25 + Math.sin(frame * 0.06 + i * 1.2) * 0.18 + (i === 0 ? 0.12 : -0.08);
        const z = -4.5 - (i === 0 ? 0 : 0.45);
        s.position.set(progress, y, z);
        s.quaternion.copy(camera.quaternion);

        // 4-frame flapping wing animation cycle
        const flapPhase = Math.floor(((frame + i * 4) % 16) / 4);
        (s.material as THREE.MeshBasicMaterial).map = this.seagullTextures[flapPhase];
      }
    }

    // 6. Dynamic Set Physics (Warships bobbing, Waving flags, Chimney & Muzzle smoke)
    const activeSet = this.sets[activeSetName];
    if (activeSet) {
      activeSet.traverse((obj) => {
        // Warships gentle wave bobbing
        if (obj.userData.isWarship) {
          const s = obj.userData.shipIndex ?? 0;
          obj.position.y = (obj.userData.baseY ?? -0.2) + Math.sin(frame * 0.1 + s * 1.5) * 0.05;
          obj.rotation.z = Math.sin(frame * 0.08 + s * 1.2) * 0.025;
          obj.rotation.x = Math.cos(frame * 0.07 + s * 0.8) * 0.015;
        }

        // Waving flags (undulate vertices in wind)
        if (obj.userData.isWavingFlag && (obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          const posAttr = mesh.geometry.attributes.position;
          if (posAttr) {
            for (let v = 0; v < posAttr.count; v++) {
              const vx = posAttr.getX(v);
              // Wave amplitude grows away from flagpole
              const wave = Math.sin(frame * 0.22 + vx * 7.0) * (vx * 0.14);
              posAttr.setZ(v, wave);
            }
            posAttr.needsUpdate = true;
          }
        }

        // Cabin chimney smoke puffs
        if (obj.userData.isChimneySmoke) {
          const cycle = 75; // 2.5s cycle per puff
          for (let i = 0; i < obj.children.length; i++) {
            const puff = obj.children[i] as THREE.Mesh;
            const pIdx = puff.userData.puffIndex ?? i;
            const prog = ((frame * 0.75 + pIdx * (cycle / 6)) % cycle) / cycle;
            puff.position.set(
              prog * 0.6 + Math.sin(prog * Math.PI * 2) * 0.08,
              prog * 1.6,
              0
            );
            const sz = 0.25 + prog * 0.65;
            puff.scale.set(sz, sz, 1);
            (puff.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.55;
            puff.quaternion.copy(camera.quaternion);
          }
        }

        // S4 Emptier potato rows as days pass (frames 570 to 630: "Again. And again.")
        if (obj.userData.isPotatoPlant) {
          if (shot.id === 4) {
            const prog = Math.max(0, Math.min(1, (frame - 570) / (630 - 570)));
            const keep = Math.floor(14 * (1.0 - prog * 0.75));
            obj.visible = (obj.userData.plantIndex ?? 0) < keep;
          } else {
            obj.visible = true;
          }
        }

        // S5 Coffee Mug Drop & Shatter on Porch (drop frame 630-648, shatter frame 648)
        if (obj.userData.isCoffeeMug) {
          const isS5 = shot.id === 5;
          obj.visible = isS5;
          if (isS5) {
            const body = obj.getObjectByName("MugBody") as THREE.Mesh;
            const handle = obj.getObjectByName("MugHandle") as THREE.Mesh;
            const shards = obj.getObjectByName("MugShards") as THREE.Group;

            if (frame < 648) {
              const dropProg = Math.max(0, Math.min(1, (frame - 630) / (648 - 630)));
              const fallY = 0.95 - 0.90 * (dropProg * dropProg);
              obj.position.set(-0.25, fallY, 0.25);
              obj.rotation.set(dropProg * 1.8, dropProg * 0.8, dropProg * 0.5);
              if (body) body.visible = true;
              if (handle) handle.visible = true;
              if (shards) shards.visible = false;
            } else {
              if (body) body.visible = false;
              if (handle) handle.visible = false;
              if (shards) {
                shards.visible = true;
                const shatterProg = Math.max(0, Math.min(1, (frame - 648) / 15));
                for (let s = 0; s < shards.children.length; s++) {
                  const sh = shards.children[s] as THREE.Mesh;
                  const ang = (s / 6) * Math.PI * 2;
                  const dist = 0.05 + shatterProg * 0.22;
                  sh.position.set(Math.cos(ang) * dist, 0.02, Math.sin(ang) * dist);
                  sh.rotation.set(s * 0.8, shatterProg * 2.0, s * 0.4);
                }
              }
            }
          }
        }

        // S5 Rifle muzzle smoke and gunshot flash (frame 702 to 727, flash 702-706)
        if (obj.userData.isMuzzleSmoke) {
          const isS5 = shot.id === 5;
          const isGunshot = frame >= 702 && frame <= 727;
          obj.visible = isS5 && isGunshot;

          if (obj.visible) {
            const shotProg = (frame - 702) / 25; // 0 to 1
            const flash = obj.getObjectByName("MuzzleFlash") as THREE.Mesh;
            if (flash) {
              if (frame <= 706) {
                flash.visible = true;
                const fProg = (frame - 702) / 4;
                const fs = 0.55 * (1 - fProg * 0.4);
                flash.scale.set(fs, fs, 1);
                (flash.material as THREE.MeshBasicMaterial).opacity = 1 - fProg;
                flash.quaternion.copy(camera.quaternion);
              } else {
                flash.visible = false;
              }
            }

            // Expanding smoke puffs
            for (let i = 0; i < 4; i++) {
              const p = obj.getObjectByName(`MuzzlePuff_${i}`) as THREE.Mesh;
              if (p) {
                const delay = i * 0.08;
                const localProg = Math.max(0, Math.min(1, (shotProg - delay) / (1 - delay)));
                p.position.set(
                  localProg * (0.32 + i * 0.08),
                  localProg * (0.42 + i * 0.10),
                  0
                );
                const ps = 0.2 + localProg * 0.65;
                p.scale.set(ps, ps, 1);
                (p.material as THREE.MeshBasicMaterial).opacity = (1 - localProg) * 0.65;
                p.quaternion.copy(camera.quaternion);
              }
            }
          }
        }

        // S16 Ocean Ship Deck rocking with swell
        if (obj.userData.isShipDeck) {
          const isS16 = shot.id === 16;
          if (isS16) {
            const time = frame / 30;
            obj.rotation.z = Math.sin(time * 2.5) * 0.08;
            obj.rotation.x = Math.cos(time * 2.0) * 0.06;
            obj.position.y = -0.2 + Math.sin(time * 2.2) * 0.08;
          }
        }

        // S17 Flying Calendar Pages fluttering across peace camps
        if (obj.userData.isCalendarPages) {
          const isS17 = shot.id === 17;
          obj.visible = isS17;
          if (isS17) {
            const time = frame / 30;
            for (let i = 0; i < obj.children.length; i++) {
              const p = obj.children[i] as THREE.Group;
              const idx = p.userData.pageIndex ?? i;
              const cycle = 6.0;
              const prog = ((time * 0.45 + idx * 0.6) % cycle) / cycle;
              const px = -3.2 + prog * 6.4;
              const py = 0.8 + Math.sin(prog * Math.PI * 3 + idx) * 0.35 + (idx % 3) * 0.12;
              const pz = -0.5 + Math.cos(prog * Math.PI * 2 + idx * 1.5) * 0.4;
              p.position.set(px, py, pz);
              p.rotation.set(
                Math.sin(time * 2.0 + idx) * 0.3,
                time * 1.5 + idx * 0.7,
                Math.cos(time * 2.2 + idx) * 0.3
              );
            }
          }
        }
      });
    }

    // 7. Update Cast Billboard Actors
    this.cast.update(frame, camera);
  }

  private getActiveSetForShot(shotId: number): string {
    switch (shotId) {
      case 1:
      case 3:
      case 4:
      case 5:
      case 20:
        return "potato";

      case 2:
      case 15:
        return "diorama";

      case 6:
        return "grave";

      case 7:
      case 8:
      case 9:
        return "harbor3";

      case 10:
      case 11:
      case 12:
        return "harbor5";

      case 13:
      case 14:
        return "admiral";

      case 16:
        return "shipDeck";

      case 17:
        return "peace";

      case 18:
      case 19:
        return "imperial";

      default:
        return "potato";
    }
  }
}
