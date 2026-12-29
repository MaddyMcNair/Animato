/**
 * Look & Post-Processing Module for Animato.
 * 
 * Provides:
 * - 3D geometry ink outlines with normal and depth-jump edge detection (#030303)
 * - Pin-sharp foreground with selective background lens blur
 * - Quantitative color grading matched to STYLE.md (S-curve, shadow purple-blue lift, golden gain)
 * - Unified PostProcessing pipeline component
 */

export {
  NOINK,
  NOINK_LAYER,
  NOINK_LEGACY,
  InkPass,
  noInkFallback,
  Ink,
  type InkOptions,
} from "./ink";

export {
  LensBlur,
  LensBlurEffect,
  GrainEffect,
  LensBlurPass,
  type LensBlurOptions,
} from "./lensblur";

export {
  STYLE_TARGETS,
  GradeEffect,
  GRADE_ANIMATO,
  GRADE_DAY,
  GRADE_GOLDEN,
  GRADE_NIGHT,
  GRADE_INTERIOR,
  GRADES,
  gradeFor,
  createGradeParams,
  monoTangents,
  tintRGB,
  colorToCbCr,
  KX,
  ColorGrade,
  type GradeParams,
  type GradePresetName,
} from "./grade";

export {
  PostProcessing,
  type PostProcessingProps,
} from "./PostProcessing";
