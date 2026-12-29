import os
import subprocess
import shutil

FRAMES = [
    (40, '01_cross_planet'),
    (140, '02_dig_hole'),
    (215, '03_twelve_thousand'),
    (360, '05_being_nice'),
    (400, '06_jump_in'),
    (450, '07_just_fall'),
    (510, '08_go_faster'),
    (590, '09_twenty_minutes'),
    (680, '10_mach_23'),
    (810, '12_pass_center'),
    (885, '13_slow_down'),
    (1050, '16_zero_speed'),
    (1230, '19_fast'),
    (1390, '22_pacific_ocean'),
    (1570, '25_shorter_tunnel'),
    (2095, '32_traffic_jam'),
]

kit_code_dir = os.path.abspath(r'c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code')
out_dir = os.path.join(kit_code_dir, 'out', 'gravity')
os.makedirs(out_dir, exist_ok=True)
brain_dir = os.path.abspath(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40')

env = os.environ.copy()
env['VIDEO'] = '08_gravity'
env['REMOTION_LOOK'] = 'full'

print(f'Rendering {len(FRAMES)} stills in Full Look...')
for f_idx, name in FRAMES:
    out_file = os.path.join(out_dir, f'still_{name}.png')
    cmd = f'npx remotion still src/index.ts Preview "{out_file}" --frame={f_idx} --gl=angle'
    print(f'Rendering frame {f_idx} ({name})...')
    res = subprocess.run(cmd, cwd=kit_code_dir, shell=True, capture_output=True, text=True, env=env)
    if res.returncode != 0:
        print(f'Error rendering {name}:', res.stderr or res.stdout)
    else:
        print(f'Successfully rendered {name}!')
        brain_target = os.path.join(brain_dir, f'gravity_still_{name}.png')
        shutil.copyfile(out_file, brain_target)
        print(f'Copied to artifact: {brain_target}')

print('ALL STILLS RENDERED AND COPIED!')
