// Remotion Composition Component for Video 1:
// "The Only Surgery in History with a 300% Mortality Rate 💀"
// Pure 1080x1920 vertical composition, 4x MSAA, razor-sharp subjects,
// rich Victorian 3D amphitheater, and dynamic sound design.

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  getInputProps,
  useCurrentFrame,
  Audio,
  staticFile,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import {
  EffectComposer as PPComposer,
  RenderPass,
  EffectPass,
  BlendFunction,
  BloomEffect,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt } from "./story";

export const SURGERY_FRAMES = TOTAL;

type PostToggles = {
  ink: boolean;
  lens: boolean;
  pre: boolean;
  bloom: boolean;
  grade: boolean;
  grain: boolean;
};

const toggles = (): PostToggles => ({
  ink: true,
  lens: true,
  pre: true,
  bloom: true,
  grade: true,
  grain: false,
  ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}),
});

/** Bloom for emissive brass gas lamps and glints */
const makeBloom = () => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.45,
    luminanceThreshold: 1.0,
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

const fwd = new THREE.Vector3(),
  fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("surgery kit"));
  useEffect(() => {
    loadKit().then((k) => {
      setKit(k);
      continueRender(handle);
    });
  }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      lens: new LensBlur({ maxCoC: 20 }),
      bloom: makeBloom(),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
      grain: new GrainEffect({ amount: 0.015, cellPx: 1.0 }),
    }),
    [camera, scene]
  );
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const composer = useMemo(() => {
    // 4x MSAA for crisp clean geometric edges
    const c = new PPComposer(gl, { multisampling: 4 });
    c.addPass(new RenderPass(scene, camera));
    if (on.ink) c.addPass(fx.ink);
    if (on.lens && on.pre) c.addPass(new EffectPass(camera, fx.lens.pre));
    if (on.lens) c.addPass(new EffectPass(camera, fx.lens.main));
    const mergedEffects = [];
    if (on.bloom) mergedEffects.push(fx.bloom);
    mergedEffects.push(fx.tone);
    if (on.grade) mergedEffects.push(fx.grade);
    if (on.grain) mergedEffects.push(fx.grain);
    if (mergedEffects.length > 0) {
      c.addPass(new EffectPass(camera, ...mergedEffects));
    }
    return c;
  }, [gl, scene, camera, fx, on]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame((_, delta) => {
    composer.render(delta);
  }, 1);

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);

  // Depth of field focus plane
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f));
  else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;

  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.grain.seed = f;

  return (
    <>
      <primitive object={world.root} dispose={null} />
    </>
  );
};

const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({
  id,
  kit,
  alpha,
}) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows
      gl={{
        antialias: false,
        stencil: false,
        powerPreference: "high-performance",
        toneMappingExposure: 1.0,
      }}
      camera={{ fov: 40, near: 0.2, far: 200 }}
    >
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const SurgeryShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  if (!kit) return null;

  const flash =
    f >= FLASH_AT && f < FLASH_AT + 4
      ? [1, 0.75, 0.45, 0.2][f - FLASH_AT]
      : 0;

  return (
    <AbsoluteFill style={{ background: "#1a120e" }}>
      {layersAt(f).map((l, i) => (
        <ShotView
          key={i ? "over" : "base"}
          id={l.id}
          kit={kit}
          alpha={l.alpha}
        />
      ))}
      {flash > 0 && (
        <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />
      )}
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
