# Subagent Team & Swarm Orchestration (Antigravity Edition)

Antigravity natively coordinates multi-agent workflows using `invoke_subagent` or `swarm`. Each subagent owns a distinct subsystem so edits never collide.

---

## 1. Model Allocation Strategy

| Role | Antigravity Model | Type / Mode | Ownership / Boundary |
|---|---|---|---|
| **Director / Cinematographer** | `Model: "pro"` | `invoke_subagent` (self) | Shot lists, continuous takes, camera easing (`takes.ts`) |
| **Animation Judge** | `Model: "pro"` | `invoke_subagent` (self) | Multimodal visual scoring, contact sheet review |
| **Script Doctor** | `Model: "pro"` | `invoke_subagent` (self) | Hook structure, 5-beat formula, word count, pacing |
| **Characters Specialist** | `Model: "flash"` | `invoke_subagent` (self) | Character shapes, variable ink ribbons, blinks (`src/engine/chars/*`) |
| **World & Props Builder** | `Model: "flash"` | `invoke_subagent` (self) | Shop fronts, street furniture, hero props (`src/engine/kits/*`) |
| **Staging & Logic Verifier** | `Model: "flash"` | `invoke_subagent` (self) | Zero-penetration coordinates, floor alignment (`stage.ts`) |
| **Research Subagents** | `Model: "flash"` | `TypeName: "research"` | Read-only rules extraction across references |

---

## 2. Research Round (Parallel Fact & Rule Gathering)

Launch research subagents in parallel to extract rules specific to the current video:

```json
// Subagent 1: Camera Rules
invoke_subagent({
  "TypeName": "research",
  "Role": "Camera Grammar Researcher",
  "Model": "flash",
  "Prompt": "Read references/03_CAMERA_GRAMMAR.md and list the 3 most crucial camera rules for our 9:16 vertical video (push-ins, travel moves, holds, frustum centering). Return concise bullet points."
})

// Subagent 2: Character Shape Rules
invoke_subagent({
  "TypeName": "research",
  "Role": "Character Shape Researcher",
  "Model": "flash",
  "Prompt": "Read references/04_SHAPE_GUIDE.md and list the 3 essential rules for head superellipses, variable plum outline weights, and asymmetric details. Return concise bullet points."
})

// Subagent 3: Story Formula Rules
invoke_subagent({
  "TypeName": "research",
  "Role": "Story Formula Researcher",
  "Model": "flash",
  "Prompt": "Read references/02_STORY_FORMULA.md and verify the script against the 1-sentence contradiction hook, 5-beat escalation arc, and 3.5 words/s pacing. Return a concise check table."
})
```

---

## 3. Production & Fix Round (Strict File Ownership)

### A. Director Subagent (Gemini Pro)
Owns: `src/videos/<id>/takes.ts`
```json
invoke_subagent({
  "TypeName": "self",
  "Role": "Cinematographer & Director",
  "Model": "pro",
  "Prompt": "Read the script, words.json, and references/03_CAMERA_GRAMMAR.md. Formulate a continuous shot plan in takes.ts: for every narration beat, specify subject positions, camera travel paths (travel on target words instead of hard cuts), continuous push-ins (velocity peak at ~40%), and holds with subtle drift. Ensure all subjects remain within |X| <= 1.6 for vertical 9:16 framing. Never place the camera inside a wall or closer than 0.5m to a face. Edit only takes.ts."
})
```

### B. Characters Subagent (Gemini Flash)
Owns: `src/engine/chars/*`
```json
invoke_subagent({
  "TypeName": "self",
  "Role": "Character Artist",
  "Model": "flash",
  "Prompt": "Compare our character definitions in charparts.ts and rig.tsx against references/04_SHAPE_GUIDE.md. Refine head superellipses, assign distinct head families (egg, pear, dumpling, square jaw), verify variable plum ink (#241726) ribbons, natural blinks, and correct hand grips. Edit ONLY files inside src/engine/chars/*."
})
```

### C. World Subagent (Gemini Flash)
Owns: `src/engine/kits/*`
```json
invoke_subagent({
  "TypeName": "self",
  "Role": "World & Set Builder",
  "Model": "flash",
  "Prompt": "Review the environment in src/engine/kits/. Dress the set densely with props, signs, textures, and street furniture according to library/environments/ENVIRONMENTS.md. Ensure the hero narrative object has the highest visual detail and brightness. Edit ONLY files inside src/engine/kits/*."
})
```

### D. Logic Subagent (Gemini Flash)
Owns: `src/videos/<id>/stage.ts`
```json
invoke_subagent({
  "TypeName": "self",
  "Role": "Staging Logic Verifier",
  "Model": "flash",
  "Prompt": "Run `npm run gates` to inspect all gate violations. For any LOGIC (person walking through objects or people) or FLOOR (sunk or floating characters/props) failures, adjust coordinates and timestamps in stage.ts until hard errors are 0. Edit ONLY stage.ts."
})
```

---

## 4. Swarm Collaboration Alternative

For coordinated real-time agent collaboration on a shared message board, use the `swarm` tool:

```json
// Initialize Swarm
swarm({
  "action": "title",
  "title": "Animated Short Video Assembly"
})

// Add Director (Pro)
swarm({
  "action": "add",
  "name": "director",
  "model": "pro",
  "brief": "@director You own cinematography and takes.ts. Plan continuous camera travel moves, push-ins on punchlines, and 9:16 vertical view cone framing."
})

// Add Staging Logic Agent (Flash)
swarm({
  "action": "add",
  "name": "logic",
  "model": "flash",
  "brief": "@logic You own stage.ts. Ensure zero mesh collisions, correct floor contact, and pass gates.ts with 0 hard failures."
})

// Add Character Artist (Flash)
swarm({
  "action": "add",
  "name": "chars",
  "model": "flash",
  "brief": "@chars You own src/engine/chars/*. Refine head superellipses, variable ink ribbons, and 16 character expressions."
})
```

---

## 5. Judge Subagent (Multimodal Visual Audit)

After gates pass and contact sheets are generated (`tools/sheet.py`), launch the Judge to visually score the video:

```json
invoke_subagent({
  "TypeName": "self",
  "Role": "Animation Quality Judge",
  "Model": "pro",
  "Prompt": "Inspect out/sheet_00.jpg, out/sheet_01.jpg, and out/motion.txt using read_file. Score the short from 1 to 10 across:\n1. Characters (shapes, variable ink, blinks, expressions)\n2. World & Props (set dressing, detail hierarchy, textures)\n3. Lighting & Contrast (warm key, lifted lavender shadows, no crushed blacks)\n4. Camera & Pacing (continuous travel moves, 9:16 frustum centering, push-in timing)\n5. Staging Logic (physical realism, floor contact, zero collisions)\nOutput a Markdown table with scores and concise 1-sentence justifications. Note that cartoon magic (e.g. snappy prop transitions) is permissible, but mesh penetration is not."
})
```
