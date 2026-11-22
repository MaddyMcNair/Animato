# UNIVERSAL RULES

1. **Deterministic Animation**:
   - Animate ONLY with `useCurrentFrame()` and `interpolate()` (or springs computed from current frame).
   - NEVER use `useFrame` or real-time `requestAnimationFrame` hooks anywhere in Remotion 3D components.

2. **Remotion 3D Sequence Layout**:
   - Always use `<Sequence layout="none">` inside the 3D `<Canvas>` or `<ThreeCanvas>`.
   - Never let Remotion wrap 3D Three.js components inside default HTML `<div>` containers.

3. **Asset Loading**:
   - Load 3D models exclusively from `/public/models` as `.glb` files using `staticFile("models/...")` with `@react-three/drei`'s `useGLTF` or Three.js `GLTFLoader`.

4. **Composition Dimensions & Frame Rate**:
   - Standard format: 1080x1920 (9:16 vertical), 30 frames per second.
   - Final export scale: `--scale 1.3333` (1440x2560 2K vertical) at CRF 16 (visually lossless).

5. **Laptop Hardware Protection & Render Settings**:
   - Always render with `--concurrency 1` to prevent freezing and memory overload.
   - Use ANGLE WebGL renderer: `Config.setChromiumOpenGlRenderer("angle")` (or `--gl angle`).
   - Video image format: `Config.setVideoImageFormat("jpeg")`.

6. **Camera & Editing Principles**:
   - Avoid abrupt hard cuts unless an intentional 4-frame impact flash occurs.
   - Use continuous gliding camera motion and ease-out moves (peak speed on frame 1, smooth decay).

7. **Modular Code Ownership**:
   - `src/camera`: Camera controllers, easing curves, shot tracking, FOV.
   - `src/world`: 3D rooms, geometry, GLB props, procedural Canvas2D textures (wood grain, tiles, stone), lighting, shadows.
   - `src/characters`: Bean/egg-head billboard characters, limbs, 14-expression face system, clothing, held props.
   - `src/post`: Post-processing pipeline (ink edges, selective background blur, bloom, color grading).
   - `src/captions`: Word-by-word synced kinetic captions.
   - `src/shots`: Shot timelines, compositions, sequence assembly.
