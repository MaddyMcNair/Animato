---
name: look-lock
description: Step-by-step workflow for measuring, side-by-side comparing, and calibrating Remotion R3F scenes against STYLE.md visual targets (ink coverage, P1 luminance, saturation, contrast, hues, and sharpness ratio).
---

# Look-Lock Verification Workflow

Use this skill whenever verifying a new shot or tuning post-processing shaders to match the quantitative style specification from `STYLE.md`.

## 1. Key Metrics & Target Windows (±15%)

| Metric | Target | Valid Range (±15%) | Primary Control |
| :--- | :---: | :---: | :--- |
| **Ink-Edge Coverage** | 36.5% | 31.0% – 42.0% | `widthNear` (1.8–2.2), `creaseScale` (0.45–0.50), shadow lift $\ge 0.16$ |
| **Darkest 1% Luminance (P1)** | 0.081 | 0.069 – 0.093 | Tone curve knot `ky[0]` (~0.070–0.080) + ink protection taper |
| **Mean Saturation** | 0.488 | 0.415 – 0.561 | `gradeSat` [shadows, mids, highlights] (~1.38, 1.55, 1.60) |
| **RMS Contrast** | 0.207 | 0.176 – 0.238 | S-curve slope in `gradeKy` |
| **Shadow Hue** | 298.2° | 283.2° – 313.2° | Shadow tint offset `tintS: [0.145, -0.085]` to `[0.170, -0.100]` |
| **Lit Region Hue** | 345.0° | 330.0° – 360.0° | Warm key light color (`#ffe2ea`) and wall tone (`#deb8be`) |
| **BG / Char Sharpness Ratio** | 0.300 | 0.255 – 0.345 | `blurRadius` (1.80–2.00) + dynamic `focusTarget` tracking |

## 2. Execution Runbook

1. **Render Test Stills**:
   ```bash
   npx remotion still src/index.ts <CompositionName> out/stills/frame_<N>.jpg --frame=<N> --gl=angle --image-format=jpeg
   ```
2. **Purge Stale Stills**: Ensure `out/stills/` only contains the active evaluation frames so stale files don't distort evaluation.
3. **Run Evaluation Script**:
   ```bash
   python scripts/verify_look_lock.py
   ```
4. **Generate Side-by-Side Comparisons**:
   ```bash
   python scripts/make_comparison.py
   ```
5. **Systematic Calibrations**:
   - If `ink_cov` is too high ($> 42\%$): Check for floor/wall shadows falling below `0.14`. Ensure `liftK >= 2.0` on materials and soft opacity on contact shadows. If shadows are clean, reduce `widthNear` and `creaseScale` in `ink.ts`.
   - If `sharpness_ratio` drifts during camera push ($> 0.345$): Verify `focusTarget` is updating every frame with `setFocusAtTarget(camera, focusTarget)`. Adjust `blurRadius` in `PostProcessing.tsx`.
   - If `shadow_hue` is too magenta ($> 313^\circ$): Increase `tintS[0]` (Cb / blue) and make `tintS[1]` more negative (Cr / less red).
   - If `p1_lum` drops too low ($< 0.069$): Check `ky[0]` in `grade.ts` and verify the ink protection taper (`smoothstep(0.05, 0.15, y)`) is active.
