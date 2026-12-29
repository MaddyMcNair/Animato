# Automated Checks & Gates (Antigravity Edition)

Run automated verification before every render. Never evaluate framing or collisions solely by eye.
Reference implementation: `code/src/engine/check/` (`gates.ts`, `check_logic.ts`, `check_framing.ts`).

---

## 1. How to Run Gates

From the `code/` directory:
```bash
npm run gates
# Or directly for a specific video composition:
npx tsx --tsconfig src/videos/01_example/tsconfig.json src/engine/check/gates.ts
```

In Antigravity, run this with `run_command` prior to invoking any render script.

---

## 2. Hard Gates (Zero Tolerance — Render Blocker)

If any hard gate has count > 0, the process exits with code 1 and **rendering is blocked**.

| Gate | Category | Description | Primary Fix |
|---|---|---|---|
| `LOGIC` | Collision | Person walking through another person, car, wall, shelf, or table (`PP`, `PCAR`, `CC`, `PS`, `PM`, `PT`). | Adjust waypoints in `stage.ts` |
| `FLOOR` | Contact | Person, cart, or car not standing on the ground plane ($|y| > 0.02\text{m}$); basket bottom sinking below floor ($y < -0.04\text{m}$). | Set $y = 0$ in `stage.ts`; fix seat offsets |
| `CAMIN` | Camera | Camera positioned inside walls, building geometry, cars, carts, or clipping below the ground floor. | Re-target camera in `takes.ts` |
| `CAMFACE` | Proximity | Camera closer than $0.5\text{m}$ to any character's head currently in view (preventing camera clipping faces). | Back off camera position or adjust FOV |
| `CROP` | Framing | Narrative subject's head/face cropped by top/bottom/side screen boundaries (unless tagged as explicit ECU). | Reframe camera in `takes.ts` |
| `OCCL` | Occlusion | Primary subject hidden behind set geometry, vehicle, or actor for $\ge 5$ consecutive frames. | Adjust staging or camera angle |
| `FGBLOCK` | Foreground | Non-subject actor or prop blocking more than 30% of the active hero subject. | Cull or shift foreground prop/actor |

---

## 3. Soft Warnings (Printed for Quality Audit)

These do not block rendering, but flag framing defects:
- `EDGE`: Subject within 5% of the frame border.
- `OFFC`: Subject placed off-center during dialogue.
- `SIZE`: Subject occupies $< 20\%$ or $> 80\%$ screen height without intentional framing.
- `HEADROOM`: Head placed too close to the upper edge ($< 3\%$ headroom).
- `CAPT`: Active dialogue subject's face obscured by lower third captions ($y \approx 1320\text{px}$).
- `SIGN`: Key environmental sign unreadable or obscured during an exposition beat.

---

## 4. Waivers Policy

A hard gate may only be waived if cartoon convention explicitly demands it (e.g. a chair snapping instantaneously into a shopping cart).
To register a waiver:
1. Open `src/videos/<id>/solids.ts`.
2. Add an explicit entry to `GATE_WAIVERS`:
   ```typescript
   export const GATE_WAIVERS = [
     { key: 'hook', kind: 'LOGIC', reason: 'Hero cart morphs from chair intentionally' }
   ];
   ```
3. Undocumented waivers are strictly prohibited.

---

## 5. Companion Quantitative Calibration (Look-Lock)

After passing hard geometric and collision gates, verify visual aesthetics against `STYLE.md` using the workspace's `look-lock` skill:
```bash
python scripts/verify_look_lock.py
python scripts/make_comparison.py
```
This tests ink-edge coverage (31%–42%), P1 dark luminance ($0.069$–$0.093$), mean saturation ($0.415$–$0.561$), and shadow hue ($283^\circ$–$313^\circ$).
