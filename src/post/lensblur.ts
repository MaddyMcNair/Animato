/**
 * Selective background depth of field / lens blur pass for Animato.
 * 
 * Rules & Guarantees:
 * - Pin-Sharp Foreground: Blur applies ONLY to distant background scenery.
 * - Focus plane sits at the character depth (Z ≈ 0). Foreground subjects and countdown clocks
 *   remain 100% pin-sharp (CoC = 0).
 * - Ink lines must NEVER be erased or muddied: this pass is positioned BEFORE the ink outline pass
 *   in the post-processing pipeline and is depth-masked so near subjects and ink remain pristine.
 * - Two deterministic gather passes:
 *     pre:  16-tap gather filling sample gaps.
 *     main: 64-tap Vogel disc gather for smooth photographic bokeh.
 */

import React, { useMemo, useEffect } from "react";
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Vector3, Camera } from "three";

export interface LensBlurOptions {
  /** Focus distance along view axis in meters (default: 7.0, matching character depth) */
  focus?: number;
  /** Blur-disc radius in px at infinity for 1080x1920 (default: 20.0, BG/Char sharpness ~0.30) */
  cInf?: number;
  /** Extra blur scale for objects in front of focus plane (default: 0.0 for pin-sharp foreground) */
  nearScale?: number;
  /** Maximum Circle of Confusion radius in px at 1080x1920 (default: 24.0) */
  maxCoC?: number;
  /** Depth range around focus plane where blur remains strictly 0 (default: 0.5) */
  focusRange?: number;
  /** When true, blur is strictly restricted to distant background behind the focus plane (default: true) */
  onlyBackground?: boolean;
}

const FRAG_SHADER = /* glsl */ `
uniform float focus;          // focus distance along view axis (m)
uniform float cInf;           // blur radius at infinity (px @ 1080p); 0 = off
uniform float nearScale;      // blur scale in front of focus plane (0.0 = pin-sharp)
uniform float maxCoC;         // maximum CoC radius (px @ 1080p)
uniform float focusRange;     // sharp depth tolerance around focal plane (m)
uniform float onlyBackground; // 1.0 = strictly pin-sharp foreground & character
#define GOLDEN 2.39996323

float cocAt(float d, float s) {
  // If onlyBackground is active or nearScale is 0, foreground is strictly 0 CoC
  if (d <= focus + focusRange) {
    if (onlyBackground > 0.5 || nearScale <= 0.0) return 0.0;
    float delta = d - (focus - focusRange);
    float c = cInf * s * (delta / max(d, 1e-3));
    return clamp(c * nearScale, -maxCoC * s, 0.0);
  }
  float c = cInf * s * (1.0 - (focus + focusRange) / max(d, 1e-3));
  return clamp(c, 0.0, maxCoC * s);
}

float distAt(vec2 uv) {
  return -getViewZ(readDepth(uv));
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (cInf < 0.25) {
    outputColor = inputColor;
    return;
  }
  float s = resolution.y / 1920.0;
  float d0 = -getViewZ(depth);
  float r0 = abs(cocAt(d0, s));
  float R = r0 * SPREAD;
  vec3 acc = inputColor.rgb;
  float wsum = 1.0;

  if (R > 0.5) {
    for (int i = 0; i < TAPS; i++) {
      float rr = sqrt((float(i) + 0.5) / float(TAPS)) * R;
      float a = float(i) * GOLDEN + ROT;
      vec2 suv = uv + vec2(cos(a), sin(a)) * rr * texelSize;
      float ds = distAt(suv);
      float rs = abs(cocAt(ds, s)) * SPREAD;
      if (ds > d0) rs = min(rs, R);             // background never bleeds over a nearer pixel
      float w = clamp(rs - rr + 0.5, 0.0, 1.0);  // does sample's disc reach us?
      acc += texture2D(inputBuffer, suv).rgb * w;
      wsum += w;
    }
  }

  vec3 col = acc / wsum;

#if NEAR_TAPS > 0
  if (onlyBackground < 0.5 && nearScale > 0.0) {
    float M = maxCoC * s;
    vec3 fg = vec3(0.0);
    float fw = 0.0;
    float cov = 0.0;
    for (int i = 0; i < NEAR_TAPS; i++) {
      float rr = sqrt((float(i) + 0.5) / float(NEAR_TAPS)) * M;
      if (rr <= R) continue;
      float a = float(i) * GOLDEN + 1.0;
      vec2 suv = uv + vec2(cos(a), sin(a)) * rr * texelSize;
      float ds = distAt(suv);
      if (ds >= d0 * 0.97) continue;
      float rs = abs(cocAt(ds, s));
      float w = clamp(rs - rr + 0.5, 0.0, 1.0);
      fg += texture2D(inputBuffer, suv).rgb * w;
      fw += w;
      cov += w * (M * M) / max(rs * rs, 1.0);
    }
    if (fw > 0.0) {
      col = mix(col, fg / fw, clamp(cov / float(NEAR_TAPS), 0.0, 1.0));
    }
  }
#endif

  outputColor = vec4(col, inputColor.a);
}
`;

type Stage = { taps: number; spread: number; nearTaps: number; rot: number };
const PRE_STAGE: Stage = { taps: 16, spread: 0.287, nearTaps: 0, rot: 0.61 };
const MAIN_STAGE: Stage = { taps: 64, spread: 0.958, nearTaps: 32, rot: 0.0 };

export class LensBlurEffect extends Effect {
  constructor({
    focus = 7.0,
    cInf = 20.0,
    nearScale = 0.0,
    maxCoC = 24.0,
    focusRange = 0.5,
    onlyBackground = true,
    stage = MAIN_STAGE,
  }: LensBlurOptions & { stage?: Stage } = {}) {
    super("LensBlurEffect", FRAG_SHADER, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      defines: new Map<string, string>([
        ["TAPS", String(stage.taps)],
        ["SPREAD", stage.spread.toFixed(4)],
        ["NEAR_TAPS", String(stage.nearTaps)],
        ["ROT", stage.rot.toFixed(4)],
      ]),
      uniforms: new Map<string, Uniform>([
        ["focus", new Uniform(focus)],
        ["cInf", new Uniform(cInf)],
        ["nearScale", new Uniform(nearScale)],
        ["maxCoC", new Uniform(maxCoC)],
        ["focusRange", new Uniform(focusRange)],
        ["onlyBackground", new Uniform(onlyBackground ? 1.0 : 0.0)],
      ]),
    });
  }

  set focus(v: number) {
    this.uniforms.get("focus")!.value = v;
  }
  get focus(): number {
    return this.uniforms.get("focus")!.value as number;
  }

  set cInf(v: number) {
    this.uniforms.get("cInf")!.value = v;
  }
  get cInf(): number {
    return this.uniforms.get("cInf")!.value as number;
  }

  set nearScale(v: number) {
    this.uniforms.get("nearScale")!.value = v;
  }
  get nearScale(): number {
    return this.uniforms.get("nearScale")!.value as number;
  }

  set maxCoC(v: number) {
    this.uniforms.get("maxCoC")!.value = v;
  }
  get maxCoC(): number {
    return this.uniforms.get("maxCoC")!.value as number;
  }

  set focusRange(v: number) {
    this.uniforms.get("focusRange")!.value = v;
  }
  get focusRange(): number {
    return this.uniforms.get("focusRange")!.value as number;
  }

  set onlyBackground(v: boolean) {
    this.uniforms.get("onlyBackground")!.value = v ? 1.0 : 0.0;
  }
  get onlyBackground(): boolean {
    return (this.uniforms.get("onlyBackground")!.value as number) > 0.5;
  }
}

/**
 * Manages the two-pass lens blur pipeline (pre-gather + main gather).
 */
export class LensBlur {
  readonly pre: LensBlurEffect;
  readonly main: LensBlurEffect;

  constructor(options: LensBlurOptions = {}) {
    const opts: LensBlurOptions = {
      focus: 7.0,
      cInf: 20.0,
      nearScale: 0.0, // pin-sharp foreground
      maxCoC: 24.0,
      focusRange: 0.5,
      onlyBackground: true,
      ...options,
    };
    this.pre = new LensBlurEffect({ ...opts, stage: PRE_STAGE });
    this.main = new LensBlurEffect({ ...opts, stage: MAIN_STAGE });
  }

  set focus(v: number) {
    this.pre.focus = v;
    this.main.focus = v;
  }
  get focus(): number {
    return this.main.focus;
  }

  set cInf(v: number) {
    this.pre.cInf = v;
    this.main.cInf = v;
  }
  get cInf(): number {
    return this.main.cInf;
  }

  set nearScale(v: number) {
    this.pre.nearScale = v;
    this.main.nearScale = v;
  }

  set maxCoC(v: number) {
    this.pre.maxCoC = v;
    this.main.maxCoC = v;
  }

  set focusRange(v: number) {
    this.pre.focusRange = v;
    this.main.focusRange = v;
  }

  set onlyBackground(v: boolean) {
    this.pre.onlyBackground = v;
    this.main.onlyBackground = v;
  }

  set(options: LensBlurOptions) {
    if (options.focus !== undefined) this.focus = options.focus;
    if (options.cInf !== undefined) this.cInf = options.cInf;
    if (options.nearScale !== undefined) this.nearScale = options.nearScale;
    if (options.maxCoC !== undefined) this.maxCoC = options.maxCoC;
    if (options.focusRange !== undefined) this.focusRange = options.focusRange;
    if (options.onlyBackground !== undefined) this.onlyBackground = options.onlyBackground;
  }

  /**
   * Automatically sets focus plane distance based on camera and target object position (e.g. character at Z ≈ 0).
   */
  setFocusAtTarget(camera: Camera, targetPosition: Vector3) {
    const camPos = new Vector3();
    camera.getWorldPosition(camPos);
    this.focus = camPos.distanceTo(targetPosition);
  }

  dispose() {
    this.pre.dispose();
    this.main.dispose();
  }
}

// ---------------- Optional Film Grain Effect ----------------
const GRAIN_FRAG = /* glsl */ `
uniform float seed;
uniform float amount;
uniform float cellPx;
uint pcg(uint v) {
  uint s = v * 747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
float h3(ivec2 c, uint k) {
  return float(pcg(uint(c.x) + pcg(uint(c.y) + pcg(k)))) * (1.0 / 4294967295.0) - 0.5;
}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 p = uv * resolution / (cellPx * resolution.y / 1920.0);
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  uint k = uint(seed + 0.5) * 2654435761u + 1013904223u;
  float n = mix(mix(h3(i, k), h3(i + ivec2(1, 0), k), f.x), mix(h3(i + ivec2(0, 1), k), h3(i + ivec2(1, 1), k), f.x), f.y);
  vec3 g = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
  float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
  float w = 0.25 + 0.75 * clamp(4.0 * l * (1.0 - l), 0.0, 1.0);
  g = max(g + n * (amount / 0.2145) * w, 0.0);
  outputColor = vec4(pow(g, vec3(2.2)), inputColor.a);
}
`;

export class GrainEffect extends Effect {
  constructor({ amount = 0.025, cellPx = 1.5 }: { amount?: number; cellPx?: number } = {}) {
    super("GrainEffect", GRAIN_FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["seed", new Uniform(0)],
        ["amount", new Uniform(amount)],
        ["cellPx", new Uniform(cellPx)],
      ]),
    });
  }
  set seed(v: number) {
    this.uniforms.get("seed")!.value = v;
  }
  set amount(v: number) {
    this.uniforms.get("amount")!.value = v;
  }
}

/**
 * React wrapper component for LensBlur inside <EffectComposer>.
 */
export const LensBlurPass: React.FC<LensBlurOptions> = (props) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const blur = useMemo(() => new LensBlur(props), []);

  useEffect(() => {
    blur.set(props);
  }, [blur, props]);

  useEffect(() => {
    return () => blur.dispose();
  }, [blur]);

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("primitive", { object: blur.pre, dispose: null }),
    React.createElement("primitive", { object: blur.main, dispose: null })
  );
};
