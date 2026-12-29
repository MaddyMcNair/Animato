# Production Workflow — The 4-Step Method (Antigravity Edition)

## Step 1 · Give Antigravity Eyes (Multimodal References & Exact Metrics)
Antigravity evaluates visual scenes using multimodal vision tools and quantitative measurements. Anchor visual evaluation with concrete references:
- Collect 5–10 reference shorts or frame crops in the target style.
- Measure rather than describe: use analysis scripts (`tools/timeline.py`, `tools/sheet.py`, `tools/align.py`, `tools/sbs.py`):
  - Contact sheet thumbnails every ~0.5s.
  - Cut frequency vs continuous camera travel speed (% frame motion / second).
  - Color palette, shadow hues, P1 luminance, and mean saturation.
  - Caption size (~3% height, centered at ~70% height), sync, and word rate (~3.5 words/s).
  - Audio loudness target (-14 LUFS master, music ducked -18 to -22 dB).
- Antigravity directly reads generated contact sheets and comparison stills using `read_file` to evaluate visual fidelity.
- Ground rules into code: translate reference findings into explicit constraints in `takes.ts`, `stage.ts`, `charparts.ts`, and `look.ts`.

## Step 2 · Team of Subagents (One Domain Each)
Antigravity provides native subagent delegation (`invoke_subagent`) and collaborative swarms (`swarm`):
- Assign one subagent per concern to avoid conflicting edits:
  - **Characters Subagent**: Edits only `src/engine/chars/*` (proportions, silhouettes, variable ink outline, eye blinks, poses).
  - **World & Set Subagent**: Edits only `src/engine/kits/*` (shop fronts, street furniture, hero props, signage, textures).
  - **Logic & Staging Subagent**: Edits only `stage.ts` (coordinates, seat placement, zero mesh penetration, floor contact).
  - **Cinematographer / Director**: Edits only `takes.ts` (camera paths, continuous push-ins, focal framing).
- **Model Selection in Antigravity**:
  - Targeted, high-volume, or strict rule fixes: Use `Model: "flash"` or `"flash_lite"` (fast, economical).
  - Creative direction, complex staging, and multimodal judgment: Use `Model: "pro"` (or `"inherit"`).
- In multi-turn work, coordinate via `swarm(action="add", name="...", model="...", brief="...")` or parallel `invoke_subagent` calls.

## Step 3 · Hire a Director (Automated Staging & Continuous Takes)
- The Director writes the shot list in `takes.ts` before visual tuning:
  - Who stands where for every narration line.
  - Continuous camera travel between subjects on target words instead of hard cuts.
  - Smooth 0.75s symmetric cubic easing; holds maintain subtle creep (10–40% frame drift/s).
  - All primary subjects maintained within $|X| \le 1.6$ for vertical 9:16 framing.
- **Run the automated gates** before touching a renderer:
  - Execute `npm run gates` (`src/engine/check/gates.ts`).
  - Hard gate violations (character/prop intersections, camera inside walls or closer than 0.5m to a face, floating/sinking meshes) MUST be 0.
  - No render is performed while hard gates fail.

## Step 4 · Multimodal Verification & Human Judge
- Generate contact sheets every ~0.5s with `tools/sheet.py`.
- Antigravity inspects the **entire** video contact sheet via `read_file` before marking any step complete:
  - Stills can hide transient issues (e.g., feet sinking into sidewalks during walking, sudden pops, head clipping during moves).
  - Launch a Judge subagent (`Role: "Judge"`, `Model: "pro"`) to score characters, world, light, camera, and logic out of 10.
  - Interactive Preview: When desired, use the `browser` subagent to open Remotion Studio at `http://localhost:3000` to review animations live.
- Present a structured scorecard to the user. Cartoon magic (e.g., stylized props popping in cleanly) is welcomed; physical glitching (a torso walking through a car) is rejected.

## Time & Hardware Savers
- **Local Rendering Only**:
  - Windows: Double-click `render.bat` or run `.\render.ps1` in PowerShell.
  - Mac/Linux: Run `render.command` or `bash render.command`.
  - Preview renders (540x960) complete in ~30s locally vs hours on remote queues.
- **Hardware Protection**:
  - Remotion must ALWAYS run with `--concurrency 1` and `--gl angle` on Windows to avoid GPU lockups.
- **Version Archives**:
  - Never overwrite existing takes: archive iterations (`01_example`, `02_story_v1`, `02_story_v2`).
- **Engine Feedback Loop**:
  - Push generic character, prop, and camera improvements back into `src/engine/` so every subsequent short inherits them.
