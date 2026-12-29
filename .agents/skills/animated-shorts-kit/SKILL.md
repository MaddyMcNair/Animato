---
name: animated-shorts-kit
description: Make viral-style 2D-character / 3D-world animated story shorts (YouTube Shorts, TikTok, Reels) with Antigravity, Three.js, and Remotion. Use when someone wants to plan, script, build, check, or iterate on an animated short — story formula, 20 ready characters, grocery-store and 1930s-downtown sets, camera rules, subagent/swarm orchestration, logic/framing checkers, dual-tier lighting (Lite vs Full), and contact sheet visual verification.
---

# Animated Shorts Kit (Antigravity Edition V2)

A production starter kit for 2.5D cut-out character / 3D-world vertical shorts (1080x1920, 30 fps), proven across real-world historical and explainer shorts.
It gets you to roughly 70–80% of a finished short on day one; creative direction, automated gate verification, premium lighting calibration, and multimodal review do the rest.

---

## 1. Directory & Reference Map

| Folder / File | What | Read it when |
|---|---|---|
| `references/01_WORKFLOW.md` | The 4-step method: references, subagent orchestration, camera direction, and multimodal review | Always first |
| `references/02_STORY_FORMULA.md` | Hook types, 5-beat story arc, details in threes, ending twist, captions, audio mix | Writing the script |
| `references/03_CAMERA_GRAMMAR.md` | Measured camera rules: continuous travel, push-ins on punchlines, 9:16 vertical frustum framing | Planning shots |
| `references/04_SHAPE_GUIDE.md` | Character shapes, head superellipses, variable plum ink outlines, asymmetric details | Building / styling characters |
| `references/05_AGENT_TEAM.md` | Subagent (`invoke_subagent`) and Swarm (`swarm`) configurations, roles, prompts, and model assignments | Building and reviewing versions |
| `references/06_CHECKS.md` | Automated logic & framing gate checklist (zero penetrations, zero off-screen heads) | Before every render |
| `references/07_BASIC_LIGHT.md` | Two-tone lighting rules, warm key / lavender-blue fill, albedo guidelines | Baseline lighting |
| `references/08_PREMIUM_LIGHT.md` | Premium Light system: dual tiers (Lite vs Full), TOD presets, sun cookies, face light shader, measure-compare-prompt loop | Polishing & visual grading |
| `library/characters/` | 20 base characters + 20 historical characters (`charparts.ts` / `rig.tsx`) | Casting your short |
| `library/environments/` | Corner grocery, workshop, 1930s downtown block, vintage cars, props, color palette | Assembling the set |
| `code/` | Tested mini-studio: characters/rig, sets, continuous camera, automated gates, render scripts (`render.ps1`, `render.bat`, `render.command`) | Assembling the video |

---

## 2. Dual-Tier Lighting Architecture (Lite vs Full)

The engine features a dual-tier lighting system switchable via `REMOTION_LOOK`:

| Tier | Environment Variable | Capabilities & Passes | Best Used For |
|---|---|---|---|
| **Lite** (Default) | `REMOTION_LOOK=lite` (or unset) | Full-frame sun shadow map, sun cookies, macro albedo variations, ground contact AO, tone mapping, soft 5-step toon ramp, 4 TOD presets (`day`, `golden`, `workshop`, `indoor`). | Calm daylight stories, broad staging, fast renders. |
| **Full** (Premium) | `REMOTION_LOOK=full` | Lite + per-frame sun-following ball face shading (`faceLight.ts`), brush-like line weight ribbon (thick lower-right, thin upper-left), heavy wedge eyebrows, bold black glasses. Webpack automatically swaps `engine/chars` for `engine/chars_full`. | Close-up dialogue, emotional beats, maximum visual parity with premium references. |

### The Measure-Compare-Prompt Calibration Loop
When visual fidelity looks "off", follow the quantitative 3-step loop from `08_PREMIUM_LIGHT.md`:
1. **Take 20 Frames**: 20 frames from the target reference and 20 frames from your render.
2. **Measure with Code**: Delegate to the **Staging & Logic Verifier** or **Quality Judge** to compute:
   - Average brightness (Luma 0–100)
   - Shadow coverage area (% of frame in shadow)
   - Mean color saturation (%)
   - Contrast ratio and P1 black point
   - Outline stroke width as % of head width (HW)
3. **Fix the Biggest Delta**: Adjust only the single parameter with the greatest variance (`shadow.extent`, `uShadeLift`, `bloom.luminanceThreshold`, `todAt`), re-render, and measure again.

---

## 3. Subagent Team Orchestration (Antigravity Roles)

Always orchestrate the 4-role production team using Antigravity native tools:

| Role | Antigravity Tool | Model | Ownership & Files |
|---|---|---|---|
| **Director / Cinematographer** | `invoke_subagent` (self) | `Model: "pro"` | Shot pacing, continuous camera travel, 9:16 vertical framing (`takes.ts`). |
| **Animation Quality Judge** | `invoke_subagent` (self) | `Model: "pro"` | Multimodal scoring across 5 dimensions, inspecting contact sheets via `read_file`. |
| **World & Set Builder** | `invoke_subagent` (self) | `Model: "flash"` | 3D set density, themed environments, inverted-hull ink outlines (`src/engine/kits/*`, `set.tsx`). |
| **Staging & Logic Verifier** | `invoke_subagent` (self) | `Model: "flash"` | Collision detection, floor contact, seated kinematics (`stage.ts`, `gates.ts`). |

---

## 4. Universal Production Rules (1–22)

All videos created or edited with this kit must strictly comply with the workspace Universal Rules:

1. **Deterministic Animation**: Animate ONLY with `useCurrentFrame()` and `interpolate()`. NEVER use `useFrame`.
2. **Remotion 3D Sequence Layout**: Always use `<Sequence layout="none">` inside the 3D `<Canvas>`.
3. **Asset Loading**: Load 3D models exclusively from `/public/models` as `.glb` files using `staticFile("models/...")` with `@react-three/drei`'s `useGLTF` or Three.js `GLTFLoader`. Register all CC0 models in `public/models/manifest.json`.
4. **Dimensions & FPS**: 1080x1920 (9:16 vertical), 30 fps. Final render `--scale 1.3333` (1440x2560 2K) at CRF 16.
5. **Hardware Protection**: Always render with `--concurrency 1`, ANGLE WebGL renderer (`--gl angle`), video format `jpeg`/`h264`.
6. **Camera Motion & Vertical Frustum Alignment**:
   - Keep key narrative subjects within $|X| \le 1.6$ at close/mid ranges (~20.7° horizontal FOV).
   - Smooth continuous camera easing (0.75s symmetric cubic curves) and holds; no abrupt hard cuts.
   - Framing Hierarchy & Scale: Decrease character screen height by 25% from old ECU rules: characters must occupy 35%–50% of screen height (never suffocating 65%–75%), giving breathing room for rich surrounding environments and vertical frustum alignment (|X| <= 1.6). Camera distance Z placed at 2.2m–3.2m in medium shots. Punch-ins on comedic punchlines must not exceed 55% screen height.
7. **Modular Folder Structure**: `src/camera`, `src/world`, `src/characters`, `src/post`, `src/captions`, `src/shots`.
8. **Layered Sound Design & Music Mix**: Background music ducked (~0.20 volume) + synchronized comedic/physical foley sound effects. Never deliver voiceover in complete silence.
9. **Asset Sourcing**: Proactively fetch CC0 GLB assets into `public/models/` and register them in the manifest when stories require new props/furniture.
10. **Speech Pacing & Universal 0.5s Pause**: Moderate pacing (`rate="+18%"` to `"+22%"`), with a mandatory 0.5s pause between sentences for comedic breathing room.
11. **One Sentence = One Distinct Scene**: Every individual sentence of dialogue/narration must have its own distinct visual scene, camera angle, environment, and perspective. Never keep camera or set static across multiple sentences.
12. **Scene Transitions**: Seamless cinematic transitions (dynamic whip pans with speed lines, scale zoom punches, directional wipes, or flash cuts) must bridge consecutive scenes.
13. **Mount & Creature Style Consistency**: Non-human animal characters, mounts, or creatures must NEVER be raw 3D polygon primitives or static assets. Author them as articulated 2.5D Canvas2D cut-out rigs (`charparts.ts` / `horseParts.tsx`) matching human characters (`#241726` plum ink lines, TwoTone cel shading, specular highlights, 4-frame blinks).
14. **Active World Travel vs Static Gallop**: Galloping/running characters must NEVER animate in a static single location. Use multi-plane parallax scrolling sets (distant terrain, midground colonnades/trees, scrolling fences, ground decals, wind streaks) and multi-biome montages to visually demonstrate travel distance.
15. **Literal Physical Action Staging & Zero Moonwalking**:
    - Actions spoken in dialogue/narration must be literally and physically staged on screen:
    - ZERO MOONWALKING / ZERO TREADMILL WALKING: If a character has active leg stride animation (`stride > 0`), they MUST have non-zero spatial velocity ($\Delta X$ or $\Delta Z$) physically displacing their body across coordinates at a speed matching their stride cadence ($v \ge 0.4\text{m/s}$). If an actor is talking, thinking, or reacting in place, their legs MUST be planted firmly on the ground (`stride: 0`) using arm gestures, blinks, head turns, and torso breathing. Walking in place like a treadmill or moonwalk is an automatic HARD GATE FAILURE.
    - Thrown/catapulted characters must follow an airborne arc and land sprawled or seated flat on the dirt floor (`sit: true`, `Y ≈ 0.02`) flanked by 2.5D dust clouds (never occluding 3D translucent spheres).
16. **Ground Shadow Mechanics & Narrative Camera Tilts**: Story beats hinging on shadows must maintain physical sun alignment (e.g. east sun -> shadow cast west). Ground shadows composite onto an offscreen canvas in a single pass to eliminate dark overlapping alpha seams. Camera moves must execute steep downward tilts (`el: 25° -> 38°`) to frame both subject and shadow.
17. **9:16 Frustum Co-Presence & Anti-Occlusion**: Tight horizontal separation ($|X_1 - X_2| \le 0.75\text{m}$) for co-present subjects/props to prevent off-screen cropping. Props must never intersect character bounding boxes.
18. **Literal Narrative Set Theming & STRICT BAN ON BASIC SHAPES**:
    - Sets must never feature generic, flat steel-grey, or empty walls. Every single scene must have an environment specifically themed to the spoken narrative (e.g. beach narrative = boardwalk, distant ocean, palm trees, sun; military = drill hall with duty boards; art = classroom with student easels).
    - STRICT BAN ON BASIC PRIMITIVE SHAPES FOR REAL OBJECTS: Never use raw geometric primitives (e.g., cones for trees, plain cylinders for trunks, single-color box blocks for buildings or houses). All organic and environmental assets (trees, grass tufts, foliage, buildings, cobblestones, barrels, furniture) must be either real textured CC0 3D models from `public/models/` or multi-layered, authentic Canvas2D painterly rigs with botanical boughs, bark grain, individual multi-tone grass blades, and stone bevels.
    - Characters walking near oceans must be staged on a raised wooden boardwalk ($Y = 0.0, Z = 7.4$) with guardrails, beach ($Y = -0.35$), and ocean ($Y = -0.45, Z \le 0.1$) placed safely below and $> 3.2\text{m}$ behind.
19. **Sub-Scene Cut Synchronization**: Set transition cuts in `set.tsx` must be mathematically synchronized to the exact word boundary timestamp (`W(shot, word)`), NOT an arbitrary frame.
20. **Inverted-Hull Outline Shading**: All 3D objects, props, and furniture must feature dark plum (`#241726`) ink contour outlines. The outer expansion mesh must ALWAYS use `material={INK_OUTLINE_MAT}` with `side: THREE.BackSide`. NEVER use front-facing `material={INK_MAT}` on the shell.
21. **Seated Character Kinematics & Seat Depth Staging**: Characters with `sit: true` have pelvis kinematics elevating hips to $Y \approx 0.49\text{m} - 0.50\text{m}$ with legs dangling down. Seating prop resting surfaces must be at $Y \approx 0.48\text{m} - 0.50\text{m}$. Position seating props BEHIND the character ($Z_{\text{prop\_center}} = Z_{\text{char}} - \frac{\text{depth}}{2}$) so legs dangle unoccluded down the front face.
22. **Zero-Credit Paid Asset Preservation**: Never re-synthesize TTS audio with paid third-party APIs (e.g., ElevenLabs) if audio assets already exist or if the user requests visual/animation changes. Always preserve existing `voice.wav` and `music.wav`.

---

## 5. Universal Visual Rules (1–9)

1. **Character Style & Volumetric Dimensionality**: 2.5D stylized characters (~3.5 heads tall) with thick plum `#241726` ink outlines. Characters have internal gradient shading, specular highlights (snout, cheeks, brow), authentic texture details, and dimensional depth. Glossy reflective cartoon eyes with white specular highlight dots and natural 4-frame blinks (`lidAt`).
2. **Living Micro-Motion & Articulation**: Zero static frames. Characters continuously display breathing micro-motion, natural blinks, active eye looks, dynamic talking/chewing articulation, and dynamic hand/arm gestures (`point`, `palm`, `chin`, `shrug`) with distinct fingers and marching leg strides.
3. **Daylight & Room Atmosphere**: Default to bright, cheerful morning daylight. Three-tone sky gradients with glowing sun and drifting procedural clouds. Rooms feature warm golden-oak hardwood floors (`#cca06e`), bright cream/linen walls (`#f8f6f0`), white moulding. TwoTone Lambert shading with lifted lavender shadows (`uShadeLift >= 0.16`, hue 298°) and warm golden key sun (intensity 5.5+, hue 345°). Never produce gloomy dark mode rooms unless night is requested.
4. **Generous & Dense 3D Set Dressing (Real Models & Rich Assets)**: Sets must never be bare, primitive, or toy-like. Absolutely no raw cones or cylinders masquerading as trees. Generously dress foregrounds (real textured 3D grass tufts, blooming wildflowers, gravel, fences), midground architecture (brick facades, stone chimneys, real CC0 buildings and barrels), and background vistas (authentic layered mountain ridges with pine forests). All props must feel tangible, physical, and textured.
5. **Clean Contact Shadows**: Ground contact shadows MUST be smooth feathered 5-stop radial gradients on transparent basic materials (`transparent: true, depthWrite: false`), never opaque rectangular boxes.
6. **Ink Outlines & Layer Isolation**: Global ink-edge post-process pass on 3D geometry with dark (#030303) ink lines. Billboard characters, effect cards, and sky meshes must reside on `layers.set(NOINK)` so billboard quad edges are never stroked by the edge detector.
7. **Pin-Sharp Foreground vs Selective Blur**: Foreground subjects, characters, face details, and ink outlines are NEVER erased or muddied by blur. Depth-of-field applies only to distant backgrounds with dynamic target focus tracking.
8. **Grade & Rim Lighting**: Saturated, rich contrast, deep darks matching `STYLE.md`. Sharp cyan/sky rim light popping character and foliage silhouettes off the background.
9. **Subagent Team Verification**: Always execute the 4-agent production team: Director (`pro`, camera & pacing), Logic Verifier (collision & kinematics), World Builder (2.5D sets & props), and Animation Quality Judge (`pro`, 5-dimension multimodal scoring). Never ship without `GATES: PASS hard=0 waived=0 warnings=0`.

---

## 6. Execution Commands & Windows Toolchain

- **Gates Validation**:
  ```powershell
  Set-Location '.agents\skills\animated-shorts-kit\code'
  npx tsx --tsconfig src/videos/<VIDEO>/tsconfig.json src/engine/check/gates.ts
  ```
- **Still Generation**:
  - Lite: `npm run still`
  - Full: `npm run still:full`
- **Video Preview Render (540x960)**:
  - Lite: `npm run preview`
  - Full: `npm run preview:full`
- **Contact Sheet Generation**:
  ```powershell
  python tools/sheet.py out/preview_lite.mp4 out/sheet.jpg --interval 0.5
  ```
