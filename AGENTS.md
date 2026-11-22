# Project Rules & Guidelines: Animato

This project enforces **UNIVERSAL RULES** and **UNIVERSAL VISUAL RULES** for 3D animated shorts rendered in Remotion with React Three Fiber.

---

## UNIVERSAL RULES
1. **Deterministic Animation**: Animate ONLY with `useCurrentFrame()` and `interpolate()`. NEVER use `useFrame`.
2. **Remotion 3D Sequence Layout**: Always use `<Sequence layout="none">` inside the 3D `<Canvas>`.
3. **Asset Loading**: Load 3D models exclusively from `/public/models` as `.glb` files using `staticFile("models/...")` with `@react-three/drei`'s `useGLTF` or Three.js `GLTFLoader`.
4. **Dimensions & FPS**: 1080x1920 (9:16 vertical), 30 fps. Final render `--scale 1.3333` (1440x2560 2K) at CRF 16.
5. **Hardware Protection**: Always render with `--concurrency 1`, ANGLE WebGL renderer (`--gl angle`), video format `jpeg`.
6. **Camera Motion**: No abrupt hard cuts; smooth continuous camera easing and holds.
7. **Modular Folder Structure**:
   - `src/camera`: Camera controllers, easing curves, shot tracking.
   - `src/world`: 3D rooms, geometry, GLB props, painted textures (wood grain, tiles), lights, shadows.
   - `src/characters`: Bean/egg-head billboard characters, 14-expression face system, clothing, held props.
   - `src/post`: Post-processing pipeline (ink edges, selective background blur, bloom, color grading).
   - `src/captions`: Word-by-word synced kinetic captions.
   - `src/shots`: Shot timelines, compositions, sequence assembly.

---

## UNIVERSAL VISUAL RULES
1. **Character Style**: 2.5D flat bean/egg characters (~3.5 heads tall, thin limbs) in a 3D world. Plum `#241726` thick-thin ink outlines. 14 face expressions. Billboard planes on `NOINK` layer receiving scene light and casting soft ground/wall shadows.
2. **3D World**: CC0 GLBs (`public/models/*.glb`) + procedural meshes with Canvas2D painted textures (wood grain, tiles) and two-tone cel shading.
3. **Lighting**: Warm golden key light with cool blue/purple ambient shadows and lift.
4. **Ink Outlines**: Edge-detection post-process pass on 3D geometry with dark (#030303) ink lines.
5. **Pin-Sharp Foreground**: Blur/depth-of-field applies ONLY to distant background; subjects and ink outlines are never erased or muddied by blur.
6. **Grade**: Saturated, rich contrast, deep darks matching `STYLE.md`.
