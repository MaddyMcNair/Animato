import React, { useMemo, useEffect, useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import {
  EffectComposer as PPComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  ToneMappingEffect,
  ToneMappingMode,
  BlendFunction,
} from "postprocessing";
import { useCurrentFrame } from "remotion";

import { InkPass, InkOptions } from "./ink";
import { LensBlur, LensBlurOptions, GrainEffect } from "./lensblur";
import {
  GradeEffect,
  GradeParams,
  GradePresetName,
  GRADES,
  GRADE_ANIMATO,
} from "./grade";

export interface PostProcessingProps {
  ink?: boolean;
  inkOptions?: InkOptions;
  blur?: boolean;
  blurOptions?: LensBlurOptions;
  focusDistance?: number;
  focusTarget?: THREE.Vector3;
  blurRadius?: number;
  bloom?: boolean;
  bloomIntensity?: number;
  bloomThreshold?: number;
  toneMapping?: boolean;
  grade?: boolean;
  gradePreset?: GradePresetName | GradeParams;
  gradeAmount?: number;
  grain?: boolean;
  grainAmount?: number;
  multisampling?: number;
}

const makeBloom = (intensity = 0.5, threshold = 1.0) => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity,
    luminanceThreshold: threshold,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) =>
    setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const DEFAULT_FOCUS_TARGET = new THREE.Vector3(-0.35, 1.1, 0.35);

export const PostProcessing: React.FC<PostProcessingProps> = ({
  ink = true,
  inkOptions,
  blur = true,
  blurOptions,
  focusDistance = 4.8,
  focusTarget = DEFAULT_FOCUS_TARGET,
  blurRadius = 1.95,
  bloom = true,
  bloomIntensity = 0.5,
  bloomThreshold = 1.0,
  toneMapping = true,
  grade = true,
  gradePreset = GRADE_ANIMATO,
  gradeAmount = 1.0,
  grain = false,
  grainAmount = 0.015,
  multisampling = 4,
}) => {
  const { gl, scene, camera, size } = useThree();
  const frame = useCurrentFrame();

  const fx = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    return {
      ink: new InkPass(scene, cam, inkOptions),
      lens: new LensBlur({
        focus: focusDistance,
        cInf: blurRadius,
        nearScale: 0.0,
        onlyBackground: true,
        ...blurOptions,
      }),
      bloom: makeBloom(bloomIntensity, bloomThreshold),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(
        typeof gradePreset === "string" ? GRADES[gradePreset] ?? GRADE_ANIMATO : gradePreset,
        gradeAmount
      ),
      grain: new GrainEffect({ amount: grainAmount, cellPx: 1.5 }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, camera]);

  // Clean up passes on unmount
  useEffect(() => {
    return () => {
      fx.ink.dispose();
      fx.bloom.dispose();
      fx.tone.dispose();
      fx.grade.dispose();
      fx.grain.dispose();
    };
  }, [fx]);

  // Build PPComposer pipeline
  const composer = useMemo(() => {
    const c = new PPComposer(gl, { multisampling });
    c.addPass(new RenderPass(scene, camera));

    if (ink) {
      c.addPass(fx.ink);
    }
    if (blur) {
      c.addPass(new EffectPass(camera, fx.lens.pre));
      c.addPass(new EffectPass(camera, fx.lens.main));
    }

    const mergedEffects = [];
    if (bloom) mergedEffects.push(fx.bloom);
    if (toneMapping) mergedEffects.push(fx.tone);
    if (grade) mergedEffects.push(fx.grade);
    if (grain) mergedEffects.push(fx.grain);

    if (mergedEffects.length > 0) {
      c.addPass(new EffectPass(camera, ...mergedEffects));
    }

    return c;
  }, [gl, scene, camera, fx, ink, blur, bloom, toneMapping, grade, grain, multisampling]);

  useEffect(() => {
    return () => composer.dispose();
  }, [composer]);

  // Sync size
  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size]);

  // Update dynamic frame parameters
  if (inkOptions) {
    fx.ink.set(inkOptions);
  }
  if (focusTarget) {
    fx.lens.setFocusAtTarget(camera, focusTarget);
  } else {
    fx.lens.focus = focusDistance;
  }
  fx.lens.cInf = blurRadius;
  fx.grain.seed = frame;

  // Deterministic render in useLayoutEffect (ZERO useFrame, strictly synchronized with useCurrentFrame)
  useLayoutEffect(() => {
    composer.render(1 / 30);
  });

  return null;
};
