import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { staticFile } from "remotion";

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, THREE.Group>();

export type LoadModelOptions = {
  targetHeight?: number; // Sizing in world units (e.g. 1.0 = 1 meter tall)
  castShadow?: boolean;
  receiveShadow?: boolean;
};

/**
 * Loads a GLB model from public/models/<filename>, caches the parsed geometry,
 * normalizes its bounding-box scale, and configures shadow flags.
 */
export const loadModel = async (
  filename: string,
  opts: LoadModelOptions = {}
): Promise<THREE.Group> => {
  const {
    targetHeight,
    castShadow = true,
    receiveShadow = true,
  } = opts;

  let baseGroup = cache.get(filename);
  if (!baseGroup) {
    const url = staticFile(`models/${filename}`);
    const gltf = await loader.loadAsync(url);
    baseGroup = gltf.scene;
    cache.set(filename, baseGroup);
  }

  // Clone so instances can be positioned independently
  const group = baseGroup.clone(true);

  // Configure shadows and material updates
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.castShadow = castShadow;
      m.receiveShadow = receiveShadow;
      if (m.material) {
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => {
            mat.needsUpdate = true;
          });
        } else {
          m.material.needsUpdate = true;
        }
      }
    }
  });

  // Normalize scale if targetHeight is specified
  if (targetHeight && targetHeight > 0) {
    const box = new THREE.Box3().setFromObject(group);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.001) {
      const s = targetHeight / size.y;
      group.scale.set(s, s, s);
    }
  }

  return group;
};
