# Animato Production Guidelines & Lessons Learned

This document serves as the master checklist and post-mortem guidelines for all future animated short productions.

---

## 1. Voice Acting & Emotional Delivery (CRITICAL)
- **Problem**: Voiceover sounded robotic, flat, and clinical without human feeling or emotion.
- **Cause**: Using `en-US-ChristopherNeural` (a documentary/news voice) at a uniform fast speed (`+15%` to `+20%`) with flat punctuation caused the model to deliver a rapid, monotone monologue.
- **Rules for Future Videos**:
  1. **Voice Character**: Use conversational, emotive voices with natural vocal inflections (`en-US-GuyNeural`, `en-US-EricNeural`, or `en-US-BrianNeural`) that convey surprise, amusement, disbelief, and drama.
  2. **Expressive Script Punctuation**: Neural TTS models derive tone and pitch from punctuation:
     - Use `...` for dramatic tension and pauses.
     - Use `—` for sudden interruptions and twists.
     - Use `!` for punchlines and shocking revelations.
     - Use `?` for vocal pitch lift and disbelief.
  3. **Pacing**: Set rate between `+8%` and `+12%` (approx 3.2 - 3.5 words/sec). Do not rush the narration. Allow beats and punchlines to breathe.
  4. **Tone**: Storyteller style (like a friend telling an insane true story), not an audiobook or encyclopedia lecture.

---

## 2. Visual Clarity & Pin-Sharp Subjects
- **Problem**: Early videos suffered from blurry characters and soft textures.
- **Cause**: Global postprocessing depth-of-field (`LensBlurEffect`) blurred the entire canvas including the subjects.
- **Rules for Future Videos**:
  1. Characters, face expressions, title cards, and foreground countdown clocks must **ALWAYS** be pin-sharp.
  2. Depth-of-field / lens blur must only ever apply to the distant background scenery (galleries, distant trees, deep horizons).
  3. Always render at CRF 16 (visually lossless) at 1080x1920.

---

## 3. Character Expressiveness & Animation
- **Problem**: Characters had blank, static, or repetitive facial expressions.
- **Rules for Future Videos**:
  1. Characters must dynamically react to what is being said:
     - Wide panic pupils, eye twitches, dilated disbelief.
     - Dropping jaws for shock and open-mouthed gasps.
     - Forehead sweat beads and tension wrinkles for panic.
     - Smirks, teeth grins, or side-eye for comedic moments.
  2. Reactions must lead the vocal punch by 1–3 frames so visual anticipation hits perfectly.

---

## 4. Immersive 3D Environments
- **Problem**: Plain or empty backdrops.
- **Rules for Future Videos**:
  1. Construct full 3D sets with thematic architecture and props (e.g. Victorian amphitheater with tiered galleries, mahogany wood, gas lamps, leather-strap tables, pocket watches).
  2. Warm key lighting combined with cool/purple shadow accents and ink outlines to match the Rick's Clips aesthetic.

---

## 5. Audio Engineering & Background Music
- **Problem**: Background audio was too loud and clashed with dialogue (e.g. loud marching horns).
- **Rules for Future Videos**:
  1. Music must be a quiet, dark tension bed sitting **-18 dB to -22 dB** below speech.
  2. Apply dynamic speech ducking (-3.5 dB) whenever the narrator speaks.
  3. Master full mix to exactly **-14.5 to -15.0 LUFS integrated** with **True Peak < -1.5 dBFS**.
  4. Layer crisp, tactile foley (ticks, slashes, squeaks, gasps, thuds) tied directly to screen events.

---

## 6. Laptop Hardware Protection (Zero Lag)
- **Problem**: Laptop freezing and browser crashes during rendering.
- **Rules for Future Videos**:
  1. Always render using `--concurrency 1`.
  2. Use ANGLE/WebGL (`--gl angle`).
  3. Set clean temporary directories (`REMOTION_TMP`).
  4. Never spawn multi-worker renders on consumer laptops.
