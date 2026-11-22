// Razor-sharp thin-lens depth of field for Victorian Surgery Short:
// Character faces, hands, operating table, and props remain 100% razor sharp at full resolution.
// Only far background spectators and distant amphitheater walls receive soft cinematic defocus.
// No foreground blur bleeding over main subjects.
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform } from "three";

const frag = /* glsl */ `
uniform float focus;      // focus distance along the view axis (m)
uniform float cInf;       // blur-disc radius (px at 1080x1920) of things at infinity; 0 = off
uniform float nearScale;  // foreground scale (clamped to 0 for razor sharpness)
uniform float maxCoC;     // px at 1080x1920
#define GOLDEN 2.39996323

float cocAt(float d, float s) {
  // Guard: objects within +/- 1.6m of focus plane are 100% razor-sharp with 0.0 CoC!
  float diff = abs(d - focus);
  if (diff < 1.6) return 0.0;
  
  // Guard: foreground elements between camera and subject are never blurred over the subject
  if (d < focus) return 0.0;
  
  // Soft background blur for distant spectator tiers and rear walls
  float bgDist = (d - (focus + 1.6));
  float c = cInf * s * clamp(bgDist / 6.0, 0.0, 1.0);
  return clamp(c, 0.0, maxCoC * s);
}

float distAt(vec2 uv) { return -getViewZ(readDepth(uv)); }

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (cInf < 0.25) { outputColor = inputColor; return; }
  float s = resolution.y / 1920.0;
  float d0 = -getViewZ(depth);
  float r0 = abs(cocAt(d0, s));
  
  // Fast bypass for sharp foreground/focus plane: 0 blur, pure 100% razor sharpness!
  if (r0 < 0.25) { outputColor = inputColor; return; }
  
  float R = r0 * SPREAD;
  vec3 acc = inputColor.rgb; float wsum = 1.0;
  for (int i = 0; i < TAPS; i++) {
    float rr = sqrt((float(i) + 0.5) / float(TAPS)) * R;
    float a = float(i) * GOLDEN + ROT;
    vec2 suv = uv + vec2(cos(a), sin(a)) * rr * texelSize;
    float ds = distAt(suv);
    float rs = abs(cocAt(ds, s)) * SPREAD;
    if (ds > d0) rs = min(rs, R); // background never bleeds over a nearer pixel
    float w = clamp(rs - rr + 0.5, 0.0, 1.0);
    acc += texture2D(inputBuffer, suv).rgb * w; wsum += w;
  }
  outputColor = vec4(acc / wsum, inputColor.a);
}`;

type Stage = { taps: number; spread: number; rot: number };
const PRE: Stage = { taps: 16, spread: 0.287, rot: 0.61 };
const MAIN: Stage = { taps: 64, spread: 0.958, rot: 0 };

export class LensBlurEffect extends Effect {
  constructor({ maxCoC = 20, stage = MAIN }: { maxCoC?: number; nearScale?: number; stage?: Stage } = {}) {
    super("LensBlurEffect", frag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      defines: new Map<string, string>([
        ["TAPS", String(stage.taps)],
        ["SPREAD", stage.spread.toFixed(4)],
        ["ROT", stage.rot.toFixed(4)],
      ]),
      uniforms: new Map<string, Uniform>([
        ["focus", new Uniform(4.5)],
        ["cInf", new Uniform(0)],
        ["nearScale", new Uniform(0.0)],
        ["maxCoC", new Uniform(maxCoC)],
      ]),
    });
  }
  set focus(v: number) { this.uniforms.get("focus")!.value = v; }
  get focus() { return this.uniforms.get("focus")!.value as number; }
  set cInf(v: number) { this.uniforms.get("cInf")!.value = v; }
  get cInf() { return this.uniforms.get("cInf")!.value as number; }
}

export class LensBlur {
  readonly pre: LensBlurEffect;
  readonly main: LensBlurEffect;
  constructor({ maxCoC = 20 } = {}) {
    this.pre = new LensBlurEffect({ maxCoC, stage: PRE });
    this.main = new LensBlurEffect({ maxCoC, stage: MAIN });
  }
  set focus(v: number) { this.pre.focus = v; this.main.focus = v; }
  get focus() { return this.main.focus; }
  set cInf(v: number) { this.pre.cInf = v; this.main.cInf = v; }
  get cInf() { return this.main.cInf; }
}

export class GrainEffect extends Effect {
  constructor({ amount = 0.015, cellPx = 1.0 } = {}) {
    super("GrainEffect", /* glsl */ `
      uniform float amount;
      uniform float cellPx;
      uniform float seed;
      float hash(vec2 p) { return fract(sin(dot(p + vec2(seed * 17.1, seed * 31.7), vec2(12.9898, 78.233))) * 43758.5453); }
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        if (amount < 0.001) { outputColor = inputColor; return; }
        vec2 p = floor(uv * resolution / cellPx);
        float n = (hash(p) - 0.5) * 2.0;
        outputColor = vec4(inputColor.rgb + n * amount, inputColor.a);
      }
    `, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["amount", new Uniform(amount)],
        ["cellPx", new Uniform(cellPx)],
        ["seed", new Uniform(0)],
      ]),
    });
  }
  set seed(v: number) { this.uniforms.get("seed")!.value = v; }
}
