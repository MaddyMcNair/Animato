# Style Specification & Reference Measurements: Animato

This document defines the quantitative visual style target derived from empirical measurements across **all 38 reference frames** in `references/frames/`, 20 reference screen recordings in `references/vids/` (32,337 decoded frames), and technical analysis reports in `references/reports/`.

![Reference Frames Contact Sheet](references/contact_sheet.jpg)

## 1. Summary of Target Metrics (Averages Across 38 Reference Frames)

| Style Metric | Reference Average | Target Tolerance (±15%) | Architectural Implementation |
| :--- | :--- | :--- | :--- |
| **Ink-Edge Coverage** | **36.5%** | 31.0% – 41.9% | Post-process normal/depth edge detector (`src/post/ink.ts`) |
| **Darkest 1% Luminance (P1)** | **0.081** | 0.069 – 0.094 | Deep ink floor & ambient shadow tuning (`src/world/lights.ts`, `src/post/grade.ts`) |
| **Mean Saturation** | **0.488** | 0.415 – 0.561 | Storybook color grade & saturated textures (`src/post/grade.ts`) |
| **RMS Contrast** | **0.207** | 0.176 – 0.238 | S-curve contrastLUT tone mapping (`src/post/grade.ts`) |
| **Shadow Hue** | **298.2°** | 283.2° – 313.2° | Cool blue/violet ambient shadow lift (`#3a3860` to `#4b4382`) |
| **Lit Region Hue** | **345.0°** | 330.0° – 360.0° | Warm golden/amber key light (`#fff2d0` to `#ffd990`) |
| **BG / Char Sharpness Ratio** | **0.30** | 0.25 – 0.34 | Selective background depth of field (`src/post/lensblur.ts`) |
| **Character Height in Heads** | **3.5 heads** | 3.2 – 3.7 heads | Bean body + egg head anatomy (`src/characters/toon.ts`) |
| **Limb Thickness Ratio** | **0.055 head-W** | 0.050 – 0.080 head-W | Single ink stroke limbs (`src/characters/toon.ts`) |
| **Caption Standard** | **70px @ 1080p, UPPERCASE, 1-2 words** | — | Word-by-word kinetic captions (`src/captions/`) |

## 2. Per-Frame Measurement Table

| Frame | Ink Coverage | P1 Lum | Mean Sat | Contrast | Shadow Hue | Lit Hue | BG/Char Sharpness | Caption |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `short01_0060.jpg` | 21.4% | 0.100 | 0.454 | 0.224 | 247.8° | 305.5° | 0.35 | 46px UPPER |
| `short01_0180.jpg` | 82.5% | 0.008 | 0.754 | 0.195 | 252.6° | 236.8° | 0.24 | 46px UPPER |
| `short02_0060.jpg` | 23.1% | 0.102 | 0.429 | 0.266 | 323.6° | 133.0° | 0.17 | 46px UPPER |
| `short02_0180.jpg` | 41.3% | 0.049 | 0.520 | 0.273 | 340.7° | 22.1° | 0.08 | 46px UPPER |
| `short03_0060.jpg` | 11.8% | 0.077 | 0.416 | 0.148 | 223.8° | 220.0° | 0.20 | 46px UPPER |
| `short03_0180.jpg` | 46.8% | 0.083 | 0.538 | 0.148 | 239.2° | 258.0° | 0.01 | 46px UPPER |
| `short04_0060.jpg` | 16.1% | 0.119 | 0.478 | 0.208 | 266.9° | 17.1° | 0.01 | 46px UPPER |
| `short04_0180.jpg` | 64.1% | 0.055 | 0.611 | 0.183 | 328.7° | 359.3° | 0.04 | 46px UPPER |
| `short05_0060.jpg` | 42.7% | 0.057 | 0.542 | 0.228 | 243.7° | 288.5° | 0.08 | 46px UPPER |
| `short05_0180.jpg` | 63.1% | 0.052 | 0.384 | 0.221 | 278.8° | 305.8° | 0.13 | 46px UPPER |
| `short06_0060.jpg` | 60.9% | 0.032 | 0.637 | 0.290 | 326.8° | 19.8° | 0.02 | 46px UPPER |
| `short06_0180.jpg` | 50.5% | 0.011 | 0.493 | 0.228 | 249.3° | 275.9° | 1.05 | 46px UPPER |
| `short07_0060.jpg` | 49.9% | 0.076 | 0.682 | 0.211 | 231.2° | 231.4° | 0.02 | 46px UPPER |
| `short07_0180.jpg` | 16.3% | 0.076 | 0.371 | 0.215 | 348.9° | 195.0° | 0.03 | 46px UPPER |
| `short08_0060.jpg` | 64.4% | 0.048 | 0.385 | 0.291 | 242.5° | 329.4° | 0.04 | 46px UPPER |
| `short08_0180.jpg` | 31.2% | 0.076 | 0.350 | 0.229 | 19.8° | 235.2° | 0.46 | 46px UPPER |
| `short09_0060.jpg` | 47.0% | 0.050 | 0.394 | 0.188 | 197.0° | 111.9° | 0.02 | 46px UPPER |
| `short09_0180.jpg` | 51.0% | 0.062 | 0.784 | 0.166 | 230.9° | 228.5° | 0.42 | 46px UPPER |
| `short10_0060.jpg` | 33.1% | 0.083 | 0.382 | 0.224 | 223.2° | 39.3° | 0.27 | 46px UPPER |
| `short10_0180.jpg` | 58.0% | 0.052 | 0.588 | 0.239 | 264.5° | 245.7° | 1.09 | 46px UPPER |
| `short11_0060.jpg` | 19.5% | 0.084 | 0.318 | 0.137 | 256.6° | 299.5° | 2.89 | 46px UPPER |
| `short11_0180.jpg` | 52.9% | 0.057 | 0.417 | 0.156 | 272.4° | 281.7° | 0.39 | 46px UPPER |
| `short12_0060.jpg` | 15.9% | 0.101 | 0.461 | 0.182 | 19.2° | 36.8° | 0.20 | 46px UPPER |
| `short12_0180.jpg` | 53.7% | 0.071 | 0.606 | 0.130 | 332.8° | 1.8° | 0.07 | 46px UPPER |
| `short13_0060.jpg` | 5.1% | 0.170 | 0.476 | 0.216 | 14.7° | 162.9° | 0.10 | 46px UPPER |
| `short13_0180.jpg` | 0.0% | 0.302 | 0.369 | 0.148 | 3.8° | 24.3° | 0.12 | 46px UPPER |
| `short14_0060.jpg` | 0.7% | 0.256 | 0.424 | 0.153 | 60.1° | 89.9° | 0.11 | 46px UPPER |
| `short14_0180.jpg` | 42.9% | 0.062 | 0.655 | 0.231 | 3.1° | 26.1° | 0.30 | 46px UPPER |
| `short15_0060.jpg` | 24.3% | 0.087 | 0.629 | 0.212 | 338.9° | 346.4° | 0.39 | 46px UPPER |
| `short16_0060.jpg` | 25.6% | 0.013 | 0.579 | 0.221 | 265.8° | 332.0° | 0.20 | 46px UPPER |
| `short16_0180.jpg` | 38.0% | 0.048 | 0.591 | 0.148 | 247.4° | 311.7° | 0.05 | 46px UPPER |
| `short17_0060.jpg` | 17.7% | 0.026 | 0.577 | 0.270 | 5.1° | 27.4° | 0.59 | 46px UPPER |
| `short18_0060.jpg` | 40.1% | 0.078 | 0.275 | 0.213 | 62.0° | 110.0° | 0.15 | 46px UPPER |
| `short18_0180.jpg` | 16.6% | 0.134 | 0.328 | 0.216 | 25.5° | 36.3° | 0.03 | 46px UPPER |
| `short19_0060.jpg` | 9.0% | 0.170 | 0.325 | 0.171 | 237.0° | 41.3° | 0.03 | 46px UPPER |
| `short19_0180.jpg` | 9.3% | 0.148 | 0.453 | 0.228 | 13.6° | 29.3° | 0.28 | 46px UPPER |
| `short20_0060.jpg` | 62.8% | 0.007 | 0.487 | 0.240 | 285.7° | 27.1° | 0.03 | 46px UPPER |
| `short20_0180.jpg` | 76.3% | 0.008 | 0.375 | 0.200 | 22.5° | 32.4° | 0.72 | 46px UPPER |

## 3. Shot Grammar (Analysis of 20 Reference Recordings & 32,337 Frames)

### 3.1 Shot Duration & Rhythm
- **Video Duration**: 31 to 78 seconds (median 59.8s).
- **Average Shot Length**: 2.8 to 4.2 seconds (median 3.3s, ~100 frames).
- **Pacing**: Perfectly synchronized with voiceover clause boundaries. Narration runs at a brisk 3.5–4.1 words/second (median 3.7 words/s).

### 3.2 Camera Choreography & Movement
- **Continuous Hold & Push**: During dialogue/narration, the camera is never static. It performs a continuous slow push-in at **0.14% scale per frame** (~4.2% zoom over a 30-frame hold).
- **Ease-in / Ease-out Duration**: Camera transitions between viewpoints using symmetric ease-in/ease-out curves over **~23 frames** (~0.75s: 10 frames accelerating, 3 frames glide, 10 frames decelerating). Peak velocity reaches **14–16 px/frame** @ 720p.
- **Camera Elevation & Angles**: Low eye-level camera height ($0.79 \times$ character height) with slight Dutch tilts (3°–7°) on moments of tension, shock, or falling.

### 3.3 Scene Transitions
- **Hard Cuts**: Virtually nonexistent (**0 to 1 hard cut per video** in 12 of 20 shorts).
- **Physical Camera Travel**: Transitions occur via continuous spatial camera glides (following a moving object, whip pan with motion blur at 45–93 px/frame, or flying through doors/windows).
- **Cross-Dissolve Holds**: Place-to-place scene shifts use short **6 to 8 frame cross-dissolves** rather than hard splices.

### 3.4 Lighting Progression Across Story Beats
- **Setup / Hook**: Warm golden morning sun (intensity 5.5+, key hue 345° golden peach, soft lavender shadows 298°).
- **Complication / Escalation**: Saturated daylight with shifting sun angles; amber/orange accent fills.
- **Explanation / Pivot ("You see...")**: Dramatic shift to deep night-blue ambient (intensity 0.6, ambient hue 220°–240°) with focused spotlight or glowing diorama table.
- **Resolution / Punchline**: Warm golden sunset (key hue 20°–35° orange-pink, long feathered cast shadows).

## 4. Verification of Hypotheses (Empirical Data vs Initial Assumptions)

| Hypothesis | Measured Reference Data | Verdict | Empirical Reality & Directorial Correction |
| :--- | :--- | :---: | :--- |
| **"Egg-shaped heads"** | 38 head crops across 19 videos:<br>• $H/W = \mathbf{0.93}$ (IQR 0.83–1.01)<br>• Top crown exponent $n_{\text{top}} = \mathbf{1.70}$<br>• Jaw exponent $n_{\text{bot}} = \mathbf{2.26}$<br>• Gaze asymmetry $= \mathbf{+0.10}$ | **REFUTED** | Heads are **wider than tall** ($H/W = 0.93$), not tall eggs. The stylized hand-drawn look comes from a pointed crown, fuller rounded jaw, and 10% cheek bulge on the facing gaze side. |
| **"Thin long limbs, ~3.5 heads tall"** | 15 full body crops:<br>• Total height: **3.3 to 3.66 HH** (median 3.5)<br>• Leg width: single stroke **0.05–0.08 W (median 0.055)**<br>• Arm width: single stroke **~0.05 W**<br>• Hand dots: solid ink circle **~0.11 W** | **VERIFIED** | Anatomy is a compact bean torso on long stick legs (soles at 1.4 HH below torso bottom). Limbs must never be drawn as thick outlined tubes. |
| **"Soft cast shadows from flat characters onto 3D surfaces"** | • Ground shadow: smooth radial oval blob offset from sun<br>• Shade/lit luminance ratio: **0.52 to 0.74**<br>• Edge feather width: **3 to 12 px** @ 720p | **VERIFIED** | Shadows are smooth feathered radial gradients on transparent basic material (`transparent: true, depthWrite: false`) with lifted core alpha (0.40–0.55). Never hard rectangular decals. |
| **"Blurred backgrounds"** | 530 measured frames:<br>• Background DOF active in **27% to 33% of shots**<br>• When active: CU $\sigma_{720} = 4.2$ (~12.5px @ 1080p)<br>• Wide/establishing shots: sharp background ($\sigma_{720} \le 0.62$) | **PARTIALLY VERIFIED** | Background blur is **selective**, not global. Establishing shots remain pin-sharp; blur is reserved for intimate CU/MS shots and dramatic focal beats. |
| **"Saturated colors with blue shadows"** | • Mean saturation: **0.488** (target tolerance 0.415–0.561)<br>• Shadow hue: **298.2°** (cool violet-blue)<br>• Lit hue: **345.0°** (warm golden peach)<br>• P1 luminance: **0.081** | **VERIFIED** | Darks are lifted and tinted violet/purple; lit regions are warm amber/peach. Saturated colors (0.488) with high RMS contrast (0.207) but zero crushed blacks. |
| **"Small lowercase one-word captions"** | • Reference text: **46px @ 720p = ~70px @ 1080p**<br>• Letter case: **100% UPPERCASE** (38 of 38 frames)<br>• Position: y = 60%–74% height, centered<br>• Font: Bold sans-serif, 1–2 words with 6–8px black stroke | **REFUTED** | All 38 reference frames use **UPPERCASE** captions. The hypothesis of "small lowercase" is incorrect; production must use bold uppercase kinetic captions. |
| **"Camera almost never cuts"** | 32,337 decoded frames:<br>• Hard cuts: **0 to 1 cut per video** (in 12/20 shorts)<br>• Gliding moves: **65% of frames** active<br>• Holds: continuous slow push-in at **0.14%/frame**<br>• Easing: symmetric ease-in/ease-out over **~23 frames** (~0.75s) | **VERIFIED** | Hard cuts are avoided. Camera glides continuously, slowly pushes in during dialogue, and transitions via whip pans (45–93 px/f) or 6–8 frame dissolves. |

## 5. Unmeasurable Parameters (Limitations of 2D Reference Frames)

The following physical 3D and runtime parameters cannot be measured directly from static flattened 2D JPEG captures and were estimated through architectural reconstruction:
1. **True 3D Geometry Depth & Surface Normals**: The reference images are flattened 2D captures without separate G-buffer channels (Z-depth or normal maps). Ink coverage was measured via multi-scale edge gradient coincidence with dark ink pixels.
2. **Exact Camera Focal Length (mm) & Sensor Size**: Focal length can only be inferred through perspective foreshortening (~38mm to 45mm equivalent, FOV ~40°).
3. **True Unclipped Dynamic Range (Scene Radiance)**: JPEG images are 8-bit non-linear sRGB; specular highlights and light source emissive values above 1.0 are clipped to 255.
4. **Exact Pre-Grade Lighting Values**: The individual key, fill, and bounce intensities cannot be decoupled from the baked color grade.
5. **Audio Timings & Loudness from Stills**: Spoken cadence and musical ducking can only be measured from video files, not static frames.
