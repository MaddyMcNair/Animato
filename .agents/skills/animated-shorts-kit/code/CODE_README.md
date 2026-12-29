# Reference Code — Animated Shorts Mini-Studio (Antigravity Edition)

A working 2.5D cut-out / 3D-world animation studio built with Three.js, React Three Fiber, and Remotion (TypeScript).
Fully configured with deterministic animations, automated gate checkers, continuous camera solver, character rigs, and sets.

---

## 1. Quick Start

1. Ensure **Node.js (LTS)** is installed.
2. Render locally on your machine:
   - **Windows**: Double-click `render.bat` or run `.\render.ps1` in PowerShell.
   - **Mac/Linux**: Double-click `render.command` or run `bash render.command`.
   - **Manual CLI**:
     ```bash
     npm install
     npm run gates     # Runs automated collision & framing checks
     npm run still     # Renders a single still frame to out/still.png
     npm run preview   # Renders preview video (540x960) to out/preview.mp4
     ```
3. **Live Studio**:
   - Run `npm run studio` to open the Remotion Studio web GUI.
   - You can also have Antigravity inspect this via the `browser` subagent at `http://localhost:3000`.

> [!IMPORTANT]
> **Hardware Protection Rules**: Always render with `--concurrency 1` and `--gl angle` on Windows. Never run unconstrained multi-core renders that freeze the workstation.

---

## 2. Making a New Video

1. Copy `src/videos/01_example` to `src/videos/02_<your_story_name>`.
2. Configure your assets and sequences:
   - `timeline.ts`: Voiceover word timings and beat markers (generated from audio using `src/engine/tools/timeline.py`).
   - `stage.ts`: Staging coordinates, paths, character seating, and auto-gaze targets.
   - `takes.ts`: Cinematography, continuous camera travel moves, push-in words, and framing.
   - `set.tsx`: Prop selection, shop facades, interior dressing, and hero objects.
   - `look.ts`: Color palette, sky gradients, and directional key sun.
   - `solids.ts`: Static bounding volumes and any documented `GATE_WAIVERS`.
3. Run `render.ps1` (or `render.bat` / `render.command`) and select your new video folder.

---

## 3. Architecture & Engine Subsystems

| Path | Description | Subagent Owner |
|---|---|---|
| `src/engine/chars/charparts.ts` | 20 character presets (`LOOKS`, `SHAPES`), superellipses, variable ink ribbons | Characters Subagent (`flash`) |
| `src/engine/chars/rig.tsx` | Character rig: procedural walk cycles, cart grips, basket carry, head turn, 16 expressions | Characters Subagent (`flash`) |
| `src/engine/kits/grocery/store.tsx` | 1930s grocery interior, shop front, hero shopping cart, wicker baskets | World Subagent (`flash`) |
| `src/engine/kits/downtown/*` | 28-shop street block, vintage cars, parking meters, street lamps, clock | World Subagent (`flash`) |
| `src/engine/look/draw.ts` | Procedural Canvas2D textures (brick, tiles, wallpaper, vintage labels, signs) | World Subagent (`flash`) |
| `src/engine/look/look.ts` | Two-tone Lambert cel ramp, directional key sun, lifted lavender shadows | Lighting Subagent (`pro`) |
| `src/engine/render/Video.tsx` | Scene assembly: lights, set, character billboard projection, word-synced captions | Director Subagent (`pro`) |
| `src/engine/core/*` | Timing clocks (frames $\leftrightarrow$ voice seconds), path interpolation, auto-gaze | Staging Subagent (`flash`) |
| `src/engine/camera/*` | Framing solver, continuous camera travel easing, 9:16 vertical view frustum tracking | Director Subagent (`pro`) |
| `src/engine/check/*` | Automated gates (`gates.ts`), collision checker (`check_logic.ts`), framing checker (`check_framing.ts`) | Logic Subagent (`flash_lite` / `flash`) |
| `src/engine/tools/*` | Python utilities: `timeline.py` (Whisper alignment), `sheet.py` (contact sheets), `sbs.py` (side-by-sides) | Research Subagents |
