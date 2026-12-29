import os
import subprocess
import shutil

FRAMES = [
    (510, '08_go_faster'),
    (590, '09_twenty_minutes'),
    (885, '13_slow_down'),
]

kit_code_dir = os.path.abspath(r'c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code')
out_dir = os.path.join(kit_code_dir, 'out', 'gravity')
brain_dir = os.path.abspath(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40')

env = os.environ.copy()
env['VIDEO'] = '08_gravity'
env['REMOTION_LOOK'] = 'full'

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

root_dir = os.path.abspath(r'c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato')
subprocess.run('python scripts/build_gravity_contact_sheet.py', cwd=root_dir, shell=True)
print('Updated stills and contact sheet!')
