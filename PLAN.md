# PLAN.md: Production Plan for Reference Style Match & Pig War Short

## 1. Overview & Objective
Match the reference channel production quality and visual language (2D characters in a real 3D world with ink outlines, hand-painted textures, saturated storybook color grade, soft feathered contact shadows, and continuous camera easing) using original characters and sets. Apply all UNIVERSAL RULES and UNIVERSAL VISUAL RULES.

---

## 2. 3D Asset Manifest & Licensing (CC0 Public Domain)

All 3D assets are sourced from the **Quaternius Showcase Collections** (`house_interior_pack`, `buildings_pack_2`, `street_pack`, `cyberpunk_pack`, `animals_pack`, `ships_pack`), licensed under **Creative Commons CC0 1.0 Universal (Public Domain Dedication)**, managed via `scripts/fetch_3d_assets.py` and registered in `public/models/manifest.json`.

| Manifest Key | File Path | Origin / Pack | License | File Size | Usage in Production |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `bed_single` | `public/models/Bed_Single.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 23,080 B | Interior Bedroom / Barracks |
| `bed_bunk` | `public/models/Bed_Bunk.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 31,692 B | Barracks Set Dressing |
| `bookshelf` | `public/models/Bookshelf.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 8,172 B | Stateroom / Diplomat Office |
| `chair_desk` | `public/models/Chair_1.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 13,360 B | Desk & Office Scenes |
| `chair_cozy` | `public/models/Chair_2.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 18,076 B | Living Room & Stateroom |
| `nightstand` | `public/models/NightStand_1.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 10,500 B | Porch & Bedroom Furniture |
| `table_round` | `public/models/Table_RoundSmall.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 18,704 B | Stateroom / Map Table Base |
| `light_desk` | `public/models/Light_Desk.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 12,832 B | Desk Lamp / Office Props |
| `carpet_round` | `public/models/Carpet_Round.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 6,628 B | Floor Dressing |
| `houseplant` | `public/models/Houseplant_1.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 10,696 B | Set Dressing Props |
| `door_interior`| `public/models/Door_1.glb` | Quaternius `house_interior_pack` | CC0 Public Domain | 24,320 B | Room Boundaries |
| `computer` | `public/models/Computer.glb` | Quaternius `cyberpunk_pack` | CC0 Public Domain | 36,092 B | Modern Tech Set Dressing |
| `building_tall` | `public/models/Building1_Large.glb`| Quaternius `buildings_pack_2` | CC0 Public Domain | 1,937,948 B | Background City / Town |
| `building_small`| `public/models/Building1_Small.glb`| Quaternius `buildings_pack_2` | CC0 Public Domain | 761,852 B | Town Streetscape |
| `building_modern`| `public/models/Building2_Large.glb`| Quaternius `buildings_pack_2` | CC0 Public Domain | 631,096 B | Background Architecture |
| `building_brick` | `public/models/Building3_Big.glb` | Quaternius `buildings_pack_2` | CC0 Public Domain | 353,968 B | Town / Harbor Set Dressing |
| `house_suburban`| `public/models/House1.glb` | Quaternius `buildings_pack_2` | CC0 Public Domain | 1,528,692 B | Farm Log Cabin / Buildings |
| `house_modern` | `public/models/House2.glb` | Quaternius `buildings_pack_2` | CC0 Public Domain | 1,068,268 B | Farm Ranch Barn / House |
| `street_light` | `public/models/Streetlight_Single.glb`| Quaternius `street_pack` | CC0 Public Domain | 58,844 B | Street / Dock Lamp |
| `traffic_light`| `public/models/TrafficLight.glb` | Quaternius `street_pack` | CC0 Public Domain | 27,560 B | Modern Urban Exterior |
| `dog_shiba` | `public/models/ShibaInu.glb` | Quaternius `animals_pack` | CC0 Public Domain | 540,592 B | Background Animals |
| `dog_husky` | `public/models/Husky.glb` | Quaternius `animals_pack` | CC0 Public Domain | 577,176 B | Background Animals |
| `pirate_ship` | `public/models/Sail_ship.glb` | Quaternius `ships_pack` | CC0 Public Domain | 214,464 B | British Warships (S8, S10, S11) |

---

## 3. Modular File Ownership & Agent Roles

| Module / Role | Directory & Files Owned | Key Architectural Responsibilities |
| :--- | :--- | :--- |
| **Camera Specialist** | `src/camera/`<br>• `ShotCamera.tsx`<br>• `easing.ts` | 40° FOV, character eye-level ($0.79 \times$ HH), 0.14%/frame push-ins, symmetric 23-frame cubic ease-in/out, zero hard cuts. |
| **World Specialist** | `src/world/`<br>• `Room.tsx`<br>• `textures.ts`<br>• `lights.ts`<br>• `shaders.ts`<br>• `types.ts` | 3D room assemblies, procedural Canvas2D textures (golden oak, plaster, cobblestone), two-tone Lambert shading, feathered radial contact shadows, story lighting states. |
| **Characters Specialist** | `src/characters/`<br>• `toon.ts`<br>• `Character.tsx`<br>• `types.ts` | 2.5D flat bean characters (3.5 HH, $H/W = 0.93$, single-stroke limbs 0.055 W), 14 expressions, 4-frame blinks, mouth lip-sync, `layers.set(NOINK)` protection. |
| **Look & Post Specialist** | `src/post/`<br>• `PostProcessing.tsx`<br>• `ink.ts`<br>• `lensblur.ts`<br>• `grade.ts`<br>• `types.ts` | Edge detection ink pass (`widthNear: 1.95`), selective DOF (`onlyBackground: true`), storybook color grade (shadow hue 298.2°, lit hue 345°, ink floor 0.081, contrastLUT). |
| **Captions & Overlays** | `src/captions/`<br>• `Captions.tsx`<br>• `BattleCounter.tsx` | Kinetic uppercase captions (70px @ 1080p bold sans with 6px black stroke, y: 1320), centered battle counter with 40px safe margins. |
| **Pig War Assembly** | `src/videos/pigwar/`<br>• `PigWar.tsx`<br>• `story.ts`<br>• `cast.ts`<br>• `build.ts` | Master 20-scene short assembly, audio track synchronization (`public/audio/pigwar_mix.wav`), deterministic `useLayoutEffect` render passes (no `useFrame`). |

---

## 4. Execution Phases

### Phase 1: Style Calibration & Verification (COMPLETED)
- Analyzed all 38 reference frames and 20 video recordings (32,337 frames).
- Updated `STYLE.md` with full Shot Grammar and empirical hypothesis verification.
- Proved Look-Lock test shot in `src/shots/TestShot.tsx` passes all 7 visual metrics within $\pm 15\%$ tolerance.

### Phase 2: User Approval Gate (CURRENT)
- Present `STYLE.md` findings and `PLAN.md` to user.
- Await user's OK before modifying and re-rendering the Pig War production.

### Phase 3: Modernize Pig War Pipeline
1. **Unify Post-Processing Stack**:
   - Delete outdated local copies in `src/videos/pigwar/` (`ink.ts`, `lensblur.ts`, `grade.ts`).
   - Import calibrated `src/post/PostProcessing.tsx` directly into `PigWar.tsx`.
2. **Fix Layer 0 & Billboard Ink Bug**:
   - In `src/videos/pigwar/cast.ts`, set `card.layers.set(NOINK)` and apply transparent depth material so character quads are not stroked by the 3D edge detector.
3. **Harmonize Character Proportions**:
   - Ensure all 10 Pig War character archetypes in `cast.ts` use verified 3.5 HH anatomy with single-stroke limbs and asymmetric jaw curves.
4. **Enforce Deterministic Universal Rules**:
   - Eliminate `useFrame` render call in `PigWar.tsx`; use deterministic `useLayoutEffect` frame indexing.
   - Update captions to UPPERCASE 70px bold sans with black outline.

### Phase 4: Stills Extraction & Visual Audit
- Render 540x960 draft stills across all 20 scenes (1 still per second).
- Verify every still against Universal Visual Rules (ink coverage 31–42%, P1 luminance ~0.08, zero rectangle shadows, zero blocked faces).

### Phase 5: Final Production 2K Render
- Render final 1080x1920 video at 30 fps, CRF 16, `--concurrency 1`, `--gl angle` to `out/PigWar_1859.mp4`.
- Generate fresh 67-second contact sheet and deliver completed short.
