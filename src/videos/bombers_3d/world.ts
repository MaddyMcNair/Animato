// Master 3D World for "Survivorship Bias: The Bomber Armor Mystery" ✈️🛡️
import * as THREE from "three";
import {
  WorldKit,
  loadKit,
  buildHangarEnv,
  buildAirfieldEnv,
  buildWarRoomEnv,
  buildHospitalEnv,
  buildChalkboardEnv,
  buildSeabedEnv,
  buildOceanDisasterEnv,
} from "./build";
import { applyLights } from "./lights";
import { CastStage } from "./cast";
import { getCameraFrame, getShot } from "./story";

export type { WorldKit };
export { loadKit };

export class Bombers3DWorld {
  scene = new THREE.Scene();
  castStage = new CastStage();
  dirLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  pointLight: THREE.PointLight;

  private envGroups: Map<string, THREE.Group> = new Map();
  private currentEnvKey: string | null = null;
  private kit: WorldKit | null = null;

  constructor() {
    // 1. Directional Sun Light
    this.dirLight = new THREE.DirectionalLight(0xffffff, 5.0);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.scene.add(this.dirLight);

    // 2. Hemisphere Sky / Ground Light
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
    this.scene.add(this.hemiLight);

    // 3. Local Accent / Torch / Pendant Point Light
    this.pointLight = new THREE.PointLight(0xffaa44, 2.0, 15);
    this.scene.add(this.pointLight);

    // 4. Character Cast Stage
    this.scene.add(this.castStage.root);
  }

  initEnvironments(kit: WorldKit) {
    this.kit = kit;
    this.envGroups.set("hangar", buildHangarEnv(kit));
    this.envGroups.set("airfield", buildAirfieldEnv(kit));
    this.envGroups.set("warroom", buildWarRoomEnv(kit));
    this.envGroups.set("hospital", buildHospitalEnv(kit));
    this.envGroups.set("chalkboard", buildChalkboardEnv(kit));
    this.envGroups.set("seabed", buildSeabedEnv(kit));
    this.envGroups.set("ocean", buildOceanDisasterEnv(kit));
  }

  private switchEnvironment(envKey: string) {
    if (this.currentEnvKey === envKey) return;

    if (this.currentEnvKey && this.envGroups.has(this.currentEnvKey)) {
      this.scene.remove(this.envGroups.get(this.currentEnvKey)!);
    }

    if (this.envGroups.has(envKey)) {
      this.scene.add(this.envGroups.get(envKey)!);
      this.currentEnvKey = envKey;
    }
  }

  update(frame: number, camera: THREE.PerspectiveCamera) {
    const cam = getCameraFrame(frame);
    const shot = getShot(frame);

    // Update Camera
    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();

    // Map shot env to environment group
    let envGroupKey = "airfield";
    if (["S1", "S5"].includes(shot.id)) envGroupKey = "hangar";
    else if (["S2", "S4", "S6", "S14"].includes(shot.id)) envGroupKey = "airfield";
    else if (["S3", "S8"].includes(shot.id)) envGroupKey = "warroom";
    else if (shot.id === "S7") envGroupKey = "ocean";
    else if (["S9", "S11", "S12"].includes(shot.id)) envGroupKey = "chalkboard";
    else if (shot.id === "S10") envGroupKey = "hospital";
    else if (shot.id === "S13") envGroupKey = "seabed";

    this.switchEnvironment(envGroupKey);

    // Apply lighting preset
    applyLights(this.scene, cam.lightKey, this.dirLight, this.hemiLight, this.pointLight);

    // Update Stickmen Characters
    this.castStage.update(frame, cam.pos);
  }
}
