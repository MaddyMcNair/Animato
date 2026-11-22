// Three.js 3D World for Project X-Ray: The Bat Bomb 🦇💥
// Combines procedural 3D toon sets, dynamic two-tone lighting rig,
// sky dome shader, camera motion, and cast actors on the NOINK layer.

import * as THREE from "three";
import { buildBatBombWorld, animateBatBombWorld, BatBombWorldObjects, V, Kit } from "./build";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { SHOTS, cameraAt, ShotDef } from "./story";
import { Cast } from "./cast";

let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    kitP = Promise.resolve({}) as Promise<Kit>;
  }
  return kitP;
};

export class World {
  root = new THREE.Group();
  private cast: Cast;
  private worldObjs: BatBombWorldObjects;

  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#2a1e34", 15, 60);
  private sunCache = new Map<number, THREE.Vector3>();

  constructor(_kit?: Kit) {
    void _kit;
    const R = this.root;

    // ---- Sky Shader for Atmospheric Dome ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() },
        c1: { value: new THREE.Color() },
        c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() },
        c4: { value: new THREE.Color() },
        e: { value: new THREE.Vector4() },
      },
      vertexShader: `
        varying vec3 vP;
        void main() {
          vP = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 c0, c1, c2, c3, c4;
        uniform vec4 e;
        varying vec3 vP;
        void main() {
          float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(120, 16, 12), this.skyMat);
    this.sky.layers.set(NOINK);
    R.add(this.sky);

    // ---- Lighting Rig ----
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x362444, 0.6);
    R.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff0da, 4.0);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 70;
    const d = 25;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0004;
    R.add(this.sun);
    R.add(this.sun.target);

    // ---- Build 3D Sets & Animated Objects ----
    this.worldObjs = buildBatBombWorld(R);

    // ---- Cast Manager for Actors & Billboard Cards ----
    this.cast = new Cast(R);
  }

  private shotSun(id: number, s: ShotDef, L: { az: number; el: number }): THREE.Vector3 {
    let v = this.sunCache.get(id);
    if (!v) {
      const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az);
      const el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
      v = new THREE.Vector3(
        Math.cos(el) * Math.sin(az),
        Math.sin(el),
        Math.cos(el) * Math.cos(az)
      ).normalize();
      this.sunCache.set(id, v);
    }
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const s = SHOTS[id - 1] ?? SHOTS[0];
    const L = LIGHTS[s.light];
    const c = cameraAt(f);

    // ---- Dynamic Procedural World Animations (Moving truck, spinning wheels, bunker door) ----
    animateBatBombWorld(this.worldObjs, f, id);

    // ---- Camera Positioning ----
    cam.position.set(...c.pos);
    cam.up.set(0, 1, 0);
    const target = V(...c.look);
    cam.lookAt(target);

    if (c.roll) cam.rotateZ(c.roll);
    if (c.fov && cam.fov !== c.fov) {
      cam.fov = c.fov;
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();
    cam.layers.enable(NOINK);

    // ---- Lighting & Two-Tone Shader Rig ----
    const K = LOOK[s.light];
    const sunDir = this.shotSun(id, s, L);

    // Thunder / lightning flash during cat scene in S9 (f1860-1950)
    let isFlash = false;
    if (id === 9 && f >= 1860 && f < 1950) {
      if (
        (f >= 1870 && f <= 1873) ||
        (f >= 1880 && f <= 1882) ||
        (f >= 1910 && f <= 1913) ||
        (f >= 1930 && f <= 1932)
      ) {
        isFlash = true;
      }
    }

    this.hemi.color.set(isFlash ? "#d0e4ff" : L.sky);
    this.hemi.groundColor.set(isFlash ? "#8aa2c8" : L.ground);
    this.hemi.intensity = isFlash ? L.hemiI + 2.5 : L.hemiI;

    this.sun.color.set(isFlash ? "#ffffff" : L.sunCol);
    this.sun.intensity = isFlash ? L.sunI + 3.0 : L.sunI;
    this.sun.position.copy(target).addScaledVector(sunDir, 35);
    this.sun.target.position.copy(target);

    const litCol: [number, number, number] = isFlash ? [2.5, 2.5, 2.8] : L.lit;
    const shadeCol: [number, number, number] = isFlash ? [1.2, 1.3, 1.7] : L.shade;
    TONE.uLitCol.value.set(...litCol);
    TONE.uShadeCol.value.set(...shadeCol);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat;

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    // ---- Sky & Fog ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);

    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog;
    scene.background = null;

    // ---- Cast & FX Billboard Staging ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    this.cast.update(id, f, { pos: cam.position, right, sun: sunDir });

    return target;
  }
}
