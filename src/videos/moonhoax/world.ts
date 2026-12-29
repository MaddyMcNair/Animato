// Master 3D World for "The Great Moon Hoax of 1835" 🌙🦇📰
import * as THREE from "three";
import { buildMoonHoaxEnvironment, WorldKit } from "./build";
export type { WorldKit };
import { LIGHTS, applyLights } from "./lights";
import { twoTone } from "./shade";
import { CastStage } from "./cast";
import { getCameraFrame, ShotDef } from "./story";
import { loadModel } from "../../helpers/modelLoader";

let kitPromise: Promise<WorldKit> | null = null;

export const loadKit = (): Promise<WorldKit> => {
  if (!kitPromise) {
    kitPromise = (async () => {
      const kit: WorldKit = {};
      try {
        const [
          barrel,
          bench,
          bookshelf,
          building_large,
          candelabrum,
          chair,
          stone_column,
          ship,
          streetlight,
          table,
        ] = await Promise.all([
          loadModel("Barrel.glb", { targetHeight: 1.0 }),
          loadModel("Bench_1.glb", { targetHeight: 0.9 }),
          loadModel("Bookshelf.glb", { targetHeight: 2.4 }),
          loadModel("Building1_Large.glb", { targetHeight: 7.5 }),
          loadModel("Candelabrum_tall.glb", { targetHeight: 2.2 }),
          loadModel("Chair_1.glb", { targetHeight: 1.1 }),
          loadModel("Column.glb", { targetHeight: 4.5 }),
          loadModel("Sail_ship.glb", { targetHeight: 4.0 }),
          loadModel("Streetlight_Single.glb", { targetHeight: 3.2 }),
          loadModel("Table_RoundSmall.glb", { targetHeight: 1.0 }),
        ]);

        kit.barrel = barrel;
        kit.bench = bench;
        kit.bookshelf = bookshelf;
        kit.building_large = building_large;
        kit.candelabrum = candelabrum;
        kit.chair = chair;
        kit.stone_column = stone_column;
        kit.ship = ship;
        kit.streetlight = streetlight;
        kit.table = table;
      } catch (err) {
        console.warn("Could not load all GLBs, falling back to procedural sets", err);
      }
      return kit;
    })();
  }
  return kitPromise;
};

export class MoonHoaxWorld {
  scene = new THREE.Scene();
  castStage = new CastStage();
  dirLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  private envGroup: THREE.Group | null = null;

  constructor() {
    this.dirLight = new THREE.DirectionalLight(0xffffff, 4.5);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.scene.add(this.dirLight);

    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    this.scene.add(this.hemiLight);

    this.scene.add(this.castStage.root);
  }

  initEnvironment(kit: WorldKit) {
    if (this.envGroup) this.scene.remove(this.envGroup);
    this.envGroup = buildMoonHoaxEnvironment(kit);
    this.scene.add(this.envGroup);
  }

  update(frame: number, camera: THREE.PerspectiveCamera) {
    const cam = getCameraFrame(frame);

    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();

    applyLights(this.scene, cam.lightKey, this.dirLight, this.hemiLight);
    this.castStage.update(frame, cam.pos);
  }
}
