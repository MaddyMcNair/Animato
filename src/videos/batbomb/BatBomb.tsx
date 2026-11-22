// Remotion Composition Component for Project X-Ray: The Bat Bomb 🦇💥
// Vertical 1080x1920 9:16 layout, 4x MSAA, razor-sharp cartoon characters,
// lit 3D toon sets, master audio mix, and 1-2 words fast-paced dynamic captions.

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
import { TOTAL, SHOTS, layersAt, dofAt } from "./story";
import wordsData from "../../../voice/batbomb/words.json";

export const BATBOMB_FRAMES = TOTAL;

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

/** Bloom for emissive glows and cartoon flame glints */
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
  const [handle] = useState(() => delayRender("batbomb kit"));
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
    // 4x MSAA for clean geometric edges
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

  // Grade setup
  const shotDef = SHOTS[id - 1] ?? SHOTS[0];
  const lightType =
    shotDef.light === "desert_sunset" ||
    shotDef.light === "candlelight" ||
    shotDef.light === "base_fire" ||
    shotDef.light === "base_sunset"
      ? "golden"
      : "day";
  gradeFor(fx.grade, lightType);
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
      camera={{ fov: 42, near: 0.2, far: 250 }}
    >
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---------------- Caption Chunks Pre-computation ----------------
type WordDef = { w: string; s: number; e: number; line: number };
type Chunk = {
  text: string;
  startFrame: number;
  endFrame: number;
};

const buildChunks = (words: WordDef[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let i = 0;
  while (i < words.length) {
    const w1 = words[i];
    const w2 = words[i + 1];
    // If w2 is on same line and pause is short, group into 2 words
    if (w2 && w2.line === w1.line && w2.s - w1.e < 0.35) {
      chunks.push({
        text: `${w1.w} ${w2.w}`,
        startFrame: Math.floor(w1.s * 30),
        endFrame: Math.ceil(w2.e * 30),
      });
      i += 2;
    } else {
      chunks.push({
        text: w1.w,
        startFrame: Math.floor(w1.s * 30),
        endFrame: Math.ceil(w1.e * 30),
      });
      i += 1;
    }
  }

  // Extend endFrame slightly until next chunk start to avoid rapid blinking
  for (let k = 0; k < chunks.length; k++) {
    const nextStart =
      k + 1 < chunks.length ? chunks[k + 1].startFrame : chunks[k].endFrame + 10;
    chunks[k].endFrame = Math.min(chunks[k].endFrame + 3, nextStart);
  }

  return chunks;
};

const CAPTION_CHUNKS: Chunk[] = buildChunks(wordsData as WordDef[]);

/** Captions Overlay Component positioned at bottom: 22% */
const CaptionsOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const currentChunk = useMemo(() => {
    return CAPTION_CHUNKS.find(
      (c) => frame >= c.startFrame && frame < c.endFrame
    );
  }, [frame]);

  if (!currentChunk) return null;

  // Punchy pop scale when chunk first appears
  const age = frame - currentChunk.startFrame;
  const popScale = age < 3 ? 1.08 - age * 0.027 : 1.0;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: "22%", // Kept clear of top status bar and bottom YouTube Shorts UI!
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          fontFamily:
            'Impact, "Arial Black", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontSize: "66px",
          fontWeight: 900,
          color: "#ffffff",
          textAlign: "center",
          textTransform: "uppercase",
          letterSpacing: "2px",
          WebkitTextStroke: "10px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 6px 18px rgba(0, 0, 0, 0.95)",
          transform: `scale(${popScale})`,
          padding: "0 40px",
          lineHeight: 1.15,
        }}
      >
        {currentChunk.text}
      </div>
    </div>
  );
};

export const BatBombShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  if (!kit) return null;

  return (
    <AbsoluteFill style={{ background: "#1c142c" }}>
      {layersAt(f).map((l, i) => (
        <ShotView
          key={i ? "over" : "base"}
          id={l.id}
          kit={kit}
          alpha={l.alpha}
        />
      ))}
      <CaptionsOverlay frame={f} />
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
