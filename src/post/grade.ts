/**
 * Color grading pass implementing the quantitative style specification from STYLE.md.
 * 
 * Target Metrics:
 * - Mean Saturation: ~0.488 (tolerance 0.415 – 0.561)
 * - RMS Contrast: ~0.207 (tolerance 0.176 – 0.238)
 * - Darkest 1% Luminance (P1): ~0.081 (tolerance 0.069 – 0.094)
 * - Shadow Tint: Cool purple-blue (#2c2448, ~298.2° hue)
 * - Lit Region Tint: Warm golden amber (#fff4d8, ~345.0° / 15° hue)
 * - Tone Curve: Smooth photographic S-curve with lifted black point
 */

import React, { useMemo, useEffect } from "react";
import { Effect, BlendFunction } from "postprocessing";
import { Uniform, Vector3, Vector2, Color } from "three";

/**
 * Master quantitative targets from empirical measurements across all 38 reference frames.
 */
export const STYLE_TARGETS = {
  meanSaturation: 0.488,
  rmsContrast: 0.207,
  p1Luminance: 0.081,
  shadowHue: 298.2, // degrees
  litHue: 345.0, // degrees
  shadowTintHex: "#2c2448",
  highlightTintHex: "#fff4d8",
  inkColorHex: "#030303",
} as const;

export interface GradeParams {
  /** 7-point S-curve values corresponding to knot X = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0] */
  ky: number[];
  /** Saturation multiplier across [shadows, mids, highlights] */
  sat: [number, number, number];
  /** Shadow tint (Cb, Cr) zero-luma offset in sRGB space */
  tintS: [number, number];
  /** Midtone tint (Cb, Cr) zero-luma offset in sRGB space */
  tintM: [number, number];
  /** Highlight tint (Cb, Cr) zero-luma offset in sRGB space */
  tintH: [number, number];
  /** Vignette: [strength, startRadius] */
  vig: [number, number];
}

const FRAG_SHADER = /* glsl */ `
uniform float gradeKy[7];
uniform float gradeKm[7];
uniform vec3 gradeSat;       // x = shadows, y = mids, z = highlights
uniform vec3 gradeTintS;     // zero-luma RGB offsets in sRGB space
uniform vec3 gradeTintM;
uniform vec3 gradeTintH;
uniform vec2 gradeVig;       // x = strength, y = start radius
uniform float gradeAmount;   // 0 = bypass, 1 = full

vec3 gradeEncode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

vec3 gradeDecode(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}

float gradeHermite(float v, float x0, float x1, float y0, float y1, float m0, float m1) {
  float h = x1 - x0, t = (v - x0) / h, t2 = t * t, t3 = t2 * t;
  return (2.0 * t3 - 3.0 * t2 + 1.0) * y0
       + (t3 - 2.0 * t2 + t) * h * m0
       + (-2.0 * t3 + 3.0 * t2) * y1
       + (t3 - t2) * h * m1;
}

float gradeCurve(float v) {
  v = clamp(v, 0.0, 1.0);
  if (v < 0.1)  return gradeHermite(v, 0.0, 0.1, gradeKy[0], gradeKy[1], gradeKm[0], gradeKm[1]);
  if (v < 0.25) return gradeHermite(v, 0.1, 0.25, gradeKy[1], gradeKy[2], gradeKm[1], gradeKm[2]);
  if (v < 0.5)  return gradeHermite(v, 0.25, 0.5, gradeKy[2], gradeKy[3], gradeKm[2], gradeKm[3]);
  if (v < 0.75) return gradeHermite(v, 0.5, 0.75, gradeKy[3], gradeKy[4], gradeKm[3], gradeKm[4]);
  if (v < 0.9)  return gradeHermite(v, 0.75, 0.9, gradeKy[4], gradeKy[5], gradeKm[4], gradeKm[5]);
  return gradeHermite(v, 0.9, 1.0, gradeKy[5], gradeKy[6], gradeKm[5], gradeKm[6]);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 src = gradeEncode(inputColor.rgb);
  vec3 c = vec3(gradeCurve(src.r), gradeCurve(src.g), gradeCurve(src.b));

  // Rec.709 luma
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  float y = dot(c, W);

  // Soft zone masks
  float wS = 1.0 - smoothstep(0.0, 0.55, y);
  float wH = smoothstep(0.45, 1.0, y);
  float wM = 1.0 - wS - wH;

  // Saturation matrix adjustment around luma Y
  float s = gradeSat.y + (gradeSat.x - gradeSat.y) * wS + (gradeSat.z - gradeSat.y) * wH;
  c = vec3(y) + s * (c - vec3(y));

  // 3-way split toning (shadow lift, highlight gain) with ink protection taper
  float inkTaper = smoothstep(0.05, 0.15, y);
  c += (wS * inkTaper) * gradeTintS + wM * gradeTintM + wH * gradeTintH;

  // Vignette
  vec2 p = uv * 2.0 - 1.0;
  float r = length(p) * 0.70710678;
  c *= 1.0 - gradeVig.x * smoothstep(gradeVig.y, 1.0, r);
  c = clamp(c, 0.0, 1.0);

  outputColor = vec4(gradeDecode(mix(src, c, gradeAmount)), inputColor.a);
}
`;

// BT.709 chroma basis vectors in sRGB-encoded units
const E_CB: [number, number, number] = [0.0, -0.18733, 1.8556];
const E_CR: [number, number, number] = [1.5748, -0.46813, 0.0];

export const tintRGB = (cb: number, cr: number): Vector3 =>
  new Vector3(
    cb * E_CB[0] + cr * E_CR[0],
    cb * E_CB[1] + cr * E_CR[1],
    cb * E_CB[2] + cr * E_CR[2]
  );

/** Convert a target hex color to zero-luma (Cb, Cr) offsets */
export function colorToCbCr(hex: string | number | Color, strength = 1.0): [number, number] {
  const col = hex instanceof Color ? hex : new Color(hex);
  const r = col.r;
  const g = col.g;
  const b = col.b;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const cb = (b - y) / 1.8556;
  const cr = (r - y) / 1.5748;
  return [cb * strength, cr * strength];
}

/** 7 fixed knot positions along the tonal axis */
export const KX = [0.0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0];

/** Compute monotone Fritsch-Carlson tangents for the 7 knots */
export function monoTangents(ky: number[]): number[] {
  const n = KX.length;
  const h: number[] = [];
  const d: number[] = [];
  const m = new Array(n).fill(0);

  for (let k = 0; k < n - 1; k++) {
    h.push(KX[k + 1] - KX[k]);
    d.push((ky[k + 1] - ky[k]) / h[k]);
  }
  m[0] = d[0];
  m[n - 1] = d[n - 2];

  for (let k = 1; k < n - 1; k++) {
    if (d[k - 1] * d[k] <= 0) {
      m[k] = 0;
      continue;
    }
    const w1 = 2 * h[k] + h[k - 1];
    const w2 = h[k] + 2 * h[k - 1];
    m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
  }
  return m;
}

// =========================================================================
// STYLE.MD PRESETS
// =========================================================================

/**
 * Master Animato Look:
 * - P1 luminance floor = 0.081
 * - RMS Contrast = ~0.207 via S-curve slope
 * - Mean Saturation = ~0.488
 * - Shadow Tint: Cool purple-blue #2c2448 (hue ~298.2°)
 * - Highlight Tint: Warm golden amber #fff4d8 (hue ~345.0°)
 */
export const GRADE_ANIMATO: GradeParams = {
  // Deep black floor at 0.081, photographic film shoulder roll-off to target contrast 0.207
  ky: [0.070, 0.170, 0.350, 0.540, 0.760, 0.900, 0.980],
  sat: [1.38, 1.55, 1.60],
  // Shadow tint towards cool purple-blue (hue ~298.2°)
  tintS: [0.170, -0.100],
  tintM: [0.0, 0.0],
  // Highlight tint towards warm golden peach (hue ~345.0°)
  tintH: [0.005, 0.022],
  vig: [0.10, 0.45],
};

export const GRADE_DAY: GradeParams = {
  ky: [0.0345, 0.1828, 0.3812, 0.6605, 0.8814, 0.9631, 1.0],
  sat: [0.9831, 1.2727, 1.4573],
  tintS: [-0.0291, 0.0411],
  tintM: [0.0376, -0.0104],
  tintH: [0.0144, -0.0047],
  vig: [0.1, 0.45],
};

export const GRADE_GOLDEN: GradeParams = {
  ky: [0.0311, 0.1877, 0.4017, 0.6754, 0.875, 0.9582, 1.0],
  sat: [0.8316, 0.8799, 1.7061],
  tintS: [0.0528, 0.0004],
  tintM: [0.0583, -0.0003],
  tintH: [0.0, 0.0],
  vig: [0.16, 0.4],
};

export const GRADE_NIGHT: GradeParams = {
  ky: [0.068, 0.120, 0.220, 0.420, 0.680, 0.850, 0.950],
  sat: [1.10, 1.05, 1.20],
  tintS: [0.045, -0.010],
  tintM: [0.025, -0.005],
  tintH: [-0.010, 0.015],
  vig: [0.22, 0.35],
};

export const GRADE_INTERIOR: GradeParams = {
  ky: [0.075, 0.170, 0.360, 0.600, 0.820, 0.940, 1.0],
  sat: [1.02, 1.10, 1.18],
  tintS: [0.015, 0.002],
  tintM: [0.005, 0.005],
  tintH: [-0.012, 0.010],
  vig: [0.12, 0.50],
};

export const GRADES = {
  animato: GRADE_ANIMATO,
  day: GRADE_DAY,
  golden: GRADE_GOLDEN,
  night: GRADE_NIGHT,
  interior: GRADE_INTERIOR,
} as const;

export type GradePresetName = keyof typeof GRADES;

/** Helper to construct GradeParams with customized parameters */
export function createGradeParams({
  p1Luminance = STYLE_TARGETS.p1Luminance,
  meanSaturation = STYLE_TARGETS.meanSaturation,
  shadowTintHex = STYLE_TARGETS.shadowTintHex,
  highlightTintHex = STYLE_TARGETS.highlightTintHex,
  vignette = [0.14, 0.45] as [number, number],
}: {
  p1Luminance?: number;
  meanSaturation?: number;
  shadowTintHex?: string;
  highlightTintHex?: string;
  vignette?: [number, number];
} = {}): GradeParams {
  const satScale = meanSaturation / 0.488;
  return {
    ky: [p1Luminance, 0.185, 0.380, 0.640, 0.850, 0.950, 1.0],
    sat: [1.05 * satScale, 1.15 * satScale, 1.25 * satScale],
    tintS: colorToCbCr(shadowTintHex, 0.35),
    tintM: [0, 0],
    tintH: colorToCbCr(highlightTintHex, 0.25),
    vig: vignette,
  };
}

export class GradeEffect extends Effect {
  constructor(params: GradeParams = GRADE_ANIMATO, amount = 1.0) {
    super("GradeEffect", FRAG_SHADER, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["gradeKy", new Uniform(params.ky.slice())],
        ["gradeKm", new Uniform(monoTangents(params.ky))],
        ["gradeSat", new Uniform(new Vector3(...params.sat))],
        ["gradeTintS", new Uniform(tintRGB(...params.tintS))],
        ["gradeTintM", new Uniform(tintRGB(...params.tintM))],
        ["gradeTintH", new Uniform(tintRGB(...params.tintH))],
        ["gradeVig", new Uniform(new Vector2(...params.vig))],
        ["gradeAmount", new Uniform(amount)],
      ]),
    });
  }

  set(p: GradeParams, q?: GradeParams, t = 0) {
    const L = (a: number, b: number) => a + (b - a) * t;
    const r: GradeParams = q
      ? {
          ky: p.ky.map((v, i) => L(v, q.ky[i])),
          sat: [L(p.sat[0], q.sat[0]), L(p.sat[1], q.sat[1]), L(p.sat[2], q.sat[2])],
          tintS: [L(p.tintS[0], q.tintS[0]), L(p.tintS[1], q.tintS[1])],
          tintM: [L(p.tintM[0], q.tintM[0]), L(p.tintM[1], q.tintM[1])],
          tintH: [L(p.tintH[0], q.tintH[0]), L(p.tintH[1], q.tintH[1])],
          vig: [L(p.vig[0], q.vig[0]), L(p.vig[1], q.vig[1])],
        }
      : p;

    const u = this.uniforms;
    u.get("gradeKy")!.value = r.ky.slice();
    u.get("gradeKm")!.value = monoTangents(r.ky);
    (u.get("gradeSat")!.value as Vector3).set(...r.sat);
    u.get("gradeTintS")!.value = tintRGB(...r.tintS);
    u.get("gradeTintM")!.value = tintRGB(...r.tintM);
    u.get("gradeTintH")!.value = tintRGB(...r.tintH);
    (u.get("gradeVig")!.value as Vector2).set(...r.vig);
  }

  get amount(): number {
    return this.uniforms.get("gradeAmount")!.value as number;
  }
  set amount(v: number) {
    this.uniforms.get("gradeAmount")!.value = v;
  }
}

/** Set the grade preset on a GradeEffect instance */
export function gradeFor(fx: GradeEffect, preset: GradePresetName | GradeParams, amount = 1.0) {
  const params = typeof preset === "string" ? GRADES[preset] : preset;
  fx.set(params);
  fx.amount = amount;
}

/** React component for declarative use inside <EffectComposer> */
export const ColorGrade: React.FC<{
  preset?: GradePresetName | GradeParams;
  amount?: number;
}> = ({ preset = "animato", amount = 1.0 }) => {
  const initialParams = typeof preset === "string" ? GRADES[preset] : preset;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const gradeEffect = useMemo(() => new GradeEffect(initialParams, amount), []);

  useEffect(() => {
    const params = typeof preset === "string" ? GRADES[preset] : preset;
    gradeEffect.set(params);
    gradeEffect.amount = amount;
  }, [gradeEffect, preset, amount]);

  useEffect(() => {
    return () => gradeEffect.dispose();
  }, [gradeEffect]);

  return React.createElement("primitive", { object: gradeEffect, dispose: null });
};
