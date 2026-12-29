import * as THREE from "three";

/**
 * Global two-tone cel shading uniforms matching STYLE.md:
 * - Warm golden key light (hue ~345°)
 * - Cool blue/purple ambient shadows (hue ~298°, #383460 / #4a4488)
 * - Deep shadow lift to keep darkest 1% luminance at target P1 ~0.081
 */
export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.35, 1.22, 1.28) },
  uShadeCol: { value: new THREE.Vector3(0.95, 0.72, 1.05) },
  uShadeLift: { value: new THREE.Vector3(0.24, 0.18, 0.26) },
  uLambert: { value: 0.30 },
  uSideK: { value: 0.85 },
  uTerm: { value: 0.18 },
  uBounce: { value: new THREE.Vector3(0.03, 0.015, 0.0) },
  uSat: { value: 1.08 },
};

export interface TwoToneOptions {
  liftK?: number;
  litCol?: THREE.Vector3;
  shadeCol?: THREE.Vector3;
  shadeLift?: THREE.Vector3;
  lambert?: number;
  sideK?: number;
  term?: number;
  bounce?: THREE.Vector3;
  sat?: number;
}

// In three.js light loop, capture sun / directional light 0 shadow visibility (sunVis)
export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace(
    "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
    "sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]"
  )
  .replace(
    "vDirectionalShadowCoord[ i ] ) : 1.0;",
    "vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;"
  );

if (!LFB.includes("directLight.color *= sunVis")) {
  throw new Error("shade.ts: Three.js lights_fragment_begin chunk has changed");
}

const TWO_TONE_GLSL = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction; // View space towards main sun / key light
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl ); // 0 = cast/form shadow, 1 = lit
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) ); // Up-facing boost
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert ); // Cosine modeling retention
  float facing = max( dot( geometryNormal, geometryViewDir ), 0.0 ); // 1 = faces camera
  vec3 alb = max( mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uSat ), 0.0 );
  reflectedLight.directDiffuse = alb * ( mix( uShadeCol, lit, sunTerm ) * skyK + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm ) )
    + uShadeLift * LIFT_K * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse = vec3( 0.0 ); // Replaced by stylized two-tone ambient
}
#endif
`;

const SHADER_DECL = [
  "#include <common>",
  "uniform vec3 uLitCol;",
  "uniform vec3 uShadeCol;",
  "uniform vec3 uShadeLift;",
  "uniform float uLambert;",
  "uniform float uSideK;",
  "uniform float uTerm;",
  "uniform vec3 uBounce;",
  "uniform float uSat;",
].join("\n");

/**
 * Applies two-tone comic cel shading to a MeshLambertMaterial, MeshStandardMaterial,
 * or MeshPhongMaterial. Gives surfaces the comic / toon look matching the reference style.
 */
export function twoTone<T extends THREE.Material>(
  material: T,
  options?: number | TwoToneOptions
): T {
  const liftK = typeof options === "number" ? options : options?.liftK ?? 1;

  // Clone or override uniforms if custom options are provided
  const customUniforms =
    typeof options === "object" && options !== null
      ? {
          uLitCol: options.litCol ? { value: options.litCol } : TONE.uLitCol,
          uShadeCol: options.shadeCol ? { value: options.shadeCol } : TONE.uShadeCol,
          uShadeLift: options.shadeLift ? { value: options.shadeLift } : TONE.uShadeLift,
          uLambert: options.lambert !== undefined ? { value: options.lambert } : TONE.uLambert,
          uSideK: options.sideK !== undefined ? { value: options.sideK } : TONE.uSideK,
          uTerm: options.term !== undefined ? { value: options.term } : TONE.uTerm,
          uBounce: options.bounce ? { value: options.bounce } : TONE.uBounce,
          uSat: options.sat !== undefined ? { value: options.sat } : TONE.uSat,
        }
      : TONE;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, customUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `${SHADER_DECL}\n#define LIFT_K ${liftK.toFixed(3)}`
      )
      .replace(
        "#include <lights_fragment_begin>",
        "float sunVis = 1.0;\n" + LFB
      )
      .replace(
        "#include <lights_fragment_end>",
        "#include <lights_fragment_end>\n" + TWO_TONE_GLSL
      );
  };

  material.customProgramCacheKey = () => `twoTone_${liftK.toFixed(3)}`;
  material.needsUpdate = true;
  return material;
}

/**
 * Recursively applies two-tone cel shading to all mesh materials in a Three.js Object3D / Group.
 */
export function applyTwoTone(
  object: THREE.Object3D,
  options?: number | TwoToneOptions
): void {
  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((mat) => twoTone(mat.clone(), options));
        } else {
          mesh.material = twoTone(mesh.material.clone(), options);
        }
      }
    }
  });
}

/**
 * Tone-map inversion: linear input that the PBR-Neutral tone map turns into
 * the target on-screen color (hex or THREE.Color representation).
 */
const neutralCurve = (c: number[]) => {
  const x = Math.min(c[0], c[1], c[2]);
  const off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  const v = c.map((k) => k - off);
  const peak = Math.max(v[0], v[1], v[2]);
  const S = 0.76;
  if (peak < S) return v;
  const d = 1 - S;
  const np = 1 - (d * d) / (peak + d - S);
  const g = 1 - 1 / (0.15 * (peak - np) + 1);
  return v.map((k) => ((k * np) / peak) * (1 - g) + np * g);
};

export const untone = (
  target: THREE.ColorRepresentation,
  out = new THREE.Color()
): THREE.Color => {
  const t = new THREE.Color(target);
  const tt = [t.r, t.g, t.b].map((k) => Math.min(k, 0.985));
  let c = tt.slice();
  for (let i = 0; i < 60; i++) {
    const y = neutralCurve(c);
    c = c.map((k, j) => Math.max(0, k + (tt[j] - y[j])));
  }
  return out.setRGB(c[0], c[1], c[2]);
};
