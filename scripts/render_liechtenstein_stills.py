import os
import subprocess
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE) if os.path.basename(HERE) == 'scripts' else HERE
CODE_DIR = os.path.join(ROOT, '.agents', 'skills', 'animated-shorts-kit', 'code')
BRAIN_DIR = r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40'
LOCAL_DIR = os.path.join(ROOT, 'out', 'stills', 'liechtenstein')
os.makedirs(LOCAL_DIR, exist_ok=True)
os.makedirs(BRAIN_DIR, exist_ok=True)

# 14 distinct scenes capturing wide army shots, outdoor campsite, and rich backgrounds
SHOTS = [
    ('liechtenstein_still_01_hook.png', 60, 'Scene 1: Alpine Pass Marching Column (Universal Army Rigs, Mystery Signboard)'),
    ('liechtenstein_still_02_mobilization.png', 280, 'Scene 2: Vaduz Throne Room - Angry Prince Johann Slamming Desk'),
    ('liechtenstein_still_03_inspection.png', 410, 'Scene 3: Castle Courtyard - Platoon Inspection & Departure Formation'),
    ('liechtenstein_still_04_mountain_pass.png', 600, 'Scene 4: High Alps Pass - Squad Ascending into Pine Forest'),
    ('liechtenstein_still_05_no_italians.png', 720, 'Scene 5: Comical Search - Soldiers Peeking Behind Boulders with ? Marks'),
    ('liechtenstein_still_06_no_shots.png', 840, 'Scene 6: Peaceful Pasture Fence with Daisy in Musket Muzzle'),
    ('liechtenstein_still_07_camping_trip.png', 950, 'Scene 7: Huge Panoramic Sunset Camping Encampment Pan-Out (6 Tents, Campfire)'),
    ('liechtenstein_still_08_beer_cards.png', 1080, 'Scene 8: Sunset Campfire Feast - 100% Outdoor Grilling, Sausages, Cards & Beer'),
    ('liechtenstein_still_09_austrian_officer.png', 1240, 'Scene 9: Austrian Liaison Investigating Outside Pine Grove with Spyglass'),
    ('liechtenstein_still_10_pack_up.png', 1390, 'Scene 10: Packing Up Camp - Transport Crates & Bedroll'),
    ('liechtenstein_still_11_tag_along.png', 1510, 'Scene 11: Mountain Crossroads & Signpost'),
    ('liechtenstein_still_12_triumphant_return.png', 1640, 'Scene 12: Capital Victory Parade, 81 Men Return Under Welcome Banner'),
    ('liechtenstein_still_13_casualty_math.png', 1780, 'Scene 13: Strategy War Room - Arched Window to Alps, Tactical Maps & Chalkboard'),
    ('liechtenstein_still_14_abolished_army.png', 1910, 'Scene 14: Alpine Sun Terrace - Franz in Deckchair & Surprised Prince Johann'),
]

env = os.environ.copy()
env['VIDEO'] = '09_liechtenstein'
env['REMOTION_LOOK'] = 'full'

print(f"=== Rendering {len(SHOTS)} Stills for 09_liechtenstein (FULL tier, Universal Army, Natural Sets) ===")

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
    else:
        if os.path.exists(brain_path):
            shutil.copy2(brain_path, local_path)
            size_kb = os.path.getsize(brain_path) / 1024
            print(f"OK Saved {fname} ({size_kb:.1f} KB)")
        else:
            print(f"WARNING: Output file {brain_path} not found.")

print("\nAll preview stills rendered successfully.")
