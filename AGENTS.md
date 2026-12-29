# Project Rules & Guidelines: Animato

This project enforces **UNIVERSAL RULES** and **UNIVERSAL VISUAL RULES** for 3D animated shorts rendered in Remotion with React Three Fiber. All future videos must strictly adhere to these standards.

---

## UNIVERSAL RULES
1. **Deterministic Animation**: Animate ONLY with `useCurrentFrame()` and `interpolate()`. NEVER use `useFrame`.
2. **Remotion 3D Sequence Layout**: Always use `<Sequence layout="none">` inside the 3D `<Canvas>`.
3. **Asset Loading**: Load 3D models exclusively from `/public/models` as `.glb` files using `staticFile("models/...")` with `@react-three/drei`'s `useGLTF` or Three.js `GLTFLoader`. Register all CC0 models in `public/models/manifest.json`.
4. **Dimensions & FPS**: 1080x1920 (9:16 vertical), 30 fps. Final render `--scale 1.3333` (1440x2560 2K) at CRF 16.
5. **Hardware Protection**: Always render with `--concurrency 1`, ANGLE WebGL renderer (`--gl angle`), video format `jpeg`/`h264`.
6. **Camera Motion & Vertical Frustum Alignment**:
   - All key narrative subjects, actors, props, and opposing forces must be positioned within the narrow 9:16 vertical view cone (~20.7° horizontal FOV). Keep narrative subjects within $|X| \le 1.6$ at close/mid ranges.
   - Smooth continuous camera easing (0.75s symmetric cubic curves) and holds; no abrupt hard cuts.
   - Framing Hierarchy & Scale: Decrease character screen height by 25% from old ECU rules: characters must occupy 35%–50% of screen height (never suffocating 65%–75%), giving breathing room for rich surrounding environments and vertical frustum alignment (|X| <= 1.6). Camera distance Z placed at 2.2m–3.2m in medium shots. Punch-ins on comedic punchlines must not exceed 55% screen height.
7. **Modular Folder Structure**:
   - `src/camera`: Camera controllers, easing curves, vertical 9:16 view tracking.
   - `src/world`: High-density 3D sets, TwoTone cel shading (`uShadeLift >= 0.16`), painted textures, wave physics, drifting clouds, birds, and smoke particles.
   - `src/characters`: Volumetric characters with gradient shading, specular highlights, 14 expressions, 4-frame blinks, reflective eyes, dynamic talking/chewing articulation, and articulated hands with fingers.
   - `src/post`: Post-processing pipeline (ink edges, selective background blur, cyan rim lighting, bloom, color grading).
   - `src/captions`: Word-by-word synced uppercase kinetic captions (70px @ 1080p, black stroke, y: 1320) with zero-gap bridging and keyword pop highlights.
   - `src/shots`: Shot timelines, compositions, sequence assembly.
8. **Layered Sound Design & Music Mix**:
   - Every video must feature balanced background music ducked under the voiceover (~0.20 volume) + synchronized comedic/physical foley sound effects (chewing, crunches, footsteps, clinks, whooshes, gunshots) and ambient nature/environmental sounds. Never deliver voiceover in complete silence.
9. **Asset Sourcing**: When a story requires new 3D props, furniture, buildings, or characters not present in `/public/models`, proactively fetch/download CC0 GLB assets into `public/models/` and register them in the manifest.
10. **Speech Pacing & Universal 0.5s Pause**: Voiceover rate must be paced moderately (`rate="+18%"` to `"+22%"` instead of hyper-fast `+48%`), making speech ~0.5s slower per line for natural articulation, with a mandatory 0.5s pause between sentences for comedic breathing room and scene transition clearance.
11. **One Sentence = One Distinct Scene**: Every individual sentence of dialogue/narration must have its own distinct visual scene, camera angle, environment, and perspective. Never keep the camera or set static across multiple sentences.
12. **Scene Transitions**: Seamless cinematic transitions (dynamic whip pans with speed lines, scale zoom punches, directional wipes, or flash cuts) must bridge consecutive sentence scenes.
13. **Mount & Creature Style Consistency**: Non-human animal characters, mounts, or creatures must NEVER be raw 3D polygon primitives or static assets. They must be authored as articulated 2.5D Canvas2D cut-out rigs (`horseParts.tsx` / `charparts.ts`) matching human characters: `#241726` plum ink lines, TwoTone cel shading, specular highlights, 4-frame blinks, and multi-segment articulated limbs.
14. **Active World Travel vs Static Gallop**: Galloping/running characters or vehicles must NEVER animate in a static single location. Traveling beats must feature multi-plane parallax scrolling sets (distant terrain, midground colonnades/trees, scrolling fences, ground decals, wind streaks) and multi-biome montages (e.g., forest wilderness -> ancient empire cities) to visually demonstrate distance.
15. **Literal Physical Action Staging & Zero Moonwalking**:
    - Actions spoken in dialogue/narration must be literally and physically staged on screen:
    - ZERO MOONWALKING / ZERO TREADMILL WALKING: If a character has active leg stride animation (`stride > 0`), they MUST have non-zero spatial velocity ($\Delta X$ or $\Delta Z$) physically displacing their body across coordinates at a speed matching their stride cadence ($v \ge 0.4\text{m/s}$). If an actor is talking, thinking, or reacting in place, their legs MUST be planted firmly on the ground (`stride: 0`) using arm gestures, blinks, head turns, and torso breathing. Walking in place like a treadmill or moonwalk is an automatic HARD GATE FAILURE.
    - Thrown/catapulted characters must follow an airborne arc and land sprawled or seated flat on the dirt floor (`sit: true`, `Y ≈ 0.02`) flanked by 2.5D dust clouds (never occluding 3D translucent spheres).
    - Mounted riders must be seated firmly inside the saddle (`sit: true`) with saddle-synchronized pelvis kinematics (`gallopSaddlePose`) absorbing stride bob and pitch.
    - Action progressions (calming mount, turning 180° into the sun, dropping cloaks flat onto dirt) must visually precede mounts.
16. **Ground Shadow Mechanics & Narrative Camera Tilts**: Story beats hinging on shadows must maintain strict physical alignment with the sun (e.g., east sun -> shadow cast west on dirt). Ground shadows must composite onto an offscreen canvas in a single pass to eliminate dark overlapping alpha seams. Camera moves must execute steep downward tilts (`el: 25° -> 38°`) to frame both subject and shadow within the 9:16 view cone.
17. **9:16 Frustum Co-Presence & Anti-Occlusion**: In 9:16 vertical video, co-present subjects or props (e.g., character alongside a monument or plinth) must be placed with tight horizontal separation ($|X_1 - X_2| \le 0.75\text{m}$) to prevent subjects from being cropped off-screen. Props and monuments must never intersect or bisect character bounding boxes.
18. **Literal Narrative Set Theming & STRICT BAN ON BASIC SHAPES**:
    - Sets must never feature generic, flat steel-grey, or empty walls. Every single scene must have an environment specifically themed to the spoken narrative (e.g. beach narrative = boardwalk, distant ocean, palm trees, sun; military = drill hall with duty boards, arched windows, pendant lamps; art class = classroom with student easels and color charts; TV broadcast = studio with camera, truss, tally light).
    - STRICT BAN ON BASIC PRIMITIVE SHAPES FOR REAL OBJECTS: Never use raw geometric primitives (e.g., cones for trees, plain cylinders for trunks, single-color box blocks for buildings or houses). All organic and environmental assets (trees, grass tufts, foliage, buildings, cobblestones, barrels, furniture) must be either real textured CC0 3D models from `public/models/` or multi-layered, authentic Canvas2D painterly rigs with botanical boughs, bark grain, individual multi-tone grass blades, and stone bevels.
    - Character travel/walking terrain must be physically separated from water/hazards: characters walking near oceans must be staged on a raised wooden boardwalk ($Y = 0.0, Z = 7.4$) with guardrails, with the sand beach ($Y = -0.35$) and ocean plane ($Y = -0.45, Z \le 0.1$) placed safely below and $> 3.2\text{m}$ behind them.
19. **Sub-Scene Cut Synchronization**:
    - When a sentence or narrative beat spans two sub-locations (e.g., Take A: Daytona Beach -> Take B: Orlando Woodshop), the set transition cut in `set.tsx` must be mathematically synchronized to the exact word boundary timestamp (`W(shot, word)`), NOT an arbitrary frame. Camera keys (`takes.ts`), visual transitions (`FLASHES`), and character poses (`stage.ts`) must transition in lockstep with the background set.
20. **Inverted-Hull Outline Shading**:
    - All 3D objects, props, and furniture (boxes, cylinders, easels, workbenches, TV cabinets, lamps) must feature dark plum (`#241726`) ink contour outlines.
    - CRITICAL SHADER REQUIREMENT: The outer expansion mesh must ALWAYS use `material={INK_OUTLINE_MAT}` with `side: THREE.BackSide`. NEVER use front-facing `material={INK_MAT}` on the expanded shell, or it will completely encase and occlude the inner colored mesh as a solid black blob.
21. **Seated Character Kinematics & Seat Depth Staging**:
    - Characters with `sit: true` have pelvis kinematics elevating hips to $Y \approx 0.49\text{m} - 0.50\text{m}$ with legs dangling down.
    - Seating surfaces (chairs, benches, bed mattresses) must be placed with their top resting surface at $Y \approx 0.48\text{m} - 0.50\text{m}$.
    - Depth alignment: The seating prop must be positioned BEHIND the character ($Z_{\text{prop\_center}} = Z_{\text{character}} - \frac{\text{depth}}{2}$), so the character sits naturally on the front edge and their legs dangle unoccluded down the front face, NEVER inside the middle of a prop bounding box that clips their waist.
22. **Zero-Credit Paid Asset Preservation**:
    - Never re-synthesize TTS audio with paid third-party APIs (e.g., ElevenLabs) if audio assets already exist or if the user requests changes to visuals, animation, or backgrounds. Always preserve existing `voice.wav` and `music.wav`.
23. **Google TTS Umbriel & Emotional Delivery**:
    - When generating or synthesizing voiceover audio for any new video, use Google Cloud / Gemini TTS voice **Umbriel** with rich emotional inflection, dynamic pitch/rate modulation, and conversational acting.
24. **Strict On-Demand Google Drive Uploads**:
    - NEVER automatically upload files to Google Drive. ONLY upload files to Google Drive when explicitly instructed by the user.

---

## UNIVERSAL VISUAL RULES
1. **Character Style & Volumetric Dimensionality**:
   - 2.5D stylized characters (~3.5 heads tall) with thick plum `#241726` ink outlines. Characters are NEVER flat single-color fills; they must feature internal gradient shading, specular highlights (snout, cheeks, brow), authentic texture details, and dimensional depth. Glossy reflective cartoon eyes with white specular highlight dots and natural 4-frame blinks (`lidAt`).
2. **Living Micro-Motion & Articulation**:
   - Zero static frames. Characters continuously display breathing micro-motion, natural blinks, active eye looks, dynamic talking/chewing articulation (elastic mouth shapes, bulging cheeks, jaw movement, tongue/teeth), and dynamic hand/arm gestures (`point`, `palm`, `chin`, `shrug`) with distinct fingers and marching leg strides.
3. **Daylight & Room Atmosphere**:
   - Default to bright, cheerful morning daylight. Three-tone sky gradients with glowing sun and drifting procedural clouds. Rooms feature warm golden-oak hardwood floors (`#cca06e`), bright cream/linen walls (`#f8f6f0`), white moulding. TwoTone Lambert shading with lifted lavender shadows (`uShadeLift >= 0.16`, hue 298°) and warm golden key sun (intensity 5.5+, hue 345°). Never produce gloomy dark mode rooms unless night is requested.
4. **Generous & Dense 3D Set Dressing (Real Models & Rich Assets)**:
   - Sets must never be bare, primitive, or toy-like. Absolutely no raw cones or cylinders masquerading as trees. Generously dress foregrounds (real textured 3D grass tufts, blooming wildflowers, gravel, fences), midground architecture (brick facades, stone chimneys, real CC0 buildings and barrels), and background vistas (authentic layered mountain ridges with pine forests). All props must feel tangible, physical, and textured.
5. **Clean Contact Shadows**:
   - Ground contact shadows MUST be smooth feathered 5-stop radial gradients on transparent basic materials (`transparent: true, depthWrite: false`), never opaque rectangular boxes.
6. **Ink Outlines & Layer Isolation**:
   - Global ink-edge post-process pass on 3D geometry with dark (#030303) ink lines. Billboard characters, effect cards, and sky meshes must reside on `layers.set(NOINK)` so billboard quad edges are never stroked by the edge detector.
7. **Pin-Sharp Foreground vs Selective Blur**:
   - Foreground subjects, characters, face details, and ink outlines are NEVER erased or muddied by blur. Depth-of-field applies only to distant backgrounds with dynamic target focus tracking.
8. **Grade & Rim Lighting**:
   - Saturated, rich contrast, deep darks matching `STYLE.md`. Sharp cyan/sky rim light popping character and foliage silhouettes off the background.
9. **Subagent Team Verification**:
   - Always execute the 4-agent production team: Director (`pro`, camera & pacing), Logic Verifier (collision & kinematics), World Builder (2.5D sets & props), and Animation Quality Judge (`pro`, 5-dimension multimodal scoring). Never ship without `GATES: PASS hard=0 waived=0 warnings=0`.
