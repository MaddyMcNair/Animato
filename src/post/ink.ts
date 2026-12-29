/**
 * Edge-detection ink outline pass on 3D geometry for Animato.
 * 
 * Features:
 * - Detects normal differences (creases/folds) and depth jumps (silhouettes).
 * - Crisp ink lines (#030303) blended in display gamma space for faithful stroke weights.
 * - Layer masking: Characters, sprites, cards, and sky on NOINK layer (layer 1) are
 *   excluded from the 3D world geometry pass and masked from receiving world ink lines.
 * - Resolution-independent scaling (specified at 1080x1920, scales with output height).
 */

import React, { useMemo, useEffect } from "react";
import * as THREE from "three";
import { Pass } from "postprocessing";
import { useThree } from "@react-three/fiber";

/** Layer for characters, billboard cards, and sky that must never receive 3D world ink outlines. */
export const NOINK = 1;
export const NOINK_LAYER = 1;
export const NOINK_LEGACY = 3;

export interface InkOptions {
  /** Hex color or THREE.Color for ink outlines (default: #030303) */
  color?: THREE.ColorRepresentation;
  /** Maximum ink opacity (0..1, default: 1.0) */
  strength?: number;
  /** Silhouette line width in px at distNear for 1080x1920 (default: 5.1) */
  widthNear?: number;
  /** Silhouette line width in px at distFar for 1080x1920 (default: 3.3) */
  widthFar?: number;
  /** Near reference distance in meters (default: 6.0) */
  distNear?: number;
  /** Far reference distance in meters (default: 90.0) */
  distFar?: number;
  /** Crease line width relative to silhouette width (default: 0.8) */
  creaseScale?: number;
  /** Relative depth jump threshold where lines start (default: 0.01) */
  depthLo?: number;
  /** Relative depth jump threshold where lines reach full strength (default: 0.03) */
  depthHi?: number;
  /** Crease angle in degrees where lines start (default: 35.0) */
  angleLo?: number;
  /** Crease angle in degrees where lines reach full strength (default: 50.0) */
  angleHi?: number;
  /** Strength of concave folds e.g. wall-to-floor junctions (default: 0.7) */
  concaveGain?: number;
  /** Opacity multiplier reached at distFar (default: 0.95) */
  farOpacity?: number;
  /** Distance in meters where far lines start fading out (default: 150.0) */
  fadeNear?: number;
  /** Distance in meters where lines are completely faded (default: 450.0) */
  fadeFar?: number;
  /** Layers excluded from the 3D geometry pass (default: [1, 3]) */
  excludedLayers?: number[];
  /** Legacy alias for single excluded layer */
  noInkLayer?: number;
}

const DEFAULT_INK_OPTIONS: Required<Omit<InkOptions, "excludedLayers" | "noInkLayer">> & { excludedLayers: number[] } = {
  color: "#030303",
  strength: 1.0,
  widthNear: 1.95,
  widthFar: 1.4,
  distNear: 6.0,
  distFar: 90.0,
  creaseScale: 0.46,
  depthLo: 0.020,
  depthHi: 0.045,
  angleLo: 44.0,
  angleHi: 60.0,
  concaveGain: 0.25,
  farOpacity: 0.95,
  fadeNear: 150.0,
  fadeFar: 450.0,
  excludedLayers: [1, 3],
};

const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Normal + depth rendering pass for world geometry
const NORMAL_VERT = /* glsl */ `
#include <common>
uniform mat3 cutUv;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  vN = transformedNormal;
  vCut = (cutUv * vec3(uv, 1.0)).xy;
  #include <begin_vertex>
  #include <project_vertex>
  vV = mvPosition.xyz;
}
`;

const NORMAL_FRAG = /* glsl */ `
uniform sampler2D tCut;
uniform float cut;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  if (cut > 0.0 && texture2D(tCut, vCut).a < cut) discard;
  vec3 n;
  if (dot(vN, vN) < 1e-8) {
    n = normalize(cross(dFdx(vV), dFdy(vV)));
  } else {
    n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  }
  gl_FragColor = vec4(n, 1.0);
}
`;

// Edge-detection mask shader
const MASK_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform sampler2D tMainDepth;
uniform vec2 texel;
uniform float cNear;
uniform float cFar;
uniform float p00;
uniform float p11;
uniform float wNear;
uniform float wFar;
uniform float dNear;
uniform float dFar;
uniform float creaseScale;
uniform float depthLo;
uniform float depthHi;
uniform float cosLo;
uniform float cosHi;
uniform float concaveGain;
uniform float farOpacity;
uniform float fadeNear;
uniform float fadeFar;
uniform float strength;
uniform float useMain;
uniform float pxScale;
uniform vec2 fogRange;
uniform float fogStart;
varying vec2 vUv;

const vec2 STEP[4] = vec2[4](vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0), vec2(1.0, -1.0));
const float SLEN[4] = float[4](1.0, 1.0, 1.41421356, 1.41421356);
#define RMAX 9

float dist(sampler2D t, vec2 uv) {
  return -perspectiveDepthToViewZ(textureLod(t, uv, 0.0).x, cNear, cFar);
}

vec3 viewPos(vec2 uv, float d) {
  vec2 n = uv * 2.0 - 1.0;
  return vec3(n.x * d / p00, n.y * d / p11, -d);
}

float crease(vec3 n0, vec3 P0, float zc, vec2 uq, float zq) {
  vec4 nq = textureLod(tNormal, uq, 0.0);
  if (nq.a < 0.5 || abs(zq - zc) > zc * depthLo) return 0.0;
  float k = 1.0 - smoothstep(cosHi, cosLo, dot(n0, nq.xyz));
  if (dot(viewPos(uq, zq) - P0, n0) > 0.0) k *= concaveGain;
  return k;
}

void main() {
  vec4 nc = textureLod(tNormal, vUv, 0.0);
  if (nc.a < 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float zc = dist(tDepth, vUv);

  // If a foreground character (on NOINK layer) is in front of the world at this pixel, mask out world ink
  if (useMain > 0.5) {
    float zm = dist(tMainDepth, vUv);
    zm = min(zm, dist(tMainDepth, vUv + vec2(texel.x, 0.0)));
    zm = min(zm, dist(tMainDepth, vUv - vec2(texel.x, 0.0)));
    zm = min(zm, dist(tMainDepth, vUv + vec2(0.0, texel.y)));
    zm = min(zm, dist(tMainDepth, vUv - vec2(0.0, texel.y)));
    if (zm < zc * 0.985 - 0.03) {
      gl_FragColor = vec4(0.0);
      return;
    }
  }

  float t = clamp(log(zc / dNear) / log(dFar / dNear), 0.0, 1.0);
  float w = mix(wNear, wFar, t) * pxScale;
  float hc = 0.5 * w * creaseScale;
  float Wc = 1.0 / zc;
  vec3 n0 = nc.xyz;
  vec3 P0 = viewPos(vUv, zc);
  float eD = 0.0;
  float eN = 0.0;

  for (int a = 0; a < 4; a++) {
    for (int r = 1; r <= RMAX; r++) {
      vec2 o = STEP[a] * texel * float(r);
      float d = (float(r) - 0.5) * SLEN[a];
      float cw = clamp(w + 0.5 - d, 0.0, 1.0);
      float ch = clamp(hc + 0.5 - d, 0.0, 1.0);
      if (cw <= 0.0 && ch <= 0.0) break;
      float z1 = dist(tDepth, vUv - o);
      float z2 = dist(tDepth, vUv + o);

      // Depth jump (silhouette)
      float s = (1.0 / z1 + 1.0 / z2 - 2.0 * Wc) / Wc;
      eD = max(eD, smoothstep(depthLo, depthHi, -s) * cw);

      // Crease fold
      if (ch > 0.0) {
        eN = max(eN, max(crease(n0, P0, zc, vUv - o, z1), crease(n0, P0, zc, vUv + o, z2)) * ch);
      }
    }
  }

  float ink = max(eD, eN) * strength * mix(1.0, farOpacity, t) * (1.0 - smoothstep(fadeNear, fadeFar, zc));
  float f0 = max(fogRange.x, fogStart);
  float fogK = fogRange.y > f0 ? clamp((zc - f0) / (fogRange.y - f0), 0.0, 1.0) : 0.0;
  gl_FragColor = vec4(ink, fogK, 0.0, 1.0);
}
`;

// Composite pass blending ink in display (gamma) space
const COMP_FRAG = /* glsl */ `
uniform sampler2D inputBuffer;
uniform sampler2D tMask;
uniform sampler2D tNormal;
uniform vec2 texel;
uniform vec3 inkColor;
uniform vec3 fogColor;
uniform float fogInk;
uniform int debug;
varying vec2 vUv;

float m(float x, float y) {
  return texture2D(tMask, vUv + vec2(x, y) * texel).r;
}

void main() {
  // 3x3 tent filter for anti-aliasing
  float a = (4.0 * m(0.0, 0.0)
    + 2.0 * (m(1.0, 0.0) + m(-1.0, 0.0) + m(0.0, 1.0) + m(0.0, -1.0))
    + m(1.0, 1.0) + m(-1.0, 1.0) + m(1.0, -1.0) + m(-1.0, -1.0)) / 16.0;

  vec4 c = texture2D(inputBuffer, vUv);
  if (debug == 1) { gl_FragColor = vec4(vec3(1.0 - a), 1.0); return; }
  if (debug == 2) { gl_FragColor = vec4(texture2D(tNormal, vUv).xyz * 0.5 + 0.5, 1.0); return; }

  float fk = texture2D(tMask, vUv).g;
  fk = max(fk, max(texture2D(tMask, vUv + vec2(texel.x, 0.0)).g, texture2D(tMask, vUv - vec2(texel.x, 0.0)).g));
  fk = max(fk, max(texture2D(tMask, vUv + vec2(0.0, texel.y)).g, texture2D(tMask, vUv - vec2(0.0, texel.y)).g));
  vec3 inkC = mix(inkColor, fogColor, fk * fogInk);

  // Gamma space blend for linear stroke weight perception
  vec3 g = pow(max(c.rgb, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(pow(mix(g, pow(inkC, vec3(1.0 / 2.2)), a), vec3(2.2)), c.a);
}
`;

const COPY_FRAG = /* glsl */ `
uniform sampler2D tSrc;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(tSrc, vUv);
}
`;

/**
 * InkPass: A postprocessing Pass that computes silhouette & crease outlines on 3D geometry.
 */
export class InkPass extends Pass {
  debug = 0;
  private world: THREE.Scene;
  private cam: THREE.PerspectiveCamera;
  private rt: THREE.WebGLRenderTarget;
  private maskRT: THREE.WebGLRenderTarget;
  private tmpRT: THREE.WebGLRenderTarget;
  private normalMat: THREE.ShaderMaterial;
  private maskMat: THREE.ShaderMaterial;
  private compMat: THREE.ShaderMaterial;
  private copyMat: THREE.ShaderMaterial;
  private fsScene = new THREE.Scene();
  private fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh;
  private clearCol = new THREE.Color();
  private excludedLayers: number[];

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, options: InkOptions = {}) {
    super("InkPass");
    const o = { ...DEFAULT_INK_OPTIONS, ...options };
    this.world = scene;
    this.cam = camera;
    this.excludedLayers = options.excludedLayers ?? (options.noInkLayer !== undefined ? [options.noInkLayer] : DEFAULT_INK_OPTIONS.excludedLayers);

    // Ensure main camera renders NOINK layer in the beauty pass
    this.cam.layers.enable(NOINK);
    this.cam.layers.enable(NOINK_LEGACY);

    this.needsSwap = false;
    this.needsDepthTexture = true;

    this.rt = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      depthBuffer: true,
      samples: 0,
      depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType),
    });

    this.maskRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.UnsignedByteType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      depthBuffer: false,
    });

    this.tmpRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: false,
      depthBuffer: false,
    });

    this.normalMat = new THREE.ShaderMaterial({
      vertexShader: NORMAL_VERT,
      fragmentShader: NORMAL_FRAG,
      side: THREE.DoubleSide,
      uniforms: {
        tCut: { value: null },
        cut: { value: 0 },
        cutUv: { value: new THREE.Matrix3() },
      },
    });

    this.normalMat.onBeforeRender = (_r, _s, _c, _g, object, group) => {
      const mat = (object as THREE.Mesh).material as THREE.Material | THREE.Material[];
      const gi = (group as unknown as { materialIndex?: number } | null)?.materialIndex ?? 0;
      const src = (Array.isArray(mat) ? mat[gi] : mat) as THREE.MeshLambertMaterial;
      const u = this.normalMat.uniforms;
      const map = src && src.alphaTest > 0 ? src.map : null;
      u.tCut.value = map;
      u.cut.value = map ? src.alphaTest : 0;
      if (map) {
        map.updateMatrix();
        (u.cutUv.value as THREE.Matrix3).copy(map.matrix);
      }
      this.normalMat.uniformsNeedUpdate = true;
    };

    const fs = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({
        vertexShader: FS_VERT,
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
      });

    const texel = new THREE.Vector2(1, 1);
    this.maskMat = fs(MASK_FRAG, {
      tNormal: { value: this.rt.texture },
      tDepth: { value: this.rt.depthTexture },
      tMainDepth: { value: null },
      texel: { value: texel },
      cNear: { value: 0.2 },
      cFar: { value: 1500.0 },
      p00: { value: 1.0 },
      p11: { value: 1.0 },
      wNear: { value: o.widthNear },
      wFar: { value: o.widthFar },
      dNear: { value: o.distNear },
      dFar: { value: o.distFar },
      creaseScale: { value: o.creaseScale },
      depthLo: { value: o.depthLo },
      depthHi: { value: o.depthHi },
      cosLo: { value: Math.cos((o.angleLo * Math.PI) / 180) },
      cosHi: { value: Math.cos((o.angleHi * Math.PI) / 180) },
      concaveGain: { value: o.concaveGain },
      farOpacity: { value: o.farOpacity },
      fadeNear: { value: o.fadeNear },
      fadeFar: { value: o.fadeFar },
      strength: { value: o.strength },
      useMain: { value: 0.0 },
      pxScale: { value: 1.0 },
      fogRange: { value: new THREE.Vector2(0, 0) },
      fogStart: { value: 60.0 },
    });

    this.compMat = fs(COMP_FRAG, {
      inputBuffer: { value: null },
      tMask: { value: this.maskRT.texture },
      tNormal: { value: this.rt.texture },
      texel: { value: texel },
      inkColor: { value: new THREE.Color(o.color) },
      debug: { value: 0 },
      fogColor: { value: new THREE.Color() },
      fogInk: { value: 0.3 },
    });

    this.copyMat = fs(COPY_FRAG, { tSrc: { value: this.tmpRT.texture } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.maskMat);
    this.quad.frustumCulled = false;
    this.fsScene.add(this.quad);
  }

  set(options: InkOptions) {
    const u = this.maskMat.uniforms;
    const map: [keyof InkOptions, string][] = [
      ["widthNear", "wNear"],
      ["widthFar", "wFar"],
      ["distNear", "dNear"],
      ["distFar", "dFar"],
      ["creaseScale", "creaseScale"],
      ["depthLo", "depthLo"],
      ["depthHi", "depthHi"],
      ["concaveGain", "concaveGain"],
      ["farOpacity", "farOpacity"],
      ["fadeNear", "fadeNear"],
      ["fadeFar", "fadeFar"],
      ["strength", "strength"],
    ];
    for (const [k, n] of map) {
      if (options[k] !== undefined) u[n].value = options[k];
    }
    if (options.angleLo !== undefined) u.cosLo.value = Math.cos((options.angleLo * Math.PI) / 180);
    if (options.angleHi !== undefined) u.cosHi.value = Math.cos((options.angleHi * Math.PI) / 180);
    if (options.color !== undefined) (this.compMat.uniforms.inkColor.value as THREE.Color).set(options.color);
    if (options.excludedLayers !== undefined) this.excludedLayers = options.excludedLayers;
  }

  override setDepthTexture(depthTexture: THREE.Texture) {
    this.maskMat.uniforms.tMainDepth.value = depthTexture ?? null;
    this.maskMat.uniforms.useMain.value = depthTexture ? 1.0 : 0.0;
  }

  override setSize(width: number, height: number) {
    this.rt.setSize(width, height);
    this.maskRT.setSize(width, height);
    this.tmpRT.setSize(width, height);
    (this.maskMat.uniforms.texel.value as THREE.Vector2).set(1 / width, 1 / height);
    (this.compMat.uniforms.texel.value as THREE.Vector2).set(1 / width, 1 / height);
    this.maskMat.uniforms.pxScale.value = height / 1920.0;
  }

  override render(renderer: THREE.WebGLRenderer, inputBuffer: THREE.WebGLRenderTarget) {
    const scene = this.world;
    const cam = this.cam;
    const autoClear = renderer.autoClear;
    const shadowAuto = renderer.shadowMap.autoUpdate;
    const originalMask = cam.layers.mask;
    const override = scene.overrideMaterial;
    const background = scene.background;

    renderer.getClearColor(this.clearCol);
    const clearAlpha = renderer.getClearAlpha();
    renderer.autoClear = false;

    // 1) Render world normals & depth with NOINK layers excluded
    for (const layer of this.excludedLayers) {
      cam.layers.disable(layer);
    }
    scene.overrideMaterial = this.normalMat;
    scene.background = null;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(this.rt);
    renderer.clear(true, true, false);
    renderer.render(scene, cam);

    // Restore camera layers & scene properties
    cam.layers.mask = originalMask;
    scene.overrideMaterial = override;
    scene.background = background;
    renderer.shadowMap.autoUpdate = shadowAuto;
    renderer.setClearColor(this.clearCol, clearAlpha);

    // 2) Generate edge mask
    const u = this.maskMat.uniforms;
    const e = cam.projectionMatrix.elements;
    u.cNear.value = cam.near;
    u.cFar.value = cam.far;
    u.p00.value = e[0];
    u.p11.value = e[5];

    const fog = scene.fog as THREE.Fog | null;
    if (fog && (fog as THREE.Fog).isFog) {
      (u.fogRange.value as THREE.Vector2).set(fog.near, fog.far);
      (this.compMat.uniforms.fogColor.value as THREE.Color).copy(fog.color);
    } else {
      (u.fogRange.value as THREE.Vector2).set(0, 0);
    }

    this.quad.material = this.maskMat;
    renderer.setRenderTarget(this.maskRT);
    renderer.render(this.fsScene, this.fsCam);

    // 3) Composite into temp target
    this.compMat.uniforms.inputBuffer.value = inputBuffer.texture;
    this.compMat.uniforms.debug.value = this.debug;
    this.quad.material = this.compMat;
    renderer.setRenderTarget(this.tmpRT);
    renderer.render(this.fsScene, this.fsCam);

    // 4) Copy back into inputBuffer (or screen) preserving depth buffer intact
    this.quad.material = this.copyMat;
    renderer.setRenderTarget(this.renderToScreen ? null : inputBuffer);
    renderer.render(this.fsScene, this.fsCam);

    renderer.autoClear = autoClear;
  }

  override dispose() {
    this.rt.depthTexture?.dispose();
    this.rt.dispose();
    this.maskRT.dispose();
    this.tmpRT.dispose();
    this.normalMat.dispose();
    this.maskMat.dispose();
    this.compMat.dispose();
    this.copyMat.dispose();
    this.quad.geometry.dispose();
  }
}

/**
 * Utility function ensuring billboards, sprites, card shaders, and sky objects
 * are tagged with the NOINK layer so they are never outlined by 3D edge detection.
 */
export function noInkFallback(root: THREE.Object3D, layer = NOINK) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!(m.isMesh || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (o as THREE.Line).isLine)) {
      return;
    }
    if (o.layers.mask === 1 << layer) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[];
    const card = !!m.customDepthMaterial || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (o as THREE.Line).isLine;
    const noDepth = mats.some((x) => x && x.depthWrite === false);
    const basicCut = mats.some((x) => x && (x as THREE.MeshBasicMaterial).isMeshBasicMaterial && x.alphaTest > 0);
    if (card || noDepth || basicCut) {
      o.layers.set(layer);
    }
  });
}

/**
 * React component for declarative use inside <EffectComposer>.
 */
export const Ink: React.FC<InkOptions & { debug?: number }> = (props) => {
  const { scene, camera } = useThree();
  const inkPass = useMemo(() => {
    return new InkPass(scene, camera as THREE.PerspectiveCamera, props);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, camera]);

  useEffect(() => {
    inkPass.set(props);
    if (props.debug !== undefined) inkPass.debug = props.debug;
  }, [inkPass, props]);

  useEffect(() => {
    return () => inkPass.dispose();
  }, [inkPass]);

  return React.createElement("primitive", { object: inkPass, dispose: null });
};
