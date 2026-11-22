# UNIVERSAL VISUAL RULES

1. **Character Visual Anatomy**:
   - 2D / 2.5D flat bean or egg-shaped cartoon characters standing in a 3D toon world.
   - Proportions: ~3.5 heads tall, thin noodle/stick limbs (~0.08 to 0.12 head width ratio).
   - Plum ink contour outline: `#241726` with dynamic pressure-sensitive thick-and-thin linework.
   - Face System: 14 distinct expressions (neutral, happy smirk, shocked wide-eye, panic sweating, angry frown, smug side-eye, open scream, deadpan, thinking, crying, relieved, dizzy, suspicious squint, exhausted).
   - Clothing & Props: Detailed outfits with painted seams, creases, buttons, collars, and specific held props.
   - Rendering Layer: Character billboard cards reside on the `NOINK` render layer (they have their own baked 2D ink) and face camera (or clamped Y-rotation).
   - Lighting & Shadows: Characters receive scene light/tint and cast soft ground and wall contact shadows (`blobMaterial` / depth shadow plane).

2. **3D World & Hand-Crafted Materials**:
   - Environment built from CC0 GLB models (`public/models/*.glb`) and procedural meshes.
   - Textures painted in code via Canvas2D (e.g. rich wood grain with planks, herringbone/checker tiles, masonry stone).
   - Materials shaded with two-tone cel shading (`MeshLambertMaterial` / `MeshPhongMaterial` mapped through step/half-tone ramps).

3. **Lighting & Atmosphere**:
   - Strong warm key light (golden/amber: ~5000K-3500K) paired with cool blue/purple ambient shadows and lift (~8500K).
   - High contrast between lit faces and shadow recesses.
   - Light pools and warm window highlights that also illuminate and cast light on characters.

4. **Ink Edge Post-Processing**:
   - Global ink-edge post-process pass detecting depth jumps, surface normals, and luminance creases on 3D geometry.
   - Clean dark ink lines (#030303) matching the hand-drawn comic style.
   - Threshold calibrated so ink lines stay crisp across both near and distant geometry.

5. **Pin-Sharp Subjects vs Background Depth-of-Field**:
   - Foreground subjects, characters, face details, and held props must ALWAYS remain razor-sharp.
   - Depth-of-field / blur must ONLY apply to distant background scenery.
   - The blur pass must NEVER erase or muddy the ink outlines (Ink lines composited over or masked from blur).

6. **Color Grading & Dynamic Range**:
   - Saturated, vibrant storybook tones.
   - Deep darks (1st percentile luminance low), crisp whites without clipping highlights.
   - Balanced color grade matching measured reference values from `STYLE.md`.
