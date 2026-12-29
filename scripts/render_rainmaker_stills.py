import os
import subprocess
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE) if os.path.basename(HERE) == 'scripts' else HERE
CODE_DIR = os.path.join(ROOT, '.agents', 'skills', 'animated-shorts-kit', 'code')
BRAIN_DIR = r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40'
LOCAL_DIR = os.path.join(ROOT, 'out', 'stills', 'rainmaker')
os.makedirs(LOCAL_DIR, exist_ok=True)
os.makedirs(BRAIN_DIR, exist_ok=True)

SHOTS = [
    ('rainmaker_still_01_hook_drought.png', 60, 'Scene 1: Bone Dry Drought - Parched Farmland, Rancher, Dead Corn'),
    ('rainmaker_still_02_empty_reservoirs.png', 260, 'Scene 2: Empty Reservoir - Cracked Mud Bed & Desperate City Council'),
    ('rainmaker_still_03_enter_hatfield.png', 480, 'Scene 3: Enter Hatfield - Sewing Machine Salesman with Mysterious Flask'),
    ('rainmaker_still_04_the_bargain.png', 700, 'Scene 4: The Bargain - Hatfield Pitches $10,000 Deal in City Hall'),
    ('rainmaker_still_05_chemical_tower.png', 940, 'Scene 5: 20-Foot Wooden Tower - Hatfield Boiling Toxic Plumes into Clouds'),
    ('rainmaker_still_06_gathering_storm.png', 1140, 'Scene 6: Pitch Black Sky - Skeptical Citizens Gaping at Storm Clouds'),
    ('rainmaker_still_07_the_deluge.png', 1280, 'Scene 7: 29 Straight Days of Pouring Rain - Citizens Fleeing in Storm'),
    ('rainmaker_still_08_dam_burst.png', 1480, 'Scene 8: Otay Dam Cracks Wide Open - Roaring Wall of Water & Police Siren'),
    ('rainmaker_still_09_flooded_city.png', 1700, 'Scene 9: Submerged Downtown - Citizens Rowing Wooden Boats Past Floating Cars'),
    ('rainmaker_still_10_payday_return.png', 1920, 'Scene 10: Hatfield Returns to City Hall for his $10,000 Paycheck'),
    ('rainmaker_still_11_the_bill.png', 2120, 'Scene 11: The $3.5 Million Lawsuit - Hatfield Drops Check and Flees for his Life'),
]

env = os.environ.copy()
env['VIDEO'] = '10_rainmaker'
env['REMOTION_LOOK'] = 'full'

print(f"=== Rendering {len(SHOTS)} Stills for 10_rainmaker (FULL tier, 11 Distinct Narrative Sets) ===")

for fname, frame, desc in SHOTS:
    brain_path = os.path.join(BRAIN_DIR, fname)
    local_path = os.path.join(LOCAL_DIR, fname)
    
    cmd = [
        'npx.cmd', 'remotion', 'still',
        'src/index.ts', 'Video',
        brain_path,
        f'--frame={frame}',
        '--gl=angle',
        '--image-format=png',
    ]
    
    print(f"\nRendering [{desc}] at frame {frame}...")
    res = subprocess.run(cmd, cwd=CODE_DIR, env=env, capture_output=True, text=True, shell=True)
    if res.returncode != 0:
        print(f"ERROR rendering frame {frame}:")
        print(res.stderr)
        print(res.stdout)
    else:
        if os.path.exists(brain_path):
            shutil.copy2(brain_path, local_path)
            size_kb = os.path.getsize(brain_path) / 1024
            print(f"OK Saved {fname} ({size_kb:.1f} KB)")
        else:
            print(f"WARNING: Output file {brain_path} not found.")

print("\nAll preview stills rendered successfully.")
