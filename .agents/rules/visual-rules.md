# UNIVERSAL VISUAL RULES

1. **Character Visual Anatomy & Volumetric Dimensionality**:
   - 2.5D stylized characters standing in a 3D toon world (~3.5 heads tall).
   - Plum ink contour outline: `#241726` with dynamic pressure-sensitive linework.
   - **Volumetric Shading**: Characters are NEVER flat 2D color fills. Heads, snouts, cheeks, bodies, and limbs must feature soft internal gradient shading, specular highlight sweeps, and authentic texture details (e.g. dirty snout, hair texture, fabric folds) so they read with cylindrical/spherical volume.
   - **Eyes & Blinks**: Glossy reflective cartoon eyes with white specular highlight dots and natural 4-frame blinks (`lidAt`).
   - **Face System & Articulation**: 14 distinct expressions with dynamic mouth articulation (elastic mouth shapes, jaw drops, cheek bulges during chewing/talking, visible teeth/tongue).
   - **Hands & Limbs**: Single-stroke limbs (~0.055 head width) with fully articulated hands featuring distinct fingers and dynamic gesture poses (`point`, `palm`, `chin`, `shrug`), plus 4-phase marching leg strides for troops.
   - **Render Layer**: Character billboard cards must reside on `layers.set(NOINK)` (they have their own baked 2D ink) and face the camera.
   - **Lighting & Shadows**: Characters receive scene light/tint and cast soft feathered 5-stop radial gradient contact shadows on transparent basic materials (`transparent: true, depthWrite: false`).

2. **3D World, Vertical Frustum Alignment & Hand-Crafted Materials**:
   - **9:16 Vertical Viewport Alignment**: All key narrative assets (characters, props, buildings, opposing forces, background ships) must be positioned within the vertical 9:16 view cone (~20.7° horizontal FOV). Keep narrative subjects within $|X| \le 1.6$ at close/mid ranges.
   - Environment built from CC0 GLB models (`public/models/*.glb`) and procedural meshes, registered in `public/models/manifest.json`.
   - Textures painted in code via Canvas2D (e.g. rich cedar wood grain, cobblestone, tilled loam soil with pebbles, plaster).
   - **TwoTone Cel Shading**: Materials shaded with two-tone cel shading (`twoTone(MeshLambertMaterial, liftK >= 2.0)`).
   - **Shadow Luminance Floor**: Cast and form shadows must maintain a luminance floor of $\ge 0.16$ via `uShadeLift` and `liftK >= 2.0`, with lavender/cool shadow tint `(0.37, 0.22, 0.38)` (hue 298°).

3. **Lighting & Atmosphere**:
   - Cinematic 3-point lighting:
     - Strong warm key sun (golden peach: hue ~345°, intensity 5.5+).
     - Sharp cyan/sky rim light along character and plant contours, popping them off dark terrain.
     - Lifted soft lavender ambient shadow floor (`uShadeLift >= 0.16`).
   - Atmospheric environmental particles: drifting clouds, chimney smoke puffs, flapping seagull sprites, wave-bobbing watercraft, and waving flags.

4. **Ink Edge Post-Processing**:
   - Global ink-edge post-process pass detecting depth jumps, surface normals, and luminance creases on 3D geometry (`PostProcessing`).
   - Clean dark ink lines (#030303) matching the hand-drawn comic style.
   - Threshold calibrated (`widthNear: 1.45–2.6`, `depthLo: 0.016–0.025`) so ink lines stay crisp across both near and distant geometry.
   - Character billboard cards, effect sprites, and sky meshes must reside on `layers.set(NOINK)`.

5. **Pin-Sharp Subjects vs Background Depth-of-Field**:
   - Foreground subjects, characters, face details, and held props must ALWAYS remain razor-sharp.
   - Depth-of-field / blur must ONLY apply to distant background scenery (`onlyBackground: true`).
   - The blur pass must NEVER erase or muddy ink outlines.
   - **Dynamic Focus Tracking**: LensBlur tracks character 3D position on every frame (`setFocusAtTarget(camera, focusTarget)`), ensuring CoC remains strictly 0 on foreground subjects.

6. **Color Grading & Dynamic Range**:
   - Saturated, vibrant storybook tones matching `STYLE.md`.
   - Deep darks (1st percentile luminance ~0.081), crisp whites without clipping highlights.
   - **Ink Protection Taper**: Shadow split-toning (`tintS`) must taper smoothly between $y = 0.05$ and $y = 0.15$ (`smoothstep(0.05, 0.15, y)`) so cool purple/blue chroma offsets do not clip pure ink lines (`#030303` / `#241726`) or drop P1 below 0.081.

7. **Cinematography & Framing**:
   - Tight MCU/ECU framing during dialogue and comedic beats (characters occupying 60%–75% of screen height).
   - Dynamic camera acceleration on punchlines: +25% to +45% zoom push-in over 15–20 frames, or dynamic crane-outs to reveal scale.
   - 0.75s symmetric cubic easing transitions between shots, zero jarring hard cuts.

8. **Layered Sound Design & Kinetic Captions**:
   - Balanced background music ducked under voiceover (~0.20 volume) + synchronized comedic/physical foley sound effects (chewing, crunches, footsteps, clinks, whooshes, gunshots) and ambient nature/environmental sounds.
   - Bold uppercase kinetic captions (70px @ 1080p, black stroke, $y = 1320$) with zero-gap bridging and keyword pop highlights.

9. **Subagent Team Verification**:
   - Always execute the 4-agent production team: Director (`pro`, camera & pacing), Logic Verifier (collision & kinematics), World Builder (2.5D sets & props), and Animation Quality Judge (`pro`, 5-dimension multimodal scoring). Never ship without `GATES: PASS hard=0 waived=0 warnings=0`.
