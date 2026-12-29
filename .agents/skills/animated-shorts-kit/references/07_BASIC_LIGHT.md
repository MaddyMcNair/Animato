# Lighting & Look Rules (Antigravity Edition)

Lighting sets narrative focus, dimensional separation, and character readability.
Reference implementation: `code/src/engine/look/look.ts` (two-tone Lambert ramp, directional sun rig, ambient sky fill).

---

## 1. Key Rules

1. **Consistent Key Sun**:
   - Directional key light (the sun) from front-side, elevated ~40° above horizon.
   - Freeze sun azimuth/elevation camera-relatively per shot so character facial illumination remains flattering and consistent across continuous camera travel.

2. **Warm Key / Lifted Cool Shadows**:
   - Key sun: warm golden-white (`#ffe2ea` or `#fff2d8`, intensity 4.5–5.5).
   - Sky fill / ambient: soft blue / lavender tint (`#deb8be` or `#d2d6f0`).
   - Shadows must NEVER crush to pure black ($P_1 \ge 0.069$, target $0.081$). Always lift shadows (`uShadeLift >= 0.16`, hue ~298°).

3. **Face Readability**:
   - Character faces use high-albedo `#fdf9f6` material with `toneMapped: false` or dedicated unshaded ambient lift so expressions and brow gestures remain crisp under every environmental condition.

4. **Narrative Visual Hierarchy**:
   - The hero story object (e.g., shopping cart, parking meter, secret invention) receives the highest light intensity and procedural texture detail.
   - Midground set pieces and background buildings recede with subtle distance fog / sky desaturation.

5. **Interior Lighting**:
   - Soft directional light spilling through windows, augmented with warm point/pendant lights on counters and displays.

6. **Full Visual Calibration**:
   - For post-processing effects (ink edge detection, cyan rim lights, selective background blur, chromatic aberration), connect to the workspace's `look-lock` skill and verify against `STYLE.md`.
