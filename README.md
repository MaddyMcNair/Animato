# Animato

**Animato** is a deterministic 2.5D/3D animated shorts studio built with [Remotion](https://www.remotion.dev/), [React Three Fiber](https://docs.pmnd.rs/react-three-fiber), and Three.js. It produces vertical `9:16` (`1080x1920`, mastered at `1440x2560` 2K @ 30 fps) narrative comedy and historical shorts with cel-shaded 3D environments, articulated 2.5D Canvas2D characters, automated camera framing/collision gates, and word-synced kinetic captions.

---

## Key Features

- **Deterministic Frame-by-Frame Animation**: Every character pose, camera move, prop motion, and shader effect is driven strictly by `useCurrentFrame()` and `interpolate()` (zero `useFrame` side effects).
- **2.5D Characters in 3D Worlds**: Articulated Canvas2D cut-out character rigs (`3.5` heads tall, `#241726` plum ink outlines, 14 facial expressions, 4-frame blinks, reflective eye highlights, viseme lip-sync, and 2-bone arm IK) staged inside TwoTone cel-shaded 3D sets.
- **Custom Post-Processing Pipeline**: Screen-space normal/depth ink-edge pass, selective background lens blur, cyan rim lighting, S-curve contrast grading, and BackSide inverted-hull plum outlines (`#241726`) on 3D props.
- **Automated Staging & Camera Gates (`gates.ts`)**: Verifies character framing, occlusion (`OCCL`), edge cropping (`CROP`/`EDGE`), floor contact (`FLOOR`), and zero-moonwalking kinematics before rendering.
- **5-Stage Production Workflow**:
  1. **World & Set Builder**: Builds narrative-themed 3D sets and Canvas2D/GLB props (no bare primitive cones/cylinders for organic objects).
  2. **Staging Logic Verifier**: Audits elevations, clearances, and `v >= 0.4 m/s` travel vs. planted-feet (`stride: 0`) dialogue.
  3. **Animation Quality Judge**: Benchmarks luminance (`P1`/`P50`/`P99`), RMS contrast, saturation, and set density against reference targets in `STYLE.md` and `ref/`.
  4. **Cinematographer & Director**: Authors varied camera angles (3/4 diagonals, low-angle worm's-eye, elevated lookdowns, reverse angles) with smooth 0.75s cubic easing.
  5. **Final Gates & 2K Master Render**: Validates `GATES: PASS hard=0` and renders at 2K (`--scale 1.3333`, `--crf 16`, `--concurrency 1`, `--gl angle`).

---

## Repository Structure

```text
Animato/
├── AGENTS.md / GEMINI.md        # Universal production & visual rules
├── STYLE.md                     # Quantitative visual targets (ink, luminance, contrast, captions)
├── PLAN.md                      # Production architecture & pipeline notes
├── shots.md                     # Shot & camera framing guidelines
├── public/
│   ├── models/                  # CC0 .glb 3D assets & manifest.json
│   └── audio/                   # Word-level timing JSONs for kinetic captions
├── ref/ & references/           # Visual style reference frames & measurements
├── scripts/                     # TTS voice generation, music mixing, contact sheets, & render scripts
├── src/                         # Root Remotion compositions & shared 3D world/character/post modules
└── .agents/skills/animated-shorts-kit/
    └── code/src/
        ├── engine/              # Core timeline clock, camera solver, rig/charparts, look/ink passes, gates
        └── videos/
            └── 10_rainmaker/    # "The Rainmaker Who Drowned San Diego (1916)"
                ├── set.tsx      # 11 distinct 1916 environments (drought ranch -> flooded city -> City Hall)
                ├── stage.ts     # Character blocking, expressions, and synchronized boat/oar kinematics
                ├── takes.ts     # Camera takes, angles, whip pans, and flash transitions
                ├── timeline.ts  # Sentence & word boundary timestamps
                ├── look.ts      # Per-scene time-of-day & interior lighting config
                └── solids.ts    # Gate waivers for elevated platforms (tower, dam, rowboat, steps)
```

---

## Featured Short: *The Rainmaker Who Drowned San Diego (1916)*

Located in `.agents/skills/animated-shorts-kit/code/src/videos/10_rainmaker/`, this 74.40s (2,232 frames @ 30 fps) 11-scene short tells the true story of Charles Hatfield, featuring:
- **11 Unique Narrative Sets**: Scorched San Diego ranchland, cracked Lower Otay dry reservoir with `0% DRY` gauge tower, 1916 downtown boardwalk, City Hall council chamber, a 2-tier 20-ft chemical trestle tower with cel-shaded smoke plumes, twilight town square, 29-day deluge, bursting Otay Dam spillway, submerged Fifth Street with synchronized hand-on-oar rowboat kinematics, neoclassical City Hall portico, and the Mayor's office `$3.5M` lawsuit showdown.
- **Audio**: Google Cloud / Gemini TTS (**Umbriel**) with 0.5s pauses between sentences, ducked background score, and environmental foley.

---

## Quick Start & Commands

### 1. Install Dependencies
```bash
npm install
cd .agents/skills/animated-shorts-kit/code
npm install
```

### 2. Verify Staging & Camera Gates
```powershell
cd .agents/skills/animated-shorts-kit/code
npx tsx --tsconfig src/videos/10_rainmaker/tsconfig.json src/engine/check/gates.ts
```

### 3. Render Preview Stills & Contact Sheet
```bash
python scripts/render_rainmaker_stills.py
python scripts/build_rainmaker_contact_sheet.py
```

### 4. Render 2K Master Video
```bash
python scripts/render_rainmaker_video.py
```
*(Renders `1440x2560` @ 30 fps, Full look tier, CRF 16, `--concurrency 1`, `--gl angle`.)*

---

## License

See [LICENSE.md](LICENSE.md) for details.
